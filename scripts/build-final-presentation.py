"""Build the editable final deck and a matching static PDF.

Capture with scripts/capture-final-presentation.mjs, then encode the resulting
frame manifest as docs/LuminaGarden-Final-Demo.mp4 with FFmpeg:

ffmpeg -f concat -safe 0 -i "$(cat artifacts/final-presentation/demo-manifest.txt)" \
  -an -c:v libx264 -pix_fmt yuv420p -r 25 -movflags +faststart \
  docs/LuminaGarden-Final-Demo.mp4
"""
from io import BytesIO
from pathlib import Path
import json
import re

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Pt
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
CAPTURES = ROOT / 'artifacts/final-presentation'
EVIDENCE = DOCS / 'feature-complete'
BASENAME = 'LuminaGarden-Final-Presentation'
VIDEO = DOCS / 'LuminaGarden-Final-Demo.mp4'
URL = 'https://lumina-garden-zeta.vercel.app/'
BG, PANEL, EDGE = '0A1615', '132725', '35524A'
WHITE, MUTED, LIME, PINK = 'EFF7E9', 'B3C7BD', 'C5E5A0', 'EBABD8'
WIDTH, HEIGHT = 960, 540


def rgb(color):
    return RGBColor.from_string(color)


def pdf_color(color):
    return HexColor('#' + color)


