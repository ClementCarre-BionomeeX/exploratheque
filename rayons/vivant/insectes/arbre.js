// SPDX-License-Identifier: LGPL-3.0-or-later
// Les arbres de décision (clés de détermination) : la clé du livre, les clés fabriquées par l'enfant, et le dessin.
// Un nœud : { question, oui, non } ; une feuille : { animaux: [ids] } (clé de l'enfant) ou { groupe } (clé du livre).
import { svg, PHOTOS } from './insectes.js';

/** Transforme la clé de cle.json (nœuds nommés) en arbre d'objets */
export function arbreDuLivre(C, depuis = 'racine') {
  const fab = (nom) => {
    if (nom.startsWith('@')) return { groupe: nom.slice(1), id: nom };
    const n = C.cle[nom];
    return { id: nom, question: n.question, oui: fab(n.oui), non: fab(n.non) };
  };
  return fab(depuis);
}

/** Suit la clé pour un animal (réponses vraies) : renvoie la liste des nœuds traversés */
export function suivre(arbre, reponses) {
  const chemin = [arbre];
  let n = arbre;
  while (n.question) {
    const r = reponses[n.question];
    if (r !== true && r !== false) return { chemin, bloque: n };
    n = r ? n.oui : n.non;
    chemin.push(n);
  }
  return { chemin, feuille: n };
}

// ---------- La clé fabriquée par l'enfant ----------
export const feuille = (animaux) => ({ animaux: animaux.slice() });
export const estFeuille = (n) => !n.question;
export function feuilles(n) { return estFeuille(n) ? [n] : [...feuilles(n.oui), ...feuilles(n.non)]; }
export function nbQuestions(n) { return estFeuille(n) ? 0 : 1 + nbQuestions(n.oui) + nbQuestions(n.non); }
export function profondeur(n) { return estFeuille(n) ? 0 : 1 + Math.max(profondeur(n.oui), profondeur(n.non)); }
/** Le plus petit nombre de questions qu'il faut poser, au pire, pour reconnaître k animaux : 2^d ≥ k */
export function profondeurMin(k) { let d = 0; while (2 ** d < k) d++; return d; }

/**
 * Essaie de couper une feuille avec une question. Renvoie { ok, raison, oui, non }.
 * Règles : chaque animal doit avoir une réponse connue, et la question doit vraiment séparer (des oui ET des non).
 */
export function couper(C, f, q) {
  const inconnus = f.animaux.filter((a) => typeof C.animaux[a].r[q] !== 'boolean');
  if (inconnus.length) return { ok: false, raison: 'inconnu', inconnus };
  const oui = f.animaux.filter((a) => C.animaux[a].r[q]);
  const non = f.animaux.filter((a) => !C.animaux[a].r[q]);
  if (!oui.length || !non.length) return { ok: false, raison: oui.length ? 'tous-oui' : 'tous-non' };
  return { ok: true, oui, non };
}

/** La clé est finie quand chaque animal est seul dans sa feuille */
export function finie(n) { return feuilles(n).every((f) => f.animaux.length === 1); }

/** Vérifie toute une clé : chaque question sépare, chaque animal arrive dans sa feuille en suivant ses vraies réponses */
export function verifier(C, racine, animaux) {
  const pb = [];
  (function parcourir(n, ici) {
    if (estFeuille(n)) { if (ici.length !== 1) pb.push({ type: 'ensemble', animaux: ici }); return; }
    const oui = ici.filter((a) => C.animaux[a].r[n.question] === true);
    const non = ici.filter((a) => C.animaux[a].r[n.question] === false);
    if (!oui.length || !non.length) pb.push({ type: 'ne-separe-pas', question: n.question });
    parcourir(n.oui, oui); parcourir(n.non, non);
  })(racine, animaux);
  for (const a of animaux) {
    const s = suivre(racine, C.animaux[a].r);
    if (!s.feuille || !s.feuille.animaux || s.feuille.animaux.length !== 1 || s.feuille.animaux[0] !== a) pb.push({ type: 'mal-range', animal: a });
  }
  return pb;
}

// ---------- Dessin ----------
/**
 * Dessine un arbre dans un <svg>. options :
 *   etiquette(n) → texte d'un nœud-question ; feuilleTexte(n) → texte d'une feuille ; photos(n) → noms de photos
 *   chemin : Set de nœuds à surligner ; ici : nœud courant ; choisie : feuille choisie ; clic(n) : clic sur une feuille
 */
