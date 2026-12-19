// SPDX-License-Identifier: LGPL-3.0-or-later
// Planche « Mesurer et modéliser » : les dessins partagés par les trois livres.
//   appli(zone)          une appli vide avec un titre et un corps qu'on remplit à chaque page
//   graphe(options)      un repère (axes en mots, graduations rondes, « Comment lire », phrase au toucher)
//   histoJetons(options) un histogramme qui se construit jeton par jeton (une mesure = un jeton)
//   figure(id, legende)  une image de Commons avec son crédit
//   virgule(x, d)        un nombre à la française
//   dessinAtome(id, t)   petit dessin d'un modèle d'atome (dalton, thomson, rutherford, bohr, nuage) ; sert aussi à la frise du rayon Atomes
import { hypothese } from '../../../commun/hypothese.js';
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { pasJoli, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import CREDITS from './images/credits.js';

const NS = 'http://www.w3.org/2000/svg';
/** Élément SVG : s('circle', {cx, cy, r}) ; texte: '…' pour un <text> */
export function s(nom, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}

export const virgule = (x, d = 2) => nombre(x, d);
/** « 0,64 » avec exactement d décimales (les zéros à droite comptent quand on parle de chiffres) */
export const fixe = (x, d = 2) => Number(x).toFixed(d).replace('.', ',');

export function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-sci' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() { clearInterval(this.minuteur); clearTimeout(this.attente); cancelAnimationFrame(this.anim); corps.replaceChildren(); },
  };
}

