"""Construct in metres using Three's axes. Cache each rigid assembly as one mesh."""
import bpy,bmesh,math
from math import sin,cos,pi,tau
from mathutils import Vector
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
S=(-1,1)
navy='172a3c'; black='10171e'; tire='191c21'; alloy='a3b1bd'; pearl='e8e8e1'
gold='ffae18'; safety='ff5019'; glass='203545'; red='b83222'; white='fffdf3'
steel='536272'; dark='303b44'; lamp='fff3cc'
def v(p):return Vector((p[0],-p[2],p[1]))
def rgb(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1.,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    global materials
    materials={}
    for name,metal,rough in [('Enamel',.23,.38),('Steel',.73,.27),('Glass',.48,.095),('Rubber',.04,.78),('Lights',0,.26)]:
        m=bpy.data.materials.new(name);m.use_nodes=True
        tree=m.node_tree;bs=tree.nodes.get('Principled BSDF')
        vc=tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Finish'
        tree.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
        bs.inputs['Metallic'].default_value=metal
        bs.inputs['Roughness'].default_value=rough
        if name=='Lights':
            bs.inputs['Emission Color'].default_value=(1,.88,.63,1)
            bs.inputs['Emission Strength'].default_value=2.5
        materials[name]=m
def part(name,p=(0,0,0),parent=None):
    global verts,faces,paints,pivot,obj
    verts=[];faces=[];paints=[];pivot=v(p)
    obj=bpy.data.objects.new(name,bpy.data.meshes.new(name))
    bpy.context.collection.objects.link(obj);obj.location=pivot;obj.parent=parent
    return obj
def finish():
    me=obj.data
    me.from_pydata(verts,[],faces)
    layer=me.color_attributes.new(name='Finish',domain='CORNER',type='BYTE_COLOR')
    ids={};colors={}
    for f,c in zip(me.polygons,paints):
        kind={alloy:'Steel',steel:'Steel',glass:'Glass',tire:'Rubber',lamp:'Lights'}.get(c,'Enamel')
        if kind not in ids:
            ids[kind]=len(ids);me.materials.append(materials[kind])
        f.material_index=ids[kind]
        if c not in colors:colors[c]=rgb(c)
        for j in f.loop_indices:layer.data[j].color=colors[c]
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    for f in bm.faces:f.smooth=True
    for e in bm.edges:e.smooth=e.calc_face_angle(pi)<.65
    bm.to_mesh(me);bm.free();me.update()
    return obj
def poly(c,points,indices):
    i=len(verts);verts.extend([v(p)-pivot for p in points])
    for face in indices:
        faces.append(tuple(i+j for j in face));paints.append(c)
def loft(c,rings,caps=True):
    n=len(rings[0]);m=len(rings)
    fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m-1) for j in range(n)]
    if caps:fs.extend([tuple(range(n)),tuple(range(n*(m-1),n*m))])
    poly(c,[p for ring in rings for p in ring],fs)
def profile(c,xy,z,d):
    loft(c,[[(x,y,z+s*d/2) for x,y in xy] for s in S])
def box(c,x,y,z,w,h,d):
    profile(c,[(x-w/2,y-h/2),(x+w/2,y-h/2),(x+w/2,y+h/2),(x-w/2,y+h/2)],z,d)
def shell(c,levels):
    # Loft rounded horizontal body stations (height, rear, front, half-width, corner radius)
    rings=[]
    for y,a,b,w,r in levels:
        ring=[]
        for i,(x,z) in enumerate([(b-r,w-r),(a+r,w-r),(a+r,-w+r),(b-r,-w+r)]):
            for j in range(5):
                t=(i+j/4)*pi/2
                ring.append((x+r*cos(t),y,z+r*sin(t)))
        rings.append(ring)
    loft(c,rings)
def pipe(c,a,b,r,n=8):
    axis=(Vector(b)-Vector(a)).normalized()
    u=axis.orthogonal().normalized()*r;w=axis.cross(u)
    loft(c,[[Vector(p)+u*cos(t*tau/n)+w*sin(t*tau/n) for t in range(n)]for p in (a,b)])
def lathe(c,x,y,z,sections,n=32):
    loft(c,[[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z+d) for i in range(n)]for d,r in sections])
def logo(x,y,z,size,ink=white):
    for i in range(3):
        a=x+size*(-.51+i*.056)
        profile(ink,[(a,y-size*.064),(a+size*.058,y+size*.064),(a+size*.102,y+size*.064),(a+size*.044,y-size*.064)],z,.012)
    text('Meridian',x+.116*size,y,z,.735*size,.135*size,ink)
def text(string,x,y,z,w,h,c=white):
    curve=bpy.data.curves.new('Mark','FONT');curve.body=string;curve.resolution_u=3;curve.offset=.012
    tmp=bpy.data.objects.new('Mark',curve);bpy.context.collection.objects.link(tmp)
    mesh=bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    xs=[p.co.x for p in mesh.vertices];ys=[p.co.y for p in mesh.vertices]
    if xs:
        mx=min(xs);my=min(ys);sx=w/(max(xs)-mx);sy=h/(max(ys)-my)
        poly(c,[(x-w/2+(p.co.x-mx)*sx,y-h/2+(p.co.y-my)*sy,z) for p in mesh.vertices],[tuple(p.vertices) for p in mesh.polygons])
    bpy.data.objects.remove(tmp,do_unlink=True);bpy.data.meshes.remove(mesh);bpy.data.curves.remove(curve)
def export(name):
    blends=ROOT/'assets'/'blender';models=ROOT/'public'/'models'
    for d in [blends,models]:d.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(blends/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(models/(name+'.glb')),export_format='GLB',export_yup=True,export_vertex_color='MATERIAL',export_cameras=False,export_lights=False)