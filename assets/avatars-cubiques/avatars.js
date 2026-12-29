// Avatars cubiques de Techno-Hangar : personnages fixes, construits bloc par bloc.
// Repères (en voxels) : pieds y = 0 ; jambes y 2..12 ; torse x -4..4, y 12..24, z -2..2 (face avant z = 2) ;
// bras : pivot à l'épaule (±6, 23, 0), bras local y -9..0, main y -12..-9 ; tête x -5..5, y 24..34, z -5..5 (visage en z = 5).
import { THREE, OrbitControls, RoomEnvironment } from "./lib.js?v=1";

const U = 0.125;
const geoU = new THREE.BoxGeometry(U, U, U);
const geo1 = new THREE.BoxGeometry(1, 1, 1);
// Grain de pixels (comme un skin) : 8 × 8 nuances de gris qui multiplient la couleur
const GRAIN = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d"), rnd = alea0(1234);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const v = Math.round(255 * (.9 + rnd() * .1 - (rnd() < .08 ? .04 : 0)));
    g.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
function alea0(graine) { let s = graine >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const PLAQUE = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d"), rnd = alea0(77);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = Math.round(255 * (.9 + rnd() * .08)); g.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; g.fillRect(x, y, 1, 1); }
  g.fillStyle = "rgb(150,150,150)"; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32);
  g.fillStyle = "rgb(255,255,255)"; g.fillRect(1, 1, 31, 1); g.fillRect(1, 1, 1, 31);
  [[4, 4], [26, 4], [4, 26], [26, 26]].forEach(([x, y]) => { g.fillStyle = "rgb(140,140,140)"; g.fillRect(x, y, 3, 3); g.fillStyle = "rgb(255,255,255)"; g.fillRect(x, y, 1, 1); });
  const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const cacheMat = new Map();
function mat(c, o) {
  if (!o && cacheMat.has(c)) return cacheMat.get(c);
  const lisse = o && (o.emissive || o.transparent || o.lisse);
  const opt = Object.assign({ color: new THREE.Color("#" + c), roughness: .82 }, lisse ? {} : { map: (o && o.metalness >= .6) ? PLAQUE : GRAIN }, o || {});
  delete opt.lisse;
  const m = new THREE.MeshStandardMaterial(opt);
  if (!o) cacheMat.set(c, m);
  return m;
}
const metal = (c, r = .32, m = .85) => mat(c, { metalness: m, roughness: r });
const lum = (c, i = 1.2) => mat(c, { emissive: new THREE.Color("#" + c), emissiveIntensity: i, roughness: .4 });
const verre = (c, op = .28) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#" + c), roughness: .05, metalness: 0, transparent: true, opacity: op, depthWrite: false });
function geoPave(w, h, d) {
  const geo = new THREE.BoxGeometry(w * U, h * U, d * U), uv = geo.attributes.uv;
  const tailles = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * tailles[f][0] / 8, uv.getY(i) * tailles[f][1] / 8); }
  return geo;
}
function pave(w, h, d, x0, y0, z0, m) {
  const b = new THREE.Mesh(geoPave(w, h, d), m);
  b.position.set((x0 + w / 2) * U, (y0 + h / 2) * U, (z0 + d / 2) * U);
  return b;
}
function voxels(cases, m, taille = 1) {
  const g = taille === 1 ? geoU : new THREE.BoxGeometry(U * taille, U * taille, U * taille);
  const im = new THREE.InstancedMesh(g, m, Math.max(1, cases.length));
  const t = new THREE.Matrix4();
  const c = new THREE.Color(), rnd = alea0(cases.length * 7 + 3);
  cases.forEach(([x, y, z], i) => { t.makeTranslation((x + .5) * U, (y + .5) * U, (z + .5) * U); im.setMatrixAt(i, t); const v = .8 + rnd() * .2; im.setColorAt(i, c.setRGB(v, v, v)); });
  im.count = cases.length;
  return im;
}
function canvasTex(n, m, dessin) {
  const cv = document.createElement("canvas"); cv.width = n; cv.height = m || n;
  const g = cv.getContext("2d");
  dessin(g, (x, y, c) => { g.fillStyle = "#" + c; g.fillRect(x, y, 1, 1); });
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  t.userData = { cv, g };
  return t;
}
function alea(graine) { let s = graine >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ---------- Motifs ---------- */
function engrenage(R, dents = 8, trou = 1.6) {
  const c = [];
  for (let a = -R - 1; a <= R + 1; a++) for (let b = -R - 1; b <= R + 1; b++) {
    const d = Math.hypot(a, b), ang = Math.atan2(b, a), dent = Math.cos(ang * dents) > .25;
    if ((d <= R - .4 || (d <= R + .9 && dent)) && d >= trou) c.push([a, b]);
  }
  return c;
}
// roue dentée réaliste : dents trapézoïdales, jante, rayons, moyeu, axe. Renvoie [[a, b, type, lumière]]
function roueForme(R, n = 10, o = {}) {
  const h = o.dent || Math.max(1.2, R * .2), jante = R - Math.max(1.2, R * .2), moyeu = Math.max(1.2, R * .3), axe = o.axe == null ? Math.max(.6, R * .1) : o.axe, ray = o.rayons == null ? 5 : o.rayons, lr = Math.max(.7, R * .1);
  const dedans = (x, y) => {
    const d = Math.hypot(x, y); if (d < axe) return null;
    let ang = Math.atan2(y, x); if (ang < 0) ang += Math.PI * 2;
    const f = (ang * n / (Math.PI * 2)) % 1, t = Math.abs(f - .5) * 2;          // 0 au centre de la dent, 1 au creux
    const lim = R + (t < .42 ? h : t < .62 ? h * (1 - (t - .42) / .2) : 0);
    if (d > lim) return null;
    if (d > R) return "dent";
    if (d > jante) return "jante";
    if (d <= moyeu) return "moyeu";
    if (ray) { for (let k = 0; k < ray; k++) { const a0 = k / ray * Math.PI * 2 + (o.decal || 0); const px = Math.cos(a0), py = Math.sin(a0); if (Math.abs(x * py - y * px) <= lr && x * px + y * py > 0) return "rayon"; } return null; }
    return "jante";
  };
  const c = [], M = Math.ceil(R + h + 1);
  for (let b = -M; b <= M; b++) for (let a = -M; a <= M; a++) {
    const t = dedans(a, b); if (!t) continue;
    const bord = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => !dedans(a + u, b + v));
    const haut = bord.some(([u, v]) => u + v < 0), bas = bord.some(([u, v]) => u + v > 0);
    c.push([a, b, t, bord.length ? (haut && !bas ? 1 : bas && !haut ? -1 : -.5) : 0]);
  }
  return c;
}
// roche en dalles (Voronoï) séparées par des joints ; lave = certains joints. f(x, y, couleur|null, estLave, coeur)
function rocheFace(X, Y, W, H, graine, f) {
  const rnd = alea(graine), n = Math.max(2, Math.round(W * H / 230)), g = [];
  for (let k = 0; k < n; k++) g.push([rnd() * W, rnd() * H, .82 + rnd() * .3, rnd()]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let d1 = 1e9, d2 = 1e9, a = 0, b = 0;
    g.forEach((s, k) => { const d = Math.hypot(i - s[0], (j - s[1]) * 1.15); if (d < d1) { d2 = d1; b = a; d1 = d; a = k; } else if (d < d2) { d2 = d; b = k; } });
    const e = d2 - d1, lave = ((a * 7 + b * 13 + graine) % 5) < 2;
    f(X + i, Y + j, e < 1.1, lave, e < .55, g[a][2] * (1.06 - .14 * j / H) * (e < 2.6 ? .86 : 1) * (1 + (rnd() - .5) * .08));
  }
}
const LOGO = ["...#...", "..#.#..", ".#...#.", "#.....#", "#..#..#", "#..#..#"];
function logoCases() { const c = []; LOGO.forEach((l, i) => [...l].forEach((ch, j) => { if (ch === "#") c.push([j - 3, 5 - i]); })); return c; }

/* ---------- Visage ---------- */
function visageDefaut(s, px) {
  const N = "1b1420", B = "ffffff";
  if (s.yeux === "contents") { [2, 6].forEach((x) => { px(x, 5, N); px(x + 1, 4, N); px(x + 2, 5, N); }); }
  else if (s.yeux !== "aucun") { px(2, 4, B); px(3, 4, N); px(2, 5, B); px(3, 5, N); px(6, 4, N); px(7, 4, B); px(6, 5, N); px(7, 5, B); }
  if (s.cils) { px(1, 4, N); px(8, 4, N); }
  const sc = s.sourcils || "2a1a10";
  if (s.regard === "fronce") { px(2, 2, sc); px(3, 3, sc); px(6, 3, sc); px(7, 2, sc); }
  else if (s.regard === "leve") { px(2, 3, sc); px(3, 2, sc); px(6, 3, sc); px(7, 3, sc); }
  else if (s.regard !== "aucun") { px(2, 3, sc); px(3, 3, sc); px(6, 3, sc); px(7, 3, sc); }
  if (typeof s.joues === "string") { px(1, 6, s.joues); px(8, 6, s.joues); }
  if (s.bouche === "grand") { for (let x = 3; x < 7; x++) px(x, 7, B); px(3, 8, N); px(4, 8, "b8344a"); px(5, 8, "b8344a"); px(6, 8, N); }
  else if (s.bouche === "malin") { px(3, 8, N); px(4, 8, N); px(5, 8, N); px(6, 7, N); }
  else if (s.bouche === "neutre") { px(4, 8, N); px(5, 8, N); }
  else if (s.bouche === "sourire") { px(3, 7, N); px(4, 8, N); px(5, 8, N); px(6, 7, N); }
  else if (s.bouche === "serre") { px(3, 8, N); px(4, 8, N); px(5, 8, N); px(6, 8, N); }
  else if (s.bouche !== "aucune") { px(4, 8, N); px(5, 8, N); px(6, 8, N); }
}
function materiauVisage(s, peau) {
  const tex = canvasTex(10, 10, (g, px) => {
    g.fillStyle = "#" + s.peau; g.fillRect(0, 0, 10, 10);
    const rnd = alea0(99); for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { g.fillStyle = "rgba(0,0,0," + (rnd() * .1).toFixed(3) + ")"; g.fillRect(x, y, 1, 1); }
    const d = () => visageDefaut(s, px); s.visage ? s.visage(px, g, d) : d();
  });
  const o = { map: tex, roughness: peau.roughness, metalness: peau.metalness };
  if (s.lueur) { o.emissiveMap = canvasTex(10, 10, (g, px) => { g.fillStyle = "#000"; g.fillRect(0, 0, 10, 10); s.lueur(px); }); o.emissive = new THREE.Color(0xffffff); o.emissiveIntensity = s.lueurI || 1.6; }
  return new THREE.MeshStandardMaterial(o);
}

/* ---------- Cheveux ---------- */
function cheveux(type, chapeau) {
  const c = [], a = (x, y, z) => c.push([x, y, z]);
  if (!type || type === "rase") return c;
  const long = type === "long" || type === "queue";
  for (let x = -5; x < 5; x++) for (let z = -5; z < 5; z++) a(x, 34, z);
  for (let x = -5; x < 5; x++) for (let y = type === "long" ? 20 : 27; y < 35; y++) a(x, y, -6);
  for (let z = -6; z < 6; z++) for (let y = type === "long" ? 22 : long ? 27 : 30; y < 35; y++) { if (long && z > 2 && y < 29) continue; a(-6, y, z); a(5, y, z); }
  for (let x = -5; x < 5; x++) { a(x, 33, 5); if (long ? x < -1 || x > 2 : (x + 7) % 3 !== 0) a(x, 32, 5); }
  if (type === "queue") { for (let y = 24; y < 33; y++) for (let x = -1; x < 1; x++) a(x, y, -7); for (let x = -1; x < 1; x++) a(x, 31, -8); }
  if (chapeau) return c;
  if (type === "crete") [[-4, 2], [-2, 3], [0, 4], [2, 3], [4, 2]].forEach(([x, h]) => { for (let k = 1; k <= h; k++) for (let z = -3; z < 1; z++) a(x, 34 + k, z); });
  if (type === "boucles") { for (let x = -6; x < 6; x += 2) for (let z = -6; z < 6; z += 2) { a(x, 35, z); a(x + 1, 35, z + 1); } }
  if (type === "meche") { for (let x = -5; x < 1; x++) a(x, 35, 2 - (x + 5) % 2); for (let x = -5; x < -1; x++) a(x, 31, 5); }
  return c;
}

/* ---------- Skins au format Minecraft (64 × 64, couche de base + couche extérieure) ---------- */
// Rectangles des 6 faces d'une partie dont le patron commence en (u, v)
function faces(u, v, w, h, d) {
  return { haut: [u + d, v, w, d], bas: [u + d + w, v, w, d], droite: [u, v + d, d, h], avant: [u + d, v + d, w, h], gauche: [u + d + w, v + d, d, h], arriere: [u + 2 * d + w, v + d, w, h] };
}
// Planche maison (128 × 40 pixels de patron) : 1 pixel de patron = 1 bloc du personnage
const PATRONS = {
  tete: [0, 0, 10, 10, 10], chapeau: [40, 0, 10, 10, 10], torse: [80, 0, 8, 12, 4], veste: [104, 0, 8, 12, 4],
  brasD: [0, 20, 4, 12, 4], mancheD: [16, 20, 4, 12, 4], brasG: [32, 20, 4, 12, 4], mancheG: [48, 20, 4, 12, 4],
  jambeD: [64, 20, 4, 12, 4], pantalonD: [80, 20, 4, 12, 4], jambeG: [96, 20, 4, 12, 4], pantalonG: [112, 20, 4, 12, 4]
};
const PL = 128, PH = 40;
function palette(hex) { const c = new THREE.Color("#" + hex); return [.8, .9, 1, 1.1].map((k) => { const d = c.clone().multiplyScalar(k); d.r = Math.min(1, d.r); d.g = Math.min(1, d.g); d.b = Math.min(1, d.b); return "#" + d.getHexString(); }); }
const HD = 4;
function peintre(g, graine = 5) {
  const rnd = alea0(graine);
  const coul = (c) => c[0] === "#" ? c : "#" + c;
  const P = {
    px(x, y, c) { P.modele(Math.round(x * HD), Math.round(y * HD), HD, HD, c); },
    rect(x, y, w, h, c) { P.modele(Math.round(x * HD), Math.round(y * HD), Math.round(w * HD), Math.round(h * HD), c); },
    // remplissage au pixel fin : léger dégradé vertical et grain doux
    modele(X, Y, W, H, c) {
      const b = new THREE.Color(coul(c)), t = new THREE.Color();
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const f = 1 + (rnd() - .5) * .06 + (H > 2 ? .05 - .1 * (j / (H - 1)) : 0);
        t.copy(b).multiplyScalar(f); t.r = Math.min(1, t.r); t.g = Math.min(1, t.g); t.b = Math.min(1, t.b);
        g.fillStyle = "#" + t.getHexString(); g.fillRect(X + i, Y + j, 1, 1);
      }
    },
    // matière ombrée en haute définition : dégradé vertical, bords assombris, grain fin
    matiere(x, y, w, h, hex, o = {}) {
      const base = new THREE.Color("#" + hex), c = new THREE.Color(), W = w * HD, H = h * HD;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        let f = 1 + (rnd() - .5) * .14;
        if (o.ombre !== false) f += .1 - .2 * (j / Math.max(1, H - 1));
        if (i === 0 || j === 0 || i === W - 1 || j === H - 1) f -= .07;
        if (o.ecailles && ((Math.floor(i / HD) + (Math.floor(j / HD) % 2) * 2) % 4 === 0) && (j % HD === HD - 1)) f -= .12;
        c.copy(base).multiplyScalar(f); c.r = Math.min(1, c.r); c.g = Math.min(1, c.g); c.b = Math.min(1, c.b);
        g.fillStyle = "#" + c.getHexString(); g.fillRect(x * HD + i, y * HD + j, 1, 1);
      }
    },
    // remplit toutes les faces d'une partie
    partie(nom, hex, o) { const [u, v, w, h, d] = PATRONS[nom], f = faces(u, v, w, h, d); Object.values(f).forEach(([x, y, ww, hh]) => P.matiere(x, y, ww, hh, hex, o)); return f; },
    face(nom, cote) { const [u, v, w, h, d] = PATRONS[nom], f = faces(u, v, w, h, d)[cote]; return (nom === "tete" || nom === "chapeau") ? [f[0] + 1, f[1] + 1, f[2] - 2, f[3] - 2] : f; },
    // plaques : joints fins, chanfrein clair, rivets aux coins
    plaques(x, y, w, h, hex, o = {}) {
      P.matiere(x, y, w, h, hex, o); const t = o.t || 4, b = new THREE.Color("#" + hex);
      const sombre = "#" + b.clone().multiplyScalar(.62).getHexString(), clair = "#" + b.clone().multiplyScalar(1.18).getHexString();
      for (let k = 0; k < w; k += t) { P.finRect((x + k) * HD, y * HD, 1, h * HD, sombre); P.finRect((x + k) * HD + 1, y * HD, 1, h * HD, clair); }
      for (let k = 0; k < h; k += t) { P.finRect(x * HD, (y + k) * HD, w * HD, 1, sombre); P.finRect(x * HD, (y + k) * HD + 1, w * HD, 1, clair); }
      if (o.rivets !== false) for (let i = 0; i < w; i += t) for (let j = 0; j < h; j += t) { P.finRect((x + i) * HD + 2, (y + j) * HD + 2, 2, 2, sombre); P.fin((x + i) * HD + 2, (y + j) * HD + 2, clair); }
    },
    partieP(nom, hex, o) { const [u, v, w, h, d] = PATRONS[nom]; Object.values(faces(u, v, w, h, d)).forEach(([x, y, ww, hh]) => P.plaques(x, y, ww, hh, hex, o)); },
    // rayures de danger en diagonale, au pixel fin
    danger(x, y, w, h, c1 = "f2c230", c2 = "1a1a1e") { for (let j = 0; j < h * HD; j++) for (let i = 0; i < w * HD; i++) P.fin(x * HD + i, y * HD + j, ((i + j) % 8) < 4 ? c1 : c2); },
    // origine fine d'une face entière
    origine(nom, cote) { const [u, v, w, h, d] = PATRONS[nom], f = faces(u, v, w, h, d)[cote]; return [f[0] * HD, f[1] * HD, f[2] * HD, f[3] * HD]; },
    faceEntiere(nom, cote) { const [u, v, w, h, d] = PATRONS[nom]; return faces(u, v, w, h, d)[cote]; },
    // détails au pixel fin (coordonnées en pixels fins)
    fin(x, y, c) { g.fillStyle = coul(c); g.fillRect(x, y, 1, 1); },
    finRect(x, y, w, h, c) { g.fillStyle = coul(c); g.fillRect(x, y, w, h); }
  };
  return P;
}
// Boîte texturée avec les UV du patron
function geoSkin(w, h, d, nom, taille = 1) {
  const [u, v, pw, ph, pd] = PATRONS[nom], f = faces(u, v, pw, ph, pd);
  const geo = new THREE.BoxGeometry(w * U * taille, h * U * taille, d * U * taille), uv = geo.attributes.uv;
  [f.gauche, f.droite, f.haut, f.bas, f.avant, f.arriere].forEach(([x, y, fw, fh], fi) => {
    const e = .5 / HD; // demi-pixel fin de marge : pas de lignes prises sur la face voisine
    for (let k = 0; k < 4; k++) { const i = fi * 4 + k; uv.setXY(i, (x + e + uv.getX(i) * (fw - 2 * e)) / PL, 1 - (y + e + (1 - uv.getY(i)) * (fh - 2 * e)) / PH); }
  });
  return geo;
}
function corpsSkin(s) {
  const cv = document.createElement("canvas"); cv.width = PL * HD; cv.height = PH * HD;
  const g = cv.getContext("2d"); const peint = peintre(g, s.graine || 5);
  if (s.skin) { s.skin(peint, g); if (s.visageHD) { const [X0, Y0] = peint.origine("tete", "avant"); s.visageHD((x, y, w, h, c) => peint.finRect(X0 + x, Y0 + y, w, h, c[0] === "#" ? c : "#" + c), () => "#888", () => {}); } }
  else skinAuto(s, peint);
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
  const o = { map: tex, roughness: .7, metalness: s.metal || 0 };
  if (s.lueurSkin || s.lueur || s.lueurHD) {
    const cl = document.createElement("canvas"); cl.width = PL * HD; cl.height = PH * HD; const gl = cl.getContext("2d"); gl.fillStyle = "#000"; gl.fillRect(0, 0, PL * HD, PH * HD);
    const pl = peintre(gl, 1);
    if (s.lueurSkin) s.lueurSkin(pl);
    if (s.lueurHD) { const [X0, Y0] = pl.origine("tete", "avant"); s.lueurHD((x, y, w, h, c) => pl.finRect(X0 + x, Y0 + y, w, h, c[0] === "#" ? c : "#" + c)); }
    if (s.lueur) { const [fx, fy] = pl.faceEntiere("tete", "avant"); s.lueur((x, y, c) => pl.px(fx + x, fy + y, c)); } const tl = new THREE.CanvasTexture(cl); tl.magFilter = tl.minFilter = THREE.NearestFilter; tl.generateMipmaps = false; tl.colorSpace = THREE.SRGBColorSpace;
    Object.assign(o, { emissiveMap: tl, emissive: new THREE.Color(0xffffff), emissiveIntensity: s.lueurI || 1.8 });
  }
  const base = new THREE.MeshStandardMaterial(o);
  const ext = new THREE.MeshStandardMaterial(Object.assign({}, o, { roughness: .6, transparent: true, alphaTest: .5, side: THREE.DoubleSide }));
  const boite = (w, h, d, x0, y0, z0, nom, m, taille) => { const b = new THREE.Mesh(geoSkin(w, h, d, nom, taille), m); b.position.set((x0 + w / 2) * U, (y0 + h / 2) * U, (z0 + d / 2) * U); if (taille) b.userData.couche = true; return b; };
  const P = new THREE.Group(), r = { P, anims: [], holo: [], s };
  if (s.robe) {
    P.add(pave(10, 12, 6, -5, 0, -3, mat(s.robe)));
    if (s.ourlet) P.add(pave(10.3, 1.2, 6.3, -5.15, 0, -3.15, mat(s.ourlet, (s.finitions || {}).ourlet)));
  } else if (!s.sansJambes) {
    r.jambeD = new THREE.Group(); r.jambeG = new THREE.Group();
    r.jambeD.position.set(-2 * U, 12 * U, 0); r.jambeG.position.set(2 * U, 12 * U, 0);
    r.jambeD.add(boite(4, 12, 4, -2, -12, -2, "jambeD", base), boite(4, 12, 4, -2, -12, -2, "pantalonD", ext, 1.06));
    r.jambeG.add(boite(4, 12, 4, -2, -12, -2, "jambeG", base), boite(4, 12, 4, -2, -12, -2, "pantalonG", ext, 1.06));
    P.add(r.jambeD, r.jambeG);
  }
  P.add(boite(8, 12, 4, -4, 12, -2, "torse", base), boite(8, 12, 4, -4, 12, -2, "veste", ext, 1.05));
  const bras = (cote, nb, nm) => { const gr = new THREE.Group(); gr.position.set(cote * 6.15 * U, 23 * U, 0); gr.add(boite(4, 12, 4, -2, -12, -2, nb, base), boite(4, 12, 4, -2, -12, -2, nm, ext, 1.06)); P.add(gr); return gr; };
  r.brasG = bras(-1, "brasD", "mancheD"); r.brasD = bras(1, "brasG", "mancheG");
  r.brasG.rotation.z = -.13; r.brasD.rotation.z = .13;   // bras légèrement écartés du corps
  const tete = new THREE.Group(); tete.position.y = 24 * U; P.add(tete); r.tete = tete;
  r.cubeTete = boite(10, 10, 10, -5, 0, -5, "tete", base); tete.add(r.cubeTete, boite(10, 10, 10, -5, 0, -5, "chapeau", ext, 1.1));
  r.T = (o) => { o.position.y -= 24 * U; tete.add(o); return o; };
  const cc = cheveux(s.cheveux, !!s.chapeau);
  if (cc.length) r.T(voxels(cc, mat(s.cheveuxCouleur || "2a1a10")));
  if (s.echelle) P.scale.setScalar(s.echelle);
  return r;
}

