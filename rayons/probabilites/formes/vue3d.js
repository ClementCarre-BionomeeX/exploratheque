// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Petite vue 3D sur un canvas 2D (aucune bibliothèque) : on tourne le solide au doigt.
// =====================================================================
//  Les solides des dés sont convexes : il suffit de dessiner les faces tournées vers nous
//  (pas besoin de trier). Pour les polygones pliés autour d'un sommet (pas un solide fermé),
//  le mode « deuxFaces » trie les faces de la plus loin à la plus proche et dessine les deux côtés.
//
//  const vue = creerVue(zone, { titre })
//  vue.montrer(forme, { couleur, gris: Set(faces), etiquettes: [{ pos, normale, texte }], aretes: [[a, b]],
//                       deuxFaces, transparence, cadre: { centre, rayon }, auto, orientation, ombre, couleurFace(i) })
//  vue.surTourner = f(nombre de glissés)  (appelé à chaque glissé du doigt)
//  vue.orientation (matrice 3×3) ; vue.fixerOrientation(m) ; vue.animer(duree, f(t)) → Promise
//  vue.tournerDe(dx, dy) (comme un glissé du doigt) ; vue.etat() (pour les tests) ; vue.remettre() (comme au chargement)
// =====================================================================
import { el } from '../../../commun/outils.js';
import { sub, dot, cross, unit, centre, norme } from './polyedres.js';

// ---------- Matrices 3×3 (tableaux de 9 nombres, rangée par rangée) ----------
export const IDENTITE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export function mulM(a, b) {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
  return r;
}
export const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const appliquer = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
/** Remet une matrice bien « droite » (les petites erreurs s'accumulent quand on tourne longtemps) */
function redresser(m) {
  let x = unit([m[0], m[3], m[6]]), y = [m[1], m[4], m[7]];
  const z = unit(cross(x, y)); y = cross(z, x);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}

const LUMIERE = unit([-0.45, 0.65, 0.75]);
const DISTANCE = 7; // recul de l'œil (en rayons du solide) : une perspective douce