class Deck:
    """Draw each slide to PowerPoint and PDF using a shared layout."""

    def __init__(self):
        self.powerpoint = Presentation()
        self.powerpoint.slide_width = Pt(WIDTH)
        self.powerpoint.slide_height = Pt(HEIGHT)
        self.powerpoint.core_properties.title = 'LuminaGarden Final Presentation'
        self.powerpoint.core_properties.author = 'Kartik Patel and Safa Akbar'
        self.pdf = canvas.Canvas(str(DOCS / f'{BASENAME}.pdf'), pagesize=(WIDTH, HEIGHT))
        self.pdf.setTitle('LuminaGarden Final Presentation')
        self.pdf.setAuthor('Kartik Patel and Safa Akbar')
        fonts = Path('/System/Library/Fonts/Supplemental')
        self.regular, self.bold = 'Helvetica', 'Helvetica-Bold'
        if (fonts / 'Arial.ttf').exists() and (fonts / 'Arial Bold.ttf').exists():
            self.regular, self.bold = 'SlideArial', 'SlideArialBold'
            pdfmetrics.registerFont(TTFont(self.regular, fonts / 'Arial.ttf'))
            pdfmetrics.registerFont(TTFont(self.bold, fonts / 'Arial Bold.ttf'))
        self.index = 0

    def page(self, notes, section=None, title=None, subtitle=None):
        if self.index:
            self.pdf.showPage()
        self.index += 1
        self.slide = self.powerpoint.slides.add_slide(self.powerpoint.slide_layouts[6])
        self.slide.background.fill.solid()
        self.slide.background.fill.fore_color.rgb = rgb(BG)
        self.pdf.setFillColor(pdf_color(BG))
        self.pdf.rect(0, 0, WIDTH, HEIGHT, fill=1, stroke=0)
        self.slide.notes_slide.notes_text_frame.text = notes
        self.rule(38, 505, 884)
        self.text(38, 515, 560, 'LuminaGarden   /   Kartik Patel and Safa Akbar', 10, MUTED)
        self.text(848, 515, 74, f'{self.index:02d} / 08', 10, MUTED, align='right')
        if title:
            self.text(38, 24, 884, section.upper(), 11, LIME, bold=True)
            self.text(38, 48, 884, title, 32, WHITE, bold=True)
            self.text(38, 94, 884, subtitle, 15, MUTED)

    def text(self, x, y, w, value, size=15, color=WHITE, bold=False, align='left', link=None):
        lines = value.split('\n')
        line_height = size * 1.24
        height = line_height * len(lines) + 3
        if x < 0 or y < 0 or x + w > WIDTH or y + height > HEIGHT:
            raise ValueError(f'Off-slide content on slide {self.index}: {value}')
        font = self.bold if bold else self.regular
        for line in lines:
            if pdfmetrics.stringWidth(line, font, size) > w - 1:
                raise ValueError(f'Line too wide on slide {self.index}: {line}')
        shape = self.slide.shapes.add_textbox(Pt(x), Pt(y), Pt(w), Pt(height))
        frame = shape.text_frame
        frame.clear()
        frame.word_wrap = False
        frame.margin_left = frame.margin_right = frame.margin_top = frame.margin_bottom = 0
        for index, line in enumerate(lines):
            para = frame.paragraphs[0] if index == 0 else frame.add_paragraph()
            para.alignment = PP_ALIGN.RIGHT if align == 'right' else PP_ALIGN.LEFT
            para.space_before = para.space_after = Pt(0)
            para.line_spacing = Pt(line_height)
            run = para.add_run()
            run.text = line
            run.font.name = 'Arial'
            run.font.size = Pt(size)
            run.font.bold = bold
            run.font.color.rgb = rgb(color)
            if link:
                run.hyperlink.address = link
        self.pdf.setFont(font, size)
        self.pdf.setFillColor(pdf_color(color))
        for index, line in enumerate(lines):
            baseline = HEIGHT - y - size - index * line_height
            if align == 'right':
                self.pdf.drawRightString(x + w, baseline, line)
            else:
                self.pdf.drawString(x, baseline, line)
        if link:
            self.pdf.linkURL(link, (x, HEIGHT - y - height, x + w, HEIGHT - y), thickness=0)

    def box(self, x, y, w, h, fill=PANEL, stroke=None):
        shape = self.slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Pt(x), Pt(y), Pt(w), Pt(h))
        shape.fill.solid()
        shape.fill.fore_color.rgb = rgb(fill)
        if stroke:
            shape.line.color.rgb = rgb(stroke)
            shape.line.width = Pt(0.8)
        else:
            shape.line.fill.background()
        self.pdf.setFillColor(pdf_color(fill))
        self.pdf.setStrokeColor(pdf_color(stroke or fill))
        self.pdf.setLineWidth(.8)
        self.pdf.rect(x, HEIGHT - y - h, w, h, fill=1, stroke=bool(stroke))

    def rule(self, x, y, w):
        self.box(x, y, w, 1, EDGE)

    def outline(self, x, y, w, h, ellipse=False):
        geometry = MSO_SHAPE.OVAL if ellipse else MSO_SHAPE.RECTANGLE
        shape = self.slide.shapes.add_shape(geometry, Pt(x), Pt(y), Pt(w), Pt(h))
        shape.fill.background()
        shape.line.color.rgb = rgb(LIME)
        shape.line.width = Pt(1.4)
        self.pdf.setStrokeColor(pdf_color(LIME))
        self.pdf.setLineWidth(1.4)
        if ellipse:
            self.pdf.ellipse(x, HEIGHT - y - h, x + w, HEIGHT - y, fill=0, stroke=1)
        else:
            self.pdf.rect(x, HEIGHT - y - h, w, h, fill=0, stroke=1)

    def photo(self, path, x, y, w, h, crop=None):
        if crop:
            with Image.open(path) as source:
                image = source.crop(crop)
                data = BytesIO()
                image.convert('RGB').save(data, format='PNG')
                data.seek(0)
        else:
            data = str(path)
        self.slide.shapes.add_picture(data, Pt(x), Pt(y), Pt(w), Pt(h))
        if hasattr(data, 'seek'):
            data.seek(0)
        self.pdf.drawImage(ImageReader(data), x, HEIGHT - y - h, w, h)

    def compare(self, left, right, labels, crop, y=163, width=431):
        x1, x2 = 38, 491
        height = width * (crop[3] - crop[1]) / (crop[2] - crop[0])
        for x, shot, label in zip((x1, x2), (left, right), labels):
            self.text(x, y - 22, width, label.upper(), 12, LIME, bold=True)
            self.photo(CAPTURES / f'{shot}.png', x, y, width, height, crop)
        return y + height

    def save(self):
        self.pdf.save()
        self.powerpoint.save(DOCS / f'{BASENAME}.pptx')


def notes_from_markdown():
    raw = (DOCS / 'Final-Presentation-Notes.md').read_text()
    sections = re.findall(r'(?ms)^## Slide (\d+) \| (.*?)\n\n(.*?)(?=^## |\Z)', raw)
    if [int(section[0]) for section in sections] != list(range(1, 9)):
        raise ValueError('Expected eight timed speaker-note sections.')
    return [f'{speaker}\n\n{body.strip()}' for _, speaker, body in sections]


