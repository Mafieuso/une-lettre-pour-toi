/* =====================================================================
   Le boss final (facultatif) : mises en garde, changement d'ambiance,
   dialogues façon Undertale, deux sbires puis le Maître, aux osselets.
   Tous les textes sont dans js/config.js → boss.
   ===================================================================== */
window.Boss = (() => {
  const C = window.CONFIG, B = C.boss;
  const $ = (id) => document.getElementById(id);
  const pause = (ms) => new Promise((f) => setTimeout(f, ms));
  const auHasard = (t) => t[Math.floor(Math.random() * t.length)];
  // espaces insécables : jamais de « ! » ou « ? » seul au début d'une ligne
  const texte = (t) => t.replaceAll("{prenom}", C.prenom).replace(/ ([!?:])/g, " $1");

  const scene = $("scene-boss"), maitre = $("maitre"), sbire = $("sbire"), jeu = $("arene-jeu");
  let montrer = null, etapeGarde = 0, enRoute = false;

  /* ---------- Les mises en garde ---------- */
  function afficherGarde() {
    const g = B.gardes[etapeGarde];
    $("garde-titre").textContent = texte(g.titre);
    $("garde-texte").textContent = texte(g.texte);
    $("garde-rester").textContent = g.rester;
    $("garde-aller").textContent = g.aller;
    const carte = document.querySelector(".garde-carte");
    carte.style.setProperty("--peur", etapeGarde / Math.max(1, B.gardes.length - 1));
    carte.classList.toggle("inverse", etapeGarde === 2 || etapeGarde === 4);
    carte.classList.remove("secoue"); void carte.offsetWidth;
    if (etapeGarde) carte.classList.add("secoue");
  }

  function prevenir(changerEcran) {
    montrer = changerEcran || montrer;
    etapeGarde = 0;
    afficherGarde();
    $("garde").hidden = false;
  }

  $("garde-rester").addEventListener("click", () => {
    $("garde").hidden = true;
    window.Son.effet("oui");
    window.Effets.explosion(window.innerWidth / 2, window.innerHeight / 2, 50);
    $("secret").textContent = B.demiTour;
    setTimeout(() => ($("secret").textContent = B.boutonSecret), 3000);
  });

  $("garde-aller").addEventListener("click", () => {
    window.Son.demarrer();
    window.Son.effet("refus");
    if (++etapeGarde < B.gardes.length) return afficherGarde();
    $("garde").hidden = true;
    basculer();
  });

  /* ---------- Tout le site change ---------- */
  async function basculer() {
    if (enRoute) return;
    window.Son.ambiance("silence");
    window.Son.choc();
    document.body.classList.add("bascule");
    window.Effets.changerMode("bugs", 1);
    await pause(1300);
    window.Son.choc();
    $("voile").classList.add("noir");
    await pause(1500);
    arriver(montrer, 0);
  }

  function planterDecor() {
    document.body.classList.remove("bascule", "nuit", "monte", "en-fete");
    document.body.classList.add("enfer");
    $("ciel").hidden = true;
    window.Effets.changerMode("braises", 0);
  }

  /* Entrée directe, par le passage secret : pas de mises en garde */
  function entrer(changerEcran) {
    montrer = changerEcran;
    basculer();
  }

  async function arriver(changerEcran, depart = 0) {
    if (enRoute) return;
    enRoute = true;
    montrer = changerEcran;
    Triche.rendre();
    planterDecor();
    montrer("scene-boss");
    $("voile").classList.remove("noir");
    window.Son.ambiance("boss");

    if (depart === 0) {
      vider();
      await pause(1800);
      surgir();
      await pause(1700);
      nommer(B.inconnu, "");
      await Dialogue.raconter(B.intro, boss());
    } else {
      maitre.hidden = false;
      maitre.classList.add("ombre");
    }
    for (let i = Math.max(0, depart - 1); i < B.sbires.length && depart < 3; i++) await affronterSbire(B.sbires[i]);
    if (depart < 4) await affronterMaitre();
    else reveler(true);
    await fin();
    enRoute = false;
  }

  /* ---------- Personnages ---------- */
  const boss = () => ({ nom: maitre.classList.contains("ombre") ? B.inconnu : B.maitre.nom, voix: B.maitre.voix });
  function nommer(nom, titre) {
    const p = $("plaque");
    p.hidden = !nom;
    p.querySelector("strong").textContent = nom;
    p.querySelector("small").textContent = titre;
    p.classList.remove("claque"); void p.offsetWidth; p.classList.add("claque");
  }
  function vider() {
    maitre.hidden = sbire.hidden = true;
    maitre.className = "combattant ombre";
    nommer("", "");
    Dialogue.effacer();
  }
  function surgir() {
    maitre.hidden = false;
    maitre.classList.add("surgit");
    scene.classList.add("secousse");
    window.Son.choc();
    setTimeout(() => scene.classList.remove("secousse"), 900);
  }
  function secouer() {
    scene.classList.remove("secousse"); void scene.offsetWidth; scene.classList.add("secousse");
    setTimeout(() => scene.classList.remove("secousse"), 900);
  }

  /* ---------- La boîte de dialogue ---------- */
  const Dialogue = (() => {
    const boite = $("dialogue"), zone = $("dialogue-texte"), suite = $("dialogue-suite");
    let jeton = 0, presse = false, attente = null, loupeEnCours = false;

    function clic() {
      if (attente) { const f = attente; attente = null; f(); }
      else if (!loupeEnCours) presse = true;
    }
    boite.addEventListener("click", clic);
    boite.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clic(); } });
    document.querySelector(".arene-vue").addEventListener("click", clic);

    async function taper(contenu, voix, j, avant = "") {
      for (let i = 1; i <= contenu.length; i++) {
        if (j !== jeton) return false;
        if (presse) i = contenu.length;
        zone.textContent = avant + contenu.slice(0, i);
        if (i % 2) window.Son.voix(voix);
        await pause(/[.!?…]/.test(contenu[i - 1]) ? 150 : 30);
      }
      return j === jeton;
    }

    async function ecrire(ligne, qui) {
      const j = ++jeton;
      presse = false;
      suite.hidden = true;
      boite.classList.remove("oups", "tendre");
      $("dialogue-nom").textContent = qui.nom;
      zone.textContent = "";
      if (typeof ligne === "string") {
        loupeEnCours = false;
        return taper("* " + texte(ligne), qui.voix, j);
      }
      // Un loupé : il dit un truc mignon, efface, et reprend son rôle
      loupeEnCours = true;
      const debut = "* " + texte(ligne.t) + " ";
      if (!(await taper(debut, qui.voix, j))) return false;
      boite.classList.add("tendre");
      if (!(await taper(texte(ligne.loupe), 520, j, debut))) return false;
      await pause(1600);
      for (let n = zone.textContent.length; n >= 0; n -= 3) {
        if (j !== jeton) return false;
        zone.textContent = zone.textContent.slice(0, n);
        await pause(18);
      }
      if (j !== jeton) return false;
      boite.classList.replace("tendre", "oups");
      zone.textContent = "";
      if (!(await taper("* " + texte(ligne.oups), 420, j))) return false;
      await pause(1100);
      if (j !== jeton) return false;
      boite.classList.remove("oups");
      zone.textContent = "";
      const ok = await taper("* " + texte(ligne.reprise), qui.voix, j);
      if (ok) loupeEnCours = false;
      return ok;
    }

    /* Réplique par réplique : on touche la boîte pour continuer */
    async function raconter(lignes, qui) {
      boite.classList.add("attend");
      boite.scrollIntoView({ behavior: "smooth", block: "nearest" });
      for (const ligne of lignes) {
        await ecrire(ligne, qui);
        loupeEnCours = false;
        suite.hidden = false;
        await new Promise((f) => (attente = f));
      }
      suite.hidden = true;
      boite.classList.remove("attend");
    }

    /* Petite phrase pendant la partie, sans rien bloquer */
    function lancer(ligne, qui, prioritaire = false) {
      if (loupeEnCours && !prioritaire) return false;
      ecrire(ligne, qui);
      return true;
    }

    function effacer() {
      jeton++; attente = null; loupeEnCours = false;
      zone.textContent = ""; $("dialogue-nom").textContent = ""; suite.hidden = true;
      boite.classList.remove("oups", "tendre", "attend");
    }

    return { raconter, lancer, effacer };
  })();

  /* ---------- Une partie d'osselets dans l'arène ---------- */
  function combattre(reglages) {
    return new Promise((gagne) => {
      const minuteurs = [];
      const plateau = document.createElement("div");
      plateau.className = "arene-plateau";
      jeu.replaceChildren(plateau);
      scene.classList.add("en-combat");
      const commandes = window.Osselets.monter(plateau, {
        nomJoueur: C.prenom || "Toi",
        boutons: { commencer: "Jeter les osselets", lancer: "Jeter les osselets", revanche: "Revanche" },
        regles: "Deux dés pareils dans une colonne rapportent bien plus, et détruisent ceux d'en face !",
        delaiVictoire: 2600,
        sansDefilement: true,       // le visage de l'adversaire reste à l'écran
        ...reglages
      }, () => {
        minuteurs.forEach(clearTimeout);
        jeu.replaceChildren();
        scene.classList.remove("en-combat");
        Triche.retirer();
        gagne();
      }, { plusTard: (f, ms) => minuteurs.push(setTimeout(f, ms)) });
      Triche.installer(commandes, reglages.surTriche);
      setTimeout(() => scene.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    });
  }

  /* ---------- Le menu de triche ---------- */
  const Triche = (() => {
    const T = B.triche;
    const boite = $("triche"), ouvrir = $("triche-ouvrir"), menu = $("triche-menu");
    let jeu = null, reaction = null, confisquee = false;

    const fermer = () => (menu.hidden = true);
    $("triche-titre").textContent = T.titre;
    $("triche-detruire").textContent = T.detruire;
    $("triche-pipe").textContent = T.pipe;
    $("triche-balayer").textContent = T.balayer;

    function installer(commandes, surTriche) {
      jeu = commandes; reaction = surTriche;
      boite.hidden = false;
      fermer();
      ouvrir.disabled = confisquee;
      ouvrir.textContent = confisquee ? T.confisque : T.bouton;
    }
    function retirer() { boite.hidden = true; fermer(); jeu?.finViser(); jeu = null; }
    function rendre() { confisquee = false; }

    ouvrir.addEventListener("click", () => { menu.hidden = !menu.hidden; window.Son.effet("clic"); });

    function tenter(action) {
      if (!jeu) return;
      if (!jeu.sonTour()) { fermer(); return jeu.annoncer(T.attendre); }
      if (reaction === "interdit") return briser();
      fermer();
      if (action === "pipe") { jeu.piper(6); jeu.annoncer(T.pipeOk); return reaction("pipe"); }
      if (!jeu.desAdverses()) return jeu.annoncer(T.rien);
      if (action === "balayer") return reaction("balayer", jeu.balayer());
      jeu.annoncer(T.viser);
      const r = reaction;
      jeu.viser((nombre) => r("detruire", nombre));
    }
    for (const action of ["detruire", "pipe", "balayer"]) $("triche-" + action).addEventListener("click", () => tenter(action));

    /* Contre le Maître : il s'approche et pulvérise le menu */
    async function briser() {
      confisquee = true;
      ouvrir.disabled = true;
      const maitreQui = { nom: B.maitre.nom, voix: B.maitre.voix };
      Dialogue.lancer(T.surpris, maitreQui, true);

      const assaut = $("assaut"), theo = assaut.querySelector("img");
      const cadre = menu.getBoundingClientRect();
      const depart = maitre.getBoundingClientRect();
      const hauteur = Math.min(window.innerHeight * .82, 760), largeur = hauteur * .74;
      const x = Math.max(-largeur * .25, Math.min(cadre.right - largeur * .45, window.innerWidth - largeur * .8));
      const y = Math.max(0, Math.min(cadre.top - hauteur * .12, window.innerHeight - hauteur));
      const loin = { left: depart.left + "px", top: depart.top + "px", height: depart.height * 1.6 + "px" };
      const pres = { left: x + "px", top: y + "px", height: hauteur + "px" };
      assaut.hidden = false;
      maitre.style.visibility = "hidden";
      Object.assign(theo.style, pres);
      theo.animate([loin, pres], { duration: 850, easing: "cubic-bezier(.5,0,.2,1)" });
      window.Son.choc();
      await pause(1150);

      // le coup d'épée
      const lame = assaut.querySelector("i");
      lame.style.top = cadre.top + cadre.height / 2 + "px";
      lame.style.left = cadre.left + cadre.width / 2 + "px";
      lame.classList.remove("frappe"); void lame.offsetWidth; lame.classList.add("frappe");
      theo.animate([{ rotate: "0deg" }, { rotate: "-11deg", offset: .3 }, { rotate: "7deg", offset: .55 }, { rotate: "0deg" }], { duration: 500 });
      window.Son.lame(3);
      await pause(220);
      eclair(); secouer();
      eparpiller(cadre);
      fermer();
      ouvrir.textContent = T.confisque;
      await pause(1500);

      Object.assign(theo.style, loin);
      theo.animate([pres, loin], { duration: 700, easing: "ease-in" });
      await pause(680);
      assaut.hidden = true;
      maitre.style.visibility = "";
      Dialogue.lancer(T.interdit, maitreQui, true);
    }

    /* Le menu tombe en miettes */
    function eparpiller(cadre) {
      const colonnes = 3, rangs = 4;
      for (let i = 0; i < colonnes; i++) for (let j = 0; j < rangs; j++) {
        const morceau = menu.cloneNode(true);
        morceau.removeAttribute("id");
        morceau.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
        morceau.hidden = false;
        morceau.className = "triche-miette";
        const g = (i / colonnes) * 100, d = ((i + 1) / colonnes) * 100, h = (j / rangs) * 100, b = ((j + 1) / rangs) * 100;
        const tord = () => Math.random() * 9 - 4.5;
        Object.assign(morceau.style, {
          left: cadre.left + "px", top: cadre.top + "px", width: cadre.width + "px", height: cadre.height + "px",
          clipPath: `polygon(${g}% ${h}%, ${d + tord()}% ${h + tord()}%, ${d}% ${b}%, ${g + tord()}% ${b + tord()}%)`
        });
        document.body.append(morceau);
        const dx = (i - 1) * (60 + Math.random() * 110) + tord() * 8;
        morceau.animate([
          { transform: "none", opacity: 1 },
          { transform: `translate(${dx * .6}px, ${(j - 2) * 40 - 30}px) rotate(${tord() * 7}deg)`, opacity: 1, offset: .3 },
          { transform: `translate(${dx}px, ${window.innerHeight - cadre.top}px) rotate(${tord() * 50}deg)`, opacity: 0 }
        ], { duration: 1500 + Math.random() * 600, easing: "cubic-bezier(.3,.1,.8,.7)", fill: "forwards" });
        setTimeout(() => morceau.remove(), 2200);
      }
    }

    return { installer, retirer, rendre };
  })();

  /* Elle casse un dé du sbire : il prend un coup d'épée */
  function trancher(nombre = 1) {
    const zone = $("entaille");
    zone.replaceChildren(...Array.from({ length: Math.min(nombre, 3) }, (_, i) => {
      const coup = document.createElement("i");
      coup.style.setProperty("--angle", [-38, 34, -6][i] + "deg");
      coup.style.animationDelay = coup.style.transitionDelay = i * .16 + "s";
      return coup;
    }));
    const degats = document.createElement("b");
    degats.textContent = nombre > 1 ? `CRITIQUE ×${nombre} !` : "TOUCHÉ !";
    zone.append(degats);
    sbire.classList.remove("surgit", "blesse"); void sbire.offsetWidth;
    sbire.classList.add("blesse");
    window.Son.lame(nombre);
    secouer();
    setTimeout(() => { zone.replaceChildren(); sbire.classList.remove("blesse"); }, 1200);
  }

  async function affronterSbire(s) {
    const qui = { nom: s.nom, voix: s.voix };
    maitre.classList.add("retrait");
    sbire.querySelector("img").src = s.image;
    sbire.querySelector("img").alt = s.nom;
    sbire.hidden = false;
    sbire.className = "combattant surgit";
    window.Son.effet("esquive");
    nommer(s.nom, s.titre);
    await Dialogue.raconter(s.intro, qui);

    let tours = 0, coups = 0, sonne = false, triches = 0;
    await combattre({
      surTriche(action, nombre) {
        if (action !== "pipe") { trancher(nombre); sonne = true; }
        Dialogue.lancer(s.triche[triches++ % s.triche.length], qui, true);
      },
      nomBot: s.nom,
      gagne: `Tu as battu ${s.nom} !`,
      perdu: `${s.nom} gagne cette manche...`,
      egalite: "Égalité !",
      choisir(classement, defaites) {
        // Après deux défaites, le sbire fatigue et se trompe plus souvent
        const risque = defaites >= 2 ? Math.max(s.erreurs, .75) : s.erreurs;
        if (Math.random() >= risque) return classement[0];
        const choix = auHasard(classement);
        if (s["raté"] && choix !== classement[0] && Math.random() < .7) Dialogue.lancer(auHasard(s["raté"]), qui);
        return choix;
      },
      evenement(nom, defaites, nombre) {
        if (nom === "elleDetruit") {
          trancher(nombre);
          sonne = true;                 // son cri de douleur reste affiché pendant son tour
          return Dialogue.lancer(s.blesse[coups++ % s.blesse.length], qui, true);
        }
        if (nom === "tourBot" && sonne) { sonne = false; return; }
        if (nom === "debut") return Dialogue.lancer("À toi de jouer !", qui, true);
        if (nom === "perdu" || nom === "egalite") return Dialogue.lancer(s[nom], qui, true);
        if (nom === "gagne") return Dialogue.lancer(s.defaite[0], qui, true);
        if (nom === "botDetruit") return Dialogue.lancer(auHasard(s[nom]), qui);
        if (nom === "tourBot" && tours++ % 2 === 0) Dialogue.lancer(auHasard(s.tourBot), qui);
      }
    });

    sbire.classList.add("vaincu");
    window.Son.effet("glitch");
    await Dialogue.raconter(s.defaite.slice(1), qui);
    sbire.hidden = true;
    Dialogue.effacer();
  }

  /* ---------- La révélation ---------- */
  function reveler(immediat = false) {
    maitre.hidden = false;
    maitre.classList.remove("ombre", "retrait", "surgit");
    maitre.classList.add("revele");
    scene.classList.add("final");
    nommer(B.maitre.nom, B.maitre.titre);
    if (immediat) return;
    const r = maitre.getBoundingClientRect();
    window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 90);
  }

  function eclair() {
    const f = $("voile");
    f.classList.remove("eclair"); void f.offsetWidth; f.classList.add("eclair");
    window.Son.choc();
  }

  async function affronterMaitre() {
    const M = B.maitre;
    sbire.hidden = true;
    maitre.classList.remove("retrait", "surgit");
    nommer(B.inconnu, "");
    await Dialogue.raconter(M.avant, boss());

    Dialogue.effacer();
    nommer("", "");
    window.Son.ambiance("silence");
    maitre.classList.add("charge");
    for (const delai of [500, 600, 400, 250]) { eclair(); secouer(); await pause(delai + 150); }
    maitre.classList.remove("charge");
    reveler();
    eclair(); secouer();
    window.Son.ambiance("theo");
    await pause(2200);
    const qui = { nom: M.nom, voix: M.voix };
    await Dialogue.raconter(M.apres, qui);

    let tours = 0, loupe = 0, mechant = 0;
    await combattre({
      surTriche: "interdit",
      nomBot: M.nom,
      gagne: "Tu as vaincu le Maître !",
      perdu: "Le Maître l'emporte... pour l'instant.",
      egalite: "Égalité !",
      delaiVictoire: 1800,
      choisir(classement, defaites) {
        if (defaites >= 2) { if (Math.random() < .35) Dialogue.lancer(M.distrait, qui); return classement[classement.length - 1]; }
        return Math.random() < (defaites ? .55 : .15) ? auHasard(classement) : classement[0];
      },
      evenement(nom) {
        if (nom === "debut") return Dialogue.lancer("Lance donc ton pitoyable dé.", qui, true);
        if (nom === "perdu" || nom === "egalite") return Dialogue.lancer(M[nom], qui, true);
        if (nom === "gagne") return Dialogue.lancer("N... non...", qui, true);
        if (nom === "botDetruit" || nom === "elleDetruit") { secouer(); return Dialogue.lancer(auHasard(M[nom]), qui); }
        if (nom !== "tourBot") return;
        // Un tour sur trois, il se trahit
        if (++tours % 3 === 2) { if (Dialogue.lancer(M.loupes[loupe % M.loupes.length], qui)) loupe++; }
        else if (Dialogue.lancer(M.mechant[mechant % M.mechant.length], qui)) mechant++;
      }
    });
  }

  /* ---------- La reddition ---------- */
  async function fin() {
    const M = B.maitre;
    maitre.classList.add("vaincu-doux");
    scene.classList.remove("final");
    window.Son.ambiance("silence");
    secouer();
    await Dialogue.raconter(M.defaite, { nom: M.nom, voix: M.voix });
    window.Son.ambiance("douce");
    window.Son.effet("oui");
    scene.classList.add("paix");
    window.Effets.changerMode("coeurs", 0);
    for (let i = 0; i < 5; i++) setTimeout(() => window.Effets.explosion(Math.random() * window.innerWidth, Math.random() * window.innerHeight * .6, 45), i * 450);
    $("victoire-titre").textContent = B.victoire.titre;
    $("victoire-texte").textContent = B.victoire.texte;
    $("victoire-retour").textContent = B.victoire.bouton;
    $("victoire-mario").textContent = B.victoire.mario;
    $("victoire").hidden = false;
    $("victoire").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function quitterArene() {
    $("victoire").hidden = true;
    scene.classList.remove("paix", "final");
    vider();
  }
  function retourLune(changerEcran) {
    montrer = changerEcran || montrer;
    document.body.classList.remove("enfer");
    document.body.classList.add("monte", "nuit");
    $("ciel").hidden = false;
    $("scene-lune").classList.remove("descend");
    window.Effets.changerMode("nuit", 0);
    window.Son.nuit();
    montrer("scene-lune");
  }
  $("victoire-retour").addEventListener("click", () => { quitterArene(); retourLune(); });

  /* Le dernier mini-jeu */
  $("victoire-mario").addEventListener("click", async () => {
    window.Son.effet("oui");
    $("voile").classList.add("noir");
    await pause(1200);
    quitterArene();
    window.Mario.entrer(montrer);
    $("voile").classList.remove("noir");
  });

  return { prevenir, arriver, entrer, retourLune };
})();
