// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils communs du rayon Atomes : données des 118 éléments, mise en forme, petit tableau périodique.
import { el, nombre } from '../../commun/outils.js';

let promesse = null;
/** Les 118 éléments (donnees/elements.json, construit par donnees/construire.py) */
export function chargerElements() {
  if (!promesse) promesse = fetch(new URL('./donnees/elements.json', import.meta.url)).then((r) => r.json());
  return promesse;
}

/** Adresse de la fiche d'un élément (une progression par élément) */
export function adresseFiche(z) { return `livre.html?l=atomes/element&z=${z}&cle=atomes/element-${z}`; }
export const ADRESSE_TABLEAU = 'livre.html?l=atomes/tableau';
export const ADRESSE_LEGO = 'gros-livres/atelier-chimie/';

/** Valeur absente des sources : on le dit honnêtement */
export function inconnu(e) {
  return e.z >= 100 || (e.etatPrevu && !e.aspect) ? 'personne ne sait encore' : 'pas de mesure dans nos sources';
}

export const enC = (k) => k - 273.15;
export function degres(k) {
  const c = enC(k);
  return `${nombre(Math.abs(c) < 10 ? Math.round(c * 10) / 10 : Math.round(c))} °C`;
}

/** Écrit 0,000 012 3 ou 12 300 000 lisiblement, avec 2 ou 3 chiffres utiles */
export function joli(x) {
  if (x === 0) return '0';
  const ordre = Math.floor(Math.log10(Math.abs(x)));
  const decimales = Math.max(0, 2 - ordre);
  if (decimales > 9) return x.toExponential(1).replace('.', ',').replace(/e([+-]?)(\d+)/, (_, s, n) => ` × 10<sup>${s === '-' ? '−' : ''}${n}</sup>`);
  const arrondi = Number(x.toPrecision(3));
  return nombre(arrondi, decimales);
}

/** Phrase « X fois plus / moins que » */
export function fois(rapport) {
  if (rapport >= 0.9 && rapport <= 1.1) return 'à peu près autant que';
  if (rapport > 1) return `${joli(rapport)} fois plus que`;
  return `${joli(1 / rapport)} fois moins que`;
}

export const ORIGINES = {
  'big-bang': { nom: 'le Big Bang', icone: '💥', couleur: '#3b8fe0', texte: 'Juste après le Big Bang, il y a 13,8 milliards d\'années.' },
  'rayons-cosmiques': { nom: 'les rayons cosmiques', icone: '☄️', couleur: '#e98a8a', texte: 'Des particules très rapides qui voyagent dans l\'espace cassent de plus gros atomes en morceaux.' },
  'petites-etoiles': { nom: 'les petites étoiles mourantes', icone: '🌟', couleur: '#5cb85c', texte: 'Des étoiles comme le Soleil, à la fin de leur vie, fabriquent des atomes et les soufflent dans l\'espace.' },
  'grosses-etoiles': { nom: 'les grosses étoiles qui explosent', icone: '💫', couleur: '#e8b400', texte: 'Les étoiles géantes finissent en supernova : une explosion énorme qui fabrique et disperse des atomes.' },
  'naines-blanches': { nom: 'les naines blanches qui explosent', icone: '⚪', couleur: '#9aa0a6', texte: 'Une naine blanche est le reste d\'une étoile morte ; parfois elle explose.' },
  'etoiles-neutrons': { nom: 'la collision d\'étoiles à neutrons', icone: '✨', couleur: '#a36fe0', texte: 'Deux étoiles mortes, minuscules et ultra-lourdes, se percutent : les atomes très lourds naissent dans ce choc.' },
  laboratoire: { nom: 'les laboratoires humains', icone: '🔬', couleur: '#8a8a5c', texte: 'Il n\'en reste pas dans la nature : on le fabrique dans des machines.' },
};

export const FAMILLES = {
  'métal alcalin': '#e8735a', 'métal alcalino-terreux': '#f0a84a', 'métal de transition': '#e9c46a',
  'métal pauvre': '#9ccf8a', 'métalloïde': '#6fc2b0', 'non-métal': '#7fb3e6', 'halogène': '#a99be8',
  'gaz noble': '#d58ad8', lanthanide: '#f2a3a3', actinide: '#d49a7a',
};
export const FAMILLES_PLURIEL = {
  'métal alcalin': 'métaux alcalins', 'métal alcalino-terreux': 'métaux alcalino-terreux', 'métal de transition': 'métaux de transition',
  'métal pauvre': 'métaux pauvres', 'métalloïde': 'métalloïdes', 'non-métal': 'non-métaux', 'halogène': 'halogènes',
  'gaz noble': 'gaz nobles', lanthanide: 'lanthanides', actinide: 'actinides',
};
export const ETATS = { solide: '#8d7a5f', liquide: '#3a86d4', gaz: '#cfe6f7' };

