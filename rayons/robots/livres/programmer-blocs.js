// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Programmer avec des blocs » (planche « 🤖 Le cerveau du robot », le premier livre) : l'introduction commune
// des ateliers à blocs. Un programme = des ordres dans l'ordre ; répéter ; si ; tant que ; si… sinon ; la boîte (une
// variable). Un petit robot sur une grille, programmé avec les mêmes gestes et les mêmes couleurs que les ateliers
// (Blockly, réserve toujours ouverte, toucher pour poser), pas à pas, avec six défis jugés ; puis « le même si dans
// chaque atelier » (les blocs des ateliers côte à côte) et les liens vers chaque atelier.
import { el } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace, allumer } from '../cerveau/espace.js';
import { BLOCS, CONDITIONS, AVEC_CONDITION, DEPART, COULEURS as C, reserve } from '../blocs/blocs.js';
import { etat, executer, compter, departs } from '../blocs/bac.js';
import { couloir } from '../blocs/defis.js';
import { DEFIS, defi, verdict, VIDE, prog, b } from '../blocs/defis.js';
import { NOTIONS, ATELIERS, notion, pileHTML } from '../blocs/comparer.js';
import { vueGrille } from '../blocs/vue.js';
import { FAITS, source } from '../blocs/faits.js';
import { mot } from '../cerveau/dessin.js';

const VITESSES = [1, 2, 4];
const DUREE_PAS = 450; // ms par pas, à la vitesse × 1
const nouvelleGraine = () => 1 + Math.floor(Math.random() * 1e9);

/** Les blocs du bac à sable dans Blockly, avec la règle « le deuxième menu dépend du premier » */
function definirBlocs(B) {
  if (B.Blocks[DEPART]) return;
  B.Extensions.register('condition_bac', function conditionBac() {
    const bloc = this;
    const entree = bloc.getField('COND').getParentInput();
    entree.removeField('COND');
    entree.appendField(new B.FieldDropdown(function options() { return CONDITIONS[bloc.sujet || 'devant'].options; }), 'COND');
    bloc.getField('SUJET').setValidator((v) => {
      if (!CONDITIONS[v]) return null;
      bloc.sujet = v;
      const c = bloc.getField('COND');
      if (c) c.generatedOptions = null; // Blockly garde les options en cache : on les fait recalculer
      if (c && !CONDITIONS[v].options.some((o) => o[1] === c.getValue())) c.setValue(CONDITIONS[v].options[0][1]);
      return v;
    });
  });
  B.common.defineBlocksWithJsonArray(BLOCS.map((x) => (AVEC_CONDITION.has(x.type) ? { ...x, extensions: ['condition_bac'] } : x)));
}