/* ---------- Visage HD (40 × 40 pixels fins sur la face avant de la tête) ---------- */
function visageHD(s, p, fx, fy) {
  const F = HD, X0 = fx * F, Y0 = fy * F, f = (x, y, w, h, c) => p.finRect(X0 + x, Y0 + y, w, h, c);
  const peau = new THREE.Color("#" + s.peau), ton = (k) => "#" + peau.clone().multiplyScalar(k).getHexString();
  const N = "1b1420", sc = "#" + (s.sourcils || "2a1a10"), iris = "#" + (s.iris || "5a3a22");
  // modelé du visage : joues un peu plus chaudes, ombre sous le menton
  f(2, 37, 36, 3, ton(.9));
  if (typeof s.joues === "string") { f(4, 26, 5, 2, "#" + s.joues); f(31, 26, 5, 2, "#" + s.joues); }
  // yeux
  if (s.yeux === "contents") {
    [[8, 1], [24, -1]].forEach(([x]) => { f(x, 21, 2, 2, N); f(x + 2, 19, 4, 2, N); f(x + 6, 21, 2, 2, N); });
  } else if (s.yeux !== "aucun") {
    [[8, 1], [24, -1]].forEach(([x, cote]) => {
      f(x, 16, 8, 8, "#f4f1ea"); f(x, 16, 8, 1, ton(.7)); f(x, 23, 8, 1, ton(.92));
      const ix = cote > 0 ? x + 4 : x; f(ix, 17, 4, 6, iris); f(ix + 1, 18, 2, 4, "#120c0a"); f(ix + (cote > 0 ? 0 : 3), 17, 1, 1, "#ffffff"); f(ix + 1, 18, 1, 1, "#ffffff");
      f(x - 1, 15, 10, 1, N);
      if (s.cils) { f(cote > 0 ? x - 2 : x + 8, 14, 2, 2, N); }
    });
  }
  // sourcils
  if (s.regard === "fronce") { f(8, 11, 3, 2, sc); f(11, 12, 3, 2, sc); f(14, 13, 2, 2, sc); f(24, 13, 2, 2, sc); f(26, 12, 3, 2, sc); f(29, 11, 3, 2, sc); }
  else if (s.regard === "leve") { f(8, 12, 8, 2, sc); f(24, 10, 3, 2, sc); f(27, 9, 5, 2, sc); }
  else if (s.regard !== "aucun") { f(8, 12, 8, 2, sc); f(24, 12, 8, 2, sc); }
  // nez
  f(18, 27, 4, 1, ton(.82)); f(19, 28, 2, 1, ton(.75));
  // bouche
  const b = s.bouche;
  if (b === "grand") { f(13, 31, 14, 5, "#3a1018"); f(14, 31, 12, 2, "#f4f1ea"); f(16, 34, 8, 2, "#c2455a"); }
  else if (b === "malin") { f(14, 33, 10, 2, N); f(24, 31, 2, 2, N); }
  else if (b === "sourire") { f(15, 33, 10, 2, N); f(13, 31, 2, 2, N); f(25, 31, 2, 2, N); }
  else if (b === "serre") { f(13, 33, 14, 2, N); f(13, 32, 14, 1, ton(.85)); }
  else if (b !== "aucune") { f(16, 33, 8, 2, N); }
}

/* ---------- Skin automatique HD à partir des couleurs de l'avatar ---------- */
function skinAuto(s, p) {
  const F = HD, peau = s.peau || "e5b48a", haut = s.haut || "5b8cff", manches = s.manches || haut, bas = s.bas || "34507a", pied = s.chaussures || "17151c";
  const fonce = (hex, k) => { const c = new THREE.Color("#" + hex).multiplyScalar(k); return "#" + c.getHexString(); };
  const peindre = (nom, fn) => { const [u, v, w, h, d] = PATRONS[nom]; Object.entries(faces(u, v, w, h, d)).forEach(([cote, r]) => fn(cote, r)); };
  // tête
  p.partie("tete", peau);
  // torse : vêtement, couture latérale, ourlet, encolure
  peindre("torse", (cote, [x, y, w, h]) => {
    p.matiere(x, y, w, h, haut);
    if (cote === "avant" || cote === "arriere") {
      p.finRect(x * F, (y + h) * F - 2, w * F, 2, fonce(haut, .72));
      p.finRect(x * F, y * F, 1, h * F, fonce(haut, .8)); p.finRect((x + w) * F - 1, y * F, 1, h * F, fonce(haut, .8));
      for (let k = 0; k < 3; k++) p.finRect((x + 2 + k * 2) * F + 1, (y + 5 + (k % 2)) * F, 1, F * 3, fonce(haut, .9));
    }
    if (cote === "avant") { p.finRect((x + 3) * F, y * F, 2 * F, F + 2, peau); p.finRect((x + 3) * F - 1, y * F, 1, F + 3, fonce(haut, .7)); p.finRect((x + 5) * F, y * F, 1, F + 3, fonce(haut, .7)); }
  });
  // bras : manche, pli du coude, poignet, main
  ["brasD", "brasG"].forEach((n) => peindre(n, (cote, [x, y, w, h]) => {
    if (cote === "haut") return p.matiere(x, y, w, h, manches);
    if (cote === "bas") return p.matiere(x, y, w, h, s.gants || peau);
    p.matiere(x, y, w, 9, manches); p.matiere(x, y + 9, w, 3, s.gants || peau, { ombre: false });
    p.finRect(x * F, (y + 9) * F - 2, w * F, 2, fonce(manches, .7));
    p.finRect(x * F + 2, (y + 5) * F, w * F - 4, 1, fonce(manches, .85));
  }));
  // jambes : pantalon, couture, genou, chaussures et semelle
  ["jambeD", "jambeG"].forEach((n) => peindre(n, (cote, [x, y, w, h]) => {
    if (cote === "haut") return p.matiere(x, y, w, h, bas);
    if (cote === "bas") return p.matiere(x, y, w, h, s.semelles || fonce(pied, .8).slice(1));
    p.matiere(x, y, w, 10, bas); p.matiere(x, y + 10, w, 2, pied, { ombre: false });
    if (s.semelles) p.finRect(x * F, (y + 12) * F - 2, w * F, 2, s.semelles);
    p.finRect(x * F, (y + 10) * F - 1, w * F, 1, fonce(bas, .65));
    p.finRect((x + 1) * F, (y + 6) * F, (w - 2) * F, 1, fonce(bas, .85));
    if (cote === "avant") { for (let k = 0; k < 3; k++) p.fin(x * F + 4 + k * 4, (y + 10) * F + 2, "d8d8d8"); p.finRect(x * F, y * F + 1, 1, 3 * F, fonce(bas, .78)); }
  }));
  // visage : dessin habituel en gros pixels, puis détails fins
  const [fx, fy] = p.faceEntiere("tete", "avant");
  const px = (x, y, c) => p.px(fx + x, fy + y, c);
  const g0 = { fillStyle: "", fillRect: (x, y, w, h) => p.rect(fx + x, fy + y, w, h, g0.fillStyle) };
  const d = () => visageDefaut(s, px);
  if (s.visageHD) { const X0 = fx * F, Y0 = fy * F, pe = new THREE.Color("#" + peau); s.visageHD((x, y, w, h, c) => p.finRect(X0 + x, Y0 + y, w, h, c[0] === "#" ? c : "#" + c), (k) => "#" + pe.clone().multiplyScalar(k).getHexString(), () => visageHD(s, p, fx, fy)); }
  else if (s.visage) s.visage(px, g0, d); else visageHD(s, p, fx, fy);
}

/* ---------- Corps de base ---------- */
function corps(s) {
  if (!s.blocs) return corpsSkin(s);
  const P = new THREE.Group();
  const F = s.finitions || {};
  const peau = mat(s.peau, F.peau), haut = mat(s.haut, F.haut), bas = mat(s.bas || "34507a", F.bas), pied = mat(s.chaussures || "17151c", F.pieds);
  const r = { P, anims: [], holo: [], s };
  if (s.robe) {
    P.add(pave(10, 12, 6, -5, 0, -3, mat(s.robe, F.haut)));
    if (s.ourlet) P.add(pave(10.3, 1.2, 6.3, -5.15, 0, -3.15, mat(s.ourlet, F.ourlet)));
  } else if (!s.sansJambes) {
    r.jambeG = new THREE.Group(); r.jambeD = new THREE.Group();
    r.jambeG.position.set(-2 * U, 12 * U, 0); r.jambeD.position.set(2 * U, 12 * U, 0);
    r.jambeG.add(pave(4, 10, 4, -2, -10, -2, bas), pave(4, 2, 5, -2, -12, -2, pied));
    r.jambeD.add(pave(4, 10, 4, -2, -10, -2, bas), pave(4, 2, 5, -2, -12, -2, pied));
    if (s.semelles) { r.jambeG.add(pave(4.2, .6, 5.2, -2.1, -12, -2.1, mat(s.semelles))); r.jambeD.add(pave(4.2, .6, 5.2, -2.1, -12, -2.1, mat(s.semelles))); }
    P.add(r.jambeG, r.jambeD);
  }
  P.add(pave(8, 12, 4, -4, 12, -2, haut));
  const bras = (cote) => {
    const g = new THREE.Group(); g.position.set(cote * 6.15 * U, 23 * U, 0);
    g.add(pave(4, 9, 4, -2, -9, -2, mat(s.manches || s.haut, F.manches || F.haut)), pave(4, 3, 4, -2, -12, -2, s.gants ? mat(s.gants, F.gants) : peau));
    P.add(g); return g;
  };
  r.brasG = bras(-1); r.brasD = bras(1);
  r.brasG.rotation.z = -.13; r.brasD.rotation.z = .13;
  const tete = new THREE.Group(); tete.position.y = 24 * U; P.add(tete); r.tete = tete;
  const face = materiauVisage(s, peau);
  const cube = new THREE.Mesh(geoPave(10, 10, 10), [peau, peau, peau, peau, face, peau]);
  { const uv = cube.geometry.attributes.uv; for (let k = 16; k < 20; k++) uv.setXY(k, uv.getX(k) * .8, uv.getY(k) * .8); }
  cube.position.y = 5 * U; tete.add(cube); r.cubeTete = cube;
  r.T = (o) => { o.position.y -= 24 * U; tete.add(o); return o; };
  const cc = cheveux(s.cheveux, !!s.chapeau);
  if (cc.length) r.T(voxels(cc, mat(s.cheveuxCouleur || "2a1a10")));
  if (s.echelle) P.scale.setScalar(s.echelle);
  return r;
}

/* ---------- Effets ---------- */
function particules(r, o) {
  const parent = o.parent || r.P, g = new THREE.Group(); parent.add(g);
  const pool = [], c1 = new THREE.Color("#" + o.c1), c2 = new THREE.Color("#" + (o.c2 || o.c1)), rnd = Math.random;
  for (let i = 0; i < o.n; i++) {
    const m = new THREE.MeshBasicMaterial({ color: c1.clone(), transparent: true, opacity: 0, depthWrite: false, blending: o.additif ? THREE.AdditiveBlending : THREE.NormalBlending });
    const p = new THREE.Mesh(geo1, m); p.visible = false; g.add(p);
    pool.push({ p, vie: 0, v: new THREE.Vector3() });
  }
  let acc = 0, k = 0;
  r.anims.push((t, dt) => {
    if (!o.actif || o.actif(t)) acc += dt * o.taux;
    while (acc >= 1) {
      acc -= 1; const q = pool[k++ % pool.length]; q.vie = 1; q.p.visible = true;
      const [ox, oy, oz] = o.origine, e = o.etendue || [0, 0, 0];
      q.p.position.set((ox + (rnd() - .5) * e[0]) * U, (oy + (rnd() - .5) * e[1]) * U, (oz + (rnd() - .5) * e[2]) * U);
      const [vx, vy, vz] = o.vitesse, a = o.alea || [0, 0, 0];
      q.v.set((vx + (rnd() - .5) * a[0]) * U, (vy + (rnd() - .5) * a[1]) * U, (vz + (rnd() - .5) * a[2]) * U);
    }
    pool.forEach((q) => {
      if (q.vie <= 0) return;
      q.vie -= dt / o.duree;
      if (q.vie <= 0) { q.p.visible = false; return; }
      q.v.y += (o.gravite || 0) * U * dt;
      q.p.position.addScaledVector(q.v, dt);
      const age = 1 - q.vie, tl = o.taille * U * (o.grossit ? 1 + age * o.grossit : Math.max(.2, q.vie));
      q.p.scale.setScalar(tl);
      q.p.material.color.copy(c1).lerp(c2, age);
      q.p.material.opacity = Math.min(1, q.vie * 1.6) * (o.opacite || 1);
    });
  });
  return g;
}
function eclairs(r, parent, origine, rayon, couleur, n = 3) {
  const lignes = [];
  for (let i = 0; i < n; i++) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(8 * 3), 3));
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: new THREE.Color("#" + couleur), transparent: true, blending: THREE.AdditiveBlending }));
    l.frustumCulled = false; parent.add(l); lignes.push(l);
  }
  let prochain = 0;
  r.anims.push((t) => {
    if (t < prochain && t > prochain - 1) return; prochain = t + .07 + Math.random() * .08;
    lignes.forEach((l) => {
      l.visible = Math.random() > .25;
      const a = l.geometry.attributes.position, fin = new THREE.Vector3((Math.random() - .5) * 2, (Math.random() - .2) * 1.4, (Math.random() - .5) * 2).normalize().multiplyScalar(rayon);
      for (let i = 0; i < 8; i++) {
        const f = i / 7, j = i === 0 || i === 7 ? 0 : 1.2;
        a.setXYZ(i, (origine[0] + fin.x * f + (Math.random() - .5) * j) * U, (origine[1] + fin.y * f + (Math.random() - .5) * j) * U, (origine[2] + fin.z * f + (Math.random() - .5) * j) * U);
      }
      a.needsUpdate = true;
    });
  });
}
function holo(r, base = "ffffff", o = {}) {
  if (!r.holoTex) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d"), gr = g.createLinearGradient(0, 0, 64, 64);
    ["#9ff3ff", "#d6b8ff", "#ffc8e6", "#fff1b8", "#b8ffd9", "#9ff3ff"].forEach((c, k, a) => gr.addColorStop(k / (a.length - 1), c));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.globalAlpha = .18; g.fillStyle = "#ffffff"; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 64, 1);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    r.holoTex = t; r.anims.push((tt, dt) => { t.offset.x = (t.offset.x + dt * .12) % 1; t.offset.y = (t.offset.y + dt * .05) % 1; });
  }
  const m = new THREE.MeshPhysicalMaterial(Object.assign({ color: new THREE.Color("#" + base), map: r.holoTex, emissiveMap: r.holoTex, emissive: new THREE.Color(0xffffff),
    emissiveIntensity: .42, metalness: .35, roughness: .2, iridescence: .8, iridescenceIOR: 1.6, clearcoat: 1, clearcoatRoughness: .1 }, o));
  r.holo.push(m);
  return m;
}
function pulse(r, m, base, amp, vitesse = 2) { r.anims.push((t) => { m.emissiveIntensity = base + Math.sin(t * vitesse) * amp; }); }
// Objet tenu : groupe placé au centre du poing ; +z = devant le poing, +y = vers le coude
function main(r, cote, pose, incl = 0) {
  const bras = cote === "G" ? r.brasG : r.brasD, g = new THREE.Group();
  g.position.set(0, -10.5 * U, 0); g.rotation.x = -pose + incl; bras.add(g);
  if (cote === "G") { r.poseG = pose; r.tientG = true; } else { r.poseD = pose; r.tientD = true; }
  return g;
}
function remplacerBras(r, cote, fabriquer) { const g = cote === "G" ? r.brasG : r.brasD; g.clear(); fabriquer(g); }

