// SPDX-License-Identifier: LGPL-3.0-or-later
// « À toi de jouer » : l'enfant fabrique, on note tout en silence (gestes + dés),
// puis « J'ai terminé — Valide mon labyrinthe » : le juge rejoue la méthode avec ses dés,
// montre un ralenti de ce qu'il a fait et s'arrête sur la première erreur utilisée.
//
//   const j = creerJeu({
//     methode, colonnes, lignes, livre,
//     etabli: { des: […], pile, liste, compteur },     // voir etabli.js
//     decor: (plateau) => ({ … }),                       // voir dessin.js
//     geste(plateau, a, b) { return { type: 'casser', a, b } },  // toucher un mur → action (ou null)
//     gesteCase(plateau, i) { … },                       // toucher une case (facultatif)
//     boutons: [{ texte: '↩ Reculer', action: (plateau, jeu) => ({ type: 'reculer' }) }],  // jeu.etabli.des.direction.valeur…
//     sauvegarde: 'jeu',                                 // clé livre.garder (facultatif)
//   });
//   zone.append(j.el);  j.reprendre();
//   j.journal, j.plateau, j.valider(), j.recommencer()

import { el } from '../../../commun/outils.js';
import { nomCase } from './modele.js';
import { nouveauPlateau, appliquer } from './methode.js';
import { creerEtabli } from './etabli.js';
import { Journal } from './journal.js';
import { juger } from './juge.js';

