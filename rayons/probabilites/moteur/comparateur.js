// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Comparateur : plusieurs résultats exacts côte à côte, colonne par colonne
// =====================================================================
//   const cmp = creerComparateur(zone, {
//     series: [{ nom, res, couleur }],    // res = Resultat du moteur (des.js)
//     surClic(v),                          // on touche une colonne
//     axeX: 'résultat',                    // nom de l'axe du bas, en mots
//   });
//   Lisible par un enfant : axe vertical gradué en %, nom des axes, aide « ❓ Comment lire »,
//   phrase de lecture quand on touche une colonne, valeurs impossibles dites en mots.
//   cmp.changer(series)        nouvelles séries
//   cmp.choisir(v)             met une valeur en avant
//   cmp.zone(test)             colore les colonnes dont la valeur vérifie test(v) (ex. au moins 16)
//   cmp.tableau(v | null, test | null) → HTML d'un tableau des chances (pour une valeur, ou pour un test)
// =====================================================================
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { texteChance } from './ui.js';
import { enNombre, fraction } from './des.js';

export const COULEURS_SERIES = ['#b8432f', '#2f6db5', '#2e8b57', '#7d4fb3'];

export function creerComparateur(zone, options) {
  const o = { series: [], axeX: 'résultat', ...options };
  let choisie = null;
  let test = null;
  const legende = el('div', { class: 'recettes-legende' });
  const graphe = el('div', { class: 'comparateur' });
  const lecture = phraseLecture();
  const aide = aideLecture([
    '<b>Une colonne = un résultat</b> (écrit dessous). Dans chaque colonne, il y a <b>une barre par façon de lancer</b>, avec sa couleur (voir les pastilles en haut).',
    '<b>Plus la barre est haute, plus ce résultat a de chances</b> de sortir. La règle de gauche donne la chance en <b>%</b> : « 10 % » veut dire « 10 fois sur 100 lancers ».',
    'Ici, <b>on ne lance pas</b> : les barres sont les chances <b>exactes</b>, calculées en comptant tous les cas.',
    'Si une couleur n\'a <b>pas de barre</b> dans une colonne, ce résultat est <b>impossible</b> pour cette façon de lancer. Attention : une chance minuscule (1 sur 1 000, par exemple) donne une barre si fine qu\'on la voit à peine. Touche la colonne pour savoir.',
    '<b>Touche une colonne</b> : une phrase compare les chances de ce résultat.',
  ]);
  zone.append(legende, titreAxe('chance de sortir, en % (combien de fois sur 100 lancers)', 'y'), graphe, titreAxe(o.axeX, 'x'), lecture, aide);
  let lu = null;

  function phrase(v) {
    const morceaux = o.series.map((s, i) => {
      const n = s.res.compte(v);
      const coul = s.couleur || COULEURS_SERIES[i];
      return `<span class="cmp-phrase"><span class="pastille" style="background:${coul}"></span><b>${s.nom}</b> : ${n ? `${texteChance(s.res.chance(v))}` : '<b>impossible</b>'}</span>`;
    });
    return `Faire <b>${v}</b> → ${morceaux.join(' · ')}`;
  }

  function dessiner() {
    const series = o.series;
    legende.replaceChildren(...series.map((s, i) => el('span', {}, el('span', { class: 'pastille', style: { background: s.couleur || COULEURS_SERIES[i] } }), el('b', {}, s.nom))));
    let valeurs = [...new Set(series.flatMap((s) => s.res.valeurs))].sort((a, b) => a - b);
    // Les trous (valeurs impossibles pour tout le monde) entre deux valeurs possibles restent visibles
    if (valeurs.length && valeurs.every(Number.isInteger)) {
      const etendue = valeurs[valeurs.length - 1] - valeurs[0] + 1;
      if (etendue > valeurs.length && etendue <= 150) valeurs = Array.from({ length: etendue }, (_, i) => valeurs[0] + i);
    }
    const max = Math.max(...series.flatMap((s) => s.res.valeurs.map((v) => s.res.proba(v))));
    // Une étiquette toutes les « pas » colonnes, selon la place disponible
    const largeur = graphe.clientWidth ? graphe.clientWidth / valeurs.length : 30;
    const pas = valeurs.length > 60 || largeur < 5 ? 10 : valeurs.length > 30 || largeur < 9 ? 5 : valeurs.length > 22 || largeur < 19 ? 2 : 1;
    graphe.replaceChildren(...valeurs.map((v, k) => el('div', {
      class: `cmp-col${v === choisie ? ' choisie' : ''}${test && test(v) ? ' dedans' : ''}${series.every((s) => !s.res.compte(v)) ? ' col-impossible' : ''}`, title: String(v),
      onclick: () => { lu = v; lecture.innerHTML = phrase(v); o.surClic && o.surClic(v); },
    }, ...series.map((s, i) => el('i', { style: { height: s.res.compte(v) ? `max(1px, ${(s.res.proba(v) / max) * 100}%)` : '0', background: s.couleur || COULEURS_SERIES[i] } })),
    el('span', {}, (v === choisie || k === valeurs.length - 1 || (k % pas === 0 && valeurs.length - 1 - k >= pas)) ? String(v) : ''))));
    if (series.length) poserAxe(graphe, { max: max * 100, entier: false, format: (x) => `${nombre(x, 1)} %` });
    lecture.innerHTML = lu !== null && series.length ? phrase(lu) : '';
  }

  const api = {
    changer(series) { o.series = series; lu = null; dessiner(); }, // nouvelles séries : la phrase de lecture d'avant s'efface
    choisir(v) { choisie = v; if (v !== null && v !== undefined) lu = v; dessiner(); },
    aide,
    zone(t) { test = t; dessiner(); },
    tableau(v, t, titreTest = '') {
      const lignes = o.series.map((s, i) => {
        const m = s.res.moyenne();
        const cellules = [];
        if (v !== null && v !== undefined) cellules.push(`<td>${texteChance(s.res.chance(v))}</td>`);
        if (t) cellules.push(`<td>${texteChance(s.res.chanceSi(t))}</td>`);
        cellules.push(`<td>${nombre(enNombre(m), 3)}</td>`);
        return `<tr><th><span class="pastille" style="background:${s.couleur || COULEURS_SERIES[i]}"></span>${s.nom}</th>${cellules.join('')}</tr>`;
      }).join('');
      const tetes = [];
      if (v !== null && v !== undefined) tetes.push(`<th>faire ${v}</th>`);
      if (t) tetes.push(`<th>${titreTest}</th>`);
      tetes.push('<th>moyenne</th>');
      return `<table class="tableau-chances"><tr><th></th>${tetes.join('')}</tr>${lignes}</table>`;
    },
  };
  dessiner();
  return api;
}
export { fraction };
