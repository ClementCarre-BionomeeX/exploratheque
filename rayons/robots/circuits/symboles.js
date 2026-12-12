// SPDX-License-Identifier: LGPL-3.0-or-later
// Les symboles électroniques du rayon Robots (normes européennes : la résistance est un rectangle).
// Module partagé par les trois planches : n'importe quel livre peut l'importer.
//
//   symbole(nom, options)    → texte SVG (un <g>) dessiné de (0,0) à (L,0) : une patte à chaque bout, sur l'axe horizontal.
//                              On le place avec transform="translate(x,y) rotate(a)" dans son propre dessin.
//   svgSymbole(nom, options) → un <svg> autonome (texte) avec un peu de marge autour, prêt à mettre dans une page.
//   dessin(nom, options)     → la même pièce en « vue dessin » (à quoi elle ressemble pour de vrai, en simplifié).
//   NOMS                     → la liste des symboles connus, avec leur nom en français.
//
// Options : L (longueur, 60 par défaut), allume (0 à 1 : lampe, LED, buzzer, moteur qui tourne),
//           ferme (interrupteur : true / false ; inverseur : 'haut' / 'bas'), couleur (LED : 'rouge', 'verte'…),
//           grillee (LED ou lampe grillée), valeur (texte écrit sous la pièce, ex. « 220 Ω »), anneaux (résistance en vue dessin).
// Tous les traits utilisent currentColor : le symbole prend la couleur du texte qui l'entoure.
// Rien ici ne touche au document : on peut l'importer dans Node (tests).

export const NOMS = {
  fil: 'fil',
  pile: 'pile',
  resistance: 'résistance',
  lampe: 'lampe',
  led: 'LED',
  diode: 'diode',
  interrupteur: 'interrupteur',
  inverseur: 'inverseur',
  poussoir: 'bouton-poussoir',
  moteur: 'moteur',
  buzzer: 'buzzer',
  condensateur: 'condensateur',
  potentiometre: 'potentiomètre',
  photoresistance: 'photorésistance',
  amperemetre: 'ampèremètre',
  voltmetre: 'voltmètre',
  fusible: 'fusible',
};

/** Couleurs de LED : nom → couleur d'affichage */
export const COULEURS_LED = { rouge: '#e0262b', orange: '#ff8a1c', jaune: '#f2c40f', verte: '#1fae3e', bleue: '#2f6bff', blanche: '#f4f4ff' };

