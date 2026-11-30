"""Export the same workbook SVG pages as small, searchable vector PDFs."""
import argparse
import json
import os
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

NUMBER = r"[-+]?(?:[0-9]*[.][0-9]+|[0-9]+[.]?)(?:[eE][-+]?[0-9]+)?"
INHERITED = ("fill", "stroke", "color", "stroke-width", "stroke-linecap", "stroke-linejoin",
             "stroke-dasharray", "fill-opacity", "stroke-opacity", "font-size", "font-family",
             "font-weight", "text-anchor")
FONTS = {}


def configure_fonts():
    """Use embedded subsets of installed fonts when the matching set is present."""
    windows = os.environ.get("WINDIR")
    if not windows:
        return
    directory = Path(windows) / "Fonts"
    filenames = {"Helvetica": "arial.ttf", "Helvetica-Bold": "arialbd.ttf",
                 "Times-Roman": "times.ttf", "Times-Bold": "timesbd.ttf",
                 "Courier": "cour.ttf", "Courier-Bold": "courbd.ttf"}
    if not all((directory / filename).is_file() for filename in filenames.values()):
        return
    for original, filename in filenames.items():
        name = "Workbook-" + original
        registerFont(TTFont(name, str(directory / filename)))
        FONTS[original] = name


def values(text):
    return [float(part) for part in re.findall(NUMBER, text)]


def svg_color(value, style):
    if value == "currentColor":
        value = style["color"]
    if value.startswith("rgb("):
        return colors.Color(*(channel / 255 for channel in values(value)))
    return colors.toColor(value)


def transform(pdf, spec):
    for name, opts in re.findall(r"(\w+)\(([^()]*)\)", spec):
        args = values(opts)
        if name == "translate":
            pdf.translate(args[0], args[1] if len(args) == 2 else 0)
        elif name == "scale":
            pdf.scale(args[0], args[-1])
        else:
            raise ValueError(f"Unsupported vector transform: {name}")


def svg_path(pdf, spec):
    tokens = re.findall(f"[A-Za-z]|{NUMBER}", spec)
    if re.sub(r"[\s,]+", "", spec) != "".join(tokens):
        raise ValueError(f"Unreadable vector path: {spec[:80]}")
    output = pdf.beginPath()
    current, start = (0, 0), (0, 0)
    command, index = None, 0
    arguments = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "Q": 4, "Z": 0}
    while index < len(tokens):
        if tokens[index].isalpha():
            command = tokens[index]
            index += 1
        if command is None or command.upper() not in arguments:
            raise ValueError(f"Unsupported vector path command {command}")
        name = command.upper()
        count = arguments[name]
        args = [float(t) for t in tokens[index:index + count]]
        if len(args) != count:
            raise ValueError("Incomplete vector path")
        index += count
        rel = command.islower()
        x, y = current
        if name == "Z":
            output.close()
            current, command = start, None
            continue
        if name == "H":
            point = ((x if rel else 0) + args[0], y)
        elif name == "V":
            point = (x, (y if rel else 0) + args[0])
        else:
            points = [((x if rel else 0) + a, (y if rel else 0) + b)
                      for a, b in zip(args[::2], args[1::2])]
            point = points[-1]
        if name == "M":
            output.moveTo(*point)
            start = point
            command = "l" if rel else "L"
        elif name == "C":
            output.curveTo(*points[0], *points[1], *point)
        elif name == "Q":
            tx, ty = points[0]
            px, py = point
            output.curveTo(x + 2*(tx-x)/3, y + 2*(ty-y)/3,
                           px + 2*(tx-px)/3, py + 2*(ty-py)/3, px, py)
        else:
            output.lineTo(*point)
        current = point
    return output


