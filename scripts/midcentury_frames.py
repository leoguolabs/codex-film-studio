"""Resolve the Mid-century Cartoon reference images before creating a project."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha256
from http.client import HTTPException
import json
import os
from pathlib import Path
import sys
import tempfile
import time
from urllib.request import urlopen


# This published revision contains exactly the images in the bundled inventory.
REVISION = "198165ac42ce37f44d5c8a609d51e3de2ddcd692"
INVENTORY_SHA256 = "9c45887fef7118fd6c3698c7c954db59eadb3594b70c43e24636c98469620f21"
FRAMES = Path("styles/midcentury-cartoon/reference/frames")
BASE_URL = f"https://raw.githubusercontent.com/leoguolabs/codex-film-studio/{REVISION}/{FRAMES.as_posix()}"


def frame_inventory(directory):
    data = (directory / "files.json").read_bytes()
    if sha256(data).hexdigest() != INVENTORY_SHA256:
        raise ValueError("The Mid-century Cartoon frame inventory does not match its pinned revision.")
    return {Path(item["path"]): item["sha256"] for item in json.loads(data)["files"]}


def download_frame(relative, digest, target):
    url = f"{BASE_URL}/{relative.as_posix()}"
    for attempt in range(3):
        try:
            with urlopen(url, timeout=30) as response:
                # Every image in this revision is under 1 MiB.
                data = response.read(1024 * 1024 + 1)
            if sha256(data).hexdigest() != digest:
                raise ValueError("SHA-256 mismatch")
            break
        except (OSError, HTTPException, ValueError) as exc:
            if attempt == 2:
                raise ValueError(f"Could not download {relative} from GitHub ({exc}). "
                                 "Check your GitHub connection and retry the same command to resume.") from exc
            time.sleep(attempt + 1)

    # Only verified images become visible to concurrent creators.
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as handle:
        temporary = Path(handle.name)
        try:
            handle.write(data)
            handle.flush()
            os.replace(temporary, target)
        finally:
            temporary.unlink(missing_ok=True)


def resolve_missing_frames(directory):
    inventory = frame_inventory(directory)
    missing = {path: digest for path, digest in inventory.items() if not (directory / path).is_file()}
    if not missing:
        return {}
    cache_home = Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache")
    cache = cache_home / "codex-film-studio/midcentury-cartoon"
    cache.mkdir(parents=True, exist_ok=True)
    sources = {path: cache / digest for path, digest in missing.items()}
    pending = [path for path, cached in sources.items()
               if not cached.is_file() or sha256(cached.read_bytes()).hexdigest() != missing[path]]
    if pending:
        print(f"Downloading {len(pending)} Mid-century Cartoon reference images from GitHub…",
              file=sys.stderr, flush=True)
        pool = ThreadPoolExecutor(max_workers=6)
        try:
            downloads = [pool.submit(download_frame, path, missing[path], sources[path]) for path in pending]
            for count, future in enumerate(as_completed(downloads), 1):
                future.result()
                if count % 50 == 0:
                    print(f"Verified {count}/{len(pending)} downloads.", file=sys.stderr, flush=True)
        finally:
            pool.shutdown(wait=True, cancel_futures=True)
    return sources
