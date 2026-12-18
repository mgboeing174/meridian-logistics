"""Downsample the RGB negative once. Filenames are exact zero-based camera frames."""
from pathlib import Path
from PIL import Image
from subprocess import run
from concurrent.futures import ThreadPoolExecutor
import sys
root=Path(__file__).resolve().parents[2]
source=root/(sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else '.review/warehouse-hd')
out=root/'public/film'
for directory in ['wide','small']:
    (out/directory).mkdir(parents=True,exist_ok=True)
if '--wide' not in sys.argv and (root/'.review/portrait/012.jpg').exists():
    (out/'portrait').mkdir(exist_ok=True)
    for i in range(13):
        with Image.open(root/f'.review/portrait/{i:03d}.jpg') as im:
            im.save(out/f'portrait/{i:03d}.webp',quality=85,method=5)
    if '--portrait' in sys.argv:sys.exit(0)
def encode(i):
    name=f'{i:03d}'
    with Image.open(source/(name+'.jpg')) as im:
        if im.size!=(1920,1080):raise ValueError(f'{name} needs a native 1080p render')
        im.save(out/'wide'/(name+'.webp'),quality=93,method=5)
        if '--wide' not in sys.argv:
            im.resize((768,432),Image.Resampling.LANCZOS).save(out/'small'/(name+'.webp'),quality=81,method=5)
length = int(sys.argv[2]) if len(sys.argv)>2 else 120
with ThreadPoolExecutor(4) as pool:
    list(pool.map(encode,range(length)))
if length<120 or '--wide' in sys.argv:sys.exit(0)
# Review copy, never autoplayed on the website.
run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',str(source/'%03d.jpg'),'-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-movflags','+faststart',str(root/'docs/film/opening.mp4')],check=True)
for directory in ['wide','small']:
    print(directory,sum(p.stat().st_size for p in (out/directory).glob('*.webp')),'bytes')
