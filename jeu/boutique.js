/* Boutique en argent réel : emplacements des produits.
   AUCUN paiement n'est branché. Quand un serveur aura vérifié un paiement,
   il suffira d'appeler NovaBoutique.livrer(P, id). Les prix (en euros) se changent ici. */
window.NovaBoutique = (function () {
  const PIECES = [[1000, 1], [5000, 3], [10000, 5], [25000, 10], [50000, 20]]
    .map(([n, eur]) => ({ id: 'pieces-' + n, type: 'pieces', n, eur, nom: n.toLocaleString('fr-FR') + ' pièces' }));
  const VIP = [
    { id: 'vip1', niv: 1, nom: 'VIP Bronze', eur: 2, def: 8, pieces: 1.25, vitesse: 1, voitures: [], avantages: ['Gains de pièces +25 %', 'Badge VIP'] },
    { id: 'vip2', niv: 2, nom: 'VIP Gold', eur: 5, def: 20, pieces: 2, vitesse: 1, voitures: ['Lion d’Or'], avantages: ['Pièces x2', 'Badge VIP', 'Voiture exclusive Lion d’Or'] },
    { id: 'vip3', niv: 3, nom: 'VIP Ultimate', eur: 10, def: 40, pieces: 2, vitesse: 1.1, voitures: ['Lion d’Or', 'Baobab Royal'], avantages: ['Pièces x2', 'Vitesse maximale +10 %', 'Badge VIP', 'Lion d’Or et Baobab Royal'] }
  ];
  const DEVISES = { XOF: [655.957, 'F CFA', 0], EUR: [1, '€', 2], USD: [1.082, '$', 2], CNY: [7.2284, '¥', 2] };
  const prix = (eur, d) => { const [t, s, dec] = DEVISES[d] || DEVISES.XOF; return (eur * t).toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + ' ' + s; };
  const actif = P => { const v = P.vip; return v && (!v.fin || v.fin > Date.now()) ? VIP.find(x => x.niv === v.niv) || null : null; };
  const possede = (P, i, A) => P.voitures.includes(i) || !!(actif(P) && actif(P).voitures.includes(A.nom));
  // ref : référence du paiement, pour ne jamais livrer deux fois le même achat
  function livrer(P, AUTOS, id, ref, permanent) {
    P.historique = P.historique || [];
    if (!ref || P.historique.some(h => h.ref === ref)) return false;
    const c = PIECES.find(x => x.id === id), v = VIP.find(x => x.id === id), i = AUTOS.findIndex(A => A.premium && A.id === id);
    if (c) P.credits += c.n;
    else if (v) P.vip = { niv: v.niv, fin: permanent ? 0 : Date.now() + 30 * 864e5 };
    else if (i >= 0) { if (!P.voitures.includes(i)) P.voitures.push(i); }
    else return false;
    P.historique.push({ ref, id, date: Date.now() });
    return true;
  }
  return { PIECES, VIP, DEVISES, prix, actif, possede, livrer };
})();
