#!/usr/bin/env python3
"""Prepare selected camera photos for Supabase Storage bucket `projects-media`.

Reads the 8 curated images from E:\\Camera_Sorted (read-only), converts them to
WebP, generates a -thumb.webp variant, and writes them to
E:\\Camera_Supabase_Ready using the approved key layout:

    projects-media/<slug>/<category>/<YYYY-MM-DD>/<slug>-<category>-<YYYYMMDD-HHMMSS>-<nnn>.webp

Nothing in E:\\Camera, E:\\Camera_Sorted or the legacy `project-photos` paths is
touched.
"""

from __future__ import annotations

import json
import re
from datetime import datetime
from pathlib import Path
from typing import NamedTuple

from PIL import Image, ExifTags

SOURCE_IMAGES = Path(r"E:\Camera_Sorted\images")
DEST_DIR = Path(r"E:\Camera_Supabase_Ready")

WEBP_QUALITY = 85
THUMB_MAX = (800, 600)
THUMB_QUALITY = 80

NAME_TS = re.compile(r"IMG_(\d{8})_(\d{6})")


class Selection(NamedTuple):
    rel_path: str        # relative to SOURCE_IMAGES, e.g. "2025-08-02/IMG_....jpg"
    slug: str            # e.g. "solar-system-01"  (edit freely per project)
    category: str        # "systems" | "pumping-irrigation" | "branding-design"


SELECTED: list[Selection] = [
    # systems
    Selection("2025-08-02/IMG_20250802_100917_BURST001_COVER.jpg", "solar-system-01", "systems"),
    Selection("2026-03-05/IMG_20260305_123243.jpg", "solar-system-02", "systems"),
    Selection("2026-08-19/IMG_20260819_105851.jpg", "solar-system-03", "systems"),
    Selection("2025-09-02/IMG_20250902_161927.jpg", "solar-system-04", "systems"),
    # pumping-irrigation
    Selection("2026-03-06/IMG_20260306_100427.jpg", "irrigation-pump-01", "pumping-irrigation"),
    Selection("2026-05-11/IMG_20260511_110550.jpg", "irrigation-pump-02", "pumping-irrigation"),
    Selection("2026-08-19/IMG_20260819_075641.jpg", "irrigation-pump-03", "pumping-irrigation"),
    Selection("2025-11-29/IMG_20251129_122242.jpg", "irrigation-pump-04", "pumping-irrigation"),
]


def timestamp_from_file(path: Path) -> datetime:
    """EXIF DateTimeOriginal > filename IMG_YYYYMMDD_HHMMSS > file mtime."""
    try:
        with Image.open(path) as img:
            exif = img.getexif()
            if exif:
                raw = exif.get(ExifTags.Base.DateTimeOriginal)
                if raw:
                    return datetime.strptime(str(raw), "%Y:%m:%d %H:%M:%S")
    except Exception:
        pass
    match = NAME_TS.search(path.name)
    if match:
        return datetime.strptime(match.group(1) + match.group(2), "%Y%m%d%H%M%S")
    return datetime.fromtimestamp(path.stat().st_mtime)


def unique_output(folder: Path, stem: str, suffix: str, used: dict[str, int]) -> Path:
    key = f"{stem}{suffix}"
    n = used.get(key, 0) + 1
    used[key] = n
    out = folder / f"{stem}-{n:03d}{suffix}"
    while out.exists():
        n += 1
        used[key] = n
        out = folder / f"{stem}-{n:03d}{suffix}"
    return out


def main() -> int:
    if not SOURCE_IMAGES.is_dir():
        print(f"source not found: {SOURCE_IMAGES}")
        return 1
    DEST_DIR.mkdir(parents=True, exist_ok=True)

    used_counters: dict[str, int] = {}
    results: list[tuple[str, str, str]] = []  # (source, dest, projects-media key)

    for sel in SELECTED:
        src = SOURCE_IMAGES / sel.rel_path
        if not src.is_file():
            print(f"MISSING source: {src}")
            return 1

        date_dir = src.parent.name  # YYYY-MM-DD already
        ts = timestamp_from_file(src)
        ts_short = ts.strftime("%Y%m%d-%H%M%S")

        out_dir = DEST_DIR / sel.slug / sel.category / date_dir
        out_dir.mkdir(parents=True, exist_ok=True)

        stem = f"{sel.slug}-{sel.category}-{ts_short}"

        with Image.open(src) as img:
            img = img.convert("RGB")

            webp_out = unique_output(out_dir, stem, ".webp", used_counters)
            img.save(webp_out, "WEBP", quality=WEBP_QUALITY, method=6)

            thumb = img.copy()
            thumb.thumbnail(THUMB_MAX)
            thumb_out = unique_output(out_dir, stem, "-thumb.webp", used_counters)
            thumb.save(thumb_out, "WEBP", quality=THUMB_QUALITY, method=6)

        rel_webp = webp_out.relative_to(DEST_DIR).as_posix()
        rel_thumb = thumb_out.relative_to(DEST_DIR).as_posix()
        results.append((str(src), str(webp_out), f"projects-media/{rel_webp}"))
        results.append((str(src), str(thumb_out), f"projects-media/{rel_thumb}"))

    print(f"converted {len(SELECTED)} images -> {len(results)} files in {DEST_DIR}\n")
    print(f"{'source':<55} {'dest':<70} {'projects-media key'}")
    print("-" * 145)
    for src, dest, key in results:
        print(f"{src:<55} {dest:<70} {key}")

    # quick verification
    webps = list(DEST_DIR.rglob("*.webp"))
    print(f"\nverified: {len(webps)} webp files under {DEST_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
