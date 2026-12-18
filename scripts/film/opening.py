"""Cycles loading-stage negative. Coordinates in metres, Z up, X truck travel."""
import sys, time, argparse
from pathlib import Path
from math import radians, pi
import bpy
from mathutils import Vector
root = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'scripts/blender'))
import workshop as w

parser=argparse.ArgumentParser()
parser.add_argument('--width',type=int,default=768)
parser.add_argument('--samples',type=int,default=6)
parser.add_argument('--frames',default='0,18,49,90')
parser.add_argument('--out',default='.review/rushes')
parser.add_argument('--portrait',action='store_true')
parser.add_argument('--save',action='store_true')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
w.reset()
s=bpy.context.scene
s.frame_start=0
s.frame_end=119
s.render.fps=24
s.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
for mode in ['OPTIX','CUDA']:
    try:
        prefs.compute_device_type=mode
        prefs.refresh_devices()
        for d in prefs.devices:d.use=d.type==mode
        if any(d.use for d in prefs.devices):
            s.cycles.device='GPU'
            if mode=='OPTIX': s.cycles.denoiser=mode
            print('Using',mode,flush=True)
            break
    except TypeError:pass
s.cycles.samples=args.samples
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.035
s.cycles.max_bounces=5
s.cycles.diffuse_bounces=2
s.cycles.sample_clamp_indirect=4
s.render.use_persistent_data=True
s.render.resolution_x=args.width
s.render.resolution_y=round(args.width*(16/9 if args.portrait else 9/16))
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=97

def link(tree,a,b):tree.links.new(a,b)
def image(name,linear=False):
    im=bpy.data.images.load(str(next((root/'assets/maps').glob(name+'*'))),check_existing=True)
    if linear:im.colorspace_settings.name='Non-Color'
    return im
world=s.world=bpy.data.worlds.new('Evening')
world.use_nodes=True
t=world.node_tree
env=t.nodes.new('ShaderNodeTexEnvironment')
env.image=image('industrial_sunset')
bg=t.nodes.get('Background')
link(t,env.outputs[0],bg.inputs[0])
bg.inputs[1].default_value=.23

def light(name,point,target,energy,size,color,kind='AREA'):
    data=bpy.data.lights.new(name,kind)
    ob=bpy.data.objects.new(name,data)
    s.collection.objects.link(ob)
    ob.location=point
    ob.rotation_euler=(Vector(target)-Vector(point)).to_track_quat('-Z','Y').to_euler()
    data.energy=energy
    data.color=color
    if kind=='SUN':data.angle=radians(size)
    else:data.size=size
    return ob

light('West light',(12,11,7),(0,0,0),7,.85,(1,.815,.613),'SUN')
light('North glazing',(-5,9,10),(0,0,1),5000,12,(.64,.79,1))
light('Side fill',(-7,-14,5),(0,-6,2),1020,5,(.78,.89,1))
light('Reflection box',(12,-10,8),(3,-5,2),1090,7,(1,.92,.8))
light('Cab strip',(14,3,8),(8,0,3),1600,5,(1,.87,.76))
for name in ['container','truck','crane']:
    with bpy.data.libraries.load(str(root/'assets/blender'/(name+'.blend'))) as (src,dst):
        dst.objects=src.objects
    for ob in dst.objects:
        s.collection.objects.link(ob)
        if len(ob.data.polygons)<9000:
            bevel=ob.modifiers.new('Rolled edge','BEVEL')
            bevel.width=.004
            bevel.segments=2
            bevel.limit_method='ANGLE'
            bevel.harden_normals=True
cargo=bpy.data.objects['MRDU_482104_7']
# Break the original planar lettering along every fold and print it on the metal.
import bmesh
bm=bmesh.new()
bm.from_mesh(cargo.data)
ink={face for face in bm.faces if all(-1.216<v.co.y<-1.211 and abs(v.co.x)<5.4 for v in face.verts)}
for j in range(42):
    for offset in [0,.05,.091,.215,.258]:
        x=-5.88+j*.28+offset
        faces=[face for face in ink if min(v.co.x for v in face.verts)<x<max(v.co.x for v in face.verts)]
        if not faces:continue
        geom=set(faces)
        for face in faces:geom.update(face.edges);geom.update(face.verts)
        result=bmesh.ops.bisect_plane(bm,geom=list(geom),plane_co=(x,0,0),plane_no=(1,0,0),dist=.00001)
        ink.update(g for g in result['geom'] if isinstance(g,bmesh.types.BMFace))
