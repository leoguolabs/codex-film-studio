"""Convert a fresh ink drawing to two inks on warm stock at its printed size."""
import argparse
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

def screen(source, dest, width, cell, cut):
    im = Image.open(source).convert("RGBA")
    im = im.resize((width, round(im.height * width / im.width)), Image.Resampling.LANCZOS)
    rgba = np.asarray(im)
    rgb = rgba[:, :, :3].astype(np.float32) / 255
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    local = cv2.GaussianBlur(gray, (0,0), 2.8)
    variance = np.maximum(0, cv2.GaussianBlur(gray**2,(0,0),2.8) - local**2)
    y,x = np.indices(gray.shape)
    u = ((x+y)*.70710678/cell+.5)%1-.5
    v = ((y-x)*.70710678/cell+.5)%1-.5
    coverage = np.clip((1-local-.045)*.89, 0, .78)
    dots = (u*u+v*v < coverage/np.pi)
    ink = np.where(variance>.013, gray < np.clip(local*.74+.03,.27,.65), dots)
    ink |= gray < .14
    ink &= gray < .965
    red = (rgb[:,:,0] - rgb[:,:,1] > .16) & (rgb[:,:,0] - rgb[:,:,2] > .14)
    colors = np.where(ink[:,:,None], [18,18,18], [243,240,232]).astype(np.uint8)
    colors[red] = [240,60,30]
    colors[red & (gray < .29) & dots] = [18,18,18]
    alpha = rgba[:,:,3].copy()
    if cut:
        # Keep interior paper in the face, clothing and metal reflections.
        _, labels = cv2.connectedComponents((gray>.90).astype(np.uint8), connectivity=4)
        outside = np.unique(np.concatenate((labels[0],labels[-1],labels[:,0],labels[:,-1])))
        alpha[np.isin(labels,outside[outside!=0])] = 0
    Path(dest).parent.mkdir(parents=True,exist_ok=True)
    Image.fromarray(np.dstack((colors,alpha))).save(dest)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source");p.add_argument("dest");p.add_argument("--width",type=int,default=1600)
    p.add_argument("--cell",type=float,default=6.8);p.add_argument("--cut",action="store_true")
    a=p.parse_args();screen(a.source,a.dest,a.width,a.cell,a.cut)
