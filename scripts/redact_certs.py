# /// script
# requires-python = ">=3.11"
# dependencies = ["pymupdf>=1.24"]
# ///
"""Redact certificate PDFs with black bars. Originals are only ever read.

  uv run scripts/redact_certs.py <originals-dir> <out-dir> --mode ids      # ID numbers only
  uv run scripts/redact_certs.py <originals-dir> <out-dir> --mode public   # + personal details, for the CV

--mode ids works on any PDF: it finds 10-digit Saudi ID/Iqama numbers (and 10-digit dates
of birth) by text. --mode public also needs scripts/redact.local.json (gitignored; see
redact.example.json): which words to hide, which files to publish, and fixed boxes for
scans whose text layer is too garbled to search.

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

import pymupdf

ID = re.compile(r"(?<!\d)[12]\d{9}(?!\d)")
CONFIG = Path(__file__).with_name("redact.local.json")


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
    return [r + (-2, -2, 2, 2) for r in out]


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
        if not cfg and n == 0:
            continue  # nothing to hide: don't copy it
        doc.save(a.out / name, garbage=4, deflate=True)

        left = sum(len(ID.findall(p.get_text())) for p in pymupdf.open(a.out / name))
        print(f"{n:2} bars, {left} IDs left in text | {name}")
        if left:
            print("   !! ID still present", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