const f = (x) => +Number(x).toFixed(2);
const trait = (x1, y1, x2, y2, extra = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"${extra}/>`;
const pattes = (L, a, b) => trait(0, 0, a, 0) + trait(b, 0, L, 0);
const etiquette = (L, t, y = 24) => (t ? `<text x="${f(L / 2)}" y="${y}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" stroke="none">${t}</text>` : '');
const fleche = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = 5;
  const g = (d) => `${f(x2 - p * Math.cos(a + d))},${f(y2 - p * Math.sin(a + d))}`;
  return trait(x1, y1, x2, y2, ' stroke-width="1.6"') + `<polygon points="${f(x2)},${f(y2)} ${g(0.5)} ${g(-0.5)}" fill="currentColor"/>`;
};
// + et − dessinés en traits (et pas en lettres) : ils restent lisibles quand la pièce est tournée
const plus = (x, y, c) => `<path d="M${f(x - 4)},${f(y)} h8 M${f(x)},${f(y - 4)} v8" stroke="${c}" stroke-width="2.2" fill="none"/>`;
const moins = (x, y, c) => `<path d="M${f(x - 4)},${f(y)} h8" stroke="${c}" stroke-width="2.2" fill="none"/>`;
const lueur = (cx, cy, r, couleur, k) => (k > 0.02 ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${couleur}" opacity="${f(Math.min(0.85, 0.15 + 0.7 * k))}" stroke="none" class="lueur"/>` : '');

/** Le symbole (vue schéma), en texte SVG */
export function symbole(nom, o = {}) {
  const L = o.L || 60, m = L / 2;
  let c = '';
  switch (nom) {
    case 'fil': c = trait(0, 0, L, 0); break;
    case 'pile': { // trait long fin = +, trait court épais = −
      const a = m - 5, b = m + 5;
      c = pattes(L, a, b) + trait(a, -14, a, 14) + `<line x1="${f(b)}" y1="-7" x2="${f(b)}" y2="7" stroke="currentColor" stroke-width="5"/>`
        + plus(a - 9, -11, 'currentColor') + moins(b + 9, -11, 'currentColor');
      break;
    }
    case 'resistance': case 'potentiometre': case 'photoresistance': case 'fusible': {
      const a = m - 14, b = m + 14;
      c = pattes(L, a, b) + `<rect x="${f(a)}" y="-6" width="28" height="12" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
      if (nom === 'potentiometre') c += fleche(m - 12, 14, m + 10, -12);
      if (nom === 'photoresistance') c += fleche(m - 16, -24, m - 7, -10) + fleche(m - 6, -26, m + 3, -12);
      if (nom === 'fusible') c += trait(a, 0, b, 0, ' stroke-width="1.6"');
      break;
    }
    case 'lampe': {
      const r = 11;
      c = lueur(m, 0, r + 6, '#ffd84a', o.grillee ? 0 : o.allume || 0) + pattes(L, m - r, m + r)
        + `<circle cx="${f(m)}" cy="0" r="${r}" fill="${o.grillee ? '#ddd' : 'none'}" stroke="currentColor" stroke-width="2.4"/>`
        + trait(m - 7.8, -7.8, m + 7.8, 7.8) + trait(m - 7.8, 7.8, m + 7.8, -7.8);
      break;
    }
    case 'led': case 'diode': { // triangle pointé vers la barre : le courant passe dans le sens de la pointe
      const a = m - 9, b = m + 9;
      const coul = COULEURS_LED[o.couleur] || COULEURS_LED.rouge;
      c = (nom === 'led' ? lueur(m, 0, 18, coul, o.grillee ? 0 : o.allume || 0) : '') + pattes(L, a, b)
        + `<polygon points="${f(a)},-10 ${f(a)},10 ${f(b)},0" fill="${nom === 'led' && (o.allume || 0) > 0.02 && !o.grillee ? coul : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`
        + trait(b, -10, b, 10);
      if (nom === 'led') c += fleche(m - 2, -12, m + 7, -24) + fleche(m + 5, -10, m + 14, -22);
      if (o.grillee) c += `<text x="${f(m)}" y="27" text-anchor="middle" font-size="12" fill="currentColor">grillée</text>`;
      break;
    }
    case 'interrupteur': case 'poussoir': {
      const a = m - 12, b = m + 12;
      c = pattes(L, a, b) + `<circle cx="${f(a)}" cy="0" r="2.6" fill="currentColor"/><circle cx="${f(b)}" cy="0" r="2.6" fill="currentColor"/>`;
      if (o.ferme) c += trait(a, 0, b, 0);
      else c += trait(a, 0, b - 1, -12);
      if (nom === 'poussoir') c += trait(m, o.ferme ? -4 : -8, m, -18) + trait(m - 5, -18, m + 5, -18);
      break;
    }
    case 'inverseur': { // patte commune à gauche, deux sorties à droite (haut et bas) ; ferme = 'haut' ou 'bas'
      const a = m - 12, b = m + 12, h = 12;
      c = trait(0, 0, a, 0) + trait(b, -h, L, -h) + trait(b, h, L, h)
        + `<circle cx="${f(a)}" cy="0" r="2.6" fill="currentColor"/><circle cx="${f(b)}" cy="${-h}" r="2.6" fill="currentColor"/><circle cx="${f(b)}" cy="${h}" r="2.6" fill="currentColor"/>`
        + trait(a, 0, b, o.ferme === 'bas' ? h : -h);
      break;
    }
    case 'moteur': case 'amperemetre': case 'voltmetre': {
      const r = 12, lettre = { moteur: 'M', amperemetre: 'A', voltmetre: 'V' }[nom];
      c = pattes(L, m - r, m + r) + `<circle cx="${f(m)}" cy="0" r="${r}" fill="none" stroke="currentColor" stroke-width="2.4"/>`
        + `<text x="${f(m)}" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">${lettre}</text>`;
      if (nom === 'moteur' && (o.allume || 0) > 0.02) c += `<path d="M${f(m - 9)},-16 A 18 18 0 0 1 ${f(m + 9)},-16" fill="none" stroke="currentColor" stroke-width="1.6" class="tourne"/>`;
      break;
    }
    case 'buzzer': {
      const a = m - 10, b = m + 10;
      c = pattes(L, a, b) + trait(a, 0, a, -6) + trait(b, 0, b, -6)
        + `<path d="M${f(a - 4)},-6 L${f(b + 4)},-6 A 14 14 0 0 0 ${f(a - 4)},-6 Z" fill="none" stroke="currentColor" stroke-width="2.2" transform="scale(1,-1) translate(0,12)"/>`;
      if ((o.allume || 0) > 0.02) c += `<path d="M${f(b + 8)},-14 q4,4 0,8 M${f(b + 13)},-17 q6,7 0,14" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
      break;
    }
    case 'condensateur': {
      const a = m - 4, b = m + 4;
      c = pattes(L, a, b) + trait(a, -12, a, 12) + trait(b, -12, b, 12);
      break;
    }
    default: c = trait(0, 0, L, 0);
  }
  return `<g class="symbole symbole-${nom}">${c}${etiquette(L, o.valeur)}</g>`;
}

/** Un <svg> autonome (texte) pour montrer un symbole seul. hauteur : 70 par défaut. */
export function svgSymbole(nom, o = {}) {
  const L = o.L || 60, marge = 12, H = o.hauteur || 70;
  const contenu = o.vue === 'dessin' ? dessin(nom, o) : symbole(nom, o);
  return `<svg class="svg-symbole" viewBox="${-marge} ${-H / 2} ${L + 2 * marge} ${H}" width="${o.largeur || L + 2 * marge}" role="img" aria-label="${o.vue === 'dessin' ? 'dessin' : 'symbole'} : ${NOMS[nom] || nom}">${contenu}</svg>`;
}

// ---------- Vue dessin : à quoi ressemblent les pièces (simplifié, ce n'est pas une photo) ----------
/** Couleurs du code des résistances (chiffre → couleur) ; les noms viennent de la norme, les teintes sont des choix d'affichage */
export const TEINTES_ANNEAUX = ['#111111', '#7a4a1e', '#d92020', '#f07c12', '#f2d01a', '#24a23a', '#2a5fd6', '#8a3fc0', '#8c8c8c', '#f8f8f8'];
export const TEINTE_OR = '#c9a227';

export function dessin(nom, o = {}) {
  const L = o.L || 60, m = L / 2;
  const fil = (a, b) => `<line x1="${f(a)}" y1="0" x2="${f(b)}" y2="0" stroke="#9a9a9a" stroke-width="3" stroke-linecap="round"/>`;
  let c = '';
  switch (nom) {
    case 'fil': c = `<line x1="0" y1="0" x2="${L}" y2="0" stroke="#d23c2c" stroke-width="4" stroke-linecap="round"/>`; break;
    case 'pile': // une pile ronde couchée : + à gauche (le petit bouton), − à droite
      c = fil(0, m - 22) + fil(m + 22, L)
        + `<rect x="${f(m - 20)}" y="-11" width="40" height="22" rx="4" fill="#2c2c2c"/><rect x="${f(m - 20)}" y="-11" width="14" height="22" rx="4" fill="#d9a520"/>`
        + `<rect x="${f(m - 24)}" y="-4" width="5" height="8" rx="1.5" fill="#bbb"/>`
        + plus(m - 13, 0, '#2c2c2c') + moins(m + 9, 0, '#fff');
      break;
    case 'resistance': {
      const an = o.anneaux || [1, 0, 2];
      c = fil(0, m - 15) + fil(m + 15, L) + `<rect x="${f(m - 15)}" y="-6" width="30" height="12" rx="5" fill="#e8d3a8" stroke="#a88a5a"/>`
        + an.map((k, i) => `<rect x="${f(m - 10 + i * 5)}" y="-6" width="3" height="12" fill="${TEINTES_ANNEAUX[k]}"/>`).join('')
        + `<rect x="${f(m + 8)}" y="-6" width="3" height="12" fill="${TEINTE_OR}"/>`;
      break;
    }
    case 'lampe': {
      const k = o.grillee ? 0 : o.allume || 0;
      c = fil(0, m - 8) + fil(m + 8, L) + lueur(m, -10, 20, '#ffd84a', k)
        + `<rect x="${f(m - 8)}" y="-3" width="16" height="9" fill="#b8b8b8" stroke="#888"/>`
        + `<circle cx="${f(m)}" cy="-13" r="11" fill="${k > 0.02 ? '#fff6c0' : '#eef4f8'}" stroke="#8aa" stroke-width="1.5"/>`
        + `<path d="M${f(m - 4)},-3 L${f(m - 3)},-14 q3,-4 6,0 L${f(m + 4)},-3" fill="none" stroke="${o.grillee ? '#555' : k > 0.02 ? '#ff9a00' : '#777'}" stroke-width="1.4"/>`;
      break;
    }
    case 'led': case 'diode': {
      const coul = COULEURS_LED[o.couleur] || COULEURS_LED.rouge, k = o.grillee ? 0 : o.allume || 0;
      if (nom === 'diode') { c = fil(0, m - 12) + fil(m + 12, L) + `<rect x="${f(m - 12)}" y="-5" width="24" height="10" rx="2" fill="#222"/><rect x="${f(m + 6)}" y="-5" width="4" height="10" fill="#ccc"/>`; break; }
      // une LED vue de côté : la patte longue (+) à gauche, la courte (−) à droite, la tête ronde en haut
      c = fil(0, m - 6) + fil(m + 6, L) + `<line x1="${f(m - 5)}" y1="0" x2="${f(m - 5)}" y2="-8" stroke="#9a9a9a" stroke-width="2.4"/><line x1="${f(m + 5)}" y1="0" x2="${f(m + 5)}" y2="-8" stroke="#9a9a9a" stroke-width="2.4"/>`
        + lueur(m, -18, 20, coul, k)
        + `<path d="M${f(m - 9)},-8 L${f(m - 9)},-20 A 9 9 0 0 1 ${f(m + 9)},-20 L${f(m + 9)},-8 Z" fill="${coul}" opacity="${k > 0.02 ? 1 : 0.55}" stroke="#555" stroke-width="1"/>`
        + `<rect x="${f(m - 11)}" y="-9" width="22" height="3" fill="${coul}" stroke="#555" stroke-width="0.6"/>`
        + (o.grillee ? `<path d="M${f(m - 6)},-22 l12,10 M${f(m + 6)},-22 l-12,10" stroke="#333" stroke-width="2"/>` : '');
      break;
    }
    case 'interrupteur': case 'poussoir':
      c = fil(0, m - 14) + fil(m + 14, L) + `<rect x="${f(m - 16)}" y="-8" width="32" height="16" rx="3" fill="#3a3a3a"/>`
        + `<rect x="${f(o.ferme ? m : m - 12)}" y="-6" width="12" height="12" rx="2" fill="${o.ferme ? '#2e8b57' : '#c0392b'}"/>`;
      break;
    case 'inverseur': {
      const h = 12;
      c = fil(0, m - 14) + `<line x1="${f(m + 14)}" y1="${-h}" x2="${L}" y2="${-h}" stroke="#9a9a9a" stroke-width="3"/><line x1="${f(m + 14)}" y1="${h}" x2="${L}" y2="${h}" stroke="#9a9a9a" stroke-width="3"/>`
        + `<rect x="${f(m - 16)}" y="-17" width="32" height="34" rx="3" fill="#3a3a3a"/>`
        + `<rect x="${f(m - 5)}" y="${o.ferme === 'bas' ? 2 : -14}" width="10" height="12" rx="2" fill="#2f6db5"/>`;
      break;
    }
    case 'moteur': {
      const tourne = (o.allume || 0) > 0.02;
      c = fil(0, m - 14) + fil(m + 14, L) + `<rect x="${f(m - 14)}" y="-11" width="28" height="22" rx="6" fill="#c8c8c8" stroke="#777"/>`
        + `<rect x="${f(m - 3)}" y="-19" width="6" height="8" fill="#888"/>`
        + `<g class="${tourne ? 'helice tourne' : 'helice'}" style="transform-origin:${f(m)}px -22px"><ellipse cx="${f(m)}" cy="-22" rx="13" ry="3" fill="#2f6db5"/></g>`;
      break;
    }
    case 'buzzer':
      c = fil(0, m - 10) + fil(m + 10, L) + `<circle cx="${f(m)}" cy="0" r="12" fill="#222"/><circle cx="${f(m)}" cy="0" r="2.5" fill="#666"/>`
        + ((o.allume || 0) > 0.02 ? `<path d="M${f(m + 15)},-10 q5,6 0,12 M${f(m + 20)},-14 q8,10 0,20" fill="none" stroke="#c2477f" stroke-width="2"/>` : '');
      break;
    case 'potentiometre':
      c = fil(0, m - 12) + fil(m + 12, L) + `<circle cx="${f(m)}" cy="0" r="12" fill="#2f5f9f"/><rect x="${f(m - 2)}" y="-16" width="4" height="14" fill="#ddd"/>`;
      break;
    case 'photoresistance':
      c = fil(0, m - 10) + fil(m + 10, L) + `<circle cx="${f(m)}" cy="0" r="10" fill="#e9c27a" stroke="#a07a3a"/><path d="M${f(m - 6)},-4 h12 M${f(m - 6)},0 h12 M${f(m - 6)},4 h12" stroke="#b33" stroke-width="1.3"/>`;
      break;
    case 'condensateur':
      c = fil(0, m - 8) + fil(m + 8, L) + `<rect x="${f(m - 8)}" y="-14" width="16" height="24" rx="4" fill="#2f4f9f"/>`;
      break;
    case 'amperemetre': case 'voltmetre':
      c = fil(0, m - 14) + fil(m + 14, L) + `<rect x="${f(m - 14)}" y="-14" width="28" height="28" rx="4" fill="#f2c40f" stroke="#555"/><text x="${f(m)}" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#222">${nom === 'amperemetre' ? 'A' : 'V'}</text>`;
      break;
    case 'fusible':
      c = fil(0, m - 14) + fil(m + 14, L) + `<rect x="${f(m - 14)}" y="-6" width="28" height="12" rx="3" fill="#eaf4f8" stroke="#888"/><line x1="${f(m - 14)}" y1="0" x2="${f(m + 14)}" y2="0" stroke="#999" stroke-width="1"/>`;
      break;
    default: c = fil(0, L);
  }
  return `<g class="dessin-piece dessin-${nom}">${c}${etiquette(L, o.valeur, 30)}</g>`;
}
