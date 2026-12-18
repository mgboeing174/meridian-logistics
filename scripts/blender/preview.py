"""Optional studio proof for the loaded tractor. Leaves production sources untouched."""
from pathlib import Path
from mathutils import Vector
import bpy
root=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
for name in ['truck','container']:
    with bpy.data.libraries.load(str(root/'assets'/'blender'/(name+'.blend'))) as (src,dst):
        dst.objects=src.objects
    for ob in dst.objects:
        scene.collection.objects.link(ob)
        if name=='container':ob.location.z+=1.32
bpy.ops.mesh.primitive_plane_add(size=180,location=(0,0,-.002))
plane=bpy.context.object
mat=bpy.data.materials.new('Studio')
mat.diffuse_color=(.136,.165,.214,1)
plane.data.materials.append(mat)
bpy.ops.object.camera_add(location=(21,-28,9))
cam=bpy.context.object
target=Vector((1.86,0,2))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=71
scene.camera=cam
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.36,.41,.52)
for p,power,size in [((5,-7,13),4000,10),((1,4,9),2200,7),((13,1,6),950,4)]:
    bpy.ops.object.light_add(type='AREA',location=p)
    light=bpy.context.object
    light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
    light.data.energy=power
    light.data.size=size
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.resolution_x=1080
scene.render.resolution_y=540
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=92
scene.render.filepath=str(root/'docs'/'review'/'studio.jpg')
bpy.ops.render.render(write_still=True)