// SPDX-License-Identifier: LGPL-3.0-or-later
// L'éditeur de règles en briques : des lignes « sujet | (ne… pas) | propriété | valeur », reliées par ET, OU, SAUF SI.
// Pas de texte libre : seulement des menus. Sert à annoncer une règle, à fabriquer une machine, à piéger papa.
import { el } from '../../../commun/outils.js';
import { MONDES, LIENS, propsPour, texteRegle, compiler, partDeOui, echantillon } from './briques.js';

const MAX_LIGNES = 3;

/** Une règle vide pour un monde : sa 1re ligne est « le 1er … est … » */
export function regleDeDepart(monde) {
  const si = 0; const { i: pi } = propsPour(monde, si)[0];
  return { m: monde, l: [[si, 0, pi, 0]], c: [] };
}

/**
 * Monte l'éditeur dans « zone ». options : { regle, quandChange(regle), titre }
 * Renvoie { regle(), poser(regle), element }
 */
export function monterBriques(zone, monde, { regle = null, quandChange = null, titre = 'Ta règle, ligne par ligne :' } = {}) {
  const M = MONDES[monde];
  let r = regle ? JSON.parse(JSON.stringify(regle)) : regleDeDepart(monde);
  const lignes = el('div', { class: 'br-lignes' });
  const apercu = el('div', { class: 'br-apercu', 'aria-live': 'polite' });
  const btnPlus = el('button', { class: 'petit', onclick: () => ajouter() }, '＋ ajouter une ligne');
  const racine = el('div', { class: 'br-editeur' }, el('div', { class: 'etiquette' }, titre), lignes, el('div', { class: 'rangee' }, btnPlus), apercu);
  zone.append(racine);

  const choix = (options, valeur, quand, aide) => {
    const s = el('select', { 'aria-label': aide }, ...options.map((o) => el('option', { value: o.v, selected: String(o.v) === String(valeur) }, o.t)));
    s.addEventListener('change', () => quand(s.value));
    return s;
  };

  function change() { dessiner(); if (quandChange) quandChange(r); }
  function ajouter() {
    if (r.l.length >= MAX_LIGNES) return;
    r.l.push([...r.l[r.l.length - 1]]); r.c.push('et');
    // la nouvelle ligne ne doit pas être la copie exacte : on prend la propriété suivante
    const derniere = r.l[r.l.length - 1];
    const ps = propsPour(monde, derniere[0]);
    const k = ps.findIndex(({ i }) => i === derniere[2]);
    derniere[2] = ps[(k + 1) % ps.length].i; derniere[3] = 0;
    change();
  }

  function dessiner() {
    lignes.replaceChildren(...r.l.map((ligne, k) => {
      const [si, neg, pi, vi] = ligne;
      const s = M.sujets[si];
      const ps = propsPour(monde, si);
      const p = M.props[pi];
      const enfants = [];
      if (k > 0) {
        enfants.push(choix(Object.entries(LIENS).map(([v, t]) => ({ v, t })), r.c[k - 1], (v) => { r.c[k - 1] = v; change(); }, `lien avant la ligne ${k + 1}`));
      }
      enfants.push(choix(M.sujets.map((x, i) => ({ v: i, t: x.type === 'tout' ? '📜 toute la suite :' : x.t })), si, (v) => {
        const nsi = Number(v); const nps = propsPour(monde, nsi);
        ligne[0] = nsi;
        if (!nps.some(({ i }) => i === ligne[2])) { ligne[2] = nps[0].i; ligne[3] = 0; }
        change();
      }, `sujet de la ligne ${k + 1}`));
      enfants.push(choix([{ v: 0, t: s.type === 'tout' ? 'c\'est vrai que' : '✔' }, { v: 1, t: s.type === 'tout' ? 'ce n\'est pas vrai que' : 'ne… pas' }], neg,
        (v) => { ligne[1] = Number(v); change(); }, `affirmatif ou négatif, ligne ${k + 1}`));
      enfants.push(choix(ps.map(({ p: x, i }) => ({ v: i, t: x.t })), pi, (v) => { ligne[2] = Number(v); ligne[3] = 0; change(); }, `propriété de la ligne ${k + 1}`));
      if (p.val) enfants.push(choix(p.val.map((o, i) => ({ v: i, t: o.t })), vi, (v) => { ligne[3] = Number(v); change(); }, `valeur de la ligne ${k + 1}`));
      if (r.l.length > 1) enfants.push(el('button', { class: 'petit br-enlever', 'aria-label': `enlever la ligne ${k + 1}`, onclick: () => { r.l.splice(k, 1); r.c.splice(Math.max(0, k - 1), 1); change(); } }, '✖'));
      return el('div', { class: 'br-ligne' }, ...enfants);
    }));
    btnPlus.disabled = r.l.length >= MAX_LIGNES;
    apercu.innerHTML = `« ${texteRegle(r)} »`;
  }
  dessiner();
  return {
    element: racine,
    regle: () => JSON.parse(JSON.stringify(r)),
    poser(n) { r = JSON.parse(JSON.stringify(n)); dessiner(); },
    texte: () => texteRegle(r),
    f: () => compiler(r),
  };
}

/** Combien de OUI dit une règle (sur l'échantillon du monde) : pour aider à fabriquer une bonne machine */
export function partOui(regle) { return partDeOui(compiler(regle), echantillon(regle.m)); }
