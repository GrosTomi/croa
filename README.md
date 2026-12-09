# Croâ Défense 🐸

Un tower defense mignon et stratégique : des grenouilles mangent des insectes pour protéger le nid de têtards.

- 8 grenouilles, chacune avec 2 améliorations classiques puis 2 voies d'amélioration au choix
- 8 insectes, plus des mini-chefs et 3 chefs (volants, blindés, camouflés, souterrains…)
- 4 mondes de 10 niveaux : le Marais, la Forêt tropicale, les Rizières, la Grotte
- Étoiles, mode sans fin, galets à dépenser dans la boutique, défis du jour et de la semaine, succès
- Une histoire avec Léo, Papi Crapo, Bulle, le Général Bousier et la Reine Frelon
- Synergies entre grenouilles voisines, événements météo (averse, nuit, vent, lucioles, héron), mode difficile
- Album des insectes, coffre quotidien, niveau du jour avec une règle spéciale, classement en ligne
- Léo, le héros : gratuit, gagne des niveaux pendant la partie et saute d'un nénuphar à l'autre
- 3 pouvoirs à recharge : Grosse averse, Langue de Grand-Crapo, Nénuphar express
- Ciblage réglable (premier, dernier, plus fort, plus proche, volants d'abord), mémorisé par grenouille
- Terrain qui change en cours de niveau : passages qui s'ouvrent, nénuphars qui coulent, arbres qui tombent, marée, éboulements
- Défi du marais : modificateurs à cumuler sur un niveau déjà gagné, récompense selon la difficulté
- Talents permanents (1 point toutes les 3 étoiles) ; fantômes du classement (placement des meilleurs joueurs)
- Mode détendu après 2 défaites, aide « Comment jouer », annonce du terrain 2 vagues avant, barres de vie et icônes d'état
- Saison de la semaine (classement, Lauriers pour le top 10), week-end « Nuit des lucioles », 7 tenues pour Léo
- Option « Graphismes allégés » pour les vieux téléphones ; statistiques anonymes de fin de partie
- Tutoriel avec une main animée, dégâts et insectes mangés par grenouille, récapitulatif de fin de niveau, annulation d'une pose pendant 3 s

## Classement en ligne

Le classement utilise le même projet Supabase que Lame. Pour l'activer, ouvre Supabase → *SQL Editor* → *New query*, colle le contenu de `supabase-croa.sql` et clique sur *Run*. Sans cette table, le jeu marche normalement et le classement indique simplement qu'il n'est pas disponible.

Si tu avais déjà lancé le script, relance-le une fois : il ajoute sans rien effacer la colonne `build` (placement des grenouilles, pour les fantômes) et la table `croa_events` (statistiques anonymes de fin de partie).

Pour voir où les joueurs bloquent : dans le SQL Editor, lance `select * from croa_level_stats;` (parties, % de victoires, vague moyenne et durée moyenne par niveau).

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
- `js/i18n.js`, `js/i18n-data.js` : anglais et espagnol (dictionnaire français → langue ; ajouter chaque nouveau texte)
- `sw.js` : le jeu fonctionne sans connexion une fois ouvert (changer `VERSION` à chaque mise à jour)
- `sim/` : outils d'équilibrage (Node.js) : `node sim/bot.js` fait jouer un bot sur tous les niveaux, `RAW=1 node sim/calib.js` recalcule la difficulté
