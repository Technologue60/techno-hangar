# Techno-Hangar · site de cours

## Comment c'est protégé
- Le site (GitHub Pages) ne contient que la coquille et des ressources **chiffrées** (`.enc`).
- Les comptes, les clés de déchiffrement, les horaires et la progression sont chez Supabase (Paris).
- Un élève connecté ne voit que sa classe, et seulement pendant les horaires d'ouverture.

## Ajouter une ressource
1. Espace prof → onglet **Ajouter une ressource** : choisis la classe, glisse le fichier, clique **Chiffrer**.
2. Dépose le fichier `.enc` obtenu dans le dossier de la classe sur GitHub.
3. Dans `catalogue.js`, mets le nom du fichier **sans** `.enc` et `en_ligne: true`.
Ne dépose jamais le fichier d'origine (non chiffré) sur GitHub.

## Reprise de la progression
Le site enregistre automatiquement ce que chaque page sauvegarde dans le navigateur (toutes les 10 s).
Une page peut aussi signaler son avancement :
`parent.postMessage({ type: "th-progression", avancement: 60, score: 12, termine: false }, "*")`

## Fichiers
```
index.html, voir.html        accueil, lecteur de ressource (déchiffre et affiche)
catalogue.js                 liste des ressources
assets/config.js             adresse et clé publique Supabase
assets/th.js                 connexion, garde, chiffrement
assets/site.js               en-tête, pages de classe
assets/prof.js / prof.css    espace prof
connexion/  prof/  terminale-sti2d/  premiere-it/  snt/  bts-maintenance/
```

## Pass de progression (script Supabase 03)
- Installer une fois `03-pass-progression.sql` (Supabase → SQL Editor → Run). Sans lui, le site marche comme avant.
- Espace prof → **Activités & points** : cocher les ressources qui rapportent des points, type (activité / entraînement / jeu), points, bonus, temps minimum, interrupteur, dates et horaires, ouverture pour un seul élève.
- Espace prof → **Pass** : saisons, objectif par classe, paliers, titres et avatars, donner une récompense ou des points.
- Espace prof → **En direct** (qui est connecté, actif / inactif / onglet quitté) et **Alertes & stats**.
- Une page d'entraînement ou de jeu signale une réussite avec : `parent.postMessage({ type: "th-entrainement", score: 16 }, "*")` (score sur 20, facultatif). Les activités normales n'ont rien à changer : les points tombent quand la page envoie `termine: true`.

## Thème « Équilibre » et pass en pause (8/11)
- Le style du site est dans `assets/theme.css` (chargé en dernier sur chaque page) : graphite, touche bleu-vert, l'éclat réservé aux récompenses.
- Le pass est en pause pour les élèves : `passActif: false` dans `assets/config.js`. Ils voient un aperçu flouté « Prochainement », sans titres, bannières ni messages de points ; les points continuent d'être comptés. Pour l'ouvrir : `passActif: true`.

## Objectifs du jour / de la semaine (8/11)
- Script `08-objectifs.sql` à lancer une fois dans Supabase (table `objectifs`).
- Espace prof → Activités & points → « Objectifs du jour et de la semaine » : choisir l'activité, un message facultatif et les dates. Sur l'accueil des élèves de la classe, la carte « Tes objectifs » envoie directement sur l'activité. Sans objectif en cours : « Reprendre là où tu t'es arrêté » (la liste « À découvrir » est supprimée).
- Question du jour : carte réduite à une ligne (« 1 question · 20 s » + Jouer) ; une fois répondue elle disparaît, il ne reste que le classement.

## 2I2D : spécialités sous la partie commune (8/11)
- Dans `catalogue.js`, ajouter `partie: "itec"` ou `partie: "sin"` à une activité de spécialité : elle s'affiche sous la partie commune de sa séquence, en rouge (ITEC) ou en vert (SIN), toujours avec le symbole de la spécialité (engrenage pour ITEC, puce électronique pour SIN). Le préfixe « Spécialité ITEC · » du titre est retiré à l'affichage.

