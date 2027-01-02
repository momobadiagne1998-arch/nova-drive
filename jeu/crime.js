/* Braquages du mode RP : banque et bijouterie, poursuite de la police, arrestation, prison. Argent et lieux fictifs. */
window.NovaCrime = function (o) {
  const T = THREE, $ = o.$, P = o.P, e = o.e, PAS = 60;
  const CIBLES = { banque: { nom: 'la banque', butin: 1500, duree: 7, amende: 500, action: '💰 Braquer la banque' }, bijou: { nom: 'la bijouterie', butin: 900, duree: 4.5, amende: 300, action: '💎 Voler la bijouterie' } };
  const ATTENTE = 90000;
  let k = null;        // braquage en cours
  const dates = () => (P.rp.braquages = P.rp.braquages || {});
  const repos = id => Math.max(0, Math.ceil((ATTENTE - (Date.now() - (dates()[id] || 0))) / 1000));
  // ---------- voitures de police ----------
  const blanc = new T.MeshStandardMaterial({ color: 0xf2f4f8, roughness: .35, metalness: .3 });
  const rouge = new T.MeshBasicMaterial({ color: 0xff2030 }), bleu = new T.MeshBasicMaterial({ color: 0x2060ff });
  const ecrit = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#12286b'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = 'bold 44px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', 128, 34); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), side: T.DoubleSide }); })();
  let flotte = null;
  function creer() {
    if (flotte) return flotte;
    return flotte = [0, 1, 2].map(() => {
      const g = o.copie(0);
      g.traverse(m => { if (m.isMesh && m.material.clearcoat !== undefined) m.material = blanc; });
      const feux = [-.33, .33].map(x => { const f = new T.Mesh(new T.BoxGeometry(.55, .2, .36), rouge); f.position.set(x, 1.72, -.1); g.add(f); return f; });
      for (const c of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(1.7, .42), ecrit); p.position.set(c * 1.13, .82, -.1); p.rotation.y = c * Math.PI / 2; g.add(p); }
      g.visible = false; return { g, feux, x: 0, z: 0, de: null, vers: null, u: 0, direct: false };
    });
  }
  const noeud = v => Math.max(-3, Math.min(3, Math.round(v / PAS)));
  const voisins = n => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: n.i + a, k: n.k + b })).filter(v => Math.abs(v.i) <= 3 && Math.abs(v.k) <= 3);
  function suivant(n, avant, but) {
    const tous = voisins(n), c = tous.filter(v => !avant || v.i !== avant.i || v.k !== avant.k);
    return (c.length ? c : tous).sort((a, b) => Math.hypot(a.i * PAS - but.x, a.k * PAS - but.z) - Math.hypot(b.i * PAS - but.x, b.k * PAS - but.z))[0];
  }
  const joueur = () => e.aPied ? { x: e.px, z: e.pz } : { x: e.x, z: e.z };
  function placerPolice() {
    const q = joueur(), i = noeud(q.x), j = noeud(q.z);
    const departs = [[1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [0, -2], [-2, 0], [0, 2]].map(([a, b]) => ({ i: i + a, k: j + b })).filter(n => Math.abs(n.i) <= 3 && Math.abs(n.k) <= 3);
    creer().forEach((c, n) => { const d = departs[n % departs.length]; c.de = d; c.vers = suivant(d, null, q); c.u = 0; c.x = d.i * PAS; c.z = d.k * PAS; c.direct = false; c.g.visible = true; c.g.position.set(c.x, 0, c.z); });
  }
  function rouler(c, n, dt) {
    const q = joueur(), d = Math.hypot(q.x - c.x, q.z - c.z), v = d > 70 ? 21 : d > 25 ? 15 : 10;
    let cap = c.g.rotation.y;
    if (d < 30 || Math.max(Math.abs(q.x), Math.abs(q.z)) > 200 && d < 90) {
      c.direct = true;
      if (d > 3.6 + n * .4) {
        const pas = Math.min(v * dt, d - 3.4); cap = Math.atan2(q.x - c.x, q.z - c.z);
        const [x, z] = o.collisions(c.x + Math.sin(cap) * pas, c.z + Math.cos(cap) * pas, 1.1); c.x = x; c.z = z;
      }
    } else {
      if (c.direct) { c.direct = false; c.de = { i: noeud(c.x), k: noeud(c.z) }; c.vers = suivant(c.de, null, q); c.u = 0; }
      // les voitures de renfort visent les côtés pour encercler
      const but = { x: q.x + [0, 60, -60][n], z: q.z + [0, 0, 60][n] };
      c.u += v * dt / PAS;
      if (c.u >= 1) { c.u -= 1; const avant = c.de; c.de = c.vers; c.vers = suivant(c.de, avant, d < 100 ? q : but); }
      const dx = c.vers.i - c.de.i, dz = c.vers.k - c.de.k, cx = (c.de.i + dx * c.u) * PAS - dz * 3.4, cz = (c.de.k + dz * c.u) * PAS + dx * 3.4, r = Math.min(1, 6 * dt);
      c.x += (cx - c.x) * r; c.z += (cz - c.z) * r; cap = Math.atan2(dx, dz);
    }
    c.g.position.set(c.x, 0, c.z); c.g.rotation.y = cap;
    return d;
  }
  const ranger = () => { if (flotte) flotte.forEach(c => c.g.visible = false); };
  // ---------- braquage ----------
  function demarrer(id) {
    if (k) return;
    const C = CIBLES[id];
    if (!e.aPied) return o.message(Math.abs(e.v) > 2 ? 'Arrête la voiture, puis appuie sur Sortir.' : 'Sors de la voiture pour entrer.');
    if (repos(id)) return o.message('Trop risqué pour le moment. Reviens dans ' + repos(id) + ' s.');
    o.avant(); k = { id, C, phase: 'coffre', t: 0, arret: 0, loin: 0, bip: 0, x: e.px, z: e.pz };
    o.message('Tu forces le coffre… Ne t’éloigne pas !', C.duree);
  }
  function maj(dt, t) {
    if (!k || k.phase === 'prison') return;
    k.t += dt;
    if (k.phase === 'coffre') {
      if (!e.aPied || Math.hypot(e.px - k.x, e.pz - k.z) > 7) { k = null; return o.message('Tu as abandonné le braquage.'); }
      if (k.t >= k.C.duree) { k.phase = 'fuite'; k.t = 0; dates()[k.id] = Date.now(); placerPolice(); o.sons.portiere(); o.message('Tu as le butin ! La police arrive : cours à ta voiture et sème-la.', 7); o.sauver(); }
      return;
    }
    k.bip -= dt; if (k.bip <= 0) { k.bip = 1.1; o.sons.sirene(); }
    const clignote = Math.floor(t * 6) % 2;
    let proche = 1e9;
    flotte.forEach((c, n) => { proche = Math.min(proche, rouler(c, n, dt)); c.feux[0].material = clignote ? rouge : bleu; c.feux[1].material = clignote ? bleu : rouge; });
    const bloque = e.aPied ? proche < 5 : proche < 5.5 && Math.abs(e.v) < 4;
    k.arret = bloque ? k.arret + dt : Math.max(0, k.arret - dt);
    k.loin = proche > 75 ? k.loin + dt : Math.max(0, k.loin - dt * 2);
    if (k.arret >= 2) return arreter();
    if (k.loin >= 10) {
      const gain = window.vipGain(k.C.butin); P.credits += gain; P.rp.evasions = (P.rp.evasions || 0) + 1; k = null; ranger(); o.sons.applaudir(1.5); o.sauver();
      o.message('Tu as semé la police ! Butin : +' + gain + ' crédits.', 7);
    }
  }
  const texte = () => !k ? '' : k.phase === 'coffre' ? '<br>Coffre ' + Math.round(Math.min(1, k.t / k.C.duree) * 100) + ' %' : k.phase === 'fuite' ? '<br>🚨 Recherché · butin ' + k.C.butin + '<br>' + (k.arret > 0 ? 'Arrestation ' + Math.round(k.arret * 50) + ' %' : 'Évasion ' + Math.round(k.loin * 10) + ' %') : '';
  // ---------- arrestation et prison ----------
  const boite = document.createElement('div'); boite.id = 'prison'; boite.hidden = true; $('jeu').appendChild(boite);
  const style = document.createElement('style');
  style.textContent = '#prison{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;box-sizing:border-box;text-align:center;color:#fff;background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 54px,#5b6270 54px 60px,#9aa2b1 60px 64px,#3a404c 64px 68px),linear-gradient(#262a33,#15171d)}' +
    '#prison[hidden]{display:none}#prison button{position:static;width:auto;height:auto;transform:none}#prison .carton{background:rgba(8,10,18,.93);border-radius:16px;padding:14px 18px;max-width:92%}#prison h2{margin:0 0 6px;font:italic 900 22px system-ui}#prison p{margin:4px 0 10px;font:14px system-ui}' +
    '#prison button.choix{margin:4px;padding:12px 16px;border:0;border-radius:12px;font:800 14px system-ui;background:#ffb020;color:#1a1200}#prison button.choix:disabled{background:#555b68;color:#aab}' +
    '#toilettes{display:flex;gap:14px;justify-content:center}.wc{position:relative;width:150px;height:170px}.wc svg{width:100%;height:100%}.tache{width:34px;height:34px;border:0;padding:0;background:radial-gradient(circle,#6b4a1f 0 45%,rgba(107,74,31,.55) 60%,transparent 70%);border-radius:50%}#prison button.tache{position:absolute;width:34px;height:34px}';
  document.head.appendChild(style);
  function carton(titre, lignes) {
    boite.textContent = ''; const c = document.createElement('div'); c.className = 'carton';
    const h = document.createElement('h2'); h.textContent = titre; const p = document.createElement('p'); p.textContent = lignes; c.append(h, p); boite.append(c); boite.hidden = false; return c;
  }
  function bouton(c, libelle, faire, off) { const b = document.createElement('button'); b.className = 'choix'; b.textContent = libelle; b.disabled = !!off; b.onclick = faire; c.append(b); return b; }
  function arreter() {
    const C = k.C; k.phase = 'prison'; ranger(); P.rp.casier = (P.rp.casier || 0) + 1; o.sons.portiere(); o.sauver();
    const c = carton('🚔 Arrêté !', 'La police a repris le butin. Pour sortir de prison, paie l’amende ou nettoie les toilettes.');
    bouton(c, 'Payer ' + C.amende + ' crédits', () => { P.credits -= C.amende; sortir('Amende payée. Tu es libre.'); }, P.credits < C.amende);
    bouton(c, '🧽 Nettoyer les toilettes', nettoyage);
  }
  const WC = '<svg viewBox="0 0 150 170"><rect x="35" y="6" width="80" height="56" rx="8" fill="#eef1f5" stroke="#9aa2b1" stroke-width="3"/><rect x="66" y="0" width="18" height="9" rx="3" fill="#8b93a3"/><path d="M18 68h114c0 40-22 56-36 62l6 32H48l6-32C40 124 18 108 18 68z" fill="#f7f9fc" stroke="#9aa2b1" stroke-width="3"/><ellipse cx="75" cy="72" rx="60" ry="17" fill="#fff" stroke="#9aa2b1" stroke-width="3"/><ellipse cx="75" cy="73" rx="44" ry="11" fill="#9fd8ee"/></svg>';
  function nettoyage() {
    let reste = 0;
    const c = carton('🧽 Corvée de nettoyage', 'Touche chaque tache trois fois pour la frotter.'), rang = document.createElement('div'); rang.id = 'toilettes'; c.append(rang);
    const compte = document.createElement('p'); c.append(compte);
    const dire = () => { compte.textContent = reste ? 'Taches restantes : ' + reste : 'Tout brille !'; };
    for (let i = 0; i < 3; i++) {
      const wc = document.createElement('div'); wc.className = 'wc'; wc.innerHTML = WC; rang.append(wc);
      for (const [x, y] of [[50, 24], [24, 74], [92, 68], [58, 108]]) {
        const s = document.createElement('button'); s.className = 'tache'; s.setAttribute('aria-label', 'Tache');
        s.style.left = (x + Math.random() * 12 - 6) + 'px'; s.style.top = (y + Math.random() * 12 - 6) + 'px'; let coups = 0; reste++;
        s.onclick = () => { coups++; o.sons.frotter(); if (coups < 3) { s.style.opacity = 1 - coups * .3; return; } s.remove(); reste--; dire(); if (!reste) bouton(c, 'Sortir de prison', () => sortir('Peine terminée. Tu es libre.')); };
        wc.append(s);
      }
    }
    dire();
  }
  function sortir(message) { boite.hidden = true; k = null; o.liberer(); o.message(message, 6); o.sauver(); }
  function annuler() { if (k && k.phase === 'prison') return; k = null; ranger(); }
  return {
    CIBLES, demarrer, maj, texte, annuler,
    actif: () => !!k, enPrison: () => !!k && k.phase === 'prison',
    libelle: id => repos(id) ? 'Patiente ' + repos(id) + ' s' : CIBLES[id].action,
    police: () => k && k.phase === 'fuite' ? flotte : [],
    etat: () => k
  };
};
