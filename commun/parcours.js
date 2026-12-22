// SPDX-License-Identifier: LGPL-3.0-or-later
// La page des parcours (parcours.html) :
//   - sans paramètre : la liste des parcours, avec la progression du joueur actif ;
//   - ?p=<id> : l'arbre du parcours, qui pousse vers le haut comme un arbre des technologies : les premiers livres en bas,
//     le livre-but tout en haut. Chaque livre : ✔ lu, commencé, prêt à lire (prérequis lus) ou plus tard (grisé, mais ouvrable).
import { el } from './outils.js';
import { toutesProgressions, majLivre } from './progression.js';
import { demarrer as demarrerSynchro } from './synchro.js';
import { parcours, livres, arbre, avant, pourquoi, etat, suivant, nombreLus, adresse, trouverParcours, parcoursChoisi, choisirParcours } from './parcours-graphe.js';
import './telephone.js'; // <html data-ecran="telephone"> (commun/telephone.js)

const ETATS = {
  lu: { marque: '✔', texte: 'Lu' },
  commence: { marque: '•', texte: 'Commencé' },
  pret: { marque: '★', texte: 'Prêt à lire' },
  'plus-tard': { marque: '', texte: 'Plus tard' },
};

const zone = document.getElementById('parcours');
const params = new URLSearchParams(location.search);

{
  const bouton = window.Profils.bouton('./');
  document.querySelector('.barre-parcours').append(bouton);
  window.addEventListener('exploratheque-synchro', (e) => { if (e.detail.changeActif || e.detail.recharger) location.reload(); });
  demarrerSynchro();
}

/** Ouvre un livre depuis le parcours (le parcours devient celui du joueur) */
function ouvrir(cle, idParcours) {
  choisirParcours(idParcours);
  const l = livres.get(cle);
  // Un gros livre à part (l'Atelier de chimie) ne garde pas de progression : l'ouvrir d'ici le compte comme lu
  if (l.livre.url) majLivre(cle, (a) => ({ pagesVues: a.pagesVues.length ? a.pagesVues : [0], termine: true }));
  location.href = adresse(cle);
}

function barreProgres(lus, total) {
  return el('div', { class: 'progres-parcours', title: `${lus} livres lus sur ${total}` },
    el('div', { class: 'progres-jauge' }, el('span', { style: { width: `${Math.round((100 * lus) / total)}%` } })),
    el('b', { class: 'progres-texte' }, `${lus} / ${total} livres`));
}

// ---------- La liste des parcours ----------
function liste() {
  const prog = toutesProgressions();
  const choisi = parcoursChoisi();
  document.title = 'Parcours — L\'Exploratheque';
  zone.append(el('p', { class: 'parcours-intro' },
    'Un parcours, c\'est un chemin de livres : on commence par ceux du bas, et chaque livre prépare les suivants, jusqu\'au livre-but tout en haut. Tu peux toujours ouvrir n\'importe quel livre : le parcours te conseille seulement le prochain.'));
  const grille = el('div', { class: 'cartes-parcours' });
  for (const def of parcours) {
    if (!livres.has(def.but)) continue; // but pas encore dans les catalogues
    const a = arbre(def);
    const lus = nombreLus(a, prog);
    const but = livres.get(def.but);
    grille.append(el('a', {
      class: `carte-parcours${choisi?.id === def.id ? ' choisi' : ''}`, href: `parcours.html?p=${def.id}`, 'data-parcours': def.id,
      style: { '--c': def.couleur },
    },
    el('span', { class: 'carte-icone' }, def.icone),
    el('span', { class: 'carte-corps' },
      el('b', { class: 'carte-titre' }, def.titre),
      choisi?.id === def.id ? el('span', { class: 'carte-choisi' }, 'ton parcours') : null,
      el('span', { class: 'carte-pitch' }, def.pitch),
      el('span', { class: 'carte-but' }, `🏁 But : ${but.livre.titre}`),
      barreProgres(lus, a.cles.size))));
  }
  zone.append(grille);
}

