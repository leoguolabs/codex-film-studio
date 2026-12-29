#!/usr/bin/env python3
"""Build the style library and checksum-verified public sample previews."""
import argparse
import base64
import json
import os
import re
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
from urllib.parse import urlencode, urlsplit
from fetch_demo import sha
from feature_media import (WHITEBOARD_MEDIA, WHITEBOARD_ROOT, WHITEBOARD_SOURCES, hosted_filename,
                           read_screening, screening_links, selected_files)
from build_search import build_search, DEFAULT_ORIGIN, REPO
from showcase_languages import publish_screening_redirects, publish_showcase_languages
from traditional_chinese import with_traditional_copy

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "styles/whiteboard/studio"


def fetch_showcase_bundle(manifest, destination, asset_dir=None):
    """Install a pinned public preview archive, separate from production sources."""
    asset = manifest['archive']
    destination.mkdir(parents=True, exist_ok=False)
    if asset_dir:
        # Extract from the verified local archive without staging another copy of every film.
        archive = asset_dir / asset['name']
    else:
        archive = destination.parent / asset['name']
        request = urllib.request.Request(asset['url'], headers={'User-Agent': 'codex-film-studio'})
        with urllib.request.urlopen(request, timeout=120) as response, archive.open('wb') as handle:
            shutil.copyfileobj(response, handle)
    if archive.stat().st_size != asset['bytes'] or sha(archive) != asset['sha256']:
        raise ValueError(f"Release checksum mismatch: {asset['name']}")
    # A showcase may contain fonts, images and scripts as well as media. Verify
    # its entire allowlist before extracting; the whiteboard input unpacker only
    # accepts files under media/ and cannot install these preview bundles.
    with tarfile.open(archive, 'r:gz') as tar:
        members = tar.getmembers()
        names = [member.name for member in members]
        if len(names) != len(set(names)) or set(names) != set(manifest['files']):
            raise ValueError('Public preview archive differs from the approved file list')
        for member in members:
            path = PurePosixPath(member.name)
            if (path.is_absolute() or '..' in path.parts or not path.parts
                    or str(path) != member.name or not member.isfile()):
                raise ValueError(f'Unsupported preview archive entry: {member.name}')
        for member in members:
            target = destination / member.name
            target.parent.mkdir(parents=True, exist_ok=True)
            with tar.extractfile(member) as source, target.open('wb') as handle:
                shutil.copyfileobj(source, handle)
    actual = {str(p.relative_to(destination)) for p in destination.rglob('*') if p.is_file()}
    if actual != set(manifest['files']):
        raise ValueError('Public preview archive differs from the approved file list')
    return destination


def rewrite_public_routes(text, mounts, base_path):
    """Map retained-project URLs to verified assets under any Pages subpath."""
    prefix = '/' + base_path.strip('/') + '/' if base_path.strip('/') else '/'
    for route, destination in mounts.items():
        text = text.replace(f'/_projects/{route}/', prefix + destination.rstrip('/') + '/')
    text = re.sub(r'''(["'(])/(styles/|catalog/)''', lambda m: m[1] + prefix + m[2], text)
    # A bare slash inside a module is often a path separator (join, split,
    # locale suffix). Only rebase a root link in a URL attribute.
    text = re.sub(r'''(\b(?:href|src|action)\s*=\s*)(["'])/\2''',
                  lambda m: m[1] + m[2] + prefix + m[2], text, flags=re.I)
    return text


def prepare_public_document(text, mounts, base_path, web_preview=False):
    text = rewrite_public_routes(text, mounts, base_path)
    if not web_preview:
        return text
    home = '/' + base_path.strip('/') + '/' if base_path.strip('/') else '/'
    notice = ('<aside style="padding:10px 18px;background:#eee7d8;color:#343258;'
              'font:14px/1.6 system-ui">'
              f'<a style="color:inherit" href="{home}">All styles</a> · <span>Online edition</span> · '
              '<span>Films and review images are web previews. Full-resolution originals '
              'and review records remain in the local production.</span></aside>')
    # Keep the finished film first; preview provenance belongs below the player.
    if '</body>' in text:
        return text.replace('</body>', notice + '</body>', 1)
    if '</main>' in text:
        return text.replace('</main>', '</main>' + notice, 1)
    return text.replace('</style>', '</style>' + notice, 1)


