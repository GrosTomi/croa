# Croâ Défense 🐸

Un tower defense mignon et stratégique : des grenouilles mangent des insectes pour protéger le nid de têtards.

- 8 grenouilles, chacune avec 2 améliorations classiques puis 2 voies d'amélioration au choix
- 8 insectes, plus des mini-chefs et 3 chefs (volants, blindés, camouflés, souterrains…)
- 4 mondes de 10 niveaux : le Marais, la Forêt tropicale, les Rizières, la Grotte
- Étoiles, mode sans fin, galets à dépenser dans la boutique, défis du jour et de la semaine, succès
- Une histoire avec Léo, Papi Crapo, Bulle, le Général Bousier et la Reine Frelon
- Synergies entre grenouilles voisines, événements météo (averse, nuit, vent, lucioles, héron), mode difficile
- Album des insectes, coffre quotidien, niveau du jour avec une règle spéciale, classement en ligne

## Classement en ligne

Le classement utilise le même projet Supabase que Lame. Pour l'activer, ouvre Supabase → *SQL Editor* → *New query*, colle le contenu de `supabase-croa.sql` et clique sur *Run*. Sans cette table, le jeu marche normalement et le classement indique simplement qu'il n'est pas disponible.

## Jouer

Le jeu est une page web statique : aucun outil à installer.

**Sur GitHub Pages** : mets tous les fichiers à la racine du dépôt, puis dans *Settings → Pages*, choisis la branche `main` et le dossier `/ (root)`. Le jeu sera disponible à l'adresse `https://<ton-pseudo>.github.io/<nom-du-dépôt>/`.

**En local** : lance un petit serveur dans ce dossier, par exemple `python3 -m http.server`, puis ouvre `http://localhost:8000`.

Sur téléphone, « Ajouter à l'écran d'accueil » l'installe comme une application.

## Version de test

Les achats (packs de galets, vitesse ×3) et les pubs sont des boutons de test : aucun paiement réel. Ils seront branchés pour de vrai dans la version application.

## Fichiers

- `index.html`, `style.css` : la page et les styles
- `js/data.js` : grenouilles, insectes, bonus, succès, défis
- `js/levels.js` : les 40 niveaux ; `js/balance.js` : la difficulté réglée par simulation
- `js/engine.js` : le moteur du jeu (sans dessin)
- `js/render.js` : tous les dessins ; `js/game.js` : l'écran de niveau ; `js/ui.js` : les menus
- `js/meta.js` : sauvegarde, galets, défis, album, coffre, niveau du jour ; `js/lb.js` : classement en ligne ; `js/story.js` : l'histoire ; `js/audio.js` : sons et musique
- `sim/` : outils d'équilibrage (Node.js) : `node sim/bot.js` fait jouer un bot sur tous les niveaux, `RAW=1 node sim/calib.js` recalcule la difficulté
