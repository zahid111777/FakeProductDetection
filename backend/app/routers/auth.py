from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import Admin, Manufacturer
from ..schemas.auth import LoginRequest, TokenResponse
from ..utils.security import verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/admin/login", response_model=TokenResponse)
def admin_login(request: LoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == request.email).first()
    if not admin or not verify_password(request.password, admin.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")
    token = create_access_token({"sub": str(admin.id), "role": "admin"})
    return TokenResponse(
        access_token=token, role="admin", user_id=admin.id, name="Admin"
    )


@router.post("/manufacturer/login", response_model=TokenResponse)
def manufacturer_login(request: LoginRequest, db: Session = Depends(get_db)):
    manufacturer = (
        db.query(Manufacturer).filter(Manufacturer.email == request.email).first()
    )
    if not manufacturer or not verify_password(
        request.password, manufacturer.password_hash
    ):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")
    if manufacturer.status == "disabled":
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, "Account is disabled by admin"
        )
    token = create_access_token({"sub": str(manufacturer.id), "role": "manufacturer"})
    return TokenResponse(
        access_token=token,
        role="manufacturer",
        user_id=manufacturer.id,
        name=manufacturer.name,
    )
