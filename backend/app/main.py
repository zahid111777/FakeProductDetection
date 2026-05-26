"""
Fake Product Detection System — FastAPI Backend

Run with:  uvicorn app.main:app --reload
"""

import json
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from starlette.types import ASGIApp, Receive, Scope, Send

from .blockchain import blockchain
from .config import settings
from .database import Base, SessionLocal, engine
from .models.product import BlockchainBlock, Product  # noqa: F401 – register models
from .models.user import Admin, Manufacturer  # noqa: F401 – register models
from .routers import admin, auth, customer, manufacturer
from .utils.security import hash_password

QR_DIR = Path(__file__).resolve().parent.parent / "qr_codes"
QR_DIR.mkdir(exist_ok=True)


# ------------------------------------------------------------------
# Startup / shutdown
# ------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _seed_admin()
    _load_blockchain()
    print(f"[startup] SQLite database: {settings.db_path}")
    yield


def _seed_admin() -> None:
    """Create the default admin account when the table is empty."""
    db = SessionLocal()
    try:
        if not db.query(Admin).first():
            db.add(
                Admin(
                    email=settings.admin_email,
                    password_hash=hash_password(settings.admin_password),
                )
            )
            db.commit()
            print(f"[startup] Admin account created: {settings.admin_email}")
    finally:
        db.close()


def _load_blockchain() -> None:
    """Rebuild the in-memory blockchain from persisted blocks."""
    db = SessionLocal()
    try:
        blocks = (
            db.query(BlockchainBlock).order_by(BlockchainBlock.block_index).all()
        )
        if blocks:
            blockchain.load_from_db(blocks)
            print(f"[startup] Blockchain loaded – {len(blocks)} blocks")
        else:
            genesis = blockchain.create_genesis_block()
            db.add(
                BlockchainBlock(
                    block_index=genesis.index,
                    timestamp=genesis.timestamp,
                    data=json.dumps(genesis.data),
                    previous_hash=genesis.previous_hash,
                    block_hash=genesis.hash,
                )
            )
            db.commit()
            print("[startup] Blockchain initialized with genesis block")
    finally:
        db.close()


# ------------------------------------------------------------------
# Application
# ------------------------------------------------------------------

app = FastAPI(
    title="Fake Product Detection System",
    version="1.0.0",
    lifespan=lifespan,
)

class CORSMiddlewareCustom:
    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers_dict = dict(scope.get("headers", []))
        origin = headers_dict.get(b"origin", b"").decode()

        if scope["method"] == "OPTIONS":
            response = Response(
                status_code=200,
                headers={
                    "Access-Control-Allow-Origin": origin or "*",
                    "Access-Control-Allow-Credentials": "true",
                    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS, PATCH",
                    "Access-Control-Allow-Headers": "Content-Type, Authorization",
                },
            )
            await response(scope, receive, send)
            return

        async def send_with_cors(message):
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                cors_headers = [
                    (b"access-control-allow-origin", (origin or "*").encode()),
                    (b"access-control-allow-credentials", b"true"),
                    (b"access-control-allow-methods", b"GET, POST, PUT, DELETE, OPTIONS, PATCH"),
                    (b"access-control-allow-headers", b"Content-Type, Authorization"),
                ]
                headers.extend(cors_headers)
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_with_cors)

app.add_middleware(CORSMiddlewareCustom)

app.mount("/qr_codes", StaticFiles(directory=str(QR_DIR)), name="qr_codes")

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(manufacturer.router)
app.include_router(customer.router)


@app.get("/")
def root():
    return {"message": "Fake Product Detection System API", "status": "running"}


@app.get("/api/qr/{serial_number}")
def get_qr_code(serial_number: str):
    filepath = QR_DIR / f"{serial_number}.png"
    if not filepath.exists():
        raise HTTPException(404, "QR code not found")
    return FileResponse(str(filepath), media_type="image/png")