async function monter(zone, livre) {
  const B = await chargerBlockly();
  definirBlocs(B);
  if (zone.parentElement) zone.parentElement.classList.add('cerveau-rob'); // la page de droite devient un « conteneur » (cqh)
  const A = { livre, defi: null, e: null, it: null, minuteur: null, vitesse: 1, graine: nouvelleGraine() };

  // --- le bac à sable ---
  const titre = el('div', { class: 'at-titre' });
  const btnLancer = el('button', { class: 'vert ab-lecture', onclick: () => (A.minuteur ? A.pause() : A.lancer()) }, '▶ Lancer');
  const btnPas = el('button', { class: 'ab-pas', title: 'Faire un seul pas : le bloc fait s\'allume en jaune', onclick: () => { A.pause(); A.unPas(); } }, '⏭ Un pas');
  const btnZero = el('button', { class: 'ab-zero', onclick: () => A.recommencer() }, '⏹ Recommencer');
  const btnAutre = el('button', { class: 'pb-autre', title: 'Tirer une autre grille au hasard', onclick: () => { A.graine = nouvelleGraine(); A.grille = A.defi.grille(A.graine); A.recommencer(); } }, '🎲 Une autre grille');
  const btnVite = el('button', { class: 'petit at-vitesse', title: 'Vitesse', onclick: () => { A.vitesse = VITESSES[(VITESSES.indexOf(A.vitesse) + 1) % VITESSES.length]; btnVite.textContent = `× ${A.vitesse}`; if (A.minuteur) { A.pause(); A.lancer(); } } }, '× 1');
  const verdictEl = el('div', { class: 'at-verdict', 'aria-live': 'polite' });
  const zoneBlocs = el('div', { class: 'ab-blocs' });
  const vue = vueGrille();
  const caseBoite = el('div', { class: 'pb-case pb-boite' }, '📦 la boîte', el('b', {}, '0'));
  const caseEtoiles = el('div', { class: 'pb-case' }, '⭐ ramassées', el('b', {}, '0'));
  const casePas = el('div', { class: 'pb-case' }, '👣 pas faits', el('b', {}, '0'));
  const caseBlocs = el('div', { class: 'pb-case' }, '🧱 blocs', el('b', {}, '0'));
  A.el = el('div', { class: 'atelier-blocs atelier-bac' },
    el('div', { class: 'ab-commandes' }, titre, el('div', { class: 'rangee' }, btnLancer, btnPas, btnZero, btnAutre, btnVite)), verdictEl,
    el('div', { class: 'ab-corps' }, zoneBlocs, el('div', { class: 'ab-plateau' }, vue.svg, el('div', { class: 'pb-tableau' }, caseBoite, caseEtoiles, casePas, caseBlocs))));

  // --- « le même si dans chaque atelier » ---
  const onglets = el('div', { class: 'pb-onglets', role: 'group', 'aria-label': 'Choisir un bloc' });
  const phrase = el('p', { class: 'pb-phrase' });
  const liste = el('div', { class: 'pb-liste' });
  A.comparer = el('div', { class: 'pb-comparer cache' }, onglets, phrase, liste);
  for (const n of NOTIONS) onglets.append(el('button', { class: 'petit', 'data-notion': n.id, 'aria-pressed': 'false', onclick: () => A.montrerNotion(n.id) }, n.titre));
  A.montrerNotion = (id) => {
    const n = notion(id);
    A.notion = n.id;
    for (const x of onglets.children) x.setAttribute('aria-pressed', String(x.dataset.notion === n.id));
    phrase.textContent = n.phrase;
    liste.replaceChildren(...Object.entries(ATELIERS).map(([k, at]) => {
      const c = n.blocs[k] || {};
      const nom = at.lien ? el('a', { href: `livre.html?l=${at.lien}` }, at.nom) : at.nom;
      return el('div', { class: `pb-atelier${k === 'bac' ? ' ce-livre' : ''}${c.b ? '' : ' absent'}`, 'data-atelier': k },
        el('h4', {}, nom), c.b ? el('div', { html: pileHTML(c.b) }) : '', c.note ? el('p', { class: 'pb-note' }, c.note) : '');
    }));
  };
  zone.append(A.el, A.comparer);

  A.ws = creerEspace(zoneBlocs, { reserve: (A.reserve = reserve(DEFIS[0].familles)), depart: DEPART,
    surChangement: () => { if (A.chargement) return; A.garder(); A.recommencer(); }, dire: (h) => livre.dire(h, 'attention') });

  A.voir = (quoi) => { A.el.classList.toggle('cache', quoi !== 'bac'); A.comparer.classList.toggle('cache', quoi !== 'comparer'); if (quoi === 'bac') { B.svgResize(A.ws); setTimeout(() => B.svgResize(A.ws), 0); } }; // tout de suite : le zoom du programme chargé juste après se calcule sur la vraie largeur
  A.choisir = (id) => {
    A.pause();
    A.voir('bac');
    if (A.defi && A.defi.id === id) return;
    A.defi = defi(id);
    // la réserve de la page : seulement les familles déjà vues (on garde le même objet : commun/reserve-blocs.js le réutilise)
    A.reserve.contents = reserve(A.defi.familles).contents;
    A.ws.updateToolbox(A.reserve);
    titre.innerHTML = `<b>${A.defi.icone} ${A.defi.titre}</b> <span>${A.defi.consigne}</span>`;
    btnAutre.classList.toggle('cache', !A.defi.hasard);
    caseBoite.classList.toggle('cache', !A.defi.familles.includes('boite'));
    A.grille = A.defi.grille(A.graine);
    A.charger(livre.lire(`prog-${id}`, null) || VIDE);
    A.recommencer();
  };
  A.charger = (json) => { A.chargement = true; chargerEspace(A.ws, json); A.chargement = false; A.majBlocs(); };
  A.garder = () => { if (A.defi && !A.chargement) livre.garder(`prog-${A.defi.id}`, lireEspace(A.ws)); A.majBlocs(); };
  A.majBlocs = () => {
    const n = compter(lireEspace(A.ws));
    caseBlocs.querySelector('b').textContent = A.defi && A.defi.maxBlocs ? `${n} / ${A.defi.maxBlocs}` : String(n);
    caseBlocs.classList.toggle('trop', !!(A.defi && A.defi.maxBlocs && n > A.defi.maxBlocs));
  };
  A.dessiner = () => {
    const e = A.e || etat(A.grille);
    vue.dessiner(e);
    caseBoite.querySelector('b').textContent = String(e.boite);
    caseEtoiles.querySelector('b').textContent = `${e.ramassees} / ${e.ramassees + e.etoiles.size}`;
    casePas.querySelector('b').textContent = String(e.pas);
  };
  A.effacerVerdict = () => { verdictEl.textContent = ''; verdictEl.className = 'at-verdict'; };

  // --- faire tourner le programme, pas à pas ---
  A.preparer = () => {
    A.programme = lireEspace(A.ws);
    if (!departs(A.programme).length) { livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b> (famille 🏁 Le début) : c\'est là que ton programme commence.', 'attention'); return false; }
    A.e = etat(A.grille);
    A.it = executer(A.programme, A.e);
    A.effacerVerdict();
    return true;
  };
  /** Un pas ; renvoie true quand c'est fini */
  A.unPas = () => {
    if (!A.it && !A.preparer()) return true;
    const r = A.it.next();
    if (r.done || A.e.erreur) {
      if (!r.done) { allumer(A.ws, r.value.bloc); A.dessiner(); }
      A.finir();
      return true;
    }
    allumer(A.ws, r.value.bloc);
    A.dessiner();
    return false;
  };
  A.lancer = () => {
    if (!A.it || A.e.fini) { A.it = null; if (!A.preparer()) return; }
    A.minuteur = setInterval(() => { if (A.unPas()) A.pause(); }, DUREE_PAS / A.vitesse);
    majBoutons();
  };
  A.pause = () => { clearInterval(A.minuteur); A.minuteur = null; clearInterval(A.minuteurDemo); A.minuteurDemo = null; majBoutons(); };
  /**
   * « Hypothèse d'abord » : joue un programme du LIVRE (un piège, une boucle sans fin…) sur la grille, sans toucher aux
   * blocs de l'enfant ; les premiers pas un par un, la suite d'un coup. → Promise de l'état final.
   */
  A.jouerSans = (programme, grille = A.grille) => new Promise((fini) => {
    A.pause(); A.it = null; allumer(A.ws, null);
    const e = etat(grille), it = executer(programme, e);
    A.e = e; A.effacerVerdict();
    let k = 0;
    A.minuteurDemo = setInterval(() => {
      let r;
      for (let n = k++ < 16 ? 1 : 1000; n > 0; n--) { r = it.next(); if (r.done || e.erreur) break; }
      A.dessiner();
      if (!(r.done || e.erreur)) return;
      clearInterval(A.minuteurDemo); A.minuteurDemo = null;
      const v = A.defi.juger(e);
      verdictEl.innerHTML = `👀 <b>Le programme du livre :</b> ${v.texte}`;
      verdictEl.className = `at-verdict ${v.ok ? 'bon' : 'rate'}`;
      fini(e);
    }, DUREE_PAS / 3);
  });
  A.recommencer = () => { A.pause(); A.it = null; A.e = null; allumer(A.ws, null); A.effacerVerdict(); A.dessiner(); };
  /** Tout d'un coup (pour les tests et « Montre-moi ») */
  A.toutDeSuite = () => { A.pause(); if (!A.it || A.e.fini) { A.it = null; if (!A.preparer()) return; } while (!A.unPas()) { /* jusqu'au bout */ } };
  A.finir = () => {
    A.it = null;
    allumer(A.ws, null);
    const v = verdict(A.defi, A.e, A.programme);
    verdictEl.innerHTML = `${v.ok ? (A.defi.libre ? '🏁' : '🎉 <b>Défi réussi !</b>') : '🔧 <b>Pas encore.</b>'} ${v.texte}`;
    verdictEl.className = `at-verdict ${v.ok ? 'bon' : 'rate'}`;
    if (v.autre) { A.grille = v.autre; A.e = null; A.dessiner(); }
    if (v.ok && !A.defi.libre) { livre.reussir(A.defi.id); livre.signaler('reussi', { id: A.defi.id }); }
    else if (!v.ok) livre.signaler('rate', { id: A.defi.id, erreur: A.e && A.e.erreur ? A.e.erreur.type : null });
  };
  A.exemple = (json) => { A.charger(json || A.defi.solution()); A.garder(); A.recommencer(); livre.dire('Le programme est posé. Touche <b>⏭ Un pas</b> pour le suivre bloc par bloc, ou <b>▶ Lancer</b>.', ''); };
  function majBoutons() { btnLancer.textContent = A.minuteur ? '⏸ Pause' : '▶ Lancer'; }
  return A;
}

