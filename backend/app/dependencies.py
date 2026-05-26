"""FastAPI dependencies for JWT-based authentication."""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from .database import get_db
from .models.user import Admin, Manufacturer
from .utils.security import decode_access_token

_bearer = HTTPBearer()


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> Admin:
    payload = decode_access_token(credentials.credentials)
    if not payload or payload.get("role") != "admin":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token")
    admin = db.query(Admin).filter(Admin.id == int(payload.get("sub"))).first()
    if not admin:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Admin not found")
    return admin


async def get_current_manufacturer(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> Manufacturer:
    payload = decode_access_token(credentials.credentials)
    if not payload or payload.get("role") != "manufacturer":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token")
    manufacturer = (
        db.query(Manufacturer).filter(Manufacturer.id == int(payload.get("sub"))).first()
    )
    if not manufacturer:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Manufacturer not found")
    if manufacturer.status == "disabled":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is disabled by admin")
    return manufacturer
