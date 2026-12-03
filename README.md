# 💌 Une lettre pour toi

Site statique (HTML, CSS, JavaScript), sans serveur, prêt pour GitHub Pages.

## Personnaliser

Tout se modifie dans **`js/config.js`** :

| Je veux changer...                 | Section de `config.js`            |
|------------------------------------|-----------------------------------|
| le prénom                          | `prenom`                          |
| la lettre                          | `lettre`                          |
| les couleurs de départ             | `couleurs`                        |
| les messages et la dégradation     | `refus`, `refusEnBoucle`          |
| les fenêtres d'erreur              | `fenetresErreur`                  |
| le bouton qui s'enfuit             | `fuite`                           |
| l'écran de vérification / final    | `verification`, `final`           |
| les CAPTCHA (textes, réponses)     | `captchas`, `delaiIndice`         |
| le message sur la Lune             | `lune`                            |
| le boss final et ses répliques     | `boss`                            |
| le passage secret (signature)      | `passage`                         |
| le mini-jeu de plateforme          | `mario`                           |
| la grande finale                   | `grandFinale`                     |
| la musique et les animations       | `musique`, `animations`           |

Pour utiliser ta propre musique : mets le fichier dans `assets/musique.mp3`
puis écris `fichier: "assets/musique.mp3"`.

## Tester

Double-clique sur `index.html`. Raccourcis à ajouter à l'adresse : `?ecran=lettre`,
`?ecran=captcha&n=4` (CAPTCHA n°4), `?ecran=final`, `?ecran=lune`,
`?ecran=boss` (`&n=1` Poroléon, `&n=2` Porobeil, `&n=3` le Maître, `&n=4` la fin), `?ecran=mario` (`&n=2` le château), `?ecran=grandfinale`.

## Organisation

```
index.html          structure des écrans
css/style.css       ambiance romantique
css/chaos.css       les niveaux de dégradation
css/captcha.css     le faux CAPTCHA
js/config.js        ✏️ tes textes et réglages
js/app.js           enchaînement des écrans
js/refus.js         chaos progressif et bouton fugitif
js/captcha.js       moteur des CAPTCHA et questions
js/captcha-jeux.js  puzzle, mot, paires, cadenas, scanner
js/osselets.js      jeu de dés contre le bot
js/lune.js          montée vers la Lune
js/boss.js          boss final : mises en garde, dialogues, combats
js/mario.js         mini-jeu de plateforme et château
js/finale.js        la grande finale animée (css/finale.css)
css/mario.css       habillage du mini-jeu
css/boss.css        ambiance de l'arène
assets/             images de l'arène et des personnages
css/lune.css        ambiance de nuit
js/effects.js       pétales, cœurs, pluie, glitch
js/audio.js         musique et sons
```

## Mettre à jour le site en ligne

```
git add -A
git commit -m "Mise à jour de la lettre"
git push
```

Le site public se met à jour en une à deux minutes.

⚠️ Avec un compte GitHub gratuit, le dépôt est **public** : n'y écris rien que
tu ne voudrais pas qu'un inconnu puisse lire (nom de famille, adresse, photos).

Raccourci : 5 touches sur la signature de la première lettre proposent la Lune, la salle du boss ou Super Théo Bros.
