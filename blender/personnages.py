"""Personnages de Nova Drive modelés dans Blender (volumes fondus puis lissés).
   Sortie : ../formes.js. Mêmes repères et pivots que realisme.js : y vers le haut, z vers l'avant."""
import bpy, bmesh, math, random, json, base64, struct, os
from mathutils import Vector, Matrix, noise
ICI = os.path.dirname(os.path.abspath(__file__))

def lier(bm, nom):
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o); return o
def ovale(c, r):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
    bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)), verts=bm.verts); return lier(bm, 'o')
def capsule(a, b, ra, rb):
    """segment épais aux bouts arrondis, de rayon ra en a et rb en b"""
    a, b = Vector(a), Vector(b); bm = bmesh.new(); N = 8
    for i in range(N+1):
        t = i/N; p = a.lerp(b, t); r = ra+(rb-ra)*t
        g = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=Matrix.Translation(p))
    return lier(bm, 'c')
def fondu(morceaux, voxel, tris, lisse=4):
    """réunit les volumes, les refond en une seule peau lisse et l'allège"""
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in morceaux: o.select_set(True)
    bpy.context.view_layer.objects.active = morceaux[0]
    if len(morceaux) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .6; s.iterations = lisse
    appliquer(o)
    o.data.calc_loop_triangles()
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris/max(1, len(o.data.loop_triangles))); appliquer(o)
    return o
