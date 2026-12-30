/* Couche réseau de Nova Drive : joueurs en direct grâce au salon temps réel de l'hébergement.
   Les positions viennent de chaque téléphone : rien n'est validé par un serveur de jeu,
   donc pas de classement ni d'échange d'argent en ligne. */
(function () {
  function creer() {
    let salon = null, lobby = null, dernier = 0, etat = 'hors', ecouter = () => {}, tour = 0;
    const dire = e => { etat = e; ecouter(e); };
    return {
      etat: () => etat === 'ok' && salon && !salon.connected() ? 'attente' : etat,
      surEtat(fn) { ecouter = fn; },
      async connecter(code) {
        this.quitter();
        const moi = ++tour;
        dire('attente');
        try {
          lobby = window.claude && window.claude.use ? await window.claude.use('room') : null;
          if (moi !== tour) return;
          if (!lobby) return dire('indisponible');
          const r = await lobby.join(code);
          if (moi !== tour) { r.leave().catch(() => {}); return; }
          salon = r; dire('ok');
          r.onConnection(() => {}, () => { if (salon === r) { salon = null; dire('indisponible'); } });
        } catch (e) { if (moi === tour) dire('indisponible'); }
      },
      envoyer(donnees) {
        const t = Date.now();
        if (!salon || t - dernier < 100) return;
        dernier = t; salon.presence(donnees).catch(() => {});
      },
      autres: () => salon ? salon.peers().filter(p => !p.sameTab && p.presence && Number.isFinite(p.presence.x)) : [],
      quitter() { tour++; if (salon) salon.leave().catch(() => {}); salon = null; etat = 'hors'; }
    };
  }
  window.NovaReseau = { creer };
})();
