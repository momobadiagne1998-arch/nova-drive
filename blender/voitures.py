"""Carrosseries de Nova Drive modelées dans Blender : cage lissée, passages de roues découpés, vitrage.
   Sortie : ../modeles.js (positions 16 bits, normales 8 bits). Repère du jeu : x largeur, y haut, z avant."""
import bpy, bmesh, json, math, base64, struct, os
from mathutils import Vector
ICI = os.path.dirname(os.path.abspath(__file__))
AUTOS = json.load(open(ICI + '/autos.json'))
E = 1.38
PEINT, VERRE, NOIR = 0, 1, 2

def quad(p0, c, p1, n=40):
    return [((1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*p1[0], (1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*p1[1]) for t in [i/n for i in range(n+1)]]
def lire(pts, z, defaut):
    y = -1e9
    for (a, ya), (b, yb) in zip(pts, pts[1:]):
        if min(a, b) <= z <= max(a, b):
            y = max(y, max(ya, yb) if abs(b-a) < 1e-6 else ya+(yb-ya)*(z-a)/(b-a))
    return y if y > -1e9 else defaut

def vider():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def objet(nom, verts, faces, mats):
    me = bpy.data.meshes.new(nom); me.from_pydata(verts, [], [f for f, _ in faces]); me.update()
    for i in range(3): me.materials.append(mats[i])
    for p, (_, m) in zip(me.polygons, faces): p.material_index = m
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return o

def appliquer(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    o.modifiers.clear(); o.data = me

def grille(anneaux, mat_de):
    n = len(anneaux[0]); verts = [v for a in anneaux for v in a]; faces = []
    for i in range(len(anneaux)-1):
        for k in range(n):
            a = i*n+k; b = i*n+(k+1) % n
            faces.append(((a, b, b+n, a+n), mat_de(i, k, n)))
    faces.append((tuple(range(n))[::-1], mat_de(0, -1, n)))
    faces.append((tuple(range((len(anneaux)-1)*n, len(anneaux)*n)), mat_de(len(anneaux)-2, -1, n)))
    return verts, faces

def section(demi, z, profil):
    d = [(w*demi, y, z) for w, y in profil]
    return d + [(-x, y, z) for x, y, z in d[1:-1]][::-1]

def creer(A, mats):
    R0, av, d = A['rr'], A['av'], A['l']/2
    AR = R0+.065; cr, ca, ht, hz = A['cab']; carre = A.get('carre', False)
    aile = A['capot'] if carre else 2*R0+.3
    arriere = quad((-2.2, A['queue']), (-E-.2, aile+.02), (cr+.1, A['capot']+.02))
    capot = quad((ca, A['capot']), (E, aile), (av-.05, A['nez']))
    def dessus(z):
        if z >= ca: return lire(capot, z, A['nez'])
        milieu = A['capot']+.02-.02*(z-cr-.1)/max(.1, ca-cr-.1) if z > cr+.1 else A['queue']
        return max(lire(arriere, z, -1e9), milieu)
    # --- caisse : stations régulières, resserrées aux extrémités et sur les ailes
    zs = [-2.31, -2.27, -2.16, -1.98, -1.72, -E-.24, -E, -E+.24, -1.0, -.62, -.2, .22, .64, 1.0, E-.24, E, E+.24, 1.74, av-.2, av-.04, av+.06, av+.09]
    zs = sorted(set(round(z, 3) for z in zs if -2.31 <= z <= av+.09))
    zz = [zs[0]]
    for z in zs[1:]:
        if z-zz[-1] > .028: zz.append(z)
    anneaux = []
    for z in zz:
        haut = dessus(max(-2.2, min(av-.05, z)))+.07; bas = A['bas']-.04; bout = 1.0
        if z > av-.05:
            t = (z-av+.05)/.14; haut -= t*t*.14; bas += t*.1; bout = 1-t*t*.1
        if z < -2.2:
            t = (-2.2-z)/.11; haut -= t*t*.1; bas += t*.1; bout = 1-t*.07
        gonfle = .06*(math.exp(-((z-E)/.42)**2)+math.exp(-((z+E)/.42)**2))
        w = ((d+.16)*(1-(.05 if carre else .2)*(abs(z)/2.5)**4)+gonfle)*bout
        h = max(haut-bas, .2); y1 = bas+h
        creux = .0 if carre else .035*math.exp(-((z)/.75)**2)
        # les ailes montent au-dessus des roues, le capot reste plus bas au milieu
        besoin = R0+AR+.15
        aile_y = max(y1, min(besoin-((abs(z)-E)/.62)**2*.34, besoin)) if abs(abs(z)-E) < .75 else y1
        k = aile_y-y1
        anneaux.append(section(w, z, [(0, bas), (.7, bas), (.93, bas+.035), (.985-creux*.4, bas+h*.2), (1-creux, bas+h*.45), (.975-creux*.5, bas+h*.64+k*.4), (1.0, bas+h*.78+k*.75), (.93, y1-min(.05, h*.14)+k*1.05), (.72, y1-.006+k*.8), (.38, y1-.014+k*.15), (0, y1+.028)]))
    v, f = grille(anneaux, lambda i, k, n: NOIR if k >= 0 and min(k, n-1-k) <= 1 else PEINT)
    corps = objet('caisse', v, f, mats)
    crease = corps.data.attributes.new('crease_edge', 'FLOAT', 'EDGE')
    n = len(anneaux[0])
    for e in corps.data.edges:
        a, b = e.vertices
        ra, rb, ka, kb = a//n, b//n, a % n, b % n
        if ka == kb and min(ka, n-ka) in (2, 6): crease.data[e.index].value = .55 if not carre else .8   # arêtes de caractère
        if ra == rb and ra in (0, len(anneaux)-1): crease.data[e.index].value = .6
        if carre and ka == kb and min(ka, n-ka) in (7,): crease.data[e.index].value = .6
    m = corps.modifiers.new('lisse', 'SUBSURF'); m.levels = m.render_levels = 2; appliquer(corps)
    # --- passages de roues découpés
    for z in (E, -E):
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=AR, depth=d*3, location=(0, R0, z), rotation=(0, math.pi/2, 0))
        c = bpy.context.object
        for i in range(3): c.data.materials.append(mats[i])
        for p in c.data.polygons: p.material_index = NOIR
        b = corps.modifiers.new('roue', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; b.solver = 'EXACT'; b.material_mode = 'TRANSFER'
        appliquer(corps); bpy.data.objects.remove(c)
    d_ = corps.modifiers.new('leger', 'DECIMATE'); d_.ratio = .6; appliquer(corps)
    # --- habitacle : toit, montants et vitres dans un seul volume lissé
    y0 = A['capot']-.04; z1 = ca-.4
    if carre: toit = [(cr, y0), (cr+.12, ht), (z1, ht), (ca, y0)]
    else: toit = quad((cr, y0), (hz-.6, ht+.02), (hz, ht)) + quad((hz, ht), (hz+.55, ht-.02), (ca, y0))
    t0 = cr+.1 if carre else hz-.55; t1 = z1 if carre else hz+.22
    milieu = (cr+ca)/2-.15
    st = [cr, cr+.06, t0, milieu-.05, milieu+.05, t1, ca-.06, ca]
    st += [(cr+t0)/2, (t0+milieu)/2, (milieu+t1)/2, (t1+ca)/2]
    st = sorted(set(round(z, 3) for z in st if cr <= z <= ca))
    zz = [st[0]]
    for z in st[1:]:
        if z-zz[-1] > .045: zz.append(z)
    bulle = []
    for z in zz:
        y = lire(toit, z, y0)+.075; h = max(y-y0, .03); k = min(1, h/max(.1, ht-y0))
        w = (A['l']*.39+.15)*(1-(.03 if carre else .12)*(abs(z)/2.5)**4)
        bulle.append(section(w, z, [(0, y0), (1, y0), (1-.05*k, y0+h*.18), (1-.14*k, y0+h*.6), (1-.22*k, y0+h*.86), (1-.3*k, y0+h-.008), (.44, y0+h+.012), (0, y0+h+.028)]))
    def mat_cab(i, k, n):
        if k < 0: return PEINT
        seg = min(k, n-1-k); z = (zz[i]+zz[i+1])/2
        sur_toit = t0 <= z <= t1
        montant = abs(z-milieu) < .055
        if seg == 0: return PEINT
        if montant: return NOIR if seg in (1, 2, 3) else PEINT
        if seg == 4: return PEINT                      # brancard de toit
        if seg >= 5: return PEINT if sur_toit else VERRE
        if seg == 1: return PEINT
        return VERRE if (zz[i] >= cr+.05 and zz[i+1] <= ca-.05) else PEINT
    v, f = grille(bulle, mat_cab)
    cab = objet('habitacle', v, f, mats)
    crease = cab.data.attributes.new('crease_edge', 'FLOAT', 'EDGE'); n = len(bulle[0])
    for e in cab.data.edges:
        a, b = e.vertices
        if a//n != b//n and a % n == b % n and min(a % n, n-a % n) in (1, 4, 5): crease.data[e.index].value = .65 if not carre else .85
        if carre and a//n == b//n and a//n in (zz.index(min(zz, key=lambda z: abs(z-t0))), zz.index(min(zz, key=lambda z: abs(z-z1)))): crease.data[e.index].value = .8
    m = cab.modifiers.new('lisse', 'SUBSURF'); m.levels = m.render_levels = 2; appliquer(cab)
    d_ = cab.modifiers.new('leger', 'DECIMATE'); d_.ratio = .55; appliquer(cab)
    objets = [corps, cab]
    # --- lèvres d'ailes : un arc en volume autour de chaque roue
    for sx in (-1, 1):
        for z in (E, -E):
            prof = [(-.05, 0.0), (.012, .004), (.028, .045 if carre else .014), (-.03, .07 if carre else .022)]
            N = 22; verts = []
            w = ((d+.16)*(1-(.05 if carre else .2)*(abs(z)/2.5)**4)+.055)
            for i in range(N+1):
                a = math.pi*(-.08+1.16*i/N)
                for dx, dr in prof:
                    r = AR+dr; x = w*(1-.035*(1-math.sin(a)))+dx
                    verts.append((sx*x, R0+r*math.sin(a), z+r*math.cos(a)))
            faces = []
            p = len(prof)
            for i in range(N):
                for k in range(p):
                    q = i*p+k; r_ = i*p+(k+1) % p
                    faces.append(((q, r_, r_+p, q+p), NOIR if carre else PEINT))
            faces.append((tuple(range(p)), NOIR)); faces.append((tuple(range(N*p, N*p+p))[::-1], NOIR))
            objets.append(objet('aile', verts, faces, mats))
    return objets

def exporter(objets):
    sortie = {}
    for o in objets:
        me = o.data
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(38))
        me.calc_loop_triangles()
        normales = me.corner_normals
        for t in me.loop_triangles:
            lot = sortie.setdefault(t.material_index, {'cle': {}, 'p': [], 'n': [], 'i': []})
            for l in t.loops:
                co = me.vertices[me.loops[l].vertex_index].co; nn = normales[l].vector
                cle = (tuple(int(round(c*8000)) for c in co), tuple(int(round(max(-1, min(1, c))*127)) for c in nn))
                if cle not in lot['cle']:
                    lot['cle'][cle] = len(lot['p']); lot['p'].append(cle[0]); lot['n'].append(cle[1])
                lot['i'].append(lot['cle'][cle])
    b = lambda fmt, l: base64.b64encode(struct.pack('<%d%s' % (len(l), fmt), *l)).decode()
    r = []
    for m in (0, 1, 2):
        lot = sortie[m]; assert len(lot['p']) < 65536
        r.append([b('h', [c for v in lot['p'] for c in v]), b('b', [c for v in lot['n'] for c in v]), b('H', lot['i'])])
    return r, sum(len(l['i'])//3 for l in sortie.values())

tout = {}
for A in AUTOS:
    if A.get('moto'): continue
    vider()
    mats = [bpy.data.materials.new(n) for n in ('peint', 'verre', 'noir')]
    objs = creer(A, mats)
    tout[A['nom']], tris = exporter(objs)
    print('AUTO', A['nom'], tris)
js = '/* Carrosseries modelées dans Blender (blender/voitures.py). Fichier généré, ne pas modifier à la main. */\nwindow.NovaModeles=' + json.dumps(tout, ensure_ascii=False, separators=(',', ':')) + ''';
window.NovaModele=function(T,nom,g,mats){
  const m=window.NovaModeles[nom];if(!m)return false;
  const cache=window.NovaModele.cache||(window.NovaModele.cache={});
  const lire=(s,Type)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Type(u.buffer);};
  const geos=cache[nom]||(cache[nom]=m.map(([p,n,i])=>{const geo=new T.BufferGeometry(),P=lire(p,Int16Array),N=lire(n,Int8Array),pos=new Float32Array(P.length),nor=new Float32Array(N.length);
    for(let k=0;k<P.length;k++){pos[k]=P[k]/8000;nor[k]=N[k]/127;}
    geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setIndex(new T.BufferAttribute(lire(i,Uint16Array),1));return geo;}));
  geos.forEach((geo,k)=>{const o=new T.Mesh(k===0?geo.clone():geo,mats[k]);o.castShadow=k!==1;g.add(o);});
  return true;
};
'''
open(ICI + '/../modeles.js', 'w').write(js)
