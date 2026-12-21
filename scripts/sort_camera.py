#!/usr/bin/env python3
"""Sort SolarLink camera media from E:\\Camera into E:\\Camera_Sorted.

Step by step
------------
1. Preview without writing anything:
       python scripts/sort_camera.py --dry-run
2. Copy (default, safe - the source folder is never changed):
       python scripts/sort_camera.py
3. Inspect E:\\Camera_Sorted, then switch to a real move only after checking:
       python scripts/sort_camera.py --move --confirm-move

Camera filenames (IMG_... / VID_...) have no category words and empty EXIF, so
they sort by date. To override, pass --map categories.json containing keys that
are either filenames or dates and values from KEYWORDS below, e.g.:
       {"2025-09-02": "systems", "IMG_20250729_160427_BURST001_COVER.jpg": "branding-design"}

COPY_MODE below is the master switch: True = copy, False = move. A move also
requires --confirm-move, so an accidental flag change cannot delete originals.
Re-running is safe: identical files already in the destination are skipped
(size + hash comparison), and name collisions get a numeric suffix instead of
overwriting anything.

Suggested naming when uploading the chosen files to Supabase Storage
-------------------------------------------------------------------
Keep the public bucket "projects-media" and store object keys like:
    projects-media/<slug>/<category>/<YYYY-MM-DD>/<slug>-<category>-<YYYYMMDD-HHMMSS>-<nnn>.webp
Examples:
    projects-media/hybrid-30kw/systems/2025-07-29/hybrid-30kw-systems-20250729-160427-001.webp
    projects-media/hybrid-30kw/videos/2025-09-02/hybrid-30kw-video-20250902-162050-001.mp4
Thumbnails use the -thumb suffix expected by src/lib/images.ts:
    ...-001-thumb.webp
Store that exact key (with the "projects-media/" prefix) in
project_images.path or projects.video_url. images.ts detects the prefix and
routes it to .../storage/v1/object/public/projects-media/<key>. Existing
"hybrid-30kw/cover.webp" paths in the older "project-photos" bucket must stay
untouched - do not rename them.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

try:
    from PIL import ExifTags, Image
except ImportError:  # EXIF is optional; filename/date sorting still works.
    ExifTags = None
    Image = None

SOURCE = Path(r"E:\Camera")
DEST = Path(r"E:\Camera_Sorted")
COPY_MODE = True

VIDEO_EXT = {".mp4", ".mov", ".webm", ".mkv", ".avi"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic"}
MEDIA_EXT = VIDEO_EXT | IMAGE_EXT

EXIF_TEXT_TAGS = {"ImageDescription", "XPTitle", "XPComment", "XPSubject", "UserComment"}
EXIF_DATE_TAG = "DateTimeOriginal"

KEYWORDS = {
    "systems": (
        "solar", "panel", "inverter", "battery", "hybrid", "pv array",
        "شمسي", "ألواح", "إنفرتر", "بطارية", "منظومة", "طاقة شمسية",
    ),
    "pumping-irrigation": (
        "pump", "irrigation", "borehole", "water tank", "مضخة", "ضخ", "ري زراعي", "بئر",
    ),
    "branding-design": (
        "logo", "brand", "flyer", "poster", "social media", "identity", "design",
        "شعار", "هوية", "تصميم", "إعلان",
    ),
}

DATE_IN_NAME = re.compile(r"(20\d{2})(\d{2})(\d{2})")


def read_exif(path: Path) -> str:
    if Image is None:
        return ""
    try:
        with Image.open(path) as img:
            exif = img.getexif()
            if not exif:
                return ""
            parts = []
            for tag_id, value in exif.items():
                tag = ExifTags.TAGS.get(tag_id, "")
                if tag not in EXIF_TEXT_TAGS and tag != EXIF_DATE_TAG:
                    continue
                if isinstance(value, bytes):
                    value = value.decode("utf-16-le", errors="ignore").rstrip("\x00")
                parts.append(str(value))
            return " ".join(parts)
    except Exception:
        return ""


def category_for(text: str) -> str | None:
    folded = text.casefold()
    for category, words in KEYWORDS.items():
        if any(word.casefold() in folded for word in words):
            return category
    return None


def capture_date(path: Path, exif: str) -> datetime | None:
    match = DATE_IN_NAME.search(path.name)
    if match:
        try:
            return datetime(int(match[1]), int(match[2]), int(match[3]))
        except ValueError:
            pass
    match = re.search(r"(20\d{2}):(\d{2}):(\d{2})", exif)
    if match:
        try:
            return datetime(int(match[1]), int(match[2]), int(match[3]))
        except ValueError:
            pass
    return datetime.fromtimestamp(path.stat().st_mtime)


def destination_folder(path: Path, category: str | None, date: datetime | None) -> Path:
    root = DEST / ("videos" if path.suffix.lower() in VIDEO_EXT else "images")
    if category:
        return root / category
    if date:
        return root / date.strftime("%Y-%m-%d")
    return root / "unsorted"


def digest(path: Path) -> bytes:
    hasher = hashlib.blake2b(digest_size=16)
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            hasher.update(chunk)
    return hasher.digest()


def same_content(left: Path, right: Path) -> bool:
    try:
        if left.stat().st_size != right.stat().st_size:
            return False
        return digest(left) == digest(right)
    except OSError:
        return False


def free_target(folder: Path, path: Path) -> Path | None:
    """Return a target path, or None when an identical copy already exists."""
    candidate = folder / path.name
    if not candidate.exists():
        return candidate
    if same_content(path, candidate):
        return None
    index = 1
    while True:
        candidate = folder / f"{path.stem}-{index}{path.suffix.lower()}"
        if not candidate.exists():
            return candidate
        if same_content(path, candidate):
            return None
        index += 1


def main() -> int:
    global DEST
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=SOURCE)
    parser.add_argument("--dest", type=Path, default=DEST)
    parser.add_argument("--dry-run", action="store_true", help="print the plan, write nothing")
    parser.add_argument("--move", action="store_true", help="move instead of copy")
    parser.add_argument("--confirm-move", action="store_true", help="required for a real move")
    parser.add_argument("--verbose", action="store_true", help="print every file decision")
    parser.add_argument("--map", type=Path, help="optional JSON of filename/date -> category")
    args = parser.parse_args()

    source = args.source.resolve()
    DEST = args.dest.resolve()
    if not source.is_dir():
        parser.error(f"source folder not found: {source}")
    if source == DEST or source in DEST.parents:
        parser.error("destination must not be the source folder or one of its parents")

    move_mode = args.move or not COPY_MODE
    if move_mode and not args.confirm_move:
        parser.error("a real move needs --confirm-move (or leave COPY_MODE = True to copy)")

    manual: dict[str, str] = {}
    if args.map:
        try:
            manual = json.loads(args.map.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            parser.error(f"could not read --map: {exc}")
        valid_categories = set(KEYWORDS) | {"excluded"}
        bad = {k: v for k, v in manual.items() if v not in valid_categories}
        if bad:
            parser.error(f"unknown categories in --map: {bad}")

    counts: Counter[str] = Counter()
    skipped = Counter()
    errors: list[str] = []
    files = sorted(
        p for p in source.rglob("*")
        if p.is_file() and not any(part.startswith(".") for part in p.relative_to(source).parts)
    )

    for path in files:
        if path.suffix.lower() not in MEDIA_EXT:
            skipped["non-media"] += 1
            continue

        exif = read_exif(path) if path.suffix.lower() in IMAGE_EXT else ""
        date = capture_date(path, exif)
        rel = path.relative_to(source).as_posix()
        category = manual.get(path.name) or manual.get(rel)
        if not category and date:
            category = manual.get(date.strftime("%Y-%m-%d"))
        if not category:
            category = category_for(f"{path.name} {path.parent.name} {exif}")
        folder = destination_folder(path, category, date)
        key = str(folder.relative_to(DEST)).replace("\\", "/")
        target = free_target(folder, path) if not args.dry_run else folder / path.name

        if target is None:
            skipped["duplicate"] += 1
            if args.verbose:
                print(f"SKIP identical  {path.name} -> {key}")
            continue

        counts[key] += 1
        if args.verbose:
            action = "MOVE" if move_mode else "COPY"
            if args.dry_run:
                action = "PLAN"
            print(f"{action:4} {path.name} -> {key}/{target.name}")

        if args.dry_run:
            continue
        try:
            folder.mkdir(parents=True, exist_ok=True)
            if move_mode:
                shutil.move(str(path), str(target))
            else:
                shutil.copy2(path, target)
        except OSError as exc:
            errors.append(f"{path.name}: {exc}")

    mode = "MOVE" if move_mode else "COPY"
    if args.dry_run:
        mode = "DRY RUN"
    print(f"\n=== SolarLink camera sort ({mode}) ===")
    print(f"source : {source}")
    print(f"dest   : {DEST}")
    print("\nfiles by destination folder:")
    for folder in sorted(counts):
        print(f"  {folder:<45} {counts[folder]:>5}")
    print(f"\nclassified: {sum(counts.values())}")
    print(f"skipped   : {dict(skipped)}")
    print(f"errors    : {len(errors)}")
    for error in errors:
        print(f"  ERROR {error}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
