import bpy,math,sys,os
from mathutils import Vector,Euler
B=os.environ.get('TTP3D','./')  # working folder holding ph/ (Poly Haven models), tex/ and out3d/
def reset(hdr,strength=1,rot=0):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles
    c.device='CPU';c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.max_bounces=6;c.transparent_max_bounces=8;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=6
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background') or n.new('ShaderNodeBackground')
    out=n.get('World Output') or n.new('ShaderNodeOutputWorld');l.new(bg.outputs[0],out.inputs[0])
    e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(B+'ph/'+hdr+'.hdr');m=n.new('ShaderNodeMapping');t=n.new('ShaderNodeTexCoord');l.new(t.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],e.inputs[0]);l.new(e.outputs[0],bg.inputs[0]);m.inputs['Rotation'].default_value[2]=math.radians(rot);bg.inputs[1].default_value=strength
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as x:print(x)
    return s
def mat(name,col,rough=.5,metal=0,img=None,emit=0,coat=0,alpha=False,bump=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
    p.inputs['Base Color'].default_value=(*[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in col],1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat
    if img:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(B+'tex/'+img+'.png');t.extension='EXTEND'
        nt.links.new(t.outputs[0],p.inputs['Base Color'])
        if alpha:nt.links.new(t.outputs[1],p.inputs['Alpha'])
        if emit:nt.links.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=emit
    if bump:
        no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=bump;b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.08;nt.links.new(no.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def emat(col,s):
    m=mat('e',col);p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0];p.inputs['Emission Color'].default_value=(*[c/255 for c in col],1);p.inputs['Emission Strength'].default_value=s;return m
def box(dim,loc,m,bev=.01,rot=(0,0,0),seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=[math.radians(r) for r in rot]);o=bpy.context.object;o.scale=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;bpy.ops.object.shade_smooth()
        o.modifiers.new('w','WEIGHTED_NORMAL')
    o.data.materials.append(m);return o
def cyl(r,h,loc,m,rot=(0,0,0),bev=.0,v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=[math.radians(x) for x in rot],vertices=v);o=bpy.context.object
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=2
    bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    o.data.materials.append(m);return o
def plane(w,h,loc,m,rot=(0,0,0),curl=0,sub=24,seed=0):
    # local x=width, y=height (up in texture), z=normal; uv set for upright image
    import random;rn=random.Random(seed);vs=[];uv=[];n=sub if curl else 1
    a,b=rn.uniform(-1,1),rn.uniform(-1,1)
    for j in range(n+1):
        for i in range(n+1):
            x=(i/n-.5);y=(j/n-.5);z=curl*w*((x*a+y*b)**2*2.2+max(0,x+y*.6-.45)**2*3) if curl else 0
            vs.append((x*w,y*h,z));uv.append((i/n,j/n))
    fs=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]
    me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);u=me.uv_layers.new()
    for l in me.loops:u.data[l.index].uv=uv[l.vertex_index]
    o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(r) for r in rot];me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    return o
def asset(name,loc,rot=(0,0,0),s=1,tint=None,flat=None):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=B+f'ph/{name}/{name}.gltf');new=[o for o in bpy.data.objects if o not in before]
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e)
    for o in new:
        if o.parent is None:o.parent=e
    bpy.context.view_layer.update()
    e.location=loc;e.rotation_euler=[math.radians(r) for r in rot];e.scale=(s,)*3
    if tint:
        for o in new:
            for sl in getattr(o,'material_slots',[]):
                nt=sl.material.node_tree;p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];i=p.inputs['Base Color']
                if i.links:
                    src=i.links[0].from_socket;h=nt.nodes.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value=tint[0];h.inputs['Saturation'].default_value=tint[1];h.inputs['Value'].default_value=tint[2];nt.links.new(src,h.inputs['Color']);nt.links.new(h.outputs[0],i)
    e['kids']=[o.name for o in new];return e
def bounds(e):
    bpy.context.view_layer.update();ps=[o.matrix_world@Vector(c) for o in [bpy.data.objects[k] for k in e['kids']] if o.type=='MESH' for c in o.bound_box];return [round(f(p[i] for p in ps),3) for i in range(3) for f in (min,max)]
def cam(loc,tgt,lens,focus=None,f=4):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_start=.005;bpy.context.scene.camera=o
    if focus is not None:c.dof.use_dof=True;c.dof.focus_distance=(Vector(focus)-Vector(loc)).length;c.dof.aperture_fstop=f
    return o
def area(loc,tgt,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def kids(o):
    r=[];
    for x in (o if isinstance(o,(list,tuple)) else [o]):r+=[x]+list(x.children_recursive)
    return r
def shoot(name,w,h,spp,hide=(),only=None,transp=False):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.cycles.samples=spp;s.render.film_transparent=transp;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if transp else 'RGB'
    H=set(kids(list(hide)));O=set(kids(list(only))) if only else None;st=[]
    for o in bpy.data.objects:
        st.append((o,o.hide_render,o.visible_camera))
        if o in H:o.hide_render=True
        if O is not None and o not in O and o.type=='MESH':o.visible_camera=False
    s.render.filepath=B+'out3d/'+name+'.png';import time;t=time.time();bpy.ops.render.render(write_still=True);print(name,'render',round(time.time()-t,1),flush=True)
    for o,a,b in st:o.hide_render=a;o.visible_camera=b
def proj(pts,w,h):
    from bpy_extras.object_utils import world_to_camera_view as f
    bpy.context.view_layer.update();s=bpy.context.scene;return [[round(p.x*w,1),round((1-p.y)*h,1)] for p in (f(s,s.camera,Vector(q)) for q in pts)]
NAVY=(1,30,70);GREEN=(79,179,41)