export function creerJeu(cfg) {
  const { methode, livre } = cfg;
  const journal = new Journal((cfg.sauvegarde && livre && livre.lire(cfg.sauvegarde, [])) || []);
  let plateau = null;
  let etat = 'jeu';
  let minuteur = null;
  let verdict = null;

  const etabli = creerEtabli({
    titre: cfg.titre || 'À toi de jouer',
    ...cfg.etabli,
    surMur: (a, b) => {
      if (etat !== 'jeu') return;
      const action = cfg.geste ? cfg.geste(plateau, a, b) : { type: plateau.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b };
      if (action) noter(action);
    },
    surCase: (i) => {
      if (etat !== 'jeu' || !cfg.gesteCase) return;
      const action = cfg.gesteCase(plateau, i);
      if (action) noter(action);
    },
    surDe: (v, entree) => { if (etat === 'jeu') noter(entree, false); },
  });
  etabli.el.classList.add('jeu');

  const boutonsMethode = (cfg.boutons || []).map((b) => el('button', {
    class: b.classe || '',
    onclick: () => { if (etat === 'jeu') { const a = b.action(plateau, j); if (a) noter(a); } },
  }, b.texte));
  const btnAnnuler = el('button', { onclick: () => { journal.annuler(); sauver(); reconstruire(); } }, '↶ Annuler');
  let confirmer = null;
  const btnRecommencer = el('button', { class: 'petit', onclick: () => {
    if (!confirmer) {
      btnRecommencer.textContent = 'Sûr ? Touche encore';
      confirmer = setTimeout(() => { confirmer = null; btnRecommencer.textContent = '⟲ Recommencer'; }, 3000);
      return;
    }
    clearTimeout(confirmer); confirmer = null; btnRecommencer.textContent = '⟲ Recommencer';
    j.recommencer();
  } }, '⟲ Recommencer');
  const btnValider = el('button', { class: 'vert valider', onclick: () => j.valider() }, '✔ J\'ai terminé — Valide mon labyrinthe');
  const barreJeu = el('div', { class: 'rangee barre-jeu' }, ...boutonsMethode, btnAnnuler, btnRecommencer, btnValider);
  const btnPasser = el('button', { onclick: () => finRalenti() }, '⏭ Passer le ralenti');
  const btnRevenir = el('button', { class: 'principal', onclick: () => j.revenir() }, '↩ Revenir à mon labyrinthe');
  const btnReprendre = el('button', { onclick: () => j.reprendreAvantErreur() }, '✂ Reprendre juste avant l\'erreur');
  const barreVerdict = el('div', { class: 'rangee barre-verdict cache' }, btnPasser, btnReprendre, btnRevenir);
  etabli.barre.append(barreJeu, barreVerdict);

  function sauver() { if (cfg.sauvegarde && livre) livre.garder(cfg.sauvegarde, journal.entrees); }
  function noter(entree, refaire = true) {
    journal.noter(entree); sauver();
    if (refaire) reconstruire(); else majBoutons();
  }
  function plateauApres(entrees) {
    const p = nouveauPlateau(methode, cfg.colonnes, cfg.lignes);
    for (const e of entrees) appliquer(methode, p, e);
    return p;
  }
  function decor(p, extra = {}) {
    const d = typeof cfg.decor === 'function' ? cfg.decor(p) : { ...(cfg.decor || {}) };
    return { ...d, ...extra };
  }
  function majBoutons() { btnAnnuler.disabled = journal.nbActions() === 0; }
  function reconstruire() {
    plateau = plateauApres(journal.effectif());
    etabli.montrer(plateau, decor(plateau, { cible: 'murs' }));
    etabli.info(plateau.courante !== null && plateau.courante !== undefined ? `Case courante : <b>${nomCase(plateau.lab, plateau.courante)}</b>` : '');
    majBoutons();
    if (cfg.apres) cfg.apres(plateau, j);
  }
  function mode(m) {
    etat = m;
    etabli.el.dataset.etat = m;
    barreJeu.classList.toggle('cache', m !== 'jeu');
    barreVerdict.classList.toggle('cache', m === 'jeu');
    btnPasser.classList.toggle('cache', m !== 'ralenti');
    btnRevenir.classList.toggle('cache', m !== 'verdict');
    btnReprendre.classList.toggle('cache', !(m === 'verdict' && verdict && verdict.erreur));
    for (const w of Object.values(etabli.des)) w.activer(m === 'jeu');
  }

  // ----- Le ralenti -----
  function ralenti() {
    mode('ralenti');
    etabli.info('🎬 Ralenti');
    const eff = verdict.eff;
    const fin = verdict.erreur ? verdict.erreur.indice : eff.length;
    const pas = Math.max(90, Math.min(450, 9000 / Math.max(1, fin)));
    let i = 0;
    let p = nouveauPlateau(methode, cfg.colonnes, cfg.lignes);
    etabli.montrer(p, decor(p, { cible: null }));
    if (livre) livre.dire('🎬 Je rejoue ce que tu as fait, au ralenti…');
    minuteur = setInterval(() => {
      if (i >= fin) { finRalenti(); return; }
      const e = eff[i++];
      if (e.type === 'de') { const w = etabli.des[e.de]; if (w) w.montrer(e.valeur, true); return; }
      appliquer(methode, p, e);
      const murs = 'a' in e ? [{ a: e.a, b: e.b, ton: 'bon' }] : [];
      etabli.montrer(p, decor(p, { cible: null, murs }));
    }, pas);
  }
  function finRalenti() {
    clearInterval(minuteur); minuteur = null;
    mode('verdict');
    const v = verdict;
    etabli.el.dataset.verdict = v.ok ? 'ok' : v.erreur ? 'erreur' : 'manque';
    if (v.ok) {
      const p = plateauApres(v.eff);
      etabli.montrer(p, decor(p, { cible: null }));
      if (livre) {
        livre.dire(`<b>Bravo !</b> Tu as suivi la méthode sans te tromper. ${cfg.bravo || 'Ton labyrinthe est parfait : tout est relié et il n\'y a aucune boucle.'}`, 'bon');
        livre.reussir(cfg.sauvegarde || 'jeu');
        livre.signaler('valide', v);
      }
      return;
    }
    if (v.erreur) {
      const er = v.erreur;
      const p = plateauApres(v.eff.slice(0, er.indice));
      const murs = [];
      if (er.fait && 'a' in er.fait) murs.push({ a: er.fait.a, b: er.fait.b, ton: 'erreur' });
      if (er.attendu && 'a' in er.attendu) murs.push({ a: er.attendu.a, b: er.attendu.b, ton: 'bon', attendu: true });
      const cases = {};
      if (p.courante !== null && p.courante !== undefined) cases[p.courante] = 'attention';
      etabli.montrer(p, decor(p, { cible: null, murs, cases }));
      etabli.info(`Arrêt sur l'erreur${p.courante !== null && p.courante !== undefined ? ` : case <b>${nomCase(p.lab, p.courante)}</b>` : ''}`);
      for (const w of Object.values(etabli.des)) w.montrer(null);
      const lancer = v.eff.slice(0, er.indice).reverse().find((e) => e.type === 'de');
      if (lancer && etabli.des[lancer.de]) etabli.des[lancer.de].montrer(lancer.valeur);
      if (livre) {
        livre.dire(`<b>Oups, ici ça ne suit plus la méthode.</b><br>${er.message}<br><small>En rouge : ce que tu as fait. En vert pointillé : ce qu'il fallait faire.</small>`, 'erreur');
        livre.signaler('erreur', v);
      }
      return;
    }
    const p = plateauApres(v.eff);
    const at = v.manque.attendu;
    etabli.montrer(p, decor(p, { cible: null, murs: at && 'a' in at ? [{ a: at.a, b: at.b, ton: 'attention', attendu: true }] : [] }));
    if (livre) livre.dire(`Pour l'instant, tout est juste ! ${v.manque.message}`, 'attention');
  }

  const j = {
    el: etabli.el, etabli, journal, colonnes: cfg.colonnes, lignes: cfg.lignes,
    get plateau() { return plateau; },
    get etat() { return etat; },
    get verdict() { return verdict; },
    valider() {
      verdict = juger(methode, cfg.colonnes, cfg.lignes, journal.entrees);
      ralenti();
      return verdict;
    },
    revenir() { clearInterval(minuteur); mode('jeu'); reconstruire(); if (livre) livre.taire(); },
    /** Enlève l'erreur et tout ce qui suit, pour repartir du bon endroit */
    reprendreAvantErreur() {
      if (!verdict || !verdict.erreur) return j.revenir();
      journal.entrees = verdict.eff.slice(0, verdict.erreur.indice);
      sauver(); j.revenir();
    },
    recommencer() {
      journal.vider(); sauver();
      for (const w of Object.values(etabli.des)) w.montrer(null);
      j.revenir();
    },
    reprendre() { if (etat === 'jeu') reconstruire(); },
    quitter() { if (etat !== 'jeu') j.revenir(); },
  };
  mode('jeu');
  reconstruire();
  return j;
}
