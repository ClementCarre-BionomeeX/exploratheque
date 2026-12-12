// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits outils partagés par toutes les pages de L'Exploratheque.

/** Crée un élément HTML : el('div', {class: 'x', onclick: f}, 'texte', autreElement) */
export function el(balise, attributs = {}, ...enfants) {
  const n = document.createElement(balise);
  for (const [cle, val] of Object.entries(attributs || {})) {
    if (val === undefined || val === null || val === false) continue;
    if (cle.startsWith('on') && typeof val === 'function') n.addEventListener(cle.slice(2), val);
    else if (cle === 'html') n.innerHTML = val;
    else if (cle === 'style' && typeof val === 'object') {
      for (const [k, v] of Object.entries(val)) if (v !== null && v !== undefined) { if (k.startsWith('--')) n.style.setProperty(k, v); else n.style[k] = v; }
    }
    else if (val === true) n.setAttribute(cle, '');
    else n.setAttribute(cle, val);
  }
  for (const e of enfants.flat()) {
    if (e === null || e === undefined || e === false) continue;
    n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  }
  return n;
}

/** Plus grand diviseur commun (pour simplifier les fractions). Marche aussi avec des BigInt. */
export function pgcd(a, b) {
  a = a < 0 ? -a : a; b = b < 0 ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Fraction simplifiée {n, d} */
export function simplifier(n, d) {
  const g = pgcd(n, d) || 1;
  return { n: n / g, d: d / g };
}

/** Écrit un nombre à la française : 1 234,5 */
export function nombre(x, decimales = 0) {
  return Number(x).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: decimales });
}

/** Pourcentage lisible : « 2,8 % », « moins de 0,1 % » */
export function pourcent(p, decimales = 1) {
  if (p > 0 && p * 100 < Math.pow(10, -decimales)) return `moins de ${nombre(Math.pow(10, -decimales), decimales)} %`;
  return `${nombre(p * 100, decimales)} %`;
}

/** Fraction en HTML empilé (numérateur au-dessus du dénominateur), simplifiée par défaut */
export function fractionHTML(n, d, { simplifiee = true } = {}) {
  const f = simplifiee ? simplifier(n, d) : { n, d };
  if (f.d === 1 || f.d === 1n) return `<b>${f.n}</b>`;
  return `<span class="fraction"><span>${nombre(f.n)}</span><span>${nombre(f.d)}</span></span>`;
}

/** « 1 chance sur 36 » quand c'est parlant, sinon « 5 chances sur 36 » */
export function chancesSur(n, d) {
  const f = simplifier(n, d);
  return `${nombre(f.n)} chance${f.n > 1 ? 's' : ''} sur ${nombre(f.d)}`;
}

/** Hasard : entier entre 1 et faces */
export function de(faces) { return 1 + Math.floor(Math.random() * faces); }
/** Entier entre 0 et n-1 */
export function hasard(n) { return Math.floor(Math.random() * n); }
/** Élément au hasard d'un tableau */
export function auHasard(t) { return t[hasard(t.length)]; }
/** Mélange (Fisher-Yates), renvoie une copie */
export function melanger(t) {
  const c = t.slice();
  for (let i = c.length - 1; i > 0; i--) { const j = hasard(i + 1); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}

/** Hasard reproductible (même graine = mêmes tirages), utile pour rejouer */
export function hasardGraine(graine = 1) {
  let s = graine >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** Attendre (pour les animations) */
export const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/** Échappe du texte avant de le mettre dans du HTML */
export function echapper(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
