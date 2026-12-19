// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli des livres « Sortir du labyrinthe » : un plateau, des panneaux (compteurs, fil, liste à visiter),
// un lecteur de film (étape par étape, texte dans la bulle) et le mode souris (brouillard).
//
//   export default livreChemins({ titre, sousTitre, pages: [ { chapitre, titre, texte, entree(app, livre), … } ] });
//
// Sur chaque page, l'appli est vidée puis la page l'arrange avec :
//   app.voir(S)                       S = { lab, depart, sortie } (voir labyrinthes.js : scene())
//   app.montrer(image, options)       dessine une image d'un chercheur (voir chercheurs.js) ; options : { nombres: 'dist' | 'score' | 'h',
//                                     degrade: true (cases teintées selon le nombre), fil: false, souris: true (brouillard) }
//   app.film(images, options)         le lecteur pas à pas (◀ Étape ▶, Tout seul), texte de chaque étape dans la bulle
//   app.animer(images, pas, fin)      petite animation (Montre-moi)
//   app.panneaux({ compteurs, pile, liste })   les panneaux à montrer ; app.boutons([...]) ; app.surCase = (i) => …
//
// Hypothèse d'abord (règle de Clément, 19/12) : une page peut porter
//   hypothese: (app, livre) => ({ id, question, rappel, nombre | choix, pourquoi, reponse, reveler, … })  (ou une liste)
// (options de commun/hypothese.js ; le texte contient <div data-hypothese="<id>"></div>). Si la page a un film
// (app.film), le lecteur attend au départ, boutons éteints, jusqu'au verrou ; au verrou il saute à la fin
// (finFilm: false pour rester au départ). `reponse` peut être (pari, images) => valeur lue dans le film.

import { el } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { Plateau, nomCase } from '../boite/modele.js';

// le cap de la souris : déduit de son dernier pas (on le retient pour chaque scène)
const derniersPas = new WeakMap();
import { creerEtabli } from '../boite/etabli.js';
import { creerPile } from '../boite/listes.js';

/** Une couleur douce entre bleu (t = 0) et jaune-orangé (t = 1) */
export function teinte(t) {
  const x = Math.max(0, Math.min(1, t));
  return `hsl(${Math.round(205 - 165 * x)} 75% ${Math.round(84 - 6 * x)}%)`;
}
export const BOUCHEE = '#9c8b73';
const COTES = ['#bcd7f5', '#f7c6dc'];

/** Les cases que la souris ne voit pas : tout sauf ce qu'elle a déjà visité (et sa case) */
export function brouillard(lab, im) {
  const vu = new Set(im.vus || []);
  if (im.courante !== null && im.courante !== undefined) vu.add(im.courante);
  const r = [];
  for (let c = 0; c < lab.n; c++) if (!vu.has(c)) r.push(c);
  return r;
}