// ---------- Un parcours : l'arbre ----------
function unParcours(def) {
  const prog = toutesProgressions();
  const a = arbre(def);
  const lus = nombreLus(a, prog);
  const conseil = suivant(a, prog);
  document.title = `${def.titre} — Parcours — L'Exploratheque`;
  const tete = el('section', { class: 'tete-parcours', style: { '--c': def.couleur } },
    el('a', { class: 'bouton petit tous', href: 'parcours.html' }, '◀ Tous les parcours'),
    el('h2', {}, el('span', { class: 'carte-icone' }, def.icone), def.titre),
    el('p', {}, def.pitch),
    el('div', { class: 'legende' }, ...Object.entries(ETATS).map(([k, e]) => el('span', { class: `pastille-etat ${k}` }, el('i', {}, e.marque), e.texte))));
  // Toujours visible en haut quand on fait défiler l'arbre : la progression et le livre suivant conseillé
  const collant = el('div', { class: 'collant-parcours' },
    barreProgres(lus, a.cles.size),
    conseil
      ? el('button', { class: 'principal suivant-conseille', 'data-livre': conseil, onclick: () => ouvrir(conseil, def.id) },
        '👉 Livre suivant conseillé : ', el('b', {}, livres.get(conseil).livre.titre))
      : el('p', { class: 'parcours-fini' }, '🎉 Bravo, tu as lu tout le parcours !'));

  const arbreDiv = el('div', { class: 'arbre-parcours' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('fils-arbre');
  arbreDiv.append(svg);
  const noeuds = new Map();
  arbreDiv.append(el('div', { class: 'etage-nom haut' }, '🏁 Le but'));
  for (let i = a.rangees.length - 1; i >= 0; i--) {
    const rangee = el('div', { class: 'etage', 'data-etage': i + 1 }, el('div', { class: 'etage-titre' }, i === 0 ? 'Pour commencer' : `Étage ${i + 1}`));
    for (const cle of a.rangees[i]) {
      const { livre, rayon } = livres.get(cle);
      const e = etat(cle, prog);
      const raisons = avant(cle).map((x) => `• ${livres.get(x).livre.titre} : ${pourquoi(cle, x)}`);
      const n = el('a', {
        class: `noeud ${e}${cle === conseil ? ' conseille' : ''}${cle === def.but ? ' but' : ''}`,
        href: adresse(cle), 'data-livre': cle, 'data-etat': e,
        style: { '--c': livre.couleur || rayon.couleur },
        title: `${livre.titre} — ${ETATS[e].texte}${raisons.length ? `\nÀ lire avant :\n${raisons.join('\n')}` : ''}`,
      },
      el('span', { class: 'noeud-icone' }, livre.icone || '📘'),
      el('span', { class: 'noeud-texte' }, el('b', {}, livre.titre), el('small', {}, rayon.titre)),
      el('span', { class: `noeud-etat ${e}`, title: ETATS[e].texte }, ETATS[e].marque));
      n.addEventListener('click', (ev) => { if (ev.ctrlKey || ev.metaKey || ev.button === 1) return; ev.preventDefault(); ouvrir(cle, def.id); });
      noeuds.set(cle, n);
      rangee.append(n);
    }
    arbreDiv.append(rangee);
  }
  arbreDiv.append(el('div', { class: 'etage-nom bas' }, '🌱 Les premiers livres sont en bas : l\'arbre pousse vers le haut'));
  zone.append(tete, collant, arbreDiv);

  // Les fils : de chaque livre vers ses prérequis (en dessous). Redessinés quand la page change de taille.
  const dessinerFils = () => {
    const base = arbreDiv.getBoundingClientRect();
    svg.setAttribute('width', base.width);
    svg.setAttribute('height', base.height);
    svg.replaceChildren();
    if (getComputedStyle(svg).display === 'none') return;
    for (const [cle, n] of noeuds) {
      const r = n.getBoundingClientRect();
      for (const p of avant(cle)) {
        const m = noeuds.get(p);
        if (!m) continue;
        const q = m.getBoundingClientRect();
        const x1 = r.left + r.width / 2 - base.left, y1 = r.bottom - base.top;
        const x2 = q.left + q.width / 2 - base.left, y2 = q.top - base.top;
        const dy = Math.max(20, (y2 - y1) / 2);
        const fil = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        fil.setAttribute('d', `M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`);
        fil.setAttribute('class', prog[p]?.termine ? 'fil lu' : 'fil');
        svg.append(fil);
      }
    }
  };
  dessinerFils();
  new ResizeObserver(dessinerFils).observe(arbreDiv);
  document.fonts?.ready.then(dessinerFils);

  // On arrive sur le livre conseillé (ou sur le livre demandé : parcours.html?p=…&l=rayon/id)
  const cible = noeuds.get(params.get('l')) || noeuds.get(conseil);
  if (cible) {
    cible.classList.toggle('ici', cible.dataset.livre === params.get('l'));
    requestAnimationFrame(() => cible.scrollIntoView({ block: 'center' }));
  }
}

const def = trouverParcours(params.get('p'));
if (def && livres.has(def.but)) unParcours(def);
else liste();
