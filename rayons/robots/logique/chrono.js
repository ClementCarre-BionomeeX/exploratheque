// SPDX-License-Identifier: LGPL-3.0-or-later
// Le chronogramme : une ligne par fil, le temps qui avance vers la droite.
// Une ligne en HAUT = 1 (allumé), une ligne en BAS = 0 (éteint). Pour un bus, une case par instant avec son nombre.
// Une courbe attendue (en pointillés violets) peut être posée par-dessus : on voit tout de suite où on s'en écarte.
//
// creerChrono(zone, { signaux: [{ nom, largeur }], max, titre, surToucher(k), ouvert }) → chrono
//   chrono.ajouter({ A: 1, Q: 0 }, etiquette)   un instant de plus (etiquette : « ⏫ » pour un tic…)
//   chrono.remplir(instants, etiquettes)         remplace tout
//   chrono.attendre(attendus)                    pose la courbe attendue ([{ Q: 1 } | null, …]) ; null efface
//   chrono.effacer()
//   chrono.lire(k)                               la phrase de l'instant k (aussi dite quand on touche une colonne)
import { el } from '../../../commun/outils.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (nom, attrs = {}) => { const n = document.createElementNS(NS, nom); for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v); return n; };
const COL = 34, LIGNE = 40, GAUCHE = 46, HAUT = 22;

export const AIDE_CHRONO = [
  'Chaque <b>ligne</b> est un fil, avec son nom à gauche (H = l\'horloge).',
  'Le <b>temps avance vers la droite</b> : chaque colonne est un instant, numéroté en haut.',
  'Trait <b>en haut</b> (avec du jaune dessous) = le fil vaut <b>1</b> (allumé). Trait <b>en bas</b> = il vaut <b>0</b> (éteint).',
  'Un trait qui monte, c\'est un fil qui s\'allume ; quand l\'horloge monte, c\'est un <b>tic</b> ⏫.',
  'Pour un <b>bus</b> (plusieurs fils), chaque case montre le nombre qu\'il porte.',
  'Les <b>pointillés violets</b> montrent ce qu\'on attend : là où ton trait les quitte, quelque chose cloche.',
  'Touche une colonne pour lire cet instant en phrase.',
];

