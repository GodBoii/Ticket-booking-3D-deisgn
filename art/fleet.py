"""Generate original Seatly vehicle and furniture assets using Blender's bpy module.
Coordinates in the construction functions are (right, up, aft), in metres.
Run from the project root using Python 3.13 and bpy 5.3.
"""
from math import pi, cos, sin, copysign, sqrt
from pathlib import Path
from collections import defaultdict
import bpy, bmesh
from mathutils import Vector, Euler

out = Path('public/models').resolve()
out.mkdir(parents=True, exist_ok=True)
palette = {
 'pearl': ('e6edf4', .23, .24), 'ceramic':('ffffff',.27,.05),
 'aluminium': ('afbaca',.27,.84), 'chrome':('dbe4ed',.16,.94),
 'graphite': ('363e4f',.34,.55), 'rubber':('151922',.8,.02),
 'midnight':('102552',.22,.4), 'ocean':('1443ad',.21,.4),
 'aqua':('38bced',.24,.22), 'glass':('102238',.11,.79),
 'tint':('192f45',.14,.62), 'lamp':('fff4ce',.12,.1),
 'copper':('f28126',.25,.24),'port':('ef2727',.21,.11),
 'starboard':('1bf98d',.21,.15),'upholstery':('ffffff',.65,.02),
 'piping':('a6a5ac',.65,.02),'trim':('182337',.39,.12)
}
def start():
    global batches
    bpy.ops.wm.read_factory_settings(use_empty=True)
    batches = defaultdict(lambda: ([], []))

def mesh(mat, pts, faces, smooth=True, bevel=0):
    vs, fs = batches[mat, smooth, bevel]
    n = len(vs)
    vs.extend((x,-z,y) for x,y,z in pts)
    fs.extend(tuple(n+i for i in f) for f in faces)

def finish(name):
    mats={}
    for (mat, smooth, bevel), (vs, fs) in batches.items():
        geo=bpy.data.meshes.new(mat)
        geo.from_pydata(vs,[],fs)
        bm=bmesh.new()
        bm.from_mesh(geo)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        if bevel:
            bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=3,affect='EDGES',clamp_overlap=True)
        for f in bm.faces:
            f.smooth=smooth
        bm.to_mesh(geo)
        bm.free()
        obj=bpy.data.objects.new(mat,geo)
        bpy.context.collection.objects.link(obj)
        if bevel:
            mod=obj.modifiers.new('Polished normals','WEIGHTED_NORMAL')
            mod.weight=60
        if mat not in mats:
            col, rough, metal=palette[mat]
            rgb=[(v/255)**2.2 for v in bytes.fromhex(col)]+[1]
            m=bpy.data.materials.new(mat)
            m.use_nodes=True
            bs=m.node_tree.nodes.get('Principled BSDF').inputs
            bs['Base Color'].default_value=rgb
            bs['Metallic'].default_value=metal
            bs['Roughness'].default_value=rough
            if mat.removeprefix('wing_') in ('lamp','port','starboard'):
                bs['Emission Color'].default_value=rgb
                bs['Emission Strength'].default_value=2.8
            mats[mat]=m
        geo.materials.append(mats[mat])
    bpy.context.scene.render.engine='CYCLES'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path('art',name+'.blend').resolve()),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_apply=True,export_cameras=False,export_lights=False)
    print('EXPORTED',name,flush=True)

def strip(mat,rings,smooth=True,bevel=0):
    n=len(rings[0])
    faces=[tuple(range(n)),tuple(range(n*(len(rings)-1),n*len(rings)))]
    for r in range(len(rings)-1):
        for i in range(n):
            j=(i+1)%n
            faces.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i))
    mesh(mat,sum(rings,[]),faces,smooth,bevel)

def loft(mat,sections,power=1,n=48,x=0,axis='z'):
    def sp(v): return copysign(abs(v)**power,v)
    rings=[]
    for z,y,w,h in sections:
        pts=[]
        for i in range(n):
            a=2*pi*i/n
            u=x+w*sp(cos(a))
            v=y+h*sp(sin(a))
            pts.append((u,v,z) if axis=='z' else (z,v,u) if axis=='x' else (u,z,v))
        rings.append(pts)
    strip(mat,rings)
