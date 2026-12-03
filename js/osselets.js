/* =====================================================================
   Vérification : les osselets (dés) contre « le bot de mon amour ».

   Règles : chacun son tour lance un dé et le pose dans une de ses 3
   colonnes. Des dés identiques dans une colonne se multiplient
   (4 + 4 = 16). Poser un dé détruit les dés de même valeur dans la
   colonne d'en face. La partie finit quand un plateau est plein :
   le plus grand total gagne. Il faut gagner pour passer.
   ===================================================================== */
(() => {
  const { creer, bouton, message } = window.Captcha.outils;
  const POINTS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

  const scoreColonne = (col) => col.reduce((total, v) => total + v * col.filter((x) => x === v).length, 0);
  const scoreTotal = (plateau) => plateau.reduce((total, col) => total + scoreColonne(col), 0);
  const plein = (plateau) => plateau.every((col) => col.length === 3);

  function de(valeur, classe = "") {
    const d = creer("span", "de " + classe);
    d.setAttribute("aria-label", valeur ? "Dé " + valeur : "Dé");
    (POINTS[valeur] || []).forEach((p) => {
      const point = creer("i");
      point.style.gridArea = `${Math.ceil(p / 3)} / ${((p - 1) % 3) + 1}`;
      d.append(point);
    });
    return d;
  }

  /* Colonnes libres du bot, de la meilleure à la pire */
  function classer(plateaux, tirage) {
    const interet = (i) =>
      scoreColonne([...plateaux.lui[i], tirage]) - scoreColonne(plateaux.lui[i]) +
      scoreColonne(plateaux.moi[i]) - scoreColonne(plateaux.moi[i].filter((v) => v !== tirage));
    return [0, 1, 2].filter((i) => plateaux.lui[i].length < 3).sort((a, b) => interet(b) - interet(a));
  }
  const auHasard = (t) => t[Math.floor(Math.random() * t.length)];

  /* Une partie complète. etape : noms et textes ; en option :
       choisir(classement, defaites) : colonne jouée par l'adversaire
       evenement(nom, defaites)      : pour les petites phrases
       delaiVictoire                 : pause avant reussir()          */
  function monter(zone, etape, reussir, o) {
    let plateaux, tirage = 0, etat = "debut", defaites = 0;
    const libelles = etape.boutons || { commencer: "Commencer 🎲", lancer: "Lancer le dé 🎲", revanche: "Revanche 🎲" };
    const signaler = (nom, nombre) => etape.evenement && etape.evenement(nom, defaites, nombre);

    function camp(nom, qui) {
      const boite = creer("div", "camp camp-" + qui);
      const entete = creer("div", "camp-nom");
      const total = creer("strong", "", "0");
      entete.append(creer("span", "", nom), total);
      const grille = creer("div", "camp-grille");
      const colonnes = [0, 1, 2].map((i) => {
        const c = qui === "moi" ? bouton("colonne") : creer("div", "colonne");
        if (qui === "moi") {
          c.setAttribute("aria-label", "Poser le dé dans la colonne " + (i + 1));
          c.addEventListener("click", () => jouer(i));
        }
        const cases = creer("span", "cases");
        const somme = creer("small", "", "0");
        c.append(cases, somme);
        grille.append(c);
        return { c, cases, somme };
      });
      boite.append(...(qui === "moi" ? [grille, entete] : [entete, grille]));
      return { boite, total, colonnes };
    }

    const lui = camp(etape.nomBot, "lui");
    const moi = camp(etape.nomJoueur, "moi");
    const centre = creer("div", "osselets-centre");
    const emplacementDe = creer("div", "de-central");
    const lancer = bouton("captcha-valider", libelles.commencer);
    centre.append(emplacementDe, lancer);
    const retour = message();
    retour.textContent = etape.regles;
    zone.append(lui.boite, centre, moi.boite, retour);

    const camps = { moi, lui };

    function dessiner(nouveau) {
      for (const qui of ["moi", "lui"]) {
        const vue = camps[qui];
        vue.total.textContent = scoreTotal(plateaux[qui]);
        vue.colonnes.forEach((col, i) => {
          const valeurs = plateaux[qui][i];
          col.somme.textContent = scoreColonne(valeurs);
          col.cases.replaceChildren(...[0, 1, 2].map((k) => {
            const place = creer("span", "case");
            const v = valeurs[k];
            if (v) {
              const double = valeurs.filter((x) => x === v).length;
              const recent = nouveau && nouveau.qui === qui && nouveau.col === i && k === valeurs.length - 1;
              place.append(de(v, (double > 1 ? "x" + double : "") + (recent ? " pose" : "")));
            }
            return place;
          }));
        });
      }
    }

    function choixPossibles(actif) {
      moi.colonnes.forEach((col, i) => {
        const libre = actif && plateaux.moi[i].length < 3;
        col.c.disabled = !libre;
        col.c.classList.toggle("libre", libre);
      });
    }

    function nouvellePartie() {
      plateaux = { moi: [[], [], []], lui: [[], [], []] };
      dessiner();
      choixPossibles(false);
      emplacementDe.replaceChildren();
      tonTour();
      signaler("debut");
      // les deux plateaux restent visibles ensemble, même sur téléphone
      if (!etape.sansDefilement) o.plusTard(() => retour.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
    }

    function tonTour() {
      etat = "lancer";
      moi.boite.classList.add("actif"); lui.boite.classList.remove("actif");
      lancer.hidden = false;
      lancer.textContent = libelles.lancer;
    }

    let pipe = 0;                       // dé pipé : valeur forcée de son prochain lancer
    function rouler(ensuite, force = 0) {
      let n = 0;
      (function tourner() {
        tirage = n >= 9 && force ? force : 1 + Math.floor(Math.random() * 6);
        emplacementDe.replaceChildren(de(tirage, n < 9 ? "roule" : "arrete"));
        window.Son.glisse(20 + Math.random() * 50, true);
        if (n++ < 9) o.plusTard(tourner, 75);
        else ensuite();
      })();
    }

    function poser(qui, i, ensuite) {
      const autre = qui === "moi" ? "lui" : "moi";
      plateaux[qui][i].push(tirage);
      emplacementDe.replaceChildren();
      dessiner({ qui, col: i });
      window.Son.effet("clic");
      const detruits = plateaux[autre][i].filter((v) => v === tirage).length;
      const valeur = tirage;
      if (!detruits) {
        if (plateaux[qui][i].filter((v) => v === tirage).length > 1) signaler(qui === "moi" ? "doubleElle" : "doubleBot");
        return o.plusTard(ensuite, 450);
      }
      signaler(qui === "moi" ? "elleDetruit" : "botDetruit", detruits);

      // les dés identiques d'en face explosent
      camps[autre].colonnes[i].cases.querySelectorAll(".de").forEach((d, k) => {
        if (plateaux[autre][i][k] === valeur) d.classList.add("detruit");
      });
      retour.textContent = qui === "moi" ? `Boum ! Tu détruis ${detruits} dé(s) 💥` : `Aïe ! Je détruis ${detruits} de tes dés 😈`;
      window.Son.effet("glitch");
      o.plusTard(() => {
        plateaux[autre][i] = plateaux[autre][i].filter((v) => v !== valeur);
        dessiner();
        o.plusTard(ensuite, 300);
      }, 650);
    }

    function jouer(i) {
      if (etat !== "placer" || plateaux.moi[i].length >= 3) return;
      finViser();
      etat = "attente";
      choixPossibles(false);
      retour.textContent = "";
      poser("moi", i, () => (plein(plateaux.moi) ? terminer() : tourDuBot()));
    }

    /* Le bot : plutôt malin, puis de plus en plus gentil après chaque défaite */
    function choixDuBot() {
      const classement = classer(plateaux, tirage);
      if (etape.choisir) return etape.choisir(classement, defaites);
      if (defaites === 1 || (defaites === 0 && Math.random() < .3)) return auHasard(classement);
      return defaites >= 2 ? classement[classement.length - 1] : classement[0];
    }

    function tourDuBot() {
      etat = "bot";
      lui.boite.classList.add("actif"); moi.boite.classList.remove("actif");
      retour.textContent = retour.textContent || "À moi de lancer...";
      signaler("tourBot");
      o.plusTard(() => rouler(() => o.plusTard(() => {
        retour.textContent = "";
        poser("lui", choixDuBot(), () => (plein(plateaux.lui) ? terminer() : tonTour()));
      }, 650)), 500);
    }

    function terminer() {
      etat = "fin";
      choixPossibles(false);
      moi.boite.classList.remove("actif"); lui.boite.classList.remove("actif");
      const a = scoreTotal(plateaux.moi), b = scoreTotal(plateaux.lui);
      const bilan = ` (${a} contre ${b})`;
      if (a > b) {
        retour.textContent = etape.gagne + bilan;
        window.Son.effet("oui");
        const r = moi.boite.getBoundingClientRect();
        window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 110);
        signaler("gagne");
        return o.plusTard(reussir, etape.delaiVictoire || 3400);
      }
      if (a < b) { defaites++; retour.textContent = etape.perdu + bilan; window.Son.effet("refus"); signaler("perdu"); }
      else { retour.textContent = etape.egalite + bilan; signaler("egalite"); }
      lancer.hidden = false;
      lancer.textContent = libelles.revanche;
    }

    lancer.addEventListener("click", () => {
      if (etat === "debut" || etat === "fin") { retour.textContent = ""; return nouvellePartie(); }
      if (etat !== "lancer") return;
      etat = "roule";
      lancer.hidden = true;
      retour.textContent = "";
      finViser();
      const force = pipe;
      pipe = 0;
      rouler(() => {
        etat = "placer";
        choixPossibles(true);
        retour.textContent = `Tu as fait ${tirage} ! Touche une de tes colonnes 👇`;
      }, force);
    });

    /* ---------- Les triches (utilisées seulement si l'appelant le veut) ---------- */
    const sonTour = () => etat === "lancer" || etat === "placer";
    const desAdverses = () => plateaux.lui.reduce((n, col) => n + col.length, 0);

    /* Fait exploser les dés désignés par aEnlever(colonne, rang) */
    function exploser(aEnlever) {
      const avant = etat;
      etat = "triche";
      let nombre = 0;
      lui.colonnes.forEach((col, i) => col.cases.querySelectorAll(".de").forEach((d, k) => {
        if (aEnlever(i, k)) { d.classList.add("detruit"); nombre++; }
      }));
      window.Son.effet("glitch");
      o.plusTard(() => {
        plateaux.lui = plateaux.lui.map((col, i) => col.filter((_, k) => !aEnlever(i, k)));
        dessiner();
        etat = avant;
      }, 650);
      return nombre;
    }

    let cibler = null;
    function finViser() {
      if (!cibler) return;
      lui.boite.removeEventListener("click", cibler);
      lui.boite.classList.remove("viser");
      cibler = null;
    }
    /* Elle touche ensuite un dé d'en face ; fait(nombre) est appelé quand il explose */
    function viser(fait) {
      finViser();
      cibler = (e) => {
        const i = lui.colonnes.findIndex((col) => col.c.contains(e.target));
        if (i < 0 || !plateaux.lui[i].length || !sonTour()) return;
        const place = e.target.closest(".case");
        let k = place ? [...place.parentElement.children].indexOf(place) : -1;
        if (k < 0 || k >= plateaux.lui[i].length) k = plateaux.lui[i].length - 1;
        finViser();
        retour.textContent = "";
        fait(exploser((x, y) => x === i && y === k));
      };
      lui.boite.addEventListener("click", cibler);
      lui.boite.classList.add("viser");
    }

    function piper(valeur) {
      if (etat === "placer") {                 // déjà lancé : le dé change dans sa main
        tirage = valeur;
        emplacementDe.replaceChildren(de(tirage, "arrete"));
        retour.textContent = `Tu as fait ${tirage} ! Touche une de tes colonnes 👇`;
      } else pipe = valeur;
    }

    plateaux = { moi: [[], [], []], lui: [[], [], []] };
    dessiner();
    choixPossibles(false);

    return {
      sonTour, desAdverses, viser, finViser, piper,
      balayer: () => exploser(() => true),
      annoncer: (t) => (retour.textContent = t)
    };
  }

  window.Osselets = { monter };
  window.Captcha.ajouterType("osselets", monter);
})();
