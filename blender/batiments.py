"""Éléments d'architecture de Nova Drive modelés dans Blender. Sortie : ../elements.js.
   Chaque élément est posé ensuite sur les immeubles (y en haut, face vers +z)."""
import bpy, bmesh, math, json, base64, struct, os
from mathutils import Vector, Matrix
ICI = os.path.dirname(os.path.abspath(__file__))

def lier(bm):
    me = bpy.data.meshes.new('e'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('e', me); bpy.context.collection.objects.link(o); return o
def boite(w, h, l, x, y, z, biseau=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x, y, z)) @ Matrix.Diagonal((w, h, l, 1)))
    if biseau: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=biseau, segments=1, affect='EDGES', profile=.5)
    return lier(bm)
def cyl(r, h, x, y, z, n=10, axe='y', r2=None):
    bm = bmesh.new(); rot = Matrix.Rotation(-math.pi/2, 4, 'X') if axe == 'y' else Matrix()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((x, y, z)) @ rot)
    return lier(bm)

sortie = {}
def exporter(nom, objets):
    P, N, I, cle = [], [], [], {}
    for o in objets:
        me = o.data
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(40)); me.calc_loop_triangles(); nn = me.corner_normals
        for t in me.loop_triangles:
            for l in t.loops:
                co = me.vertices[me.loops[l].vertex_index].co; n = nn[l].vector
                k = (tuple(int(round(c*8000)) for c in co), tuple(int(round(max(-1, min(1, c))*127)) for c in n))
                if k not in cle: cle[k] = len(P); P.append(k[0]); N.append(k[1])
                I.append(cle[k])
        bpy.data.objects.remove(o)
    b = lambda f, l: base64.b64encode(struct.pack('<%d%s' % (len(l), f), *l)).decode()
    sortie[nom] = [b('h', [c for v in P for c in v]), b('b', [c for v in N for c in v]), b('H', I)]
    print('ELEMENT', nom, len(I)//3)

def sans_dos(o):
    """retire les faces tournées vers le mur, jamais vues"""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.9], context='FACES'); bm.to_mesh(o.data); bm.free(); return o

bpy.ops.wm.read_factory_settings(use_empty=True)
# encadrement de fenêtre de 1 x 1 : appui saillant, linteau et deux montants
exporter('fenetre', [sans_dos(boite(1.3, .09, .2, 0, -.545, .1)), sans_dos(boite(1.18, .1, .13, 0, .55, .065)), sans_dos(boite(.07, 1.0, .09, -.535, 0, .045)), sans_dos(boite(.07, 1.0, .09, .535, 0, .045))])
# auvent de boutique bombé de 1 de large, avec feston
def auvent():
    bm = bmesh.new(); N, M = 8, 8; g = []
    for j in range(M+1):
        t = j/M; a = t*math.pi/2; y = .55*math.cos(a)-.55; z = .95*math.sin(a)
        g.append([bm.verts.new((-.5+i/N, y+.012*(i % 2), z)) for i in range(N+1)])
    g.append([bm.verts.new((-.5+i/N, -.55-(.13 if i % 2 else .07), .95)) for i in range(N+1)])
    for j in range(len(g)-1):
        for i in range(N): bm.faces.new((g[j][i], g[j+1][i], g[j+1][i+1], g[j][i+1]))
    joues = []
    for i in (0, N):
        c = bm.verts.new((-.5+i/N, -.55, 0))
        for j in range(M):
            f = (c, g[j][i], g[j+1][i]); bm.faces.new(f if i == 0 else f[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return lier(bm)
exporter('auvent', [auvent()])
# balcon de 1 de large : dalle biseautée, main courante et barreaux
b = [boite(1.0, .06, .07, 0, 1.08, .5), boite(.014, .06, 1.0, -.49, 1.08, 0), boite(.014, .06, 1.0, .49, 1.08, 0)]
for i in range(9): b.append(cyl(.011, 1.0, -.49+i*.1225, .57, .5, 4))
for s in (-1, 1):
    for z in (-.2, .15): b.append(cyl(.011, 1.0, s*.49, .57, z, 4))
exporter('balcon', b)
# réservoir d'eau sur pieds avec son chapeau
r = [cyl(.8, 1.5, 0, 1.75, 0, 18), cyl(.86, .45, 0, 2.72, 0, 18, r2=.05), cyl(.84, .07, 0, 1.35, 0, 18), cyl(.84, .07, 0, 2.15, 0, 18)]
for x in (-.5, .5):
    for z in (-.5, .5): r.append(boite(.1, 1.0, .1, x, .5, z))
exporter('cuve', r)
# climatiseur : caisson biseauté, grille et ventilateur
c = [boite(1.5, .85, 1.0, 0, .45, 0, .08), cyl(.31, .07, -.33, .45, .52, 16, 'z'), cyl(.09, .13, -.33, .45, .53, 8, 'z')]
for i in range(5): c.append(boite(.52, .035, .05, .36, .22+i*.115, .52))
exporter('clim', c)
# parabole sur son mât
def parabole():
    bm = bmesh.new(); N, M = 14, 3; g = [[bm.verts.new((math.cos(i*math.tau/N)*.55*(j+1)/M, 1.2+math.sin(i*math.tau/N)*.55*(j+1)/M, .16*((j+1)/M)**2)) for i in range(N)] for j in range(M)]
    c = bm.verts.new((0, 1.2, 0))
    for i in range(N): bm.faces.new((c, g[0][i], g[0][(i+1) % N]))
    for j in range(M-1):
        for i in range(N): bm.faces.new((g[j][i], g[j+1][i], g[j+1][(i+1) % N], g[j][(i+1) % N]))
    o = lier(bm); m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = .03
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = me; return o
exporter('parabole', [parabole(), cyl(.05, 1.2, 0, .6, -.06, 6), cyl(.018, .6, 0, 1.2, .3, 5, 'z')])
js = '/* Éléments d’architecture modelés dans Blender (blender/batiments.py). Fichier généré. */\nwindow.NovaElementsData=' + json.dumps(sortie, separators=(',', ':')) + ''';
window.NovaElements=function(T){
  const lire=(s,Type)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Type(u.buffer);},r={};
  for(const nom in window.NovaElementsData){const[p,n,i]=window.NovaElementsData[nom],g=new T.BufferGeometry(),P=lire(p,Int16Array);
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P,v=>v/8000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(lire(n,Int8Array),v=>v/127),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(new T.BufferAttribute(lire(i,Uint16Array),1));r[nom]=g;}
  return r;
};
'''
open(ICI + '/../elements.js', 'w').write(js)
