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
  // Volume choisi avec la jauge (retenu sur l'appareil si le navigateur le permet)
  let volume = reglages.volume;
  try {
    const garde = localStorage.getItem("volume");
    if (garde !== null && Number(garde) >= 0 && Number(garde) <= 1) volume = Number(garde);
  } catch { /* navigation privée : on garde le volume par défaut */ }
  let abime = 0;             // 0 = parfait, 5 = complètement cassé
  let pas = 0, prochain = 0;

  // Progression d'accords originale (numéros de notes MIDI)
  const ACCORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]];
  const MOTIF = [0, 2, 1, 3, 2, 3, 1, 2];
  const ACCORDS_NUIT = [[57, 60, 64, 71], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 69]];
  let theme = "douce", dernierGlisse = 0;
  const combat = () => ["boss", "theo", "mario", "chateau", "finale"].includes(theme);   // toujours le synthé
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

  /* Musique de combat : basse qui martèle, grosse caisse et nappe sombre */
  const BASSE = [33, 33, 45, 33, 36, 33, 44, 43, 33, 33, 45, 33, 39, 38, 36, 32];
  const CRI = [69, 72, 71, 68, 69, 76, 75, 71];
  function planifierCombat() {
    const final = theme === "theo";
    while (prochain < ctx.currentTime + .4) {
      const i = pas % 16;
      note(hz(BASSE[i]), prochain, .22, .11, "sawtooth");
      note(hz(BASSE[i] + 12), prochain, .12, .035, "square");
      if (i % 4 === 0 || (final && i % 8 === 6)) { note(62, prochain, .16, .5); note(41, prochain + .03, .2, .4); }
      if (i % 8 === 4) for (let k = 0; k < 6; k++) note(900 + Math.random() * 2600, prochain + k * .006, .05, .018, "square");
      if (i === 0) [57, 60, 64].forEach((n) => note(hz(n - (pas % 64 >= 32 ? 1 : 0)), prochain, final ? 2.4 : 3, .045, "sawtooth"));
      if (final && i % 2 === 0) note(hz(CRI[(pas / 2) % 8] + (pas % 64 >= 32 ? 3 : 0)), prochain, .32, .06, "triangle");
      prochain += final ? .15 : .19;
      pas++;
    }
  }

  /* Airs du mini-jeu (compositions originales), 0 = silence */
  const AIR = [72, 0, 76, 79, 0, 79, 81, 79, 76, 0, 72, 74, 76, 0, 74, 0, 77, 0, 81, 84, 0, 84, 83, 81, 79, 76, 79, 0, 74, 71, 72, 0];
  const BASSE_AIR = [48, 55, 48, 55, 45, 52, 43, 55, 53, 60, 53, 60, 55, 62, 48, 55];
  const SOMBRE = [45, 0, 46, 45, 0, 45, 51, 50, 45, 0, 46, 45, 53, 52, 51, 46];
  function planifierJeu() {
    const clair = theme === "mario";
    while (prochain < ctx.currentTime + .4) {
      if (clair) {
        const n = AIR[pas % 32];
        if (n) note(hz(n), prochain, .16, .07, "square");
        if (pas % 2 === 0) note(hz(BASSE_AIR[(pas / 2) % 16]), prochain, .2, .13, "triangle");
        if (pas % 4 === 2) note(3200 + Math.random() * 900, prochain, .03, .015, "square");
        prochain += .14;
      } else {
        const n = SOMBRE[pas % 16];
        if (n) { note(hz(n - 12), prochain, .2, .13, "sawtooth"); note(hz(n + 12), prochain, .09, .028, "square"); }
        if (pas % 8 === 0) { note(55, prochain, .2, .45); note(hz(63), prochain, 1.4, .03, "sawtooth"); }
        prochain += .17;
      }
      pas++;
    }
  }

  /* La grande finale : accords amples et mélodie qui monte (composition originale) */
  const ACCORDS_FIN = [[48, 64, 67, 72], [43, 62, 67, 71], [45, 64, 69, 72], [41, 65, 69, 72]];
  const CHANT = [76, 0, 79, 84, 83, 0, 79, 0, 81, 0, 84, 88, 86, 0, 84, 83, 84, 0, 88, 91, 89, 88, 86, 0, 84, 0, 83, 86, 84, 0, 0, 0];
  function planifierFinale() {
    while (prochain < ctx.currentTime + .4) {
      const accord = ACCORDS_FIN[Math.floor(pas / 8) % 4];
      if (pas % 8 === 0) { note(hz(accord[0]), prochain, 2.6, .17, "triangle"); accord.slice(1).forEach((n) => note(hz(n), prochain, 2.4, .045)); }
      note(hz(accord[1 + [0, 1, 2, 1][pas % 4]] + 12), prochain, .5, .04, "triangle");
      const n = CHANT[pas % 32];
      if (n) { note(hz(n), prochain, .9, .1); note(hz(n - 12), prochain, .7, .035, "triangle"); }
      prochain += .29;
      pas++;
    }
  }

  function planifier() {
    if (theme === "finale") return planifierFinale();
    if (theme === "mario" || theme === "chateau") return planifierJeu();
    if (combat()) return planifierCombat();
    while (prochain < ctx.currentTime + .4) {
      const suite = theme === "nuit" ? ACCORDS_NUIT : ACCORDS;
      const accord = suite[Math.floor(pas / 8) % suite.length];
      const faux = abime > 1 ? (Math.random() - .5) * abime * .35 : 0;
      const mineur = abime > 0 && pas % 8 === 3 ? -1 : 0;
      if (!(abime >= 3 && Math.random() < abime * .07)) {      // notes qui sautent
        const n = accord[MOTIF[pas % 8]] + 12 + faux + mineur - (abime >= 4 ? 5 : 0);
        note(hz(n), prochain, 1.4, .13);
        note(hz(n + 12), prochain, .6, .03, "triangle");
        if (pas % 8 === 0) note(hz(accord[0] - 12), prochain, 3, .12);
      }
      let intervalle = (theme === "nuit" ? .6 : .36) + Math.min(abime, 2) * .09;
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
    sortie.gain.value = volume;
    sortie.connect(ctx.destination);
  }

  function appliquer() {
    afficherReglage();
    if (!ctx) return;
    clearInterval(minuteur);
    if (actif && !document.hidden) {
      ctx.resume();
      if (theme === "silence") { if (lecteur) lecteur.pause(); return; }   // on garde les bruitages
      if (lecteur && combat()) lecteur.pause();
      if (reglages.fichier && !combat()) {
        if (!lecteur) { lecteur = new Audio(reglages.fichier); lecteur.loop = true; lecteur.volume = volume; }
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

  function nuit() { ambiance("nuit"); effet("oui"); }

  function ambiance(nom) { theme = nom; pas = 0; appliquer(); }

  /* Petit « bip » de chaque lettre dans la boîte de dialogue */
  function voix(base) {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    note(base * (.94 + Math.random() * .12), ctx.currentTime, .06, .07, "square");
  }

  /* Grondement et coup de tonnerre */
  function choc() {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 14; i++) note(130 - i * 6 + Math.random() * 20, t + i * .05, .5, .12, "sawtooth");
    note(48, t, 1.6, .6);
  }

  /* ---------- Bouton son et jauge de volume ---------- */
  const panneau = document.getElementById("panneau-son");
  const jauge = document.getElementById("volume");
  const couper = document.getElementById("couper-son");
  let fermeture = null;

  function afficherReglage() {
    const muet = !actif || volume === 0;
    bouton.textContent = muet ? "🔇" : volume < .35 ? "🔉" : "🔊";
    jauge.value = Math.round(volume * 100);
    document.getElementById("volume-valeur").textContent = Math.round(volume * 100) + " %";
    couper.textContent = actif ? "Couper" : "Activer";
  }
  function ouvrirPanneau(ouvert) {
    panneau.hidden = !ouvert;
    bouton.setAttribute("aria-expanded", String(ouvert));
    clearTimeout(fermeture);
    if (ouvert) fermeture = setTimeout(() => ouvrirPanneau(false), 6000);
  }

  bouton.addEventListener("click", () => { preparer(); ouvrirPanneau(panneau.hidden); });
  couper.addEventListener("click", () => { actif = !actif; preparer(); appliquer(); ouvrirPanneau(true); });
  jauge.addEventListener("input", () => {
    volume = Number(jauge.value) / 100;
    preparer();
    if (sortie) sortie.gain.value = volume;
    if (lecteur) lecteur.volume = volume;
    try { localStorage.setItem("volume", String(volume)); } catch { /* sans importance */ }
    if (!actif && volume > 0) { actif = true; appliquer(); }
    afficherReglage();
    ouvrirPanneau(true);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!panneau.hidden && !panneau.contains(e.target) && e.target !== bouton) ouvrirPanneau(false);
  });
  afficherReglage();
  document.addEventListener("visibilitychange", () => { if (ctx) appliquer(); });

  /* Coup d'épée : un sifflement puis l'impact (un par dé cassé) */
  function lame(nombre = 1) {
    if (!ctx || !actif || !window.CONFIG.animations.effetsSonores) return;
    const bruit = ctx.createBuffer(1, ctx.sampleRate * .22, ctx.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    for (let k = 0; k < Math.min(nombre, 3); k++) {
      const t = ctx.currentTime + k * .16;
      const source = ctx.createBufferSource(), filtre = ctx.createBiquadFilter(), g = ctx.createGain();
      source.buffer = bruit;
      filtre.type = "bandpass"; filtre.Q.value = 2.5;
      filtre.frequency.setValueAtTime(900, t); filtre.frequency.exponentialRampToValueAtTime(7000, t + .18);
      g.gain.value = .9;
      source.connect(filtre).connect(g).connect(sortie);
      source.start(t);
      note(110, t + .12, .18, .4); note(1900, t + .11, .25, .05, "triangle");
    }
  }

  const bruitage = (f) => () => { if (ctx && actif && window.CONFIG.animations.effetsSonores) f(ctx.currentTime); };
  const saut = bruitage((t) => { for (let i = 0; i < 6; i++) note(320 + i * 85, t + i * .018, .06, .055, "square"); });
  const piece = bruitage((t) => { note(hz(88), t, .08, .08, "square"); note(hz(93), t + .07, .3, .08, "square"); });
  const ecrase = bruitage((t) => { note(180, t, .1, .25, "square"); note(70, t + .04, .18, .35); });
  const aie = bruitage((t) => [67, 62, 57, 50].forEach((n, i) => note(hz(n), t + i * .08, .16, .13, "square")));
  const petard = bruitage((t) => { note(85 + Math.random() * 30, t, .35, .16); for (let i = 0; i < 6; i++) note(1500 + Math.random() * 2600, t + .05 + Math.random() * .3, .09, .018, "triangle"); });
  const feu = bruitage((t) => { for (let i = 0; i < 8; i++) note(90 + Math.random() * 120, t + i * .025, .08, .07, "sawtooth"); });

  return { demarrer, degrader, effet, glisse, battement, nuit, ambiance, voix, choc, lame, saut, piece, ecrase, aie, feu, petard };
})();
