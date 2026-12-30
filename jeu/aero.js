/* Aéroport Nova, héliport, hélicoptère et avion pilotables (mode RP uniquement). */
window.NovaAero = function (o) {
  const T = THREE, S = o.S, $ = o.$, V = (x, y, z) => new T.Vector3(x, y, z);
  const mat = c => new T.MeshLambertMaterial({ color: c }), plat = c => new T.MeshBasicMaterial({ color: c });
  const obj = (geo, m, x, y, z, p) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); (p || S).add(q); return q; };
  const boite = (w, h, l, m, x, y, z, p) => obj(new T.BoxGeometry(w, h, l), m, x, y, z, p);
  const boule = (sx, sy, sz, m, x, y, z, p) => { const q = obj(new T.SphereGeometry(1, 20, 14), m, x, y, z, p); q.scale.set(sx, sy, sz); return q; };
  const tube = (a, b, r1, r2, m, p) => { const d = b.clone().sub(a), q = obj(new T.CylinderGeometry(r2, r1, d.length(), 14), m, 0, 0, 0, p); q.position.copy(a).add(b).multiplyScalar(.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return q; };
  function image(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d')); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  const solide = (x, z, w, l, h) => { o.solide(x, z, w, l); if (h) o.haut(x, z, w, l, h); };

  // sol : tarmac, piste, marquages
  const tarmac = mat(0x62666f), piste = mat(0x2c2f36), blanc = plat(0xf0f0ea), jaune = plat(0xf2c418), beton = mat(0xbfc4cc), metal = mat(0x6c7684), vitre = new T.MeshStandardMaterial({ color: 0x4a7aa8, metalness: .9, roughness: .08, envMap: o.env });
  boite(470, .06, 108, tarmac, 0, .01, 304); boite(16, .07, 24, piste, 0, .012, 248);
  boite(460, .08, 34, piste, 0, .02, 385); boite(16, .075, 40, tarmac, 0, .016, 362);
  for (let x = -205; x <= 205; x += 18) boite(9, .02, .7, blanc, x, .07, 385);
  for (const c of [-15.5, 15.5]) boite(440, .02, .4, blanc, 0, .07, 385 + c);
  for (const s of [-1, 1]) for (let k = -5; k <= 5; k++) if (k) boite(11, .02, 1.3, blanc, s * 214, .072, 385 + k * 2.6);
  boite(.4, .02, 100, jaune, 0, .08, 300); boite(150, .02, .4, jaune, 20, .08, 335);
  for (let x = -220; x <= 220; x += 22) for (const c of [-18, 18]) boule(.25, .25, .25, plat(0x4fd0ff), x, .3, 385 + c);
  function enseigne(t, fond, x, y, z, w) { const tx = image(1024, 128, g => { g.fillStyle = fond; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#fff'; g.font = '900 78px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 512, 68, 990); }); const q = obj(new T.PlaneGeometry(w, w / 8), new T.MeshBasicMaterial({ map: tx }), x, y, z); q.rotation.y = Math.PI; return q; }
  // portail d'entrée
  for (const x of [-11, 11]) { boite(1.2, 9, 1.2, beton, x, 4.5, 254); solide(x, 254, 1.2, 1.2); }
  enseigne('✈ AÉROPORT NOVA', '#12356e', 0, 9.6, 254, 25);
  // aérogare vitrée
  boite(90, 11, 22, beton, -90, 5.5, 294); boite(86, 8, .4, vitre, -90, 4.8, 282.8); boite(96, .8, 28, metal, -90, 11.5, 294);
  for (let x = -132; x <= -48; x += 7) boite(.3, 8, .5, metal, x, 4.8, 282.6);
  enseigne('TERMINAL 1 · DÉPARTS', '#0d5c8c', -90, 10, 282.3, 40); solide(-90, 294, 90, 22, 12);
  // tour de contrôle
  obj(new T.CylinderGeometry(3, 4.5, 30, 16), beton, -170, 15, 300); obj(new T.CylinderGeometry(7, 5, 5, 12), vitre, -170, 32.5, 300); obj(new T.CylinderGeometry(7.5, 7.5, .8, 12), metal, -170, 35.4, 300);
  boite(.3, 8, .3, metal, -170, 39.5, 300); const phareTour = boule(.6, .6, .6, plat(0xff3030), -170, 43.8, 300); solide(-170, 300, 10, 10, 44);
  // hangars en voûte
  for (const x of [130, 185]) { const h = obj(new T.CylinderGeometry(18, 18, 30, 24, 1, true, -Math.PI / 2, Math.PI), new T.MeshLambertMaterial({ color: 0x8e99aa, side: T.DoubleSide }), x, 0, 296); h.rotation.x = -Math.PI / 2;
    const fond = obj(new T.CircleGeometry(18, 24, 0, Math.PI), new T.MeshLambertMaterial({ color: 0x586273, side: T.DoubleSide }), x, 0, 281); fond.rotation.y = Math.PI; solide(x, 281, 36, 1, 18); solide(x - 18, 296, 1, 30, 8); solide(x + 18, 296, 1, 30, 8); }
  // héliport
  const hx = 62, hz = 298;
  const h = obj(new T.CircleGeometry(13, 40), new T.MeshLambertMaterial({ map: image(256, 256, g => { g.fillStyle = '#3b3f49'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f2c418'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '900 150px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 128, 136); }) }), hx, .12, hz);
  h.rotation.set(-Math.PI / 2, 0, Math.PI);
  enseigne('HÉLIPORT', '#8c2d12', hx, 5, hz + 17, 16); for (const d of [-7, 7]) boite(.3, 4, .3, metal, hx + d, 2, hz + 17.1);
  // manche à air
  boite(.2, 7, .2, metal, 92, 3.5, 320); const manche = new T.Group(); manche.position.set(92, 6.8, 320); S.add(manche); tube(V(0, 0, 0), V(3, -.5, 0), .7, .25, mat(0xff7a18), manche); solide(92, 320, .4, .4);

  // modèles
  function helico() {
    const g = new T.Group(), rouge = new T.MeshStandardMaterial({ color: 0xc8261d, metalness: .55, roughness: .25, envMap: o.env }), blancM = new T.MeshStandardMaterial({ color: 0xeef1f5, metalness: .4, roughness: .3, envMap: o.env }), noir = mat(0x1a1d24);
    boule(1.35, 1.25, 2.4, rouge, 0, 1.9, .3, g); boule(1.18, 1.02, 1.5, vitre, 0, 2.05, 1.55, g); boule(1.37, .34, 2.42, blancM, 0, 1.55, .3, g);
    tube(V(0, 2.1, -1.4), V(0, 2.5, -5.8), .55, .16, rouge, g); boite(.14, 1.5, .8, blancM, 0, 2.9, -5.7, g); boite(2, .1, .55, rouge, 0, 2.4, -4.8, g);
    for (const s of [-1, 1]) { tube(V(s * 1.15, .15, -1.3), V(s * 1.15, .15, 1.9), .09, .09, noir, g); tube(V(s * .8, 1, .9), V(s * 1.15, .15, .9), .07, .07, noir, g); tube(V(s * .8, 1, -.5), V(s * 1.15, .15, -.5), .07, .07, noir, g); }
    tube(V(0, 3, .1), V(0, 3.55, .1), .16, .1, noir, g);
    const rotor = new T.Group(); rotor.position.set(0, 3.55, .1); g.add(rotor); for (let i = 0; i < 4; i++) { const p = new T.Group(); p.rotation.y = i * Math.PI / 2; rotor.add(p); boite(.34, .04, 4.8, noir, 0, 0, 2.5, p); boite(.35, .05, .5, jaune, 0, 0, 4.7, p); }
    const queue = new T.Group(); queue.position.set(.22, 2.55, -5.75); g.add(queue); for (let i = 0; i < 2; i++) boite(.04, 1.5, .14, noir, 0, 0, 0, queue).rotation.x = i * Math.PI / 2;
    S.add(g); return { g, rotor, queue };
  }
  function avion(couleur) {
    const g = new T.Group(), corps = new T.MeshStandardMaterial({ color: 0xf1f3f7, metalness: .5, roughness: .25, envMap: o.env }), teinte = new T.MeshStandardMaterial({ color: couleur, metalness: .5, roughness: .25, envMap: o.env }), noir = mat(0x1a1d24);
    tube(V(0, 2, -3.2), V(0, 2, 3.2), 1.05, 1.05, corps, g); boule(1.05, 1.05, 2, corps, 0, 2, 3.2, g); tube(V(0, 2, -3.2), V(0, 2.5, -7), 1.05, .25, corps, g);
    boule(.82, .55, 1, vitre, 0, 2.62, 3.6, g); for (let z = -2.4; z <= 2.2; z += .85) for (const s of [-1, 1]) boite(.06, .34, .42, vitre, s * 1.04, 2.25, z, g);
    boite(2.12, .24, 8, teinte, 0, 1.75, 0, g);
    for (const s of [-1, 1]) { const a = boite(7.6, .2, 1.9, corps, s * 4.6, 1.75, -.1, g); a.rotation.y = s * .16; boite(.2, .7, 1.1, teinte, s * 8.35, 2.1, -.75, g);
      tube(V(s * 3.1, 1.25, -.1), V(s * 3.1, 1.25, 1.5), .42, .5, teinte, g); boite(3, .15, 1.1, corps, s * 1.6, 2.6, -6.3, g); tube(V(s * 1.1, 1.3, -.4), V(s * 1.3, .42, -.4), .1, .1, noir, g); }
    boite(.22, 2.6, 1.6, teinte, 0, 3.9, -6.4, g).rotation.x = -.35;
    tube(V(0, 1.2, 2.8), V(0, .42, 2.8), .1, .1, noir, g);
    for (const [x, z] of [[-1.3, -.4], [1.3, -.4], [0, 2.8]]) { const r = obj(new T.CylinderGeometry(.42, .42, .28, 18), noir, x, .42, z, g); r.rotation.z = Math.PI / 2; }
    const helices = [-3.1, 3.1].map(x => { const p = new T.Group(); p.position.set(x, 1.25, 1.65); g.add(p); for (let i = 0; i < 3; i++) boite(.16, 2, .05, noir, 0, 0, 0, p).rotation.z = i * Math.PI / 3; return p; });
    S.add(g); return { g, helices };
  }
  // avions garés et avion qui survole la ville
  [[-125, 0x1456b8], [-70, 0x0f8a4a]].forEach(([x, c]) => { const a = avion(c); a.g.position.set(x, 0, 328); a.g.rotation.y = Math.PI / 2; solide(x, 328, 13, 14, 5); });
  const croisiere = avion(0xd8342c); croisiere.g.scale.setScalar(1.5);
  const appareils = {
    heli: Object.assign(helico(), { base: [hx, hz, Math.PI], nom: 'hélicoptère' }),
    avion: Object.assign(avion(0xff7a18), { base: [20, 335, Math.PI / 2], nom: 'avion' })
  };
  for (const k in appareils) { const a = appareils[k]; a.k = k; Object.assign(a, { x: a.base[0], z: a.base[1], cap: a.base[2], y: 0, v: 0, vy: 0, roulis: 0, tangage: 0 }); placer(a); }
  function placer(a) { a.g.position.set(a.x, a.y, a.z); a.g.rotation.set(a.tangage, a.cap, a.roulis, 'YXZ'); }
  function ramener(a) { Object.assign(a, { x: a.base[0], z: a.base[1], cap: a.base[2], y: 0, v: 0, vy: 0, roulis: 0, tangage: 0 }); placer(a); }
  const proche = (x, z) => Object.values(appareils).find(a => a.y < .5 && Math.hypot(x - a.x, z - a.z) < (a.k === 'avion' ? 14 : 11));

  function piloter(a, dt, cmd, braq) {
    const sol = a.y <= .01;
    if (a.k === 'heli') {
      const but = cmd.gaz ? 30 : cmd.frein ? -10 : 0;
      a.v += Math.max(-14 * dt, Math.min(12 * dt, (sol && !cmd.haut ? 0 : but) - a.v));
      a.cap -= braq * 1.5 * dt * (sol ? 0 : 1);
      a.vy += ((cmd.haut ? 11 : cmd.bas ? -9 : 0) - a.vy) * Math.min(1, 3 * dt);
      a.tangage += (a.v * .007 - a.tangage) * Math.min(1, 4 * dt); a.roulis += ((sol ? 0 : braq * .28) - a.roulis) * Math.min(1, 4 * dt);
    } else {
      if (cmd.gaz) a.v = Math.min(62, a.v + 13 * dt); else if (cmd.frein) a.v = Math.max(0, a.v - 20 * dt); else a.v = Math.max(sol ? 0 : 30, a.v - (sol ? 4 : 2) * dt);
      a.cap -= braq * (sol ? Math.min(1, a.v / 8) * .9 : .8) * dt;
      let vy = 0;
      if (sol) vy = cmd.haut && a.v > 27 ? 11 : 0; else if (a.v < 27) vy = -7; else vy = cmd.haut ? 13 : cmd.bas ? -9 : 0;
      a.vy += (vy - a.vy) * Math.min(1, 3 * dt);
      a.tangage += (-a.vy / Math.max(30, a.v) - a.tangage) * Math.min(1, 4 * dt); a.roulis += ((sol ? 0 : braq * .65) - a.roulis) * Math.min(1, 3 * dt);
    }
    a.x += Math.sin(a.cap) * a.v * dt; a.z += Math.cos(a.cap) * a.v * dt;
    const avant = a.y; a.y = Math.max(0, Math.min(130, a.y + a.vy * dt));
    if (a.y === 0 && avant > 0) { if (a.vy < -7) { o.message('Atterrissage brutal !'); o.choc(a, 14); } else o.message('Posé en douceur.'); a.vy = 0; }
    // limites de la ville : en vol, l'appareil fait demi-tour tout seul
    if (a.y > 1 && (Math.abs(a.x) > 245 || a.z < -245 || a.z > 432)) {
      const but = Math.atan2(-a.x, 90 - a.z), d = Math.atan2(Math.sin(but - a.cap), Math.cos(but - a.cap)); a.cap += Math.sign(d) * Math.min(Math.abs(d), 1.4 * dt); o.message('Limite de la zone aérienne : demi-tour.', 1);
    }
    a.x = Math.max(-280, Math.min(280, a.x)); a.z = Math.max(-280, Math.min(460, a.z));
    // bâtiments
    const r = a.k === 'heli' ? 2.2 : 3;
    if (a.y <= .5) { const [x, z, c] = o.collisions(a.x, a.z, r); if (c) { a.x = x; a.z = z; if (Math.abs(a.v) > 12) o.choc(a, a.v / 2); a.v *= .5; } }
    else for (const [mx, mz, w, l, h] of o.hauts) {
      if (a.y > h || Math.abs(a.x - mx) > w + r || Math.abs(a.z - mz) > l + r) continue;
      const vite = Math.abs(a.v);
      if (a.k === 'avion') { o.crash(a); ramener(a); o.message('Crash ! L’avion est de retour à l’aéroport.', 5); return; }
      const ex = w + r - Math.abs(a.x - mx), ez = l + r - Math.abs(a.z - mz);
      if (ex < ez) a.x += a.x > mx ? ex : -ex; else a.z += a.z > mz ? ez : -ez;
      if (vite > 9) { o.choc(a, vite / 2); o.message('Attention aux immeubles !', 2); } a.v *= -.2;
    }
    placer(a);
  }
  let t_ = 0;
  function animer(dt, pilote) {
    t_ += dt;
    for (const k in appareils) { const a = appareils[k], actif = pilote === a, tourne = actif ? 26 : 0;
      if (a.rotor) { a.rotor.rotation.y += tourne * dt; a.queue.rotation.x += tourne * 1.5 * dt; }
      if (a.helices) a.helices.forEach(h => h.rotation.z += (actif ? 8 + a.v * .5 : 0) * dt); }
    const g = t_ * .12; croisiere.g.position.set(Math.sin(g) * 210, 95, 60 + Math.cos(g) * 210); croisiere.g.rotation.set(0, g + Math.PI / 2, .25, 'YXZ'); croisiere.helices.forEach(h => h.rotation.z += 30 * dt);
    phareTour.visible = Math.floor(t_ * 1.5) % 2 === 0; manche.rotation.y = Math.sin(t_ * .4) * .5;
  }
  return { appareils, proche, piloter, animer, ramener, heliport: { x: hx, z: hz }, porte: { x: 0, z: 262 } };
};
