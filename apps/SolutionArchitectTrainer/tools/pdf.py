"""Generador PDF mínimo con biblioteca estándar: texto, índice, numeración y diagramas."""
import unicodedata
import zlib

W, H, M = 595, 842, 54
# Anchos AFM de Helvetica para los códigos 32 a 126.
_WIDTHS = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278] + [556] * 10 + [
    278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556,
    278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334,
    260, 334, 584]
_REPLACE = {"→": "->", "←": "<-", "↔": "<->", "≥": ">=", "≤": "<=", "≠": "!=", "≈": "~", "∑": "suma", "√": "raiz",
            "◆": "<*>", "◇": "<>", "✓": "si", "✗": "no", "−": "-", "─": "-", "│": "|", "┌": "+", "┐": "+",
            "└": "+", "┘": "+", "├": "+", "┤": "+", "┬": "+", "┴": "+", "┼": "+", "▶": ">", "▼": "v", "►": ">",
            "⇒": "=>", "∞": "inf", "×": "×"}


def clean(text):
    out = []
    for ch in str(text).replace("\t", "  "):
        ch = _REPLACE.get(ch, ch)
        try:
            ch.encode("cp1252")
        except UnicodeEncodeError:
            ch = unicodedata.normalize("NFKD", ch).encode("cp1252", "ignore").decode("cp1252") or "?"
        out.append(ch)
    return "".join(out)


def width(text, size, font):
    if font == "F3":
        return len(text) * 600 * size / 1000
    total = 0
    for ch in text:
        base = unicodedata.normalize("NFD", ch)[0]
        code = ord(base) - 32
        total += _WIDTHS[code] if 0 <= code < len(_WIDTHS) else 556
    return total * size / 1000 * (1.06 if font == "F2" else 1)


def esc(text):
    raw = text.encode("cp1252", "replace")
    return raw.replace(b"\\", b"\\\\").replace(b"(", b"\\(").replace(b")", b"\\)")


