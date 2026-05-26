from datetime import datetime

from pydantic import BaseModel


class ProductCreate(BaseModel):
    name: str


class ProductResponse(BaseModel):
    id: int
    name: str
    serial_number: str
    manufacturer_id: int
    blockchain_hash: str
    qr_code_url: str
    created_at: datetime


class ConsignmentDetailResponse(BaseModel):
    serial_number: str
    product_name: str
    manufacturer_name: str
    blockchain_hash: str
    blockchain_valid: bool = False
    registered_on: str
    scan_count: int = 0
    scanned: bool = False
    first_scanned_at: str | None = None


class VerificationResponse(BaseModel):
    verified: bool
    already_scanned: bool = False
    product_name: str | None = None
    serial_number: str | None = None
    manufacturer_name: str | None = None
    blockchain_valid: bool = False
    blockchain_hash: str | None = None
    registered_on: str | None = None
    message: str