/** Couleur « #rrggbb » assombrie ou éclaircie (k entre 0 et ~1,2) */
function teinte(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.round(Math.min(255, x * k + (k > 1 ? (k - 1) * 120 : 0))));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export function creerVue(zone, { titre = 'Vue en 3D : fais glisser ton doigt pour tourner le solide' } = {}) {
  const canvas = el('canvas', { class: 'vue3d', role: 'img', 'aria-label': titre });
  const aide = el('div', { class: 'vue3d-aide' }, '👆 Fais glisser pour tourner');
  const boite = el('div', { class: 'vue3d-boite' }, canvas, aide);
  zone.append(boite);
  const ctx = canvas.getContext('2d');

  let forme = null, opts = {};
  const ORIENTATION_DEPART = mulM(rotX(-0.45), rotY(0.6));
  let orientation = ORIENTATION_DEPART.slice();
  let auto = true, dernierToucher = 0, animation = null, boucle = null, largeur = 300, hauteur = 240;
  let tours = 0; // nombre de glissés (pour les tests)

  function taille() {
    const r = boite.getBoundingClientRect();
    largeur = Math.max(120, r.width);
    hauteur = Math.max(120, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(largeur * dpr); canvas.height = Math.round(hauteur * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dessiner();
  }
  const ro = new ResizeObserver(taille);
  ro.observe(boite);

  // ---------- Toucher : glisser pour tourner ----------
  let glisse = null;
  canvas.addEventListener('pointerdown', (e) => {
    glisse = { x: e.clientX, y: e.clientY, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    dernierToucher = performance.now();
    aide.classList.add('cache');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    const dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
    glisse.x = e.clientX; glisse.y = e.clientY;
    tournerDe(dx, dy);
  });
  const fin = () => { if (glisse) { glisse = null; dernierToucher = performance.now(); } };
  canvas.addEventListener('pointerup', fin);
  canvas.addEventListener('pointercancel', fin);

  function tournerDe(dx, dy) {
    const k = 3.2 / Math.max(160, Math.min(largeur, hauteur));
    orientation = redresser(mulM(mulM(rotX(dy * k), rotY(dx * k)), orientation));
    tours++;
    dernierToucher = performance.now();
    if (api.surTourner) api.surTourner(tours);
    dessiner();
  }

  // ---------- Boucle d'animation (seulement si besoin) ----------
  function lancerBoucle() {
    if (boucle) return;
    let avant = performance.now();
    const pas = (t) => {
      boucle = null;
      if (!canvas.isConnected) return;
      const dt = Math.min(50, t - avant); avant = t;
      let encore = false;
      if (animation) {
        const u = Math.min(1, (t - animation.debut) / animation.duree);
        animation.f(u);
        if (u >= 1) { const a = animation; animation = null; a.fini(); encore = auto; } else encore = true;
      } else if (auto && !glisse && !document.hidden) {
        if (t - dernierToucher > 2500) orientation = redresser(mulM(rotY(dt * 0.00035), orientation));
        encore = true;
      }
      dessiner();
      if (encore) boucle = requestAnimationFrame(pas);
    };
    boucle = requestAnimationFrame(pas);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lancerBoucle(); });

  // ---------- Dessin ----------
  function dessiner() {
    ctx.clearRect(0, 0, largeur, hauteur);
    if (!forme) return;
    const pts = forme.sommets;
    const cadre = opts.cadre || forme.cadre;
    const c = cadre.centre, R = cadre.rayon;
    const echelle = 0.42 * Math.min(largeur, hauteur) / R;
    const cx = largeur / 2, cy = hauteur / 2 + (opts.decalageY || 0) * Math.min(largeur, hauteur);
    const vus = pts.map((p) => appliquer(orientation, sub(p, c)));
    const oeil = DISTANCE * R;
    const proj = vus.map(([x, y, z]) => { const k = oeil / (oeil - z); return [cx + x * echelle * k, cy - y * echelle * k]; });
    // ombre douce « sur la table »
    if (opts.ombre) { // juste sous le point le plus bas du dessin
      const xs = proj.map((q) => q[0]), bas = Math.max(...proj.map((q) => q[1]));
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      ctx.fillStyle = 'rgba(60, 40, 20, .16)';
      ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, bas + 4 - (opts.decalageY || 0) * Math.min(largeur, hauteur), (x1 - x0) * 0.55, Math.max(6, (x1 - x0) * 0.07), 0, 0, 2 * Math.PI); ctx.fill();
    }
    const couleur = opts.couleur || '#2f6db5';
    const liste = [];
    forme.faces.forEach((f, i) => {
      const q = f.map((j) => vus[j]);
      let n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0])));
      // pour un polygone « coincé » (3 premiers points alignés) on prend le centre
      if (!Number.isFinite(n[0])) n = [0, 0, 1];
      const g = centre(q);
      const versOeil = unit(sub([0, 0, oeil], g));
      let face = dot(n, versOeil);
      if (!opts.deuxFaces && face <= 1e-4) return;
      if (opts.deuxFaces && face < 0) { n = n.map((x) => -x); face = -face; }
      liste.push({ i, f, z: g[2], n });
    });
    if (opts.deuxFaces) liste.sort((a, b) => a.z - b.z);
    ctx.lineJoin = 'round';
    for (const { i, f, n } of liste) {
      const lum = 0.5 + 0.62 * Math.max(0, dot(n, LUMIERE));
      const base = opts.couleurFace ? opts.couleurFace(i) : (opts.gris && opts.gris.has(i) ? '#b9ad99' : couleur);
      ctx.beginPath();
      f.forEach((j, k) => (k ? ctx.lineTo(...proj[j]) : ctx.moveTo(...proj[j])));
      ctx.closePath();
      ctx.globalAlpha = opts.transparence || 1;
      ctx.fillStyle = teinte(base, lum);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(30, 20, 10, .55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    // arêtes mises en valeur (ex. l'arête du haut d'un dé long impair)
    for (const [a, b] of opts.aretes || []) {
      const za = vus[a][2], zb = vus[b][2];
      if (!opts.deuxFaces && za + zb < -0.2 * R) continue; // derrière
      ctx.strokeStyle = '#d07a00'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...proj[a]); ctx.lineTo(...proj[b]); ctx.stroke();
    }
    // nombres écrits sur les faces (ou le long d'une arête)
    for (const et of opts.etiquettes || []) {
      const p = appliquer(orientation, sub(et.pos, c));
      const n = appliquer(orientation, et.normale);
      const versOeil = unit(sub([0, 0, oeil], p));
      const face = dot(n, versOeil);
      const seuil = et.seuil ?? 0.28;
      if (face < seuil) continue;
      const k = oeil / (oeil - p[2]);
      const x = cx + p[0] * echelle * k, y = cy - p[1] * echelle * k;
      const t = Math.max(10, Math.min(30, (et.taille || 0.42) * echelle * k * (0.55 + 0.45 * face)));
      ctx.font = `800 ${t}px "Baloo 2", system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = Math.min(1, (face - seuil) * 4);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0, 0, 0, .35)'; ctx.strokeText(et.texte, x, y);
      ctx.fillStyle = et.couleur || '#fff'; ctx.fillText(et.texte, x, y);
      ctx.globalAlpha = 1;
    }
  }

  function cadreDe(f) {
    const c = centre(f.sommets);
    return { centre: c, rayon: Math.max(...f.sommets.map((p) => norme(sub(p, c)))) };
  }

  const api = {
    canvas,
    surTourner: null,
    montrer(f, o = {}) {
      forme = f; opts = o;
      if (!f.cadre) f.cadre = cadreDe(f);
      auto = o.auto !== undefined ? o.auto : true;
      if (o.orientation) orientation = o.orientation.slice();
      dessiner();
      if (auto) lancerBoucle();
    },
    /** Change seulement les réglages (couleur, étiquettes…) sans changer de forme */
    regler(o) { opts = { ...opts, ...o }; if (o.auto !== undefined) auto = o.auto; dessiner(); if (auto) lancerBoucle(); },
    get orientation() { return orientation.slice(); },
    fixerOrientation(m) { orientation = m.slice(); dessiner(); },
    tournerDe,
    animer(duree, f) {
      return new Promise((fini) => {
        if (animation) animation.fini();
        animation = { debut: performance.now(), duree, f, fini };
        lancerBoucle();
      });
    },
    redessiner: dessiner,
    /** Comme au chargement : orientation de départ, animation en cours abandonnée, rotation lente qui attend 2,5 s */
    remettre() { animation = null; orientation = ORIENTATION_DEPART.slice(); dernierToucher = performance.now(); dessiner(); },
    etat: () => ({ forme: forme && forme.id, tours, auto, faces: forme ? forme.faces.length : 0, orientation: orientation.slice() }),
  };
  return api;
}
