"""Fetch original, individually verified CC0 maps for the Cycles set."""
from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
import hashlib,json
folder=Path(__file__).resolve().parents[2]/'assets'/'maps'
folder.mkdir(exist_ok=True)
def download(name):
    def get(url):
        return urlopen(Request(url,headers={'User-Agent':'MeridianFilm/1.0 (local Blender asset preparation)'}),timeout=50).read()
    files=json.loads(get('https://api.polyhaven.com/files/'+name))
    for key in (['hdri'] if 'hdri' in files else ['Diffuse','Rough','nor_gl','Displacement']):
        info=files[key]['2k']['hdr' if key=='hdri' else 'jpg']
        path=folder/info['url'].split('/')[-1]
        data=path.read_bytes() if path.exists() else get(info['url'])
        if hashlib.md5(data).hexdigest()!=info['md5']:raise ValueError(str(path))
        path.write_bytes(data)
        print(path.name,len(data),flush=True)
with ThreadPoolExecutor(3) as pool:
    list(pool.map(download,['industrial_sunset_puresky','concrete_floor_02','rusty_metal_02']))