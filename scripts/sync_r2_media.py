#!/usr/bin/env python3
"""Mirror verified style MP4 masters to Cloudflare R2 (or any S3-compatible bucket).

Solves the github.com/robots.txt block (`Disallow: /*/*/download/*`) that currently
prevents Googlebot-Video from fetching 72/77 style videos in sitemap.xml.

All 76 style masters total ~8.79 GiB, fitting inside Cloudflare R2's 10 GB free tier
with $0 egress fees. Once uploaded to a bucket bound to https://media.codexfilmstudio.top,
set the GitHub Actions repository variable:

  MEDIA_ORIGIN=https://media.codexfilmstudio.top

Usage:
  python3 scripts/sync_r2_media.py --dry-run
  python3 scripts/sync_r2_media.py --bucket codex-film-media --endpoint https://<ACCOUNT_ID>.r2.cloudflarestorage.com --cache-dir /tmp/r2-cache
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
RELEASE_PREFIX = "https://github.com/leoguolabs/codex-film-studio/releases/download/"
R2_ROBOTS_TXT = "User-agent: *\nAllow: /\n"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_media_manifest() -> list[dict]:
    screenings = json.loads((ROOT / "catalog/style-screenings.json").read_text(encoding="utf-8"))
    entries = []
    for style_id, film in sorted(screenings["films"].items()):
        url = film["url"]
        if not url.startswith(RELEASE_PREFIX):
            continue
        key = url[len(RELEASE_PREFIX):]
        entries.append({
            "style_id": style_id,
            "url": url,
            "r2_key": key,
            "bytes": film["bytes"],
            "sha256": film["sha256"],
            "host_on_site": bool(film.get("host_on_site")),
        })
    return entries


def download_verified(entry: dict, cache_dir: Path) -> Path:
    dest = cache_dir / entry["r2_key"]
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file() and dest.stat().st_size == entry["bytes"] and sha256_file(dest) == entry["sha256"]:
        return dest
    req = urllib.request.Request(entry["url"], headers={"User-Agent": "codex-film-studio-r2-sync"})
    with urllib.request.urlopen(req, timeout=180) as resp, dest.open("wb") as out:
        shutil.copyfileobj(resp, out)
    if dest.stat().st_size != entry["bytes"] or sha256_file(dest) != entry["sha256"]:
        dest.unlink(missing_ok=True)
        raise ValueError(f"Checksum mismatch for {entry['style_id']}: {entry['url']}")
    return dest


def upload_to_r2(local_file: Path, bucket: str, key: str, endpoint: str, content_type: str) -> None:
    cmd = [
        "aws", "s3api", "put-object",
        "--bucket", bucket,
        "--key", key,
        "--body", str(local_file),
        "--content-type", content_type,
        "--cache-control", "public, max-age=31536000, immutable",
        "--endpoint-url", endpoint,
    ]
    subprocess.run(cmd, check=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Print manifest summary and R2 object keys without downloading or uploading.")
    parser.add_argument("--bucket", help="Cloudflare R2 bucket name.")
    parser.add_argument("--endpoint", help="Cloudflare R2 S3 endpoint URL (https://<account_id>.r2.cloudflarestorage.com).")
    parser.add_argument("--cache-dir", type=Path, default=Path("/tmp/codex-film-r2-cache"), help="Local verified cache directory.")
    parser.add_argument("--only-external", action="store_true", help="Sync only videos not already hosted on GitHub Pages.")
    args = parser.parse_args()

    entries = collect_media_manifest()
    if args.only_external:
        entries = [e for e in entries if not e["host_on_site"]]
    total_bytes = sum(e["bytes"] for e in entries)
    print(f"Verified media entries: {len(entries)} files ({total_bytes / (1024 ** 3):.2f} GiB)")

    if args.dry_run:
        print("Root robots.txt key: robots.txt -> Allow: /")
        for e in entries[:10]:
            print(f"  {e['style_id']:24s} -> {e['r2_key']} ({e['bytes'] / (1024 ** 2):.1f} MiB)")
        if len(entries) > 10:
            print(f"  ... and {len(entries) - 10} more MP4 files")
        return 0

    if not args.bucket or not args.endpoint:
        parser.error("--bucket and --endpoint are required unless --dry-run is set.")
    if not shutil.which("aws"):
        print("Error: AWS CLI (`aws`) not found in PATH. Configure AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY for R2.", file=sys.stderr)
        return 2

    args.cache_dir.mkdir(parents=True, exist_ok=True)
    robots_file = args.cache_dir / "robots.txt"
    robots_file.write_text(R2_ROBOTS_TXT, encoding="utf-8")
    upload_to_r2(robots_file, args.bucket, "robots.txt", args.endpoint, "text/plain; charset=utf-8")
    print("[OK] Uploaded robots.txt (Allow: /)")

    for idx, entry in enumerate(entries, 1):
        local = download_verified(entry, args.cache_dir)
        upload_to_r2(local, args.bucket, entry["r2_key"], args.endpoint, "video/mp4")
        print(f"[{idx}/{len(entries)}] Uploaded {entry['r2_key']}")
    print("All media objects synced. Set GitHub Actions variable MEDIA_ORIGIN=https://media.codexfilmstudio.top")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
