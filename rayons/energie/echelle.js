// SPDX-License-Identifier: LGPL-3.0-or-later
// L'échelle des énergies : du grain de lumière au Soleil, en joules, sur une règle « logarithmique »
// (chaque cran = 10 fois plus). Chaque valeur vient d'un fait sourcé (faits.js) ou d'un calcul dit (calculs.js).
import { el } from '../../commun/outils.js';
import { s, puissanceDix, commentLire, zoneLecture, lisible, joules } from './commun.js';
import { F } from './faits.js';
import * as C from './calculs.js';

const milieu = (v) => (Array.isArray(v) ? Math.sqrt(v[0] * v[1]) : v);
/** Le skateur, l'escalier… : les réglages du rayon (dits dans les livres) */
export const ENFANT = 30;   // kg : un enfant de 10 ans, à peu près
export const ETAGE = 3;     // m : la hauteur d'un étage, à peu près
export const escalier = () => C.hauteur(ENFANT, ETAGE);

export const ECHELLE = [
  { id: 'photon', icone: '✨', t: 'un grain de lumière visible', v: milieu(F.photonVisible.v) * C.EV, cle: 'photonVisible', phrase: `Un seul photon de lumière visible porte de ${F.photonVisible.v[0].toLocaleString('fr-FR')} à ${F.photonVisible.v[1].toLocaleString('fr-FR')} électronvolts, soit environ 3 à 5 dix-milliardièmes de milliardième de joule. Minuscule !` },
  { id: 'pomme', icone: '🍎', t: 'monter une pomme de 1 m', v: C.hauteur(F.pomme.v / 1000, 1), cle: 'pomme', phrase: 'Monter une petite pomme (102 g) d\'un mètre : 1 joule. C\'est la définition à retenir.' },
  { id: 'saut', icone: '🤸', t: 'un grand saut', v: F.saut.v, cle: 'saut', phrase: 'Un adulte qui saute le plus haut possible : environ 300 joules.' },
  { id: 'escalier', icone: '🪜', t: 'monter un étage (enfant)', v: escalier(), cle: null, phrase: `Un enfant de ${ENFANT} kg qui monte un étage de ${ETAGE} m : ${ENFANT} × ${C.G.toLocaleString('fr-FR')} × ${ETAGE} ≈ ${Math.round(escalier())} joules (calcul).` },
  { id: 'soleil-m2', icone: '🌞', t: 'Soleil sur 1 m², pendant 1 s', v: F.soleilM2.v, cle: 'soleilM2', phrase: 'Au-dessus de l\'air, un mètre carré tourné vers le Soleil reçoit environ 1 400 joules chaque seconde.' },
  { id: 'pile', icone: '🔋', t: 'une pile AA', v: F.pileAA.v, cle: 'pileAA', phrase: 'Une pile ronde AA (alcaline) contient environ 9 000 joules.' },
  { id: 'essence', icone: '⛽', t: '1 gramme d\'essence', v: milieu(F.essence.v), cle: 'essence', phrase: 'Brûler un seul gramme d\'essence libère 40 000 à 50 000 joules.' },
  { id: 'barre', icone: '🍫', t: 'une barre chocolatée', v: F.barre.v, cle: 'barre', phrase: 'Une barre chocolatée de 280 kilocalories : environ 1,2 million de joules.' },
  { id: 'jour', icone: '🍽️', t: 'manger pendant une journée', v: F.jour.v, cle: 'jour', phrase: 'Ce qu\'un adulte moyennement actif mange en un jour : environ 8,4 millions de joules (2 000 kilocalories).' },
  { id: 'eclair', icone: '🌩️', t: 'un éclair', v: F.eclair.v, cle: 'eclair', phrase: 'Un éclair moyen : environ un milliard de joules… pendant une fraction de seconde.' },
  { id: 'reservoir', icone: '🚗', t: 'un plein d\'essence', v: F.reservoir.v, cle: 'reservoir', phrase: 'Le réservoir plein d\'une voiture : environ 2 milliards de joules.' },
  { id: 'frigo', icone: '🧊', t: 'un frigo pendant un an', v: F.frigo.v, cle: 'frigo', phrase: 'Un réfrigérateur ordinaire, pendant un an : environ 4,5 milliards de joules.' },
  { id: 'vie', icone: '🧓', t: 'tout ce qu\'on mange en 80 ans', v: F.vie.v, cle: 'vie', phrase: 'Tout ce qu\'une personne mange pendant 80 ans : environ 240 milliards de joules.' },
  { id: 'terre-s', icone: '🌍', t: 'Soleil sur la Terre, en 1 s', v: F.terreSeconde.v, cle: 'terreSeconde', phrase: 'La lumière du Soleil qui arrive sur la Terre en une seule seconde : 1,7 × 10¹⁷ joules.' },
  { id: 'humanite', icone: '🏙️', t: 'toute l\'humanité, en un an', v: F.monde.v, cle: 'monde', phrase: 'Toute l\'énergie produite par l\'humanité en 2023 : 6,2 × 10²⁰ joules.' },
  { id: 'terre-an', icone: '🌍', t: 'Soleil sur la Terre, en un an', v: F.terreAn.v, cle: 'terreAn', phrase: 'La lumière du Soleil qui arrive sur la Terre en un an : 5,5 × 10²⁴ joules, environ 9 000 fois ce que l\'humanité produit.' },
  { id: 'soleil', icone: '☀️', t: 'tout le Soleil, en 1 s', v: F.soleilSeconde.v, cle: 'soleilSeconde', phrase: 'Tout ce que le Soleil rayonne en une seule seconde : 3,8 × 10²⁶ joules.' },
];

