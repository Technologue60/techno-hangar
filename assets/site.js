/* Script commun : garde de connexion, en-tête, effets, pages de classe générées depuis catalogue.js.
   Chaque page déclare sur <body> :
     data-racine="./" ou "../"   (chemin vers la racine du site)
     data-page="accueil" | "classe" | "connexion" | "prof" | "voir"
     data-classe="terminale-sti2d" (pages de classe uniquement)              */

(function () {
  /* onglets : sous-parties d'une classe (champ "onglet" du catalogue). Laisser [] si pas d'onglets.
     sequences : ordre d'affichage des séquences (les séquences sans ressource affichent « Bientôt »). */
  var CLASSES = [
    { id: "terminale-sti2d", nom: "Terminale STI2D", court: "Tle STI2D", code: "TLE", det: "2I2D · ITEC", couleur: "--c-sti2d",
      onglets: [
        { id: "revision", nom: "Révision de 1re", icone: "o-revision", sequences: [ "0 · Révision de 1re" ] },
        { id: "2i2d", nom: "2I2D", icone: "o-2i2d", defaut: true,
          sequences: [ "Thème 1 · Comment sécuriser un bâtiment ?", "Thème 2 · Platine vinyle", "Thème 3 · Stade connecté", "Thème 4 · Hôpital", "Thème 5 · Robotique", "Étude de système" ] },
        { id: "itec", nom: "ITEC", icone: "spe-itec", couleur: "--c-itec",
          sequences: [ "1 · Force, couple & torseur", "2 · Statique", "3 · RDM" ] },
        { id: "tp", nom: "TP Étude système", icone: "o-tp",
          sequences: [ "Épreuves pratiques" ] },
        { id: "bac", nom: "Sujets de bac", icone: "o-bac", couleur: "--c-bac",
          sequences: [ "Sujets 2025" ] } ],
      /* Saison (1, 2, 3… dans l'ordre des dates des saisons) de chaque séquence, pour le profil et les badges */
      saisons: { "0 · Révision de 1re": 1, "1 · Force, couple & torseur": 1, "Thème 1 · Comment sécuriser un bâtiment ?": 2,
                 "2 · Statique": 2, "Thème 2 · Platine vinyle": 3, "Thème 3 · Stade connecté": 4,
                 "3 · RDM": 3, "Thème 4 · Hôpital": 4, "Thème 5 · Robotique": 5, "Étude de système": 4, "Épreuves pratiques": 2, "Sujets 2025": 2 } },
    { id: "premiere-it", nom: "1ère IT", court: "1ère IT", code: "1RE", det: "Innovation technologique · ETLV", couleur: "--c-it",
      /* Profil : un seul pass sur l'année, rang ; badges = pass + performance (pas de succès par activité) */
      profil: { annuel: true },
      onglets: [
        { id: "it", nom: "Innovation technologique", icone: "casque", defaut: true,
          sequences: [ "Séquence 1 · Représentation du réel", "Séquence 2 · Support téléphone",
                       "Projet 1 · Le casque connecté", "Projet 2", "Projet final", "Gravure laser" ] },
        { id: "etlv", nom: "ETLV · English", icone: "o-etlv", couleur: "--c-etlv",
          sequences: [ "Séance 1", "Séance 2", "Séance 3", "Séance 4 · Hydropower", "Séance 5", "Tâche finale · Youth Energy Summit" ] } ] },
    { id: "snt", nom: "SNT seconde", court: "SNT", code: "2DE", det: "Sciences numériques", couleur: "--c-snt", onglets: [],
      /* Profil : un seul pass sur l'année (par thème), pas de rang, badges « bientôt disponibles » */
      profil: { annuel: true, rang: false },
      sequences: [ "Séquence 1 · Renseignement & découverte de la SNT", "Thème 0 · Python", "Thème 1 · Les réseaux sociaux",
                   "Thème 2 · Le Web", "Thème 3 · Internet", "Thème 4 · La géolocalisation" ] },
    { id: "bts-maintenance", nom: "BTS maintenance", court: "BTS MS", code: "BTS", det: "MS · ETLV", couleur: "--c-bts", onglets: [] }
  ];
  window.TH_CLASSES = CLASSES;
  /* Spécialités de 2I2D (champ « partie » du catalogue) : toujours la même couleur et le même symbole */
  var SPECIALITES = {
    itec: { nom: "Spécialité ITEC", court: "ITEC", couleur: "--c-itec", icone: "spe-itec" },
    sin: { nom: "Spécialité SIN", court: "SIN", couleur: "--c-sin", icone: "spe-sin" }
  };
  /* Illustrations (traits fins, couleur de la classe). Utilisées par les champs « icone » et « groupe_icone » du catalogue. */
  var I = function (c) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + c + '</svg>'; };
  var FL = function (x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), l = 5;
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + x2 + ' ' + y2 + 'L' + (x2 - l * Math.cos(a - .45)).toFixed(1) + ' ' + (y2 - l * Math.sin(a - .45)).toFixed(1) +
      'M' + x2 + ' ' + y2 + 'L' + (x2 - l * Math.cos(a + .45)).toFixed(1) + ' ' + (y2 - l * Math.sin(a + .45)).toFixed(1) + '"/>'; };
  var ICONES = {
    "o-revision": I('<path d="M38 24a14 14 0 1 1-4.1-9.9"/><path d="M35 6v9h-9"/><path d="M24 17v8l5 3"/>'),
    "o-2i2d": I('<path d="M24 6l16 9v18l-16 9-16-9V15z"/><path d="M8 15l16 9 16-9M24 24v18"/>'),
    "o-bac": I('<path d="M4 18l20-9 20 9-20 9z"/><path d="M12 22v9c0 3 5.5 6 12 6s12-3 12-6v-9"/><path d="M44 18v11"/>'),
    "o-tp": I('<path d="M31 7a9 9 0 0 0-8 12L8 34a3.5 3.5 0 0 0 5 5l15-15a9 9 0 0 0 12-8l-6 6-5-1-1-5z"/>'),
    "o-etlv": I('<path d="M7 9h34v22H23l-9 8v-8H7z"/><text x="24" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">EN</text>'),
    defi: I('<path d="M16 8h16v10a8 8 0 0 1-16 0z"/><path d="M16 11h-5a5 5 0 0 0 5 7M32 11h5a5 5 0 0 1-5 7"/><path d="M24 26v6M17 40h14M19 40l1.5-8h7l1.5 8"/>'),
    "spe-itec": I('<circle cx="24" cy="24" r="5"/><circle cx="24" cy="24" r="11"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4.2 4.2M31.8 31.8L36 36M12 36l4.2-4.2M31.8 16.2L36 12"/>'),
    "spe-sin": I('<rect x="14" y="14" width="20" height="20" rx="3"/><rect x="20" y="20" width="8" height="8" rx="1"/><path d="M19 8v6M24 8v6M29 8v6M19 34v6M24 34v6M29 34v6M8 19h6M8 24h6M8 29h6M34 19h6M34 24h6M34 29h6"/>'),
    forces: I('<rect x="16" y="18" width="16" height="12" rx="2"/>' + FL(4, 24, 15, 24) + FL(24, 6, 24, 17) + FL(33, 31, 43, 41) + '<circle cx="24" cy="24" r="1.4" fill="currentColor"/>'),
    pfs: I('<path d="M6 30h36"/><path d="M24 30l-6 10h12z"/>' + FL(10, 12, 10, 29) + FL(38, 12, 38, 29) + '<path d="M17 18a9 9 0 0 1 14 0" stroke-dasharray="2 3"/>'),
    echelle: I('<path d="M6 40h30"/><rect x="8" y="34" width="22" height="6" rx="1.5"/><path d="M14 34L38 8M19 34L42 11"/><path d="M19 28l5 3M23 24l5 3M27 19l5 3M31 15l5 3"/>'),
    structure: I('<path d="M6 8v34"/><path d="M6 12h30L6 34"/><path d="M6 12l12 10M18 12v10"/><circle cx="36" cy="12" r="1.6" fill="currentColor"/>' + FL(36, 14, 36, 30) + '<path d="M3 8v6M3 30v6" />'),
    moto: I('<circle cx="12" cy="30" r="6"/><circle cx="36" cy="30" r="6"/><path d="M12 30l8-10h8l8 10M20 20l-3-5h-4M28 20l3-6h5"/><path d="M8 42h32M14 42l4-6M34 42l-4-6"/>'),
    voiture: I('<path d="M5 32v-6l5-2 6-8h14l7 8 6 2v6z"/><circle cx="14" cy="33" r="4"/><circle cx="35" cy="33" r="4"/>' + FL(14, 44, 14, 38) + FL(35, 44, 35, 38) + '<circle cx="24" cy="27" r="1.4" fill="currentColor"/>' + FL(24, 28, 24, 36).replace('<path','<path stroke-dasharray="2 2"')),
    statgraph: I('<path d="M8 38l14-26 18 18z" stroke-dasharray="0"/>' + FL(8, 38, 21, 14) + FL(22, 12, 38, 28) + FL(40, 30, 10, 38) + '<circle cx="8" cy="38" r="1.6" fill="currentColor"/>'),
    portail: I('<path d="M6 40V12M42 40V12"/><path d="M6 14h36v20H6z"/><path d="M12 14v20M18 14v20M24 14v20M30 14v20M36 14v20"/><path d="M42 24h3"/>'),
    camera: I('<rect x="10" y="12" width="22" height="16" rx="3"/><circle cx="21" cy="20" r="5"/><path d="M32 17l8-4v14l-8-4"/><path d="M21 28v8M13 40h16"/>'),
    doc: I('<path d="M12 6h17l9 9v27H12z"/><path d="M29 6v9h9M17 24h14M17 30h14M17 36h9"/>'),
    web: I('<circle cx="24" cy="24" r="16"/><path d="M8 24h32M24 8c-6 6-6 26 0 32M24 8c6 6 6 26 0 32"/>'),
    quiz: I('<rect x="8" y="8" width="32" height="32" rx="4"/><path d="M14 18l3 3 5-6M26 18h8M14 30l3 3 5-6M26 30h8"/>'),
    casque: I('<path d="M8 30a16 16 0 0 1 32 0v3H8z"/><path d="M14 22c3-4 7-6 10-6M30 17l4 3M20 30v3M28 30v3"/><circle cx="38" cy="12" r="2.2" fill="currentColor"/><path d="M41.5 8.5a5 5 0 0 1 0 7M44.5 5.5a9 9 0 0 1 0 13"/>'),
    telephone: I('<rect x="17" y="6" width="14" height="24" rx="3"/><path d="M22 26h4"/><path d="M10 42h28M14 42l6-12h8l6 12"/>'),
    laser: I('<rect x="16" y="5" width="16" height="10" rx="2"/><path d="M20 15l2 5h4l2-5"/><path d="M24 20v12" stroke-dasharray="2 2.5"/><path d="M19 37l5-5 5 5"/><path d="M6 41c4-3 8 3 12 0s8 3 12 0 8 3 12 0"/>'),
    pompe: I('<circle cx="22" cy="26" r="11"/><circle cx="22" cy="26" r="4"/><path d="M33 26h9M22 15V6M18 6h8M6 26h5"/>')
  };
  window.TH_ICONES = ICONES;

  var TYPES = { activite: "Activité", td: "TD", pdf: "PDF", video: "Vidéo", lien: "Lien", outil: "Outil" };
  var LOGO = '<svg width="15" height="14" viewBox="4 5 26 24" fill="none" stroke="#ededf0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 27V15L17 7l11 8v12"/><path d="M11.5 27V19h11v8"/><path d="M11.5 23h11"/></svg>';
  window.TH_LOGO = LOGO;

  var body = document.body;
  var racine = body.getAttribute("data-racine") || "./";
  var page = body.getAttribute("data-page") || "";
  /* Pass de progression : false dans config.js = « Prochainement » (aperçu flouté, sans points affichés) */
  window.TH_PASS_ACTIF = !!(window.TH_CONFIG && window.TH_CONFIG.passActif);
  if (!window.TH_PASS_ACTIF) body.classList.add("pass-off");
  var classeCourante = body.getAttribute("data-classe") || "";
  var catalogue = Array.isArray(window.CATALOGUE) ? window.CATALOGUE : [];
  function infosClasse(id) { return CLASSES.filter(function (c) { return c.id === id; })[0]; }
  function couleurVar(id) { var c = infosClasse(id); return c ? "var(" + c.couleur + ")" : "var(--accent)"; }

  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "texte") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    (enfants || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  window.TH_el = el;
  /* Vue prof : un nom d'élève mène à son profil */
  window.TH_lienEleve = function (texte, id) {
    var a = window.TH_ACCES;
    if (!id || !a || a.role !== "prof") return document.createTextNode(texte);
    return el("a", { class: "lien-eleve", href: racine + "profil/index.html?eleve=" + id, title: "Voir le profil", texte: texte });
  };

  function lienRessource(r) {
    if (/^https?:\/\//.test(r.fichier)) return r.fichier;
    return racine + "voir.html?r=" + encodeURIComponent(r.classe + "/" + r.fichier);
  }

  /* ---------- Effets : halo qui suit la souris + petit éclat au clic ---------- */
  function effets() {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".carte"); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cv = el("canvas", { id: "th-fx", "aria-hidden": "true" }); body.appendChild(cv);
    var cx = cv.getContext("2d"), parts = [], dpr = 1, actif = false;
    function taille() { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; }
    window.addEventListener("resize", taille); taille();
    function couleur(t) {
      var c = t && t.closest && t.closest("[data-c]");
      var v = c ? getComputedStyle(document.documentElement).getPropertyValue(c.getAttribute("data-c")).trim() : "";
      return v || "#5b8cff";
    }
    document.addEventListener("pointerdown", function (e) {
      var col = couleur(e.target);
      parts.push({ anneau: true, x: e.clientX, y: e.clientY, r: 2, vie: 1, c: col });
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2 + Math.random() * .5, v = 1.2 + Math.random() * 1.2;
        parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1, c: col });
      }
      if (!actif) { actif = true; requestAnimationFrame(boucle); }
    });
    function boucle() {
      cx.clearRect(0, 0, cv.width, cv.height);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        if (p.anneau) {
          p.r += 1.6; p.vie -= .06;
          cx.globalAlpha = Math.max(0, p.vie) * .45; cx.strokeStyle = p.c; cx.lineWidth = dpr;
          cx.beginPath(); cx.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, 7); cx.stroke();
        } else {
          p.vx *= .9; p.vy *= .9; p.x += p.vx; p.y += p.vy; p.vie -= .05;
          cx.globalAlpha = Math.max(0, p.vie) * .8; cx.fillStyle = p.c;
          cx.beginPath(); cx.arc(p.x * dpr, p.y * dpr, 1.1 * dpr, 0, 7); cx.fill();
        }
        if (p.vie <= 0) parts.splice(i, 1);
      }
      if (parts.length) requestAnimationFrame(boucle); else { actif = false; cx.clearRect(0, 0, cv.width, cv.height); }
    }
  }

  /* ---------- En-tête ---------- */
  /* ---------- Chrono prof : temps avant la prochaine sonnerie ---------- */
  function chronoProf(outils) {
    var box = el("a", { class: "chrono", href: racine + "prof/index.html#edt", title: "Emploi du temps" });
    box.hidden = true; outils.appendChild(box);
    var EDT = null, SON = [];
    function mn(h) { var p = String(h).split(":"); return (+p[0]) * 60 + (+p[1] || 0); }
    function duree(s) {
      s = Math.max(0, Math.round(s));
      if (s >= 3600) return Math.floor(s / 3600) + " h " + String(Math.floor(s % 3600 / 60)).padStart(2, "0");
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
    function hhmm(sec) { var m = Math.round(sec / 60); return Math.floor(m / 60) + "h" + String(m % 60).padStart(2, "0"); }
    function nomCours(c) {
      var k = CLASSES.filter(function (x) { return x.id === c.classe; })[0];
      return [k ? k.court : c.classe, c.libelle].filter(Boolean).join(" · ") || "Cours";
    }
    async function charger() {
      try {
        EDT = await TH.rest("edt?select=jour,debut,fin,classe,libelle,salle&order=debut");
        var r = await TH.rest("edt_reglages?select=sonneries"); SON = (r[0] && r[0].sonneries) || [];
      } catch (e) { EDT = null; }
      maj();
    }
    window.TH_CHRONO_RECHARGER = charger;
    function maj() {
      if (!EDT || !EDT.length) { box.hidden = true; return; }
      var d = new Date(), j = d.getDay() || 7, s = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
      var cours = EDT.filter(function (c) { return c.jour === j; }).map(function (c) { return { c: c, a: mn(c.debut) * 60, b: mn(c.fin) * 60 }; });
      var sons = (SON.length ? SON.map(mn) : [].concat.apply([], cours.map(function (x) { return [x.a / 60, x.b / 60]; })))
        .map(function (x) { return x * 60; }).sort(function (x, y) { return x - y; });
      var en = cours.filter(function (x) { return x.a <= s && s < x.b; })[0];
      var suiv = cours.filter(function (x) { return x.a > s; }).sort(function (x, y) { return x.a - y.a; })[0];
      // prochaine échéance : sonnerie, fin du cours en cours ou début du prochain (cours à horaires décalés)
      var son = sons.concat(en ? [en.b] : [], suiv ? [suiv.a] : []).filter(function (x) { return x > s; }).sort(function (x, y) { return x - y; })[0];
      if (!en && !suiv) { box.hidden = true; return; }
      box.hidden = false;
      var reste = son != null ? son - s : (en ? en.b - s : suiv.a - s);
      box.className = "chrono" + (reste <= 120 ? " ch-urgent" : reste <= 300 ? " ch-bientot" : "") + (en ? " en-cours" : "");
      while (box.firstChild) box.removeChild(box.firstChild);
      box.appendChild(el("span", { class: "chrono-cloche", html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>' }));
      box.appendChild(el("b", { class: "chrono-temps", texte: duree(reste) }));
      var info = en ? nomCours(en.c) + (en.c.salle ? " · " + en.c.salle : "") + " · fin " + hhmm(en.b)
                    : "Prochain : " + nomCours(suiv.c) + " à " + hhmm(suiv.a);
      box.appendChild(el("span", { class: "chrono-info", texte: (son != null && sons.indexOf(son) >= 0 && son !== (en ? en.b : -1) ? "sonnerie " + hhmm(son) + " · " : "") + info }));
      if (en) { var barre = el("i", { class: "chrono-barre" }); barre.style.width = Math.min(100, (s - en.a) / (en.b - en.a) * 100) + "%"; box.appendChild(barre); }
    }
    charger(); setInterval(maj, 1000);
  }

  function changerVue(id) {
    try { if (id) localStorage.setItem("th-apercu", id); else localStorage.removeItem("th-apercu"); sessionStorage.clear(); } catch (e) {}
    location.href = racine + (id ? "index.html" : "prof/index.html");
  }
  function bandeauApercu(acces) {
    var c = infosClasse(acces.classe) || { nom: acces.classe };
    var q = el("button", { class: "btn", type: "button", texte: "Quitter l'aperçu" });
    q.addEventListener("click", function () { changerVue(""); });
    // Choix de l'élève témoin : on voit le site, le pass et les récompenses de cet élève (lecture seule)
    var liste = window.TH_APERCU_LISTE || [], sel = null;
    if (liste.length) {
      sel = el("select", { class: "ap-eleve", "aria-label": "Voir comme" });
      liste.forEach(function (x) { var o = el("option", { value: x.id, texte: x.prenom + " " + (x.nom || "").charAt(0) + "." }); if (x.id === acces.temoin) o.selected = true; sel.appendChild(o); });
      sel.addEventListener("change", function () { try { localStorage.setItem("th-apercu-eleve", sel.value); sessionStorage.clear(); } catch (e) {} location.reload(); });
    }
    document.body.classList.add("en-apercu");
    document.body.insertBefore(el("div", { class: "apercu-bande" }, [
      el("span", {}, [el("b", { texte: "Aperçu élève · " + (c.court || c.nom) }), el("span", { class: "ap-plus", texte: " · rien n'est enregistré" })]),
      sel ? el("label", { class: "ap-comme" }, [el("span", { texte: "Voir comme" }), sel]) : null, q]), document.body.firstChild);
  }
  function construireEntete(acces) {
    var nav = el("nav", { class: "nav", "aria-label": "Classes" });
    var visibles = !acces ? [] : (acces.role === "prof" ? CLASSES
      : CLASSES.filter(function (c) { return acces.role === "collegue" && acces.classes ? acces.classes.indexOf(c.id) >= 0 : c.id === acces.classe; }));
    if (acces && acces.role === "collegue") {
      visibles.forEach(function (c) {
        var a = el("a", { href: racine + c.id + "/index.html", texte: c.court });
        if (c.id === classeCourante) a.className = "actif";
        nav.appendChild(a);
      });
      var sv = el("a", { href: racine + "prof/index.html#suivi", texte: "Suivi des élèves" });
      if (page === "prof") sv.className = "actif";
      nav.appendChild(sv);
      visibles = [];
    }
    visibles.forEach(function (c) {
      var a = el("a", { href: racine + c.id + "/index.html", texte: c.court });
      if (c.id === classeCourante) a.className = "actif";
      nav.appendChild(a);
    });
    if (acces && acces.role === "eleve") {
      var nouveauProfil = window.TH_PASS_ACTIF && ((window.TH_CONFIG && window.TH_CONFIG.passClasses) || []).indexOf(acces.classe) >= 0;
      var mp = el("a", { href: racine + "profil/index.html" + (nouveauProfil ? "" : "#" + (window.TH_PASS_ACTIF ? "pass" : "activites")) }, [document.createTextNode(window.TH_PASS_ACTIF && !nouveauProfil ? "Mon pass" : "Mon profil")]);
      nav.appendChild(mp);
      // Onglet Boutique (ouvre la boutique du profil)
      var bq = nouveauProfil ? el("a", { href: racine + "profil/index.html#boutique", texte: "Boutique" }) : null;
      if (bq) nav.appendChild(bq);
      var majActif = function () {
        var enBq = page === "profil" && location.hash === "#boutique";
        mp.className = page === "profil" && !enBq ? "actif" : "";
        if (bq) bq.className = enBq ? "actif" : "";
      };
      majActif();
      window.addEventListener("hashchange", majActif); window.addEventListener("th-hash", majActif);
    }
    if (acces && acces.role === "prof") {
      var p = el("a", { href: racine + "prof/index.html", texte: "Espace prof" });
      if (page === "prof") p.className = "actif";
      nav.appendChild(p);
    }
    var outils = el("div", { class: "tools" });
    if (acces && (acces.role === "prof" || acces.role === "collegue")) chronoProf(outils);
    // Vue prof / aperçu élève d'une classe (prof seulement)
    if (acces && (acces.role === "prof" || acces.role_reel === "prof")) {
      var vue = el("select", { class: "vue-choix", "aria-label": "Voir le site comme", title: "Voir le site comme un élève" });
      vue.appendChild(el("option", { value: "", texte: "Vue prof" }));
      CLASSES.forEach(function (c) { vue.appendChild(el("option", { value: c.id, texte: "Élève · " + c.court })); });
      vue.value = acces.apercu ? acces.classe : "";
      vue.addEventListener("change", function () { changerVue(vue.value); });
      outils.appendChild(vue);
    }
    if (acces) {
      var nom = ((acces.prenom || "") + " " + (acces.nom || "")).trim() || (acces.role === "prof" ? "Prof" : "");
      var qui = el("span", { class: "qui", style: "--c: " + (acces.role === "prof" ? "var(--accent)" : couleurVar(acces.classe)) },
        [el("i"), el("span", { texte: nom })]);
      outils.appendChild(qui);
      if (acces.role === "eleve" && window.TH_BULLE) window.TH_BULLE(qui, acces);
      var out = el("button", { class: "btn", type: "button", texte: "Déconnexion" });
      out.addEventListener("click", async function () {
        await TH.deconnexion(); location.href = racine + "connexion/index.html";
      });
      outils.appendChild(out);
    }
    var header = el("header", { class: "top" }, [
      el("div", { class: "top-in" }, [
        el("a", { class: "brand", href: racine + "index.html" }, [el("span", { class: "marque", html: LOGO }), document.createTextNode("Techno-Hangar")]),
        nav, outils
      ])
    ]);
    body.insertBefore(header, body.firstChild);
    if (acces && window.TH_HUD) window.TH_HUD(header, acces);
    if (window.TH_AMB) window.TH_AMB.demarrer(acces);
  }

  /* Page d'arrivée : sa classe (élève), la 1re classe ouverte (collègue), sinon le suivi */
  function accueilDe(acces) {
    var c = acces.role === "collegue" && acces.classes ? acces.classes[0] : acces.classe;
    return c ? c + "/index.html" : "prof/index.html#suivi";
  }

  /* ---------- Accueil ---------- */
  function pageAccueil(acces) {
    var grille = document.getElementById("classes");
    var enveloppe = document.getElementById("grille");
    var estEleve = acces.role === "eleve" && infosClasse(acces.classe);
    if (acces.role !== "prof" && !estEleve) { location.replace(racine + accueilDe(acces)); return; }
    if (estEleve) {
      var m = infosClasse(acces.classe);
      if (acces.prenom) document.getElementById("salut").textContent = "Bonjour " + acces.prenom;
      grille.appendChild(el("a", { class: "carte niveau mon-cours", href: racine + m.id + "/index.html",
        style: "--c: var(" + m.couleur + ")", "data-c": m.couleur }, [
        el("div", { class: "haut" }, [el("span", { class: "pastille" }, [el("i"), document.createTextNode(m.code)]), el("span", { class: "fl", texte: "↗" })]),
        el("div", {}, [el("div", { class: "nom", texte: m.nom }), el("div", { class: "det", texte: m.det }),
          el("span", { class: "btn primary", texte: "Ouvrir mes cours" })])
      ]));
      reprendre(grille, acces, m);
    } else {
      enveloppe.classList.add("prof");
      CLASSES.forEach(function (c) {
        grille.appendChild(el("a", { class: "carte niveau", href: racine + c.id + "/index.html",
          style: "--c: var(" + c.couleur + ")", "data-c": c.couleur }, [
          el("div", { class: "haut" }, [el("span", { class: "pastille" }, [el("i"), document.createTextNode(c.code)]), el("span", { class: "fl", texte: "↗" })]),
          el("div", {}, [el("div", { class: "nom", texte: c.nom }), el("div", { class: "det", texte: c.det })])
        ]));
      });
    }
    if (window.TH_QUIZ) window.TH_QUIZ(document.getElementById("quiz"), acces);
    if (window.TH_ACCUEIL_PASS) window.TH_ACCUEIL_PASS(acces);
  }

  /* ---------- Accueil élève : uniquement les objectifs du jour / de la semaine définis par le prof (script 08),
     avec l'avancement de l'élève (Continuer / ✓ Fait) ---------- */
  function aujourdhui() { return new Date().toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" }); }
  function dateFr(d) { return new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, ""); }
  function joursRestants(fin) { return Math.round((new Date(fin + "T12:00:00") - new Date(aujourdhui() + "T12:00:00")) / 864e5); }
  function anneau(pct, fini) {
    var R = 26, L = 2 * Math.PI * R, v = fini ? 100 : Math.max(0, Math.min(100, pct || 0));
    var svg = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="' + R + '" class="mi-a-fond"/>' +
      '<circle cx="32" cy="32" r="' + R + '" class="mi-a-val" style="stroke-dasharray:' + L.toFixed(1) + ';--off:' + (L * (1 - v / 100)).toFixed(1) + ';--l:' + L.toFixed(1) + '"/></svg>';
    return el("span", { class: "mi-anneau" + (fini ? " fini" : ""), html: svg + '<b>' + (fini ? "✓" : Math.round(v) + "<small>%</small>") + "</b>" });
  }
  async function reprendre(zone, acces, m) {
    var res = catalogue.filter(function (r) { return r.classe === m.id && r.fichier && !/^https?:/.test(r.fichier) && r.type !== "lien" && r.type !== "outil"; });
    var trouve = function (id) { return res.filter(function (r) { return r.classe + "/" + r.fichier === id; })[0]; };
    var jour = aujourdhui();
    var r2 = await Promise.all([
      TH.rest("progression?select=ressource,avancement,termine,maj_le&eleve=eq." + TH.session().user.id + "&order=maj_le.desc").catch(function () { return []; }),
      TH.rest("objectifs?select=type,ressource,message,debut,fin&classe=eq." + m.id + "&debut=lte." + jour + "&fin=gte." + jour + "&order=type.asc,cree_le.desc").catch(function (e) { console.warn("Objectifs non chargés (script 08-objectifs.sql installé ?)", e); return []; }),
      TH.rpc("mes_activites").catch(function () { return {}; })
    ]);
    var prog = r2[0] || [], statuts = r2[2] || {};
    var objs = (r2[1] || []).filter(function (o) { return trouve(o.ressource); });
    if (!objs.length) return;   // pas de mission aujourd'hui : rien à afficher
    var progDe = function (id) { return prog.filter(function (p) { return p.ressource === id; })[0]; };
    var M = objs.map(function (o) {
      var r = trouve(o.ressource), p = progDe(o.ressource), st = statuts[o.ressource] || {};
      return { o: o, r: r, p: p, fini: !!(p && p.termine), pct: p ? Math.round(Number(p.avancement) || 0) : 0,
               reste: joursRestants(o.fin), pts: st.gagne != null ? null : (st.points || null) };
    });
    var faites = M.filter(function (x) { return x.fini; }).length;
    var principale = M.filter(function (x) { return !x.fini && x.o.type === "jour"; })[0] || M.filter(function (x) { return !x.fini; })[0] || null;
    function echeance(x) {
      if (x.o.type === "jour" || x.reste <= 0) return "Aujourd'hui";
      return x.reste === 1 ? "Demain" : "Jusqu'au " + dateFr(x.o.fin) + " · " + x.reste + " j";
    }
    function illu(r, cls) { return r.icone && ICONES[r.icone] ? el("span", { class: "illu " + cls, html: ICONES[r.icone] }) : el("span", { class: "illu vide-illu " + cls }); }

    var bloc = el("section", { class: "mission" + (principale ? "" : " toutes-faites"), style: "--c: var(" + m.couleur + ")", "data-c": m.couleur });
    // En-tête : titre + compteur segmenté
    var segs = el("span", { class: "mi-segs", "aria-hidden": "true" }, M.map(function (x) {
      return el("i", { class: x.fini ? "ok" : (x.p ? "cours" : ""), style: x.fini || !x.p ? "" : "--p:" + Math.max(8, x.pct) + "%" });
    }));
    bloc.appendChild(el("div", { class: "mi-tete" }, [
      el("h2", { texte: principale ? (M.length > 1 ? "Tes missions" : "Ta mission") : "Missions accomplies" }),
      el("div", { class: "mi-compte" }, [segs, el("span", { texte: faites + " / " + M.length })])
    ]));
    var corps = el("div", { class: "mi-corps" + (M.length > 1 ? "" : " seule") });
    if (principale) {
      var x = principale;
      corps.appendChild(el("a", { class: "mi-principale" + (x.r.defi ? " defi" : "") + (x.reste <= 0 || x.o.type === "jour" ? " urgent" : ""), href: lienRessource(x.r) }, [
        illu(x.r, "mi-illu"),
        el("div", { class: "mi-txt" }, [
          el("span", { class: "mi-quand", texte: echeance(x) }),
          el("b", { texte: x.r.titre }),
          el("small", { texte: x.o.message || x.r.sequence || "" }),
          x.pts && window.TH_PASS_ACTIF ? el("span", { class: "mi-pts", texte: "+" + x.pts + " pts" }) : null
        ]),
        anneau(x.pct, false),
        el("span", { class: "btn primary mi-go", texte: x.p ? "Continuer" : "C'est parti" })
      ]));
    } else {
      corps.appendChild(el("div", { class: "mi-principale bravo" }, [
        el("span", { class: "mi-bravo-ok", texte: "✓" }),
        el("div", { class: "mi-txt" }, [el("b", { texte: "Tout est fait." }), el("small", { texte: "Tu peux revoir tes activités ou avancer dans tes cours." })]),
        el("a", { class: "btn mi-go", href: racine + m.id + "/index.html", texte: "Mes cours" })
      ]));
    }
    var autres = M.filter(function (y) { return y !== principale; });
    if (autres.length) {
      corps.appendChild(el("div", { class: "mi-autres" }, autres.map(function (y) {
        return el("a", { class: "mi-tuile" + (y.fini ? " fini" : "") + (!y.fini && y.reste <= 1 ? " urgent" : ""), href: lienRessource(y.r) }, [
          illu(y.r, "mi-t-illu"),
          el("span", { class: "mi-t-txt" }, [el("b", { texte: y.r.titre }),
            el("small", { texte: y.fini ? "Fait" : echeance(y) })]),
          y.fini ? el("span", { class: "mi-t-ok", texte: "✓" }) : anneau(y.pct, false)
        ]);
      })));
    }
    bloc.appendChild(corps);
    var grille = document.getElementById("grille");
    grille.parentNode.insertBefore(bloc, grille);
  }

  /* ---------- Page de classe ---------- */
  async function pageClasse(acces) {
    var permis = acces.role === "collegue" && acces.classes ? acces.classes.indexOf(classeCourante) >= 0 : acces.classe === classeCourante;
    if (acces.role !== "prof" && !permis) { location.replace(racine + accueilDe(acces)); return; }
    var infos = infosClasse(classeCourante) || { nom: "", onglets: [], couleur: "--accent" };
    document.title = infos.nom + " · Techno-Hangar";
    var main = document.querySelector("main");
    main.style.setProperty("--c", "var(" + infos.couleur + ")");
    main.setAttribute("data-c", infos.couleur);
    var titre = document.getElementById("titre");
    titre.textContent = infos.nom;
    if (window.TH_FX && !TH_FX.calme) TH_FX.split(titre, infos.nom, 80);
    titre.parentNode.insertBefore(el("div", { class: "fil" }, [
      el("a", { href: racine + "index.html", texte: "Techno-Hangar" }), el("b", { texte: " / " }), document.createTextNode(infos.nom)]), titre);
    var bloc = el("div", { class: "classe-titre" }, [el("span", { class: "pastille" }, [el("i")])]);
    titre.parentNode.insertBefore(bloc, titre); bloc.appendChild(titre);

    var zone = document.getElementById("sequences");
    var barre = document.getElementById("onglets");
    var liste = catalogue.filter(function (r) { return r.classe === classeCourante; });
    var onglets = infos.onglets || [];
    var collegue = acces.role === "collegue";
    if (collegue) {
      liste = liste.filter(function (r) { return TH.autorise(acces, r.classe + "/" + r.fichier); });
      onglets = onglets.filter(function (o) { return liste.some(function (r) { return r.onglet === o.id; }); })
                       .map(function (o) { return Object.assign({}, o, { sequences: [], defaut: false }); });
    }
    var actif = null, progression = {}, statuts = {}, missions = {};

    function ongletDepuisHash() {
      var h = (location.hash || "").replace("#", "");
      if (onglets.some(function (o) { return o.id === h; })) return h;
      var d = onglets.filter(function (o) { return o.defaut; })[0] || onglets[0];
      return d ? d.id : null;
    }
    function dessinerOnglets() {
      barre.innerHTML = "";
      if (!onglets.length) { barre.style.display = "none"; zone.style.marginTop = "2.4rem"; return; }
      onglets.forEach(function (o) {
        var n = liste.filter(function (r) { return r.onglet === o.id; }).length;
        var b = el("button", { type: "button", class: "onglet" + (o.id === actif ? " actif" : ""),
          style: o.couleur ? "--oc: var(" + o.couleur + ")" : null,
          role: "tab", "aria-selected": o.id === actif ? "true" : "false" });
        if (o.icone && ICONES[o.icone]) { var ic = el("span", { class: "onglet-ic" }); ic.innerHTML = ICONES[o.icone]; b.appendChild(ic); }
        b.appendChild(el("span", { texte: o.nom }));
        if (n) b.appendChild(el("span", { class: "onglet-n", texte: n }));
        b.addEventListener("click", function () {
          actif = o.id;
          try { history.replaceState(null, "", "#" + o.id); } catch (e) { location.hash = o.id; }
          dessinerOnglets(); afficher();
        });
        barre.appendChild(b);
      });
    }
    /* Statut de l'activité (script Supabase 03) : points à gagner, gagnés, révision, fermée */
    function statutRessource(r) {
      var s = statuts[r.classe + "/" + r.fichier];
      if (!s) return null;
      var puces = [];
      if (s.statut === "ferme") puces.push(el("span", { class: "pa-statut ferme", texte: "🔒 Fermée" + (s.ouvre_le && new Date(s.ouvre_le) > new Date() ? " · ouvre le " + new Date(s.ouvre_le).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "") }));
      else if (s.statut === "revision") puces.push(el("span", { class: "pa-statut", texte: "Révision · sans points" }));
      if (s.gagne != null && window.TH_PASS_ACTIF) puces.push(el("span", { class: "pa-statut gagne", texte: "✓ +" + s.gagne + " pts" }));
      else if (s.type !== "activite" && s.type !== "defi" && s.statut === "ouvert") puces.push(el("span", { class: "pa-statut", texte: "Entraînement" }));
      return puces.length ? el("div", { class: "res-statut" }, puces) : null;
    }
    function etatRessource(r) {
      var p = progression[r.classe + "/" + r.fichier];
      if (!p) return null;
      if (p.termine) {
        var t = p.score != null ? String(p.score).replace(".", ",") + " / 20" : "Terminé";
        return el("span", { class: "prog ok" }, [el("span", { class: "barre" }, [el("i", { style: "width:100%" })]), document.createTextNode(t)]);
      }
      var a = p.avancement != null ? Math.round(p.avancement) : null;
      return el("span", { class: "prog" }, [el("span", { class: "barre" }, [el("i", { style: "width:" + (a == null ? 8 : a) + "%" })]),
        document.createTextNode(a == null ? "Commencé" : a + " %")]);
    }
    function afficher() {
      zone.innerHTML = "";
      setTimeout(function () { if (window.TH_FX) TH_FX.entree(zone); }, 0);
      var vis = liste.filter(function (r) { return !actif || r.onglet === actif; });
      var og = onglets.filter(function (o) { return o.id === actif; })[0];
      if (og && og.couleur) zone.style.setProperty("--c", "var(" + og.couleur + ")"); else zone.style.removeProperty("--c");
      var ordre = collegue ? [] : ((og ? og.sequences : infos.sequences) || []).slice(), groupes = {};
      ordre.forEach(function (s) { groupes[s] = []; });
      vis.forEach(function (r) {
        if (!groupes[r.sequence]) { groupes[r.sequence] = []; ordre.push(r.sequence); }
        groupes[r.sequence].push(r);
      });
      if (!ordre.length) { zone.appendChild(el("div", { class: "vide", texte: "Les ressources arrivent bientôt." })); return; }
      function carteRessource(r) {
        var dispo = r.en_ligne && r.fichier;
        if (r.type === "outil") {
          var contenu = [
            r.icone && ICONES[r.icone] ? el("span", { class: "illu grande", html: ICONES[r.icone] }) : el("span", { class: "illu grande vide-illu" }),
            el("span", { class: "g-txt" }, [el("span", { class: "g-titre", texte: r.titre }),
              el("span", { class: "g-sous", texte: dispo ? (r.note || "Outil · s'ouvre directement") : "Bientôt disponible" })]),
            el("span", { class: "chevron", "aria-hidden": "true", texte: dispo ? "↗" : "" })
          ];
          return dispo
            ? el("a", { class: "carte outil", href: lienRessource(r), "data-c": infos.couleur }, contenu)
            : el("div", { class: "carte outil off" }, contenu);
        }
        var etat = dispo ? etatRessource(r) : null;
        /* Carte réduite : activité terminée → une ligne ; commencée → barre d'avancement large */
        var pr = dispo ? progression[r.classe + "/" + r.fichier] : null;
        if (pr && pr.termine && !r.defi) {
          var stF = statutRessource(r), gainF = stF && stF.querySelector(".gagne");
          var noteF = pr.score != null ? String(pr.score).replace(".", ",") + " / 20" : "Terminé";
          return el("a", { class: "carte res fini", href: lienRessource(r), "data-c": infos.couleur, title: r.titre }, [
            el("span", { class: "fini-ok", "aria-hidden": "true", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' }),
            el("span", { class: "fini-titre", texte: r.titre }),
            el("span", { class: "fini-note", texte: gainF ? noteF + " · " + gainF.textContent.replace("✓ ", "") : noteF }),
            el("span", { class: "fini-revoir", texte: "Revoir" })
          ]);
        }
        if (pr && !pr.termine && !r.defi) {
          var a = pr.avancement != null ? Math.round(pr.avancement) : null;
          etat = el("span", { class: "prog large" }, [el("span", { class: "barre" }, [el("i", { style: "width:" + Math.max(4, a == null ? 8 : a) + "%" })]),
            el("b", { texte: a == null ? "Commencé" : a + " %" })]);
        }
        var bas = el("div", { class: "bas" }, [
          etat || el("span", { class: "badge", texte: r.defi ? "Grand défi" : (TYPES[r.type] || r.type) }),
          dispo ? el("span", { class: "btn" + (etat && !etat.classList.contains("ok") ? " primary" : ""),
                   texte: etat ? (etat.classList.contains("ok") ? "Revoir" : "Reprendre") : "Ouvrir" })
                : el("span", { class: "bientot", texte: "Bientôt" })
        ]);
        var haut = el("div", { class: "res-haut" }, [
          r.icone && ICONES[r.icone] ? el("span", { class: "illu", html: ICONES[r.icone] }) : null,
          el("h3", { texte: r.titre })]);
        if (r.defi) haut = el("div", {}, [el("span", { class: "defi-badge", texte: "Défi de fin de séquence" }), haut]);
        var stat = dispo ? statutRessource(r) : null;
        if (stat) haut = el("div", {}, [haut, stat]);
        var docs = null;
        if (r.documents && r.documents.length) {
          docs = el("div", { class: "docs-carte" });
          r.documents.forEach(function (d) {
            docs.appendChild(el("a", { class: "doc-lien", href: d.url, target: "_blank", rel: "noopener", texte: "📎 " + d.titre }));
          });
        }
        var cDefi = (r.defi ? " defi" : "") + (pr && !pr.termine && !r.defi ? " en-cours" : "");
        if (!dispo) return el("div", { class: "carte res off" + cDefi + (docs ? " avec-docs" : "") }, [haut, docs, bas]);
        if (!docs) return el("a", { class: "carte res" + cDefi, href: lienRessource(r), "data-c": infos.couleur }, [haut, bas]);
        // Carte avec documents : liens séparés (pas de lien dans un lien)
        var carte = el("div", { class: "carte res cliquable" + cDefi, "data-c": infos.couleur, role: "link", tabindex: "0" }, [haut, docs, bas]);
        var aller = function () { location.href = lienRessource(r); };
        carte.addEventListener("click", function (e) { if (!e.target.closest(".doc-lien")) aller(); });
        carte.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.target.closest(".doc-lien")) aller(); });
        return carte;
      }
      // Blocs fermés par défaut ; ouverts s'ils contiennent une mission ou une activité commencée.
      // Ce que l'élève ouvre / ferme lui-même est gardé pour la visite (onglet du navigateur).
      function ouvertsLire() { try { return JSON.parse(sessionStorage.getItem("th-groupes-v2") || "{}"); } catch (e) { return {}; } }
      function ouvertsEcrire(o) { try { sessionStorage.setItem("th-groupes-v2", JSON.stringify(o)); } catch (e) {} }
      var aVenir = [];
      ordre.forEach(function (s) {
        if (!groupes[s].length) { aVenir.push(s); return; }   // séquences vides : regroupées en bas
        var grille = el("div", { class: "ressources" });
        var bloc = el("div", { class: "seq-contenu" });
        var vus = {};
        var morceau = null;
        var spe = groupes[s].filter(function (r) { return SPECIALITES[r.partie]; });
        groupes[s].forEach(function (r) {
          if (SPECIALITES[r.partie]) return; // les spécialités sont affichées en dessous de la partie commune
          if (r.apres) return; // affichée sous un bloc de spécialité (champ « apres »)
          if (!r.groupe) {
            if (r.type === "outil") { morceau = null; bloc.appendChild(carteRessource(r)); return; }
            if (!morceau) { morceau = el("div", { class: "ressources" }); bloc.appendChild(morceau); }
            var c1 = carteRessource(r); if (r.seul) c1.classList.add("seule"); morceau.appendChild(c1); return;
          }
          morceau = null;
          if (vus[r.groupe]) return;
          vus[r.groupe] = true;
          var membres = groupes[s].filter(function (x) { return x.groupe === r.groupe; });
          var reels = membres.filter(function (x) { return x.fichier; });
          var dispo = reels.filter(function (x) { return x.en_ligne; }).length;
          var cle = classeCourante + "|" + s + "|" + r.groupe, ouverts = ouvertsLire();
          var icone = catalogue.filter(function (x) { return x.classe === classeCourante && x.groupe === r.groupe && x.groupe_icone; })
            .map(function (x) { return x.groupe_icone; })[0];
          var styleG = membres.map(function (x) { return x.groupe_style; }).filter(Boolean)[0];
          var d = el("details", { class: "groupe" + (styleG ? " g-" + styleG : ""), "data-c": infos.couleur });
          var aMission = reels.some(function (x) { return missions[x.classe + "/" + x.fichier]; });
          var enCours = reels.some(function (x) { var q = progression[x.classe + "/" + x.fichier]; return q && !q.termine; });
          var choix = ouverts[cle];
          if (choix === 1 || (choix !== 0 && (aMission || enCours))) d.setAttribute("open", "");
          var sous = reels.length ? (reels.length + " ressource" + (reels.length > 1 ? "s" : "") + (dispo < reels.length ? " · " + dispo + " en ligne" : "")) : "Bientôt disponible";
          var suivis = reels.filter(function (x) { return x.en_ligne && x.type !== "pdf"; });
          var faits = suivis.filter(function (x) { var q = progression[x.classe + "/" + x.fichier]; return q && q.termine; }).length;
          var commences = suivis.filter(function (x) { var q = progression[x.classe + "/" + x.fichier]; return q && !q.termine; }).length;
          if (faits || commences) sous = faits + " / " + suivis.length + " terminée" + (faits > 1 ? "s" : "") + (commences ? " · " + commences + " en cours" : "");
          var avanceG = (faits || commences) && suivis.length ? el("span", { class: "g-avance" + (faits === suivis.length ? " complet" : "") }, [el("i", { style: "width:" + Math.round(faits / suivis.length * 100) + "%" })]) : null;
          d.appendChild(el("summary", {}, [
            icone && ICONES[icone] ? el("span", { class: "illu grande", html: ICONES[icone] }) : el("span", { class: "illu grande vide-illu" }),
            el("span", { class: "g-txt" }, [el("span", { class: "g-titre" }, [document.createTextNode(r.groupe),
              aMission ? el("span", { class: "g-mission", texte: "Mission" }) : null]), el("span", { class: "g-sous", texte: sous }), avanceG]),
            el("span", { class: "chevron", "aria-hidden": "true", texte: "›" })
          ]));
          var g = el("div", { class: "ressources g-corps" });
          if (!reels.length) g.appendChild(el("div", { class: "a-venir", texte: "Bientôt disponible" }));
          reels.forEach(function (x) { var c = carteRessource(x); if (x.seul) c.classList.add("seule"); if (styleG) c.classList.add("carte-" + styleG); g.appendChild(c); });
          d.appendChild(g);
          d.addEventListener("toggle", function () { var o = ouvertsLire(); o[cle] = d.open ? 1 : 0; ouvertsEcrire(o); });
          bloc.appendChild(d);
        });
        if (spe.length) {
          var zs = el("div", { class: "specialites" }, [el("div", { class: "spe-titre", texte: "Spécialités · après la partie commune" })]);
          Object.keys(SPECIALITES).forEach(function (k) {
            var items = spe.filter(function (r) { return r.partie === k; });
            if (!items.length) return;
            var S = SPECIALITES[k];
            var gr = el("div", { class: "ressources" });
            items.forEach(function (r) {
              var c = carteRessource(Object.assign({}, r, { icone: S.icone, titre: r.titre.replace(/^(Spécialité|Partie)\s+(ITEC|SIN)\s*·\s*/i, "") }));
              c.classList.add("spe-carte");
              c.style.setProperty("--c", "var(" + S.couleur + ")");
              if (c.hasAttribute("data-c")) c.setAttribute("data-c", S.couleur);
              gr.appendChild(c);
            });
            zs.appendChild(el("div", { class: "spe-bloc", style: "--c: var(" + S.couleur + ")" }, [
              el("span", { class: "spe-puce" }, [el("span", { class: "spe-ico", html: ICONES[S.icone] }), document.createTextNode(S.nom)]), gr]));
            groupes[s].filter(function (r) { return r.apres === k; }).forEach(function (r) {
              var cl = carteRessource(Object.assign({}, r, { type: "outil" }));
              cl.classList.add("apres-spe");
              if (/^https?:/.test(r.fichier)) { cl.setAttribute("target", "_blank"); cl.setAttribute("rel", "noopener"); }
              zs.appendChild(cl);
            });
          });
          bloc.appendChild(zs);
        }
        if (grille.childNodes.length) bloc.insertBefore(grille, bloc.firstChild);
        zone.appendChild(el("section", { class: "sequence" }, [ el("h2", { texte: s }), bloc ]));
      });
      if (aVenir.length) zone.appendChild(el("div", { class: "seq-a-venir" }, [el("span", { texte: "À venir" })].concat(
        aVenir.map(function (s) { return el("span", { class: "seq-a-venir-nom", texte: s }); }))));
      if (!zone.querySelector(".sequence")) zone.insertBefore(el("div", { class: "vide", texte: "Les ressources arrivent bientôt." }), zone.firstChild);
    }
    actif = ongletDepuisHash();
    window.addEventListener("hashchange", function () { actif = ongletDepuisHash(); dessinerOnglets(); afficher(); });
    dessinerOnglets(); afficher();

    // Progression de l'élève et statut des activités : chargés en parallèle, un seul affichage
    var s = TH.session(), CLE_C = "th-classe-" + classeCourante;
    try { var cc = JSON.parse(sessionStorage.getItem(CLE_C) || "null"); if (cc) { (cc[0] || []).forEach(function (l) { progression[l.ressource] = l; }); statuts = cc[1] || {}; (cc[2] || []).forEach(function (o) { missions[o.ressource] = 1; }); afficher(); } } catch (e) {}
    var jourC = aujourdhui();
    var r = await Promise.all([
      acces.role === "eleve" ? TH.rest("progression?select=ressource,avancement,score,termine&eleve=eq." + s.user.id).catch(function () { return []; }) : [],
      acces.role === "eleve" || acces.role === "prof" ? TH.rpc("mes_activites").catch(function () { return {}; }) : {},
      acces.role === "eleve" ? TH.rest("objectifs?select=ressource&classe=eq." + classeCourante + "&debut=lte." + jourC + "&fin=gte." + jourC).catch(function () { return []; }) : []
    ]);
    progression = {}; (r[0] || []).forEach(function (l) { progression[l.ressource] = l; });
    statuts = r[1] || {};
    missions = {}; (r[2] || []).forEach(function (o) { missions[o.ressource] = 1; });
    afficher();
    try { sessionStorage.setItem(CLE_C, JSON.stringify(r)); } catch (e) {}
  }

  /* ---------- Démarrage ---------- */
  async function demarrer() {
    effets();
    if (page === "connexion") { document.documentElement.classList.add("th-ok"); return; }
    var acces = await TH.garde(racine);
    var pc = (window.TH_CONFIG && window.TH_CONFIG.passClasses) || [];
    if (acces && !window.TH_PASS_ACTIF && ((acces.role === "eleve" && pc.indexOf(acces.classe) >= 0) || (acces.role === "prof" && pc.length))) {
      window.TH_PASS_ACTIF = true; body.classList.remove("pass-off");
    }
    construireEntete(acces);
    if (acces && acces.apercu) bandeauApercu(acces);
    if (!acces) return;
    window.TH_ACCES = acces;
    if (page === "accueil") pageAccueil(acces);
    if (page === "classe") pageClasse(acces);
    if (page === "prof") {
      if (acces.role !== "prof" && acces.role !== "collegue") { location.replace(racine + "index.html"); return; }
      if (window.TH_PROF) window.TH_PROF(acces);
    }
    if (page === "profil" && window.TH_PAGE_PROFIL) window.TH_PAGE_PROFIL(acces);
    if (window.TH_PRESENCE && acces.role === "eleve" && page !== "voir") window.TH_PRESENCE.demarrer(acces);
    if (page === "voir" && window.TH_VOIR) window.TH_VOIR(acces);
  }
  demarrer();
})();
