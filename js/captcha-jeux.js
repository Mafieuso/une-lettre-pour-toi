/* =====================================================================
   Les mini-jeux : puzzle cœur, mot déformé, duel contre le robot,
   paires, cadenas et scanner du cœur.
   ===================================================================== */
(() => {
  const { creer, bouton, melanger, message } = window.Captcha.outils;
  const ajouter = window.Captcha.ajouterType;
  const hasard = (a, b) => a + Math.random() * (b - a);

  /* ---------- Puzzle en forme de cœur (6 pièces) ---------- */
  const COEUR = "M150 196C70 142 8 100 8 56C8 24 34 4 70 4c34 0 62 18 80 46C168 22 196 4 230 4c36 0 62 20 62 52c0 44-62 86-142 140z";

  ajouter("puzzle", (zone, etape, reussir, o) => {
    const [a, b, c] = etape.mots;
    const dessin = (i) => `
      <svg viewBox="${(i % 3) * 100} ${Math.floor(i / 3) * 100} 100 100" aria-hidden="true">
        <defs><linearGradient id="deg${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="200">
          <stop offset="0" stop-color="#ff8fa8"/><stop offset=".5" stop-color="#d72f56"/><stop offset="1" stop-color="#7d1030"/></linearGradient></defs>
        <path d="${COEUR}" fill="url(#deg${i})" stroke="#fff" stroke-width="3"/>
        <g fill="#fff" font-family="Parisienne, cursive" text-anchor="middle">
          <text x="76" y="82" font-size="50">${a}</text><text x="150" y="118" font-size="52">${b}</text><text x="222" y="82" font-size="50">${c}</text>
          <text x="150" y="162" font-size="22">♡ ♡</text><text x="38" y="46" font-size="20">✦</text><text x="262" y="46" font-size="20">❀</text>
        </g>
      </svg>`;

    const plateau = creer("div", "puzzle-plateau");
    const reserve = creer("div", "puzzle-reserve");
    const retour = message();
    retour.textContent = etape.aide;
    zone.append(plateau, reserve, retour);

    let choisie = null, posees = 0;
    const places = Array.from({ length: 6 }, (_, i) => {
      const p = bouton("place");
      p.dataset.i = i;
      p.setAttribute("aria-label", "Emplacement " + (i + 1));
      p.innerHTML = dessin(i);          // contour fantôme pour guider
      p.addEventListener("click", () => poser(choisie, p));
      plateau.append(p);
      return p;
    });

    function choisir(piece) {
      reserve.querySelectorAll(".piece").forEach((x) => x.classList.toggle("choisie", x === piece));
      choisie = piece;
      places.forEach((p) => p.classList.remove("indice"));
    }
    function montrerPlace() {
      const piece = choisie || reserve.querySelector(".piece");
      if (!piece) return;
      choisir(piece);
      places[piece.dataset.i].classList.add("indice");
    }
    o.aIndice(montrerPlace);

    let erreurs = 0;
    function poser(piece, place) {
      if (!piece || place.classList.contains("remplie")) return;
      if (piece.dataset.i !== place.dataset.i) {
        retour.textContent = etape.erreur;
        window.Son.effet("refus");
        place.classList.remove("faux"); void place.offsetWidth; place.classList.add("faux");
        if (++erreurs >= 2) montrerPlace();
        return;
      }
      erreurs = 0;
      place.classList.remove("indice");
      place.classList.add("remplie");
      piece.style.visibility = "hidden";
      piece.classList.remove("piece");
      choisie = null;
      retour.textContent = ["Oui !", "Bien joué 🥰", "Tu assures !", "Encore !", "Presque fini..."][posees] || "";
      window.Son.glisse(30 + posees * 14, true);
      if (++posees === 6) {
        plateau.classList.add("complet");
        reserve.hidden = true;
        retour.textContent = etape.bravo;
        window.Son.effet("oui");
        const r = plateau.getBoundingClientRect();
        window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 90);
        o.plusTard(reussir, 3200);
      }
    }

    melanger([0, 1, 2, 3, 4, 5]).forEach((i) => {
      const piece = bouton("piece");
      piece.dataset.i = i;
      piece.setAttribute("aria-label", "Pièce de puzzle");
      piece.innerHTML = dessin(i);
      let depart = null, glisse = false;
      piece.addEventListener("pointerdown", (e) => {
        depart = { x: e.clientX, y: e.clientY }; glisse = false;
        piece.setPointerCapture(e.pointerId);
        choisir(piece);
      });
      piece.addEventListener("pointermove", (e) => {
        if (!depart) return;
        const dx = e.clientX - depart.x, dy = e.clientY - depart.y;
        if (Math.hypot(dx, dy) > 8) glisse = true;
        if (glisse) { piece.style.translate = `${dx}px ${dy}px`; piece.classList.add("tenue"); }
      });
      const lacher = (e) => {
        if (!depart) return;
        depart = null;
        piece.style.translate = ""; piece.classList.remove("tenue");
        if (!glisse || e.type === "pointercancel") return;
        const sous = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList.contains("place"));
        if (sous) poser(piece, sous);
      };
      piece.addEventListener("pointerup", lacher);
      piece.addEventListener("pointercancel", lacher);
      reserve.append(piece);
    });
  });

  /* ---------- Mot déformé à recopier ---------- */
  ajouter("mot", (zone, etape, reussir, o) => {
    const image = creer("div", "mot-deforme");
    const champ = Object.assign(creer("input", "mot-champ"), { type: "text", autocomplete: "off", spellcheck: false, placeholder: "Écris le mot ici", maxLength: 20 });
    champ.setAttribute("autocapitalize", "characters");
    champ.setAttribute("aria-label", "Recopie le mot");
    const retour = message();
    const autre = bouton("lien", "↻ Une autre image");
    const valider = bouton("captcha-valider", "Valider");
    zone.append(image, autre, champ, retour, valider);

    function dessiner() {
      const lettres = [...etape.mot];
      const pas = 270 / lettres.length;
      let svg = '<svg viewBox="0 0 300 110" role="img" aria-label="Mot déformé">';
      for (let i = 0; i < 45; i++) svg += `<circle cx="${hasard(0, 300)}" cy="${hasard(0, 110)}" r="${hasard(1, 3)}" fill="#c4304f" opacity=".3"/>`;
      lettres.forEach((l, i) => {
        const x = 15 + pas * (i + .5), y = hasard(62, 84);
        svg += `<text transform="translate(${x} ${y}) rotate(${hasard(-28, 28)}) skewX(${hasard(-22, 22)}) scale(${hasard(.85, 1.15)} ${hasard(.8, 1.4)})" text-anchor="middle" font-size="48" font-weight="700" font-family="Georgia, serif" fill="${["#7d1030", "#c4304f", "#5a2a55"][i % 3]}">${l}</text>`;
      });
      for (let i = 0; i < 4; i++) svg += `<path d="M0 ${hasard(20, 90)}C${hasard(50, 120)} ${hasard(0, 110)} ${hasard(160, 240)} ${hasard(0, 110)} 300 ${hasard(20, 90)}" fill="none" stroke="#8d4a63" stroke-width="${hasard(1, 2.2)}" opacity=".6"/>`;
      image.innerHTML = svg + "</svg>";
    }
    dessiner();
    autre.addEventListener("click", dessiner);

    let erreurs = 0;
    function verifier() {
      const net = (s) => s.normalize("NFD").replace(/[̀-ͯ\s]/g, "").toUpperCase();
      if (net(champ.value) === net(etape.mot)) {
        champ.disabled = valider.disabled = true;
        retour.textContent = etape.bravo;
        window.Son.effet("oui");
        const r = image.getBoundingClientRect();
        window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 60);
        return o.plusTard(reussir, 2200);
      }
      retour.textContent = ++erreurs >= 2 ? etape.indice : etape.erreur;
      window.Son.effet("refus");
      champ.classList.remove("faux"); void champ.offsetWidth; champ.classList.add("faux");
    }
    valider.addEventListener("click", verifier);
    champ.addEventListener("keydown", (e) => { if (e.key === "Enter") verifier(); });
  });

  /* ---------- Duel : attraper les cœurs avant le robot ---------- */
  ajouter("duel", (zone, etape, reussir, o) => {
    const score = creer("div", "duel-score");
    const arene = creer("div", "arene");
    const robot = creer("span", "duel-robot", "🤖");
    const jouer = bouton("captcha-valider duel-jouer", "Jouer ▶");
    const retour = message();
    arene.append(robot, jouer);
    zone.append(score, arene, retour);

    let toi = 0, lui = 0, delai = etape.vitesseRobot, coeur = null, manche = 0;
    const afficher = () => (score.textContent = `Toi ${toi}  —  ${lui} Robot   (premier à ${etape.points})`);
    afficher();

    function nouvelleManche() {
      const m = ++manche;
      const x = hasard(8, 82), y = hasard(8, 78);
      coeur = bouton("duel-coeur", "💖");
      coeur.setAttribute("aria-label", "Attraper le cœur");
      coeur.style.left = x + "%"; coeur.style.top = y + "%";
      arene.append(coeur);
      const duree = delai * hasard(.85, 1.2);
      robot.style.transitionDuration = duree + "ms";
      robot.style.left = x + "%"; robot.style.top = y + "%";
      const prendre = (e) => { e.preventDefault(); if (m === manche) point(true); };
      coeur.addEventListener("pointerdown", prendre);
      coeur.addEventListener("click", prendre);
      o.plusTard(() => { if (m === manche) point(false); }, duree);
    }

    function point(pourToi) {
      manche++;
      const r = coeur.getBoundingClientRect();
      coeur.remove();
      if (pourToi) {
        toi++; window.Son.glisse(50 + toi * 10, true);
        window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 18);
        // le robot recule, tout étonné
        robot.style.transitionDuration = "300ms";
        robot.style.left = hasard(5, 85) + "%"; robot.style.top = hasard(5, 80) + "%";
      } else { lui++; window.Son.effet("refus"); }
      afficher();
      if (toi >= etape.points) {
        retour.textContent = etape.gagne; robot.textContent = "😵"; window.Son.effet("oui");
        return o.plusTard(reussir, 2600);
      }
      if (lui >= etape.points) {
        delai += etape.bonus;
        retour.textContent = etape.perdu;
        jouer.textContent = "Revanche ▶"; jouer.hidden = false;
        return;
      }
      retour.textContent = pourToi ? "Attrapé ! 🥰" : "Le robot l'a eu... le prochain est pour toi !";
      o.plusTard(nouvelleManche, 750);
    }

    jouer.addEventListener("click", () => {
      toi = lui = 0; afficher(); jouer.hidden = true;
      retour.textContent = "Prête ?";
      o.plusTard(nouvelleManche, 800);
    });
    o.aIndice(() => { delai += 150; });
  });

  /* ---------- Jeu de paires ---------- */
  ajouter("paires", (zone, etape, reussir, o) => {
    const tapis = creer("div", "tapis");
    const retour = message();
    zone.append(tapis, retour);
    let ouvertes = [], trouvees = 0, bloque = false;

    const cartes = melanger([...etape.images, ...etape.images]).map((image) => {
      const c = bouton("carte-paire");
      c.dataset.image = image;
      c.innerHTML = '<span class="dos">♥</span><span class="face"></span>';
      c.querySelector(".face").textContent = image;
      c.setAttribute("aria-label", "Carte cachée");
      c.addEventListener("click", () => {
        if (bloque || c.classList.contains("ouverte")) return;
        c.classList.add("ouverte");
        window.Son.effet("clic");
        ouvertes.push(c);
        if (ouvertes.length < 2) return;
        const [x, y] = ouvertes;
        ouvertes = [];
        if (x.dataset.image === y.dataset.image) {
          x.classList.add("trouvee"); y.classList.add("trouvee");
          retour.textContent = ["Une paire ! 💕", "Bravo ma belle", "Quelle mémoire !", "Encore une !", "Plus qu'une...", ""][trouvees] || "";
          window.Son.glisse(45 + trouvees * 12, true);
          if (++trouvees === etape.images.length) {
            retour.textContent = etape.bravo;
            window.Son.effet("oui");
            window.Effets.explosion(window.innerWidth / 2, window.innerHeight / 2, 80);
            o.plusTard(reussir, 2400);
          }
        } else {
          bloque = true;
          retour.textContent = "Pas encore... tu vas la retrouver 🙂";
          o.plusTard(() => { x.classList.remove("ouverte"); y.classList.remove("ouverte"); bloque = false; }, 900);
        }
      });
      tapis.append(c);
      return c;
    });

    o.aIndice(() => {
      if (bloque) return;
      bloque = true; ouvertes.forEach((c) => c.classList.remove("ouverte")); ouvertes = [];
      cartes.forEach((c) => c.classList.add("apercu"));
      o.plusTard(() => { cartes.forEach((c) => c.classList.remove("apercu")); bloque = false; }, 1400);
    });
  });

  /* ---------- Cadenas à code ---------- */
  ajouter("code", (zone, etape, reussir, o) => {
    const code = String(etape.code);
    const cadenas = creer("div", "cadenas", "🔒");
    const molettes = creer("div", "molettes");
    const retour = message();
    const valider = bouton("captcha-valider", "Ouvrir");
    zone.append(cadenas, creer("p", "enigme", etape.enigme), molettes, retour, valider);

    const chiffres = [...code].map((_, i) => {
      const col = creer("div", "molette");
      const plus = bouton("", "▲"), moins = bouton("", "▼"), n = creer("output", "", "0");
      plus.setAttribute("aria-label", `Chiffre ${i + 1} : augmenter`);
      moins.setAttribute("aria-label", `Chiffre ${i + 1} : diminuer`);
      const bouger = (d) => {
        n.textContent = (Number(n.textContent) + d + 10) % 10;
        col.classList.remove("juste");
        retour.textContent = "";
        window.Son.glisse(30 + Number(n.textContent) * 7, d > 0);
      };
      plus.addEventListener("click", () => bouger(1));
      moins.addEventListener("click", () => bouger(-1));
      col.append(plus, n, moins);
      molettes.append(col);
      return n;
    });

    let erreurs = 0;
    valider.addEventListener("click", () => {
      let bons = 0;
      chiffres.forEach((n, i) => {
        const ok = n.textContent === code[i];
        if (ok) bons++;
        n.parentElement.classList.toggle("juste", ok);
      });
      if (bons === code.length) {
        valider.disabled = true;
        cadenas.textContent = "🔓";
        cadenas.classList.add("ouvert");
        retour.textContent = etape.bravo;
        window.Son.effet("oui");
        window.Effets.explosion(window.innerWidth / 2, window.innerHeight / 3, 70);
        return o.plusTard(reussir, 2400);
      }
      erreurs++;
      retour.textContent = `${etape.erreur} (${bons} chiffre${bons > 1 ? "s" : ""} bien placé${bons > 1 ? "s" : ""})`;
      window.Son.effet("refus");
      cadenas.classList.remove("faux"); void cadenas.offsetWidth; cadenas.classList.add("faux");
      if (erreurs === 3) o.dire("💡 " + etape.indice);
      if (erreurs === 6) o.dire("💡 Bon, je craque : " + code.split("").join(" - "));
    });
  });

  /* ---------- Scanner : maintenir le doigt sur le cœur ---------- */
  ajouter("scanner", (zone, etape, reussir, o) => {
    const coeur = bouton("scanner");
    coeur.innerHTML = '<svg viewBox="0 0 120 120"><circle class="piste" cx="60" cy="60" r="54"/><circle class="anneau" cx="60" cy="60" r="54" pathLength="100"/></svg><span>❤️</span>';
    coeur.setAttribute("aria-label", "Maintenir appuyé sur le cœur");
    const pourcent = creer("p", "scanner-pourcent", "0 %");
    const retour = message();
    zone.append(coeur, pourcent, retour);

    let boucle = null, debut = 0, battement = 0, fini = false;
    const anneau = coeur.querySelector(".anneau");
    function avancement(p) {
      anneau.style.strokeDashoffset = String(100 - p * 100);
      pourcent.textContent = Math.round(p * 100) + " %";
      coeur.style.setProperty("--p", p);
    }
    function commencer() {
      if (boucle || fini) return;
      debut = Date.now(); battement = 0;
      coeur.classList.add("actif");
      boucle = setInterval(() => {
        const p = Math.min((Date.now() - debut) / etape.duree, 1);
        avancement(p);
        retour.textContent = etape.phrases[Math.min(Math.floor(p * etape.phrases.length), etape.phrases.length - 1)];
        if (Date.now() > battement) {
          battement = Date.now() + 800 - p * 520;
          window.Son.battement();
          if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(30);
        }
        if (p >= 1) {
          fini = true; arreter();
          coeur.classList.add("reussi");
          retour.textContent = etape.bravo;
          window.Son.effet("oui");
          const r = coeur.getBoundingClientRect();
          window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 130);
          o.plusTard(reussir, 3000);
        }
      }, 40);
    }
    function arreter() { clearInterval(boucle); boucle = null; coeur.classList.remove("actif"); }
    function lacher() {
      if (!boucle || fini) return;
      arreter(); avancement(0);
      retour.textContent = etape.lache;
      window.Son.effet("refus");
    }
    coeur.addEventListener("pointerdown", (e) => { e.preventDefault(); coeur.setPointerCapture(e.pointerId); commencer(); });
    ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach((n) => coeur.addEventListener(n, lacher));
    coeur.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); commencer(); } });
    coeur.addEventListener("keyup", lacher);
    coeur.addEventListener("contextmenu", (e) => e.preventDefault());
    o.aNettoyage(arreter);
  });
})();