/* ---------- Pièces ---------- */
const PIECES = {
  /* communs */
  sacADos(r, c) {
    r.P.add(pave(6, 8, 3, -3, 13, -5, mat(c)), pave(4, 3, 1, -2, 14, -6, mat(c)), pave(6, 1, 3.2, -3, 20, -5.1, mat("1d1d24")));
    r.P.add(pave(1, 9, .4, -3, 14, 2, mat("1d1d24")), pave(1, 9, .4, 2, 14, 2, mat("1d1d24")));
  },
  capuche(r, c) { r.P.add(pave(8, 5, 2, -4, 21, -4, mat(c)), pave(9, 1.4, 5, -4.5, 23.4, -2.5, mat(c))); },
  cordons(r) { r.P.add(pave(.5, 3, .3, -1.5, 19, 2, mat("eeeeee")), pave(.5, 3, .3, 1, 19, 2, mat("eeeeee"))); },
  logo(r, c) { r.P.add(pave(4, 2, .3, -2, 18, 2, mat(c))); },
  pocheVentrale(r, c) { r.P.add(pave(6, 3, .3, -3, 13, 2, mat(c))); },
  casqueAudio(r, cA, cB) {
    const G = mat(cA);
    r.T(pave(13, 1, 2, -6.5, 35, -1, G)); r.T(pave(1, 5, 2, -7, 30, -1, G)); r.T(pave(1, 5, 2, 6, 30, -1, G));
    r.T(pave(2, 4, 4, -8, 27, -2, mat(cB))); r.T(pave(2, 4, 4, 6, 27, -2, mat(cB))); r.T(pave(.6, 3, .6, -7.6, 25, 1.6, G));
  },
  crayonOreille(r) { r.T(pave(.7, .7, 5, 5, 31, -3, mat("f2c230"))); r.T(pave(.7, .7, 1, 5, 31, 2, mat("e7a6b0"))); r.T(pave(.7, .7, .8, 5, 31, -3.8, mat("3a3a3a"))); },
  col(r, c) { r.P.add(pave(3, 1.6, 1, -4, 22.6, 1.6, mat(c)), pave(3, 1.6, 1, 1, 22.6, 1.6, mat(c))); },
  boutons(r) { for (let y = 14; y < 22; y += 3) r.P.add(pave(.6, .6, .3, -.3, y, 2, mat("cfcfd6"))); },
  pocheStylos(r) { r.P.add(pave(2.4, 2, .3, 1, 18, 2, mat("dfe8f5")), pave(.4, 1.6, .4, 1.5, 19.6, 2.1, mat("2a62c9")), pave(.4, 1.3, .4, 2.3, 19.6, 2.1, mat("c8283c"))); },
  lunettesFPV(r) {
    const G = mat("3a3d48", { roughness: .45 }), V = mat("0c0c10", { roughness: .1, metalness: .5 });
    r.T(pave(10, 3.4, 3, -5, 27.3, 5, G)); r.T(pave(3, 2, .3, -4, 28, 8, V)); r.T(pave(3, 2, .3, 1, 28, 8, V));
    r.T(pave(12, 1.4, 12, -6, 28.2, -6, mat("20222a")));
    r.T(pave(.6, 3, .6, 3.5, 30.7, 6, mat("b0b3bf"))); r.T(pave(1.2, .6, 1.2, 3.2, 33.6, 5.7, lum("ff4fd8", 1)));
  },
  colFourrure(r) { r.P.add(pave(10, 2.4, 6, -5, 22, -3, mat("efe3cc"))); },
  zip(r) { r.P.add(pave(.5, 11, .3, -.25, 12.5, 2, mat("c9a227", { metalness: .5, roughness: .4 }))); },
  ecusson(r) { r.P.add(pave(2, 2, .3, 1.5, 19, 2, mat("3a6ad8")), pave(1, 1, .4, 2, 19.5, 2.05, mat("f5c518"))); },
  drone(r) {
    const d = new THREE.Group(); d.position.set(1.45, 4.85, .4);
    const n = mat("22242c", { roughness: .4 });
    d.add(pave(3, 1, 3, -1.5, 0, -1.5, n), pave(1, .6, 1, -.5, -.6, 1.2, mat("0c0c10")));
    const rot = [];
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => {
      const br = pave(3.4, .5, .5, -1.7, .25, -.25, n); br.position.set(a * 1.4 * U, .5 * U, b * 1.4 * U); br.rotation.y = a * b > 0 ? -Math.PI / 4 : Math.PI / 4; d.add(br);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(1.6 * U, 1.6 * U, .15 * U, 16), mat("cfd3dd", { transparent: true, opacity: .55 }));
      h.position.set(a * 2.6 * U, 1 * U, b * 2.6 * U); d.add(h); rot.push(h);
    });
    d.add(pave(.6, .6, .6, -.3, 1, -.3, lum("39e6ff", 1.4)));
    r.P.add(d);
    r.anims.push((t) => { d.position.y = 4.85 + Math.sin(t * 2.4) * .08; d.rotation.y = Math.sin(t * .7) * .3; rot.forEach((h) => { h.rotation.y += .9; }); });
  },
  radiocommande(r) { r.brasG.add(pave(5, 1, 3, -2.5, -13, 1.2, mat("2a2d36")), pave(.4, 2.5, .4, 1.6, -12, 2.4, mat("b0b3bf"))); r.poseG = -.7; },
  carnet(r) { r.brasG.add(pave(1, 5, 4, 1.8, -14, -.5, mat("6b8f3a")), pave(1.05, 5, .4, 1.8, -14, 3.3, mat("f2efe6"))); r.poseG = -.2; },
  eolienne(r) {
    const e = new THREE.Group(); e.position.set(-1.25, 0, .4);
    e.add(pave(3, .6, 3, -1.5, 0, -1.5, mat("4a5a3a")), pave(.6, 22, .6, -.3, .6, -.3, mat("eef1f4")), pave(1.2, 1.2, 2.4, -.6, 22, -1, mat("eef1f4")));
    const rotor = new THREE.Group(); rotor.position.set(0, 22.6 * U, 1.5 * U);
    for (let i = 0; i < 3; i++) { const piv = new THREE.Group(); piv.rotation.z = i * 2 * Math.PI / 3; piv.add(pave(.5, 7, .2, -.25, 0, 0, mat("ffffff"))); rotor.add(piv); }
    rotor.add(pave(.8, .8, .6, -.4, -.4, -.2, mat("2fd39a")));
    e.add(rotor); r.P.add(e);
    r.anims.push((t, dt) => { rotor.rotation.z -= dt * 3.2; });
  },
  feuille(r) { r.P.add(pave(2, 2, .3, 1.5, 19, 2, mat("2fd39a")), pave(1, 1, .4, 2, 20, 2.05, mat("1f9a6c"))); },
  giletHV(r, c = "ff7a1a") {
    const g = mat(c), ref = mat("e8eaee", { emissive: new THREE.Color("#8a8d96"), emissiveIntensity: .5, roughness: .3 });
    r.P.add(pave(3.2, 11, 4.4, -4.1, 12.5, -2.2, g), pave(3.2, 11, 4.4, .9, 12.5, -2.2, g), pave(8.2, 11, 1, -4.1, 12.5, -2.3, g));
    [15, 18].forEach((y) => r.P.add(pave(3.3, .8, 4.5, -4.15, y, -2.25, ref), pave(3.3, .8, 4.5, .85, y, -2.25, ref), pave(8.3, .8, 1.1, -4.15, y, -2.35, ref)));
  },
  tablette(r) { r.brasD.add(pave(5, 6, .6, -2.5, -15, 2.2, mat("1d1f26")), pave(4.2, 5, .2, -2.1, -14.5, 2.75, lum("39b6ff", .7))); r.poseD = -.75; },
  multimetre(r) { r.P.add(pave(2.4, 3.2, 1, -4.6, 11, 2, mat("f5c518")), pave(1.6, 1, .2, -4.2, 12.7, 3, lum("b8f5c8", .5)), pave(.6, .6, .3, -3.7, 11.4, 3, mat("e5484d"))); },
  ceinture(r, c = "2a2a30") { r.P.add(pave(8.2, 1, 4.2, -4.1, 12, -2.1, mat(c)), pave(1.4, 1, .3, -.7, 12, 2.1, metal("b8bcc6"))); },
  casqueChantier(r, c = "f5c518") {
    const J = mat(c, { roughness: .45 });
    r.T(pave(11, 3, 11, -5.5, 34, -5.5, J)); r.T(pave(13, 1, 14, -6.5, 33, -7, J)); r.T(pave(2, 1, 11, -1, 37, -5.5, J));
  },
  panneauSolaire(r) {
    const tex = canvasTex(10, 10, (g, px) => { g.fillStyle = "#16306b"; g.fillRect(0, 0, 10, 10); for (let i = 0; i < 10; i++) { px(i, 3, "7fa3e8"); px(i, 6, "7fa3e8"); px(3, i, "7fa3e8"); px(6, i, "7fa3e8"); px(i, 0, "c9ccd4"); px(i, 9, "c9ccd4"); px(0, i, "c9ccd4"); px(9, i, "c9ccd4"); } });
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: .25, metalness: .3 }), cadre = mat("c9ccd4");
    const p = new THREE.Mesh(new THREE.BoxGeometry(.6 * U, 9 * U, 12 * U), [m, m, cadre, cadre, cadre, cadre]);
    p.position.set(2.5 * U, -7.5 * U, 1 * U); p.rotation.set(.2, -.55, 0); r.brasD.add(p); r.poseD = -.15;
  },
  badge(r, c) { r.P.add(pave(1.6, 2, .3, -3, 19, 2, mat("f2f2f2")), pave(1.6, .6, .35, -3, 20.4, 2.02, mat(c))); },

  /* ----- rares ----- */
  androide(r) {
    const cy = lum("39e6ff", 1.6), gris = metal("4a505c", .4, .7);
    r.brasG.add(pave(4.4, .7, 4.4, -2.2, -5, -2.2, cy)); r.brasD.add(pave(4.4, .7, 4.4, -2.2, -5, -2.2, cy));
    r.jambeG.add(pave(4.4, .7, 4.4, -2.2, -6, -2.2, cy)); r.jambeD.add(pave(4.4, .7, 4.4, -2.2, -6, -2.2, cy));

    r.T(pave(2, 3, 3, -7, 27, -1.5, gris)); r.T(pave(2, 3, 3, 5, 27, -1.5, gris));
    r.T(pave(.6, 1.6, 1.6, -7.3, 27.7, -.8, cy)); r.T(pave(.6, 1.6, 1.6, 6.7, 27.7, -.8, cy));
    r.T(pave(.6, 4, .6, 3, 34, -1, gris)); const pointe = lum("ff4fd8", 2); r.T(pave(1.2, 1.2, 1.2, 2.7, 38, -1.3, pointe));
    r.anims.push((t) => { pointe.emissiveIntensity = (t % 1.4) < .2 ? 3 : .4; });
  },
  casqueSpatial(r) {
    r.T(pave(12.6, 12.6, 12.6, -6.3, 23.4, -6.3, verre("cfe8ff", .22)));
    r.T(pave(13, 1.6, 13, -6.5, 23, -6.5, metal("c9ccd4", .3, .6)));
    r.T(pave(2, 1, 1, 3, 35.2, -1, metal("c9ccd4", .3, .6)));
    const l = lum("ff7a1a", 2); r.T(pave(1, 1, 1, -5.5, 35, -.5, l)); r.anims.push((t) => { l.emissiveIntensity = (t % 1.2) < .15 ? 3 : .3; });
  },
  sacVie(r) {
    const b = mat("e8e8e6"); r.P.add(pave(8, 10, 4, -4, 13, -6, b), pave(1, 6, 1, -3, 16, -7, mat("9aa0aa")), pave(1, 6, 1, 2, 16, -7, mat("9aa0aa")));
    r.P.add(pave(9, 1, 4.4, -4.5, 22, -6.2, mat("c9ccd4")));
  },
  panneauTorse(r) {
    r.P.add(pave(5, 3.4, 1, -2.5, 16.5, 2, mat("c9ccd4")));
    [["e5484d", -1.8], ["2fd39a", -.3], ["39b6ff", 1.2]].forEach(([c, x]) => r.P.add(pave(.8, .8, .3, x, 17.6, 3, lum(c, 1.3))));
    r.P.add(pave(3, .6, .3, -1.5, 16.9, 3, mat("1d1f26")));
  },
  bandesBras(r, c) { [r.brasG, r.brasD].forEach((g) => g.add(pave(4.3, 1, 4.3, -2.15, -3, -2.15, mat(c)))); r.P.add(pave(2, 2, .3, 1.6, 20.4, 2, mat("2a62c9")), pave(1, 1, .4, 2.1, 20.9, 2.05, mat("f4f4f2"))); },
  armesChevalier(r) {
    // bouclier : une grande roue dentée en laiton, sur un disque bleu
    const q = .5, b = new THREE.Group(); b.position.set(-3.4 * U, -6.4 * U, .6 * U); b.rotation.y = -1.05;
    const L = { corps: mat("d9a441"), clair: mat("f2cd6e"), fonce: mat("8a6420"), acier: metal("9aa3ae", .35, .45), noir: mat("1c1e24"), bleu: mat("2b4a8c") };
    const lots = { corps: [], clair: [], fonce: [], acier: [] };
    roueForme(11, 12, { rayons: 5, axe: 1.6, decal: .3 }).forEach(([a, c, t, l]) => {
      const cell = [a * q - .25, c * q - .25, 0];
      const k = t === "moyeu" ? "acier" : l > 0 ? "clair" : l < 0 ? "fonce" : "corps";
      lots[k].push(cell); if (t === "dent" || t === "jante") lots[l < 0 ? "fonce" : "corps"].push([cell[0], cell[1], -.5]);
    });
    Object.entries(lots).forEach(([k, v]) => b.add(voxels(v, L[k], q)));
    const fond = []; for (let a = -8; a <= 8; a++) for (let c = -8; c <= 8; c++) if (Math.hypot(a, c) <= 8.4) fond.push([a * q - .25, c * q - .25, -.5]);
    b.add(voxels(fond, L.bleu, q));
    b.add(pave(1.6, 1.6, 1.1, -.8, -.8, .3, L.noir), pave(.8, .8, 1.3, -.4, -.4, .4, L.acier));
    r.brasG.add(b); r.poseG = -.15; r.tientG = true;
  },

  // heaume en blocs : sommet en gradins, visière en pointe, pivot à roue dentée
  heaumeBlocs(r) {
    const acier = metal("aab3be", .45, .35), clair = metal("c8cfd8", .45, .35), sombre = mat("121317"), laiton = mat("d9a441"), fonce = mat("7a561a");
    // sommet arrondi en deux gradins + crête
    r.T(pave(9, 1, 9, -4.5, 34.3, -4.5, acier)); r.T(pave(6.6, .8, 6.6, -3.3, 35.3, -3.3, acier));
    r.T(pave(1, 1.2, 9.4, -.5, 35.4, -4.7, laiton));
    // visière en pointe, en trois couches
    r.T(pave(10.8, 5, 1, -5.4, 23.6, 5, acier));
    r.T(pave(6.6, 4.4, 1, -3.3, 23.9, 6, clair));
    r.T(pave(2.4, 3.6, 1, -1.2, 24.3, 7, acier));
    r.T(pave(10.8, .8, 1.1, -5.4, 28.4, 5, laiton));
    // trous d'aération
    [-4.2, -2.8, 1.8, 3.2].forEach((x) => [24.6, 26.2].forEach((y) => r.T(pave(1, .7, .2, x, y, x < -3.3 || x > 2.3 ? 6.02 : 7.02, sombre))));
    // pivot de la visière : roue dentée de chaque côté
    [-1, 1].forEach((sx) => {
      const c = engrenage(2.4, 6, 0), X = sx > 0 ? 5.3 : -6.3;
      r.T(voxels(c.filter(([a, b]) => Math.hypot(a, b) <= 1.6).map(([a, b]) => [X, 27.2 + a - .5, 2 + b - .5]), laiton));
      r.T(voxels(c.filter(([a, b]) => Math.hypot(a, b) > 1.6).map(([a, b]) => [X, 27.2 + a - .5, 2 + b - .5]), fonce));
      r.T(pave(.5, 1, 1, X + (sx > 0 ? 1 : -.5), 26.7, 1.5, sombre));
    });
  },
  // heaume « bec de passereau » (bassinet à visière pointue), modelé en demi-blocs
  heaumeReel(r) {
    const q = .5, acier = metal("b9c1cc", .42, .3), sombre = mat("16171c"), laiton = mat("d9a441"), fonce = mat("8a6420");
    r.tete.children.forEach((o) => { o.visible = false; });   // la tête disparaît sous le heaume
    r.T(pave(9.6, 2.6, .5, -4.8, 28.9, 4.4, sombre));          // fond noir derrière la fente
    const y0 = 30.2;
    const dedans = (x, y, z) => {
      if (y < 22.9 || y > 36.4) return false;
      let k = 1; if (y > y0) { const t = (y - y0) / 6.1; if (t >= 1) return false; k = Math.sqrt(1 - t * t); }
      const P = 2.6, rx = 5.8 * k, rz = (z > 0 ? 5.9 : 6.1) * k;
      if (Math.pow(Math.abs(x) / rx, P) + Math.pow(Math.abs(z) / rz, P) <= 1) return true;
      // visière pointue
      if (z > 0 && y >= 23.4 && y <= 32.2) {
        const v = Math.max(0, 1 - Math.pow((y - 27.2) / 5.2, 2)), avance = 2.8 * Math.max(0, 1 - Math.abs(x) / 5.4) * v;
        if (Math.pow(Math.abs(x) / 5.8, P) + Math.pow(z / (5.9 + avance), P) <= 1) return true;
      }
      return false;
    };
    const fente = (x, y, z) => z > 1.5 && y > 29.5 && y < 30.6 && Math.abs(x) < 4.4 && Math.abs(x) > .6;
    const plein = (x, y, z) => dedans(x, y, z) && !fente(x, y, z);
    const cas = { acier: [], laiton: [], sombre: [] };
    for (let x = -6.25; x <= 6.25; x += q) for (let y = 22.75; y <= 36.5; y += q) for (let z = -6.75; z <= 9; z += q) {
      if (!plein(x, y, z)) continue;
      const surf = [[q, 0, 0], [-q, 0, 0], [0, q, 0], [0, -q, 0], [0, 0, q], [0, 0, -q]].some(([a, b, c]) => !plein(x + a, y + b, z + c));
      if (!surf) continue;
      const c = [x - .25, y - .25, z - .25];
      if (y < 23.5) cas.laiton.push(c);                                   // bordure basse
      else if (z > 2 && (Math.abs(y - 26.25) < .3 || Math.abs(y - 27.25) < .3) && [1.75, 2.75, 3.75].some((u) => Math.abs(Math.abs(x) - u) < .3)) cas.sombre.push(c); // trous d'aération
      else cas.acier.push(c);
    }
    // crête dorée sur le dessus, de l'avant vers l'arrière
    for (let z = -5.75; z <= 5.75; z += q) { let haut = null; for (let y = 36.5; y > 30; y -= q) if (dedans(.25, y, z)) { haut = y; break; } if (haut) [-.25, .25].forEach((x) => cas.laiton.push([x - .25, haut + q - .25, z - .25])); }
    // bord doré de la fente
    for (let x = -4.25; x <= 4.25; x += q) if (Math.abs(x) > .6) { let zz = null; for (let z = 9; z > 0; z -= q) if (dedans(x, 31, z)) { zz = z; break; } if (zz) cas.laiton.push([x - .25, 30.75 - .25, zz - .25]); }
    r.T(voxels(cas.acier, acier, q)); r.T(voxels(cas.laiton, laiton, q)); r.T(voxels(cas.sombre, sombre, q));
    // pivot de la visière : une roue dentée de chaque côté
    [-1, 1].forEach((sx) => {
      const c = engrenage(4.6, 8, 1.4), X = sx * 6.15;
      r.T(voxels(c.filter(([a, b]) => Math.hypot(a, b) <= 4.1).map(([a, b]) => [X - .25, 29.4 + a * q - .25, 1.2 + b * q - .25]), laiton, q));
      r.T(voxels(c.filter(([a, b]) => Math.hypot(a, b) > 4.1).map(([a, b]) => [X - .25, 29.4 + a * q - .25, 1.2 + b * q - .25]), fonce, q));
      r.T(pave(.6, 1, 1, X + (sx > 0 ? .1 : -.7), 28.9, .7, metal("5f6773", .4, .5)));
    });
  },
  heaumeEngrenages(r) {
    const acier = metal("8a929e", .35, .75), laiton = metal("c9963a", .35, .6);
    r.T(pave(11, 11, 11, -5.5, 23.5, -5.5, acier));
    r.T(pave(8, 1, .4, -4, 29, 5.5, mat("141418"))); r.T(pave(1, 3.4, .4, -.5, 25.6, 5.5, mat("141418")));
    r.T(pave(1.2, 2, 9, -.6, 34.5, -4.5, laiton));
  },
  armureEngrenages(r) {
    const acier = metal("8a929e", .35, .75), laiton = metal("c9963a", .35, .6), tissu = mat("2a3f6e");
    // tabard bleu avec un engrenage en laiton
    r.P.add(pave(6, 15, .5, -3, 8, 2, tissu), pave(6, 15, .5, -3, 8, -2.5, tissu));
    r.P.add(voxels(engrenage(2.2, 6, .9).map(([a, b]) => [a - .5, b + 18 - .5, 2.4]), laiton));
    r.P.add(pave(8.4, 1, 4.4, -4.2, 13, -2.2, mat("3a2a1e")));
    [r.brasG, r.brasD].forEach((g) => g.add(pave(5.4, 3, 5.4, -2.7, -1.2, -2.7, acier)));
    // bouclier rond simple
    const b = new THREE.Group(); b.position.set(-.5 * U, -6.5 * U, 2.4 * U); b.rotation.y = -.25;
    b.add(voxels(engrenage(4.6, 0, 0).map(([a, c]) => [a - .5, c - .5, -.5]), tissu));
    const bord = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; bord.push([Math.round(Math.cos(a) * 4.8) - .5, Math.round(Math.sin(a) * 4.8) - .5, -.3]); }
    b.add(voxels(bord, acier), voxels(engrenage(1.8, 6, .7).map(([a, c]) => [a - .5, c - .5, .4]), laiton));
    r.brasG.add(b); r.poseG = -.15; r.tientG = true;
    // épée droite
    const m = main(r, "D", -.35, 1.3);
    m.add(pave(1, 4, 1, -.5, -2.5, 2.2, mat("3a2418")), pave(4, 1, 1.2, -2, 1.5, 2.1, laiton), pave(1.2, 12, .5, -.6, 2.5, 2.45, metal("dfe4ea", .2)));
  },
  barbe(r, c) {
    const k = []; for (let x = -5; x < 5; x++) { k.push([x, 24, 5], [x, 25, 5]); if (x < -2 || x > 1) k.push([x, 26, 5], [x, 27, 5]); }
    for (let z = -1; z < 5; z++) for (let y = 24; y < 28; y++) { k.push([-6, y, z], [5, y, z]); }
    for (let x = -3; x < 3; x++) k.push([x, 23, 5]);
    r.T(voxels(k, mat(c)));
  },
  nez(r, c) { r.T(pave(3, 2.6, 2, -1.5, 26, 5, mat(c))); },
  lunettesFront(r) {
    const laiton = metal("c9a24a", .3), verreO = lum("ff9a3d", .9);
    [-4.2, .8].forEach((x) => { r.T(pave(3.4, 3, 1, x, 32, 5, laiton)); r.T(pave(2.2, 1.8, .3, x + .6, 32.6, 5.9, verreO)); });
    r.T(pave(12, 1, 12, -6, 32.6, -6, mat("3a2a1e")));
  },
  tablier(r) {
    const cuir = mat("6b4423");
    r.P.add(pave(8.4, 14, .6, -4.2, 7, 2, cuir), pave(1, 4, .5, -4, 21, 2.1, cuir), pave(1, 4, .5, 3, 21, 2.1, cuir), pave(3, 2, .4, -1.5, 14, 2.6, mat("5a3a1e")));
  },
  marteauRougeoyant(r) {
    const tete = lum("ff7a1a", 1.3), m = main(r, "D", -.35, 1.3);
    m.add(pave(1, 11, 1, -.5, -2, 2, mat("4a3020")));
    m.add(pave(5, 3.4, 3.4, -2.5, 8, .8, metal("3a3a40", .45, .7)), pave(1, 3.6, 3.6, -3.1, 7.9, .7, tete), pave(1, 3.6, 3.6, 2.1, 7.9, .7, tete));
    pulse(r, tete, 1.4, .6, 4);
    particules(r, { parent: m, n: 22, taux: 12, duree: .7, origine: [0, 9.7, 2.5], etendue: [5, 3, 3], vitesse: [0, 6, 2], alea: [14, 10, 10], gravite: -40, taille: .5, c1: "ffd27a", c2: "ff4a1a", additif: true });
  },
  capucheRelevee(r, c) {
    const m = mat(c);
    const ombre = mat("101118"), vert = lum("2fd39a", 1.4);
    // coque qui enveloppe la tête et les cheveux (intérieur 11,4 > couche de cheveux 10,6)
    r.T(pave(12.6, 1.2, 12.4, -6.3, 34.7, -6.4, m));
    r.T(pave(.9, 11.2, 12.4, -6.6, 23.5, -6.4, m)); r.T(pave(.9, 11.2, 12.4, 5.7, 23.5, -6.4, m));
    r.T(pave(12.6, 11.2, .9, -6.3, 23.5, -6.7, m));
    // bord avant épais qui encadre le visage, ombre à l'intérieur
    r.T(pave(1.4, 11.2, 1, -6.6, 23.5, 5.5, m)); r.T(pave(1.4, 11.2, 1, 5.2, 23.5, 5.5, m)); r.T(pave(13.2, 1.8, 1, -6.6, 33.6, 5.5, m));
    r.T(pave(.3, 9.6, .9, -5.25, 23.9, 5.4, ombre)); r.T(pave(.3, 9.6, .9, 4.95, 23.9, 5.4, ombre)); r.T(pave(10.2, .3, .9, -5.1, 33.3, 5.4, ombre));
    r.T(pave(13.2, .3, .2, -6.6, 33.6, 6.45, vert));
    // le tissu retombe dans le dos et sur les épaules
    r.P.add(pave(9.6, 4, 1.2, -4.8, 20.4, -3.4, m), pave(10.4, 1.4, 5, -5.2, 22.8, -2.6, m));
    // col de tissu sous la capuche : ferme le bas, plus de peau visible par-dessous
    r.T(pave(13.2, .8, 11.4, -6.6, 23.2, -6.7, m));
    r.P.add(pave(13.2, 1.4, 12.6, -6.6, 22.3, -6.7, m));
    // lacets de capuche avec embouts
    const lacet = mat("d8dbe2"), embout = metal("2fd39a", .35, .5);
    [[-1.6, 4.6], [1.2, 5.4]].forEach(([x, h]) => { r.P.add(pave(.4, h, .4, x, 22.3 - h, 2.25, lacet), pave(.6, .9, .6, x - .1, 22.3 - h - .9, 2.15, embout)); });
    // poche kangourou
    const poche = mat("23262f");
    r.P.add(pave(6.4, 3.4, .3, -3.2, 12.6, 2.1, poche), pave(6.4, .25, .34, -3.2, 15.75, 2.1, mat("2c303a")));
    r.P.add(pave(.3, 3.4, .36, -3.2, 12.6, 2.1, mat("0e0f14")), pave(.3, 3.4, .36, 2.9, 12.6, 2.1, mat("0e0f14")));
  },
  ecranCode(r) {
    const tex = canvasTex(24, 16, () => {}); const { g } = tex.userData;
    const rnd = alea(7), lignes = [];
    for (let y = 0; y < 16; y++) lignes.push(Array.from({ length: 24 }, () => rnd() < .55 ? Math.floor(rnd() * 3) : -1));
    const C = ["0d3b24", "2fd39a", "b6ffd9"];
    const dessiner = () => { g.fillStyle = "#04110b"; g.fillRect(0, 0, 24, 16); lignes.forEach((l, y) => l.forEach((v, x) => { if (v >= 0) { g.fillStyle = "#" + C[v]; g.fillRect(x, y, 1, 1); } })); tex.needsUpdate = true; };
    dessiner();
    const m = main(r, "G", -.75), holo = new THREE.Group(); holo.position.set(0, 6 * U, 5 * U); holo.rotation.y = .45; m.add(holo);
    const cadre = new THREE.Mesh(new THREE.PlaneGeometry(11 * U, 7.6 * U), new THREE.MeshBasicMaterial({ color: 0x2fd39a, transparent: true, opacity: .28 }));
    const ecran = new THREE.Mesh(new THREE.PlaneGeometry(10 * U, 6.6 * U), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .95 }));
    ecran.position.z = .004; holo.add(cadre, ecran);
    const faisceau = new THREE.Mesh(new THREE.ConeGeometry(2.6 * U, 3 * U, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0x2fd39a, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false }));
    faisceau.position.set(0, 2 * U, 3 * U); faisceau.rotation.x = Math.PI; m.add(faisceau);
    let proch = 0;
    r.anims.push((t) => { holo.position.y = (6 + Math.sin(t * 1.5) * .4) * U; if (t > proch || t < proch - 1) { proch = t + .12; lignes.shift(); lignes.push(Array.from({ length: 24 }, () => Math.random() < .55 ? Math.floor(Math.random() * 3) : -1)); dessiner(); } });
  },
  // ordinateur portable ouvert, posé sur la main gauche, écran tourné vers nous
  ordiHack(r) {
    const tex = canvasTex(40, 26, () => {}); const { g } = tex.userData;
    const lignes = [], C = ["2fd39a", "b6ffd9", "ff5fc8"];
    const ligne = () => { const ind = Math.floor(Math.random() * 3) * 3, n = 6 + Math.floor(Math.random() * 22), c = Math.random() < .15 ? 2 : Math.random() < .3 ? 1 : 0; return { ind, n, c }; };
    for (let i = 0; i < 11; i++) lignes.push(ligne());
    const dessiner = (cur) => { g.fillStyle = "#06110c"; g.fillRect(0, 0, 40, 26); g.fillStyle = "#0f2a1e"; g.fillRect(0, 0, 40, 3); g.fillStyle = "#ff5f5f"; g.fillRect(1, 1, 1, 1); g.fillStyle = "#f2c230"; g.fillRect(3, 1, 1, 1); g.fillStyle = "#2fd39a"; g.fillRect(5, 1, 1, 1);
      lignes.forEach((l, k) => { g.fillStyle = "#" + C[l.c]; for (let x = 0; x < l.n; x += (x % 5 === 4 ? 2 : 1)) g.fillRect(2 + l.ind + x, 4 + k * 2, 1, 1); });
      if (cur) { g.fillStyle = "#b6ffd9"; g.fillRect(2 + lignes[10].ind + lignes[10].n + 1, 24, 2, 1); } tex.needsUpdate = true; };
    dessiner(true);
    const coque = metal("2a2d36", .4, .5), touches = mat("15161c"), clavier = new THREE.Group();
    const m = main(r, "G", -.75), o = new THREE.Group(); o.rotation.x = .75; o.position.set(0, 3 * U, -.6 * U); m.add(o);
    // base avec clavier et pavé tactile
    o.add(pave(9, .6, 6, -4.5, 0, -1, coque));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) clavier.add(pave(.9, .15, .9, -3.9 + i * 1.12, .6, -.4 + j * 1.1, touches));
    clavier.add(pave(5, .15, .8, -2.5, .6, 2.9, touches)); o.add(clavier);
    o.add(pave(2.6, .12, 1.3, -1.3, .6, 3.9, metal("3a3e48", .3, .5)));
    // écran relevé, légèrement incliné
    const e = new THREE.Group(); e.position.set(0, .5 * U, -1 * U); e.rotation.x = -.18; o.add(e);
    e.add(pave(9, 6.4, .5, -4.5, 0, -.5, coque));
    const ecran = new THREE.Mesh(new THREE.PlaneGeometry(8.2 * U, 5.4 * U), new THREE.MeshBasicMaterial({ map: tex })); ecran.position.set(0, 3.25 * U, .02 * U); e.add(ecran);
    const lueur = new THREE.PointLight(0x2fd39a, .5, 6 * U * 4, 2); lueur.position.set(0, 3 * U, 3 * U); e.add(lueur);
    let proch = 0, k = 0;
    r.anims.push((t) => { if (t > proch || t < proch - 1) { proch = t + .18; k++; if (k % 3 === 0) { lignes.shift(); lignes.push(ligne()); } dessiner(k % 2 === 0); } });
  },
  oeilCyber(r) {
    const m = metal("8a909c", .3); r.T(voxels([[0, 27, 5], [1, 27, 5], [2, 27, 5], [3, 27, 5], [4, 27, 5], [0, 30, 5], [1, 30, 5], [2, 30, 5], [3, 30, 5], [4, 30, 5], [0, 28, 5], [0, 29, 5], [4, 28, 5], [4, 29, 5]], m));
    const o = lum("ff3b3b", 2.2); r.T(pave(2.4, 2.4, .5, 1.3, 27.8, 5.2, o)); pulse(r, o, 2, .8, 2.5);
  },
  blouse(r) {
    const b = mat("f4f4f4");
    r.P.add(pave(8.4, 8, .5, -4.2, 5, -2.5, b), pave(3, 8, .5, -4.2, 5, 2, b), pave(3, 8, .5, 1.2, 5, 2, b), pave(.5, 8, 4.4, -4.5, 5, -2.2, b), pave(.5, 8, 4.4, 4, 5, -2.2, b));
    r.P.add(pave(2.4, 2, .3, 1.4, 18, 2, mat("e6e6e6")), pave(.4, 1.6, .4, 1.8, 19.6, 2.1, mat("2a62c9")));
    r.P.add(pave(2, 12, .3, -1, 12, 2, mat("8fb0d9")), pave(1, 5, .4, -.5, 16, 2.1, mat("2a3550")));
  },
  brasBionique(r, cote = "G", accent = "39e6ff") {
    remplacerBras(r, cote, (g) => {
      const m = metal("7d8492", .28), f = metal("3a3f4a", .4), a = lum(accent, 1.8);
      g.add(pave(4.2, 4, 4.2, -2.1, -4, -2.1, m), pave(3.4, 5, 3.4, -1.7, -9, -1.7, f), pave(4.4, .7, 4.4, -2.2, -4.6, -2.2, a), pave(3.6, .5, 3.6, -1.8, -8.5, -1.8, a));
      g.add(pave(4, 3, 4, -2, -12, -2, m), pave(.6, 1.6, .6, -1.6, -13.4, 1.2, f), pave(.6, 1.6, .6, -.5, -13.4, 1.2, f), pave(.6, 1.6, .6, .6, -13.4, 1.2, f));
      g.add(pave(4.6, 2.4, 4.6, -2.3, -2.2, -2.3, f));
    });
  },

  /* ----- épiques ----- */
  cyborg(r) {
    const plaque = metal("8a909c", .3);
    const k = []; for (let y = 24; y < 34; y++) for (let z = -5; z < 5; z++) k.push([5, y, z]);
    for (let x = 0; x < 5; x++) for (let z = -5; z < 5; z++) k.push([x, 34, z]);
    for (let x = 0; x < 6; x++) for (let y = 24; y < 35; y++) k.push([x, y, -6]);          // arrière du crâne en métal
    r.T(voxels(k, plaque));
    const riv = []; [[1, 26], [4, 26], [1, 32], [4, 32]].forEach(([x, y]) => riv.push([x, y, -6.35])); r.T(voxels(riv, metal("5a606a", .3), .5));
    r.T(pave(.4, 6, .3, 2.3, 27, -6.25, lum("39e6ff", 1.2)));
    const ch = []; for (let x = -5; x < 0; x++) for (let z = -5; z < 5; z++) ch.push([x, 34, z]); for (let y = 27; y < 34; y++) for (let z = -5; z < (y < 30 ? 1 : 5); z++) ch.push([-6, y, z]);
    for (let x = -6; x < 0; x++) for (let y = 27; y < 35; y++) ch.push([x, y, -6]);          // cheveux à l'arrière
    r.T(voxels(ch, mat("1a1a1f")));
    const tubes = lum("39e6ff", 1.5);
    r.P.add(pave(.6, 9, .4, -3, 13, 2.05, tubes), pave(.6, 6, .4, -1.5, 16, 2.05, tubes), pave(3.6, .6, .4, -3, 22, 2.05, tubes));
    const coeur = lum("ff3b3b", 2); r.P.add(pave(2.4, 2.4, .6, .6, 18, 2, coeur)); pulse(r, coeur, 1.8, 1.2, 3.5);
    r.P.add(pave(8.4, 1, 4.4, -4.2, 12, -2.2, metal("3a3f4a", .4)));
    [r.jambeG, r.jambeD].forEach((j) => j.add(pave(4.4, 2.4, 1, -2.2, -6, 1.6, metal("8a909c", .3))));
  },
  robotCombat(r) {
    const acier = metal("4a505c", .38, .7), sombre = metal("2a2e37", .45, .6), jaune = mat("f2c230");
    // antenne
    r.T(pave(.7, 4, .7, 3, 34, -2, sombre)); const ant = lum("ff3b3b", 2); r.T(pave(1.2, 1.2, 1.2, 2.75, 38, -2.25, ant));
    r.anims.push((t) => { ant.emissiveIntensity = (t % 1) < .15 ? 3.2 : .3; });
    // bras gauche : pince
    const pince = main(r, "G", -.45, .1);
    const m1 = new THREE.Group(), m2 = new THREE.Group(); m1.position.set(-1.2 * U, 0, 2 * U); m2.position.set(1.2 * U, 0, 2 * U); pince.add(m1, m2);
    m1.add(pave(1, 1.4, 5, -.5, -.7, 0, acier), pave(1.6, 1.4, 1, -.3, -.7, 4.4, acier)); m2.add(pave(1, 1.4, 5, -.5, -.7, 0, acier), pave(1.6, 1.4, 1, -1.3, -.7, 4.4, acier));
    pince.add(pave(4.2, 2, 2.4, -2.1, -1, .2, sombre));
    r.anims.push((t) => { const o = .25 + Math.abs(Math.sin(t * 1.4)) * .3; m1.rotation.y = o; m2.rotation.y = -o; });
    // bras droit : scie circulaire
    const scie = main(r, "D", -.45, .1);
    scie.add(pave(1.4, 1.4, 4, -.7, -.7, 0, sombre), pave(2.2, 2.2, 1.4, -1.1, -1.1, 3.4, jaune));
    const lame = new THREE.Group(); lame.position.set(0, 0, 4.4 * U); lame.rotation.x = 0; scie.add(lame);
    lame.add(voxels(engrenage(3.6, 12, 0).map(([a, b]) => [a - .5, b - .5, -.5]), metal("dfe4ea", .2, .9)), pave(1.4, 1.4, 1.2, -.7, -.7, -.6, jaune));
    r.anims.push((t, dt) => { lame.rotation.z -= dt * 14; });
    particules(r, { parent: scie, n: 24, taux: 18, duree: .5, origine: [0, -3.6, 4.6], etendue: [1, .5, 1], vitesse: [0, -6, 8], alea: [14, 6, 8], gravite: -50, taille: .45, c1: "fff0a0", c2: "ff6a1a", additif: true });
  },
  chapeauMagicienne(r) {
    const v = mat("4a2f9a"), or = metal("e0b84a", .3);
    r.T(pave(16, 1, 16, -8, 34, -8, v)); r.T(pave(10.6, 1.2, 10.6, -5.3, 35, -5.3, or));
    const etages = [[10, 3], [8, 3], [6, 3], [4, 3], [3, 2], [2, 2]];
    let y = 36, dx = 0, dz = 0;
    etages.forEach(([w, h], i) => { if (i >= 3) { dz -= 1.2; dx += .4; } r.T(pave(w, h, w, -w / 2 + dx, y, -w / 2 + dz, v)); y += h; });
    r.T(voxels([[0, 38, 5.2], [-1, 39, 5.2], [0, 39, 5.2], [-1, 40, 4.2], [0, 40, 4.2], [-1, 41, 3.2]], lum("ffe14a", 1.8)));
  },
  baton(r) {
    const pose = -.3, m = main(r, "D", pose), b = new THREE.Group(); b.rotation.x = -pose; m.add(b);
    const or = metal("d9a441", .3, .7);
    b.add(pave(1, 30, 1, -.5, -11, .9, mat("4a3020")));
    b.add(pave(3, .8, 3, -1.5, 18, -.1, or), pave(2.2, 2.6, .6, -1.1, 18.8, 1.2, or), pave(2.2, 2.6, .6, -1.1, 18.8, -.4, or));
    const orbe = lum("7fd8ff", 2.4); b.add(pave(3, 3, 3, -1.5, 21.4, -.1, orbe)); pulse(r, orbe, 2.2, 1, 6);
    eclairs(r, b, [0, 22.9, 1.4], 9, "bfefff", 3);
    particules(r, { parent: b, n: 20, taux: 12, duree: .9, origine: [0, 22.9, 1.4], etendue: [3, 3, 3], vitesse: [0, 3, 0], alea: [10, 8, 10], taille: .45, c1: "e8faff", c2: "3a8cff", additif: true });
  },
  colosseLave(r) {
    const roc = [mat("3a302c"), mat("2c2522"), mat("463a35")], lave = mat("3a1000", { emissive: new THREE.Color("#ff3a00"), emissiveIntensity: .9, roughness: .6 }), coeur = mat("4a2000", { emissive: new THREE.Color("#ff8a00"), emissiveIntensity: 1, roughness: .6 });
    const rnd = alea(61);
    // rochers empilés sur les épaules, joints de lave
    [[r.brasG, -1], [r.brasD, 1]].forEach(([g, sx]) => {
      g.add(pave(5, 2.4, 5, -2.5, -.4, -2.5, roc[0]), pave(3.2, 1.6, 3.4, -1.6 + sx * .4, 1.9, -1.7, roc[1]));
      g.add(pave(5.1, .3, 5.1, -2.55, 1.8, -2.55, lave));
      // poings de pierre
      g.add(pave(5, 4.4, 5, -2.5, -12.6, -2.5, roc[0]), pave(5.1, .35, 5.1, -2.55, -10.4, -2.55, lave));
    });
    // pics de roche sur la tête
    [[-3, 1, 2, .3], [2, -1.5, 2.6, -.25], [0, 3, 1.4, .1]].forEach(([x, z, h, a], k) => { const g = new THREE.Group(); g.position.set(x * U, 33.8 * U, z * U); g.rotation.z = a; g.rotation.x = -a * .6; g.add(pave(3, h, 3, -1.5, 0, -1.5, roc[k % 3]), pave(1.8, h * .6, 1.8, -.9, h, -.9, roc[(k + 1) % 3])); r.T(g); });
    // visage de pierre : arcade lourde au-dessus des yeux, pommettes, mâchoire qui laisse voir la lave
    { const roc2 = mat("4a3c36"), braise = mat("3a1000", { emissive: new THREE.Color("#ff5a0a"), emissiveIntensity: 1.3, roughness: .6 });
      r.T(pave(11, 1.8, 2, -5.5, 30.4, 4.6, roc[2])); r.T(pave(4, 1, 1.4, -2, 32.1, 4.9, roc[0]));                 // arcade
      [-1, 1].forEach((sg) => { const a = new THREE.Group(); a.position.set(sg * 3.2 * U, 31.2 * U, 5.6 * U); a.rotation.z = sg * .12; a.add(pave(4.6, 1.4, 1.2, -2.3, -.7, -.6, roc2)); r.T(a); });
      [-1, 1].forEach((sg) => r.T(pave(2.6, 2.2, 1.4, sg > 0 ? 2.6 : -5.2, 26.6, 4.8, roc[1])));                 // pommettes
      r.T(pave(8.4, 2, 2.6, -4.2, 23.2, 4.4, roc[0])); r.T(pave(6, 1, 2.4, -3, 25.2, 4.5, braise));               // mâchoire et gueule de lave
      [-2.4, -.6, 1.2].forEach((x) => r.T(pave(1.1, .9, .9, x, 24.9, 6.2, roc2)));                                // dents de pierre
      r.T(pave(1, 1.6, 1.4, -.5, 27.4, 5, roc[2]));                                                               // nez
      // fissures de lave sur les côtés du crâne
      [-1, 1].forEach((sg) => { [[30, -2, 3], [28, 1, 2.4], [26.5, -1, 1.8]].forEach(([y, z, l]) => r.T(pave(.2, .35, l, sg > 0 ? 5.05 : -5.25, y, z - l / 2, braise))); });
      particules(r, { parent: r.tete, n: 8, taux: 3, duree: .9, origine: [0, 1.2, 6.5], etendue: [4, .3, .5], vitesse: [0, -5, 0], alea: [.5, 1, .5], taille: .4, c1: "ffb000", c2: "ff3a0a", additif: true });
      pulse(r, braise, 1.3, .4, 2.8); }
    // rochers dans le dos
    r.P.add(pave(7, 5, 2.4, -3.5, 15, -4.6, roc[1]), pave(4.4, 3.6, 2, -2.2, 19.6, -4.4, roc[2]), pave(7.1, .35, 2.5, -3.55, 19.5, -4.65, lave));
    pulse(r, lave, .9, .3, 2.4); pulse(r, coeur, 1, .3, 3.1);
    // lueur chaude sur le sol et le personnage
    const chaleur = new THREE.PointLight(0xff5a0a, 1.2, 4 * 32 * U, 2); chaleur.position.set(0, 17 * U, 5 * U); r.P.add(chaleur);
    r.anims.push((t) => { chaleur.intensity = 1 + Math.sin(t * 3.1) * .3 + Math.sin(t * 7.3) * .1; });
    // braises qui montent, gouttes de lave qui tombent des poings
    particules(r, { parent: r.P, n: 26, taux: 16, duree: 1.4, origine: [0, 24, -1], etendue: [12, 3, 6], vitesse: [0, 5, 0], alea: [3, 2, 3], taille: .35, c1: "ffe08a", c2: "ff3a0a", additif: true });
    [[r.brasG], [r.brasD]].forEach(([g]) => particules(r, { parent: g, n: 6, taux: 3, duree: .7, origine: [0, -13, 0], etendue: [3, .5, 3], vitesse: [0, -6, 0], alea: [.5, 1, .5], taille: .5, c1: "ffd23a", c2: "ff3a0a", additif: true }));
  },
  golemCristal(r) {
    const mv = mat("b06bff", { emissive: new THREE.Color("#8a3cff"), emissiveIntensity: 1, transparent: true, opacity: .88, roughness: .15 });
    const mb = mat("5fb8ff", { emissive: new THREE.Color("#2f8cff"), emissiveIntensity: 1, transparent: true, opacity: .88, roughness: .15 });
    const cristal = (parent, x, y, z, h, w, rx, rz, m) => { h *= 1.4; w *= 1.3; const g = new THREE.Group(); g.position.set(x * U, y * U, z * U); g.rotation.set(rx, 0, rz);
      g.add(pave(w, h, w, -w / 2, 0, -w / 2, m), pave(w * .6, h * .3, w * .6, -w * .3, h, -w * .3, m), pave(w * .25, h * .15, w * .25, -w * .125, h * 1.3, -w * .125, m)); parent.add(g); return g; };
    // amas sur les épaules, le dos et la tête
    [[-1, mv], [1, mb]].forEach(([sx, m]) => { cristal(r.P, sx * 5, 23.6, 0, 3.4, 1.8, 0, -sx * .35, m); cristal(r.P, sx * 4.2, 23.6, -1.2, 2.2, 1.3, -.3, -sx * .6, sx > 0 ? mv : mb); cristal(r.P, sx * 6.2, 23, 1, 1.8, 1.1, .3, -sx * .9, m); });
    cristal(r.P, -1.5, 17, -2.2, 3.6, 2, -.7, .2, mv); cristal(r.P, 1.5, 19, -2.2, 3, 1.6, -.8, -.3, mb); cristal(r.P, 0, 12.5, -2.2, 2.4, 1.4, -.9, 0, mv);
    const t1 = new THREE.Group(); r.T(t1); cristal(t1, -2.5, 34, 1, 2.2, 1.3, .2, .3, mb); cristal(t1, 2, 34, -1, 2.8, 1.5, -.2, -.25, mv); cristal(t1, 0, 34, -3, 1.8, 1.1, -.4, 0, mb);
    [r.brasG, r.brasD].forEach((g, k) => cristal(g, k ? 2 : -2, -6, 0, 2, 1.1, 0, k ? -1.2 : 1.2, k ? mv : mb));
    pulse(r, mv, 1, .5, 2.2); pulse(r, mb, 1, .5, 2.7);
    // éclats qui flottent autour
    const orbite = new THREE.Group(); orbite.position.y = 17 * U; r.P.add(orbite);
    const eclats = [0, 1, 2, 3, 4].map((k) => { const g = cristal(orbite, Math.cos(k * 1.257) * 8, (k % 2) * 3 - 1.5, Math.sin(k * 1.257) * 8, 1.4, .8, .4, .3, k % 2 ? mv : mb); return g; });
    r.anims.push((t) => { orbite.rotation.y = t * .6; eclats.forEach((g, k) => { g.position.y = (Math.sin(t * 1.5 + k) * .6 + (k % 2) * 3 - 1.5) * U; g.rotation.y = t * 1.2; }); });
    particules(r, { parent: r.P, n: 16, taux: 8, duree: 1.2, origine: [0, 20, 0], etendue: [12, 10, 8], vitesse: [0, 1.2, 0], alea: [2, 2, 2], taille: .35, c1: "f0dcff", c2: "8a3cff", additif: true });
  },
  roiTempetes(r) {
    const eclat = lum("ffe14a", 2), argent = metal("d9a441", .3, .55), nuage = [mat("2e3442"), mat("444c5c"), mat("5d6678")], barbe = mat("7d8696");
    // couronne d'éclairs
    r.T(pave(10.8, 1, 10.8, -5.4, 33.4, -5.4, argent));
    // éclair en pixels (de bas en haut), cases d'un demi-bloc
    const ECLAIR = [[1], [1, 2], [0, 1, 2], [0, 1], [1, 2], [2, 3]];
    const eclair = (k) => { const c = []; ECLAIR.forEach((l, y) => l.forEach((x) => c.push([x * k, y * k]))); return c; };
    const couronne = [];
    [[-3.4, 5.1], [0, 5.2], [3.4, 5.1], [-5.2, 0], [5.2, 0], [-2.6, -5.2], [2.6, -5.2]].forEach(([x, z], i) => {
      const k = .5;
      eclair(k).forEach(([a, b]) => { const lat = Math.abs(x) > 5; couronne.push(lat ? [x - .25, 34.4 + b - .25, z + (a - 1.5 * k) - .25] : [x + (a - 1.5 * k) - .25, 34.4 + b - .25, z - .25]); });
    });
    r.T(voxels(couronne, eclat, .5));
    // éclair doré brodé sur la poitrine
    r.P.add(voxels(eclair(.5).map(([a, b]) => [a - 1 - .25, 15.5 + b - .25, 2.05]), metal("d9a441", .3, .55), .5));
    pulse(r, eclat, 2.2, .8, 5);
    // barbe de nuage
    const rnd = alea(91), bc = [];
    for (let x = -4; x < 4; x++) for (let y = 19; y < 25; y++) { const w = 4 - (24 - y) * .55; if (Math.abs(x + .5) < w + rnd() * .8) bc.push([x, y, 5 + (rnd() > .6 ? 1 : 0)]); }
    r.T(voxels(bc, barbe));
    // cape de nuages d'orage
    const lots = [[], [], []];
    const boule = (cx, cy, cz, R) => { for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) if (Math.hypot(x, y, z) <= R + .3 && rnd() > .15) lots[(y > 0 ? 2 : y < 0 ? 0 : 1)].push([cx + x - .5, cy + y - .5, cz + z - .5]); };
    [[-4, 22, -3.5, 2], [0, 23, -4, 2], [4, 22, -3.5, 2], [-5.5, 24, 0, 2], [5.5, 24, 0, 2], [-5.5, 24, 2.5, 1], [5.5, 24, 2.5, 1], [-3, 17, -4.5, 2], [2, 16, -4.8, 2], [-1, 11, -5, 2], [3, 9, -4.6, 1], [-4, 7, -4.5, 1]].forEach(([x, y, z, R]) => boule(x, y, z, R));
    const cape = new THREE.Group(); lots.forEach((l, k) => cape.add(voxels(l, nuage[k]))); r.P.add(cape);
    r.anims.push((t) => { cape.position.y = Math.sin(t * 1.3) * .03; cape.position.z = Math.sin(t * .9) * .02; });
    eclairs(r, r.P, [0, 16, -6], 5, "fff3a0", 2);
    particules(r, { parent: r.P, n: 24, taux: 14, duree: .8, origine: [0, 7, -5], etendue: [9, 2, 2], vitesse: [0, -9, 0], alea: [1, 2, 1], taille: .3, c1: "cfe6ff", c2: "6f8fb8" });
    // éclairs dans les mains
    [["D", -.55], ["G", -.35]].forEach(([c, pose]) => { const m = main(r, c, pose); [[0, 0], [.5, 1.1], [0, 2.2], [.5, 3.3]].forEach(([x, y]) => m.add(pave(.9, 1.2, .9, x - .7, y - .2, 1.5, eclat))); eclairs(r, m, [0, 2, 2], 3.2, "fff3a0", 3); });
    particules(r, { parent: r.P, n: 14, taux: 10, duree: .5, origine: [0, 10, 3], etendue: [11, 3, 2], vitesse: [0, 1, 0], alea: [4, 4, 4], taille: .3, c1: "fff6c0", c2: "ffb02e", additif: true });
  },
  plasma(r) {
    const gris = metal("3a3f4a", .5, .45), gant = mat("e0b84a", { roughness: .7 }), ceram = mat("eef0f2", { roughness: .35 }), violet = lum("b06bff", 1.6);
    // gros gants isolants
    [r.brasG, r.brasD].forEach((g) => { g.add(pave(4.8, 3.6, 4.8, -2.4, -12.3, -2.4, gant)); g.add(pave(5.2, 1, 5.2, -2.6, -9, -2.6, mat("1c1e24"))); });
    // isolateurs en céramique sur les épaules
    [r.brasG, r.brasD].forEach((g) => { for (let k = 0; k < 3; k++) { g.add(pave(3.6, .6, 3.6, -1.8, .2 + k * 1.1, -1.8, ceram)); g.add(pave(2.2, .5, 2.2, -1.1, .8 + k * 1.1, -1.1, gris)); } });
    // plastron isolant avec un symbole d'éclair
    r.P.add(pave(6.4, 5.6, .6, -3.2, 16.6, 2, gris));
    [[.4, 20.8], [-.2, 20.2], [-.8, 19.6], [-.2, 19], [.4, 18.4], [-.2, 17.8]].forEach(([x, y]) => r.P.add(pave(1, .7, .3, x - .3, y, 2.55, violet)));
    // lignes d'énergie sur la combinaison et générateur dans le dos
    r.P.add(pave(.4, 10, .3, -2.9, 12.5, 2.05, violet), pave(.4, 10, .3, 2.5, 12.5, 2.05, violet));
    r.P.add(pave(6, 7, 2.4, -3, 14.5, -4.4, gris), pave(4, 1, 2.6, -2, 16, -4.5, violet), pave(4, 1, 2.6, -2, 18.5, -4.5, violet));
    pulse(r, violet, 1.6, .6, 3);
    // sphère de plasma qui flotte au-dessus de la main droite
    const pose = -.85, m = main(r, "D", pose), b = new THREE.Group(); b.rotation.x = -pose; m.add(b);
    const q = .5, coeur = [], halo = [];
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, y, z); if (d <= 2.4) coeur.push([x * q - .25, y * q + 7.5 - .25, z * q + 1 - .25]); else if (d <= 4.7) halo.push([x * q - .25, y * q + 7.5 - .25, z * q + 1 - .25]); }
    const mc = lum("f4e8ff", 3), mh = mat("b06bff", { emissive: new THREE.Color("#8a3cff"), emissiveIntensity: 1.8, transparent: true, opacity: .55, roughness: .3 });
    const sc = voxels(coeur, mc, q), sh = voxels(halo, mh, q); b.add(sh, sc);
    const sph = new THREE.Group(); b.add(sph);
    r.anims.push((t) => { const k = 1 + Math.sin(t * 3.2) * .06; sh.scale.setScalar(k); sh.position.y = Math.sin(t * 1.7) * .06 - (k - 1) * 7.5 * U; sc.position.y = sh.position.y; });
    eclairs(r, b, [0, 7.75, 1.25], 5, "d9b8ff", 3);
    particules(r, { parent: b, n: 18, taux: 10, duree: 1, origine: [0, 7.75, 1.25], etendue: [3.5, 3.5, 3.5], vitesse: [0, 1.5, 0], alea: [6, 6, 6], taille: .4, c1: "f4e8ff", c2: "8a3cff", additif: true });
  },
  pilote(r) {
    const blanc = metal("e9ecf1", .35, .35), orange = mat("f07b2a", { roughness: .5 }), joint = metal("2a2d36", .45, .6), cyan = lum("39e6ff", 1.8);
    // casque de pilote, visière transparente
    r.T(pave(11.4, 4, 11.4, -5.7, 31, -5.7, blanc)); r.T(pave(11.6, 1, 11.6, -5.8, 32, -5.8, orange));
    r.T(pave(1.4, 7, 11.4, -6.6, 24, -5.7, blanc)); r.T(pave(1.4, 7, 11.4, 5.2, 24, -5.7, blanc)); r.T(pave(11.4, 7, 1.4, -5.7, 24, -6.6, blanc));
    const vis = verre("ffb36a", .35); r.T(pave(11.4, 4.4, .5, -5.7, 26.6, 5.4, vis));
    r.T(pave(.8, 4, .8, 4.6, 35, -1, joint)); const ant = lum("2fd39a", 2); r.T(pave(1.2, 1.2, 1.2, 4.4, 39, -1.2, ant));
    r.anims.push((t) => { ant.emissiveIntensity = (t % 1.3) < .2 ? 3 : .4; });
    // cuirasse avec cockpit
    r.P.add(pave(10, 9, 6, -5, 15, -3, blanc), pave(10.2, 1, 6.2, -5.1, 19, -3.1, orange));
    r.P.add(pave(4, 3, .6, -2, 16.5, 3, joint), pave(3, 2, .4, -1.5, 17, 3.4, cyan));
    r.P.add(pave(8, 3, 4, -4, 12, -2, joint));
    // propulseurs dans le dos
    [-2.4, 2.4].forEach((x) => { r.P.add(pave(2.6, 7, 2.6, x - 1.3, 15, -5.6, joint), pave(2.8, 1, 2.8, x - 1.4, 14.4, -5.7, orange)); });
    // bras mécaniques
    [["G", -1], ["D", 1]].forEach(([c]) => remplacerBras(r, c, (g) => {
      g.add(pave(7, 5, 7, -3.5, -3, -3.5, blanc), pave(7.2, 1, 7.2, -3.6, -1.6, -3.6, orange), pave(4, 5, 4, -2, -8, -2, joint));
      g.add(pave(6, 6, 6, -3, -14, -3, blanc), pave(6.2, 1, 6.2, -3.1, -9.5, -3.1, orange), pave(5, 3, 5, -2.5, -17, -2.5, joint), pave(1.4, 1.4, .4, -.7, -12, 3, cyan));
    }));
    // jambes mécaniques
    [r.jambeG, r.jambeD].forEach((j) => { j.add(pave(5, 4, 5, -2.5, -4, -2.5, joint), pave(6, 6, 6, -3, -10, -3, blanc), pave(6.2, 1.4, 6.4, -3.1, -6.5, -3.2, orange), pave(6, 2, 8, -3, -12, -3, joint)); });
  },
  ninja(r) {
    const nuit = mat("1b1e2b"), gris = mat("3a3f52"), rouge = mat("c4262e"), or = metal("d9a441", .3, .7);
    // cagoule
    r.T(pave(11, 1.4, 11, -5.5, 34, -5.5, nuit)); r.T(pave(1, 10.4, 11, -6, 24, -5.5, nuit)); r.T(pave(1, 10.4, 11, 5, 24, -5.5, nuit)); r.T(pave(11, 10.4, 1, -5.5, 24, -6, nuit));
    // bandeau rouge et ses pans qui flottent
    r.T(pave(11.6, 1, .5, -5.8, 31.6, 5.2, rouge)); r.T(pave(.5, 1, 11.6, -6.3, 31.6, -5.8, rouge)); r.T(pave(.5, 1, 11.6, 5.8, 31.6, -5.8, rouge)); r.T(pave(11.6, 1, .5, -5.8, 31.6, -6.4, rouge));
    const pans = new THREE.Group(); pans.position.set(0, 32 * U, -6.6 * U);
    const p1 = pave(1.2, 6, .4, -1.4, -6, -.2, rouge), p2 = pave(1.2, 5, .4, .3, -5, -.2, rouge); pans.add(p1, p2); r.T(pans);
    r.anims.push((t) => { pans.rotation.x = -.35 + Math.sin(t * 3) * .15; p1.rotation.z = Math.sin(t * 2.6) * .15; p2.rotation.z = -Math.sin(t * 2.2) * .15; });
    // ceinture rouge, bandages
    r.P.add(pave(8.4, 1.6, 4.4, -4.2, 15, -2.2, rouge), pave(1.6, 3, .6, 2.2, 12.4, 2.2, rouge));
    [r.brasG, r.brasD].forEach((g) => g.add(pave(4.3, 3, 4.3, -2.15, -9, -2.15, gris)));
    [r.jambeG, r.jambeD].forEach((j) => j.add(pave(4.3, 4, 4.3, -2.15, -9, -2.15, gris)));
    // katana dans le dos
    const dos = new THREE.Group(); dos.position.set(0, 18 * U, -2.7 * U); dos.rotation.z = .75; r.P.add(dos);
    dos.add(pave(1.4, 15, .9, -.7, -9, -.45, mat("101018")), pave(1.6, .6, 1, -.8, -9.4, -.5, rouge), pave(2.6, .7, 2, -1.3, 6, -1, or), pave(1, 4.6, 1, -.5, 6.7, -.5, mat("5a1a1e")));
    // shuriken qui tourne dans la main
    const m = main(r, "D", -.6), sh = new THREE.Group(); sh.position.set(0, 0, 3.2 * U); m.add(sh);
    const acier = metal("c9ced6", .25);
    sh.add(pave(1.4, 1.4, .5, -.7, -.7, -.25, metal("6f7884", .3)));
    for (let k = 0; k < 4; k++) { const b = pave(1, 3.6, .4, -.5, .5, -.2, acier); const piv = new THREE.Group(); piv.rotation.z = k * Math.PI / 2; piv.add(b); sh.add(piv); }
    r.anims.push((t, dt) => { sh.rotation.z -= dt * 7; });
    // fumée au sol
    particules(r, { n: 18, taux: 5, duree: 1.6, origine: [0, 1, 0], etendue: [10, 1, 6], vitesse: [0, 3, 0], alea: [4, 2, 4], taille: 1.4, grossit: 2.4, c1: "8a8fa3", c2: "3a3f52", opacite: .45 });
  },
  /* ----- légendaires ----- */
  chevalierDragon(r) {
    const noir = mat("1f1c27", { roughness: .55, metalness: .05 }), sombre = mat("141219", { roughness: .5 }), os = mat("d8d2e6", { roughness: .5 });
    const vio = mat("2a0a40", { emissive: new THREE.Color("#8a3cff"), emissiveIntensity: 1.1, roughness: .6 });
    const membrane = mat("1a0a2a", { emissive: new THREE.Color("#6a2acc"), emissiveIntensity: .7, transparent: true, opacity: .9, side: THREE.DoubleSide, roughness: .7 });
    // casque crâne de dragon : mâchoire du haut au-dessus du visage, crocs, mâchoire du bas en garde
    r.T(pave(11, 2.2, 4.2, -5.5, 31.8, 4.4, noir)); r.T(pave(8, 1.2, 3, -4, 34, 4.4, noir)); r.T(pave(6.4, 1.6, 1.6, -3.2, 32, 8.4, noir));
    [-2.4, 1.6].forEach((x) => r.T(pave(.8, .5, .3, x, 32.8, 9.95, vio)));
    for (let k = 0; k < 6; k++) { const x = -4.6 + k * 1.75; r.T(pave(.6, 1.2, .6, x, 30.6, 7.6 - Math.abs(k - 2.5) * .5, os)); }
    r.T(pave(10, 1.6, 2.6, -5, 23.6, 4.6, noir));
    for (let k = 0; k < 5; k++) r.T(pave(.6, 1.1, .6, -3.8 + k * 1.9, 25.2, 6.2, os));
    // grandes cornes recourbées vers l'arrière, pointes violettes
    [-1, 1].forEach((sg) => {
      let g = new THREE.Group(); g.position.set(sg * 4 * U, 33.4 * U, 1 * U); g.rotation.set(1.35, sg * .45, 0); r.T(g);
      [[2, 3.2], [1.6, 3], [1.1, 2.6], [.7, 2]].forEach(([w, L], k) => { g.add(pave(w, w, L, -w / 2, -w / 2, -L, k === 3 ? vio : noir)); const n = new THREE.Group(); n.position.z = -L * U; n.rotation.x = -.42; g.add(n); g = n; });
    });
    for (let k = 0; k < 4; k++) r.T(pave(.8, 1.6 - k * .25, 1.4, -.4, 34, 2.4 - k * 2.3, k % 2 ? noir : vio));
    // épaulières à pointes
    [r.brasG, r.brasD].forEach((g, k) => { const sx = k ? 1 : -1; g.add(pave(5.6, 2.6, 5.6, -2.8, -1, -2.8, noir), pave(5.7, .35, 5.7, -2.85, -1, -2.85, vio));
      [[0, 0], [-1.6, -1.4]].forEach(([dz, dx]) => { const sp = new THREE.Group(); sp.position.set((sx * 1.6 + dx * sx * .5) * U, 1.5 * U, dz * U); sp.rotation.z = -sx * .5; sp.add(pave(1, 2.6, 1, -.5, 0, -.5, noir), pave(.6, 1, .6, -.3, 2.6, -.3, os)); g.add(sp); }); });
    // ailes de chauve-souris : os noirs et membrane violette, battent vers l'arrière
    const ailes = [];
    [-1, 1].forEach((sg) => {
      const a = new THREE.Group(); a.position.set(sg * 2.4 * U, 21 * U, -3.6 * U); r.P.add(a);
      const L = 15;
      a.add(pave(L, 1.1, 1.1, sg > 0 ? 0 : -L, -.55, -.55, noir), pave(1.6, 1.6, 1.6, sg > 0 ? L - .8 : -L - .8, -.3, -.8, noir), pave(.8, 1.6, .8, sg > 0 ? L - .4 : -L - .4, 1.2, -.4, os));
      [[L, 0], [L * .78, -.5], [L * .55, -1], [L * .32, -1.4]].forEach(([x, a0], k) => {
        const doigt = new THREE.Group(); doigt.position.set(sg * x * U, 0, 0); doigt.rotation.z = sg * (Math.PI / 2 + a0 * .35); a.add(doigt);
        const lg = 11 - k * 1.5; doigt.add(pave(.6, lg, .6, -.3, 0, -.3, noir));
      });
      for (let k = 0; k < 3; k++) { const x0 = [L * .32, L * .55, L * .78][k], x1 = [L * .55, L * .78, L][k], h = 9 - k * 1.2; a.add(pave(x1 - x0, h, .25, sg > 0 ? x0 : -x1, -h, -.12, membrane)); }
      a.add(pave(L * .32, 7, .25, sg > 0 ? 0 : -L * .32, -7, -.12, membrane));
      ailes.push([a, sg]);
    });
    r.anims.push((t) => ailes.forEach(([a, sg]) => { a.rotation.y = sg * (.3 + Math.sin(t * 2) * .18); }));
    // queue noire à pointes violettes
    const queue = new THREE.Group(); queue.position.set(0, 13 * U, -2 * U); r.P.add(queue);
    let parent = queue; const segs = [];
    for (let i = 0; i < 6; i++) { const sg = new THREE.Group(); sg.position.set(0, 0, i === 0 ? 0 : -3.2 * U); const w = 3.2 - i * .4; sg.add(pave(w, w, 3.4, -w / 2, -w / 2, -3.4, noir), pave(.8, 1.2, 1.6, -.4, w / 2, -2.4, i === 5 ? vio : sombre)); parent.add(sg); parent = sg; segs.push(sg); }
    r.anims.push((t) => { segs.forEach((sg, i) => { sg.rotation.y = Math.sin(t * 1.8 - i * .6) * .22; sg.rotation.x = i ? -.12 : .5; }); });
    pulse(r, vio, 1.1, .4, 2.6);
    particules(r, { parent: r.tete, n: 30, taux: 40, actif: (t) => (t % 4) > 2.9, duree: .75, origine: [0, 3.2, 9], etendue: [2, 1, 1], vitesse: [0, 0, 14], alea: [5, 4, 4], taille: .8, grossit: 2, c1: "f0d8ff", c2: "6a1aff", additif: true });
  },
  dragon(r) {
    const acier = mat("434956", { roughness: .6, metalness: .25 }), or = mat("d9a441", { metalness: .45, roughness: .35 }), feu = lum("ff7a1a", 2.2);
    // tête de lézard robot : museau court arrondi, mâchoire articulée, gros yeux ronds
    const sombre = mat("2a2e37", { roughness: .6, metalness: .2 }), dent = mat("eee9dc"), braise = mat("3a1000", { emissive: new THREE.Color("#ff5a0a"), emissiveIntensity: 1.4, roughness: .6 });
    r.T(pave(8, 3.6, 3.6, -4, 26.2, 4.8, acier)); r.T(pave(6.4, 1, 3.2, -3.2, 29.8, 4.8, acier)); r.T(pave(6.4, 2.6, 1, -3.2, 26.6, 8.4, acier));
    [-2.2, 1.3].forEach((x) => r.T(pave(.9, .5, .3, x, 28.3, 9.35, braise)));                         // naseaux
    r.T(pave(7.2, 1.4, 4.2, -3.6, 24.6, 4.9, sombre)); r.T(pave(6.2, .8, 3.8, -3.1, 25.6, 5.1, braise)); // mâchoire et gueule
    [-3.2, -1.1, .9, 2.8].forEach((x) => r.T(pave(.55, .8, .55, x, 25.8, 8.3, dent)));
    [-1, 1].forEach((sg) => { r.T(pave(1, 1.6, 1.6, sg > 0 ? 4.4 : -5.4, 25, 4.6, or)); r.T(pave(.4, .6, .6, sg > 0 ? 5.4 : -5.8, 25.5, 5.1, sombre)); }); // charnières
    // petites cornes recourbées vers l'arrière
    [-1, 1].forEach((sg) => {
      let g = new THREE.Group(); g.position.set(sg * 3.4 * U, 33.6 * U, -1 * U); g.rotation.set(1.5, sg * .3, 0); r.T(g);
      [[1.6, 2.4], [1.2, 2.2], [.8, 1.8]].forEach(([w, L], k) => { g.add(pave(w, w, L, -w / 2, -w / 2, -L, k === 2 ? or : sombre)); const n = new THREE.Group(); n.position.z = -L * U; n.rotation.x = .4; g.add(n); g = n; });
    });
    for (let k = 0; k < 4; k++) r.T(pave(1, 1.1, 1.5, -.5, 34, 2 - k * 2.3, or));       // crête
    // ailes mécaniques : cadre acier + panneaux lumineux, elles battent vers l'arrière
    const voile = mat("2a0a04", { emissive: new THREE.Color("#ff5a0a"), emissiveIntensity: 1, transparent: true, opacity: .92, side: THREE.DoubleSide }), ailes = [];
    [-1, 1].forEach((sg) => {
      const a = new THREE.Group(); a.position.set(sg * 2.5 * U, 21 * U, -3.4 * U); r.P.add(a);
      const x0 = (w) => sg > 0 ? 0 : -w;
      a.add(pave(14, 1.4, 1.2, x0(14), -.2, -.6, acier), pave(1.4, 1.4, 1.4, sg > 0 ? 13.6 : -15, .4, -.7, or));
      [[12, 0], [9, 1.5], [6, 3]].forEach(([w, dx], k) => {
        a.add(pave(w, 2.6, .4, x0(w) + sg * dx, -3.4 - k * 3.2, -.2, voile));
        a.add(pave(w, .6, .7, x0(w) + sg * dx, -.8 - k * 3.2, -.35, acier));
      });
      ailes.push([a, sg]);
    });
    r.anims.push((t) => { ailes.forEach(([a, sg]) => { a.rotation.y = sg * (.25 + Math.sin(t * 2) * .22); }); });
    // queue
    const queue = new THREE.Group(); queue.position.set(0, 13 * U, -2 * U); r.P.add(queue);
    let parent = queue; const segs = [];
    for (let i = 0; i < 6; i++) { const sg = new THREE.Group(); sg.position.set(0, 0, i === 0 ? 0 : -3.2 * U); const w = 3.2 - i * .4; sg.add(pave(w, w, 3.4, -w / 2, -w / 2, -3.4, acier), pave(.8, 1.2, 1.6, -.4, w / 2, -2.4, or)); parent.add(sg); parent = sg; segs.push(sg); }
    r.anims.push((t) => { segs.forEach((sg, i) => { sg.rotation.y = Math.sin(t * 1.8 - i * .6) * .22; sg.rotation.x = i ? -.12 : .5; }); });
    particules(r, { parent: r.tete, n: 34, taux: 45, actif: (t) => (t % 4) > 2.9, duree: .75, origine: [0, 2.6, 9.5], etendue: [2, 1, 1], vitesse: [0, 1, 16], alea: [6, 5, 4], taille: .9, grossit: 2.2, c1: "ffe08a", c2: "ff2a0a", additif: true });
  },
  iaSouveraine(r) {
    r.P.traverse((o) => { if (o.isMesh && o !== r.cubeTete && o.material && o.material.map && !o.userData.couche) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .82; } });
    const coeur = lum("7ff6ff", 2.6); r.P.add(pave(3, 3, 1.6, -1.5, 17, -.8, coeur)); pulse(r, coeur, 2.4, 1.2, 2.4);
    for (let i = 0; i < 5; i++) { const w = 7 - i * 1.3; const m = new THREE.MeshBasicMaterial({ color: 0x7ff6ff, transparent: true, opacity: .5 - i * .09, blending: THREE.AdditiveBlending, depthWrite: false }); r.P.add(pave(w, 2.2, w * .55, -w / 2, 10 - i * 2.4, -w * .275, m)); }
    const or = metal("f5c518", .25); r.P.add(pave(10, 1, 5, -5, 23, -2.5, or));
    const halo = new THREE.Group(); halo.position.y = 4.85; r.P.add(halo);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const c = pave(1, 1, 1, -.5, -.5, -.5, i % 2 ? or : lum("7ff6ff", 2)); c.position.set(Math.cos(a) * .82, 0, Math.sin(a) * .82); halo.add(c); }
    const orbites = [];
    for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.y = 2.4; g.rotation.set(k * .9, 0, k * .6 + .3); r.P.add(g); for (let i = 0; i < 3; i++) { const c = pave(.9, .9, .9, -.45, -.45, -.45, lum(["7ff6ff", "f5c518", "ff4fd8"][k], 1.8)); const a = i / 3 * Math.PI * 2; c.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55); g.add(c); } orbites.push(g); }
    r.anims.push((t, dt) => { halo.rotation.y += dt * .9; halo.position.y = 4.85 + Math.sin(t * 2) * .05; orbites.forEach((g, k) => { g.rotation.y += dt * (.6 + k * .3); }); });
    r.flotte = .35;
  },
  phenix(r) {
    const or = mat("f2b02e", { roughness: .45, emissive: new THREE.Color("#7a4a00"), emissiveIntensity: .5 });
    const plume = (c, i = 1.4) => mat("2a0a04", { emissive: new THREE.Color("#" + c), emissiveIntensity: .75 + i * .15, roughness: .8 });
    const DEG = ["6a0c08", "a8140a", "d8280e", "f04a0a", "ff7a0a", "ffa20a", "ffc81a", "ffe066"];
    // une plume = tige + 3 tronçons de couleur qui s'éclaircissent vers la pointe
    const fairePlume = (L, w, depart = 1) => { const g = new THREE.Group(); const n = 4; for (let k = 0; k < n; k++) { const ww = w * (1 - k * .18); g.add(pave(ww, L / n + .05, .4, -ww / 2, k * L / n, -.2, plume(DEG[Math.min(7, depart + k * 2)], .9 + k * .35))); } return g; };
    // reliefs du casque : arcade au-dessus de la visière, mentonnière, crête, joues
    { const rg = mat("a8200f", { roughness: .4, metalness: .2 }), og = mat("f2b02e", { roughness: .4, emissive: new THREE.Color("#6a3a00"), emissiveIntensity: .4 });
      r.T(pave(11.2, 1.2, 1, -5.6, 32.3, 5.2, rg)); r.T(pave(11.2, .3, 1.05, -5.6, 32.3, 5.2, og));
      r.T(pave(1.4, 1.6, 9, -.7, 34, -4.5, rg)); r.T(pave(1.5, .35, 9.1, -.75, 35.4, -4.55, og));
      [-1, 1].forEach((sg) => { r.T(pave(1, 5, 4.6, sg > 0 ? 5.1 : -6.1, 23.8, 1, rg)); r.T(pave(1.05, .3, 4.7, sg > 0 ? 5.1 : -6.15, 28.6, .95, og)); }); }
    // ailes : rangées de plumes en éventail, des rémiges longues aux petites couvertures
    const ailes = [];
    [-1, 1].forEach((s) => {
      const a = new THREE.Group(); a.position.set(s * 2.4 * U, 21.5 * U, -4.2 * U); r.P.add(a);
      a.add(pave(12, 1.6, 1.4, s > 0 ? 0 : -12, -.8, -.7, plume("7a0f0a", .6)));
      for (let k = 0; k < 9; k++) { const x = s * (1.2 + k * 1.35), L = 7 + k * 1.1 - Math.max(0, k - 6) * 2.2; const p = fairePlume(L, 1.6, 0); const g = new THREE.Group(); g.position.set(x * U, 0, -k * .05 * U); g.rotation.z = Math.PI + s * (.05 + k * .09); g.add(p); a.add(g); }
      for (let k = 0; k < 7; k++) { const p = fairePlume(3.4, 1.5, 3); const g = new THREE.Group(); g.position.set(s * (1.5 + k * 1.5) * U, -.4 * U, .45 * U); g.rotation.z = Math.PI + s * .1; g.add(p); a.add(g); }
      ailes.push([a, s]);
    });
    r.anims.push((t) => ailes.forEach(([a, s]) => { a.rotation.y = s * (.28 + Math.sin(t * 2.6) * .2); a.rotation.z = s * (.1 + Math.sin(t * 2.6) * .06); }));   // battent vers l'arrière, jamais dans les bras
    // longue queue de plumes qui ondule
    const queue = [];
    for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set((i - 2) * 1.1 * U, 12.5 * U, -2.6 * U); g.rotation.set(Math.PI - .55 - Math.abs(i - 2) * .08, (i - 2) * .18, 0); g.add(fairePlume(12 - Math.abs(i - 2) * 1.5, 1.3, 1)); r.P.add(g); queue.push(g); }
    r.anims.push((t) => queue.forEach((g, i) => { g.rotation.y = (i - 2) * .18 + Math.sin(t * 2 + i * .7) * .07; }));
    // épaulières et réacteurs dans le dos
    [r.brasG, r.brasD].forEach((g) => g.add(pave(5.4, 2.6, 5.4, -2.7, -1, -2.7, or)));
    const flammes = [];
    // sac à réacteurs bien visible entre les ailes
    const gris = mat("4a4650", { roughness: .45, metalness: .3 }), buse = mat("2a0a04", { emissive: new THREE.Color("#ff8a1a"), emissiveIntensity: 1.2 });
    r.P.add(pave(5.2, 8, 2.4, -2.6, 13.6, -6.2, gris), pave(5.4, .5, 2.6, -2.7, 21.2, -6.3, or), pave(5.4, .5, 2.6, -2.7, 13.4, -6.3, or));
    [-1.3, 1.3].forEach((x) => {
      r.P.add(pave(2.2, 3.4, 2.2, x - 1.1, 10.4, -7.2, gris), pave(2.5, .6, 2.5, x - 1.25, 13.4, -7.35, or), pave(2.5, .5, 2.5, x - 1.25, 10.2, -7.35, buse));
      const f = new THREE.Mesh(new THREE.ConeGeometry(1 * U, 5.5 * U, 10), new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
      f.rotation.x = Math.PI; f.position.set(x * U, 7.4 * U, -6.1 * U); r.P.add(f); flammes.push(f);
      particules(r, { n: 12, taux: 12, duree: .5, origine: [x, 7, -6.1], etendue: [1, 0, 1], vitesse: [0, -12, 0], alea: [4, 3, 4], taille: .6, grossit: 1.2, c1: "ffe08a", c2: "ff2a0a", additif: true });
    });
    r.anims.push(() => flammes.forEach((f) => { f.scale.set(1, .85 + Math.random() * .35, 1); f.material.opacity = .75 + Math.random() * .2; }));
    particules(r, { n: 30, taux: 14, duree: 1.4, origine: [0, 18, -6], etendue: [24, 12, 4], vitesse: [0, 4, 0], alea: [3, 3, 3], taille: .45, c1: "ffe08a", c2: "ff2a0a", additif: true });
    r.flotte = .3;
  },
  roi(r) {
    const or = mat("e8b33a", { roughness: .4, metalness: .15, emissive: new THREE.Color("#5a3a00"), emissiveIntensity: .35 }), velours = mat("9a1424", { roughness: .85 }), hermine = mat("f4f2ec", { roughness: .9 }), noir = mat("15151a");
    const rubis = mat("5a0010", { emissive: new THREE.Color("#ff2a4a"), emissiveIntensity: 1.2 }), saphir = mat("001a5a", { emissive: new THREE.Color("#3a8aff"), emissiveIntensity: 1.2 });
    // couronne
    r.T(pave(10.8, 1.6, 10.8, -5.4, 33.8, -5.4, or));
    [[-5, 5.1], [-1, 5.1], [3, 5.1], [-5, -5.6], [-1, -5.6], [3, -5.6]].forEach(([x, z]) => r.T(pave(2, 2, .5, x, 35.4, z, or)));
    [[-5.6, -5], [-5.6, -1], [-5.6, 3], [5.1, -5], [5.1, -1], [5.1, 3]].forEach(([x, z]) => r.T(pave(.5, 2, 2, x, 35.4, z, or)));
    [[-1.2, 5.45, rubis], [-4.2, 5.45, saphir], [2.4, 5.45, saphir]].forEach(([x, z, m]) => r.T(pave(1.2, 1, .3, x, 34.1, z, m)));
    r.T(pave(1.4, 1.4, .4, -.7, 36.2, 5.2, rubis));
    // cape de velours, col d'hermine tacheté
    r.P.add(pave(9.6, 22, .8, -4.8, 1.5, -3.2, velours), pave(.8, 22, 4, -5.2, 1.5, -2.8, velours), pave(.8, 22, 4, 4.4, 1.5, -2.8, velours));
    r.P.add(pave(10.4, 2.2, 5.4, -5.2, 22.4, -3, hermine));
    [[-4, -2.2], [-1, -2.2], [2, -2.2], [3.6, 1], [-4.6, 1]].forEach(([x, z]) => r.P.add(pave(.6, .8, .3, x, 23.2, z === 1 ? 2.45 : z - .82, noir)));
    r.P.add(pave(.8, 22, .3, -4.8, 1.5, -3.45, hermine), pave(.8, 22, .3, 4, 1.5, -3.45, hermine));
    // ceinture dorée
    r.P.add(pave(8.4, 1, 4.4, -4.2, 12, -2.2, or), pave(1.6, 1.4, .3, -.8, 11.8, 2.2, rubis));
    // sceptre dans la main droite
    const m = main(r, "D", -.35), b = new THREE.Group(); b.rotation.x = -.2; b.position.z = .6 * U; m.add(b);
    b.add(pave(.8, 16, .8, -.4, -4, 1.8, or), pave(2, .6, 2, -1, 11.6, .2, or), pave(1.6, 1.6, 1.6, -.8, 12.2, .4, saphir), pave(.6, 1.4, .6, -.3, 13.8, .9, or), pave(2, .6, .6, -1, 14.6, .9, or));
    pulse(r, saphir, 1.2, .5, 2.4); pulse(r, rubis, 1.2, .4, 1.8);
    particules(r, { parent: b, n: 10, taux: 6, duree: 1, origine: [0, 13, 1.2], etendue: [2, 2, 2], vitesse: [0, 2, 0], alea: [2, 2, 2], taille: .35, c1: "e0f0ff", c2: "3a8aff", additif: true });
  },
  maitreTemps(r) {
    const manteau = mat("232036", { roughness: .7 }), or = mat("d9a441", { roughness: .35, metalness: .45 }), bleu = mat("0a1a3a", { emissive: new THREE.Color("#3a8aff"), emissiveIntensity: 1.2 }), blanc = mat("f2efe6");
    // long manteau avec col relevé et liserés dorés
    r.P.add(pave(8.6, 13, 1, -4.3, 2.5, -2.6, manteau), pave(1, 13, 4.6, -4.8, 2.5, -2.3, manteau), pave(1, 13, 4.6, 3.8, 2.5, -2.3, manteau));
    r.P.add(pave(2, 11, .6, -4.3, 2.5, 2.05, manteau), pave(2, 11, .6, 2.3, 2.5, 2.05, manteau), pave(.3, 11, .65, -2.4, 2.5, 2.05, or), pave(.3, 11, .65, 2.1, 2.5, 2.05, or));
    r.P.add(pave(9.4, 2.6, 1, -4.7, 22, -2.8, manteau), pave(1, 2.6, 4, -5.2, 22, -2.4, manteau), pave(1, 2.6, 4, 4.2, 22, -2.4, manteau), pave(9.4, .3, 1.05, -4.7, 24.3, -2.82, or));
    [16, 18.5, 21].forEach((y) => r.P.add(pave(.7, .7, .3, -.35, y, 2.1, or)));
    // monocle-loupe doré
    r.T(pave(2.4, 2.4, .3, 1.6, 28.6, 5.1, or)); r.T(pave(1.6, 1.6, .2, 2, 29, 5.3, verre("9fd0ff", .4)));
    // grand cadran qui tourne dans le dos
    const cad = new THREE.Group(); cad.position.set(0, 28 * U, -6 * U); r.P.add(cad);
    const cercle = []; for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; cercle.push([Math.round(Math.cos(a) * 9) - .5, Math.round(Math.sin(a) * 9) - .5, 0]); }
    cad.add(voxels(cercle, or));
    for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2, g = new THREE.Group(); g.rotation.z = a; g.add(pave(.6, h % 3 ? 1 : 1.8, .4, -.3, 6.4, -.2, h % 3 ? or : blanc)); cad.add(g); }
    const aig1 = new THREE.Group(), aig2 = new THREE.Group(); aig1.add(pave(.6, 6, .4, -.3, 0, .2, or)); aig2.add(pave(.4, 7.6, .4, -.2, 0, .4, bleu)); cad.add(aig1, aig2, pave(1.4, 1.4, .6, -.7, -.7, .2, or));
    const roue = new THREE.Group(); roue.position.set(6.5 * U, -6 * U, -.3 * U); roue.add(voxels(engrenage(2.6, 8, 1).map(([a, c]) => [a - .5, c - .5, -.5]), or)); cad.add(roue);
    const roue2 = new THREE.Group(); roue2.position.set(-7 * U, 5.5 * U, -.3 * U); roue2.add(voxels(engrenage(1.9, 6, .8).map(([a, c]) => [a - .5, c - .5, -.5]), or)); cad.add(roue2);
    r.anims.push((t) => { aig2.rotation.z = -t * 1.2; aig1.rotation.z = -t * .1; roue.rotation.z = t * .8; roue2.rotation.z = -t * 1.1; cad.position.y = (28 + Math.sin(t * 1.4) * .25) * U; });
    // sablier lumineux dans la main gauche
    const m = main(r, "G", -.7), sb = new THREE.Group(); sb.rotation.x = .7; sb.position.set(0, 1.8 * U, .8 * U); m.add(sb);
    sb.add(pave(3, .5, 3, -1.5, 0, -1.5, or), pave(3, .5, 3, -1.5, 5, -1.5, or));
    [[-1.3, -1.3], [1, -1.3], [-1.3, 1], [1, 1]].forEach(([x, z]) => sb.add(pave(.3, 4.5, .3, x, .5, z, or)));
    sb.add(pave(2, 1.6, 2, -1, .5, -1, bleu), pave(1, 1, 1, -.5, 2.1, -.5, verre("9fd0ff", .35)), pave(2, 1.2, 2, -1, 3.1, -1, verre("9fd0ff", .3)), pave(.3, 2, .3, -.15, 1.8, -.15, bleu));
    pulse(r, bleu, 1.2, .4, 2.2);
    particules(r, { parent: r.P, n: 16, taux: 7, duree: 1.6, origine: [0, 20, -5], etendue: [16, 16, 2], vitesse: [0, 1, 0], alea: [1.5, 1.5, 1.5], taille: .35, c1: "d8ecff", c2: "3a8aff", additif: true });
  },
  samouraiMecha(r) {
    const sombre = mat("1c1f2a", { roughness: .45, metalness: .3 }), rouge = mat("b81d24", { roughness: .35, metalness: .15 }), or = mat("d9a441", { roughness: .35, metalness: .45 }), lame = lum("8ff4ff", 1.8);
    // kabuto : bombe en gradins, couvre-nuque évasé, rabats latéraux retournés (fukigaeshi)
    const sombre2 = mat("1c1f2a", { roughness: .5, metalness: .1 });
    r.T(pave(11.2, 1.2, 11.2, -5.6, 34, -5.6, sombre2)); r.T(pave(9, 1, 9, -4.5, 35.2, -4.5, sombre2)); r.T(pave(6.4, .8, 6.4, -3.2, 36.2, -3.2, sombre2));
    for (let k = 0; k < 5; k++) r.T(pave(.4, .4, .2, -.2 + (k - 2) * 2, 34.6, 5.6, or));             // rivets sur la bombe
    r.T(pave(11.8, .7, 2.4, -5.9, 33.3, 4.6, sombre2)); r.T(pave(11.8, .25, 2.45, -5.9, 33.3, 4.6, or)); // visière
    [[-6, 31.8, 12, 1], [-6.6, 30.1, 13.2, 1.6], [-7.2, 28.4, 14.4, 2.2]].forEach(([x, y, w, o], k) => {
      const c = k % 2 ? rouge : sombre2; r.T(pave(w, 1.6, 1, x, y, -6.2 - o * .6, c));
      [-1, 1].forEach((sg) => r.T(pave(1, 1.6, 9.5, sg > 0 ? x + w - 1 : x, y, -6.2 - o * .6, c)));
      r.T(pave(w, .25, 1.05, x, y + 1.35, -6.2 - o * .6, or));
    });
    [-1, 1].forEach((sg) => { const f = new THREE.Group(); f.position.set(sg * 6 * U, 30.6 * U, 3.6 * U); f.rotation.y = sg * .7; f.add(pave(sg > 0 ? 3.2 : -3.2, 3.4, .7, sg > 0 ? 0 : 0, 0, 0, rouge)); f.add(pave(sg > 0 ? 3.2 : -3.2, .3, .75, 0, 3.1, 0, or)); r.T(f); }); // fukigaeshi
    // menpo : masque laqué rouge avec arête du nez et menton
    r.T(pave(9, 5.4, .6, -4.5, 24, 5.1, rouge)); r.T(pave(1.6, 2.4, 1.2, -.8, 27, 5.5, rouge)); r.T(pave(6, 1, 1, -3, 24, 5.5, rouge));
    for (let k = 0; k < 3; k++) r.T(pave(4, .3, .2, -2, 25.3 + k * .7, 5.72, mat("3a060a")));
    [-1, 1].forEach((sg) => r.T(pave(1.8, .4, .3, sg > 0 ? 1.2 : -3, 26.6, 5.7, or)));
    // kuwagata : deux longues cornes dorées recourbées et un disque
    [-1, 1].forEach((sg) => { let g = new THREE.Group(); g.position.set(sg * 1 * U, 34.4 * U, 6.1 * U); g.rotation.z = -sg * .35; r.T(g);
      [[.9, 3], [.75, 3], [.6, 2.6]].forEach(([w, L]) => { g.add(pave(w, L, .35, -w / 2, 0, -.17, or)); const n = new THREE.Group(); n.position.y = L * U; n.rotation.z = -sg * .3; g.add(n); g = n; }); });
    r.T(pave(2.4, 2.4, .5, -1.2, 33.9, 6.3, or)); r.T(pave(1.1, 1.1, .3, -.55, 34.55, 6.75, rouge));
    // sode : grandes plaques d'épaule en lamelles
    [r.brasG, r.brasD].forEach((g, k) => { const sx = k ? 1 : -1, sode = new THREE.Group(); sode.position.set(sx * 2.4 * U, .6 * U, 0); sode.rotation.z = sx * .18; g.add(sode);
      for (let j = 0; j < 4; j++) { sode.add(pave(1, 1.7, 5.8, sx > 0 ? 0 : -1, -j * 1.8 - 1.7, -2.9, j % 2 ? rouge : sombre)); sode.add(pave(1.05, .25, 5.85, sx > 0 ? 0 : -1.05, -j * 1.8 - .25, -2.92, or)); } });
    // kusazuri : jupe de plaques autour des hanches
    [[-4.2, 2.1, 4, .7], [.2, 2.1, 4, .7], [-4.2, -2.8, 8.4, .7]].forEach(([x, z, w, d]) => { r.P.add(pave(w, 4.6, d, x, 7.6, z, rouge), pave(w, .5, d + .05, x, 11.7, z, or), pave(w, .3, d + .05, x, 9.6, z, sombre)); });
    [-1, 1].forEach((sg) => r.P.add(pave(.7, 4.6, 4, sg > 0 ? 4 : -4.7, 7.6, -2, rouge)));
    // katana : lame d'acier légèrement courbe, fil clair (hamon), poignée tressée, tsuba dorée
    const m = main(r, "D", -.35, 1.3), acier = mat("c9d2dc", { roughness: .2, metalness: .7 }), fil = mat("eef6ff", { emissive: new THREE.Color("#8fe8ff"), emissiveIntensity: .5, roughness: .15 });
    for (let k = 0; k < 5; k++) m.add(pave(1, .8, 1, -.5, -2.8 + k * .9, 2.2, k % 2 ? mat("e8e4dc") : mat("16141a")));
    m.add(pave(.8, .6, .8, -.4, -3.4, 2.3, or), pave(2.6, .4, 2.6, -1.3, 1.6, 1.4, or), pave(1, .8, 1.1, -.5, 2, 2.15, or));
    let seg = new THREE.Group(); seg.position.set(0, 2.8 * U, 2.7 * U); m.add(seg);
    [5, 5, 4].forEach((L, k) => { seg.add(pave(.35, L, .9, -.17, 0, -.55, acier), pave(.36, L, .25, -.18, 0, .3, fil)); const n = new THREE.Group(); n.position.y = L * U; n.rotation.x = .07; seg.add(n); seg = n; });
    seg.add(pave(.35, 1.2, .6, -.17, 0, -.25, acier), pave(.36, 1, .25, -.18, 0, .3, fil));
    // réacteurs dorsaux et étincelles
    [-1.8, 1.8].forEach((x) => r.P.add(pave(2.4, 6, 2, x - 1.2, 15, -4.4, sombre), pave(2.6, .6, 2.2, x - 1.3, 14.6, -4.5, or), pave(1.6, 1, .3, x - .8, 18, -4.55, lum("39e6ff", 1.4))));
    particules(r, { parent: r.P, n: 14, taux: 8, duree: 1, origine: [0, 16, 5], etendue: [10, 10, 3], vitesse: [0, 2, 0], alea: [3, 3, 3], taille: .35, c1: "e0fbff", c2: "39b6ff", additif: true });
  },
  titan(r) {
    const cuivre = metal("b8653a", .35, .8), laiton = metal("c9a24a", .3), fer = metal("3a3530", .5, .6);
    r.P.add(pave(10, 12, 6, -5, 12, -3, cuivre));
    const rivets = []; for (let x = -4; x <= 3; x += 2) for (let y = 13; y <= 23; y += 3) rivets.push([x + .5, y, 3]); r.P.add(voxels(rivets, laiton, .6));
    const cadran = canvasTex(12, 12, (g, px) => { g.fillStyle = "#3a3530"; g.fillRect(0, 0, 12, 12); g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(6, 6, 5, 0, Math.PI * 2); g.fill(); [[6, 2], [10, 6], [6, 10], [2, 6], [9, 3], [3, 3]].forEach(([x, y]) => px(x, y, "1a1a1a")); });
    const dial = new THREE.Mesh(new THREE.BoxGeometry(4.4 * U, 4.4 * U, .4 * U), [laiton, laiton, laiton, laiton, new THREE.MeshStandardMaterial({ map: cadran, roughness: .4 }), laiton]);
    dial.position.set(0, 19 * U, 3.2 * U); r.P.add(dial);
    const aiguille = new THREE.Group(); aiguille.position.set(0, 19 * U, 3.5 * U); aiguille.add(pave(.3, 1.8, .2, -.15, 0, 0, mat("d4262e"))); r.P.add(aiguille);
    r.anims.push((t) => { aiguille.rotation.z = -.6 + Math.sin(t * .9) * .9 + Math.sin(t * 7) * .05; });
    r.T(pave(11, 11, 11, -5.5, 23.5, -5.5, fer));
    const hublot = []; for (let a = 0; a < 16; a++) { const ang = a / 16 * Math.PI * 2; hublot.push([Math.round(Math.cos(ang) * 3.2) - .5, Math.round(Math.sin(ang) * 3.2) + 29, 5.4]); }
    r.T(voxels(hublot, laiton));
    const fen = lum("ffd23a", 1.6); r.T(pave(5, 5, .4, -2.5, 26.5, 5.3, fen)); pulse(r, fen, 1.5, .4, 1.6);
    r.T(pave(11.4, 1, 11.4, -5.7, 34, -5.7, laiton));
    [-3, 3].forEach((x) => { r.P.add(pave(2.4, 14, 2.4, x - 1.2, 18, -5.8, fer), pave(3, 1, 3, x - 1.5, 31.6, -6.1, laiton)); particules(r, { n: 18, taux: 6, duree: 1.8, origine: [x, 33.4, -4.6], etendue: [1, 0, 1], vitesse: [0, 9, -1], alea: [3, 2, 3], taille: 1.1, grossit: 3, c1: "eef0f2", c2: "8a8f99", opacite: .7 }); });
    [r.brasG, r.brasD].forEach((g) => { g.add(pave(6, 4, 6, -3, -2, -3, cuivre), pave(4.6, 9, 4.6, -2.3, -9, -2.3, fer), pave(6, 5, 6, -3, -14, -3, laiton), pave(.8, 6, .8, 2.4, -8, 0, metal("dfe4ea", .2))); });
    [r.jambeG, r.jambeD].forEach((j) => { j.add(pave(5, 10, 5, -2.5, -10, -2.5, fer), pave(5.6, 3, 6, -2.8, -12, -2.6, cuivre), pave(1.4, 1.4, .6, -.7, -6, 2.6, laiton)); });
  },

  /* ----- holo ----- */
  gardien(r) {
    const H2 = holo(r, "e6d8ff"), tex = r.holoTex;
    r.P.traverse((o) => { if (o.isMesh && o.material && o.material.map && o.material.map !== tex) { r.holoSkin = r.holoSkin || []; if (!r.holoSkin.includes(o.material)) r.holoSkin.push(o.material); } });
    // le reflet holo défile par-dessus l'armure peinte
    const voile = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    const corps = []; r.P.traverse((o) => { if (o.isMesh && o.material && r.holoSkin && r.holoSkin.includes(o.material)) corps.push(o); });
    corps.forEach((o) => { const v = new THREE.Mesh(o.geometry, voile); v.scale.setScalar(1.002); o.add(v); });
    r.T(pave(1.4, 4, 9, -.7, 34.5, -4.5, H2));
    [r.brasG, r.brasD].forEach((g) => g.add(pave(6, 3.6, 6, -3, -1.6, -3, H2)));
    const cape = new THREE.Group(); cape.position.set(0, 23 * U, -2.4 * U); cape.add(pave(10, 20, .6, -5, -20, -.6, H2)); r.P.add(cape);
    r.anims.push((t) => { cape.rotation.x = .12 + Math.sin(t * 1.6) * .07; });
    const em = lum("6f8cff", 2.4);
    const bouclier = new THREE.Group(); bouclier.position.set(-3 * U, -7 * U, .5 * U); bouclier.rotation.y = -1.05;
    bouclier.add(pave(9, 11, .8, -4.5, -5.5, -.4, holo(r)), voxels(logoCases().map(([a, b]) => [a - .5, b - 3, .3]), em, .8));
    r.brasG.add(bouclier);
    particules(r, { n: 26, taux: 9, duree: 2, origine: [0, 16, 0], etendue: [22, 30, 12], vitesse: [0, 2.5, 0], alea: [1, 1, 1], taille: .35, c1: "ffffff", c2: "7ff6ff", additif: true });
  },
  spectre(r) {
    const S = { opacity: .7 };
    r.P.traverse((o) => { if (o.isMesh && o !== r.cubeTete && o.material && o.material.map && !o.userData.couche) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .7; o.material.depthWrite = false; S.m = o.material; } });
    for (let i = 0; i < 5; i++) { const w = 7.4 - i * 1.3; const m = holo(r, "cdb8ff", { transparent: true, opacity: .5 - i * .08, depthWrite: false }); r.P.add(pave(w, 2.4, w * .55, -w / 2, 9.8 - i * 2.4, -w * .275, m)); }
    const orbites = [];
    for (let k = 0; k < 3; k++) {
      const g = new THREE.Group(); g.position.y = 2.2; g.rotation.set(Math.PI / 2 + (k - 1) * .9, 0, k * 1.1); r.P.add(g);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(1.5, .012, 6, 64), new THREE.MeshBasicMaterial({ color: 0xbfa8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending })));
      const e = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: [0x7ff6ff, 0xff4fd8, 0xffffff][k] })); g.add(e); orbites.push([g, e, k]);
    }
    r.anims.push((t) => { orbites.forEach(([g, e, k]) => { const a = t * (1.6 + k * .5) + k * 2; e.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); }); });
    r.anims.push((t) => { const c = t % 2.6; r.P.position.x = c < .09 ? (Math.random() - .5) * .12 : 0; if (S.m) S.m.opacity = c < .09 ? .35 : .7; });
    particules(r, { n: 26, taux: 10, duree: 2.2, origine: [0, 8, 0], etendue: [10, 4, 6], vitesse: [0, 6, 0], alea: [2, 2, 2], taille: .35, c1: "e8dcff", c2: "7ff6ff", additif: true });
    r.flotte = .3;
  }
};

