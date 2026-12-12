// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « 📜 Mythes, légendes et genres » :
//   - un panneau « cartes + détail » (toucher une carte montre son contenu) ;
//   - un quiz à boutons ;
//   - la fabrication d'une BD squelette (une case par étape) ouverte dans l'atelier (#bd=…) ;
//   - une frise d'étapes à toucher.
import { el, echapper } from '../../../commun/outils.js';
import { adresseDocument } from '../bd/format.js';
import { planDeBD } from '../histoire/exemples-source.js';
import { lireFiches, ficheVersPersoBD } from '../histoire/commun.js';

/** Panneau de cartes : cartes = [{ id, icone, nom, html }] ; renvoie { racine, choisir(id) } */
export function panneauCartes(cartes, { surChoix = () => {}, colonnes = 150, classe = '' } = {}) {
  const grille = el('div', { class: `my-cartes ${classe}`, style: { gridTemplateColumns: `repeat(auto-fill, minmax(${colonnes}px, 1fr))` } });
  const detail = el('div', { class: 'my-detail', 'aria-live': 'polite' });
  const choisir = (id) => {
    const c = cartes.find((x) => x.id === id);
    if (!c) return;
    for (const b of grille.children) b.classList.toggle('actif', b.dataset.carte === id);
    detail.innerHTML = typeof c.html === 'function' ? c.html() : c.html;
    surChoix(c);
  };
  grille.append(...cartes.map((c) => el('button', { type: 'button', class: 'my-carte', 'data-carte': c.id, onclick: () => choisir(c.id) },
    el('span', { class: 'my-icone' }, c.icone || ''), el('span', {}, c.nom))));
  return { racine: el('div', { class: 'my-panneau' }, grille, detail), choisir, detail };
}

/** Quiz : questions = [{ q, bonne, explication }], choix = [[valeur, texte]] */
export function quiz(questions, choix, { surFin = () => {}, livre } = {}) {
  let i = 0, bons = 0;
  const zone = el('div', { class: 'my-quiz' });
  const dessiner = () => {
    if (i >= questions.length) {
      zone.replaceChildren(el('p', { class: 'hs-phrase grande' }, `Fini ! ${bons} bonne(s) réponse(s) sur ${questions.length}.`),
        el('button', { type: 'button', 'data-role': 'rejouer', onclick: () => { i = 0; bons = 0; dessiner(); } }, '↺ Rejouer'));
      surFin(bons, questions.length);
      return;
    }
    const q = questions[i];
    const retour = el('p', { class: 'hs-dit' });
    const boutons = el('div', { class: 'hs-choix' }, ...choix.map(([v, t]) => el('button', { type: 'button', 'data-v': v, onclick: () => {
      if (boutons.dataset.repondu) return;
      boutons.dataset.repondu = '1';
      const ok = v === q.bonne || (Array.isArray(q.bonne) && q.bonne.includes(v));
      if (ok) bons++;
      for (const b of boutons.children) { if (b.dataset.v === v) b.classList.add(ok ? 'bon' : 'faux'); if (b.dataset.v === q.bonne || (Array.isArray(q.bonne) && q.bonne.includes(b.dataset.v))) b.classList.add('bon'); }
      retour.innerHTML = `${ok ? '✔ Oui !' : '✘ Pas tout à fait.'} ${q.explication || ''}`;
      suivant.classList.remove('cache');
      if (livre) livre.signaler('reponse', { ok, i });
    } }, t)));
    const suivant = el('button', { type: 'button', class: 'principal cache', 'data-role': 'suivante', onclick: () => { i++; dessiner(); } }, 'Question suivante ▶');
    zone.replaceChildren(el('div', { class: 'hs-etiquette' }, `Question ${i + 1} sur ${questions.length}`), el('p', { class: 'hs-phrase grande' }, q.q), boutons, retour, suivant);
  };
  dessiner();
  return zone;
}

/** Les fiches personnage (du livre « Le héros et ce qu'il veut ») qui ont un nom */
export const fichesNommees = () => lireFiches().filter((f) => f.nom && !f.exemple);

/** BD squelette (une case par étape) → adresse de l'atelier */
export async function adresseBD(etapes, { titre = 'Mon histoire', fiche = null, decor = 'foret' } = {}) {
  const doc = planDeBD(etapes.map((e) => ({ nom: e.nom, texte: e.texte })), { titre, heros: fiche ? ficheVersPersoBD(fiche) : null, decor });
  return adresseDocument(doc);
}

/** Bouton « 🎨 En BD dans l'atelier » : etapes() renvoie [{ nom, texte }] au moment du clic */
export function boutonBD(etapes, options = {}) {
  return el('button', { type: 'button', class: 'vert grand', 'data-role': 'en-bd', onclick: async () => {
    const o = typeof options === 'function' ? options() : options;
    location.href = await adresseBD(etapes(), o);
  } }, '🎨 En faire une BD dans l\'atelier');
}

/** Frise d'étapes à toucher : etapes = [{ id, nom, couleur }], texte(etape) → HTML affiché pour l'étape choisie */
export function friseEtapes(etapes, texte, { surChoix = () => {} } = {}) {
  const rangee = el('div', { class: 'my-frise' });
  const detail = el('div', { class: 'my-detail' });
  let actuelle = etapes[0].id;
  const choisir = (id) => {
    actuelle = id;
    for (const b of rangee.children) b.classList.toggle('actif', b.dataset.etape === id);
    detail.innerHTML = texte(etapes.find((e) => e.id === id));
    surChoix(id);
  };
  rangee.append(...etapes.map((e, i) => el('button', { type: 'button', class: 'my-etape', 'data-etape': e.id, style: { '--c': e.couleur || 'var(--rayon-creer)' }, onclick: () => choisir(e.id) },
    el('b', {}, String(i + 1)), el('span', {}, e.nom))));
  choisir(actuelle);
  return { racine: el('div', { class: 'my-panneau' }, rangee, detail), choisir, actuelle: () => actuelle, redessiner: () => choisir(actuelle) };
}

export const esc = echapper;
