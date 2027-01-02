/* Mode RP : ville libre, conduite, marche, circulation, piétons, métiers.
   Reçoit les outils du jeu principal dans "j". */
window.NovaRP = function (j) {
  const T = THREE, $ = j.$, P = j.P, TAU = Math.PI * 2;
  P.rp = Object.assign({ essence: 100, x: 34, z: 0, cap: Math.PI / 2, missions: 0, degats: 0 }, P.rp);
  const PAS = 60, N = 3, BORD = N * PAS, ROUTE = 7;        // rues à x ou z = -180, -120 … 180
  const S = new T.Scene(), C = new T.PerspectiveCamera(65, 1, .3, 1300);
  S.background = new T.Color(); S.fog = new T.Fog(0, 90, 330);
  const hemi = new T.HemisphereLight(0xffffff, 0x445533, .7), soleil = new T.DirectionalLight(0xffffff, .7);
  S.add(hemi, soleil, soleil.target);
  soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.bias = -.0006;
  Object.assign(soleil.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 10, far: 260 });
  const ciel = { haut: { value: new T.Color() }, bas: { value: S.fog.color } };
  const dome = new T.Mesh(new T.SphereGeometry(600, 24, 12), new T.ShaderMaterial({ side: T.BackSide, fog: false, uniforms: ciel,
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 haut;uniform vec3 bas;varying float h;void main(){gl_FragColor=vec4(mix(bas,haut,pow(clamp(h*1.6,0.,1.),.7)),1.);}' }));
  S.add(dome);
  function image2d(w, h, dessin) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  let graine = 7; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const grain = (base, taches, n) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = taches[i % taches.length]; g.fillRect(alea() * w, alea() * h, 2, 2); } };
  const texte = (t, rx, ry) => { t.repeat.set(rx, ry); return t; };
  const nuage = new T.SpriteMaterial({ map: image2d(256, 128, g => { for (let i = 0; i < 14; i++) { const x = 50 + alea() * 156, y = 50 + alea() * 36, r = 20 + alea() * 24, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } }), fog: false, depthWrite: false, transparent: true });
  const nuages = new T.Group(); S.add(nuages);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, n = new T.Sprite(nuage); n.position.set(Math.cos(a) * 420, 90 + alea() * 120, Math.sin(a) * 420); n.scale.set(150 + alea() * 90, 60, 1); nuages.add(n); }
  const mat = c => new T.MeshLambertMaterial({ color: c });
  const plat = c => new T.MeshBasicMaterial({ color: c });
  const boiteG = new T.BoxGeometry(1, 1, 1);
  const decor = new T.Group();                              // tout ce qui ne bouge pas, fusionné ensuite
  function boite(w, h, l, m, x, y, z, p) { const o = new T.Mesh(boiteG, m); o.scale.set(w, h, l); o.position.set(x, y, z); (p || S).add(o); return o; }
  function pose(geo, m, x, y, z, ombre) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = !!ombre; o.receiveShadow = true; decor.add(o); return o; }
  function bloc(w, h, l, m, x, y, z, ombre) { const o = pose(boiteG, m, x, y, z, ombre); o.scale.set(w, h, l); return o; }
  const murs = [];                                           // obstacles [x, z, demi-largeur, demi-longueur]
  const solide = (x, z, w, l) => murs.push([x, z, w / 2, l / 2]);
  const hauts = [];                                          // obstacles en vol [x, z, demi-largeur, demi-longueur, hauteur]

  // sol, rues, trottoirs et passages piétons
  const herbe = new T.MeshLambertMaterial({ map: texte(image2d(128, 128, grain('#5d9446', ['#54883f', '#69a351', '#4f803a'], 900)), 90, 90) });
  const asphalte = new T.MeshLambertMaterial({ map: texte(image2d(256, 256, g => { grain('#3b3e45', ['#35383f', '#44474f', '#32353c', '#4c5057'], 5200)(g, 256, 256);
    for (const x of [62, 194]) { const d = g.createLinearGradient(x - 26, 0, x + 26, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(.5, 'rgba(0,0,0,.16)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - 26, 0, 52, 256); }
    g.strokeStyle = 'rgba(10,10,12,.45)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { let x = alea() * 256, y = alea() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += alea() * 22 - 11; y += alea() * 22 - 4; g.lineTo(x, y); } g.stroke(); } }), 1, 4) });
  const dalles = new T.MeshLambertMaterial({ map: texte(image2d(128, 128, (g) => { grain('#b3b1ac', ['#a5a39e', '#c0beb9'], 500)(g, 128, 128); g.strokeStyle = '#86847f'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 32) { g.strokeRect(i, -2, 0, 132); g.strokeRect(-2, i, 132, 0); } }), 10, 10) });
  const bordure = mat(0xd9d6cf), trottoir = mat(0x8d929e), ligne = plat(0xe8d36a), blanc = plat(0xe9e9e4);
  bloc(900, .2, 900, herbe, 0, -.2, 0);
  for (let i = -N; i <= N; i++) for (let u = -BORD; u < BORD; u += PAS) {
    bloc(ROUTE * 2, .04, PAS, asphalte, i * PAS, 0, u + PAS / 2); bloc(PAS, .05, ROUTE * 2, asphalte, u + PAS / 2, 0, i * PAS);
  }
  for (let i = -N; i <= N; i++) {
    for (let u = -BORD + 16; u < BORD - 12; u += 7) {
      if (Math.abs(((u % PAS) + PAS) % PAS - PAS / 2) > PAS / 2 - 14) continue;
      bloc(.22, .02, 3, ligne, i * PAS, .04, u); bloc(3, .02, .22, ligne, u, .045, i * PAS);
    }
    for (let k = -N; k <= N; k++) for (let b = -5; b <= 5; b += 2) for (const c of [-9, 9]) {
      if (Math.abs(k * PAS + c) <= BORD) { bloc(1, .02, 2.6, blanc, i * PAS + b, .05, k * PAS + c); bloc(2.6, .02, 1, blanc, k * PAS + c, .055, i * PAS + b); }
    }
  }
  // façades : quatre baies et quatre étages par image, avec ombres, appuis et traces du temps
  const salir = (g, n) => { for (let i = 0; i < n; i++) { const x = alea() * 256, y = alea() * 256, l = 20 + alea() * 60, d = g.createLinearGradient(0, y, 0, y + l); d.addColorStop(0, 'rgba(40,30,20,.12)'); d.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = d; g.fillRect(x, y, 2 + alea() * 6, l); } };
  function vitre(g, x, y, l, h) {
    const d = g.createLinearGradient(x, y, x + l, y + h); d.addColorStop(0, '#9fc1dc'); d.addColorStop(.38, '#4a6784'); d.addColorStop(.4, '#22364f'); d.addColorStop(1, '#152437');
    g.fillStyle = d; g.fillRect(x, y, l, h);
    if (alea() < .4) { g.fillStyle = 'rgba(235,225,200,.55)'; g.fillRect(x, y, l, h * (.2 + alea() * .4)); }
  }
  function facade(genre, fond, cadre) {
    const allumees = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) if (alea() < .4) allumees.push([k, r, alea() < .7 ? '#ffcf78' : '#cfe6ff']);
    const jour = image2d(256, 256, g => {
      if (genre === 'verre') {
        const d = g.createLinearGradient(0, 0, 256, 256); d.addColorStop(0, fond); d.addColorStop(.5, cadre); d.addColorStop(1, fond); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(' + (alea() < .5 ? '255,255,255,' : '0,10,30,') + alea() * .16 + ')'; g.fillRect(k * 64, r * 64, 64, 52); }
        for (let r = 0; r < 4; r++) { g.fillStyle = 'rgba(10,18,30,.55)'; g.fillRect(0, r * 64 + 52, 256, 12); g.fillStyle = '#c9d2dc'; g.fillRect(0, r * 64 + 51, 256, 2); }
        for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? 'rgba(200,210,220,.45)' : '#c9d2dc'; g.fillRect(k * 32, 0, 2, 256); }
        return;
      }
      grain(fond, ['rgba(0,0,0,.07)', 'rgba(255,255,255,.07)'], 2600)(g, 256, 256);
      if (genre === 'brique') for (let y = 0; y < 256; y += 8) { g.fillStyle = 'rgba(235,225,205,.35)'; g.fillRect(0, y, 256, 1); for (let x = (y / 8 % 2) * 9; x < 256; x += 18) { g.fillRect(x, y, 1, 8); if (alea() < .3) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 1, y + 1, 16, 7); g.fillStyle = 'rgba(235,225,205,.35)'; } } }
      salir(g, 26);
      for (let r = 0; r < 4; r++) {
        g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, r * 64 + 60, 256, 4); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, r * 64 + 58, 256, 2);
        for (let k = 0; k < 4; k++) {
          const x = k * 64 + 16, y = r * 64 + 10;
          g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 4, y - 5, 40, 46);       // embrasure
          g.fillStyle = cadre; g.fillRect(x - 3, y - 2, 38, 42); vitre(g, x, y + 1, 32, 36);
          g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y + 1, 32, 4); g.fillStyle = cadre; g.fillRect(x + 15, y, 2, 38); g.fillRect(x, y + 13, 32, 2);
          g.fillStyle = '#e9e4da'; g.fillRect(x - 6, y + 40, 44, 4); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 5, y + 44, 42, 3);
          if (genre === 'crepi' && (k + r) % 3 === 0) { g.fillStyle = cadre === '#f4f1ea' ? '#4d7a6a' : '#8a5a3c'; for (const sx of [x - 11, x + 36]) { g.fillRect(sx, y - 2, 8, 42); g.fillStyle = 'rgba(0,0,0,.25)'; for (let q = y; q < y + 38; q += 5) g.fillRect(sx, q, 8, 1); g.fillStyle = cadre === '#f4f1ea' ? '#4d7a6a' : '#8a5a3c'; } }
        }
      }
    });
    const lum = image2d(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (const [k, r, c] of allumees) { g.fillStyle = c; if (genre === 'verre') g.fillRect(k * 64 + 3, r * 64 + 6, 58, 42); else g.fillRect(k * 64 + 16, r * 64 + 11, 32, 36); } });
    const o = { map: jour, emissive: 0xffffff, emissiveMap: lum, emissiveIntensity: 0 };
    return genre === 'verre' ? new T.MeshStandardMaterial(Object.assign(o, { metalness: .75, roughness: .14, envMap: j.env })) : new T.MeshLambertMaterial(o);
  }
  const tours = [['#6f93b5', '#b7d3ea'], ['#3f6f72', '#93c4bd'], ['#59606e', '#aab3c2']].map(f => facade('verre', f[0], f[1]));
  const maisons = [facade('crepi', '#d9c4a0', '#f4f1ea'), facade('brique', '#9c5540', '#e9dcc9'), facade('crepi', '#e8e2d6', '#6b5648'), facade('crepi', '#c98f6a', '#f4f1ea'), facade('brique', '#7d6a5a', '#efe8da')];
  const facades = [...tours, ...maisons];
  const toit = mat(0x4b4f59), clim = mat(0xaab0ba), pierre = mat(0xd8d2c6), metal = mat(0x39404c);
  const vitrine = new T.MeshStandardMaterial({ color: 0x35506e, metalness: .9, roughness: .08, envMap: j.env });
  const stores = [0xb8322a, 0x1f6a50, 0x23489c, 0xc98a1a].map(mat);
  const garde = new T.MeshLambertMaterial({ map: image2d(64, 64, g => { g.fillStyle = '#20242c'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 58, 64, 6); for (let x = 2; x < 64; x += 10) g.fillRect(x, 0, 3, 64); }), alphaTest: .5, side: T.DoubleSide });
  const gardeG = new T.PlaneGeometry(1, 1), cuveG = new T.CylinderGeometry(1, 1, 1, 14);
  const BOUTIQUES = ['BOULANGERIE', 'PHARMACIE', 'CAFÉ TÉRANGA', 'ALIMENTATION', 'COIFFURE', 'MODE & STYLE', 'TÉLÉPHONIE', 'LIBRAIRIE'];
  const enseignes = BOUTIQUES.map((n, i) => new T.MeshBasicMaterial({ map: image2d(256, 40, g => { g.fillStyle = ['#7a1f1a', '#0d5c3a', '#1d2f5e', '#5a3a10'][i % 4]; g.fillRect(0, 0, 256, 40); g.fillStyle = '#f6edd8'; g.font = 'bold 22px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 21, 244); }) }));
  const enseigneG = new T.PlaneGeometry(1, 1);
  function corps(x, z, w, l, y0, y1, m) {
    const geo = boiteG.clone(), uv = geo.attributes.uv, h = y1 - y0;
    [l, l, w, w, w, w].forEach((larg, f) => { for (let v = f * 4; v < f * 4 + 4; v++) uv.setXY(v, uv.getX(v) * Math.max(1, Math.round(larg / 3.4)) / 4, uv.getY(v) * Math.max(1, Math.round(h / 3.2)) / 4); });
    const o = pose(geo, m, x, y0 + h / 2, z, true); o.scale.set(w, h, l);
  }
  function corniche(x, z, w, l, y, m, d, e) { bloc(w + d, e, l + d, m, x, y, z, true); }
  let boutique = 0;
  // éléments modelés dans Blender : fenêtres en relief, auvents, balcons, équipements de toit
  const EL = window.NovaElements(T), toile = [0xb8322a, 0x1f6a50, 0x23489c, 0xc98a1a].map(c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }));
  const cadres = [0xf4f1ea, 0xe9dcc9, 0x6b5648, 0xf4f1ea, 0xefe8da].map(mat);
  function element(nom, m, x, y, z, ry, sx, sy, sz, ombre) { const o = pose(EL[nom], m, x, y, z, ombre); o.rotation.y = ry || 0; o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
  const cotes = (x, z, w, l) => [[x, z + l / 2, 0, w, 1, 0], [x, z - l / 2, Math.PI, w, -1, 0], [x + w / 2, z, Math.PI / 2, l, 0, -1], [x - w / 2, z, -Math.PI / 2, l, 0, 1]];
  function fenetres(x, z, w, l, h, m) {
    if (P.qualite === 0) return;                      // téléphones modestes : la façade peinte suffit
    const H = h - 4, ny = Math.max(1, Math.round(H / 3.2)), eh = H / ny;
    for (const [cx, cz, ry, larg, tx, tz] of cotes(x, z, w, l)) {
      const nx = Math.max(1, Math.round(larg / 3.4)), el = larg / nx;
      for (let r = 0; r < Math.min(ny, 3); r++) for (let c = 0; c < nx; c++) {
        const a = -larg / 2 + (c + .5) * el;
        element('fenetre', m, cx + tx * a, 4 + (r + .5625) * eh, cz + tz * a, ry, el * .52, eh * .58, 1);
      }
    }
  }
  function immeuble(x, z, w, h, l, k) {
    const tourVerre = h > 22 && k % 2 === 0;
    // rez-de-chaussée : vitrines, piliers, porte et enseigne sur les quatre côtés
    bloc(w - .5, 3.4, l - .5, vitrine, x, 1.7, z, true);
    for (let a = -w / 2 + .3; a <= w / 2; a += (w - .6) / 4) for (const c of [-1, 1]) bloc(.5, 3.4, .5, tourVerre ? metal : pierre, x + a, 1.7, z + c * (l / 2 - .1), true);
    for (let a = -l / 2 + .3; a <= l / 2; a += (l - .6) / 4) for (const c of [-1, 1]) bloc(.5, 3.4, .5, tourVerre ? metal : pierre, x + c * (w / 2 - .1), 1.7, z + a, true);
    for (const [dx, dz, ry, larg] of [[0, l / 2, 0, w], [0, -l / 2, Math.PI, w], [w / 2, 0, Math.PI / 2, l], [-w / 2, 0, -Math.PI / 2, l]]) {
      const n = enseignes[boutique++ % enseignes.length], o = pose(enseigneG, n, x + dx * 1.02 + Math.sin(ry) * .12, 3.15, z + dz * 1.02 + Math.cos(ry) * .12);
      o.scale.set(Math.min(larg - 3, 8), .9, 1); o.rotation.y = ry;
      const p = pose(boiteG, metal, x + dx + Math.sin(ry) * .02, 1.25, z + dz + Math.cos(ry) * .02); p.scale.set(Math.abs(Math.cos(ry)) * 1.6 + .08, 2.5, Math.abs(Math.sin(ry)) * 1.6 + .08);
    }
    corniche(x, z, w, l, 3.75, tourVerre ? metal : pierre, .7, .45);
    if (!tourVerre && k % 3 !== 1) for (const [cx, cz, ry, larg, tx, tz] of cotes(x, z, w, l)) for (const a of [-.27, .27])
      element('auvent', toile[(k + (a > 0 ? 1 : 0)) % 4], cx + tx * a * larg + Math.sin(ry) * .05, 2.75, cz + tz * a * larg + Math.cos(ry) * .05, ry, Math.min(larg * .34, 5.5), 1, 1, true);
    if (tourVerre) {
      const m = tours[k % 3], h1 = 4 + (h - 4) * .7;
      corps(x, z, w, l, 4, h1, m); corniche(x, z, w, l, h1, metal, .4, .35);
      corps(x, z, w * .74, l * .74, h1, h * 1.25, m); corniche(x, z, w * .74, l * .74, h * 1.25, metal, .4, .5);
      for (const c of [-1, 1]) for (const d of [-1, 1]) bloc(.28, h1 - 4, .28, pierre, x + c * w / 2, 4 + (h1 - 4) / 2, z + d * l / 2);
      bloc(.14, 7, .14, metal, x, h * 1.25 + 3.5, z); bloc(w * .25, 1.2, l * .25, clim, x - w * .15, h * 1.25 + .8, z + l * .12, true);
    } else {
      const m = maisons[k % 5];
      corps(x, z, w, l, 4, h, m);
      corniche(x, z, w, l, h, pierre, .9, .4); corniche(x, z, w, l, h + .55, m === maisons[1] || m === maisons[4] ? pierre : toit, .1, .7);
      for (const c of [-1, 1]) for (const d of [-1, 1]) bloc(.6, h - 4, .6, pierre, x + c * (w / 2 - .15), 4 + (h - 4) / 2, z + d * (l / 2 - .15));
      fenetres(x, z, w, l, h, cadres[k % 5]);
      // balcons avec garde-corps
      if (k % 5 !== 1) for (let y = 7.1; y < h - 2; y += 3.2) for (const c of [-1, 1]) for (const a of k % 2 ? [-.25, .25] : [0]) {
        const lb = k % 2 ? w * .28 : w * .55, bx = x + a * w, bz = z + c * (l / 2 + .55);
        bloc(lb, .16, 1.1, pierre, bx, y, bz, true);
        if (y < 15 && P.qualite !== 0) element('balcon', metal, bx, y, bz, c > 0 ? 0 : Math.PI, lb);
        else {
          const g = pose(gardeG, garde, bx, y + .6, bz + c * .52); g.scale.set(lb, 1, 1);
          for (const s2 of [-1, 1]) { const q = pose(gardeG, garde, bx + s2 * lb / 2, y + .6, bz); q.scale.set(1.04, 1, 1); q.rotation.y = Math.PI / 2; }
        }
      }
      // toit : climatiseurs, réservoir, antenne
      for (let i = 0; i < 3; i++) element('clim', clim, x - w * .3 + i * 2.1, h + .85, z + l * .2, 0, 1, 1, 1, true);
      element('parabole', pierre, x - w * .05, h + .85, z - l * .3, k * 1.7);
      element('cuve', k % 2 ? clim : metal, x + w * .25, h + .85, z - l * .2, 0, 1.25, 1.25, 1.25, true);
      bloc(.1, 3.4, .1, metal, x - w * .3, h + 2.6, z - l * .3); bloc(1.2, .08, .08, metal, x - w * .3, h + 4, z - l * .3);
    }
    solide(x, z, w, l); hauts.push([x, z, w / 2, l / 2, tourVerre ? h * 1.25 + 1 : h + 1]);
  }
  function enseigne(texte, couleur, x, y, z, ry) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = couleur; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#fff'; g.font = 'bold 54px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, 256, 50);
    const m = new T.Mesh(new T.PlaneGeometry(14, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry || 0; S.add(m);
  }
  const tronc = new T.MeshLambertMaterial({ map: image2d(64, 128, grain('#6b4e34', ['#543d28', '#80603f', '#45321f'], 700)) });
  const feuillage = image2d(256, 256, g => { for (let i = 0; i < 950; i++) { const q = i % 11, qa = q * 2.4, qr = q ? 40 + (q % 3) * 24 : 0, a = alea() * TAU, r = Math.sqrt(alea()) * 34, x = 128 + Math.cos(qa) * qr + Math.cos(a) * r, y = 128 + Math.sin(qa) * qr * .9 + Math.sin(a) * r; g.fillStyle = 'hsl(' + (88 + alea() * 40) + ',' + (38 + alea() * 25) + '%,' + (19 + alea() * 22 + (128 - y) * .06) + '%)'; g.beginPath(); g.ellipse(x, y, 7, 3.5, alea() * 3, 0, TAU); g.fill(); } });
  const palme = image2d(64, 256, g => { g.strokeStyle = '#4c7a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 256); g.lineTo(32, 6); g.stroke(); for (let y = 8; y < 250; y += 7) for (const c of [-1, 1]) { g.strokeStyle = 'hsl(' + (90 + alea() * 25) + ',48%,' + (24 + alea() * 16) + '%)'; g.lineWidth = 5; g.beginPath(); g.moveTo(32, y + 14); g.quadraticCurveTo(32 + c * 18, y + 6, 32 + c * (8 + Math.sin(y / 256 * 3.1) * 23), y); g.stroke(); } });
  const feuilleM = new T.MeshLambertMaterial({ map: feuillage, alphaTest: .45, side: T.DoubleSide }), palmeM = new T.MeshLambertMaterial({ map: palme, alphaTest: .4, side: T.DoubleSide });
  const ombres = new Map([feuilleM, palmeM].map(m => [m, new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: m.map, alphaTest: m.alphaTest, side: T.DoubleSide })]));
  const futG = new T.CylinderGeometry(.16, .32, 3.4, 9), planG = new T.PlaneGeometry(1, 1), hautG = new T.CylinderGeometry(.17, .3, 7, 9);
  const palmeG = new T.PlaneGeometry(1.5, 4.4, 1, 6).translate(0, 2.2, 0);
  { const q = palmeG.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setZ(i, -y * y * .11); } palmeG.rotateX(Math.PI * .36); palmeG.computeVertexNormals(); }
  let nb = 0;
  function arbre(x, z) {
    if (nb++ % 4 === 3) {                                    // palmier
      pose(hautG, tronc, x, 3.5, z, true);
      for (let i = 0; i < 9; i++) { const o = pose(palmeG, palmeM, x, 6.9, z, true); o.rotation.y = i / 9 * TAU + alea(); o.scale.setScalar(.8 + alea() * .3); }
    } else {
      pose(futG, tronc, x, 1.7, z, true);
      const s = 3.8 + alea() * 1.2;
      for (let i = 0; i < 4; i++) { const o = pose(planG, feuilleM, x + Math.cos(i * 1.7) * .5, 4.3 + Math.sin(i * 2.3) * .5, z + Math.sin(i * 1.7) * .5, true); o.scale.set(s, s, 1); o.rotation.y = i * Math.PI / 4; }
    }
    solide(x, z, .8, .8);
  }
  const lampes = [];
  const mobilier = mat(0x2b303b), lampe = plat(0x777777), bois = mat(0x9a6b3f);
  function lampadaire(x, z) { bloc(.18, 5.6, .18, mobilier, x, 2.8, z, true); bloc(.9, .14, .3, mobilier, x, 5.6, z); bloc(.6, .16, .26, lampe, x, 5.48, z); solide(x, z, .3, .3); lampes.push([x, z]); }
  function banc(x, z) { bloc(2.2, .14, .6, bois, x, .65, z, true); bloc(2.2, .6, .12, bois, x, 1.05, z - .3); for (const d of [-.9, .9]) bloc(.14, .6, .5, mobilier, x + d, .35, z); }

  // lieux : [case i, case j] ; la case couvre [i*PAS, (i+1)*PAS]
  const LIEUX = [
    { id: 'station', nom: 'Station-service', i: 0, j: 0, couleur: '#e23b3b' },
    { id: 'concession', nom: 'Concession', i: -1, j: 0, couleur: '#1f6feb' },
    { id: 'garage', nom: 'Mon garage', i: -1, j: -1, couleur: '#8a3ffc' },
    { id: 'maison', nom: 'Mon appartement', i: 0, j: -1, couleur: '#0f9d76' },
    { id: 'travail', nom: 'Agence des métiers', i: 1, j: 0, couleur: '#d98200' },
    { id: 'meet', nom: 'Rassemblement', i: 0, j: 1, couleur: '#d6249f' },
    { id: 'rue', nom: 'Course de rue', i: -1, j: 1, couleur: '#ff6a00' },
    { id: 'hopital', nom: 'Hôpital', i: 1, j: 1, couleur: '#d4343f' },
    { id: 'police', nom: 'Commissariat', i: 1, j: -1, couleur: '#1d3f8f' },
    { id: 'hotel', nom: 'Hôtel Nova', i: -2, j: 0, couleur: '#7a2f9e' },
    { id: 'resto', nom: 'Restaurant Téranga', i: -2, j: -1, couleur: '#b8451f' },
    { id: 'immo', nom: 'Agence immobilière', i: 0, j: -2, couleur: '#0f7f8f' },
    { id: 'safari', nom: 'Safari Savane', i: 2, j: 0, couleur: '#8a6a12', zone: true },
    { id: 'plage', nom: 'Plage de Nova', i: -3, j: 0, couleur: '#0a7fb0', zone: true },
    { id: 'banque', nom: 'Banque de Nova', i: -2, j: 1, couleur: '#b8901f' },
    { id: 'bijou', nom: 'Bijouterie', i: 1, j: -2, couleur: '#128c9e' }
  ];
  LIEUX.forEach(q => { q.cx = q.i * PAS + PAS / 2; q.cz = q.j * PAS + PAS / 2; q.x = q.cx; q.z = q.j * PAS + 13; });

  let h = 0;
  for (let i = -N; i < N; i++) for (let k = -N; k < N; k++) {
    const cx = i * PAS + 30, cz = k * PAS + 30, lieu = LIEUX.find(q => q.i === i && q.j === k);
    if (i === -3 || i === 2 || k === -3 || k === 2) {        // savane, plage et nouveaux quartiers : voir monde.js
      if (lieu) { enseigne(lieu.nom.toUpperCase(), lieu.couleur, cx, 6, cz - 21, Math.PI); for (const d of [-7.4, 7.4]) { bloc(.35, 6, .35, mobilier, cx + d, 3, cz - 21); solide(cx + d, cz - 21, .5, .5); } }
      continue;
    }
    bloc(PAS - ROUTE * 2, .14, PAS - ROUTE * 2, bordure, cx, .02, cz); bloc(PAS - ROUTE * 2 - .7, .16, PAS - ROUTE * 2 - .7, dalles, cx, .025, cz);
    for (const d of [-14, 14]) { lampadaire(cx + d, cz - 22); lampadaire(cx + d, cz + 22); }
    arbre(cx - 21, cz - 8); arbre(cx - 21, cz + 10); arbre(cx + 21, cz - 8); arbre(cx + 21, cz + 10);
    const rural = i < -2 || i > 1 || k < -2 || k > 1;
    for (const [dx, dz] of [[-20.5, -20.5], [20.5, 20.5]]) { pose(cuveG, metal, cx + dx, .65, cz + dz, true).scale.set(.45, 1.1, .45); solide(cx + dx, cz + dz, .9, .9); }
    for (const d of [-9, -3, 3, 9]) bloc(.24, .9, .24, metal, cx + d, .55, cz - 21.8);
    if (lieu) {
      bloc(34, .18, 40, trottoir, cx, .03, cz);
      enseigne(lieu.nom.toUpperCase(), lieu.couleur, cx, 7.5, cz + 4, Math.PI);
      if (lieu.id === 'station') {
        boite(24, .8, 12, mat(0xe23b3b), cx, 5.4, cz - 4);
        for (const x of [-9, 9]) { boite(.6, 5.4, .6, trottoir, cx + x, 2.7, cz - 4); solide(cx + x, cz - 4, .8, .8); }
        for (const x of [-5, 5]) { boite(1.2, 1.8, .8, mat(0xf2f2f2), cx + x, .9, cz - 4); solide(cx + x, cz - 4, 1.4, 1); }
        immeuble(cx, cz + 14, 20, 5, 9, 3);
      } else if (lieu.id === 'meet') {
        for (let x = -18; x <= 18; x += 6) boite(.2, .02, 9, plat(0xffffff), cx + x, .13, cz + 8);
      } else immeuble(cx, cz + 14, 30, lieu.id === 'hotel' ? 32 : lieu.id === 'maison' ? 22 : 9, 12, lieu.id === 'hotel' ? 6 : lieu.id.length);
      if (lieu.id === 'hopital') { boite(1.2, 4, .4, plat(0xe0242f), cx, 12.5, cz + 7.6); boite(4, 1.2, .42, plat(0xe0242f), cx, 12.5, cz + 7.6); }
    } else if (rural) {
      bloc(PAS - 20, .18, PAS - 20, herbe, cx, .04, cz); banc(cx, cz - 20); banc(cx, cz + 20);
      for (let a = 0; a < 6; a++) { h++; arbre(cx - 15 + (h * 17) % 31, cz - 15 + (h * 29) % 31); }
    } else {
      for (let a = 0; a < 4; a++) { h++; immeuble(cx + (a % 2 ? 11 : -11), cz + (a > 1 ? 11 : -11), 16, 9 + (h * 13) % 30, 16, h); }
    }
  }
  // autoroute périphérique, échangeurs et quartiers du pourtour
  const PERIPH = 235, LIMITE = 250, RACCORDS = [-60, 0, 60], glissiere = mat(0xc3c9d2);
  for (const s of [-1, 1]) {
    bloc(PERIPH * 2 + 18, .05, 18, asphalte, 0, .01, s * PERIPH); bloc(18, .06, PERIPH * 2 - 18, asphalte, s * PERIPH, .012, 0);
    for (let u = -222; u <= 222; u += 9) for (const d of [-4.5, 4.5]) { bloc(4, .02, .2, blanc, u, .05, s * PERIPH + d); bloc(.2, .02, 4, blanc, s * PERIPH + d, .055, u); }
    bloc(PERIPH * 2, .02, .35, ligne, 0, .052, s * PERIPH); bloc(.35, .02, PERIPH * 2, ligne, s * PERIPH, .057, 0);
    for (const x of RACCORDS) { bloc(ROUTE * 2, .045, 46, asphalte, x, .005, s * 203); bloc(46, .045, ROUTE * 2, asphalte, s * 203, .007, x); }
    // glissières : continue à l'extérieur, ouverte aux échangeurs côté ville
    if (s < 0) { bloc(490, .9, .4, glissiere, 0, .6, -245); solide(0, -245, 490, .6); }
    else for (const c of [-1, 1]) { bloc(234, .9, .4, glissiere, c * 128, .6, 245); solide(c * 128, 245, 234, .6); }   // ouverture vers l'aéroport
    bloc(.4, .9, 490, glissiere, s * 245, .6, 0); solide(s * 245, 0, .6, 490);
    for (const [a, b] of [[-225, -70], [-50, -10], [10, 50], [70, 225]]) {
      const m = (a + b) / 2, l = b - a;
      bloc(l, .8, .35, glissiere, m, .55, s * 225); solide(m, s * 225, l, .5); bloc(.35, .8, l, glissiere, s * 225, .55, m); solide(s * 225, m, .5, l);
    }
  }
  const toits = [0xb5452f, 0x2f6f8f, 0x7a4a9a].map(mat), crepis = [0xf1e3c6, 0xe8b98a, 0xd9e6e0].map(mat), conteneurs = [0xc0392b, 0x2471a3, 0x229954, 0xd68910].map(mat);
  const pyramide = new T.ConeGeometry(8.6, 3.4, 4).rotateY(Math.PI / 4);
  [-165, -142, -119, -90, -32, 28, 90, 119, 142, 165].forEach((u, n) => {
    // nord : villas
    bloc(12, 5, 12, crepis[n % 3], u, 2.5, 205, true); pose(pyramide, toits[n % 3], u, 6.7, 205, true); bloc(1.8, 2.8, .2, bois, u, 1.4, 198.9); solide(u, 205, 12, 12); arbre(u + 9, 196);
    // est : zone portuaire, conteneurs empilés
    for (let h2 = 0; h2 <= n % 3; h2++) { bloc(13, 3, 6, conteneurs[(n + h2) % 4], 204 + (h2 % 2), 1.5 + h2 * 3.05, u, true); } solide(204, u, 13, 6);
    // sud : marché
    for (const d of [-6, 6]) for (const c of [-2.5, 2.5]) bloc(.2, 3, .2, mobilier, u + d * .7, 1.5, -204 + c);
    bloc(10, .25, 6.5, stores[n % 4], u, 3.1, -204, true); bloc(8, 1.1, 2.4, bois, u, .6, -204, true); solide(u, -204, 10, 6); lampadaire(u + 9, -196);
    // ouest : parkings
    for (const d of [-5, 0, 5]) bloc(9, .02, .2, blanc, -204, .05, u + d);
  });
  function panneau(lignes, fond, x, y, z, ry, w, h2, rond) {
    const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h2 / w); const g = c.getContext('2d');
    if (rond) { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill(); g.strokeStyle = '#d8232a'; g.lineWidth = 28; g.beginPath(); g.arc(128, 128, 110, 0, TAU); g.stroke(); }
    else { g.fillStyle = fond; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(5, 5, c.width - 10, c.height - 10); }
    g.fillStyle = rond ? '#111' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + (rond ? 110 : Math.min(40, c.height / lignes.length * .55)) + 'px system-ui';
    lignes.forEach((l, i) => g.fillText(l, 128, c.height * (i + .5) / lignes.length, 236));
    const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: !!rond }), geo = new T.PlaneGeometry(w, h2);
    for (const a of [ry, ry + Math.PI]) { const o = new T.Mesh(geo, m); o.position.set(x + Math.sin(a) * .06, y, z + Math.cos(a) * .06); o.rotation.y = a; S.add(o); }
  }
  // portiques d'autoroute
  [[30, -235, Math.PI / 2, 'QUARTIER MARCHÉ'], [235, 30, 0, 'PORT'], [-30, 235, Math.PI / 2, 'VILLAS'], [-235, -30, 0, 'PARKINGS']].forEach(([x, z, ry, nom]) => {
    for (const d of [-10, 10]) { const px = x + Math.cos(ry) * d, pz = z - Math.sin(ry) * d; bloc(.5, 7.5, .5, mobilier, px, 3.75, pz, true); solide(px, pz, .6, .6); }
    panneau(['AUTOROUTE A1', nom + ' · CENTRE ↑'], '#1456b8', x, 6.6, z, ry, 14, 3.4);
  });
  for (const s of [-1, 1]) for (const [x, z, t2] of [[s * 70, s * 224, 'SORTIE CENTRE'], [s * 224, -s * 70, 'SORTIE CENTRE']]) { bloc(.2, 3, .2, mobilier, x, 1.5, z); panneau([t2], '#00753f', x, 3.6, z, Math.abs(x) > 200 ? Math.PI / 2 : 0, 6, 1.5); solide(x, z, .3, .3); }
  // limitations et directions en ville
  [[-128.5, 30, 50], [128.5, -30, 50], [30, 128.5, 50], [-30, -128.5, 50], [90, 8.5, 50], [-90, -8.5, 50], [70, 222.5, 110], [-70, -222.5, 110]].forEach(([x, z, v]) => {
    bloc(.16, 2.6, .16, mobilier, x, 1.3, z); panneau([String(v)], '', x, 3.3, z, Math.abs(x) % 60 === 30 ? 0 : Math.PI / 2, 1.7, 1.7, true); solide(x, z, .3, .3);
  });
  [[9, 16, 'STATION →', 'CONCESSION ←'], [-9, -16, 'GARAGE', 'APPARTEMENT'], [-69, 44, 'COURSE DE RUE →', 'RASSEMBLEMENT'], [69, -16, 'LIVRAISONS', 'AUTOROUTE ↑']].forEach(([x, z, a, b]) => {
    bloc(.2, 3.4, .2, mobilier, x, 1.7, z); panneau([a, b], '#1456b8', x, 4.2, z, Math.PI / 2, 4.6, 1.8); solide(x, z, .3, .3);
  });
  const blanchis = [herbe, dalles, toit];
  let blanc_ = false;
  const blanchir = oui => { if (oui === blanc_) return; blanc_ = oui; blanchis.forEach(m => m.emissive.setHex(oui ? 0x8f97a4 : 0)); };
  const monde = window.NovaMonde({ T, S, P, mat, plat, pose, bloc, solide, immeuble, enseigne, arbre, image2d, grain, PAS, lampes, blanchir });
  // fusion du décor par matière : beaucoup moins de travail pour le téléphone
  function fusionner() {
    decor.updateMatrixWorld(true);
    const lots = new Map();
    decor.children.forEach(o => { const c = o.material.uuid + (o.castShadow ? 'o' : ''); if (!lots.has(c)) lots.set(c, []); lots.get(c).push(o); });
    for (const liste of lots.values()) {
      const sorties = { position: [], normal: [], uv: [] };
      for (const o of liste) {
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
        for (const n in sorties) { const a = g.attributes[n].array; for (let i = 0; i < a.length; i++) sorties[n].push(a[i]); }
        g.dispose();
      }
      const g = new T.BufferGeometry();
      for (const n in sorties) g.setAttribute(n, new T.Float32BufferAttribute(sorties[n], n === 'uv' ? 2 : 3));
      const m = new T.Mesh(g, liste[0].material); m.castShadow = liste[0].castShadow; m.receiveShadow = true; if (ombres.has(m.material)) m.customDepthMaterial = ombres.get(m.material); S.add(m);
    }
    decor.clear();
  }
  fusionner();
  // collines à l'horizon
  const colline = mat(0x5f8a6a);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, h2 = 30 + alea() * 45, c = new T.Mesh(new T.SphereGeometry(70, 12, 8, 0, TAU, 0, Math.PI / 2), colline); if (Math.sin(a) > .6) continue; c.position.set(Math.cos(a) * 415, -2, Math.sin(a) * 415); c.scale.y = h2 / 70; S.add(c); }
  const lointain = [0x8d9bb5, 0xa7b1c4, 0x76869f].map(mat);
  for (let i = 0; i < 84; i++) { const a = i / 84 * TAU; if (Math.sin(a) > .55) continue; const r = 355 + (i * 37) % 30, h2 = 18 + (i * 53) % 55, c = boite(14 + i % 3 * 5, h2, 14, lointain[i % 3], Math.cos(a) * r, h2 / 2 - 2, Math.sin(a) * r); c.rotation.y = -a; }
  // drapeaux et supporters au rassemblement
  const meet = LIEUX[5], drapeaux = [], fans = [];
  const couleursPays = [['#00853f', '#fdef42', '#e31b23'], ['#002395', '#fff', '#ed2939'], ['#14b53a', '#fcd116', '#ce1126'], ['#f77f00', '#fff', '#009e60'], ['#009246', '#fff', '#ce2b37']];
  couleursPays.forEach((c, i) => {
    const cv = document.createElement('canvas'); cv.width = 90; cv.height = 60; const g = cv.getContext('2d');
    c.forEach((x, k) => { g.fillStyle = x; g.fillRect(k * 30, 0, 30, 60); });
    if (!i) { g.fillStyle = '#00853f'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 4 * Math.PI / 5; g[k ? 'lineTo' : 'moveTo'](45 + Math.cos(a) * 12, 30 + Math.sin(a) * 12); } g.fill(); }
    const x = meet.cx - 18 + i * 9, z = meet.cz + 18;
    boite(.16, 7, .16, trottoir, x, 3.5, z);
    const f = new T.Group(); f.position.set(x, 6.2, z); S.add(f);
    const d = new T.Mesh(new T.PlaneGeometry(2.6, 1.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), side: T.DoubleSide }));
    d.position.x = 1.3; f.add(d); drapeaux.push(f);
  });

  // personnages : joueur, piétons, supporters
  const personne = (n, couleur) => { const g = window.NovaReal.personne(n, couleur); S.add(g); return g; };
  const marcher = window.NovaReal.marcher;
  let heros = window.NovaReal.personne(1, null, window.NovaReal.tenue(P)), tenueMise = JSON.stringify(window.NovaReal.tenue(P)); S.add(heros);
  // le personnage choisi au Marché, reconstruit seulement s'il a changé
  function habillerHeros() { const t = window.NovaReal.tenue(P), cle = JSON.stringify(t); if (cle === tenueMise) return; tenueMise = cle; S.remove(heros); heros = window.NovaReal.personne(1, null, t); heros.visible = false; S.add(heros); }
  for (let i = 0; i < 14; i++) { const f = personne(i + 2); f.position.set(meet.cx - 16 + i * 2.5, .1, meet.cz + 14 + (i % 2) * 1.6); f.rotation.y = Math.PI; fans.push(f); }
  const pietons = Array.from({ length: 24 }, (_, n) => {
    const i = (n % 4) - 2, k = Math.floor(n / 4) % 4 - 2;
    return { g: personne(n), cx: i * PAS + 30, cz: k * PAS + 30, d: n * 31, v: 1.3 + (n % 3) * .3 };
  });

  // voiture du joueur, circulation et voitures exposées
  let auto = null, idAuto = -1;
  const fx = window.NovaReal.effets(S);
  let fume = 0;
  // phares, clignotants et mode photo
  const phare = new T.SpotLight(0xfff2cc, 0, 75, .55, .5); phare.position.set(0, 1.1, 2); phare.target.position.set(0, 0, 16);
  const lampeM = new T.MeshBasicMaterial({ color: 0xffa000 }), lampeG = new T.BoxGeometry(.22, .12, .12);
  const clignos = [1, -1].map(c => { const g = new T.Group(); for (const z of [2.34, -2.42]) { const m = new T.Mesh(lampeG, lampeM); m.position.set(c * .78, .72, z); g.add(m); } g.userData.fixe = true; g.visible = false; return g; });
  let clig = 0, photo = false, orbite = .6, glisseDoigt = null;
  const bouton = (id, f) => { $(id).onclick = f; };
  const allumer = () => { $('cligG').classList.toggle('on', clig === 1); $('cligD').classList.toggle('on', clig === -1); $('pharesBtn').classList.toggle('on', !!P.phares); };
  bouton('cligG', () => { clig = clig === 1 ? 0 : 1; allumer(); });
  bouton('cligD', () => { clig = clig === -1 ? 0 : -1; allumer(); });
  bouton('pharesBtn', () => { P.phares = !P.phares; j.sauver(); allumer(); });
  function sortirPhoto() { photo = false; $('jeu').removeAttribute('data-photo'); $('finPhoto').hidden = true; }
  bouton('photo', () => { photo = true; orbite = (e.cap || 0) + 2.5; $('jeu').setAttribute('data-photo', ''); $('finPhoto').hidden = false; });
  bouton('finPhoto', sortirPhoto);
  j.R.domElement.addEventListener('pointerdown', ev => { if (photo) glisseDoigt = [ev.clientX, ev.clientY]; });
  j.R.domElement.addEventListener('pointermove', ev => { if (!photo || !glisseDoigt) return; const debout = matchMedia('(orientation:portrait)').matches; orbite -= (debout ? ev.clientY - glisseDoigt[1] : ev.clientX - glisseDoigt[0]) * .008; glisseDoigt = [ev.clientX, ev.clientY]; });
  addEventListener('pointerup', () => { glisseDoigt = null; });
  function preparer() {
    if (idAuto !== P.voiture) { if (auto) S.remove(auto.g); auto = j.voiture(0x1f5fe0, P.voiture); S.add(auto.g); idAuto = P.voiture; }
    auto.g.add(phare, phare.target, ...clignos); phare.userData.fixe = phare.target.userData.fixe = true; j.habiller(auto); j.abimer(auto, P.rp.degats); phare.color.setHex(j.lumiere()); allumer(); soleil.castShadow = P.qualite !== 0;
  }
  const modeles = [[0xd8342c, 1], [0xf2b705, 2], [0xe9ecf2, 6], [0x23a455, 3], [0x1c1e24, 8], [0x8a8f99, 7], [0x2456b8, 5]].map(([c, m]) => j.voiture(c, m));
  modeles.forEach(v => S.remove(v.g));
  const garees = [];
  const copie = i => { const g = window.NovaReal.allege(modeles[i % modeles.length].g); S.add(g); garees.push(g); return g; };
  [[-12, 0], [0, 1], [12, 3]].forEach(([x, m]) => { const g = copie(m); g.position.set(meet.cx + x, 0, meet.cz + 8); g.rotation.y = Math.PI; solide(meet.cx + x, meet.cz + 8, 2.4, 4.6); });
  const conc = LIEUX[1];
  [[-13, 2], [13, 3]].forEach(([x, m]) => { const g = copie(m); g.position.set(conc.cx + x, .1, conc.cz - 8); g.rotation.y = .6; solide(conc.cx + x, conc.cz - 8, 3.4, 3.4); });

  [-165, -119, -32, 28, 90, 142].forEach((u, n) => { const g = copie(n); g.position.set(-204, 0, u + 2.5); g.rotation.y = Math.PI / 2; solide(-204, u + 2.5, 4.6, 2.4); });
  // circulation de l'autoroute : deux sens, sur une boucle carrée
  const voies = Array.from({ length: 8 }, (_, n) => { const sens = n % 2 ? -1 : 1, r = sens > 0 ? 231 : 239; return { g: copie(n + 1), sens, r, s: n * r, v: 24, x: 0, z: -r }; });
  function autoroute(dt) {
    for (const c of voies) {
      const r = c.r, cote = 2 * r, moi_ = (e.x - c.x) * Math.sin(c.g.rotation.y) + (e.z - c.z) * Math.cos(c.g.rotation.y);
      const gene = moi_ > 0 && moi_ < 16 && Math.hypot(e.x - c.x, e.z - c.z) < 16 && Math.abs((e.x - c.x) * Math.cos(c.g.rotation.y) - (e.z - c.z) * Math.sin(c.g.rotation.y)) < 3;
      c.v += Math.max(-30 * dt, Math.min(8 * dt, (gene ? 0 : 24) - c.v));
      c.s = (c.s + c.sens * c.v * dt + 4 * cote) % (4 * cote);
      const k = Math.floor(c.s / cote), u = c.s % cote - r;
      const [x, z, dx, dz] = [[u, -r, 1, 0], [r, u, 0, 1], [-u, r, -1, 0], [-r, -u, 0, -1]][k];
      c.x = x; c.z = z; c.g.position.set(x, 0, z); c.g.rotation.y = Math.atan2(dx * c.sens, dz * c.sens);
    }
  }
  // course de rue : points de passage et trois adversaires
  const PARCOURS = [[0, 0], [120, 0], [120, 120], [-60, 120], [-60, -60], [60, -60], [60, 0], [0, 0]];
  const CUMUL = PARCOURS.reduce((t2, p, i) => (t2.push(i ? t2[i - 1] + Math.hypot(p[0] - PARCOURS[i - 1][0], p[1] - PARCOURS[i - 1][1]) : 0), t2), []);
  const TOTAL = CUMUL[CUMUL.length - 1], rivaux = [0, 1, 2].map(n => ({ g: copie(n), x: 0, z: 0, s: 0, v: 0 }));
  rivaux.forEach(c => c.g.visible = false);
  let course = null;
  let circulants = new Set();
  function poserRival(c) {
    let i = 1; while (i < PARCOURS.length - 1 && c.s > CUMUL[i]) i++;
    const a = PARCOURS[i - 1], b = PARCOURS[i], l = CUMUL[i] - CUMUL[i - 1], dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, u = c.s - CUMUL[i - 1];
    c.x = a[0] + dx * u - dz * c.voie; c.z = a[1] + dz * u + dx * c.voie; c.g.position.set(c.x, 0, c.z); c.g.rotation.y = Math.atan2(dx, dz);
  }
  function auPoint(x, z, cap) { e.x = x; e.z = z; e.cap = cap; e.v = 0; e.vx = e.vz = e.r = 0; C.position.set(x - Math.sin(cap) * 9, 4, z - Math.cos(cap) * 9); }
  function courseRue() {
    if (e.vol) debarquer(); preparer(); metiers.arreter(); balise.visible = false; e.aPied = false; auPoint(6, 3, Math.PI / 2);
    course = { t: -3, k: 1, finis: 0 };
    rivaux.forEach((c, n) => { c.s = [6, 14, 14][n]; c.voie = [-3, 3, -3][n]; c.v = 0; c.base = [19, 21, 23][n]; c.fini = false; c.g.visible = true; poserRival(c); });
    circulants = new Set(trafic.map(c => c.g)); trafic.forEach(c => c.g.visible = false); balise.material.color.set(0xff6a00);
  }
  function finCourse() {
    course = null; rivaux.forEach(c => c.g.visible = false); trafic.forEach(c => c.g.visible = true); balise.visible = false; balise.material.color.set(0x20d6ff);
  }
  function rang() {
    const p = PARCOURS[course.k], fait = CUMUL[course.k] - Math.min(Math.hypot(e.x - p[0], e.z - p[1]), CUMUL[course.k] - CUMUL[course.k - 1]);
    return 1 + rivaux.filter(c => c.fini || c.s > fait).length;
  }
  function jouerCourse(dt) {
    const avant = course.t; course.t += dt;
    if (course.t < 0) return message(String(Math.ceil(-course.t)));
    if (avant < 0) { message('Partez ! Suis les colonnes orange.'); j.sons.klaxon(); }
    for (const c of rivaux) {
      if (c.fini) continue;
      const virage = CUMUL.slice(1, -1).some(d => d - c.s < 20 && c.s - d < 6);
      c.v += Math.max(-25 * dt, Math.min(9 * dt, (virage ? 11 : c.base) - c.v));
      c.s += c.v * dt; if (c.s >= TOTAL) { c.s = TOTAL; c.fini = true; course.finis++; c.g.visible = false; }
      poserRival(c);
    }
    const p = PARCOURS[course.k];
    balise.visible = true; balise.position.set(p[0], 7, p[1]);
    if (Math.hypot(e.x - p[0], e.z - p[1]) < 10) {
      j.sons.portiere(); course.k++;
      if (course.k === PARCOURS.length) {
        const place = 1 + course.finis; j.compter('courses'); if (place === 1) j.compter('victoires'); let gain = [600, 350, 200, 80][place - 1]; const temps = course.t;
        const record = !P.rp.record || temps < P.rp.record; if (record) P.rp.record = +temps.toFixed(1);
        gain = vipGain(gain); P.credits += gain; finCourse(); j.sons.applaudir(2.5);
        message((place === 1 ? 'Victoire' : place + 'e place') + ' en ' + temps.toFixed(1) + ' s : +' + gain + ' crédits' + (record ? ' · record !' : ''));
        e.duree = 9; sauver();
      }
    }
  }

  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const trafic = Array.from({ length: 12 }, (_, n) => {
    const d = n % 4, rue = ((n * 5) % 5 - 2) * PAS, le = -BORD + 25 + (n * 83) % (BORD * 2 - 50);
    const [dx, dz] = DIRS[d];
    return { g: copie(n), d, x: dx ? le : rue - 3.4 * dz, z: dz ? le : rue + 3.4 * dx, v: 0, dernier: '' };
  });
  const lointaines = garees.filter(g => !rivaux.some(r => r.g === g));   // stationnées, autoroute et circulation
  // feux : poteau, potence et boîtier à trois lampes ; les lampes sont dessinées en groupe
  const feux = (() => {
    const M4 = (x, y, z, sx, sy, sz, ry) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(sx, sy, sz));
    const cube = new T.BoxGeometry(1, 1, 1), fut = new T.CylinderGeometry(1, 1.25, 1, 10), fixes = [], cadres = [], lampes = { z: [[], [], []], x: [[], [], []] };
    for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) for (const [sx, sz, axe] of [[1, 1, 'z'], [-1, -1, 'z'], [1, -1, 'x'], [-1, 1, 'x']]) {
      const x = i * PAS + sx * 8, z = k * PAS + sz * 8, ry = axe === 'z' ? 0 : Math.PI / 2, bx = axe === 'z' ? x - sx * 2.6 : x, bz = axe === 'z' ? z : z - sz * 2.6;
      fixes.push([fut, M4(x, 2.6, z, .11, 5.2, .11)], [cube, M4(x, .18, z, .42, .36, .42)], [cube, M4((x + bx) / 2, 5.12, (z + bz) / 2, axe === 'z' ? 2.7 : .12, .12, axe === 'z' ? .12 : 2.7)]);
      cadres.push([cube, M4(bx, 4.5, bz, .52, 1.36, .36, ry)]);
      for (let n = 0; n < 3; n++) for (const face of [-1, 1]) {
        const y = 4.92 - n * .42, ox = axe === 'x' ? face * .19 : 0, oz = axe === 'z' ? face * .19 : 0;
        lampes[axe][n].push(M4(bx + ox, y, bz + oz, 1, 1, 1, ry + (face > 0 ? 0 : Math.PI)));
        fixes.push([cube, M4(bx + ox * 1.35, y + .17, bz + oz * 1.35, .36, .035, .16, ry)]);
      }
      solide(x, z, .3, .3);
    }
    for (const [liste, couleur] of [[fixes, 0x2a2f36], [cadres, 0x0e1013]]) S.add(new T.Mesh(window.NovaReal.fondre(liste), new T.MeshLambertMaterial({ color: couleur })));
    const disque = new T.CircleGeometry(.14, 16), teintes = [[0xff2a1c, 0x3a0b08], [0xffb300, 0x3a2a05], [0x16ff6c, 0x06321a]];
    const groupes = {};
    for (const axe of ['z', 'x']) groupes[axe] = lampes[axe].map((liste, n) => {
      const m = new T.MeshBasicMaterial({ color: teintes[n][1] }), o = new T.InstancedMesh(disque, m, liste.length);
      liste.forEach((q, i) => o.setMatrixAt(i, q)); o.frustumCulled = false; S.add(o); return m;
    });
    return f => { for (const axe of ['z', 'x']) { const allume = f === axe ? 2 : f === 'o' + axe ? 1 : 0; groupes[axe].forEach((m, n) => m.color.setHex(teintes[n][n === allume ? 0 : 1])); } };
  })();
  let horloge = 0;
  const phase = () => { const t = horloge % 20; return t < 8 ? 'z' : t < 10 ? 'oz' : t < 18 ? 'x' : 'ox'; };

  // balise de mission
  const balise = new T.Mesh(new T.CylinderGeometry(3, 3, 14, 20, 1, true), new T.MeshBasicMaterial({ color: 0x20d6ff, transparent: true, opacity: .4, side: T.DoubleSide, depthWrite: false }));
  balise.visible = false; S.add(balise);
  // état du joueur
  const e = { x: P.rp.x, z: P.rp.z, cap: P.rp.cap, v: 0, aPied: false, px: 0, pz: 0, pcap: 0, pas: 0, vx: 0, vz: 0, r: 0, heure: 9, pluie: false, braq: 0, texte: '', duree: 0, sauve: 0, proche: null };
  function message(t, d) { e.texte = t; e.duree = d || 5; }
  const aero = window.NovaAero({ S, $, env: j.env, solide, haut: (x, z, w, l, h) => hauts.push([x, z, w / 2, l / 2, h]), hauts, collisions: (x, z, r) => collisions(x, z, r), message,
    choc: (a, f) => { fx.choc({ x: a.x, y: a.y, z: a.z }, { x: 0, z: 0 }, f, 0xc8261d, 0, false); j.sons.portiere(); },
    crash: a => { fx.explosion({ x: a.x, y: a.y, z: a.z }, { x: 0, z: 0 }, 0xff7a18, 0); j.sons.portiere(); } });
  function embarquer(a) { e.vol = a; e.aPied = false; e.v = 0; e.vx = e.vz = e.r = 0; $('jeu').setAttribute('data-vol', a.k); j.sons.portiere(); message(a.k === 'heli' ? 'MONTER pour décoller, GAZ pour avancer, flèches pour tourner.' : 'Maintiens GAZ, puis MONTER quand tu dépasses 100 km/h.', 7); }
  function debarquer() { const a = e.vol; e.vol = null; $('jeu').removeAttribute('data-vol'); if (a) { e.aPied = true; const av = a.k === 'avion' ? 3.6 : 0; const [x, z] = collisions(a.x + Math.cos(a.cap) * 3.4 + Math.sin(a.cap) * av, a.z - Math.sin(a.cap) * 3.4 + Math.cos(a.cap) * av, .5); e.px = x; e.pz = z; e.pcap = a.cap; } }
  const metiers = window.NovaMetiers({ aero, $, P, S, e, message, sons: j.sons, compter: j.compter, sauver: () => sauver(), copie: i => copie(i), auto: () => auto,
    lieu: id => LIEUX.find(q => q.id === id), fumee: p => fx.fumee(p),
    vues: monde.vues, balise: (p, c) => { balise.visible = !!p; if (p) { balise.position.set(p.x, 7, p.z); balise.material.color.set(c || 0x20d6ff); } } });
  const crime = window.NovaCrime({ $, P, S, e, message, sons: j.sons, sauver: () => sauver(), copie: i => copie(i), collisions: (x, z, r) => collisions(x, z, r),
    avant: () => { metiers.arreter(); metiers.fermer(); balise.visible = false; },
    liberer: () => { const q = LIEUX.find(l => l.id === 'police'); e.aPied = false; auPoint(q.x, q.z - 9.6, Math.PI / 2); } });
  const pluieG = new T.BufferGeometry(), gouttes = new Float32Array(1800);
  for (let i = 0; i < 600; i++) { gouttes[i * 3] = Math.random() * 60 - 30; gouttes[i * 3 + 1] = Math.random() * 20; gouttes[i * 3 + 2] = Math.random() * 60 - 30; }
  pluieG.setAttribute('position', new T.BufferAttribute(gouttes, 3));
  const pluie = new T.Points(pluieG, new T.PointsMaterial({ color: 0xbcd4ff, size: .15 })); pluie.frustumCulled = false; S.add(pluie);

  const net = window.NovaReseau.creer();
  // joueurs en ligne : tout ce qui vient d'eux est vérifié avant affichage
  const PHRASES = ['Salut !', 'Belle voiture !', 'Suivez-moi !', 'Rendez-vous au rassemblement', 'On fait la course ?', 'Bien joué !'];
  const invites = new Map();
  let salon = null, message_ = null;
  const borne = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  function etiquette(texte) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    const lignes = texte.split('\n'); g.textAlign = 'center'; g.font = 'bold 40px system-ui'; g.lineWidth = 8; g.strokeStyle = '#000';
    lignes.forEach((l, i) => { g.fillStyle = i ? '#ffd34d' : '#fff'; g.strokeText(l, 256, 48 + i * 52, 500); g.fillText(l, 256, 48 + i * 52, 500); });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); sp.scale.set(7, 1.75, 1); return sp;
  }
  function retirer(q) { S.remove(q.auto.g); S.remove(q.pied); if (q.nom) S.remove(q.nom); }
  function invitesMaj(dt) {
    const vus = new Set();
    for (const p of net.autres().slice(0, 7)) {
      const d = p.presence, car = Math.round(borne(d.car, 0, 22)), teinte = Math.round(borne(d.teinte, 0, 7));
      vus.add(p.peer);
      let q = invites.get(p.peer);
      if (q && (q.car !== car || q.teinte !== teinte)) { retirer(q); q = null; }
      if (!q) {
        q = { auto: j.voiture(j.couleur(teinte), car), pied: personne(invites.size + 3), car, teinte, texte: '' };
        S.add(q.auto.g); q.auto.g.position.set(borne(d.x, -LIMITE, LIMITE), 0, borne(d.z, -LIMITE, LIMITE)); invites.set(p.peer, q);
      }
      const k = 1 - Math.exp(-10 * dt), x = borne(d.x, -LIMITE, LIMITE), z = borne(d.z, -LIMITE, LIMITE), cap = borne(d.cap, -1e4, 1e4);
      if (q.auto.pilote) q.auto.pilote.visible = !d.pied; q.auto.g.position.x += (x - q.auto.g.position.x) * k; q.auto.g.position.z += (z - q.auto.g.position.z) * k; q.auto.g.rotation.y = cap;
      q.pied.visible = !!d.pied; q.pied.position.set(borne(d.px, -LIMITE, LIMITE), .1, borne(d.pz, -LIMITE, LIMITE)); q.pied.rotation.y = borne(d.pcap, -1e4, 1e4);
      const phrase = Number.isInteger(d.msg) && PHRASES[d.msg] && Date.now() - q.depuis < 6000 ? PHRASES[d.msg] : '';
      if (d.mt !== q.mt) { if (q.mt !== undefined && d.mt) { q.depuis = Date.now(); j.sons.klaxon(); } q.mt = d.mt; }
      const texte = (String(d.nom || 'Pilote').replace(/\s+/g, ' ').slice(0, 14)) + (phrase ? '\n' + phrase : '');
      if (texte !== q.texte) { if (q.nom) S.remove(q.nom); q.nom = etiquette(texte); q.texte = texte; S.add(q.nom); }
      const cible = d.pied ? q.pied.position : q.auto.g.position; q.nom.position.set(cible.x, 3.6, cible.z);
    }
    for (const [id, q] of invites) if (!vus.has(id)) { retirer(q); invites.delete(id); }
  }
  let choix_ = 0;
  $('direPlus').onclick = () => { choix_ = (choix_ + 1) % PHRASES.length; $('dire').textContent = PHRASES[choix_]; };
  $('dire').textContent = PHRASES[0];
  $('dire').onclick = () => { message_ = { msg: choix_, mt: Date.now() }; message('Toi : ' + PHRASES[choix_]); j.sons.klaxon(); };

  function collisions(x, z, r) {
    let choc = false;
    for (const [mx, mz, w, l] of murs) {
      const px = Math.max(mx - w, Math.min(x, mx + w)), pz = Math.max(mz - l, Math.min(z, mz + l));
      const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      choc = true;
      if (d > .001) { x = px + dx / d * r; z = pz + dz / d * r; }
      else { const ex = w + r - Math.abs(x - mx), ez = l + r - Math.abs(z - mz); if (ex < ez) x += x > mx ? ex : -ex; else z += z > mz ? ez : -ez; }
    }
    return [Math.max(-LIMITE, Math.min(LIMITE, x)), Math.max(-LIMITE, Math.min(432, z)), choc];
  }

  function circulation(dt) {
    const f = phase();
    feux(f);
    for (const c of trafic) {
      const [dx, dz] = DIRS[c.d];
      let cible = 11;
      const long = dx ? c.x : c.z, sens = dx || dz;
      const prochain = sens > 0 ? Math.ceil((long + .01) / PAS) * PAS : Math.floor((long - .01) / PAS) * PAS;
      const reste = (prochain - long) * sens;
      if (f !== (dx ? 'x' : 'z') && reste > 9 && reste < 20) cible = 0;
      // obstacle devant : autre voiture, joueur
      const devant = (ox, oz) => { const av = (ox - c.x) * dx + (oz - c.z) * dz, cote = Math.abs((ox - c.x) * dz - (oz - c.z) * dx); return av > 0 && av < 11 && cote < 2.6; };
      if (devant(e.x, e.z) || (e.aPied && devant(e.px, e.pz)) || trafic.some(o => o !== c && devant(o.x, o.z))) cible = 0;
      c.v += Math.max(-25 * dt, Math.min(6 * dt, cible - c.v));
      c.x += dx * c.v * dt; c.z += dz * c.v * dt;
      // à chaque carrefour : tout droit, droite ou gauche, sans quitter la ville
      const apres = dx ? c.x : c.z, cle = c.d + ':' + prochain;
      if ((apres - prochain) * sens >= -3.4 && c.dernier !== cle) {
        const cx = dx ? prochain : Math.round(c.x / PAS) * PAS, cz = dz ? prochain : Math.round(c.z / PAS) * PAS;
        const choix = [0, 1, 3].map(t => (c.d + t) % 4).filter(d => Math.abs(cx + DIRS[d][0] * PAS) <= BORD && Math.abs(cz + DIRS[d][1] * PAS) <= BORD);
        const nd = choix.length ? choix[Math.floor(Math.random() * choix.length)] : (c.d + 2) % 4;
        c.d = nd; const [ax, az] = DIRS[nd];
        if (ax) { c.x = cx + ax * 3.5; c.z = cz + 3.4 * ax; } else { c.z = cz + az * 3.5; c.x = cx - 3.4 * az; }
        c.dernier = nd + ':' + (ax ? cx : cz);
      }
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = Math.atan2(DIRS[c.d][0], DIRS[c.d][1]);
    }
    for (const q of pietons) {
      q.d += q.v * dt;
      const L = 44, u = q.d % (L * 4), s = Math.floor(u / L), r = u % L - 22;
      const [x, z, a] = [[r, -22, Math.PI / 2], [22, r, 0], [-r, 22, -Math.PI / 2], [-22, -r, Math.PI]][s];
      q.g.position.set(q.cx + x, .1, q.cz + z); q.g.rotation.y = a; marcher(q.g, q.d * 3.5, .6);
    }
  }

  let prochaineMeteo = 90;
  function ambiance(dt) {
    prochaineMeteo -= dt;
    if (prochaineMeteo <= 0) { prochaineMeteo = 80 + Math.random() * 100; const avant = e.neige ? 'n' : e.pluie ? 'p' : '', tirage = Math.random(); e.pluie = tirage < .25; e.neige = tirage >= .25 && tirage < .37; const apres = e.neige ? 'n' : e.pluie ? 'p' : '';
      if (avant !== apres) message(apres === 'n' ? 'Il neige sur Nova City ! La route glisse beaucoup.' : apres === 'p' ? 'Il commence à pleuvoir : la route glisse.' : 'Le ciel se dégage.'); }
    e.heure = (e.heure + dt / 20) % 24;                      // une heure de jeu = 20 secondes
    const jour = Math.max(0, Math.min(1, Math.sin((e.heure - 6) / 24 * TAU) * 2 + .5));
    const soir = Math.max(0, 1 - Math.abs(e.heure - 18.5) / 1.8);
    S.background.setRGB(.03, .05, .12).lerp(new T.Color(e.neige ? 0xd8dde6 : e.pluie ? 0x8b929e : 0xcfe6fb), jour).lerp(new T.Color(0xffa066), soir * .7);
    S.fog.color.copy(S.background); S.fog.near = e.neige ? 60 : 110; S.fog.far = e.neige ? 230 : e.pluie ? 260 : 450;
    ciel.haut.value.setRGB(.005, .012, .05).lerp(new T.Color(e.neige ? 0x9aa6b8 : e.pluie ? 0x5b6472 : 0x3c86dc), jour).lerp(new T.Color(0x4a3f8f), soir * .6);
    nuage.opacity = .12 + jour * .75; lampe.color.setRGB(.45, .45, .45).lerp(new T.Color(0xfff0b0), 1 - jour);
    soleil.intensity = .1 + jour * (e.pluie ? .3 : .7); hemi.intensity = .28 + jour * .5;
    facades.forEach(m => m.emissiveIntensity = (1 - jour) * .9);
    pluie.visible = e.pluie && !e.neige;
    monde.meteo(jour, !!e.neige, dome.position.x, dome.position.z, dt);
  }

  const lieuProche = (x, z) => LIEUX.find(q => Math.hypot(x - q.x, z - q.z) < 13);
  const ACTIONS = { station: 'Faire le plein', concession: 'Voir les voitures', garage: 'Entrer au garage', maison: 'Dormir', travail: 'Choisir un métier', hopital: 'Devenir ambulancier', police: 'Prendre le service', meet: 'Saluer la foule', hotel: 'Navette de l’hôtel', resto: 'Livrer des repas', immo: 'Voir les logements', safari: 'Guider un safari', plage: 'Prendre une photo', rue: 'Lancer la course de rue' };

  function action() {
    if (crime.actif()) return;
    if (e.appareil) { if (Math.abs(e.v) > 2) return message('Arrête la voiture d\u2019abord.'); return embarquer(e.appareil); }
    if (!e.proche && e.bete) return photographier(e.bete);
    if (!e.proche && e.logis) { if (Math.abs(e.v) > 3) return message('Arrête la voiture d\u2019abord.'); return seReposer(); }
    const q = e.proche; if (!q) return;
    if (q.id === 'station') {
      if (e.aPied) return message('Monte dans ta voiture et approche des pompes.');
      if (P.rp.degats > 0) {
        const cout = Math.ceil(P.rp.degats * 5);
        if (P.credits < cout) message('Réparation : il faut ' + cout + ' crédits.');
        else { P.credits -= cout; P.rp.degats = 0; j.abimer(auto, 0); j.sons.portiere(); message('Voiture réparée : ' + cout + ' crédits. Appuie encore pour le plein.'); return sauver(); }
      }
      const manque = 100 - P.rp.essence, prix = Math.min(P.credits, Math.ceil(manque * 3));
      P.credits -= prix; P.rp.essence = Math.min(100, P.rp.essence + (prix ? prix / 3 : 25)); message(prix ? 'Plein fait : ' + prix + ' crédits.' : 'Dépannage offert : un peu d\u2019essence.'); j.sons.portiere();
    } else if (q.id === 'concession') { quitter(); j.ouvrir('boutique'); return; }
    else if (q.id === 'garage') { quitter(); j.ouvrir('garage'); return; }
    else if (q.id === 'rue') { if (e.aPied) return message('Monte dans ta voiture pour courir.'); return courseRue(); }
    else if (q.id === 'maison') { e.heure = e.heure > 5 && e.heure < 17 ? 21 : 8; e.pluie = !e.pluie && Math.random() < .35; e.neige = false; message(e.heure === 8 ? 'Bonjour ! Partie sauvegardée.' : 'La nuit tombe. Partie sauvegardée.'); }
    else if (q.id === 'travail') { metiers.menu(); }
    else if (q.id === 'hopital') metiers.demarrer('ambulance');
    else if (q.id === 'police') metiers.demarrer('police');
    else if (q.id === 'hotel') metiers.demarrer('navette');
    else if (q.id === 'resto') metiers.demarrer('repas');
    else if (q.id === 'safari') metiers.demarrer('guide');
    else if (q.id === 'plage') $('photo').click();
    else if (q.id === 'immo') agence();
    else if (q.id === 'banque' || q.id === 'bijou') crime.demarrer(q.id);
    else { j.sons.klaxon(); j.sons.applaudir(2.5); message('Le public t\u2019acclame !'); }
    sauver();
  }
  // ---------- logements : achetés avec les pièces du jeu, un loyer par jour ----------
  const BIENS = [
    { nom: 'Studio du Marché', prix: 3000, loyer: 150, x: 38, z: -192 },
    { nom: 'Villa des Almadies', prix: 9000, loyer: 500, x: 60, z: 192 },
    { nom: 'Suite de la Plage', prix: 18000, loyer: 1100, x: -147, z: 44 }
  ];
  P.rp.biens = P.rp.biens || {};
  const marqueG = new T.ConeGeometry(1.1, 2, 4).rotateX(Math.PI), marqueM = new T.MeshBasicMaterial({ color: 0x35e08a });
  const marques = BIENS.map((b, i) => { const q = new T.Mesh(marqueG, marqueM); q.position.set(b.x, 5, b.z); q.visible = i in P.rp.biens; S.add(q); return q; });
  const chezToi = (x, z) => BIENS.find((b, i) => i in P.rp.biens && Math.hypot(b.x - x, b.z - z) < 10);
  const aujourdhui = () => new Date().toDateString();
  function agence() {
    const l = $('listeMetiers'); l.textContent = '';
    BIENS.forEach((b, i) => {
      const a = i in P.rp.biens, pret = a && P.rp.biens[i] !== aujourdhui(), c = document.createElement('button'); c.className = 'carte';
      c.style.background = a ? 'linear-gradient(#1d6b4a,#12331f)' : 'linear-gradient(#1c6b7a,#122b36)';
      c.innerHTML = '<b style="font-size:28px">' + ['🏢', '🏡', '🌴'][i] + '</b><b>' + b.nom + '</b><small>Loyer : ' + b.loyer + ' crédits par jour. Repos : réparation et plein gratuits.</small><small style="color:#ffd34d">' + (!a ? 'Acheter · ' + b.prix + ' cr' : pret ? 'Toucher le loyer' : 'À toi · loyer déjà touché') + '</small>';
      c.onclick = () => {
        if (!a) { if (P.credits < b.prix) return message('Il te manque ' + (b.prix - P.credits) + ' crédits.'); P.credits -= b.prix; P.rp.biens[i] = aujourdhui(); marques[i].visible = true; j.sons.applaudir(2); message(b.nom + ' est à toi ! Repère la flèche verte. Premier loyer demain.'); }
        else if (pret) { const g = window.vipGain(b.loyer); P.credits += g; P.rp.biens[i] = aujourdhui(); message('Loyer reçu : +' + g + ' crédits.'); }
        else return message('Reviens demain pour le prochain loyer.');
        sauver(); agence();
      };
      l.append(c);
    });
    $('metiers').querySelector('h1').textContent = 'AGENCE IMMOBILIÈRE · ' + P.credits + ' cr'; $('metiers').hidden = false;
  }
  function seReposer() {
    P.rp.degats = 0; P.rp.essence = 100; j.abimer(auto, 0); e.heure = e.heure > 5 && e.heure < 17 ? 21 : 8; e.pluie = e.neige = false; j.sons.portiere(); message('Bien reposé chez toi. Voiture réparée, plein fait.'); sauver();
  }
  const ARTICLE = { girafe: 'la girafe', 'éléphant': 'l’éléphant', 'zèbre': 'le zèbre', lion: 'le lion' };
  function album() { if (!P.rp.album || P.rp.album.date !== aujourdhui()) P.rp.album = { date: aujourdhui(), vus: [] }; return P.rp.album; }
  function photographier(a) {
    const A = album(); if (A.vus.includes(a.espece)) return;
    A.vus.push(a.espece); const tout = A.vus.length === monde.especes.length, g = window.vipGain(80 + (tout ? 300 : 0)); P.credits += g; j.compter('photos');
    flash(); message('Photo de ' + ARTICLE[a.espece] + ' : +' + g + ' crédits (' + A.vus.length + ' / 4' + (tout ? ', album du jour complet !' : '') + ')'); sauver();
  }
  function flash() { const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:.85;pointer-events:none;transition:opacity .45s;z-index:9'; $('jeu').appendChild(f); setTimeout(() => f.style.opacity = 0, 30); setTimeout(() => f.remove(), 550); }
  function descendre() {
    if (e.vol) { if (e.vol.y > .3 || Math.abs(e.vol.v) > 3) return message('Pose-toi et arrête-toi avant de sortir.'); j.sons.portiere(); return debarquer(); }
    if (!e.aPied) {
      if (Math.abs(e.v) > 2) return message('Arrête la voiture avant de sortir.');
      e.aPied = true; const [x, z] = collisions(e.x + Math.cos(e.cap) * 2.4, e.z - Math.sin(e.cap) * 2.4, .5); e.px = x; e.pz = z; e.pcap = e.cap; e.v = 0; e.vx = e.vz = e.r = 0;
    } else {
      if (Math.hypot(e.px - e.x, e.pz - e.z) > 6) return message('Rapproche-toi de ta voiture.');
      e.aPied = false;
    }
    j.sons.portiere();
  }
  function sauver() { P.rp.x = e.x; P.rp.z = e.z; P.rp.cap = e.cap; j.sauver(); }
  function replacer() {
    if (e.vol) { const a = e.vol; aero.ramener(a); return message('Appareil replacé sur son emplacement.'); }
    if (course) { const a = PARCOURS[course.k - 1], b = PARCOURS[course.k]; return auPoint(a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1])); }
    e.x = 34; e.z = 0; e.cap = Math.PI / 2; e.v = 0; e.vx = e.vz = e.r = 0; e.aPied = false; }

  const carte = $('minicarte'), g2 = carte.getContext('2d');
  function dessinerCarte() {
    const k = 150 / 690, X = x => 75 - x * k, Y = z => 75 - (z - 92) * k;   // nord = +z, en haut
    g2.clearRect(0, 0, 150, 150); g2.fillStyle = 'rgba(8,14,30,.8)'; g2.fillRect(0, 0, 150, 150);
    g2.strokeStyle = '#596075'; g2.lineWidth = 2; g2.beginPath();
    for (let i = -N; i <= N; i++) { g2.moveTo(X(i * PAS), Y(BORD)); g2.lineTo(X(i * PAS), Y(-BORD)); g2.moveTo(X(BORD), Y(i * PAS)); g2.lineTo(X(-BORD), Y(i * PAS)); }
    g2.stroke();
    g2.fillStyle = '#b8964f'; g2.fillRect(X(174), Y(174), 48 * k, 348 * k); g2.fillStyle = '#1f8fc0'; g2.fillRect(X(-126), Y(174), 48 * k, 348 * k);
    monde.pieces.forEach(q => { if (q.visible) { g2.fillStyle = '#ffd23f'; g2.fillRect(X(q.position.x) - 1.5, Y(q.position.z) - 1.5, 3, 3); } });
    g2.strokeStyle = '#8fa0c8'; g2.lineWidth = 4; g2.strokeRect(X(PERIPH), Y(PERIPH), PERIPH * 2 * k, PERIPH * 2 * k);
    if (course) { const c = PARCOURS[course.k]; g2.fillStyle = '#ff6a00'; g2.beginPath(); g2.arc(X(c[0]), Y(c[1]), 6, 0, 7); g2.fill(); rivaux.forEach(o => { if (!o.fini) { g2.fillStyle = '#fff'; g2.fillRect(X(o.x) - 2, Y(o.z) - 2, 4, 4); } }); }
    g2.fillStyle = '#7d8598'; g2.fillRect(X(230), Y(402), 460 * k, 34 * k); g2.fillStyle = '#fff'; g2.font = 'bold 11px system-ui'; g2.textAlign = 'center'; g2.fillText('✈ AÉROPORT', 75, Y(320));
    for (const a of Object.values(aero.appareils)) { g2.fillStyle = a.k === 'heli' ? '#ff4438' : '#ff9a2e'; g2.beginPath(); g2.arc(X(a.x), Y(a.z), 3.5, 0, 7); g2.fill(); }
    LIEUX.forEach(q => { g2.fillStyle = q.couleur; g2.fillRect(X(q.x) - 4, Y(q.z) - 4, 8, 8); });
    crime.police().forEach((q, i) => { g2.fillStyle = (Math.floor(horloge * 4) + i) % 2 ? '#ff2d2d' : '#3d7bff'; g2.beginPath(); g2.arc(X(q.x), Y(q.z), 5, 0, 7); g2.fill(); });
    const c = metiers.cible(); if (c) { g2.fillStyle = '#20d6ff'; g2.beginPath(); g2.arc(X(c.x), Y(c.z), 6, 0, 7); g2.fill(); }
    const x = e.vol ? e.vol.x : e.aPied ? e.px : e.x, z = e.vol ? e.vol.z : e.aPied ? e.pz : e.z, a = e.vol ? e.vol.cap : e.aPied ? e.pcap : e.cap;
    g2.save(); g2.translate(X(x), Y(z)); g2.rotate(-a); g2.fillStyle = '#ffb020';
    g2.beginPath(); g2.moveTo(0, -7); g2.lineTo(5, 5); g2.lineTo(-5, 5); g2.fill(); g2.restore();
  }

  function boucle(dt, t) {
    if (photo) {
      const x = e.aPied ? e.px : e.x, z = e.aPied ? e.pz : e.z;
      auto.g.visible = true; C.position.set(x + Math.sin(orbite) * 8.5, 2.4, z + Math.cos(orbite) * 8.5); C.lookAt(x, .9, z); j.sons.effets(0, 0, dt, true); return j.R.render(S, C);
    }
    horloge += dt;
    const cmd = course && course.t < 0 || !$('metiers').hidden || crime.enPrison() ? { volant: 0 } : j.commandes();   // { gaz, frein, main, volant }
    e.braq += (cmd.volant - e.braq) * Math.min(1, 9 * dt);
    let glisse = 0;
    if (e.vol) aero.piloter(e.vol, dt, cmd, e.braq);
    else if (!e.aPied) {
      const regl = j.reglages(0, e.neige ? .6 : e.pluie ? .75 : 1, P.rp.degats);
      if (!course) { regl.vmax = P.rp.essence > 0 ? regl.vmax * .85 : 6; regl.acc *= .75; }
      const etat = { x: e.x, z: e.z, h: e.cap, vx: e.vx, vz: e.vz, r: e.r };
      const res = window.NovaConduite(etat, { gaz: cmd.gaz, frein: cmd.frein, main: cmd.main, volant: e.braq }, regl, dt);
      e.cap = etat.h; e.vx = etat.vx; e.vz = etat.vz; e.r = etat.r; e.v = res.v; glisse = res.glisse;
      let x = etat.x, z = etat.z, choc;
      const x0 = x, z0 = z;
      // la voiture est représentée par deux cercles (avant et arrière)
      for (const d of [1.4, -1.4]) {
        const ax = x + Math.sin(e.cap) * d, az = z + Math.cos(e.cap) * d;
        const [nx, nz, c] = collisions(ax, az, 1.15); x += nx - ax; z += nz - az; choc = choc || c;
      }
      for (const c of [...(course ? rivaux.filter(o => !o.fini) : trafic), ...voies, ...crime.police()]) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d < 3 && d > .01) { x += dx / d * (3 - d); z += dz / d * (3 - d); choc = true; } }
      if (choc) {
        // on retire la vitesse dirigée vers l'obstacle ; un choc violent abîme la carrosserie
        const px = x - x0, pz = z - z0, d = Math.hypot(px, pz);
        if (d > 1e-4) {
          const vn = (e.vx * px + e.vz * pz) / d;
          if (vn < 0) {
            e.vx -= px / d * vn * 1.2; e.vz -= pz / d * vn * 1.2; e.vx *= .85; e.vz *= .85;
            if (vn < -2.5) fx.choc({ x: e.x + Math.sin(e.cap) * 2 * Math.sign(e.v || 1), y: 0, z: e.z + Math.cos(e.cap) * 2 * Math.sign(e.v || 1) }, { x: e.vx, z: e.vz }, Math.min(26, -vn), auto.peint.color.getHex(), 0, vn < -14);
            if (vn < -4) metiers.choc(-vn);
            if (vn < -6) { P.rp.degats = Math.min(100, P.rp.degats - vn * .9); j.abimer(auto, P.rp.degats); j.sons.portiere(); message('Choc ! Répare ta voiture à la station-service.'); }
          }
        }
      }
      if (!course) P.rp.essence = Math.max(0, P.rp.essence - Math.abs(e.v) * dt * .02);
      e.x = x; e.z = z;
    } else {
      e.pcap -= e.braq * 2.6 * dt;
      const va = cmd.gaz ? 5.5 : cmd.frein ? -3 : 0;
      const [x, z] = collisions(e.px + Math.sin(e.pcap) * va * dt, e.pz + Math.cos(e.pcap) * va * dt, .5);
      e.px = x; e.pz = z; e.pas += Math.abs(va) * dt * 2.2; marcher(heros, e.pas, va ? .7 : 0);
    }
    const V_ = e.vol, x = V_ ? V_.x : e.aPied ? e.px : e.x, z = V_ ? V_.z : e.aPied ? e.pz : e.z, cap = V_ ? V_.cap : e.aPied ? e.pcap : e.cap;
    if (auto.pilote) { auto.pilote.visible = !e.aPied && !V_; auto.g.rotation.z = V_ || e.aPied ? 0 : e.braq * Math.min(1, Math.abs(e.v) / 18) * .5; } else window.NovaCaisse(auto.g, V_ || e.aPied ? 0 : e.v, V_ || e.aPied ? 0 : e.r, dt);
    auto.g.position.set(e.x, 0, e.z); auto.g.rotation.y = e.cap; auto.g.visible = e.aPied || !!V_ || P.vue % 4 !== 2;
    auto.roues.forEach((w, i) => { if (i < 2) w.p.rotation.y = -e.braq * .45; w.r.rotation.x += e.v * dt / .47; });
    habillerHeros(); heros.visible = e.aPied; heros.position.set(e.px, .1, e.pz); heros.rotation.y = e.pcap;

    phare.intensity = P.phares ? 2.2 : 0;
    const on = Math.floor(t * 2.6) % 2 === 0; clignos[0].visible = clig === 1 && on; clignos[1].visible = clig === -1 && on;
    if (!e.aPied && !V_) { e.metres = (e.metres || 0) + Math.abs(e.v) * dt; if (e.metres > 100) { j.compter('km', e.metres / 1000); e.metres = 0; } }
    circulation(dt); autoroute(dt); ambiance(dt); aero.animer(dt, V_); if (V_) { S.fog.far += 250 + V_.y * 4; S.fog.near += V_.y * 2; } if (course) jouerCourse(dt);
    const loin = P.qualite === 0 ? 45 : 85, jx = x, jz = z;
    for (const q of pietons) q.g.visible = Math.hypot(q.g.position.x - jx, q.g.position.z - jz) < loin;
    fans.forEach(f => { f.visible = Math.hypot(f.position.x - jx, f.position.z - jz) < loin; if (f.visible) window.NovaReal.acclamer(f, t); });
    drapeaux.forEach((f, i) => f.rotation.y = Math.sin(t * 3 + i) * .35);
    // les voitures lointaines ne sont pas dessinées
    const portee = (P.qualite === 0 ? 100 : 160) + (V_ ? 200 : 0);
    for (const g of lointaines) g.visible = !(course && circulants.has(g)) && Math.hypot(g.position.x - x, g.position.z - z) < portee;
    const prise = monde.maj(dt, t, x, z, pietons, loin);
    if (prise) { const tout = prise.n === prise.total, g = window.vipGain(50 + (tout ? 2000 : 0)); P.credits += g; j.compter('pieces'); j.sons.portiere(); message((tout ? 'Toutes les pièces d’or trouvées ! ' : 'Pièce d’or ' + prise.n + ' / ' + prise.total + ' : ') + '+' + g + ' crédits.'); sauver(); }

    if (!course) { metiers.maj(dt, t); crime.maj(dt, t); }
    $('metier').hidden = !!course || crime.actif(); $('histoire').hidden = !!course || crime.actif(); $('replacer').hidden = crime.actif(); $('metier').textContent = metiers.actif() ? 'Arrêter' : 'Métiers';

    // caméra : poursuite, lointaine, intérieure
    soleil.position.set(x + 45, 75, z + 30); soleil.target.position.set(x, 0, z); dome.position.set(x, 0, z); nuages.rotation.y += dt * .004;
    const interieur = !e.aPied && !V_ && P.vue % 4 === 2;
    const [, dist, haut, regard] = e.aPied ? ['', 3.9, 2.35, 1.25] : j.VUES[P.vue % 4];
    const but = new T.Vector3(x - Math.sin(cap) * dist, haut, z - Math.cos(cap) * dist);
    if (V_) { const d = P.vue % 4 === 1 ? 30 : V_.k === 'heli' ? 15 : 22; but.set(x - Math.sin(cap) * d, V_.y + d * .38, z - Math.cos(cap) * d); }
    window.NovaRegard.suivre(e.aPied ? 0 : e.v, dt); if (!interieur) window.NovaRegard.tourner(but, x, z);
    if (e.aPied && window.NovaRegard.actif()) but.y = Math.max(but.y, 3.4);
    if (interieur) C.position.copy(but); else C.position.lerp(but, window.NovaRegard.actif() ? 1 : 1 - Math.exp(-6 * dt));
    window.NovaCam(C, e.aPied || V_ ? 0 : e.v, dt, true); if (auto) feuxStop(auto.g, !e.aPied && (j.commandes().frein || j.commandes().main));
    const vers = cap + window.NovaRegard.a, devant = interieur ? 8 : 8 * Math.max(0, Math.cos(window.NovaRegard.a));
    C.lookAt(x + Math.sin(vers) * devant, V_ ? V_.y + 2 : regard, z + Math.cos(vers) * devant);
    dome.position.y = V_ ? V_.y * .8 : 0;
    fume -= dt;
    if (fume <= 0) { fume = .09; const nez = { x: e.x + Math.sin(e.cap) * 1.8, y: .2, z: e.z + Math.cos(e.cap) * 1.8 }; if (P.rp.degats > 45) fx.fumee(nez, P.rp.degats > 75); if (!e.aPied && glisse > 4) fx.poussiere({ x: e.x - Math.sin(e.cap) * 1.5, y: 0, z: e.z - Math.cos(e.cap) * 1.5 }); }
    fx.maj(dt, C);
    if (e.pluie) { for (let i = 1; i < 1800; i += 3) { gouttes[i] -= 25 * dt; if (gouttes[i] < 0) gouttes[i] += 20; } pluieG.attributes.position.needsUpdate = true; pluie.position.set(x, 0, z); }

    // interface
    e.proche = V_ ? null : lieuProche(x, z); e.appareil = V_ || course ? null : aero.proche(x, z);
    const libre = !V_ && !course && !e.proche && !e.appareil;
    e.bete = libre ? monde.animalProche(x, z) : null; if (e.bete && album().vus.includes(e.bete.espece)) e.bete = null;
    e.logis = libre && !e.bete ? chezToi(x, z) : null;
    const b = $('action'); b.hidden = !(e.proche || e.appareil || e.bete || e.logis) || !!course || crime.actif(); $('sortir').hidden = !!course; if (e.appareil) b.textContent = 'Piloter l\u2019' + e.appareil.nom; else if (e.proche) b.textContent = crime.CIBLES[e.proche.id] ? crime.libelle(e.proche.id) : ACTIONS[e.proche.id]; else if (e.bete) b.textContent = '📷 Photographier ' + ARTICLE[e.bete.espece]; else if (e.logis) b.textContent = '🏠 Se reposer chez toi';
    marques.forEach(q => q.rotation.y = t * 2);
    if (e.proche && e.proche.id === 'station' && P.rp.degats > 0) b.textContent = 'Réparer (' + Math.ceil(P.rp.degats * 5) + ' cr)';
    $('sortir').textContent = V_ ? 'Sortir' : e.aPied ? 'Monter' : 'Sortir';
    e.duree -= dt;
    const hh = Math.floor(e.heure), mm = Math.floor((e.heure % 1) * 60);
    $('vit').textContent = V_ ? Math.round(Math.abs(V_.v) * 3.6) + ' km/h · ' + Math.round(V_.y) + ' m' : e.aPied ? 'À pied' : Math.round(Math.abs(e.v) * 3.6) + ' km/h';
    $('chr').innerHTML = P.credits + ' crédits<br>Essence ' + Math.round(P.rp.essence) + ' %<br>' + String(hh).padStart(2, '0') + ' h ' + String(mm).padStart(2, '0') + (e.neige ? ' · neige' : e.pluie ? ' · pluie' : '') + (P.rp.degats > 0 ? '<br>Dégâts ' + Math.round(P.rp.degats) + ' %' : '') + (metiers.actif() ? '<br>' + metiers.texte() : '') + crime.texte();
    if (course) $('chr').innerHTML = 'Course · ' + rang() + 'e / 4<br>Passage ' + course.k + ' / ' + (PARCOURS.length - 1) + '<br>' + Math.max(0, course.t).toFixed(1) + ' s';
    $('annonce').textContent = e.duree > 0 ? e.texte : ''; $('annonce').hidden = e.duree <= 0;
    dessinerCarte();
    if (salon) {
      net.envoyer(Object.assign({ nom: (NovaBoutique.actif(P) ? '👑 ' : '') + (P.nom || 'Pilote'), x: +e.x.toFixed(2), z: +e.z.toFixed(2), cap: +e.cap.toFixed(3), car: P.voiture, teinte: P.peinture, pied: e.aPied, px: +e.px.toFixed(2), pz: +e.pz.toFixed(2), pcap: +e.pcap.toFixed(3) }, message_));
      const et = net.etat(), n = net.autres().length;
      $('enligne').textContent = et === 'ok' ? 'En ligne · salon ' + salon + ' · ' + (n ? (n + 1) + ' joueurs' : 'tu es seul') : et === 'attente' ? 'Connexion…' : 'En ligne indisponible ici';
      $('dire').parentNode.hidden = et !== 'ok';
    }
    invitesMaj(dt);
    e.sauve += dt; if (e.sauve > 8) { e.sauve = 0; sauver(); }
    j.sons.effets(V_ ? 14 + Math.abs(V_.v) * .4 : e.aPied ? 0 : e.v, glisse, dt, e.aPied && !V_);
    j.R.render(S, C);
  }
  function entrer(code) {
    e.vol = null; $('jeu').removeAttribute('data-vol'); preparer(); if (course) finCourse(); salon = code || null; message_ = null;
    $('enligne').hidden = !salon; $('parler').hidden = true;
    if (salon) net.connecter(salon); else net.quitter();
    message('Bienvenue en ville. Les carrés de la carte sont des lieux à visiter.');
    if (collisions(e.x, e.z, 1)[2]) replacer();
    C.position.set(e.x - Math.sin(e.cap) * 9, 4, e.z - Math.cos(e.cap) * 9);
  }
  function quitter() { if (e.vol) { const a = e.vol; debarquer(); aero.ramener(a); e.aPied = false; } sortirPhoto(); crime.annuler(); metiers.fermer(); metiers.arreter(); $('metier').hidden = true; $('histoire').hidden = true; if (course) { finCourse(); replacer(); } sauver(); net.quitter(); invites.forEach(retirer); invites.clear(); j.arreter(); }
  $('metier').onclick = () => { if (metiers.actif()) { metiers.arreter(); message('Métier arrêté.'); } else metiers.menu(); };
  $('histoire').onclick = () => metiers.histoire();
  $('action').onclick = action; $('sortir').onclick = descendre;
  $('replacer').onclick = replacer;

  // image de présentation pour l'écran des modes
  function image() {
    preparer(); ambiance(0); circulation(.02); autoroute(.02); pluie.visible = false;
    dome.position.set(34, 0, 0); soleil.position.set(79, 75, 30); soleil.target.position.set(34, 0, 0);
    auto.g.position.set(34, 0, -3.4); auto.g.rotation.y = -Math.PI / 2; heros.visible = false;
    const c = new T.PerspectiveCamera(48, 1.5, .1, 700); c.position.set(18, 9, -16); c.lookAt(46, 6, 12);
    return j.photo(S, c);
  }
  function redimensionner(w, h2) { C.aspect = w / h2; C.fov = w < h2 ? 80 : 62; C.updateProjectionMatrix(); }
  const placer = (x, z, cap, v) => { e.x = x; e.z = z; if (cap !== undefined) e.cap = cap; e.v = v || 0; e.vx = Math.sin(e.cap) * e.v; e.vz = Math.cos(e.cap) * e.v; e.r = 0; C.position.set(x - Math.sin(e.cap) * 9, 4, z - Math.cos(e.cap) * 9); };
  return { placer, monde, agence, crime, metiers, aero, embarquer, etat: e, boucle, courseRue, entrer, quitter, image, redimensionner };
};
