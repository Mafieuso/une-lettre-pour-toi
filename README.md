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
| les CAPTCHA                        | `captchas`                        |
| la musique et les animations       | `musique`, `animations`           |

Pour utiliser ta propre musique : mets le fichier dans `assets/musique.mp3`
puis écris `fichier: "assets/musique.mp3"`.

## Tester

Double-clique sur `index.html`. Raccourcis : `?ecran=lettre`, `?ecran=captcha`, `?ecran=final`.

## Organisation

```
index.html          structure des écrans
css/style.css       ambiance romantique
css/chaos.css       les niveaux de dégradation
css/captcha.css     le faux CAPTCHA
js/config.js        ✏️ tes textes et réglages
js/app.js           enchaînement des écrans
js/refus.js         chaos progressif et bouton fugitif
js/captcha.js       structure des CAPTCHA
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
