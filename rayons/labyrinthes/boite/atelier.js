// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier libre : on fabrique comme on veut, avec les outils qu'on choisit,
// puis « Valide mon labyrinthe » vérifie le résultat (relié ? boucle ? cases pas atteintes ?).
//
//   const a = creerAtelier({
//     livre, colonnes: 6, lignes: 6,
//     outils: ['murs', 'aller', 'marquer', 'colorier', 'numeroter', 'pile', 'liste'],  // ce qu'on peut faire en touchant
//     des: ['piece', 'direction', 'nombre', 'case', 'mur'],
//     familles: true,     // bouton « colorier les familles » automatiquement
//     compteur: true, taille: true (choisir la taille), sauvegarde: 'atelier' (clé livre.garder),
//     titre: 'Atelier libre', surChangement(plateau) {…},
//     grille: (colonnes, lignes) => Plateau,   // grille de départ (et de « Tout effacer ») : vide par défaut
//     texteEffacer: '🎲 Un autre',             // nom du bouton « Tout effacer »
//     tailles: [[4, 4], [8, 8]],               // les tailles proposées (avec taille: true)
//     juger: (plateau) => ({ parfait, message, ton, decor: { cases, murs } }),  // juge propre au livre (sinon jugerLibre)
//     decor: (plateau) => ({ … }),             // décor ajouté (entrée, sortie…)
//   });
//   zone.append(a.el);  a.plateau, a.valider(), a.charger(plateau)
//   a.cacherValider(oui) : hypothèse d'abord — la page fait parier avant de valider (le bouton revient en sortant)

import { el, hasard } from '../../../commun/outils.js';
import { Plateau, Labyrinthe, nomCase, DIRECTION } from './modele.js';
import { creerEtabli } from './etabli.js';
import { jugerLibre } from './juge.js';
import { NB_COULEURS } from './dessin.js';

const NOMS_OUTILS = {
  murs: '🧱 Murs', aller: '🔵 Case courante', marquer: '✔ Marquer', colorier: '🎨 Colorier',
  numeroter: '🔢 Numéroter', pile: '📚 Pile', liste: '📋 Liste',
};
const AIDE_OUTILS = {
  murs: 'Touche un mur pour le casser, touche-le encore pour le remettre.',
  aller: 'Touche une case : elle devient la case courante (le pion).',
  marquer: 'Touche une case pour la marquer « visitée » (grise), encore pour enlever la marque.',
  colorier: 'Choisis une couleur, puis touche des cases.',
  numeroter: 'Touche une case pour y écrire le numéro suivant. Touche une case numérotée pour l\'effacer.',
  pile: 'Touche une case pour la poser en haut de la pile (elle devient la case courante).',
  liste: 'Touche une case pour l\'ajouter à la liste « à visiter ».',
};

export function serialiser(p) {
  const d = { c: p.lab.colonnes, l: p.lab.lignes, passages: [...p.lab.passages], courante: p.courante, visitees: [...p.visitees], couleurs: p.couleurs, numeros: p.numeros, pile: p.pile, liste: p.liste };
  if (p.calque) d.calque = { c: p.calque.lab.colonnes, l: p.calque.lab.lignes, passages: [...p.calque.lab.passages], facteur: p.calque.facteur };
  return d;
}
export function deserialiser(d) {
  const p = new Plateau(d.c, d.l);
  p.lab.passages = new Set(d.passages); p.courante = d.courante ?? null; p.visitees = new Set(d.visitees || []);
  if (d.couleurs && d.couleurs.length === p.n) p.couleurs = d.couleurs;
  if (d.numeros && d.numeros.length === p.n) p.numeros = d.numeros;
  p.pile = d.pile || []; p.liste = d.liste || [];
  if (d.calque) { const L = new Labyrinthe(d.calque.c, d.calque.l); L.passages = new Set(d.calque.passages); p.calque = { lab: L, facteur: d.calque.facteur }; }
  return p;
}