def box(mat,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0):
    rot=Euler((rx,ry,rz)).to_matrix()
    rings=[[Vector((x,y,z))+rot@Vector((a*w/2,b*h/2,k*d/2)) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in (-1,1)]
    strip(mat,rings,bool(r),r)
def beam(mat,a,b,r,n=10):
    a,b=Vector(a),Vector(b)
    v=(b-a).normalized()
    u=v.orthogonal().normalized()*r
    w=v.cross(u)
    strip(mat,[[p+u*cos(2*pi*i/n)+w*sin(2*pi*i/n) for i in range(n)] for p in (a,b)])
def foil(mat,sections,vertical=False):
    rings=[]
    for a,y,z,chord,h in sections:
        pts=[]
        for j in range(26):
            t=2*pi*j/26
            u=(1-cos(t))*.5
            v=sin(t)*(1.25-u)*h
            pts.append((a,y+v,z+u*chord) if not vertical else (v,a,z+u*chord))
        rings.append(pts)
    strip(mat,rings)
# A320neo in flight. Station, centreline height and horizontal/vertical radii.
stations = [
 (-18.785,.44,.012,.012),(-18.75,.44,.29,.24),(-18.63,.44,.59,.45),
 (-18.4,.45,.89,.65),(-18,.46,1.17,.84),(-17.45,.49,1.44,1.01),
 (-17,.53,1.59,1.12),(-16.45,.68,1.73,1.38),(-15.92,.81,1.84,1.61),
 (-15.35,.86,1.91,1.79),(-14.5,.87,1.96,1.94),(-13.5,.87,1.975,1.985),
 (9,.87,1.975,1.985),(10.6,.91,1.945,1.94),(12,1.06,1.8,1.77),
 (14,1.35,1.37,1.33),(16,1.65,.84,.85),(17.8,1.84,.39,.41),(18.56,1.89,.215,.22)]

def skin(s,z,y,depth=.012):
    for a,b in zip(stations,stations[1:]):
        if z<=b[0]:
            c,w,h=[p+(q-p)*(z-a[0])/(b[0]-a[0]) for p,q in zip(a[1:],b[1:])]
            return (s*(w*sqrt(max(0,1-((y-c)/h)**2))+depth),y,z)
    raise ValueError(z)

def patch(s,mat,z,y,w,h,r,depth):
    rim=[]
    for k in range(4):
        for j in range(7):
            a=(k+j/6)*pi/2
            rim.append((z+(1 if k in (0,3) else -1)*(w/2-r)+r*cos(a),
                        y+(1 if k<2 else -1)*(h/2-r)+r*sin(a)))
    # Follow the body curvature, including the long door edges.
    pts=[skin(s,z,y,depth)]
    faces=[]
    n=len(rim)
    for i in range(1,7):
        for j,(u,v) in enumerate(rim):
            pts.append(skin(s,z+(u-z)*i/6,y+(v-y)*i/6,depth))
            a=1+(i-1)*n+j
            b=1+(i-1)*n+(j+1)%n
            faces.append((0,a,b) if i==1 else (a-n,b-n,b,a))
    mesh(mat,pts,faces)

def title(s,text,z,y,size,mat):
    font=bpy.data.curves.new('Graphics','FONT')
    font.body=text
    font.align_x='CENTER'
    font.align_y='CENTER'
    font.size=size
    font.shear=.18
    obj=bpy.data.objects.new(text,font)
    bpy.context.collection.objects.link(obj)
    geo=obj.to_mesh()
    # Subdivide long strokes before projecting onto the curved fuselage.
    bm=bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    if size>.5: bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=2,use_grid_fill=True)
    bm.to_mesh(geo)
    bm.free()
    geo.calc_loop_triangles()
    mesh(mat,[skin(s,z-s*v.co.x,y+v.co.y,.035) for v in geo.vertices],
         [tuple(t.vertices) for t in geo.loop_triangles],False)
    obj.to_mesh_clear()
    bpy.data.objects.remove(obj,do_unlink=True)

