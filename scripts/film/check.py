"""Verify the saved negative independently of the generator."""
from pathlib import Path
import bpy
import json
scene=bpy.context.scene
assert (scene.frame_start,scene.frame_end)==(0,119)
maps=[i for i in bpy.data.images if i.source=='FILE']
assert len(maps)>=8 and all(image.packed_file for image in maps)
box=scene.objects['MRDU_482104_7']
head=scene.objects['Spreader']
hoist=scene.objects['Hoist']
cables=[o for o in scene.objects if o.name.startswith('Lift cable')]
assert len(cables)==8
states=[]
for f in range(120):
    scene.frame_set(f)
    x,y,z=box.location
    h=head.location.z
    assert abs(head.location.y-y)<1e-5 and abs(hoist.location.y-y)<1e-5
    assert h-z>=2.59999
    if 18<=f<=104:assert abs(h-z-2.6)<1e-5
    if -5.99999<y<-.00001:assert z>=4.99999
    for cable in cables:
        assert abs(cable.location.z-cable.scale.z*.5-h-.61)<1e-5
        assert abs(cable.location.z+cable.scale.z*.5-12.05)<1e-5
        assert abs(abs(cable.location.y-y)-.622)<1e-5
    states.append([round(v,6) for v in [x,z,-y,h]])
assert states[-1][1:3]==[1.32,0]
print('Verified',len(states),'frames and',len(maps),'embedded maps.')
(Path(__file__).resolve().parents[2]/'docs/film/poses.json').write_text(json.dumps(states,separators=(',',':')))