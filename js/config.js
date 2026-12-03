/* =====================================================================
   💌  FICHIER DE PERSONNALISATION
   C'est le SEUL fichier que tu as besoin de modifier.
   Règles : garde les guillemets "..." et les virgules à la fin des lignes.
   {prenom} est remplacé automatiquement par le prénom ci-dessous.
   ===================================================================== */

window.CONFIG = {

  /* ---------- Qui ? ---------- */
  prenom: "",                       // ex : "Emma" (laisse "" pour ne pas l'afficher)

  /* ---------- Enveloppe d'accueil ---------- */
  enveloppe: {
    inscription: "Pour toi",
    consigne: "Touche le sceau pour ouvrir"
  },

  /* ---------- LA LETTRE ---------- */
  lettre: {
    date: "",                       // ex : "3 décembre" (laisse "" pour la date du jour)
    salutation: "Mon amour,",
    paragraphes: [
      "Il y a des choses que je n'arrive pas toujours à dire à voix haute, alors j'ai préféré te les écrire.",
      "Depuis que tu es dans ma vie, les journées ordinaires ont une couleur différente. Un message de toi, et tout devient plus léger.",
      "J'aime ton rire, ta façon de regarder le monde, et même ces petits détails que tu crois que personne ne remarque. Moi, je les remarque.",
      "Je ne te promets pas d'être parfait. Je te promets d'être là, sincèrement, et de prendre soin de ce que nous sommes.",
      "Alors voilà, sans détour : je t'aime."
    ],
    conclusion: "À toi, de tout mon cœur,",
    signature: "Moi ♡",
    // Vitesse d'apparition du texte (millisecondes entre chaque mot). Plus petit = plus rapide.
    vitesseMot: 75
  },

  boutons: {
    oui: "Je t'aime moi aussi ❤️",
    non: "Non merci, je ne ressens pas la même chose"
  },

  /* ---------- COULEURS de départ ---------- */
  couleurs: {
    fond1: "#fff6f1",     // blanc cassé
    fond2: "#f9d5da",     // rose pâle
    papier: "#fffaf1",
    encre: "#5a2a35",
    accent: "#c4304f"     // rouge doux
  },

  /* ---------- LES REFUS : un bloc = un niveau de dégradation ----------
     tailleOui / tailleNon : 1 = taille normale
     tremblement : 0 à 10     glitch : 0 à 10
     fuite : true = le bouton NON s'échappe
     fenetres : nombre de fausses fenêtres d'erreur qui apparaissent
     particules : "coeurs" | "pluie" | "tristesse" | "bugs"
  --------------------------------------------------------------------- */
  refus: [
    {
      titre: "Attends... QUOI ? 😳",
      texte: "J'ai dû mal lire. Tu as peut-être cliqué à côté ?",
      boutonOui: "Je t'aime moi aussi ❤️",
      boutonNon: "Non, vraiment",
      couleurs: { fond1: "#f4efee", fond2: "#dfc6cc", papier: "#f8f3ec", encre: "#53343c", accent: "#b04058" },
      tailleOui: 1.18, tailleNon: 0.9, tremblement: 0, glitch: 0, fuite: false, fenetres: 0,
      particules: "coeurs"
    },
    {
      titre: "Tu es vraiment sûre de toi ? 🥺",
      texte: "Mon cœur vient de faire un tout petit « crac »...",
      boutonOui: "OUI, je t'aime ❤️",
      boutonNon: "Oui, c'est non",
      couleurs: { fond1: "#b9aebb", fond2: "#6f6585", papier: "#ece6e4", encre: "#3f3145", accent: "#9a3f63" },
      tailleOui: 1.4, tailleNon: 0.8, tremblement: 1, glitch: 0, fuite: false, fenetres: 0,
      particules: "pluie"
    },
    {
      titre: "ERREUR : réponse non reconnue... ⚠️",
      texte: "Mon petit cœur vient de subir un bug. 💔",
      boutonOui: "RÉPARER AVEC UN OUI ❤️",
      boutonNon: "Non.",
      couleurs: { fond1: "#3b2c4a", fond2: "#160f27", papier: "#d9cfd3", encre: "#2d1b2e", accent: "#e0245e" },
      tailleOui: 1.65, tailleNon: 0.68, tremblement: 3, glitch: 4, fuite: false, fenetres: 2,
      particules: "tristesse"
    },
    {
      titre: "ALERTE : cœur.exe ne répond plus 🚨",
      texte: "Redémarrage impossible sans un « je t'aime ». Le bouton NON commence à avoir peur.",
      boutonOui: "S'IL TE PLAÎT, OUI ❤️",
      boutonNon: "non",
      couleurs: { fond1: "#160b4a", fond2: "#05030f", papier: "#c9bccb", encre: "#220f33", accent: "#ff1763" },
      tailleOui: 1.95, tailleNon: 0.56, tremblement: 5, glitch: 7, fuite: true, fenetres: 3,
      particules: "bugs"
    },
    {
      titre: "S̷Y̷S̷T̷È̷M̷E̷ ̷E̷N̷ ̷P̷E̷I̷N̷E̷ 💔",
      texte: "Fichiers détruits : dignité.dll, courage.zip, plan_B.txt (il n'y avait pas de plan B).",
      boutonOui: "OUI !!! ❤️❤️❤️",
      boutonNon: "no",
      couleurs: { fond1: "#33004d", fond2: "#000008", papier: "#b3a3b8", encre: "#1a0526", accent: "#ff005d" },
      tailleOui: 2.35, tailleNon: 0.46, tremblement: 8, glitch: 10, fuite: true, fenetres: 5,
      particules: "bugs"
    }
  ],

  // Messages affichés si elle réussit encore à cliquer sur NON après le dernier niveau
  refusEnBoucle: [
    { titre: "Tu l'as attrapé ?! 😱", texte: "Franchement, bravo. Mais mon cœur refuse la réponse." },
    { titre: "ERREUR 404 💔", texte: "Le « non » demandé est introuvable. Essaie « oui »." },
    { titre: "Même la physique proteste", texte: "Le gros bouton rouge, là. Il est très confortable." },
    { titre: "Je peux faire ça toute la nuit 🥲", texte: "...mais mon processeur sentimental surchauffe." },
    { titre: "Dernière chance (la 12ᵉ)", texte: "Promis, derrière le OUI tout redevient joli." }
  ],

  // Textes des fausses fenêtres d'erreur
  fenetresErreur: [
    { titre: "coeur.exe", texte: "cœur.exe a cessé de fonctionner." },
    { titre: "Alerte", texte: "Niveau de tristesse : critique 😢" },
    { titre: "Système", texte: "Impossible de supprimer « sentiments.txt »." },
    { titre: "Avertissement", texte: "Un bisou est requis pour continuer." },
    { titre: "Erreur 0x143", texte: "143 = I love you. Coïncidence ?" },
    { titre: "Assistant", texte: "Voulez-vous plutôt dire « oui » ?" }
  ],

  // Réglages du bouton qui s'enfuit
  fuite: {
    distance: 110,           // distance (px) à partir de laquelle il fuit la souris
    esquivesAvantFatigue: 6, // après X esquives, il se fatigue...
    pauseFatigue: 2600,      // ... et reste immobile X millisecondes
    texteFatigue: "pfff... 😮‍💨"
  },

  /* ---------- APRÈS LE OUI ---------- */
  verification: {
    titre: "Vérification de ta réponse en cours... ❤️",
    etapes: [
      "Analyse des battements de cœur...",
      "Recherche de papillons dans le ventre...",
      "Contrôle anti-blague en cours...",
      "Presque terminé..."
    ],
    duree: 4200              // millisecondes
  },

  /* ---------- LES 3 CAPTCHA ----------
     n°1 "grille", n°2 "jauge", n°3 "aVenir" (à concevoir).
     Voir js/captcha.js pour ajouter un nouveau type.            */
  captchas: [
    {
      type: "grille",
      titre: "Vérification n°1",
      consigne: "Prouve que tu n'es pas un robot.",
      caseRobot: "Je ne suis pas un robot",
      question: "Sélectionne toutes les images contenant un cœur",
      bonnes: ["❤️", "💖", "💝", "💘"],                 // les cœurs à trouver
      pieges: ["🍕", "🌵", "🐱", "🚗", "🧦", "🥦", "🌙", "🍓"],
      erreur: "Hmm... il manque un cœur, ou il y a un intrus. Réessaie 🙂"
    },
    {
      type: "jauge",
      titre: "Vérification n°2",
      consigne: "À quel point tu m'aimes ?",
      // Réponses quand c'est en dessous de 100 % (dans l'ordre)
      refus: [
        "{valeur} % ? Le système pense que le curseur a glissé.",
        "{valeur} %... Tu peux faire mieux, je le sais.",
        "Réponse trop faible. La jauge va t'aider un peu 😇"
      ],
      aide: 15,                  // de combien la jauge « aide » à partir du 3e essai raté
      aCent: "100 % ? Seulement ?! Attends, ça monte tout seul...",
      infini: "Niveau détecté : ∞. Là, on est d'accord ❤️"
    },
    { type: "aVenir", titre: "Vérification n°3", consigne: "Spécialement pour toi." }
  ],

  /* ---------- Écran final ---------- */
  final: {
    titre: "Réponse vérifiée ❤️",
    texte: "C'est officiel : tu viens de me rendre incroyablement heureux.",
    petitMot: "Maintenant, envoie-moi un message... ou viens me faire un câlin."
  },

  /* ---------- Musique ---------- */
  musique: {
    activeParDefaut: true,   // démarre quand elle ouvre l'enveloppe (elle peut couper)
    fichier: "",             // ex : "assets/musique.mp3" ; "" = petite boîte à musique intégrée
    volume: 0.5              // 0 à 1
  },

  /* ---------- Animations ---------- */
  animations: {
    densiteParticules: 1,    // 0 = aucune, 1 = normal, 2 = beaucoup
    effetsSonores: true
  }
};
