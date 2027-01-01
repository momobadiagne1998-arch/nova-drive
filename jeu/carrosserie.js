/* Carrosserie modelée par sections : lignes lisses, passages de roues, habitacle vitré avec montants. */
window.NovaCarrosserie = function (T, A, g, peint, verre) {
  const E = 1.38, R0 = A.rr, AR = R0 + .065, av = A.av, [cr, ca, ht, hz] = A.cab, aile = A.carre ? A.capot : 2 * R0 + .3, d = A.l / 2;
  const quad = (p0, c, p1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]; });
  const lire = (pts, z, defaut) => { let y = -1e9; for (let i = 1; i < pts.length; i++) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; if (z >= Math.min(a, b) && z <= Math.max(a, b)) y = Math.max(y, Math.abs(b - a) < 1e-6 ? Math.max(ya, yb) : ya + (yb - ya) * (z - a) / (b - a)); } return y > -1e9 ? y : defaut; };
  const arriere = quad([-2.2, A.queue], [-E - .2, aile + .02], [cr + .1, A.capot + .02]), capot = quad([ca, A.capot], [E, aile], [av - .05, A.nez]);
  const dessus = z => z >= ca ? lire(capot, z, A.nez) : Math.max(lire(arriere, z, -1e9), z > cr + .1 ? A.capot + .02 - .02 * (z - cr - .1) / Math.max(.1, ca - cr - .1) : A.queue);
  const grille = (anneaux, couleurDe, mats) => {           // relie des sections, une géométrie par matière
    const n = anneaux[0].length, pos = [];
    for (const a of anneaux) for (const p of a) pos.push(p[0], p[1], p[2]);
    const idx = mats.map(() => []);
    for (let i = 0; i + 1 < anneaux.length; i++) for (let k = 0; k < n; k++) {
      const a = i * n + k, b = i * n + (k + 1) % n, c = a + n, e = b + n, m = couleurDe(i, k, anneaux[i][0][2]);
      idx[m].push(a, b, c, b, e, c);
    }
    for (const [i, sens] of [[0, 1], [anneaux.length - 1, 0]]) for (let k = 1; k + 1 < n; k++) { const a = i * n; idx[couleurDe(i, -1, anneaux[i][0][2])].push(a, a + k + (sens ? 1 : 0), a + k + (sens ? 0 : 1)); }
    const tout = new T.BufferGeometry(); tout.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tout.setIndex([].concat(...idx)); tout.computeVertexNormals();
    mats.forEach((m, i) => {
      if (!idx[i].length) return;
      const geo = new T.BufferGeometry(); geo.setAttribute('position', tout.attributes.position.clone()); geo.setAttribute('normal', tout.attributes.normal.clone()); geo.setIndex(idx[i]);
      const o = new T.Mesh(geo, m); o.castShadow = true; g.add(o);
    });
  };
  const plein = (demi, y0, y1, z, profil) => {             // section symétrique : [part de largeur, hauteur]
    const droite = profil.map(([w, y]) => [w * demi, y, z]);
    return droite.concat(droite.slice(1, -1).reverse().map(([x, y]) => [-x, y, z]));
  };
  // caisse
  const zs = new Set([-2.31, -2.27, -2.2, av - .05, av + .04, av + .09, cr + .1, ca]);
  for (let z = -2.15; z < av - .06; z += .075) zs.add(+z.toFixed(3));
  for (const c of [-E, E]) for (const k of [-1, -.97, -.86, -.65, -.35, 0, .35, .65, .86, .97, 1]) zs.add(+(c + AR * k).toFixed(3));
  const caisse = [...zs].filter(z => z >= -2.31 && z <= av + .09).sort((a, b) => a - b).map(z => {
    let haut = dessus(Math.max(-2.2, Math.min(av - .05, z))) + .07, bas = A.bas - .04;
    let bout = 1;
    if (z > av - .05) { const t = (z - av + .05) / .14; haut -= t * t * .2; bas += t * .14; bout = 1 - t * t * .14; }
    if (z < -2.2) { const t = (-2.2 - z) / .11; haut -= t * t * .14; bas += t * .14; bout = 1 - t * .1; }
    let arche = 0;
    for (const c of [-E, E]) { const q = Math.abs(z - c); if (q < AR) arche = R0 + Math.sqrt(AR * AR - q * q); }
    const y0 = Math.max(bas, arche), y1 = Math.max(haut, y0 + .09);
    const gonfle = .045 * (Math.exp(-(((z - E) / .42) ** 2)) + Math.exp(-(((z + E) / .42) ** 2)));
    const w = ((d + .16) * (1 - (A.carre ? .05 : .2) * Math.pow(Math.abs(z) / 2.5, 4)) + gonfle) * bout, h = y1 - y0;
    return plein(w, y0, y1, z, [[0, y0], [.78, y0], [.95, y0 + Math.min(.07, h * .2)], [1, y0 + h * .42], [.955, y0 + h * .66], [.975, y0 + h * .82], [.9, y1 - Math.min(.035, h * .12)], [.74, y1 - .004], [.42, y1 - .012], [0, y1 + .022]]);
  });
  grille(caisse, () => 0, [peint]);
  // habitacle
  const y0 = A.capot - .03, z1 = ca - .4, z0 = cr + .14;
  const toit = A.carre ? [[cr, y0], [cr + .12, ht], [z1, ht], [ca, y0]] : quad([cr, y0], [hz - .6, ht + .02], [hz, ht]).concat(quad([hz, ht], [hz + .55, ht - .02], [ca, y0]));
  const vs = new Set([cr, ca, hz, z0, z1]);
  for (let z = cr; z < ca; z += .08) vs.add(+z.toFixed(3));
  const bulle = [...vs].filter(z => z >= cr && z <= ca).sort((a, b) => a - b).map(z => {
    const y = lire(toit, z, y0) + .065, h = y - y0, k = Math.min(1, h / Math.max(.1, ht - y0));
    const w = (A.l * .39 + .15) * (1 - (A.carre ? .03 : .12) * Math.pow(Math.abs(z) / 2.5, 4));
    return plein(w, y0, y, z, [[0, y0], [1, y0], [1 - .09 * k, y0 + h * .5], [1 - .2 * k, y0 + h * .86], [1 - .27 * k, y - .012], [.45, y + .006], [0, y + .022]]);
  });
  const t0 = A.carre ? cr + .1 : hz - .55, t1 = A.carre ? z1 : hz + .22, milieu = (cr + ca) / 2 - .15, n = bulle[0].length;
  grille(bulle, (i, k, z) => {
    if (k < 0) return 0;
    const seg = Math.min(k, n - 1 - k);                    // 0 : plancher, puis de bas en haut
    const surToit = z >= t0 && z <= t1;
    return (seg === 3) || (seg >= 4 && surToit) || (Math.abs(z - milieu) < .05 && seg >= 1) ? 1 : 0;
  }, [verre, peint]);
};
