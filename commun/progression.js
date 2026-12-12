// SPDX-License-Identifier: LGPL-3.0-or-later
// Progression sauvegardée dans le navigateur (localStorage).
// Rien ne part sur Internet : tout reste sur la tablette ou l'ordinateur.

const CLE = 'exploratheque.progression.v1';

function lire() {
  try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; }
}
function ecrire(donnees) {
  try { localStorage.setItem(CLE, JSON.stringify(donnees)); } catch { /* navigation privée : tant pis */ }
}

/** Progression d'un livre : { pagesVues: [..], dernierePage, termine, reussites: {..}, donnees: {..} } */
export function progressionLivre(id) {
  const p = lire()[id] || {};
  return { pagesVues: p.pagesVues || [], dernierePage: p.dernierePage || 0, termine: !!p.termine, reussites: p.reussites || {}, donnees: p.donnees || {} };
}

export function majLivre(id, changement) {
  const tout = lire();
  const actuel = progressionLivre(id);
  tout[id] = { ...actuel, ...changement(actuel) };
  ecrire(tout);
  return tout[id];
}

export function toutesProgressions() { return lire(); }

export function effacerTout() { try { localStorage.removeItem(CLE); } catch { /* rien */ } }