def paint(s):
    for j in range(37):
        z=-12.18+j*.602
        if j in (18,19,20): continue
        for mat,w,h,d in [('aluminium',.284,.397,.009),('glass',.245,.35,.016)]:
            patch(s,mat,z,1.31,w,h,w*.47,d)
    for z,full in [(-13.23,True),(-1.16,False),(-.34,False),(10.4,True)]:
        h=1.83 if full else 1.12
        y=1 if full else 1.24
        w=.88 if full else .68
        patch(s,'graphite',z,y,w,h,.165,.023)
        patch(s,'ceramic',z,y,w-.036,h-.036,.15,.032)
        patch(s,'glass',z,1.31,.205,.29,.1,.043)
        patch(s,'aluminium',z+.13,.97,.24,.064,.03,.049)
        patch(s,'port',z+.13,.98,.18,.02,.009,.056)
    title(s,'VISTA',-8.55+s*1.02,1.996,1.01,'midnight')
    title(s,'AIR',-8.55-s*1.4,1.994,.94,'ocean')
    title(s,'VT-VSA',8.46,1.77,.278,'midnight')
    title(s,'A320neo',-13.26,2.08,.213,'midnight')
    for mat,base,width in [('midnight',-.65,.89),('ocean',.24,.19),('aqua',.46,.066)]:
        pts=[]
        for j in range(121):
            z=-16+j*.25
            lift=.82*max(0,(z-4)/10)**2
            for y in [base,base+width]:
                pts.append(skin(s,z,.6+(y-.6)*min(1,(z+16)/5)+lift,.014))
        mesh(mat,pts,[(j,j+1,j+3,j+2) for j in range(0,240,2)])
    # Three flight deck panes per side, inset in a pale metal surround.
    panes=[((.034,1.43),(.91,1.33),(.99,1.94),(.035,2.03)),
           ((.975,1.33),(1.49,1.43),(1.55,1.99),(1.06,1.94)),
           ((1.56,1.44),(2.13,1.6),(2.13,2.03),(1.62,1.99))]
    for pane in panes:
        pts=[]
        for i in range(13):
            for j in range(9):
                u,v=i/12,j/8
                a,b,c,d=map(Vector,pane)
                t,y=a.lerp(b,u).lerp(d.lerp(c,u),v)
                # Find the crown at this height; sweep aft from the centre post.
                for near,far in zip(stations,stations[1:]):
                    top=near[1]+near[3]
                    if far[1]+far[3]>=y:
                        crown=near[0]+(far[0]-near[0])*(y-top)/(far[1]+far[3]-top)
                        break
                z=crown+.455*t*t
                x,_,_=skin(s,z,y,.013)
                pts.append((x,y+.021,z-.009))
        mesh('glass',pts,[(i,i+1,i+10,i+9) for i in range(108) if i%9!=8])
    # Split colour fin graphic
    for mat,off in [('aqua',0),('ocean',.45)]:
        mesh(mat,[(s*x,y,z+off) for x,y,z in [(.31,3,11.68),(.32,3,12.39),(.105,8.05,17.29),(.11,7.54,16.34)]],[(0,1,2,3)],False)

def engine(s):
    x=s*5.76
    y=-1.04
    loft('aluminium',[(-4.62,.04,.04,.13),(-4,.02,.24,.49),(-2.5,-.15,.26,.77),(-.63,-.21,.035,.28)],x=x)
    def lathe(mat,profile):
        pts=[(x+r*cos(i*pi/40),y+r*sin(i*pi/40),z) for z,r in profile for i in range(80)]
        mesh(mat,pts,[(j+i,j+(i+1)%80,j+80+(i+1)%80,j+80+i)
                      for j in range(0,len(pts)-80,80) for i in range(80)])
    lathe('midnight',[(-5.56,1.287),(-5.12,1.342),(-4.42,1.36),(-3.45,1.306),(-2.8,1.214),(-2.36,1.067),(-2.35,.99)])
    lathe('chrome',[(-5.56,1.287),(-5.72,1.24),(-5.784,1.173),(-5.76,1.115),(-5.64,1.083)])
    lathe('graphite',[(-5.64,1.083),(-5.12,1.041),(-4.98,1.06)])
    lathe('aqua',[(-3.51,1.317),(-3.44,1.316)])
    lathe('aluminium',[(-2.41,1.09),(-2.34,1.067),(-2.31,1.02),(-2.51,.96)])
    loft('graphite',[(-2.62,y,.97,.97),(-2.07,y,.78,.78),(-1.26,y,.63,.63)],x=x)
    loft('rubber',[(-1.27,y,.58,.58),(-.62,y,.18,.18)],x=x)
    beam('rubber',(x,y,-5.01),(x,y,-4.97),1.065,64)
    for i in range(18):
        pts=[]
        for j in range(13):
            t=j/12
            for k in (0,1):
                a=i*pi/9+.41*t*t-.17*t+.312*k
                r=.198+.849*t
                pts.append((x+r*cos(a),y+r*sin(a),-5.31+.18*k+.08*t))
        mesh('aluminium',pts,[(j,j+1,j+3,j+2) for j in range(0,24,2)])
    loft('graphite',[(-5.62,y,.026,.026),(-5.59,y,.11,.11),(-5.46,y,.202,.202),(-5.22,y,.243,.243)],x=x)
    for i in range(24):
        def spiral(j):
            r=.012+j*.007
            return (x+r*cos(j*.31),y+r*sin(j*.31),-5.632+.18*r+.87*max(0,r-.105))
        beam('ceramic',spiral(i),spiral(i+1),.012,6)