export function creerChrono(zone, o = {}) {
  const signaux = o.signaux || [];
  const max = o.max || 40;
  let instants = [], etiquettes = [], attendus = null;
  const svg = S('svg', { class: 'chrono-logique', role: 'img', 'aria-label': 'chronogramme' });
  const defile = el('div', { class: 'defile-chrono' }, svg);
  const phrase = phraseLecture();
  const boite = el('div', { class: 'boite-chrono' }, o.titre ? el('div', { class: 'titre-chrono' }, o.titre) : null, defile, phrase, aideLecture(AIDE_CHRONO, { titre: 'Comment lire un chronogramme', ouvert: !!o.ouvert }));
  zone.append(boite);

  function dessiner() {
    const n = Math.max(instants.length, attendus ? attendus.length : 0, 8);
    const W = GAUCHE + n * COL + 10, H = HAUT + signaux.length * LIGNE + 6;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.replaceChildren();
    // colonnes et numéros
    for (let k = 0; k < n; k++) {
      const x = GAUCHE + k * COL;
      const col = S('rect', { x, y: 0, width: COL, height: H, class: `colonne-chrono${k % 2 ? ' impaire' : ''}`, 'data-instant': k });
      col.addEventListener('click', () => { phrase.innerHTML = lire(k); if (o.surToucher) o.surToucher(k); });
      svg.append(col);
      const t = S('text', { x: x + COL / 2, y: 14, class: 'numero-chrono', 'text-anchor': 'middle' });
      t.textContent = etiquettes[k] ? `${k + 1}${etiquettes[k]}` : String(k + 1);
      svg.append(t);
    }
    signaux.forEach((sg, i) => {
      const y0 = HAUT + i * LIGNE, haut = y0 + 8, bas = y0 + LIGNE - 8;
      const nom = S('text', { x: 6, y: (haut + bas) / 2 + 5, class: 'nom-chrono' }); nom.textContent = sg.nom; svg.append(nom);
      svg.append(S('line', { x1: GAUCHE, x2: GAUCHE + n * COL, y1: bas, y2: bas, class: 'base-chrono' }));
      const trace = (liste, classe) => {
        if ((sg.largeur || 1) > 1) {
          liste.forEach((x, k) => {
            if (!x || x[sg.nom] === undefined) return;
            const xa = GAUCHE + k * COL + 2, xb = xa + COL - 4;
            svg.append(S('path', { d: `M${xa},${(haut + bas) / 2} L${xa + 5},${haut} H${xb - 5} L${xb},${(haut + bas) / 2} L${xb - 5},${bas} H${xa + 5} Z`, class: `${classe} bus-chrono` }));
            const t = S('text', { x: (xa + xb) / 2, y: (haut + bas) / 2 + 4, 'text-anchor': 'middle', class: `${classe} texte-bus-chrono` }); t.textContent = String(x[sg.nom]); svg.append(t);
          });
          return;
        }
        let d = '', aire = '', avant = null;
        liste.forEach((x, k) => {
          if (!x || x[sg.nom] === undefined) { avant = null; return; }
          const y = x[sg.nom] ? haut : bas, xa = GAUCHE + k * COL, xb = xa + COL;
          d += avant === null ? `M${xa},${y} H${xb}` : `${avant !== y ? ` V${y}` : ''} H${xb}`;
          if (x[sg.nom]) aire += `M${xa},${bas} V${haut} H${xb} V${bas} Z`;
          avant = y;
          d = d.replace(/H(\d+(\.\d+)?) V/g, 'H$1 V');
        });
        if (aire && classe === 'trace-chrono') svg.append(S('path', { d: aire, class: 'aire-chrono' }));
        if (d) svg.append(S('path', { d, class: classe }));
      };
      trace(instants, 'trace-chrono');
      if (attendus) trace(attendus, 'attendu-chrono');
    });
    defile.scrollLeft = defile.scrollWidth;
  }
  function lire(k) {
    const x = instants[k];
    if (!x) return `Instant ${k + 1} : pas encore joué.`;
    const morceaux = signaux.map((sg) => ((sg.largeur || 1) > 1 ? `${sg.nom} porte le nombre ${x[sg.nom]}` : `${sg.nom} vaut ${x[sg.nom]} (${x[sg.nom] ? 'allumé, trait en haut' : 'éteint, trait en bas'})`));
    const a = attendus && attendus[k];
    const ecarts = a ? Object.entries(a).filter(([nm, v]) => x[nm] !== v).map(([nm, v]) => `${nm} devrait valoir ${v}`) : [];
    return `<b>Instant ${k + 1}</b>${etiquettes[k] ? ` (${etiquettes[k] === '⏫' ? 'l\'horloge monte : tic' : etiquettes[k] === '⏬' ? 'l\'horloge descend : tac' : etiquettes[k]})` : ''} : ${morceaux.join(', ')}.${ecarts.length ? ` ⚠️ ${ecarts.join(', ')}.` : ''}`;
  }
  dessiner();
  return {
    boite,
    ajouter(valeurs, etiquette = '') { instants.push(valeurs); etiquettes.push(etiquette); if (instants.length > max) { instants.shift(); etiquettes.shift(); } dessiner(); },
    remplir(liste, etiq = []) { instants = liste.slice(); etiquettes = etiq.slice(); dessiner(); },
    attendre(a) { attendus = a; dessiner(); },
    effacer() { instants = []; etiquettes = []; phrase.textContent = ''; dessiner(); },
    lire,
    get instants() { return instants; },
  };
}

/** Les étiquettes d'une suite d'instants : ⏫ quand l'horloge monte, ⏬ quand elle descend */
export function etiquettesHorloge(suite) {
  return suite.map((x, k) => {
    const avant = k ? suite[k - 1].H : 0;
    if (x.H === undefined) return '';
    if (x.H === 1 && avant !== 1) return '⏫';
    if (x.H === 0 && avant === 1) return '⏬';
    return '';
  });
}
