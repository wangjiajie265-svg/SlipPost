"""Direct enumeration on a CUDA device, independent of the BFS state reduction."""
from pathlib import Path
import json
import subprocess

import numpy as np
from accelerator import GPU

ROOT = Path(__file__).resolve().parents[1]
DIRS = "URDL"

def matrix(rows):
    def move(pos,d):
        y,x = divmod(pos,6)
        dy,dx = [(-1,0),(0,1),(1,0),(0,-1)][d]
        ny,nx = y+dy,x+dx
        if not(0<=ny<5 and 0<=nx<6) or rows[ny][nx]=="#":
            return pos
        return ny*6+nx
    mat=np.zeros((30,4),dtype=np.uint32)
    for pos in range(30):
        for d in range(4):
            dest=move(pos,d)
            tile=rows[dest//6][dest%6]
            mat[pos,d]=move(dest,DIRS.index(tile)) if tile in DIRS and pos!=dest else dest
    return mat

def main():
    script="""
const S=require('./web/core');
const data=require('./web/ports').map(([n,tip,rows])=>[rows,S.shortest(S.build(rows)).tape]);
console.log(JSON.stringify(data));
"""
    ports=json.loads(subprocess.check_output(["node","-e",script],cwd=ROOT))
    gpu=GPU()
    print(gpu.device,flush=True)
    total=0
    try:
        for level,(rows,expected) in enumerate(ports,1):
            sea="".join(rows)
            transitions=matrix(rows)
            target=0
            for d in expected:
                target=target*4+DIRS.index(d)
            for length in range(1,len(expected)+1):
                out=gpu.evaluate(transitions,length,sea.index("S"),sea.index("G"))
                total+=4**length
                wins=int(out[:,1].sum())
                if length<len(expected):
                    assert wins==0
                else:
                    assert wins>0 and int(out[:,0].min())==target
            print(level,len(expected),wins,flush=True)
    finally:
        gpu.close()
    print("Non-empty telegrams checked",total)

if __name__=="__main__":
    main()
