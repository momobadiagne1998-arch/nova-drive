/* Métiers du mode RP : six métiers, chacun avec sa façon de travailler, des niveaux et une paie. */
window.NovaMetiers = function (o) {
  const T = THREE, $ = o.$, P = o.P, e = o.e, PAS = 60;
  const LISTE = [
    { id: 'taxi', ico: '🚕', nom: 'Chauffeur de taxi', info: 'Conduis doucement : les chocs font perdre le pourboire.' },
    { id: 'livreur', ico: '📦', nom: 'Livreur', info: 'Trois colis à livrer contre la montre.' },
    { id: 'ambulance', ico: '🚑', nom: 'Ambulancier', info: 'Emmène le blessé à l’hôpital avant la fin du temps.' },
    { id: 'police', ico: '🚓', nom: 'Policier', info: 'Rattrape le fuyard et colle-le 4 secondes.' },
    { id: 'depanneur', ico: '🛠️', nom: 'Dépanneur', info: 'Remorque une voiture en panne jusqu’au garage.' },
    { id: 'eboueur', ico: '🗑️', nom: 'Agent de propreté', info: 'Vide six poubelles dans la ville.' },
    { id: 'navette', ico: '🏨', nom: 'Navette d’hôtel', info: 'Va chercher trois touristes et ramène-les à l’hôtel.' },
    { id: 'repas', ico: '🍲', nom: 'Livreur de repas', info: 'Deux plats à livrer chauds. Les chocs les renversent.' },
    { id: 'guide', ico: '🦒', nom: 'Guide safari', info: 'Montre les quatre animaux de la savane à un visiteur.' }
  ];
  const faits = () => (P.rp.metiers = P.rp.metiers || {});
  const niveau = id => 1 + Math.floor((faits()[id] || 0) / 3);
  const prime = id => 1 + .15 * (niveau(id) - 1);
  let m = null;
  const hasard = () => ({ x: (Math.floor(Math.random() * 5) - 2) * PAS + 3.4, z: (Math.floor(Math.random() * 4) - 2) * PAS + 30 });
  function loinDe(a, min) { let p; for (let i = 0; i < 40; i++) { p = hasard(); if (Math.hypot(p.x - a.x, p.z - a.z) > (min || 70)) break; } return p; }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // accessoires
  const objets = [];
  const ajouter = g => { o.S.add(g); objets.push(g); return g; };
  function client(p) { const g = ajouter(window.NovaReal.personne(3 + Math.floor(Math.random() * 20))); g.position.set(p.x + 4.6, .1, p.z); g.rotation.y = -Math.PI / 2; return g; }
  const binG = new T.CylinderGeometry(.55, .45, 1.3, 12), binM = new T.MeshLambertMaterial({ color: 0x1f7a45 }), couvM = new T.MeshLambertMaterial({ color: 0x14532f });
  function poubelle(p) { const g = new T.Group(), c = new T.Mesh(binG, binM), k = new T.Mesh(binG, couvM); c.position.y = .75; k.position.y = 1.45; k.scale.set(1.08, .1, 1.08); c.castShadow = true; g.add(c, k); g.position.set(p.x + 3, 0, p.z); return ajouter(g); }
  const rampe = new T.Group(); rampe.userData.fixe = true; const rougeM = new T.MeshBasicMaterial({ color: 0xff2030 }), bleuM = new T.MeshBasicMaterial({ color: 0x2060ff });
  const feux = [-.32, .32].map(x => { const f = new T.Mesh(new T.BoxGeometry(.52, .2, .34), rougeM); f.position.x = x; rampe.add(f); return f; });
  function nettoyer() { objets.splice(0).forEach(g => o.S.remove(g)); if (rampe.parent) rampe.parent.remove(rampe); o.balise(null); }
  function finir(gain, texte) {
    const id = m.id, avant = niveau(id); gain = Math.round(gain * prime(id));
    faits()[id] = (faits()[id] || 0) + 1; gain = vipGain(gain); P.credits += gain; P.rp.missions++; o.compter('metiers');
    nettoyer(); m = null; o.message(texte + ' +' + gain + ' crédits.' + (niveau(id) > avant ? ' Niveau ' + niveau(id) + ' !' : ''), 7); o.sons.applaudir(1.5); o.sauver();
  }
  function echouer(texte) { nettoyer(); m = null; o.message(texte, 6); }
  const etape = (p, texte, action) => ({ x: p.x, z: p.z, texte, action });
  function demarrer(id) {
    arreter();
    const ici = { x: e.x, z: e.z }, a = loinDe(ici, 45);
    m = { id, i: 0, t: 0, limite: 0, confort: 100, etapes: [], nom: LISTE.find(q => q.id === id).nom };
    if (id === 'taxi') {
      const b = loinDe(a, 120), c = client(a);
      m.base = 180 + dist(a, b) * 1.6;
      m.etapes = [etape(a, 'Va chercher le client.', () => { c.visible = false; o.message('Client à bord. Conduis en douceur.'); }),
        etape(b, 'Dépose le client.', () => { c.visible = true; c.position.set(b.x + 4.6, .1, b.z); })];
      m.fin = () => finir(m.base * (.55 + .45 * m.confort / 100), 'Course terminée, confort ' + Math.round(m.confort) + ' %.');
    } else if (id === 'livreur') {
      let p = a; const pts = [a]; for (let i = 0; i < 3; i++) pts.push(p = loinDe(p, 70));
      const total = pts.slice(1).reduce((s, q, i) => s + dist(q, pts[i]), 0);
      m.etapes = pts.map((q, i) => etape(q, i ? 'Livre le colis ' + i + ' / 3.' : 'Charge les colis.', () => { o.message(i ? 'Colis ' + i + ' livré.' : 'Chargé. Le temps démarre !'); if (!i) m.limite = m.t + Math.round(total / 9 + 25); }));
      m.fin = () => finir(200 + total * 1.2, 'Tournée terminée.');
    } else if (id === 'ambulance') {
      const h = o.lieu('hopital'), c = client(a);
      m.etapes = [etape(a, 'Va chercher le blessé.', () => { c.visible = false; m.limite = m.t + Math.round(dist(a, h) * 1.4 / 11 + 15); o.message('Blessé à bord. Vite, à l’hôpital !'); }),
        etape(h, 'Fonce à l’hôpital (H).', () => { })];
      m.fin = () => finir(280 + dist(a, h) * 1.3 + Math.max(0, m.limite - m.t) * 6, 'Patient sauvé.');
    } else if (id === 'depanneur') {
      const g = o.lieu('garage'), auto = ajouter(o.copie(4)); auto.position.set(a.x + .4, 0, a.z); m.remorque = auto; m.prise = false; m.panne = a;
      m.etapes = [etape(a, 'Rejoins la voiture en panne.', () => { m.prise = true; o.message('Voiture accrochée. Direction le garage.'); }), etape(g, 'Ramène-la au garage (point violet).', () => { })];
      m.fin = () => finir(240 + dist(a, g) * 1.5, 'Dépannage réussi.');
    } else if (id === 'navette') {
      const h = o.lieu('hotel'); let p = ici; const pts = []; for (let i = 0; i < 3; i++) pts.push(p = loinDe(p, 80));
      const gens = pts.map(client);
      m.etapes = [...pts.map((q, i) => etape(q, 'Va chercher le touriste ' + (i + 1) + ' / 3.', () => { gens[i].visible = false; })), etape(h, 'Ramène tout le monde à l’hôtel.', () => { })];
      m.fin = () => finir(300 + pts.reduce((s, q) => s + dist(q, h), 0) * .8, 'Les touristes sont arrivés.');
    } else if (id === 'repas') {
      const r = o.lieu('resto'), c = loinDe(r, 100), d = loinDe(c, 90);
      m.plats = 100;
      m.etapes = [etape(r, 'Prends la commande au restaurant.', () => { m.limite = m.t + Math.round((dist(r, c) + dist(c, d)) * 1.45 / 10 + 12); o.message('Plats chargés. Livre-les sans les renverser !'); }),
        etape(c, 'Livre le premier client.', () => { o.message('Premier client servi.'); }), etape(d, 'Livre le second client.', () => { })];
      m.fin = () => finir((260 + dist(r, c) + dist(c, d)) * (.5 + .5 * m.plats / 100), 'Clients servis, plats intacts à ' + Math.round(m.plats) + ' %.');
    } else if (id === 'guide') {
      const depart = o.lieu('safari'), invite = client(a);
      invite.position.set(depart.x + 6, .1, depart.z);
      m.etapes = [etape(depart, 'Prends le visiteur à l’entrée du safari.', () => { invite.visible = false; o.message('En route pour la savane. Roule sur les pistes.'); }),
        ...o.vues.map((q, i) => etape(q, 'Montre-lui ' + { girafe: 'la girafe', 'éléphant': 'l’éléphant', 'zèbre': 'le zèbre', lion: 'le lion' }[q.espece] + ' (' + (i + 1) + ' / 4).', () => { o.message('Le visiteur prend une photo !'); }))];
      m.fin = () => finir(600, 'Safari réussi, visiteur ravi.');
    } else if (id === 'eboueur') {
      let p = ici; const pts = []; for (let i = 0; i < 6; i++) pts.push(p = loinDe(p, 40));
      const bacs = pts.map(poubelle);
      m.etapes = pts.map((q, i) => etape(q, 'Poubelle ' + (i + 1) + ' / 6.', () => { bacs[i].visible = false; }));
      m.fin = () => finir(520, 'La ville est propre.');
    } else {
      const n = { i: Math.floor(Math.random() * 3) - 1, k: Math.floor(Math.random() * 3) - 1 };
      if (Math.hypot(n.i * PAS - e.x, n.k * PAS - e.z) < 60) n.i = n.i > 0 ? -2 : 2;
      const g = ajouter(o.copie(0)); m.fuyard = { g, de: n, vers: voisin(n, n), u: 0, x: n.i * PAS, z: n.k * PAS }; m.pres = 0; m.limite = 100;
      m.fin = () => finir(450 + Math.max(0, m.limite - m.t) * 4, 'Fuyard arrêté !');
    }
    const gyro = id === 'ambulance' || id === 'police' || id === 'depanneur';
    if (gyro) { const v = o.auto(), h = v.A.cab[2]; rampe.position.set(0, h + .17, v.A.cab[3]); v.g.add(rampe); }
    o.message(m.etapes.length ? m.etapes[0].texte : 'Un fuyard ! Rattrape la voiture rouge.', 6);
  }
  function voisin(n, avant) {
    const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ i: n.i + a, k: n.k + b })).filter(v => Math.abs(v.i) <= 2 && Math.abs(v.k) <= 2 && !(v.i === avant.i && v.k === avant.k));
    return c[Math.floor(Math.random() * c.length)];
  }
  function arreter() { if (m) { m = null; nettoyer(); } }
  // ---------- missions de l'histoire ----------
  const anneauG = new T.TorusGeometry(6, .6, 10, 36), anneauM = new T.MeshBasicMaterial({ color: 0xffc21a });
  const L = id => o.lieu(id), H = () => o.aero.heliport;
  const aller = (p, texte, dit) => ({ type: 'aller', x: p.x, z: p.z, texte, dit });
  const air = (vol, x, y, z, texte) => ({ type: 'air', vol, x, y, z, texte });
  const poser = (vol, p, texte) => ({ type: 'poser', vol, x: p.x, z: p.z, texte });
  const RECIT = [
    { nom: 'Bienvenue à Nova', qui: 'Awa, cheffe du garage', gain: 300, etapes: () => [aller(L('garage'), 'Passe à mon garage (point violet).', 'Awa : « Ah, te voilà ! Fais le tour de la ville. »'), aller(L('station'), 'Va à la station-service.', 'Toujours le plein avant de partir.'), aller(L('meet'), 'Présente-toi au rassemblement.', 'Awa : « Les gens te connaissent maintenant. »')] },
    { nom: 'Le colis de Modou', qui: 'Modou, commerçant', gain: 500, etapes: () => [aller({ x: -56.6, z: 90 }, 'Récupère le colis de Modou.', 'Modou : « 70 secondes, pas une de plus ! »'), aller({ x: 123.4, z: -90 }, 'Livre le colis à temps.', 'Modou : « Parfait ! »')], delai: [1, 70] },
    { nom: 'La filature', qui: 'Inspectrice Diallo', gain: 700, etapes: () => [{ type: 'suivre', duree: 35, texte: 'Suis la voiture sans la coller ni la perdre.' }] },
    { nom: 'Baptême de l’air', qui: 'Capitaine Fatou', gain: 900, etapes: () => [aller(o.aero.porte, 'Rejoins l’aéroport, au nord de la ville.', 'Fatou : « L’hélicoptère rouge t’attend sur le H. »'), air('heli', 60, 40, 200, 'Monte en hélicoptère et traverse l’anneau.'), air('heli', -60, 55, 60, 'Anneau suivant, au-dessus de la ville.'), air('heli', 90, 50, 120, 'Dernier anneau.'), poser('heli', H(), 'Pose-toi sur l’héliport.')] },
    { nom: 'Les curieux', qui: 'Awa, cheffe du garage', gain: 800, etapes: () => [{ type: 'semer', duree: 8, texte: 'Deux voitures te suivent : sème-les.' }, aller(L('garage'), 'Rentre au garage.', 'Awa : « Bien joué, personne ne t’a vu. »')] },
    { nom: 'Plein gaz', qui: 'Modou, commerçant', gain: 600, etapes: () => [{ type: 'vitesse', v: 130, texte: 'Atteins 130 km/h sur l’autoroute.' }] },
    { nom: 'Le voleur de voitures', qui: 'Inspectrice Diallo', gain: 1200, etapes: () => [{ type: 'attraper', texte: 'Rattrape la voiture rouge et colle-la 4 secondes.' }] },
    { nom: 'Commandant de bord', qui: 'Capitaine Fatou', gain: 2000, etapes: () => [air('avion', 150, 35, 335, 'Prends l’avion orange et décolle vers l’anneau.'), air('avion', 0, 75, -150, 'Traverse toute la ville.'), air('avion', -190, 45, 250, 'Dernier anneau avant l’approche.'), poser('avion', { x: 0, z: 385 }, 'Atterris sur la piste et arrête-toi.')] },
    { nom: 'Les touristes', qui: 'Mme Sarr, directrice de l’hôtel', gain: 900, etapes: () => [aller(L('hotel'), 'Passe à l’hôtel Nova.', 'Mme Sarr : « Mes clients veulent voir la savane. »'), aller(L('safari'), 'Conduis-les au Safari Savane, à l’est.', 'Les touristes : « Des girafes ! »'), aller(L('hotel'), 'Ramène-les à l’hôtel.')] },
    { nom: 'Coucher de soleil', qui: 'Awa, cheffe du garage', gain: 700, etapes: () => [aller(L('plage'), 'Rejoins la plage, à l’ouest.', 'Awa : « La mer est belle. Maintenant, le phare ! »'), aller({ x: -30, z: -126 }, 'Va voir le phare, au sud.')] },
    { nom: 'Le dîner du ministre', qui: 'Chef Ndiaye', gain: 1100, delai: [1, 55], etapes: () => [aller(L('resto'), 'Prends le dîner au restaurant Téranga.', 'Chef Ndiaye : « 55 secondes avant qu’il refroidisse ! »'), aller({ x: 60, z: 180 }, 'Livre la villa, au nord.')] },
    { nom: 'Le grand tour', qui: 'Capitaine Fatou', gain: 2500, etapes: () => [air('heli', 150, 30, 30, 'En hélicoptère, survole la savane (anneau jaune).'), air('heli', -150, 30, 30, 'Traverse la ville jusqu’à la mer.'), poser('heli', H(), 'Reviens te poser sur le H.')] }
  ];
  const faites = () => P.rp.histoire || 0;
  function voitureIA(couleur) { const g = ajouter(o.copie(couleur)); const n = { i: Math.max(-2, Math.min(2, Math.round(e.x / PAS))), k: Math.max(-2, Math.min(2, Math.round(e.z / PAS))) }; return { g, de: n, vers: voisin(n, n), u: .6, x: n.i * PAS, z: n.k * PAS }; }
  function rouler(f, v, dt) { f.u += v * dt / PAS; if (f.u >= 1) { f.u -= 1; const avant = f.de; f.de = f.vers; f.vers = voisin(f.de, avant); } const dx = f.vers.i - f.de.i, dz = f.vers.k - f.de.k; f.x = (f.de.i + dx * f.u) * PAS - dz * 3.4; f.z = (f.de.k + dz * f.u) * PAS + dx * 3.4; f.g.position.set(f.x, 0, f.z); f.g.rotation.y = Math.atan2(dx, dz); }
  function preparerEtape() {
    const q = m.etapes[m.i]; m.pres = 0; m.perdu = 0;
    if (m.ring) { o.S.remove(m.ring); m.ring = null; }
    if (q.type === 'air') { m.ring = ajouter(new T.Mesh(anneauG, anneauM)); m.ring.position.set(q.x, q.y, q.z); }
    if (q.type === 'suivre') m.cible_ = voitureIA(6);
    if (q.type === 'attraper') m.cible_ = voitureIA(0);
    if (q.type === 'semer') m.chasse = [0, 1].map(n => ({ g: ajouter(o.copie(4)), x: e.x - Math.sin(e.cap) * (22 + n * 9), z: e.z - Math.cos(e.cap) * (22 + n * 9) }));
    if (m.delai && m.delai[0] === m.i) m.limite = m.t + m.delai[1];
    o.balise(null);
  }
  function lancerRecit(n) {
    arreter(); const R = RECIT[n];
    m = { id: 'histoire', n, i: 0, t: 0, limite: 0, etapes: R.etapes(), nom: R.nom, delai: R.delai };
    preparerEtape(); o.message(R.qui + ' : ' + m.etapes[0].texte, 7);
  }
  function suivante() {
    const q = m.etapes[m.i]; o.sons.portiere(); m.i++;
    if (m.i < m.etapes.length) { preparerEtape(); o.message((q.dit ? q.dit + ' ' : '') + m.etapes[m.i].texte, 6); return; }
    const R = RECIT[m.n], nouveau = m.n === faites(); let gain = nouveau ? R.gain : Math.round(R.gain * .3);
    if (nouveau) P.rp.histoire = m.n + 1; gain = vipGain(gain); P.credits += gain; o.compter('metiers'); nettoyer(); m = null;
    o.message((q.dit ? q.dit + ' ' : '') + 'Mission réussie ! +' + gain + ' crédits.', 7); o.sons.applaudir(2); o.sauver();
  }
  function majRecit(dt) {
    const q = m.etapes[m.i], vol = e.vol, sol = !vol && !e.aPied;
    if (q.type === 'aller') { o.balise(q, 0x20d6ff); if (sol && Math.hypot(e.x - q.x, e.z - q.z) < 11 && Math.abs(e.v) < 4) suivante(); }
    else if (q.type === 'air') { o.balise(q, 0xffc21a); m.ring.rotation.y = vol ? Math.atan2(q.x - vol.x, q.z - vol.z) : 0; if (vol && vol.k === q.vol && Math.hypot(vol.x - q.x, vol.z - q.z) < 9 && Math.abs(vol.y + 2 - q.y) < 9) suivante(); }
    else if (q.type === 'poser') { o.balise(q, 0x2dff6a); if (vol && vol.k === q.vol && vol.y < .1 && Math.abs(vol.v) < 4 && Math.abs(vol.x - q.x) < (q.vol === 'avion' ? 215 : 13) && Math.abs(vol.z - q.z) < (q.vol === 'avion' ? 18 : 13)) suivante(); }
    else if (q.type === 'vitesse') { if (sol && Math.abs(e.v) * 3.6 >= q.v && Math.max(Math.abs(e.x), Math.abs(e.z)) > 215) suivante(); }
    else if (q.type === 'semer') {
      let loin = 1e9;
      for (const c of m.chasse) { const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz) || 1, v = d > 70 ? 7 : d > 6 ? 13 : 0; c.x += dx / d * v * dt; c.z += dz / d * v * dt; c.g.position.set(c.x, 0, c.z); c.g.rotation.y = Math.atan2(dx, dz); loin = Math.min(loin, d); }
      m.pres = loin > 55 ? m.pres + dt : Math.max(0, m.pres - dt * .5); if (m.pres >= q.duree) { m.chasse.forEach(c => c.g.visible = false); suivante(); }
    } else {
      const f = m.cible_, loin = Math.hypot(f.x - e.x, f.z - e.z), chasse = q.type === 'attraper';
      rouler(f, chasse ? (loin > 90 ? 9 : loin > 35 ? 14 : 18) : (loin > 50 ? 7 : 11), dt); o.balise(f, chasse ? 0xff2d2d : 0x8a3ffc);
      if (chasse) { m.pres = loin < 14 && sol ? m.pres + dt : Math.max(0, m.pres - dt); if (m.pres >= 4) { f.g.visible = false; suivante(); } return; }
      m.perdu = loin > 70 || loin < 7 ? m.perdu + dt : Math.max(0, m.perdu - dt);
      if (loin <= 70 && loin >= 7) m.pres += dt;
      if (m.perdu > 7) return echouer(loin < 7 ? 'Trop près : il t’a repéré.' : 'Tu l’as perdu de vue.');
      if (m.pres >= q.duree) { f.g.visible = false; suivante(); }
    }
  }
  function histoire() {
    const l = $('listeMetiers'); l.textContent = '';
    RECIT.forEach((R, i) => {
      const b = document.createElement('button'); b.className = 'carte'; b.style.background = i < faites() ? 'linear-gradient(#1d6b4a,#12331f)' : i === faites() ? 'linear-gradient(#a1551c,#3a1c10)' : 'linear-gradient(#333a4d,#161a26)';
      b.innerHTML = '<b style="font-size:26px">' + (i < faites() ? '✅' : i === faites() ? '⭐' : '🔒') + '</b><b>' + (i + 1) + '. ' + R.nom + '</b><small>' + R.qui + '</small><small style="color:#ffd34d">' + (i < faites() ? 'Rejouer : ' + Math.round(R.gain * .3) : R.gain) + ' crédits</small>';
      b.disabled = i > faites(); b.onclick = () => { fermer(); lancerRecit(i); }; l.append(b);
    });
    $('metiers').querySelector('h1').textContent = 'MISSIONS'; $('metiers').hidden = false;
  }
  function maj(dt, t) {
    if (!m) return;
    m.t += dt;
    if (m.id === 'histoire') { if (m.limite && m.t > m.limite) return echouer('Temps écoulé. Recommence la mission.'); return majRecit(dt); }
    const gyro = Math.floor(t * 5) % 2;
    feux[0].material = gyro ? rougeM : bleuM; feux[1].material = gyro ? bleuM : rougeM;
    if (m.id === 'depanneur') { feux[0].material = feux[1].material = gyro ? jauneM : noirM; }
    if (m.limite && m.t > m.limite) return echouer(m.id === 'police' ? 'Le fuyard s’est échappé.' : m.id === 'ambulance' ? 'Trop tard, une autre équipe a pris le relais.' : 'Temps écoulé : tournée annulée.');
    if (m.fuyard) {
      const f = m.fuyard, loin = Math.hypot(f.x - e.x, f.z - e.z), v = loin > 90 ? 9 : loin > 35 ? 14 : 18;
      f.u += v * dt / PAS;
      if (f.u >= 1) { f.u -= 1; const avant = f.de; f.de = f.vers; f.vers = voisin(f.de, avant); }
      const dx = f.vers.i - f.de.i, dz = f.vers.k - f.de.k;
      f.x = (f.de.i + dx * f.u) * PAS - dz * 3.4; f.z = (f.de.k + dz * f.u) * PAS + dx * 3.4;
      f.g.position.set(f.x, 0, f.z); f.g.rotation.y = Math.atan2(dx, dz); o.balise(f, 0xff2d2d);
      m.pres = loin < 14 && !e.aPied ? m.pres + dt : Math.max(0, m.pres - dt);
      if (m.pres >= 4) m.fin();
      return;
    }
    const q = m.etapes[m.i];
    o.balise(q, 0x20d6ff);
    if (m.remorque) {
      const r = m.remorque;
      if (m.prise) { const cx = e.x - Math.sin(e.cap) * 6.2, cz = e.z - Math.cos(e.cap) * 6.2, k = Math.min(1, 7 * dt); r.position.x += (cx - r.position.x) * k; r.position.z += (cz - r.position.z) * k; r.rotation.y = Math.atan2(e.x - r.position.x, e.z - r.position.z); }
      else if (Math.random() < dt * 5) o.fumee({ x: r.position.x, y: .2, z: r.position.z + 1.8 });
    }
    if (!e.aPied && Math.hypot(e.x - q.x, e.z - q.z) < (m.id === 'ambulance' && m.i === 1 ? 10 : 7) && Math.abs(e.v) < 3.5) {
      q.action(); o.sons.portiere(); m.i++;
      if (m.i >= m.etapes.length) m.fin(); else if (m.id === 'eboueur') o.message(m.etapes[m.i].texte);
    }
  }
  const jauneM = new T.MeshBasicMaterial({ color: 0xffb020 }), noirM = new T.MeshBasicMaterial({ color: 0x3a2c10 });
  function choc(force) { if (m && m.id === 'taxi' && m.i === 1) m.confort = Math.max(0, m.confort - force * 2); if (m && m.id === 'repas' && m.i > 0) m.plats = Math.max(0, m.plats - force * 2); }
  function texte() {
    if (!m) return '';
    if (m.id === 'histoire') { const q = m.etapes[m.i]; return m.nom + '<br>Étape ' + (m.i + 1) + ' / ' + m.etapes.length + (m.limite ? '<br>Reste ' + Math.ceil(m.limite - m.t) + ' s' : '') + (q.duree ? '<br>' + Math.round(Math.min(1, m.pres / q.duree) * 100) + ' %' : ''); }
    const reste = m.limite ? '<br>Reste ' + Math.ceil(m.limite - m.t) + ' s' : '';
    return m.nom + reste + (m.id === 'taxi' && m.i === 1 ? '<br>Confort ' + Math.round(m.confort) + ' %' : '') + (m.id === 'repas' && m.i > 0 ? '<br>Plats ' + Math.round(m.plats) + ' %' : '') + (m.fuyard ? '<br>Arrestation ' + Math.round(m.pres / 4 * 100) + ' %' : '<br>Étape ' + (m.i + 1) + ' / ' + m.etapes.length);
  }
  const cible = () => !m ? null : m.fuyard || (m.cible_ && ['suivre', 'attraper'].includes((m.etapes[m.i] || {}).type) ? m.cible_ : m.etapes[m.i] && m.etapes[m.i].x !== undefined ? m.etapes[m.i] : null);
  function fermer() { $('metiers').hidden = true; }
  function menu() {
    const l = $('listeMetiers'); l.textContent = '';
    for (const q of LISTE) {
      const b = document.createElement('button'); b.className = 'carte'; b.style.background = 'linear-gradient(#27457a,#141c36)';
      b.innerHTML = '<b style="font-size:28px">' + q.ico + '</b><b>' + q.nom + '</b><small>' + q.info + '</small><small style="color:#ffd34d">Niveau ' + niveau(q.id) + ' · paie +' + Math.round((prime(q.id) - 1) * 100) + ' %</small>';
      b.onclick = () => { fermer(); demarrer(q.id); }; l.append(b);
    }
    $('metiers').querySelector('h1').textContent = 'CHOISIS TON MÉTIER'; $('metiers').hidden = false;
  }
  $('metiersRetour').onclick = fermer;
  return { LISTE, RECIT, lancerRecit, histoire, menu, fermer, demarrer, arreter, maj, choc, texte, cible, actif: () => m, etat: () => m };
};
