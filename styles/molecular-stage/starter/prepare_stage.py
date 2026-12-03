"""Read one assembled PDB model and bake per-atom shading attributes."""
import argparse
import gzip
from pathlib import Path
import numpy as np
from exposure import exposure

RADII={'C':1.70,'N':1.55,'O':1.52,'P':1.80,'S':1.80,'FE':1.80,'MG':1.73,'CA':2.31,'ZN':1.39,'NA':2.27,'CL':1.75,'F':1.47,'K':2.75}
def parse(path,model,chains):
    opener=gzip.open if path.suffix=='.gz' else open
    atoms={};active=1
    with opener(path,'rt') as f:
        for line in f:
            record=line[:6].strip()
            if record=='MODEL':
                active=int(line[10:14]);continue
            if active!=model or record not in {'ATOM','HETATM'}:continue
            chain=line[21].strip();element=line[76:78].strip().upper()
            if chains is not None and chain not in chains:continue
            if line[17:20].strip() in {'HOH','DOD','WAT'} or element in {'H','D'}:continue
            if element not in RADII:
                raise ValueError(f'Provide a van der Waals radius for element {element!r} before rendering.')
            key=(chain,line[22:26].strip(),line[26].strip(),line[17:20].strip(),line[12:16].strip())
            occupancy=float(line[54:60].strip() or 1.)
            alt=line[16].strip();rank=(-occupancy,alt)
            if key not in atoms or rank<atoms[key][0]:
                atoms[key]=(rank,[float(line[i:i+8]) for i in (30,38,46)],element)
    if not atoms:raise ValueError('No atoms matched the model and chain selection.')
    return atoms

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('coordinates',type=Path);p.add_argument('output',type=Path)
    p.add_argument('--model',type=int,default=1);p.add_argument('--chains',nargs='+')
    args=p.parse_args();atoms=parse(args.coordinates,args.model,args.chains)
    xyz=np.array([v[1] for v in atoms.values()]);light=exposure(xyz)
    np.savez_compressed(args.output,coordinates=xyz.astype('f4'),atom_keys=np.array(list(atoms)),
        radii=np.array([RADII[v[2]] for v in atoms.values()],'f4'),normals=light[:,:3].astype('f4'),
        exposure=light[:,3].astype('f4'))
if __name__=='__main__':main()
