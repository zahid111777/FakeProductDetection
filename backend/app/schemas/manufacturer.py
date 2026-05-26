from datetime import datetime

from pydantic import BaseModel, EmailStr


class ManufacturerCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class ManufacturerResponse(BaseModel):
    id: int
    name: str
    email: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ManufacturerCreateResponse(ManufacturerResponse):
    plain_password: str


class ManufacturerStatusUpdate(BaseModel):
    status: str  # "active" or "disabled"
