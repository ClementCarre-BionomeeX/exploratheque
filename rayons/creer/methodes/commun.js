// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « 🛠️ Les méthodes des écrivains ».
import { ajouterBoutonLire } from '../lire.js';
import { echapper } from '../../../commun/outils.js';

export { source } from './faits.js';

/** Mot savant avec sa petite bulle d'explication */
export const mot = (m, def) => `<span class="mot" data-def="${echapper(def)}">${m}</span>`;

/** Encadré « Ce n'est pas obligatoire » que chaque livre répète à sa façon */
export const libre = (html) => `<div class="encadre em-libre">🌈 ${html}</div>`;

/**
 * Prépare un livre : ajoute « 🔊 Lis-moi » à chaque page (et après chaque majTexte),
 * sans rien changer d'autre. Renvoie la définition modifiée.
 */
export function preparer(def) {
  const monter = def.monter;
  def.monter = async (zone, livre) => {
    zone.classList.add('em-appli');
    const majTexte = livre.majTexte.bind(livre);
    livre.majTexte = () => { majTexte(); ajouterBoutonLire(livre); };
    return monter ? monter(zone, livre) : {};
  };
  // À chaque arrivée sur une page, app.nouvellePage() (si l'appli en a une) efface ce qu'un « Montre-moi » de la page
  // d'avant a allumé (animation, vérification, dé…) : rien ne déborde sur la page suivante (ECRIRE-UN-LIVRE.md).
  for (const p of def.pages) {
    const entree = p.entree;
    p.entree = (app, livre) => { ajouterBoutonLire(livre); if (app && app.nouvellePage) app.nouvellePage(); if (entree) entree(app, livre); };
  }
  return def;
}

/** Lecture / écriture sûres dans le stockage de l'appareil (rien n'est envoyé ailleurs) */
export function lireStockage(cle, defaut) {
  try { const t = localStorage.getItem(cle); return t ? JSON.parse(t) : defaut; } catch { return defaut; }
}
export function garderStockage(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; } catch { return false; }
}

/** Normalise un texte pour comparer des mots : minuscules, sans accents, sans ponctuation */
export function simplifier(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Imprime une feuille propre (titre + texte en lignes) : seule cette feuille apparaît sur le papier */
export function imprimer(titre, texte) {
  document.querySelector('.em-impression')?.remove();
  const feuille = document.createElement('div');
  feuille.className = 'em-impression';
  feuille.innerHTML = `<h1>${echapper(titre)}</h1><pre>${echapper(texte)}</pre><p class="em-pied">L'Exploratheque — Créer et raconter</p>`;
  document.body.append(feuille);
  document.body.classList.add('em-imprime');
  const finir = () => { document.body.classList.remove('em-imprime'); feuille.remove(); window.removeEventListener('afterprint', finir); };
  window.addEventListener('afterprint', finir);
  window.print();
  return feuille;
}