// Échelle de couleur continue (du clair au foncé)
const DEGRADE = ['#fff4cf', '#fdd17a', '#f39a4c', '#d9573a', '#9c2b3a', '#4a1f4f'];
function degrade(t) {
  t = Math.max(0, Math.min(1, t));
  const i = Math.min(DEGRADE.length - 2, Math.floor(t * (DEGRADE.length - 1)));
  const f = t * (DEGRADE.length - 1) - i;
  const a = DEGRADE[i].match(/\w\w/g).map((h) => parseInt(h, 16));
  const b = DEGRADE[i + 1].match(/\w\w/g).map((h) => parseInt(h, 16));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
}

/** Les propriétés qu'on peut colorier dans le tableau */
export const PROPRIETES = [
  { id: 'famille', nom: 'Familles', categories: FAMILLES, valeur: (e) => e.famille },
  { id: 'etat', nom: 'Solide, liquide ou gaz à 20 °C', categories: ETATS, valeur: (e) => e.etat, prevu: (e) => e.etatPrevu },
  { id: 'fusion', nom: 'Température de fonte', valeur: (e) => e.fusionK, prevu: (e) => e.fusionPrevue, min: 0, max: 4000, format: degres, unite: '' },
  { id: 'ebullition', nom: 'Température d\'ébullition', valeur: (e) => e.ebullitionK, prevu: (e) => e.ebullitionPrevue, min: 0, max: 6000, format: degres },
  { id: 'densite', nom: 'Lourdeur (densité)', valeur: (e) => e.densite, prevu: (e) => e.densitePrevue, min: 0, max: 23, format: (v) => `${joli(v)} fois l'eau` },
  { id: 'electricite', nom: 'Conduit l\'électricité', valeur: (e) => e.conductiviteVsCuivre, log: true, min: 1e-8, max: 1.1, format: (v) => `${joli(v * 100)} % du cuivre` },
  { id: 'chaleur', nom: 'Conduit la chaleur', valeur: (e) => e.conductiviteThermique, log: true, min: 0.005, max: 430, format: (v) => `${joli(v)} W/(m·K)` },
  { id: 'decouverte', nom: 'Date de découverte', valeur: (e) => (e.decouverte === 'Antiquité' ? 1500 : e.decouverte), min: 1500, max: 2010, format: (v) => (v <= 1500 ? 'Antiquité' : String(v)) },
  { id: 'origine', nom: 'Où ses atomes sont nés', origines: true, valeur: (e) => e.origines },
  { id: 'croute', nom: 'Quantité dans la croûte terrestre', valeur: (e) => e.croute, log: true, min: 1e-6, max: 5e5, format: (v) => `${joli(v)} g par tonne de roche` },
  { id: 'radioactif', nom: 'Radioactif ?', categories: { 'radioactif': '#7ac74f', 'stable': '#e8e1d0' }, valeur: (e) => (e.radioactif ? 'radioactif' : 'stable') },
];

/** Couleur d'un élément pour une propriété ; null si inconnu */
export function couleur(prop, e) {
  const v = prop.valeur(e);
  if (v === null || v === undefined) return null;
  if (prop.categories) return prop.categories[v] || null;
  if (prop.origines) {
    const c = v.map((o) => ORIGINES[o].couleur);
    if (c.length === 1) return c[0];
    const pas = 100 / c.length;
    return `linear-gradient(135deg, ${c.map((x, i) => `${x} ${i * pas}%, ${x} ${(i + 1) * pas}%`).join(', ')})`;
  }
  const t = prop.log
    ? (Math.log10(Math.max(v, prop.min)) - Math.log10(prop.min)) / (Math.log10(prop.max) - Math.log10(prop.min))
    : (v - prop.min) / (prop.max - prop.min);
  return degrade(t);
}

/** Texte de la valeur d'un élément pour une propriété */
export function texteValeur(prop, e) {
  const v = prop.valeur(e);
  if (v === null || v === undefined) return inconnu(e);
  if (prop.origines) return v.map((o) => ORIGINES[o].nom).join(' + ');
  const t = prop.format ? prop.format(v) : v;
  return prop.prevu && prop.prevu(e) ? `${t} (prévu, jamais mesuré)` : t;
}

