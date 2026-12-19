// SPDX-License-Identifier: LGPL-3.0-or-later
// Le film « Regarder » : la méthode de référence déroulée pas à pas sur une petite grille.
// Chaque étape a son texte, affiché dans la bulle de la page de gauche (livre.dire).
//
//   const f = creerFilm({ methode, colonnes, lignes, livre, etabli: {…cfg de creerEtabli…},
//                         decor: {…} ou (image) => ({…}), intro: 'html', fin: (plateau) => 'html',
//                         bilan: (plateau) => 'html' (remplace « N passages pour C cases »), autre: false (sans hasard : pas de « 🎲 Un autre ») });
//   Une étape de dé « discret: true » (graine d'un labyrinthe de départ) n'affiche pas son résultat.
//   zone.append(f.el);  f.reprendre();  // à l'entrée de la page : redit le texte de l'étape courante
//   f.aller(k), f.suivant(), f.precedent(), f.nouveau(), f.images, f.k
//   f.bloquer(message) / f.debloquer() : « hypothèse d'abord » — le film reste à sa première image, ses boutons
//   sont éteints (compteur magique et longueur du film cachés) et un voile dit pourquoi, tant que l'hypothèse de la page n'est pas verrouillée (livre-methode.js).

import { el, hasardGraine } from '../../../commun/outils.js';
import { analyser, nomCase } from './modele.js';
import { derouler } from './methode.js';
import { creerEtabli } from './etabli.js';
import { nomValeur } from './des.js';

function nomTirage(de, v, lab) {
  if (de === 'case') return nomCase(lab, v);
  if (de === 'mur') return `le mur entre ${String(v).split('-').map((x) => nomCase(lab, Number(x))).join(' et ')}`;
  return nomValeur(de, v);
}

