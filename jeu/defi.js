/* Mode Défi Extrême : méga rampe au-dessus de la mer. Vitesse, sauts, obstacles et solidité.
   Reçoit les outils du jeu principal dans "j". */
window.NovaDefi = function (j) {
  const T = THREE, $ = j.$, P = j.P, G = 25;
  const S = new T.Scene(), C = new T.PerspectiveCamera(68, 1, .5, 2600);
  S.background = new T.Color(0x8fc4f0); S.fog = new T.Fog(0x8fc4f0, 250, 1500);
  S.add(new T.HemisphereLight(0xffffff, 0x335577, .6));
  const sol_ = new T.DirectionalLight(0xfff1dc, .45); sol_.position.set(60, 120, -40); S.add(sol_);
  const mat = c => new T.MeshLambertMaterial({ color: c });
  const boiteG = new T.BoxGeometry(1, 1, 1);
  let cible = S;
  function boite(w, h, l, m, x, y, z) { const o = new T.Mesh(boiteG, m); o.scale.set(w, h, l); o.position.set(x, y, z); cible.add(o); return o; }

  function image2d(w, h, dessin, rx, ry) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (rx) t.repeat.set(rx, ry); return t;
  }
  let graine = 11; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const grain = (g, n, cs, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = cs[i % cs.length]; g.fillRect(alea() * w, alea() * h, 2, 2); } };
  // revêtement : planches ou plaques, joints, rivets et traces de pneus (teinté ensuite par parcours)
  const revetement = image2d(256, 256, g => {
    g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(' + (alea() < .5 ? '0,0,0,' : '255,255,255,') + alea() * .14 + ')'; g.fillRect(0, y, 256, 32); g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, y, 256, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + 2, 256, 1); for (let x = 12; x < 256; x += 58) { g.fillStyle = '#5c5c5c'; g.fillRect(x, y + 7, 4, 4); g.fillRect(x, y + 23, 4, 4); } }
    grain(g, 3200, ['rgba(0,0,0,.14)', 'rgba(255,255,255,.14)'], 256, 256);
    for (const x of [80, 176]) for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(15,15,18,' + (.08 + alea() * .12) + ')'; g.lineWidth = 8 + alea() * 6; g.beginPath(); g.moveTo(x + alea() * 16 - 8, 0); g.bezierCurveTo(x + alea() * 40 - 20, 90, x + alea() * 40 - 20, 170, x + alea() * 16 - 8, 256); g.stroke(); }
  });
  const caisseT = image2d(128, 128, g => { g.fillStyle = '#a06c38'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 22) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, y, 128, 2); } grain(g, 700, ['rgba(60,30,10,.35)', 'rgba(255,220,160,.2)'], 128, 128); g.strokeStyle = '#6d451f'; g.lineWidth = 14; g.strokeRect(7, 7, 114, 114); g.beginPath(); g.moveTo(10, 10); g.lineTo(118, 118); g.stroke(); });
  const rayures = (a, b, rx) => image2d(64, 64, g => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; for (let x = -64; x < 64; x += 32) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 16, 64); g.lineTo(x + 80, 0); g.lineTo(x + 64, 0); g.fill(); } }, rx, 1);
  const eau = image2d(256, 256, g => { g.fillStyle = '#2b6894'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { const x = alea() * 256, y = alea() * 256, l = 6 + alea() * 20; g.strokeStyle = alea() < .6 ? 'rgba(170,215,240,' + alea() * .35 + ')' : 'rgba(5,30,60,' + alea() * .4 + ')'; g.lineWidth = 1 + alea() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); } }, 90, 90);
  const ombreT = image2d(64, 64, g => { const d = g.createRadialGradient(32, 32, 4, 32, 32, 31); d.addColorStop(0, 'rgba(0,0,0,.65)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
  const fenetres = image2d(64, 128, g => { g.fillStyle = '#d9dde4'; g.fillRect(0, 0, 64, 128); for (let y = 6; y < 128; y += 14) for (let x = 5; x < 64; x += 14) { g.fillStyle = alea() < .5 ? '#2f4a6b' : '#6d8cab'; g.fillRect(x, y, 9, 9); } });
  const ombre = new T.Mesh(new T.PlaneGeometry(3.6, 6), new T.MeshBasicMaterial({ map: ombreT, transparent: true, depthWrite: false })); S.add(ombre);
  const hautCiel = { value: new T.Color() }, basCiel = { value: S.fog.color };
  const dome = new T.Mesh(new T.SphereGeometry(2200, 24, 12), new T.ShaderMaterial({ side: T.BackSide, fog: false, depthWrite: false, uniforms: { haut: hautCiel, bas: basCiel },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 haut;uniform vec3 bas;varying float h;void main(){gl_FragColor=vec4(mix(bas,haut,pow(clamp(h*1.7,0.,1.),.65)),1.);}' })); S.add(dome);
  const nuageM = new T.SpriteMaterial({ map: image2d(256, 128, g => { for (let i = 0; i < 18; i++) { const x = 45 + alea() * 166, y = 48 + alea() * 36, r = 18 + alea() * 26, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(255,255,255,.7)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } }), fog: false, transparent: true, depthWrite: false });
  for (let i = 0; i < 34; i++) { const n = new T.Sprite(nuageM); n.position.set((i % 2 ? 1 : -1) * (130 + alea() * 700), i % 4 === 0 ? 30 + alea() * 50 : 190 + alea() * 260, -200 + alea() * 1700); n.scale.set(150 + alea() * 180, 55 + alea() * 40, 1); S.add(n); }
  const fxD = window.NovaReal.effets(S);
  // tronçons : début, fin, hauteur au début, hauteur à la fin, demi-largeur, genre
  // anneaux : [z, y] ; caisses : [x, z] ; barres : [z, décalage] ; tournants : [z, sens] ; turbos : z
  const NIVEAUX = [
    { nom: 'La Grande Descente', info: 'Radar, grand tube, deux sauts', ciel: 0x8fc4f0, sol: [0xb98d5a, 0x9c7446], fin: 990, temps: 35, radar: 158, seuil: 20, reprises: [[210, 200], [470, 460], [835, 830]],
      piste: [[-10, 40, 200, 200, 9], [40, 160, 200, 150, 9], [160, 340, 150, 138, 13, 'tube'], [340, 375, 138, 138, 9], [375, 400, 138, 149, 8], [440, 580, 136, 130, 12], [580, 720, 130, 130, 9, 'bosses'], [720, 750, 130, 140, 8], [800, 960, 124, 122, 13], [960, 1040, 122, 122, 13]],
      anneaux: [[420, 154.5], [775, 143.5]], caisses: [[-3, 230], [3.5, 268], [-1, 308], [-4, 632], [0, 632], [5, 648], [-5.5, 708], [5.5, 708]], barres: [[668, 0], [692, 2.4]] },
    { nom: 'Sauts du Ciel', info: 'Quatre sauts et quatre anneaux', ciel: 0x7fb6ff, sol: [0x3f7fc4, 0x356aa6], fin: 1060, temps: 34, seuil: 26, reprises: [[290, 280], [530, 520], [780, 770]],
      piste: [[-10, 40, 220, 220, 9], [40, 140, 220, 180, 9], [140, 200, 180, 180, 9], [200, 225, 180, 190, 8], [265, 420, 176, 170, 12], [420, 450, 170, 182, 8], [500, 660, 168, 162, 12], [660, 690, 162, 176, 8], [750, 900, 156, 150, 13], [900, 925, 150, 161, 7], [975, 1100, 146, 146, 13]],
      anneaux: [[250, 196], [475, 188], [722, 184.5], [950, 168]] },
    { nom: 'Le Broyeur', info: 'Caisses, barres et bras tournants', ciel: 0xaab4c4, sol: [0x555b68, 0x474c57], fin: 860, temps: 42, seuil: 16, reprises: [[310, 300], [540, 530]],
      piste: [[-10, 40, 150, 150, 9], [40, 140, 150, 120, 10], [140, 760, 120, 120, 11, 'bosses'], [760, 900, 120, 112, 11]],
      anneaux: [], caisses: [[-5, 180], [0, 196], [5, 212], [-3, 340], [3, 340], [-7, 360], [7, 360], [0, 380], [-6, 560], [-2, 560], [2, 560], [6, 560], [-4, 720], [4, 720]],
      barres: [[240, 0], [268, 2.4], [440, 1], [458, 3], [690, 0.5]], tournants: [[308, 1], [500, -1], [630, 1.4]] },
    { nom: 'Toboggan Turbo', info: 'Longues descentes et flèches turbo', ciel: 0xf4a46c, sol: [0x4b2a7a, 0x3b2063], fin: 1150, temps: 32, radar: 590, seuil: 24, reprises: [[440, 430], [730, 720]],
      piste: [[-10, 30, 260, 260, 9], [30, 200, 260, 200, 10], [200, 420, 200, 170, 13, 'tube'], [420, 600, 170, 130, 13, 'tube'], [600, 640, 130, 130, 9], [640, 665, 130, 138, 8], [705, 860, 124, 118, 13], [860, 1100, 118, 90, 13, 'tube'], [1100, 1220, 90, 90, 12]],
      anneaux: [[688, 143]], turbos: [120, 300, 520, 790, 960] },
    { nom: 'Le Crash-Test', info: 'Murs, presses, marteaux et rouleaux', ciel: 0x9fb4c8, sol: [0x8a8f99, 0x757b86], fin: 900, temps: 48, seuil: 18, reprises: [[290, 280], [490, 480], [690, 680]],
      piste: [[-10, 40, 150, 150, 9], [40, 120, 150, 128, 10], [120, 800, 128, 128, 11], [800, 940, 128, 122, 11]],
      anneaux: [], murs: [150, 410, 760], presses: [[220, -4.5, 0], [240, 4.5, 1.6], [262, 0, 3.1], [620, -3, .8], [620, 3.5, 2.6]], marteaux: [[320, 0], [360, 2], [400, 4], [720, 1]], rouleaux: [470, 530, 560] }
  ];
  let N = NIVEAUX[0], niveau = 0, construit = -1, PISTE = N.piste, FIN = N.fin, BAS = 90;
  const troncon = z => PISTE.find(s => z >= s[0] && z < s[1]);
  function sol(x, z) {                                   // hauteur de la piste, -Infinity dans le vide
    const s = troncon(z); if (!s || Math.abs(x) > s[4]) return -Infinity;
    let h = s[2] + (s[3] - s[2]) * (z - s[0]) / (s[1] - s[0]);
    if (s[5] === 'tube') h += Math.pow(Math.max(0, Math.abs(x) - 5), 2) * .12 * Math.min(1, (z - s[0]) / 20, (s[1] - z) / 20);
    if (s[5] === 'bosses' && z > 590 && z < 614) h += Math.abs(Math.sin((z - 590) * .8)) * .4;
    return h;
  }
  let monde = null, anneaux = [], obstacles = [], turbos = [];
  function construire(i) {
    if (construit === i) return;
    if (monde) { S.remove(monde); monde.traverse(o => { if (o.geometry && o.geometry !== boiteG) o.geometry.dispose(); }); }
    niveau = construit = i; N = NIVEAUX[i]; PISTE = N.piste; FIN = N.fin; BAS = Math.min(...PISTE.map(q => q[3])) - 25;
    monde = new T.Group(); S.add(monde); cible = monde;
    S.background.set(N.ciel); S.fog.color.set(N.ciel); hautCiel.value.set(N.ciel).offsetHSL(0, .08, -.2);
    const couleurs = [N.sol[0], N.sol[1], 0xf26a1b, 0xf4f4f4].map(c => new T.Color(c)), poteau = mat(0x2b303b), pilier = mat(0x8793a8);
    const fer = [], rail = [], acier = [], pilier_ = [];
    for (const s of PISTE) {
      const pos = [], col = [], uv = [], idx = [], nz = Math.ceil((s[1] - s[0]) / 2), nx = 20;
      for (let k = 0; k <= nz; k++) {
        const z = s[0] + (s[1] - s[0]) * k / nz;
        for (let i = 0; i <= nx; i++) {
          const x = (i / nx * 2 - 1) * s[4], y = sol(x, Math.min(z, s[1] - .01));
          pos.push(x, y, z); uv.push(x / 9, z / 9);
          const c = i < 1 || i >= nx ? couleurs[2 + (Math.floor(z / 4) & 1)] : couleurs[Math.floor(z / 6) & 1];
          col.push(c.r, c.g, c.b);
          if (k < nz && i < nx) { const a = k * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      monde.add(new T.Mesh(g, new T.MeshLambertMaterial({ map: revetement, vertexColors: true, side: T.DoubleSide })));
      // rambardes, poutres, traverses, croisillons et piliers : fusionnés par matière
      const barre = (liste, x0, y0, z0, x1, y1, z1, gros) => { const d = new T.Vector3(x1 - x0, y1 - y0, z1 - z0), l = d.length(); liste.push([boiteG, new T.Matrix4().compose(new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d.normalize()), new T.Vector3(gros, gros, l))]); };
      const w = s[4], ym = z => sol(0, Math.min(z, s[1] - .01));
      for (let z = s[0]; z < s[1] - .1; z += 8) {
        const z2 = Math.min(z + 8, s[1]);
        for (const c of [-1, 1]) {
          const x = c * (w + .3), yb = sol(c * (w - .01), z), yb2 = sol(c * (w - .01), Math.min(z2, s[1] - .01));
          barre(fer, x, yb, z, x, yb + 1.3, z, .18); barre(rail, x, yb + 1.3, z, x, yb2 + 1.3, z2, .16); barre(rail, x, yb + .7, z, x, yb2 + .7, z2, .1);
          barre(acier, c * w * .8, ym(z) - .7, z, c * w * .8, ym(z2) - .7, z2, .5);
          barre(acier, c * w * .8, ym(z) - 4.5, z, c * w * .8, ym(z2) - 4.5, z2, .4);
          barre(acier, c * w * .8, ym(z) - .7, z, c * w * .8, ym(z2) - 4.5, z2, .22);
        }
        barre(acier, -w * .85, ym(z) - .7, z, w * .85, ym(z) - .7, z, .35); barre(acier, -w * .8, ym(z) - 4.5, z, w * .8, ym(z) - .7, z, .2);
      }
      for (let z = s[0] + 8; z < s[1]; z += 45) { const y = ym(z) - 4.5; for (const c of [-1, 1]) { barre(pilier_, c * w * .8, y, z, c * w * 1.1, 0, z, 1.5); } for (let h = y - 30; h > 0; h -= 40) barre(pilier_, -w, h, z, w, h, z, .7); barre(pilier_, -w * .9, y - 30, z, w, y, z, .4); }
    }
    for (const [liste, m] of [[fer, poteau], [rail, mat(0xe8e4da)], [acier, mat(0xb4522c)], [pilier_, pilier]]) if (liste.length) monde.add(new T.Mesh(window.NovaReal.fondre(liste), m));
    arche(N.nom.toUpperCase(), 24, PISTE[0][4]); if (N.radar) arche('RADAR', N.radar, troncon(N.radar)[4]); arche('ARRIVÉE', FIN, troncon(FIN)[4]);
    anneaux = (N.anneaux || []).map(([z, y]) => { const o = new T.Mesh(new T.TorusGeometry(6.5, .7, 10, 40), new T.MeshBasicMaterial({ color: 0xffc21a })); o.position.set(0, y, z); monde.add(o); return { z, o, pris: false }; });
    const bois = new T.MeshLambertMaterial({ map: caisseT }), rouge = new T.MeshLambertMaterial({ map: rayures('#f4f4f4', '#d92d20', 4) }), jaune = new T.MeshLambertMaterial({ map: rayures('#15151a', '#ffb020', 8) });
    obstacles = [];
    (N.caisses || []).forEach(([x, z]) => obstacles.push({ x, z, x0: x, w: 2.2, l: 2.2, amp: 0, fixe: false, o: boite(2.2, 2.2, 2.2, bois, x, sol(x, z) + 1.1, z) }));
    (N.barres || []).forEach(([z, ph]) => obstacles.push({ x: 0, z, x0: 0, w: 7, l: 1, amp: 5.5, ph, fixe: true, o: boite(7, 1.5, 1, rouge, 0, sol(0, z) + 1, z) }));
    (N.tournants || []).forEach(([z, sens]) => { boite(1, 2, 1, poteau, 0, sol(0, z) + 1, z); obstacles.push({ x: 0, z, w: 13, l: .9, tourne: sens * 1.3, fixe: true, o: boite(13, .9, .9, jaune, 0, sol(0, z) + 1, z) }); });
    const brique = mat(0xb5543a), acierP = mat(0x4a505c), bande = new T.MeshLambertMaterial({ map: rayures('#15151a', '#ffb020', 6) });
    (N.murs || []).forEach((z, n) => { for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { const x = -8.2 + i * 3.28, y = sol(0, z) + .75 + k * 1.5; obstacles.push({ type: 'brique', mur: n, x, z, x0: x, y0: y, w: 3.1, l: 1.4, o: boite(3.1, 1.4, 1.4, k % 2 ? brique : bois, x, y, z) }); } });
    (N.presses || []).forEach(([z, x, ph]) => { const y = sol(0, z); for (const c of [-1, 1]) boite(.35, 9, .35, poteau, x + c * 2.6, y + 4.5, z); boite(5.6, .5, 1.2, poteau, x, y + 9, z); const bloc = boite(4.4, 2.2, 3, bande, x, y + 6, z), tige = boite(.8, 6, .8, acierP, x, y + 9, z); obstacles.push({ type: 'presse', x, z, x0: x, y: y, ph, o: bloc, tige }); });
    (N.marteaux || []).forEach(([z, ph]) => { const y = sol(0, z); for (const c of [-1, 1]) boite(.6, 13, .6, poteau, c * 12, y + 6.5, z); boite(24.6, .7, .9, poteau, 0, y + 13, z); const pivot = new T.Group(); pivot.position.set(0, y + 13, z); monde.add(pivot);
      cible = pivot; boite(.45, 10.5, .45, acierP, 0, -5.4, 0); boite(4, 3, 3, rouge, 0, -11.3, 0); cible = monde; obstacles.push({ type: 'marteau', x: 0, z, ph, y, o: pivot }); });
    (N.rouleaux || []).forEach(z => { const y = sol(0, z), q = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 21, 14), bande); q.rotation.z = Math.PI / 2; q.position.set(0, y + .25, z); monde.add(q); obstacles.push({ type: 'rouleau', x: 0, z, y, o: q }); });
    turbos = (N.turbos || []).map(z => { const s = troncon(z), pente = (s[3] - s[2]) / (s[1] - s[0]); for (let k = 0; k < 3; k++) for (const c of [-1, 1]) { const f = boite(4.2, .12, 1.1, new T.MeshBasicMaterial({ color: 0x2dff9a }), c * 1.6, sol(0, z + k * 3) + .15, z + k * 3); f.rotation.set(-Math.atan(pente), c * .6, 0, 'YXZ'); } return z; });
    cible = S;
  }
  // mer, île et ville lointaine
  const mer = new T.Mesh(new T.PlaneGeometry(6000, 6000), new T.MeshPhongMaterial({ map: eau, shininess: 80, specular: 0x88aacc })); mer.rotation.x = -Math.PI / 2; S.add(mer);
  for (const [x, z, w, l] of [[-330, 420, 300, 520], [380, 800, 340, 400]]) {
    boite(w, 3, l, mat(0xcdbf9c), x, 1.5, z);
    const m = new T.InstancedMesh(boiteG, new T.MeshLambertMaterial({ map: fenetres }), 60), o = new T.Object3D();
    for (let i = 0; i < 60; i++) { const h = 10 + (i * 37) % 48; o.position.set(x - w / 2 + 20 + (i % 6) * (w - 40) / 5, 3 + h / 2, z - l / 2 + 20 + Math.floor(i / 6) * (l - 40) / 9); o.scale.set(18, h, 18); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    S.add(m);
  }
  for (let i = 0; i < 24; i++) { const b = boite(34, 1, 2.2, mat(0xbfe0f5), (i * 173) % 500 - 250, .8, (i * 97) % 1100 - 60); b.rotation.y = .2; }
  function panneau(t, fond, x, y, z, w) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d');
    g.fillStyle = fond; g.fillRect(0, 0, 512, 112); g.fillStyle = '#fff'; g.font = 'italic 900 56px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 60, 490);
    const o = new T.Mesh(new T.PlaneGeometry(w, w * 112 / 512), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); o.position.set(x, y, z); o.rotation.y = Math.PI; cible.add(o);
  }
  function arche(t, z, l) { const y = sol(0, z); for (const c of [-1, 1]) boite(.6, 9, .6, mat(0x2b303b), c * (l + .8), y + 4.5, z); panneau(t, '#e0362c', 0, y + 9, z, l * 2 + 2); }
  // voiture et état de l'essai
  let auto = null, idAuto = -1, ancienReplacer = null;
  const e = {};
  const SOLIDITE = { 'Moto sportive': 1.6, 'Moto trail': 1.15, 'Moto': 1.45, 'Tout-terrain': .6, 'Pick-up': .65, 'Rallye': .7, 'Berline': .9, 'Supercar': 1.25, 'Hypercar': 1.3, 'Citadine': 1.15 };
  const solidite = () => SOLIDITE[j.auto().type] || 1;
  function message(t, d) { e.texte = t; e.duree = d || 3; }
  function poser(z) { Object.assign(e, { x: 0, z, y: sol(0, z), vy: 0, vx: 0, vz: 0, r: 0, cap: 0, air: false, pitch: 0, roule: 0 }); C.position.set(0, e.y + 5, z - 11); }
  function recommencer() {
    Object.assign(e, { degats: 0, chrono: 0, parti: false, vmax: 0, radar: 0, points: 0, passage: 0, fini: false, casse: 0, braq: 0, choc: 0, turbo: 0 });
    obstacles.forEach(q => { q.o.visible = true; q.casse = false; if (q.type === 'brique') { q.o.position.set(q.x0, q.y0, q.z); q.o.rotation.set(0, 0, 0); } else if (!q.type && !q.tourne) { q.o.position.set(q.x0, sol(q.x0, q.z) + (q.fixe ? 1 : 1.1), q.z); q.o.rotation.set(0, 0, 0); q.x = q.x0; } }); anneaux.forEach(a => { a.pris = false; a.o.material.color.set(0xffc21a); });
    poser(0); j.abimer(auto, 0); fxD.raz(); e.noyade = 0; auto.roues.forEach(w => w.p.visible = true); message('Accélère ! Il faut de l\u2019élan pour passer les vides.', 4);
  }
  function abime(d) {
    e.degats = Math.min(100, e.degats + d * solidite()); j.abimer(auto, e.degats); j.sons.portiere();
    const p = { x: e.x, y: e.y, z: e.z }, v = { x: e.vx, z: e.vz }, c = auto.peint.color.getHex(), bas = Math.max(0, sol(e.x, e.z));
    if (e.degats >= 100 && !e.casse) { e.casse = 3.5; e.air = true; e.vy = 11; auto.roues.forEach(w => w.p.visible = false); fxD.explosion(p, v, c, bas); message('Voiture détruite ! On recommence.', 3.5); }
    else fxD.choc(p, v, Math.min(24, d * 1.2), c, bas, d > 20);
  }
  function replacer() { if (e.fini) return recommencer(); poser(e.passage ? N.reprises[e.passage - 1][1] : 0); }

  function arrivee() {
    e.fini = true;
    const etoiles = 1 + (e.degats < 45 ? 1 : 0) + (e.chrono < N.temps ? 1 : 0), gain = vipGain(150 + etoiles * 150 + e.points);
    P.credits += gain; j.compter('defis'); P.defi = P.defi || {};
    const i = (niveau ? niveau + ':' : '') + P.voiture, a = P.defi[i], record = !a || e.chrono < a.t;
    if (record) P.defi[i] = { t: +e.chrono.toFixed(1), v: Math.round(e.vmax * 3.6), d: Math.round(e.degats) };
    message('★'.repeat(etoiles) + '☆'.repeat(3 - etoiles) + (e.degats < 30 ? ' · Voiture très solide' : e.degats < 65 ? ' · Solidité correcte' : ' · Voiture fragile') + ' · ' + e.chrono.toFixed(1) + ' s · solidité ' + Math.round(100 - e.degats) + ' % · pointe ' + Math.round(e.vmax * 3.6) + ' km/h · +' + gain + ' cr' + (record ? ' · record !' : '') + ' (Replacer pour rejouer)', 1e9);
    j.sons.applaudir(3); j.sauver();
  }

  function boucle(dt, t) {
    const cmd = e.fini || e.casse || e.noyade ? { volant: 0, frein: e.fini } : j.commandes();
    if (cmd.gaz) e.parti = true;
    if (e.parti && !e.fini && !e.casse) e.chrono += dt;
    e.braq += (cmd.volant - e.braq) * Math.min(1, 9 * dt);
    let glisse = 0, v = Math.hypot(e.vx, e.vz);
    const reg = j.reglages(0, 1, e.degats * .6); reg.acc *= 1.1;
    if (e.turbo > 0) { e.turbo -= dt; reg.vmax *= 1.35; reg.acc *= 2.2; }
    const y0 = e.y;
    if (!e.air) {
      // la pente fait gagner ou perdre de la vitesse, les parois du tube ramènent au centre
      const s = troncon(e.z), pz = s ? (s[3] - s[2]) / (s[1] - s[0]) : 0;
      const dx = s && s[5] === 'tube' ? (sol(Math.min(12.9, e.x + .2), e.z) - sol(Math.max(-12.9, e.x - .2), e.z)) / .4 : 0;
      e.vz -= G * pz * Math.cos(e.cap) * .55 * dt; e.vx -= G * dx * .5 * dt;
      const c = { x: e.x, z: e.z, h: e.cap, vx: e.vx, vz: e.vz, r: e.r };
      const res = window.NovaConduite(c, { gaz: cmd.gaz, frein: e.fini && v < 1 ? false : cmd.frein, main: cmd.main, volant: e.braq }, reg, dt);
      glisse = res.glisse; feuxStop(auto.g, cmd.frein || cmd.main); Object.assign(e, { x: c.x, z: c.z, cap: c.h, vx: c.vx, vz: c.vz, r: c.r });
    } else { e.x += e.vx * dt; e.z += e.vz * dt; }
    // contact avec la piste
    const gy = sol(e.x, e.z), libre = y0 + e.vy * dt - G * dt * dt / 2;
    if (gy < libre - .03) { e.air = true; e.y = libre; e.vy -= G * dt; }
    else if (y0 >= gy - 2) {
      if (e.air) {
        const s = troncon(e.z), pente = (s[3] - s[2]) / (s[1] - s[0]), choc = pente * e.vz - e.vy;
        if (choc > N.seuil) { abime((choc - N.seuil) * 1.3); message('Atterrissage brutal !'); e.vx *= .85; e.vz *= .85; }
        e.air = false; e.vy = pente * e.vz;
      } else e.vy = Math.max(-35, Math.min(35, (gy - y0) / dt));
      e.y = gy;
    } else { e.air = true; e.y = libre; e.vy -= G * dt; }
    if (e.y < BAS && !e.casse && !e.noyade) { e.noyade = 2.2; message('Trop court ! Plouf…', 2.2); }
    if (e.noyade) {
      if (e.y < 1 && !e.plouf) { e.plouf = true; fxD.eclaboussure({ x: e.x, y: 0, z: e.z }); j.sons.portiere(); }
      if (e.plouf) { e.y = -1; e.vx *= .9; e.vz *= .9; e.vy = 0; e.noyade -= dt; }
      if (e.noyade <= 0) { e.noyade = 0; e.plouf = false; const d = e.degats + 12 * solidite(); replacer(); e.degats = Math.min(99, d); j.abimer(auto, e.degats); message('Tombée à la mer ! Prends plus d\u2019élan.'); }
    }
    v = Math.hypot(e.vx, e.vz); e.vmax = Math.max(e.vmax, v);
    // obstacles
    e.choc -= dt;
    for (const q of obstacles) {
      if (q.type === 'presse') {
        const s_ = Math.sin(t * 1.9 + q.ph), h = 1.1 + Math.max(0, Math.min(1, s_ * 1.6 + .5)) * 5.4; q.o.position.y = q.y + h; q.tige.position.y = q.y + h + 4;
        if (Math.abs(e.x - q.x) < 3 && Math.abs(e.z - q.z) < 3 && h < 3 && e.choc <= 0) { e.choc = 1; abime(h < 1.8 ? 16 : 10); message('Écrasée par la presse !'); e.vz *= -.3; e.vx = e.x >= q.x ? 5 : -5; e.z -= 2; }
        continue;
      }
      if (q.type === 'marteau') {
        const a = Math.sin(t * 1.5 + q.ph) * 1.05; q.o.rotation.z = a; const bx = Math.sin(a) * 11.3, by = 13 - Math.cos(a) * 11.3;
        if (Math.abs(e.z - q.z) < 3 && Math.abs(e.x - bx) < 3 && by < 4 && e.choc <= 0) { e.choc = 1; abime(14); message('Coup de marteau !'); e.vx = Math.cos(t * 1.5 + q.ph) * 14; e.vz *= .4; }
        continue;
      }
      if (q.type === 'rouleau') { q.o.rotation.x += dt * 3; if (!e.air && Math.abs(e.z - q.z) < 1.6 && v > 3 && e.choc <= 0) { e.choc = .5; abime(2 + v * .06); e.air = true; e.vy = Math.min(11, v * .3); e.y += .9; e.vz *= .8; } continue; }
      if (q.type === 'brique') {
        if (q.casse) { q.vy -= G * dt; q.o.position.x += q.vx * dt; q.o.position.y += q.vy * dt; q.o.position.z += q.vz * dt; q.o.rotation.x += 6 * dt; q.o.rotation.z += 4 * dt; if (q.o.position.y < q.y0 - 40) q.o.visible = false; continue; }
        if (Math.abs(e.x - q.x) < 2.6 && Math.abs(e.z - q.z) < 2.9 && e.y < q.y0 + 1.2) {
          if (e.choc <= 0) { e.choc = .6; abime(3 + v * .16); message('Mur défoncé !'); e.vx *= .6; e.vz *= .6; }
          for (const b of obstacles) if (b.mur === q.mur && b.type === 'brique' && !b.casse && Math.abs(b.x0 - e.x) < 4.5) Object.assign(b, { casse: true, vx: (b.x0 - e.x) * 3, vy: 6 + Math.abs(e.vz) * .15 + (b.y0 % 3) * 2, vz: e.vz * 1.3 + 4 });
        }
        continue;
      }
      if (q.amp) { q.x = Math.sin(t * 1.6 + q.ph) * q.amp; q.o.position.x = q.x; }
      if (q.tourne) {                                        // bras tournant : on se place dans son repère
        const a = t * q.tourne; q.o.rotation.y = a;
        const long = (e.x - q.x) * Math.cos(a) - (e.z - q.z) * Math.sin(a), large = (e.x - q.x) * Math.sin(a) + (e.z - q.z) * Math.cos(a);
        if (Math.abs(long) < q.w / 2 + .6 && Math.abs(large) < 1.8 && e.y < q.o.position.y + 1 && e.choc <= 0) { e.choc = .8; abime(4 + v * .25); message('Coup de bras !'); e.vz = -5; e.vx = large > 0 ? 4 : -4; e.z -= 1.5; }
        continue;
      }
      if (q.casse) { q.o.position.y += 14 * dt; q.o.position.z += 25 * dt; q.o.rotation.x += 9 * dt; q.o.rotation.z += 5 * dt; if (q.o.position.y > sol(0, q.z) + 30) q.o.visible = false; continue; }
      if (Math.abs(e.x - q.x) < q.w / 2 + 1 && Math.abs(e.z - q.z) < q.l / 2 + 2.1 && e.y < q.o.position.y + 1.2 && e.choc <= 0) {
        e.choc = .6; abime(4 + v * .3); message('Choc !');
        if (q.fixe) { e.vz = -6; e.vx *= .3; e.z = q.z - q.l / 2 - 2.3; } else { q.casse = true; e.vx *= .6; e.vz *= .6; }
      }
    }
    // les caisses cassées reviennent à leur place à l'essai suivant
    if (!e.fini) {
      anneaux.forEach(a => { if (!a.pris && Math.abs(e.z - a.z) < v * dt + 1.5 && Math.hypot(e.x, e.y + 1 - a.o.position.y) < 6.5) { a.pris = true; e.points += 150; a.o.material.color.set(0x2dff6a); j.compter('anneaux'); message('Anneau traversé : +150'); j.sons.applaudir(1); } });
      for (const z of turbos) if (!e.air && e.z > z - 1 && e.z < z + 7 && Math.abs(e.x) < 4.5 && e.turbo < 2) { e.turbo = 2.5; e.vx += Math.sin(e.cap) * 8; e.vz += Math.cos(e.cap) * 8; j.sons.klaxon(); message('TURBO !', 1.5); }
      if (N.radar && !e.radar && e.z > N.radar) { e.radar = Math.round(v * 3.6); message('Radar : ' + e.radar + ' km/h'); }
      N.reprises.forEach(([z], i) => { if (e.z > z && e.passage <= i && !e.air) e.passage = i + 1; });
      if (e.z >= FIN && !e.air) arrivee();
    }
    if (e.casse) { e.casse -= dt; if (e.casse <= 0) recommencer(); }

    // voiture : assiette, roulis, roues
    const s = troncon(e.z);
    const assiette = e.air ? -Math.atan2(e.vy, Math.max(8, v)) * .7 : s ? -Math.atan((s[3] - s[2]) / (s[1] - s[0])) * Math.cos(e.cap) : 0;
    const roulis = !e.air && s && s[5] === 'tube' ? Math.atan((sol(Math.min(12.9, e.x + .5), e.z) - sol(Math.max(-12.9, e.x - .5), e.z))) * Math.cos(e.cap) : 0;
    e.pitch += (assiette - e.pitch) * Math.min(1, 8 * dt); e.roule += (roulis - e.roule) * Math.min(1, 8 * dt);
    if (e.casse) { e.pitch += dt * 5; e.roule += dt * 7; }
    auto.g.position.set(e.x, e.y, e.z); auto.g.rotation.set(e.pitch, e.cap, e.roule + (auto.pilote ? e.braq * Math.min(1, v / 18) * .5 : 0), 'YXZ');
    const bas = sol(e.x, e.z); ombre.visible = bas > -1e9 && bas <= e.y + .5;
    if (ombre.visible) { const s2 = troncon(e.z), haut_ = Math.max(0, e.y - bas); ombre.position.set(e.x, bas + .06, e.z); ombre.rotation.set(-Math.PI / 2 - Math.atan((s2[3] - s2[2]) / (s2[1] - s2[0])), 0, e.cap); ombre.material.opacity = Math.max(.15, 1 - haut_ / 25); ombre.scale.setScalar(1 + haut_ / 30); }
    e.fume -= dt; if (!(e.fume > 0)) { e.fume = .08; if (e.degats > 45) fxD.fumee({ x: e.x + Math.sin(e.cap) * 1.8, y: e.y, z: e.z + Math.cos(e.cap) * 1.8 }, e.degats > 75); if (!e.air && glisse > 4) fxD.poussiere({ x: e.x, y: e.y, z: e.z }); } auto.g.visible = P.vue % 4 !== 2;
    const av = e.vx * Math.sin(e.cap) + e.vz * Math.cos(e.cap);
    auto.roues.forEach((w, i) => { if (i < 2) w.p.rotation.y = -e.braq * .45; w.r.rotation.x += av * dt / .47; });
    // caméra
    const [, dist, haut, regard] = j.VUES[P.vue % 4], fx = Math.sin(e.cap), fz = Math.cos(e.cap);
    const but = new T.Vector3(e.x - fx * dist, e.y + haut + (P.vue % 4 < 2 ? 1.5 : 0), e.z - fz * dist);
    const dedans = P.vue % 4 === 2; window.NovaRegard.suivre(Math.hypot(e.vx, e.vz), dt); if (!dedans) window.NovaRegard.tourner(but, e.x, e.z);
    if (dedans) C.position.copy(but); else if (!e.noyade) C.position.lerp(but, window.NovaRegard.actif() ? 1 : 1 - Math.exp(-9 * dt));
    window.NovaCam(C, e.noyade ? 0 : Math.hypot(e.vx, e.vz), dt, true);
    if (e.noyade) C.lookAt(e.x, e.y, e.z); else { const vers = Math.atan2(fx, fz) + window.NovaRegard.a, devant = dedans ? 9 : 9 * Math.max(0, Math.cos(window.NovaRegard.a)); C.lookAt(e.x + Math.sin(vers) * devant, e.y + regard + e.vy * .12, e.z + Math.cos(vers) * devant); }
    fxD.maj(dt, C); dome.position.copy(C.position); eau.offset.x += dt * .004; eau.offset.y += dt * .0025;
    // interface
    e.duree -= dt;
    $('vit').textContent = Math.round(v * 3.6) + ' km/h';
    $('chr').innerHTML = 'Solidité ' + Math.round(100 - e.degats) + ' %<br>Temps ' + e.chrono.toFixed(1) + ' s<br>Arrivée ' + Math.max(0, Math.round(FIN - e.z)) + ' m';
    $('annonce').textContent = e.duree > 0 ? e.texte : ''; $('annonce').hidden = e.duree <= 0;
    j.sons.effets(av, glisse, dt, false);
    j.R.render(S, C);
  }
  function preparer() {
    if (idAuto !== P.voiture) { if (auto) S.remove(auto.g); auto = j.voiture(0x1f5fe0, P.voiture); S.add(auto.g); idAuto = P.voiture; }
    j.habiller(auto);
  }
  const caches = ['sortir', 'action', 'minicarte', 'enligne', 'parler', 'histoire', 'metier', 'photo', 'signaux'];
  function entrer(i) {
    construire(i || 0); preparer(); caches.forEach(id => $(id).hidden = true);
    ancienReplacer = $('replacer').onclick; $('replacer').onclick = replacer; recommencer();
  }
  function quitter() { $('replacer').onclick = ancienReplacer; $('sortir').hidden = false; $('minicarte').hidden = false; $('photo').hidden = false; $('signaux').hidden = false; $('annonce').hidden = true; j.arreter(); }
  function image() {
    construire(0); preparer(); poser(382); auto.g.position.set(2, sol(2, 382) + 4, 392); auto.g.rotation.set(-.4, .5, 0, 'YXZ');
    const c = new T.PerspectiveCamera(55, 1.5, .5, 2600); c.position.set(18, 162, 372); c.lookAt(-2, 148, 410);
    return j.photo(S, c);
  }
  function redimensionner(w, h) { C.aspect = w / h; C.fov = w < h ? 82 : 66; C.updateProjectionMatrix(); }
  return { etat: () => e, NIVEAUX, boucle, entrer, quitter, image, redimensionner };
};
