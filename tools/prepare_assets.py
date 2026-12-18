"""Rebuild assets/img from the FictNation source folders.

Run with: python -I tools/prepare_assets.py
Sources live outside this repo (game repo and office folder), so the
optimised results are committed and this script is only for refreshing them.
"""
from pathlib import Path
from PIL import Image

GAME = Path(r"D:/FictNation1900/web/assets")
SHOTS = Path(r"D:/fictnation-office/06-promosi-dan-media/screenshot")
OUT = Path(__file__).resolve().parent.parent / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)


def webp(src, name, width=None, quality=82, crop=None):
    im = Image.open(src)
    if crop:
        im = im.crop(crop(im))
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / name, "WEBP", quality=quality, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")


# Brand and painted art from the game repo
webp(GAME / "brand/fictnation-logo.webp", "fn-logo.webp", 360, 90)
webp(GAME / "command-room/diplomatic-seal-v1.webp", "seal.webp", 320, 90)
webp(GAME / "command-room/harbor-1900.webp", "harbor-1900.webp", 1536, 80)
webp(GAME / "platform/observatory-v1.webp", "hero-observatory.webp", 1672, 82)
webp(GAME / "nation-news/warehouse-800.webp", "art-ekonomi.webp", 800, 84)
webp(GAME / "nation-news/harbor-800.webp", "art-krisis.webp", 800, 84)
webp(GAME / "nation-news/delegation-800.webp", "art-politik.webp", 800, 84)
Image.open(GAME / "brand/icon-64.png").save(OUT / "icon-64.png")
Image.open(GAME / "brand/icon-180.png").save(OUT / "icon-180.png")

# Screenshots of the development build
webp(SHOTS / "peta-25d-2026-12-05/1-eropa.png", "hero-map.webp", 1600, 86)
# The source frame carries a red build label in its top left corner, so the top strip is cropped away.
webp(SHOTS / "peta-25d-p2/f-Berlin.png", "shot-kota.webp", 1600, 80, crop=lambda im: (0, 104, im.width, im.height))
webp(SHOTS / "ui-2026-12-04/02-pc-ekonomi.png", "shot-ekonomi.webp", 1800, 80)
webp(SHOTS / "ui-2026-12-04/03-pc-bangun.png", "shot-bangun.webp", 1800, 80)
webp(SHOTS / "ui-2026-12-04/07-pc-politik-keputusan.png", "shot-politik.webp", 1800, 78)
webp(SHOTS / "kabar-2026-12-05/pc-1-letter.png", "shot-kabar.webp", 1600, 80)
webp(SHOTS / "ui-2026-12-04/08-hp-ringkasan.png", "shot-hp.webp", 720, 80)
webp(SHOTS / "peta-25d-optimasi/game-pc-default.png", "shot-peta.webp", 1600, 80)
webp(SHOTS / "ui-2026-12-04/04-pc-warga.png", "shot-warga.webp", 1800, 78)
webp(SHOTS / "ui-2026-12-04/05-pc-militer.png", "shot-militer.webp", 1800, 78)
webp(SHOTS / "ui-2026-12-04/06-pc-politik-ringkasan.png", "shot-politik-ringkasan.webp", 1800, 78)
webp(SHOTS / "singleplayer-lobi/lobi-awal.png", "shot-lobi.webp", 1360, 80)
