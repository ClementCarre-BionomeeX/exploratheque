// SPDX-License-Identifier: LGPL-3.0-or-later
// La fabrique de personnages (fenêtre de l'atelier) : on choisit chaque partie, on voit le résultat tout de suite.
//   const fiche = await ouvrirFabrique(conteneur, ficheDeDepart);   // null si on annule
import { el } from '../../../commun/outils.js';
import { CHOIX_PERSO, COULEURS_PERSO, PERSO_DEFAUT, normaliserPerso, svgPersonnage, LARGEUR_PERSO, HAUTEUR_PERSO } from './personnage.js';

const PARTIES = [
  { cle: 'expression', titre: 'Humeur' },
  { cle: 'tete', titre: 'Tête' },
  { cle: 'peau', titre: 'Peau', couleurs: 'peau' },
  { cle: 'yeux', titre: 'Yeux' },
  { cle: 'couleurYeux', titre: 'Couleur des yeux', couleurs: 'yeux' },
  { cle: 'cheveux', titre: 'Cheveux' },
  { cle: 'couleurCheveux', titre: 'Couleur des cheveux (et du pelage)', couleurs: 'cheveux' },
  { cle: 'oreilles', titre: 'Oreilles' },
  { cle: 'corps', titre: 'Corps' },
  { cle: 'habits', titre: 'Habits' },
  { cle: 'couleurHabits', titre: 'Couleur des habits', couleurs: 'habits' },
  { cle: 'couleurBas', titre: 'Couleur du pantalon', couleurs: 'habits' },
  { cle: 'accessoire', titre: 'Accessoire' },
];

export const vignettePerso = (fiche, opts = {}) => `<svg viewBox="-6 -8 ${LARGEUR_PERSO + 12} ${HAUTEUR_PERSO + 10}" class="vignette-perso" aria-hidden="true">${svgPersonnage(fiche, opts)}</svg>`;

export function ouvrirFabrique(conteneur, depart = null) {
  return new Promise((fini) => {
    const fiche = normaliserPerso(depart || { ...PERSO_DEFAUT, nom: '' });
    if (!depart) fiche.nom = '';
    const apercu = el('div', { class: 'fab-apercu' });
    const nom = el('input', { type: 'text', class: 'fab-nom', maxlength: '40', placeholder: 'Son nom', value: fiche.nom, 'aria-label': 'Nom du personnage' });
    const choix = el('div', { class: 'fab-choix' });
    const maj = () => { apercu.innerHTML = vignettePerso(fiche); };
    const dessinerChoix = () => {
      choix.replaceChildren(...PARTIES.map((p) => {
        const liste = p.couleurs
          ? COULEURS_PERSO[p.couleurs].map((c) => el('button', { type: 'button', class: `fab-couleur${fiche[p.cle] === c ? ' actif' : ''}`, style: `background:${c}`, title: c, 'aria-label': `${p.titre} ${c}`, onclick: () => { fiche[p.cle] = c; maj(); dessinerChoix(); } }))
          : CHOIX_PERSO[p.cle].map((c) => el('button', { type: 'button', class: `fab-option${fiche[p.cle] === c.id ? ' actif' : ''}`, 'data-partie': p.cle, 'data-valeur': c.id, onclick: () => { fiche[p.cle] = c.id; maj(); dessinerChoix(); } },
            p.cle === 'expression' ? `${c.icone} ${c.nom}` : c.nom));
        return el('fieldset', { class: 'fab-partie' }, el('legend', {}, p.titre), ...liste);
      }));
    };
    const hasard = () => {
      for (const p of PARTIES) {
        const l = p.couleurs ? COULEURS_PERSO[p.couleurs] : CHOIX_PERSO[p.cle].map((c) => c.id);
        fiche[p.cle] = l[Math.floor(Math.random() * l.length)];
      }
      maj(); dessinerChoix();
    };
    const fermer = (resultat) => { fenetre.remove(); fini(resultat); };
    const fenetre = el('div', { class: 'bd-fenetre fab', role: 'dialog', 'aria-label': 'Fabrique de personnages' },
      el('div', { class: 'bd-fenetre-boite' },
        el('h3', {}, '🧑‍🎨 La fabrique de personnages'),
        el('div', { class: 'fab-corps' },
          el('div', { class: 'fab-gauche' }, apercu, nom,
            el('button', { type: 'button', onclick: hasard }, '🎲 Au hasard')),
          choix),
        el('div', { class: 'bd-fenetre-boutons' },
          el('button', { type: 'button', onclick: () => fermer(null) }, '✖ Annuler'),
          el('button', { type: 'button', class: 'principal fab-garder', onclick: () => { fiche.nom = nom.value.trim() || 'Sans nom'; fermer(normaliserPerso(fiche)); } }, '✔ Garder ce personnage'))));
    maj(); dessinerChoix();
    conteneur.append(fenetre);
    nom.focus({ preventScroll: true });
  });
}
