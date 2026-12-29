/* =========================================================================
   CATALOGUE DES RESSOURCES
   -------------------------------------------------------------------------
   Pour ajouter une ressource :
     1. déposer le fichier dans le dossier de la classe (ex. terminale-sti2d/)
     2. copier une ligne ci-dessous et l'adapter
   Champs :
     classe    : "terminale-sti2d" | "premiere-it" | "snt" | "bts-maintenance"
     sequence  : nom de la séquence (les ressources sont regroupées par séquence)
     titre     : titre affiché
     fichier   : nom du fichier dans le dossier de la classe,
                 ou adresse complète (https://...) pour un lien externe (Drive, Google Sites)
     type      : "activite" | "td" | "pdf" | "video" | "lien"
     onglet    : (Terminale STI2D) "revision", "2i2d" ou "itec" ; (1ère IT) "it" ou "etlv" ; inutile pour les autres classes
     partie    : (2I2D) "itec" ou "sin" pour une activité de spécialité : affichée sous la partie commune,
                 en rouge (ITEC) ou en vert (SIN), toujours avec le symbole de la spécialité (pas besoin d'icone)
     sequence  : doit reprendre exactement un nom de séquence défini dans assets/site.js
     groupe    : (facultatif) regroupe des ressources dans un menu dépliant ; groupe_icone : illustration du groupe
     icone     : (facultatif) illustration de la carte : forces, pfs, echelle, structure, moto, voiture, statgraph,
                 portail, camera, doc, web, quiz, pompe, casque, telephone
     titre_consigne, consigne, documents : (facultatif) texte affiché au-dessus de la ressource
                 et liens vers des documents, ex. documents: [ { titre: "Document réponse", url: "https://..." } ]
     apres     : (2I2D) "itec" ou "sin" : carte simple affichée juste sous ce bloc de spécialité (ex. la leçon)
     en_ligne  : true quand le fichier est bien déposé ; false = affiché « bientôt »
   Les versions prof et les corrigés ne vont PAS ici (dépôt public).
   ========================================================================= */

