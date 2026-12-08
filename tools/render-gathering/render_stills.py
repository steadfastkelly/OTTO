# Drive render_still.py for every exported still: a small test render, exposure matched to the page's own capture of that still (mean brightness), then the final.
# Usage: python3 render_stills.py <blender> <scenes dir> <reference dir with 1440-canvas-<shot>.png> <out dir> [shot,...]
import sys,os,subprocess,math
from PIL import Image,ImageStat
blender,scenes,refs,out=sys.argv[1:5];want=sys.argv[5].split(',') if len(sys.argv)>5 else None
here=os.path.dirname(os.path.abspath(__file__))
def run(n,png,scale,samples,ev):subprocess.run([blender,'-b','-P',os.path.join(here,'render_still.py'),'--',f'{scenes}/{n}.glb',f'{scenes}/{n}.json',png,str(scale),str(samples),str(ev)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def mean(p):return ImageStat.Stat(Image.open(p).convert('L')).mean[0]
for f in sorted(os.listdir(scenes)):
    if not f.endswith('.glb'):continue
    n=f[:-4]
    if want and n not in want:continue
    ref=mean(f'{refs}/1440-canvas-{n}.png');ev=0.
    for _ in range(2):
        run(n,f'{out}/{n}-test.png',.35,16,ev);ev+=math.log2(ref/max(1,mean(f'{out}/{n}-test.png')))*1.6
    run(n,f'{out}/{n}.png',2 if n!='family' else 1.5,128,ev);print(n,'exposure',round(ev,2),flush=True)
