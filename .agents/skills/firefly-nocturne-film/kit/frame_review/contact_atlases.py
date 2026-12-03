"""Make one labelled visual pair for every row of each direction's frame map."""
import csv,sys
from pathlib import Path
from functools import lru_cache
from PIL import Image,ImageDraw
@lru_cache(maxsize=16)
def source_page(directory,page):
    with Image.open(directory/'atlases'/f'{page:03}.jpg') as image:return image.copy()
def thumb(directory,frame):
    x=(frame%8)*160;y=(frame%64//8)*104
    return source_page(directory,frame//64).crop((x,y,x+160,y+90))
def sheets(reference,film,pairs):
    for direction,ordered in [('film-to-reference',(film,reference)),('reference-to-film',(reference,film))]:
        dest=pairs/direction;dest.mkdir(exist_ok=True)
        rows=list(csv.DictReader((pairs/(direction+'.csv')).open()))
        for j,row in enumerate(rows):
            if j%32==0:
                sheet=Image.new('RGB',(4*330,8*110),'#121813');draw=ImageDraw.Draw(sheet)
            x=(j%4)*330;y=(j%32//4)*110
            i,k=int(row['frame']),int(row['paired_frame'])
            sheet.paste(thumb(ordered[0],i),(x,y));sheet.paste(thumb(ordered[1],k),(x+161,y))
            draw.text((x+2,y+91),f'{i:04}  /  {k:04}    {row["role"]}',fill='#cec9b2')
            if j%32==31 or j==len(rows)-1:sheet.save(dest/f'{j//32:03}.jpg',quality=88)
if __name__=='__main__':sheets(*(Path(s) for s in sys.argv[1:]))
