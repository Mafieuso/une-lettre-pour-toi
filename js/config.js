/* =====================================================================
   💌  FICHIER DE PERSONNALISATION
   C'est le SEUL fichier que tu as besoin de modifier.
   Règles : garde les guillemets "..." et les virgules à la fin des lignes.
   {prenom} est remplacé automatiquement par le prénom ci-dessous.
   ===================================================================== */

window.CONFIG = {

  /* ---------- Qui ? ---------- */
  prenom: "Morgane",                // laisse "" pour ne pas l'afficher

  /* ---------- Enveloppe d'accueil ---------- */
  enveloppe: {
    inscription: "Pour toi",
    consigne: "Touche le sceau pour ouvrir"
  },

  /* ---------- LA LETTRE ---------- */
  lettre: {
    date: "",                       // ex : "3 décembre" (laisse "" pour la date du jour)
    salutation: "{prenom},",
    paragraphes: [
      "J'aurais pu t'envoyer un simple message, mais tu mérites un peu plus qu'une notification entre deux autres.",
      "Alors j'ai pris le temps. Pour te dire que tu occupes mes pensées bien plus souvent que je ne l'avoue, et qu'un mot de toi suffit à changer ma journée.",
      "J'aime quand tu es là. J'aime ce que nous sommes. Et j'aime même l'idée de toutes les petites choses qu'il nous reste à vivre.",
      "Je ne suis pas toujours doué pour dire ce que je ressens, et il m'arrive de faire des boulettes. Mais il y a une chose dont je suis certain, et c'est toi.",
      "Alors lis bien jusqu'au bout, et réponds avec ton cœur : je t'aime."
    ],
    conclusion: "À toi, aujourd'hui et demain,",
    signature: "Théo, ton Maître ♡",
    // Vitesse d'apparition du texte (millisecondes entre chaque mot). Plus petit = plus rapide.
    vitesseMot: 75
  },

  /* ---------- Passage secret : toucher plusieurs fois la signature ---------- */
  passage: {
    clics: 5,
    titre: "Un passage secret... 🗝️",
    question: "As-tu déjà fait au moins une fois toutes les étapes ?",
    oui: "Oui, je les ai toutes faites",
    non: "Non, pas encore",
    refus: "Alors pas de raccourci, petite curieuse 😏",
    destination: "Où veux-tu aller ?",
    lune: "Sous la Lune 🌙",
    boss: "La salle du boss ☠",
    mario: "🍄 Super Théo Bros"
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

  /* ---------- LE BOSS FINAL (facultatif, bouton discret sur la Lune) ----------
     Une réplique est soit un texte "...", soit un « loupé » :
     { t: "début méchant", loupe: "la suite trop mignonne",
       oups: "...OUPS.", reprise: "retour au méchant" }                    */
  boss: {
    boutonSecret: "☠️ Accéder au boss",

    // Mises en garde, dans l'ordre. Elle doit toutes les traverser.
    gardes: [
      { titre: "Hé, attends...", texte: "Tu as réussi toutes les épreuves. Toutes ! Il n'y a plus rien à prouver.", rester: "Je reste sous la Lune 🌙", aller: "C'est quoi ce bouton ?" },
      { titre: "Franchement ? Aucun intérêt.", texte: "Pourquoi t'infliger un BOSS FINAL DE LA MORT QUI TUE, alors qu'un câlin gratuit t'attend ?", rester: "OK, je prends le câlin 🤗", aller: "J'y vais quand même" },
      { titre: "Non mais sérieusement 😰", texte: "Derrière cette porte : de la sueur, des larmes et des dés pas très gentils. Ici, il y a de jolies étoiles.", rester: "Les étoiles, c'est bien ✨", aller: "Même pas peur" },
      { titre: "DERNIER avertissement ⚠️", texte: "Le boss est très méchant. Et très susceptible. Personne ne t'oblige, tu as déjà gagné mon cœur.", rester: "Je fais demi-tour 💕", aller: "J'insiste." },
      { titre: "Bon, VRAIMENT le dernier", texte: "(Le précédent mentait.) Si tu cliques, je ne réponds plus de rien. Mais alors, de RIEN.", rester: "Pitié, je reste 🥺", aller: "OUVRE. CETTE. PORTE." }
    ],
    demiTour: "Sage décision ❤️",

    // Le menu de triche (marche contre les sbires... pas contre le Maître)
    triche: {
      bouton: "🃏 Tricher",
      titre: "Menu de triche 🤫",
      detruire: "🗡️ Détruire un dé adverse",
      pipe: "🎲 Dé pipé : faire un 6",
      balayer: "🧹 Balayer tous ses dés",
      viser: "Touche le dé adverse à détruire 🎯",
      pipeOk: "Dé pipé ! Ton prochain dé sera un 6 😇",
      rien: "Il n'a aucun dé à détruire pour l'instant.",
      attendre: "Attends ton tour, petite tricheuse !",
      confisque: "🚫 Triche confisquée",
      surpris: "Hé... QU'EST-CE QUE C'EST QUE ÇA ?!",
      interdit: { t: "TU N'AS PLUS LE DROIT DE TRICHER ! Je l'interdis, et", loupe: "de toute façon tu as déjà volé mon cœur sans tricher...", oups: "...OUPS.", reprise: "ET C'EST TOUT ! Joue à la loyale, misérable !" }
    },

    inconnu: "???",
    intro: [
      "Mouhahaha...",
      "MOUHAHAHAHA !",
      "Tiens, tiens... Quelqu'un a ignoré TOUS les avertissements.",
      "Tu crois vraiment pouvoir me battre ? Toi ? Tu n'y arriveras JAMAIS.",
      "Tu aurais dû réfléchir avant de venir ici. MOUHAHAHA !",
      "Mais je ne vais pas me salir les mains pour si peu... SBIRE !"
    ],

    sbires: [
      {
        nom: "Poroléon", titre: "Amiral des croquettes", image: "assets/poroleon.webp", voix: 620,
        erreurs: .7,                 // 0 = ne se trompe jamais, 1 = joue n'importe où
        intro: [
          "BLEUUUH ! *tire la langue*",
          "Moi, Poroléon, conquérant des gamelles et amiral de la sieste, je vais t'écraser !",
          "J'ai étudié la stratégie pendant au moins quatre secondes. Tremble."
        ],
        tourBot: ["Je consulte ma carte... elle est à l'envers.", "Mon monocle me dit : ICI !", "Stratégie secrète n°12 : au pif.", "*lèche le dé* Hmm, goût victoire.", "Attends, c'est quoi déjà les règles ?"],
        botDetruit: ["Oh ! J'ai cassé un truc ? C'était totalement voulu !", "BOUM ! Napo-quoi ? Poro-léon !"],
        triche: ["HÉ ! C'est quoi ce menu ?! J'en veux un aussi !", "Tricheuse ! Je le dirai à ma maman Poro !", "Mon dé a disparu... magie ? Non. ARNAQUE !"],
        // Quand elle casse ses dés (coup d'épée)
        blesse: [
          "AÏEUUUH ! Mon beau manteau d'amiral !",
          "Touché ! Je coule ! Les femmes et les croquettes d'abord !",
          "OUILLE ! Pas la langue, j'en ai besoin pour réfléchir !",
          "Mon monocle ! J'y vois en double... deux fois plus de toi, au secours !",
          "Je suis blessé... il me faut un câlin et trois croquettes, vite !"
        ],
        perdu: "VICTOIRE ! Je réclame une croquette ! Allez, encore une fois, j'adore gagner.",
        egalite: "Égalité ? On partage la croquette alors... non. On rejoue.",
        defaite: [
          "Non... mon empire de coussins...",
          "Retraite stratégique !! *roule jusqu'à la sortie*"
        ]
      },
      {
        nom: "Porobeil", titre: "Butineur d'élite", image: "assets/porobeil.webp", voix: 880,
        erreurs: .25,
        intro: [
          "BZZZZ ! Poroléon n'était qu'un amateur.",
          "Moi, j'ai LU les règles. En entier. Enfin... la première page.",
          "Les mêmes chiffres ensemble, on détruit ceux d'en face. Bzz. Prépare-toi à te faire piquer."
        ],
        tourBot: ["Calcul en cours... miel + miel = beaucoup de miel.", "Bzz bzz. C'est de la haute précision.", "Observe le coup de l'abeille !", "Je réfléchis. Ne regarde pas mes antennes."],
        botDetruit: ["PIQUÉ ! Bzzz !", "Calculé. Au millimètre. À l'aile près."],
        triche: ["BZZ ?! Ce n'est PAS dans la première page des règles !", "Tricherie détectée ! Mes antennes ne mentent jamais !", "Je vais porter plainte au syndicat des abeilles !"],
        blesse: [
          "BZZAÏE ! Mon aile ! Elle était toute neuve !",
          "Hé ! On n'attaque pas une abeille, c'est une espèce protégée !",
          "OUCH ! J'ai perdu une rayure !",
          "Mon antenne ! Je ne capte plus la ruche !",
          "Je saigne... ah non, c'est du miel. Ça fait quand même mal !"
        ],
        raté: ["Oups, mon dard a glissé !", "Zut, j'ai confondu le 3 et le 8. Il n'y a pas de 8 ? Raison de plus."],
        perdu: "La ruche triomphe ! Bzz bzz ! Tu veux réessayer ? C'est gratuit.",
        egalite: "Match nul ?! Ça ne se vend pas, le miel nul. Rebelote.",
        defaite: [
          "Impossible... j'avais pourtant lu la première page...",
          "Maître ! Je retourne à la ruche, débrouillez-vous ! BZZZ !"
        ]
      }
    ],

    maitre: {
      nom: "Théo", titre: "Le Maître · Boss final", voix: 150,
      avant: [
        "Quoi ?! Mes deux sbires... vaincus ?",
        "Bien. Puisqu'il faut tout faire soi-même...",
        "...contemple enfin le visage de ta perte."
      ],
      apres: [
        "Enfin face à face, misérable mortelle.",
        { t: "Je vais te réduire en poussière, puis", loupe: "te faire un énorme câlin parce que tu m'as manqué...", oups: "...OUPS. *hum hum*", reprise: "Je disais : EN POUSSIÈRE ! MOUHAHAHA !" },
        "Mes dés n'ont aucune pitié. Et moi non plus.",
        { t: "Regarde bien ce visage, c'est le dernier que tu verras", loupe: "avant de t'endormir, j'espère, tous les soirs de ma vie.", oups: "...Pardon ?! Oublie.", reprise: "C'est le dernier visage que tu verras avant ta DÉFAITE !" },
        "Prends tes dés. Qu'on en finisse."
      ],
      // Pendant la partie : phrases méchantes, avec un loupé de temps en temps
      mechant: ["Sens-tu le désespoir monter ?", "Chacun de mes dés scelle ton destin.", "MOUHAHAHA ! Tremble !", "Même la table a peur de moi.", "Abandonne tant qu'il est encore temps.", "Je suis né dans les ténèbres. Et un peu dans le canapé.", "Ta chance s'achève ici."],
      loupes: [
        { t: "Tu joues tellement mal que", loupe: "même comme ça je te trouve adorable.", oups: "...OUPS.", reprise: "que c'en est PITOYABLE ! Voilà." },
        { t: "Arrête de me regarder comme ça,", loupe: "tu es beaucoup trop jolie, je n'arrive plus à me concentrer...", oups: "...euh. Non.", reprise: "Arrête, ça ne marchera pas sur un être aussi MALÉFIQUE que moi !" },
        { t: "Quand j'aurai gagné, tu devras", loupe: "me faire un bisou. Ou dix.", oups: "...Effacez ça.", reprise: "tu devras M'APPELER MAÎTRE pour l'éternité !" },
        { t: "Mon cœur est froid comme la pierre,", loupe: "sauf quand tu souris, là il fond complètement.", oups: "...C'est la chaleur des bougies.", reprise: "FROID. Très froid. Un congélateur." },
        { t: "Rien ne pourra m'arrêter,", loupe: "à part si tu me dis « je t'aime ».", oups: "...Ne le dis surtout pas !", reprise: "RIEN, tu entends ?!" }
      ],
      botDetruit: ["Réduit en cendres !", "Pleure donc sur ton petit dé."],
      elleDetruit: ["COMMENT OSES-TU ?!", "Ce dé était mon préféré...", "Insolente !"],
      distrait: "Je... je ne suis pas du tout distrait par toi. Joue.",
      perdu: "MOUHAHAHA ! Écrasée ! ...Tu veux une revanche ? Parce que j'aime bien te garder là.",
      egalite: "Égalité ?! Les ténèbres exigent une revanche.",
      defaite: [
        "NON ! IMPOSSIBLE ! Vaincu... par TOI ?!",
        "J'avais tout prévu. Les sbires. Les dés. La grosse voix.",
        { t: "Tu n'as gagné qu'une bataille, car", loupe: "mon cœur, tu l'avais déjà gagné depuis longtemps.", oups: "...", reprise: "...Non. Cette fois, je ne l'efface pas." },
        "Le méchant rend les armes, {prenom}. Je t'aime. ❤"
      ]
    },

    victoire: {
      titre: "Boss final vaincu 👑",
      texte: "Récompense débloquée : un vrai câlin, à réclamer au Maître en personne.",
      mario: "🍄 Un dernier mini-jeu ?",
      bouton: "Retourner sous la Lune 🌙"
    }
  },

  /* ---------- LE DERNIER MINI-JEU (après le boss) ---------- */
  mario: {
    onglet: "🍄 Super Théo Bros",
    ongletRetour: "Une lettre pour toi 💌",
    titre: "SUPER\nTHEO BROS",
    sousTitre: "La princesse Cursed est maudite et prisonnière. Seul un plombier très amoureux peut la sauver.",
    jouer: "JOUER",
    commandes: "COMMANDES",
    quitter: "SOUS LA LUNE",
    logo: "SUPER THEO BROS",
    clavier: "← → AVANCER   ·   ESPACE SAUTER   ·   ECHAP MENU",
    hud: { nom: "THEO", coeurs: "COEURS", monde: "MONDE", vies: "VIES", niveau: "1-1", chateau: "CHATEAU" },
    pause: { bouton: "MENU", titre: "PAUSE", reprendre: "REPRENDRE", recommencer: "RECOMMENCER", lune: "SOUS LA LUNE" },
    aide: "Clavier : ← → pour avancer, ESPACE pour sauter, ÉCHAP pour le menu.\nSur téléphone : les boutons en bas.\nFrappe les blocs par en dessous.\n🧁 te rend ta taille, ⭐ te rend géante !",
    monde: "MONDE 1-1",
    carton: "En route vers le château !",
    mondeChateau: "LE CHATEAU",
    cartonChateau: "Ça sent la lave... et Cursed.",
    noms: { mario: "Théo", monstre: "Bowser", princesse: "Cursed" },
    touche: "BIM !",

    // Les petites phrases de Mario
    phrases: {
      parcours: [                    // x = position dans le niveau (0 = départ, 1450 = château)
        { x: 40,   t: "It's-a me... Théo !" },
        { x: 205,  t: "Un tuyau. Je préfère ne pas savoir où il mène." },
        { x: 440,  t: "Tu joues trop bien. Je suis fier de toi ❤" },
        { x: 600,  t: "Je ferais n'importe quel saut pour toi." },
        { x: 760,  t: "Tous ces escaliers... et moi qui ne fais pas de sport." },
        { x: 940,  t: "Ne regarde pas en bas. Regarde-moi." },
        { x: 1105, t: "Cursed... je sens la lave. Tu es tout près." },
        { x: 1335, t: "Le château ! J'arrive, mon amour !" }
      ],
      retreci: ["Oh non, je rétrécis !", "Me voilà mini-plombier..."],
      bonus:  ["Miam ! J'ai retrouvé ma taille !", "Un gâteau, et me revoilà !"],
      gourmand: ["Miam ! Juste par gourmandise.", "Délicieux. Presque autant que toi."],
      geant:  ["SUPER THÉO GÉANT !!", "Regarde comme je suis grand !"],
      finGeant: "Ouf... retour à la normale.",
      casse:  ["Pardon pour les briques !", "Ça, c'est du muscle."],
      dur:    "Trop petit pour casser ça... il me faut un gâteau.",
      saut:   ["Wahou !", "Yahouu !", "Mamma mia, quel saut !", "Hop là !"],
      chute:  ["Mamma miaaa !", "J'ai fait exprès. Pour voir le fond.", "Même en tombant, je tombe amoureux."],
      cogne:  ["Aïe ! Ce Poro-champignon est très mal élevé.", "Il m'a léché la moustache !"],
      ecrase: ["Pouf ! Désolé, petit Poro.", "Personne ne me sépare d'elle !"],
      coeur:  ["Encore des cœurs ! Ils sont tous pour toi.", "Je fais le plein d'amour !"],
      bloc:   ["Un cœur dans un bloc ! Normal.", "Ma tête... ça valait le coup."],
      blesse: ["Aïe, ma salopette !", "Ça brûle !", "Je vais bien... je crois."]
    },

    perdu: { titre: "GAME OVER", sous: "Pas grave, Cursed compte sur toi. On recommence !" },

    // Au château
    arrivee: [
      { qui: "monstre",   t: "GRAAAH ! Qui ose entrer dans mon château ?!" },
      { qui: "princesse", t: "Mon plombier ?! Attention, il m'a jeté une malédiction !" },
      { qui: "mario",     t: "Tiens bon, Cursed. J'arrive." },
      { qui: "monstre",   t: "Essaie donc, petit moustachu amoureux. Je vais te rôtir !" }
    ],
    conseil: "Je saute 3 fois sur sa tête !",
    sautsReussis: ["Et de un !", "Et de deux ! Encore un !"],
    sonne: [
      { qui: "monstre", t: "Gnnn... je vois des étoiles..." },
      { qui: "mario",   t: "La hache ! Si je coupe le pont, c'est fini pour lui." }
    ],
    hache: "Vite, à gauche, la hache !",
    coupHache: "Bon bain !",
    defaite: [
      { qui: "monstre",   t: "HAHAHA ! Cuit à point, le plombier !" },
      { qui: "princesse", t: "Relève-toi ! Je crois en toi !" }
    ],
    victoire: [
      { qui: "monstre",   t: "NOOON ! Pas la lave... elle est beaucoup trop chaude !" },
      { qui: "princesse", t: "La cage s'ouvre... la malédiction faiblit !" }
    ],
    retrouvailles: [
      { qui: "princesse", t: "Mon héros ! La malédiction est brisée." },
      { qui: "mario",     t: "Tu n'as jamais été maudite pour moi. Tu es juste parfaite." },
      { qui: "princesse", t: "Ne me dis pas que ta princesse est dans un autre château..." },
      { qui: "mario",     t: "Aucun risque. Ma princesse, elle est juste là. Je t'aime, {prenom}." }
    ],
    fin: {
      titre: "THE END ❤",
      texte: "Cursed sauvée, malédiction brisée, plombier comblé. Merci d'avoir joué jusqu'au bout.",
      question: "Et maintenant ?",
      finale: "VOIR LE FINALE",
      bouton: "RETOURNER SOUS LA LUNE"
    }
  },

  /* ---------- La grande finale (après le mini-jeu) ---------- */
  grandFinale: {
    onglet: "Je t'aime ❤️",
    ongletRetour: "Une lettre pour toi 💌",
    phrases: [
      "{prenom}...",
      "Une enveloppe, des épreuves, la Lune, un boss, un château...",
      "Tout ça, je l'ai fait pour toi.",
      "Pour que tu te le rappelles, les jours où tu en doutes.",
      "C'est toi que j'ai choisie.",
      "Toi. Maintenant.",
      "Et jusqu'à la fin."
    ],
    jeTaime: "Je t'aime",
    sousJeTaime: "{prenom} ❤",
    signature: "Je t'ai choisie, et je te choisirai jusqu'à la fin.\nThéo",
    revoir: "Revoir le finale ✨",
    lune: "Retourner sous la Lune 🌙",
    aide: "touche l'écran pour continuer"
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
