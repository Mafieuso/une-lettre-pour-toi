/* =====================================================================
   Faux CAPTCHA — moteur + vérifications 1, 2, 3 et 5.
   Les jeux (puzzle, mot, duel, paires, code, scanner) sont dans
   js/captcha-jeux.js.

   Ajouter un type :

     Captcha.ajouterType("monType", (zone, etape, reussir, o) => {
       // construis ton interface dans "zone", appelle reussir() à la fin
       // o.dire("texte")      : affiche une petite indication
       // o.plusTard(f, ms)    : minuteur annulé si on change d'étape
       // o.aNettoyage(f)      : fonction exécutée en quittant l'étape
       // o.aIndice(f)         : action en plus quand l'indice est demandé
     });

   Rien n'est envoyé ni enregistré : tout reste dans le navigateur.
   ===================================================================== */
window.Captcha = (() => {
  const $ = (id) => document.getElementById(id);
  const types = {};
  let etapes = [], position = 0, fin = null;
  let minuteurs = [], nettoyages = [], inactivite = null, indiceEnPlus = null;

  const creer = (balise, classe = "", contenu = "") => {
    const el = document.createElement(balise);
    if (classe) el.className = classe;
    el.textContent = contenu;
    return el;
  };
  const bouton = (classe, contenu) => Object.assign(creer("button", classe, contenu), { type: "button" });
  const melanger = (t) => t.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const message = () => {
    const p = creer("p", "captcha-message");
    p.setAttribute("aria-live", "polite");
    return p;
  };

  function ajouterType(nom, rendu) { types[nom] = rendu; }

  function dire(texte) {
    const p = $("captcha-indice");
    p.textContent = texte || "";
    p.classList.remove("visible"); void p.offsetWidth;
    if (texte) p.classList.add("visible");
  }

  function donnerIndice() {
    const etape = etapes[position];
    if (!etape) return;
    dire("💡 " + (etape.indice || "Fais confiance à ton cœur."));
    if (indiceEnPlus) indiceEnPlus();
  }
  function attendreInactivite() {
    clearTimeout(inactivite);
    inactivite = setTimeout(donnerIndice, window.CONFIG.delaiIndice);
  }

  function nettoyer() {
    clearTimeout(inactivite);
    minuteurs.forEach(clearTimeout); minuteurs = [];
    nettoyages.forEach((f) => f()); nettoyages = [];
    indiceEnPlus = null;
  }

  function afficher() {
    nettoyer();
    const etape = etapes[position];
    $("captcha-progression").replaceChildren(...etapes.map((_, i) =>
      creer("li", i < position ? "fait" : i === position ? "courant" : "")));
    $("captcha-titre").textContent = `Vérification n°${position + 1} / ${etapes.length}`;
    $("captcha-consigne").textContent = etape.consigne;
    dire("");

    const ancienne = $("captcha-contenu");
    const zone = ancienne.cloneNode(false);      // zone neuve : aucun ancien écouteur
    zone.removeAttribute("class");               // ne pas hériter du blocage des clics
    ancienne.replaceWith(zone);
    $("captcha-aide").hidden = Boolean(etape.sansIndice);
    if (!etape.sansIndice) {
      zone.addEventListener("pointerdown", attendreInactivite);
      zone.addEventListener("input", attendreInactivite);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });

    let termine = false;
    const outils = {
      dire,
      plusTard: (f, ms) => { minuteurs.push(setTimeout(f, ms)); },
      aNettoyage: (f) => nettoyages.push(f),
      aIndice: (f) => { indiceEnPlus = f; }
    };
    (types[etape.type] || types.aVenir)(zone, etape, () => {
      if (termine) return;
      termine = true;
      window.Son.effet("clic");
      position++;
      if (position < etapes.length) afficher();
      else { nettoyer(); fin(); }
    }, outils);
    if (!etape.sansIndice) attendreInactivite();
  }

  function lancer(liste, quandTermine, depart = 0) {
    etapes = liste; fin = quandTermine;
    position = Math.max(0, Math.min(depart, liste.length - 1));
    if (!etapes.length) return fin();
    afficher();
  }

  $("captcha-aide").addEventListener("click", donnerIndice);

  ajouterType("aVenir", (zone, etape, reussir) => {
    zone.innerHTML = '<div class="emplacement"><span>🧩</span>Emplacement réservé</div>';
    const b = bouton("captcha-valider", "Valider");
    b.addEventListener("click", reussir);
    zone.append(b);
  });

  /* ---------- « Je ne suis pas un robot » puis grille d'images ---------- */
  ajouterType("grille", (zone, etape, reussir, o) => {
    const robot = bouton("robot");
    robot.append(creer("span", "robot-case"), creer("span", "", etape.caseRobot));
    robot.setAttribute("role", "checkbox");
    robot.setAttribute("aria-checked", "false");
    zone.append(robot);

    robot.addEventListener("click", () => {
      robot.disabled = true;
      robot.classList.add("charge");
      window.Son.effet("clic");
      o.plusTard(() => {
        robot.classList.replace("charge", "coche");
        robot.setAttribute("aria-checked", "true");
        o.plusTard(grille, 700);
      }, 1200);
    });

    function grille() {
      const cases = creer("div", "grille");
      const retour = message();
      const valider = bouton("captcha-valider", "Valider");
      zone.replaceChildren(creer("p", "grille-question", etape.question), cases, retour, valider);

      const coeurs = melanger(etape.bonnes).slice(0, 3 + Math.floor(Math.random() * 2));
      const autres = melanger(etape.pieges).slice(0, 9 - coeurs.length);
      cases.append(...melanger([...coeurs, ...autres]).map((image) => {
        const c = bouton("vignette", image);
        c.setAttribute("aria-pressed", "false");
        c.addEventListener("click", () => {
          c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
          c.classList.remove("intrus");
          retour.textContent = "";
        });
        return c;
      }));

      const estBonne = (c) => etape.bonnes.includes(c.textContent);
      const briller = () => [...cases.children].forEach((c) => {
        c.classList.remove("bonne"); void c.offsetWidth;
        if (estBonne(c)) c.classList.add("bonne");
      });
      o.aIndice(briller);

      valider.addEventListener("click", () => {
        const juste = [...cases.children].every((c) => (c.getAttribute("aria-pressed") === "true") === estBonne(c));
        if (juste) {
          valider.disabled = true;
          retour.textContent = etape.bravo;
          window.Son.effet("oui");
          return o.plusTard(reussir, 1600);
        }
        retour.textContent = etape.erreur;
        window.Son.effet("refus");
        // les intrus cochés sont décochés, les bons cœurs brillent
        [...cases.children].forEach((c) => {
          if (!estBonne(c) && c.getAttribute("aria-pressed") === "true") {
            c.setAttribute("aria-pressed", "false");
            c.classList.add("intrus");
          }
        });
        briller();
      });
    }
  });

  /* ---------- La jauge d'amour ---------- */
  ajouterType("jauge", (zone, etape, reussir, o) => {
    const decor = creer("div"); decor.id = "ambiance-jauge";
    const visage = creer("span", "ambiance-visage");
    decor.append(visage);
    document.body.prepend(decor);
    o.aNettoyage(() => { decor.remove(); window.Effets.changerMode("coeurs", 0); });

    const valeur = creer("output", "jauge-valeur");
    const curseur = Object.assign(creer("input", "jauge"), { type: "range", min: 0, max: 100, value: 50 });
    curseur.setAttribute("aria-label", etape.consigne);
    const guide = creer("p", "jauge-guide");
    const retour = message();
    const valider = bouton("captcha-valider", "Valider");
    zone.append(valeur, curseur, guide, retour, valider);

    let essais = 0, precedent = Number(curseur.value), dernierCoeur = 0;
    function montrerValeur(avecSon) {
      const v = Number(curseur.value);
      const palier = etape.paliers.find((p) => v <= p.jusqua) || etape.paliers[etape.paliers.length - 1];
      valeur.textContent = v + " %";
      valeur.style.scale = String(.8 + v / 200);
      curseur.style.setProperty("--rempli", v + "%");
      guide.textContent = palier.texte;
      visage.textContent = palier.emoji;
      decor.style.setProperty("--chaleur", v / 100);
      decor.style.setProperty("--teinte", Math.round(225 + v * 1.25));   // bleu → rose → rouge
      decor.classList.toggle("plein", v === 100);
      window.Effets.changerMode(v <= 30 ? "pluie" : "coeurs", 0);
      if (avecSon && v !== precedent) {
        window.Son.glisse(v, v > precedent);
        if (v > 70 && v > precedent && Date.now() - dernierCoeur > 140) {
          dernierCoeur = Date.now();
          const r = curseur.getBoundingClientRect();
          window.Effets.explosion(r.left + (r.width * v) / 100, r.top, Math.round((v - 60) / 8));
        }
      }
      precedent = v;
    }
    curseur.addEventListener("input", () => { retour.textContent = ""; montrerValeur(true); });
    montrerValeur(false);

    valider.addEventListener("click", () => {
      const v = Number(curseur.value);
      if (v < 100) {
        retour.textContent = etape.refus[Math.min(essais, etape.refus.length - 1)].replace("{valeur}", v);
        essais++;
        window.Son.effet("refus");
        if (essais >= etape.refus.length) { curseur.value = Math.min(100, v + etape.aide); montrerValeur(true); }
        return;
      }
      curseur.disabled = valider.disabled = true;
      retour.textContent = etape.aCent;
      const envol = ["150 %", "400 %", "1 000 %", "9 999 %", "1 000 000 %", "∞"];
      let i = 0;
      (function monter() {
        if (i < envol.length) {
          valeur.textContent = envol[i];
          valeur.style.scale = String(1.3 + i * .08);
          window.Son.glisse(100 + i * 12, true);
          const r = valeur.getBoundingClientRect();
          window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 8 + i * 6);
          i++;
          o.plusTard(monter, 480);
        } else {
          retour.textContent = etape.infini;
          window.Son.effet("oui");
          o.plusTard(reussir, 2200);
        }
      })();
    });
  });

  /* ---------- Faux curseur qui vient « corriger » une réponse ---------- */
  function fausseSouris(depart, cible, o, ensuite) {
    const souris = creer("div", "fausse-souris");
    souris.innerHTML = '<svg viewBox="0 0 24 24" width="38" height="38"><path d="M5 2l14 11h-6.500l3.800 7.600-3.200 1.500-3.700-7.700L5 19z" fill="#fff" stroke="#3a0d18" stroke-width="1.400" stroke-linejoin="round"/></svg>';
    souris.style.left = depart.x + "px";
    souris.style.top = depart.y + "px";
    document.body.append(souris);
    o.aNettoyage(() => souris.remove());
    o.plusTard(() => {
      const r = cible.getBoundingClientRect();
      souris.style.left = r.left + 14 + "px";
      souris.style.top = r.top + r.height / 2 + "px";
    }, 80);
    o.plusTard(() => { souris.classList.add("clic"); window.Son.effet("clic"); }, 1200);
    o.plusTard(() => ensuite(souris), 1500);
  }

  /* ---------- Question à choix multiple ---------- */
  ajouterType("choix", (zone, etape, reussir, o) => {
    const liste = creer("div", "reponses");
    const retour = message();
    const valider = bouton("captcha-valider", "Valider");
    zone.append(creer("p", "grille-question", etape.question), liste, retour, valider);

    const lignes = etape.reponses.map((r) => {
      const ligne = bouton("reponse");
      const libelle = creer("span", "reponse-texte", r.texte);
      ligne.append(creer("span", "reponse-case"), libelle);
      ligne.setAttribute("role", "checkbox");
      ligne.setAttribute("aria-checked", "false");
      let interdit = Boolean(r.remplacerPar);
      ligne.addEventListener("click", (e) => {
        if (interdit) {
          interdit = false;
          return corriger(ligne, libelle, r, e);
        }
        ligne.setAttribute("aria-checked", String(ligne.getAttribute("aria-checked") !== "true"));
        retour.textContent = "";
        window.Son.effet("clic");
      });
      liste.append(ligne);
      return ligne;
    });

    function corriger(ligne, libelle, r, e) {
      zone.classList.add("occupe");
      retour.textContent = "Hé !! Attends une seconde... 👀";
      window.Son.effet("glitch");
      const box = ligne.getBoundingClientRect();
      const depart = e.detail ? { x: Math.min(e.clientX + 120, window.innerWidth - 40), y: e.clientY + 160 }
                              : { x: box.right - 30, y: box.bottom + 140 };
      fausseSouris(depart, ligne, o, (souris) => {
        ligne.classList.add("barree");
        let texte = r.texte;
        (function effacer() {
          if (texte.length) {
            texte = texte.slice(0, -1);
            libelle.textContent = texte || " ";
            return o.plusTard(effacer, 55);
          }
          ligne.classList.remove("barree");
          ligne.classList.add("corrigee");
          let n = 0;
          (function ecrire() {
            libelle.textContent = r.remplacerPar.slice(0, ++n);
            window.Son.glisse(40 + n * 4, true);
            if (n < r.remplacerPar.length) return o.plusTard(ecrire, 75);
            ligne.setAttribute("aria-checked", "true");
            retour.textContent = r.message;
            souris.classList.add("part");
            o.plusTard(() => souris.remove(), 900);
            const b = ligne.getBoundingClientRect();
            window.Effets.explosion(b.left + b.width / 2, b.top, 50);
            window.Son.effet("oui");
            zone.classList.remove("occupe");
          })();
        })();
      });
    }

    valider.addEventListener("click", () => {
      const coches = lignes.filter((l) => l.getAttribute("aria-checked") === "true").length;
      if (!coches) { retour.textContent = etape.vide; return window.Son.effet("refus"); }
      zone.classList.add("occupe");
      retour.textContent = coches === lignes.length ? etape.toutes : etape.bravo;
      window.Son.effet("oui");
      window.Effets.explosion(window.innerWidth / 2, window.innerHeight / 2, 40);
      o.plusTard(reussir, 3000);
    });
  });

  /* ---------- Question avec une réaction différente par réponse ---------- */
  ajouterType("quiz", (zone, etape, reussir, o) => {
    const liste = creer("div", "reponses");
    const retour = message();
    zone.append(creer("p", "grille-question", etape.question), liste, retour);

    const reactions = {
      fete() {
        const pluie = creer("div"); pluie.id = "fete";
        document.body.append(pluie);
        document.body.classList.add("en-fete");
        o.aNettoyage(() => { pluie.remove(); document.body.classList.remove("en-fete"); });
        for (let i = 0; i < 38; i++) {
          o.plusTard(() => {
            const m = creer("span", "mot-doux", etape.messagesFete[i % etape.messagesFete.length]);
            m.style.left = 2 + Math.random() * 70 + "%";
            m.style.top = 4 + Math.random() * 88 + "%";
            m.style.rotate = Math.random() * 30 - 15 + "deg";
            m.style.fontSize = 1.1 + Math.random() * 1.5 + "rem";
            pluie.append(m);
            if (i % 5 === 0) {
              window.Effets.explosion(Math.random() * window.innerWidth, Math.random() * window.innerHeight, 40);
              window.Son.effet("oui");
            }
          }, i * 110);
        }
        o.plusTard(reussir, 6200);
      },
      suite() { window.Son.effet("clic"); o.plusTard(reussir, 1400); },
      excuse() {
        document.body.classList.add("pardon");
        o.aNettoyage(() => { document.body.classList.remove("pardon"); window.Effets.changerMode("coeurs", 0); });
        window.Effets.changerMode("tristesse", .25);
        window.Son.effet("glitch");
        if (navigator.vibrate) navigator.vibrate([80, 60, 80]);
        o.plusTard(reussir, 5200);
      }
    };

    etape.reponses.forEach((r) => {
      const b = bouton("reponse radio");
      b.append(creer("span", "reponse-case"), creer("span", "reponse-texte", r.texte));
      b.addEventListener("click", () => {
        zone.classList.add("occupe");
        b.setAttribute("aria-pressed", "true");
        retour.textContent = r.message;
        (reactions[r.reaction] || reactions.suite)();
      });
      liste.append(b);
    });
  });

  return { ajouterType, lancer, outils: { creer, bouton, melanger, message } };
})();
