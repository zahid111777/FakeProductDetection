"""
Lightweight blockchain for immutable product registration records.

Every product registration creates a new block linked to the previous one
via SHA-256 hashes.  The chain is persisted in SQLite and rebuilt on startup.
"""

import hashlib
import json
from datetime import datetime, timezone


class Block:
    """Single block in the product blockchain."""

    def __init__(self, index: int, timestamp: str, data: dict, previous_hash: str):
        self.index = index
        self.timestamp = timestamp
        self.data = data
        self.previous_hash = previous_hash
        self.hash = self.calculate_hash()

    def calculate_hash(self) -> str:
        block_string = json.dumps(
            {
                "index": self.index,
                "timestamp": self.timestamp,
                "data": self.data,
                "previous_hash": self.previous_hash,
            },
            sort_keys=True,
        )
        return hashlib.sha256(block_string.encode()).hexdigest()


class ProductBlockchain:
    """In-memory chain backed by the ``blockchain_blocks`` database table."""

    def __init__(self):
        self.chain: list[Block] = []

    # ------------------------------------------------------------------
    # Chain management
    # ------------------------------------------------------------------

    def create_genesis_block(self) -> Block:
        genesis = Block(
            index=0,
            timestamp=datetime.now(timezone.utc).isoformat(),
            data={"message": "Genesis Block"},
            previous_hash="0",
        )
        self.chain.append(genesis)
        return genesis

    def get_latest_block(self) -> Block | None:
        return self.chain[-1] if self.chain else None

    def add_block(self, product_data: dict) -> Block:
        if not self.chain:
            self.create_genesis_block()
        previous = self.get_latest_block()
        new_block = Block(
            index=previous.index + 1,
            timestamp=datetime.now(timezone.utc).isoformat(),
            data=product_data,
            previous_hash=previous.hash,
        )
        self.chain.append(new_block)
        return new_block

    # ------------------------------------------------------------------
    # Validation & lookup
    # ------------------------------------------------------------------

    def is_chain_valid(self) -> bool:
        for i in range(1, len(self.chain)):
            current = self.chain[i]
            previous = self.chain[i - 1]
            if current.hash != current.calculate_hash():
                return False
            if current.previous_hash != previous.hash:
                return False
        return True

    def find_block_by_hash(self, block_hash: str) -> Block | None:
        for block in self.chain:
            if block.hash == block_hash:
                return block
        return None

    # ------------------------------------------------------------------
    # Persistence helpers
    # ------------------------------------------------------------------

    def load_from_db(self, db_blocks) -> None:
        """Rebuild the in-memory chain from ordered database records."""
        self.chain = []
        for record in db_blocks:
            block = Block(
                index=record.block_index,
                timestamp=record.timestamp,
                data=json.loads(record.data),
                previous_hash=record.previous_hash,
            )
            block.hash = record.block_hash  # preserve stored hash
            self.chain.append(block)


# Global singleton – imported by routers and startup logic
blockchain = ProductBlockchain()
