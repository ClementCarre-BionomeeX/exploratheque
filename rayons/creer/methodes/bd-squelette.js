// SPDX-License-Identifier: LGPL-3.0-or-later
// Transforme un plan (liste de scènes) en squelette de BD (format de rayons/creer/bd/format.js) :
// une case par scène, avec un récitatif qui rappelle ce qui s'y passe. L'enfant dessine ensuite dans l'atelier.
import { nouveauDocument, nouvellePage, validerDocument, adresseDocument, nouvelId } from '../bd/format.js';

const MODELE_POUR = (n) => (n <= 1 ? 1 : n <= 4 ? n : 6);
const PAR_PAGE = 6;

/** scenes : [{ texte }] dans l'ordre ; renvoie un document BD valide */
export function squeletteDepuisScenes(titre, scenes) {
  const liste = scenes.map((s) => String(s.texte || s).trim()).filter(Boolean);
  const doc = nouveauDocument({ titre: String(titre || 'Mon histoire').slice(0, 80) || 'Mon histoire', modele: MODELE_POUR(Math.min(liste.length, PAR_PAGE) || 1) });
  doc.pages = [];
  for (let i = 0; i < Math.max(liste.length, 1); i += PAR_PAGE) {
    const morceau = liste.slice(i, i + PAR_PAGE);
    const page = nouvellePage('portrait', MODELE_POUR(morceau.length || 1));
    page.cases = page.cases.slice(0, Math.max(morceau.length, 1));
    page.elements = morceau.map((t, k) => {
      const c = page.cases[k];
      return { id: nouvelId('r'), type: 'recitatif', x: c.x + 2, y: c.y + 2, w: Math.max(20, c.w - 4), h: Math.min(24, Math.max(12, c.h * 0.22)), rot: 0, miroir: false, case: c.id, calque: 'bulles', texte: `${i + k + 1}. ${t}`.slice(0, 300), couleur: '#fff3b0', police: 5 };
    });
    doc.pages.push(page);
  }
  return doc;
}

export function squeletteBD(flocon, scenesTriees) {
  return squeletteDepuisScenes(flocon.phrase || 'Mon flocon', scenesTriees(flocon));
}

export const problemes = (doc) => validerDocument(doc);
export const adresseAtelier = (doc) => adresseDocument(doc);
