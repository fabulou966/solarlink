"""One-off generator for SolarLink brand assets (Pillow only)."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design" / "logo-original.png"
BRAND = ROOT / "public" / "brand"
APP = ROOT / "src" / "app"
PREVIEW = ROOT / "design" / "previews"

MARK_CUT = 420  # middle of the white gap (409-432) between symbol and wordmark


def min_channel(im: Image.Image) -> Image.Image:
    r, g, b = im.convert("RGB").split()
    return ImageChops.darker(ImageChops.darker(r, g), b)


def trim_white(im: Image.Image, pad: int = 6, threshold: int = 245) -> Image.Image:
    mask = min_channel(im).point(lambda v: 255 if v < threshold else 0)
    box = mask.getbbox()
    if not box:
        return im
    left, top, right, bottom = box
    return im.crop(
        (
            max(0, left - pad),
            max(0, top - pad),
            min(im.width, right + pad),
            min(im.height, bottom + pad),
        )
    )


def transparent(im: Image.Image, low: int = 232, high: int = 250) -> Image.Image:
    rgba = im.convert("RGBA")
    mn = min_channel(rgba)

    def alpha(v: int) -> int:
        if v >= high:
            return 0
        if v <= low:
            return 255
        return int((high - v) * 255 / (high - low))

    rgba.putalpha(mn.point(alpha))
    return rgba


def on_background(im: Image.Image, color: tuple[int, int, int]) -> Image.Image:
    bg = Image.new("RGBA", im.size, (*color, 255))
    return Image.alpha_composite(bg, im)


def fit_height(im: Image.Image, height: int) -> Image.Image:
    width = max(1, round(im.width * height / im.height))
    return im.resize((width, height), Image.LANCZOS)


def square(im: Image.Image, side: int, background: tuple[int, int, int, int]) -> Image.Image:
    canvas = Image.new("RGBA", (side, side), background)
    scale = min(side / im.width, side / im.height)
    resized = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    canvas.alpha_composite(resized, ((side - resized.width) // 2, (side - resized.height) // 2))
    return canvas


def save_png(im: Image.Image, path: Path, colors: int = 256) -> None:
    im.save(path, optimize=True)
    candidate = path.with_name(path.stem + ".quant.png")
    im.quantize(colors=colors, method=Image.FASTOCTREE).save(candidate, optimize=True)
    if candidate.stat().st_size < path.stat().st_size:
        candidate.replace(path)
    else:
        candidate.unlink()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--transparent", action="store_true")
    args = parser.parse_args()

    for folder in (BRAND, PREVIEW):
        folder.mkdir(parents=True, exist_ok=True)

    original = Image.open(SRC).convert("RGBA")
    full = trim_white(original)
    mark = trim_white(original.crop((0, 0, original.width, MARK_CUT)), pad=4)

    logo_white = on_background(fit_height(full, 128), (255, 255, 255))
    logo_clear = fit_height(transparent(full), 128)

    for name, image in (
        ("logo-transparent-on-dark.png", on_background(logo_clear, (16, 36, 58))),
        ("logo-transparent-on-orange.png", on_background(logo_clear, (224, 122, 46))),
        ("logo-white-on-dark.png", on_background(logo_white, (16, 36, 58))),
    ):
        image.save(PREVIEW / name)

    chosen = logo_clear if args.transparent else logo_white
    chosen.save(BRAND / "logo.png", optimize=True)
    chosen.save(BRAND / "logo.webp", quality=90, method=6)

    mark512 = square(mark, 512, (255, 255, 255, 0))
    save_png(mark512, BRAND / "logo-mark.png")
    save_png(mark512, APP / "icon.png")
    save_png(square(mark, 180, (255, 255, 255, 255)), APP / "apple-icon.png", colors=128)

    icon48 = square(mark, 48, (255, 255, 255, 0))
    icon48.save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    og = Image.new("RGBA", (1200, 630), (255, 255, 255, 255))
    og_logo = fit_height(full, 360)
    og.alpha_composite(og_logo, ((1200 - og_logo.width) // 2, (630 - og_logo.height) // 2))
    save_png(og.convert("RGB"), BRAND / "og.png", colors=128)

    outputs = [
        BRAND / "logo.png",
        BRAND / "logo.webp",
        BRAND / "logo-mark.png",
        BRAND / "og.png",
        APP / "icon.png",
        APP / "apple-icon.png",
        APP / "favicon.ico",
    ]
    total = 0
    for path in outputs:
        size = path.stat().st_size
        total += size
        with Image.open(path) as im:
            print(f"{path.relative_to(ROOT)}: {im.size} {im.format} {size} bytes")
    print(f"total: {total} bytes ({total / 1024:.1f} KB)")
    print("logo version:", "transparent" if args.transparent else "white")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
