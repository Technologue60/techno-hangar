/* pass.js · Pass de progression, profil, classement de la question du jour, élèves en ligne.
   Tout est calculé par le serveur (scripts Supabase 03 et 04) : la page ne fait qu'afficher.
   Si les scripts ne sont pas installés, les blocs restent masqués. */
(function () {
  var RARETES = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire", holo: "Holo" };
  var SOURCES = { activite: "Activité", entrainement: "Entraînement", jeu: "Jeu", prof: "Bonus du prof", avancement: "Provisoire" };
  var CALME = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el() { return window.TH_el.apply(null, arguments); }
  function racine() { return document.body.getAttribute("data-racine") || "./"; }
  function absent(e) { return e && (e.status === 404 || e.code === "PGRST202" || /could not find|not find the function/i.test(e.message || "")); }
  function nb(n) { return Math.round(Number(n) || 0).toLocaleString("fr-FR"); }
  function dateCourte(d) { return new Date(d + (String(d).length === 10 ? "T12:00:00" : "")).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(/\.$/, ""); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function titreRessource(id) {
    var r = (window.CATALOGUE || []).filter(function (x) { return x.classe + "/" + x.fichier === id; })[0];
    return r ? r.titre : (id || "").split("/").pop();
  }
  /* ---------- TEST : avatars cubiques. Mettre false pour revenir aux images d'avant (rien n'est changé en base). ---------- */
  var CUBIQUES = true;
  var CUBE = { "apprenti-mecano": ["eco-concepteur", "Éco-concepteur"], electricienne: ["technicienne-energie", "Technicienne énergie"],
    "petit-robot": ["technicien-de-maintenance", "Technicien de maintenance"], soudeuse: ["eleve"], chevalier: ["chevalier-d-engrenages"],
    forgeron: ["forgeron-du-futur"], golem: ["robot-de-combat", "Robot de combat"], magicienne: ["magicienne-de-l-electricite"], "pilote-drone": ["pilote-de-drone"],
    "pilote-meca": ["specialiste-plasma", "Spécialiste plasma"], samourai: ["ninja", "Ninja"], dragon: ["dragon-mecanique"], ia: ["ia-souveraine"], phenix: ["phenix-a-reacteurs"], colosse: ["colosse-de-lave"],
    titan: ["roi", "Roi"], gardien: ["gardien-du-hangar"], spectre: ["spectre-quantique"] };
  var COURT = { "terminale-sti2d": "STI2D", "premiere-it": "1ère IT", snt: "SNT", "bts-maintenance": "BTS" };
  function cubiser(o) {
    if (!o || typeof o !== "object") return o;
    if (Array.isArray(o)) { o.forEach(cubiser); return o; }
    if (Array.isArray(o.paliers_jeton)) { var mj = window.TH_JETONS_PALIER = window.TH_JETONS_PALIER || {}; o.paliers_jeton.forEach(function (x) { mj[x.saison + "-" + x.rang] = x.jetons || 1; }); }
    var m = typeof o.image === "string" && /assets\/avatars(-cubiques)?\/([a-z0-9-]+)\.png(\?.*)?$/.exec(o.image);
    if (m) {
      var c = m[1] ? [m[2]] : (CUBE[m[2]] || [m[2]]), cl = (window.TH_ACCES && window.TH_ACCES.classe) || "terminale-sti2d";
      if (!COURT[cl]) cl = "terminale-sti2d";
      o.cube = c[0];
      if (c[0] === "eleve") { o.image = "assets/avatars-cubiques/eleve-" + cl + ".png?v=47"; o.nom = "Élève de " + COURT[cl]; }
      else { o.image = "assets/avatars-cubiques/" + c[0] + ".png?v=47"; if (c[1]) o.nom = c[1]; }
    }
    for (var k in o) if (o[k] && typeof o[k] === "object") cubiser(o[k]);
    return o;
  }
  if (CUBIQUES && window.TH && TH.rpc && !TH.rpc.cube) {
    var rpc0 = TH.rpc, rest0 = TH.rest;
    TH.rpc = function () { return rpc0.apply(TH, arguments).then(cubiser); }; TH.rpc.cube = true;
    if (rest0) TH.rest = function (ch, op) { var p = rest0.apply(TH, arguments); return (!op || !op.method || op.method === "GET") ? p.then(cubiser) : p; };
  }
  function avatar3D(v, av, classe) {
    import(new URL(racine() + "assets/avatars-cubiques/avatars.js?v=55", location.href).href).then(function (M) {
      var a = M.AVATARS.filter(function (x) { return x.id === av.cube; })[0]; if (!a) { v.remove(); return; }
      M.vue(v, { distance: 14.5, libre: true, axe: true, tete: true, bascule: function (t) { v.title = t ? "Clique pour le voir en entier" : "Clique pour revenir à la tête"; } }).montrer(a.spec({ genre: "garcon", classe: COURT[classe] ? classe : "terminale-sti2d" }), a.rarete);
    }).catch(function () { v.remove(); });
  }
  var PAGE_BQ = function () { return document.body.getAttribute("data-page") === "boutique"; };
  var lienProfil = function (onglet, eleve) {
    if (onglet === "boutique" && !eleve) return racine() + "boutique/index.html";
    return racine() + "profil/index.html" + (eleve ? "?eleve=" + eleve : "") + (onglet ? "#" + onglet : "");
  };

  /* ---------- Animations ---------- */
  // Compteur qui défile jusqu'à sa valeur (depuis la dernière valeur vue si une clé est donnée)
  function compteur(n, valeur, cle) {
    valeur = Math.round(Number(valeur) || 0);
    var depart = cle ? Number(lsGet("th-vu-" + cle) || 0) : 0;
    if (cle) lsSet("th-vu-" + cle, valeur);
    if (CALME || depart === valeur) { n.textContent = nb(valeur); return n; }
    if (depart > valeur) depart = 0;
    var t0 = null, duree = Math.min(1600, 500 + Math.abs(valeur - depart) * 3);
    function pas(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / duree), e = 1 - Math.pow(1 - k, 3);
      n.textContent = nb(depart + (valeur - depart) * e);
      if (k < 1) requestAnimationFrame(pas);
    }
    n.textContent = nb(depart);
    setTimeout(function () { requestAnimationFrame(pas); }, 250);
    if (cle && valeur > depart && depart > 0) n.classList.add("pa-gain");
    return n;
  }
  // Barre qui se remplit
  function remplir(i, pct) {
    if (CALME) { i.style.width = pct + "%"; return; }
    i.style.width = "0%";
    requestAnimationFrame(function () { setTimeout(function () { i.style.width = pct + "%"; }, 120); });
  }
  // Apparition en cascade des enfants
  function cascade(zone) {
    if (CALME) return;
    [].slice.call(zone.children).forEach(function (c, k) { c.classList.add("pa-apparait"); c.style.setProperty("--d", (k * 60) + "ms"); });
  }
  function confettis(cible) {
    if (CALME) return;
    var r = (cible || document.body).getBoundingClientRect(), cols = ["#5b8cff", "#2fd39a", "#b07cff", "#f5b74a", "#ff9a3d"];
    for (var k = 0; k < 40; k++) {
      var c = el("i", { class: "pa-confetti" });
      c.style.left = (r.left + r.width / 2) + "px"; c.style.top = (r.top + Math.min(r.height, 120) / 2) + "px";
      c.style.background = cols[k % cols.length];
      c.style.setProperty("--x", (Math.random() * 360 - 180) + "px"); c.style.setProperty("--y", (Math.random() * -220 - 40) + "px");
      c.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      document.body.appendChild(c);
      setTimeout(function (x) { return function () { x.remove(); }; }(c), 1400);
    }
  }

  /* ---------- Avatar : image si le prof en a mis une, sinon symbole sur un rond de couleur ---------- */
  function avatar(a, taille, prenom) {
    taille = taille || 40;
    var n = el("span", { class: "pa-avatar" + (a && a.rarete ? " r-" + a.rarete : ""), style: "--t:" + taille + "px;--ac:" + ((a && a.couleur) || "#2e2e36") });
    if (a && a.image) n.appendChild(el("img", { src: racine() + a.image.replace(/^\//, ""), alt: "" }));
    else n.textContent = (a && a.symbole) || (prenom ? prenom.charAt(0).toUpperCase() : "?");
    return n;
  }
  function puceRarete(r) { return el("span", { class: "pa-rar r-" + r, texte: RARETES[r] || r }); }

  /* ---------- Données ---------- */
  var caches = {};
  function charger(eleve, force) {
    var k = eleve || "moi";
    if (caches[k] && !force) return caches[k];
    caches[k] = TH.rpc("mon_pass", eleve ? { p_eleve: eleve } : {}).then(function (p) {
      if (!eleve) try { sessionStorage.setItem("th-pass", JSON.stringify(p)); } catch (e) {}
      return p;
    }).catch(function (e) { caches[k] = null; throw e; });
    return caches[k];
  }
  function passEnCache() { try { return JSON.parse(sessionStorage.getItem("th-pass") || "null"); } catch (e) { return null; } }
  function trouver(p, id) { return (p.recompenses || []).filter(function (r) { return r.id === id; })[0]; }
  function saisonCourante(p) { return (p.saisons || []).filter(function (s) { return s.id === p.courante; })[0]; }

  /* ---------- Emblèmes de rang, jeton (partagés : profil + barre du haut) ---------- */
    var NOMS_RANGS = ["Apprenti", "Technicien", "Ingénieur", "Expert"];
    var METAUX = [
      { c: "#a99cff", a: "#c9c4d6", b: "#6b6478", d: "#2c2834", s: "#e9e6f0", sym: "bloc" },
      { c: "#ff6fa8", a: "#ffb38a", b: "#d2553a", d: "#5e1d16", s: "#ffe0cc", sym: "cle" },
      { c: "#5fd3ff", a: "#dfe8ff", b: "#5b6fd6", d: "#1c2160", s: "#e8f2ff", sym: "engr", ailes: true },
      { c: "#f5b74a", a: "#ffe3a0", b: "#e58a1f", d: "#6a2a07", s: "#fff3d6", sym: "etoile", ailes: true, couronne: true }
    ];
    var SYMB = {
      bloc: '<rect x="40" y="38" width="9" height="9" rx="1.5"/><rect x="51" y="38" width="9" height="9" rx="1.5"/><rect x="40" y="49" width="9" height="9" rx="1.5"/><rect x="51" y="49" width="9" height="5" rx="1.5"/>',
      cle: '<path d="M43 40a7 7 0 1 0 6 11l9 9 4-4-9-9a7 7 0 0 0-10-7zm2 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
      engr: '<path d="M50 36l3 4 5-1 1 5 4 3-3 4 3 4-4 3-1 5-5-1-3 4-3-4-5 1-1-5-4-3 3-4-3-4 4-3 1-5 5 1z"/><circle cx="50" cy="48" r="4.5" fill="#0b0f14"/>',
      etoile: '<path d="M50 34l4.5 9.5 10.5 1.2-7.8 7.2 2.1 10.4L50 57l-9.3 5.3 2.1-10.4-7.8-7.2 10.5-1.2z"/>'
    };
    var nEmb = 0;
    function embleme(i, gris) {
      var m = METAUX[i] || METAUX[0], id = "em" + (++nEmb);
      var ailes = m.ailes ? '<path d="M18 44 C6 38 2 26 4 16 C10 24 16 26 22 28 Z" fill="url(#' + id + 'w)" stroke="' + m.d + '" stroke-width="1.2"/><path d="M82 44 C94 38 98 26 96 16 C90 24 84 26 78 28 Z" fill="url(#' + id + 'w)" stroke="' + m.d + '" stroke-width="1.2"/><path d="M16 54 C6 50 3 42 4 34 C9 40 14 42 21 43 Z" fill="url(#' + id + 'w)" stroke="' + m.d + '" stroke-width="1.2" opacity=".9"/><path d="M84 54 C94 50 97 42 96 34 C91 40 86 42 79 43 Z" fill="url(#' + id + 'w)" stroke="' + m.d + '" stroke-width="1.2" opacity=".9"/>' : "";
      var cour = m.couronne ? '<path d="M36 12 L42 4 L50 11 L58 4 L64 12 Z" fill="url(#' + id + 'm)" stroke="' + m.d + '" stroke-width="1.2"/>' : "";
      var s = el("span", { class: "ps-emb" + (gris ? " gris" : "") });
      s.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs>' +
        '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m.a + '"/><stop offset=".45" stop-color="' + m.b + '"/><stop offset="1" stop-color="' + m.d + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m.d + '"/><stop offset="1" stop-color="' + m.b + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + m.a + '"/><stop offset="1" stop-color="' + m.d + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
        ailes + cour +
        '<path d="M50 12 L82 30 L82 66 L50 86 L18 66 L18 30 Z" fill="url(#' + id + 'm)" stroke="' + m.d + '" stroke-width="1.5"/>' +
        '<path d="M50 21 L74 35 L74 61 L50 76 L26 61 L26 35 Z" fill="url(#' + id + 'i)" stroke="' + m.a + '" stroke-opacity=".6" stroke-width="1.2"/>' +
        '<path d="M50 12 L82 30 L82 40 L50 24 L18 40 L18 30 Z" fill="url(#' + id + 'h)"/>' +
        '<g fill="' + m.s + '" opacity=".95">' + SYMB[m.sym] + '</g></svg>';
      return s;
    }
    var JG = 0;
    function jetonIco(t) {
      var s = el("span", { class: "jeton-ico", style: "width:" + t + "px;height:" + t + "px" }), k = "jt" + (++JG), grand = t >= 40;
      var h = '<svg viewBox="0 0 48 48" aria-hidden="true"><defs>'
        + '<linearGradient id="' + k + 'o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".5" stop-color="#f2b443"/><stop offset="1" stop-color="#8a5210"/></linearGradient>'
        + '<radialGradient id="' + k + 'f" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#2a2418"/><stop offset="1" stop-color="#0d0b08"/></radialGradient>'
        + (grand ? '<path id="' + k + 'h" d="M5.7,24 a18.3,18.3 0 0 1 36.6,0"/><path id="' + k + 'b" d="M2.8,24 a21.2,21.2 0 0 0 42.4,0"/>' : '')
        + '</defs><circle cx="24" cy="24" r="23.4" fill="url(#' + k + 'o)" stroke="#5e3608" stroke-width=".8"/>'
        + '<circle cx="24" cy="24" r="22.1" fill="none" stroke="#fff3c9" stroke-width=".5" opacity=".6"/>'
        + (grand ? '<g font-family="\'Chakra Petch\',Geist,sans-serif" font-weight="700" fill="#5a3307" text-anchor="middle">'
          + '<text font-size="4.6" letter-spacing=".7"><textPath href="#' + k + 'h" startOffset="50%">TECHNO-HANGAR</textPath></text>'
          + '<text font-size="3.4" letter-spacing="1"><textPath href="#' + k + 'b" startOffset="50%">★ JETON ★</textPath></text></g>' : '')
        + '<circle cx="24" cy="24" r="' + (grand ? 16 : 18) + '" fill="url(#' + k + 'f)" stroke="#5e3608" stroke-width="1"/>'
        + '<g fill="none" stroke="url(#' + k + 'o)" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + (grand ? 2.8 : 3.4) + '" transform="translate(24 24) scale(' + (grand ? .72 : .86) + ') translate(-17 -17)">'
        + '<path d="M6 27V15L17 7l11 8v12"/><path d="M11.5 27V19h11v8"/><path d="M11.5 23h11"/></g></svg>';
      s.innerHTML = h;
      return s;
    }

  /* ---------- Bulle de l'élève en haut de page (avatar → Mon profil) ---------- */
  window.TH_BULLE = function (zone, acces) {
    if (!zone || acces.role !== "eleve") return;
    var lien = el("a", { class: "pa-bulle", href: lienProfil(), title: "Mon profil" });
    var av = avatar(null, 32, acces.prenom), pts = el("span", { class: "pa-bulle-pts" });
    lien.appendChild(av);
    lien.appendChild(el("span", { class: "pa-bulle-nom", texte: acces.prenom || "Mon profil" }));
    lien.appendChild(pts);
    zone.parentNode.replaceChild(lien, zone);
    function maj(d) {
      if (!d) return;
      var nouv = cadre(d.avatar, 32, acces.prenom, d.ornement); lien.replaceChild(nouv, lien.firstChild);
      appliquerCurseur(d.titre_rarete);
      pts.textContent = nb(d.total) + " pts"; pts.hidden = false;
      lien.title = "Mon profil" + (d.titre ? " · " + d.titre : "");
    }
    var c = null;
    try { c = JSON.parse(sessionStorage.getItem("th-equip") || "null"); if (c) maj(c); } catch (e) {}
    var frais = c && c._t && Date.now() - c._t < 5 * 60000;
    if (!frais) TH.rpc("mon_equipement").then(function (d) { d._t = Date.now(); try { sessionStorage.setItem("th-equip", JSON.stringify(d)); } catch (e) {} maj(d); }).catch(function () { pts.hidden = true; });
  };
  function oublierBulle() { try { sessionStorage.removeItem("th-equip"); sessionStorage.removeItem("th-pass"); sessionStorage.removeItem("th-hud"); sessionStorage.removeItem("th-profil-moi"); } catch (e) {} }

  /* ---------- Barre du haut (élève) : points, rang, saison, série, jetons — toujours visible ---------- */
  var PICTO = {
    pts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    serie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-1 2-2 4-2 8 0 4 3 7 7 7z"/></svg>',
    saison: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>'
  };
  // Icônes image (générées avec Gemini) ; sinon le picto au trait
  var PICTO_IMG = { pts: "assets/icones/eclair.png", saison: "assets/icones/palier.png", serie: "assets/icones/serie.png" };
  function picto(n) {
    var s = el("span", { class: "hud-pic hud-" + n });
    if (PICTO_IMG[n]) { s.classList.add("hud-pic-img"); s.appendChild(el("img", { src: racine() + PICTO_IMG[n], alt: "" })); }
    else s.innerHTML = PICTO[n];
    return s;
  }
  window.TH_HUD = function (header, acces) {
    if (!header || !acces || !window.TH_PASS_ACTIF) return;
    // Prof : barre de l'élève consulté, seulement sur son profil (?eleve=…)
    var vu = acces.role !== "eleve" && document.body.getAttribute("data-page") === "profil" ? new URLSearchParams(location.search).get("eleve") : null;
    if (acces.role !== "eleve" && !vu) return;
    if (!vu && ((window.TH_CONFIG && window.TH_CONFIG.passClasses) || []).indexOf(acces.classe) < 0) return;
    var cfg = {};
    var bar = el("div", { class: "hud" + (vu ? " hud-prof" : "") }), inn = el("div", { class: "hud-in" });
    bar.appendChild(inn); header.appendChild(bar); header.classList.add("avec-hud");
    if (vu) bar.hidden = true;
    function puce(lien, cls, enfants, titre) {
      var a = el("a", { class: "hud-p " + cls, href: lienProfil(lien, vu), title: titre || "" }, enfants);
      a.onclick = function (e) { if (lien === "boutique" && !vu) return; if (window.TH_PROFIL_OUVRIR) { e.preventDefault(); if (lien) window.TH_PROFIL_OUVRIR(lien); else window.scrollTo({ top: 0, behavior: "smooth" }); } };
      inn.appendChild(a); return a;
    }
    function jauge(pct) { return el("span", { class: "hud-j" }, [el("i", { style: "width:" + Math.max(0, Math.min(100, pct)) + "%" })]); }
    function dessiner(d) {
      inn.innerHTML = "";
      if (!d) { bar.hidden = true; return; }
      bar.hidden = false;
      if (!vu) appliquerCurseur(d.titre_rarete);
      cfg = ((window.TH_CLASSES || []).filter(function (c) { return c.id === (d.classe || acces.classe); })[0] || {}).profil || {};
      if (vu) inn.appendChild(el("span", { class: "hud-qui" }, [el("small", { texte: "Élève" }), el("b", { texte: d.prenom || "" })]));
      puce("points", "hud-pts", [picto("pts"), el("b", { texte: nb(d.total) }), el("small", { texte: "pts" })], "Points du pass");
      if (cfg.rang !== false) {
        var se = [0].concat(d.seuils || [1000, 3000, 5000]), perf = Number(d.perf) || 0, ri = 0;
        se.forEach(function (v, k) { if (perf >= v) ri = Math.min(k, 3); });
        var suiv = se[ri + 1];
        puce("rang", "hud-rang", [embleme(ri), el("span", { class: "hud-t" }, [el("b", { texte: NOMS_RANGS[ri] }),
          jauge(suiv ? (perf - se[ri]) / (suiv - se[ri]) * 100 : 100)])],
          suiv ? "Rang " + (ri + 1) + " · " + nb(perf) + " / " + nb(suiv) + " pts de performance" : "Rang maximum");
      }
      if (d.saison) {
        var sa = d.saison;
        puce("pass", "hud-saison", [picto("saison"), el("span", { class: "hud-t" }, [
          el("b", {}, [el("span", { class: "hud-nom", texte: cfg.annuel ? "Palier " : (sa.nom || "").split("·")[0].trim() + " · " }), document.createTextNode(sa.palier + "/" + sa.paliers)]),
          jauge(sa.objectif ? sa.points / sa.objectif * 100 : 0)])], nb(sa.points) + " / " + nb(sa.objectif) + " pts · " + (sa.nom || ""));
      }
      if (false && d.serie != null) puce("", "hud-serie" + (d.serie > 0 ? " chaud" : ""), [picto("serie"), el("b", { texte: d.serie }), el("small", { texte: d.serie > 1 ? "jours" : "jour" })], "Série de jours avec un quiz");
      if (d.jetons != null) {
        var pj = puce("boutique", "hud-jet" + (d.jetons > 0 ? " dispo" : ""), [jetonIco(20), el("b", { texte: d.jetons }), el("small", { texte: d.jetons > 1 ? "jetons" : "jeton" })], "Jetons à échanger dans la boutique");
        if (d.jetons > 0) pj.appendChild(el("i", { class: "hud-pastille" }));
      }
    }
    var c = null;
    if (!vu) try { c = JSON.parse(sessionStorage.getItem("th-hud") || "null"); if (c) dessiner(c); } catch (e) {}
    window.TH_HUD_MAJ = function () {
      return TH.rpc("mon_hud", vu ? { p_eleve: vu } : {}).then(function (d) { if (d && !vu) { d._t = Date.now(); try { sessionStorage.setItem("th-hud", JSON.stringify(d)); } catch (e) {} } dessiner(d); })
        .catch(function () { if (!c) dessiner(null); });
    };
    if (!(c && c._t && Date.now() - c._t < 2 * 60000)) window.TH_HUD_MAJ();
  };

  /* ---------- Une case de palier (la récompense est visible directement) ---------- */
  function casePalier(p, pl, saison, prochain, nouveau) {
    var r = trouver(p, pl.recompense) || { nom: "—", type: "titre", rarete: "commun" };
    var etat = pl.debloque ? "obtenu" : (pl.en_attente ? "attente" : "avenir");
    var visuel = r.type === "avatar" ? avatar(r, 46) : el("span", { class: "pa-titre-ico", texte: r.nom === "???" ? "?" : "“ ”" });
    var reste = Math.max(0, pl.seuil - saison.points);
    var bas = etat === "obtenu" ? "Obtenu" : etat === "attente" ? "Dès le " + dateCourte(saison.debut)
      : (saison.statut === "a_venir" ? pl.seuil + " pts" : "Encore " + nb(reste) + " pts");
    var c = el("a", { class: "pa-case " + etat + " r-" + r.rarete + (prochain ? " prochain" : "") + (nouveau ? " nouveau" : ""),
      href: lienProfil("collection"), title: (r.type === "avatar" ? "Avatar" : "Titre") + " · " + (RARETES[r.rarete] || "") + " · voir ma collection" }, [
      el("span", { class: "pa-rang", texte: pl.rang }),
      visuel,
      el("span", { class: "pa-nom", texte: r.nom }),
      el("span", { class: "pa-type", texte: (r.type === "avatar" ? "Avatar" : "Titre") + " · " + (RARETES[r.rarete] || "") }),
      el("span", { class: "pa-bas", texte: bas })
    ]);
    if (prochain) {
      var pctCase = Math.max(0, Math.min(100, saison.points / pl.seuil * 100));
      var mini = el("i"); c.appendChild(el("span", { class: "pa-mini-barre" }, [mini])); remplir(mini, pctCase);
    }
    return c;
  }
  // Paliers obtenus depuis la dernière visite (pour les mettre en valeur)
  function nouveauxPaliers(p, s, cle) {
    var obtenus = (s.paliers || []).filter(function (x) { return x.debloque; }).map(function (x) { return x.rang; });
    var k = "th-paliers-" + cle + "-" + s.id, vus = (lsGet(k) || "").split(",").filter(Boolean).map(Number);
    lsSet(k, obtenus.join(","));
    if (lsGet(k + "-init") !== "1") { lsSet(k + "-init", "1"); return []; }   // première visite : rien de « nouveau »
    return obtenus.filter(function (r) { return vus.indexOf(r) < 0; });
  }

  /* ---------- Révélation des paliers obtenus (effets.js) ---------- */
  function revelerPaliers(p, s, nouveaux, lien) {
    if (!window.TH_FX || !nouveaux.length) return false;
    var TYPES = { avatar: "Avatar", titre: "Titre", badge: "Badge", ornement: "Cadre", banniere: "Bannière" };
    var items = (s.paliers || []).filter(function (pl) { return nouveaux.indexOf(pl.rang) >= 0; }).map(function (pl) {
      var r = pl.recompense ? trouver(p, pl.recompense) : null, sous = "Palier " + pl.rang + " · " + (s.nom || "").split("·")[0].trim();
      if (!r) { var qj = (window.TH_JETONS_PALIER || {})[s.id + "-" + pl.rang]; return { nom: qj ? qj + " jetons" : "Jetons de boutique", type: "jeton", visuel: jetonIco(104), sous: sous }; }
      var v = r.type === "avatar" ? avatar(r, 112) : r.type === "banniere" ? apercuBanniere(r.style, 96)
        : r.type === "badge" ? badge(r, 104) : r.type === "ornement" ? cadre(null, 96, ((window.TH_ACCES || {}).prenom || "?"), r.style)
        : el("span", { class: "fx-plaque" }, [el("b", { texte: ((window.TH_ACCES || {}).prenom || "Toi") }), el("small", { texte: r.nom })]);
      return { nom: r.nom, rarete: r.rarete, type: r.type, typeNom: TYPES[r.type], visuel: v, sous: sous };
    });
    setTimeout(function () { window.TH_FX.reveler(items, { lien: lien, texteLien: lien ? "Voir mon pass" : null }); }, 600);
    return true;
  }

  function barreSaison(s) {
    var pct = s.objectif ? Math.min(100, s.points / s.objectif * 100) : 0;
    var i = el("i");
    var b = el("div", { class: "pa-barre" }, [i]);
    (s.paliers || []).forEach(function (pl) {
      b.appendChild(el("span", { class: "pa-cran" + (pl.debloque || pl.en_attente ? " ok" : ""), style: "left:" + pl.pct + "%", title: pl.seuil + " pts" }));
    });
    remplir(i, pct);
    return b;
  }

  /* =================== Fiche d'un élève au survol (façon Dofus) =================== */
  var fiche = null, ficheCache = {}, ficheId = null, ficheMasque = null;
  var NOMS_CLASSES = function (id) { return ((window.TH_CLASSES || []).filter(function (c) { return c.id === id; })[0] || {}).nom || ""; };
  function placerFiche(x, y) {
    if (!fiche) return;
    var w = fiche.offsetWidth, h = fiche.offsetHeight, m = 14;
    var gx = x + m + w > innerWidth - 8 ? x - m - w : x + m;
    var gy = y + m + h > innerHeight - 8 ? y - m - h : y + m;
    fiche.style.left = Math.max(8, gx) + "px"; fiche.style.top = Math.max(8, gy) + "px";
  }
  function remplirFiche(base, d) {
    fiche.innerHTML = "";
    var orn = d && d.ornement && d.ornement.style, bnr = d && d.banniere && d.banniere.style;
    fiche.className = "pa-fiche vue" + (orn ? " orn-" + orn : "");
    if (bnr) fiche.appendChild(el("span", { class: "pf-fond bn bn-" + bnr }));
    if (orn) { fiche.appendChild(el("span", { class: "pf-coin hg" })); fiche.appendChild(el("span", { class: "pf-coin hd" })); fiche.appendChild(el("span", { class: "pf-coin bg" })); fiche.appendChild(el("span", { class: "pf-coin bd" })); }
    var av = (d && d.avatar) || base.avatar, ti = d && !d.simple ? d.titre : (base.titre ? { nom: base.titre, rarete: base.titre_rarete || "commun" } : null);
    var tete = el("div", { class: "pf-tete" }, [
      cadre(av, 54, base.prenom, orn),
      el("div", { class: "pf-id" }, [
        el("div", { class: "pf-nom" }, [document.createTextNode(base.prenom + " " + base.initiale + "."),
          d && d.saison ? el("span", { class: "pf-niveau", texte: "Palier " + d.saison.palier }) : null]),
        ti ? el("div", { class: "pf-titre r-" + ti.rarete, texte: "« " + ti.nom + " »" }) : el("div", { class: "pf-titre pf-sans", texte: "Sans titre" }),
        el("div", { class: "pf-classe" }, [d && d.en_ligne ? el("i", { class: "pa-point" }) : null, document.createTextNode(NOMS_CLASSES((d && d.classe) || base.classe) + (d && d.en_ligne ? " · en ligne" : ""))])
      ])
    ]);
    fiche.appendChild(tete);
    if (!d) { fiche.appendChild(el("div", { class: "pf-charge", texte: "…" })); return; }
    if (d.simple) return;
    if (d.saison) {
      var pct = d.saison.objectif ? Math.min(100, d.saison.points / d.saison.objectif * 100) : 0;
      fiche.appendChild(el("div", { class: "pf-saison" }, [
        el("div", { class: "pf-ligne" }, [el("span", { texte: d.saison.nom.split("·")[0].trim() }), el("b", { texte: d.saison.palier + " / " + d.saison.paliers + " paliers" })]),
        el("div", { class: "pf-barre" }, [el("i", { style: "width:" + pct + "%" })])
      ]));
    }
    if (d.vitrine && d.vitrine.length) fiche.appendChild(el("div", { class: "pf-vitrine" }, d.vitrine.map(function (b) { return badge(b, 30); })));
    fiche.appendChild(el("div", { class: "pf-stats" }, [
      el("span", {}, [el("b", { texte: "🏅 " + d.recompenses }), el("small", { texte: "récompenses" })]),
      el("span", {}, [el("b", { texte: "✓ " + d.termines }), el("small", { texte: "activités finies" })])
    ]));
  }
  function attacherFiche(noeud, base) {
    if (!base) return;
    base.id = base.id || null;
    if (base.id && window.TH_ACCES && TH_ACCES.role === "prof") {
      noeud.style.cursor = "pointer";
      noeud.addEventListener("click", function () { location.href = lienProfil(null, base.id); });
    }   // sans le script 05, pas d'identifiant : fiche simple (avatar, prénom, titre)
    function montrer(e) {
      clearTimeout(ficheMasque);
      if (!fiche) { fiche = el("div", { class: "pa-fiche", role: "tooltip" }); document.body.appendChild(fiche); }
      ficheId = base.id || base.prenom;
      remplirFiche(base, ficheCache[base.id] && ficheCache[base.id].d);
      fiche.classList.add("vue");
      placerFiche(e.clientX, e.clientY);
      var c = ficheCache[base.id];
      if (!base.id) { remplirFiche(base, { simple: true }); placerFiche(e.clientX, e.clientY); return; }
      if (!c || Date.now() - c.t > 60000) {
        TH.rpc("fiche_eleve", { p_id: base.id }).then(function (d) {
          ficheCache[base.id] = { d: d, t: Date.now() };
          if (ficheId === base.id && fiche.classList.contains("vue")) { remplirFiche(base, d); placerFiche(e.clientX, e.clientY); }
        }).catch(function (err) {
          try { console.warn("Fiche élève :", err && err.message); } catch (x) {}
          if (ficheId === base.id && fiche.classList.contains("vue")) { remplirFiche(base, { simple: true }); }
        });
      }
    }
    function cacher() { ficheMasque = setTimeout(function () { if (fiche) fiche.classList.remove("vue"); ficheId = null; }, 60); }
    noeud.addEventListener("mouseenter", montrer);
    noeud.addEventListener("mousemove", function (e) { placerFiche(e.clientX, e.clientY); });
    noeud.addEventListener("mouseleave", cacher);
    // tablette / téléphone : un appui montre la fiche quelques secondes
    noeud.addEventListener("touchstart", function (e) { var t = e.touches[0]; montrer({ clientX: t.clientX, clientY: t.clientY }); ficheMasque = setTimeout(cacher, 3500); }, { passive: true });
  }

  /* =================== Bandeau « Mon pass » de l'accueil (fin, entièrement cliquable) =================== */
  function carteAccueil(zone, p) {
    var s = saisonCourante(p);
    if (!s) return;
    var av = trouver(p, p.avatar), ti = trouver(p, p.titre);
    var prochain = (s.paliers || []).filter(function (pl) { return !pl.debloque; })[0];
    var nouveaux = nouveauxPaliers(p, s, "moi");
    zone.innerHTML = "";
    zone.className = "pa-accueil pa-bandeau-pass pa-cliquable";
    zone.onclick = function (e) { if (!e.target.closest("a")) location.href = lienProfil("pass"); };
    var pts = el("b");
    var r = prochain ? trouver(p, prochain.recompense) : null;
    zone.appendChild(avatar(av, 40, (window.TH_ACCES || {}).prenom));
    zone.appendChild(el("div", { class: "pb-id" }, [el("div", { class: "pa-sur", texte: "Mon pass · " + s.nom.split("·")[0].trim() }),
      el("div", { class: "pa-titre-eq", texte: ti ? ti.nom : "Pas encore de titre" })]));
    zone.appendChild(el("div", { class: "pb-prog" }, [
      el("div", { class: "pb-chiffres" }, [el("span", {}, [compteur(pts, s.points, "saison-" + s.id), document.createTextNode(" / " + nb(s.objectif) + " pts")]),
        p.reserve > 0 ? el("span", { class: "pa-reserve", texte: "🎒 " + nb(p.reserve) }) : null]),
      barreSaison(s)]));
    if (r) zone.appendChild(el("a", { class: "pb-prochain r-" + r.rarete, href: lienProfil("pass"), title: "Prochaine récompense" }, [
      r.type === "avatar" ? avatar(r, 30) : el("span", { class: "pa-titre-ico petit", texte: r.nom === "???" ? "?" : "“ ”" }),
      el("span", {}, [el("b", { texte: r.nom }), el("small", { texte: "encore " + nb(Math.max(0, prochain.seuil - s.points)) + " pts" })])]));
    zone.appendChild(el("span", { class: "pb-fleche", texte: "→" }));
    if (nouveaux.length) { zone.classList.add("nouveau"); if (!revelerPaliers(p, s, nouveaux, lienProfil("pass"))) setTimeout(function () { confettis(zone); }, 700);
      zone.title = (nouveaux.length > 1 ? nouveaux.length + " nouveaux paliers" : "Nouveau palier") + " débloqué !"; }
    zone.hidden = false;
  }

  /* =================== Élèves en ligne =================== */
  function enLigne(zone) {
    var avant = "";
    function dessiner(d) {
      if (!d || !d.visible) { zone.hidden = true; return; }
      var liste = d.liste || [], cle = liste.map(function (x) { return x.id || x.prenom; }).join("|");
      if (cle === avant && zone.childNodes.length) return;
      var anciens = avant.split("|"); avant = cle;
      zone.innerHTML = "";
      zone.hidden = false;
      zone.appendChild(el("div", { class: "pa-sur" }, [el("i", { class: "pa-point" }), document.createTextNode("En ligne · " + liste.length)]));
      var l = el("div", { class: "pa-enligne" });
      liste.forEach(function (x) {
        var arrive = anciens[0] !== "" && anciens.indexOf(x.id || x.prenom) < 0;
        var q = el("span", { class: "pa-qui" + (x.moi ? " moi" : "") + (arrive ? " arrive" : "") }, [avatar(x.avatar, 34, x.prenom), el("span", { texte: x.prenom })]);
        attacherFiche(q, x);
        l.appendChild(q);
      });
      if (!liste.length) l.appendChild(el("span", { class: "aide", texte: "Personne pour l'instant." }));
      zone.appendChild(l);
    }
    function tour() { TH.rpc("connectes").then(dessiner).catch(function () { zone.hidden = true; }); }
    tour(); setInterval(function () { if (!document.hidden) tour(); }, 20000);
  }

  /* =================== Classement de la question du jour =================== */
  function classement(zone, acces) {
    var periode = "saison", tout = false;
    var classeProf = lsGet("th-prof-classe") || "terminale-sti2d";
    function dessiner(liste) {
      zone.innerHTML = "";
      zone.hidden = false;
      var tete = el("div", { class: "pa-tete-cl" }, [el("div", { class: "pa-sur", texte: "🏆 Classement · question du jour" })]);
      var choix = el("div", { class: "pa-choix" });
      [["semaine", "Semaine"], ["saison", "Saison"], ["total", "Année"]].forEach(function (c) {
        var b = el("button", { type: "button", class: c[0] === periode ? "actif" : "", texte: c[1] });
        b.onclick = function () { periode = c[0]; tour(); };
        choix.appendChild(b);
      });
      if (acces.role === "prof") {
        var sel = el("select", { class: "pa-sel" });
        (window.TH_CLASSES || []).forEach(function (c) { var o = el("option", { value: c.id, texte: c.court }); if (c.id === classeProf) o.selected = true; sel.appendChild(o); });
        sel.onchange = function () { classeProf = sel.value; tour(); };
        choix.appendChild(sel);
      }
      tete.appendChild(choix);
      zone.appendChild(tete);
      var ol = el("ol", { class: "pa-classement" });
      var moi = liste.filter(function (x) { return x.moi; })[0];
      var max = Math.max(1, liste.reduce(function (m, x) { return Math.max(m, x.points); }, 0));
      if (acces.role !== "prof") {
        // Élève : top 5 + sa propre place, jamais les derniers
        var podium = liste.filter(function (x) { return x.rang <= 5 && x.points > 0; });
        podium.forEach(function (x) { ol.appendChild(ligne(x, max)); });
        if (!podium.length) ol.appendChild(el("li", { class: "aide", texte: "Classement vide : réponds à la question du jour !" }));
        if (moi && podium.indexOf(moi) < 0) { ol.appendChild(el("li", { class: "pa-sep", texte: "…" })); ol.appendChild(ligne(moi, max)); }
        zone.appendChild(ol);
        if (moi) zone.appendChild(el("div", { class: "pa-ma-place", texte: moi.points > 0
          ? "Ta place : " + moi.rang + (moi.rang === 1 ? "re" : "e") + " sur " + (moi.sur || "?")
          : "Réponds à la question du jour pour entrer dans le classement." }));
        cascade(ol); return;
      }
      var n = tout ? liste.length : 5;
      liste.slice(0, n).forEach(function (x) { ol.appendChild(ligne(x, max)); });
      if (moi && liste.indexOf(moi) >= n) { ol.appendChild(el("li", { class: "pa-sep", texte: "…" })); ol.appendChild(ligne(moi, max)); }
      if (!liste.length) ol.appendChild(el("li", { class: "aide", texte: "Aucun élève." }));
      zone.appendChild(ol);
      if (liste.length > 5) {
        var b = el("button", { type: "button", class: "pa-voir", texte: tout ? "Réduire" : "Voir toute la classe (" + liste.length + ")" });
        b.onclick = function () { tout = !tout; dessiner(liste); };
        zone.appendChild(b);
      }
      cascade(ol);
    }
    function ligne(x, max) {
      var jauge = el("i");
      var li = el("li", { class: (x.moi ? "moi " : "") + (x.rang <= 3 && x.points > 0 ? "podium p" + x.rang : "") }, [
        el("span", { class: "pa-pos", texte: x.rang <= 3 && x.points > 0 ? ["🥇", "🥈", "🥉"][x.rang - 1] : x.rang }), avatar(x.avatar, 26, x.prenom),
        el("span", { class: "pa-n" }, [el("b", { texte: x.prenom + " " + x.initiale + "." }), x.titre ? el("small", { class: x.titre_rarete ? "r-" + x.titre_rarete : "", texte: x.titre }) : null]),
        el("span", { class: "pa-pts", texte: nb(x.points) + " pts" }),
        el("span", { class: "pa-jauge" }, [jauge])
      ]);
      remplir(jauge, x.points / max * 100);
      attacherFiche(li, x);
      return li;
    }
    function tour() {
      TH.rpc("quiz_classement", { p_periode: periode, p_classe: acces.role === "prof" ? classeProf : null })
        .then(dessiner).catch(function () { zone.hidden = true; });
    }
    tour();
  }


  /* =================== Pass en pause : aperçu flouté =================== */
  var CADENAS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function bientot(type) {
    var faux = type === "paliers"
      ? el("div", { class: "bt-flou tb-paliers", "aria-hidden": "true" }, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function () { return el("span"); }))
      : el("div", { class: "bt-flou tb-pass", "aria-hidden": "true" }, [el("span", { class: "tb-rond" }), el("span", { class: "tb-lignes" }, [el("i", { style: "width:40%" }), el("i", { class: "j" })])]);
    return el("section", { class: "th-bientot" + (type === "paliers" ? " grand" : "") }, [faux,
      el("div", { class: "bt-voile" }, [el("span", { class: "bt-cadenas", html: CADENAS }),
        el("b", {}, [document.createTextNode("Pass de progression · Prochainement"),
          el("small", { texte: type === "paliers" ? "Titres, bannières, badges et avatars à débloquer en faisant tes activités." : "Bientôt : des récompenses à débloquer en faisant tes activités." })])])]);
  }
  window.TH_PASS_BIENTOT = bientot;

  /* =================== Accueil : les cours d'abord, puis le pass (fin) et la classe =================== */
  window.TH_ACCUEIL_PASS = function (acces) {
    var grille = document.getElementById("grille"), droite = document.getElementById("droite");
    if (!grille) return;
    var zPass = el("section", { class: "pa-accueil", hidden: "" });
    var zLigne = el("div", { class: "pa-carte", hidden: "" });
    var zClass = el("div", { class: "pa-carte", hidden: "" });
    var colonne = droite || grille;
    if (acces.role === "eleve") {
      grille.parentNode.insertBefore(zPass, grille.nextSibling);
      colonne.appendChild(zLigne);
      if (!window.TH_PASS_ACTIF) { zPass.hidden = false; zPass.appendChild(bientot()); }
      else {
        var dejaVu = passEnCache();
        if (dejaVu) carteAccueil(zPass, dejaVu);
        charger().then(function (p) { carteAccueil(zPass, p); }).catch(function () {});
      }
      enLigne(zLigne);
    }
    colonne.appendChild(zClass);
    classement(zClass, acces);
  };

  /* =================== Page « Mon profil » =================== */
  var REGLES = {
    activites: ["Activités", function (n) { return n === 0 ? "Offert" : "Terminer " + n + " activité" + (n > 1 ? "s" : ""); }],
    sans_faute: ["Sans faute", function (n) { return "Obtenir 20/20 à " + n + " activité" + (n > 1 ? "s" : ""); }],
    points: ["Points", function (n) { return "Atteindre " + nb(n) + " points"; }],
    quiz_justes: ["Question du jour", function (n) { return n + " bonne" + (n > 1 ? "s" : "") + " réponse" + (n > 1 ? "s" : "") + " à la question du jour"; }],
    serie: ["Séries", function (n) { return "Série de " + n + " jours à la question du jour"; }],
    entrainements: ["Entraînement", function (n) { return n + " entraînement" + (n > 1 ? "s" : "") + " réussi" + (n > 1 ? "s" : ""); }],
    paliers: ["Pass", function (n) { return "Débloquer " + n + " palier" + (n > 1 ? "s" : "") + " du pass"; }],
    saisons: ["Saisons", function (n) { return "Compléter " + n + " saison" + (n > 1 ? "s" : "") + " à 100 %"; }],
    perf: ["Rang", function (n) { return "Atteindre " + nb(n) + " points de performance"; }],
    legende: ["Succès ultime", function () { return "Rang maximum et toutes les activités de l'année à 20/20"; }]
  };
  function regleTexte(r) {
    if (!r || !r.type) return null;
    var g = REGLES[r.type]; return g ? g[1](Number(r.seuil) || 0) : null;
  }
  function conditionTexte(r) {
    if (r.condition === "auto") return regleTexte(r.regle) || "Automatique";
    return r.condition === "pass" ? "Dans le pass" : r.condition === "ressources" ? "En terminant certaines activités" : "Donné par le prof";
  }
  // Ornement automatique : il suit la rareté de la bannière équipée (refonte 47)
  var ORN_RARETE = { commun: "bronze", rare: "argent", epique: "or", legendaire: "flammes", holo: "holo" };
  function ornDeBanniere(bn) { return bn && bn.rarete ? ORN_RARETE[bn.rarete] || null : null; }
  // Curseur : suit la rareté du titre équipé (ordinateur seulement)
  function appliquerCurseur(rarete) {
    try { if (rarete) document.documentElement.setAttribute("data-curseur", rarete); else document.documentElement.removeAttribute("data-curseur"); } catch (e) {}
  }
  // Avatar dans son cadre (ornement)
  function cadre(a, taille, prenom, orn) {
    var c = el("span", { class: "orn-cadre" + (orn ? " orn-" + orn : ""), style: "--t:" + taille + "px" }, [avatar(a, taille, prenom)]);
    return c;
  }
  // Badge hexagonal
  var BCOUL = { commun: ["#c7ced6", "#7c8792", "#2d343c"], rare: ["#9ff5d2", "#22b884", "#0a3f2e"], epique: ["#e2ccff", "#9a5cf2", "#33155e"], legendaire: ["#ffe7a6", "#e9a02c", "#5c3205"] };
  /* Pictogrammes des badges (symbole « ic:nom » dans l'éditeur) : dessinés, pas d'emoji */
  var T = 'fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
  var PICTOS = {
    pfs: ["Triangle du PFS", '<path d="M36 60 50 36 64 60Z" ' + T + '/><circle cx="50" cy="36" r="2.6" fill="#fff"/><circle cx="36" cy="60" r="2.6" fill="#fff"/><circle cx="64" cy="60" r="2.6" fill="#fff"/>'],
    vect: ["Vecteur", '<path d="M37 62 61 38M61 38H52M61 38v9" ' + T + '/>'],
    eclair: ["Éclair", '<path d="M53 33 41 52h9l-3 15 12-20h-9z" fill="#fff"/>'],
    cible: ["Cible", '<circle cx="50" cy="50" r="12" ' + T + '/><circle cx="50" cy="50" r="4" fill="#fff"/>'],
    feu: ["Flamme", '<path d="M50 33s10 9 10 18a10 10 0 0 1-20 0c0-4.5 2.5-7 2.5-7s0 5.5 3.5 5.5c0-8 4-11 4-16.5z" fill="#fff"/>'],
    livre: ["Livre", '<path d="M50 40c-4-3-9-4-14-3v22c5-1 10 0 14 3 4-3 9-4 14-3V37c-5-1-10 0-14 3zM50 40v22" ' + T + '/>'],
    pivot: ["Liaison", '<path d="M33 50h34" ' + T + '/><rect x="43" y="41" width="14" height="18" rx="2" ' + T + '/>'],
    poutre: ["Poutre", '<path d="M34 46q16 11 32 0" ' + T + '/><path d="M34 49l-4.5 8h9zM66 49l-4.5 8h9z" fill="#fff"/>'],
    drapeau: ["Drapeau", '<path d="M40 64V36M40 37h20l-5 7 5 7H40" ' + T + '/>'],
    couronne: ["Couronne", '<path d="M35 60 33 42l9 7 8-11 8 11 9-7-2 18z" fill="#fff"/><circle cx="50" cy="34" r="2.6" fill="#fff"/>'],
    engr: ["Engrenage", '<path d="M50 35l3 4 5-1 1 5 4 3-3 4 3 4-4 3-1 5-5-1-3 4-3-4-5 1-1-5-4-3 3-4-3-4 4-3 1-5 5 1z" fill="#fff"/><circle cx="50" cy="50" r="4.5" fill="rgba(0,0,0,.55)"/>'],
    etoile: ["Étoile", '<path d="M50 34l4.5 9.5 10.5 1.2-7.8 7.2 2.1 10.4L50 57l-9.3 5.3 2.1-10.4-7.8-7.2 10.5-1.2z" fill="#fff"/>'],
    check: ["Validé", '<path d="M37 51l9 9 17-19" ' + T + '/>'],
    bulle: ["Question", '<path d="M36 40a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H48l-8 6v-6a4 4 0 0 1-4-4z" ' + T + '/><path d="M47 44a3.5 3.5 0 1 1 4 3.5V50" ' + T + '/>'],
    montagne: ["Sommet", '<path d="M32 62 45 40l6 9 4-5 11 18z" ' + T + '/><path d="M45 40v-7l6 3-6 3" ' + T + '/>'],
    calendrier: ["Calendrier", '<rect x="36" y="38" width="28" height="24" rx="3" ' + T + '/><path d="M36 46h28M43 34v7M57 34v7" ' + T + '/>'],
    chrono: ["Chrono", '<circle cx="50" cy="52" r="12" ' + T + '/><path d="M50 52v-6M47 35h6M50 35v5" ' + T + '/>'],
    cle: ["Clé", '<circle cx="43" cy="45" r="7" ' + T + '/><path d="M48 50l14 14M58 60l4-4" ' + T + '/>'],
    ampoule: ["Ampoule", '<path d="M44 56c0-4-6-6-6-13a12 12 0 0 1 24 0c0 7-6 9-6 13z" ' + T + '/><path d="M45 61h10M46 65h8" ' + T + '/>'],
    camera: ["Caméra", '<rect x="35" y="42" width="22" height="16" rx="3" ' + T + '/><path d="M57 47l8-4v14l-8-4" ' + T + '/>'],
    puce: ["Puce", '<rect x="40" y="40" width="20" height="20" rx="2" ' + T + '/><path d="M45 34v6M55 34v6M45 60v6M55 60v6M34 45h6M34 55h6M60 45h6M60 55h6" ' + T + '/>']
  };
  window.TH_PICTOS = PICTOS;
  var nBdg = 0;
  function badge(b, taille, verrou) {
    var r = (b && b.rarete) || "commun", c = BCOUL[r], id = "bdg" + (++nBdg);
    var fond = r === "holo"
      ? '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fe3ff"/><stop offset=".35" stop-color="#8dffd2"/><stop offset=".65" stop-color="#ff9eea"/><stop offset="1" stop-color="#a98bff"/></linearGradient>'
      : '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + (c || BCOUL.commun)[0] + '"/><stop offset=".5" stop-color="' + (c || BCOUL.commun)[1] + '"/><stop offset="1" stop-color="' + (c || BCOUL.commun)[2] + '"/></linearGradient>';
    var sym = (b && b.symbole) || "", picto = verrou ? null : PICTOS[sym.replace(/^ic:/, "")] && /^ic:/.test(sym) ? PICTOS[sym.slice(3)][1] : !sym ? PICTOS.etoile[1] : null;
    if (verrou) picto = '<rect x="41" y="49" width="18" height="14" rx="2.5" fill="#fff"/><path d="M45 49v-4a5 5 0 0 1 10 0v4" ' + T + '/>';
    var n = el("span", { class: "bdg r-" + r + (verrou ? " verrou" : ""), style: "--t:" + (taille || 44) + "px", title: b && b.nom ? b.nom : "" });
    n.innerHTML = '<svg viewBox="0 0 100 110" aria-hidden="true"><defs>' + fond + '</defs>' +
      '<path d="M50 6 L90 28 L90 74 L50 104 L10 74 L10 28 Z" fill="url(#' + id + ')" stroke="' + (c ? c[2] : "#3a2a6e") + '" stroke-width="2"/>' +
      '<path d="M50 18 L79 34 L79 68 L50 90 L21 68 L21 34 Z" fill="rgba(0,0,0,.32)" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>' +
      '<path d="M50 6 L90 28 L90 38 L50 18 L10 38 L10 28 Z" fill="rgba(255,255,255,.28)"/>' +
      (picto ? '<g transform="translate(0 4)">' + picto + '</g>' : '') + '</svg>';
    if (!picto) n.appendChild(el("span", { class: "bdg-in", texte: sym }));
    return n;
  }
  function apercuBanniere(style, h) { return el("span", { class: "bn bn-" + (style || "atelier") + " bn-mini", style: "height:" + (h || 56) + "px" }); }

  var ONGLETS = [["pass", "Pass"], ["badges", "Badges"], ["collection", "Collection"], ["activites", "Activités"], ["points", "Points"]];
  window.TH_PAGE_PROFIL = async function (acces) {
    var zone = document.getElementById("profil");
    var q = new URLSearchParams(location.search);
    var cible = acces.role === "prof" ? q.get("eleve") : null;
    var moiMeme = !cible;
    if (acces.role !== "eleve" && !cible) {
      zone.appendChild(el("div", { class: "vide" }, [el("h2", { texte: "Profil des élèves" }),
        el("p", { texte: "Ouvre le profil d'un élève depuis Espace prof → Pass → Élèves de la classe (bouton « Profil »)." }),
        el("a", { class: "btn primary", href: racine() + "prof/index.html#pass", texte: "Aller à l'Espace prof" })]));
      return;
    }
    var eleve = { prenom: acces.prenom, nom: acces.nom, classe: acces.classe };
    if (cible) {
      try { eleve = (await TH.rest("profils?select=id,nom,prenom,classe&id=eq." + cible))[0] || eleve; } catch (e) {}
      document.title = "Profil de " + eleve.prenom + " · Techno-Hangar";
    }
    var onglet = (location.hash || "").replace("#", "");
    if (onglet === "quiz" || onglet === "collection-badges") onglet = "badges";
    var collDepart = onglet === "collection-banniere" ? "banniere" : "avatar";
    if (onglet === "collection-banniere") onglet = "collection";
    var passOff = !window.TH_PASS_ACTIF && moiMeme;
    var onglets = passOff ? ONGLETS.filter(function (o) { return o[0] === "activites"; }) : ONGLETS;
    if (!onglets.some(function (o) { return o[0] === onglet; })) onglet = passOff ? "activites" : "pass";
    var vueSaison = null, ongletColl = collDepart;
    var D = { pass: null, quiz: null, acts: {}, prog: [], profil: null };
    var NOUVEAU = !passOff && ((window.TH_CONFIG && window.TH_CONFIG.passClasses) || []).indexOf(eleve.classe) >= 0;

    function erreur(e) {
      zone.innerHTML = "";
      zone.appendChild(el("div", { class: "vide", texte: absent(e) ? "Le profil n'est pas encore activé par ton professeur." : "Impossible de charger le profil. Réessaie dans un instant." }));
    }
    async function toutCharger(force) {
      var id = cible || null;
      var r = await Promise.all([
        charger(id, force),
        TH.rpc("mon_hud", id ? { p_eleve: id } : {}).catch(function () { return null; }),
        Promise.resolve({}),
        TH.rest("progression?select=ressource,avancement,score,termine,maj_le&eleve=eq." + (id || (TH.session() || { user: {} }).user.id)).catch(function () { return []; }),
        NOUVEAU ? TH.rpc("mon_profil", id ? { p_eleve: id } : {}).catch(function () { return null; }) : null,
        TH.rpc("ma_boutique", id ? { p_eleve: id } : {}).catch(function () { return null; })
      ]);
      D = { pass: r[0], hud: r[1], acts: r[2] || {}, prog: r[3] || [], profil: r[4], boutique: r[5] };
      if (NOUVEAU && !D.profil) NOUVEAU = false;   // script 09 pas encore installé : ancien profil
    }
    var rec = function (id) { return trouver(D.pass, id); };
    var possede = function (id) { return (D.pass.obtenues || []).indexOf(id) >= 0; };

    /* ----- Couverture façon Clash Royale ----- */
    function couverture() {
      var p = D.pass, s = saisonCourante(p) || p.saisons[0];
      var av = rec(p.avatar), ti = rec(p.titre), bn = rec(p.banniere), orn = { style: ornDeBanniere(bn) };
      var paliers = (p.stats && p.stats.paliers) || 0;
      var classeNom = ((window.TH_CLASSES || []).filter(function (c) { return c.id === eleve.classe; })[0] || {}).nom || "";
      var cov = el("section", { class: "pr-cover bn bn-" + ((bn && bn.style) || "atelier") });
      var en3D = CUBIQUES && av && av.cube;
      var cad = en3D ? el("div", { class: "pr-3d-g", title: "Clique pour le voir en entier" }) : cadre(av, 112, eleve.prenom, orn && orn.style);
      if (en3D) { avatar3D(cad, av, eleve.classe); cov.classList.add("pr-avec-3d"); }
      if (CUBIQUES && orn && orn.style) { cov.classList.add("pr-orn", "pr-orn-" + orn.style); }
      cad.appendChild(el("span", { class: "pr-niveau", title: "Paliers débloqués", texte: paliers }));
      if (moiMeme && !passOff && !en3D) { cad.classList.add("pa-cliquable"); cad.title = "Changer d'avatar"; cad.onclick = function () { ongletColl = "avatar"; aller("collection"); }; }
      var trophee = el("b");
      if (en3D) cov.appendChild(cad);
      cov.appendChild(el("div", { class: "pr-haut" }, [
        en3D ? null : cad,
        el("div", { class: "pr-id" }, [
          el("h1", { texte: (eleve.prenom || "") + " " + (eleve.nom || "") }),
          ti ? el("div", { class: "pr-titre r-" + ti.rarete, texte: ti.nom }) : null
        ]),
        el("div", { class: "pr-trophees" }, [
          el("div", { class: "pr-tr" }, [el("span", { class: "pr-tr-ico", texte: "🏆" }), compteur(trophee, p.total, moiMeme ? "total" : null), el("small", { texte: "points" })]),
          s ? el("div", { class: "pr-saison-mini" }, [el("small", { texte: s.nom.split("·")[0].trim() + " · " + Math.round(s.points / s.objectif * 100) + " %" }), barreSaison(s)]) : null,
        ])
      ]));
      // Vitrine de badges (5 emplacements)
      var vit = el("div", { class: "pr-vitrine" });
      var liste = (p.vitrine || []).map(rec).filter(Boolean);
      for (var k = 0; k < 5; k++) {
        var b = liste[k];
        var slot = el(moiMeme ? "button" : "span", { class: "pr-slot" + (b ? "" : " vide"), type: moiMeme ? "button" : null, title: b ? b.nom + " · " + (regleTexte(b.regle) || "") : (moiMeme ? "Ajouter un badge" : "") },
          [b ? badge(b, 54) : el("span", { class: "pr-plus", texte: moiMeme ? "+" : "" })]);
        if (!moiMeme) slot.removeAttribute("type");
        if (moiMeme) slot.onclick = function () { aller("badges"); };
        vit.appendChild(slot);
      }
      var nbB = (p.recompenses || []).filter(function (r) { return r.type === "badge"; }).length;
      var nbO = (p.recompenses || []).filter(function (r) { return r.type === "badge" && possede(r.id); }).length;
      cov.appendChild(el("div", { class: "pr-bas" }, [
        el("div", {}, [vit]),
        moiMeme ? el("button", { class: "btn pr-perso", type: "button", texte: "🎨 Personnaliser" }) : null
      ]));
      var bp = cov.querySelector(".pr-perso"); if (bp) bp.onclick = function () { ongletColl = "banniere"; aller("collection"); };
      return cov;
    }

    function dessiner() {
      if (NOUVEAU) { dessinerNouveau(); return; }
      zone.innerHTML = "";
      if (!moiMeme) zone.appendChild(el("div", { class: "pa-vue-prof" }, [
        document.createTextNode("Vue prof · profil de " + eleve.prenom + " " + eleve.nom + " (lecture seule)"),
        el("a", { class: "btn", href: racine() + "prof/index.html#pass", texte: "← Espace prof" })]));
      zone.appendChild(couverture());
      var bar = el("div", { class: "onglets pa-onglets", role: "tablist" });
      onglets.forEach(function (o) {
        var b = el("button", { type: "button", class: "onglet" + (o[0] === onglet ? " actif" : ""), texte: o[1] });
        b.onclick = function () { aller(o[0]); };
        bar.appendChild(b);
      });
      if (passOff) { zone.appendChild(bientot("paliers")); ["Pass", "Badges", "Collection"].forEach(function (t) {
        bar.appendChild(el("span", { class: "onglet verrou", title: "Prochainement" }, [document.createTextNode(t), el("span", { class: "th-puce", texte: "Bientôt" })])); }); }
      zone.appendChild(bar);
      var corps = el("div", { class: "pa-corps pa-apparait" });
      zone.appendChild(corps);
      ({ pass: vuePass, badges: vueBadges, collection: vueCollection, activites: vueActivites, points: vuePoints })[onglet](corps, D.pass);
    }
    function aller(o) {
      if (NOUVEAU) { ouvrir(o); return; }
      onglet = o;
      try { history.replaceState(null, "", location.search + "#" + o); } catch (e) { location.hash = o; } try { window.dispatchEvent(new Event("th-hash")); } catch (e) {}
      dessiner();
      var b = document.querySelector(".pa-onglets"); if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({ behavior: CALME ? "auto" : "smooth" });
    }
    window.addEventListener("hashchange", function () { var h = location.hash.replace("#", ""); if (h !== onglet && onglets.some(function (o) { return o[0] === h; })) aller(h); });
    async function recharger() {
      oublierBulle(); D.pass = await charger(cible, true);
      if (NOUVEAU) D.profil = await TH.rpc("mon_profil", cible ? { p_eleve: cible } : {}).catch(function () { return D.profil; });
      D.boutique = await TH.rpc("ma_boutique", cible ? { p_eleve: cible } : {}).catch(function () { return D.boutique; });
      dessiner(); majBulle();
      try { sessionStorage.setItem("th-profil-" + (cible || "moi"), JSON.stringify(Object.assign({ _t: Date.now() }, D))); } catch (e) {}
      if (window.TH_HUD_MAJ) window.TH_HUD_MAJ();
    }

    /* ----- Onglet Pass : piste verticale façon Brawl Stars ----- */
    function palierJeton(saison, rang) {
      var x = D.boutique && (D.boutique.paliers_jeton || []).filter(function (x) { return x.saison === saison && x.rang === rang; })[0];
      return x ? (x.jetons || 1) : 0;
    }
    function visuelRec(r, t) {
      return r.type === "avatar" ? avatar(r, t) : r.type === "badge" ? badge(r, t) : r.type === "ornement" ? cadre(null, Math.round(t * .8), (typeof eleve !== "undefined" && eleve && eleve.prenom) || "?", r.style)
        : r.type === "banniere" ? apercuBanniere(r.style, Math.round(t * .85)) : el("span", { class: "pa-titre-ico", texte: "“ ”" });
    }
    /* ----- Boutique (dans le profil) : filtres catégorie / rareté / recherche ----- */
    var BQF = { type: "tout", rar: "toutes", txt: "" };
    var TYPES_BQ = { avatar: "Avatars", titre: "Titres", ornement: "Ornements", banniere: "Bannières", badge: "Badges" };
    var TYPE_1 = { avatar: "Avatar", titre: "Titre", badge: "Badge", ornement: "Ornement", banniere: "Bannière" };
    function sectionBoutique() {
      var B = D.boutique, j = (B && B.jetons) || { dispo: 0, gagnes: 0 }, arts = (B && B.articles) || [];
      var sec = el("section", { class: "ps-bq" + (j.dispo ? " bq-dispo" : ""), id: "boutique" });
      sec.appendChild(el("div", { class: "bq-tete" }, [jetonIco(44), el("div", {}, [
        el("b", { texte: "Boutique" }),
      ]),
        el("span", { class: "bq-solde" + (j.dispo ? " on" : "") }, [el("b", { texte: j.dispo }), el("small", { texte: j.dispo > 1 ? "jetons" : "jeton" })])]));
      if (!arts.length) { sec.appendChild(el("p", { class: "bq-vide", texte: "Bientôt disponible" })); return sec; }
      var filtres = el("div", { class: "bq-filtres" }), grille = el("div", { class: "bq-grille" }), etat = el("p", { class: "ps-info bq-etat" });
      etat.hidden = true;
      function puces(titre, cle, liste) {
        if (liste.length < 2) return;
        var l = el("div", { class: "pa-choix bq-puces" }, [el("span", { class: "bq-lib", texte: titre })]);
        liste.forEach(function (x) {
          var b = el("button", { type: "button", class: (BQF[cle] === x[0] ? "actif " : "") + (x[2] || ""), texte: x[1] });
          b.onclick = function () { BQF[cle] = x[0]; [].forEach.call(l.querySelectorAll("button"), function (y) { y.classList.toggle("actif", y === b); }); remplir(); };
          l.appendChild(b);
        });
        filtres.appendChild(l);
      }
      var types = Object.keys(TYPES_BQ).filter(function (t) { return arts.some(function (a) { return a.recompense.type === t; }); });
      var rars = ["commun", "rare", "epique", "legendaire"].filter(function (r) { return arts.some(function (a) { return a.recompense.rarete === r; }); });
      puces("Catégorie", "type", [["tout", "Tout"]].concat(types.map(function (t) { return [t, TYPES_BQ[t]]; })));
      puces("Rareté", "rar", [["toutes", "Toutes"]].concat(rars.map(function (r) { return [r, RARETES[r], "r-" + r]; })));
      if (arts.length >= 8) {
        var q = el("input", { type: "search", class: "bq-cherche", placeholder: "Chercher…", value: BQF.txt });
        q.oninput = function () { BQF.txt = q.value; remplir(); };
        filtres.appendChild(q);
      }
      if (filtres.children.length) sec.appendChild(filtres);
      function remplir() {
        grille.innerHTML = "";
        var t = BQF.txt.trim().toLowerCase();
        var l = arts.filter(function (a) { var r = a.recompense;
          return (BQF.type === "tout" || r.type === BQF.type) && (BQF.rar === "toutes" || r.rarete === BQF.rar) && (!t || r.nom.toLowerCase().indexOf(t) >= 0); });
        l.sort(function (x, y) { return (x.possede ? 1 : 0) - (y.possede ? 1 : 0); });
        if (!l.length) grille.appendChild(el("p", { class: "aide", texte: "Aucun article." }));
        l.forEach(function (a) {
          var r = a.recompense, b = null, prix = a.prix || 1, ban = r.type === "banniere";
          var bloqueBan = ban && B.banniere_saison && !a.possede;
          if (moiMeme) {
            var peut = !a.possede && !bloqueBan && j.dispo >= prix;
            b = el("button", { class: "btn" + (peut ? " primary" : ""), type: "button" });
            if (a.possede) b.textContent = "Déjà à toi";
            else if (bloqueBan) b.textContent = "1 bannière par saison";
            else { b.appendChild(jetonIco(16)); b.appendChild(document.createTextNode(" " + prix + " · " + (j.dispo >= prix ? "Échanger" : "Il en faut " + prix))); }
            b.disabled = !peut;
            b.onclick = async function () {
              if (!confirm("Échanger " + prix + " jeton" + (prix > 1 ? "s" : "") + " contre « " + r.nom + " » ?" + (ban ? "\nUne seule bannière par saison." : ""))) return;
              b.disabled = true;
              try { D.boutique = await TH.rpc("echanger_jeton", { p_article: a.id }); await recharger(); var e2 = document.querySelector(".bq-etat"); if (e2) { e2.hidden = false; e2.textContent = "« " + r.nom + " » est à toi ! Équipe-le dans Personnaliser."; } }
              catch (e) { etat.hidden = false; etat.textContent = (e && e.message) || "Échange impossible."; b.disabled = false; }
            };
          } else if (a.possede) b = el("span", { class: "bq-possede", texte: "Possédé" });
          var prixEl = el("span", { class: "bq-prix" + (prix > 1 ? " cher" : "") }, [jetonIco(14), document.createTextNode(" " + prix)]);
          grille.appendChild(el("div", { class: "bq-art r-" + r.rarete + (a.possede ? " possede" : "") + (ban ? " bq-ban" : "") }, [
            el("span", { class: "bq-rar" }, [document.createTextNode(RARETES[r.rarete] || "")]), prixEl,
            el("span", { class: "bq-vis" }, [ban ? apercuBanniere(r.style, 84) : visuelRec(r, 60)]), el("b", { texte: r.nom }),
            el("small", { texte: (TYPE_1[r.type] || "") + (ban ? " · 1 par saison" : "") }), b]));
        });
      }
      remplir();
      sec.appendChild(grille); sec.appendChild(etat);
      return sec;
    }
    function allerBoutique() {
      var x = document.getElementById("boutique");
      if (x) { var hh = (document.querySelector("header.top") || { offsetHeight: 0 }).offsetHeight; window.scrollTo({ top: x.getBoundingClientRect().top + window.scrollY - hh - 12, behavior: "smooth" }); x.classList.remove("bq-flash"); void x.offsetWidth; x.classList.add("bq-flash"); }
    }

    function vuePass(corps, p) {
      if (!vueSaison) vueSaison = p.courante || (p.saisons[0] || {}).id;
      var bar = el("div", { class: "pa-choix pa-saisons" }), zoneRp = el("div", { class: "rp-zone" });
      function montrerSaison() {
        var sv = p.saisons.filter(function (x) { return x.id === vueSaison; })[0];
        [].forEach.call(bar.children, function (b) { b.classList.toggle("actif", b.dataset.s === String(vueSaison)); });
        if (!sv) return;
        if (moiMeme && sv.id === p.courante) nouveauxPaliers(p, sv, "moi");
        var ancien = zoneRp.firstChild, h = ancien ? ancien.offsetHeight : 0;
        if (h) zoneRp.style.minHeight = h + "px";      // pas de saut de page pendant le changement
        var neuf = passSaison(sv, p);
        if (ancien) zoneRp.replaceChild(neuf, ancien); else zoneRp.appendChild(neuf);
        requestAnimationFrame(function () { zoneRp.style.minHeight = ""; });
      }
      p.saisons.forEach(function (x) {
        var b = el("button", { type: "button", "data-s": x.id,
          texte: x.nom.split("·")[0].trim() + (x.statut === "en_cours" ? " ●" : x.statut === "a_venir" ? " 🔒" : " ✓") });
        b.onclick = function () { if (vueSaison === x.id) return; vueSaison = x.id; montrerSaison(); };
        bar.appendChild(b);
      });
      corps.appendChild(bar);
      corps.appendChild(zoneRp);
      montrerSaison();
    }

    /* ----- Pass de saison façon Clash Royale : une ligne, l'élève descend la piste ----- */
    var TYPES_P = { avatar: "Avatar", titre: "Titre", badge: "Badge", ornement: "Ornement", banniere: "Bannière", jeton: "Jetons de boutique", bientot: "Bientôt" };
    var ICO_OK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', ICO_CAD = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    function recupKey(s) { return "th-recup-" + (cible || "moi") + "-" + s.id; }
    function recuperes(s) {
      var k = recupKey(s), v = lsGet(k);
      if (v === null) { v = (s.paliers || []).filter(function (x) { return x.debloque; }).map(function (x) { return x.rang; }).join(","); lsSet(k, v); }
      return v.split(",").filter(Boolean).map(Number);
    }
    function recompensePalier(sv, pl) {
      var qj = palierJeton(sv.id, pl.rang);
      if (qj) return { nom: qj + " jetons", type: "jeton", rarete: qj >= 100 ? "epique" : qj >= 40 ? "rare" : "commun", qte: qj };
      return rec(pl.recompense) || { nom: "Récompense bientôt disponible", type: "bientot", rarete: "commun" };
    }
    function grosVisuel(r, t) {
      if (r.type === "jeton") return jetonIco(Math.round(t * .78));
      if (r.type === "bientot") return badge({ rarete: "commun" }, Math.round(t * .7), true);
      if (r.type === "avatar") return r.image ? el("img", { class: "rp-img", src: racine() + r.image.replace(/^\//, ""), alt: "" }) : avatar(r, Math.round(t * .8));
      if (r.type === "badge") return badge(r, Math.round(t * .78));
      if (r.type === "ornement") return cadre(null, Math.round(t * .62), eleve.prenom || "?", r.style);
      if (r.type === "banniere") return apercuBanniere(r.style, Math.round(t * .62));
      return el("span", { class: "rp-titre", texte: r.nom === "???" ? "?" : r.nom });
    }
    function finDans(sv) {
      if (sv.statut === "a_venir") return "Commence le " + dateCourte(sv.debut);
      if (sv.statut === "terminee") return "Terminée le " + dateCourte(sv.fin);
      var ms = new Date(sv.fin + "T23:59:59") - Date.now(), j = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
      return ms <= 0 ? "Dernier jour" : "Fin dans " + (j ? j + " j " : "") + h + " h";
    }
    function eclats(x, y, coul) {
      if (CALME) return;
      for (var k = 0; k < 24; k++) {
        var e = el("span", { class: "rp-eclat", style: "left:" + x + "px;top:" + y + "px;background:" + (k % 3 ? coul : "#fff") });
        document.body.appendChild(e);
        var a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 110;
        e.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * v + "px," + (Math.sin(a) * v + 40) + "px) rotate(" + Math.random() * 540 + "deg)", opacity: 0 }],
          { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = function () { this.effect.target.remove(); };
      }
    }
    var RP_PLACER = null;
    window.addEventListener("resize", function () { if (RP_PLACER) RP_PLACER(); });
    function passSaison(sv, p) {
      var paliers = sv.paliers || [], cl = eleve.classe, rec0 = moiMeme ? recuperes(sv) : null;
      var boite = el("section", { class: "rp" });
      var avMoi = rec(p.avatar);
      // affiche
      boite.appendChild(el("div", { class: "rp-affiche" }, [
        el("div", { class: "rp-heros" }, [avMoi && avMoi.image ? el("img", { src: racine() + avMoi.image.replace(/^\//, ""), alt: "" }) : cadre(avMoi, 96, eleve.prenom)]),
        el("div", { class: "rp-titres" }, [
          el("span", { class: "rp-sur", texte: COURT[cl] || "Pass de saison" }),
          el("h2", { texte: sv.nom.split("·")[0].trim() }),
          el("span", { class: "rp-fin", texte: finDans(sv) })])
      ]));
      // barre de niveau
      var obtenus = paliers.filter(function (x) { return x.debloque; }).length;
      var prochain = -1; paliers.some(function (x, i) { if (!x.debloque) { prochain = i; return true; } return false; });
      var avant = prochain > 0 ? paliers[prochain - 1].seuil : 0, apres = prochain >= 0 ? paliers[prochain].seuil : avant;
      var tube = el("i");
      boite.appendChild(el("div", { class: "rp-niveau" }, [
        el("span", { class: "rp-medaille", texte: obtenus }),
        el("div", { class: "rp-jauge" }, [
          el("div", { class: "rp-haut" }, [el("span", { texte: prochain >= 0 ? "Prochain palier" : "Pass terminé" }),
            el("b", { texte: prochain >= 0 ? nb(sv.points) + " / " + nb(apres) + " pts" : nb(sv.points) + " pts" })]),
          el("div", { class: "rp-tube" }, [tube])]),
        sv.id === p.courante && p.reserve > 0 ? el("span", { class: "rp-reserve", title: "Points en réserve pour la saison suivante", texte: "+" + nb(p.reserve) }) : null
      ]));
      remplir(tube, prochain < 0 ? 100 : apres > avant ? Math.max(0, Math.min(100, (sv.points - avant) / (apres - avant) * 100)) : 0);
      // piste
      var piste = el("div", { class: "rp-piste" }), fil = el("i"), moi = el("div", { class: "rp-moi" });
      piste.appendChild(el("div", { class: "rp-fil" }, [fil]));
      if (avMoi && avMoi.image) moi.style.backgroundImage = "url('" + racine() + avMoi.image.replace(/^\//, "") + "')"; else moi.appendChild(cadre(avMoi, 34, eleve.prenom));
      var rangs = paliers.map(function (pl, i) {
        var r = recompensePalier(sv, pl);
        var etat = pl.debloque ? (rec0 && rec0.indexOf(pl.rang) < 0 ? "pret" : "recup") : "verrou";
        var act = el("div", { class: "rp-action" });
        if (etat === "recup") act.innerHTML = '<span class="rp-ok">' + ICO_OK + '</span>';
        else if (etat === "verrou") act.innerHTML = '<span class="rp-cad">' + ICO_CAD + '</span>';
        else {
          var bt = el("button", { class: "rp-bouton", type: "button", texte: "Récupérer" });
          bt.onclick = function (e) { e.stopPropagation(); recuperer(sv, pl, r, bt); };
          act.appendChild(bt);
        }
        var sous = pl.en_attente ? "Dès le " + dateCourte(sv.debut) : etat === "verrou" && sv.statut === "en_cours" ? "Encore " + nb(Math.max(0, pl.seuil - sv.points)) + " pts" : "";
        var d = el("div", { class: "rp-rang " + etat + (i === prochain && sv.statut === "en_cours" ? " ici" : ""), style: "--r:var(--r-" + r.rarete + ")" }, [
          el("span", { class: "rp-num", texte: pl.rang }),
          el("div", { class: "rp-case" }, [
            el("span", { class: "rp-seuil", texte: nb(pl.seuil) + " pts" }),
            el("div", { class: "rp-objet" }, [grosVisuel(r, 96), r.qte ? el("span", { class: "rp-qte", texte: "×" + r.qte }) : null]),
            el("div", { class: "rp-infos" }, [el("b", { texte: r.nom }),
              el("small", {}, [el("span", { class: "rp-type", texte: TYPES_P[r.type] + (r.type === "bientot" ? "" : " · ") }), el("span", { class: "rp-rar", texte: r.type === "bientot" ? "" : (RARETES[r.rarete] || "") })]),
              sous ? el("small", { class: "rp-sous", texte: sous }) : null]),
            act])
        ]);
        if (r.type !== "bientot") { d.classList.add("rp-clic"); d.onclick = function () { if (r.type === "jeton") { if (NOUVEAU) ouvrir("boutique"); return; } ongletColl = r.type; aller("collection"); }; }
        piste.appendChild(d);
        return d;
      });
      if (!paliers.length) piste.appendChild(el("p", { class: "aide", texte: "Aucun palier pour cette saison." }));
      else piste.appendChild(moi);
      boite.appendChild(piste);
      // bas : prochaine grosse récompense
      var bas = el("div", { class: "rp-bas" });
      function majBas() {
        bas.innerHTML = "";
        var gros = -1; paliers.some(function (x, i) { var r = recompensePalier(sv, x); if (!x.debloque && (r.rarete === "epique" || r.rarete === "legendaire" || r.rarete === "holo")) { gros = i; return true; } return false; });
        var prets = [].slice.call(piste.querySelectorAll(".rp-rang.pret"));
        if (gros < 0 && !prets.length) { bas.hidden = true; return; }
        bas.hidden = false;
        if (gros >= 0) {
          var pg = paliers[gros], rg = recompensePalier(sv, pg);
          bas.style.setProperty("--r", "var(--r-" + rg.rarete + ")");
          bas.appendChild(el("span", { class: "rp-bvis" }, [grosVisuel(rg, 56)]));
          bas.appendChild(el("span", { class: "rp-btxt" }, [el("small", { texte: "Prochaine grosse récompense" }), el("b", { texte: rg.nom }),
            el("small", { texte: "Palier " + pg.rang + (sv.statut === "en_cours" ? " · encore " + nb(Math.max(0, pg.seuil - sv.points)) + " pts" : "") })]));
        }
        if (prets.length) {
          var b = el("button", { class: "rp-bouton rp-tout", type: "button", texte: "Récupérer (" + prets.length + ")" });
          b.onclick = function () { prets[0].scrollIntoView({ behavior: CALME ? "auto" : "smooth", block: "center" }); };
          bas.appendChild(b);
        }
      }
      boite.appendChild(bas);
      function placer() {
        if (!rangs.length || !moi.parentNode) return;
        var centre = function (i) { return rangs[i].offsetTop + rangs[i].offsetHeight / 2; }, y;
        if (prochain === 0) y = centre(0) - rangs[0].offsetHeight * .5 * (1 - Math.min(1, sv.points / Math.max(1, paliers[0].seuil)));
        else if (prochain < 0) y = centre(rangs.length - 1);
        else { var a = paliers[prochain - 1].seuil, b = paliers[prochain].seuil; y = centre(prochain - 1) + (centre(prochain) - centre(prochain - 1)) * Math.max(0, Math.min(1, (sv.points - a) / Math.max(1, b - a))); }
        moi.style.top = y + "px"; moi.setAttribute("data-pts", nb(sv.points) + " pts"); fil.style.height = Math.max(0, y) + "px";
        if (!moi.classList.contains("rp-place")) requestAnimationFrame(function () { moi.classList.add("rp-place"); fil.parentNode.classList.add("rp-place"); });
      }
      function recuperer(s, pl, r, bt) {
        var rc = bt.getBoundingClientRect(), coul = getComputedStyle(bt.closest(".rp-rang")).getPropertyValue("--r") || "#f5c04a";
        coul = getComputedStyle(document.documentElement).getPropertyValue("--r-" + r.rarete).trim() || "#f5c04a";
        eclats(rc.left + rc.width / 2, rc.top + rc.height / 2, coul);
        var l = recuperes(s); if (l.indexOf(pl.rang) < 0) l.push(pl.rang); lsSet(recupKey(s), l.join(","));
        var d = bt.closest(".rp-rang"); d.classList.remove("pret"); d.classList.add("recup");
        bt.parentNode.innerHTML = '<span class="rp-ok">' + ICO_OK + '</span>';
        majBas();
        if (window.TH_FX && window.TH_FX.reveler) {
          var v = r.type === "jeton" ? jetonIco(104) : r.type === "avatar" ? avatar(r, 112) : r.type === "banniere" ? apercuBanniere(r.style, 96)
            : r.type === "badge" ? badge(r, 104) : r.type === "ornement" ? cadre(null, 96, eleve.prenom || "?", r.style)
            : el("span", { class: "fx-plaque" }, [el("b", { texte: eleve.prenom || "Toi" }), el("small", { texte: r.nom })]);
          setTimeout(function () { window.TH_FX.reveler([{ nom: r.nom, rarete: r.rarete === "commun" && r.type === "jeton" ? null : r.rarete, type: r.type, typeNom: TYPES_P[r.type], visuel: v, sous: "Palier " + pl.rang + " · " + (s.nom || "").split("·")[0].trim() }], {}); }, CALME ? 0 : 250);
        }
      }
      majBas();
      requestAnimationFrame(function () {
        placer();
        if (moiMeme && moi.parentNode) setTimeout(function () { var r = moi.getBoundingClientRect(); if (r.top > innerHeight * .75 || r.top < 0) moi.scrollIntoView({ behavior: CALME ? "auto" : "smooth", block: "center" }); }, 500);
      });
      RP_PLACER = placer;
      boite.appendChild(el("p", { class: "aide pa-jour", texte: "Entraînement et jeux aujourd'hui : " + nb(p.entrainement_jour) + " / " + nb(p.plafond_jour) + " pts." }));
      return boite;
    }

    /* ----- Onglet Badges ----- */
    function vueBadges(corps, p) {
      var badges = (p.recompenses || []).filter(function (r) { return r.type === "badge"; });
      var vitrine = (p.vitrine || []).slice();
      var obt = badges.filter(function (b) { return possede(b.id); }).length;
      corps.appendChild(el("div", { class: "bg-tete" }, [
        el("div", {}, [el("h2", { texte: obt + " / " + badges.length + " badges" })]),
        el("div", { class: "pa-barre bg-barre" }, [el("i", { style: "width:" + (badges.length ? obt / badges.length * 100 : 0) + "%" })])
      ]));
      var groupes = {}, ordre = [];
      badges.forEach(function (b) {
        var k = b.regle && REGLES[b.regle.type] ? REGLES[b.regle.type][0] : (b.condition === "pass" ? "Pass" : "Spéciaux");
        if (!groupes[k]) { groupes[k] = []; ordre.push(k); } groupes[k].push(b);
      });
      ordre.forEach(function (k) {
        corps.appendChild(el("h3", { class: "pa-seq", texte: k }));
        var g = el("div", { class: "bg-grille" });
        groupes[k].forEach(function (b) {
          var ok = possede(b.id), dans = vitrine.indexOf(b.id) >= 0;
          var val = b.regle && p.stats ? Number(p.stats[b.regle.type]) || 0 : null, seuil = b.regle ? Number(b.regle.seuil) || 0 : null;
          var prog = !ok && val != null && seuil ? el("span", { class: "bg-prog" }, [el("span", { class: "pa-act-b" }, [el("i", { style: "width:" + Math.min(100, val / seuil * 100) + "%" })]),
            el("small", { texte: nb(Math.min(val, seuil)) + " / " + nb(seuil) })]) : null;
          var c = el(ok && moiMeme ? "button" : "div", { class: "bg-carte r-" + b.rarete + (ok ? " ok" : "") + (dans ? " vitrine" : ""), type: ok && moiMeme ? "button" : null }, [
            badge(b, 62, !ok && b.nom === "???"),
            el("b", { texte: b.nom }),
            el("small", { texte: regleTexte(b.regle) || conditionTexte(b) }),
            prog,
            dans ? el("span", { class: "bg-epingle", texte: "📌 En vitrine" }) : null
          ]);
          if (!(ok && moiMeme)) c.removeAttribute("type");
          if (ok && moiMeme) c.onclick = async function () {
            var v = vitrine.slice(), i = v.indexOf(b.id);
            if (i >= 0) v.splice(i, 1); else { if (v.length >= 5) v.shift(); v.push(b.id); }
            c.disabled = true;
            try { await TH.rpc("vitrine_definir", { p_badges: v }); await recharger(); } catch (e) { c.disabled = false; }
          };
          g.appendChild(c);
        });
        corps.appendChild(g); cascade(g);
      });
    }

    /* ----- Onglet Collection : avatars, titres, ornements, bannières ----- */
    function vueCollection(corps, p) {
      var TYPES = [["avatar", "Avatars"], ["titre", "Titres"], ["banniere", "Bannières"]];
      if (!TYPES.some(function (t) { return t[0] === ongletColl; })) ongletColl = "avatar";
      var ob = el("div", { class: "pa-choix" });
      TYPES.forEach(function (o) {
        var n = (p.recompenses || []).filter(function (r) { return r.type === o[0]; }).length;
        var k = (p.recompenses || []).filter(function (r) { return r.type === o[0] && possede(r.id); }).length;
        var b = el("button", { type: "button", class: ongletColl === o[0] ? "actif" : "", texte: o[1] + " · " + k + "/" + n });
        b.onclick = function () { ongletColl = o[0]; dessiner(); };
        ob.appendChild(b);
      });
      corps.appendChild(ob);
      var aides = { avatar: "ton portrait, visible par toute la classe", titre: "affiché sous ton nom, il donne aussi ton curseur de souris de la même rareté", ornement: "le cadre autour de ton avatar et de ta fiche quand on te survole", banniere: "le fond de ton profil et de ta fiche ; elle donne aussi le cadre de ton avatar, de la même rareté" };

      var grille = el("div", { class: "pa-grille" + (ongletColl === "banniere" ? " larges" : "") });
      var ordreR = { commun: 0, rare: 1, epique: 2, legendaire: 3, holo: 4 };
      (p.recompenses || []).filter(function (r) { return r.type === ongletColl; })
        .sort(function (a, b) { return ordreR[a.rarete] - ordreR[b.rarete]; })
        .forEach(function (r) {
          var ok = possede(r.id), equipe = p[ongletColl] === r.id;
          var vis = ongletColl === "avatar" ? avatar(ok ? r : { symbole: "🔒", couleur: "#2e2e36" }, 54)
            : ongletColl === "ornement" ? cadre(rec(p.avatar), 48, eleve.prenom, r.style)
            : ongletColl === "banniere" ? apercuBanniere(r.style, 70)
            : el("span", { class: "pa-titre-ico", texte: ok ? "“ ”" : "🔒" });
          var b = el("button", { type: "button", class: "pa-objet r-" + r.rarete + (ok ? "" : " verrou") + (equipe ? " equipe" : ""),
            title: ok ? (equipe ? "Équipé · cliquer pour retirer" : "Équiper") : conditionTexte(r) }, [
            vis, el("span", { class: "pa-nom", texte: r.nom }), puceRarete(r.rarete),
            el("span", { class: "pa-type", texte: ok ? (equipe ? "✓ Équipé" : (moiMeme ? "Équiper" : "Obtenu")) : conditionTexte(r) })
          ]);
          if (ok && moiMeme) b.onclick = async function () {
            b.disabled = true; b.classList.add("pa-clic");
            try { await TH.rpc("equiper", { p_type: ongletColl, p_recompense: equipe ? null : r.id }); await recharger();
              if (ongletColl === "banniere" && window.TH_AMB) TH_AMB.rafraichir(); } catch (e) { b.disabled = false; if (window.TH_APERCU_ELEVE) alert(e.message); }
          };
          if (!moiMeme) b.disabled = true;
          grille.appendChild(b);
        });
      corps.appendChild(grille); cascade(grille);
    }
    function majBulle() {
      TH.rpc("mon_equipement").then(function (d) {
        try { sessionStorage.setItem("th-equip", JSON.stringify(d)); } catch (e) {}
        var b = document.querySelector(".pa-bulle");
        if (b) { b.replaceChild(cadre(d.avatar, 26, acces.prenom, d.ornement), b.firstChild); b.classList.remove("pa-pop"); void b.offsetWidth; b.classList.add("pa-pop"); }
      }).catch(function () {});
    }

    /* ----- Onglet Activités ----- */
    function vueActivites(corps) {
      var prog = {}; D.prog.forEach(function (x) { prog[x.ressource] = x; });
      var res = (window.CATALOGUE || []).filter(function (r) { return r.classe === eleve.classe && r.fichier && r.en_ligne && !/^https?:/.test(r.fichier) && r.type !== "lien"; });
      if (!res.length) { corps.appendChild(el("div", { class: "vide", texte: "Aucune ressource en ligne pour l'instant." })); return; }
      var parSeq = {}, ordre = [];
      res.forEach(function (r) { var k = r.sequence || "Autres"; if (!parSeq[k]) { parSeq[k] = []; ordre.push(k); } parSeq[k].push(r); });
      ordre.forEach(function (seq) {
        corps.appendChild(el("h3", { class: "pa-seq", texte: seq }));
        var l = el("div", { class: "pa-acts" });
        parSeq[seq].forEach(function (r) {
          var id = r.classe + "/" + r.fichier, g = prog[id], a = D.acts[id];
          var pct = g ? (g.termine ? 100 : Math.round(Number(g.avancement) || 0)) : 0;
          var etat = g ? (g.termine ? "Terminé" + (g.score != null ? " · " + String(g.score).replace(".", ",") + "/20" : "") : (g.avancement != null ? pct + " %" : "Commencé")) : "Pas commencé";
          var puce = !a ? null : a.statut === "ferme" ? el("span", { class: "pa-statut ferme", texte: "🔒 Fermée" })
            : a.gagne != null && ((g && g.termine) || a.suspect) ? el("span", { class: "pa-statut gagne", texte: (a.suspect ? "⏳ " : "✓ +") + (a.suspect ? "en attente du prof" : a.gagne + " pts") })
            : a.statut === "revision" ? el("span", { class: "pa-statut", texte: "Révision" }) : null;
          var i = el("i");
          var ligne = el(moiMeme ? "a" : "div", { class: "pa-act" + (g && g.termine ? " fini" : ""), href: moiMeme ? racine() + "voir.html?r=" + encodeURIComponent(id) : null }, [
            el("span", { class: "pa-act-t" }, [el("b", { texte: r.titre }), el("small", { texte: etat + (g && g.maj_le ? " · " + new Date(g.maj_le).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "") })]),
            el("span", { class: "pa-act-b" }, [i]), puce]);
          if (!moiMeme) ligne.removeAttribute("href");
          remplir(i, pct);
          l.appendChild(ligne);
        });
        corps.appendChild(l); cascade(l);
      });
    }

    /* ----- Onglet Points ----- */
    function vuePoints(corps, p) {
      var t = el("table", { class: "pa-table" });
      // Élève : seulement les points définitifs (activité terminée, quiz, bonus…), pas le provisoire versé en cours d'activité
      var lignes = (p.journal || []).filter(function (x) { return !moiMeme || x.source !== "avancement"; });
      lignes.forEach(function (x) {
        var quoi = x.ressource ? titreRessource(x.ressource) : (SOURCES[x.source] || x.source);
        var note = x.suspect && x.points === 0 ? " · terminé trop vite, en attente du prof" : "";
        t.appendChild(el("tr", {}, [
          el("td", { texte: new Date(x.cree_le).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) }),
          el("td", { texte: (SOURCES[x.source] || x.source) }), el("td", { texte: quoi + note }),
          el("td", { class: "pa-pts", texte: (x.points > 0 ? "+" : "") + x.points })]));
      });
      if (!lignes.length) t.appendChild(el("tr", {}, [el("td", { texte: "Termine une activité pour gagner tes premiers points." })]));
      corps.appendChild(t);
    }


    /* =================== Nouveau profil (classes du pass : rang, saison, badges) =================== */
    var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
    function chev() { var s = el("span", { class: "ps-chev" }); s.innerHTML = CHEV; return s; }
    function cfgClasse() { return (window.TH_CLASSES || []).filter(function (c) { return c.id === eleve.classe; })[0] || {}; }
    function seqSaison() { return cfgClasse().saisons || {}; }
    function ordreSequences() { var o = (cfgClasse().sequences || []).slice(); (cfgClasse().onglets || []).forEach(function (g) { (g.sequences || []).forEach(function (s) { o.push(s); }); }); return o; }
    function mode() { return cfgClasse().profil || {}; }
    var ANNUEL = !!mode().annuel, SANS_RANG = mode().rang === false, BADGES_BIENTOT = mode().badges === "bientot";
    /* « pass-perf » : seulement les badges du pass et les badges de performance (pas de succès par activité) */
    function badgesVisibles() {
      var bs = (D.profil && D.profil.badges) || [];
      if (mode().badges !== "pass-perf") return bs;
      var ids = {};
      ((D.pass && D.pass.saisons) || []).forEach(function (x) { (x.paliers || []).forEach(function (p) { if (p.recompense) ids[p.recompense] = 1; }); });
      return bs.filter(function (b) { return ids[b.id] || (b.regle && (b.regle.type === "perf" || b.regle.type === "legende")); });
    }
    function court(seq) {
      var t = String(seq || "").replace(/^[^·]*·\s*/, "").replace(/^Comment\s+/i, "").replace(/\s*\?\s*$/, "");
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
    function saisonsTriees() { return (D.profil.saisons || []).slice().sort(function (a, b) { return a.debut < b.debut ? -1 : 1; }); }
    function numeroCourant() { var l = saisonsTriees(); for (var i = 0; i < l.length; i++) if (l[i].id === D.profil.courante) return i + 1; return 1; }
    function sequencesDe(n) { if (ANNUEL) return ordreSequences(); var m = seqSaison(); return ordreSequences().filter(function (s) { return m[s] === n; }); }
    function idRes(r) { return r.classe + "/" + r.fichier; }
    function ressourcesDe(seq) {
      return (window.CATALOGUE || []).filter(function (r) {
        return r.classe === eleve.classe && r.sequence === seq && r.fichier && r.en_ligne && !/^https?:/.test(r.fichier) && (r.type === "activite" || r.type === "td")
          && !estDefi(idRes(r));
      });
    }
    function estDefi(id) { return (D.profil.defis || []).some(function (d) { return d.ressource === id; }); }
    function defiDe(seq) {
      return (D.profil.defis || []).filter(function (d) {
        var r = (window.CATALOGUE || []).filter(function (x) { return idRes(x) === d.ressource; })[0];
        return r && r.sequence === seq;
      })[0];
    }
    function progDe(id) { return D.prog.filter(function (x) { return x.ressource === id; })[0]; }
    function rangDe(perf) { var s = [0].concat(D.profil.seuils || []), i = 0; s.forEach(function (v, k) { if (perf >= v) i = k; }); return Math.min(i, 3); }
    function seuilsRangs() { return [0].concat(D.profil.seuils || [1000, 3000, 5000]); }
    function pctTexte(b) { return b.pct + " % " + (D.profil.nb_eleves > 1 ? "de la classe" : ""); }
    function dateFr(d) { return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); }
    function texteBadge(b) {
      var r = b.regle;
      if (r && r.type === "score_min") {
        var l = r.ressources || [], m = Number(r.min) || 0;
        if (l.length === 1 && estDefi(l[0])) return m ? "Obtenir " + Math.round(m / 20 * 100) + " % ou plus au grand défi de fin de séquence." : "Participer au grand défi de fin de séquence, quel que soit le score.";
        return (m ? "Obtenir au moins " + String(m).replace(".", ",") + "/20 à " : "Terminer ") + (l.length === 1 ? "« " + titreRessource(l[0]) + " »" : l.length + " activités") + ".";
      }
      if (r && r.type === "legende") return "Succès ultime : atteindre le rang " + NOMS_RANGS[3] + " et réussir toutes les activités de l'année à 20/20. Vérifié à la fin de la dernière saison.";
      if (r && r.type === "perf") return "Atteindre " + nb(r.seuil) + " points de performance.";
      if (r) return (regleTexte(r) || "Automatique") + ".";
      if (b.ressources && b.ressources.length) return "Terminer " + (b.ressources.length === 1 ? "« " + titreRessource(b.ressources[0]) + " »" : b.ressources.length + " activités") + ".";
      return "Dans le pass ou donné par ton professeur.";
    }
    function badgeDefi(b) { return b.regle && b.regle.type === "score_min" && (b.regle.ressources || []).some(estDefi); }
    function ligneActivite(r) {
      var id = idRes(r), g = progDe(id), gain = (D.profil.gains || {})[id], a = (D.profil.activites || {})[id];
      var st = g && g.termine ? "ok" : g ? "cours" : "afaire";
      var info = st === "ok" ? "Terminé" + (g.score != null ? " · " + String(g.score).replace(".", ",") + "/20" : "") + (gain && gain.perf ? " · perf +" + gain.perf : "")
        : st === "cours" ? "En cours" + (g.avancement != null ? " · " + Math.round(+g.avancement) + " %" : "") : "À faire";
      // Les points ne s'affichent qu'une fois l'activité terminée (pas le provisoire en cours de route)
      var fini = st === "ok" && gain;
      var pts = fini ? "+" + nb(gain.points) + " pts" : a ? "jusqu'à " + nb(a.points + a.bonus_max) : "";
      var ligne = el(moiMeme ? "a" : "div", { class: "ps-act " + st + (r.partie ? " " + r.partie : "") }, [
        el("span", { class: "ps-st", texte: st === "ok" ? "✓" : st === "cours" ? "…" : "" }),
        el("span", { class: "ps-act-t" }, [el("b", { texte: r.titre }), el("small", { texte: info })]),
        el("span", { class: "ps-pts" + (fini ? "" : " faible"), texte: pts })]);
      if (moiMeme) ligne.setAttribute("href", racine() + "voir.html?r=" + encodeURIComponent(id));
      return ligne;
    }
    function pli(titre, droite, contenu, cls, ouvert) {
      var d = el("details", { class: "ps-pli" + (cls ? " " + cls : "") });
      if (ouvert) d.open = true;
      d.appendChild(el("summary", {}, [el("b", { texte: titre }), el("span", { texte: droite })]));
      d.appendChild(el("div", { class: "ps-pli-in" }, contenu));
      return d;
    }

    /* ----- Panneau (en bas sur téléphone, au centre sur ordinateur) ----- */
    var PAN = null, panVue = null, panArg = null, focusAvant = null;
    function panneau() {
      if (PAN) return PAN;
      var voile = el("div", { class: "ps-voile" });
      var ret = el("button", { class: "ps-ic ps-retour", type: "button", "aria-label": "Retour" }); ret.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 6-6 6 6 6"/></svg>';
      var fer = el("button", { class: "ps-ic", type: "button", "aria-label": "Fermer" }); fer.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      var titre = el("h2", { id: "ps-titre" });
      var corps = el("div", { class: "ps-corps" });
      var sec = el("section", { class: "ps-pan", role: "dialog", "aria-modal": "true", "aria-labelledby": "ps-titre" }, [el("div", { class: "ps-tete" }, [ret, titre, fer]), corps]);
      document.body.appendChild(voile); document.body.appendChild(sec);
      PAN = { voile: voile, sec: sec, titre: titre, corps: corps, ret: ret };
      fer.onclick = fermer; voile.onclick = fermer;
      ret.onclick = function () { ouvrir(ret._vers || "badges"); };
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panVue) fermer(); });
      return PAN;
    }
    var TITRES = { boutique: "Boutique", pass: "Pass de saison", collection: "Personnaliser", activites: "Toutes mes activités", points: "Historique des points", rang: "Rang annuel", saison: "Activités de la saison", badges: "Badges" };
    function ouvrir(vue, arg) {
      if (vue === "boutique") { if (!PAGE_BQ()) { location.href = racine() + "boutique/index.html"; return; } if (panVue) fermer(); allerBoutique(); return; }
      var p = panneau();
      if (!panVue) focusAvant = document.activeElement;
      var memeVue = panVue === vue && panArg === arg;
      panVue = vue; panArg = arg;
      remplirPanneau(memeVue);
      p.voile.classList.add("ouvert"); p.sec.classList.add("ouvert"); document.body.classList.add("ps-fige");
      try { history.replaceState(null, "", location.search + "#" + vue); } catch (e) {} try { window.dispatchEvent(new Event("th-hash")); } catch (e) {}
    }
    function remplirPanneau(garderDefilement) {
      var p = PAN, haut = garderDefilement ? p.corps.scrollTop : 0;
      p.corps.innerHTML = ""; p.titre.textContent = panVue === "pass" && ANNUEL ? "Pass de l'année" : TITRES[panVue] || "";
      p.ret.hidden = panVue !== "badge"; p.ret._vers = "badges";
      ({ pass: function (c) { vuePass(c, D.pass); }, collection: function (c) { vueCollection(c, D.pass); }, activites: function (c) { vueActivites(c); },
         points: function (c) { vuePoints(c, D.pass); }, rang: vueRang, saison: vueSaison2, badges: vueBadges2, badge: vueFiche })[panVue](p.corps, panArg);
      p.corps.scrollTop = haut;
    }
    function fermer() {
      if (!PAN) return;
      PAN.voile.classList.remove("ouvert"); PAN.sec.classList.remove("ouvert"); document.body.classList.remove("ps-fige");
      panVue = null; panArg = null;
      try { history.replaceState(null, "", location.search); } catch (e) {} try { window.dispatchEvent(new Event("th-hash")); } catch (e) {}
      if (focusAvant && focusAvant.focus) focusAvant.focus({ preventScroll: true });
    }

    /* ----- Page ----- */
    // Série de jours à la question du jour : actuelle et record
    function compteurSerie() {
      var act = D.hud && D.hud.serie != null ? D.hud.serie : 0, rec = Math.max(act, Number(((D.pass || {}).stats || {}).serie) || 0);
      return el("div", { class: "ps-serie" }, [el("span", { class: "ps-serie-f" }, [el("img", { src: racine() + "assets/icones/serie.png", alt: "" })]),
        el("span", {}, [el("b", { texte: act + " jour" + (act > 1 ? "s" : "") + " de série" })])]);
    }
    function dessinerNouveau() {
      zone.innerHTML = "";
      if (PAGE_BQ()) { zone.classList.add("ps-page", "bq-page"); zone.appendChild(D.boutique ? sectionBoutique() : el("p", { class: "aide", texte: "Bientôt disponible" })); return; }
      zone.classList.add("ps-page");
      if (!moiMeme) zone.appendChild(el("div", { class: "pa-vue-prof" }, [
        document.createTextNode("Vue prof · profil de " + eleve.prenom + " " + eleve.nom + " (lecture seule)"),
        el("a", { class: "btn", href: racine() + "prof/index.html#pass", texte: "← Espace prof" })]));
      var cov = couverture(); cov.classList.add("ps-cover");
      if (BADGES_BIENTOT || mode().badges === "pass-perf") cov.classList.add("ps-sans-badges"); zone.appendChild(cov);
      var P = D.profil, l = saisonsTriees(), n = numeroCourant(), s = l[n - 1] || {};
      // Bandeau de saison → pass
      var seqs = sequencesDe(n);
      if (ANNUEL) {
        var segA = el("span", { class: "ps-segs", style: "grid-template-columns:repeat(" + Math.max(1, seqs.length) + ",1fr)" });
        var nomsA = el("span", { class: "ps-noms", style: "grid-template-columns:repeat(" + Math.max(1, seqs.length) + ",1fr)" });
        seqs.forEach(function (q) {
          var rs = ressourcesDe(q), f = rs.filter(function (r) { var g = progDe(idRes(r)); return g && g.termine; }).length;
          var fini = rs.length && f === rs.length;
          segA.appendChild(el("i", { class: fini ? "" : "" }, [el("u", { style: "width:" + (rs.length ? f / rs.length * 100 : 0) + "%" })]));
          nomsA.appendChild(el("span", { class: fini ? "fini" : rs.length ? "en" : "", texte: (fini ? "✓ " : "") + court(q) }));
        });
        var banA = el("button", { class: "ps-saison", type: "button" }, [
          el("span", { class: "ps-sh" }, [el("b", { texte: "Pass de l'année" }), el("span", { class: "ps-n", texte: "palier " + (s.debloques || 0) + " / " + (s.paliers || 0) }), chev()]),
          el("span", { class: "ps-jauge" }, [el("i", { style: "width:" + (s.objectif ? Math.min(100, s.points / s.objectif * 100) : 0) + "%" })])]);
        banA.onclick = function () { vueSaison = s.id; ouvrir("pass"); };
        zone.appendChild(banA);
      }
      var seg = el("span", { class: "ps-segs", style: "grid-template-columns:repeat(" + Math.max(1, l.length) + ",1fr)" });
      var noms = el("span", { class: "ps-noms", style: "grid-template-columns:repeat(" + Math.max(1, l.length) + ",1fr)" });
      l.forEach(function (x, k) {
        var pct = x.statut === "terminee" ? 100 : x.statut === "en_cours" ? Math.min(100, x.objectif ? x.points / x.objectif * 100 : 0) : 0;
        seg.appendChild(el("i", { class: k + 1 === n ? "en" : "" }, [el("u", { style: "width:" + pct + "%" })]));
        var sq = sequencesDe(k + 1)[0];
        noms.appendChild(el("span", { class: k + 1 === n ? "en" : x.statut === "terminee" ? "fini" : "", texte: (x.statut === "terminee" ? "✓ " : "") + (sq ? court(sq) : "S" + (k + 1)) }));
      });
      var ban = el("button", { class: "ps-saison", type: "button" }, [
        el("span", { class: "ps-sh" }, [el("b", { texte: "Saison " + n }), el("span", { class: "ps-n", texte: n + " / " + l.length })]),
        seg, noms,
        el("span", { class: "ps-lien" }, [document.createTextNode("Pass de saison · palier " + (s.debloques || 0) + " / " + (s.paliers || 0)), chev()])]);
      ban.onclick = function () { vueSaison = s.id; ouvrir("pass"); };
      if (!ANNUEL) zone.appendChild(ban);

      // Tuile rang
      var perf = Number(P.perf) || 0, ri = rangDe(perf), se = seuilsRangs(), suiv = se[ri + 1];
      var tR = el("button", { class: "ps-tuile", type: "button" }, [
        el("span", { class: "ps-ic-t" }, [embleme(ri)]),
        el("span", { class: "ps-tx" }, [
          el("span", { class: "ps-h" }, [el("b", { texte: "Rang " + (ri + 1) + " · " + NOMS_RANGS[ri] }), el("span", { class: "ps-chiffre", texte: suiv ? nb(perf) + " / " + nb(suiv) : nb(perf) + " pts" })]),
          el("span", { class: "ps-jauge" }, [el("i", { style: "width:" + (suiv ? Math.min(100, (perf - se[ri]) / (suiv - se[ri]) * 100) : 100) + "%" })]),
        ]),
        chev()]);
      tR.onclick = function () { ouvrir("rang"); };
      if (!SANS_RANG) zone.appendChild(tR);

      // Tuile activités de la saison
      var tot = 0, fait = 0, resume = [];
      seqs.forEach(function (q) {
        var rs = ressourcesDe(q), f = rs.filter(function (r) { var g = progDe(idRes(r)); return g && g.termine; }).length;
        tot += rs.length; fait += f; if (rs.length) resume.push(court(q) + " " + f + " / " + rs.length);
      });
      var anneau = el("span", { class: "ps-ic-t" }); var rr = 2 * Math.PI * 23;
      anneau.innerHTML = '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="23" fill="none" stroke="var(--border-2,#27313c)" stroke-width="5"/><circle cx="28" cy="28" r="23" fill="none" stroke="var(--accent,#3fd6c6)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (tot ? rr * fait / tot : 0) + ' 999" transform="rotate(-90 28 28)"/><text x="28" y="33" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">' + (tot ? Math.round(fait / tot * 100) : 0) + '%</text></svg>';
      var tA = el("button", { class: "ps-tuile", type: "button" }, [anneau,
        el("span", { class: "ps-tx" }, [
          el("span", { class: "ps-h" }, [el("b", { texte: ANNUEL ? "Activités de l'année" : "Activités de la saison" }), el("span", { class: "ps-chiffre", texte: fait + " / " + tot })]),
          el("span", { class: "ps-jauge" }, [el("i", { style: "width:" + (tot ? fait / tot * 100 : 0) + "%" })])]),
        chev()]);
      tA.onclick = function () { ouvrir("saison"); };
      zone.appendChild(tA);

      // Tuile badges
      var bs = badgesVisibles(), ob = bs.filter(function (b) { return b.obtenu; });
      var dern = ob.filter(function (b) { return b.obtenu_le; }).sort(function (a, b) { return a.obtenu_le < b.obtenu_le ? 1 : -1; })[0];
      var tB = el("button", { class: "ps-tuile", type: "button" }, [
        el("span", { class: "ps-ic-t" }, [dern ? badge(dern, 50) : badge({ rarete: "commun", symbole: "ic:etoile" }, 50, true)]),
        el("span", { class: "ps-tx" }, [
          el("span", { class: "ps-h" }, [el("b", { texte: "Badges" }), el("span", { class: "ps-chiffre", texte: ob.length + " / " + bs.length })]),
        ]),
        chev()]);
      tB.onclick = function () { ouvrir("badges"); };
      if (BADGES_BIENTOT) {
        tB = el("button", { class: "ps-tuile", type: "button" }, [
          el("span", { class: "ps-ic-t" }, [badge({ rarete: "commun" }, 50, true)]),
          el("span", { class: "ps-tx" }, [el("span", { class: "ps-h" }, [el("b", { texte: "Badges" }), el("span", { class: "ps-chiffre", texte: "Bientôt" })])]), chev()]);
        tB.onclick = function () { ouvrir("badges"); };
      }
      zone.appendChild(tB);

      // Boutique (jetons), directement dans le profil
      var BQ = D.boutique;
      var avecBoutique = !!BQ;

      // Liens secondaires
      var liens = el("div", { class: "ps-liens" });
      [["activites", "Toutes mes activités"], ["points", "Historique des points"]].forEach(function (x) {
        var b = el("button", { class: "btn", type: "button", texte: x[1] }); b.onclick = function () { if (x[0] === "collection") ongletColl = "avatar"; ouvrir(x[0]); }; liens.appendChild(b);
      });
      if (!ANNUEL) zone.appendChild(liens);
      cascade(zone);
      if (panVue) remplirPanneau(true);
    }

    /* ----- Panneau Rang ----- */
    function vueRang(c) {
      var perf = Number(D.profil.perf) || 0, se = seuilsRangs(), ri = rangDe(perf);
      var recs = (D.pass.recompenses || []).filter(function (r) { return r.regle && r.regle.type === "perf"; });
      c.appendChild(el("p", { class: "ps-info", texte: "Ton rang se gagne avec tes points de performance (ta réussite au-dessus de 10/20, aux activités et aux grands défis). Ils s'additionnent toute l'année." }));
      NOMS_RANGS.forEach(function (nom, i) {
        var atteint = perf >= se[i], ici = i === ri;
        var gains = recs.filter(function (r) { var v = Number(r.regle.seuil) || 0; return v >= se[i] && (i === 3 || v < se[i + 1]); });
        var bulle = el("span", { class: "ps-bulle", role: "tooltip" }, [el("b", { texte: atteint ? "Débloqué" : "À débloquer" })].concat(
          gains.length ? gains.map(function (r) { return el("span", { texte: ({ avatar: "Avatar", titre: "Titre", badge: "Badge", ornement: "Ornement", banniere: "Bannière" })[r.type] + " « " + r.nom + " »" }); })
            : [el("span", { texte: i === 0 ? "Ton profil de départ" : "Récompenses à venir" })]));
        var b = el("button", { type: "button", class: "ps-rang" + (atteint ? "" : " futur") + (ici ? " ici" : ""), style: "--c:" + METAUX[i].c }, [
          embleme(i, !atteint),
          el("span", { class: "ps-rang-t" }, [el("b", { texte: nom }), el("span", { class: "ps-pill", texte: nb(se[i]) + " pts perf" }), ici ? el("span", { class: "ps-ici", texte: moiMeme ? "TU ES ICI" : "ICI" }) : null]),
          el("span", { class: "ps-i", texte: "i", "aria-hidden": "true" }), bulle]);
        b.onclick = function () { var d = b.classList.contains("montre"); [].forEach.call(c.querySelectorAll(".ps-rang.montre"), function (x) { x.classList.remove("montre"); }); if (!d) b.classList.add("montre"); };
        c.appendChild(b);
      });
      var ult = badgesVisibles().filter(function (b) { return b.regle && b.regle.type === "legende"; })[0];
      if (ult) { c.appendChild(el("h3", { class: "ps-sous", texte: "Au-delà du rang " + NOMS_RANGS[3] })); c.appendChild(blocUltime(ult)); }
    }
    function blocUltime(b) {
      var x = el("button", { class: "ps-ultime" + (b.obtenu ? " ok" : ""), type: "button" }, [
        el("span", { class: "ps-ult-b" }, [badge(b, 62, false)]),
        el("span", {}, [el("span", { class: "ps-rar r-holo", texte: "Holo · succès ultime" }), el("b", { texte: b.nom }), el("small", { texte: texteBadge(b) })])]);
      x.onclick = function () { ouvrir("badge", b.id); };
      return x;
    }

    /* ----- Panneau Activités de la saison ----- */
    function vueSaison2(c) {
      var l = saisonsTriees(), n = numeroCourant(), s = l[n - 1] || {};
      PAN.titre.textContent = ANNUEL ? "Activités de l'année" : "Saison " + n + (s.nom && s.nom.indexOf("·") > 0 ? " · " + s.nom.split("·").slice(1).join("·").trim() : "");
      if (!ANNUEL) c.appendChild(el("p", { class: "ps-info" }, [el("b", { texte: "Pass : " + nb(s.points) + " / " + nb(s.objectif) + " pts" }), document.createTextNode(" cette saison · "),
        el("b", { texte: "Performance : +" + nb(D.profil.perf_saison) + " pts" }), document.createTextNode(" pour ton rang.")]));
      var seqs = sequencesDe(n);
      if (!seqs.length) c.appendChild(el("p", { class: "aide", texte: "Aucune séquence n'est encore rattachée à cette saison." }));
      seqs.forEach(function (q) {
        var rs = ressourcesDe(q), f = rs.filter(function (r) { var g = progDe(idRes(r)); return g && g.termine; }).length;
        if (rs.length) c.appendChild(pli(court(q), f + " / " + rs.length, rs.map(ligneActivite)));
        else if (ANNUEL) c.appendChild(el("div", { class: "ps-pli ps-vide" }, [el("span", { texte: court(q) }), el("small", { texte: "bientôt" })]));
        var d = defiDe(q);
        if (d) c.appendChild(blocDefi(d, q));
      });
    }
    function blocDefi(d, q) {
      var req = d.requis || [], ok = req.filter(function (x) { var g = progDe(x); return g && g.termine; }).length;
      var ouvert = d.statut === "ouvert";
      var paliers = badgesVisibles().filter(function (b) { return b.regle && b.regle.type === "score_min" && (b.regle.ressources || []).indexOf(d.ressource) >= 0; })
        .sort(function (a, b) { return (Number(a.regle.min) || 0) - (Number(b.regle.min) || 0); });
      var contenu = [
        el("div", { class: "ps-cond" }, [el("span", { class: "ps-h" }, [el("span", { texte: "Termine toutes les activités de la séquence (le score ne compte pas)" }), el("b", { texte: ok + " / " + req.length })]),
          el("span", { class: "ps-jauge" }, [el("i", { style: "width:" + (req.length ? ok / req.length * 100 : 100) + "%" })])]),
        el("p", { class: "ps-info", texte: "Test de positionnement en jeu, rejouable. Participation : " + d.points + " pts de pass. Score au-dessus de 10/20 : jusqu'à " + d.bonus_max + " pts de performance. Seule l'amélioration de ton meilleur score rapporte." + (d.score != null ? " Ton meilleur score : " + String(d.score).replace(".", ",") + "/20." : "") })];
      paliers.forEach(function (b) {
        var x = el("button", { class: "ps-palier r-" + b.rarete + (b.obtenu ? " ok" : ""), type: "button" }, [badge(b, 40, !b.obtenu && b.nom === "???"),
          el("span", {}, [el("b", { texte: b.nom }), el("small", { texte: texteBadge(b) })]), el("span", { class: "ps-rar r-" + b.rarete, texte: b.pct + " %" })]);
        x.onclick = function () { ouvrir("badge", b.id); };
        contenu.push(x);
      });
      if (ouvert && moiMeme) contenu.push(el("a", { class: "btn primary ps-go", href: racine() + "voir.html?r=" + encodeURIComponent(d.ressource), texte: d.termine ? "Rejouer le défi" : "Relever le défi" }));
      return pli("⚔ Grand défi · " + court(q), ouvert ? (d.termine ? "✓ relevé" : "ouvert") : "🔒 verrouillé", contenu, "ps-defi");
    }

    /* ----- Panneau Badges ----- */
    function caseBadge(b) {
      var x = el("button", { class: "ps-bd" + (b.obtenu ? "" : " verr"), type: "button", "aria-label": b.nom }, [badge(b, 50, !b.obtenu && b.nom === "???")]);
      x.onclick = function () { ouvrir("badge", b.id); };
      return x;
    }
    // Liste des succès : chaque badge avec ce qu'il faut faire et où l'élève en est
    function ligneBadge(b) {
      var st = (D.pass && D.pass.stats) || {}, rg = b.regle || {}, cache = !b.obtenu && b.nom === "???";
      var seuil = Number(rg.seuil) || 0, val = st[rg.type];
      if (rg.type === "serie" && D.hud && D.hud.serie != null) val = Math.max(Number(val) || 0, D.hud.serie);
      var cond = cache ? "Succès secret" : (regleTexte(rg) || (b.ressources && b.ressources.length ? "Terminer les activités indiquées" : "Attribué par le professeur"));
      var etat = b.obtenu ? el("span", { class: "ps-bl-ok", texte: "✓" })
        : (val != null && seuil > 0 && !cache) ? el("span", { class: "ps-bl-n", texte: nb(Math.min(val, seuil)) + " / " + nb(seuil) }) : el("span", { class: "ps-bl-n", texte: "—" });
      var jauge = (!b.obtenu && val != null && seuil > 0 && !cache) ? el("span", { class: "ps-bl-j" }, [el("i", { style: "width:" + Math.min(100, val / seuil * 100) + "%" })]) : null;
      var x = el("button", { class: "ps-bl" + (b.obtenu ? " ok" : " verr"), type: "button" }, [
        el("span", { class: "ps-bl-ic" }, [b.banniere ? el("span", { class: "ps-bl-bn bn bn-" + (b.style || "atelier") }) : badge(b, 38, cache)]),
        el("span", { class: "ps-bl-tx" }, [el("b", { texte: cache ? "???" : b.nom }), el("small", { texte: cond }), jauge]),
        etat]);
      x.onclick = function () { if (b.banniere) { ongletColl = "banniere"; ouvrir("collection"); } else ouvrir("badge", b.id); };
      return x;
    }
    function vueBadges2(c) {
      if (BADGES_BIENTOT) {
        var msgB = el("p", { class: "ps-info ps-bientot", texte: "🔒 Bientôt disponibles" });
        c.appendChild(msgB);
        ordreSequences().forEach(function (q) {
          var g = el("div", { class: "ps-grille" });
          for (var k = 0; k < 3; k++) {
            var x = el("button", { class: "ps-bd verr", type: "button", "aria-label": "Badge bientôt disponible" }, [badge({ rarete: ["commun", "rare", "epique"][k] }, 50, true)]);
            x.onclick = function () { msgB.classList.remove("flash"); void msgB.offsetWidth; msgB.classList.add("flash"); msgB.scrollIntoView({ block: "nearest", behavior: CALME ? "auto" : "smooth" }); };
            g.appendChild(x);
          }
          c.appendChild(el("div", { class: "ps-gr" }, [el("span", { class: "ps-gr-t", texte: court(q) }), g]));
        });
        return;
      }
      var bs = badgesVisibles(), l = saisonsTriees(), n = numeroCourant();
      c.appendChild(compteurSerie());
      var ult = bs.filter(function (b) { return b.regle && b.regle.type === "legende"; });
      ult.forEach(function (b) { c.appendChild(blocUltime(b)); });
      var reste = bs.filter(function (b) { return ult.indexOf(b) < 0; });
      function groupe(liste) {
        var g = {}, ordre = [];
        liste.forEach(function (b) { var k = b.groupe || ""; if (!g[k]) { g[k] = []; ordre.push(k); } g[k].push(b); });
        return ordre.map(function (k) {
          var base = g[k].filter(function (b) { return !badgeDefi(b); }), df = g[k].filter(badgeDefi);
          return el("div", { class: "ps-gr" }, [k ? el("span", { class: "ps-gr-t", texte: k }) : null,
            base.length ? el("div", { class: "ps-liste" }, base.map(ligneBadge)) : null,
            df.length ? el("div", { class: "ps-gr-defi" }, [el("span", { texte: "⚔ Grand défi de fin de séquence" }), el("div", { class: "ps-grille" }, df.map(caseBadge))]) : null]);
        });
      }
      var compte = function (x) { return x.filter(function (b) { return b.obtenu; }).length + " / " + x.length; };
      l.forEach(function (s, k) {
        var x = reste.filter(function (b) { return Number(b.saison) === k + 1; });
        if (!x.length) return;
        var etat = k + 1 < n ? "terminée · " : k + 1 > n ? "à venir · " : "";
        var nom = "Saison " + (k + 1) + (s.nom && s.nom.indexOf("·") > 0 ? " · " + s.nom.split("·").slice(1).join("·").trim() : "");
        c.appendChild(pli(nom, etat + compte(x), groupe(x), "", k + 1 === n));
      });
      var an = reste.filter(function (b) { return !b.saison || b.saison > l.length; });
      if (an.length) c.appendChild(pli("Toute l'année", compte(an), groupe(an), "", !reste.some(function (b) { return Number(b.saison) === n; })));
      if (!bs.length) c.appendChild(el("p", { class: "aide", texte: "Aucun badge pour l'instant." }));
      // Bannières qui se débloquent par un succès
      var obt = (D.pass && D.pass.obtenues) || [];
      var bans = ((D.pass && D.pass.recompenses) || []).filter(function (r) { return r.type === "banniere" && r.regle && r.regle.type; })
        .map(function (r) { return { id: r.id, nom: r.nom, rarete: r.rarete, regle: r.regle, style: r.style, obtenu: obt.indexOf(r.id) >= 0, banniere: true }; });
      if (bans.length) c.appendChild(pli("Bannières à débloquer", compte(bans), [el("div", { class: "ps-liste" }, bans.map(ligneBadge))], "", false));
    }
    function vueFiche(c, id) {
      var b = badgesVisibles().filter(function (x) { return x.id === id; })[0];
      if (!b) { ouvrir("badges"); return; }
      var l = saisonsTriees();
      PAN.titre.textContent = b.regle && b.regle.type === "legende" ? "Succès ultime" : b.saison && l[b.saison - 1] ? "Badge · Saison " + b.saison + (b.groupe ? " · " + b.groupe : "") : "Badge" + (b.groupe ? " · " + b.groupe : "");
      var f = el("div", { class: "ps-fiche r-" + b.rarete }, [
        el("span", { class: "ps-gros" + (b.obtenu ? "" : " verr") }, [badge(b, 116, !b.obtenu && b.nom === "???")]),
        el("span", { class: "ps-rar r-" + b.rarete, texte: RARETES[b.rarete] || b.rarete }),
        badgeDefi(b) ? el("span", { class: "ps-tag-defi", texte: "⚔ Grand défi · rejouable, meilleur score gardé" }) : null,
        el("h3", { texte: b.nom }),
        el("p", { texte: (b.obtenu ? "" : "🔒 ") + texteBadge(b) }),
        el("div", { class: "ps-barre" }, [el("span", { class: "ps-h" }, [el("span", { texte: "Obtenu par" }), el("span", { texte: b.pct + " % de la classe" })]),
          el("span", { class: "ps-jauge r" }, [el("i", { style: "width:" + Math.max(b.pct, 1) + "%" })])])]);
      if (b.regle && b.regle.type === "legende") {
        var acts = Object.keys(D.profil.activites || {}).filter(function (k) { var a = D.profil.activites[k]; return a.type === "activite" || a.type === "defi"; });
        var parf = acts.filter(function (k) { var g = progDe(k); return g && g.termine && Number(g.score) >= 20; }).length;
        var se = seuilsRangs(), perf = Number(D.profil.perf) || 0;
        [["Rang " + NOMS_RANGS[3] + " atteint", perf, se[3], "pts perf"], ["Activités réussies à 20/20", parf, acts.length, "activités"]].forEach(function (x) {
          f.appendChild(el("div", { class: "ps-cond" + (x[1] >= x[2] ? " ok" : "") }, [el("span", { class: "ps-h" }, [el("span", { texte: (x[1] >= x[2] ? "✓ " : "○ ") + x[0] }), el("b", { texte: nb(Math.min(x[1], x[2])) + " / " + nb(x[2]) + " " + x[3] })]),
            el("span", { class: "ps-jauge" }, [el("i", { style: "width:" + (x[2] ? Math.min(100, x[1] / x[2] * 100) : 0) + "%" })])]));
        });
      }
      f.appendChild(el("span", { class: "ps-date", texte: b.obtenu ? (b.obtenu_le ? "Débloqué le " + dateFr(b.obtenu_le) : "Débloqué") : "Pas encore débloqué" }));
      if (b.obtenu && moiMeme) {
        var vit = (D.pass.vitrine || []).slice(), dans = vit.indexOf(b.id) >= 0;
        var bt = el("button", { class: "btn" + (dans ? "" : " primary"), type: "button", texte: dans ? "Retirer de ma vitrine" : "📌 Mettre dans ma vitrine" });
        bt.onclick = async function () {
          var i = vit.indexOf(b.id); if (i >= 0) vit.splice(i, 1); else { if (vit.length >= 5) vit.shift(); vit.push(b.id); }
          bt.disabled = true;
          try { await TH.rpc("vitrine_definir", { p_badges: vit }); await recharger(); } catch (e) { bt.disabled = false; }
        };
        f.appendChild(bt);
      }
      c.appendChild(f);
    }

    // Affichage immédiat depuis la dernière visite (connexion lente), puis mise à jour
    var CLE_D = "th-profil-" + (cible || "moi"), dejaVu = false, NOUV0 = NOUVEAU;
    function apresPremier() {
      if (dejaVu) return; dejaVu = true;
      var h0 = (location.hash || "").replace("#", "");
      if (h0 === "collection-banniere") { ongletColl = "banniere"; h0 = "collection"; }
      window.TH_PROFIL_OUVRIR = ouvrir;
      var VUES_H = { pass: 1, collection: 1, activites: 1, points: 1, rang: 1, saison: 1, badges: 1, boutique: 1 };
      if (NOUVEAU && VUES_H[h0]) setTimeout(function () { ouvrir(h0); }, h0 === "boutique" ? 500 : 0);
      if (NOUVEAU) window.addEventListener("hashchange", function () { var h = location.hash.replace("#", ""); if (h === "collection-banniere") { ongletColl = "banniere"; h = "collection"; } if (VUES_H[h]) ouvrir(h); });
    }
    try {
      var cD = JSON.parse(sessionStorage.getItem(CLE_D) || "null");
      if (cD && cD.pass && Date.now() - cD._t < 30 * 60000) { delete cD._t; D = cD; if (NOUVEAU && !D.profil) NOUVEAU = false; dessiner(); apresPremier(); }
    } catch (e) { D = null; NOUVEAU = NOUV0; }
    if (!dejaVu) zone.appendChild(el("p", { class: "aide", texte: "Chargement…" }));
    try {
      await toutCharger();
      if (dejaVu) zone.classList.add("sans-anim");
      dessiner(); apresPremier();
      try { sessionStorage.setItem(CLE_D, JSON.stringify(Object.assign({ _t: Date.now() }, D))); } catch (e) {}
    } catch (e) { if (!dejaVu) erreur(e); }
  };

  window.TH_PASS = { avatar: avatar, cadre: cadre, badge: badge, charger: charger, absent: absent, compteur: compteur, remplir: remplir, confettis: confettis };
})();
