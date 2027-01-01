/* Physique de conduite commune à la Course et au RP.
   c : { x, z, h (cap), vx, vz, r (vitesse de rotation) } ; cmd : { gaz, frein, main, volant }
   p : { vmax, acc, adherence (accélération latérale max), reponse, frein, direction } */
(function () {
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  // caméra : le champ de vision s'ouvre avec la vitesse, et tremble un peu à fond
  window.NovaCam = function (C, v, dt, secoue) {
    const k = Math.min(1, Math.abs(v) / 65), z = 1 / (1 + .24 * k * k);
    C.zoom += (z - C.zoom) * Math.min(1, 4 * dt); C.updateProjectionMatrix();
    if (secoue && k > .7) { C.position.x += (Math.random() - .5) * .07 * (k - .7); C.position.y += (Math.random() - .5) * .07 * (k - .7); }
  };
  // caméra au doigt : on glisse sur l'écran (hors boutons) pour regarder autour de soi
  window.NovaRegard = {
    a: 0, h: 0, doigt: null, lache: 0,
    brancher(toile, permis) {
      toile.style.touchAction = 'none';
      toile.addEventListener('pointerdown', e => { if (permis() && !this.doigt) { this.doigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; toile.setPointerCapture(e.pointerId); } });
      toile.addEventListener('pointermove', e => {
        const d = this.doigt; if (!d || d.id !== e.pointerId || !permis()) return;
        const tourne = matchMedia('(orientation:portrait)').matches, dx = tourne ? e.clientY - d.y : e.clientX - d.x, dy = tourne ? d.x - e.clientX : e.clientY - d.y;
        this.a = Math.atan2(Math.sin(this.a - dx * .009), Math.cos(this.a - dx * .009)); this.h = borne(this.h + dy * .025, -1.6, 8);
        d.x = e.clientX; d.y = e.clientY;
      });
      for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, e => { if (this.doigt && this.doigt.id === e.pointerId) { this.doigt = null; this.lache = performance.now(); } });
    },
    // en roulant, la caméra revient derrière la voiture deux secondes après avoir lâché
    suivre(v, dt) { if (!this.doigt && Math.abs(v) > 3 && performance.now() - this.lache > 2000) { const k = Math.exp(-3 * dt); this.a *= k; this.h *= k; } },
    actif() { return Math.abs(this.a) > .01 || Math.abs(this.h) > .05; },
    tourner(pos, x, z) {
      const ox = pos.x - x, oz = pos.z - z, c = Math.cos(this.a), s = Math.sin(this.a);
      pos.x = x + ox * c + oz * s; pos.z = z - ox * s + oz * c; pos.y = Math.max(.6, pos.y + this.h);
    },
    zero() { this.a = this.h = 0; this.doigt = null; }
  };
  // plusieurs petits pas quand le téléphone ralentit : la voiture reste stable et fluide
  window.NovaConduite = function (c, cmd, p, dt) {
    const n = Math.max(1, Math.ceil(dt / .017)); let res;
    for (let i = 0; i < n; i++) res = pas_(c, cmd, p, dt / n);
    return res;
  };
  // la caisse plonge au freinage, se cabre à l'accélération et penche dans les virages
  window.NovaCaisse = function (g, v, r, dt) {
    const u = g.userData, acc = borne((v - (u.vAvant || 0)) / Math.max(dt, .001), -35, 35); u.vAvant = v;
    const k = Math.min(1, 7 * dt);
    u.tangage = (u.tangage || 0) + (borne(-acc * .0011, -.022, .03) - (u.tangage || 0)) * k;
    u.roulis = (u.roulis || 0) + (borne(-r * v * .0011, -.04, .04) - (u.roulis || 0)) * k;
    g.rotation.order = 'YXZ'; g.rotation.x = u.tangage; g.rotation.z = u.roulis;
  };
  function pas_(c, cmd, p, dt) {
    let fx = Math.sin(c.h), fz = Math.cos(c.h);
    let v = c.vx * fx + c.vz * fz;
    const a = Math.abs(v);
    // boîte : forte poussée au départ, qui diminue près de la vitesse maximale
    if (cmd.gaz) v += v < -.5 ? 22 * dt : p.acc * .6 * Math.max(0, 1.15 - Math.pow(Math.max(v, 0) / p.vmax, 2) * 1.15) * dt;
    if (cmd.frein) v -= (v > .5 ? p.frein : 8) * dt;                  // freinage puis marche arrière
    if (cmd.main) v -= Math.sign(v) * Math.min(a, 9 * dt);
    if (!cmd.gaz && !cmd.frein) v -= Math.sign(v) * Math.min(a, (1.2 + a * .08) * dt);
    v = borne(v, -10, p.vmax + 3);
    // direction : braquage large à basse vitesse, fin à haute vitesse
    const roues = cmd.volant * p.direction * (.56 - .42 * Math.min(1, a / 45));
    const limite = p.adherence * (cmd.main ? 1.5 : 1) / Math.max(a, 8);
    const voulu = borne(v * Math.tan(roues) / 2.8, -limite, limite);
    c.r += (voulu - c.r) * Math.min(1, p.reponse * dt);
    // vitesse latérale : les pneus ne la corrigent que dans la limite de leur adhérence
    let lx = c.vx - (c.vx * fx + c.vz * fz) * fx, lz = c.vz - (c.vx * fx + c.vz * fz) * fz;
    c.vx = fx * v + lx; c.vz = fz * v + lz;
    c.h -= c.r * dt;
    fx = Math.sin(c.h); fz = Math.cos(c.h);
    v = c.vx * fx + c.vz * fz; lx = c.vx - fx * v; lz = c.vz - fz * v;
    const glisse = Math.hypot(lx, lz);
    const tenue = p.tenue || 1;
    const prise = (cmd.main ? p.adherence * .16 : p.adherence * tenue) * dt + glisse * (cmd.main ? .3 : 1.2 * tenue) * dt;
    const k = glisse > 1e-4 ? Math.max(0, glisse - prise) / glisse : 0;
    c.vx = fx * v + lx * k; c.vz = fz * v + lz * k;
    c.x += c.vx * dt; c.z += c.vz * dt;
    return { v, glisse: glisse * k };
  }
})();