/* ---------- Données ---------- */
export const RARETES = {
  commun: { nom: "Commun", c: "a9a9b4" }, rare: { nom: "Rare", c: "2fd39a" }, epique: { nom: "Épique", c: "b07cff" },
  legendaire: { nom: "Légendaire", c: "f5b74a" }, holo: { nom: "Holo", c: "8fe3ff" }
};
export const CLASSES = {
  "terminale-sti2d": { nom: "STI2D", c: "5b8cff", f: "3a62c9" },
  "premiere-it": { nom: "1ère IT", c: "b07cff", f: "7f52cc" },
  snt: { nom: "SNT", c: "2fd39a", f: "1f9a6c" },
  "bts-maintenance": { nom: "BTS", c: "ff9a3d", f: "c9701f" }
};
const fixe = (nom, rarete, spec, note) => ({ id: nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""), nom: () => nom, rarete, note, spec: () => spec });
const verreFace = (fond, dessin) => (px, g) => { g.fillStyle = "#" + fond; g.fillRect(0, 0, 10, 10); if (dessin) dessin(px); };

export const AVATARS = [
  /* communs */
  { id: "eleve", nom: (o) => "Élève de " + CLASSES[o.classe].nom, rarete: "commun", note: "Débloqué d'office",
    spec(o) {
      const k = CLASSES[o.classe], fille = o.genre === "fille";
      return { peau: fille ? "f3cfa6" : "e5b48a", cils: fille, cheveux: fille ? "long" : "meche", cheveuxCouleur: fille ? "7a4a22" : "2a1a10",
        haut: k.c, bas: "2f3b55", chaussures: "f2f2f2", semelles: "d6d6dc", pieces: [["capuche", k.f], ["pocheVentrale", k.f], ["cordons"], ["sacADos", "2a2d36"]] };
    } },
  fixe("Codeur", "commun", { peau: "9a6440", bouche: "malin", sourcils: "0e0a08", cheveux: "boucles", cheveuxCouleur: "1a120c", chapeau: true, haut: "2b2e3a", bas: "1f2230", chaussures: "e5484d", semelles: "f2f2f2",
    pieces: [["capuche", "2b2e3a"], ["logo", "2fd39a"], ["casqueAudio", "1a1b22", "2fd39a"]] }),
  fixe("Dessinateur CAO", "commun", { peau: "f3cfa6", sourcils: "6b4423", cheveux: "court", cheveuxCouleur: "a8733d", haut: "dfe8f5", bas: "3a3d48", chaussures: "3a2a1e",
    pieces: [["col", "ffffff"], ["boutons"], ["pocheStylos"], ["crayonOreille"], ["ceinture", "3a2a1e"]] }),
  fixe("Pilote de drone", "commun", { peau: "c98d5c", bouche: "malin", regard: "fronce", cheveux: "court", haut: "7a4a2a", bas: "39402f", chaussures: "2a2018",
    pieces: [["colFourrure"], ["zip"], ["ecusson"], ["lunettesFPV"], ["radiocommande"], ["drone"]] }),
  fixe("Éco-concepteur", "commun", { peau: "6b4229", bouche: "sourire", sourcils: "0e0a08", cheveux: "boucles", cheveuxCouleur: "15100c", haut: "3f7a4a", bas: "c2a878", chaussures: "5a3e26",
    pieces: [["zip"], ["feuille"], ["carnet"], ["eolienne"]] }),
  fixe("Technicien de maintenance", "commun", { peau: "e5b48a", sourcils: "3a2a1e", cheveux: "court", cheveuxCouleur: "3a2a1e", haut: "4b5363", bas: "2f3b55", chaussures: "1d1d24", gants: "2a2d36",
    pieces: [["giletHV", "ff7a1a"], ["ceinture"], ["multimetre"], ["tablette"]] }),
  fixe("Technicienne énergie", "commun", { peau: "c98d5c", cils: true, bouche: "malin", regard: "leve", cheveux: "queue", cheveuxCouleur: "1a120c", chapeau: true, haut: "2f5fa8", bas: "2f5fa8", chaussures: "1d1d24", gants: "e8e1d0",
    pieces: [["giletHV", "d9f23a"], ["ceinture"], ["casqueChantier", "f4f4f4"], ["badge", "f5c518"], ["panneauSolaire"]] }, "Remplace l'Électricienne"),

  /* rares */
  fixe("Androïde", "rare", { metal: .25, graine: 51, skin(p) {
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partieP(n, "e9edf2", { t: 4, rivets: false }));
      ["brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.plaques(x, y + 9, w, 3, "3a3f4a", { t: 3, rivets: false }); p.finRect(x * HD, (y + 5) * HD + 1, w * HD, 3, "#4a505c"); } }));
      ["jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.plaques(x, y + 10, w, 2, "3a3f4a", { rivets: false }); p.finRect(x * HD, (y + 5) * HD + 1, w * HD, 3, "#4a505c"); } }));
      const [X, Y] = p.origine("torse", "avant"); p.finRect(X + 10, Y + 22, 12, 12, "#3a3f4a"); p.finRect(X + 11, Y + 23, 10, 10, "#10151c");
    }, visageHD(f) {
      f(3, 7, 34, 28, "#4a505c"); f(4, 8, 32, 26, "#10151c"); f(5, 9, 10, 2, "#2a3442"); f(5, 11, 4, 2, "#2a3442");
    }, lueurHD(f) {
      [[9, 0], [23, 0]].forEach(([x]) => { f(x, 18, 8, 2, "#39e6ff"); f(x - 1, 20, 2, 2, "#39e6ff"); f(x + 7, 20, 2, 2, "#39e6ff"); });
      f(13, 27, 14, 2, "#39e6ff"); f(12, 25, 2, 2, "#39e6ff"); f(26, 25, 2, 2, "#39e6ff");
    }, lueurSkin(p) { const [X, Y] = p.origine("torse", "avant"); p.finRect(X + 13, Y + 25, 6, 6, "#39e6ff"); }, pieces: [["androide"]] }),
  fixe("Astronaute", "rare", { peau: "e5b48a", regard: "leve", sourcils: "3a2a1e", cheveux: "court", cheveuxCouleur: "6b4423", chapeau: true, haut: "f4f4f2", bas: "f4f4f2", gants: "d8d8dc", chaussures: "9a9aa2",
    pieces: [["sacVie"], ["panneauTorse"], ["bandesBras", "f07b2a"], ["casqueSpatial"]] }),
  fixe("Chevalier d'engrenages", "rare", { metal: .35, graine: 11, skin(p) {
      const acier = "8d97a5", sombre = "4a505c", bleu = "2b4a8c", or = "d9a441", cuir = "5a3a22";
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partie(n, acier));
      // casque (couche extérieure de la tête)
      p.partie("chapeau", acier);
      { const F = (x, y, w, h, c) => p.finRect(x, y, w, h, "#" + c);
        const rivet = (x, y) => { F(x, y, 2, 2, "4a505c"); F(x, y, 1, 1, "e4e9ef"); };
        const roue = (cx, cy, R, n, o = {}) => { const ft = roueForme(R, n, Object.assign({ rayons: 0 }, o)), j = R - Math.max(1.2, R * .2), m = Math.max(1.2, R * .3);
          ft.forEach(([a, b, t, l]) => { const d = Math.hypot(a, b); let c = l > 0 ? "f6dc96" : l < 0 ? "6a4a14" : "d9a441";
            if (t === "moyeu") c = l > 0 ? "e4e9ef" : l < 0 ? "4a505c" : (a + b < 0 ? "c3cbd6" : "8d97a5");
            else if (!l && Math.abs(d - j) < .6) c = a + b < 0 ? "8a6420" : "f2d27a";
            else if (!l && Math.abs(d - m - .8) < .6) c = a + b < 0 ? "a8761f" : "f2d27a";
            else if (!l && t !== "dent") c = (a + b) < -d * .3 ? "e6b655" : (a + b) > d * .3 ? "c4902f" : "d9a441";
            F(cx + a, cy + b, 1, 1, c); }); };
        ["avant", "arriere", "gauche", "droite"].forEach((c) => { const [x, y] = p.faceEntiere("chapeau", c), X = x * HD, Y = y * HD;
          // rebord bas et joints de plaques
          F(X, Y + 37, 40, 3, "5f6773"); F(X, Y + 37, 40, 1, "c3cbd6");
          if (c === "avant") {
            // visière en T qui descend jusqu'en bas
            F(X + 4, Y + 12, 32, 1, "d9a441"); F(X + 4, Y + 19, 13, 1, "8a6420"); F(X + 23, Y + 19, 13, 1, "8a6420");
            F(X + 3, Y + 12, 1, 8, "d9a441"); F(X + 36, Y + 12, 1, 8, "8a6420");
            F(X + 16, Y + 19, 1, 21, "d9a441"); F(X + 23, Y + 19, 1, 21, "8a6420");
            F(X + 4, Y + 13, 32, 6, "0b0c0f"); F(X + 17, Y + 19, 6, 21, "0b0c0f");
            F(X + 4, Y + 18, 13, 1, "22252c"); F(X + 23, Y + 18, 13, 1, "22252c"); F(X + 17, Y + 38, 6, 2, "22252c");
            F(X + 9, Y + 15, 3, 1, "3a2a10"); F(X + 28, Y + 15, 3, 1, "3a2a10");
            [[3, 11], [36, 11]].forEach(([u, v]) => rivet(X + u, Y + v));
            // trous d'aération sur les joues
            for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { [[6, 24], [27, 24]].forEach(([u, v]) => { F(X + u + i * 3, Y + v + j * 3, 2, 2, "0b0c0f"); F(X + u + i * 3, Y + v + j * 3 + 2, 2, 1, "c3cbd6"); }); }
            // engrenage sur le front
          } else if (c === "arriere") {
            [12, 27].forEach((u) => { F(X + u, Y, 1, 37, "5f6773"); F(X + u + 1, Y, 1, 37, "c3cbd6"); });
          } else {
            F(X, Y + 22, 40, 1, "5f6773"); F(X, Y + 23, 40, 1, "c3cbd6");
            roue(X + 20, Y + 22, 7, 10, { axe: 1 });

          }
        });
        const [tx, ty] = p.faceEntiere("chapeau", "haut"), TX = tx * HD, TY = ty * HD;
        F(TX + 17, TY, 6, 40, "d9a441"); F(TX + 17, TY, 1, 40, "f2d27a"); F(TX + 22, TY, 1, 40, "8a6420"); for (let j = 4; j < 40; j += 9) rivet(TX + 19, TY + j);
      }
      { const F = (x, y, w, h, c) => p.finRect(x, y, w, h, "#" + c);
        const rivet = (x, y) => { F(x, y, 2, 2, "4a505c"); F(x, y, 1, 1, "e4e9ef"); };
        const roue = (cx, cy, R, n, o = {}) => { const ft = roueForme(R, n, Object.assign({ rayons: 0 }, o)), j = R - Math.max(1.2, R * .2), m = Math.max(1.2, R * .3);
          ft.forEach(([a, b, t, l]) => { const d = Math.hypot(a, b); let c = l > 0 ? "f6dc96" : l < 0 ? "6a4a14" : "d9a441";
            if (t === "moyeu") c = l > 0 ? "e4e9ef" : l < 0 ? "4a505c" : (a + b < 0 ? "c3cbd6" : "8d97a5");
            else if (!l && Math.abs(d - j) < .6) c = a + b < 0 ? "8a6420" : "f2d27a";
            else if (!l && Math.abs(d - m - .8) < .6) c = a + b < 0 ? "a8761f" : "f2d27a";
            else if (!l && t !== "dent") c = (a + b) < -d * .3 ? "e6b655" : (a + b) > d * .3 ? "c4902f" : "d9a441";
            F(cx + a, cy + b, 1, 1, c); }); };
        const maille = (X, Y, W, H) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) F(X + i, Y + j, 1, 1, ((i + (j % 2)) % 2) ? "6f7783" : (j % 2 ? "a9b2be" : "8d97a5")); };
        const lames = (X, Y, W, H, pas) => { for (let k = pas - 1; k < H; k += pas) { F(X, Y + k, W, 1, "5f6773"); F(X, Y + k + 1, W, 1, "c3cbd6"); } };
        // tabard bleu : bordure dorée, engrenage fin, frange
        [["veste", "avant"], ["veste", "arriere"]].forEach(([n, c]) => { const [x, y] = p.face(n, c), X = (x + 1) * HD, Y = y * HD;
          p.matiere(x + 1, y, 6, 12, bleu);
          F(X, Y, 24, 2, "d9a441"); F(X, Y, 24, 1, "f2d27a"); F(X, Y, 1, 48, "d9a441"); F(X + 23, Y, 1, 48, "8a6420");
          if (c === "avant") roue(X + 12, Y + 17, 7, 10, { axe: 1 });
          else roue(X + 12, Y + 17, 5, 8, { axe: .8 });
        });
        // ceinture sur le tabard
        { const [bx, by] = p.face("veste", "avant"), X = (bx + 1) * HD, Y = (by + 9) * HD; F(X, Y, 24, 3, "5a3a22"); F(X, Y, 24, 1, "7a5232"); F(X + 9, Y - 1, 6, 5, "d9a441"); F(X + 10, Y, 4, 3, "5a3a22"); }
        // bras : épaulière à lames, coudière, gantelet
        ["brasD", "brasG"].forEach((n) => { Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h !== 12) return; const X = x * HD, Y = y * HD, W = w * HD;
          lames(X, Y, W, 14, 5); rivet(X + W / 2 - 1, Y + 1);
          F(X, Y + 23, W, 4, "b6bfcc"); F(X, Y + 23, W, 1, "e4e9ef"); F(X, Y + 26, W, 1, "6f7783");
          p.matiere(x, y + 9, w, 3, sombre); F(X, Y + 36, W, 1, "8d97a5"); for (let i = 3; i < W; i += 4) F(X + i, Y + 40, 1, 8, "2e333c");
        }); });
        // jambes : genouillère à engrenage, solerets
        ["jambeD", "jambeG"].forEach((n) => { Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h], k) => { if (h !== 12) return; const X = x * HD, Y = y * HD, W = w * HD;
          F(X, Y + 16, W, 1, "e4e9ef"); F(X, Y + 22, W, 1, "6f7783");
          if (k === 0) roue(X + W / 2, Y + 19, 3, 8, { axe: .8, dent: 1.2 });
          p.matiere(x, y + 10, w, 2, sombre); F(X, Y + 43, W, 1, "6f7783");
        }); });
      }
    }, pieces: [["armesChevalier"]] }),
  fixe("Forgeron du futur", "rare", { peau: "c98d5c", sourcils: "2a1a10", regard: "fronce", bouche: "aucune", cheveux: "rase", haut: "2f2a2a", manches: "c98d5c", bas: "3a3330", chaussures: "2a2018", gants: "5a3a1e",
    pieces: [["barbe", "3a2414"], ["nez", "c98d5c"], ["lunettesFront"], ["tablier"], ["marteauRougeoyant"]] }),
  fixe("Hackeuse", "rare", { peau: "f3cfa6", cils: true, bouche: "malin", regard: "fronce", sourcils: "c83f9a", cheveux: "court", cheveuxCouleur: "ff5fc8", chapeau: true, haut: "1b1d26", bas: "1d1f2a", chaussures: "2fd39a", semelles: "0d3b24",
    pieces: [["capucheRelevee", "1b1d26"], ["ordiHack"]] }),
  fixe("Ingénieur bionique", "rare", { peau: "e5b48a", sourcils: "9aa0a8", regard: "leve", cheveux: "court", cheveuxCouleur: "bfc3c9", haut: "f4f4f4", manches: "f4f4f4", bas: "2a3550", chaussures: "1d1d24",
    pieces: [["blouse"], ["oeilCyber"], ["brasBionique", "G", "39e6ff"]] }),

  /* épiques */
  fixe("Cyborg", "epique", { peau: "c98d5c", regard: "fronce", bouche: "serre", sourcils: "1a1008", haut: "2a2d36", bas: "2a2d36", chaussures: "17151c",
    visageHD(f, ton, defaut) {
      defaut();
      f(20, 0, 20, 40, "#8a909c"); f(20, 0, 2, 40, "#5a606a");
      for (let y = 4; y < 40; y += 9) { f(22, y, 18, 1, "#6a707c"); f(22, y + 1, 18, 1, "#a8aeb8"); }
      [[24, 3], [36, 3], [24, 34], [36, 34]].forEach(([x, y]) => { f(x, y, 2, 2, "#5a606a"); f(x, y, 1, 1, "#d0d4da"); });
      f(23, 15, 12, 10, "#3a3f4a"); f(24, 16, 10, 8, "#1a1a1f");
      f(20, 32, 7, 2, "#1b1420");
    },
    lueurHD(f) { f(26, 17, 6, 6, "#ff3b3b"); f(27, 18, 2, 2, "#ffb0b0"); f(30, 23, 4, 1, "#ff3b3b"); },
    pieces: [["cyborg"], ["brasBionique", "D", "ff3b3b"]] }),
  fixe("Robot de combat", "epique", { metal: .5, graine: 41, skin(p) {
      const acier = "5a616e", sombre = "2f343d";
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partieP(n, acier, { t: 3 }));
      const [bx, by] = p.faceEntiere("torse", "avant"); p.danger(bx, by + 9, 8, 2); p.plaques(bx + 2, by + 1, 4, 5, sombre, { t: 5 });
      const [X, Y] = p.origine("torse", "avant"); p.finRect(X + 12, Y + 8, 8, 8, "#141418"); for (let k = 0; k < 4; k++) p.finRect(X + 9 + k * 4, Y + 18, 2, 3, "#141418");
      ["jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.danger(x, y + 3, w, 2); p.plaques(x, y + 9, w, 3, sombre, { t: 3 }); } }));
      ["brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.finRect(x * HD, (y + 3) * HD, w * HD, 3, "#2a2e37"); p.finRect(x * HD, (y + 7) * HD, w * HD, 3, "#2a2e37"); } }));
      const [hx, hy] = p.faceEntiere("tete", "haut"); p.danger(hx + 1, hy + 4, 8, 2);
      const f = faces(...PATRONS.mancheD), g = faces(...PATRONS.mancheG);
      [f, g].forEach((m) => [m.haut, m.gauche, m.droite, m.avant, m.arriere].forEach(([x, y, w, h], k) => p.plaques(x, y, w, k ? Math.min(h, 3) : h, sombre, { t: 2 })));
    }, visageHD(f) {
      f(0, 8, 40, 14, "#141418"); for (let y = 10; y < 20; y += 2) f(2, y, 36, 1, "#24262c");
      f(4, 13, 32, 4, "#5a0f12");
      for (let x = 6; x < 34; x += 6) f(x, 27, 3, 6, "#141418");
    }, lueurHD(f) { f(4, 14, 32, 2, "#ff2a2a"); f(4, 13, 32, 1, "#ff8080"); },
    lueurSkin(p) { const [X, Y] = p.origine("torse", "avant"); p.finRect(X + 14, Y + 10, 4, 4, "#ff2a2a"); }, pieces: [["robotCombat"]] }),
  fixe("Magicienne de l'électricité", "epique", { peau: "f3cfa6", cils: true, bouche: "malin", regard: "leve", sourcils: "8fb8d6", cheveux: "long", cheveuxCouleur: "bfe6ff", chapeau: true, haut: "4a2f9a", manches: "4a2f9a", robe: "4a2f9a", ourlet: "e0b84a", finitions: { ourlet: { metalness: .8, roughness: .3 } },
    pieces: [["chapeauMagicienne"], ["baton"]] }),
  fixe("Spécialiste plasma", "epique", { peau: "c98d5c", bouche: "serre", regard: "fronce", sourcils: "1a1210", cheveux: "court", cheveuxCouleur: "1a1210", haut: "2f333d", manches: "2f333d", bas: "2f333d", chaussures: "15161a", gants: "e0b84a", pieces: [["plasma"]] }),
  fixe("Ninja", "epique", { peau: "e5b48a", haut: "1b1e2b", bas: "1b1e2b", chaussures: "101018", gants: "1b1e2b", chapeau: true, iris: "3a2a1e", regard: "fronce", sourcils: "101018",
    visageHD(f, ton, defaut) {
      defaut();
      f(0, 0, 40, 12, "#1b1e2b"); f(0, 26, 40, 14, "#1b1e2b");
      for (let x = 0; x < 40; x += 5) { f(x, 30, 3, 1, "#262a3a"); f(x + 2, 35, 3, 1, "#262a3a"); }
      f(0, 25, 40, 1, "#2a2e40");
    }, pieces: [["ninja"]] }),

  /* légendaires */
  fixe("Dragon mécanique", "legendaire", { metal: .3, graine: 23, skin(p) {
      const noir = "1f1c27", sombre = "141219", vio = "7a3cff";
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partie(n, noir, { ecailles: true }));
      const F = (x, y, w, h, c) => p.finRect(x, y, w, h, "#" + c);
      // visage dans l'ombre du casque
      { const [x, y] = p.faceEntiere("tete", "avant"); F(x * HD + 4, y * HD + 8, 32, 22, sombre); }
      // plastron : plaques en V et liseré violet
      { const [x, y] = p.faceEntiere("torse", "avant"), X = x * HD, Y = y * HD;
        for (let k = 0; k < 4; k++) { F(X + 2 + k * 3, Y + 4 + k * 5, 28 - k * 6, 1, "3a3448"); F(X + 2 + k * 3, Y + 5 + k * 5, 28 - k * 6, 1, "0e0c12"); }
        F(X, Y + 36, 32, 4, "2a2235"); F(X + 13, Y + 36, 6, 4, "9a6cff"); }
      ["brasD", "brasG", "jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h !== 12) return; const X = x * HD, Y = y * HD, W = w * HD;
        F(X, Y + (n.startsWith("bras") ? 34 : 38), W, 2, "3a3448"); F(X, Y + 18, W, 1, "3a3448"); F(X, Y + 19, W, 1, "0e0c12"); }));
    }, visageHD(f) {},
    lueurHD(f) { f(8, 20, 8, 3, "#b07cff"); f(24, 20, 8, 3, "#b07cff"); f(10, 21, 3, 1, "#f0e0ff"); f(27, 21, 3, 1, "#f0e0ff"); },
    lueurSkin(p) {
      const [x, y] = p.faceEntiere("torse", "avant"), X = x * HD, Y = y * HD;
      for (let k = 0; k < 9; k++) p.finRect(X + 15 + (k % 3 === 1 ? 1 : 0) - (k % 3 === 2 ? 1 : 0), Y + 10 + k * 2, 2, 2, "#9a5cff");
      ["brasD", "brasG", "jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h], i) => { if (h === 12 && i % 2) p.finRect(x * HD + 2, y * HD + 26, w * HD - 4, 1, "#7a3cff"); }));
    }, pieces: [["chevalierDragon"]] }),
  fixe("IA souveraine", "legendaire", { sansJambes: true, metal: .2, graine: 61, skin(p) {
      ["torse", "brasD", "brasG"].forEach((n) => p.partieP(n, "cfe6ff", { t: 4, rivets: false }));
      p.partieP("tete", "1a2436", { t: 5, rivets: false });
      ["brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) p.plaques(x, y + 9, w, 3, "7ff6ff", { rivets: false }); }));
      const [X, Y] = p.origine("torse", "avant"); p.finRect(X, Y, 32, 3, "#f5c518");
    }, visageHD(f) { f(2, 6, 36, 30, "#0c1320"); f(3, 7, 34, 2, "#1c2a40"); for (let y = 9; y < 35; y += 2) f(3, y, 34, 1, "#101a2a"); },
    lueurHD(f) {
      // « IA » en lettres fines, comme un logo sur l'écran du visage
      const c = "#7ff6ff";
      f(11, 13, 6, 2, c); f(13, 15, 2, 10, c); f(11, 25, 6, 2, c);
      for (let k = 0; k < 14; k++) { const y = 13 + k, d = Math.round(k * .36); f(26 - d - 1, y, 2, 1, c); f(26 + d, y, 2, 1, c); }
      f(23, 22, 7, 2, c);
      f(4, 4, 3, 3, "#f5c518"); f(33, 4, 3, 3, "#f5c518"); },
    lueurSkin(p) {
      const rnd = alea0(9);
      ["torse", "brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { for (let k = 0; k < w * h / 10; k++) { const X = (x + Math.floor(rnd() * w)) * HD, Y = (y + Math.floor(rnd() * h)) * HD, L = 4 + Math.floor(rnd() * 12); if (rnd() < .5) p.finRect(X, Y, Math.min(L, (x + w) * HD - X), 1, "#39b6ff"); else p.finRect(X, Y, 1, Math.min(L, (y + h) * HD - Y), "#39b6ff"); } }));
    }, pieces: [["iaSouveraine"]] }),
  fixe("Phénix à réacteurs", "legendaire", { metal: .5, graine: 71, peau: "e5b48a", regard: "fronce", sourcils: "3a2414", bouche: "serre", skin(p) {
      const rouge = "c42a1f", or = "f5b74a";
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partieP(n, rouge, { t: 3 }));
      // casque cubique fermé : coque rouge, grande visière noire brillante qui fait le tour de l'avant
      p.partie("tete", "c42a1f");
      { const F = (x, y, w, h, c) => p.finRect(x, y, w, h, "#" + c);
        ["avant", "gauche", "droite", "arriere", "haut"].forEach((c) => { const [x, y] = p.faceEntiere("tete", c), X = x * HD, Y = y * HD;
          if (c === "haut") { F(X + 18, Y, 4, 40, "f2b02e"); return; }
          F(X, Y + 36, 40, 4, "f2b02e"); F(X, Y + 36, 40, 1, "ffd27a");
          if (c === "avant") {
            // visière en écusson : bord haut droit, côtés qui se resserrent vers le menton
            for (let j = 9; j < 31; j++) { const ins = Math.max(0, j - 19) * .9; F(X + 3 + ins, Y + j, 34 - 2 * ins, 1, "0a0a0e"); }
            F(X + 3, Y + 8, 34, 1, "f2b02e");
            for (let k = 0; k < 8; k++) { F(X + 8 + k, Y + 11 + k, 2, 1, "4a4a5c"); F(X + 12 + k, Y + 11 + k, 1, 1, "2e2e3a"); }
          } else if (c !== "arriere") {
            const avant = c === "gauche" ? 0 : 40 - 8;
            F(X + avant, Y + 9, 8, 10, "0a0a0e"); F(X + avant, Y + 8, 8, 1, "f2b02e");
            F(X + 6, Y + 22, 28, 1, "8a140c"); F(X + 6, Y + 23, 28, 1, "e04a2a");
          } else { F(X + 18, Y + 4, 4, 32, "a8200f"); }
        }); }
      // plumes en chevrons sur les bras et flammes qui montent des bottes
      ["brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) for (let k = 0; k < 4; k++) { const Y = (y + 2 + k * 2) * HD; for (let i = 0; i < w * HD; i++) p.fin(x * HD + i, Y + Math.abs(i - w * HD / 2) / 2, k % 2 ? "#f5b74a" : "#ff8a2a"); } }));
      ["jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.plaques(x, y + 10, w, 2, or, { rivets: false }); for (let i = 0; i < w * HD; i++) { const H = 6 + ((i * 7) % 11); p.finRect(x * HD + i, (y + 10) * HD - H, 1, H, i % 3 ? "#ff8a2a" : "#ffd23a"); } } }));
      const [bx, by] = p.faceEntiere("torse", "avant"); for (let k = 0; k < 4; k++) { p.rect(bx + k, by + 2 + k, 1, 1, or); p.rect(bx + 7 - k, by + 2 + k, 1, 1, or); }
    }, visageHD(f) {},
    pieces: [["phenix"]] }),
  fixe("Colosse de lave", "legendaire", { echelle: 1.14, graine: 61, lueurI: 1.1, skin(p) {
      const base = new THREE.Color("#3a302c"), c = new THREE.Color();
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n, k) => Object.entries(faces(...PATRONS[n])).forEach(([cote, [x, y, w, h]], m) =>
        rocheFace(x * HD, y * HD, w * HD, h * HD, 31 + k * 17 + m * 5, (X, Y, joint, lave, coeur, t) => {
          if (joint && lave && !(n === "tete" && cote === "avant")) p.fin(X, Y, coeur ? "#8a4a00" : "#5a1400");
          else { c.copy(base).multiplyScalar(joint ? t * .8 : t); p.fin(X, Y, "#" + c.getHexString()); }
        })));
      // noyau de magma sur la poitrine
      const [tx, ty] = p.faceEntiere("torse", "avant"); const cx = tx * HD + 16, cy = ty * HD + 18;
      for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j); if (d <= 6.5) p.fin(cx + i, cy + j, d < 2.5 ? "#8a5a00" : d < 4.5 ? "#7a3000" : "#5a1400"); }
    }, visageHD(f) { f(6, 15, 12, 6, "#140e0c"); f(22, 15, 12, 6, "#140e0c"); f(8, 17, 9, 3, "#6a2a00"); f(23, 17, 9, 3, "#6a2a00"); },
    lueurHD(f) { f(8, 17, 9, 3, "#ff9a00"); f(23, 17, 9, 3, "#ff9a00"); },
    lueurSkin(p) {
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n, k) => Object.entries(faces(...PATRONS[n])).forEach(([cote, [x, y, w, h]], m) =>
        rocheFace(x * HD, y * HD, w * HD, h * HD, 31 + k * 17 + m * 5, (X, Y, joint, lave, coeur) => { if (joint && lave && !(n === "tete" && cote === "avant")) p.fin(X, Y, coeur ? "#ffa000" : "#c42c00"); })));
      const [tx, ty] = p.faceEntiere("torse", "avant"); const cx = tx * HD + 16, cy = ty * HD + 18;
      for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j); if (d <= 6.5) p.fin(cx + i, cy + j, d < 2.5 ? "#ffa000" : d < 4.5 ? "#e86000" : "#b82a00"); }
    }, pieces: [["colosseLave"]] }),
  fixe("Roi", "legendaire", { peau: "e5b48a", regard: "fronce", bouche: "serre", sourcils: "6a4428", cheveux: "court", cheveuxCouleur: "8a5a30", haut: "7a1420", manches: "7a1420", bas: "2a1a30", chaussures: "1a1018", gants: "d9a441", iris: "3a5a8a",
    pieces: [["barbe", "8a5a30"], ["roi"]] }),

  /* holo */
  fixe("Gardien du Hangar", "holo", { metal: .3, graine: 91, skin(p) {
      ["tete", "torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => p.partieP(n, "aeb9d6", { t: 4 }));
      p.partieP("chapeau", "c3cde6", { t: 5, rivets: false });
      { const [X, Y] = p.origine("chapeau", "avant"); p.finRect(X + 5, Y + 15, 30, 5, "#1a2236"); p.finRect(X + 17, Y + 19, 6, 13, "#1a2236"); }
      ["torse", "brasD", "brasG", "jambeD", "jambeG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { if (h === 12) { p.finRect(x * HD + 3, y * HD + 3, w * HD - 6, 1, "#b9c6e6"); p.finRect(x * HD + 3, (y + h) * HD - 4, w * HD - 6, 1, "#b9c6e6"); } }));
      const [X, Y] = p.origine("torse", "avant");
      logoCases().forEach(([a, b]) => p.finRect(X + 16 + a * 3 - 1, Y + 34 - b * 3, 3, 3, "#6f8cff"));
    }, lueurSkin(p) {
      const [X, Y] = p.origine("chapeau", "avant"); p.finRect(X + 6, Y + 16, 28, 3, "#7ff6ff"); p.finRect(X + 18, Y + 19, 4, 12, "#7ff6ff");
      const [A, B] = p.origine("torse", "avant"); logoCases().forEach(([a, b]) => p.finRect(A + 16 + a * 3 - 1, B + 34 - b * 3, 3, 3, "#6f8cff"));
    }, visageHD(f) {}, pieces: [["gardien"]] }),
  fixe("Spectre quantique", "holo", { sansJambes: true, graine: 99, skin(p) {
      ["torse", "brasD", "brasG"].forEach((n) => p.partie(n, "b9a2ff"));
      p.partie("tete", "15102a");
      const rnd = alea0(5);
      ["torse", "brasD", "brasG"].forEach((n) => Object.values(faces(...PATRONS[n])).forEach(([x, y, w, h]) => { for (let k = 0; k < w * 2; k++) { const X = (x + rnd() * w) * HD, L = 6 + rnd() * 18; for (let j = 0; j < L; j++) p.fin(Math.floor(X + Math.sin(j / 3) * 2), Math.floor((y + h) * HD - j - 1), "#e3d8ff"); } }));
    }, visageHD(f) { f(0, 0, 40, 40, "#0b0716"); for (let y = 0; y < 40; y += 3) f(0, y, 40, 1, "#120b24"); },
    lueurHD(f) { f(8, 15, 8, 8, "#e8fbff"); f(24, 15, 8, 8, "#e8fbff"); f(10, 17, 4, 4, "#ffffff"); f(26, 17, 4, 4, "#ffffff"); },
    lueurI: 2.6, pieces: [["spectre"]] })
];

export function construire(spec) {
  const r = corps(spec);
  (spec.pieces || []).forEach(([n, ...a]) => PIECES[n](r, ...a));
  return r;
}

/* ---------- Studio : scène, lumières, socle ---------- */
const envs = new WeakMap();
function environnement(renderer) {
  if (!envs.has(renderer)) { const pm = new THREE.PMREMGenerator(renderer); envs.set(renderer, pm.fromScene(new RoomEnvironment(), .04).texture); pm.dispose(); }
  return envs.get(renderer);
}
export function studio(renderer) {
  const scene = new THREE.Scene();
  scene.environment = environnement(renderer); scene.environmentIntensity = .5;
  scene.add(new THREE.HemisphereLight(0xf4f2ff, 0x2a2438, 1.1));
  const cle = new THREE.DirectionalLight(0xfff6ea, 2.6); cle.position.set(3, 6, 5); scene.add(cle);
  cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); cle.shadow.bias = -.0006; cle.shadow.normalBias = .02;
  Object.assign(cle.shadow.camera, { left: -3, right: 3, top: 6, bottom: -1, near: 1, far: 20 });
  const rem = new THREE.DirectionalLight(0xdfe8ff, .7); rem.position.set(-4, 2, 3); scene.add(rem);
  const g = new THREE.DirectionalLight(0xff4fd8, .55); g.position.set(-5, 2, -3); scene.add(g);
  const d = new THREE.DirectionalLight(0x39e6ff, .55); d.position.set(5, 1, -3); scene.add(d);
  const socle = new THREE.Group();
  const disque = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, .12, 48), mat("1a1030", { roughness: .4 })); disque.position.y = -.06; disque.receiveShadow = true; socle.add(disque);
  const anneau = new THREE.Mesh(new THREE.TorusGeometry(1.55, .028, 8, 72), new THREE.MeshBasicMaterial({ color: 0xff4fd8 })); anneau.rotation.x = Math.PI / 2; socle.add(anneau);
  const ombre = new THREE.Mesh(new THREE.CircleGeometry(.75, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = .005; socle.add(ombre);
  scene.add(socle);
  let r = null, rarete = "commun";
  return {
    scene, socle,
    charger(spec, rar) {
      if (r) scene.remove(r.P);
      r = construire(spec); rarete = rar || "commun"; scene.add(r.P);
      r.P.traverse((o) => { if (o.isMesh && !(o.material && (o.material.transparent || o.material.blending === THREE.AdditiveBlending))) { o.castShadow = true; o.receiveShadow = true; } });
      anneau.material.color.set("#" + RARETES[rarete].c);
      r.P.position.y = r.flotte || 0;
      return r;
    },
    animer(t) {
      if (!r) return;
      if (rarete === "holo") anneau.material.color.setHSL((t * .1) % 1, .9, .62);
    },
    get rig() { return r; }
  };
}

/* ---------- Photos (bulle et carte) ---------- */
let rp = null;
export function photos(spec, rarete) {
  if (!rp) { rp = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); rp.outputColorSpace = THREE.SRGBColorSpace; rp.toneMapping = THREE.NeutralToneMapping; rp.toneMappingExposure = 1; rp.shadowMap.enabled = true; rp.shadowMap.type = THREE.PCFSoftShadowMap; }
  const st = studio(rp); const r = st.charger(spec, rarete);
  r.P.rotation.y = -.35; r.brasG.rotation.x = r.poseG || 0; r.brasD.rotation.x = r.poseD || 0;
  for (let i = 0; i < 200; i++) { const t = 2.4 + i / 60; r.anims.forEach((f) => f(t, 1 / 60)); st.animer(t); }
  r.P.position.x = 0;
  const ech = spec.echelle || 1, fl = r.flotte || 0;
  const cam = new THREE.PerspectiveCamera(22, 1, .1, 50);
  st.socle.visible = false; rp.setPixelRatio(1); rp.setSize(320, 320, false);
  const cy = 3.8 * ech + fl;
  cam.position.set(1.5, cy + .3, 7.2 * Math.max(1, ech * .98)); cam.lookAt(0, cy, 0);
  rp.render(st.scene, cam); const tete = rp.domElement.toDataURL("image/png");
  st.socle.visible = true; rp.setSize(360, 450, false);
  cam.aspect = 360 / 450; cam.fov = 26; cam.updateProjectionMatrix(); cam.position.set(2.3, 3.5, 13.2); cam.lookAt(0, 2.7, 0);
  rp.render(st.scene, cam); const pied = rp.domElement.toDataURL("image/png");
  return { tete, pied };
}

