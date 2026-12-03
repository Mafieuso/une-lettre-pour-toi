/* =====================================================================
   Le chaos progressif : applique un niveau de dégradation à chaque NON
   et gère le bouton qui s'enfuit (souris + tactile).
   ===================================================================== */
window.Refus = (() => {
  const C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const racine = document.documentElement, corps = document.body;
  const oui = $("btn-oui"), non = $("btn-non"), reaction = $("reaction");
  const zoneFenetres = $("fenetres"), bleu = $("ecran-bleu");
  const titreOrigine = document.title;

  let compte = 0;
  let verrou = 0;               // évite qu'un double-clic compte deux fois
  let fantome = null;           // garde la place du bouton parti en fugue
  let esquives = 0, fatigueJusqua = 0, derniereEsquive = 0, ignorerClic = 0;
  let minuteurs = [];
  let pointeur = { x: -999, y: -999 };

  const hasard = (a, b) => a + Math.random() * (b - a);
  const plusTard = (f, ms) => minuteurs.push(setTimeout(f, ms));

  function couleurs(c) {
    Object.entries(c).forEach(([nom, val]) => racine.style.setProperty("--" + nom, val));
  }

  const niveauActuel = () => C.refus[Math.min(compte, C.refus.length) - 1];

  /* ---------- Un nouveau refus ---------- */
  function refuser() {
    const maintenant = Date.now();
    if (maintenant < verrou || maintenant < ignorerClic) return;
    verrou = maintenant + 650;
    compte++;
    appliquer();
  }

  function appliquer() {
    const index = Math.min(compte, C.refus.length);
    const n = niveauActuel();
    const enBoucle = compte > C.refus.length;
    const message = enBoucle ? C.refusEnBoucle[(compte - C.refus.length - 1) % C.refusEnBoucle.length] : n;
    const classe = Math.min(index, 5);

    corps.classList.remove("niv-1", "niv-2", "niv-3", "niv-4", "niv-5");
    corps.classList.add("niv-" + classe);
    couleurs(n.couleurs);
    racine.style.setProperty("--taille-oui", enBoucle ? Math.min(n.tailleOui + (compte - C.refus.length) * .12, 3) : n.tailleOui);
    racine.style.setProperty("--taille-non", n.tailleNon);
    racine.style.setProperty("--tremblement", n.tremblement * .55 + "px");
    racine.style.setProperty("--glitch", n.glitch / 10);

    reaction.classList.remove("visible");
    void reaction.offsetWidth;                    // relance l'animation
    $("reaction-titre").textContent = message.titre;
    $("reaction-texte").textContent = message.texte;
    reaction.classList.add("visible");

    oui.textContent = n.boutonOui;
    non.textContent = n.boutonNon;

    window.Effets.changerMode(n.particules, n.glitch / 10);
    window.Son.degrader(classe);
    window.Son.effet(n.glitch ? "glitch" : "refus");
    if (navigator.vibrate) navigator.vibrate(n.glitch ? [60, 40, 90] : 40);

    const zone = $("scene-lettre");
    zone.classList.remove("choc"); void zone.offsetWidth; zone.classList.add("choc");
    plusTard(() => zone.classList.remove("choc"), 600);

    if (classe >= 3) document.title = classe >= 5 ? "💔 3RR3UR F4T4L3" : "⚠️ ERREUR - cœur";
    casserMots(n.glitch);
    for (let i = 0; i < n.fenetres; i++) plusTard(ouvrirFenetre, 450 + i * 380);
    if (classe >= 5 && compte === C.refus.length) {
      bleu.classList.add("actif");
      plusTard(() => bleu.classList.remove("actif"), 2300);
    }

    if (n.fuite) activerFuite();
    // On recentre l'écran sur la réaction et les boutons (une fois le OUI agrandi)
    plusTard(() => $("actions").scrollIntoView({ behavior: "smooth", block: "end" }), 680);
    if (fantome) plusTard(() => { esquives = 0; replacer(); }, 120);
    if (fantome) plusTard(replacer, 1300);
  }

  /* ---------- Mots qui se décalent / buggent ---------- */
  function reparerMots() {
    document.querySelectorAll(".mot").forEach((m) => {
      m.classList.remove("casse", "bug");
      if (m.dataset.texte) m.textContent = m.dataset.texte;
    });
  }
  function casserMots(glitch) {
    reparerMots();
    if (!glitch) return;
    const mots = [...document.querySelectorAll("#corps .mot")];
    mots.forEach((m) => {
      if (Math.random() > glitch * .035) return;
      m.classList.add("casse");
      m.style.setProperty("--dx", hasard(-1, 1) * glitch * 1.4 + "px");
      m.style.setProperty("--dy", hasard(-1, 1.4) * glitch * 1.1 + "px");
      m.style.setProperty("--rot", hasard(-2.5, 2.5) * glitch + "deg");
    });
  }
  const SIGNES = "#%&@$?!<>/\\█▓▒░01";
  setInterval(() => {
    const g = compte ? niveauActuel().glitch : 0;
    if (!g || !corps.className.includes("niv-")) return;
    const mots = document.querySelectorAll("#corps .mot");
    for (let i = 0; i < Math.ceil(g / 3); i++) {
      const m = mots[Math.floor(Math.random() * mots.length)];
      if (!m || m.classList.contains("bug")) continue;
      m.dataset.texte = m.dataset.texte || m.textContent;
      m.classList.add("bug");
      m.textContent = [...m.dataset.texte].map(() => SIGNES[Math.floor(Math.random() * SIGNES.length)]).join("");
      setTimeout(() => { m.textContent = m.dataset.texte; m.classList.remove("bug"); }, 260);
    }
  }, 520);

  /* ---------- Fausses fenêtres d'erreur (sous les boutons) ---------- */
  function ouvrirFenetre() {
    while (zoneFenetres.children.length >= (window.innerWidth < 600 ? 3 : 6)) zoneFenetres.firstChild.remove();
    const d = C.fenetresErreur[Math.floor(Math.random() * C.fenetresErreur.length)];
    const f = document.createElement("div");
    f.className = "fenetre";
    f.innerHTML = '<header><span></span><button type="button" aria-label="Fermer">×</button></header><p></p><button type="button" class="ok">OK</button>';
    f.querySelector("span").textContent = d.titre;
    f.querySelector("p").textContent = d.texte;
    // Grand écran : sur les côtés. Petit écran : en haut. Le message reste lisible.
    const large = window.innerWidth >= 900;
    const libre = Math.max(8, window.innerWidth - Math.min(250, window.innerWidth * .66) - 12);
    const bord = Math.random() * Math.min(libre / 2, window.innerWidth * .17);
    f.style.left = (large ? (Math.random() < .5 ? 8 + bord : libre - bord) : hasard(6, libre)) + "px";
    f.style.top = hasard(62, window.innerHeight * (large ? .6 : .22)) + "px";
    f.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => f.remove()));
    zoneFenetres.appendChild(f);
    setTimeout(() => f.remove(), 6500);
  }

  /* ---------- Le bouton qui s'enfuit ---------- */
  function activerFuite() {
    if (fantome) return;
    const r = non.getBoundingClientRect();
    fantome = document.createElement("span");
    fantome.className = "fantome";
    fantome.style.height = r.height + "px";
    non.replaceWith(fantome);
    corps.appendChild(non);          // hors des éléments animés pour que position:fixed marche
    non.classList.add("fugitif");
    non.style.left = r.left + "px";
    non.style.top = r.top + "px";
    esquives = 0; fatigueJusqua = 0;
  }

  function arreterFuite() {
    if (!fantome) return;
    non.classList.remove("fugitif", "fatigue");
    non.removeAttribute("style");
    fantome.replaceWith(non);
    fantome = null;
  }

  /* Choisit une place visible, loin du doigt/curseur et sans cacher le OUI */
  function replacer() {
    const w = non.offsetWidth, h = non.offsetHeight;
    const L = document.documentElement.clientWidth, H = window.innerHeight;
    const interdits = [oui, $("reaction-titre")].map((el) => el.getBoundingClientRect());
    let meilleur = null, score = -Infinity;
    for (let i = 0; i < 40; i++) {
      const x = hasard(10, Math.max(11, L - w - 10));
      const y = hasard(70, Math.max(71, H - h - 20));
      const gene = interdits.some((o) => x < o.right + 14 && x + w > o.left - 14 && y < o.bottom + 14 && y + h > o.top - 14);
      const dist = Math.hypot(x + w / 2 - pointeur.x, y + h / 2 - pointeur.y);
      const s = Math.min(dist, 340) + Math.random() * 90 - (gene ? 10000 : 0);
      if (s > score) { score = s; meilleur = { x, y }; }
    }
    non.style.left = meilleur.x + "px";
    non.style.top = meilleur.y + "px";
    non.style.rotate = hasard(-18, 18) + "deg";
  }

  function esquiver() {
    const t = Date.now();
    if (t - derniereEsquive < 180) return;
    derniereEsquive = t;
    ignorerClic = t + 450;
    esquives++;
    replacer();
    window.Son.effet("esquive");
    if (esquives >= C.fuite.esquivesAvantFatigue) {
      // Il s'essouffle : elle peut enfin l'attraper (le site reste utilisable)
      esquives = 0;
      fatigueJusqua = t + C.fuite.pauseFatigue;
      ignorerClic = t + 300;
      non.classList.add("fatigue");
      non.textContent = C.fuite.texteFatigue;
      plusTard(() => {
        non.classList.remove("fatigue");
        if (compte) non.textContent = niveauActuel().boutonNon;
      }, C.fuite.pauseFatigue);
    }
  }

  function approche(e, marge) {
    if (!fantome || Date.now() < fatigueJusqua) return false;
    pointeur = { x: e.clientX, y: e.clientY };
    const r = non.getBoundingClientRect();
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
    const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
    return Math.hypot(dx, dy) < marge;
  }

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && approche(e, C.fuite.distance)) esquiver();
  });
  // Tactile : le bouton saute dès que le doigt se pose dessus ou tout près
  document.addEventListener("pointerdown", (e) => {
    if (e.target === oui || oui.contains(e.target)) return;
    if (approche(e, e.pointerType === "mouse" ? 20 : 34)) { e.preventDefault(); esquiver(); }
  }, true);
  window.addEventListener("resize", () => { if (fantome) replacer(); });

  non.addEventListener("click", (e) => {
    // detail === 0 : activation au clavier, toujours acceptée
    if (e.detail === 0) ignorerClic = 0;
    refuser();
  });

  /* ---------- Tout redevient beau ---------- */
  function reparer() {
    compte = 0;
    minuteurs.forEach(clearTimeout); minuteurs = [];
    arreterFuite();
    corps.classList.remove("niv-1", "niv-2", "niv-3", "niv-4", "niv-5");
    couleurs(C.couleurs);
    ["--taille-oui", "--taille-non", "--tremblement", "--glitch"].forEach((v) => racine.style.removeProperty(v));
    reaction.classList.remove("visible");
    zoneFenetres.replaceChildren();
    bleu.classList.remove("actif");
    reparerMots();
    document.title = titreOrigine;
    window.Effets.changerMode("coeurs", 0);
    window.Son.degrader(0);
  }

  couleurs(C.couleurs);
  return { reparer };
})();
