"""Optional macOS accelerator. Compile the accompanying Objective-C++ file first."""
import ctypes as ct
from pathlib import Path
import numpy as np

class MetalLens:
    def __init__(self,width):
        self.w=width; self.h=round(width*9/16)
        self.lib=ct.CDLL(str(Path(__file__).resolve().with_name("lens.dylib")))
        self.lib.lens_create.argtypes=[ct.c_uint,ct.c_uint]
        self.lib.lens_create.restype=ct.c_void_p
        self.lib.lens_draw.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_void_p,ct.c_uint,ct.c_void_p]
        self.lib.lens_destroy.argtypes=[ct.c_void_p]
        self.handle=self.lib.lens_create(self.w,self.h)
        if not self.handle:raise RuntimeError("Metal lens initialization failed")
    def expose(self,points,previous=None):
        pts=np.ascontiguousarray(points,dtype=np.float32)
        prev=pts if previous is None else np.ascontiguousarray(previous,dtype=np.float32)
        if prev.shape!=pts.shape or pts.ndim!=2 or pts.shape[1]!=7:raise ValueError("Expected matching N × 7 arrays")
        pixels=np.empty((self.h,self.w,3),np.uint8)
        if self.lib.lens_draw(self.handle,pts.ctypes.data,prev.ctypes.data,len(pts),pixels.ctypes.data):
            raise RuntimeError("Metal draw failed")
        return pixels
    def __del__(self):
        if getattr(self,"handle",None):self.lib.lens_destroy(self.handle)