class Document:
    def __init__(self, title, subtitle=""):
        self.title, self.subtitle = title, subtitle
        self.pages, self.toc = [], []
        self.new_page()

    def new_page(self):
        self.ops = []
        self.pages.append(self.ops)
        self.y = H - M

    def space(self, need):
        if self.y - need < M:
            self.new_page()

    def _text(self, x, y, text, size, font):
        self.ops.append(b"BT /%s %g Tf %.1f %.1f Td (%s) Tj ET" % (font.encode(), size, x, y, esc(text)))

    def wrap(self, text, size, font, max_width):
        lines = []
        for paragraph in clean(text).split("\n"):
            line = ""
            for word in paragraph.split(" "):
                candidate = f"{line} {word}" if line else word
                if width(candidate, size, font) <= max_width:
                    line = candidate
                    continue
                if line:
                    lines.append(line)
                while width(word, size, font) > max_width:
                    cut = max(1, int(len(word) * max_width / width(word, size, font)) - 1)
                    lines.append(word[:cut])
                    word = word[cut:]
                line = word
            lines.append(line)
        return lines

    def p(self, text, size=10, font="F1", indent=0, after=4):
        if not text:
            return
        for line in self.wrap(text, size, font, W - 2 * M - indent):
            self.space(size * 1.4)
            self.y -= size * 1.35
            self._text(M + indent, self.y, line, size, font)
        self.y -= after

    def bullets(self, items, size=10):
        for item in items or []:
            self.p(f"• {item}", size, indent=12, after=1)
        self.y -= 3

    def field(self, name, value):
        if not value:
            return
        self.space(40)
        self.p(name, 10, "F2", after=1)
        self.bullets(value) if isinstance(value, list) else self.p(value)

    def code(self, text):
        self.p(text, 8, "F3", indent=10, after=6)

    def heading(self, text, level=1):
        size = {1: 15, 2: 12}[level]
        if level == 1 and self.y < H - M - 250:
            self.new_page()
        self.space(70)
        self.y -= 8
        self.toc.append((level, clean(text), len(self.pages) - 1))
        self.p(text, size, "F2", after=6)

    def diagram(self, data):
        nodes = data.get("nodos", [])
        if not nodes:
            return
        cols = max(n.get("col", 0) for n in nodes) + 1
        rows = max(n.get("fila", 0) for n in nodes) + 1
        cell_w = (W - 2 * M) / max(cols, 3)
        bw, bh, cell_h = cell_w - 22, 30, 62
        self.space(rows * cell_h + 10)
        top = self.y - 6
        pos = {n["id"]: (M + n.get("col", 0) * cell_w + 11, top - n.get("fila", 0) * cell_h - bh) for n in nodes}

        def border(a, b):
            cx, cy = a[0] + bw / 2, a[1] + bh / 2
            dx, dy = b[0] - a[0], b[1] - a[1]
            k = min((bw / 2) / abs(dx) if dx else 9e9, (bh / 2) / abs(dy) if dy else 9e9)
            return cx + dx * k, cy + dy * k

        for e in data.get("enlaces", []):
            x1, y1 = border(pos[e["de"]], pos[e["a"]])
            x2, y2 = border(pos[e["a"]], pos[e["de"]])
            length = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5 or 1
            ux, uy = (x2 - x1) / length, (y2 - y1) / length
            self.ops.append(b"0.45 G 0.7 w %.1f %.1f m %.1f %.1f l S" % (x1, y1, x2, y2))
            self.ops.append(b"0.45 g %.1f %.1f m %.1f %.1f l %.1f %.1f l f" % (
                x2, y2, x2 - 6 * ux - 3 * uy, y2 - 6 * uy + 3 * ux, x2 - 6 * ux + 3 * uy, y2 - 6 * uy - 3 * ux))
        for n in nodes:
            x, y = pos[n["id"]]
            self.ops.append(b"0.94 g 0.2 G 0.8 w %.1f %.1f %.1f %.1f re B 0 g" % (x, y, bw, bh))
            label = self.wrap(n["label"], 8, "F2", bw - 6)[:2]
            for i, line in enumerate(label):
                self._text(x + (bw - width(line, 8, "F2")) / 2, y + 18 - i * 9, line, 8, "F2")
            self._text(x + 3, y + 2, clean(n.get("tipo", "")), 6, "F1")
        for e in data.get("enlaces", []):
            (x1, y1), (x2, y2) = pos[e["de"]], pos[e["a"]]
            label = clean(e.get("label", ""))
            if label:
                x, y = (x1 + x2 + bw - width(label, 7, "F1")) / 2, (y1 + y2 + bh) / 2
                self.ops.append(b"1 g %.1f %.1f %.1f 9 re f 0 g" % (x - 1, y - 2, width(label, 7, "F1") + 2))
                self._text(x, y, label, 7, "F1")
        self.y = top - rows * cell_h + (cell_h - bh) - 12

    def save(self, path):
        body = self.pages
        entries = self.toc
        per_page = 44
        toc_pages = max(1, (len(entries) + per_page - 1) // per_page) if entries else 0
        offset = 1 + toc_pages  # portada más índice
        front = []
        self.ops = []
        front.append(self.ops)
        y = H - 250
        for line in self.wrap(self.title, 22, "F2", W - 2 * M):
            self._text(M, y, line, 22, "F2")
            y -= 30
        for line in self.wrap(self.subtitle, 11, "F1", W - 2 * M):
            self._text(M, y - 10, line, 11, "F1")
            y -= 16
        for i in range(toc_pages):
            self.ops = []
            front.append(self.ops)
            self._text(M, H - M, "Índice", 15, "F2")
            y = H - M - 26
            for level, title, page in entries[i * per_page:(i + 1) * per_page]:
                number = str(page + offset + 1)
                indent = 0 if level == 1 else 14
                label = self.wrap(title, 9, "F1", W - 2 * M - indent - 40)[0]
                self._text(M + indent, y, label, 9, "F2" if level == 1 else "F1")
                self._text(W - M - width(number, 9, "F1"), y, number, 9, "F1")
                y -= 16
        pages = front + body
        objects = []

        def add(data):
            objects.append(data)
            return len(objects)

        catalog, tree = add(b""), add(b"")
        fonts = [add(b"<< /Type /Font /Subtype /Type1 /BaseFont /%s /Encoding /WinAnsiEncoding >>" % n)
                 for n in (b"Helvetica", b"Helvetica-Bold", b"Courier")]
        kids = []
        for number, ops in enumerate(pages, 1):
            if number > 1:
                label = f"{number} / {len(pages)}"
                self.ops = ops
                self._text(W / 2 - width(label, 8, "F1") / 2, 28, label, 8, "F1")
                self._text(M, 28, clean(self.title)[:60], 7, "F1")
            stream = zlib.compress(b"\n".join(ops))
            content = add(b"<< /Length %d /Filter /FlateDecode >>\nstream\n%s\nendstream" % (len(stream), stream))
            kids.append(add(b"<< /Type /Page /Parent %d 0 R /MediaBox [0 0 %d %d] /Contents %d 0 R /Resources "
                            b"<< /Font << /F1 %d 0 R /F2 %d 0 R /F3 %d 0 R >> >> >>" % (tree, W, H, content, *fonts)))
        objects[tree - 1] = b"<< /Type /Pages /Count %d /Kids [%s] >>" % (
            len(kids), b" ".join(b"%d 0 R" % k for k in kids))
        objects[catalog - 1] = b"<< /Type /Catalog /Pages %d 0 R /Lang (es-CL) >>" % tree
        info = add(b"<< /Title <%s> >>" % ("\ufeff" + self.title).encode("utf-16-be").hex().encode())
        out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = []
        for i, data in enumerate(objects, 1):
            offsets.append(len(out))
            out += b"%d 0 obj\n%s\nendobj\n" % (i, data)
        start = len(out)
        out += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1)
        out += b"".join(b"%010d 00000 n \n" % o for o in offsets)
        out += b"trailer\n<< /Size %d /Root %d 0 R /Info %d 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (
            len(objects) + 1, catalog, info, start)
        path.write_bytes(out)
        return len(pages)
