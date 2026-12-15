// SPDX-License-Identifier: LGPL-3.0-or-later
// « ⚙️ Voir en code machine » dans l'atelier à blocs (étape C du processeur labyrinthe, rayon Robots) : le programme de
// l'atelier, traduit par le petit compilateur du processeur v2 (rayons/robots/logique/compilateur.js), en instructions
// de deux octets. Seulement pour une grille 5 × 5 (le périphérique du processeur) et les blocs que le compilateur sait
// traduire ; sinon, une phrase dit pourquoi. Un lien ouvre le programme dans « Mon processeur fabrique des labyrinthes ».
//   codeMachine(json, { colonnes, lignes, livre, zone })
import { el } from '../../../commun/outils.js';
import { compiler2, ROUTINES } from '../../robots/logique/compilateur.js';

export const CLE_IMPORT = 'exploratheque.generateur.import';

export function codeMachine(json, { colonnes, lignes, zone }) {
  zone.replaceChildren();
  const fermer = el('button', { class: 'petit', onclick: () => zone.replaceChildren() }, '✖ Fermer');
  if (colonnes !== 5 || lignes !== 5) {
    zone.append(el('div', { class: 'encadre ab-code' }, el('p', { html: `⚙️ Le processeur v2 du rayon Robots a un labyrinthe de <b>5 × 5</b> cases. Choisis « Grille 5 × 5 » pour voir ton programme en code machine.` }), fermer));
    return null;
  }
  const r = compiler2(json);
  const corps = el('div', { class: 'encadre ab-code' });
  if (!r.ok) {
    corps.append(el('p', {}, '⚙️ Le petit compilateur du processeur v2 ne sait pas (encore) tout traduire :'), el('ul', {}, ...r.erreurs.map((e) => el('li', {}, e.phrase))), fermer);
    zone.append(corps);
    return r;
  }
  try { localStorage.setItem(CLE_IMPORT, JSON.stringify(json)); } catch { /* stockage bloqué : le lien ouvrira un programme vide */ }
  const lignesCode = r.lignes.map((l) => `${l.etiquette ? `${l.etiquette.split(', ').map((e) => (e.startsWith('R:') ? `— sous-programme : ${ROUTINES[e.slice(2)]}` : `${e} :`)).join(' ')}\n` : ''}${String(l.adresse).padStart(3)}  ${String(l.code).padStart(3)} ${String(l.arg).padStart(3)}   ${l.nom}${l.variable ? ` (${l.variable})` : ''}`).join('\n');
  corps.append(el('p', { html: `⚙️ Ton programme, traduit pour le <b>processeur v2</b> : <b>${r.instructions} instructions</b> de deux octets (${r.taille} cases de la mémoire), plus ${r.finDonnees - r.taille} cases de travail.` }),
    el('pre', { class: 'ab-code-liste' }, lignesCode),
    el('p', { html: '<a href="livre.html?l=robots/processeur-generateur&depuis=atelier#p9">▶ Le faire tourner sur le processeur v2</a> (livre « Mon processeur fabrique des labyrinthes »).' }), fermer);
  zone.append(corps);
  return r;
}
