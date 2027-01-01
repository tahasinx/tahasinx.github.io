"""The CV as pictures, for the preview drawer: phones cannot show a PDF inside a page.

python tools/cv-pages.py        (needs: pip install pymupdf pillow)

Run it after every change of the PDF. It writes assets/cv/page-N.webp and page-N-small.webp
and puts the pages, with their links, between the CV PAGES marks in index.html.
"""
import html
import re
import pymupdf
from PIL import Image

PDF = "assets/cv/CV [ Tahasin Islam ].pdf"
SAYS = ["summary, contact details, key figures and work experience", "technical skills and key projects"]

doc, out = pymupdf.open(PDF), []
stamp = re.sub(r"\D", "", doc.metadata.get("modDate") or "")[:12] or "1"  # browsers fetch new pictures when the PDF is new
for n, page in enumerate(doc, 1):
    w, h = page.rect.width, page.rect.height
    for name, width in ((f"page-{n}", 1600), (f"page-{n}-small", 900)):
        p = page.get_pixmap(matrix=pymupdf.Matrix(width / w, width / w))
        Image.frombytes("RGB", (p.width, p.height), p.samples).save(f"assets/cv/{name}.webp", quality=76, method=6)
        if width == 1600:
            size = f'width="{p.width}" height="{p.height}"'
    says = f"CV, page {n} of {len(doc)}" + (f": {SAYS[n - 1]}" if n <= len(SAYS) else "")
    out.append(f'            <div class="cv_page">\n                <img src="assets/cv/page-{n}.webp?v={stamp}" srcset="assets/cv/page-{n}-small.webp?v={stamp} 900w, assets/cv/page-{n}.webp?v={stamp} 1600w" sizes="(max-width: 800px) 100vw, 760px" {size} loading="lazy" alt="{says}">')
    for link in sorted((l for l in page.get_links() if l.get("uri")), key=lambda l: l["from"].y0):
        r, u = link["from"], link["uri"]
        at = f"left:{r.x0 / w:.2%};top:{(r.y0 - 2) / h:.2%};width:{r.width / w:.2%};height:{(r.height + 4) / h:.2%}"
        new = "" if u.startswith("mailto:") else ' target="_blank" rel="noopener"'
        out.append(f'                <a href="{html.escape(u)}"{new} style="{at}" aria-label="{html.escape(re.sub("^(https?://|mailto:)", "", u))}"></a>')
    out.append("            </div>")

with open("index.html", encoding="utf8", newline="") as f:
    s = f.read()
nl = "\r\n" if "\r\n" in s else "\n"
s, k = re.subn(r"(<!-- CV PAGES[^\n]*-->).*?([ ]*<!-- /CV PAGES -->)", lambda m: m[1] + nl + nl.join(out) + nl + m[2], s, flags=re.S)
assert k == 1, "marks not found in index.html"
with open("index.html", "w", encoding="utf8", newline="") as f:
    f.write(s)
print(len(doc), "pages,", stamp)