export function creerAtelier(cfg) {
  const { livre } = cfg;
  const outils = cfg.outils || ['murs'];
  const sorteDes = cfg.des || [];
  let plateau = null;
  const sauve = cfg.sauvegarde && livre ? livre.lire(cfg.sauvegarde, null) : null;
  try { plateau = sauve ? deserialiser(sauve) : null; } catch { plateau = null; }
  const neuve = (c, l) => (cfg.grille ? cfg.grille(c, l) : new Plateau(c, l));
  if (!plateau) plateau = neuve(cfg.colonnes || 5, cfg.lignes || 5);
  let historique = [];
  let outil = outils[0];
  let couleur = 0;
  let prochainNumero = 1 + Math.max(0, ...plateau.numeros.filter((x) => x !== null));
  let familles = false;
  let verif = null;       // décor de la dernière vérification
  let tirage = null;      // décor du dernier dé (case ou mur choisi)
  let messageDe = null;   // ce que le dernier dé a dit (jusqu'au geste suivant)

  const nom = (c) => nomCase(plateau.lab, c);
  const des = sorteDes.map((de) => {
    if (de === 'nombre') return { de, titre: 'Dé à N faces', faces: () => nbFaces };
    if (de === 'case') return { de, titre: 'Case au hasard', faces: (p) => p.n, nom: (c) => nomCase(plateau.lab, c), symbole: (c) => nomCase(plateau.lab, c) };
    if (de === 'mur') return { de, titre: 'Mur au hasard', parmi: (p) => p.lab.murs().filter(([a, b]) => !p.lab.ouvert(a, b)).map(([a, b]) => `${a}-${b}`), nom: (k) => k.split('-').map((x) => nomCase(plateau.lab, Number(x))).join(' | '), symbole: () => '▮' };
    return { de };
  });
  let nbFaces = 6;

  const etabli = creerEtabli({
    titre: cfg.titre || 'Atelier',
    des,
    pile: outils.includes('pile') ? { titre: 'La pile' } : false,
    liste: outils.includes('liste') ? { titre: 'À visiter', rangs: true } : false,
    compteur: cfg.compteur !== false,
    surMur: (a, b) => {
      if (outil !== 'murs') return;
      changer(() => { if (plateau.lab.ouvert(a, b)) plateau.lab.fermer(a, b); else plateau.lab.casser(a, b); });
    },
    surCase: (c) => changer(() => toucherCase(c)),
    surDe: (v, entree, sorte) => {
      tirage = null; messageDe = null;
      if (sorte === 'case') tirage = { cases: { [v]: 'choix' } };
      if (sorte === 'mur') { const [a, b] = v.split('-').map(Number); tirage = { murs: [{ a, b, ton: 'attention', attendu: true }] }; }
      if (sorte === 'direction' && plateau.courante !== null) {
        const n = plateau.lab.voisin(plateau.courante, v);
        tirage = n === null ? null : { cases: { [n]: 'choix' } };
        messageDe = n === null ? `Le dé dit ${v} ${DIRECTION[v].fleche} : c'est le bord !` : `Le dé dit ${v} ${DIRECTION[v].fleche} : la case <b>${nom(n)}</b>`;
      }
      montrer(false);
    },
  });
  etabli.el.classList.add('atelier');

  function toucherCase(c) {
    const p = plateau;
    switch (outil) {
      case 'aller': p.courante = p.courante === c ? null : c; break;
      case 'marquer': if (p.visitees.has(c)) p.visitees.delete(c); else p.visitees.add(c); break;
      case 'colorier': p.couleurs[c] = couleur === null ? null : (p.couleurs[c] === couleur ? null : couleur); break;
      case 'numeroter': if (p.numeros[c] !== null) p.numeros[c] = null; else p.numeros[c] = prochainNumero++; majNumero(); break;
      case 'pile': p.pile.push(c); p.courante = c; break;
      case 'liste': if (!p.liste.includes(c)) p.liste.push(c); break;
      default: break;
    }
  }

  // ----- Barre d'outils -----
  const boutonsOutils = outils.length > 1 ? outils.map((o) => el('button', { class: 'petit', 'data-outil': o, onclick: () => choisirOutil(o) }, NOMS_OUTILS[o])) : [];
  const aide = el('div', { class: 'etiquette aide-outil' });
  const couleurs = el('div', { class: 'lab-choix-couleurs cache' },
    ...Array.from({ length: 8 }, (_, k) => el('button', { class: 'petit', 'data-couleur': k, title: `Couleur ${k + 1}`, onclick: () => { couleur = k; majCouleurs(); } }, el('span', { class: 'pastille-couleur', style: { background: `var(--fam-${k % NB_COULEURS})` } }))),
    el('button', { class: 'petit', 'data-couleur': 'gomme', onclick: () => { couleur = null; majCouleurs(); } }, '🧽 Gomme'));
  const numero = el('span', { class: 'etiquette' });
  const reglesNumero = el('div', { class: 'reglage cache' }, numero, el('button', { class: 'petit', onclick: () => { prochainNumero = 1; majNumero(); } }, 'Repartir de 1'));
  const reglesPile = el('div', { class: 'reglage cache' }, el('button', { class: 'petit', onclick: () => changer(() => { plateau.pile.pop(); plateau.courante = plateau.pile.length ? plateau.pile[plateau.pile.length - 1] : plateau.courante; }) }, 'Enlever le haut de la pile'));
  const reglesListe = el('div', { class: 'reglage cache' },
    el('button', { class: 'petit', onclick: () => changer(() => { if (!plateau.liste.length) return; const k = hasard(plateau.liste.length); const c = plateau.liste.splice(k, 1)[0]; plateau.courante = c; tirage = { cases: { [c]: 'choix' } }; messageDe = `Pris au hasard dans la liste : <b>${nom(c)}</b>`; }) }, '🎲 Prendre au hasard'),
    el('button', { class: 'petit', onclick: () => changer(() => { plateau.liste = []; }) }, 'Vider la liste'));
  const facesNombre = el('select', { 'aria-label': 'Nombre de faces', onchange: (e) => { nbFaces = Number(e.target.value); } },
    ...[2, 3, 4, 5, 6, 8, 10, 12, 20].map((n) => el('option', { value: n, selected: n === 6 }, `${n} faces`)));
  if (etabli.des.nombre) etabli.des.nombre.el.append(facesNombre);
  const barreOutils = el('div', { class: 'lab-outils' }, ...boutonsOutils);
  const reglages = el('div', { class: 'rangee' }, couleurs, reglesNumero, reglesPile, reglesListe);
  etabli.el.insertBefore(el('div', { class: 'atelier-outils' }, barreOutils, reglages, aide), etabli.el.children[1]);

  function choisirOutil(o) {
    outil = o;
    for (const b of boutonsOutils) b.setAttribute('aria-pressed', String(b.dataset.outil === o));
    couleurs.classList.toggle('cache', o !== 'colorier');
    reglesNumero.classList.toggle('cache', o !== 'numeroter');
    reglesPile.classList.toggle('cache', o !== 'pile');
    reglesListe.classList.toggle('cache', o !== 'liste');
    aide.textContent = AIDE_OUTILS[o] || '';
    montrer(false);
  }
  function majCouleurs() { for (const b of couleurs.children) b.setAttribute('aria-pressed', String(b.dataset.couleur === String(couleur === null ? 'gomme' : couleur))); }
  function majNumero() { numero.textContent = `Prochain numéro : ${prochainNumero}`; }

  // ----- Boutons du bas -----
  const btnAnnuler = el('button', { onclick: () => { if (historique.length) { plateau = historique.pop(); verif = null; montrer(); } } }, '↶ Annuler');
  const btnFamilles = cfg.familles ? el('button', { 'aria-pressed': 'false', onclick: () => { familles = !familles; btnFamilles.setAttribute('aria-pressed', String(familles)); montrer(false); } }, '🎨 Familles') : null;
  let confirmer = null;
  const btnEffacer = el('button', { class: 'petit', onclick: () => {
    if (!confirmer) { btnEffacer.textContent = 'Sûr ? Touche encore'; confirmer = setTimeout(() => { confirmer = null; btnEffacer.textContent = cfg.texteEffacer || '🧹 Tout effacer'; }, 3000); return; }
    clearTimeout(confirmer); confirmer = null; btnEffacer.textContent = cfg.texteEffacer || '🧹 Tout effacer';
    changer(() => { plateau = neuve(plateau.lab.colonnes, plateau.lab.lignes); prochainNumero = 1; majNumero(); });
  } }, cfg.texteEffacer || '🧹 Tout effacer');
  const choixTaille = cfg.taille ? el('select', { 'aria-label': 'Taille de la grille', onchange: (e) => {
    const [c, l] = e.target.value.split('x').map(Number);
    changer(() => { plateau = neuve(c, l); prochainNumero = 1; majNumero(); });
  } }, ...(cfg.tailles || [[3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [10, 10], [12, 12], [8, 5], [12, 8]]).map(([c, l]) =>
    el('option', { value: `${c}x${l}`, selected: c === plateau.lab.colonnes && l === plateau.lab.lignes }, `${c} × ${l}`))) : null;
  const btnValider = el('button', { class: 'vert valider', onclick: () => a.valider() }, '✔ Valide mon labyrinthe');
  etabli.barre.append(...[btnAnnuler, btnFamilles, choixTaille, btnEffacer, btnValider].filter(Boolean));
  // les dés en bande sous le plateau (le côté garde la pile, la liste et le compteur)
  if (Object.keys(etabli.des).length) {
    etabli.el.insertBefore(el('div', { class: 'atelier-des' }, ...Object.values(etabli.des).map((w) => w.el)), etabli.barre);
  }

  function changer(f) {
    const avant = plateau.copie();
    tirage = null; messageDe = null;
    f();
    historique.push(avant);
    if (historique.length > 300) historique.shift();
    verif = null;
    montrer();
  }
  function montrer(sauver = true) {
    const decor = {
      cible: outil === 'murs' ? 'murs' : 'cases',
      familles, fil: outils.includes('pile'), rangListe: false,
      ...(cfg.decor ? cfg.decor(plateau) : {}),
      ...(tirage || {}),
    };
    if (verif) { decor.cases = { ...(decor.cases || {}), ...verif.cases }; if (verif.murs) decor.murs = verif.murs; }
    etabli.montrer(plateau, decor);
    btnAnnuler.disabled = !historique.length;
    etabli.info(messageDe || (plateau.courante !== null && plateau.courante !== undefined ? `Case courante : <b>${nom(plateau.courante)}</b>` : ''));
    if (sauver && cfg.sauvegarde && livre) livre.garder(cfg.sauvegarde, serialiser(plateau));
    if (cfg.surChangement) cfg.surChangement(plateau, a);
  }

  const a = {
    el: etabli.el, etabli,
    get plateau() { return plateau; },
    valider() {
      const v = cfg.juger ? cfg.juger(plateau) : jugerLibre(plateau.lab, cfg.depart || 0);
      verif = v.decor;
      tirage = null;
      montrer(false);
      etabli.el.dataset.verdict = v.parfait ? 'ok' : 'erreur';
      if (livre) {
        livre.dire(v.message, v.ton);
        if (v.parfait) livre.reussir(cfg.sauvegarde || 'atelier');
        livre.signaler(v.parfait ? 'parfait' : 'imparfait', v);
      }
      return v;
    },
    charger(p) { plateau = p; historique = []; verif = null; montrer(); },
    outil: choisirOutil,
    reprendre() { montrer(false); },
    cacherValider(oui) { btnValider.classList.toggle('cache', !!oui); },
  };
  majNumero(); majCouleurs();
  choisirOutil(outil);
  return a;
}
