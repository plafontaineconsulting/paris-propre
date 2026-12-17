
"""Build the flat interface icons for Plan P2 using Pillow at design time."""

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SIZE = 64
INK = "#242249"
CREAM = "#f9f8ff"
MINT = "#60df9a"
GREEN = "#25ad73"
GOLD = "#ffcf63"
ORANGE = "#ec9a31"
LILAC = "#c8b7ff"
SCALE = 4


class Glyph:
    def __init__(self):
        self.image = Image.new("RGBA", (SIZE*SCALE, SIZE*SCALE))
        self.draw = ImageDraw.Draw(self.image)

    def coordinates(self, points):
        return tuple(round(p*SCALE) for p in points)

    def ellipse(self, box, fill, border=None, width=2):
        self.draw.ellipse(self.coordinates(box), fill=fill, outline=border, width=round(width*SCALE))

    def rounded(self, box, fill, radius=5):
        self.draw.rounded_rectangle(self.coordinates(box), radius*SCALE, fill=fill)

    def line(self, points, fill, width=4):
        self.draw.line([self.coordinates(p) for p in points], fill=fill, width=round(width*SCALE), joint="curve")

    def polygon(self, points, fill):
        self.draw.polygon([self.coordinates(p) for p in points], fill=fill)


def truck(g):
    g.rounded((7,13,39,44),MINT,7)
    g.rounded((7,33,39,44),GREEN,4)
    g.polygon([(37,21),(49,21),(58,33),(58,46),(37,46)],GOLD)
    g.polygon([(42,24),(48,24),(54,33),(42,33)],INK)
    g.rounded((6,38,58,48),GREEN,4)
    g.ellipse((10,39,26,55),INK,CREAM,2)
    g.ellipse((42,39,58,55),INK,CREAM,2)
    g.ellipse((15,44,21,50),LILAC)
    g.ellipse((47,44,53,50),LILAC)


def coins(g):
    for offset in (15,8,1):
        g.rounded((28,20+offset,56,35+offset),ORANGE,6)
        g.ellipse((28,15+offset,56,28+offset),GOLD)
    g.rounded((6,36,35,51),ORANGE,5)
    g.ellipse((6,30,35,44),GOLD)
    g.ellipse((12,34,29,39),"#ffeb9e")


def leaf(g):
    g.polygon([(16,45),(12,34),(15,24),(24,17),(39,15),(53,12),(48,28),(42,42),(32,49),(21,50)],MINT)
    g.line([(14,53),(22,44),(40,26)],INK,4)


def clock(g):
    g.ellipse((11,13,53,56),GOLD)
    g.ellipse((17,19,47,50),INK)
    g.rounded((25,6,39,12),GOLD,3)
    g.line([(32,12),(32,17)],GOLD,4)
    g.line([(32,24),(32,34),(39,39)],GOLD,4)
    g.line([(49,16),(54,12)],ORANGE,4)


def route(g):
    g.line([(11,45),(22,36),(29,37),(39,25),(50,22)],LILAC,5)
    g.ellipse((6,40,17,51),CREAM)
    g.ellipse((42,10,57,25),MINT)
    g.polygon([(42,19),(57,19),(49,31)],MINT)
    g.ellipse((47,15,52,20),INK)


def depot(g):
    g.polygon([(8,26),(32,9),(56,26),(52,54),(12,54)],GOLD)
    g.rounded((19,29,45,54),INK,3)
    for y in (35,41,47):
        g.line([(23,y),(41,y)],LILAC,2)
    g.line([(8,27),(32,10),(56,27)],CREAM,4)


def play(g):
    g.polygon([(18,10),(52,32),(18,54)],CREAM)


def search(g):
    g.ellipse((7,7,43,43),LILAC)
    g.ellipse((13,13,37,37),INK)
    g.line([(37,37),(55,55)],LILAC,7)


if __name__ == "__main__":
    # Tile order matches the coordinates in app-ui.css.
    icons = (truck, coins, leaf, clock, route, depot, play, search)
    sheet = Image.new("RGBA", (SIZE*len(icons), SIZE))
    for index, make in enumerate(icons):
        glyph = Glyph()
        make(glyph)
        sheet.paste(glyph.image.resize((SIZE,SIZE), Image.Resampling.LANCZOS), (SIZE*index,0))
    target = ROOT / "ui" / "plan-p2.png"
    target.parent.mkdir(exist_ok=True)
    sheet.save(target, optimize=True)
