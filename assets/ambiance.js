/* =========================================================================
   Techno-Hangar · ambiance : mode clair / sombre + décor d'arrière-plan
   (façon fond de profil Steam : la bannière équipée remplit les côtés de la page).
   - Élève : le décor = la bannière équipée dans son profil (Collection > Bannières).
   - Prof : liste de tous les décors pour essayer.
   Thème et décor gardés sur l'appareil (localStorage) pour s'afficher sans attendre.
   ========================================================================= */
(function () {
  var H = document.documentElement;
  function lire(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* Le décor d'un élève est gardé pour la session seulement (effacé à la déconnexion : PC partagés) */
  function lireS(k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function ecrireS(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* Thème appliqué tout de suite (script chargé dans <head>) : pas de flash */
  H.setAttribute("data-theme", lire("th-theme", "sombre"));

  var DECORS = [
    { id: "", nom: "Aucun" },
    { id: "holo-hangar", nom: "Hangar de cristal (test holo)" },
    { id: "anim-aurore", nom: "Aurore" },
    { id: "anim-etoiles", nom: "Ciel étoilé" },
    { id: "galaxie", nom: "Galaxie" },
    { id: "ocean", nom: "Océan" },
    { id: "volcan", nom: "Volcan" },
    { id: "foret", nom: "Forêt" },
    { id: "circuit", nom: "Circuit" },
    { id: "plan", nom: "Plan" }
  ];
  var role = null;

  var calque = null, actuel = null;
  function poserDecor(id) {
    id = id || "";
    if (id === actuel) return;
    actuel = id;
    if (calque) { calque.remove(); calque = null; }
    H.classList.toggle("a-decor", !!id);
    if (!id || !document.body) return;
    calque = document.createElement("div");
    calque.id = "th-decor";
    calque.setAttribute("aria-hidden", "true");
    calque.innerHTML = '<div class="bn bn-' + id + '"></div><div class="dc-voile"></div>';
    document.body.insertBefore(calque, document.body.firstChild);
    if (window.TH_FX && TH_FX.animer) TH_FX.animer(calque.firstChild);
  }

  var ICO_SOLEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  var ICO_LUNE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var ICO_DECOR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>';

  function boutonTheme() {
    var b = document.createElement("button");
    b.type = "button"; b.className = "amb-btn";
    function maj() {
      var clair = H.getAttribute("data-theme") === "clair";
      b.innerHTML = clair ? ICO_LUNE : ICO_SOLEIL;
      b.title = clair ? "Passer en mode sombre" : "Passer en mode clair";
      b.setAttribute("aria-label", b.title);
    }
    b.onclick = function () {
      var t = H.getAttribute("data-theme") === "clair" ? "sombre" : "clair";
      H.setAttribute("data-theme", t); ecrire("th-theme", t); maj();
    };
    maj();
    return b;
  }

  /* Prof : menu de tous les décors */
  function menuProf() {
    var w = document.createElement("div"); w.className = "amb-dc";
    var b = document.createElement("button");
    b.type = "button"; b.className = "amb-btn"; b.innerHTML = ICO_DECOR; b.title = "Décor de l'espace de travail"; b.setAttribute("aria-label", b.title);
    var m = document.createElement("div"); m.className = "amb-menu"; m.hidden = true;
    m.innerHTML = '<b>Décor</b>';
    DECORS.forEach(function (d) {
      var o = document.createElement("button"); o.type = "button"; o.className = "amb-opt" + (d.id === (actuel || "") ? " on" : "");
      o.innerHTML = '<span class="amb-ap ' + (d.id ? "bn bn-" + d.id : "amb-vide") + '"></span><span>' + d.nom + "</span>";
      o.onclick = function () {
        ecrire("th-decor-prof", d.id); ecrireS("th-decor", d.id); poserDecor(d.id);
        [].forEach.call(m.querySelectorAll(".amb-opt"), function (x) { x.classList.toggle("on", x === o); });
      };
      m.appendChild(o);
    });
    b.onclick = function (e) { e.stopPropagation(); m.hidden = !m.hidden; };
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) m.hidden = true; });
    w.appendChild(b); w.appendChild(m);
    return w;
  }
  /* Élève : le bouton mène au choix de la bannière dans le profil */
  function lienEleve() {
    var a = document.createElement("a");
    a.className = "amb-btn"; a.innerHTML = ICO_DECOR; a.title = "Changer mon décor (bannière)"; a.setAttribute("aria-label", a.title);
    var racine = (document.querySelector('link[href*="assets/style.css"]') || {}).getAttribute ? document.querySelector('link[href*="assets/style.css"]').getAttribute("href").replace(/assets\/style\.css.*$/, "") : "";
    a.href = racine + "profil/index.html#collection-banniere";
    return a;
  }

  function installerBoutons() {
    var brand = document.querySelector(".top .brand");
    if (!brand) return false;
    if (document.querySelector(".top .amb")) return true;
    var g = document.createElement("div"); g.className = "amb";
    g.appendChild(boutonTheme());
    if (role === "prof") g.appendChild(menuProf());
    else if (role === "eleve") g.appendChild(lienEleve());
    var tel = window.matchMedia && matchMedia("(max-width: 560px)").matches, nav = brand.parentNode.querySelector(".nav");
    if (tel && nav) { g.classList.add("amb-tel"); nav.appendChild(g); }   // téléphone : dans la ligne des onglets, à droite
    else brand.parentNode.insertBefore(g, brand.nextSibling);
    return true;
  }

  /* Décor connu d'avance (cache) : affiché dès le chargement, puis vérifié auprès du serveur */
  function auChargement() {
    poserDecor(lireS("th-decor"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auChargement); else auChargement();

  /* Appelé par site.js quand on sait qui est connecté */
  function demarrer(acces) {
    role = acces && acces.role;
    if (role === "eleve") {
      if (window.TH && TH.rpc) TH.rpc("mon_decor").then(function (style) {
        style = typeof style === "string" ? style : (style && style.style) || "";
        ecrireS("th-decor", style); poserDecor(style);
      }).catch(function () {});
    } else if (role === "prof") {
      var p = lire("th-decor-prof", ""); ecrireS("th-decor", p); poserDecor(p);
    } else {
      poserDecor("");
    }
    if (!installerBoutons()) {
      var mo = new MutationObserver(function () { if (installerBoutons()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }
  /* Après un changement de bannière dans le profil */
  function rafraichir() { if (role === "eleve") demarrer({ role: "eleve" }); }

  (function () {
    var att = false, x = .5;
    if (!window.matchMedia || !matchMedia("(hover: hover)").matches) return;
    document.addEventListener("pointermove", function (e) {
      x = e.clientX / Math.max(1, window.innerWidth);
      if (att) return; att = true;
      requestAnimationFrame(function () { att = false; document.documentElement.style.setProperty("--th-hx", x.toFixed(3)); });
    }, { passive: true });
  })();
  window.TH_AMB = { demarrer: demarrer, rafraichir: rafraichir, poserDecor: poserDecor, DECORS: DECORS };
})();
