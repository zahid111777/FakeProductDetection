from pathlib import Path

import qrcode

QR_DIR = Path(__file__).resolve().parent.parent.parent / "qr_codes"
QR_DIR.mkdir(exist_ok=True)


def generate_qr_code(serial_number: str) -> str:
    """Create a QR-code PNG for *serial_number* and return the relative filename."""
    img = qrcode.make(serial_number)
    filename = f"{serial_number}.png"
    img.save(QR_DIR / filename)
    return filename