def write_gallery_preview(source, destination, edge=960, quality=83):
    """Keep the source frame in Git and size its public copy for the gallery."""
    from PIL import Image

    with Image.open(source) as image:
        image.thumbnail((edge, edge), Image.Resampling.LANCZOS)
        image.save(destination, 'JPEG', quality=quality, optimize=True, progressive=True)
    if destination.stat().st_size >= source.stat().st_size:
        shutil.copyfile(source, destination)


def write_gallery_thumbnails(reel, frames, catalog, output):
    """Derive card and timeline images from the original frame, leaving it intact."""
    from PIL import Image

    sources = {frame["style"]: ROOT / frame["image"] for frame in frames}
    cards = output / "catalog/cards"
    cards.mkdir(parents=True, exist_ok=True)
    for style in catalog["styles"]:
        slug = style["id"]
        source = sources.get(slug)
        if source is None or source != ROOT / style.get("preview", ""):
            continue
        previews = {}
        with Image.open(source) as original:
            for density, width in (("1x", 480), ("2x", 960)):
                image = original.copy()
                image.thumbnail((width, width), Image.Resampling.LANCZOS)
                candidate = cards / f"{slug}-{density}.webp"
                image.save(candidate, "WEBP", quality=82, method=4)
                target = cards / f"{slug}-{density}-{sha(candidate)[:12]}.webp"
                candidate.rename(target)
                previews[density] = target.relative_to(output).as_posix()
        style["card_images"] = previews

    folder = output / "catalog/desk-thumbnails"
    folder.mkdir(parents=True, exist_ok=True)
    for cut in reel["cuts"]:
        source = sources.get(cut["id"])
        if source is None or cut.get("poster"):
            continue
        target = folder / (cut["id"] + ".webp")
        with Image.open(source) as image:
            image.thumbnail((288, 162), Image.Resampling.LANCZOS)
            image.save(target, "WEBP", quality=78, method=5)
        cut["thumbnail"] = target.relative_to(output).as_posix()


def optimize_large_jpegs(output, progressive_target=0):
    """Keep the DCT coefficients and metadata, optimizing only the web copies."""
    jpegtran = shutil.which("jpegtran")
    if not jpegtran:
        raise RuntimeError("Install jpegtran (libjpeg-turbo-progs on Ubuntu) to fit the public gallery.")
    saved = 0
    candidates = sorted(output.rglob("*.jpg"), key=lambda path: path.stat().st_size, reverse=True)
    options = ["-progressive", "-optimize"] if progressive_target else ["-optimize"]
    # Small gallery filmstrips contain thousands of frames that benefit from
    # progressive scans. Stop as soon as the site fits the byte budget.
    minimum_size = 4_000 if progressive_target else 1_000_000
    for path in candidates:
        original_size = path.stat().st_size
        if original_size < minimum_size:
            break
        encoded = subprocess.check_output([jpegtran, "-copy", "all", *options, str(path)])
        if len(encoded) < original_size:
            path.write_bytes(encoded)
            saved += original_size - len(encoded)
            if progressive_target and saved >= progressive_target:
                break
    return saved


def optimize_rgb_jpegs(output, target, scan_file):
    """Use a lossless progressive scan on RGB JPEGs until the remaining byte target is met."""
    from PIL import Image

    jpegtran = shutil.which("jpegtran")
    scans = Path(__file__).with_name(scan_file)
    candidates = output.rglob("*.jpg")
    saved = 0
    for path in sorted(candidates, key=lambda p: p.stat().st_size, reverse=True):
        with Image.open(path) as thumbnail:
            if thumbnail.mode != "RGB":
                continue
        encoded = subprocess.check_output([jpegtran, "-copy", "all", "-optimize",
                                           "-scans", str(scans), str(path)])
        difference = path.stat().st_size - len(encoded)
        if difference > 0:
            path.write_bytes(encoded)
            saved += difference
            if saved >= target:
                break
    return saved


