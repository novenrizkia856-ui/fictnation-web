"""Rebuild the brand files and screenshots in assets/img from their sources.

Run with: python -I tools/prepare_assets.py
Sources live outside this repo (game repo and office folder), so the
optimised results are committed and this script is only for refreshing them.
Give a changed picture a new file name: browsers and chat apps keep the old one.
"""
from pathlib import Path
from PIL import Image

GAME = Path(r"D:/FictNation1900/web/assets")
LOGO = Path(r"D:/fictnation-office/06-promosi-dan-media/logo")
SHOTS = Path(r"D:/fictnation-office/06-promosi-dan-media/screenshot/situs-2026-12-26")
OUT = Path(__file__).resolve().parent.parent / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)


def webp(src, name, width=None, quality=82, crop=None):
    im = Image.open(src)
    if crop:
        im = im.crop(crop)
    if width and im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / name, "WEBP", quality=quality, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")


def emblem():
    """The FN mark without its long side lines, which vanish at header size."""
    im = Image.open(LOGO / "logo-fn-emas-transparan.png").convert("RGBA").crop((118, 0, 682, 600))
    a = im.getchannel("A")
    px = a.load()
    for x in range(im.width):
        edge = min(x, im.width - 1 - x)
        if edge < 26:
            for y in range(im.height):
                px[x, y] = px[x, y] * edge // 26
    im.putalpha(a)
    return im


# Brand
mark = emblem()
small = mark.resize((360, round(360 * mark.height / mark.width)), Image.LANCZOS)
small.save(OUT / "fn-emblem.webp", "WEBP", quality=92, method=6)
print("fn-emblem.webp", small.size)
Image.open(GAME / "brand/icon-64.png").save(OUT / "fn-icon-64.png")
Image.open(GAME / "brand/icon-180.png").save(OUT / "fn-icon-180.png")

# Link preview: the old picture with the new mark in place of the old one
og = Image.open(OUT / "og-image.jpg").convert("RGB")
patch = og.crop((200, 60, 330, 200))
og.paste(patch.resize((130, 140)), (66, 60))
m = mark.resize((round(132 * mark.width / mark.height), 132), Image.LANCZOS)
og.paste(m, (64, 58), m)
og.save(OUT / "fn-preview.jpg", quality=90)

# Painted art still used by the game
webp(GAME / "command-room/diplomatic-seal-v1.webp", "seal.webp", 320, 90)
webp(GAME / "command-room/harbor-1900.webp", "harbor-1900.webp", 1536, 80)
webp(GAME / "platform/observatory-v1.webp", "hero-observatory.webp", 1672, 82)
webp(GAME / "nation-news/warehouse-800.webp", "art-ekonomi.webp", 800, 84)
webp(GAME / "nation-news/harbor-800.webp", "art-krisis.webp", 800, 84)
webp(GAME / "nation-news/delegation-800.webp", "art-politik.webp", 800, 84)

# Screenshots of the development build, paper look (25 and 26 December 2026)
WIDE = (0, 0, 1920, 1080)
webp(SHOTS / "kota.png", "game-kota.webp", 1600, 80, WIDE)
webp(SHOTS / "ekonomi.png", "game-ekonomi.webp", 1600, 82, WIDE)
webp(SHOTS / "bangun.png", "game-bangun.webp", 1600, 82, WIDE)
webp(SHOTS / "pasar.png", "game-pasar.webp", 1600, 82, WIDE)
webp(SHOTS / "wilayah.png", "game-wilayah.webp", 1600, 80, WIDE)
webp(SHOTS / "dunia.png", "game-dunia.webp", 1600, 80, WIDE)
webp(SHOTS / "kabar.png", "game-kabar.webp", 1600, 80)
webp(SHOTS / "warga.jpg", "game-warga.webp", None, 84)
webp(SHOTS / "militer.jpg", "game-militer.webp", None, 84)
webp(SHOTS / "pilih-negara.jpg", "game-pilih-negara.webp", None, 84)
webp(SHOTS / "menteri-en.png", "game-menteri.webp", None, 84)
webp(SHOTS / "lembaga-en.png", "game-lembaga.webp", None, 84)
webp(SHOTS / "hp.jpg", "game-hp.webp", 720, 84)