## Rangs, badges par saison et grand défi · Terminale (9/11)
- Script `09-rangs-badges.sql` à lancer une fois dans Supabase, APRÈS 07 et 08. Il passe aussi les activités de Terminale au barème décidé : 60 pts une fois terminée + jusqu'à 90 pts de performance.
- `passClasses: ["terminale-sti2d"]` dans `assets/config.js` : le pass, les rangs et les badges sont ouverts pour ces classes ; les autres gardent l'aperçu « Prochainement ».
- **Pass = effort** : tous les points. **Rang annuel = performance** : seulement les points gagnés au-dessus de 10/20 (activités et grands défis). Refaire une activité ne paie que l'amélioration du meilleur score.
- Seuils des rangs (Technicien, Ingénieur, Expert) : Espace prof → Activités & points → Réglages de la classe (1 000 / 3 000 / 5 000 par défaut).
- Une récompense (avatar, titre…) avec la condition « Points de performance (rang) ≥ » se débloque avec le rang : elle apparaît dans l'info-bulle du rang.
- **Grand défi** : dans Espace prof → Activités & points, type « Grand défi », puis cocher les activités à terminer avant (le score ne compte pas). Barème par défaut : 100 pts de participation + jusqu'à 300 pts de performance. La page du défi doit aussi être dans `catalogue.js` (même séquence que ses activités).
- **Badges** : Espace prof → Pass → Récompenses → condition. « Activités cochées avec au moins … /20 » sert aux badges de défi (0 = participation, 16 = 80 %, 20 = 100 %) ; « Succès ultime » = rang Expert + toutes les activités à 20/20, vérifié après la dernière saison. Remplir « séquence » et « saison n° » pour ranger le badge dans le profil. Nouvelle rareté **Holo**.
- Saison de chaque séquence : `saisons` dans la Terminale, en haut de `assets/site.js` (1, 2, 3… dans l'ordre des dates des saisons).
- Script `10-badges-demo.sql` (après 09) : pictogrammes dessinés à la place des emojis pour tous les badges, et badges de la démo pour la Terminale (Rappels, Statique, grand défi Statique — page attendue `defi-statique.html` —, 2I2D, RDM, Cinématique, Projet, Légende du Hangar). Ceux de RDM, Cinématique, Projet et Rappels n'ont pas encore de condition : cocher leurs activités dans l'éditeur. Dans l'éditeur, un badge se dessine avec un pictogramme au choix.
- Profil élève : couverture, bandeau de saison (ouvre le pass), 3 tuiles cliquables (Rang, Activités de la saison, Badges) ; le détail s'ouvre dans un panneau.

## Pass de l'année · SNT (9/11)
- Script `11-pass-annuel.sql` (après 09 et 10) : une saison peut appartenir à une seule classe (colonne « Pour » dans Espace prof → Pass → Saisons). Une classe qui a ses propres saisons n'utilise qu'elles. Le script crée « Pass de l'année · SNT » (1er sept → 4 juil, objectif 1 500 pts, 10 paliers de 10 % à 100 %, sans récompense pour l'instant).
- `passClasses: ["terminale-sti2d", "snt"]` dans `assets/config.js`.
- Profil SNT (réglé par `profil: { annuel: true, rang: false, badges: "bientot" }` dans la SNT de `assets/site.js`) : bandeau « Pass de l'année » avec un segment par thème, tuile « Activités de l'année » (un pli par thème), tuile Badges verrouillée : « Les récompenses seront bientôt disponibles ». Pas de rang. Les paliers sans récompense affichent « Récompense bientôt disponible ».
- Pour les points, activer les activités SNT dans Espace prof → Activités & points.

## Publier une ressource (Espace prof → Ajouter une ressource)

Glisser le HTML (version serveur) → vérifier la fiche → **Publier**. Le site :
1. chiffre le fichier avec la clé de la classe ;
2. dépose `classe/fichier.html.enc` **et** la carte dans `catalogue.js` sur GitHub, en un seul commit,
   en partant toujours du catalogue en ligne (rien n'est écrasé) ;
3. règle les points du pass (table `activites`).

Une fois : coller une clé GitHub *fine-grained* (dépôt `techno-hangar` seulement, permission
Contents : Read and write). Elle reste dans le navigateur du prof (`localStorage` `th-gh-jeton`).

**Ne plus déposer `catalogue.js` à la main** : c'est ce qui effaçait des ressources.

### Fiche à mettre dans chaque activité (préremplit le formulaire)

Dans le `<head>` de la version serveur :

```html
<script type="application/json" id="th-fiche">
{ "classe": "terminale-sti2d", "onglet": "itec", "sequence": "2 · Statique",
  "groupe": "Statique analytique", "titre": "TD5 · Potence", "type": "td", "icone": "pfs",
  "apres": "td-analytique-capot.html", "points": 60, "bonus_max": 90, "temps_min": 10,
  "titre_consigne": "…", "consigne": "…", "documents": [ { "titre": "Document réponse", "url": "https://…" } ] }
</script>
```

Champs comme dans `catalogue.js` (`sequence` doit exister dans `assets/site.js`), plus :
`apres` (fichier de la carte après laquelle se placer), `points`, `bonus_max`, `temps_min`,
`pass: false` pour ne pas compter dans le pass. Le nom du fichier = nom du fichier glissé
(ou `"fichier"` dans la fiche).
