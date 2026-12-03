/* =====================================================================
   Son : petite boîte à musique générée par le navigateur (aucun fichier
   nécessaire) ou ton propre MP3 via CONFIG.musique.fichier.
   La musique se « casse » avec les refus.
   ===================================================================== */
window.Son = (() => {
  const reglages = window.CONFIG.musique;
  const bouton = document.getElementById("btn-son");
  let ctx = null, sortie = null, lecteur = null, minuteur = null;
  let actif = reglages.activeParDefaut;
  let abime = 0;             // 0 = parfait, 5 = complètement cassé
  let pas = 0, prochain = 0;

  // Progression d'accords originale (numéros de notes MIDI)
  const ACCORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
  const MOTIF = [0, 2, 1, 3, 2, 3, 1, 2];
  const ACCORDS_NUIT = [[57, 60, 64, 71], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 69]];
  let deNuit = false, dernierGlisse = 0;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function note(freq, debut, duree, volume, forme = "sine") {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = forme; o.frequency.value = freq;
    g.gain.setValueAtTime(0, debut);
    g.gain.linearRampToValueAtTime(volume, debut + .015);
    g.gain.exponentialRampToValueAtTime(.0001, debut + duree);
    o.connect(g).connect(sortie);
    o.start(debut); o.stop(debut + duree + .05);
  }

  function planifier() {
    while (prochain < ctx.currentTime + .4) {
      const suite = deNuit ? ACCORDS_NUIT : ACCORDS;
      const accord = suite[Math.floor(pas / 8) % suite.length];
      const faux = abime > 1 ? (Math.random() - .5) * abime * .35 : 0;
      const mineur = abime > 0 && pas % 8 === 3 ? -1 : 0;
      if (!(abime >= 3 && Math.random() < abime * .07)) {      // notes qui sautent
        const n = accord[MOTIF[pas % 8]] + 12 + faux + mineur - (abime >= 4 ? 5 : 0);
        note(hz(n), prochain, 1.4, .13);
        note(hz(n + 12), prochain, .6, .03, "triangle");
        if (pas % 8 === 0) note(hz(accord[0] - 12), prochain, 3, .12);
      }
      let intervalle = (deNuit ? .6 : .36) + Math.min(abime, 2) * .09;
      if (abime >= 3) intervalle = Math.random() < .2 ? .09 : .3 + Math.random() * .35;
      prochain += intervalle;
      pas++;
    }
  }

  function preparer() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    sortie = ctx.createGain();
    sortie.gain.value = reglages.volume;
    sortie.connect(ctx.destination);
  }

  function appliquer() {
    bouton.textContent = actif ? "🔊" : "🔇";
    bouton.setAttribute("aria-pressed", String(!actif));
    if (!ctx) return;
    clearInterval(minuteur);
    if (actif && !document.hidden) {
      ctx.resume();
      if (reglages.fichier) {
        if (!lecteur) { lecteur = new Audio(reglages.fichier); lecteur.loop = true; lecteur.volume = reglages.volume; }
        lecteur.play().catch(() => {});
      } else {
        prochain = ctx.currentTime + .1;
        minuteur = setInterval(planifier, 100);
      }
    } else {
      if (lecteur) lecteur.pause();
      ctx.suspend();
    }
  }

  /* Doit être appelé depuis un clic (règle des navigateurs) */
  function demarrer() { preparer(); bouton.hidden = false; appliquer(); }

  function degrader(niveau) {
    abime = niveau;
    if (lecteur) { lecteur.preservesPitch = false; lecteur.playbackRate = 1 - Math.min(niveau, 5) * .07; }
  }

  function effet(nom) {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    const t = ctx.currentTime;
    if (nom === "refus") [64, 60, 55].forEach((n, i) => note(hz(n), t + i * .13, .5, .18, "triangle"));
    if (nom === "glitch") for (let i = 0; i < 9; i++) note(80 + Math.random() * 1400, t + i * .035, .05, .06, "square");
    if (nom === "esquive") { note(700, t, .12, .1); note(1100, t + .06, .12, .1); }
    if (nom === "oui") [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => note(hz(n), t + i * .09, 1.6, .16));
    if (nom === "clic") note(hz(84), t, .3, .12);
  }

  /* Note qui suit la jauge : aiguë et claire en montant, grave et douce en descendant */
  function glisse(valeur, monte) {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    const maintenant = Date.now();
    if (maintenant - dernierGlisse < 55) return;
    dernierGlisse = maintenant;
    const f = 220 * Math.pow(2, valeur / 45);
    note(f, ctx.currentTime, monte ? .16 : .22, .17, monte ? "triangle" : "sine");
    if (monte) note(f * 1.5, ctx.currentTime + .03, .12, .06);
  }

  function battement() {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    note(70, ctx.currentTime, .18, .5);
    note(58, ctx.currentTime + .16, .22, .38);
  }

  function nuit() { deNuit = true; pas = 0; effet("oui"); }

  bouton.addEventListener("click", () => { actif = !actif; preparer(); appliquer(); });
  document.addEventListener("visibilitychange", () => { if (ctx) appliquer(); });

  return { demarrer, degrader, effet, glisse, battement, nuit };
})();
