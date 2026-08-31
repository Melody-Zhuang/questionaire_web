import sys
sys.path.insert(0, __import__('pathlib').Path(sys.executable).parent.parent.parent.as_posix())
from pypdf import PdfReader
from pathlib import Path
out = Path("extracted"); out.mkdir(exist_ok=True)
for p in sorted(Path("pdfs").glob("*.pdf")):
    r = PdfReader(str(p))
    txt = []
    for i, pg in enumerate(r.pages):
        t = pg.extract_text() or ""
        txt.append(f"--- page {i+1} ---\n{t}")
    (out / (p.stem + ".txt")).write_text("\n".join(txt), encoding="utf-8")
    print(p.stem, len(r.pages), "pages ->", sum(len(x) for x in txt), "chars")
