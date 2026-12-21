#!/usr/bin/env python3
"""Upload prepared media to the Supabase Storage bucket `projects-media`.

Usage:
    python scripts/upload_media.py --dry-run
    SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... python scripts/upload_media.py

Credentials are read from the environment only (never hard-coded):
    SUPABASE_URL               e.g. https://<project>.supabase.co
    SUPABASE_SERVICE_ROLE_KEY  server-side key (never printed)

Each file under --root is uploaded with the object key equal to its path
relative to --root (a leading "projects-media/" is stripped). Uploads never
overwrite (x-upsert: false); an existing object is reported as skipped.
"""

from __future__ import annotations

import argparse
import mimetypes
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BUCKET = "projects-media"
DEFAULT_ROOT = Path(r"E:\Camera_Supabase_Ready")


def object_key(root: Path, path: Path) -> str:
    rel = path.relative_to(root).as_posix()
    if rel.startswith(f"{BUCKET}/"):
        rel = rel[len(BUCKET) + 1 :]
    return rel


def upload(base_url: str, token: str, key: str, data: bytes) -> str:
    """Return 'uploaded' or 'skipped'; raise RuntimeError on real errors."""
    url = f"{base_url.rstrip('/')}/storage/v1/object/{BUCKET}/{urllib.parse.quote(key, safe='/')}"
    content_type = mimetypes.guess_type(key)[0] or "application/octet-stream"
    request = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": content_type,
            "x-upsert": "false",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            if 200 <= response.status < 300:
                return "uploaded"
            raise RuntimeError(f"HTTP {response.status}")
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        if exc.code == 409 or "already exists" in body or "Duplicate" in body:
            return "skipped"
        raise RuntimeError(f"HTTP {exc.code}: {body[:300]}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"network error: {exc.reason}") from exc


def main() -> int:
    parser = argparse.ArgumentParser(description="Upload media to Supabase Storage")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    parser.add_argument("--dry-run", action="store_true", help="list keys, upload nothing")
    args = parser.parse_args()

    root = args.root.resolve()
    if not root.is_dir():
        print(f"root folder not found: {root}")
        return 1

    files = sorted(p for p in root.rglob("*") if p.is_file())
    if not files:
        print(f"no files found under {root}")
        return 0

    base_url = os.environ.get("SUPABASE_URL", "").strip()
    token = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not args.dry_run and (not base_url or not token):
        print("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in the environment.")
        return 1

    counts = {"uploaded": 0, "skipped": 0, "errors": 0}
    for path in files:
        key = object_key(root, path)
        if args.dry_run:
            print(f"PLAN {key}")
            counts["uploaded"] += 1
            continue
        try:
            result = upload(base_url, token, key, path.read_bytes())
            counts[result] += 1
            print(f"{result.upper():8} {key}")
        except RuntimeError as exc:
            counts["errors"] += 1
            print(f"ERROR    {key}: {exc}")

    mode = "DRY RUN" if args.dry_run else "UPLOAD"
    print(f"\n=== media upload ({mode}) ===")
    print(f"root   : {root}")
    print(f"files  : {len(files)}")
    print(f"uploaded: {counts['uploaded']}  skipped: {counts['skipped']}  errors: {counts['errors']}")
    return 1 if counts["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