/** Image → plateau + décor pour dessin.js */
export function plateauEtDecor(S, im, o = {}) {
  const { lab, depart, sortie } = S;
  const p = new Plateau(lab.colonnes, lab.lignes); p.lab = lab;
  p.courante = im.courante ?? null;
  p.visitees = new Set(im.vus || []);
  p.pile = o.fil === false ? [] : (im.pile || []);
  p.liste = im.liste || [];
  const decor = { fil: o.fil !== false && !!im.pile, cases: {}, etiquettes: { [depart]: '🏠', [sortie]: '🧀' }, teintes: {}, mursCasses: false };
  // le pion est une souris ; elle regarde là où elle vient d'aller (ou là où le chercheur regarde)
  {
    const avant = derniersPas.get(S) || { c: null, cap: 'est' };
    let cap = im.regard || im.cap || avant.cap;
    if (!im.regard && p.courante !== null && avant.c !== null && avant.c !== p.courante) { const d = lab.direction ? lab.direction(avant.c, p.courante) : null; if (d) cap = d; }
    derniersPas.set(S, { c: p.courante, cap });
    decor.souris = { cap };
  }
  const valeur = (c) => {
    if (o.nombres === 'h') return im.scores && im.scores[c] ? im.scores[c].h : null;
    if (o.nombres === 'score') return im.scores && im.scores[c] ? im.scores[c].g + im.scores[c].h : null;
    if (o.nombres === 'dist') return im.dist ? im.dist[c] : null;
    return null;
  };
  if (o.nombres) {
    const vals = [];
    for (let c = 0; c < lab.n; c++) { const v = valeur(c); if (v !== null && v !== undefined) { p.numeros[c] = v; vals.push(v); } }
    if (o.degrade && vals.length) {
      const mi = Math.min(...vals); const ma = Math.max(...vals);
      for (let c = 0; c < lab.n; c++) if (p.numeros[c] !== null && (o.degrade === 'tout' || p.liste.includes(c) || o.nombres === 'dist')) decor.teintes[c] = teinte(ma === mi ? 0 : (p.numeros[c] - mi) / (ma - mi));
    }
  }
  if (im.cote) for (const [c, k] of Object.entries(im.cote)) decor.teintes[c] = COTES[k];
  for (const c of im.bouchees || []) decor.teintes[c] = BOUCHEE;
  for (const c of im.orange || []) decor.cases[c] = 'attention';
  for (const c of im.nouvelles || []) decor.cases[c] = 'erreur';
  if (im.marques) decor.traits = Object.entries(im.marques).map(([k, n]) => { const [a, b] = k.split('-').map(Number); return { a, b, n }; });
  if (im.chemin) for (const c of im.chemin) decor.cases[c] = 'bon';
  for (const [c, t] of Object.entries(o.cases || {})) decor.cases[c] = t;
  if (o.souris) decor.voile = brouillard(lab, im);
  if (o.cible) decor.cible = o.cible;
  if (o.fleches) decor.fleches = o.fleches;
  if (o.regard && im.regard && p.courante !== null) { const v = lab.voisin(p.courante, im.regard); if (v !== null) decor.fleches = [...(decor.fleches || []), [p.courante, v]]; }
  return { p, decor };
}

/** Le panneau des compteurs */
export function creerCompteurs() {
  const corps = el('div', { class: 'compteur-corps' });
  const boite = el('div', { class: 'panneau ch-compteurs' }, el('div', { class: 'panneau-titre' }, 'Compteurs'), corps);
  return {
    el: boite,
    montrer({ explorees = null, pas = null, chemin = null } = {}) {
      const l = (nom, v, titre) => (v === null || v === undefined ? '' : `<div class="compteur-ligne" title="${titre}"><span>${nom}</span><b>${v}</b></div>`);
      corps.innerHTML = l('Cases regardées', explorees, 'cases déjà visitées, ou sorties de la liste')
        + l('Pas du pion', pas, 'pas faits par la souris, allers-retours compris')
        + l('Chemin trouvé', chemin, 'longueur du chemin, en pas');
    },
  };
}

/** Le panneau « à visiter » : la liste rangée, avec le score de chaque case */
export function creerListeScores() {
  const titre = el('div', { class: 'panneau-titre' }, 'À visiter');
  const corps = el('div', { class: 'liste-corps' });
  const boite = el('div', { class: 'panneau liste ch-liste' }, titre, corps);
  return {
    el: boite,
    montrer(lab, im, { mode = im.mode, max = 9 } = {}) {
      titre.textContent = mode === 'onde' ? 'La file (on sort la première)' : 'À visiter (plus petit score d\'abord)';
      const l = im.liste || [];
      boite.dataset.taille = l.length;
      if (!l.length) { corps.replaceChildren(el('span', { class: 'pile-vide' }, 'vide')); return; }
      const sc = (c) => {
        const s = im.scores && im.scores[c]; if (!s) return '';
        if (mode === 'onde') return `${s.g}`;
        if (mode === 'glouton') return `${s.h}`;
        return `${s.g}+${s.h}=${s.g + s.h}`;
      };
      const vus = l.slice(0, max).map((c, k) => el('span', { class: `liste-case${k === 0 ? ' tete' : ''}` }, nomCase(lab, c), el('small', {}, ` ${sc(c)}`)));
      if (l.length > max) vus.push(el('span', { class: 'pile-plus' }, `… +${l.length - max}`));
      corps.replaceChildren(...vus);
    },
  };
}

