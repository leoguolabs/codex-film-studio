"""Leave a QuickTime text track selectable, with its track-enabled flag clear."""
import struct
from pathlib import Path

def boxes(data, start, end):
    while start + 8 <= end:
        length, kind = struct.unpack_from(">I4s", data, start)
        header = 8
        if length == 1:
            length = struct.unpack_from(">Q", data, start + 8)[0]
            header = 16
        if length == 0:
            length = end - start
        if length < header or start + length > end:
            raise ValueError("Invalid MP4 box")
        yield kind, start + header, start + length
        start += length

def leave_captions_off(path):
    path = Path(path)
    data = bytearray(path.read_bytes())
    updates = []
    for typ, mb, me in boxes(data, 0, len(data)):
        if typ != b"moov":
            continue
        for typ, tb, te in boxes(data, mb, me):
            if typ != b"trak":
                continue
            children = {kind: (a, b) for kind, a, b in boxes(data, tb, te)}
            ma, mz = children[b"mdia"]
            handlers = [data[a+8:a+12] for kind, a, b in boxes(data, ma, mz) if kind == b"hdlr"]
            if any(h in (b"text", b"sbtl", b"subt") for h in handlers):
                start, end = children[b"tkhd"]
                updates.append(start + 3)
    if updates:
        with path.open("r+b") as output:
            for offset in updates:
                output.seek(offset)
                output.write(bytes([data[offset] & 0xfe]))
