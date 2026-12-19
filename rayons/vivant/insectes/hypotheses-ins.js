// SPDX-License-Identifier: LGPL-3.0-or-later
// Petits outils de la planche Insectes pour « hypothèse d'abord, réponse ensuite » (règle de Clément du 19/12) :
// ce que l'appli montrerait (curseur, résultat, bouton « Montre-moi ») reste masqué tant que l'hypothèse
// de la page n'est pas verrouillée. Le composant lui-même est commun/hypothese.js.

/** Masque (flou, intouchable) ou démasque un morceau de l'appli */
export function masquer(noeud, oui) {
  if (!noeud) return;
  noeud.classList.toggle('ins-masque', !!oui);
  if (oui) noeud.setAttribute('aria-hidden', 'true'); else noeud.removeAttribute('aria-hidden');
  for (const x of [noeud, ...noeud.querySelectorAll('input, button')]) if (x.matches('input, button')) x.disabled = !!oui;
}

/** Vrai tant que l'hypothèse attend sa réponse */
export const attend = (h) => !!h && h.etat === 'question';

/** Un bouton « Montre-moi » qui montrerait la réponse : il ne marche qu'après le verrou */
export function apresHypothese(livre, h, faire) {
  if (attend(h)) { livre.dire('🔬 D\'abord ton hypothèse (dans le texte) : verrouille-la, puis on regarde.', 'attention'); return; }
  faire();
}

/** Masque chaque morceau du corps de l'appli (pas le corps lui-même, qui sert à toutes les pages) */
export function masquerContenu(corps, oui) { for (const x of corps.children) masquer(x, oui); }
