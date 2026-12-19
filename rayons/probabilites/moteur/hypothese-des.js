// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » pour les livres de dés (règle de Clément du 19/12, voir ECRIRE-UN-LIVRE.md).
// Le composant commun « 🔬 Mon hypothèse » (commun/hypothese.js), plus ce dont les livres de dés ont besoin :
//   - un VOILE sur ce qui dit la réponse dans l'appli (escalier, comparateur, contours pointillés exacts…) :
//     flouté jusqu'au verrou ;
//   - les boutons du texte marqués data-apres="<id>" (souvent des « Montre-moi » qui donneraient la réponse)
//     restent bloqués jusqu'au verrou ;
//   - en quittant la page, tous les voiles s'en vont (pagesAvecVoiles) : rien ne déborde sur la page suivante.
//
//   import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';
//   texte : `<div data-hypothese="d20-15"></div> … <div data-quand="hypothese-d20-15" class="cache">la réponse…</div>`
//   entree(app, livre) {
//     hypotheseDes(livre, app, { id: 'd20-15', question: '…', choix: […], pourquoi: […], reponse: 'moins',
//       voile: [app.zoneEscalier, [app.sim.racine, 'proba-voile-exact']],   // nœud (flouté) ou [nœud, classe]
//       reveler: () => app.regler({ seuil: 15 }) });
//   }
//   pages: pagesAvecVoiles([ … ]),
//
// Le composant est rangé dans son élément : `document.querySelector('.hypothese').hypothese.parier(v)` (tests).
import { placerHypothese, hypothese } from '../../../commun/hypothese.js';

const voiles = new WeakMap(); // app → Set de [nœud, classe]

function poser(app, liste) {
  const faits = liste.filter(Boolean).map((x) => (Array.isArray(x) ? x : [x, 'proba-voile'])).filter(([n]) => n);
  if (!voiles.has(app)) voiles.set(app, new Set());
  for (const v of faits) voiles.get(app).add(v);
  return faits;
}

/**
 * Une hypothèse dans le texte de la page (dans <div data-hypothese="id">), ou ailleurs avec `dans: nœud`.
 * options : celles de commun/hypothese.js, plus
 *   voile: [nœud | [nœud, classe]] ou () => [...]   ce qui est flouté jusqu'au verrou ;
 *   apres: true (défaut)                               bloque les boutons data-apres="<id>" du texte jusqu'au verrou ;
 *   dans: nœud                                         (facultatif) où le mettre, au lieu de data-hypothese.
 */
export function hypotheseDes(livre, app, options) {
  const { voile = [], dans = null, ...o } = options;
  const liste = poser(app || {}, typeof voile === 'function' ? voile() : voile);
  const boutons = () => (livre.zoneTexte ? [...livre.zoneTexte.querySelectorAll(`[data-apres="${o.id}"]`)] : []);
  const fermer = () => { for (const [n, c] of liste) n.classList.add(c); for (const b of boutons()) { b.disabled = true; b.title = 'Verrouille d\'abord ton hypothèse'; } };
  const ouvrir = () => { for (const [n, c] of liste) n.classList.remove(c); for (const b of boutons()) { b.disabled = false; b.title = ''; } };
  fermer();
  const opts = {
    ...o,
    reveler: async (pari, x) => { ouvrir(); return o.reveler ? o.reveler(pari, x) : undefined; },
    recommencer: () => { fermer(); if (o.recommencer) o.recommencer(); },
  };
  let h;
  if (dans) { h = hypothese({ ...opts, livre }); dans.replaceChildren(h.el); } else h = placerHypothese(livre, opts);
  h.el.hypothese = h;
  return h;
}

/** Enlève tous les voiles posés par les hypothèses (en quittant une page) */
export function sansVoiles(app) {
  const s = app && voiles.get(app);
  if (!s) return;
  for (const [n, c] of s) n.classList.remove(c);
  s.clear();
}

/** Chaque page enlève ses voiles en sortant (à mettre autour du tableau des pages d'un livre) */
export function pagesAvecVoiles(pages) {
  for (const p of pages) {
    const sortie = p.sortie;
    p.sortie = (app, livre) => { if (sortie) sortie(app, livre); sansVoiles(app); };
  }
  return pages;
}
