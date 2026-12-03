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
