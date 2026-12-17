# /// script
# requires-python = ">=3.11"
# dependencies = ["pymupdf>=1.24", "opencv-python-headless>=4.8", "numpy"]
# ///
"""Redact certificate PDFs with black bars. Originals are only ever read.

  uv run scripts/redact_certs.py <originals-dir> <out-dir> --mode ids      # ID numbers only
  uv run scripts/redact_certs.py <originals-dir> <out-dir> --mode public   # + personal details, for the CV

--mode ids works on any PDF: it finds 10-digit Saudi ID/Iqama numbers (and 10-digit dates
of birth) by text. --mode public also needs scripts/redact.local.json (gitignored; see
redact.example.json): which words to hide, which files to publish, and fixed boxes for
scans whose text layer is too garbled to search.

--mode public also closes the ways back to the original: every QR code gets a bar (issuers
like Yanfaa link theirs to the full, unredacted certificate) and every link is deleted
(EF SET links to its hosted copy). The output is checked: no QR may still decode, no link
may remain.

What a bar removes, for real:
  - the text under it (it can't be copied or searched), and
  - the image pixels under it (on scans, the visible text IS the image).
Nothing else in the document changes. Stamps and seals are never covered.

Always look at the output: a PDF without a text layer (a plain photo/scan) has nothing to
search, so only the fixed boxes apply to it.
"""

import argparse
import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np
import pymupdf

ID = re.compile(r"(?<!\d)[12]\d{9}(?!\d)")
# verification codes, and printed page addresses that carry a record number
CODE = re.compile(r"\b[0-9a-f]{24,}\b|https?://\S*\d{6,}", re.I)
CONFIG = Path(__file__).with_name("redact.local.json")
QR_DPI = 300  # small QR codes on a full-page render are missed below ~300 dpi
qr = cv2.QRCodeDetector()


def as_array(pix: pymupdf.Pixmap) -> np.ndarray:
    if pix.alpha or pix.n != 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)  # gray/CMYK/alpha -> RGB
        if pix.alpha:
            pix = pymupdf.Pixmap(pix, 0)
    return np.frombuffer(pix.samples, np.uint8).reshape(pix.h, pix.w, 3).copy()


def render(page: pymupdf.Page) -> np.ndarray:
    return as_array(page.get_pixmap(dpi=QR_DPI, alpha=False))


def qr_rects(page: pymupdf.Page) -> list[pymupdf.Rect]:
    """Every QR code on the page, found two ways: embedded images that decode as one,
    and anything that looks like one on the rendered page (vector QRs, QRs inside scans)."""
    out = []
    for xref, *_ in page.get_images(full=True):
        pix = pymupdf.Pixmap(page.parent, xref)
        if pix.colorspace is None:
            continue  # a stencil mask, not a picture
        img = as_array(pix)
        img = cv2.copyMakeBorder(img, 20, 20, 20, 20, cv2.BORDER_CONSTANT, value=(255, 255, 255))
        if qr.detectAndDecode(img)[0]:
            out += page.get_image_rects(xref)
    found, corners = qr.detectMulti(render(page))
    if found:
        scale = 72 / QR_DPI
        for c in corners:
            (x0, y0), (x1, y1) = c.min(axis=0) * scale, c.max(axis=0) * scale
            out.append(pymupdf.Rect(x0, y0, x1, y1))
    return [r + (-3, -3, 3, 3) for r in out]


def leftover_qrs(doc: pymupdf.Document) -> list[str]:
    found = []
    for page in doc:
        ok, data, *_ = qr.detectAndDecodeMulti(render(page))
        found += [d for d in data if d] if ok else []
    return found


def load_config() -> dict:
    if not CONFIG.exists():
        sys.exit(f"--mode public needs {CONFIG.name} (copy redact.example.json)")
    cfg = json.loads(CONFIG.read_text())
    any_of = lambda pats: re.compile("|".join(f"(?:{p})" for p in pats), re.I) if pats else None
    return {
        "surname": any_of(cfg.get("surname", [])),
        "name_parts": any_of(cfg.get("name_parts", [])),
        "first_name": re.compile(cfg["first_name"], re.I) if cfg.get("first_name") else None,
        "public": cfg.get("public", {}),
        "manual": cfg.get("manual", {}),
    }


def rects_for(page: pymupdf.Page, cfg: dict | None, prefix: str) -> list[pymupdf.Rect]:
    words = page.get_text("words")
    out = [pymupdf.Rect(w[:4]) for w in words if ID.search(w[4])]
    if cfg:
        out += [pymupdf.Rect(w[:4]) for w in words if CODE.search(w[4])]
        # name parts like "al" only count on the same line as the first name
        first_lines = [w[1] for w in words if cfg["first_name"] and cfg["first_name"].match(w[4])]
        for w in words:
            same_line = any(abs(w[1] - y) < 4 for y in first_lines)
            if (cfg["surname"] and cfg["surname"].match(w[4])) or (
                same_line and cfg["name_parts"] and cfg["name_parts"].match(w[4])
            ):
                out.append(pymupdf.Rect(w[:4]))
        if page.number == 0:
            out += [pymupdf.Rect(r) for r in cfg["manual"].get(prefix, [])]
    out = [r + (-2, -2, 2, 2) for r in out]
    if cfg:
        out += qr_rects(page)
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("src", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--mode", choices=["public", "ids"], required=True)
    a = ap.parse_args()
    cfg = load_config() if a.mode == "public" else None
    a.out.mkdir(parents=True, exist_ok=True)

    for f in sorted(a.src.glob("*.pdf")):
        if cfg:
            prefix = next((p for p in cfg["public"] if f.name.startswith(p)), None)
            if prefix is None:
                continue
            name = cfg["public"][prefix]
        else:
            prefix, name = f.name[:10], f.name

        doc = pymupdf.open(f)
        n = 0
        for page in doc:
            for r in rects_for(page, cfg, prefix):
                page.add_redact_annot(r, fill=(0, 0, 0))
                n += 1
            page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_PIXELS)
            if cfg:
                for link in page.get_links():
                    page.delete_link(link)
        if not cfg and n == 0:
            continue  # nothing to hide: don't copy it
        if cfg:
            # browsers show the title in the tab, and EF SET puts the full name in it
            doc.set_metadata({})
            doc.del_xml_metadata()
        doc.save(a.out / name, garbage=4, deflate=True)

        saved = pymupdf.open(a.out / name)
        left = sum(len(ID.findall(p.get_text())) for p in saved)
        print(f"{n:2} bars, {left} IDs left in text | {name}")
        if left:
            print("   !! ID still present", file=sys.stderr)
            return 1
        if cfg:
            links = sum(len(p.get_links()) for p in saved)
            qrs = leftover_qrs(saved)
            if saved.metadata.get("title") or saved.metadata.get("author") or saved.get_xml_metadata():
                print("   !! document metadata still present", file=sys.stderr)
                return 1
            codes = sum(len(CODE.findall(p.get_text())) for p in saved)
            if links or qrs or codes:
                print(f"   !! {codes} codes, {links} links, QR codes still readable: {qrs}", file=sys.stderr)
                return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