/** Le lecteur pas à pas */
export function creerLecteur({ livre, montrer }) {
  let images = []; let k = 0; let minuteur = null; let opts = {}; let bloque = null;
  const btnDebut = el('button', { class: 'petit', title: 'Revenir au début', onclick: () => L.aller(0) }, '⏮');
  const btnPrec = el('button', { onclick: () => { L.stop(); L.aller(k - 1); } }, '◀ Étape');
  const compte = el('span', { class: 'film-compte' });
  const btnSuiv = el('button', { class: 'principal', onclick: () => L.aller(k + 1) }, 'Étape ▶');
  const btnAuto = el('button', { onclick: () => L.auto() }, '⏵ Tout seul');
  const L = {
    el: el('div', { class: 'rangee ch-lecteur' }, btnDebut, btnPrec, compte, btnSuiv, btnAuto),
    get k() { return k; }, get images() { return images; },
    charger(ims, o = {}) { L.stop(); images = ims; opts = o; L.aller(0); },
    aller(i) {
      if (!images.length) return;
      k = Math.max(0, Math.min(images.length - 1, i));
      const fin = k === images.length - 1;
      montrer(images[k], k);
      compte.textContent = `${k} / ${images.length - 1}`;
      btnPrec.disabled = !!bloque || k === 0; btnDebut.disabled = !!bloque || k === 0; btnSuiv.disabled = !!bloque || fin; btnAuto.disabled = !!bloque;
      if (bloque) { if (livre) livre.dire(bloque, ''); return; }
      const t = k === 0 && opts.intro ? `${opts.intro}<br>${images[0].texte}` : images[k].texte;
      if (livre) livre.dire(t + (fin && opts.fin ? ` ${opts.fin}` : ''), fin ? 'bon' : '');
      if (fin) { L.stop(); if (livre) livre.signaler('film-fini'); }
    },
    /** Hypothèse d'abord : le film reste au départ, boutons éteints, jusqu'au verrou */
    bloquer(message = '🔒 Le film attend ton hypothèse : verrouille-la d\'abord.') { L.stop(); bloque = message; L.el.classList.add('ch-bloque'); L.el.title = message; L.aller(0); },
    debloquer(redessiner = true) { if (!bloque) return; bloque = null; L.el.classList.remove('ch-bloque'); L.el.title = ''; if (redessiner) L.aller(k); else for (const b of [btnDebut, btnPrec, btnSuiv, btnAuto]) b.disabled = false; },
    get bloque() { return !!bloque; },
    auto() {
      if (bloque) return;
      if (minuteur) { L.stop(); return; }
      if (k === images.length - 1) L.aller(0);
      btnAuto.textContent = '⏸ Pause';
      minuteur = setInterval(() => L.aller(k + 1), opts.vitesse || 700);
    },
    stop() { clearInterval(minuteur); minuteur = null; btnAuto.textContent = '⏵ Tout seul'; },
  };
  return L;
}