/** Une image de la planche, avec son crédit sous l'image (le zoom le reprend) */
export function figure(id, legende, { classe = '' } = {}) {
  const c = CREDITS[id];
  return el('figure', { class: `figure-sci ${classe}` },
    el('img', { src: `rayons/science/modeles/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Image : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

/** Graduations rondes entre min et max */
function traits(min, max, cibles = 5) {
  const pas = pasJoli(max - min, cibles, false);
  const t = [];
  for (let v = Math.ceil(min / pas - 1e-9) * pas; v <= max + 1e-9; v += pas) t.push(+v.toFixed(9));
  return t;
}

/**
 * Un repère : x: { min, max, titre, format }, y: { … }, aide: [étapes], titre.
 * Renvoie { boite, S, X, Y, couche, lire(html), effacer() }.
 */
export function graphe({ largeur = 560, hauteur = 320, x, y, aide = [], titreAide = 'Comment lire ce graphique', classe = '' }) {
  const g = 58, d = 14, h = 16, b = 46; // marges : gauche, droite, haut, bas
  const X = (v) => g + ((v - x.min) / (x.max - x.min)) * (largeur - g - d);
  const Y = (v) => hauteur - b - ((v - y.min) / (y.max - y.min)) * (hauteur - b - h);
  const S = s('svg', { class: `graphe-sci ${classe}`, viewBox: `0 0 ${largeur} ${hauteur}`, role: 'img', 'aria-label': `graphique : ${y.titre} selon ${x.titre}` });
  const fx = x.format || ((v) => nombre(v, 2)), fy = y.format || ((v) => nombre(v, 2));
  const fond = s('g', { class: 'axes-sci' });
  for (const v of traits(y.min, y.max, y.cibles || 5)) {
    fond.append(s('line', { x1: g, x2: largeur - d, y1: Y(v), y2: Y(v), class: v === y.min ? 'axe' : 'grille' }),
      s('text', { x: g - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 'grad', texte: fy(v) }));
  }
  for (const v of traits(x.min, x.max, x.cibles || 6)) {
    fond.append(s('line', { x1: X(v), x2: X(v), y1: hauteur - b, y2: hauteur - b + 5, class: 'axe' }),
      s('text', { x: X(v), y: hauteur - b + 18, 'text-anchor': 'middle', class: 'grad', texte: fx(v) }));
  }
  fond.append(s('line', { x1: g, x2: g, y1: h - 4, y2: hauteur - b, class: 'axe' }),
    s('text', { x: (g + largeur - d) / 2, y: hauteur - 8, 'text-anchor': 'middle', class: 'titre-axe', texte: `${x.titre} →` }),
    ...(y.titre.trim() ? [s('text', { x: 13, y: (h + hauteur - b) / 2, transform: `rotate(-90 13 ${(h + hauteur - b) / 2})`, 'text-anchor': 'middle', class: 'titre-axe', texte: `${y.titre} →` })] : []));
  const couche = s('g');
  S.append(fond, couche);
  const phrase = phraseLecture();
  const boite = el('div', { class: 'boite-graphe-sci' }, S, phrase, aide.length ? aideLecture(aide, { titre: titreAide }) : null);
  return {
    boite, S, X, Y, couche, phrase,
    lire(html) { phrase.innerHTML = html; },
    effacer() { couche.replaceChildren(); },
    dedans: (vx, vy) => vx >= x.min && vx <= x.max && vy >= y.min && vy <= y.max,
  };
}

/**
 * Histogramme « jeton par jeton » : chaque valeur ajoutée fait tomber un jeton dans sa colonne.
 * min, max, pas : les colonnes vont de min à max par pas ; une valeur plus petite (ou plus grande) va dans
 * la première (ou la dernière) colonne, marquée « moins de » (« plus de ») : rien n'est caché.
 */
export function histoJetons({ min, max, pas, titreX, unite = '', format = (v) => nombre(v, 2), nom = 'mesure', noms = 'mesures', aide = [], largeur = 560, hauteur = 280, repere = null }) {
  const n = Math.round((max - min) / pas);
  const comptes = new Array(n).fill(0);
  const valeurs = [];
  const g = 46, d = 10, h = 34, b = 52; // h : place en haut pour les étiquettes des traits
  const lc = (largeur - g - d) / n;
  const S = s('svg', { class: 'graphe-sci histo-sci', viewBox: `0 0 ${largeur} ${hauteur}`, role: 'img', 'aria-label': `histogramme : combien de ${noms} dans chaque case` });
  const phrase = phraseLecture();
  let choisie = null;
  const colonne = (v) => Math.max(0, Math.min(n - 1, Math.floor((v - min) / pas + 1e-9)));
  const bornes = (k) => {
    const a = min + k * pas, z = a + pas;
    if (k === 0 && valeurs.some((v) => v < min)) return `moins de ${format(z)} ${unite} (cette colonne garde aussi les plus petites)`;
    if (k === n - 1 && valeurs.some((v) => v >= max)) return `${format(a)} ${unite} ou plus`;
    return `entre ${format(a)} et ${format(z)} ${unite}`;
  };
  const lire = (k) => {
    choisie = k;
    const c = comptes[k];
    phrase.innerHTML = `Cette colonne : <b>${c} ${c > 1 ? noms : nom}</b> sur ${valeurs.length}, ${bornes(k)}.`;
    dessiner();
  };
  let marques = [];
  function dessiner(tombe = -1) {
    S.replaceChildren();
    const maxC = Math.max(6, Math.ceil(Math.max(...comptes) * 1.1));
    const fente = (hauteur - b - h) / maxC; // hauteur d'une place dans une pile
    const r = Math.max(1.5, Math.min(lc * 0.45, fente / 2 - 0.3));
    const Yc = (j) => hauteur - b - fente * (j + 0.5);
    // axe vertical : combien de jetons
    const pasG = pasJoli(maxC, 4, true);
    for (let v = 0; v <= maxC; v += pasG) {
      const yy = hauteur - b - v * fente;
      S.append(s('line', { x1: g, x2: largeur - d, y1: yy, y2: yy, class: v ? 'grille' : 'axe' }), s('text', { x: g - 6, y: yy + 4, 'text-anchor': 'end', class: 'grad', texte: v }));
    }
    S.append(s('text', { x: 12, y: (h + hauteur - b) / 2, transform: `rotate(-90 12 ${(h + hauteur - b) / 2})`, 'text-anchor': 'middle', class: 'titre-axe', texte: `combien de ${noms} →` }));
    // graduations du bas : un pas « rond » (assez large pour lire), aux bords des colonnes
    const saut = [1, 2, 4, 5, 10, 20, 25, 50].find((k) => k * lc >= 34) || 50;
    for (let k = 0; k <= n; k++) {
      const xx = g + k * lc, v = min + k * pas;
      const rond = Math.abs(Math.round(v / (saut * pas)) * saut * pas - v) < pas / 100;
      S.append(s('line', { x1: xx, x2: xx, y1: hauteur - b, y2: hauteur - b + (rond ? 6 : 3), class: 'axe' }));
      if (rond) S.append(s('text', { x: xx, y: hauteur - b + 18, 'text-anchor': 'middle', class: 'grad', texte: format(v) }));
    }
    S.append(s('text', { x: (g + largeur - d) / 2, y: hauteur - 10, 'text-anchor': 'middle', class: 'titre-axe', texte: `${titreX} →` }));
    // les colonnes
    for (let k = 0; k < n; k++) {
      const xx = g + k * lc;
      const col = s('g', { class: `col-sci${choisie === k ? ' choisie' : ''}`, 'data-k': k, onclick: () => lire(k) });
      col.append(s('rect', { x: xx, y: h, width: lc, height: hauteur - b - h, class: 'zone-toucher' }));
      for (let j = 0; j < comptes[k]; j++) {
        const c = s('circle', { cx: xx + lc / 2, cy: Yc(j), r, class: 'jeton-sci' });
        if (k === tombe && j === comptes[k] - 1) c.classList.add('tombe-sci');
        col.append(c);
      }
      S.append(col);
    }
    for (const m of marques) {
      const xx = g + ((m.v - min) / pas) * lc;
      S.append(s('line', { x1: xx, x2: xx, y1: 16 + (m.ligne || 0) * 14, y2: hauteur - b, class: `marque-sci ${m.classe || ''}` }), s('text', { x: Math.min(largeur - 60, Math.max(g + 30, xx)), y: 12 + (m.ligne || 0) * 14, 'text-anchor': 'middle', class: `etiquette-sci ${m.classe || ''}`, texte: m.texte }));
    }
  }
  dessiner();
  const boite = el('div', { class: 'boite-graphe-sci' }, S, phrase, aide.length ? aideLecture(aide) : null);
  return {
    boite, S, phrase, comptes, valeurs,
    ajouter(v) { valeurs.push(v); const k = colonne(v); comptes[k]++; dessiner(k); if (choisie !== null) lire(choisie); return k; },
    tout(vs) { for (const v of vs) { valeurs.push(v); comptes[colonne(v)]++; } dessiner(); },
    vider() { valeurs.length = 0; comptes.fill(0); choisie = null; phrase.innerHTML = ''; dessiner(); },
    marquer(liste) { marques = liste; dessiner(); },
    lire,
  };
}

/** Un petit choix « pari » : des gros boutons ; quand(valeur) est appelé une fois */
/**
 * Un pari avant de voir. Sans `hyp` : boutons verrouillés au premier clic (ancien comportement).
 * Avec `hyp = { livre, id, reponse, pourquoi, rappel, comparer, expliquer, … }` : le composant « 🔬 Mon hypothèse »
 * (commun/hypothese.js) — « parce que », verrou, puis `quand(choix)` montre le résultat (peut renvoyer une promesse),
 * puis la comparaison sans juger.
 */
export function pari(question, choix, quand, hyp = null) {
  if (hyp && hyp.livre) {
    const h = hypothese({ memoire: false, rejouer: false, ...hyp, question, choix,
      reveler: (v, x) => { const suite = h.el.nextElementSibling; if (suite && suite.scrollIntoView) suite.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return quand(v, x); } });
    h.el.classList.add('boite-pari-sci');
    h.el.hypothese = h;
    return h.el;
  }
  const boutons = choix.map((c) => el('button', { class: 'pari-sci', 'data-pari': c.v, onclick: () => { for (const b of boutons) { b.disabled = true; b.setAttribute('aria-pressed', String(b === boutons[choix.indexOf(c)])); } quand(c.v); } }, c.t));
  return el('div', { class: 'boite-pari-sci' }, el('div', { class: 'q-sci' }, '🤔 ', question), el('div', { class: 'rangee' }, ...boutons));
}

/** Petit dessin d'un modèle d'atome (SVG) */
export function dessinAtome(id, taille = 120) {
  const S = s('svg', { class: 'atome-mini', viewBox: '-60 -60 120 120', width: taille, height: taille, role: 'img', 'aria-label': `dessin du modèle de ${id}` });
  if (id === 'dalton') S.append(s('circle', { r: 40, class: 'boule-dalton' }), s('circle', { r: 40, cx: -10, cy: -12, class: 'reflet' }));
  if (id === 'thomson') { S.append(s('circle', { r: 46, class: 'pate-thomson' })); [[-20, -18], [15, -25], [25, 8], [-5, 5], [-28, 18], [8, 30]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 5, class: 'electron' }))); }
  if (id === 'rutherford') { S.append(s('circle', { r: 46, class: 'vide-atome' }), s('circle', { r: 3, class: 'noyau' })); [[-30, -20], [25, -28], [34, 20], [-18, 32]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 4, class: 'electron' }))); }
  if (id === 'bohr') { for (const r of [18, 34, 50]) S.append(s('circle', { r, class: 'orbite' })); S.append(s('circle', { r: 6, class: 'noyau' })); [[18, 0], [-18, 0], [0, 34], [0, -34], [34, 0], [-24, 24]].forEach(([x, y]) => S.append(s('circle', { cx: x, cy: y, r: 4, class: 'electron' }))); }
  if (id === 'nuage') { const a = hasardGraine(3); for (let i = 0; i < 260; i++) { const p = pointNuage(a); S.append(s('circle', { cx: p.x * 14, cy: p.y * 14, r: 1.3, class: 'point-nuage' })); } S.append(s('circle', { r: 3, class: 'noyau' })); }
  return S;
}
/** Un point « où on trouve l'électron » de l'hydrogène (le plus bas barreau), vu à plat. Distances en rayons de Bohr. */
export function pointNuage(a) {
  const r = -(Math.log(Math.max(a(), 1e-9)) + Math.log(Math.max(a(), 1e-9)) + Math.log(Math.max(a(), 1e-9))) / 2;
  const cost = 2 * a() - 1, phi = 2 * Math.PI * a(), sint = Math.sqrt(1 - cost * cost);
  return { x: r * sint * Math.cos(phi), y: r * sint * Math.sin(phi) };
}
