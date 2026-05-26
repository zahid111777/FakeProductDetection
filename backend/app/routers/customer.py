from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..blockchain import blockchain
from ..database import get_db
from ..models.product import Product
from ..models.user import Manufacturer
from ..schemas.product import VerificationResponse

router = APIRouter(prefix="/api/customer", tags=["Customer"])


@router.get("/verify/{serial_number}", response_model=VerificationResponse)
def verify_product(serial_number: str, db: Session = Depends(get_db)):
    product = (
        db.query(Product).filter(Product.serial_number == serial_number).first()
    )

    if not product:
        return VerificationResponse(
            verified=False,
            message="Product not found. This may be a counterfeit product.",
        )

    # If already scanned before, flag as counterfeit
    if product.scan_count > 0:
        return VerificationResponse(
            verified=False,
            already_scanned=True,
            product_name=product.name,
            serial_number=product.serial_number,
            message="This QR code has already been scanned. This product may be counterfeit!",
        )

    manufacturer = (
        db.query(Manufacturer).filter(Manufacturer.id == product.manufacturer_id).first()
    )

    # Verify blockchain integrity
    block = blockchain.find_block_by_hash(product.blockchain_hash)
    blockchain_valid = block is not None and blockchain.is_chain_valid()

    if blockchain_valid:
        msg = "Product is genuine and verified on the blockchain."
    else:
        msg = "Product found in database but blockchain verification failed."

    # Mark product as scanned (one-time use)
    product.scan_count = product.scan_count + 1
    product.first_scanned_at = datetime.now(timezone.utc)
    db.commit()

    return VerificationResponse(
        verified=True,
        product_name=product.name,
        serial_number=product.serial_number,
        manufacturer_name=manufacturer.name if manufacturer else "Unknown",
        blockchain_valid=blockchain_valid,
        blockchain_hash=product.blockchain_hash,
        registered_on=product.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        message=msg,
    )
