"""Builds every image the site serves, from the originals in assets/source/.

    npm run images

That first runs scripts/image-manifest.ts, which reads content/ and writes the list
of images it uses (with their crop settings) to .svelte-kit/images.json; this script
then builds them. To add or change an image, edit the content file, not this script.

Needs Python 3 with Pillow 11.3 or newer (for AVIF): pip install pillow

Outputs to static/media/:
  - banner/<name>-480|960.avif/webp   hero banner slices (content/banner.yaml), 5:4 crops
                                      around each image's focus; the folder is rebuilt each run
  - og-image.jpg                      1200x630 social preview (site.yaml ogImage)
  - profile-256.avif/webp             portrait in the hero (profile.yaml portrait)
  - cards/<name>.webp                 640x360 card images; the folder is rebuilt each run

And to the static root (profile.yaml favicon, falling back to the portrait):
  - favicon.png, apple-touch-icon.png, icon-192.png, icon-512.png
"""

import json
import shutil
from pathlib import Path

from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "source"
OUT = ROOT / "static" / "media"
CARDS = OUT / "cards"
BANNER = OUT / "banner"
MANIFEST = ROOT / ".svelte-kit" / "images.json"
CARD_SIZE = (640, 360)
CENTER = (0.5, 0.5)


def flatten(im: Image.Image) -> Image.Image:
    """RGB on white (transparent logos would otherwise turn black)."""
    im = im.convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    return Image.alpha_composite(bg, im).convert("RGB")


def cover(im: Image.Image, w: int, h: int, focus) -> Image.Image:
    """Scale to fill w×h, then crop around the focus point."""
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = round((im.width - w) * focus[0])
    y = round((im.height - h) * focus[1])
    return im.crop((x, y, x + w, y + h))


def contain(im: Image.Image, w: int, h: int, pad: float = 0.1) -> Image.Image:
    """Scale to fit inside w×h with padding, centered on white."""
    iw, ih = int(w * (1 - 2 * pad)), int(h * (1 - 2 * pad))
    s = min(iw / im.width, ih / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out = Image.new("RGB", (w, h), (255, 255, 255))
    out.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return out


def save(im: Image.Image, stem: str) -> None:
    im.save(OUT / f"{stem}.avif", quality=60, speed=4)
    im.save(OUT / f"{stem}.webp", quality=80, method=6)


def banner(spec) -> None:
    """One banner slice: a 5:4 crop around the focus, at 960 and 480 px wide.

    A slice is about a quarter of the banner's width on wide screens (5:1, 5
    slices) and about 40% on phones (3:1, 3 slices); both come out near 5:4.
    """
    src = flatten(Image.open(SRC / spec["source"]))
    big = cover(src, 960, 768, spec["focus"])
    for w, im in [(960, big), (480, big.resize((480, 384), Image.LANCZOS))]:
        stem = BANNER / f"{spec['name']}-{w}"
        im.save(f"{stem}.avif", quality=60, speed=4)
        im.save(f"{stem}.webp", quality=80, method=6)


def og(spec) -> None:
    src = flatten(Image.open(SRC / spec["source"]))
    cover(src, 1200, 630, spec["focus"]).save(OUT / "og-image.jpg", quality=82, optimize=True, progressive=True)


def portrait(source: str) -> None:
    im = flatten(Image.open(SRC / source))
    side = min(im.size)
    im = cover(im, side, side, CENTER).resize((256, 256), Image.LANCZOS)
    save(im, "profile-256")


def favicon(spec) -> None:
    """Favicon and app icons, at the static root where app.html and
    manifest.webmanifest point. Home screens crop icons to their own shapes, so
    these are full squares. spec is {"source": filename, "focus": [x, y]}."""
    im = flatten(Image.open(SRC / spec["source"]))
    side = min(im.size)
    big = cover(im, side, side, spec.get("focus", CENTER))
    for size, name in [(64, "favicon.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        big.resize((size, size), Image.LANCZOS).save(ROOT / "static" / name, optimize=True)


def card(spec) -> None:
    w, h = CARD_SIZE
    src = Image.open(SRC / spec["source"])
    animated = getattr(src, "is_animated", False)
    frames = [f.copy() for f in ImageSequence.Iterator(src)] if animated else [src]
    fit = (lambda f: cover(flatten(f), w, h, spec["focus"])) if spec["fit"] == "cover" else (lambda f: contain(flatten(f), w, h))
    out = [fit(f) for f in frames]
    path = CARDS / f"{spec['name']}.webp"
    if len(out) > 1:
        # Animated card: keep the source's frame timing, at half size to stay light.
        small = [f.resize((w // 2, h // 2), Image.LANCZOS) for f in out]
        small[0].save(path, save_all=True, append_images=small[1:], duration=src.info.get("duration", 80), loop=0, quality=70, method=6)
    else:
        out[0].save(path, quality=80, method=6)


def main() -> None:
    if not MANIFEST.exists():
        raise SystemExit("images: no .svelte-kit/images.json; run `npm run images`, not this script directly")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

    OUT.mkdir(parents=True, exist_ok=True)
    shutil.rmtree(CARDS, ignore_errors=True)
    CARDS.mkdir()
    shutil.rmtree(BANNER, ignore_errors=True)
    BANNER.mkdir()
    # The single-image banner this replaced.
    for old in [*OUT.glob("banner-*.avif"), *OUT.glob("banner-*.webp"), OUT / "banner.jpeg"]:
        old.unlink(missing_ok=True)

    for spec in manifest["banner"]:
        banner(spec)
    og(manifest["og"])
    portrait(manifest["portrait"])
    # Optional: without a favicon entry, the icons come from the portrait, centered.
    favicon(manifest.get("favicon") or {"source": manifest["portrait"], "focus": list(CENTER)})
    for spec in manifest["cards"]:
        card(spec)

    for f in sorted(p for p in OUT.rglob("*") if p.is_file()):
        print(f"images: {f.relative_to(ROOT).as_posix():44} {f.stat().st_size / 1024:6.0f} KB")


if __name__ == "__main__":
    main()
