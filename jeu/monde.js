/* Nova City élargie : savane, lagune et plage, nouveaux quartiers, pièces cachées,
   photos safari, chiens, agence immobilière, neige et lumières de nuit. */
window.NovaMonde = function (o) {
  const T = THREE, { S, P, mat, plat, pose, bloc, solide, immeuble, image2d, grain, PAS } = o;
  let g_ = 41; const alea = () => (g_ = (g_ * 16807) % 2147483647) / 2147483647;
  const centre = (i, k) => [i * PAS + PAS / 2, k * PAS + PAS / 2];
  const cylG = new T.CylinderGeometry(.5, .5, 1, 9), troncG = new T.CylinderGeometry(.34, .5, 1, 9), coneG = new T.ConeGeometry(.5, 1, 5),
    sphG = new T.SphereGeometry(.5, 10, 8), toreG = new T.TorusGeometry(.5, .06, 6, 20), pyrG = new T.ConeGeometry(.72, 1, 4).rotateY(Math.PI / 4);
  const forme = (geo, m, x, y, z, w, h, l, ombre) => { const q = pose(geo, m, x, y, z, ombre); q.scale.set(w, h, l); return q; };
  const vif = {};                                   // une matière par couleur, pour que le décor fusionne
  const M = c => vif[c] || (vif[c] = mat(c));

  // ---------- savane (colonne est) ----------
  const sable = new T.MeshLambertMaterial({ map: image2d(128, 128, grain('#b59455', ['#a88746', '#c3a465', '#9c7c3f', '#bb9a58'], 900)) });
  sable.map.repeat.set(8, 8);
  const animaux = [], tetes = [];
  function baobab(x, z, s) {
    forme(troncG, M(0x8a6a52), x, 3 * s, z, 3.2 * s, 6 * s, 3.2 * s, true);
    for (let i = 0; i < 6; i++) { const a = i * 1.05, b = forme(troncG, M(0x8a6a52), x + Math.cos(a) * 1.3 * s, 6.7 * s, z + Math.sin(a) * 1.3 * s, .6 * s, 2.6 * s, .6 * s, true); b.rotation.set(Math.sin(a) * .8, 0, -Math.cos(a) * .8);
      forme(sphG, M(0x5f7f35), x + Math.cos(a) * 2.6 * s, 8 * s, z + Math.sin(a) * 2.6 * s, 2.6 * s, 1.1 * s, 2.6 * s, true); }
    solide(x, z, 3 * s, 3 * s);
  }
  function acacia(x, z) {
    forme(troncG, M(0x6b4b30), x, 2.4, z, .6, 4.8, .6, true);
    forme(sphG, M(0x6f8f33), x, 5.2, z, 7, 1.3, 7, true); forme(sphG, M(0x7fa03c), x + 1, 5.7, z - .6, 4.4, .9, 4.4);
    solide(x, z, .7, .7);
  }
  // tête animée : un groupe à part, le corps reste fusionné avec le décor
  function tete(x, y, z, cap, ampl) { const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = cap; S.add(q); tetes.push({ g: q, ph: alea() * 6, ampl }); return q; }
  const piece3 = (parent, geo, m, x, y, z, w, h, l) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(w, h, l); q.castShadow = true; parent.add(q); return q; };
  function bete(espece, x, z, cap) {
    const c = Math.cos(cap), s = Math.sin(cap), P3 = (dx, dy, dz) => [x + dx * c + dz * s, dy, z - dx * s + dz * c];
    const part = (geo, m, dx, dy, dz, w, h, l) => { const q = forme(geo, m, ...P3(dx, dy, dz), w, h, l, true); q.rotation.y = cap; return q; };
    const pattes = (m, h, ex, ez, ep) => { for (const a of [-1, 1]) for (const b of [-1, 1]) part(cylG, m, a * ex, h / 2, b * ez, ep, h, ep); };
    if (espece === 'girafe') {
      const m = M(0xd9a441), t = M(0x7a4a1f);
      pattes(m, 2.6, .45, .8, .3); part(sphG, m, 0, 3.1, 0, 1.5, 1.4, 2.6);
      for (const [dx, dy, dz] of [[.7, 3.2, .3], [-.7, 3.4, -.4], [.6, 2.9, -.7], [-.65, 2.9, .6]]) part(sphG, t, dx * .98, dy, dz, .22, .5, .5);
      const h = tete(...P3(0, 3.5, 1.1), cap, .12);
      const cou = piece3(h, cylG, m, 0, 1.25, .45, .42, 3, .42); cou.rotation.x = .34;
      piece3(h, sphG, m, 0, 2.85, 1.15, .6, .55, 1.15); for (const a of [-1, 1]) { piece3(h, cylG, t, a * .17, 3.25, .9, .08, .4, .08); piece3(h, sphG, M(0x111111), a * .27, 2.95, 1.3, .1, .1, .1); }
    } else if (espece === 'éléphant') {
      const m = M(0x80858d);
      pattes(m, 1.6, .85, 1.1, .8); part(sphG, m, 0, 2.5, 0, 2.9, 2.6, 4);
      const h = tete(...P3(0, 2.9, 1.9), cap, .08);
      piece3(h, sphG, m, 0, 0, .5, 1.8, 1.8, 1.6); for (const a of [-1, 1]) { piece3(h, sphG, M(0x73777f), a * 1.25, 0, .2, 1.4, 1.7, .22); piece3(h, coneG, M(0xf1ead2), a * .45, -.75, 1.35, .2, 1.1, .2).rotation.x = 2.1; piece3(h, sphG, M(0x111111), a * .55, .2, 1.23, .13, .13, .13); }
      piece3(h, cylG, m, 0, -.8, 1.4, .5, 1.7, .5).rotation.x = -.25; piece3(h, cylG, m, 0, -1.8, 1.75, .34, .8, .34).rotation.x = -.7;
    } else if (espece === 'zèbre') {
      const m = M(0xf2f2ee), n = M(0x1c1c20);
      pattes(m, 1.15, .3, .65, .22); part(sphG, m, 0, 1.55, 0, 1, 1.05, 2);
      for (const dz of [-.6, -.2, .2, .6]) { const r = Math.sqrt(1 - Math.pow(dz / 1.05, 2)), q = part(cylG, n, 0, 1.55, dz, 1.03 * r, .13, 1.08 * r); q.rotation.order = 'YXZ'; q.rotation.x = Math.PI / 2; }
      const h = tete(...P3(0, 1.8, .85), cap, .2);
      piece3(h, cylG, m, 0, .35, .25, .34, 1, .34).rotation.x = .6; piece3(h, sphG, m, 0, .75, .72, .42, .42, .85); piece3(h, sphG, n, 0, .7, 1.1, .3, .3, .25);
      for (let i = 0; i < 4; i++) piece3(h, sphG, n, 0, .35 + i * .18, i * .11, .12, .26, .18);
    } else {
      const m = M(0xcf9a4e), cr = M(0x8a4f1d);
      pattes(m, .75, .38, .65, .3); part(sphG, m, 0, 1.05, -.1, 1.15, 1, 2.1); part(cylG, m, 0, 1.1, -1.35, .12, .1, .9);
      const h = tete(...P3(0, 1.4, .95), cap, .16);
      piece3(h, sphG, cr, 0, .15, .05, 1.35, 1.35, .9); piece3(h, sphG, m, 0, .12, .42, .82, .78, .7); piece3(h, sphG, M(0xe8c890), 0, -.06, .78, .46, .34, .3);
      for (const a of [-1, 1]) { piece3(h, sphG, M(0x111111), a * .2, .25, .73, .09, .09, .09); piece3(h, sphG, m, a * .38, .66, .25, .22, .22, .14); }
    }
    solide(x, z, espece === 'éléphant' ? 3.6 : 1.8, espece === 'éléphant' ? 3.6 : 1.8);
    animaux.push({ espece, x, z });
  }
  const FAUNE = [['girafe', 'éléphant'], ['zèbre', 'lion'], ['éléphant', 'zèbre'], ['girafe', 'zèbre'], ['lion', 'girafe'], ['éléphant', 'lion']];
  for (let k = -3; k < 3; k++) {
    const [cx, cz] = centre(2, k), f = FAUNE[k + 3];
    bloc(46, .12, 46, sable, cx, .04, cz); bloc(46, .02, 6, M(0x9b7440), cx, .11, cz - 2);
    bete(f[0], cx - 13, cz + 11, 1.9 + alea()); bete(f[0], cx - 6, cz + 17, 2.6 + alea()); bete(f[1], cx + 11, cz - 14, -.6 + alea());
    if (k % 2) baobab(cx + 14, cz + 14, 1); else { acacia(cx + 15, cz + 12); acacia(cx - 14, cz - 15); }
    for (let n = 0; n < 45; n++) { const x = cx - 21 + alea() * 42, z = cz - 21 + alea() * 42; if (Math.abs(z - cz + 2) > 4) forme(coneG, M(n % 2 ? 0xb99a3f : 0xd2b553), x, .45, z, .9, .6 + alea() * .7, .9); }
    for (let n = 0; n < 3; n++) forme(sphG, M(0x8f8777), cx - 18 + alea() * 36, .3, cz - 18 + alea() * 8, 2, 1.1, 1.6, true);
  }

  // ---------- lagune et plage (colonne ouest) ----------
  const eauT = image2d(128, 128, grain('#1f8fc0', ['#2aa3d1', '#1a7fae', '#58bfe0', '#2796c6'], 500)); eauT.repeat.set(3, 6);
  const eau = new T.MeshPhongMaterial({ map: eauT, shininess: 110, specular: 0x99ccee });
  const planG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  for (let k = -3; k < 3; k++) {
    const [cx, cz] = centre(-3, k);
    bloc(46, .12, 46, sable, cx, .04, cz);
    const w = new T.Mesh(planG, eau); w.position.set(cx - 12.5, .13, cz); w.scale.set(20, 1, 44); w.receiveShadow = true; S.add(w);
    bloc(.8, .08, 44, M(0xf4f8fa), cx - 2.2, .14, cz);
    solide(cx - 12.5, cz, 20, 44);
    for (let n = 0; n < 3; n++) {
      const x = cx + 4 + n * 6.5 + alea() * 2, z = cz + 8 + alea() * 12 - (n % 2) * 24, c = [0xe23b3b, 0xffc21a, 0x1f8fd0, 0x22a06b][(n + k + 3) % 4];
      forme(cylG, M(0xe8e4dc), x, 1.1, z, .14, 2.2, .14); forme(coneG, M(c), x, 2.4, z, 3.6, .8, 3.6, true);
      bloc(.9, .06, 2, M(c === 0xffc21a ? 0x22a06b : 0xf4f4f0), x + 1.5, .16, z);
      solide(x, z, .3, .3);
    }
    // pirogue colorée sur l'eau
    const px = cx - 13 + alea() * 5, pz = cz - 12 + alea() * 24;
    forme(sphG, M([0xd8342c, 0x1f6a50, 0xffc21a][(k + 3) % 3]), px, .35, pz, 1.8, .9, 7.5, true); forme(sphG, M(0xf2efe6), px, .68, pz, 1.4, .25, 6);
    if (k % 2 === 0) { for (const a of [-1, 1]) for (const b of [-1, 1]) bloc(.2, 3.2, .2, M(0x9a6b3f), cx + 14 + a * 1.2, 1.6, cz - 14 + b * 1.2); bloc(3.4, 1.6, 3.4, M(0xe23b3b), cx + 14, 4, cz - 14, true); forme(pyrG, M(0xf4f4f0), cx + 14, 5.4, cz - 14, 4.2, 1.2, 4.2); solide(cx + 14, cz - 14, 3, 3); }
    o.arbre(cx + 20, cz + 4); o.arbre(cx + 1, cz - 20);
  }

  // ---------- quartiers nord et sud ----------
  function quartier(i, k, nom, couleur, dessin) {
    const [cx, cz] = centre(i, k);
    dessin(cx, cz);
    o.enseigne(nom, couleur, cx, 7.4, cz + (k > 0 ? -18 : 18), k > 0 ? Math.PI : 0);
    for (const d of [-7.4, 7.4]) { bloc(.3, 7.4, .3, M(0x2b303b), cx + d, 3.7, cz + (k > 0 ? -18 : 18)); solide(cx + d, cz + (k > 0 ? -18 : 18), .4, .4); }
  }
  const sol = (cx, cz, c, w, l) => bloc(w || 42, .16, l || 42, M(c), cx, .05, cz);
  quartier(-2, 2, 'STADE DE NOVA', '#0f7a3a', (cx, cz) => {
    sol(cx, cz, 0x2f9a45, 36, 30); for (const x of [-15, 0, 15]) bloc(.25, .02, 27, M(0xffffff), cx + x, .14, cz); for (const z of [-13.5, 13.5]) bloc(30.2, .02, .25, M(0xffffff), cx, .14, cz + z);
    forme(toreG, M(0xffffff), cx, .16, cz, 8, 8, 1).rotation.x = Math.PI / 2;
    for (const a of [-1, 1]) { for (const z of [-3, 3]) bloc(.2, 2.4, .2, M(0xffffff), cx + a * 15.5, 1.2, cz + z); bloc(.2, .2, 6.2, M(0xffffff), cx + a * 15.5, 2.4, cz);
      for (let n = 0; n < 4; n++) { bloc(30, .6, 1.4, M(n % 2 ? 0x2456b8 : 0xf2b705), cx, .4 + n * .8, cz + a * (16 + n * 1.3), true); } solide(cx, cz + a * 18, 30, 5.4);
      for (const x of [-20, 20]) { forme(cylG, M(0x8a93a0), cx + x, 6, cz + a * 19, .4, 12, .4); bloc(2.4, 1.2, .4, plat(0xfff6c8), cx + x, 12.4, cz + a * 19); solide(cx + x, cz + a * 19, .5, .5); } }
  });
  quartier(-1, 2, 'PARC DE LA TÉRANGA', '#0d7a63', (cx, cz) => {
    sol(cx, cz, 0x57a04b); bloc(42, .02, 4, M(0xd9c7a0), cx, .15, cz); bloc(4, .02, 42, M(0xd9c7a0), cx, .16, cz);
    forme(cylG, M(0xd8d2c6), cx, .5, cz, 11, .9, 11, true); forme(cylG, eau, cx, .98, cz, 10, .1, 10); forme(cylG, M(0xd8d2c6), cx, 2, cz, 1.2, 2.6, 1.2); forme(sphG, M(0x9fe3ff), cx, 3.8, cz, 2, 2, 2); solide(cx, cz, 9, 9);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { o.arbre(cx + a * 13, cz + b * 13); o.arbre(cx + a * 18, cz + b * 7); for (let n = 0; n < 14; n++) forme(sphG, M([0xff5d8f, 0xffd23f, 0xb26bff][n % 3]), cx + a * (6 + alea() * 4), .3, cz + b * (6 + alea() * 4), .5, .4, .5); }
  });
  quartier(0, 2, 'MARCHÉ SANDAGA NOVA', '#a14d12', (cx, cz) => {
    sol(cx, cz, 0xb9a58a);
    for (let a = -2; a <= 2; a++) for (const b of [-9, 3, 14]) { const x = cx + a * 8, z = cz + b, c = [0xe23b3b, 0x1f8f55, 0xf2a20f, 0x2456b8, 0x8a3ffc][(a + 2 + (b > 0)) % 5];
      for (const d of [-2.4, 2.4]) bloc(.16, 2.6, .16, M(0x5a4632), x + d, 1.3, z - 1.4); bloc(5.6, .2, 3.8, M(c), x, 2.7, z, true); bloc(5, .9, 2, M(0x9a6b3f), x, .55, z, true);
      for (let n = 0; n < 8; n++) forme(sphG, M([0xff8a1e, 0x8fd12c, 0xe2333a, 0xffd23f][(n + a + 2) % 4]), x - 2.1 + n * .6, 1.2, z + (n % 2) * .5 - .2, .55, .45, .55);
      solide(x, z, 5.4, 2.6); }
  });
  quartier(1, 2, 'ÉCOLE DE NOVA', '#23489c', (cx, cz) => {
    sol(cx, cz, 0x9b8c70); immeuble(cx, cz + 12, 30, 11, 11, 7);
    bloc(.2, 8, .2, M(0x8a93a0), cx, 4, cz - 4); [0x00853f, 0xfdef42, 0xe31b23].forEach((c, n) => bloc(1, 2, .06, M(c), cx + .65 + n, 7, cz - 4)); solide(cx, cz - 4, .4, .4);
    for (const x of [-14, 14]) { o.arbre(cx + x, cz - 8); bloc(2.6, .14, .7, M(0x9a6b3f), cx + x * .6, .55, cz - 8); }
  });
  quartier(-2, -3, 'GARE ROUTIÈRE', '#b8322a', (cx, cz) => {
    sol(cx, cz, 0x6d7078);
    [0xf2b705, 0x1f6a50, 0x2456b8, 0xf2b705].forEach((c, n) => { const x = cx - 15 + n * 10, z = cz - 3; // cars rapides
      bloc(3.4, 2.2, 7.5, M(c), x, 1.9, z, true); bloc(3.46, .8, 6, M(0x17222e), x, 2.35, z); bloc(3.5, .3, 7.6, M(n % 2 ? 0xf2efe6 : 0xd8342c), x, 1.35, z); bloc(3, .35, 6.4, M(0xf2efe6), x, 3.15, z);
      for (const a of [-1.6, 1.6]) for (const b of [-2.5, 2.5]) forme(cylG, M(0x101114), x + a, .6, z + b, 1.2, .5, 1.2).rotation.z = Math.PI / 2; solide(x, z, 3.8, 7.8); });
    bloc(38, .3, 5, M(0xd8342c), cx, 4, cz + 12, true); for (let x = -18; x <= 18; x += 9) { bloc(.3, 4, .3, M(0x8a93a0), cx + x, 2, cz + 14); solide(cx + x, cz + 14, .4, .4); }
  });
  quartier(-1, -3, 'PHARE DES MAMELLES', '#1d5f8f', (cx, cz) => {
    sol(cx, cz, 0x7fae5c); forme(sphG, M(0x8a7a5a), cx, 0, cz, 22, 5, 22, true);
    forme(troncG, M(0xf4f4ef), cx, 10, cz, 6, 16, 6, true); for (const y of [6, 11]) forme(cylG, M(0xd8342c), cx, y, cz, 5.4 - y * .09, 1.6, 5.4 - y * .09);
    forme(cylG, plat(0xffe9a0), cx, 19, cz, 3, 2, 3); forme(coneG, M(0xd8342c), cx, 20.9, cz, 4.2, 2, 4.2); solide(cx, cz, 12, 12);
    for (const a of [-1, 1]) for (const b of [-1, 1]) o.arbre(cx + a * 16, cz + b * 14);
  });
  quartier(0, -3, 'GRAND CHANTIER', '#b07a08', (cx, cz) => {
    sol(cx, cz, 0xa98a62);
    for (let y = 0; y < 4; y++) { bloc(16, .4, 12, M(0xb7b4ac), cx - 8, 3.4 * (y + 1), cz + 4, true); for (const a of [-7.5, 0, 7.5]) for (const b of [-5.5, 5.5]) bloc(.6, 3.4, .6, M(0x9a978f), cx - 8 + a, 3.4 * y + 1.7, cz + 4 + b, true); } solide(cx - 8, cz + 4, 16, 12);
    bloc(1.2, 24, 1.2, M(0xf2b705), cx + 12, 12, cz - 6, true); bloc(22, .8, .8, M(0xf2b705), cx + 5, 23.6, cz - 6, true); bloc(.1, 9, .1, M(0x222222), cx - 3, 18.8, cz - 6); bloc(2.4, 1.4, 2.4, M(0x777a80), cx - 3, 13.8, cz - 6, true); solide(cx + 12, cz - 6, 1.6, 1.6);
    for (let n = 0; n < 6; n++) forme(coneG, M(0xff6a13), cx - 16 + n * 6, .6, cz - 14, 1, 1.2, 1);
    for (const [x, z] of [[14, 12], [6, 15]]) { forme(coneG, M(0xc9a764), cx + x, 1.6, cz + z, 8, 3.2, 8, true); solide(cx + x, cz + z, 5, 5); }
  });
  quartier(1, -3, 'CHAMP SOLAIRE', '#146a8a', (cx, cz) => {
    sol(cx, cz, 0x8fae6a); const bleu = M(0x1c356b);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 1; b++) { const x = cx + a * 8, z = cz + b * 8 + 2; bloc(.2, 1.4, .2, M(0x8a93a0), x, .7, z); const q = bloc(6, .18, 3.6, bleu, x, 1.7, z, true); q.rotation.x = -.42; solide(x, z, 6, 2); }
  });

  // ---------- terrasse du restaurant ----------
  { const [cx, cz] = centre(-2, -1);
    for (const x of [-11, -4, 4, 11]) { forme(cylG, M(0xf2efe6), cx + x, .95, cz - 3, 2.2, .12, 2.2, true); forme(cylG, M(0x2b303b), cx + x, .5, cz - 3, .2, .9, .2); for (const d of [-1.7, 1.7]) bloc(.9, .9, .9, M(0xb8322a), cx + x + d, .5, cz - 3);
      forme(cylG, M(0x8a93a0), cx + x, 1.9, cz - 3, .1, 2, .1); forme(coneG, M(x % 2 ? 0xf2a20f : 0x1f8f55), cx + x, 3.1, cz - 3, 3.4, .8, 3.4, true); solide(cx + x, cz - 3, 2.2, 2.2); } }

  // ---------- pièces d'or cachées ----------
  const PIECES = [[60, 30], [-60, -30], [120, 90], [-120, 150], [30, 180], [-30, -180], [180, 30], [-180, -90], [150, -32], [150, 148], [-140, -150], [-136, 88],
    [-90, 133], [-30, 150], [30, 162], [90, 140], [-90, -133], [-30, -137], [30, -165], [90, -160], [235, 120], [-235, -150], [0, 235], [60, -235]];
  const orM = new T.MeshStandardMaterial({ color: 0xffc21a, metalness: .85, roughness: .25, emissive: 0x5a3c00 }), pieceG = new T.CylinderGeometry(1, 1, .22, 20).rotateX(Math.PI / 2);
  P.rp.pieces = P.rp.pieces || [];
  const pieces = PIECES.map(([x, z], i) => { const q = new T.Mesh(pieceG, orM); q.position.set(x, 1.5, z); q.visible = !P.rp.pieces.includes(i); S.add(q); return q; });

  // ---------- chiens ----------
  const chiens = [0, 3, 5, 9, 12, 14, 19, 22].map((n, i) => {
    const q = new T.Group(), m = M([0x9a6b3f, 0x2b2622, 0xe8e2d2, 0xc98a3a][i % 4]);
    piece3(q, sphG, m, 0, .55, 0, .42, .42, .95); piece3(q, sphG, m, 0, .85, .5, .36, .36, .42); piece3(q, cylG, m, 0, .82, -.5, .07, .45, .07).rotation.x = -.7;
    for (const a of [-1, 1]) for (const b of [-1, 1]) piece3(q, cylG, m, a * .13, .22, b * .3, .1, .45, .1);
    S.add(q); return { g: q, n };
  });

  // ---------- lumières de la nuit et neige ----------
  const halo = image2d(64, 64, g => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,235,170,1)'); d.addColorStop(.35, 'rgba(255,190,80,.45)'); d.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
  const points = (liste, m) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(liste, 3)); const q = new T.Points(geo, m); q.frustumCulled = false; S.add(q); return q; };
  const lueursM = new T.PointsMaterial({ map: halo, size: 4.5, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const lueurs = points(o.lampes.flatMap(([x, z]) => [x, 5.4, z]), lueursM);
  const ciel = []; for (let i = 0; i < 380; i++) { const a = alea() * 6.283, h = .15 + alea() * 1.4; ciel.push(Math.cos(a) * Math.cos(h) * 560, Math.sin(h) * 560, Math.sin(a) * Math.cos(h) * 560); }
  const etoilesM = new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false });
  const etoiles = points(ciel, etoilesM);
  const flocons = []; for (let i = 0; i < 900; i++) flocons.push(alea() * 70 - 35, alea() * 22, alea() * 70 - 35);
  const neige = points(flocons, new T.PointsMaterial({ color: 0xffffff, size: .3, transparent: true, opacity: .95, depthWrite: false }));
  neige.visible = false;
  function meteo(jour, neigeOui, x, z, dt) {
    lueurs.visible = jour < .6; lueursM.opacity = Math.min(1, (.6 - jour) * 2);
    etoiles.visible = jour < .35 && !neigeOui; etoilesM.opacity = (.35 - jour) * 3; etoiles.position.set(x, 0, z);
    neige.visible = neigeOui;
    o.blanchir(neigeOui);
    if (neigeOui) { const q = neige.geometry.attributes.position, a = q.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= 3.2 * dt; a[i] += Math.sin(a[i + 1] + i) * dt; if (a[i + 1] < 0) a[i + 1] += 22; } q.needsUpdate = true; neige.position.set(x, 0, z); }
  }

  // ---------- chaque image ----------
  function maj(dt, t, x, z, pietons, loin) {
    eauT.offset.y = t * .02; eauT.offset.x = Math.sin(t * .4) * .03;
    for (const q of tetes) { const vu = Math.hypot(q.g.position.x - x, q.g.position.z - z) < loin * 1.7; q.g.visible = vu; if (vu) q.g.rotation.x = Math.max(0, Math.sin(t * .6 + q.ph)) * q.ampl; }
    for (const c of chiens) { const m = pietons[c.n]; if (!m) continue; const p = m.g.position, a = m.g.rotation.y;
      c.g.visible = m.g.visible; if (!c.g.visible) continue; c.g.position.set(p.x - Math.sin(a) * 1.3 + Math.cos(a) * .6, .1 + Math.abs(Math.sin(t * 9 + c.n)) * .06, p.z - Math.cos(a) * 1.3 - Math.sin(a) * .6); c.g.rotation.y = a; }
    let prise = null;
    pieces.forEach((q, i) => {
      if (!q.visible) return; q.rotation.y = t * 3 + i;
      if (Math.hypot(q.position.x - x, q.position.z - z) < 4) { q.visible = false; P.rp.pieces.push(i); prise = { n: P.rp.pieces.length, total: PIECES.length }; }
    });
    return prise;
  }
  const especes = ['girafe', 'éléphant', 'zèbre', 'lion'];
  const animalProche = (x, z) => animaux.find(a => Math.hypot(a.x - x, a.z - z) < 18) || null;
  const points_de_vue = especes.map(n => animaux.find(a => a.espece === n)).map(a => ({ espece: a.espece, x: a.x + 3, z: Math.round((a.z - 30) / PAS) * PAS + 30 - 2 }));
  return { maj, meteo, animalProche, especes, vues: points_de_vue, pieces, PIECES };
};
