/* =========================================================================
   Techno-Hangar · ambiance : mode clair / sombre + décor d'arrière-plan
   (façon fond de profil Steam : visible sur les côtés de la page).
   Préférences gardées sur l'appareil (localStorage).
   ========================================================================= */
(function () {
  var H = document.documentElement;
  function lire(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* Thème appliqué tout de suite (avant l'affichage) pour éviter un flash */
  H.setAttribute("data-theme", lire("th-theme", "sombre"));

  var DECORS = [
    { id: "", nom: "Aucun" },
    { id: "anim-aurore", nom: "Aurore" },
    { id: "anim-etoiles", nom: "Ciel étoilé" },
    { id: "galaxie", nom: "Galaxie" },
    { id: "ocean", nom: "Océan" },
    { id: "volcan", nom: "Volcan" },
    { id: "foret", nom: "Forêt" },
    { id: "circuit", nom: "Circuit" },
    { id: "plan", nom: "Plan" }
  ];

  var calque = null;
  function poserDecor(id) {
    if (calque) { calque.remove(); calque = null; }
    H.classList.toggle("a-decor", !!id);
    if (!id) return;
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

  function boutonDecor() {
    var w = document.createElement("div"); w.className = "amb-dc";
    var b = document.createElement("button");
    b.type = "button"; b.className = "amb-btn"; b.innerHTML = ICO_DECOR; b.title = "Décor de l'espace de travail"; b.setAttribute("aria-label", b.title);
    var m = document.createElement("div"); m.className = "amb-menu"; m.hidden = true;
    m.innerHTML = '<b>Décor (test)</b>';
    var actuel = lire("th-decor-test", "");
    DECORS.forEach(function (d) {
      var o = document.createElement("button"); o.type = "button"; o.className = "amb-opt" + (d.id === actuel ? " on" : "");
      o.innerHTML = '<span class="amb-ap ' + (d.id ? "bn bn-" + d.id : "amb-vide") + '"></span><span>' + d.nom + "</span>";
      o.onclick = function () {
        ecrire("th-decor-test", d.id); poserDecor(d.id);
        [].forEach.call(m.querySelectorAll(".amb-opt"), function (x) { x.classList.toggle("on", x === o); });
      };
      m.appendChild(o);
    });
    b.onclick = function (e) { e.stopPropagation(); m.hidden = !m.hidden; };
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) m.hidden = true; });
    w.appendChild(b); w.appendChild(m);
    return w;
  }

  function installer() {
    var brand = document.querySelector(".top .brand");
    if (!brand || brand.parentNode.querySelector(".amb")) return !!brand;
    var g = document.createElement("div"); g.className = "amb";
    g.appendChild(boutonTheme());
    if (document.body.getAttribute("data-decor-test") !== null) g.appendChild(boutonDecor());
    brand.parentNode.insertBefore(g, brand.nextSibling);
    return true;
  }

  function demarrer() {
    if (document.body.getAttribute("data-decor-test") !== null) poserDecor(lire("th-decor-test", ""));
    if (!installer()) {
      var mo = new MutationObserver(function () { if (installer()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();

  window.TH_AMB = { poserDecor: poserDecor, DECORS: DECORS };
})();
