/* =====================================================================
   Effets visuels sur canvas : pétales, cœurs, lumières, pluie, bugs.
   ===================================================================== */
window.Effets = (() => {
  const fond = document.getElementById("fx-fond");
  const glitch = document.getElementById("fx-glitch");
  const cf = fond.getContext("2d");
  const cg = glitch.getContext("2d");
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let L = 0, H = 0;
  let mode = "coeurs";
  let force = 0;            // intensité du glitch, 0 à 1
  let particules = [];
  let eclats = [];          // explosions ponctuelles de cœurs
  let dernierGlitch = 0;

  const hasard = (a, b) => a + Math.random() * (b - a);
  const choisir = (t) => t[Math.floor(Math.random() * t.length)];

  function redimensionner() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    L = window.innerWidth; H = window.innerHeight;
    fond.width = L * r; fond.height = H * r;
    cf.setTransform(r, 0, 0, r, 0, 0);
    glitch.width = Math.ceil(L / 3); glitch.height = Math.ceil(H / 3);   // gros pixels
    peupler();
  }

  function creer(depart) {
    const p = { x: hasard(0, L), y: depart ? hasard(0, H) : null, phase: hasard(0, 6.28), rot: hasard(0, 6.28) };
    if (mode === "coeurs") {
      p.type = Math.random() < .45 ? "petale" : Math.random() < .55 ? "coeur" : "lueur";
      p.taille = p.type === "lueur" ? hasard(1.5, 3.5) : hasard(7, 17);
      p.vy = p.type === "petale" ? hasard(.35, .9) : hasard(-.55, -.2);
      p.couleur = choisir(["#e8738a", "#f4a6b4", "#c9405c", "#f9c4cd"]);
      p.alpha = hasard(.3, .75);
    } else if (mode === "pluie") {
      p.type = Math.random() < .85 ? "goutte" : "brise";
      p.taille = p.type === "goutte" ? hasard(8, 18) : hasard(16, 26);
      p.vy = p.type === "goutte" ? hasard(4, 7) : hasard(.7, 1.3);
      p.couleur = "#dfe6ff"; p.alpha = hasard(.3, .65);
    } else if (mode === "tristesse") {
      p.type = Math.random() < .55 ? "goutte" : "brise";
      p.taille = p.type === "goutte" ? hasard(8, 18) : hasard(18, 34);
      p.vy = p.type === "goutte" ? hasard(5, 9) : hasard(1, 2.2);
      p.couleur = p.type === "goutte" ? "#9fb0ff" : "#ff4d7d"; p.alpha = hasard(.35, .8);
    } else { // bugs
      p.type = Math.random() < .6 ? "pixel" : "brise";
      p.taille = hasard(6, 26);
      p.vy = hasard(-3, 5);
      p.couleur = choisir(["#ff005d", "#00e5ff", "#7b2cff", "#ffffff"]); p.alpha = hasard(.4, .9);
    }
    if (p.y === null) p.y = p.vy > 0 ? -40 : H + 40;
    return p;
  }

  function peupler() {
    const densite = window.CONFIG.animations.densiteParticules;
    const base = Math.min(75, Math.round(L / 18) + 18);
    particules = Array.from({ length: Math.round(base * densite * (calme ? .3 : 1)) }, () => creer(true));
  }

  function coeur(c, s) {
    c.beginPath();
    c.moveTo(0, s * .45);
    c.bezierCurveTo(-s, -s * .2, -s * .45, -s * .85, 0, -s * .3);
    c.bezierCurveTo(s * .45, -s * .85, s, -s * .2, 0, s * .45);
    c.fill();
  }

  function dessiner(p) {
    cf.save();
    cf.translate(p.x, p.y);
    cf.globalAlpha = p.alpha;
    cf.fillStyle = cf.strokeStyle = p.couleur;
    const s = p.taille;
    if (p.type === "petale") {
      cf.rotate(p.rot); cf.scale(1, .35 + Math.abs(Math.sin(p.phase)) * .65);
      cf.beginPath(); cf.moveTo(0, -s);
      cf.bezierCurveTo(s, -s * .6, s * .7, s * .8, 0, s * .7);
      cf.bezierCurveTo(-s * .7, s * .8, -s, -s * .6, 0, -s); cf.fill();
    } else if (p.type === "coeur") {
      cf.rotate(Math.sin(p.phase) * .35); coeur(cf, s);
    } else if (p.type === "lueur") {
      cf.globalAlpha = p.alpha * (.5 + .5 * Math.sin(p.phase * 3));
      cf.shadowBlur = 14; cf.shadowColor = "#fff"; cf.fillStyle = "#fff";
      cf.beginPath(); cf.arc(0, 0, s, 0, 7); cf.fill();
    } else if (p.type === "goutte") {
      cf.lineWidth = 1.6; cf.beginPath(); cf.moveTo(0, 0); cf.lineTo(-2, s); cf.stroke();
    } else if (p.type === "brise") {
      cf.rotate(Math.sin(p.phase) * .5);
      cf.save(); cf.beginPath(); cf.rect(-s * 2, -s * 2, s * 2 - 2, s * 4); cf.clip(); cf.rotate(-.14); coeur(cf, s); cf.restore();
      cf.save(); cf.beginPath(); cf.rect(2, -s * 2, s * 2, s * 4); cf.clip(); cf.translate(0, 3); cf.rotate(.14); coeur(cf, s); cf.restore();
    } else {
      cf.fillRect(0, 0, s, s * (p.phase % 1 > .5 ? .25 : 1));
    }
    cf.restore();
  }

  function dessinerGlitch(t) {
    if (t - dernierGlitch < 90) return;
    dernierGlitch = t;
    const w = glitch.width, h = glitch.height;
    cg.clearRect(0, 0, w, h);
    if (force <= 0 || Math.random() > .25 + force * .7) return;
    const n = Math.round(force * 16);
    for (let i = 0; i < n; i++) {
      cg.fillStyle = choisir(["#ff005d", "#ff2e7e", "#2a0a8f", "#00cfe8", "#8a1bff"]);
      cg.globalAlpha = hasard(.15, .75);
      const y = hasard(0, h), x = hasard(-w * .2, w);
      cg.fillRect(x, y, hasard(w * .08, w * .7), Math.random() < .8 ? hasard(1, 3) : hasard(6, 22));
      for (let k = 0; k < 14; k++) cg.fillRect(x + hasard(-14, 90), y + hasard(-9, 9), hasard(1, 7), hasard(1, 2));
    }
  }

  function boucle(t) {
    cf.clearRect(0, 0, L, H);
    particules.forEach((p, i) => {
      p.phase += .02; p.rot += .008;
      p.y += p.vy;
      p.x += mode === "bugs" ? (Math.random() < .015 ? hasard(-60, 60) : 0)
           : (mode === "coeurs" ? Math.sin(p.phase) * .55 : -.6);
      if (p.y > H + 50 || p.y < -50 || p.x < -60) particules[i] = creer(false);
      else dessiner(p);
    });
    eclats = eclats.filter((e) => e.vie > 0);
    eclats.forEach((e) => {
      e.x += e.vx; e.y += e.vy; e.vy += .12; e.vx *= .99; e.vie -= .009;
      cf.save(); cf.translate(e.x, e.y); cf.rotate(e.rot += .04);
      cf.globalAlpha = Math.max(0, Math.min(1, e.vie * 2)); cf.fillStyle = e.couleur; coeur(cf, e.taille); cf.restore();
    });
    dessinerGlitch(t);
    requestAnimationFrame(boucle);
  }

  function changerMode(nouveau, intensite = 0) {
    force = intensite;
    if (intensite === 0) cg.clearRect(0, 0, glitch.width, glitch.height);
    if (nouveau !== mode) { mode = nouveau; peupler(); }
  }

  function explosion(x = L / 2, y = H / 2, nombre = 70) {
    for (let i = 0; i < nombre * (calme ? .3 : 1); i++) {
      const a = hasard(0, 6.28), v = hasard(2, 10);
      eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, rot: hasard(-1, 1), vie: hasard(.6, 1.2),
        taille: hasard(8, 22), couleur: choisir(["#e0244f", "#ff6b8b", "#ffb3c1", "#c4163a", "#fff"]) });
    }
  }

  window.addEventListener("resize", redimensionner);
  redimensionner();
  requestAnimationFrame(boucle);

  return { changerMode, explosion };
})();
