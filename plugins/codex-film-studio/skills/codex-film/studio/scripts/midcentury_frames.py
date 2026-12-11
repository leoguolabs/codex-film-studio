"""Resolve the Mid-century Cartoon reference images before creating a project."""
import fcntl
from hashlib import sha256
from http.client import HTTPException
import json
import os
from pathlib import Path
import sys
import tempfile
import time
from urllib.request import urlopen
from zipfile import ZipFile

from fetch_demo import sha


FRAMES = Path("styles/midcentury-cartoon/reference/frames")
INVENTORY_SHA256 = "9c45887fef7118fd6c3698c7c954db59eadb3594b70c43e24636c98469620f21"
ARCHIVE_URL = ("https://github.com/leoguolabs/codex-film-studio/releases/download/"
               "midcentury-cartoon-references-v1/midcentury-cartoon-frames-v1.zip")
ARCHIVE_BYTES = 229_593_230
ARCHIVE_SHA256 = "3b75c498c24d2d2911fea1cb61412e7c3b416c0077b205ef7d5d48ced1afba46"
ARCHIVE_NOTICES = {"files.json", "UPSTREAM-LICENSE.txt", "PROVENANCE.md"}


def frame_inventory(directory):
    data = (directory / "files.json").read_bytes()
    if sha256(data).hexdigest() != INVENTORY_SHA256:
        raise ValueError("The Mid-century Cartoon frame inventory does not match its published checksum.")
    return {Path(item["path"]): item["sha256"] for item in json.loads(data)["files"]}


def download_archive(archive):
    for attempt in range(3):
        try:
            digest = sha256()
            size = 0
            with urlopen(ARCHIVE_URL, timeout=60) as response, archive.open("wb") as output:
                while chunk := response.read(1024 * 1024):
                    size += len(chunk)
                    if size > ARCHIVE_BYTES:
                        raise ValueError("archive exceeds the published size")
                    digest.update(chunk)
                    output.write(chunk)
            if size != ARCHIVE_BYTES or digest.hexdigest() != ARCHIVE_SHA256:
                raise ValueError("archive size or SHA-256 mismatch")
            return
        except (OSError, HTTPException, ValueError) as exc:
            if attempt == 2:
                raise ValueError(f"Could not download the Mid-century Cartoon reference archive ({exc}). "
                                 "Check your GitHub connection and retry project creation.") from exc
            time.sleep(attempt + 1)


def install_frames(archive, inventory, pending, stage):
    with ZipFile(archive) as zipped:
        names = zipped.namelist()
        expected = {path.as_posix() for path in inventory} | ARCHIVE_NOTICES
        if len(names) != len(expected) or set(names) != expected:
            raise ValueError("Mid-century Cartoon archive members differ from the published inventory.")
        for relative, target in pending.items():
            data = zipped.read(relative.as_posix())
            if sha256(data).hexdigest() != inventory[relative]:
                raise ValueError(f"Mid-century Cartoon reference image SHA-256 mismatch: {relative}")
            # Use a verified temporary file on the same filesystem as the cache.
            temporary = stage / target.name
            temporary.write_bytes(data)
            temporary.replace(target)


def resolve_missing_frames(directory):
    inventory = frame_inventory(directory)
    missing = {path: digest for path, digest in inventory.items() if not (directory / path).is_file()}
    if not missing:
        return {}
    cache_home = Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache")
    cache = cache_home / "codex-film-studio/midcentury-cartoon"
    cache.mkdir(parents=True, exist_ok=True)
    sources = {path: cache / digest for path, digest in missing.items()}
    # Another creator may have filled the cache while we waited for the lock.
    with (cache / ".download.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        pending = {path: cached for path, cached in sources.items()
                   if not cached.is_file() or sha(cached) != missing[path]}
        if pending:
            print(f"Downloading the Mid-century Cartoon reference archive for {len(pending)} missing images…",
                  file=sys.stderr, flush=True)
            with tempfile.TemporaryDirectory(dir=cache) as work:
                stage = Path(work)
                archive = stage / "frames.zip"
                download_archive(archive)
                install_frames(archive, inventory, pending, stage)
            print(f"Verified {len(pending)} downloaded reference images.", file=sys.stderr, flush=True)
    return sources