for vertex in {v for face in ink for v in face.verts}:
    p=(vertex.co.x+5.88)%.28
    vertex.co.y=-1.1595-.047*max(0,min(1,(p-.05)/.041,(.258-p)/.043))
bm.to_mesh(cargo.data)
bm.free()
spreader=bpy.data.objects['Spreader']
trolley=bpy.data.objects['Hoist']

# Build the steelwork in the existing exporter's X / height / depth axes.
coal='171c20';grey='434a50';brass='db8f20';concrete='888985';chalk='e2dfd2'
w.part('Transhipment hall')
box=w.box
pipe=w.pipe
# Back wall, corrugated panels, glazing bars, numbered sectional doors
box(grey,0,4,-13,120,8,.32)
box(concrete,0,.62,-12.82,120,1.24,.23)
box(coal,0,8.03,-12.85,120,.26,.45)
for i in range(-250,250):box('626766',i*.19,4.64,-12.813,.046,6.54,.081)
for i in range(-39,40):
    box(coal,i*1.25,12.3,-13,.078,8.6,.13)
for z in range(8,17):box(grey,0,z,-13,110,.068,.11)
for i,x in enumerate(range(-40,45,7)):
    box(coal,x,2.74,-12.53,4.92,5.48,.57)
    box('646768',x,2.53,-12.186,4.31,5.06,.137)
    for j in range(24):box(grey,x,.214*j,-12.097,4.31,.03,.049)
    for j in range(4):
        box(coal,x-1.48+j,2.47,-12.041,.89,.41,.06)
        box(w.glass,x-1.48+j,2.47,-11.999,.81,.337,.028)
    for sign in [-1,1]:
        box(grey,x+sign*2.32,2.67,-12.01,.35,5.34,.35)
        pipe(brass,(x+sign*2.5,0,-11.4),(x+sign*2.5,1.12,-11.4),.096,16)
        for h in [.7,.92]:pipe(coal,(x+sign*2.5,h,-11.4),(x+sign*2.5,h+.12,-11.4),.098,16)
    w.text('%02d'%(i+1),x,6.55,-12.6,1.24,.91)
    box(coal,x,5.72,-12.3,1.85,.15,.6)
    box(w.lamp,x,5.665,-12.03,1.52,.066,.12)
    box(grey,x-3.5,8,-12.46,.42,16,.4)
    pipe(w.alloy,(x-3.03,0,-12.3),(x-3.03,15,-12.3),.077)
    for h in [1,4,7,10]:box(coal,x-3.03,h,-12.3,.2,.04,.2)
# roof daylight strips, transverse trusses, services & industrial fixtures
box(coal,0,8,34,96,16,.3)

box(coal,-44,8,0,.45,16,65)
for x in range(-40,44,7):
    for h in [14.7,16]:
        box(grey,x,h,3,.22,.22,37)
    for j in range(-7,10):
        pipe(grey,(x,14.7,j*2),(x,16,j*2+1),.071)
        pipe(grey,(x,16,j*2+1),(x,14.7,j*2+2),.071)
    box(grey,x,16.26,3,4.9,.25,37)
    for d in [-8,3,10]:
        pipe(coal,(x,14.6,d),(x,13.8,d),.03)
        box(coal,x,13.78,d,2.2,.16,.42)
        box(w.lamp,x,13.68,d,2,.063,.32)
    for d in [-9,2,11]:
        if d==2 and (x<-7 or x>21):box(coal,x,7.4,20,.55,14.8,.46)