// ---------- Les pages ----------
const S = (cle) => source(cle);
const blocsTexte = (l) => `<div class="pb-dans-texte">${pileHTML(l)}</div>`;
const lien = (k) => `<a href="livre.html?l=${ATELIERS[k].lien}">${ATELIERS[k].nom.replace(/^\S+\s/, '')}</a>`;
const BRAVO = (t) => `<div data-quand="reussi" class="cache"><p>🎉 ${t}</p></div>`;

/** Une page de défi : le texte, le « Montre-moi » de la solution, et d'autres exemples */
const pageDefi = (id, chapitre, titreP, texte, exemples = {}, hyp = null) => ({
  chapitre, titre: titreP, texte,
  entree: (A, livre) => {
    A.choisir(id);
    A.hyp = null;
    if (!hyp) return;
    const o = hyp(A);
    A.hyp = placerHypothese(livre, { ...o, reveler: o.reveler && ((v, x) => (x.restaure ? undefined : o.reveler(v, x))) });
    A.hyp.el.hypothese = A.hyp;
  },
  sortie: (A) => { A.hyp = null; },
  // les « Montre-moi » donneraient la réponse : ils attendent le verrou de l'hypothèse
  actions: Object.fromEntries(Object.entries({ solution: () => null, ...exemples }).map(([k, f]) => [k, (A, livre) => {
    if (A.hyp && A.hyp.etat === 'question') { livre.dire('🔬 D\'abord ton hypothèse (dans la page) : verrouille-la, puis je te montre.', 'attention'); return; }
    A.exemple(f() || undefined);
  }])),
});
const MONTRE = '<button class="montre" data-action="solution">Montre-moi</button>';
const HYP = (id) => `<div data-hypothese="${id}"></div>`;
const PIEGE = () => prog(b('b_repeter', { N: '7' }, { FAIRE: [b('b_avancer'), b('b_ramasser')] }));
const SANS_FIN = () => prog(b('b_tant_que', { SUJET: 'ici', COND: 'pas-etoile' }, { FAIRE: [b('b_tourner', { SENS: 'droite' })] }), b('b_ramasser'));
const SANS_SINON = () => prog(b('b_tant_que', { SUJET: 'ici', COND: 'pas-etoile' }, { FAIRE: [b('b_si', { SUJET: 'devant', COND: 'passage' }, { ALORS: [b('b_avancer')] })] }), b('b_ramasser'));
const COMPTE = () => prog(b('b_repeter', { N: '3' }, { FAIRE: [b('b_avancer'), b('b_ajouter', { N: '1' })] }), b('b_ajouter', { N: '1' }));
/** Ce qui arrive au robot à la fin d'un programme joué : 'tout' (sans erreur) ou le type d'erreur */
const fin = (e) => (e.erreur ? e.erreur.type : 'tout');
const CHOIX_FIN = { tout: '⭐ Il ramasse tout, sans erreur', vide: '🫙 Il ramasse du vide et s\'arrête', cogne: '💥 Il se cogne dans un mur', rond: '🔄 Il tourne en rond pour toujours' };
const choixFin = (...l) => l.map((v) => ({ v, t: CHOIX_FIN[v] }));
const nSolution = (id) => compter(defi(id).solution());

