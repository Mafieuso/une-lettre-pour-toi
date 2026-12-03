/* =====================================================================
   Après les CAPTCHA : on monte dans le ciel jusqu'à la Lune.
   ===================================================================== */
window.Lune = (() => {
  const C = window.CONFIG;
  const $ = (id) => document.getElementById(id);
  let partie = false;

  $("lune-invitation").textContent = C.lune.invitation;
  $("lune-ouvrir").textContent = C.lune.bouton;
  $("lune-titre").textContent = C.lune.titre;
  $("lune-corps").replaceChildren(...C.lune.paragraphes.map((t, i) => {
    const p = document.createElement("p");
    p.textContent = t.replaceAll("{prenom}", C.prenom);
    p.style.animationDelay = .6 + i * 1.3 + "s";
    return p;
  }));
  $("lune-signature").textContent = C.lune.signature;
  $("lune-signature").style.animationDelay = .6 + C.lune.paragraphes.length * 1.3 + "s";

  /* Le passage secret, très discret, après la signature */
  const secret = $("secret");
  secret.textContent = C.boss.boutonSecret;
  secret.style.animationDelay = 2.5 + C.lune.paragraphes.length * 1.3 + "s";
  let changerEcran = null;
  secret.addEventListener("click", () => window.Boss.prevenir(changerEcran));   // null : le boss garde le sien

  /* montrer(id) vient de app.js */
  function monter(montrer) {
    if (partie) return;
    partie = true;
    changerEcran = montrer;
    const ciel = $("ciel");
    ciel.hidden = false;
    void ciel.offsetWidth;
    document.body.classList.add("monte");
    document.querySelector(".scene.active")?.classList.add("descend");
    window.Son.nuit();
    setTimeout(() => window.Effets.changerMode("nuit", 0), 1400);
    setTimeout(() => {
      document.body.classList.add("nuit");
      montrer("scene-lune");
    }, 4200);
  }

  $("lune-ouvrir").addEventListener("click", () => {
    $("scene-lune").classList.add("ouverte");
    $("lune-lettre").hidden = false;
    window.Son.effet("oui");
    const r = $("lune").getBoundingClientRect();
    window.Effets.explosion(r.left + r.width / 2, r.top + r.height / 2, 60);
    setTimeout(() => $("lune-lettre").scrollIntoView({ behavior: "smooth", block: "start" }), 200);
  });

  return { monter };
})();