for d in range(-12,21,2):box(grey,0,16.11,d,95,.12,.12)
for h in [7.32,7.55,7.73]:pipe(grey,(-42,h,-11.9),(42,h,-11.9),.063)
# overhead bridge on two runway beams
for d in [-8,15]:
    for h in [10.6,11.69]:box(coal,0,h,d,96,.103,.65)
    box(grey,0,11.16,d,96,1.05,.18)
    for x in range(-35,40,7):
        if d>0 and -7<=x<=14:continue
        box(grey,x,5.35,d,.22,10.7,.58)
        for offset in [-.29,.29]:box(coal,x,5.36,d+offset,.58,10.72,.04)
        box(brass,x,1,d,.68,2,.67)
        for h in [.67,1.28]:box(coal,x,h,d,.69,.25,.68)
for x in [-5.25,5.25]:
    box('a76817',x,12.42,3.5,.53,1.32,25)
    for h in [11.78,13.1]:box(brass,x,h,3.5,.75,.072,25)
    for j in range(-8,16):
        box(grey,x,12.4,j,.68,1.26,.061)
        box(brass,x,13.64,j,.041,1.09,.041)
    for h in [13.67,14.19]:pipe(brass,(x,h,-8),(x,h,16),.028)
# safety barriers and markings
for x in [-22,-15,22]:
    for d in [-8,15]:
        for a in [-1,1]:pipe(brass,(x+a,0,d-.9),(x+a,1,d-.9),.068)
        for h in [.45,1]:pipe(brass,(x-1,h,d-.9),(x+1,h,d-.9),.068)
for d in [1.9,-1.9,4.34,7.66]:
    box('c09547' if d>2 else chalk,0,.001,d,13 if d>2 else 80,.002,.076)
for x in [-6.5,6.5]:box('c09547',x,.001,6,.074,.002,3.38)
for i in range(-18,19):
    box('32312e',i*4+.78,.0001,0,.013,.0002,64)
    box('32312e',0,.0001,i*4,120,.0002,.013)
for x in [-18,-17,-16,-15,-14,-13,-12,-11,-10,-9,-8]:
    w.profile(chalk,[(x,0),(x+.4,0),(x+.4,.002),(x,.002)],6,3.32)
hall=w.finish()
# Pulley guards, captive bolts, rating plate and hose brackets in the insert
w.part('Locking head casting')
for a in [-1,1]:
    for b in [-1,1]:
        for j in range(10):
            angle=w.tau*j/10
            w.lathe(w.steel,a*4.8+.167*w.cos(angle),.61+.167*w.sin(angle),b*.806,[(-.012,.022),(.012,.022)],6)
        w.lathe(w.alloy,a*4.8,.61,b*.81,[(-.012,.048),(.012,.048)],12)
        for h in [.13,.415]:
            for x in [5.69,5.98]:w.lathe(w.steel,a*x,h,b*1.239,[(-.009,.018),(.009,.018)],6)
        for j in range(8):
            x=5.835+.033*(j-3.5)
            box(coal,a*x,.26,b*1.235,.012,.086,.012)
        for j in range(5):
            x=4.25+j*.307
            w.lathe(w.alloy,a*x,.335,b*.83,[(-.007,.014),(.007,.014)],6)
        box(w.steel,a*5.835,.477,b*.97,.42,.015,.32)
        for j in range(4):
            w.lathe(coal,a*(4.08+.036*j),.499,.732*b,[(-.012,.014),(.012,.014)],8)
    for j in range(3):
        box(coal,a*6.05,.27,-.81+j*.49,.018,.309,.016)
    box(coal,a*6.052,.29,.69,.017,.23,.46)
    for j in range(6):
        box(w.alloy,a*6.065,.22+.026*j,.6,.009,.008,.18)
    for j in range(6):
        box(brass,a*6.065,.355-.028*j,.808,.007,.02,.125)
detail=w.finish()
detail.parent=spreader
w.part('Door and sill fittings')
for x in [-5.918,5.918]:
    for z in [.14,2.455]:
        for i in [-1,1]:
            w.lathe('8c3111',x+i*.049,z,1.231,[(-.009,.011),(.006,.011)],6)
    for z in [.24,.94,1.68,2.37]:
        for i in [-1,1]:
            pipe(coal,(6.097,z+.021*i,.972),(6.12,z+.021*i,.972),.009,6)