def appliquer(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = me

sortie = {}
def epaissir(o, e=.009):
    m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = e; m.offset = 0; appliquer(o)
def exporter(nom, o):
    me = o.data
    for p in me.polygons: p.use_smooth = True
    me.calc_loop_triangles(); normales = me.corner_normals
    cle, P, N, I = {}, [], [], []
    for t in me.loop_triangles:
        for l in t.loops:
            co = me.vertices[me.loops[l].vertex_index].co; n = normales[l].vector
            k = (tuple(int(round(c*20000)) for c in co), tuple(int(round(max(-1, min(1, c))*127)) for c in n))
            if k not in cle: cle[k] = len(P); P.append(k[0]); N.append(k[1])
            I.append(cle[k])
    b = lambda f, l: base64.b64encode(struct.pack('<%d%s' % (len(l), f), *l)).decode()
    sortie[nom] = [b('h', [c for v in P for c in v]), b('b', [c for v in N for c in v]), b('H', I)]
    print('FORME', nom, len(I)//3)
    bpy.data.objects.remove(o)

bpy.ops.wm.read_factory_settings(use_empty=True)
# tête : crâne, mâchoire, menton, pommettes, nez, oreilles et cou
t = [ovale((0, .215, 0), (.136, .158, .14)), ovale((0, .163, .022), (.108, .096, .107)), ovale((0, .103, .078), (.045, .032, .04)),
     ovale((-.06, .175, .08), (.045, .04, .045)), ovale((.06, .175, .08), (.045, .04, .045)),
     capsule((0, .222, .128), (0, .187, .148), .011, .02), ovale((-.015, .182, .14), (.012, .011, .012)), ovale((.015, .182, .14), (.012, .011, .012)),
     capsule((0, .02, -.005), (0, .14, 0), .056, .055)]
for x in (-1, 1): t += [ovale((x*.138, .2, -.002), (.018, .04, .028)), ovale((x*.146, .212, -.002), (.012, .02, .018))]
exporter('tete', fondu(t, .0065, 1500, 7))
# torse : épaules, pectoraux, dos, taille marquée
exporter('torse', fondu([capsule((0, .03, 0), (0, .2, 0), .13, .135), capsule((0, .2, 0), (0, .42, 0), .135, .16),
    ovale((-.075, .415, .03), (.095, .085, .09)), ovale((.075, .415, .03), (.095, .085, .09)), ovale((0, .4, -.035), (.17, .13, .09)),
    capsule((-.17, .49, -.005), (.17, .49, -.005), .062, .062), ovale((0, .52, -.015), (.12, .075, .08)), capsule((0, .53, -.005), (0, .59, 0), .06, .055)], .011, 900, 7))
exporter('bassin', fondu([ovale((0, -.015, 0), (.165, .095, .112)), ovale((-.075, -.045, -.025), (.085, .085, .095)), ovale((.075, -.045, -.025), (.085, .085, .095)), capsule((-.08, -.07, 0), (.08, -.07, 0), .06, .06)], .01, 300))
exporter('cuisse', fondu([capsule((0, -.01, 0), (0, -.18, .004), .086, .082), capsule((0, -.18, .004), (0, -.43, 0), .082, .062), ovale((0, -.43, .012), (.062, .06, .062))], .008, 280))
exporter('tibia', fondu([capsule((0, 0, 0), (0, -.13, -.008), .062, .067), capsule((0, -.13, -.008), (0, -.405, 0), .067, .047), ovale((0, -.41, 0), (.052, .035, .054))], .007, 260))
exporter('bras', fondu([ovale((0, -.028, 0), (.066, .072, .066)), capsule((0, -.04, 0), (0, -.15, 0), .06, .056), capsule((0, -.15, 0), (0, -.3, 0), .056, .044)], .007, 240))
exporter('avant', fondu([capsule((0, 0, 0), (0, -.08, .004), .044, .049), capsule((0, -.08, .004), (0, -.28, 0), .049, .029)], .006, 200))
# main avec ses doigts
m = [ovale((0, -.306, 0), (.022, .038, .04)), capsule((0, -.275, 0), (0, -.3, 0), .026, .026)]
for i, z in enumerate((-.026, -.009, .009, .026)):
    L = (.036, .045, .048, .04)[i]
    m.append(capsule((0, -.332, z), (-.004, -.332-L, z*1.08), .0095, .0078))
m.append(capsule((0, -.29, .03), (-.006, -.33, .058), .012, .009))
exporter('main', fondu(m, .0032, 380, 2))
# basket : talon, cou-de-pied, bout relevé
exporter('chaussure', fondu([ovale((0, -.427, -.012), (.062, .052, .065)), capsule((0, -.43, -.01), (0, -.444, .12), .058, .047), ovale((0, -.408, .025), (.052, .038, .075)), capsule((0, -.41, -.005), (0, -.385, -.005), .052, .05)], .007, 300, 3))
# coiffures
def couper(o, garder):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not garder(v.co)], context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
devant = lambda c, y: c.y > y+max(0, c.z)*.55 if c.z > -.02 else c.y > y-.075
o = fondu([ovale((0, .228, -.008), (.147, .157, .153)), ovale((0, .34, .03), (.085, .045, .085))], .007, 5000, 2)
couper(o, lambda c: devant(c, .235) and not (c.z > .075 and c.y < .318))
d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .16; appliquer(o); epaissir(o); exporter('court', o)
o = fondu([ovale((0, .235, -.012), (.157, .165, .162)), ovale((0, .14, -.085), (.135, .17, .075)), capsule((-.127, .25, -.02), (-.13, .09, -.035), .048, .038), capsule((.127, .25, -.02), (.13, .09, -.035), .048, .038), ovale((0, .35, .04), (.1, .05, .09))], .008, 5000, 3)
couper(o, lambda c: not (c.z > .055 and c.y < .325-abs(c.x)*.25) and not (c.z > -.01 and c.y < .24 and abs(c.x) < .1))
d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .2; appliquer(o); epaissir(o); exporter('long_', o)
random.seed(7); boucles = [ovale((0, .305, -.045), (.165, .14, .155))]
for i in range(110):
    u = random.uniform(-.35, 1); a = random.uniform(0, math.tau); r = math.sqrt(1-u*u)
    p = (r*math.cos(a)*.165, .305+u*.14, -.045+r*math.sin(a)*.155)
    if p[2] > .05 and p[1] < .33: continue
    boucles.append(ovale(p, (.034, .034, .034)))
o = fondu(boucles, .01, 900, 1)
couper(o, lambda c: not (c.z > .07 and c.y < .325))
epaissir(o); exporter('afro', o)
js = '/* Formes des personnages modelées dans Blender (blender/personnages.py). Fichier généré. */\nwindow.NovaFormesData=' + json.dumps(sortie, separators=(',', ':')) + ''';
window.NovaFormes=function(T){
  const lire=(s,Type)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Type(u.buffer);},r={};
  for(const nom in window.NovaFormesData){const[p,n,i]=window.NovaFormesData[nom],P=lire(p,Int16Array),N=lire(n,Int8Array),g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P,v=>v/20000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(N,v=>v/127),3));g.setIndex(new T.BufferAttribute(lire(i,Uint16Array),1));r[nom]=g;}
  return r;
};
'''
open(ICI + '/../formes.js', 'w').write(js)
