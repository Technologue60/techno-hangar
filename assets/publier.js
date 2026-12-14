/* Espace prof · Publier une ressource en un clic :
   chiffre le HTML, le dépose sur GitHub avec la carte du catalogue (un seul commit),
   et règle les points du pass. Chargé uniquement dans prof/index.html. */
(function () {
  "use strict";

  /* =================== Catalogue : lecture et modification du texte =================== */
  // Repère les objets { ... } du tableau window.CATALOGUE (positions dans le texte + valeur).
  function entrees(t) {
    var deb = t.indexOf("window.CATALOGUE");
    if (deb < 0) throw new Error("catalogue.js illisible (window.CATALOGUE introuvable)");
    var i = t.indexOf("[", deb) + 1, prof = 0, start = -1, res = [], finTableau = -1;
    while (i < t.length) {
      var c = t[i];
      if (c === "/" && t[i + 1] === "*") { var f = t.indexOf("*/", i + 2); i = f < 0 ? t.length : f + 2; continue; }
      if (c === "/" && t[i + 1] === "/") { var n = t.indexOf("\n", i); i = n < 0 ? t.length : n; continue; }
      if (c === '"' || c === "'" || c === "`") {
        i++; while (i < t.length && t[i] !== c) { if (t[i] === "\\") i++; i++; } i++; continue;
      }
      if (c === "{" || c === "[") { if (c === "{" && prof === 0) start = i; prof++; }
      else if (c === "}" || c === "]") {
        if (prof === 0 && c === "]") { finTableau = i; break; }
        prof--;
        if (prof === 0 && c === "}") {
          var txt = t.slice(start, i + 1), val;
          try { val = Function("return (" + txt + ")")(); } catch (e) { throw new Error("catalogue.js : entrée illisible près de « " + txt.slice(0, 60) + " »"); }
          res.push({ deb: start, fin: i + 1, val: val });
        }
      }
      i++;
    }
    if (finTableau < 0) throw new Error("catalogue.js illisible (fin du tableau introuvable)");
    res.finTableau = finTableau;
    return res;
  }

  var ORDRE1 = ["classe", "onglet", "sequence", "partie", "groupe", "groupe_icone", "groupe_style", "apres"];
  var ORDRE2 = ["titre", "note", "fichier", "type", "icone", "defi", "seul", "en_ligne"];
  function ecrireEntree(e) {
    function kv(k) { return k + ": " + JSON.stringify(e[k]); }
    function a(liste) { return liste.filter(function (k) { return e[k] !== undefined && e[k] !== null && e[k] !== ""; }).map(kv); }
    var reste = Object.keys(e).filter(function (k) { return ORDRE1.indexOf(k) < 0 && ORDRE2.indexOf(k) < 0 && e[k] !== undefined && e[k] !== null && e[k] !== ""; });
    var l = ["{ " + a(ORDRE1).join(", ") + ",", "    " + a(ORDRE2).join(", ")];
    reste.forEach(function (k) { l[l.length - 1] += ","; l.push("    " + kv(k)); });
    return l.join("\n") + " }";
  }
  function memeRessource(v, e) { return v.classe === e.classe && v.fichier && v.fichier === e.fichier; }
  function cle(v) { return v.fichier || v.titre; }

  // Retire l'entrée (et la virgule qui la sépare de la suivante, ou de la précédente si c'est la dernière).
  function retirer(t, x) {
    var apres = t.slice(x.fin), m = /^\s*,/.exec(apres);
    if (m) {
      var debLigne = t.lastIndexOf("\n", x.deb - 1) + 1;
      var debut = /^\s*$/.test(t.slice(debLigne, x.deb)) ? debLigne : x.deb;
      var fin = x.fin + m[0].length, n2 = /^[ \t]*\n/.exec(t.slice(fin)); if (n2) fin += n2[0].length;
      return t.slice(0, debut) + t.slice(fin);
    }
    var avant = t.slice(0, x.deb), v = avant.search(/,\s*$/);
    return v < 0 ? t.slice(0, x.deb) + t.slice(x.fin) : t.slice(0, v) + t.slice(x.fin);
  }
  // Insère après l'entrée x (ou à la fin du tableau si x est null).
  function inserer(t, liste, x, texte) {
    if (!x) x = liste[liste.length - 1];
    if (!x) return t.slice(0, liste.finTableau) + "\n  " + texte + "\n" + t.slice(liste.finTableau);
    var apres = t.slice(x.fin), m = /^\s*,/.exec(apres);
    if (m) { var p = x.fin + m[0].length; return t.slice(0, p) + "\n  " + texte + "," + t.slice(p); }
    return t.slice(0, x.fin) + ",\n  " + texte + t.slice(x.fin);
  }

  /* Ajoute ou remplace une ressource dans le texte de catalogue.js.
     opt.apres : clé (fichier ou titre) de l'entrée après laquelle placer la carte ;
                 "" = place par défaut (fin de la séquence) ; "=" = garder sa place si elle existe déjà. */
  function modifierCatalogue(t, e, opt) {
    opt = opt || {};
    var liste = entrees(t), avantN = liste.length;
    var existe = liste.filter(function (x) { return memeRessource(x.val, e); })[0];
    var texte = ecrireEntree(e);
    if (existe && (opt.apres === "=" || !opt.apres)) {
      t = t.slice(0, existe.deb) + texte + t.slice(existe.fin);
    } else {
      if (existe) { t = retirer(t, existe); liste = entrees(t); }
      var cible = null;
      if (opt.apres && opt.apres !== "=") cible = liste.filter(function (x) { return x.val.classe === e.classe && cle(x.val) === opt.apres; }).pop() || null;
      if (!cible) cible = liste.filter(function (x) { return x.val.classe === e.classe && x.val.sequence === e.sequence && (x.val.onglet || "") === (e.onglet || ""); }).pop()
                       || liste.filter(function (x) { return x.val.classe === e.classe; }).pop() || null;
      t = inserer(t, liste, cible, texte);
    }
    // Contrôle : le fichier se relit, rien n'a disparu, la carte est là une seule fois.
    var w = {}; Function("window", t)(w);
    var apres = w.CATALOGUE || [];
    if (apres.length !== avantN + (existe ? 0 : 1)) throw new Error("Contrôle du catalogue : " + avantN + " → " + apres.length + " ressources, publication annulée.");
    var trouves = apres.filter(function (v) { return memeRessource(v, e); });
    if (trouves.length !== 1 || trouves[0].titre !== e.titre) throw new Error("Contrôle du catalogue : carte introuvable après modification, publication annulée.");
    return { texte: t, maj: !!existe };
  }
  window.TH_CATALOGUE_EDIT = { entrees: entrees, ecrire: ecrireEntree, modifier: modifierCatalogue };

  /* =================== GitHub =================== */
  var CLE_JETON = "th-gh-jeton";
  function depot() {
    var h = location.hostname, p = location.pathname.split("/").filter(Boolean);
    if (/\.github\.io$/.test(h)) return { owner: h.split(".")[0], repo: p[0] || "techno-hangar" };
    return { owner: "Technologue60", repo: "techno-hangar" };
  }
  function jetonGH() { try { return localStorage.getItem(CLE_JETON) || ""; } catch (e) { return ""; } }
  async function gh(chemin, opt) {
    opt = opt || {};
    var d = depot();
    var r = await fetch("https://api.github.com/repos/" + d.owner + "/" + d.repo + chemin, {
      method: opt.method || "GET", cache: "no-store",
      headers: Object.assign({ "Authorization": "Bearer " + (opt.jeton || jetonGH()), "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28" }, opt.headers || {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (!r.ok) {
      var m = ""; try { m = (await r.json()).message || ""; } catch (e) {}
      var err = new Error(r.status === 401 ? "clé GitHub refusée (expirée ou mal copiée)"
        : r.status === 403 || r.status === 404 ? "la clé GitHub n'a pas le droit d'écrire dans " + d.owner + "/" + d.repo + " (permission Contents : Read and write)"
        : "GitHub " + r.status + (m ? " : " + m : ""));
      err.status = r.status; throw err;
    }
    return opt.texte ? r.text() : r.json();
  }
  function b64(u8) {
    var s = "", pas = 0x8000;
    for (var i = 0; i < u8.length; i += pas) s += String.fromCharCode.apply(null, u8.subarray(i, i + pas));
    return btoa(s);
  }
  /* Un seul commit : fichiers [{chemin, octets}] + catalogue modifié par fn(texte). Réessaie une fois si quelqu'un a déposé entre-temps. */
  async function commit(message, fichiers, fn, log, cheminTexte) {
    cheminTexte = cheminTexte || "catalogue.js";
    for (var essai = 0; essai < 2; essai++) {
      var ref = await gh("/git/ref/heads/main"), base = ref.object.sha;
      var co = await gh("/git/commits/" + base);
      var cat;
      try { cat = await gh("/contents/" + cheminTexte + "?ref=" + base, { texte: true, headers: { "Accept": "application/vnd.github.raw" } }); }
      catch (e) { if (e.status === 404 && cheminTexte !== "catalogue.js") cat = ""; else throw e; }
      var res = fn(cat);
      if (cheminTexte === "catalogue.js") log && log("Catalogue en ligne relu (" + entrees(cat).length + " ressources), carte " + (res.maj ? "mise à jour" : "ajoutée"));
      var arbre = [];
      for (var i = 0; i < fichiers.length; i++) {
        var bl = await gh("/git/blobs", { method: "POST", body: { content: b64(fichiers[i].octets), encoding: "base64" } });
        arbre.push({ path: fichiers[i].chemin, mode: "100644", type: "blob", sha: bl.sha });
      }
      var blc = await gh("/git/blobs", { method: "POST", body: { content: b64(new TextEncoder().encode(res.texte)), encoding: "base64" } });
      arbre.push({ path: cheminTexte, mode: "100644", type: "blob", sha: blc.sha });
      var tr = await gh("/git/trees", { method: "POST", body: { base_tree: co.tree.sha, tree: arbre } });
      var nv = await gh("/git/commits", { method: "POST", body: { message: message, tree: tr.sha, parents: [base] } });
      try { await gh("/git/refs/heads/main", { method: "PATCH", body: { sha: nv.sha, force: false } }); return { sha: nv.sha, maj: res.maj }; }
      catch (e) { if (e.status !== 422 || essai) throw e; log && log("Quelqu'un a déposé en même temps : je recommence à partir de la nouvelle version…"); }
    }
  }

  /* =================== Interface =================== */
  window.TH_PUBLIER = function (acces) {
    var el = window.TH_el, CLASSES = window.TH_CLASSES || [], CAT = window.CATALOGUE || [], ICONES = window.TH_ICONES || {};
    function $(id) { return document.getElementById(id); }
    function vider(n) { while (n.firstChild) n.removeChild(n.firstChild); }
    function opt(v, t) { return el("option", { value: v, texte: t }); }
    if (!$("p-zone")) return;
    var fichier = null, octets = null, fiche = {}, existante = null;

    /* ---- Connexion GitHub ---- */
    function majGH() {
      var z = $("p-github"); vider(z); var d = depot();
      if (jetonGH()) {
        var chg = el("button", { class: "lien-btn", type: "button", texte: "changer la clé" });
        chg.onclick = function () { try { localStorage.removeItem(CLE_JETON); } catch (e) {} majGH(); };
        z.appendChild(el("p", { class: "p-gh ok" }, [el("b", { texte: "GitHub connecté" }),
          document.createTextNode(" · dépôt " + d.owner + "/" + d.repo + " "), chg]));
        return;
      }
      var inp = el("input", { type: "password", placeholder: "github_pat_…", autocomplete: "off", class: "p-jeton" });
      var etat = el("span", { class: "aide" });
      var ok = el("button", { class: "btn", type: "button", texte: "Enregistrer la clé" });
      ok.onclick = async function () {
        var j = inp.value.trim(); if (!j) return;
        etat.textContent = "Vérification…";
        try {
          var r = await gh("", { jeton: j });
          if (r.permissions && r.permissions.push === false) throw new Error("ce compte ne peut pas écrire dans le dépôt");
          localStorage.setItem(CLE_JETON, j); majGH();
        } catch (e) { etat.textContent = "✗ " + e.message; }
      };
      z.appendChild(el("div", { class: "p-gh" }, [
        el("p", {}, [el("b", { texte: "À faire une seule fois : connecter GitHub. " }),
          document.createTextNode("Crée une clé sur GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token : dépôt « " + d.repo + " » seulement, permission Contents : Read and write. Colle-la ici (elle reste dans ce navigateur).")]),
        el("div", { class: "ligne-outils" }, [inp, ok, etat])]));
    }
    majGH();

    /* ---- Formulaire ---- */
    var F = {
      classe: $("p-classe"), onglet: $("p-onglet"), sequence: $("p-sequence"), partie: $("p-partie"), groupe: $("p-groupe"),
      titre: $("p-titre"), fichier: $("p-nom"), type: $("p-type"), icone: $("p-icone"), apres: $("p-apres"),
      titre_consigne: $("p-tconsigne"), consigne: $("p-consigne"), pass: $("p-pass"), points: $("p-points"), bonus: $("p-bonus"), tmin: $("p-tmin")
    };
    CLASSES.forEach(function (c) { F.classe.appendChild(opt(c.id, c.nom)); });
    F.icone.appendChild(opt("", "(aucune)"));
    Object.keys(ICONES).filter(function (k) { return k.indexOf("o-") !== 0; }).sort().forEach(function (k) { F.icone.appendChild(opt(k, k)); });
    function classe() { return CLASSES.filter(function (c) { return c.id === F.classe.value; })[0] || { onglets: [], sequences: [] }; }
    function majOnglets(v) {
      var c = classe(); vider(F.onglet);
      (c.onglets || []).forEach(function (o) { F.onglet.appendChild(opt(o.id, o.nom)); });
      F.onglet.closest("label").hidden = !(c.onglets || []).length;
      if (v) F.onglet.value = v;
      majSequences();
    }
    function sequencesPossibles() {
      var c = classe();
      if ((c.onglets || []).length) { var o = c.onglets.filter(function (x) { return x.id === F.onglet.value; })[0]; return (o && o.sequences) || []; }
      return c.sequences || [];
    }
    function majSequences(v) {
      vider(F.sequence); var liste = sequencesPossibles();
      liste.forEach(function (s) { F.sequence.appendChild(opt(s, s)); });
      if (v && liste.indexOf(v) < 0) F.sequence.appendChild(opt(v, v + " (absente du site : demande à Claude de l'ajouter)"));
      if (v) F.sequence.value = v;
      $("p-seq-alerte").hidden = !(v && liste.indexOf(v) < 0);
      F.partie.closest("label").hidden = F.onglet.value !== "2i2d";
      majApres();
    }
    function voisines() {
      return CAT.filter(function (x) { return x.classe === F.classe.value && x.sequence === F.sequence.value && (x.onglet || "") === ((classe().onglets || []).length ? F.onglet.value : "")
        && !(existante && x === existante); });
    }
    function majApres(v) {
      vider(F.apres);
      if (existante) F.apres.appendChild(opt("=", "Garder sa place actuelle"));
      F.apres.appendChild(opt("", "À la fin de la séquence"));
      voisines().forEach(function (x) { F.apres.appendChild(opt(x.fichier || x.titre, "Après : " + (x.groupe ? x.groupe + " › " : "") + x.titre)); });
      if (v !== undefined) F.apres.value = v;
      var dl = $("p-groupes"); vider(dl);
      voisines().map(function (x) { return x.groupe; }).filter(function (g, i, a) { return g && a.indexOf(g) === i; }).forEach(function (g) { dl.appendChild(opt(g, g)); });
    }
    F.classe.addEventListener("change", function () { chercherExistante(); majOnglets(); majPass(); });
    F.onglet.addEventListener("change", function () { majSequences(); });
    F.sequence.addEventListener("change", function () { majApres(); });
    F.fichier.addEventListener("change", function () { chercherExistante(); majApres(); });
    F.pass.addEventListener("change", function () { $("p-pass-det").hidden = !F.pass.checked; });
    F.type.addEventListener("change", majPass);
    function classePass(c) { return ((window.TH_CONFIG && window.TH_CONFIG.passClasses) || []).indexOf(c) >= 0; }
    function majPass() {
      var avecPoints = F.type.value === "activite" || F.type.value === "td";
      $("p-bloc-pass").hidden = !avecPoints;
    }

    function chercherExistante() {
      existante = CAT.filter(function (x) { return x.classe === F.classe.value && x.fichier && x.fichier === F.fichier.value.trim(); })[0] || null;
      $("p-maj").hidden = !existante;
      if (existante) $("p-maj").textContent = "Cette ressource existe déjà (« " + existante.titre + " ») : le fichier et la carte seront remplacés. La progression des élèves est gardée.";
    }

    function remplir(f) {
      F.classe.value = f.classe || F.classe.value;
      chercherExistante();
      var base = Object.assign({}, existante || {}, f);
      majOnglets(base.onglet);
      majSequences(base.sequence);
      F.partie.value = base.partie || "";
      F.groupe.value = (existante && existante.groupe) || base.groupe || "";
      F.titre.value = base.titre || "";
      F.type.value = base.type || "activite";
      F.icone.value = base.icone || "";
      F.titre_consigne.value = base.titre_consigne || "";
      F.consigne.value = base.consigne || "";
      majApres(f.apres ? f.apres : (existante ? "=" : ""));
      $("p-consigne-det").open = !!(base.consigne || base.titre_consigne);
      // Points : fiche, sinon réglage existant, sinon valeurs par défaut de la classe
      var p = classePass(F.classe.value);
      F.points.value = f.points != null ? f.points : (p ? 60 : 100);
      F.bonus.value = f.bonus_max != null ? f.bonus_max : (p ? 90 : 20);
      F.tmin.value = f.temps_min != null ? f.temps_min : 5;
      // Ressource déjà en ligne sans fiche : on ne touche pas à ses points tant que son réglage n'est pas relu
      var attendre = !!(f.points == null && window.TH);
      F.pass.checked = !attendre && f.pass !== false; $("p-pass-det").hidden = !F.pass.checked;
      $("p-pass-info").textContent = "";
      majPass();
      if (attendre) {
        TH.rest("activites?select=points,bonus_max,temps_min&ressource=eq." + encodeURIComponent(F.classe.value + "/" + F.fichier.value.trim())).then(function (r) {
          if (r && r[0] && f.pass !== false) {
            F.points.value = r[0].points; F.bonus.value = r[0].bonus_max; F.tmin.value = r[0].temps_min;
            F.pass.checked = true; $("p-pass-det").hidden = false; $("p-pass-info").textContent = "Réglage actuel repris.";
          } else $("p-pass-info").textContent = "";
        }).catch(function () {});
      }
    }

    async function lireFichier(f) {
      fichier = f; octets = new Uint8Array(await f.arrayBuffer());
      fiche = {};
      try {
        var doc = new DOMParser().parseFromString(new TextDecoder().decode(octets), "text/html");
        var s = doc.getElementById("th-fiche");
        if (s) fiche = JSON.parse(s.textContent);
        if (!fiche.titre) { var h1 = doc.querySelector("h1"), tt = doc.querySelector("title"); fiche.titre_page = (h1 && h1.textContent.trim()) || (tt && tt.textContent.trim()) || ""; }
      } catch (e) { fiche = {}; }
      F.fichier.value = (fiche.fichier || f.name.replace(/^.* - /, "")).replace(/\.enc$/i, "");
      if (!fiche.classe) { try { fiche.classe = localStorage.getItem("th-prof-classe") || undefined; } catch (e) {} }
      remplir(fiche);
      if (!F.titre.value && fiche.titre_page) F.titre.value = fiche.titre_page;
      $("p-depot").querySelector("span").textContent = "✓ " + f.name + " (" + Math.max(1, Math.round(f.size / 1024)) + " Ko) · glisse un autre fichier pour changer";
      $("p-source").textContent = s0(fiche) ? "Fiche trouvée dans le fichier : formulaire prérempli, vérifie et publie." : (existante ? "Réglages repris de la carte existante." : "Pas de fiche dans le fichier : complète le formulaire.");
      $("p-fiche").hidden = false; $("p-actions").hidden = false;
      vider($("p-journal"));
    }
    function s0(f) { return !!(f && (f.sequence || f.titre)); }

    var zone = $("p-depot"), entree = $("p-fichier");
    entree.addEventListener("change", function () { if (entree.files[0]) lireFichier(entree.files[0]); entree.value = ""; });
    ["dragenter", "dragover"].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.add("survol"); }); });
    ["dragleave", "drop"].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.remove("survol"); }); });
    zone.addEventListener("drop", function (e) { var f = e.dataTransfer.files[0]; if (f) lireFichier(f); });

    function entreeCatalogue() {
      var c = classe(), e = { classe: F.classe.value };
      if ((c.onglets || []).length) e.onglet = F.onglet.value;
      e.sequence = F.sequence.value;
      if (F.onglet.value === "2i2d" && F.partie.value) e.partie = F.partie.value;
      if (F.groupe.value.trim()) e.groupe = F.groupe.value.trim();
      var base = existante || fiche || {};
      if (base.groupe_icone && e.groupe === base.groupe) e.groupe_icone = base.groupe_icone;
      if (base.groupe_style && e.groupe === base.groupe) e.groupe_style = base.groupe_style;
      if (base.note) e.note = base.note;
      e.titre = F.titre.value.trim();
      e.fichier = F.fichier.value.trim();
      e.type = F.type.value;
      if (F.icone.value) e.icone = F.icone.value;
      if (base.seul) e.seul = true;
      if (base.defi) e.defi = true;
      e.en_ligne = true;
      if (F.titre_consigne.value.trim()) e.titre_consigne = F.titre_consigne.value.trim();
      if (F.consigne.value.trim()) e.consigne = F.consigne.value.trim();
      if (base.documents && base.documents.length) e.documents = base.documents;
      return e;
    }

    /* ---- Publier ---- */
    $("p-go").onclick = async function () {
      var j = $("p-journal"), go = this;
      function log(t, cls) { var li = el("li", { class: cls || "", texte: t }); j.appendChild(li); return li; }
      vider(j);
      if (!octets) { log("Glisse d'abord un fichier.", "ko"); return; }
      if (!jetonGH()) { log("Connecte d'abord GitHub (encadré du haut).", "ko"); return; }
      var e = entreeCatalogue();
      if (!e.titre || !e.fichier || !e.sequence) { log("Il manque le titre, le nom du fichier ou la séquence.", "ko"); return; }
      if (!/\.html?$/i.test(e.fichier)) { log("Le nom du fichier doit finir par .html", "ko"); return; }
      if (sequencesPossibles().indexOf(e.sequence) < 0) { log("La séquence « " + e.sequence + " » n'existe pas encore sur le site : demande à Claude de l'ajouter, puis republie.", "ko"); return; }
      var cleClasse = acces.cles && acces.cles[e.classe];
      if (!cleClasse) { log("Clé de la classe introuvable : reconnecte-toi.", "ko"); return; }
      // Copie locale du .enc : la fenêtre doit s'ouvrir tout de suite après le clic
      var copie = null;
      if ($("p-copie").checked && window.showSaveFilePicker) {
        try { copie = await window.showSaveFilePicker({ id: "th-enc", suggestedName: e.fichier + ".enc" }); }
        catch (er) { if (er && er.name === "AbortError") { log("Publication annulée.", "ko"); return; } }
      }
      go.disabled = true;
      try {
        var enc = await TH.chiffrer(octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength), cleClasse);
        log("Chiffré pour " + (classe().nom || e.classe) + " (" + Math.max(1, Math.round(enc.length / 1024)) + " Ko)", "ok");
        // Vérification : le .enc se relit avec la clé de la classe
        var relu = new Uint8Array(await TH.dechiffrer(enc.buffer.slice(enc.byteOffset, enc.byteOffset + enc.byteLength), cleClasse));
        if (relu.length !== octets.length) throw new Error("vérification du chiffrement échouée");
        var ap = F.apres.value;
        var r = await commit("Publier : " + e.titre + " (" + e.classe + ")",
          [{ chemin: e.classe + "/" + e.fichier + ".enc", octets: enc }],
          function (t) { return modifierCatalogue(t, e, { apres: ap }); },
          function (t) { log(t, "ok"); });
        log("Déposé sur GitHub : " + e.classe + "/" + e.fichier + ".enc + catalogue.js (un seul dépôt)", "ok");
        if (F.pass.checked && (e.type === "activite" || e.type === "td")) {
          try {
            await TH.rest("activites?on_conflict=ressource", { method: "POST",
              body: { ressource: e.classe + "/" + e.fichier, classe: e.classe, type: "activite",
                points: +F.points.value || 0, bonus_max: +F.bonus.value || 0, temps_min: +F.tmin.value || 0 },
              headers: { "Prefer": "resolution=merge-duplicates,return=minimal" } });
            log("Points du pass : " + (+F.points.value || 0) + " pts + " + (+F.bonus.value || 0) + " de bonus, " + (+F.tmin.value || 0) + " min minimum", "ok");
          } catch (er) { log("Points non enregistrés (" + er.message + ") : règle-les dans « Activités & points ».", "ko"); }
        }
        if (copie) {
          try { var w = await copie.createWritable(); await w.write(enc); await w.close(); log("Copie enregistrée sur ton ordinateur : " + copie.name, "ok"); }
          catch (er) { log("Copie locale impossible : " + er.message, "ko"); }
        }
        // Le catalogue de cette page suit la publication (pour une publication suivante)
        var k = CAT.indexOf(existante); if (k >= 0) CAT[k] = e; else CAT.push(e);
        existante = e; majApres("="); $("p-maj").hidden = true;
        var lien = el("a", { href: "../" + e.classe + "/", target: "_blank", texte: "Ouvrir la page de la classe" });
        var fin = log("C'est en ligne dans 1 à 2 minutes. ", "fin"); fin.appendChild(lien);
      } catch (er) {
        log("✗ " + er.message + " : rien n'a été modifié sur le site.", "ko");
      } finally { go.disabled = false; }
    };
  };

  /* =================== Versions prof (classe cachée « prof », clé reçue par le seul compte prof) =================== */
  var LISTE_VP = "prof/versions/liste.js";
  function lireListeVP(t) {
    if (!t) return [];
    var i = t.indexOf("["), j = t.lastIndexOf("]");
    try { return JSON.parse(t.slice(i, j + 1)) || []; } catch (e) { return []; }
  }
  function ecrireListeVP(l) {
    return "/* Versions prof (chiffrées avec la clé « prof », jamais au catalogue). Généré par l'Espace prof. */\nwindow.TH_VERSIONS_PROF = " + JSON.stringify(l, null, 2) + ";\n";
  }
  window.TH_VERSIONS_PROF_UI = async function (acces) {
    var el = window.TH_el, CLASSES = window.TH_CLASSES || [];
    function $(id) { return document.getElementById(id); }
    function vider(n) { while (n.firstChild) n.removeChild(n.firstChild); }
    if (!$("vp-zone")) return;
    var cleProf = acces.cles && acces.cles.prof;
    if (!cleProf) { try { var a2 = await TH.rpc("mon_acces"); cleProf = a2 && a2.cles && a2.cles.prof; if (cleProf) acces.cles.prof = cleProf; } catch (e) {} }
    $("vp-sans-cle").hidden = !!cleProf; $("vp-ajout").hidden = !cleProf;
    var liste = [];
    async function charger() {
      try { liste = lireListeVP(await (await fetch("versions/liste.js?x=" + Date.now(), { cache: "no-store" })).text()); } catch (e) { liste = []; }
      var z = $("vp-liste"); vider(z);
      if (!liste.length) { z.appendChild(el("p", { class: "aide", texte: "Aucune version prof pour l'instant." })); return; }
      liste.forEach(function (v) {
        var c = CLASSES.filter(function (k) { return k.id === v.classe; })[0];
        z.appendChild(el("a", { class: "vp-carte", href: "../voir.html?r=prof/versions/" + encodeURIComponent(v.fichier), target: "_blank", rel: "noopener" }, [
          el("span", { class: "vp-classe", texte: c ? c.court : (v.classe || "") }),
          el("b", { texte: v.titre }),
          el("span", { class: "vp-ouvrir", texte: "Ouvrir" })]));
      });
    }
    await charger();
    if (!cleProf) return;
    var sel = $("vp-classe"); vider(sel);
    CLASSES.forEach(function (c) { sel.appendChild(el("option", { value: c.id, texte: c.nom })); });
    var octets = null, nom = "";
    async function lire(f) {
      octets = new Uint8Array(await f.arrayBuffer()); nom = f.name.replace(/^.* - /, "").replace(/\.enc$/i, "");
      var doc = new DOMParser().parseFromString(new TextDecoder().decode(octets), "text/html");
      var t = doc.querySelector("title"), h = doc.querySelector("h1");
      $("vp-titre").value = ((t && t.textContent) || (h && h.textContent) || nom).trim().replace(/\s+/g, " ");
      try { var fi = JSON.parse((doc.getElementById("th-fiche") || {}).textContent || "{}"); if (fi.classe) sel.value = fi.classe; } catch (e) {}
      $("vp-depot").querySelector("span").textContent = "✓ " + f.name;
      $("vp-go").disabled = false;
    }
    var zone = $("vp-depot"), inp = $("vp-fichier");
    inp.addEventListener("change", function () { if (inp.files[0]) lire(inp.files[0]); inp.value = ""; });
    ["dragenter", "dragover"].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.add("survol"); }); });
    ["dragleave", "drop"].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.remove("survol"); }); });
    zone.addEventListener("drop", function (e) { var f = e.dataTransfer.files[0]; if (f) lire(f); });
    $("vp-go").onclick = async function () {
      var j = $("vp-journal"), go = this; vider(j);
      function log(t, cls) { j.appendChild(el("li", { class: cls || "ok", texte: t })); }
      if (!octets) return log("Glisse d'abord la version prof.", "ko");
      if (!jetonGH()) return log("Connecte d'abord GitHub (onglet Ajouter une ressource).", "ko");
      if (!/\.html?$/i.test(nom)) return log("Il faut un fichier .html", "ko");
      var titre = $("vp-titre").value.trim() || nom, classe = sel.value;
      go.disabled = true;
      try {
        var enc = await TH.chiffrer(octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength), cleProf);
        await TH.dechiffrer(enc.buffer.slice(enc.byteOffset, enc.byteOffset + enc.byteLength), cleProf);
        log("Chiffré avec la clé prof (" + Math.max(1, Math.round(enc.length / 1024)) + " Ko)");
        await commit("Version prof : " + titre, [{ chemin: "prof/versions/" + nom + ".enc", octets: enc }], function (t) {
          var l = lireListeVP(t).filter(function (v) { return v.fichier !== nom; });
          l.push({ titre: titre, classe: classe, fichier: nom });
          return { texte: ecrireListeVP(l), maj: false };
        }, null, LISTE_VP);
        log("Déposé sur GitHub : prof/versions/" + nom + ".enc + la liste");
        log("En ligne dans 1 à 2 minutes.", "fin");
        setTimeout(charger, 90000);
      } catch (e) { log("✗ " + e.message + " : rien n'a été modifié.", "ko"); }
      finally { go.disabled = false; }
    };
  };
})();
