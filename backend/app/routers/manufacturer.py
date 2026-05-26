import json
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..blockchain import blockchain
from ..database import get_db
from ..dependencies import get_current_manufacturer
from ..models.product import BlockchainBlock, Product
from ..models.user import Manufacturer
from ..schemas.product import ConsignmentDetailResponse, ProductCreate, ProductResponse
from ..utils.qr import QR_DIR, generate_qr_code

router = APIRouter(prefix="/api/manufacturer", tags=["Manufacturer"])


def _to_response(product: Product) -> ProductResponse:
    return ProductResponse(
        id=product.id,
        name=product.name,
        serial_number=product.serial_number,
        manufacturer_id=product.manufacturer_id,
        blockchain_hash=product.blockchain_hash,
        qr_code_url=f"/api/qr/{product.serial_number}",
        created_at=product.created_at,
    )


@router.get("/products", response_model=list[ProductResponse])
def list_products(
    manufacturer: Manufacturer = Depends(get_current_manufacturer),
    db: Session = Depends(get_db),
):
    products = (
        db.query(Product)
        .filter(Product.manufacturer_id == manufacturer.id)
        .order_by(Product.created_at.desc())
        .all()
    )
    return [_to_response(p) for p in products]


@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_product(
    data: ProductCreate,
    manufacturer: Manufacturer = Depends(get_current_manufacturer),
    db: Session = Depends(get_db),
):
    serial = f"P-{uuid.uuid4().hex[:8].upper()}"

    # Record on blockchain
    product_data = {
        "serial_number": serial,
        "name": data.name,
        "manufacturer_id": manufacturer.id,
        "manufacturer_name": manufacturer.name,
    }
    block = blockchain.add_block(product_data)

    # Persist block
    db.add(
        BlockchainBlock(
            block_index=block.index,
            timestamp=block.timestamp,
            data=json.dumps(block.data),
            previous_hash=block.previous_hash,
            block_hash=block.hash,
        )
    )

    # Generate QR code
    qr_path = generate_qr_code(serial)

    # Persist product
    product = Product(
        name=data.name,
        serial_number=serial,
        manufacturer_id=manufacturer.id,
        blockchain_hash=block.hash,
        qr_code_path=qr_path,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return _to_response(product)


@router.delete("/products/{product_id}")
def delete_product(
    product_id: int,
    manufacturer: Manufacturer = Depends(get_current_manufacturer),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.manufacturer_id == manufacturer.id)
        .first()
    )
    if not product:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Product not found")

    # Remove QR file
    if product.qr_code_path:
        qr_file = QR_DIR / product.qr_code_path
        if qr_file.exists():
            qr_file.unlink()

    db.delete(product)
    db.commit()
    return {"message": f"Product '{product.name}' removed"}


@router.get("/consignment/{serial_number}", response_model=ConsignmentDetailResponse)
def consignment_detail(
    serial_number: str,
    manufacturer: Manufacturer = Depends(get_current_manufacturer),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .filter(
            Product.serial_number == serial_number,
            Product.manufacturer_id == manufacturer.id,
        )
        .first()
    )
    if not product:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Product not found in your consignment")

    block = blockchain.find_block_by_hash(product.blockchain_hash)
    blockchain_valid = block is not None and blockchain.is_chain_valid()

    return ConsignmentDetailResponse(
        serial_number=product.serial_number,
        product_name=product.name,
        manufacturer_name=manufacturer.name,
        blockchain_hash=product.blockchain_hash,
        blockchain_valid=blockchain_valid,
        registered_on=product.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        scan_count=product.scan_count,
        scanned=product.scan_count > 0,
        first_scanned_at=(
            product.first_scanned_at.strftime("%Y-%m-%d %H:%M:%S")
            if product.first_scanned_at
            else None
        ),
    )