export function dessinerArbre(el, racine, o = {}) {
  const L = 150, H = 92, lf = o.largeurFeuille || 132;
  // placer : x des feuilles de gauche à droite, x d'un nœud = milieu de ses enfants
  let x = 0; let pmax = 0;
  (function placer(n, p) {
    n._p = p; pmax = Math.max(pmax, p);
    if (estFeuilleDessin(n)) { n._x = x++; return; }
    placer(n.oui, p + 1); placer(n.non, p + 1);
    n._x = (n.oui._x + n.non._x) / 2;
  })(racine, 0);
  const W = Math.max(x, 1) * L, Ht = (pmax + 1) * H + 30;
  el.setAttribute('viewBox', `0 0 ${W} ${Ht}`);
  el.style.width = `${Math.round(W * (o.zoom || (W < 900 ? Math.min(1.4, 640 / W) : 0.62)))}px`; // assez grand pour lire ; la boîte autour défile si besoin
  el.replaceChildren();
  const px = (n) => n._x * L + L / 2, py = (n) => n._p * H + 34;
  const chemin = o.chemin || new Set();
  const gB = svg('g'), gN = svg('g');
  (function dessiner(n) {
    if (estFeuilleDessin(n)) {
      const photos = o.photos ? o.photos(n) : [];
      const g = svg('g', { class: `feuille${chemin.has(n) ? ' chemin' : ''}${o.choisie === n ? ' choisie' : ''}${n.animaux && n.animaux.length > 1 ? ' plein' : ''}`, transform: `translate(${px(n)},${py(n)})` });
      const hp = photos.length ? 44 : 0;
      const lignes = decouper(o.feuilleTexte ? o.feuilleTexte(n) : '', 18);
      const h = hp + lignes.length * 14 + 14;
      g.append(svg('rect', { x: -lf / 2, y: -18, width: lf, height: h }));
      const nb = Math.min(photos.length, 3);
      photos.slice(0, 3).forEach((ph, i) => {
        const p = PHOTOS[ph]; if (!p) return;
        g.append(svg('image', { href: new URL(`./images/${p.fichier}`, import.meta.url).href, x: -nb * 21 + i * 42, y: -15, width: 40, height: 40, preserveAspectRatio: 'xMidYMid slice' }));
      });
      if (photos.length > 3) g.append(svg('text', { x: lf / 2 - 4, y: 4, 'text-anchor': 'end', texte: `+${photos.length - 3}` }));
      lignes.forEach((t, i) => g.append(svg('text', { x: 0, y: hp - 2 + i * 14, 'text-anchor': 'middle', texte: t })));
      g.append(svg('title', { texte: o.feuilleTexte ? o.feuilleTexte(n) : '' }));
      if (o.clic) g.addEventListener('click', () => o.clic(n));
      gN.append(g);
      return;
    }
    for (const [cote, enfant] of [['oui', n.oui], ['non', n.non]]) {
      const surligne = chemin.has(n) && chemin.has(enfant);
      gB.append(svg('path', { class: `branche${surligne ? ' chemin' : ''}`, d: `M${px(n)},${py(n)} C${px(n)},${py(n) + H * 0.5} ${px(enfant)},${py(enfant) - H * 0.5} ${px(enfant)},${py(enfant)}` }));
      gB.append(svg('text', { class: 'oui-non', x: (px(n) * 0.55 + px(enfant) * 0.45), y: py(n) + H * 0.42, 'text-anchor': 'middle', texte: cote }));
      dessiner(enfant);
    }
    const lignes = decouper(o.etiquette ? o.etiquette(n) : n.question, 19);
    const g = svg('g', { class: `noeud${chemin.has(n) ? ' chemin' : ''}${o.ici === n ? ' ici' : ''}`, transform: `translate(${px(n)},${py(n)})` });
    const h = lignes.length * 15 + 10;
    g.append(svg('rect', { x: -66, y: -h / 2, width: 132, height: h }));
    lignes.forEach((t, i) => g.append(svg('text', { x: 0, y: -h / 2 + 18 + i * 15, 'text-anchor': 'middle', texte: t })));
    gN.append(g);
  })(racine);
  el.append(gB, gN);
  // dans une boîte qui défile : amener le nœud courant (ou le haut de l'arbre) au milieu
  const boite = el.parentElement, cible = o.ici || racine;
  if (boite && boite.scrollWidth > boite.clientWidth) {
    const z = el.getBoundingClientRect().width / W;
    boite.scrollLeft = Math.max(0, px(cible) * z - boite.clientWidth / 2);
    boite.scrollTop = Math.max(0, py(cible) * z - boite.clientHeight / 3);
  }
}
const estFeuilleDessin = (n) => !n.question;

/** Coupe un texte en lignes d'au plus k caractères (sans couper les mots) */
export function decouper(t, k) {
  const mots = String(t).split(/\s+/).filter(Boolean); const l = []; let c = '';
  for (const m of mots) { if ((c + ' ' + m).trim().length > k && c) { l.push(c); c = m; } else c = (c + ' ' + m).trim(); }
  if (c) l.push(c);
  return l.length ? l : [''];
}

/** Étiquettes courtes des questions (pour le dessin) */
export const COURT = {
  pattes6: '6 pattes ?', pattes8: '8 pattes ?', pattes14: '14 pattes ?', elytres: 'ailes de devant dures (élytres) ?',
  unePaire: 'une seule paire d\'ailes ?', ecailles: 'ailes à écailles ?', bec: 'bec piqueur ?', sauteur: 'pattes sauteuses ?',
  taille: 'taille de guêpe ?', mandibules: 'mandibules en bois de cerf ?', lamelles: 'antennes à lamelles ?',
  museau: 'long museau ?', antennesLongues: 'antennes aussi longues que le corps ?', bombe: 'rond et bombé ?',
};
