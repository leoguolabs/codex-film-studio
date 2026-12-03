"""Presentation-order SDR BT.709 decoding with explicit YUV range/matrix.

Reject other or missing colour metadata instead of silently selecting a matrix.
Convert BT.709 and sRGB signals to a common BT.709 signal for these diagnostics.
"""
import av
import numpy as np
from av.video.reformatter import Colorspace, ColorRange, VideoReformatter

def srgb_to_bt709_table():
    encoded = np.arange(256) / 255
    linear = np.where(encoded <= 0.04045, encoded / 12.92, ((encoded + 0.055) / 1.055) ** 2.4)
    signal = np.where(linear < 0.018, 4.5 * linear, 1.099 * linear ** 0.45 - 0.099)
    return np.rint(signal * 255).astype(np.uint8)


SRGB_TO_BT709 = srgb_to_bt709_table()


class VideoReader:
    def __init__(self, path):
        self.container = av.open(str(path))
        try:
            self.stream = self.container.streams.video[0]
            self.stream.codec_context.thread_count = 2
            self.fps = float(self.stream.average_rate)
            self.expected = self.stream.frames or None
            self.width = self.stream.codec_context.width
            self.height = self.stream.codec_context.height
            self.frames = self.container.decode(self.stream)
            self.convert = VideoReformatter()
            self.last_pts = None
            self.decoded = 0
        except Exception:
            self.container.close()
            raise

    def read(self):
        try:
            frame = next(self.frames)
        except StopIteration:
            return False, None
        if frame.colorspace != 1 or frame.color_range not in (1, 2):
            raise ValueError(f'Explicit BT.709 matrix/range required: {frame.colorspace}, {frame.color_range}')
        # Both SDR transfers use the same primaries and white point.
        codec = self.stream.codec_context
        if codec.color_primaries != 1 or codec.color_trc not in (1, 13):
            raise ValueError('Expected BT.709 primaries with BT.709 or sRGB transfer')
        if frame.pts is None or (self.last_pts is not None and frame.pts <= self.last_pts):
            raise ValueError('Missing or non-increasing presentation timestamp')
        self.last_pts = frame.pts
        self.decoded += 1
        pixels = frame_to_bgr(frame, self.convert)
        if codec.color_trc == 13:
            pixels = SRGB_TO_BT709[pixels]
        return True, pixels

    def close(self):
        self.container.close()


def frame_to_bgr(frame, reformatter=None):
    """Convert a frame whose SDR primaries/transfer were checked by its reader."""
    if frame.colorspace != 1 or frame.color_range not in (1, 2):
        raise ValueError('Explicit BT.709 matrix and limited/full range are required')
    convert = reformatter or VideoReformatter()
    full = convert.reformat(frame, format='bgr24',
        src_colorspace=Colorspace.ITU709, dst_colorspace=Colorspace.ITU709,
        src_color_range=ColorRange.MPEG if frame.color_range == 1 else ColorRange.JPEG,
        dst_color_range=ColorRange.JPEG, threads=2)
    return full.to_ndarray()