def wing(s):
    sections=[(1.54,-.12,-4.66,8.38,.54),(4,-.045,-3.52,7.19,.42),
              (8,.28,-1.53,4.94,.28),(15,.89,2.02,2.11,.128),(17.06,1.14,3.08,1.39,.079)]
    foil('pearl',[(s*a,y,z,c,h) for a,y,z,c,h in sections])
    foil('ocean',[(s*17.03,1.13,3.07,1.4,.081),(s*17.39,1.4,3.37,1.17,.08),(s*17.9,3.16,4.52,.39,.043)])
    beam('starboard' if s>0 else 'port',(s*17,1.15,3.08),(s*17.29,1.36,3.33),.057)
    def surface(section,u):
        a,y,z,c,h=section
        return (s*a,y+2*sqrt(u*(1-u))*(1.25-u)*h+.008,z+c*u)
    for a,b in zip(sections,sections[1:]):
        for u in (.035,.16,.59,.76,.985):
            beam('aluminium',surface(a,u),surface(b,u),.012,6)
        for i in range(round((b[0]-a[0])/1.5)):
            q=Vector(a[:3]).lerp(Vector(b[:3]),i/round((b[0]-a[0])/1.5))
            t=(q.x-a[0])/(b[0]-a[0])
            sec=[v+t*(w-v) for v,w in zip(a,b)]
            for lo,hi in [(.035,.16),(.59,.76),(.76,.985)]:
                beam('graphite',surface(sec,lo),surface(sec,hi),.009,6)
    for j in range(5):
        x=4.7+2.12*j
        z=3.48+j*.16
        y=-.25+j*.19
        loft('pearl',[(z-1.65,y,.04,.04),(z-.42,y,.18,.2),(z+.4,y,.14,.14),(z+.99,y,.01,.01)],x=s*x,n=24)
    engine(s)

def jet():
    start()
    loft('ceramic',stations,n=128)
    loft('aluminium',[(18.54,1.89,.221,.221),(18.785,1.89,.179,.179)])
    beam('rubber',(0,1.89,18.785),(0,1.89,18.79),.144,32)
    loft('pearl',[(-6,-.48,.8,.37),(-3,-.42,2.21,.85),(2,-.42,2.17,.85),(5,-.38,1.89,.76),(7,-.22,.95,.33)])
    foil('midnight',[(2,0,9.7,7.12,.36),(3,0,11,5.9,.32),(4,0,12.7,4.5,.24),(8.4,0,16,1.6,.11),(8.57,0,16.25,1.3,.08)],True)
    for s in (-1,1):
        paint(s)
        foil('pearl',[(s*.45,1.99,12.83,4.3,.28),(s*6.22,2.79,15.92,1.28,.08)])
    for z in (-9,4,7.3):
        box('pearl',0,2.99,z,.055,.28,.16,.019,rx=.41)
    beam('port',(0,2.85,-3),(0,2.93,-3),.08)
    # Tag wing materials so the cabin can reuse the same geometry.
    body=dict(batches)
    batches.clear()
    for s in (-1,1): wing(s)
    wings=dict(batches)
    batches.clear()
    batches.update(body)
    for (mat,smooth,bevel),data in wings.items():
        palette['wing_'+mat]=palette[mat]
        batches['wing_'+mat,smooth,bevel]=data
    finish('jet')

if __name__=='__main__': jet()
