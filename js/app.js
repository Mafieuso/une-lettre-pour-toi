/* =====================================================================
   Chef d'orchestre : enveloppe → lettre → (refus) → OUI → CAPTCHA → final
   Astuce pour tes essais : ajoute à la fin de l'adresse ?ecran=lettre,
   ?ecran=captcha&n=4 (CAPTCHA n°4), ?ecran=final, ?ecran=lune ou
   ?ecran=boss (&n=1 Poroléon, 2 Porobeil, 3 le Maître, 4 la fin).
   ===================================================================== */
(() => {
  const C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  const q = (s) => document.querySelector(s);
  const texte = (t) => t.replaceAll("{prenom}", C.prenom).replace(/\s+([,!?])/g, " $1").replace(/ ,/g, ",");

  function montrer(id) {
    document.querySelectorAll(".scene").forEach((s) => s.classList.toggle("active", s.id === id));
    window.scrollTo(0, 0);
  }

  /* ---------- Remplissage depuis la configuration ---------- */
  q(".env-inscription").textContent = texte(C.prenom ? C.enveloppe.inscription.replace("toi", C.prenom) : C.enveloppe.inscription);
  q(".consigne").textContent = texte(C.enveloppe.consigne);
  q(".date").textContent = C.lettre.date || new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  $("btn-oui").textContent = C.boutons.oui;
  $("btn-non").textContent = C.boutons.non;
  $("verif-titre").textContent = C.verification.titre;
  $("final-titre").textContent = texte(C.final.titre);
  $("final-texte").textContent = texte(C.final.texte);
  $("final-mot").textContent = texte(C.final.petitMot);

  /* ---------- Roses de l'accueil ---------- */
  function rose() {
    let formes = '<g fill="#4f7a4a"><path d="M50 50Q8 62 2 94Q38 92 50 50"/><path d="M50 50Q92 70 98 98Q58 96 50 50" opacity=".85"/></g>';
    const couches = [[38, 6, "#8f1029"], [33, 5, "#a91532"], [27, 5, "#c11e3d"], [21, 4, "#d5324f"], [15, 4, "#b81a39"], [9, 3, "#e0485f"]];
    couches.forEach(([r, n, couleur], c) => {
      for (let i = 0; i < n; i++) {
        formes += `<path transform="translate(50 50) rotate(${(360 / n) * i + c * 37})" fill="${couleur}" stroke="#6d0a1e" stroke-width=".7" d="M0 3C${-r} ${-r * .15} ${-r * .8} ${-r} 0 ${-r}C${r * .8} ${-r} ${r} ${-r * .15} 0 3Z"/>`;
      }
    });
    return `<svg viewBox="0 0 100 100">${formes}<circle cx="50" cy="50" r="3" fill="#7c0c24"/></svg>`;
  }
  document.querySelectorAll(".rose").forEach((r) => (r.innerHTML = rose()));

  /* ---------- La lettre, mot par mot ---------- */
  const mots = [];
  function ecrire(element, contenu) {
    element.replaceChildren();
    texte(contenu).split(" ").forEach((m) => {
      const s = document.createElement("span");
      s.className = "mot"; s.textContent = m;
      element.append(s, " ");
      mots.push(s);
    });
  }
  ecrire(q(".salutation"), C.lettre.salutation);
  $("corps").replaceChildren(...C.lettre.paragraphes.map((p) => {
    const el = document.createElement("p"); ecrire(el, p); return el;
  }));
  ecrire(q(".conclusion"), C.lettre.conclusion);
  ecrire(q(".signature"), C.lettre.signature);

  let ecriture = null;
  function toutAfficher() {
    clearTimeout(ecriture);
    mots.forEach((m) => m.classList.add("vu"));
    $("actions").classList.add("visibles");
    $("passer").hidden = true;
  }
  function reveler(i = 0) {
    if (i >= mots.length) return toutAfficher();
    const m = mots[i];
    m.classList.add("vu");
    const pause = /[.!?:]$/.test(m.textContent) ? 5 : 1;
    ecriture = setTimeout(() => reveler(i + 1), C.lettre.vitesseMot * pause);
  }
  $("passer").addEventListener("click", toutAfficher);

  function ouvrirLettre() {
    montrer("scene-lettre");
    ecriture = setTimeout(reveler, 900);
  }

  /* ---------- Passage secret : 5 touches sur la signature ---------- */
  const P = C.passage;
  let touches = 0, oubli = null, choixA = null, choixB = null, choixC = null;

  function proposer(contenu, a, surA, b, surB, c, surC) {
    $("passage-titre").textContent = P.titre;
    $("passage-texte").textContent = contenu.replace(/ ([!?:])/g, "\u00a0$1");
    $("passage-a").textContent = a || "";
    $("passage-b").textContent = b || "";
    $("passage-a").hidden = !a;
    $("passage-b").hidden = !b;
    $("passage-c").textContent = c || "";
    $("passage-c").hidden = !c;
    choixA = surA; choixB = surB; choixC = surC;
    $("passage").hidden = false;
  }
  const fermerPassage = () => ($("passage").hidden = true);

  function partir(vers) {
    fermerPassage();
    toutAfficher();
    window.Refus.reparer();
    window.Son.demarrer();
    if (vers === "lune") window.Lune.monter(montrer);
    else if (vers === "mario") window.Mario.entrer(montrer);
    else window.Boss.entrer(montrer);
  }

  q(".signature").addEventListener("click", () => {
    clearTimeout(oubli);
    oubli = setTimeout(() => (touches = 0), 2500);
    if (++touches < P.clics) return;
    touches = 0;
    window.Son.effet("clic");
    proposer(P.question,
      P.oui, () => proposer(P.destination, P.lune, () => partir("lune"), P.boss, () => partir("boss"), P.mario, () => partir("mario")),
      P.non, () => { proposer(P.refus); setTimeout(fermerPassage, 2200); });
  });
  $("passage-a").addEventListener("click", () => choixA && choixA());
  $("passage-b").addEventListener("click", () => choixB && choixB());
  $("passage-c").addEventListener("click", () => choixC && choixC());
  $("passage").addEventListener("click", (e) => { if (e.target === $("passage")) fermerPassage(); });

  /* ---------- Ouverture de l'enveloppe ---------- */
  let ouverte = false;
  $("enveloppe").addEventListener("click", () => {
    if (ouverte) return;
    ouverte = true;
    window.Son.demarrer();
    window.Son.effet("clic");
    $("enveloppe").classList.add("ouverte");
    const r = $("sceau").getBoundingClientRect();
    window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 28);
    setTimeout(ouvrirLettre, 1900);
  });

  /* ---------- OUI ! ---------- */
  let accepte = false;
  $("btn-oui").addEventListener("click", () => {
    if (accepte) return;
    accepte = true;
    toutAfficher();
    const r = $("btn-oui").getBoundingClientRect();
    window.Refus.reparer();
    window.Son.effet("oui");
    $("flash").classList.add("actif");
    window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 130);
    setTimeout(() => { montrer("scene-verif"); verifier(); }, 450);
  });

  function verifier() {
    const { duree, etapes } = C.verification;
    const debut = performance.now();
    (function avancer() {
      const p = Math.min((performance.now() - debut) / duree, 1);
      $("verif-pourcent").textContent = Math.round(p * 100) + " %";
      $("coeur-rempli").setAttribute("y", String(90 - p * 90));
      const e = etapes[Math.min(Math.floor(p * etapes.length), etapes.length - 1)] || "";
      if ($("verif-etape").textContent !== e) $("verif-etape").textContent = e;
      if (p < 1) setTimeout(avancer, 50);
      else setTimeout(() => lancerCaptcha(), 600);
    })();
  }

  function lancerCaptcha(depart = 0) {
    montrer("scene-captcha");
    window.Captcha.lancer(C.captchas.map((e) => ({ ...e, consigne: texte(e.consigne) })), terminer, depart);
  }

  function terminer() {
    montrer("scene-final");
    window.Son.effet("oui");
    let n = 0;
    const feu = setInterval(() => {
      window.Effets.explosion(Math.random() * window.innerWidth, Math.random() * window.innerHeight * .6, 45);
      if (++n >= 6) clearInterval(feu);
    }, 550);
    // Puis on s'envole vers la Lune
    setTimeout(() => window.Lune.monter(montrer), 4800);
  }

  /* ---------- Raccourcis de test ---------- */
  const adresse = new URLSearchParams(location.search);
  const ecran = adresse.get("ecran");
  if (ecran === "lettre") { ouvrirLettre(); setTimeout(toutAfficher, 100); }
  if (ecran === "captcha") lancerCaptcha((Number(adresse.get("n")) || 1) - 1);
  if (ecran === "lune") window.Lune.monter(montrer);
  if (ecran === "final") terminer();
  if (ecran === "boss") window.Boss.arriver(montrer, Number(adresse.get("n")) || 0);
  if (ecran === "grandfinale") window.Finale.entrer(montrer);
  if (ecran === "mario") window.Mario.essayer(montrer, Number(adresse.get("n")) || 1);
})();
