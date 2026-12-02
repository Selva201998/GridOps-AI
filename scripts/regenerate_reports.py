#!/usr/bin/env python3
"""Build standalone GridOps AI HTML/PDF reports from the versioned Markdown sources.

By default, historical screenshots are replaced with a notice so WGI-branded
images cannot silently reappear in freshly generated documents.
Use --include-screenshots ONLY after recapturing and reviewing all image assets.
"""
from __future__ import annotations

import argparse
import html
import re
from pathlib import Path

import markdown
from weasyprint import HTML

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
REPORTS = (
    "GridOps_AI_Product_Report",
    "GridOps_AI_Product_Report_DE",
)
CSS = """
@page {size: A4; margin: 18mm 16mm 18mm 16mm;
  @bottom-center { content: "GridOps AI • Prototype / Non-operational | " counter(page);
  color: #64748b; font-size: 9px; }}
body { font-family: "DejaVu Sans", sans-serif; font-size: 10px;
  line-height: 1.5; color: #172436; }
h1 { font-size: 23px; color: #0c2b4d; border-bottom: 3px solid #1976c9; padding-bottom: 9px; }
h2 { font-size: 16px; color: #125487; margin-top: 21px; break-after: avoid; }
h3 { font-size: 12px; color: #125487; break-after: avoid; }
p, li { orphans: 3; widows: 3; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f2f6fa; padding: 9px; font-size: 8px; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 0.9em; }
table { border-collapse: collapse; width: 100%; font-size: 9px; }
th, td { padding: 6px; border: 1px solid #d5e0ea; vertical-align: top; }
th { background: #e9f2f9; }
blockquote { border-left: 4px solid #dc8e28; padding-left: 10px; color: #455369; }
img { max-width: 100%; height: auto; }
a { color: #0867ad; text-decoration: none; }
hr { border: 0; border-top: 1px solid #cad7e2; }
.screenshot-note { color: #64748b; border: 1px dashed #93a6b8;
  background: #f8fafc; padding: 10px; margin: 10px 0; }
"""

def render_source(text: str, include_screenshots: bool) -> str:
    # Normalize legacy Windows-local image URLs as well as relative figure links.
    text = re.sub(
        r"!\[([^\]]*)\]\((?:file:///[^)\n]*/)?(?:figures/)?(fig\d+_[^)/\n]+\.(?:png|jpg|jpeg))\)",
        lambda m: f"![{m.group(1)}](figures/{m.group(2)})",
        text,
        flags=re.I,
    )
    if not include_screenshots:
        text = re.sub(
            r"!\[([^\]]*)\]\(figures/[^)\n]+\)",
            lambda m: "\n\n> Screenshot omitted: regenerate and review the current GridOps AI UI capture before publishing.\n\n",
            text,
        )
    return markdown.markdown(
        text, extensions=["extra", "toc", "sane_lists", "admonition"], output_format="html5"
    )

def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--include-screenshots", action="store_true",
                   help="Only use after confirming all screenshots show GridOps AI")
    args = p.parse_args()
    for name in REPORTS:
        source = DOCS / f"{name}.md"
        body = render_source(source.read_text(encoding="utf-8"), args.include_screenshots)
        title = "GridOps AI | Technical Report" + (" (DE)" if name.endswith("_DE") else "")
        output = ("<!doctype html><html lang='en'><head><meta charset='utf-8'>"
                  f"<title>{html.escape(title)}</title><style>{CSS}</style></head>"
                  f"<body>{body}</body></html>")
        (DOCS / f"{name}.html").write_text(output, encoding="utf-8")
        HTML(string=output, base_url=str(DOCS)).write_pdf(str(DOCS / f"{name}.pdf"))
        print(f"Generated {name}.html and {name}.pdf")
    if not args.include_screenshots:
        print("Historic screenshots intentionally omitted pending fresh captures.")

if __name__ == "__main__":
    main()
