// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés par les livres de la planche « Ce que je crée m'appartient » :
// appli à scènes, bouton « 🔊 Lis-moi » sur chaque page, encadrés « Ce que dit la loi », petite toile de dessin,
// impression d'une carte (certificat, autocollants).
import { el } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
import { ajouterBoutonLire } from '../lire.js';
import { F, citer } from './faits.js';

export { el };

/** Ajoute « 🔊 Lis-moi » à chaque page d'un livre (après son entree) */
export function avecLecture(def) {
  for (const p of def.pages) {
    const entree = p.entree;
    p.entree = (app, livre) => { if (entree) entree(app, livre); ajouterBoutonLire(livre); };
  }
  return def;
}

/** Une appli simple : un titre, un corps qu'on remplace à chaque page, une ligne d'info */
export function appli(zone, classe = '') {
  zone.classList.add('appli-droits');
  if (classe) zone.classList.add(classe);
  const titre = el('div', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-droits' });
  const info = el('div', { class: 'info-droits', 'aria-live': 'polite' });
  zone.append(titre, corps, info);
  return {
    zone, corps, scene: null,
    titre(t) { titre.innerHTML = t; },
    info(t, ton = '') { info.innerHTML = t; info.className = `info-droits ${ton}`; },
    vider(nom = null) { corps.replaceChildren(); info.innerHTML = ''; info.className = 'info-droits'; this.scene = nom; },
  };
}

/** Encadré « Ce que dit la loi » repliable, à mettre dans l'appli */
export function encadreLoi(...cles) {
  return el('details', { class: 'loi-repli' }, el('summary', {}, '📜 Ce que dit vraiment la loi'),
    el('div', { html: cles.map((c) => citer(c)).join('') }));
}
/** Texte d'un fait en note de bas de page (HTML) */
export const source = (cle) => `<small class="note-source">Source : ${F[cle].ref}.</small>`;

/** Une petite toile de dessin au doigt ou à la souris. Renvoie { noeud, toile, vide(), effacer(), image(), surTrait } */
export function toileDessin({ largeur = 360, hauteur = 260, couleurs = ['#2b2620', '#c0392b', '#2f6db5', '#2e8b57', '#d07a00', '#7d4fb3'] } = {}) {
  const toile = el('canvas', { class: 'toile-droits', width: largeur, height: hauteur, 'aria-label': 'Zone de dessin' });
  const ctx = toile.getContext('2d');
  const etat = { couleur: couleurs[0], epaisseur: 5, traits: 0, dessine: false, dernier: null };
  const fond = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, largeur, hauteur); };
  fond();
  const point = (e) => { const r = toile.getBoundingClientRect(); return [(e.clientX - r.left) * (largeur / r.width), (e.clientY - r.top) * (hauteur / r.height)]; };
  const api = {
    toile, etat, surTrait: null,
    vide: () => etat.traits === 0,
    effacer() { fond(); etat.traits = 0; },
    image: () => toile.toDataURL('image/png'),
    /** Trace un trait (liste de points) : utilisé par « Montre-moi » */
    tracer(points, couleur = etat.couleur) {
      ctx.strokeStyle = couleur; ctx.lineWidth = etat.epaisseur; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      etat.traits++; if (api.surTrait) api.surTrait(etat.traits);
    },
  };
  toile.addEventListener('pointerdown', (e) => {
    e.preventDefault(); toile.setPointerCapture?.(e.pointerId);
    etat.dessine = true; etat.dernier = point(e);
    ctx.fillStyle = etat.couleur; ctx.beginPath(); ctx.arc(...etat.dernier, etat.epaisseur / 2, 0, Math.PI * 2); ctx.fill();
  });
  toile.addEventListener('pointermove', (e) => {
    if (!etat.dessine) return;
    const p = point(e);
    ctx.strokeStyle = etat.couleur; ctx.lineWidth = etat.epaisseur; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(...etat.dernier); ctx.lineTo(...p); ctx.stroke();
    etat.dernier = p;
  });
  const fin = () => { if (!etat.dessine) return; etat.dessine = false; etat.traits++; if (api.surTrait) api.surTrait(etat.traits); };
  toile.addEventListener('pointerup', fin); toile.addEventListener('pointercancel', fin); toile.addEventListener('pointerleave', fin);
  const palette = el('div', { class: 'palette-droits rangee' },
    ...couleurs.map((c, i) => el('button', { class: 'pastille-couleur', style: { background: c }, 'aria-label': `Couleur ${i + 1}`, 'aria-pressed': String(i === 0),
      onclick: (e) => { etat.couleur = c; palette.querySelectorAll('.pastille-couleur').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } })),
    el('button', { onclick: () => api.effacer() }, '🧽 Tout effacer'));
  api.noeud = el('div', { class: 'toile-cadre' }, toile, palette);
  return api;
}

/** Imprime un seul morceau de la page (certificat, planche d'autocollants) */
export function imprimer(noeud) {
  let zone = document.getElementById('impression-droits');
  if (!zone) { zone = el('div', { id: 'impression-droits' }); document.body.append(zone); }
  zone.replaceChildren(noeud.cloneNode(true));
  document.body.classList.add('imprime-droits');
  const fin = () => { document.body.classList.remove('imprime-droits'); window.removeEventListener('afterprint', fin); };
  window.addEventListener('afterprint', fin);
  window.print();
  setTimeout(fin, 1500); // certains navigateurs n'envoient pas afterprint
}

/** Une rangée de grands boutons de réponse */
export function boutonsReponse(choix, surChoix) {
  return el('div', { class: 'reponses-droits' }, ...choix.map(([val, texte, classe = '']) =>
    el('button', { class: `reponse ${classe}`, 'data-reponse': val, onclick: (e) => surChoix(val, e.currentTarget) }, texte)));
}

/**
 * Une ligne de questionnaire « hypothèse d'abord » (règle de Clément du 19/12) : on touche UNE réponse, elle est
 * verrouillée (plus moyen de recliquer jusqu'à la bonne), puis la comparaison explique sans juger.
 * choix = [[valeur, texte]] ; explication(reponse) = le pourquoi (HTML) ; apres(bilan, { restaure }) comme hypothese().
 * Chaque ligne garde son id dans « 📒 Tes hypothèses » ; h.montrer() sert aux « Montre-moi » (rien n'est noté).
 */
export function ligneHypothese(livre, { id, choix, reponse, explication = () => '', apres, question = '', mot = 'La loi dit' }) {
  const texte = (v) => (choix.find(([x]) => x === v) || [v, v])[1];
  const h = hypothese({
    livre, id, compact: true, question,
    choix: choix.map(([v, t]) => ({ v, t })),
    reponse,
    comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient :' : `🤔 Ton hypothèse : <b>${texte(pari)}</b>. ${mot} :`} <b>${texte(vrai)}</b>. ${explication(vrai)}`,
    expliquer: (vrai) => explication(vrai),
    apres,
  });
  h.el.classList.add('ligne-hypothese');
  return h;
}