export default {
  titre: 'Programmer avec des blocs',
  sousTitre: 'ordres, répéter, si, tant que et la boîte : les mots de tous les ateliers',
  appliLarge: true, // la réserve de blocs reste lisible à 1024 px (commun/reserve-blocs.js)
  // Sur téléphone (commun/telephone.js) : un panneau à la fois ; la réserve est dans le tiroir « ➕ Blocs »
  telephonePanneaux: [
    { nom: '🧩 Programme', el: '.ab-blocs' },
    { nom: '🤖 Robot', el: '.ab-plateau, .ab-commandes' },
  ],
  telephoneGalerie: { el: '.pb-liste' }, // (la page qui compare les ateliers : une liste qu'on feuillette)
  flechesPourAppli: true,
  monter,
  pages: [
    pageDefi('sequence', 'Comprendre', 'Un programme, c\'est une liste d\'ordres', `
<p>Un <b>programme</b>, c'est une liste d'ordres qu'une machine fait <b>l'un après l'autre, dans l'ordre</b>. La machine ne devine jamais ce que tu voulais dire : elle fait exactement ce qui est écrit.</p>
<p>À droite, un petit robot 🤖 sur une grille. La flèche bleue montre où il regarde. Il connaît trois ordres : <b>avancer d'une case</b>, <b>tourner</b> et <b>ramasser l'étoile</b>.</p>
<ul><li>👆 <b>Touche</b> un bloc de la réserve (à gauche des blocs) : il se pose tout seul sous le dernier bloc.</li>
<li><b>▶ Lancer</b> fait tout le programme. <b>⏭ Un pas</b> fait un seul bloc : il s'allume en jaune.</li>
<li>Pour enlever un bloc, glisse-le vers la poubelle 🗑 ou vers la réserve.</li></ul>
<div class="encadre attention">« Tourner à droite », c'est la droite <b>du robot</b> (du côté de sa flèche), pas forcément la tienne !</div>
${HYP('blocs-sequence')}
<div class="encadre defi">Amène le robot sur l'étoile et ramasse-la.</div>
${MONTRE}
${BRAVO('Bravo ! Ton programme a 10 blocs, faits un par un, de haut en bas.')}
<div class="encadre-rob">Une suite d'ordres bien précise pour résoudre un problème, c'est un ${mot('algorithme', 'une suite d\'ordres précis, sans rien de flou, qui résout un problème')}${S('algorithme')}. Le mot vient du nom d'al-Khwârizmî${S('motAlgorithme')}, un savant né dans les années ${FAITS.khwarizmi.v[0]} et mort vers ${FAITS.khwarizmi.v[1]} à Bagdad${S('khwarizmi')}. Une recette de cuisine ressemble à un algorithme… sauf qu'elle dit souvent des choses floues, comme « une pincée de sel »${S('recette')}.</div>`, {},
    () => ({
      id: 'blocs-sequence', question: 'Regarde la grille : combien de blocs (sans compter 🏁) faudra-t-il pour aller ramasser l\'étoile ?',
      rappel: 'Un ordre = un bloc : avancer d\'une case, tourner, ramasser.',
      nombre: { min: 1, max: 30, pas: 1, depart: 5, unite: 'blocs' }, tolerance: 1,
      pourquoi: [
        { v: 'tout', t: 'Je compte les cases du chemin, plus les virages, plus « ramasser »', juste: true },
        { v: 'cases', t: 'Une case = un bloc', retour: 'Les cases comptent… mais il faut aussi un bloc pour chaque virage, et un pour ramasser.' },
      ],
      reponse: nSolution('sequence'),
      expliquer: () => 'Avancer 3 fois, tourner, avancer 2 fois, tourner, avancer 2 fois, ramasser. À toi de l\'écrire !',
    })),

    pageDefi('repeter', 'Comprendre', 'Répéter', `
<p>Le robot doit faire le tour d'un carré. Regarde bien : c'est <b>4 fois la même chose</b> — avancer 3 cases, ramasser l'étoile du coin, tourner à droite.</p>
<p>Au lieu d'écrire 4 fois les mêmes blocs, on les met <b>dans</b> un bloc en forme de C :</p>
${blocsTexte([{ c: C.controle, t: 'répéter [4] fois', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }] }])}
<p>Tout ce qui est dans le C est refait 4 fois (change le nombre avec le menu ▾). On peut même mettre un « répéter » <b>dans</b> un autre « répéter ».</p>
${HYP('blocs-sans-repeter')}
<div class="encadre defi">Ramasse les 4 étoiles des coins avec <b>7 blocs au plus</b> (🏁 ne compte pas). La case 🧱 compte tes blocs.</div>
${MONTRE}
${BRAVO('Bravo ! Sans « répéter », il aurait fallu 20 blocs. Avec « répéter », le programme est plus court… et plus facile à lire.')}`, {},
    () => ({
      id: 'blocs-sans-repeter', question: 'Sans « répéter », avec seulement des blocs avancer, tourner et ramasser, combien de blocs faudrait-il pour les 4 étoiles ?',
      rappel: 'Pour un côté du carré : avancer 3 fois, ramasser l\'étoile du coin, tourner à droite.',
      nombre: { min: 4, max: 40, pas: 1, depart: 8, unite: 'blocs' }, tolerance: 1,
      pourquoi: [
        { v: 'fois', t: '5 blocs par côté, et 4 côtés', juste: true },
        { v: 'cases', t: '4 côtés de 3 cases : 12', retour: '12 pour avancer… plus 4 « ramasser » et 4 « tourner ».' },
      ],
      reponse: 20, // 4 côtés × (3 avancer + ramasser + tourner) : le texte du bravo le dit aussi
      expliquer: () => '4 côtés × (3 avancer + 1 ramasser + 1 tourner) = 20 blocs. Avec « répéter », on écrit le côté UNE fois.',
    })),

    pageDefi('si', 'Comprendre', 'Si : faire seulement quand c\'est vrai', `
<p>Cette fois, les étoiles sont semées <b>au hasard</b> : elles ne sont jamais au même endroit (touche <b>🎲 Une autre grille</b> pour voir). Le robot doit donc <b>regarder</b> avant de ramasser.</p>
${blocsTexte([{ c: C.controle, t: 'si [ici] [il y a une étoile ⭐]', dans: [{ c: C.etoile, t: '⭐ ramasser l\'étoile' }] }])}
<p>Le bloc « si » pose une ${mot('question', 'une condition : une phrase qui est soit vraie, soit fausse')} au robot. Si c'est <b>vrai</b>, il fait ce qu'il y a dans le C. Si c'est <b>faux</b>, il saute le C et passe à la suite.</p>
<p>Les deux menus ▾ : <b>de quoi on parle</b> (ici, devant, à droite…) puis <b>ce qu'on en dit</b> (il y a un mur, il y a une étoile…).</p>
${HYP('blocs-piege')}
<div class="encadre defi">Ramasse toutes les étoiles, sans jamais ramasser du vide. J'essaierai aussi ton programme sur 40 autres couloirs !</div>
${MONTRE} <button class="montre" data-action="piege">Montre-moi le piège</button>
${BRAVO('Bravo ! Ton programme ne connaît pas la grille à l\'avance : il la regarde. C\'est ça, un programme qui « sent ».')}
<div data-quand="rate" class="cache"><p>🔧 Regarde le bloc allumé quand le robot s'arrête : c'est là que ça coince.</p></div>`,
    { piege: PIEGE },
    (A) => ({
      id: 'blocs-piege', question: `Un programme sans « si » : ${pileHTML([{ c: C.controle, t: 'répéter [7] fois', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }, { c: C.etoile, t: '⭐ ramasser l\'étoile' }] }])} Que fait le robot dans ce couloir ?`,
      choix: choixFin('tout', 'vide', 'cogne'),
      pourquoi: [
        { v: 'regarde', t: 'Il ramasse sans regarder s\'il y a une étoile', juste: true },
        { v: 'sept', t: '7 cases, 7 ramassages : c\'est juste', retour: '7 ramassages pour 7 cases, oui… mais il ne regarde pas : sur une case vide, il ramasse du vide.' },
      ],
      motResultat: 'Ce que fait le robot',
      reveler: () => A.jouerSans(PIEGE()).then(fin),
    })),

    pageDefi('tantQue', 'Comprendre', 'Tant que : quand on ne sait pas combien de fois', `
<p>L'étoile est au bout du couloir… mais le couloir change de longueur à chaque fois. « Répéter 5 fois » ne marche pas : on ne sait pas <b>combien</b> de fois avancer.</p>
${blocsTexte([{ c: C.controle, t: 'tant que [devant] [il y a un passage]', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }] }])}
<p>« Tant que » regarde la condition. Si elle est vraie, il fait l'intérieur, puis il <b>regarde encore</b>… Dès qu'elle est fausse, il passe à la suite.</p>
<div class="encadre attention">Attention à la ${mot('boucle sans fin', 'une boucle dont la condition ne devient jamais fausse : le programme ne s\'arrête jamais')} : si rien dans le C ne peut rendre la condition fausse, le robot tourne en rond pour toujours. Ici, je l'arrête au bout de 400 pas.</div>
${HYP('blocs-sans-fin')}
<div class="encadre defi">Ramasse l'étoile, quelle que soit la longueur du couloir.</div>
${MONTRE} <button class="montre" data-action="sansFin">Montre-moi une boucle sans fin</button>
${BRAVO('Bravo ! Le même programme marche pour un couloir de 2 cases comme pour un couloir de 9.')}`,
    { sansFin: SANS_FIN },
    (A) => ({
      id: 'blocs-sans-fin', question: `Et ce programme-ci ? ${pileHTML([{ c: C.controle, t: 'tant que [ici] [il n\'y a pas d\'étoile]', dans: [{ c: C.bouger, t: 'tourner [à droite ↻]' }] }, { c: C.etoile, t: '⭐ ramasser l\'étoile' }])} Que fait le robot ?`,
      choix: choixFin('tout', 'vide', 'rond'),
      pourquoi: [
        { v: 'jamais', t: 'Tourner ne le fait pas changer de case : la condition reste vraie', juste: true },
        { v: 'finit', t: 'Un « tant que » finit toujours par s\'arrêter', retour: 'Seulement si quelque chose dans le C peut rendre la condition fausse. Ici, tourner ne change pas la case : la condition reste vraie pour toujours.' },
      ],
      motResultat: 'Ce que fait le robot',
      reveler: () => A.jouerSans(SANS_FIN()).then(fin),
    })),

    pageDefi('siSinon', 'Comprendre', 'Si… sinon : choisir entre deux chemins', `
<p>Le couloir tourne, et jamais au même endroit. À chaque pas, le robot a <b>deux</b> choses possibles : avancer s'il peut, <b>sinon</b> tourner.</p>
${blocsTexte([{ c: C.controle, t: 'si [devant] [il y a un passage]', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }], sinon: [{ c: C.bouger, t: 'tourner [à droite ↻]' }] }])}
<p>« Si… sinon » fait <b>toujours un des deux</b> morceaux, <b>jamais les deux</b>. Et pour le refaire jusqu'à l'étoile, on le met dans un « tant que ».</p>
${HYP('blocs-sans-sinon')}
<div class="encadre defi">Amène le robot jusqu'à l'étoile, quel que soit le couloir (il ne tourne qu'à droite).</div>
${MONTRE}
${BRAVO('Bravo ! Un « si… sinon » dans un « tant que » : c\'est déjà la façon dont la souris des labyrinthes cherche son fromage.')}`, {},
    (A) => ({
      id: 'blocs-sans-sinon', question: `Si on oublie le « sinon » : ${pileHTML([{ c: C.controle, t: 'tant que [ici] [il n\'y a pas d\'étoile]', dans: [{ c: C.controle, t: 'si [devant] [il y a un passage]', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }] }] }, { c: C.etoile, t: '⭐ ramasser l\'étoile' }])} Que fait le robot ?`,
      choix: choixFin('tout', 'cogne', 'rond'),
      pourquoi: [
        { v: 'rien', t: 'Devant le mur, le « si » ne fait rien, et rien ne change', juste: true },
        { v: 'devine', t: 'Il voit bien qu\'il doit tourner', retour: 'Un programme ne devine jamais : sans « sinon », devant un mur, il ne fait rien… encore et encore.' },
      ],
      motResultat: 'Ce que fait le robot',
      reveler: () => A.jouerSans(SANS_SINON()).then(fin),
    })),

    pageDefi('boite', 'Comprendre', 'La boîte qui garde un nombre', `
<p>Le robot doit dire <b>combien de cases</b> il a avancé. Mais il ne se souvient de rien… sauf si on lui donne une <b>boîte</b> 📦 qui garde un nombre.</p>
${blocsTexte([{ c: C.boite, t: 'ajouter [+1] à la boîte 📦' }])}
<p>Au début, la boîte vaut <b>0</b>. Chaque « ajouter +1 » lui ajoute 1. Tu vois sa valeur à côté de la grille. Les informaticiens appellent une boîte comme ça une ${mot('variable', 'une boîte avec un nom, qui garde un nombre ; le programme peut le changer et le regarder')} : son nombre <b>varie</b> pendant le programme.</p>
<p>On peut aussi poser une question sur la boîte : « si [la boîte 📦] [vaut 0] ».</p>
${HYP('blocs-boite')}
<div class="encadre defi">Va jusqu'au mur et, à la fin, la boîte doit dire exactement combien de cases le robot a avancé.</div>
${MONTRE}
${BRAVO('Bravo ! Ta boîte a compté les pas. Dans la souris des labyrinthes, la même boîte s\'appelle « le compteur de virages ».')}`, {},
    (A) => ({
      id: 'blocs-boite', question: `Au début, la boîte vaut 0. ${pileHTML([{ c: C.controle, t: 'répéter [3] fois', dans: [{ c: C.bouger, t: '🤖 avancer d\'une case' }, { c: C.boite, t: 'ajouter [+1] à la boîte 📦' }] }, { c: C.boite, t: 'ajouter [+1] à la boîte 📦' }])} Que vaut la boîte à la fin ?`,
      nombre: { min: 0, max: 12, pas: 1, depart: 0, unite: '' }, tolerance: 0,
      pourquoi: [
        { v: 'compte', t: '3 fois +1 dans le répéter, puis encore +1', juste: true },
        { v: 'trois', t: 'Il avance 3 fois, donc 3', retour: 'Il avance 3 fois… mais le dernier « +1 » est hors du répéter : il compte une fois de plus.' },
      ],
      reveler: () => A.jouerSans(COMPTE(), couloir(5, { etoile: false })).then((e) => e.boite),
    })),

    {
      chapitre: 'Les ateliers', titre: 'Le même si dans chaque atelier',
      texte: `<p>Chaque atelier à blocs a sa réserve à lui : des murs et une pile pour les labyrinthes, des dés pour les probabilités, des moteurs pour le robot… Mais regarde à droite : on y retrouve <b>les mêmes idées</b>.</p>
<ul><li>le même bloc de départ 🏁 et la même lecture de haut en bas ;</li>
<li>les mêmes blocs en forme de C, de la même couleur marron : « répéter », « si », « tant que » ;</li>
<li>la même condition à deux menus : de quoi on parle, puis ce qu'on en dit.</li></ul>
<p>Deux ateliers font autrement : les <b>dés</b> (un « si » orange, avec « alors » et « sinon ») et le <b>processeur</b>, qui n'a pas de bloc en C du tout : ses « si » et ses boucles sont des <b>sauts</b>, parce que c'est comme ça que pense un processeur.</p>
<p><button class="montre" data-action="si">Montre-moi les si</button> <button class="montre" data-action="tantQue">Montre-moi les tant que</button> <button class="montre" data-action="boite">Montre-moi les boîtes</button></p>
<div class="encadre-rob">Tous ces ateliers sont faits avec Blockly, une ${mot('bibliothèque', 'un morceau de programme tout fait, que d\'autres programmes réutilisent')} de Google pour fabriquer des langages à blocs${S('blockly')}. Scratch, le langage à blocs fait pour les enfants de ${FAITS.scratch.v[0]} à ${FAITS.scratch.v[1]} ans${S('scratch')}, l'utilise aussi${S('scratchBlockly')}.</div>`,
      entree: (A) => { A.pause(); A.voir('comparer'); A.montrerNotion(A.notion || 'si'); },
      actions: { si: (A) => A.montrerNotion('si'), tantQue: (A) => A.montrerNotion('tantQue'), boite: (A) => A.montrerNotion('boite') },
    },
    {
      chapitre: 'Les ateliers', titre: 'Tu sais maintenant lire leurs blocs',
      texte: `<p>Tu connais maintenant les mots de <b>tous</b> les ateliers à blocs. Chacun ajoute ses blocs à lui :</p>
<ul class="pb-liens">
<li>🧩 ${lien('laby')} : casser des murs, une pile et une liste pour fabriquer des labyrinthes.</li>
<li>🐭 ${lien('souris')} : la souris ne voit que les murs autour d'elle ; un compteur de virages (une boîte !) et de la craie.</li>
<li>🎲 ${lien('des')} : des dés, des relances, et « ce que j'ai », la boîte du résultat.</li>
<li>🤖 ${lien('robot')} : des moteurs, des capteurs, et « attendre ».</li>
<li>🧩 ${lien('processeur')}, 🐭 <a href="livre.html?l=robots/souris-programmer">Ma souris a un processeur</a> et 🏗️ <a href="livre.html?l=robots/processeur-generateur">Mon processeur fabrique des labyrinthes</a> : chaque bloc devient un octet ; « si » et « répéter » deviennent des sauts.</li>
<li>🧪 ${lien('machines')} : des conditions avec ET et OU.</li></ul>
<p>À droite, un bac à sable avec tous les blocs du livre, pour essayer tes idées.</p>
<button class="montre" data-action="solution">Montre-moi</button>
<div class="encadre-rob">En ${FAITS.lovelace.v}, Ada Lovelace a publié${S('lovelace')} une méthode pour faire calculer une suite de nombres (les nombres de Bernoulli) à une machine, la machine analytique de Charles Babbage${S('babbage')}${S('noteGMethode')}. La machine n'a jamais été terminée${S('jamaisFinie')}, mais cette méthode est souvent appelée le premier programme publié${S('noteG')}.</div>`,
      entree: (A) => A.choisir('libre'),
      actions: { solution: (A) => A.exemple() },
    },
  ],
};