/** Légende d'une propriété (elements : pour dire « ou moins / ou plus » quand des valeurs dépassent les bouts) */
export function legende(prop, elements = null) {
  const boite = el('div', { class: 'at-legende' });
  const pastille = (fond, texte) => el('span', { class: 'at-leg' }, el('i', { style: { background: fond } }), texte);
  if (prop.categories) for (const [nom, c] of Object.entries(prop.categories)) boite.append(pastille(c, nom));
  else if (prop.origines) for (const o of Object.values(ORIGINES)) boite.append(pastille(o.couleur, `${o.icone} ${o.nom}`));
  else {
    const n = 6;
    const valeurs = Array.from({ length: n }, (_, i) => (prop.log
      ? 10 ** (Math.log10(prop.min) + (i / (n - 1)) * (Math.log10(prop.max) - Math.log10(prop.min)))
      : prop.min + (i / (n - 1)) * (prop.max - prop.min)));
    const connues = (elements || []).map((e) => prop.valeur(e)).filter((v) => v !== null && v !== undefined);
    const dessous = connues.some((v) => v < prop.min), dessus = connues.some((v) => v > prop.max);
    boite.append(el('span', { class: 'at-leg-texte' }, 'Couleur claire = petite valeur, couleur foncée = grande valeur.'));
    if (prop.log) {
      const pas = (prop.max / prop.min) ** (1 / (n - 1));
      boite.append(el('span', { class: 'at-leg-texte at-leg-log', html: `⚠️ Règle étirée : chaque couleur vaut environ <b>${joli(pas)} fois plus</b> que celle d'avant (pas « un peu plus »). Sinon, presque tout le tableau aurait la même couleur.` }));
    }
    boite.append(el('span', { class: 'at-degrade' }, ...valeurs.map((v, i) => el('span', { style: { background: couleur({ ...prop, valeur: () => v }, {}) } },
      prop.format(v), i === 0 && dessous ? ' ou moins' : i === n - 1 && dessus ? ' ou plus' : ''))));
  }
  if (prop.prevu) boite.append(el('span', { class: 'at-leg' }, el('i', { class: 'at-leg-prevu' }, '?'), 'valeur prévue par le calcul, jamais mesurée'));
  boite.append(pastille('repeating-linear-gradient(45deg,#ddd 0 4px,#f6f6f6 4px 8px)', 'pas de valeur connue'));
  return boite;
}

/**
 * Dessine un tableau périodique cliquable.
 * options : { propriete, choix(e), selection, petit }
 * Renvoie { racine, colorier(prop), marquer(zs, classe), cases }
 */
export function tableauPeriodique(elements, options = {}) {
  const racine = el('div', { class: `at-tableau${options.petit ? ' petit' : ''}` });
  const cases = new Map();
  for (const e of elements) {
    const c = el('button', {
      class: 'at-case', type: 'button',
      style: { gridColumn: String(e.colonne), gridRow: String(e.ligne) }, // lignes 9 et 10 : sous le tableau
      title: `${e.z} ${e.nom}`, 'aria-label': `${e.nom}, numéro ${e.z}`, 'data-tranche': String(Math.ceil(e.colonne / 6)),
      onclick: () => options.choix && options.choix(e),
    },
    el('span', { class: 'z' }, e.z), el('b', {}, e.symbole), el('span', { class: 'nom' }, e.nom));
    cases.set(e.z, c);
    racine.append(c);
  }
  // Repères des deux lignes du bas
  racine.append(el('div', { class: 'at-renvoi', style: { gridColumn: '3', gridRow: '6' } }, '57-71'));
  racine.append(el('div', { class: 'at-renvoi', style: { gridColumn: '3', gridRow: '7' } }, '89-103'));
  racine.append(el('div', { class: 'at-espace', style: { gridColumn: '1 / -1', gridRow: '8' } }));
  // Sur téléphone (commun/telephone.js) : 18 colonnes de cases à 44 px ne tiennent pas ; le tableau se lit en trois tranches
  // de six colonnes, choisies d'un toucher (les cases gardent leur place : la colonne d'un élément ne change pas)
  racine.dataset.trancheVue = '1';
  const tranches = el('div', { class: 'at-tranches tel-ui', role: 'group', 'aria-label': 'Quelles colonnes du tableau' },
    ...[1, 2, 3].map((k) => el('button', { type: 'button', 'aria-pressed': String(k === 1), 'data-tranche-bouton': k, onclick: () => {
      racine.dataset.trancheVue = String(k);
      for (const b of tranches.children) b.setAttribute('aria-pressed', String(b.dataset.trancheBouton === String(k)));
    } }, `${k === 1 ? '◀ ' : ''}colonnes ${6 * k - 5}–${6 * k}${k === 3 ? ' ▶' : ''}`)));
  racine.append(tranches);
  const api = {
    racine, cases,
    colorier(prop) {
      for (const e of elements) {
        const c = cases.get(e.z);
        const fond = couleur(prop, e);
        c.classList.toggle('inconnu', !fond);
        c.style.background = fond || '';
        c.classList.toggle('prevu', !!(fond && prop.prevu && prop.prevu(e)));
        c.classList.toggle('fonce', !!(fond && !prop.categories && !prop.origines && /rgb\((\d+),(\d+),(\d+)\)/.test(fond)
          && fond.match(/\d+/g).slice(0, 3).reduce((a, b) => a + Number(b), 0) < 330));
      }
    },
    marquer(zs, classe = 'marque') {
      for (const c of cases.values()) c.classList.remove(classe);
      for (const z of zs) cases.get(z)?.classList.add(classe);
    },
  };
  if (options.propriete) api.colorier(options.propriete);
  return api;
}
