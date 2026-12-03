"""Blank material calibration. Replace with the authored subject and action."""
from engine.plate import Plate
from engine.solid import move,ring
from engine.atlas import Atlas, GOLD

class Film:
    def __init__(self,cfg,quality):
        self.cfg=cfg;self.plate=Plate(quality=quality)
        self.plate.add('calibration',ring(12,8,-2,2))
    def frame(self,t):
        p=self.plate;p.begin(30+t*2,32,56,center=(1180,480))
        p.shadow((0,-3,0),18,13)
        p.draw('calibration',move(),GOLD,dye=(7,0,0,-1+10*t))
        sheet=Atlas(p.finish())
        for cue in self.cfg['cues']:sheet.subtitle(cue,t)
        return sheet.image