export function livreChemins(cfg) {
  return {
    titre: cfg.titre,
    sousTitre: cfg.sousTitre,
    monter(zone, livre) {
      const app = { livre, S: null, options: {}, dernier: null };
      const nom = (c) => (app.S ? nomCase(app.S.lab, c) : String(c));
      app.etabli = creerEtabli({ titre: '', surCase: (i) => app.surCase && app.surCase(i) });
      app.compteurs = creerCompteurs();
      app.pile = creerPile({ titre: 'Le fil (la pile)', nom });
      app.liste = creerListeScores();
      app.etabli.cote.append(app.compteurs.el, app.pile.el, app.liste.el);
      app.etabli.el.classList.add('ch-etabli');
      app.lecteur = creerLecteur({ livre, montrer: (im) => app.montrer(im) });
      zone.append(app.etabli.el);
      // « 🐭 Écrire ma méthode en blocs » : l'atelier à blocs, mode Sortir (avec le programme de ce livre s'il en a un)
      const prog = { 'main-sur-le-mur': 'main-droite', tremaux: 'tremaux', 'a-etoile': 'a-etoile' }[livre && livre.id];
      const haut = app.etabli.el.querySelector('.etabli-haut');
      if (haut) {
        haut.append(el('a', {
          class: 'bouton voir-blocs ch-blocs', href: `livre.html?l=labyrinthes/atelier-blocs&mode=sortir${prog ? `&souris=${prog}` : ''}`,
          title: 'Écrire ta propre méthode pour sortir, avec des blocs, et l\'essayer sur des labyrinthes',
        }, '🐭 Écrire ma méthode en blocs'));
      }

      app.panneaux = ({ compteurs = false, pile = false, liste = false } = {}) => {
        app.compteurs.el.classList.toggle('cache', !compteurs);
        app.pile.el.classList.toggle('cache', !pile);
        app.liste.el.classList.toggle('cache', !liste);
        app.etabli.el.classList.toggle('sans-cote', !compteurs && !pile && !liste);
      };
      /** Les boîtes « Mon hypothèse » de la page (voir l'en-tête) ; un film attend le verrou */
      app.poserHypotheses = (pg) => {
        const liste = [].concat(typeof pg.hypothese === 'function' ? pg.hypothese(app, livre) : pg.hypothese).filter(Boolean);
        const film = app.lecteur.images.length > 0 && app.lecteur.el.isConnected;
        if (film && liste.length) app.lecteur.bloquer();
        const images = () => app.lecteur.images;
        app.hyps = liste.map((o) => placerHypothese(livre, {
          ...o,
          reponse: typeof o.reponse === 'function' ? (pari, r) => o.reponse(pari, film ? images() : r) : o.reponse,
          reveler: async (pari, ctx) => {
            if (film) { app.lecteur.debloquer(); if (!ctx.restaure && o.finFilm !== false) app.lecteur.aller(images().length - 1); }
            return o.reveler ? o.reveler(pari, ctx) : undefined;
          },
        }));
        app.hyp = app.hyps[0];
      };
      app.stop = () => {
        app.lecteur.stop();
        if (app.minuteur) { clearInterval(app.minuteur); app.minuteur = null; }
      };
      app.vider = () => {
        app.stop();
        app.lecteur.debloquer(false); app.lecteur.el.remove(); app.hyp = null; app.hyps = [];
        app.etabli.titre(''); app.etabli.info(''); app.etabli.barre.replaceChildren();
        app.surCase = null; app.options = {}; app.dernier = null;
        app.panneaux({});
      };
      app.voir = (S) => { app.S = S; app.montrer({ courante: null }); };
      /** Dessine une image (et met les panneaux à jour) */
      app.montrer = (im, o = app.options) => {
        app.dernier = { im, o };
        const { p, decor } = plateauEtDecor(app.S, im, o);
        app.etabli.dessin.dessiner(p, decor);
        app.compteurs.montrer({
          explorees: im.bouchees ? im.bouchees.length : im.vus ? im.vus.length : null,
          pas: im.pas ?? null,
          chemin: im.chemin ? im.chemin.length - 1 : null,
        });
        if (im.bouchees) app.compteurs.el.querySelector('.compteur-ligne span').textContent = 'Cases bouchées';
        app.pile.montrer(o.pileTrace ? (im.pile || []) : (im.pile || []));
        app.liste.montrer(app.S.lab, im, { mode: im.mode || o.mode });
      };
      app.redessiner = () => { if (app.dernier) app.montrer(app.dernier.im, { ...app.dernier.o, souris: !!app.options.souris }); };
      app.film = (images, o = {}) => {
        app.etabli.barre.prepend(app.lecteur.el);
        app.lecteur.charger(images, o);
      };
      app.animer = (images, pas = 120, fin) => {
        app.stop();
        let i = 0;
        app.montrer(images[0]);
        app.minuteur = setInterval(() => {
          i++;
          if (i >= images.length) { clearInterval(app.minuteur); app.minuteur = null; if (fin) fin(); return; }
          app.montrer(images[i]);
        }, pas);
      };
      app.boutons = (liste) => {
        for (const b of liste) {
          const bt = el('button', { class: b.classe || '', onclick: () => b.action(bt) }, b.texte);
          if (b.titre) bt.title = b.titre;
          app.etabli.barre.append(bt);
        }
      };
      /** Le bouton « 🐭 Mode souris » : brouillard sur tout ce qui n'a pas été vu */
      app.boutonSouris = (surChange) => {
        app.boutons([{
          texte: '🐭 Mode souris', classe: 'ch-souris', titre: 'Ne voir que ce que la souris a déjà vu',
          action: (bt) => { app.options = { ...app.options, souris: !app.options.souris }; bt.setAttribute('aria-pressed', String(!!app.options.souris)); app.redessiner(); if (surChange) surChange(app.options.souris); },
        }]);
      };
      app.vider();
      return app;
    },
    pages: cfg.pages.map((pg) => ({
      ...pg,
      entree(app, livre) { app.vider(); if (pg.entree) pg.entree(app, livre); if (pg.hypothese) app.poserHypotheses(pg); },
      sortie(app, livre) { app.vider(); if (pg.sortie) pg.sortie(app, livre); },
    })),
  };
}

/** Lien vers un autre livre du rayon */
export const lien = (id, texte, page) => `<a href="livre.html?l=labyrinthes/${id}${page ? `#p${page}` : ''}">${texte}</a>`;