for j in range(42):
    box('ac3012',-5.74+.28*j,2.479,1.207,.085,.011,.003)
w.finish().parent=cargo
w.part('Cab trim')
for side in [-1,1]:
    for j in range(5):
        box(w.steel,9.918,.46+.055*j,1.21*side,.23,.018,.017)
    for h in [3.47,3.53]:
        pipe(grey,(7.57,h,side*1.212),(9.46,h,side*1.212),.008)
    pipe(coal,(9.587,2.01,side*1.282),(9.43,3.115,side*1.282),.018)
    box(w.steel,8.3,3.54,side*1.219,.013,.42,.012)
    for j in range(5):
        box(w.steel,8.07,.61+j*.046,side*1.3,.14,.014,.013)
    for j in range(19):
        box(w.steel,10.145,1.34,side*(.09+j*.043),.042,.174,.009)
    for j in range(7):
        box(coal,6.6+.022*j,.805,side*1.266,.009,.11,.013)
    box(coal,9.35,3.169,1.272*side,.32,.065,.02)
    box(w.lamp,9.35,3.169,1.285*side,.23,.022,.015)
w.finish().parent=bpy.data.objects['Cab_suspension']
for x,d,n in [(-15,3,2),(-28,3,3),(-16,-3,2),(-29,-3,1),(-17,10,1)]:
    for j in range(n):
        w.part('Empty rack')
        c=['343e42','596970','444f50','565855'][(x+j)%4]
        box(c,x,1.3,d,12,2.6,2.36)
        for k in range(43):box(c,x-5.88+k*.28,1.3,d+1.18,.14,2.48,.083)
        for h in [.07,2.53]:box(c,x,h,d,12,.14,2.46)
        for k in range(4):
            pipe(w.steel,(x+6.06,.13,d-.9+.59*k),(x+6.06,2.49,d-.9+.59*k),.03)
        w.text('M R D U    4 2  G 1',x+4.25,2.2,d+1.23,1.81,.13)
        w.finish().location.z=j*2.6

def surface(mat,ground=False):
    tree=mat.node_tree
    node=tree.nodes.new
    bs=tree.nodes.get('Principled BSDF')
    scale=node('ShaderNodeVectorMath')
    scale.operation='SCALE'
    scale.inputs['Scale'].default_value=.134 if ground else .38
    link(tree,node('ShaderNodeTexCoord').outputs['Object'],scale.inputs[0])
    def scan(channel):
        tex=node('ShaderNodeTexImage')
        tex.image=image(('concrete_floor_02_' if ground else 'rusty_metal_02_')+channel,channel!='diff')
        tex.projection='BOX'
        tex.projection_blend=.14
        link(tree,scale.outputs[0],tex.inputs[0])
        return tex.outputs[0]
    mix=node('ShaderNodeMixRGB')
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=.83 if ground else .38
    if not ground:
        link(tree,bs.inputs['Base Color'].links[0].from_socket,mix.inputs[1])
    else:mix.inputs[1].default_value=(.26,.27,.28,1)
    link(tree,scan('diff'),mix.inputs[2])
    link(tree,mix.outputs[0],bs.inputs['Base Color'])
    rough=node('ShaderNodeMapRange')
    rough.inputs[3].default_value=.26 if ground else .31
    rough.inputs[4].default_value=.54 if ground else .65
    link(tree,scan('rough'),rough.inputs[0])
    link(tree,rough.outputs[0],bs.inputs['Roughness'])
    bump=node('ShaderNodeBump')
    bump.inputs[0].default_value=.6 if ground else .53
    bump.inputs['Distance'].default_value=.058 if ground else .019
    link(tree,scan('disp'),bump.inputs['Height'])
    if ground:
        normal=node('ShaderNodeNormalMap')
        normal.inputs[0].default_value=.83
        link(tree,scan('nor_gl'),normal.inputs['Color'])
        link(tree,normal.outputs[0],bump.inputs['Normal'])
    link(tree,bump.outputs[0],bs.inputs['Normal'])
