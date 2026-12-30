/* Motos : même interface que les voitures (g, roues, acc, plaque, pilote). */
window.NovaMoto = function (g, A, peint, env) {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const std = (c, m, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, envMap: env }, o));
  const noir = std(0x101014, .2, .65), chrome = std(0xdde2ea, 1, .16), cuir = std(0x17171c, .1, .8), casque = std(0xf2f2f2, .4, .15), visiere = std(0x0a1422, .9, .05), jean = std(0x26354f, 0, .9);
  const obj = (geo, m, x, y, z, p) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; (p || g).add(o); return o; };
  const boite = (w, h, l, m, x, y, z, p) => obj(new T.BoxGeometry(w, h, l), m, x, y, z, p);
  const boule = (sx, sy, sz, m, x, y, z, p) => { const o = obj(new T.SphereGeometry(1, 18, 14), m, x, y, z, p); o.scale.set(sx, sy, sz); return o; };
  const tube = (a, b, r, m, p) => { const d = b.clone().sub(a), o = obj(new T.CylinderGeometry(r, r, d.length(), 10), m, 0, 0, 0, p); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const R = A.rr, av = .98, ar = -.88;
  boule(.23, .2, .42, peint, 0, .94, .2); boule(.17, .14, .42, peint, 0, .9, -.68).rotation.x = -.22;
  boite(.26, .1, .7, cuir, 0, .92, -.36); boite(.3, .34, .52, noir, 0, .55, .05); boule(.19, .15, .22, chrome, 0, .46, .1);
  for (let i = 0; i < 4; i++) boite(.36, .025, .34, chrome, 0, .6 + i * .06, .14);
  if (A.sport) { boule(.27, .3, .36, peint, 0, .8, .66); boule(.2, .16, .5, peint, 0, .5, .12); boite(.3, .2, .04, visiere, 0, 1.12, .78).rotation.x = -.7; }
  for (const s of [-1, 1]) { tube(V(s * .13, R, av), V(s * .12, 1.16, .62), .035, chrome); tube(V(s * .1, R, ar), V(s * .1, .6, -.1), .045, noir); }
  tube(V(-.36, 1.19, .57), V(.36, 1.19, .57), .025, noir);
  boule(.13, .12, .11, std(0xffffff, 0, .2, { emissive: 0xbbbbaa }), 0, 1.03, .84);
  tube(V(.2, .45, .2), V(.22, .42, -.95), .065, chrome);
  boule(.12, .05, .3, peint, 0, R * 2 + (A.cross ? .24 : .05), av);
  boite(.2, .07, .05, std(0xff2020, 0, .3, { emissive: 0xaa1111 }), 0, .98, -1.07);
  const plaque = obj(new T.PlaneGeometry(.34, .1), new T.MeshBasicMaterial({ color: 0xeeeeee }), 0, .8, -1.12); plaque.rotation.y = Math.PI;
  // pilote casqué
  const pilote = new T.Group(); g.add(pilote);
  tube(V(0, 1.02, -.34), V(0, 1.46, .02), .17, cuir, pilote); boule(.2, .14, .14, cuir, 0, 1.43, 0, pilote);
  boule(.18, .19, .2, casque, 0, 1.74, .13, pilote); boule(.14, .075, .08, visiere, 0, 1.75, .28, pilote);
  for (const s of [-1, 1]) {
    tube(V(s * .2, 1.45, .02), V(s * .34, 1.24, .26), .065, cuir, pilote); tube(V(s * .34, 1.24, .26), V(s * .33, 1.2, .55), .052, cuir, pilote); boule(.06, .06, .07, noir, s * .33, 1.2, .57, pilote);
    tube(V(s * .12, 1, -.32), V(s * .24, .9, .18), .09, jean, pilote); tube(V(s * .24, .9, .18), V(s * .25, .45, .06), .07, jean, pilote); boule(.08, .07, .15, noir, s * .25, .42, .12, pilote);
  }
  // roues : deux à l'avant pour la direction (dont une factice), une à l'arrière
  const pneu = new T.TorusGeometry(.33, .14, 14, 36), fond = new T.CylinderGeometry(.29, .29, .12, 24), moyeu = new T.CylinderGeometry(.08, .08, .3, 12);
  pneu.rotateY(Math.PI / 2); fond.rotateZ(Math.PI / 2); moyeu.rotateZ(Math.PI / 2);
  const roue = z => { const p = new T.Group(); p.position.set(0, R, z); p.scale.set(R / .47 * .5, R / .47, R / .47); g.add(p);
    const r = new T.Group(); p.add(r); obj(pneu, noir, 0, 0, 0, r); obj(fond, std(0x3a3c42, .8, .4), 0, 0, 0, r); obj(moyeu, chrome, 0, 0, 0, r);
    const jante = new T.Group(); r.add(jante); return { p, r, jante }; };
  const fictive = { p: new T.Group(), r: new T.Group(), jante: new T.Group() };
  const acc = new T.Group(); g.add(acc);
  return { roues: [roue(av), fictive, roue(ar)], acc, plaque, pilote };
};
