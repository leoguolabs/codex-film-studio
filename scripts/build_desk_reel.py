#!/usr/bin/env python3
"""Prepare silent homepage previews from the selected releases or a local edition."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://codexfilmstudio.top/'
# Short GOPs make scrubbing responsive. Bound the bitrate of grain and textured cuts on phones.
PROFILES = [(960, 540, 26, '850k'), (1280, 720, 24, '2300k')]


def published_source(path, site, cache):
    if site and not path.startswith('https://'):
        return site / path
    url = urljoin(SITE, path)
    target = cache / (hashlib.sha256(url.encode()).hexdigest()[:16] + '.mp4')
    if not target.exists():
        with tempfile.NamedTemporaryFile(dir=cache) as download:
            subprocess.run(['curl', '-fsSL', '--retry', '3', '--max-time', '300',
                            '--output', download.name, url], check=True)
            try:
                os.link(download.name, target)
            except FileExistsError:
                pass  # Another cut finished caching the same released file.
    return target


def build_reel(output, site, cache, edition_root=None):
    reel = json.loads((ROOT / 'catalog/desk-reel.json').read_text())
    fps, seconds = reel['fps'], reel['secondsPerCut']
    if edition_root:
        from local_edition import LocalEdition
        edition = LocalEdition(edition_root, json.loads((ROOT / 'styles.json').read_text()))
        if set(edition.features) != {cut['id'] for cut in reel['cuts']}:
            raise ValueError('The edition must include every style in the reel')
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output) as temporary:
        work = Path(temporary)
        cache = cache or work
        cache.mkdir(parents=True, exist_ok=True)

        def cut(item):
            if edition_root:
                source = edition.resolve(edition.features[item['id']]['video'])
            else:
                source = published_source(item['source'], site, cache)
            for width, height, quality, rate in PROFILES:
                clip = work / f"{item['id']}-{height}.mp4"
                subprocess.run([
                    'ffmpeg', '-v', 'error', '-nostdin', '-ss', str(item['in']), '-i', source,
                    '-map', '0:v:0', '-an', '-sn', '-map_metadata', '-1', '-frames:v', str(fps * seconds),
                    '-vf', f'fps={fps},scale={width}:{height}:force_original_aspect_ratio=decrease:'
                           f'force_divisible_by=2,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,setsar=1',
                    '-c:v', 'libx264', '-threads', '2', '-preset', 'medium', '-crf', str(quality),
                    '-maxrate', rate, '-bufsize', rate, '-g', str(fps // 2), '-sc_threshold', '0',
                    '-pix_fmt', 'yuv420p', clip,
                ], check=True)
                probe = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0',
                    '-show_entries', 'stream=nb_frames', '-of', 'json', clip])
                if int(json.loads(probe)['streams'][0]['nb_frames']) != fps * seconds:
                    raise ValueError(f"Incomplete excerpt for {item['id']} at {item['in']} seconds")
            print(item['id'], flush=True)

        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(cut, reel['cuts']))
        for _, height, _, _ in PROFILES:
            listing = work / 'sequence.txt'
            listing.write_text(''.join(f"file '{cut['id']}-{height}.mp4'\n" for cut in reel['cuts']))
            result = work / f'reel-{height}.mp4'
            subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-f', 'concat', '-i', listing,
                            '-c', 'copy', '-movflags', '+faststart', result], check=True)
            digest = hashlib.sha256(result.read_bytes()).hexdigest()
            destination = output / f'style-reel-{height}p-{digest[:12]}.mp4'
            result.replace(destination)
            print(destination, destination.stat().st_size, digest, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='Directory for the finished web assets outside the library')
    source = parser.add_mutually_exclusive_group()
    source.add_argument('--site-dir', type=Path, help='Use a Pages build for same-origin films')
    source.add_argument('--edition', type=Path, help='Use matching masters from a local screening room')
    parser.add_argument('--cache-dir', type=Path, help='Reuse downloaded source films between encodes')
    args = parser.parse_args()
    build_reel(args.output, args.site_dir, args.cache_dir, args.edition)