/* ---------- Vue 3D interactive ---------- */
export function vue(conteneur, o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  conteneur.appendChild(renderer.domElement);
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 50); cam.position.set(0, 3.4, o.distance || 13.2);
  const ctrl = new OrbitControls(cam, renderer.domElement);
  ctrl.target.set(0, 2.75, 0); ctrl.enablePan = false; ctrl.enableZoom = false; ctrl.minPolarAngle = 1.1; ctrl.maxPolarAngle = 1.8; ctrl.enableDamping = true;
  const st = studio(renderer);
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const POL = 1.5, plein = { y: 2.75, d: o.distance || 13.2 };
  let cadre = { y: plein.y, d: plein.d }, cible = cadre, teteC = plein, enTete = !!o.tete;
  if (o.axe) { ctrl.minPolarAngle = ctrl.maxPolarAngle = POL; }
  if (o.tete) {
    let x0 = 0, y0 = 0;
    renderer.domElement.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
    renderer.domElement.addEventListener("pointerup", (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) { enTete = !enTete; cible = enTete ? teteC : plein; if (o.bascule) o.bascule(enTete); } });
  }
  function placer(dt) {
    const k = dt == null ? 1 : Math.min(1, dt * 7);
    cadre = { y: cadre.y + (cible.y - cadre.y) * k, d: cadre.d + (cible.d - cadre.d) * k };
    const az = ctrl.getAzimuthalAngle(), pol = o.axe ? POL : ctrl.getPolarAngle();
    ctrl.target.set(0, cadre.y, 0);
    cam.position.set(Math.sin(pol) * Math.sin(az) * cadre.d, cadre.y + Math.cos(pol) * cadre.d, Math.sin(pol) * Math.cos(az) * cadre.d);
  }
  let t0 = performance.now(), prec = t0, visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(conteneur);
  function taille() { const w = conteneur.clientWidth, h = o.libre ? (conteneur.clientHeight || w) : w; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener("resize", taille); taille();
  if (o.libre && window.ResizeObserver) new ResizeObserver(taille).observe(conteneur);
  (function boucle() {
    requestAnimationFrame(boucle);
    if (!visible || document.hidden) { prec = performance.now(); return; }
    const now = performance.now(), t = (now - t0) / 1000, dt = Math.min(.05, (now - prec) / 1000); prec = now;
    const r = st.rig;
    if (r && !reduit) {
      const fl = r.flotte || 0;
      r.P.position.y = fl ? fl + Math.sin(t * 1.6) * .08 : Math.abs(Math.sin(t * 2)) * .05;
      r.P.rotation.y = Math.sin(t * .55) * .4;
      r.brasG.rotation.x = (r.poseG || 0) + Math.sin(t * 2) * (r.tientG ? .03 : r.poseG ? .08 : .3);
      r.brasD.rotation.x = (r.poseD || 0) - Math.sin(t * 2) * (r.tientD ? .03 : r.poseD ? .08 : .3);
      r.tete.rotation.z = Math.sin(t * 2) * .04;
      r.anims.forEach((f) => f(t, dt));
    } else if (r) { r.brasG.rotation.x = r.poseG || 0; r.brasD.rotation.x = r.poseD || 0; }
    st.animer(t);
    if (o.tete || o.axe) placer(dt);
    ctrl.update(); renderer.render(st.scene, cam);
  })();
  return { montrer(spec, rarete) {
    const r = st.charger(spec, rarete); r.brasG.rotation.x = r.poseG || 0; r.brasD.rotation.x = r.poseD || 0;
    const ech = spec.echelle || 1;
    teteC = { y: 3.5 * ech + (r.flotte || 0), d: 9 * Math.max(1, ech * .98) };
    if (enTete) { cible = teteC; cadre = { y: teteC.y, d: teteC.d }; placer(); }
  } };
}
