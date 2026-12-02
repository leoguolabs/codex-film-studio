"""Read EBU R128 levels through the kit's FFmpeg gate, including from a final MP4."""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import sys


def measure(path):
    wrapper = Path(__file__).with_name('ffmpeg_serial.py')
    result = subprocess.run(
        [sys.executable, str(wrapper), '--', '-hide_banner', '-nostats', '-i', str(path),
         '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
        capture_output=True, text=True, check=True)
    data = json.loads(re.findall(r'\{\s*"input_i".*?\}', result.stderr, re.S)[-1])
    return {key: float(data[name]) for key, name in
            [('lufs', 'input_i'), ('range_lu', 'input_lra'), ('peak_dbtp', 'input_tp')]}


def gain_db(path, *, lufs=None, peak_dbtp=None):
    """Choose one measured basis. A sub-400 ms contact can be set by true peak."""
    if (lufs is None) == (peak_dbtp is None):
        raise ValueError('Choose one loudness or true-peak target')
    levels = measure(path)
    value = levels['lufs'] if lufs is not None else levels['peak_dbtp']
    if not math.isfinite(value):
        raise ValueError('No finite reading at the chosen basis for ' + str(path))
    return (lufs if lufs is not None else peak_dbtp) - value


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('media', type=Path, nargs='+')
    for path in parser.parse_args().media:
        print(path, measure(path))