def build():
    notes = notes_from_markdown()
    data = json.loads((EVIDENCE / 'form-comparisons.json').read_text())
    trees = next(row['plants'] for row in data['comparisons'] if row['family'] == 'tree')
    mixed = json.loads((EVIDENCE / 'benchmark-mixed.json').read_text())
    tree = json.loads((EVIDENCE / 'benchmark-tree.json').read_text())
    study = json.loads((EVIDENCE / 'study-summary.json').read_text())
    bench_rows = list(zip(mixed['results'], tree['results'], strict=True))
    p95 = max(row['p95FrameMs'] for pair in bench_rows for row in pair)
    deck = Deck()
    page = lambda i, *args: deck.page(notes[i - 1], *args)

    page(1)
    deck.box(38, 95, 51, 4, LIME)
    deck.text(38, 112, 301, 'LuminaGarden', 40, WHITE, bold=True)
    deck.text(40, 175, 296, 'Grow a small glowing\ngarden from seeds.', 25, WHITE)
    deck.text(40, 264, 278, 'Plant up to five seeds.\nMove the lantern.\nFinish when they bloom.', 18, MUTED)
    deck.text(40, 377, 267, 'OPEN LIVE GARDEN', 12, LIME, bold=True, link=URL)
    poster = CAPTURES / 'demo-poster.png'
    video_x, video_y, video_w = 350, 88, 572
    video_h = video_w * 9 / 16
    deck.slide.shapes.add_movie(str(VIDEO), Pt(video_x), Pt(video_y), Pt(video_w), Pt(video_h),
                                poster_frame_image=str(poster), mime_type='video/mp4')
    deck.pdf.drawImage(str(poster), video_x, HEIGHT - video_y - video_h, video_w, video_h)
    deck.text(350, 429, 572, 'RECORDED DEMO   /   CLICK VIDEO IN SLIDE SHOW', 12, LIME, bold=True)
    deck.text(350, 451, 572, 'The standalone MP4 plays the same recording.', 13, MUTED)

    page(2, 'Challenge 1 · Plant generation and motion', 'Same family, different silhouettes',
         'Glowing Tree at the same camera, light settings, and growth stage')
    for x, plant, descriptor in zip((38, 338, 638), trees, ('Upright and narrow', 'Branches sweep to one side', 'Shorter with a broad crown')):
        deck.box(x, 143, 284, 285, PANEL)
        deck.photo(CAPTURES / f"{plant['form'].lower()}.png", x + 12, 148, 260, 224, (378, 131, 706, 414))
        deck.text(x + 12, 380, 252, plant['form'], 19, WHITE, bold=True)
        deck.text(x + 12, 404, 254, descriptor, 13, MUTED)
    deck.text(38, 451, 884, 'Family + seed   →   form profile   →   bounded height, spread, lean, and branch angles', 17, LIME, bold=True)

    page(3, 'Challenge 1 · Plant generation and motion', 'Growth happens at each attachment',
         'Four frames of one seed over the nine-second growth sequence')
    for i, (image, caption) in enumerate((('sprout', 'Sprout'), ('stem', 'Stem'), ('branches', 'Branches'), ('mature', 'Mature'))):
        x = 38 + 224 * i
        deck.photo(CAPTURES / f'{image}.png', x, 147, 212, 218, (419, 134, 710, 433))
        deck.text(x, 374, 210, caption, 16, WHITE, bold=True)
    deck.outline(122, 330, 18, 18, ellipse=True)
    deck.box(38, 414, 884, 72, PANEL, EDGE)
    deck.text(54, 425, 852, 'local = clamp((progress − start) / (end − start), 0, 1)', 17, LIME, bold=True)
    deck.text(54, 452, 852, 'Smoothstep eases local growth. A window from 60% to 80% is halfway done at 70%.', 15, MUTED)

    page(4, 'Challenge 1 · Plant generation and motion', 'One bend keeps the whole plant together',
         'The same plants respond as the lantern switches sides. Wind is off.')
    deck.compare('lantern-left', 'lantern-right', ('Lantern left', 'Lantern right'), (385, 94, 950, 455))
    deck.box(38, 451, 884, 37, PANEL, EDGE)
    deck.text(50, 460, 861, 'Horizontal offset = (wind + lantern response) × height²', 16, LIME, bold=True)

    page(5, 'Challenge 2 · Lighting and frame cost', 'Three jobs behind the glow',
         'Same scene and lighting, with only the bloom pass switched')
    deck.compare('forms', 'bloom-on', ('Bloom off', 'Bloom on'), (402, 115, 890, 430))
    for x, name, detail in ((38, 'Emission', 'Brightens the leaf itself'),
                            (338, 'Point lights', 'Color the soil nearby'),
                            (638, 'Bloom', 'Spreads a screen-space halo')):
        deck.text(x, 453, 284, name, 17, WHITE, bold=True)
        deck.text(x, 477, 284, detail, 12, MUTED)

    page(6, 'Challenge 2 · Lighting and frame cost', 'Shadows have to bend too',
         'The lantern renders its own depth pass from the same deformed geometry.')
    deck.compare('shadows-off', 'shadows-on', ('Lantern shadow off', 'Lantern shadow on'), (475, 282, 845, 492))
    for x in (38, 491):
        deck.outline(x + 92, 240, 144, 67)
    deck.box(38, 440, 884, 48, PANEL, EDGE)
    deck.text(52, 456, 856, 'Shared vertex bend   →   visible material + custom depth material   →   matched shadows', 15, LIME, bold=True)

    page(7, 'Challenge 2 · Lighting and frame cost', 'Steady frames and reported stutter',
         'WebGL benchmark on Apple M2 / Chrome 157 / 1440 × 1000 / device pixel ratio 1')
    deck.box(38, 145, 562, 329, PANEL, EDGE)
    deck.text(58, 163, 519, 'Triangles per rendered frame', 19, WHITE, bold=True)
    deck.box(58, 205, 12, 12, LIME)
    deck.text(77, 201, 116, 'Mixed families', 13, MUTED)
    deck.box(200, 205, 12, 12, PINK)
    deck.text(219, 201, 130, 'All trees', 13, MUTED)
    max_triangles = max(r['triangles'] for pair in bench_rows for r in pair)
    for i, pair in enumerate(bench_rows):
        y = 234 + i * 61
        deck.text(58, y + 6, 75, f"{pair[0]['plants']} plants", 14, WHITE)
        for j, (row, color) in enumerate(zip(pair, (LIME, PINK))):
            width = 347 * row['triangles'] / max_triangles
            deck.box(137, y + 20 * j, width, 13, color)
            deck.text(144 + width, y + 20 * j - 2, 81, f"{row['triangles']:,}", 12, WHITE)
    deck.rule(58, 419, 519)
    deck.text(58, 433, 520, f"5 plants   ·   {tree['results'][-1]['drawCalls']} draw calls   ·   ~60 FPS   ·   ≤{p95:.1f} ms p95", 16, LIME, bold=True)
    deck.box(619, 145, 303, 329, PANEL, EDGE)
    deck.text(641, 165, 260, 'The interaction matters', 19, WHITE, bold=True)
    deck.text(641, 214, 260, '3 of 5 classmates', 25, PINK, bold=True)
    deck.text(641, 254, 260, 'reported stutter moving the\nlantern with 4–5 plants.', 16, WHITE)
    deck.rule(641, 323, 258)
    deck.text(641, 341, 260, 'Next check', 15, LIME, bold=True)
    deck.text(641, 369, 258, 'Repeat rapid lantern motion.\nCompare p95 and worst frames.', 14, MUTED)

    page(8, 'Closing', 'What we would fix first', f'{study["eligible_completed_subjects"]} peer interviews informed the priorities.')
    deck.photo(CAPTURES / 'bloom-on.png', 434, 147, 488, 274, (300, 86, 1010, 485))
    for y, title, detail in ((163, 'Make actions easier to find', 'Clarify lantern controls and when to finish.'),
                             (253, 'Preserve the silhouette', 'Tune bloom and shadow readability.'),
                             (343, 'Measure the reported stutter', 'Profile the lantern at four and five plants.')):
        deck.text(38, y, 386, title, 18, WHITE, bold=True)
        deck.text(38, y + 29, 386, detail, 13, MUTED)
    deck.text(38, 458, 300, 'Questions?', 26, LIME, bold=True)
    deck.text(468, 458, 454, 'PLAY LUMINAGARDEN', 12, LIME, bold=True, align='right', link=URL)
    deck.save()


if __name__ == '__main__':
    build()