class VectorPage:
    def __init__(self, pdf, book, url):
        self.pdf, self.book, self.url = pdf, book, url

    def draw(self, elem, inherited=None, opacity=1, depth=0):
        tag = elem.tag.split("}")[-1]
        if tag in {"title", "desc"}:
            return
        p, a = self.pdf, elem.attrib
        style = dict(inherited or {"fill": "#000000", "stroke": "none", "color": "#202923"})
        style.update({key: a[key] for key in INHERITED if key in a})
        opacity *= float(a.get("opacity", "1"))
        p.saveState()
        if a.get("transform"):
            transform(p, a["transform"])
        def v(key, default=0):
            return float(a.get(key, default))
        is_fill, is_stroke = style["fill"] != "none", style["stroke"] != "none"
        if is_fill:
            p.setFillColor(svg_color(style["fill"], style))
            p.setFillAlpha(opacity*float(style.get("fill-opacity", "1")))
        if is_stroke:
            p.setStrokeColor(svg_color(style["stroke"], style))
            p.setStrokeAlpha(opacity*float(style.get("stroke-opacity", "1")))
            p.setLineWidth(float(style.get("stroke-width", "1")))
            p.setLineCap({"butt": 0, "round": 1, "square": 2}[style.get("stroke-linecap", "butt")])
            p.setLineJoin({"miter": 0, "round": 1, "bevel": 2}[style.get("stroke-linejoin", "miter")])
            p.setDash(values(style.get("stroke-dasharray", "")))
        if tag == "svg":
            if depth:
                x, y, w, h = v("x"), v("y"), v("width"), v("height")
                sx, sy, sw, sh = values(a["viewBox"])
                clip = p.beginPath()
                clip.rect(x, y, w, h)
                p.clipPath(clip, stroke=0, fill=0)
                scale = min(w / sw, h / sh)
                p.translate(x + (w - sw*scale)/2, y + (h - sh*scale)/2)
                p.scale(scale, scale)
                p.translate(-sx, -sy)
            for child in elem:
                self.draw(child, style, opacity, depth+1)
        elif tag == "g":
            for child in elem:
                self.draw(child, style, opacity, depth+1)
        elif tag == "path":
            p.drawPath(svg_path(p, a["d"]), stroke=int(is_stroke), fill=int(is_fill))
        elif tag == "rect":
            p.rect(v("x"), v("y"), v("width"), v("height"), stroke=int(is_stroke), fill=int(is_fill))
        elif tag in {"circle", "ellipse"}:
            r = v("r")
            x, y, rx, ry = v("cx"), v("cy"), v("rx", r), v("ry", r)
            p.ellipse(x-rx, y-ry, x+rx, y+ry, stroke=int(is_stroke), fill=int(is_fill))
        elif tag == "polygon":
            points = values(a["points"])
            poly = p.beginPath()
            poly.moveTo(*points[:2])
            for x, y in zip(points[2::2], points[3::2]):
                poly.lineTo(x, y)
            poly.close()
            p.drawPath(poly, stroke=int(is_stroke), fill=int(is_fill))
        elif tag == "line":
            p.line(v("x1"), v("y1"), v("x2"), v("y2"))
        elif tag == "text":
            phrase = "".join(elem.itertext())
            base = style.get("font-family", "Helvetica")
            bold = style.get("font-weight", "normal") in ("bold", "700")
            original = ("Times-Bold" if bold else "Times-Roman") if base == "Times" else base+("-Bold" if bold else "")
            font = FONTS.get(original, original)
            size = float(style.get("font-size", "16"))
            width = stringWidth(phrase, font, size)
            align = style.get("text-anchor", "start")
            x = v("x") - (width/2 if align == "middle" else width if align == "end" else 0)
            if depth == 1 and (x < 39 or x + width > self.book["width"]-39):
                raise ValueError(f"Editorial text outside safe margins: {phrase!r} ({x:.1f}, {x+width:.1f})")
            if is_fill:
                p.setFont(font, size)
                p.translate(x, v("y"))
                p.scale(1, -1)
                p.drawString(0, 0, phrase)
                if phrase == self.url:
                    p.linkURL(self.url, (0, -2, width, size+2), relative=1)
        else:
            raise ValueError(f"Unsupported SVG element: {tag}")
        p.restoreState()


def export_book(book, url, output):
    target = output / book["filename"]
    width, height = book["width"], book["height"]
    pdf = canvas.Canvas(str(target), pagesize=(width, height), pageCompression=1, invariant=1,
                        initialFontName=FONTS.get("Helvetica", "Helvetica"))
    pdf.setTitle(book["title"])
    pdf.setAuthor("Primitive Drawing")
    pdf.setSubject(book["series"]+" / printable Academy exercises")
    renderer = VectorPage(pdf, book, url)
    for item in book["pages"]:
        key = "page-" + str(item["number"])
        pdf.bookmarkPage(key)
        try:
            pdf.addOutlineEntry(item["label"], key)
            pdf.translate(0, height)
            pdf.scale(1, -1)
            renderer.draw(ET.fromstring(item["svg"]))
            pdf.showPage()
        except Exception as exc:
            raise ValueError(f'{book["filename"]}, page {item["number"]}: {exc}') from exc
    pdf.save()
    reader = PdfReader(target)
    if len(reader.pages) != len(book["pages"]):
        raise ValueError(f"Page count mismatch in {target.name}")
    exercises, answers = [], []
    for page, item in zip(reader.pages, book["pages"]):
        if abs(float(page.mediabox.width)-width)>.02 or abs(float(page.mediabox.height)-height)>.02 or len(page.images):
            raise ValueError(f"Page dimensions or vector content failed in {target.name}")
        content = page.extract_text()
        if url not in content or f'{item["number"]} / {len(reader.pages)}' not in content:
            raise ValueError(f"Footer mismatch in {target.name} page {item['number']}")
        if item["section"] == "Practice":
            exercises += re.findall(r"EXERCISE (\d+)", content)
        if item["section"] == "Solutions":
            answers += re.findall(r"EXERCISE (\d+)", content)
    expected = [f"{i:02}" for i in range(1, len(book["steps"])+1)]
    if exercises != expected or answers != expected:
        raise ValueError(f"Exercise/solution mismatch in {target.name}")
    print(f'{target.name}: {len(reader.pages)} vector pages, {len(expected)} matched exercises.')
    return {"file": target.name, "pages": len(reader.pages), "exercises": len(expected),
            "size_pt": [width, height], "raster_images": 0, "embedded_font_subsets": bool(FONTS)}


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("output", type=Path)
    opts = arg.parse_args()
    configure_fonts()
    opts.output.mkdir(exist_ok=True, parents=True)
    script = Path(__file__).with_name("export-workbooks.cjs")
    data = json.loads(subprocess.check_output(["node", str(script)], encoding="utf-8"))
    reports = [export_book(book, data["publicUrl"], opts.output) for book in data["books"]]
    (opts.output / "pdf-validation.json").write_text(json.dumps(reports, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
