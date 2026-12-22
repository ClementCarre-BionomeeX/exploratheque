// SPDX-License-Identifier: LGPL-3.0-or-later
// L'étagère de l'accueil : un meuble avec des rayons, chaque livre est un dos qu'on tire.
import { el } from './outils.js';
import { toutesProgressions } from './progression.js';
import { rayons } from '../rayons/catalogue.js';
import { ouvrirQuiJoue } from './qui-joue.js';
import { demarrer as demarrerSynchro } from './synchro.js';
import { parcours, arbre, nombreLus, suivant, livres as tousLivres, parcoursChoisi } from './parcours-graphe.js';
import './telephone.js'; // <html data-ecran="telephone"> : la rangée de raccourcis des rayons n'existe que sur téléphone

// Joueur actif (commun/profils.js) : bouton en haut, et écran « Qui joue ? » au premier lancement,
// à chaque visite s'il y a plusieurs joueurs, ou avec ?joueur dans l'adresse (bouton des applis).
{
  const params = new URLSearchParams(location.search);
  const bouton = window.Profils.bouton('./');
  bouton.addEventListener('click', (e) => { e.preventDefault(); ouvrirQuiJoue(); });
  document.querySelector('.entete-etagere')?.prepend(bouton);
  if (params.has('joueur') || window.Profils.doitDemander()) {
    ouvrirQuiJoue({ retour: params.get('retour') });
    if (params.has('joueur')) history.replaceState(null, '', location.pathname + location.hash);
  }
  // Dossier de la famille (seulement si un parent a branché l'appareil) : ce qui arrive d'un autre appareil
  // redessine l'étagère du joueur actif (sauf pendant « Qui joue ? », qui se redessine lui-même).
  window.addEventListener('exploratheque-synchro', (e) => {
    if (document.body.classList.contains('qui-joue-ouvert')) return;
    if (e.detail.changeActif || e.detail.recharger) location.reload();
  });
  demarrerSynchro();
}

const meuble = document.getElementById('meuble');

// Sur téléphone : une rangée de raccourcis, un par rayon, visible à l'arrivée (l'étagère est une longue liste)
document.querySelector('.entete-etagere')?.append(el('nav', { class: 'raccourcis-rayons tel-ui', 'data-tel': 'raccourcis-rayons', 'aria-label': 'Aller à un rayon' },
  ...rayons.map((r) => el('a', { href: `#${r.id}`, style: { '--c': r.couleur }, title: r.titre },
    el('span', { class: 'pastille', 'aria-hidden': 'true' }), r.titre.replace(/^(Les |Le |La |L')/, '').replace(/^./, (c) => c.toUpperCase())))));
const progressions = toutesProgressions();

function adresse(rayon, livre) {
  if (livre.url) return livre.url;
  return `livre.html?l=${rayon.id}/${livre.id}`;
}

let fiche = null;
function montrerFiche(dos, livre) {
  cacherFiche();
  fiche = el('div', { class: 'fiche-survol' }, el('b', {}, livre.titre), livre.resume ? el('div', {}, livre.resume) : null,
    livre.bientot ? el('div', { style: { color: 'var(--encre-douce)' } }, 'Ce livre est encore en train de s\'écrire.') : null);
  document.body.append(fiche);
  const r = dos.getBoundingClientRect();
  const f = fiche.getBoundingClientRect();
  fiche.style.left = `${Math.max(8, Math.min(innerWidth - f.width - 8, r.left + r.width / 2 - f.width / 2))}px`;
  fiche.style.top = `${Math.max(8, r.top - f.height - 24)}px`;
}
function cacherFiche() { fiche?.remove(); fiche = null; }

// « 🧭 Parcours » : avant les rayons, des chemins de livres guidés (parcours.html) ; on rappelle celui du joueur.
{
  const choisi = parcoursChoisi();
  let texte = [`${parcours.length} chemins de livres, des premiers jusqu'à un livre-but : de l'atome au processeur, les labyrinthes, le hasard, la science…`];
  let adresseParcours = 'parcours.html';
  if (choisi && tousLivres.has(choisi.but)) {
    const a = arbre(choisi);
    const s = suivant(a, progressions);
    texte = [el('b', {}, `${choisi.icone} ${choisi.titre}`), ` : ${nombreLus(a, progressions)} / ${a.cles.size} livres`,
      s ? ` · 👉 suivant : ${tousLivres.get(s).livre.titre}` : ' · 🎉 fini !'];
    adresseParcours = `parcours.html?p=${choisi.id}`;
  }
  meuble.append(el('a', { class: 'entree-parcours', href: adresseParcours, id: 'entree-parcours' },
    el('span', { class: 'entree-titre' }, '🧭 Parcours'),
    el('span', { class: 'entree-texte' }, ...texte),
    el('span', { class: 'entree-bouton' }, choisi ? 'Continuer ▶' : 'Choisir un parcours ▶')));
}

for (const rayon of rayons) {
  const section = el('section', { class: 'rayon', id: rayon.id },
    el('div', { class: 'rayon-titre' },
      el('span', { class: 'pastille', style: { background: rayon.couleur } }),
      el('h2', {}, rayon.titre),
      el('p', {}, rayon.description)));
  const rangee = el('div', { class: 'planches' });
  section.append(rangee);
  for (const planche of rayon.planches) {
    const livres = el('div', { class: 'livres' });
    for (const livre of planche.livres) {
      const cle = livre.url ? null : `${rayon.id}/${livre.id}`;
      const prog = cle ? progressions[cle] : null;
      const marque = prog?.termine ? '✔' : prog?.pagesVues?.length ? '•' : '';
      const dos = el(livre.bientot ? 'div' : 'a', {
        class: `dos${livre.gros ? ' gros' : ''}${livre.bientot ? ' bientot' : ''}`,
        href: livre.bientot ? null : adresse(rayon, livre),
        style: { '--c': livre.couleur || rayon.couleur, '--h': `${livre.hauteur || 170 + ((livre.titre.length * 7) % 30)}px`, '--l': livre.largeur ? `${livre.largeur}px` : null },
        'aria-label': livre.titre,
        title: livre.bientot ? `${livre.titre} (bientôt)` : null,
      },
      el('span', { class: 'marque' }, livre.icone || ''),
      el('span', { class: 'bande haut' }),
      el('span', { class: 'titre-dos' }, livre.titre),
      el('span', { class: 'bande bas' }),
      el('span', { class: `lu${prog?.termine ? '' : ' commence'}`, title: prog?.termine ? 'Livre lu jusqu\'au bout' : 'Livre commencé' }, marque));
      dos.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') montrerFiche(dos, livre); });
      dos.addEventListener('pointerleave', cacherFiche);
      dos.addEventListener('focus', () => montrerFiche(dos, livre));
      dos.addEventListener('blur', cacherFiche);
      if (!livre.bientot) {
        dos.addEventListener('click', (e) => {
          if (e.ctrlKey || e.metaKey || e.button === 1) return;
          e.preventDefault();
          cacherFiche();
          dos.classList.add('sort');
          setTimeout(() => { location.href = dos.getAttribute('href'); }, 320);
        });
      }
      livres.append(dos);
    }
    rangee.append(el('div', { class: 'planche' }, planche.titre ? el('div', { class: 'planche-nom' }, planche.titre) : null, livres));
  }
  meuble.append(section);
}

// Quand on revient avec le bouton « retour » du navigateur, le livre doit être rangé.
addEventListener('pageshow', () => document.querySelectorAll('.dos.sort').forEach((d) => d.classList.remove('sort')));
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
