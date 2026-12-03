/* =====================================================================
   Faux CAPTCHA humoristique — STRUCTURE.
   Chaque étape de CONFIG.captchas a un "type". Un type est une fonction :

     Captcha.ajouterType("monType", (zone, etape, reussir) => {
       // 1. construis ton interface dans "zone"
       // 2. toutes les données de config.js sont dans "etape"
       // 3. appelle reussir() quand la réponse est bonne
     });

   Rien n'est envoyé ni enregistré : tout reste dans le navigateur.
   ===================================================================== */
window.Captcha = (() => {
  const $ = (id) => document.getElementById(id);
  const types = {};
  let etapes = [], position = 0, fin = null;

  function ajouterType(nom, rendu) { types[nom] = rendu; }

  /* Emplacement provisoire, en attendant le contenu définitif */
  ajouterType("aVenir", (zone, etape, reussir) => {
    zone.innerHTML = '<div class="emplacement"><span>🧩</span>Emplacement réservé<br><small>Ce CAPTCHA sera bientôt créé.</small></div>' +
                     '<button type="button" class="captcha-valider">Valider</button>';
    zone.querySelector("button").addEventListener("click", reussir);
  });

  const creer = (balise, classe, contenu = "") => {
    const el = document.createElement(balise);
    el.className = classe;
    el.textContent = contenu;
    return el;
  };
  const bouton = (classe, contenu) => Object.assign(creer("button", classe, contenu), { type: "button" });
  const melanger = (t) => t.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

  /* n°1 : « Je ne suis pas un robot » puis grille d'images */
  ajouterType("grille", (zone, etape, reussir) => {
    const robot = bouton("robot");
    robot.append(creer("span", "robot-case"), creer("span", "", etape.caseRobot));
    robot.setAttribute("role", "checkbox");
    robot.setAttribute("aria-checked", "false");
    zone.append(robot);

    robot.addEventListener("click", () => {
      robot.disabled = true;
      robot.classList.add("charge");
      window.Son.effet("clic");
      setTimeout(() => {
        robot.classList.replace("charge", "coche");
        robot.setAttribute("aria-checked", "true");
        setTimeout(grille, 700);
      }, 1200);
    });

    function grille() {
      const question = creer("p", "grille-question", etape.question);
      const cases = creer("div", "grille");
      const message = creer("p", "captcha-message");
      message.setAttribute("aria-live", "polite");
      const valider = bouton("captcha-valider", "Valider");
      zone.replaceChildren(question, cases, message, valider);

      function remplir() {
        const coeurs = melanger(etape.bonnes).slice(0, 3 + Math.floor(Math.random() * 2));
        const autres = melanger(etape.pieges).slice(0, 9 - coeurs.length);
        cases.replaceChildren(...melanger([...coeurs, ...autres]).map((image) => {
          const c = bouton("vignette", image);
          c.setAttribute("aria-pressed", "false");
          c.addEventListener("click", () => {
            c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
            message.textContent = "";
          });
          return c;
        }));
      }

      valider.addEventListener("click", () => {
        const juste = [...cases.children].every(
          (c) => (c.getAttribute("aria-pressed") === "true") === etape.bonnes.includes(c.textContent));
        if (juste) return reussir();
        message.textContent = etape.erreur;
        window.Son.effet("refus");
        remplir();
      });
      remplir();
    }
  });

  /* n°2 : la jauge d'amour, qui n'accepte que 100 % puis s'envole */
  ajouterType("jauge", (zone, etape, reussir) => {
    const valeur = creer("output", "jauge-valeur");
    const curseur = Object.assign(creer("input", "jauge"), { type: "range", min: 0, max: 100, value: 50 });
    curseur.setAttribute("aria-label", etape.consigne);
    const message = creer("p", "captcha-message");
    message.setAttribute("aria-live", "polite");
    const valider = bouton("captcha-valider", "Valider");
    zone.append(valeur, curseur, message, valider);

    let essais = 0;
    function montrerValeur() {
      const v = Number(curseur.value);
      valeur.textContent = v + " %";
      valeur.style.scale = String(.8 + v / 200);
      curseur.style.setProperty("--rempli", v + "%");
    }
    curseur.addEventListener("input", montrerValeur);
    montrerValeur();

    valider.addEventListener("click", () => {
      const v = Number(curseur.value);
      if (v < 100) {
        message.textContent = etape.refus[Math.min(essais, etape.refus.length - 1)].replace("{valeur}", v);
        essais++;
        window.Son.effet("refus");
        // à partir du 3e essai, la jauge pousse toute seule vers 100 %
        if (essais >= etape.refus.length) { curseur.value = Math.min(100, v + etape.aide); montrerValeur(); }
        return;
      }
      curseur.disabled = valider.disabled = true;
      message.textContent = etape.aCent;
      const paliers = ["150 %", "400 %", "1 000 %", "9 999 %", "1 000 000 %", "∞"];
      let i = 0;
      (function monter() {
        if (!zone.isConnected) return;
        if (i < paliers.length) {
          valeur.textContent = paliers[i];
          valeur.style.scale = String(1.3 + i * .08);
          window.Son.effet("clic");
          const r = valeur.getBoundingClientRect();
          window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 8 + i * 6);
          i++;
          setTimeout(monter, 480);
        } else {
          message.textContent = etape.infini;
          window.Son.effet("oui");
          setTimeout(reussir, 2200);
        }
      })();
    });
  });

  function afficher() {
    const etape = etapes[position];
    $("captcha-progression").replaceChildren(...etapes.map((_, i) => {
      const li = document.createElement("li");
      li.className = i < position ? "fait" : i === position ? "courant" : "";
      return li;
    }));
    $("captcha-titre").textContent = etape.titre;
    $("captcha-consigne").textContent = etape.consigne;

    const ancienne = $("captcha-contenu");
    const zone = ancienne.cloneNode(false);      // zone neuve : aucun ancien écouteur
    ancienne.replaceWith(zone);

    let termine = false;
    (types[etape.type] || types.aVenir)(zone, etape, () => {
      if (termine) return;
      termine = true;
      window.Son.effet("clic");
      position++;
      if (position < etapes.length) afficher();
      else fin();
    });
  }

  function lancer(liste, quandTermine) {
    etapes = liste; position = 0; fin = quandTermine;
    if (!etapes.length) return fin();
    afficher();
  }

  return { ajouterType, lancer };
})();