/**
 * La règle verticale : en bas les petites énergies, en haut les grandes. `ids` : les points à montrer (défaut : tous),
 * `cache` : les points dont la valeur est cachée (hypothèse). Renvoie { el, montrer(id) }.
 */
export function regleLog({ ids = null, flou = [] } = {}) {
  const pts = ECHELLE.filter((p) => !ids || ids.includes(p.id)).sort((a, b) => a.v - b.v);
  const W = 460, H = Math.max(280, pts.length * 30 + 40), x0 = 70;
  const lmin = -19, lmax = 27;
  const y = (v) => H - 20 - ((Math.log10(v) - lmin) / (lmax - lmin)) * (H - 40);
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'regle-en', role: 'img', 'aria-label': 'Une règle verticale des énergies, de 10 puissance moins 19 à 10 puissance 27 joules' });
  S.append(s('line', { x1: x0, y1: y(10 ** lmin), x2: x0, y2: y(10 ** lmax), stroke: '#555', 'stroke-width': 3 }));
  for (let e = lmin + 1; e <= lmax; e += 3) S.append(s('line', { x1: x0 - 6, y1: y(10 ** e), x2: x0 + 6, y2: y(10 ** e), stroke: '#555' }), s('text', { x: x0 - 10, y: y(10 ** e) + 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: e === 0 ? '1 J' : `10${String(e).split('').map((c) => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[c])).join('')}` }));
  const lecture = zoneLecture('Touche une étiquette pour lire ce qu\'elle veut dire.');
  // les étiquettes sont réparties à intervalles réguliers, reliées à leur vraie place par un trait
  const pas = (H - 40) / Math.max(1, pts.length - 1);
  const marques = {};
  pts.forEach((p, i) => {
    const yv = y(p.v), ye = H - 20 - i * pas;
    const g = s('g', { 'data-point': p.id });
    g.append(s('circle', { cx: x0, cy: yv, r: 5, fill: 'var(--rayon-energie)' }), s('line', { x1: x0 + 5, y1: yv, x2: x0 + 40, y2: ye, stroke: '#b9a37c' }),
      s('text', { x: x0 + 44, y: ye + 4, class: 'etiq-en', texte: `${p.icone} ${p.t}` }),
      s('text', { x: W - 4, y: ye + 4, 'text-anchor': 'end', class: `etiq-en petit valeur-en${flou.includes(p.id) ? ' flou-hyp-en' : ''}`, texte: p.v < 1e4 && Number(p.v.toPrecision(3)) >= 1 ? joules(p.v) : `${puissanceDix(p.v)} J` }));
    S.append(g);
    lisible(g, () => p.phrase, lecture);
    marques[p.id] = g;
  });
  const boite = el('div', { class: 'graphe-en' },
    commentLire('regle-energies', 'la règle des énergies', ['En bas, les toutes petites énergies ; en haut, les énormes.', 'Attention : d\'un trait au suivant, ce n\'est pas « + 1 000 » mais « × 1 000 ». Chaque cran multiplie par mille !', '10⁶, c\'est un 1 suivi de 6 zéros : un million. 10⁻¹⁹, c\'est 1 divisé par un 1 suivi de 19 zéros.', 'Touche une étiquette pour lire ce qu\'elle veut dire.']),
    S, lecture);
  return { el: boite, montrer(id) { marques[id]?.dispatchEvent(new Event('click')); marques[id]?.scrollIntoView?.({ block: 'center' }); for (const t of S.querySelectorAll('.valeur-en')) t.classList.remove('flou-hyp-en'); } };
}