def optimize_large_pngs(output, target):
    """Shrink the largest public PNG copies until the gallery fits its byte budget."""
    import oxipng

    saved = 0
    for path in sorted(output.rglob("*.png"), key=lambda p: p.stat().st_size, reverse=True):
        original = path.read_bytes()
        encoded = oxipng.optimize_from_memory(original, level=3)
        if len(encoded) < len(original):
            path.write_bytes(encoded)
            saved += len(original) - len(encoded)
            if saved >= target:
                break
    return saved


def install_screening_video(film, destination, asset_dir):
    """Use the same pinned bytes for the public player and its video sitemap."""
    if asset_dir:
        shutil.copyfile(asset_dir / destination.name, destination)
    else:
        request = urllib.request.Request(film['url'], headers={'User-Agent': 'codex-film-studio'})
        with urllib.request.urlopen(request, timeout=120) as response, destination.open('xb') as handle:
            shutil.copyfileobj(response, handle)
    if destination.stat().st_size != film['bytes'] or sha(destination) != film['sha256']:
        raise ValueError(f"Screening checksum mismatch: {destination.name}")


def publish_style_films(output, catalog, assets, asset_dir=None):
    """Install the sound masters only on style pages, before indexing and localization."""
    films = json.loads((ROOT / "catalog/style-screenings.json").read_text())["films"]
    if set(films) != {style["id"] for style in catalog["styles"]}:
        raise ValueError("The screening release must cover every style exactly once")
    for style in catalog["styles"]:
        slug = style["id"]
        film = films[slug]
        entry, = style["showcases"]
        page = output / entry["page"]
        if film["film"] != entry["film"]:
            raise ValueError(f"Unexpected screening for {slug}")
        shutil.copytree(assets / slug, page.parent / "sound")
        document = page.read_text(encoding="utf-8")
        current = read_screening(page, entry)
        video_url = film['url']
        if film.get('host_on_site'):
            video_url = 'sound/' + hosted_filename(slug, film)
            install_screening_video(film, page.parent / video_url, asset_dir)
        document = document.replace(f'src="{current["src"]}"', f'src="{video_url}"')
        document = document.replace(f'poster="{current["poster"]}"', 'poster="sound/poster.webp"')
        attributes = f'data-seconds="{film["seconds"]}"'
        if film["passages"]:
            sheets = [f"sound/passage-{i}.webp" for i in range(film["passages"])]
            attributes += f' data-passages="{" ".join(sheets)}"'
        document = document.replace(f'data-seconds="{current["seconds"]}"', attributes, 1)
        captions = '<track kind="captions" srclang="en" label="English" src="sound/en.vtt">'
        document = re.sub(r'(<video\b[^>]*>).*?</video>', rf'\1\n    {captions}\n  </video>',
                          document, count=1, flags=re.S)
        page.write_text(document, encoding="utf-8")
        selected = read_screening(page, entry)
        if selected["src"] != video_url or selected["poster"] != "sound/poster.webp":
            raise ValueError(f"Unable to install screening for {slug}")