for mat in bpy.data.materials:
    if mat.name.startswith('Enamel'):
        surface(mat)
        bs=mat.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Coat Weight'].default_value=.09 if mat in cargo.data.materials[:] else .11
    if mat.name.startswith('Lights'):mat.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=9
bpy.ops.mesh.primitive_plane_add(size=165)
floor=bpy.context.object
floor.name='Shop floor'
con=bpy.data.materials.new('Power floated concrete')
con.use_nodes=True
surface(con,True)
floor.data.materials.append(con)
cables=[]
rope=bpy.data.materials.new('Braided cable')
rope.use_nodes=True
rope.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.043,.045,.041,1)
rope.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.71
for x in [-4.8,4.8]:
    for offset in [-.26,.26]:
        for y in [-.622,.622]:
            bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.021,depth=1)
            ob=bpy.context.object
            ob.name='Lift cable'
            ob.data.materials.append(rope)
            cables.append((ob,x+offset,y))

bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.dof.use_dof=False
s.cycles.filter_width=1.0
cam.data.dof.aperture_blades=9
def ease(t,a,b):
    f=max(0,min(1,(t-a)/(b-a)))
    return f*f*(3-2*f)
def key(obj,*names):
    for name in names:obj.keyframe_insert(data_path=name,frame=f)
def shot(p,aim,lens,stop):
    cam.location=p
    cam.rotation_euler=(Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
    cam.data.dof.focus_distance=(Vector(aim)-Vector(p)).length
    cam.data.dof.aperture_fstop=stop
    key(cam,'location','rotation_euler')
    key(cam.data,'lens')
    key(cam.data.dof,'focus_distance','aperture_fstop')
for f in range(120):
    u=f/119
    lift=ease(u,.18,.39)
    cross=ease(u,.39,.64)
    setdown=ease(u,.64,.85)
    retract=ease(u,.88,1)
    z=5*lift-3.68*setdown
    y=-6+6*cross
    h=z+2.6+1.35*(1-ease(u,0,.15))+3.6*retract
    cargo.location=(0,y,z)
    spreader.location=(0,y,h)
    trolley.location=(0,y,11.93)
    for obj in (cargo,spreader,trolley):key(obj,'location')
    for obj,x,offset in cables:
        obj.location=(x,y+offset,(h+.61+12.05)/2)
        obj.scale.z=12.05-h-.61
        key(obj,'location','scale')
    if f<13:
        a=f/12
        if args.portrait:
            # Tilt the composition up into the roof lanterns for the mobile title.
            cam.data.sensor_fit='HORIZONTAL'
            cam.data.shift_y=.215
            shot((14-1.25*a,-27+a,2.42+.24*a),(.85,-6,2.48),62,4)
        else:
            shot((14-1.25*a,-27+a,2.42+.24*a),(-4.25+1.5*a,-5,2.81),41,4)
        key(cam.data,'shift_y')
    elif f<29:
        cam.data.shift_y=0
        key(cam.data,'shift_y')
        a=(f-13)/16
        shot((8.6-a*.9,-11.3-a,2.18+z*.6),(5.21,-7.04,2.48+z*.85),59,3.5)
    elif f<78:
        a=ease(f,28,82)
        shot((13+5*a,-27+4*a,1.64+6*a),(1.4,y*.7,2.88+1.55*lift),37+4*a,5.6)
    else:
        a=ease(f,77,121)
        shot((15.4+3.6*a,-16-1.4*a,4.2-2.61*a),(2.86,.1,z*.45+1.97),36+8*a,4)
for frame,name in [(0,'Call'),(13,'Locks'),(29,'Clear'),(78,'Land')]:
    s.timeline_markers.new(name,frame=frame)
s.frame_set(0)
if args.save:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/blender/opening.blend'),compress=True)
out=root/args.out
out.mkdir(parents=True,exist_ok=True)
for f in (range(13 if args.portrait else 120) if args.frames=='all' else map(int,args.frames.split(','))):
    s.frame_set(f)
    s.render.filepath=str(out/f'{f:03}.jpg')
    start=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    print('FRAME',f,'seconds',round(time.perf_counter()-start,3),flush=True)
