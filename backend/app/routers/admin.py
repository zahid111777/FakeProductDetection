from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_admin
from ..models.user import Manufacturer
from ..models.product import Product
from ..schemas.manufacturer import (
    ManufacturerCreate,
    ManufacturerCreateResponse,
    ManufacturerResponse,
    ManufacturerStatusUpdate,
)
from ..utils.security import hash_password

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    total = db.query(Manufacturer).count()
    active = db.query(Manufacturer).filter(Manufacturer.status == "active").count()
    disabled = db.query(Manufacturer).filter(Manufacturer.status == "disabled").count()
    total_products = db.query(Product).count()
    return {
        "total_manufacturers": total,
        "active_manufacturers": active,
        "disabled_manufacturers": disabled,
        "total_products": total_products,
    }


@router.get("/manufacturers", response_model=list[ManufacturerResponse])
def list_manufacturers(db: Session = Depends(get_db)):
    return db.query(Manufacturer).order_by(Manufacturer.created_at.desc()).all()


@router.post(
    "/manufacturers",
    response_model=ManufacturerCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_manufacturer(data: ManufacturerCreate, db: Session = Depends(get_db)):
    if db.query(Manufacturer).filter(Manufacturer.email == data.email).first():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Email already registered")
    manufacturer = Manufacturer(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        status="active",
    )
    db.add(manufacturer)
    db.commit()
    db.refresh(manufacturer)
    return ManufacturerCreateResponse(
        id=manufacturer.id,
        name=manufacturer.name,
        email=manufacturer.email,
        status=manufacturer.status,
        created_at=manufacturer.created_at,
        plain_password=data.password,
    )


@router.put(
    "/manufacturers/{manufacturer_id}/status",
    response_model=ManufacturerResponse,
)
def update_manufacturer_status(
    manufacturer_id: int,
    data: ManufacturerStatusUpdate,
    db: Session = Depends(get_db),
):
    manufacturer = (
        db.query(Manufacturer).filter(Manufacturer.id == manufacturer_id).first()
    )
    if not manufacturer:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Manufacturer not found")
    if data.status not in ("active", "disabled"):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "Status must be 'active' or 'disabled'"
        )
    manufacturer.status = data.status
    db.commit()
    db.refresh(manufacturer)
    return manufacturer


@router.delete("/manufacturers/{manufacturer_id}")
def delete_manufacturer(manufacturer_id: int, db: Session = Depends(get_db)):
    manufacturer = (
        db.query(Manufacturer).filter(Manufacturer.id == manufacturer_id).first()
    )
    if not manufacturer:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Manufacturer not found")
    db.delete(manufacturer)
    db.commit()
    return {"message": f"Manufacturer '{manufacturer.name}' deleted"}
