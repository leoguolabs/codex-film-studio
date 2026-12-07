"""Author the subject, narration and art here. See README.md for the contract."""
from ink import *
DATA=dict(title_lines=[],deck='',end_lines=[],end_deck='',credit='',duration=0,final_at=0,stops=[],lines=[])
def world(d,i,t,u):
    raise NotImplementedError('Draw the subject for each scale.')
def icon(d,i,x,y,r,lit):
    raise NotImplementedError('Draw a small silhouette for each stop.')