def build_site(demo_root, output, revision="", published_roots=None, base_path="/", site_origin=DEFAULT_ORIGIN,
               web_gallery=False, asset_dir=None, media_origin=None):
    """Copy only the files needed by the public player, never a whole studio."""
    if output.exists():
        raise FileExistsError(output)
    published_roots = published_roots or {}
    files = [(STUDIO / name, WHITEBOARD_ROOT + name) for name in WHITEBOARD_SOURCES]
    # Keep the portal independent of the retained local productions. Only generic
    # library artwork and approved Release samples enter the Pages artifact.
    files.extend((ROOT / name, name) for name in [
        "index.html", "catalog/studio.css", "catalog/studio.mjs",
        "catalog/home-theme.css", "catalog/home-theme.js",
        "catalog/premiere.css", "catalog/premiere.mjs",
        "catalog/homepage.css", "catalog/edit-desk.css", "catalog/edit-desk.mjs",
        "catalog/desk-reel.json", "catalog/mark.svg", "catalog/studio-header.css", "catalog/strings.mjs", "catalog/social-card.jpg",
        "catalog/feature.mjs", "catalog/feature.css", "catalog/sources.css", "catalog/exhibit.mjs", "catalog/strip.mjs",
        "catalog/agent-start.mjs", "catalog/showcase-language.js", "catalog/exhibition.css", "catalog/style-notes.css",
        "catalog/brand.css", "catalog/brand/studio-logo.svg",
        "catalog/subtitle-retimer.css", "catalog/subtitle-retimer.mjs",
        "catalog/script-timer.css", "catalog/script-timer.mjs",
        "catalog/watch.css", "catalog/watch.mjs",
        "methods/transition.mjs", "catalog/cuts.mjs",
    ])
    premiere = json.loads((ROOT / "catalog/premiere.json").read_text())
    premiere_root = published_roots.get("premiere")
    if premiere_root is None:
        raise FileNotFoundError("Verified homepage poster and subtitles required")
    files.extend((premiere_root / name, f"catalog/premiere/{name}")
                 for name in premiere["files"])
    # Googlebot still requests these former gallery URLs.
    for language in ('en', 'zh'):
        preview_path = f'docs/readme/previews/whiteboard.{language}.jpg'
        files.append((ROOT / preview_path, preview_path))
    # Public ownership proof downloaded from the owner's Search Console property.
    files.append((ROOT / "site-verification/google4f5a2a3073124a07.html", "google4f5a2a3073124a07.html"))
    catalog = json.loads((ROOT / "styles.json").read_text())
    mounts = {}
    public_pages = []
    pinned_asset_links = {}
    for style in catalog["styles"]:
        if style.get('public_assets'):
            bundle = json.loads((ROOT / style['public_assets']).read_text())
            source = published_roots.get(style['id'])
            if source is None:
                raise FileNotFoundError(f"Verified public preview required: {style['id']}")
            mounts.update({key: str(Path(style['landing']['page']).parent / value)
                           for key, value in bundle.get('mounts', {}).items()})
            if bundle.get('mounts') and 'bundle_files' not in style['landing']:
                public_pages.extend(p['page'] for p in style.get('showcases', []))
            files.extend((source / name, str(Path(style['landing']['page']).parent / name))
                         for name in selected_files(style, bundle))
        # A generic style landing page can ship independently of its local film.
        # Only these explicitly registered sources enter the public artifact.
        if landing := style.get("landing"):
            pins = {suffix: pin for suffix in (".webp", ".avif", ".woff2")
                    if (pin := landing.get(f"pinned_{suffix[1:]}_revision"))}
            selected = landing.get("pinned_files", {})
            revisions = {name: selected.get(name) or pins.get(Path(name).suffix)
                         for name in landing["assets"]}
            if web_gallery and (pins or selected):
                if selected.keys() - revisions.keys():
                    raise ValueError("Pinned files must be registered showcase assets")
                if any(not re.fullmatch(r"[a-f0-9]{40}", pin) for pin in revisions.values() if pin):
                    raise ValueError("Showcase assets need a full commit hash")
                gallery = Path(landing["page"]).parent
                raw_root = f"https://raw.githubusercontent.com{urlsplit(REPO).path}"
                links = {}
                for name, pin in revisions.items():
                    if pin is None:
                        continue
                    retained = subprocess.check_output(["git", "show", f"{pin}:{name}"], cwd=ROOT)
                    if (ROOT / name).read_bytes() != retained:
                        raise ValueError(f"Update the pinned showcase asset revision for {name}")
                    relative_asset = Path(os.path.relpath(name, gallery)).as_posix()
                    links[relative_asset] = f"{raw_root}/{pin}/{name}"
                landing["assets"] = [name for name in landing["assets"] if not revisions[name]]
                for name in [landing["page"], *landing["assets"]]:
                    if Path(name).suffix in {".html", ".css", ".mjs"}:
                        pinned_asset_links[name] = links
            files.extend((ROOT / name, name) for name in [landing["page"], *landing["assets"]])
        for key in ["preview", "preview_zh", "poster"]:
            if style.get(key):
                files.append((ROOT / style[key], style[key]))
        if style.get("landing"):
            style["landing"].pop("project", None)
        for page in style.get("showcases", []):
            for private_key in ["project", "source_page", "linked_files"]:
                page.pop(private_key, None)
    frame_manifest = ROOT / "docs/readme/frames.json"
    frames = json.loads(frame_manifest.read_text()).get("frames", []) if frame_manifest.exists() else []
    gallery_paths = {frame["image"] for frame in frames}
    for frame in frames:
        files.append((ROOT / frame["image"], frame["image"]))
    files = list(dict.fromkeys(files))
    manifest = json.loads((ROOT / "styles/whiteboard/demo-assets.json").read_text())
    files.extend((demo_root / name, WHITEBOARD_ROOT + name) for name in WHITEBOARD_MEDIA)
    for source, _ in files:
        if not source.is_file():
            raise FileNotFoundError(source)
    # Refuse to overwrite a folder supplied by the caller.
    output.mkdir(parents=True, exist_ok=False)
    for source, relative in files:
        destination = output / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        if web_gallery and relative in gallery_paths and destination.suffix.lower() == '.jpg':
            write_gallery_preview(source, destination)
        else:
            shutil.copyfile(source, destination)
    # Legacy players use origin-root routes and retained-project base URLs.
    # Rebase only the newly released pages and assets; local sources stay intact.
    for path in output.rglob('*'):
        if path.suffix in {'.html', '.css', '.mjs', '.json'} and path.is_file():
            original = path.read_text(encoding='utf-8')
            # Pinned Release archives retain their original bytes and hashes.
            # Their published media manifests must use the current repository.
            migrated = original.replace('https://github.com/visiontrail/codex-film-studio/', REPO + '/')
            # The retained woodcut release archive links to a tracked image at its old Git revision.
            archive_raw = 'https://raw.githubusercontent.com/leoguolabs/codex-film-studio/'
            migrated = migrated.replace(
                archive_raw + '1c0b10808aee30633dd2c8aecfb4b3fa817d8f23/',
                archive_raw + '28dada0136d2a8d9ff498a9a70843a2754e033fc/')
            relative = str(path.relative_to(output))
            if relative.endswith('/showcase/media/credits.html'):
                migrated = screening_links(migrated)
            web_preview = path.suffix == '.html' and (
                relative in public_pages or any(relative.startswith(prefix.rstrip('/') + '/')
                                                for prefix in mounts.values()))
            rewritten = (migrated if path.suffix == '.json' else
                         prepare_public_document(migrated, mounts, base_path, web_preview))
            for asset_path, address in pinned_asset_links.get(relative, {}).items():
                for quote in ('"', "'"):
                    rewritten = rewritten.replace(f"{quote}{asset_path}{quote}", f"{quote}{address}{quote}")
            if rewritten != original:
                path.write_text(rewritten, encoding='utf-8')
    # Ship the short subtitle tracks with the poster. Keeping the regular src
    # gives browsers that block data URLs the same verified files over HTTPS.
    homepage = output / "index.html"
    html = homepage.read_text(encoding="utf-8")
    for name in premiere["files"]:
        if name.endswith(".vtt"):
            src = f'src="catalog/premiere/{name}"'
            cues = base64.b64encode((premiere_root / name).read_bytes()).decode("ascii")
            html = html.replace(src, f'{src} data-vtt="data:text/vtt;base64,{cues}"')
    homepage.write_text(html, encoding="utf-8")
    if revision:
        # Pages caches static assets for ten minutes. A new HTML document must
        # request the scripts and styles belonging to this deployment.
        query = urlencode({"v": revision})
        for asset in ["catalog/studio.css", "catalog/studio.mjs", "catalog/homepage.css", "catalog/edit-desk.css", "catalog/edit-desk.mjs",
                      "catalog/style-notes.css", "catalog/home-theme.css", "catalog/home-theme.js",
                      "catalog/premiere.css", "catalog/premiere.mjs", "catalog/strings.mjs"]:
            html = html.replace(f'"{asset}"', f'"{asset}?{query}"')
        html = re.sub(r'src="((?:docs/readme/frames|catalog/premiere)/[^"]+)"', rf'src="\1?{query}"', html)
        homepage.write_text(html, encoding="utf-8")
        for style in catalog["styles"]:
            if landing := style.get("landing"):
                page = output / landing["page"]
                html = page.read_text(encoding="utf-8")
                for asset in landing["assets"]:
                    if Path(asset).parent == Path(landing["page"]).parent:
                        html = html.replace(f'"{Path(asset).name}"', f'"{Path(asset).name}?{query}"')
                for asset in ['scroll-screening.css', 'scroll-screening.mjs']:
                    html = html.replace(f'"../../../catalog/{asset}"', f'"../../../catalog/{asset}?{query}"')
                page.write_text(html, encoding="utf-8")
        # The shared prompt entry also appears on the legacy player and pages
        # with an external-project <base>, so version every HTML reference.
        for page in output.rglob('*.html'):
            html = page.read_text(encoding='utf-8')
            for asset in ['agent-start.mjs', 'feature.mjs', 'exhibit.mjs', 'strip.mjs', 'sources.css',
                          'studio-header.css', 'brand.css', 'brand/studio-logo.svg', 'mark.svg']:
                html = html.replace(f'catalog/{asset}"', f'catalog/{asset}?{query}"')
            if page == output / WHITEBOARD_ROOT / 'index.html':
                for asset in ('showcase.css', 'marker-journey.mjs'):
                    html = html.replace(f'"{asset}"', f'"{asset}?{query}"')
            page.write_text(html, encoding='utf-8')
    reel_path = output / "catalog/desk-reel.json"
    reel = with_traditional_copy(json.loads(reel_path.read_text()))
    if web_gallery:
        write_gallery_thumbnails(reel, frames, catalog, output)
    reel_path.write_text(json.dumps(reel, ensure_ascii=False))
    if "screenings" in published_roots:
        for stream in premiere["streams"].values():
            target = output / "catalog/premiere" / Path(stream["url"]).name
            install_screening_video(stream, target, asset_dir)
        publish_style_films(output, catalog, published_roots["screenings"], asset_dir)
    build_search(output, catalog, site_origin, base_path, revision, media_origin=media_origin)
    prefix = '/' + base_path.strip('/') + '/' if base_path.strip('/') else '/'
    publish_showcase_languages(output, catalog, prefix, revision)
    publish_screening_redirects(output, catalog)
    (output / ".nojekyll").touch()
    (output / "styles.json").write_text(json.dumps(with_traditional_copy(catalog), ensure_ascii=False, separators=(",", ":")) + "\n")
    (output / "docs/readme").mkdir(parents=True, exist_ok=True)
    (output / "docs/readme/frames.json").write_text(json.dumps({
        "frames": [with_traditional_copy({key: frame[key] for key in ("style", "image", "title", "title_zh", "title_ja", "title_hi") if key in frame})
                   for frame in frames],
    }, ensure_ascii=False, indent=2) + "\n")
    (output / "catalog-availability.json").write_text(json.dumps({
        "mode": "public",
        "pages": {page["id"]: page["access"] == "release"
                  for style in catalog["styles"] for page in style.get("showcases", [])},
    }, indent=2) + "\n")
    (output / "build-info.json").write_text(json.dumps({
        "revision": revision,
        "release": manifest["release"],
        "premiere": premiere["archive"],
        "videos": {"short": manifest["editions"]["short"]["video"]},
        "previews": {style['id']: json.loads((ROOT / style['public_assets']).read_text())['archive']
                     for style in catalog['styles'] if style.get('public_assets')},
    }, indent=2) + "\n")
    # https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
    total_bytes = sum(path.stat().st_size for path in output.rglob('*') if path.is_file())
    if web_gallery and total_bytes > 1_000_000_000:
        saved = optimize_large_jpegs(output)
        total_bytes -= saved
        if total_bytes > 1_000_000_000:
            extra = optimize_large_jpegs(output, progressive_target=total_bytes - 999_800_000)
            total_bytes -= extra
            saved += extra
        if total_bytes > 1_000_000_000:
            extra = optimize_large_pngs(output, total_bytes - 999_800_000)
            total_bytes -= extra
            saved += extra
        for scan_file in ("review-thumbnail-scans.txt", "review-frequency-scans.txt"):
            if total_bytes <= 1_000_000_000:
                break
            extra = optimize_rgb_jpegs(output, total_bytes - 999_800_000, scan_file)
            total_bytes -= extra
            saved += extra
        print(f"Lossless image coding saved {saved:,} bytes; site size {total_bytes:,} bytes.")
    if web_gallery and total_bytes > 1_000_000_000:
        # The gallery uses these stills as small cards. Render each smaller
        # derivative from the tracked source so the JPEG is only encoded once.
        gallery = output / "docs/readme/frames"
        for card in sorted(gallery.glob("*.jpg"), key=lambda p: p.stat().st_size, reverse=True):
            original = card.stat().st_size
            candidate = card.with_suffix(".compact.jpg")
            write_gallery_preview(ROOT / card.relative_to(output), candidate, edge=800, quality=78)
            if candidate.stat().st_size < original:
                candidate.replace(card)
                total_bytes -= original - card.stat().st_size
            else:
                candidate.unlink()
            if total_bytes <= 999_800_000:
                break
        print(f"Gallery card sizing brought the public site to {total_bytes:,} bytes.")
    if total_bytes > 1_000_000_000:
        raise ValueError(f"Pages site exceeds the 1 GB budget: {total_bytes:,} bytes. "
                         "Optimize the web previews before publishing.")
    print(f"Built {len(files)} public assets in {output}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / ".site")
    parser.add_argument("--asset-dir", type=Path, help="Use locally downloaded Release files.")
    parser.add_argument("--base-path", default="/", help="Public URL prefix; use / for a root site.")
    parser.add_argument("--site-origin", default=DEFAULT_ORIGIN, help="Canonical HTTP(S) origin, without the project path.")
    parser.add_argument("--revision", default="", help="Source commit recorded in build-info.json.")
    parser.add_argument("--media-origin", default=os.environ.get("MEDIA_ORIGIN", ""),
                        help="Optional crawlable media origin (e.g. https://media.codexfilmstudio.top) replacing GitHub Release MP4 URLs.")
    args = parser.parse_args()
    if args.output.exists():
        raise FileExistsError(f"Output already exists; choose a new directory: {args.output}")
    with tempfile.TemporaryDirectory(prefix="codex-film-pages-") as temporary:
        demo_root = Path(temporary) / "demo"
        command = [sys.executable, str(ROOT / "scripts/fetch_demo.py"),
                   "--edition", "short", "--target", str(demo_root)]
        if args.asset_dir:
            command.extend(["--asset-dir", str(args.asset_dir.resolve())])
        subprocess.run(command, check=True)
        premiere = json.loads((ROOT / "catalog/premiere.json").read_text())
        screenings = json.loads((ROOT / "catalog/style-screenings.json").read_text())
        published_roots = {
            "screenings": fetch_showcase_bundle(screenings, Path(temporary) / "screenings", args.asset_dir),
            "premiere": fetch_showcase_bundle(premiere, Path(temporary) / "premiere", args.asset_dir),
        }
        for style in json.loads((ROOT / 'styles.json').read_text())['styles']:
            if style.get('public_assets'):
                bundle = json.loads((ROOT / style['public_assets']).read_text())
                print(f"Downloading verified {style['id']} preview…", flush=True)
                published_roots[style['id']] = fetch_showcase_bundle(
                    bundle, Path(temporary) / style['id'], args.asset_dir)
        build_site(demo_root, args.output.resolve(), args.revision, published_roots, args.base_path,
                   args.site_origin, web_gallery=True, asset_dir=args.asset_dir,
                   media_origin=args.media_origin)


if __name__ == "__main__":
    main()
