// =====================================================================
//  Comparateur : plusieurs résultats exacts côte à côte, colonne par colonne
// =====================================================================
//   const cmp = creerComparateur(zone, {
//     series: [{ nom, res, couleur }],    // res = Resultat du moteur (des.js)
//     surClic(v),                          // on touche une colonne
//   });
//   cmp.changer(series)        nouvelles séries
//   cmp.choisir(v)             met une valeur en avant
//   cmp.zone(test)             colore les colonnes dont la valeur vérifie test(v) (ex. au moins 16)
//   cmp.tableau(v | null, test | null) → HTML d'un tableau des chances (pour une valeur, ou pour un test)
// =====================================================================
import { el, nombre } from '../../../commun/outils.js';
import { texteChance } from './ui.js';
import { enNombre, fraction } from './des.js';

export const COULEURS_SERIES = ['#b8432f', '#2f6db5', '#2e8b57', '#7d4fb3'];

export function creerComparateur(zone, options) {
  const o = { series: [], ...options };
  let choisie = null;
  let test = null;
  const legende = el('div', { class: 'recettes-legende' });
  const graphe = el('div', { class: 'comparateur' });
  zone.append(legende, graphe);

  function dessiner() {
    const series = o.series;
    legende.replaceChildren(...series.map((s, i) => el('span', {}, el('span', { class: 'pastille', style: { background: s.couleur || COULEURS_SERIES[i] } }), el('b', {}, s.nom))));
    const valeurs = [...new Set(series.flatMap((s) => s.res.valeurs))].sort((a, b) => a - b);
    const max = Math.max(...series.flatMap((s) => s.res.valeurs.map((v) => s.res.proba(v))));
    // Une étiquette toutes les « pas » colonnes, selon la place disponible
    const largeur = graphe.clientWidth ? graphe.clientWidth / valeurs.length : 30;
    const pas = valeurs.length > 60 || largeur < 5 ? 10 : valeurs.length > 30 || largeur < 9 ? 5 : valeurs.length > 22 || largeur < 19 ? 2 : 1;
    graphe.replaceChildren(...valeurs.map((v, k) => el('div', {
      class: `cmp-col${v === choisie ? ' choisie' : ''}${test && test(v) ? ' dedans' : ''}`, title: String(v),
      onclick: () => o.surClic && o.surClic(v),
    }, ...series.map((s, i) => el('i', { style: { height: `${(s.res.proba(v) / max) * 100}%`, background: s.couleur || COULEURS_SERIES[i] } })),
    el('span', {}, (v === choisie || k === valeurs.length - 1 || (k % pas === 0 && valeurs.length - 1 - k >= pas)) ? String(v) : ''))));
  }

  const api = {
    changer(series) { o.series = series; dessiner(); },
    choisir(v) { choisie = v; dessiner(); },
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
