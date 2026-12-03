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

  /* ---------- LES CAPTCHA (joués dans cet ordre) ----------
     "titre" est numéroté automatiquement.
     "indice" : petit coup de pouce (bouton 💡, ou après un moment sans rien faire).
     Tu peux en supprimer, les déplacer ou en copier un.        */
  delaiIndice: 15000,        // millisecondes sans rien faire avant l'indice automatique

  captchas: [
    /* 1 — Robot + grille */
    {
      type: "grille",
      consigne: "Prouve que tu n'es pas un robot.",
      caseRobot: "Je ne suis pas un robot",
      question: "Sélectionne toutes les images contenant un cœur",
      bonnes: ["❤️", "💖", "💝", "💘"],                 // les cœurs à trouver
      pieges: ["🍕", "🌵", "🐱", "🚗", "🧦", "🥦", "🌙", "🍓"],
      erreur: "Presque, mon cœur ! Regarde, je fais briller les bons pour toi ✨",
      bravo: "Parfait ! Tu as l'œil... et le cœur ❤️",
      indice: "Cherche tout ce qui ressemble à un cœur, même décoré 💝"
    },
    /* 2 — Jauge d'amour */
    {
      type: "jauge",
      consigne: "À quel point tu m'aimes ?",
      // Petite indication et visage selon la hauteur de la jauge
      paliers: [
        { jusqua: 20,  emoji: "😢", texte: "Il fait très froid par ici... monte !" },
        { jusqua: 45,  emoji: "😕", texte: "Mouais... mon cœur attend mieux." },
        { jusqua: 70,  emoji: "🙂", texte: "Ça se réchauffe, continue !" },
        { jusqua: 99,  emoji: "🥰", texte: "Oh ! Encore un tout petit peu..." },
        { jusqua: 100, emoji: "😍", texte: "Voilàààà ! Tu peux valider ❤️" }
      ],
      refus: [
        "{valeur} % ? Le système pense que le curseur a glissé.",
        "{valeur} %... Tu peux faire mieux, je le sais.",
        "Réponse trop faible. La jauge va t'aider un peu 😇"
      ],
      aide: 15,                  // de combien la jauge « aide » à partir du 3e essai raté
      aCent: "100 % ? Seulement ?! Attends, ça monte tout seul...",
      infini: "Niveau détecté : ∞. Là, on est d'accord ❤️",
      indice: "Un seul conseil : tout à droite ➡️"
    },
    /* 3 — Choix multiple */
    {
      type: "choix",
      consigne: "Une question importante...",
      question: "Qu'est-ce que tu es pour moi ?",
      reponses: [
        { texte: "La personne que je vais marier" },
        { texte: "Une bonne fille" },
        {
          texte: "Un passe-temps",
          // La souris vient corriger cette réponse
          remplacerPar: "La femme de ma vie",
          message: "Hop hop hop ! Tu ne peux pas cocher ça : je remplace la réponse 3 par « La femme de ma vie ». À aucun moment je ne te considère comme un passe-temps ❤️"
        },
        { texte: "Mon petit cœur" }
      ],
      vide: "Coche au moins une réponse 🥺",
      bravo: "Bonne réponse. Tu es tout ça, et bien plus.",
      toutes: "Tu as tout coché ? Tu as compris : tu es tout pour moi ❤️",
      indice: "Tu peux cocher plusieurs réponses 😉"
    },
    /* 4 — Puzzle cœur */
    {
      type: "puzzle",
      consigne: "Mon cœur est en morceaux : reconstitue-le.",
      mots: ["Toi", "&", "Moi"],
      aide: "Touche une pièce puis son emplacement (ou fais-la glisser).",
      erreur: "Pas tout à fait ici... essaie une autre place 🙂",
      bravo: "Il ne manquait que toi ❤️",
      sansIndice: true           // ni indice, ni image modèle : elle se débrouille
    },
    /* 5 — Question à réactions */
    {
      type: "quiz",
      consigne: "Réponds honnêtement...",
      question: "Tu continueras de m'aimer même si je suis un débile qui fait plein de boulettes ?",
      reponses: [
        { texte: "Oui, je t'aime plus que tout", reaction: "fete",   message: "AAAAH 😭❤️ Je suis la personne la plus chanceuse du monde !" },
        { texte: "Oui, t'inquiète",              reaction: "suite",  message: "Ouf. Je prends 😌" },
        { texte: "Non, va te faire foutre",      reaction: "excuse", message: "Aïe... pardon. Pardon pour toutes mes boulettes 🥺 Je vais faire des efforts, promis." }
      ],
      messagesFete: ["Je t'aime ❤️", "Mon amour", "Tu es parfaite", "💋", "Ma vie", "Pour toujours", "😍", "Mon trésor", "Rien que toi", "💞"],
      indice: "Il n'y a pas de piège... mais une réponse me ferait très plaisir 👀"
    },
    /* 6 — Mot déformé */
    {
      type: "mot",
      consigne: "Recopie le mot déformé.",
      mot: "AMOUR",
      erreur: "Pas encore... regarde bien les lettres 🙂",
      bravo: "Oui ! C'est exactement ce que je ressens.",
      indice: "Ça commence par A, et c'est ce que je ressens pour toi."
    },
    /* 7 — Les osselets contre le bot */
    {
      type: "osselets",
      consigne: "Bats-moi aux osselets pour passer !",
      nomBot: "🤖 Le bot de ton amour",
      nomJoueur: "👑 Toi",
      regles: "Chacun son tour. Deux dés pareils dans une colonne rapportent bien plus, et détruisent ceux d'en face !",
      gagne: "Tu m'as battu ! Passe, ma reine 👑",
      perdu: "J'ai gagné cette fois 😏 Mais je t'aime assez pour te laisser une revanche.",
      egalite: "Égalité ! Même aux dés, on est faits l'un pour l'autre. On rejoue ?",
      indice: "Mets les mêmes chiffres dans la même colonne, et vise ceux de ma colonne d'en face 🎯"
    },
    /* 8 — Jeu de paires (proposition) */
    {
      type: "paires",
      consigne: "Retrouve les paires de notre histoire.",
      images: ["💌", "🌹", "💍", "🌙", "🧸", "🍫"],
      bravo: "Toutes les paires... comme nous deux ❤️",
      indice: "Je te montre toutes les cartes une seconde 👀"
    },
    /* 9 — Code secret (proposition) */
    {
      type: "code",
      consigne: "Ouvre le cadenas de mon cœur.",
      code: "143",
      enigme: "I ❤ YOU... en chiffres.",
      erreur: "Le cadenas résiste. Essaie encore, ma belle 🔒",
      bravo: "Clic ! Il n'était fermé que pour les autres 🔓",
      indice: "Compte les lettres : I (?) LOVE (?) YOU (?)"
    },
    /* 10 — Scanner du cœur (proposition) */
    {
      type: "scanner",
      consigne: "Dernière étape : pose ton doigt sur mon cœur et ne le lâche pas.",
      duree: 6000,               // millisecondes à tenir
      phrases: ["Lecture de tes sentiments...", "Je sens ton cœur...", "Il bat plus vite !", "Ne lâche pas...", "Synchronisation des deux cœurs..."],
      lache: "Hé, ne me lâche pas 🥺 On recommence.",
      bravo: "Nos deux cœurs battent au même rythme 💞",
      indice: "Maintiens appuyé (clic ou doigt) jusqu'à 100 %."
    }
  ],

  /* ---------- LA LUNE (après les CAPTCHA) ---------- */
  lune: {
    invitation: "Lève les yeux... il y a quelque chose sur la Lune.",
    bouton: "Ouvrir le message de la Lune",
    titre: "Sous la même Lune",
    paragraphes: [
      "Morgane,",
      "Je sais que je ne suis pas parfait, loin de là. J'ai mes défauts, mes maladresses et mes imperfections, mais depuis que je t'ai rencontrée, quelque chose a changé en moi. Je me sens mieux, plus heureux, et c'est en grande partie grâce à toi.",
      "Tu es devenue cette personne avec qui j'ai envie de passer tout mon temps, celle qui, sans même le savoir, a bouleversé toutes les règles de ma vie. Tu es cette exception que je n'avais pas prévue, mais que je ne voudrais échanger contre rien au monde.",
      "Je t'aime. Et si je le pouvais, je passerais chaque instant à tes côtés. J'aimerais pouvoir te prendre dans mes bras, glisser doucement ma main dans tes cheveux, et simplement te regarder t'endormir. Profiter de ces petits moments qui, à mes yeux, valent bien plus que tout le reste.",
      "Je suis peut-être fou, mais si c'est le cas, alors laisse-moi être ton fou, aujourd'hui, demain et jusqu'à la fin. Parce que je peux te le dire sans hésiter : je suis fou de toi.",
      "Et si je t'aime déjà plus qu'au premier jour, sache une chose : je t'aimerai encore davantage demain.",
      "Parce que mon amour pour toi n'a pas de limite, et que chaque jour à tes côtés me donne une nouvelle raison de t'aimer."
    ],
    signature: "♡"
  },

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
