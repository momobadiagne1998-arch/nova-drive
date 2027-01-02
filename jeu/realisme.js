/* Outils de réalisme partagés : personnages, effets de choc, allègement des voitures. */
window.NovaReal = (function () {
  const T = THREE, TAU = Math.PI * 2;
  // fusionne plusieurs maillages de même matière en un seul
  function fondre(liste) {
    const pos = [], nor = [], uv = [];
    for (const [geo, matrice] of liste) {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(matrice);
      for (const [n, t] of [['position', pos], ['normal', nor], ['uv', uv]]) { const a = g.attributes[n]; if (a) for (let i = 0; i < a.array.length; i++) t.push(a.array[i]); }
      g.dispose();
    }
    const r = new T.BufferGeometry();
    r.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    if (uv.length === pos.length / 3 * 2) r.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return r;
  }
  const M = (x, y, z, sx, sy, sz, rx, ry, rz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx || 1, sy || 1, sz || 1));

  // --- personnages ---
  const tour = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 9);
  const membre = (r1, r2, L) => tour([[0, -L - .035], [r2 * .8, -L - .025], [r2 * 1.02, -L + .02], [(r1 + r2) * .5, -L * .6], [r1 * 1.04, -L * .3], [r1, -.04], [r1 * .75, .025], [0, .045]], 14);
  const boule = new T.SphereGeometry(1, 12, 10), cube = new T.BoxGeometry(1, 1, 1);
  let G = null;
  function formes() {
    if (G) return G;
    const torse = tour([[0, -.02], [.14, 0], [.135, .12], [.19, .3], [.235, .45], [.215, .53], [.13, .58], [.06, .6], [0, .6]], 18); torse.applyMatrix4(M(0, 0, 0, 1, 1, .66));
    const bassin = tour([[0, -.12], [.14, -.1], [.172, .02], [.15, .08], [0, .09]], 16); bassin.applyMatrix4(M(0, 0, 0, 1, 1, .72));
    const rond = new T.SphereGeometry(1, 20, 16);
    // tête ronde, un peu grande, comme les personnages 3D stylisés
    const tete = fondre([[rond, M(0, .215, 0, .138, .16, .142)], [rond, M(0, .165, .022, .108, .098, .108)], [membre(.055, .055, .1), M(0, .11, 0)],
      [rond, M(0, .185, .142, .019, .024, .022)], [rond, M(-.137, .2, 0, .02, .04, .03)], [rond, M(.137, .2, 0, .02, .04, .03)]]);
    const blancs = fondre([[rond, M(-.05, .228, .123, .033, .028, .018)], [rond, M(.05, .228, .123, .033, .028, .018)]]);
    const traits = fondre([[boule, M(-.049, .228, .14, .016, .019, .006)], [boule, M(.049, .228, .14, .016, .019, .006)], [cube, M(-.052, .275, .13, .05, .012, .016, 0, 0, .1)], [cube, M(.052, .275, .13, .05, .012, .016, 0, 0, -.1)]]);
    const bouche = fondre([[new T.TorusGeometry(.032, .006, 6, 12, Math.PI * .8), M(0, .155, .129, 1, 1, 1, .2, 0, Math.PI * 1.1)]]);
    const iris = fondre([[rond, M(-.049, .228, .139, .02, .023, .006)], [rond, M(.049, .228, .139, .02, .023, .006)]]);
    const reflets = fondre([[boule, M(-.043, .236, .147, .006, .006, .003)], [boule, M(.055, .236, .147, .006, .006, .003)]]);
    const col = fondre([[new T.TorusGeometry(.068, .016, 8, 18), M(0, .585, 0, 1, 1, .8, Math.PI / 2)]]);
    const sac = fondre([[rond, M(0, .33, -.17, .12, .16, .075)], [cube, M(-.11, .42, -.02, .035, .3, .22)], [cube, M(.11, .42, -.02, .035, .3, .22)]]);
    const lunettes = fondre([[new T.TorusGeometry(.035, .006, 6, 16), M(-.05, .228, .148)], [new T.TorusGeometry(.035, .006, 6, 16), M(.05, .228, .148)], [cube, M(0, .235, .15, .03, .007, .007)]]);
    const calotte = new T.SphereGeometry(1, 20, 12, 0, TAU, 0, Math.PI * .5);
    const court = fondre([[calotte, M(0, .25, -.012, .147, .146, .154, -.34)]]);
    const long_ = fondre([[calotte, M(0, .25, -.012, .156, .156, .164, -.34)], [rond, M(0, .13, -.085, .14, .17, .075)], [rond, M(-.125, .16, -.03, .045, .12, .06)], [rond, M(.125, .16, -.03, .045, .12, .06)]]);
    const afro = fondre([[rond, M(0, .325, -.045, .178, .145, .165)]]);
    const casquette = fondre([[calotte, M(0, .27, -.005, .15, .13, .158, -.22)], [rond, M(0, .285, .15, .095, .012, .085, .12)]]);
    const chaussure = fondre([[rond, M(0, -.425, .045, .072, .056, .128)]]);
    const semelle = fondre([[rond, M(0, -.462, .045, .078, .022, .136)]]);
    const main = fondre([[rond, M(0, -.315, 0, .042, .058, .048)], [rond, M(0, -.29, .04, .018, .03, .018)]]);
    const ceinture = fondre([[new T.CylinderGeometry(1, 1, 1, 20), M(0, .035, 0, .14, .035, .138)]]);
    G = { iris, reflets, col, sac, lunettes, torse, bassin, tete, blancs, traits, bouche, court, long_, afro, casquette, cuisse: fondre([[membre(.092, .071, .43), M(0, 0, 0)]]), tibia: membre(.069, .052, .41), bras: fondre([[membre(.064, .049, .3), M(0, 0, 0)], [rond, M(0, -.03, 0, .065, .072, .065)]]), avant: membre(.048, .038, .28), chaussure, semelle, main, ceinture };
    if (window.NovaFormes) Object.assign(G, window.NovaFormes(T));   // volumes modelés dans Blender
    return G;
  }
  const mats = new Map(), mat = c => { if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: .72, metalness: 0, emissive: c, emissiveIntensity: .07 })); return mats.get(c); };
  const PEAUX = [0x4a2a18, 0x6b4028, 0x8d5524, 0xc68642, 0xe0ac69], HAUTS = [0xc0392b, 0x1f618d, 0xd4a017, 0x148f77, 0x6c3483, 0xecf0f1, 0x2c3e50, 0xd35400];
  const BAS = [0x1b2436, 0x2e3a52, 0x4a4238, 0x23272e, 0x8a7a60], CHEVEUX = [0x0d0a09, 0x1c120c, 0x0d0a09, 0x3a2414];
  const HEROS = [
    { nom: 'Moussa', prix: 0, peau: 0x6b4028, haut: 0xff7a18, bas: 0x2e3a52, coiffe: 'court', cheveux: 0x0d0a09, chaussures: 0xffffff },
    { nom: 'Awa', prix: 800, peau: 0x4a2a18, haut: 0xd81b60, bas: 0x1b2436, coiffe: 'long_', cheveux: 0x0d0a09, chaussures: 0xffffff, manches: true },
    { nom: 'Ibrahima', prix: 1000, peau: 0x4a2a18, haut: 0x148f77, bas: 0x4a4238, coiffe: 'afro', cheveux: 0x0d0a09, chaussures: 0x15151a },
    { nom: 'Fatou', prix: 1200, peau: 0x8d5524, haut: 0xd4a017, bas: 0x6c3483, coiffe: 'afro', cheveux: 0x1c120c, chaussures: 0xc0392b, sac: true, manches: true },
    { nom: 'Cheikh', prix: 1500, peau: 0x6b4028, haut: 0xecf0f1, bas: 0xecf0f1, coiffe: 'court', cheveux: 0x0d0a09, chaussures: 0x6b4028, lunettes: true, manches: true },
    { nom: 'Mariama', prix: 2000, peau: 0x6b4028, haut: 0x1f618d, bas: 0x23272e, coiffe: 'casquette', cheveux: 0xc0392b, chaussures: 0xffffff, sac: true },
    { nom: 'Pilote Nova', prix: 3000, peau: 0x8d5524, haut: 0x20d6ff, bas: 0x12233f, coiffe: 'casquette', cheveux: 0x12233f, chaussures: 0x20d6ff, lunettes: true, manches: true },
    { nom: 'Champion', prix: 5000, peau: 0x4a2a18, haut: 0xe8b923, bas: 0x111114, coiffe: 'court', cheveux: 0x0d0a09, chaussures: 0xe8b923, lunettes: true, sac: true, manches: true }];
  function tenue(P) { const i = HEROS[P.perso] ? P.perso : 0; return Object.assign({}, HEROS[i], (P.tenues || {})[i]); }
  function personne(n, couleur, st) {
    const F = formes(), g = new T.Group(), peau = mat(st ? st.peau : PEAUX[(n * 3) % PEAUX.length]), haut = mat(st ? st.haut : couleur || HAUTS[n % HAUTS.length]), bas = mat(st ? st.bas : BAS[(n * 7) % BAS.length]), noir = mat(0x111114);
    const piece = (geo, m, p, x, y, z, ombre) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !!ombre; p.add(o); return o; };
    const art = (p, x, y) => { const a = new T.Group(); a.position.set(x, y, 0); p.add(a); return a; };
    const corps = art(g, 0, 0);
    piece(F.bassin, bas, corps, 0, .93); piece(F.torse, haut, corps, 0, .95, 0, true);
    piece(F.tete, peau, corps, 0, 1.47, 0, true); piece(F.blancs, mat(0xf7f4ee), corps, 0, 1.47); piece(F.traits, noir, corps, 0, 1.47); piece(F.bouche, mat(0x6e1f24), corps, 0, 1.47); piece(F.ceinture, mat(0x2a1a10), corps, 0, .95);
    const tetiere = art(corps, 0, 1.47);
    for (const o of corps.children.slice()) if (o !== tetiere && o.isMesh && o.position.y === 1.47) { o.position.y = 0; tetiere.add(o); }
    tetiere.scale.setScalar(1.16);
    piece(F.iris, mat([0x3b2413, 0x1d120b, 0x2b4a63][n % 5 === 2 ? 2 : n % 2]), tetiere); piece(F.reflets, mat(0xffffff), tetiere);
    if (st ? st.lunettes : n % 6 === 1) piece(F.lunettes, noir, tetiere);
    piece(F.col, mat(n % 2 ? 0xf5f5f5 : 0x20242c), corps, 0, .95);
    if (st ? st.sac : n % 4 === 2) piece(F.sac, mat(HAUTS[(n + 5) % HAUTS.length]), corps, 0, .95, 0, true);
    const coiffe = st ? F[st.coiffe] : n % 7 === 3 ? F.casquette : [F.court, F.afro, F.long_][n % 3];
    piece(coiffe, mat(st ? st.cheveux : coiffe === F.casquette ? HAUTS[(n + 2) % HAUTS.length] : CHEVEUX[n % CHEVEUX.length]), tetiere, 0, 0, 0, true);
    const cuisses = [], genoux = [], epaules = [], coudes = [];
    for (const c of [-1, 1]) {
      const h = art(corps, c * .095, .9); cuisses.push(h); piece(F.cuisse, bas, h, 0, 0, 0, true);
      const k = art(h, 0, -.43); genoux.push(k); piece(F.tibia, !st && n % 5 === 4 ? peau : bas, k, 0, 0, 0, true); piece(F.chaussure, mat(st ? st.chaussures : n % 4 ? HAUTS[(n + 4) % HAUTS.length] : 0x15151a), k); piece(F.semelle, mat(0xf2f2f2), k);
      const e = art(corps, c * .245, 1.43); epaules.push(e); e.rotation.z = c * .09; e.position.x = c * .232; piece(F.bras, haut, e);
      const u = art(e, 0, -.3); coudes.push(u); piece(F.avant, (st ? !st.manches : n % 2) ? peau : haut, u); piece(F.main, peau, u);
    }
    g.scale.setScalar(.96 + (n % 5) * .025);
    g.userData = { corps, cuisses, genoux, epaules, coudes };
    return g;
  }
  function marcher(g, p, force) {
    const u = g.userData, s = Math.sin(p) * force;
    for (let i = 0; i < 2; i++) {
      const k = i ? -1 : 1;
      u.cuisses[i].rotation.x = s * k * .8; u.genoux[i].rotation.x = Math.max(0, Math.sin(p + (i ? 0 : Math.PI) - 1.3)) * force * 1.3;
      u.epaules[i].rotation.x = -s * k * .7; u.epaules[i].rotation.z = (i ? 1 : -1) * .09; u.coudes[i].rotation.x = -.15 - force * .35;
    }
    u.corps.position.y = Math.abs(Math.cos(p)) * force * .035;
  }
  function acclamer(g, t) {
    const u = g.userData;
    for (let i = 0; i < 2; i++) { const c = i ? 1 : -1; u.epaules[i].rotation.z = c * (2.55 + Math.sin(t * 7 + g.position.x) * .25); u.coudes[i].rotation.x = -.4 - Math.sin(t * 9 + i) * .25; }
    u.corps.position.y = Math.max(0, Math.sin(t * 5 + g.position.x * 2)) * .12;
  }
  // silhouette figée en quelques formes, pour les foules (rendu groupé)
  function foule() {
    const F = formes(), bas = [], haut = [], peau = [], noir = [], bras = [], mainG = [];
    haut.push([F.torse, M(0, .95, 0)]); peau.push([F.tete, M(0, 1.47, 0)]); noir.push([F.court, M(0, 1.47, 0)], [F.traits, M(0, 1.47, 0)]); bas.push([F.bassin, M(0, .93, 0)]);
    for (const c of [-1, 1]) { bas.push([F.cuisse, M(c * .095, .9, 0)], [F.tibia, M(c * .095, .47, 0)]); noir.push([F.chaussure, M(c * .095, .47, 0)]); }
    bras.push([F.bras, M(0, 0, 0)], [F.avant, M(0, -.3, 0)]); mainG.push([F.main, M(0, -.3, 0)]);
    return { bas: fondre(bas), haut: fondre(haut), peau: fondre(peau), noir: fondre(noir), bras: fondre(bras), main: fondre(mainG) };
  }

  // --- voiture : copie allégée, une seule forme par matière (roues fixes) ---
  function allege(g) {
    g.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(g.matrixWorld).invert(), lots = new Map();
    // les matières d'aspect identique sont réunies : beaucoup moins d'appels de dessin pour le téléphone
    const vues = new Map(), pareil = m => { if (m.map || m.emissiveMap) return m; const k = [m.type, m.color && m.color.getHex(), m.emissive && m.emissive.getHex(), m.metalness, m.roughness, m.clearcoat, m.opacity, m.transparent, m.side].join(); if (!vues.has(k)) vues.set(k, m); return vues.get(k); };
    g.traverseVisible(o => { if (!o.isMesh) return; const m = pareil(o.material); if (!lots.has(m)) lots.set(m, []); lots.get(m).push([o.geometry, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)]); });
    const r = new T.Group();
    for (const [m, liste] of lots) { const o = new T.Mesh(fondre(liste), m); o.castShadow = !m.transparent; r.add(o); }
    r.scale.copy(g.scale); return r;
  }

  // --- chocs : débris, étincelles, fumée, secousses ---
  let tache = null;
  function rond() {
    if (tache) return tache;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const x = 20 + (i * 29) % 26, y = 20 + (i * 17) % 26, d = g.createRadialGradient(x, y, 0, x, y, 20); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
    return tache = new T.CanvasTexture(c);
  }
  function effets(scene) {
    const morceaux = [], nuages = [];
    const eclatG = new T.TetrahedronGeometry(.16), bandeG = new T.BoxGeometry(1.5, .22, .28), capotG = new T.BoxGeometry(1.4, .06, 1), pneuG = new T.CylinderGeometry(.45, .45, .34, 16).rotateZ(Math.PI / 2);
    const etinM = new T.MeshBasicMaterial({ color: 0xffd35a }), verre = new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: .8 }), noir = mat(0x15161a), etinG = new T.BoxGeometry(.05, .05, .45);
    const peints = new Map();
    let force = 0;
    for (let i = 0; i < 46; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: rond(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); nuages.push({ s, vie: 0 }); }
    let in_ = 0;
    function nuage(x, y, z, teinte, taille, monte, duree) {
      const n = nuages[in_++ % nuages.length]; n.vie = n.duree = duree || 1.4; n.monte = monte; n.taille = taille;
      n.s.visible = true; n.s.material.color.set(teinte); n.s.position.set(x + (Math.random() - .5) * .6, y, z + (Math.random() - .5) * .6); n.s.material.rotation = Math.random() * TAU;
    }
    function lancer(geo, m, x, y, z, vx, vy, vz, sol, duree, etin) {
      if (morceaux.length > 110) scene.remove(morceaux.shift().o);
      const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); scene.add(o);
      morceaux.push({ o, vx, vy, vz, sol, vie: duree, etin, rx: (Math.random() - .5) * 14, rz: (Math.random() - .5) * 14 });
    }
    const al = a => (Math.random() - .5) * a;
    return {
      // p : position, v : vitesse de la voiture, f : violence (0..30), c : couleur de carrosserie, sol : hauteur du sol
      choc(p, v, f, c, sol, pieces) {
        if (!peints.has(c)) peints.set(c, new T.MeshPhongMaterial({ color: c, shininess: 90 }));
        const peint = peints.get(c), y = p.y + .7;
        force = Math.min(1.4, force + f / 22);
        if (navigator.vibrate) try { navigator.vibrate(Math.min(220, 30 + f * 8)); } catch (e) { }
        for (let i = 0; i < 6 + f; i++) lancer(etinG, etinM, p.x + al(1.5), y - .3, p.z + al(1.5), v.x * .5 + al(14), 2 + Math.random() * 7, v.z * .5 + al(14), sol, .5, true);
        for (let i = 0; i < f * .9; i++) lancer(eclatG, i % 3 ? peint : verre, p.x + al(2), y + al(.6), p.z + al(2), v.x * .6 + al(9), 3 + Math.random() * 6, v.z * .6 + al(9), sol, 2.5 + Math.random());
        for (let i = 0; i < 4; i++) nuage(p.x, y, p.z, 0xb9ad9c, 1.6, 1, .8);
        if (pieces || f > 14) lancer(bandeG, f % 2 > 1 ? noir : peint, p.x, y, p.z, v.x * .7 + al(8), 5, v.z * .7 + al(8), sol, 4);
      },
      // destruction : roues, capot et pare-chocs s'envolent
      explosion(p, v, c, sol) {
        this.choc(p, v, 26, c, sol, true);
        const peint = peints.get(c);
        for (let i = 0; i < 4; i++) lancer(pneuG, noir, p.x + (i % 2 ? 1 : -1), p.y + .6, p.z + (i < 2 ? 1.4 : -1.4), v.x * .5 + (i % 2 ? 1 : -1) * (4 + Math.random() * 5), 5 + Math.random() * 6, v.z * .5 + al(10), sol, 6);
        lancer(capotG, peint, p.x, p.y + 1.3, p.z + 1, v.x * .4 + al(5), 11, v.z * .4 + al(5), sol, 6);
        for (let i = 0; i < 12; i++) nuage(p.x, p.y + .8, p.z, i % 3 ? 0x2a2a2e : 0xff8a2a, 2.6, 2.5, 1.8);
      },
      eclaboussure(p) { for (let i = 0; i < 26; i++) nuage(p.x + al(5), p.y + Math.random() * 3, p.z + al(5), 0xffffff, 3, 3 + Math.random() * 5, 1.6); force = 1; },
      fumee(p, noire) { nuage(p.x, p.y + 1, p.z, noire ? 0x222226 : 0xaab0b8, 1.1, 2.2, 1.3); },
      poussiere(p) { nuage(p.x, p.y + .2, p.z, 0xd8d8d8, .9, .8, .7); },
      raz() { morceaux.splice(0).forEach(m => scene.remove(m.o)); nuages.forEach(n => { n.vie = 0; n.s.visible = false; }); force = 0; },
      maj(dt, camera) {
        for (let i = morceaux.length - 1; i >= 0; i--) {
          const m = morceaux[i]; m.vie -= dt;
          if (m.vie <= 0) { scene.remove(m.o); morceaux.splice(i, 1); continue; }
          m.vy -= 22 * dt; m.o.position.x += m.vx * dt; m.o.position.y += m.vy * dt; m.o.position.z += m.vz * dt;
          if (m.etin) m.o.lookAt(m.o.position.x + m.vx, m.o.position.y + m.vy, m.o.position.z + m.vz); else { m.o.rotation.x += m.rx * dt; m.o.rotation.z += m.rz * dt; }
          if (m.o.position.y < m.sol + .1 && m.vy < 0) { m.o.position.y = m.sol + .1; m.vy *= -.35; m.vx *= .7; m.vz *= .7; m.rx *= .6; m.rz *= .6; }
        }
        for (const n of nuages) {
          if (n.vie <= 0) continue;
          n.vie -= dt; if (n.vie <= 0) { n.s.visible = false; continue; }
          const a = 1 - n.vie / n.duree; n.s.position.y += n.monte * dt; n.s.scale.setScalar(n.taille * (.6 + a * 2)); n.s.material.opacity = (1 - a) * .75;
        }
        if (force > .01 && camera) { camera.position.x += al(force * .7); camera.position.y += al(force * .55); camera.rotation.z += al(force * .03); }
        force *= Math.exp(-5 * dt);
      }
    };
  }
  return { fondre, M, HEROS, tenue, personne, marcher, acclamer, foule, allege, effets };
})();
