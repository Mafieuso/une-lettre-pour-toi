/* =====================================================================
   La grande finale : quelques phrases, puis des animations partout
   et un dernier « je t'aime ».
   Tous les textes sont dans js/config.js → grandFinale.
   ===================================================================== */
window.Finale = (() => {
  const C = window.CONFIG, F = C.grandFinale;
  const $ = (id) => document.getElementById(id);
  const scene = $("scene-finale"), toile = $("finale-toile"), g = toile.getContext("2d");
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasard = (a, b) => a + Math.random() * (b - a);
  const choisir = (t) => t[Math.floor(Math.random() * t.length)];
  const texte = (t) => t.replaceAll("{prenom}", C.prenom).replace(/ ([!?:])/g, " $1");
  const COULEURS = ["#ff4d74", "#ff9ac1", "#ffd36b", "#fff2c9", "#b98cff", "#7fd8ff", "#ff6b4a"];

  let montrer = null, actif = false, bouquet = false, chaleur = 0;
  let L = 0, H = 0, horloge = 0, dernier = 0, reste = 0;
  let fusees = [], etincelles = [], pluie = [], couronne = [], etoiles = [], filantes = [];
  let minuteries = [], indice = -1, suite = null;
  const plusTard = (f, ms) => minuteries.push(setTimeout(f, ms));

  function redimensionner() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    L = window.innerWidth; H = window.innerHeight;
    toile.width = L * r; toile.height = H * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    etoiles = Array.from({ length: Math.round(L * H / 6500) }, () => ({ x: hasard(0, L), y: hasard(0, H), r: hasard(.4, 1.7), p: hasard(0, 6.3) }));
    if (couronne.length) formerCouronne();
  }

  function coeur(x, y, s, couleur, angle = 0) {
    g.save(); g.translate(x, y); g.rotate(angle);
    g.fillStyle = couleur; g.beginPath(); g.moveTo(0, s * .5);
    g.bezierCurveTo(-s, -s * .15, -s * .45, -s * .85, 0, -s * .3);
    g.bezierCurveTo(s * .45, -s * .85, s, -s * .15, 0, s * .5);
    g.fill(); g.restore();
  }
  /* Point d'un grand cœur, entre -1 et 1 environ */
  const contour = (a) => [Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];

  /* ---------- Feux d'artifice ---------- */
  function lancer(x = hasard(L * .1, L * .9), y = hasard(H * .1, H * .45)) {
    fusees.push({ x: x + hasard(-60, 60), y: H + 10, bx: x, by: y, couleur: choisir(COULEURS) });
  }
  function eclater(x, y, couleur, enCoeur = Math.random() < .4) {
    const n = calme ? 24 : enCoeur ? 64 : 80;
    const force = Math.min(L, H) / 100 * hasard(.7, 1.15);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283;
      const [cx, cy] = enCoeur ? contour(a) : [Math.cos(a) * hasard(.35, 1), Math.sin(a) * hasard(.35, 1)];
      etincelles.push({ x, y, vx: cx * force, vy: cy * force, vie: 1, perte: hasard(.008, .016), couleur: Math.random() < .12 ? "#ffffff" : couleur, s: hasard(1.4, 2.8) });
    }
    window.Son.petard();
  }
  function jaillir(x, y, n = 26) {
    for (let i = 0; i < (calme ? 8 : n); i++) {
      const a = hasard(0, 6.283), v = hasard(1.5, 8);
      etincelles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, vie: 1, perte: .011, couleur: choisir(COULEURS), s: hasard(7, 17), coeur: true });
    }
  }

  /* Ce qui tombe et ce qui monte : cœurs, pétales, confettis */
  function semer(partout) {
    const type = choisir(bouquet ? ["coeur", "petale", "confetti", "confetti", "coeur"] : ["petale", "coeur", "petale"]);
    const monte = type === "coeur";
    return {
      type, x: hasard(0, L), y: partout ? hasard(0, H) : monte ? H + 30 : -30,
      vy: monte ? hasard(-1.4, -.5) : hasard(.7, 2.1), s: type === "confetti" ? hasard(6, 11) : hasard(8, 19),
      p: hasard(0, 6.3), couleur: type === "petale" ? choisir(["#e8738a", "#f4a6b4", "#c9405c"]) : choisir(COULEURS)
    };
  }

  /* Le grand cœur de lumières autour du « Je t'aime » */
  function formerCouronne() {
    const n = calme ? 60 : 130, r = Math.min(L * .47, H * .32), cx = L / 2, cy = H * .33;
    couronne = Array.from({ length: n }, (_, i) => {
      const [x, y] = contour(i / n * 6.283);
      const ancien = couronne[i];
      return { x: ancien ? ancien.x : hasard(0, L), y: ancien ? ancien.y : hasard(0, H), dx: x * r, dy: y * r * .92, cx, cy, p: i / n * 6.283, couleur: choisir(["#ff4d74", "#ff7a9c", "#ffd36b", "#ffffff"]) };
    });
  }

  function avancer() {
    horloge++;
    const voulu = (calme ? 18 : bouquet ? 70 : 14 + chaleur * 8);
    if (pluie.length < voulu && horloge % 2 === 0) pluie.push(semer(false));
    for (const p of pluie) { p.y += p.vy; p.p += .04; p.x += Math.sin(p.p) * .8; }
    pluie = pluie.filter((p) => p.y > -60 && p.y < H + 60);

    const cadence = bouquet ? 38 : Math.max(55, 220 - chaleur * 30);
    if (horloge % cadence === 0 && (bouquet || chaleur > 1)) { lancer(); if (bouquet && Math.random() < .4) lancer(); }
    for (const f of fusees) {
      f.x += (f.bx - f.x) * .035; f.y += (f.by - f.y) * .045 - 1.2;
      etincelles.push({ x: f.x, y: f.y, vx: hasard(-.4, .4), vy: hasard(.4, 1.4), vie: .5, perte: .03, couleur: "#ffd36b", s: 1.6 });
      if (f.y <= f.by + 8) { f.fini = true; eclater(f.x, f.y, f.couleur); }
    }
    fusees = fusees.filter((f) => !f.fini);
    for (const e of etincelles) { e.x += e.vx; e.y += e.vy; e.vx *= .975; e.vy = e.vy * .975 + (e.coeur ? .09 : .045); e.vie -= e.perte; }
    etincelles = etincelles.filter((e) => e.vie > 0);

    if (Math.random() < (bouquet ? .035 : .008)) filantes.push({ x: hasard(L * .3, L * 1.2), y: hasard(-20, H * .35), vie: 1 });
    for (const f of filantes) { f.x -= 12; f.y += 5; f.vie -= .02; }
    filantes = filantes.filter((f) => f.vie > 0);

    const bat = 1 + Math.pow(Math.max(0, Math.sin(horloge / 11)), 8) * .07;
    for (const c of couronne) {
      c.x += (c.cx + c.dx * bat - c.x) * .045;
      c.y += (c.cy + c.dy * bat - c.y) * .045;
    }
    if (bouquet && horloge % 66 === 0) window.Son.battement();
  }

  function dessiner() {
    const fond = g.createLinearGradient(0, 0, 0, H);
    const k = Math.min(1, chaleur / 6);
    fond.addColorStop(0, "#07041a"); fond.addColorStop(.6, `rgb(${22 + 40 * k},8,${48 - 6 * k})`); fond.addColorStop(1, `rgb(${40 + 100 * k},${10 + 18 * k},${62})`);
    g.fillStyle = fond; g.fillRect(0, 0, L, H);
    if (bouquet && !calme) {                                           // rayons qui tournent
      g.save(); g.translate(L / 2, H * .33); g.rotate(horloge / 400);
      g.fillStyle = "rgba(255,190,140,.05)";
      const R = Math.hypot(L, H);
      for (let i = 0; i < 14; i++) { g.rotate(6.283 / 14); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * .09); g.lineTo(R, R * .09); g.fill(); }
      g.restore();
    }
    g.fillStyle = "#fff";
    for (const e of etoiles) { g.globalAlpha = .35 + .65 * Math.abs(Math.sin(horloge / 45 + e.p)); g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (const f of filantes) {
      const trait = g.createLinearGradient(f.x, f.y, f.x + 120, f.y - 50);
      trait.addColorStop(0, `rgba(255,255,255,${f.vie})`); trait.addColorStop(1, "rgba(255,255,255,0)");
      g.strokeStyle = trait; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + 120, f.y - 50); g.stroke();
    }
    for (const p of pluie) {
      g.globalAlpha = .8;
      if (p.type === "coeur") coeur(p.x, p.y, p.s, p.couleur, Math.sin(p.p) * .35);
      else {
        g.save(); g.translate(p.x, p.y); g.rotate(p.p); g.scale(1, .3 + Math.abs(Math.sin(p.p * 2)) * .7); g.fillStyle = p.couleur;
        if (p.type === "confetti") g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66);
        else { g.beginPath(); g.ellipse(0, 0, p.s * .55, p.s * .8, 0, 0, 7); g.fill(); }
        g.restore();
      }
    }
    g.globalCompositeOperation = "lighter";
    for (const e of etincelles) {
      g.globalAlpha = Math.max(0, Math.min(1, e.vie * 1.4));
      if (e.coeur) coeur(e.x, e.y, e.s, e.couleur);
      else { g.fillStyle = e.couleur; g.beginPath(); g.arc(e.x, e.y, e.s * (.4 + e.vie * .6), 0, 7); g.fill(); }
    }
    for (const c of couronne) {
      const s = 7 + Math.sin(horloge / 9 + c.p * 3) * 2.5;
      g.globalAlpha = .22; coeur(c.x, c.y, s * 2.3, c.couleur);
      g.globalAlpha = .95; coeur(c.x, c.y, s, c.couleur);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }

  function boucle(t) {
    if (!actif) return;
    reste = Math.min(reste + (t - dernier), 100);
    dernier = t;
    while (reste >= 1000 / 60) { reste -= 1000 / 60; avancer(); }
    dessiner();
    requestAnimationFrame(boucle);
  }

  /* ---------- Les phrases, une à une (toucher pour avancer) ---------- */
  function phraseSuivante() {
    minuteries.forEach(clearTimeout); minuteries = [];
    if (++indice >= F.phrases.length) return grandBouquet();
    const p = $("finale-ligne");
    p.textContent = texte(F.phrases[indice]);
    p.classList.remove("apparait"); void p.offsetWidth; p.classList.add("apparait");
    chaleur = indice + 1;
    window.Son.battement();
    jaillir(L / 2, H / 2, 8 + indice * 5);
    if (chaleur > 1) lancer();
    const duree = 3600 + F.phrases[indice].length * 45;
    p.style.setProperty("--duree", duree + "ms");
    plusTard(phraseSuivante, duree);
  }

  function grandBouquet() {
    suite = null;
    bouquet = true; chaleur = 7;
    $("finale-ligne").textContent = "";
    $("finale-aide").hidden = true;
    scene.classList.add("bouquet");
    $("finale-bouquet").hidden = false;
    formerCouronne();
    window.Son.effet("oui");
    const voile = $("voile");
    voile.classList.remove("eclair"); void voile.offsetWidth; voile.classList.add("eclair");
    setTimeout(() => voile.classList.remove("eclair"), 700);
    jaillir(L / 2, H * .33, 90);
    for (let i = 0; i < 7; i++) plusTard(() => lancer(L * (.12 + .126 * i), H * hasard(.12, .4)), i * 230);
    plusTard(() => { $("finale-choix").hidden = false; }, 6500);
  }

  function nettoyer() {
    minuteries.forEach(clearTimeout); minuteries = [];
    fusees = []; etincelles = []; pluie = []; couronne = []; filantes = [];
    bouquet = false; chaleur = 0; indice = -1;
    scene.classList.remove("bouquet");
    $("finale-bouquet").hidden = $("finale-choix").hidden = true;
    $("finale-ligne").textContent = "";
  }

  function jouer() {
    nettoyer();
    pluie = Array.from({ length: 10 }, () => semer(true));
    $("finale-aide").hidden = false;
    suite = phraseSuivante;
    window.Son.ambiance("finale");
    plusTard(phraseSuivante, 1600);
  }

  function entrer(changerEcran) {
    montrer = changerEcran;
    document.body.classList.remove("enfer", "nuit", "monte", "mario");
    document.body.classList.add("grand-finale");
    $("ciel").hidden = true;
    document.title = F.onglet;
    window.Effets.changerMode("coeurs", 0);
    window.Son.demarrer();
    montrer("scene-finale");
    redimensionner();
    jouer();
    if (!actif) { actif = true; dernier = performance.now(); requestAnimationFrame(boucle); }
  }

  function quitter() {
    actif = false;
    nettoyer();
    document.body.classList.remove("grand-finale");
    document.title = F.ongletRetour;
    window.Boss.retourLune(montrer);
  }

  /* Un toucher : phrase suivante, puis un jaillissement de cœurs sous le doigt */
  scene.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    if (!bouquet) { if (suite) suite(); return; }
    jaillir(e.clientX, e.clientY, 30);
  });
  document.addEventListener("keydown", (e) => {
    if (!actif || bouquet || !suite || e.repeat || (e.code !== "Space" && e.code !== "Enter")) return;
    e.preventDefault(); suite();
  });
  window.addEventListener("resize", () => actif && redimensionner());
  $("finale-revoir").addEventListener("click", (e) => { e.currentTarget.blur(); jouer(); });
  $("finale-lune").addEventListener("click", quitter);

  $("finale-jetaime").textContent = texte(F.jeTaime);
  $("finale-prenom").textContent = texte(F.sousJeTaime);
  $("finale-signature").textContent = texte(F.signature);
  $("finale-revoir").textContent = F.revoir;
  $("finale-lune").textContent = F.lune;
  $("finale-aide").textContent = F.aide;

  return {
    entrer,
    essai: {
      pas(n = 1) { for (let i = 0; i < n; i++) avancer(); dessiner(); },
      suivante: () => suite && suite(),
      etat: () => ({ indice, bouquet, etincelles: etincelles.length, pluie: pluie.length })
    }
  };
})();
