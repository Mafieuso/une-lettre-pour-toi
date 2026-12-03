/* =====================================================================
   Le dernier mini-jeu : un niveau de plateforme jusqu'au château, puis
   le combat contre le monstre qui retient la princesse maudite.
   Tous les textes sont dans js/config.js → mario.
   Les coordonnées du décor sont celles des images (assets/).
   ===================================================================== */
window.Mario = (() => {
  const C = window.CONFIG, M = C.mario;
  const $ = (id) => document.getElementById(id);
  const toile = $("mario-toile"), g = toile.getContext("2d");
  const auHasard = (t) => t[Math.floor(Math.random() * t.length)];
  const texte = (t) => t.replaceAll("{prenom}", C.prenom).replace(/ ([!?:])/g, " $1");

  /* ---------- Images ---------- */
  const images = {};
  function charger() {
    if (images.niveau) return;
    for (const [nom, src] of Object.entries({
      niveau: "assets/niveau.jpg", chateau: "assets/chateau.jpg", marche: "assets/mario-marche.webp",
      saut: "assets/mario-saut.webp", princesse: "assets/princesse.webp", monstre: "assets/poro-bowser.webp", champi: "assets/poro-champi.webp"
    })) { images[nom] = new Image(); images[nom].src = src; }
  }
  /* Partie visible de chaque photo (le reste est transparent) */
  const CADRE = { marche: [214, 152, 418, 912], saut: [194, 146, 502, 808], princesse: [214, 66, 432, 1040], monstre: [55, 92, 754, 979], champi: [28, 99, 744, 984] };

  // Les Poro sont de grandes images : on les réduit une fois, proprement
  const reduites = {};
  function reduite(nom, haut) {
    if (reduites[nom]) return reduites[nom];
    if (!images[nom].complete || !images[nom].naturalWidth) return null;
    const [sx, sy, sl, sh] = CADRE[nom];
    const c = document.createElement("canvas");
    c.height = haut; c.width = Math.round(haut * sl / sh);
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(images[nom], sx, sy, sl, sh, 0, 0, c.width, c.height);
    return (reduites[nom] = c);
  }

  /* ---------- Le décor du niveau (rectangles solides) ---------- */
  const SOL = 383;
  const solide = (x1, y1, x2, y2 = y1 + 13) => ({ x1, y1, x2, y2 });
  const SOLIDES = [
    // le sol (les trous sont les espaces entre deux morceaux)
    ...[[-40, 487], [511, 585], [673, 858], [896, 933], [983, 1070], [1095, 1164], [1189, 1520]].map(([a, b]) => solide(a, SOL, b, 640)),
    solide(585, 380, 600, 392), solide(600, 376, 658, 388), solide(658, 380, 673, 392),            // pont
    solide(186, 341, 211, SOL), solide(236, 358, 261, SOL), solide(460, 358, 484, SOL),            // tuyaux
    solide(1070, 358, 1095, 640), solide(1164, 358, 1189, 640),
    solide(324, 358, 375, SOL), solide(375, 321, 435, SOL),                                        // buttes
    ...[[710, 723, 371], [723, 735, 358], [735, 746, 346], [746, 759, 333], [759, 772, 321], [772, 809, 308], [809, 822, 333], [822, 846, 346]]
      .map(([a, b, y]) => solide(a, y, b, SOL)),                                                   // pyramide
    solide(846, 343, 896, 355), solide(896, 346, 933, 358), solide(908, 358, 920, SOL),
    solide(933, 358, 1007),
    solide(983, 333, 1008, 346), solide(996, 346, 1008, SOL),
    solide(1020, 308, 1033, SOL), solide(1033, 333, 1045, 346),
    ...[[1214, 371], [1226.5, 358], [1239, 346], [1251, 333], [1263.5, 321], [1276, 308], [1288.5, 296]].map(([x, y]) => solide(x, y, x + 12.5, SOL)),
    solide(1301, 283, 1326, SOL)
  ];
  /* Les blocs flottants, un par un : on peut les casser.
     [x gauche, y haut, contenu] — sans contenu : une brique ; sinon un bloc « ? » */
  const rangee = (a, b, y, n) => Array.from({ length: n }, (_, i) => [a + i * (b - a) / n, y, null, (b - a) / n]);
  const TUILES = [
    [74, 333], [86.8, 333, "bonus"], [111, 333], [124, 333, "coeur"], [137, 333], [124, 283, "coeur"],
    [273, 321], [285.5, 321, "super"], [298, 321], [310.5, 321],
    [373.5, 283], [386, 283, "coeur"], [398, 283, "coeur"], [410.5, 283],
    [485.5, 283], [498, 283, "coeur"], [485.5, 321], [498, 321, "bonus"], [510.5, 321], [523, 321],
    [584.5, 321], [597, 321, "coeur"], [609.5, 321], [622, 321], [634.5, 321], [647, 321, "bonus"], [659.5, 321], [610, 283, "coeur"], [622.5, 283, "coeur"],
    ...rangee(846, 908, 283, 5), ...rangee(933, 983, 283, 4),
    [1108, 296], [1120.3, 296, "super"], [1132.6, 296], [1144.8, 296, "bonus"], [1157, 296]
  ].map(([x, y, contenu, l = 12.5]) => ({ x, y, l, contenu: contenu || null }));
  TUILES.forEach((t) => { t.solide = solide(t.x, t.y, t.x + t.l); t.solide.tuile = t; SOLIDES.push(t.solide); });
  const TAILLES = { petit: .68, normal: 1, geant: 1.65 };
  const COEURS = [[55, 366], [87, 316], [130, 266], [222, 322], [298, 304], [405, 262], [498, 262], [561, 350], [628, 262], [790, 290], [877, 266], [958, 340], [1126, 280], [1160, 280], [1313, 262]];
  const CHAMPIS = [[158, 180], [540, 578], [678, 704], [1100, 1156], [1192, 1210], [1356, 1400]];
  const REPRISES = [30, 520, 680, 987, 1100, 1195];

  /* ---------- État ---------- */
  let montrer = null, actif = false, monde = "titre", fige = true;
  let heros, champis, coeurs, popups, boss, boules, miettes, morceaux, princesse;
  let L = 0, H = 0, echelle = 1, camX = 0, camY = 0, horloge = 0, secousse = 0, defaites = 0, total = 0;
  let objets = [], eclats = [], decor = null, briques = 0, attenteBonus = 0;
  let dites = new Set(), atteint = 0, ecrases = 0, pause = false, ecriture = null, session = 0;
  const touches = { gauche: false, droite: false, saut: false };
  let sautDemande = 0;

  const nouveauHeros = (x, y, taille) => ({
    x, y, vx: 0, vy: 0, sol: false, regard: 1, pas: 0, grace: 0, invincible: 0, vies: 3,
    base: taille, taille: "normal", geant: 0, vu: taille, h: taille, l: taille * .38, haut: taille * .8
  });

  /* ---------- Petites phrases ---------- */
  let finBulle = 0;
  function dire(phrase, duree = 150) {
    const b = $("mario-bulle");
    b.textContent = texte(phrase);
    b.hidden = false;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    finBulle = horloge + duree + phrase.length * 1.5;
    window.Son.voix(420);
  }
  function placerBulle() {
    const b = $("mario-bulle");
    if (b.hidden) return;
    if (horloge > finBulle) { b.hidden = true; return; }
    const x = (heros.x - camX) * echelle, y = (heros.y - heros.h - camY) * echelle;
    const demi = b.offsetWidth / 2 + 8;
    b.style.left = Math.max(demi, Math.min(L - demi, x)) + "px";
    b.style.top = Math.max(8 + b.offsetHeight, y - 8) + "px";
  }

  /* ---------- Dialogues (le jeu est en pause) ---------- */
  let replique = null;
  function raconter(lignes) {
    return new Promise((fini) => {
      let i = 0;
      const boite = $("mario-dialogue"), zone = $("mario-texte");
      fige = true; touches.gauche = touches.droite = touches.saut = false;
      $("mario-bulle").hidden = true;
      boite.hidden = false;
      function montre() {
        const l = lignes[i];
        $("mario-nom").textContent = M.noms[l.qui];
        boite.dataset.qui = l.qui;
        const t = texte(l.t);
        let n = 0;
        clearInterval(ecriture);
        ecriture = setInterval(() => {
          zone.textContent = t.slice(0, ++n);
          if (n % 2) window.Son.voix(l.qui === "monstre" ? 110 : l.qui === "princesse" ? 760 : 420);
          if (n >= t.length) { clearInterval(ecriture); ecriture = null; }
        }, 28);
      }
      replique = () => {
        if (ecriture) { clearInterval(ecriture); ecriture = null; zone.textContent = texte(lignes[i].t); return; }
        if (++i < lignes.length) return montre();
        replique = null; boite.hidden = true; fige = false; fini();
      };
      montre();
    });
  }
  $("mario-dialogue").addEventListener("click", () => replique && replique());

  /* ---------- Cartons entre les mondes ---------- */
  function carton(titre, sous, ms, ensuite) {
    fige = true;
    const c = $("mario-carton"), maSession = session;
    $("mario-carton-titre").textContent = titre;
    $("mario-carton-sous").textContent = sous;
    c.hidden = false;
    $("mario-bulle").hidden = true;
    setTimeout(() => { if (maSession !== session) return; c.hidden = true; ensuite(); }, ms);
  }

  function interface_() {
    const chateau = monde === "chateau";
    $("mario-score").textContent = String(total * 100 + ecrases * 200 + briques * 50).padStart(6, "0");
    $("mario-coeurs").textContent = "♥x" + String(total).padStart(2, "0");
    $("mario-monde").textContent = chateau ? M.hud.chateau : M.hud.niveau;
    $("mario-vies").textContent = "♥x" + Math.max(0, heros.vies);
    $("mario-route").hidden = chateau;
    $("mario-jauge").hidden = !chateau;
    $("scene-mario").classList.toggle("chateau", chateau);
    if (chateau) [...$("jauge-pv").children].forEach((v, i) => v.classList.toggle("vide", i >= boss.pv));
  }
  function suivreRoute() {
    const part = Math.max(0, Math.min(1, (heros.x - 30) / (1418 - 30))) * 100;
    $("route-heros").style.left = part + "%";
    $("route-remplie").style.width = part + "%";
  }

  /* ---------- Entrée dans le jeu ---------- */
  function entrer(changerEcran) {
    montrer = changerEcran;
    charger();
    document.body.classList.remove("enfer", "nuit", "monte");
    document.body.classList.add("mario");
    $("ciel").hidden = true;
    document.title = M.onglet;
    window.Effets.changerMode("coeurs", 0);
    window.Son.demarrer();
    window.Son.ambiance("mario");
    montrer("scene-mario");
    defaites = 0;
    ouvrirTitre();
    redimensionner();
    if (!actif) { actif = true; dernier = performance.now(); requestAnimationFrame(boucle); }
  }

  function ouvrirTitre() {
    nettoyer();
    monde = "titre"; fige = true;
    $("mario-titre").hidden = false;
    $("mario-titre-aide").hidden = true;
    preparerNiveau();
    interface_(); suivreRoute();
  }
  /* Coupe tout ce qui est en cours (dialogue, carton, pause) */
  function nettoyer() {
    session++;
    clearInterval(ecriture); ecriture = null; replique = null; pause = false;
    touches.gauche = touches.droite = touches.saut = false;
    for (const id of ["mario-carton", "mario-dialogue", "mario-bulle", "mario-fin", "mario-pause"]) $(id).hidden = true;
  }

  $("mario-jouer").addEventListener("click", () => {
    $("mario-titre").hidden = true;
    $("mario-jouer").blur();
    window.Son.effet("oui");
    carton(M.monde, M.carton, 2200, () => {
      monde = "niveau";
      fige = false;
      interface_();
    });
  });

  function preparerNiveau() {
    heros = nouveauHeros(30, SOL, 44);
    heros.vies = 3 + Math.min(defaites, 3);
    objets = []; eclats = []; decor = null; briques = 0;
    TUILES.forEach((t) => (t.casse = t.vide = false));
    champis = CHAMPIS.map(([a, b]) => ({ a, b, x: b, y: SOL, sens: -1, ecrase: 0 }));
    coeurs = COEURS.map(([x, y]) => ({ x, y, pris: false }));
    popups = []; total = 0; ecrases = 0; atteint = 30; dites = new Set(); camX = 0;
  }

  /* ---------- Physique commune ---------- */
  const touche = (h, s) => h.x + h.l / 2 > s.x1 && h.x - h.l / 2 < s.x2 && h.y > s.y1 && h.y - h.haut < s.y2;

  function commander(h, vitesse, elan, gravite) {
    const but = (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
    if (h.invincible < 70) h.vx += (but * vitesse - h.vx) * (h.sol ? .22 : .14);
    if (but) h.regard = but;
    h.grace = h.sol ? 8 : h.grace - 1;
    if (sautDemande > 0 && h.grace > 0) {
      h.vy = -elan; h.sol = false; h.grace = 0; sautDemande = 0;
      window.Son.saut();
      if (Math.random() < .1) dire(auHasard(M.phrases.saut), 60);
    }
    sautDemande--;
    if (!touches.saut && h.vy < -elan * .45) h.vy = -elan * .45;      // saut court si on relâche
    h.vy = Math.min(h.vy + gravite, elan * 1.1);
    h.pas = h.sol && Math.abs(h.vx) > .3 ? h.pas + Math.abs(h.vx) / h.h : 0;
    if (h.invincible > 0) h.invincible--;
  }

  /* ---------- Tailles, bonus et blocs ---------- */
  function changerTaille(taille) {
    const h = heros;
    h.taille = taille;
    h.h = h.base * TAILLES[taille]; h.l = h.h * .38; h.haut = h.h * .8;
    h.geant = taille === "geant" ? 720 : 0;
  }
  function rapetisser() {
    changerTaille("petit");
    heros.invincible = 100; secousse = 10; window.Son.aie();
    dire(auHasard(M.phrases.retreci), 100);
  }
  function passerGeant() {
    if (heros.taille !== "geant" || --heros.geant > 0) return;
    changerTaille("normal");
    heros.invincible = 60;
    dire(M.phrases.finGeant, 80);
  }
  function lacher(type, x, y) { objets.push({ type, x, y, t: 0 }); window.Son.effet("clic"); }
  /* Le bonus sort du bloc puis vient doucement vers elle : impossible de le perdre */
  function pasObjets() {
    const h = heros, k = h.base / 44;
    for (const o of objets) {
      o.t++;
      if (o.t < 30) { o.y -= .6 * k; continue; }
      const dx = h.x - o.x, dy = h.y - h.haut / 2 - o.y, d = Math.hypot(dx, dy) || 1;
      const v = Math.min(d, Math.min(2.6, .5 + (o.t - 30) / 90) * k);
      o.x += dx / d * v; o.y += dy / d * v + Math.sin(o.t / 8) * .35 * k;
      if (Math.abs(dx) < h.l / 2 + 7 * k && Math.abs(dy) < h.haut / 2 + 7 * k) { o.pris = true; manger(o); }
    }
    objets = objets.filter((o) => !o.pris);
  }
  function manger(o) {
    window.Son.piece();
    if (o.type === "super") {
      changerTaille("geant");
      secousse = 16; window.Son.effet("oui");
      dire(auHasard(M.phrases.geant), 110);
    } else if (heros.taille === "petit") {
      changerTaille("normal");
      window.Son.effet("oui");
      dire(auHasard(M.phrases.bonus), 90);
    } else {
      total++;
      dire(auHasard(M.phrases.gourmand), 80);
    }
    interface_();
  }
  /* Donne ce que contient un bloc « ? » */
  function vider(t) {
    if (!t.contenu || t.vide) return false;
    t.vide = true;
    if (t.contenu === "coeur") {
      total++; window.Son.piece(); interface_();
      popups.push({ x: t.x + t.l / 2, y: t.y - 6, t: "♥", vie: 45 });
      if (Math.random() < .35) dire(auHasard(M.phrases.bloc), 80);
    } else lacher(t.contenu, t.x + t.l / 2, t.y - 4);
    return true;
  }
  function casser(t) {
    vider(t);
    t.casse = true; briques++; secousse = 6; window.Son.ecrase(); interface_();
    effacer(t);
    for (let i = 0; i < 8; i++) eclats.push({ x: t.x + (i % 4) * t.l / 4, y: t.y + (i < 4 ? 2 : 8), vx: (i % 4 - 1.5) * .7 + Math.random() - .5, vy: -(i < 4 ? 3.6 : 2.2) - Math.random(), vie: 55 });
    if (Math.random() < .12) dire(auHasard(M.phrases.casse), 70);
  }
  /* Efface une brique peinte sur le décor en reconstituant le ciel derrière elle */
  function effacer(t) {
    if (!decor) return;
    const c = decor.getContext("2d");
    const x = Math.round(t.x), l = Math.round(t.x + t.l) - x, y = t.y - 2, haut = 18;
    const dessus = c.getImageData(x, y - 1, l, 1).data, dessous = c.getImageData(x, y + haut, l, 1).data;
    for (let i = 0; i < l; i++) {
      const f = c.createLinearGradient(0, y, 0, y + haut);
      f.addColorStop(0, `rgb(${dessus[i * 4]},${dessus[i * 4 + 1]},${dessus[i * 4 + 2]})`);
      f.addColorStop(1, `rgb(${dessous[i * 4]},${dessous[i * 4 + 1]},${dessous[i * 4 + 2]})`);
      c.fillStyle = f; c.fillRect(x + i, y, 1, haut);
    }
  }
  function fond() {
    if (decor || !images.niveau.complete || !images.niveau.naturalWidth) return decor || images.niveau;
    decor = document.createElement("canvas");
    decor.width = images.niveau.naturalWidth; decor.height = images.niveau.naturalHeight;
    decor.getContext("2d", { willReadFrequently: true }).drawImage(images.niveau, 0, 0);
    TUILES.filter((t) => t.casse).forEach(effacer);
    return decor;
  }

  /* ---------- Le niveau ---------- */
  function pasNiveau() {
    const h = heros;
    passerGeant();
    commander(h, h.taille === "geant" ? 2.4 : 2.05, 6.9, .29);
    // géante, elle pulvérise tout ce qu'elle touche
    if (h.taille === "geant") for (const t of TUILES) if (!t.casse && touche(h, { x1: t.x - 2, x2: t.x + t.l + 2, y1: t.y - 1, y2: t.y + 14 }) && h.y > t.y + 14) casser(t);

    h.x += h.vx;
    for (const s of SOLIDES) {
      if (s.tuile?.casse || !touche(h, s)) continue;
      if (h.sol && h.y - s.y1 <= 8) { h.y = s.y1; continue; }          // petite marche
      h.x = h.vx > 0 ? s.x1 - h.l / 2 : s.x2 + h.l / 2;
      h.vx = 0;
    }
    h.x = Math.max(h.l / 2, Math.min(1485, h.x));
    h.y += h.vy;
    h.sol = false;
    for (const s of SOLIDES) {
      if (s.tuile?.casse || !touche(h, s)) continue;
      if (h.vy > 0) { h.y = s.y1; h.sol = true; }
      else { h.y = s.y2 + h.haut; frapper(s); }
      h.vy = 0;
    }
    if (h.y > 470) return perdreVie(M.phrases.chute);
    pasObjets();

    atteint = Math.max(atteint, h.sol ? h.x : atteint);
    for (const p of M.phrases.parcours) if (h.x >= p.x && !dites.has(p.x)) { dites.add(p.x); dire(p.t); }

    for (const c of coeurs) {
      if (c.pris || Math.abs(c.x - h.x) > 13 || c.y < h.y - h.h - 6 || c.y > h.y + 4) continue;
      c.pris = true; total++; window.Son.piece(); interface_();
      if (total % 5 === 0) dire(auHasard(M.phrases.coeur));
    }

    for (const e of champis) {
      if (e.ecrase) continue;
      e.x += e.sens * .5;
      if (e.x < e.a || e.x > e.b) { e.sens *= -1; e.x = Math.max(e.a, Math.min(e.b, e.x)); }
      if (Math.abs(e.x - h.x) > h.l / 2 + 8 || h.y < e.y - 18 || h.y - h.haut > e.y) continue;
      if (h.taille === "geant") { e.ecrase = horloge; ecrases++; window.Son.ecrase(); interface_(); continue; }
      if (h.invincible > 0 && h.vy <= .5) continue;              // répit après un coup
      if (h.vy > .5 && h.y < e.y - 3) {
        e.ecrase = horloge; h.vy = -4.6; window.Son.ecrase(); ecrases++; interface_();
        if (Math.random() < .55) dire(auHasard(M.phrases.ecrase), 80);
      } else {
        if (h.taille !== "normal") return perdreVie(M.phrases.cogne);
        h.vx = (h.x < e.x ? -1 : 1) * 2.6; h.vy = -3.4;
        rapetisser();
      }
    }

    if (h.x >= 1418 && h.sol) {                                       // la porte du château
      window.Son.effet("oui");
      window.Son.ambiance("silence");
      carton(M.mondeChateau, M.cartonChateau, 2800, ouvrirChateau);
    }
  }

  /* Un coup de tête par en dessous */
  function frapper(s) {
    if (!s.tuile) return window.Son.effet("clic");
    // à cheval sur deux blocs, c'est celui au-dessus de sa tête qui prend
    const ecart = (b) => Math.abs(b.x + b.l / 2 - heros.x);
    const t = TUILES.filter((b) => !b.casse && b.y === s.tuile.y && ecart(b) < (heros.l + b.l) / 2).sort((a, b) => ecart(a) - ecart(b))[0] || s.tuile;
    if (vider(t)) return;
    if (t.contenu) return window.Son.effet("clic");                  // bloc « ? » déjà vidé
    if (heros.taille === "petit") { window.Son.effet("clic"); if (Math.random() < .4) dire(M.phrases.dur, 80); return; }
    casser(t);
  }

  function perdreVie(phrases) {
    window.Son.aie();
    heros.vies--;
    changerTaille("normal");
    objets = [];
    interface_();
    if (heros.vies <= 0) {
      defaites++;
      return carton(M.perdu.titre, M.perdu.sous, 2800, () => { preparerNiveau(); fige = false; interface_(); });
    }
    const x = [...REPRISES].reverse().find((r) => r <= atteint) || 30;
    heros.x = x; heros.y = SOL - (x === 987 ? 50 : 0); heros.vx = heros.vy = 0; heros.invincible = 80;
    champis.forEach((e) => { if (Math.abs(e.x - x) < 70) e.x = Math.abs(e.a - x) > Math.abs(e.b - x) ? e.a : e.b; });
    dire(auHasard(phrases));
  }

  /* ---------- Le château ---------- */
  const SOL2 = 525, PERCHOIRS = [{ x1: 452, x2: 616, y: 312 }, { x1: 712, x2: 890, y: 386 }];
  const HACHE = { x: 343, y: 525 };

  function installerCombat() {
    heros = nouveauHeros(190, SOL2, 120);
    heros.vies = 3 + Math.min(defaites, 3);
    boss = { x: 880, y: SOL2, vy: 0, sens: -1, pv: 3, invincible: 0, tir: 130, bond: 260, etat: "combat", angle: 0 };
    boules = []; popups = []; miettes = []; morceaux = null; objets = []; eclats = []; attenteBonus = 0;
    princesse = { x: 862, y: 268, h: 132, malediction: 1, libre: false };
    interface_();
  }

  async function ouvrirChateau() {
    monde = "chateau";
    camX = 0;
    window.Son.ambiance("chateau");
    installerCombat();
    interface_();
    redimensionner();
    await raconter(M.arrivee);
    dire(M.conseil, 220);
  }

  function pasChateau() {
    const h = heros;
    if (boss.etat === "fin") return pasFin();
    passerGeant();
    commander(h, 5.2, 16.6, .74);
    // petite depuis un moment : un bonus tombe pour l'aider
    if (boss.etat === "combat" && h.taille === "petit" && !objets.length && ++attenteBonus > 360) { attenteBonus = 0; lacher("bonus", 400 + Math.random() * 300, 130); }
    pasObjets();

    h.x = Math.max(110, h.x + h.vx);
    const avant = h.y;
    h.y += h.vy;
    h.sol = false;
    if (h.vy >= 0) {
      // le sol (sauf s'il s'est effondré) et les deux perchoirs, qu'on traverse par dessous
      const sols = [{ x1: 0, x2: morceaux ? 370 : 1046, y: SOL2 }, ...PERCHOIRS];
      for (const s of sols) {
        if (h.x < s.x1 || h.x > s.x2 || avant > s.y + 1 || h.y < s.y) continue;
        h.y = s.y; h.vy = 0; h.sol = true;
      }
    }
    if (h.y > 700) {
      h.x = 190; h.y = SOL2 - 150; h.vx = h.vy = 0;
      if (blesser(true)) return;
    }

    if (boss.etat === "combat") pasMonstre();
    else if (boss.etat === "sonne") {
      boss.angle = Math.sin(horloge / 6) * .06;
      if (Math.abs(h.x - HACHE.x) < 34 && h.y > HACHE.y - 110) effondrer();
    }
    if (boss.etat === "chute") pasChute();
  }

  function pasMonstre() {
    const h = heros, b = boss, calme = Math.min(defaites, 3) * .16;
    const rage = (3 - b.pv) * .22;
    if (b.invincible > 0) b.invincible--;
    b.sens = h.x < b.x ? -1 : 1;
    if (!b.invincible) b.x = Math.max(600, Math.min(965, b.x + b.sens * (.85 + rage - calme)));
    b.vy += .62; b.y += b.vy;
    if (b.y >= SOL2) { if (b.vy > 6) { secousse = 14; window.Son.ecrase(); } b.y = SOL2; b.vy = 0; }
    if (--b.bond <= 0 && b.y === SOL2) { b.vy = -11; b.bond = 250 + Math.random() * 200; }
    if (--b.tir <= 0) {
      b.tir = 150 - rage * 90 + calme * 120 + Math.random() * 60;
      boules.push({ x: b.x + b.sens * 85, y: b.y - (Math.random() < .7 ? 34 : 100), v: b.sens * (4 + rage * 2 - calme * 2) });
      window.Son.feu();
    }
    for (const f of boules) {
      f.x += f.v;
      if (h.invincible || Math.abs(f.x - h.x) > h.l / 2 + 15 || f.y < h.y - h.haut - 12 || f.y > h.y + 8) continue;
      f.x = -999;
      if (blesser()) return;
    }
    boules = boules.filter((f) => f.x > 60 && f.x < 1300);

    const proche = Math.abs(h.x - b.x) < 54 + h.l / 2 && h.y > b.y - 148 && h.y - h.haut < b.y;
    if (!proche) return;
    if (h.vy > 1 && h.y < b.y - 78) {                                  // elle lui saute sur la tête
      h.vy = -13; h.vx = (h.x < b.x ? -1 : 1) * 6;
      if (b.invincible) return;
      b.pv--; interface_(); b.invincible = 95; secousse = 20; window.Son.ecrase(); window.Son.lame(1);
      popups.push({ x: b.x, y: b.y - 195, t: M.touche, vie: 60 });
      if (b.pv > 0) dire(M.sautsReussis[2 - b.pv], 110);
      else {
        b.etat = "sonne"; boules = [];
        raconter(M.sonne).then(() => dire(M.hache, 400));
      }
    } else if (!h.invincible && !b.invincible) {
      h.vx = (h.x < b.x ? -1 : 1) * 9; h.vy = -8;
      blesser();
    }
  }

  /* Un coup la rapetisse ; petite (ou dans la lave), elle perd une vie. Renvoie true à la dernière */
  function blesser(lave) {
    const h = heros;
    if (boss.etat !== "combat") return false;
    if (!lave && h.taille === "geant") return false;
    if (!lave && h.taille === "normal") { attenteBonus = 0; rapetisser(); return false; }
    h.vies--; changerTaille("normal"); h.invincible = 100; secousse = 12; window.Son.aie(); interface_();
    if (h.vies > 0) { dire(auHasard(M.phrases.blesse), 90); return false; }
    defaites++;
    boss.etat = "perdu";
    raconter(M.defaite).then(installerCombat);
    return true;
  }

  /* La hache : le pont s'écroule et le monstre tombe dans la lave */
  function effondrer() {
    boss.etat = "chute"; boss.vy = -7; secousse = 60;
    window.Son.lame(3); window.Son.choc();
    morceaux = Array.from({ length: 9 }, (_, i) => ({ sx: 372 + i * 76, sy: 488, sl: 76, sh: 180, x: 372 + i * 76, y: 488, vy: -Math.random() * 3 - (8 - i) * .1, a: 0, va: (Math.random() - .5) * .04, retard: (8 - i) * 5 }));
    dire(M.coupHache, 200);
  }
  function pasChute() {
    for (const m of morceaux) {
      if (m.retard-- > 0) continue;
      m.vy += .3; m.y += m.vy; m.a += m.va;
    }
    boss.vy += .26; boss.y += boss.vy; boss.angle += .05; boss.x += .6;
    if (horloge % 3 === 0) miettes.push({ x: boss.x + Math.random() * 120 - 60, y: Math.min(boss.y, 690), vx: Math.random() * 6 - 3, vy: -Math.random() * 8 - 2, vie: 60 });
    if (boss.y > 1050) { boss.etat = "fin"; liberer(); }
  }

  let etapeFin = "attente";
  async function liberer() {
    etapeFin = "attente";
    changerTaille("normal"); objets = [];
    window.Son.ambiance("silence");
    await raconter(M.victoire);
    etapeFin = "descente";
    window.Son.effet("oui");
  }
  function pasFin() {
    const h = heros, p = princesse;
    h.vx = 0; h.vy += .74; h.y += h.vy; h.sol = false;
    if (h.y >= SOL2 && h.x <= 370) { h.y = SOL2; h.vy = 0; h.sol = true; }
    if (h.y > 650) { h.x = 250; h.y = 200; h.vy = 0; }
    for (const m of morceaux) { m.vy += .3; m.y += m.vy; m.a += m.va; }
    if (etapeFin !== "descente") return;
    p.libre = true;
    p.x += (168 - p.x) * .025; p.y += (SOL2 - p.y) * .025; p.h += (140 - p.h) * .025;
    p.malediction = Math.max(0, p.malediction - .006);
    if (horloge % 4 === 0) popups.push({ x: p.x + Math.random() * 90 - 45, y: p.y - Math.random() * p.h, t: Math.random() < .5 ? "✨" : "♥", vie: 45 });
    if (Math.abs(h.x - 258) > 3) { h.vx = Math.sign(258 - h.x) * Math.min(3, Math.abs(258 - h.x)); h.x += h.vx; h.pas += .025; }
    h.regard = -1;
    if (p.y > SOL2 - 4 && Math.abs(h.x - 258) <= 3) {
      etapeFin = "mots"; p.y = SOL2; p.malediction = 0;
      raconter(M.retrouvailles).then(() => {
        etapeFin = "fini"; fige = false;
        $("mario-fin-titre").textContent = M.fin.titre;
        $("mario-fin-texte").textContent = texte(M.fin.texte) + " " + M.fin.question;
        $("mario-finale").textContent = M.fin.finale;
        $("mario-retour").textContent = M.fin.bouton;
        $("mario-fin").hidden = false;
        window.Son.effet("oui");
      });
    }
  }

  /* ---------- Dessin ---------- */
  function redimensionner() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    L = $("mario-ecran").clientWidth || window.innerWidth; H = $("mario-ecran").clientHeight || window.innerHeight;
    toile.width = L * r; toile.height = H * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.imageSmoothingQuality = "high";
    echelle = monde === "chateau"
      ? (L > H ? Math.max(L / 1344, H / 756) : Math.min(L / 760, H / 756))
      : Math.min(H / 262, L / 236);
  }
  new ResizeObserver(() => actif && redimensionner()).observe($("mario-ecran"));

  function photo(nom, x, y, haut, regard, angle = 0, source = images[nom]) {
    const [sx, sy, sl, sh] = CADRE[nom];
    const large = haut * sl / sh;
    if (!images[nom].complete) return;
    g.save(); g.translate(x, y - haut / 2); g.rotate(angle);
    if (regard > 0) g.scale(-1, 1);                                    // les photos regardent à gauche
    if (source === images[nom]) g.drawImage(source, sx, sy, sl, sh, -large / 2, -haut / 2, large, haut);
    else g.drawImage(source, -large / 2, -haut / 2, large, haut);
    g.restore();
  }

  function dessinerHeros() {
    const h = heros;
    if (h.invincible && Math.floor(h.invincible / 5) % 2) return;
    h.vu += (h.h - h.vu) * .22;                                        // la taille change en douceur
    if (h.taille === "geant" && h.geant < 150 && Math.floor(h.geant / 8) % 2) return;  // bientôt fini
    if (!h.sol) return photo("saut", h.x, h.y - h.vu * .02, h.vu * .92, h.regard);
    const balance = h.pas ? Math.sin(h.pas * 26) : 0;
    photo("marche", h.x, h.y - Math.abs(balance) * h.vu * .035, h.vu, h.regard, balance * .05);
  }

  function coeur(x, y, s, couleur) {
    g.fillStyle = couleur; g.beginPath(); g.moveTo(x, y + s * .5);
    g.bezierCurveTo(x - s, y - s * .15, x - s * .45, y - s * .85, x, y - s * .3);
    g.bezierCurveTo(x + s * .45, y - s * .85, x + s, y - s * .15, x, y + s * .5);
    g.fill();
  }

  function champi(e) {
    if (e.ecrase && horloge - e.ecrase > 35) return;
    const img = reduite("champi", 240);
    if (!img) return;
    const haut = 29, large = haut * img.width / img.height;
    const pas = e.ecrase ? 0 : Math.sin(horloge / 6 + e.a);
    g.save(); g.translate(e.x, e.y - Math.abs(pas) * 1.2); g.rotate(pas * .07);
    if (e.sens > 0) g.scale(-1, 1);
    g.scale(e.ecrase ? 1.25 : 1, e.ecrase ? .3 : 1);
    g.drawImage(img, -large / 2, -haut + 1, large, haut);
    g.restore();
  }

  function dessinerObjets() {
    const k = heros.base / 44;
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const o of objets) {
      if (o.type === "super") {
        const halo = g.createRadialGradient(o.x, o.y, 1, o.x, o.y, 17 * k);
        halo.addColorStop(0, "rgba(255,250,170,.95)"); halo.addColorStop(1, "rgba(255,200,0,0)");
        g.fillStyle = halo; g.beginPath(); g.arc(o.x, o.y, 17 * k, 0, 7); g.fill();
      }
      g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(o.t / 9) * .18);
      g.scale(k, k); g.font = "16px sans-serif"; g.fillStyle = "#000";
      g.fillText(o.type === "super" ? "⭐" : "🧁", 0, 0);
      g.restore();
    }
    g.textBaseline = "alphabetic";
  }

  function dessinerNiveau() {
    const vl = L / echelle, vh = H / echelle;
    const cible = Math.max(0, Math.min(1493 - vl, heros.x - vl * .38));
    camX += (cible - camX) * .12;
    camY = SOL - vh * (L > H ? .74 : .72);
    g.fillStyle = "#66c2f5"; g.fillRect(0, 0, L, H);
    g.save();
    if (secousse > 0) { secousse--; g.translate((Math.random() - .5) * secousse * .6, (Math.random() - .5) * secousse * .6); }
    g.scale(echelle, echelle); g.translate(-camX, -camY);
    g.fillStyle = "#8ccc6c"; g.fillRect(camX - 5, 600, vl + 10, vh);
    if (images.niveau.complete) g.drawImage(fond(), 0, 0);
    for (const t of TUILES) {                                          // blocs « ? » déjà vidés
      if (!t.vide || t.casse) continue;
      g.fillStyle = "#8a6a45"; g.fillRect(t.x + .5, t.y + .5, t.l - 1, 12);
      g.strokeStyle = "#4a321c"; g.lineWidth = 1; g.strokeRect(t.x + 1, t.y + 1, t.l - 2, 11);
    }
    for (const c of coeurs) {
      if (c.pris) continue;
      const y = c.y + Math.sin(horloge / 14 + c.x) * 2;
      coeur(c.x, y, 8.5, "#fff"); coeur(c.x, y, 6.8, "#e8244f");
    }
    champis.forEach(champi);
    dessinerHeros();
    dessinerObjets();
    for (const m of eclats) {
      m.x += m.vx; m.y += m.vy; m.vy += .28; m.vie--;
      g.fillStyle = "#6b2c0e"; g.fillRect(m.x, m.y, 5, 5); g.fillStyle = "#c8662c"; g.fillRect(m.x + 1, m.y + 1, 3, 3);
    }
    eclats = eclats.filter((m) => m.vie > 0);
    dessinerPopups(11, 1);
    g.restore();
  }

  function dessinerPopups(taille, monte) {
    g.textAlign = "center";
    for (const p of popups) {
      p.y -= monte * .7; p.vie--;
      g.globalAlpha = Math.max(0, Math.min(1, p.vie / 20));
      g.font = `${taille}px "Press Start 2P", monospace`;
      g.lineWidth = taille / 4; g.strokeStyle = "#7a0020"; g.strokeText(p.t, p.x, p.y);
      g.fillStyle = "#fff"; if (p.t === "♥") g.fillStyle = "#ff4d74"; g.fillText(p.t, p.x, p.y);
    }
    g.globalAlpha = 1;
    popups = popups.filter((p) => p.vie > 0);
  }

  let maudite = null;
  function versionMaudite() {
    if (maudite || !images.princesse.complete) return maudite;
    const [sx, sy, sl, sh] = CADRE.princesse;
    maudite = document.createElement("canvas");
    maudite.width = sl / 2; maudite.height = sh / 2;
    const m = maudite.getContext("2d");
    m.drawImage(images.princesse, sx, sy, sl, sh, 0, 0, maudite.width, maudite.height);
    m.globalCompositeOperation = "source-atop";
    m.fillStyle = "rgba(78,10,130,.68)"; m.fillRect(0, 0, maudite.width, maudite.height);
    return maudite;
  }

  function dessinerPrincesse() {
    const p = princesse, flotte = p.libre ? 0 : Math.sin(horloge / 30) * 3;
    photo("princesse", p.x, p.y + flotte, p.h, -1);
    const m = versionMaudite();
    if (m && p.malediction > 0) { g.globalAlpha = p.malediction; photo("princesse", p.x, p.y + flotte, p.h, -1, 0, m); g.globalAlpha = 1; }
    for (let i = 0; i < 9; i++) {                                      // volutes de la malédiction
      const a = horloge / 40 + i * .7;
      g.globalAlpha = p.malediction * .75;
      g.fillStyle = "#b34dff";
      g.beginPath(); g.arc(p.x + Math.cos(a) * 46, p.y - p.h / 2 + Math.sin(a * 1.7) * 62, 3.5, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (p.libre) return;
    g.strokeStyle = "rgba(190,190,200,.8)"; g.lineWidth = 3.5;          // les barreaux, devant elle
    g.beginPath();
    for (let x = 806; x <= 912; x += 21) { g.moveTo(x, 150); g.lineTo(x, 268); }
    g.stroke();
    g.fillStyle = "#c9a441"; g.fillRect(796, 266, 116, 9);
  }

  // Un morceau de lave étiré, aux bords fondus pour qu'on ne voie pas le raccord
  let flaque = null;
  function lave(img) {
    if (flaque) return flaque;
    flaque = document.createElement("canvas");
    flaque.width = 690; flaque.height = 200;
    const c = flaque.getContext("2d");
    c.drawImage(img, 330, 690, 600, 62, 0, 0, 690, 200);
    c.globalCompositeOperation = "destination-out";
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 36], [0, 0, 22, 0], [690, 0, 650, 0]]) {
      const f = c.createLinearGradient(x0, y0, x1, y1);
      f.addColorStop(0, "#000"); f.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = f; c.fillRect(0, 0, 690, 200);
    }
    return flaque;
  }

  function dessinerChateau() {
    const vl = L / echelle, vh = H / echelle;
    // La caméra suit celui qui parle, sinon reste entre elle et le monstre
    let centre = (heros.x + boss.x) / 2;
    if (replique) centre = { monstre: boss.x, princesse: princesse.x, mario: heros.x }[$("mario-dialogue").dataset.qui];
    else if (boss.etat === "fin") centre = (heros.x + princesse.x) / 2;
    else if (boss.etat === "sonne") centre = heros.x;
    if (!replique) centre = Math.max(heros.x - vl / 2 + 90, Math.min(heros.x + vl / 2 - 90, centre));
    const cible = vl >= 1344 ? (1344 - vl) / 2 : Math.max(0, Math.min(1344 - vl, centre - vl * .5));
    camX += (cible - camX) * .1;
    camY = vh >= 756 ? (756 - vh) * .42 : (756 - vh) * .45;
    g.fillStyle = "#120806"; g.fillRect(0, 0, L, H);
    g.save();
    if (secousse > 0) { secousse--; g.translate((Math.random() - .5) * secousse * .5, (Math.random() - .5) * secousse * .5); }
    g.scale(echelle, echelle); g.translate(-camX, -camY);
    const img = images.chateau;
    if (img.complete) {
      g.drawImage(img, 0, 0);
      if (vh > 756) {                                                  // écran haut : on prolonge l'ambiance
        const bas = g.createLinearGradient(0, 750, 0, 750 + (vh - 756));
        bas.addColorStop(0, "#c9500d"); bas.addColorStop(.35, "#5a1604"); bas.addColorStop(1, "#120806");
        g.fillStyle = bas; g.fillRect(-20, 754, 1384, vh);
        for (const [y, sens] of [[0, 1], [756, -1]]) {
          const fondu = g.createLinearGradient(0, y, 0, y + sens * 60);
          fondu.addColorStop(0, "#120806"); fondu.addColorStop(1, "rgba(18,8,6,0)");
          if (sens === 1) { g.fillStyle = fondu; g.fillRect(-20, 0, 1384, 60); }
        }
      }
      if (morceaux) {
        g.drawImage(lave(img), 372, 486);                              // la lave à la place du pont
        for (const m of morceaux) {
          if (m.y > 900) continue;
          g.save(); g.translate(m.x + m.sl / 2, m.y + m.sh / 2); g.rotate(m.a);
          g.drawImage(img, m.sx, m.sy, m.sl, m.sh, -m.sl / 2, -m.sh / 2, m.sl, m.sh);
          g.restore();
        }
      }
    }
    if (boss.etat === "sonne") {                                       // la hache s'illumine
      const r = 52 + Math.sin(horloge / 7) * 10;
      const halo = g.createRadialGradient(343, 470, 4, 343, 470, r);
      halo.addColorStop(0, "rgba(255,255,190,.85)"); halo.addColorStop(1, "rgba(255,230,60,0)");
      g.fillStyle = halo; g.beginPath(); g.arc(343, 470, r, 0, 7); g.fill();
      g.fillStyle = "#fff27a"; g.font = '30px "Press Start 2P", monospace'; g.textAlign = "center";
      g.fillText("▼", 343, 385 + Math.sin(horloge / 8) * 8);
    }
    dessinerPrincesse();
    const poro = boss.y < 1000 && reduite("monstre", 560);
    if (poro) {
      const haut = 188, large = haut * poro.width / poro.height;
      g.save(); g.translate(boss.x, boss.y - haut / 2 + 3); g.rotate(boss.angle);
      if (boss.sens > 0) g.scale(-1, 1);
      if (boss.invincible && Math.floor(boss.invincible / 5) % 2) g.globalAlpha = .35;
      const souffle = boss.etat === "combat" ? 1 + Math.sin(horloge / 12) * .018 : 1;
      g.scale(1 / souffle, souffle);
      g.drawImage(poro, -large / 2, -haut / 2, large, haut);
      g.restore();
      if (boss.etat === "sonne") { g.font = "30px sans-serif"; g.textAlign = "center"; for (let i = 0; i < 3; i++) g.fillText("💫", boss.x + Math.cos(horloge / 12 + i * 2.1) * 56, boss.y - 200 + Math.sin(horloge / 12 + i * 2.1) * 12); }
    }
    for (const f of boules) {
      const r = 17 + Math.random() * 4;
      const feu = g.createRadialGradient(f.x, f.y, 2, f.x, f.y, r);
      feu.addColorStop(0, "#fff7c0"); feu.addColorStop(.45, "#ff9a1f"); feu.addColorStop(1, "rgba(220,30,0,0)");
      g.fillStyle = feu; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill();
    }
    dessinerHeros();
    dessinerObjets();
    for (const m of miettes) { m.x += m.vx; m.y += m.vy; m.vy += .35; m.vie--; g.fillStyle = m.vie % 2 ? "#ffb21f" : "#ff4a0a"; g.fillRect(m.x, m.y, 8, 8); }
    miettes = miettes.filter((m) => m.vie > 0);
    dessinerPopups(26, 2);
    g.restore();
  }

  /* ---------- Boucle (60 pas par seconde) ---------- */
  let dernier = 0, reste = 0;
  function avancer() {
    if (pause) return;
    horloge++;
    if (fige) return;
    if (monde === "niveau") pasNiveau();
    else if (monde === "chateau" && boss.etat !== "perdu") pasChateau();
  }
  function dessiner() {
    if (monde === "chateau") dessinerChateau(); else { dessinerNiveau(); suivreRoute(); }
    placerBulle();
  }
  function boucle(t) {
    if (!actif) return;
    reste = Math.min(reste + (t - dernier), 100);
    dernier = t;
    while (reste >= 1000 / 60) { reste -= 1000 / 60; avancer(); }
    dessiner();
    requestAnimationFrame(boucle);
  }

  /* ---------- Commandes : clavier et boutons tactiles ---------- */
  const CLAVIER = { ArrowLeft: "gauche", KeyA: "gauche", ArrowRight: "droite", KeyD: "droite", Space: "saut", ArrowUp: "saut", KeyW: "saut" };
  function appuyer(nom, oui) {
    if (nom === "saut" && oui && !touches.saut) sautDemande = 8;
    touches[nom] = oui;
  }
  document.addEventListener("keydown", (e) => {
    if (!actif || monde === "titre") return;
    if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); if (!e.repeat) basculerPause(!pause); return; }
    if (pause) return;
    if (replique && (e.code === "Space" || e.code === "Enter")) { e.preventDefault(); if (!e.repeat) replique(); return; }
    if (!CLAVIER[e.code]) return;
    e.preventDefault();
    if (!fige) appuyer(CLAVIER[e.code], true);
  });
  document.addEventListener("keyup", (e) => { if (actif && CLAVIER[e.code]) appuyer(CLAVIER[e.code], false); });
  document.querySelectorAll("#mario-boutons button").forEach((b) => {
    const nom = b.dataset.touche;
    const relache = () => { b.classList.remove("appui"); appuyer(nom, false); };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add("appui"); appuyer(nom, true); });
    for (const evt of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(evt, relache);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });
  window.addEventListener("blur", () => { touches.gauche = touches.droite = touches.saut = false; });

  /* ---------- Menu de pause ---------- */
  function basculerPause(oui) {
    if (oui && (monde === "titre" || !$("mario-carton").hidden || !$("mario-fin").hidden)) return;
    pause = oui;
    touches.gauche = touches.droite = touches.saut = false;
    $("mario-pause").hidden = !oui;
    if (!oui) document.activeElement?.blur();
  }
  function recommencer() {
    const ou = monde;
    nettoyer();
    window.Son.effet("oui");
    if (ou === "chateau") return void ouvrirChateau();
    preparerNiveau(); fige = false; interface_();
  }
  $("mario-pause-btn").addEventListener("click", (e) => { e.currentTarget.blur(); basculerPause(!pause); });
  $("pause-reprendre").addEventListener("click", () => basculerPause(false));
  $("pause-recommencer").addEventListener("click", recommencer);
  $("pause-lune").addEventListener("click", quitter);
  $("mario-quitter").addEventListener("click", quitter);
  $("mario-commandes").addEventListener("click", (e) => {
    const aide = $("mario-titre-aide");
    aide.hidden = !aide.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!aide.hidden));
    window.Son.effet("clic");
  });

  function quitter() {
    nettoyer();
    actif = false;
    document.body.classList.remove("mario");
    document.title = M.ongletRetour;
    window.Boss.retourLune(montrer);
  }
  $("mario-retour").addEventListener("click", quitter);
  $("mario-finale").addEventListener("click", () => {
    window.Son.effet("oui");
    nettoyer();
    actif = false;
    window.Finale.entrer(montrer);
  });

  /* Textes fixes */
  $("mario-titre-nom").textContent = M.titre;
  $("mario-titre-sous").textContent = M.sousTitre;
  $("mario-titre-aide").textContent = M.aide;
  $("mario-jouer").textContent = M.jouer;
  $("mario-commandes").textContent = M.commandes;
  $("mario-quitter").textContent = M.quitter;
  $("mario-logo").textContent = M.logo;
  $("mario-clavier").textContent = M.clavier;
  $("jauge-nom").textContent = M.noms.monstre;
  for (const nom of ["nom", "coeurs", "monde", "vies"]) $("hud-" + nom).textContent = M.hud[nom];
  $("mario-pause-btn").textContent = M.pause.bouton;
  $("pause-titre").textContent = M.pause.titre;
  $("pause-reprendre").textContent = M.pause.reprendre;
  $("pause-recommencer").textContent = M.pause.recommencer;
  $("pause-lune").textContent = M.pause.lune;
  $("pause-aide").textContent = M.clavier.replaceAll("   ·   ", "\n");

  /* Raccourci de test : ?ecran=mario&n=2 va droit au château */
  function essayer(changerEcran, quoi) {
    entrer(changerEcran);
    if (quoi !== 2) return;
    $("mario-titre").hidden = true;
    ouvrirChateau();
  }

  /* Pour les essais : fait avancer le jeu image par image */
  const essai = {
    solides: SOLIDES, tuiles: TUILES,
    lacher: (type) => lacher(type, heros.x + 40, heros.y - 60),
    sansChampis: () => (champis = []),
    pas(n = 1) { for (let i = 0; i < n; i++) avancer(); dessiner(); },
    appuyer,
    etat: () => ({ monde, fige, x: Math.round(heros.x), y: Math.round(heros.y), sol: heros.sol, vies: heros.vies, taille: heros.taille, coeurs: total, boss: boss && { x: Math.round(boss.x), y: Math.round(boss.y), pv: boss.pv, etat: boss.etat } }),
    placer(x, y) { heros.x = x; heros.y = y; heros.vx = heros.vy = 0; atteint = Math.max(atteint, x); }
  };

  return { entrer, essayer, essai };
})();
