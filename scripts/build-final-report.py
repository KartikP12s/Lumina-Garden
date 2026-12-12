"""Render the final post-mortem from its Markdown source and check submission links."""
from html import escape
from pathlib import Path
import re

import fitz
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parents[1] / "docs"
SOURCE = ROOT / "Assignment-7-Report.md"
OUTPUT = ROOT / "Assignment-7-Report.pdf"
GREEN = colors.HexColor("#225643")
INK = colors.HexColor("#1f302b")
PALE = colors.HexColor("#edf4ef")
WIDTH = 512
LEFT = (letter[0] - WIDTH) / 2

styles = {
    "title": ParagraphStyle("Title", fontName="Helvetica-Bold", fontSize=31, leading=33, textColor=GREEN, spaceAfter=8),
    "heading": ParagraphStyle("Section", fontName="Helvetica-Bold", fontSize=15, leading=18, textColor=GREEN, spaceBefore=11, spaceAfter=6),
    "body": ParagraphStyle("Body", fontName="Helvetica", fontSize=10.4, leading=14.2, textColor=INK, spaceAfter=8),
    "list": ParagraphStyle("List", fontName="Helvetica", fontSize=10.4, leading=14.2, textColor=INK, leftIndent=16, firstLineIndent=-16, spaceAfter=6),
    "caption": ParagraphStyle("Caption", fontName="Helvetica-Bold", fontSize=9, leading=13, textColor=GREEN, alignment=TA_LEFT),
}


def inline(text):
    text = escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    return re.sub(r"\[([^\]]+)\]\((https://[^)]+)\)", r'<link href="\2" color="#225643"><u>\1</u></link>', text)


def table(block):
    rows = [[cell.strip() for cell in line.strip("|").split("|")] for line in block.splitlines()]
    grid = Table([rows[0], *rows[2:]], colWidths=[176, 65, 85, 82, 104], hAlign="LEFT")
    grid.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [PALE, colors.white]),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LINEBELOW", (0, -1), (-1, -1), .5, GREEN),
    ]))
    return [grid, Spacer(1, 8)]


def comparison(block):
    images = []
    labels = []
    for alt, path in re.findall(r"!\[([^\]]+)\]\(([^)]+)\)", block):
        image_width = (WIDTH - 10) / 2
        images.append(Image(str(ROOT / path), width=image_width, height=image_width * 1000 / 1440))
        labels.append(Paragraph(escape(alt), styles["caption"]))
    pair = Table([images, labels], colWidths=[WIDTH / 2] * 2, hAlign="LEFT")
    pair.setStyle(TableStyle([
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
    ]))
    return pair


def flowables(source):
    for block in source.strip().split("\n\n"):
        if block == "---":
            yield PageBreak()
        elif block.startswith("## "):
            heading, _, rest = block.partition("\n")
            yield Paragraph(inline(heading[3:]), styles["heading"])
            if rest:
                yield Paragraph(inline(rest), styles["body"])
        elif block.startswith("# "):
            title, _, subtitle = block.partition("\n")
            yield Paragraph(inline(title[2:]), styles["title"])
            yield Paragraph(inline(subtitle), styles["body"])
        elif block.startswith("|"):
            yield from table(block)
        elif block.startswith("!["):
            yield comparison(block)
        elif block.startswith("- ") or re.match(r"\d+\. ", block):
            for line in block.splitlines():
                yield Paragraph(inline(re.sub(r"^- ", "• ", line)), styles["list"])
        else:
            yield Paragraph(inline(block), styles["body"])


def footer(canvas, document):
    canvas.setStrokeColor(GREEN)
    canvas.setLineWidth(.4)
    canvas.line(LEFT, 37, LEFT + WIDTH, 37)
    canvas.setFillColor(INK)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(LEFT, 24, "LUMINAGARDEN · CS 549 · FINAL RELEASE 1.0")
    canvas.drawRightString(LEFT + WIDTH, 24, str(document.page))


def build():
    source = SOURCE.read_text()
    document = SimpleDocTemplate(
        str(OUTPUT), pagesize=letter, title="LuminaGarden · Assignment 7 Post-Mortem",
        author="Kartik Patel and Safa Akbar", leftMargin=LEFT - 6, rightMargin=LEFT - 6,
        topMargin=40, bottomMargin=46,
    )
    document.build(list(flowables(source)), onFirstPage=footer, onLaterPages=footer)
    expected_links = set(re.findall(r"\]\((https://[^)]+)\)", source))
    with fitz.open(OUTPUT) as pdf:
        links = {link.get("uri") for page in pdf for link in page.get_links()}
        if len(pdf) > 4 or expected_links - links:
            raise RuntimeError(f"Invalid report: {len(pdf)} pages, missing links {expected_links - links}")
        print(f"{OUTPUT.name}: {len(pdf)} pages and {len(expected_links)} verified link targets")


if __name__ == "__main__":
    build()