export function creerFilm(cfg) {
  const { methode, livre } = cfg;
  const etabli = creerEtabli({ titre: cfg.titre || 'Regarder la méthode', ...cfg.etabli });
  for (const w of Object.values(etabli.des)) w.cacherBouton(true);
  let graine = cfg.graine || 7;
  let film = null;
  let k = 0;
  let minuteur = null;

  const btnDebut = el('button', { class: 'petit', title: 'Revenir au début', onclick: () => f.aller(0) }, '⏮');
  const btnPrec = el('button', { onclick: () => f.precedent() }, '◀ Étape');
  const compte = el('span', { class: 'film-compte' });
  const btnSuiv = el('button', { class: 'principal', onclick: () => f.suivant() }, 'Étape ▶');
  const btnAuto = el('button', { onclick: () => f.auto() }, '⏵ Tout seul');
  const btnNouveau = el('button', { class: 'petit', onclick: () => f.nouveau() }, '🎲 Un autre');
  etabli.barre.append(btnDebut, btnPrec, compte, btnSuiv, btnAuto);
  if (cfg.autre !== false) etabli.barre.append(btnNouveau);
  etabli.el.classList.add('film');
  let bloque = false;
  const voile = el('div', { class: 'film-voile cache', role: 'status' });
  etabli.el.append(voile);
  const boutons = [btnDebut, btnPrec, btnSuiv, btnAuto, btnNouveau];

  function texteImage(i) {
    const im = film.images[i];
    if (!im.etape) return cfg.intro || 'Voici la grille de départ. Appuie sur <b>Étape ▶</b>.';
    let t = im.etape.texte || '';
    if (im.etape.type === 'de' && !im.etape.discret) t += `<br>🎲 Résultat : <b class="tirage">${nomTirage(im.etape.de, im.valeur, im.plateau.lab)}</b>`;
    if (i === film.images.length - 1) {
      const a = analyser(im.plateau.lab);
      const bilan = cfg.bilan ? cfg.bilan(im.plateau) : `${a.passages} passages pour ${a.cases} cases : ${a.cases} − 1 = ${a.cible}.`;
      t += `<br><b>C'est fini !</b> ${bilan} ${cfg.fin ? cfg.fin(im.plateau) : ''}`;
    }
    return t;
  }

  function decorImage(i) {
    const im = film.images[i];
    const base = typeof cfg.decor === 'function' ? cfg.decor(im, film.images, i) : { ...(cfg.decor || {}) };
    const e = im.etape;
    if (e && 'a' in e && 'b' in e && !base.murs) base.murs = [{ a: e.a, b: e.b, ton: 'bon' }];
    if (e && e.montrer) Object.assign(base, e.montrer);
    return { cible: null, ...base };
  }

  function montrerDes(i) {
    for (const [cle, w] of Object.entries(etabli.des)) {
      let v = null;
      for (let j = i; j >= Math.max(1, i - 1); j--) {
        const e = film.images[j].etape;
        if (e && e.type === 'de' && (e.cle || e.de) === cle) { v = film.images[j].valeur; break; }
      }
      w.montrer(v, v !== null && film.images[i].etape && film.images[i].etape.type === 'de');
    }
  }

  const f = {
    el: etabli.el, etabli,
    get images() { return film.images; },
    get k() { return k; },
    nouveau(nouvelleGraine) {
      graine = nouvelleGraine || (Math.floor(Math.random() * 1e9) + 1);
      film = derouler(methode, cfg.colonnes, cfg.lignes, hasardGraine(graine));
      f.aller(0);
    },
    aller(i) {
      k = Math.max(0, Math.min(film.images.length - 1, i));
      const im = film.images[k];
      etabli.montrer(im.plateau, decorImage(k));
      montrerDes(k);
      compte.textContent = `${k} / ${film.images.length - 1}`;
      btnPrec.disabled = bloque || k === 0; btnDebut.disabled = bloque || k === 0;
      btnSuiv.disabled = bloque || k === film.images.length - 1;
      btnAuto.disabled = bloque; btnNouveau.disabled = bloque;
      etabli.info(im.plateau.courante !== null && im.plateau.courante !== undefined ? `Case courante : <b>${nomCase(im.plateau.lab, im.plateau.courante)}</b>` : '');
      if (livre) livre.dire(bloque ? voile.textContent : texteImage(k), !bloque && k === film.images.length - 1 ? 'bon' : '');
      etabli.el.dataset.etape = k;
      if (k === film.images.length - 1) { f.stop(); if (livre) livre.signaler('film-fini'); }
    },
    suivant() { if (!bloque) f.aller(k + 1); },
    precedent() { f.stop(); f.aller(k - 1); },
    auto() {
      if (minuteur) return f.stop();
      if (bloque) return;
      if (k === film.images.length - 1) f.aller(0);
      btnAuto.textContent = '⏸ Pause';
      minuteur = setInterval(() => f.suivant(), cfg.vitesse || 900);
    },
    stop() { clearInterval(minuteur); minuteur = null; btnAuto.textContent = '⏵ Tout seul'; },
    /** Hypothèse d'abord : le film attend au départ, boutons éteints, tant que l'hypothèse n'est pas verrouillée */
    bloquer(message = '🔒 Le film attend ton hypothèse : verrouille-la d\'abord.') {
      bloque = true; f.stop();
      voile.textContent = message; voile.classList.remove('cache');
      etabli.el.classList.add('film-bloque');
      // le compteur magique (« cases − 1 ») et la longueur du film (« 0 / 640 ») souffleraient la réponse
      if (etabli.compteur) etabli.compteur.el.classList.add('cache');
      compte.classList.add('cache');
      f.aller(0);
    },
    debloquer() {
      if (!bloque) return;
      bloque = false;
      voile.classList.add('cache'); etabli.el.classList.remove('film-bloque');
      if (etabli.compteur) etabli.compteur.el.classList.remove('cache');
      compte.classList.remove('cache');
      for (const b of boutons) b.disabled = false;
      f.aller(k);
    },
    get bloque() { return bloque; },
    /** À appeler en arrivant sur la page : redit le texte de l'étape courante */
    reprendre() { f.aller(k); },
    quitter() { f.stop(); },
  };
  film = derouler(methode, cfg.colonnes, cfg.lignes, hasardGraine(graine));
  return f;
}
