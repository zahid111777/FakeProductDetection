from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from ..database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    serial_number = Column(String, unique=True, nullable=False, index=True)
    manufacturer_id = Column(
        Integer,
        ForeignKey("manufacturers.id", ondelete="CASCADE"),
        nullable=False,
    )
    blockchain_hash = Column(String, nullable=False)
    qr_code_path = Column(String)
    created_at = Column(DateTime, server_default=func.now())
    scan_count = Column(Integer, default=0, nullable=False, server_default="0")
    first_scanned_at = Column(DateTime, nullable=True)


class BlockchainBlock(Base):
    __tablename__ = "blockchain_blocks"

    id = Column(Integer, primary_key=True, index=True)
    block_index = Column(Integer, nullable=False)
    timestamp = Column(String, nullable=False)
    data = Column(Text, nullable=False)
    previous_hash = Column(String, nullable=False)
    block_hash = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