window.CATALOGUE = [

  /* ---------------- Terminale STI2D ---------------- */
  /* 2I2D */
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?",
    titre: "Étude de cas · Webcam motorisée (partie commune)", fichier: "edc-securisation-webcam.html", type: "activite", icone: "camera", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?",
    partie: "itec",
    titre: "Spécialité ITEC · Partie 1 · Motorisation & support de caméra", fichier: "edc-securisation-itec.html", type: "activite", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?", partie: "itec",
    titre: "Spécialité ITEC · Partie 2 · Conception d'un support pour GoPro", fichier: "edc-securisation-itec-p2.html", type: "activite", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?", partie: "itec",
    titre: "ITEC · Partie 3 · Support HuskyLens", fichier: "edc-securisation-itec-p3.html", type: "activite", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?", apres: "itec",
    titre: "Leçon", note: "Partie commune + ITEC · s'ouvre dans Google Drive", icone: "doc",
    fichier: "https://drive.google.com/file/d/1PhuA4tm67-BVR79q17u1zyRy--NpE5Zf/view?usp=sharing", type: "pdf", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?",
    partie: "sin",
    titre: "Spécialité SIN · Vidéosurveillance", fichier: "sin-videosurveillance.html", type: "activite", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Thème 1 · Comment sécuriser un bâtiment ?", partie: "sin",
    titre: "Spécialité SIN · TP · Robot de surveillance HuskyLens", fichier: "sin-tp-huskylens.html", type: "activite", en_ligne: true },

  { classe: "terminale-sti2d", onglet: "2i2d", sequence: "Étude de système",
    titre: "TP · Portail automatisé", fichier: "suivi-tp-portail.html", type: "activite", icone: "portail", en_ligne: false },

  /* ITEC · 2 Statique (groupes dépliants) */
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Les actions mécaniques", groupe_icone: "forces",
    titre: "Cours · Les actions mécaniques", fichier: "", type: "pdf", en_ligne: false },

  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique graphique · Le PFS", groupe_icone: "pfs",
    titre: "TD1 · Échelle de pompier", fichier: "td-echelle-pompier.html", type: "td", icone: "echelle", en_ligne: true,
    titre_consigne: "TD : Étude statique de l'échelle de pompier",
    consigne: "Ce TD est interactif. Vous travaillez sur le document papier distribué par le professeur : c'est là que vous rédigez vos réponses et faites vos tracés.\nÀ chaque étape, vérifiez vos réponses avec le TD interactif ci-dessous avant de passer à la suite.",
    documents: [ { titre: "Document réponse", url: "https://drive.google.com/file/d/14tmo6KVN9GtCMnNQ55ih8CzlMyQscrSa/view" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique graphique · Le PFS",
    titre: "TD2 · Structure métallique", fichier: "td-potence.html", type: "td", icone: "structure", en_ligne: true,
    titre_consigne: "TD : Structure métallique",
    consigne: "Ce TD est interactif. Vous travaillez sur le document papier distribué par le professeur : c'est là que vous rédigez vos réponses et faites vos tracés.\nÀ chaque étape, vérifiez vos réponses avec le TD interactif ci-dessous avant de passer à la suite.",
    documents: [ { titre: "Document réponse", url: "https://drive.google.com/file/d/1mjWqssl9KTCoHwsSH24YnD_ZiWSa7lDi/view?usp=sharing" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique graphique · Le PFS",
    titre: "TD3 · Lève-moto", fichier: "td-levemoto-eleve.html", type: "td", icone: "moto", en_ligne: true,
    titre_consigne: "TD : Lève-moto",
    consigne: "Ce TD est interactif. Vous travaillez sur le document papier distribué par le professeur : c'est là que vous rédigez vos réponses et faites vos tracés.\nÀ chaque étape, vérifiez vos réponses avec le TD interactif ci-dessous avant de passer à la suite.",
    documents: [ { titre: "Document réponse 1", url: "https://drive.google.com/file/d/1zQN2ez3Pa1MgSCfohO9LnY6x8D7nkkwz/view?usp=sharing" },
                 { titre: "Document réponse 2", url: "https://drive.google.com/file/d/1BX2kmLho8Dp3dMVXetER3_GCp2UVz5GH/view?usp=sharing" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique graphique · Le PFS",
    titre: "TD3 · Lève-moto (énoncé PDF)", fichier: "TD-leve-moto-STI2D.pdf", type: "pdf", icone: "doc", en_ligne: false },

  { classe: "terminale-sti2d", onglet: "tp", sequence: "Épreuves pratiques",
    titre: "Épreuve pratique · La trottinette électrique", fichier: "itec07-trottinette-eleve.html", type: "activite", icone: "pfs", en_ligne: true,
    titre_consigne: "Épreuve pratique : la trottinette électrique",
    consigne: "4 parties à traiter dans l'ordre. À la fin de chaque partie, appelle ton professeur : il valide avec toi, puis la partie suivante s'ouvre.",
    documents: [ { titre: "Maquette numérique (SolidWorks)", url: "https://drive.google.com/drive/folders/1gfY73UCadin47RYE_TswB7iGqct3iZb4?usp=sharing" },
                 { titre: "Sujet de l'épreuve (PDF)", url: "https://drive.google.com/file/d/12shhiqCNzLcgNM6RT1SJyP1zHwjHf9lv/view?usp=sharing" } ] },

  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique",
    titre: "Logiciel StatGraph", fichier: "statgraph-web.html", type: "outil", icone: "statgraph", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique",
    titre: "Grand défi · Statique graphique", fichier: "defi-statique-eleve.html", type: "activite", icone: "defi", defi: true, en_ligne: true,
    titre_consigne: "Grand défi de fin de séquence",
    consigne: "Regarde l'exemple, puis lance le test (plein écran). Tu peux modifier tes réponses jusqu'à l'envoi de ta copie. Ne quitte pas la page pendant le test." },

  /* ITEC · 2 Statique · Statique analytique (modules de cours) */
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique", groupe_icone: "pfs",
    titre: "Module 1 · Modéliser les actions", fichier: "statique-analytique-module1.html", type: "activite", icone: "forces", en_ligne: true,
    documents: [ { titre: "Cours à compléter (PDF)", url: "terminale-sti2d/docs/Cours-statique-analytique-eleve.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "Module 2 · Liaisons et torseur", fichier: "statique-analytique-module2.html", type: "activite", icone: "pfs", en_ligne: true,
    documents: [ { titre: "TD liaisons et torseurs (PDF)", url: "terminale-sti2d/docs/TD-liaisons-torseurs-eleve.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "Module 3 · Résoudre avec le PFS", fichier: "statique-analytique-module3.html", type: "activite", icone: "pfs", en_ligne: true,
    documents: [ { titre: "TD potence (PDF)", url: "terminale-sti2d/docs/TD-PFS-potence-eleve.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "Test · liaisons et torseur", fichier: "test-positionnement-statique.html", type: "activite", icone: "quiz", seul: true, en_ligne: false },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "TD1 · Échelle de pompier (analytique)", fichier: "td-analytique-echelle.html", type: "td", icone: "echelle", en_ligne: true,
    documents: [ { titre: "Document réponse (PDF)", url: "terminale-sti2d/docs/TD-statique-analytique-document-reponse.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "TD2 · Voiture à l'arrêt", fichier: "td-analytique-voiture.html", type: "td", icone: "voiture", en_ligne: true,
    documents: [ { titre: "Document réponse (PDF)", url: "terminale-sti2d/docs/TD-statique-analytique-document-reponse.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "TD3 · Cadre de vélo", fichier: "td-analytique-velo.html", type: "td", icone: "pfs", en_ligne: true,
    documents: [ { titre: "Document réponse (PDF)", url: "terminale-sti2d/docs/TD-statique-analytique-document-reponse.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "TD4 · Capot d'automobile", fichier: "td-analytique-capot.html", type: "td", icone: "voiture", en_ligne: true,
    documents: [ { titre: "Document réponse (PDF)", url: "terminale-sti2d/docs/TD-statique-analytique-document-reponse.pdf" } ] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Statique analytique",
    titre: "TD5 · Grue d'atelier", fichier: "td-grue-atelier.html", type: "td", icone: "pfs", en_ligne: true,
    titre_consigne: "TD · Grue d'atelier",
    consigne: "Méthode du cours : BAME, vecteurs, PFS, résolution. Vérifie ensuite la plaque constructeur.",
    documents: [{"titre":"Énoncé élève (PDF)","url":"terminale-sti2d/docs/TD-grue-atelier-eleve.pdf"}] },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique", groupe: "Leçon · Statique analytique", groupe_icone: "doc", groupe_style: "lecon",
    titre: "Leçon · Statique analytique", note: "Complétée en classe, au tableau", fichier: "lecon-statique-analytique.html", type: "activite", icone: "doc", en_ligne: true },
  { classe: "terminale-sti2d", onglet: "itec", sequence: "2 · Statique",
    titre: "Grand défi · Statique analytique", fichier: "defi-analytique-eleve.html", type: "activite", icone: "defi", defi: true, en_ligne: true,
    titre_consigne: "Grand défi de fin de séquence",
    consigne: "Regarde l'exemple, puis lance le test (plein écran). Tu peux modifier tes réponses jusqu'à l'envoi de ta copie. Ne quitte pas la page pendant le test." },

  /* ---------------- 1ère IT ---------------- */
  /* Terminale STI2D · Sujets de bac (sujets officiels rendus interactifs) */
  { classe: "terminale-sti2d", onglet: "bac", sequence: "Sujets 2025",
    titre: "Bac 2025 · Ferme éolienne (2I2D + ITEC)", fichier: "bac-ferme-eolienne.html", type: "activite", icone: "o-bac", en_ligne: true,
    titre_consigne: "Sujet de bac 2025 : ferme éolienne",
    consigne: "Partie commune (2 h 30) puis spécialité ITEC (1 h 30). Respecte le temps conseillé de chaque partie. Rédige les calculs complets sur ta copie." },

  { classe: "premiere-it", onglet: "it", sequence: "Projet 1 · Le casque connecté",
    titre: "Séance 1 · Lancement et cahier des charges", fichier: "it-casque-seance1-eleve.html", type: "activite", icone: "casque", en_ligne: true },
  { classe: "premiere-it", onglet: "it", sequence: "Projet 1 · Le casque connecté",
    titre: "Séance 2 · Conception préliminaire du boîtier", fichier: "it-casque-seance2-eleve.html", type: "activite", icone: "casque", en_ligne: true,
    titre_consigne: "Séance 2 : conception préliminaire du boîtier",
    consigne: "3 parties. À la fin de chaque partie, appelle ton professeur : il valide avec toi, puis la partie suivante s'ouvre. Pour finir, exporte ton dossier (PDF) : il servira à la revue de projet." },
  { classe: "premiere-it", onglet: "it", sequence: "Projet 1 · Le casque connecté",
    titre: "Séance 3 · Programmer les clignotants", fichier: "it-casque-seance3-clignotants-eleve.html", type: "activite", icone: "casque", en_ligne: true,
    titre_consigne: "Séance 3 : programmer les clignotants",
    consigne: "Solution 1 (télécommande), puis solution 2 (tête penchée) : algorigramme, puis blocs, puis MakeCode. Le niveau expert s'ouvre à la fin." },
  { classe: "premiere-it", onglet: "it", sequence: "Projet 1 · Le casque connecté",
    titre: "Séance 4 · Revue de projet n°1", fichier: "it-casque-seance3-eleve.html", type: "activite", icone: "casque", en_ligne: true,
    titre_consigne: "Séance 4 : revue de projet n°1",
    consigne: "Rappel de l'assemblage et captures, puis tes attendus (élève A ou B), puis le diaporama. Revue de projet : 5 min + 2 min de questions." },
  /* ETLV */
  { classe: "premiere-it", onglet: "etlv", sequence: "Séance 5",
    titre: "Quiz Lab · Create your quiz, challenge the class", fichier: "quiz-lab.html", type: "activite", icone: "quiz", en_ligne: true },
  { classe: "premiere-it", onglet: "etlv", sequence: "Tâche finale · Youth Energy Summit",
    titre: "Youth Energy Summit · Final task", fichier: "youth-energy-summit.html", type: "activite", en_ligne: true,
    titre_consigne: "Final task: present one renewable technology",
    consigne: "2 min 30 on your own, then questions. Check your topic and your order in Topics." },
  { classe: "premiere-it", onglet: "it", sequence: "Gravure laser",
    titre: "Gravure laser", fichier: "gravure-laser.html", type: "activite", icone: "laser", en_ligne: true },

  /* ---------------- SNT seconde ---------------- */
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "Chapitre · Le Web", fichier: "snt-le-web.html", type: "activite", icone: "web", en_ligne: true },
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "TP 1 · Explorer le Web", fichier: "snt-web-tp1-explorer.html", type: "activite", icone: "web", en_ligne: true },
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "TP 2 · Sécurité et vie privée", fichier: "snt-web-tp2-securite.html", type: "activite", icone: "web", en_ligne: true },
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "TP 3 · Ma page web", fichier: "snt-web-tp3-ma-page.html", type: "activite", icone: "doc", en_ligne: true,
    titre_consigne: "TP 3 : construis ta page web",
    consigne: "Construis une page sur le sujet de ton exposé. Le cahier des charges se coche tout seul. À la fin, télécharge ta page (.html) et ton bilan (PDF)." },
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "Découverte · Le HTML", fichier: "snt-web-decouverte-html.html", type: "activite", icone: "web", en_ligne: true,
    titre_consigne: "Découverte : tes premières lignes de HTML",
    consigne: "Recopie chaque ligne de code et regarde ce qu'elle affiche. 10 lignes, et ta première page est construite." },
  { classe: "snt", sequence: "Thème 2 · Le Web",
    titre: "Tâche finale · Mon site web", fichier: "snt-web-tp3-coder-ma-page.html", type: "activite", icone: "doc", en_ligne: true,
    titre_consigne: "Tâche finale : code ton propre site",
    consigne: "Choisis un sujet que tu adores et code ton site étape par étape, avec tes textes et tes images. À la fin, mets-le en ligne : tu pourras voir les sites de toute la classe." },

  /* ---------------- BTS maintenance ---------------- */
  { classe: "bts-maintenance", sequence: "ETLV · A volumetric pump",
    titre: "A volumetric pump · corrective maintenance", fichier: "pompe-volumetrique-eleve.html", icone: "pompe",
    type: "activite", en_ligne: true },
  { classe: "bts-maintenance", sequence: "ETLV · A volumetric pump",
    titre: "Feuille élève · Gamme de démontage", fichier: "Gamme-demontage-feuille-eleve.pdf", icone: "doc",
    type: "pdf", en_ligne: false },
  { classe: "bts-maintenance", sequence: "ETLV · Chocolate tank",
    titre: "Chocolate tank · choose the temperature sensor", fichier: "cuve-capteur-etlv.html",
    type: "activite", en_ligne: true,
    documents: [ { titre: "Answer sheet (PDF)", url: "https://drive.google.com/file/d/1P5e1uu9zgJTGsFJC-HcyI0HyLpipuBNA/view?usp=sharing" } ] }

];
