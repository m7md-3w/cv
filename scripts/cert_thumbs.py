# /// script
# requires-python = ">=3.11"
# dependencies = ["pymupdf>=1.24"]
# ///
"""First-page previews of the (already redacted) certificates, for the hover preview.

  uv run scripts/cert_thumbs.py     # public/certificates/*.pdf -> public/certificates/thumbs/*.jpg

Run it again whenever a certificate is added or replaced, and commit the images.
"""
from pathlib import Path

import pymupdf

SRC = Path("public/certificates")
OUT = SRC / "thumbs"
WIDTH = 440  # px; shown at ~220 css px, so sharp on 2x screens

OUT.mkdir(exist_ok=True)
for pdf in sorted(SRC.glob("*.pdf")):
    page = pymupdf.open(pdf)[0]
    zoom = WIDTH / page.rect.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
    out = OUT / f"{pdf.stem}.jpg"
    pix.save(out, jpg_quality=72)
    print(f"{out}  {pix.width}x{pix.height}  {out.stat().st_size // 1024} KB")
