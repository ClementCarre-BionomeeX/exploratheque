// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier « Programmer mon processeur » (vague 5) : écrire un programme avec des blocs-lignes (Blockly, mêmes gestes
// que les autres ateliers : réserve toujours ouverte, toucher pour poser), le voir traduit EN DIRECT en octets dans
// le tableau des 16 cases de la mémoire (le bloc touché ↔ sa case, allumés ensemble), puis le faire tourner sur LE
// processeur de l'enfant (celui du labo, sinon celui de l'usine), tic par tic, avec trois sorties : 8 LED, un
// afficheur 7 segments, un petit écran. Les défis sont jugés par jugerProgramme (emulateur.js).
//
//   const A = await creerAtelierProcesseur(zone, livre)
//   A.choisir(mode)        mode = 'exemple' | 'libre' | un défi de DEFIS (compter, somme, liste, multiplier, rebours)
//   A.charger(lignes)      remplace le programme (lignes de logique/assembleur.js)
//   A.traduction           la dernière traduction (assembler) ; A.juger() ; A.indice() ; A.vue (vue-cpu.js) ; A.ws
import { el } from '../../../commun/outils.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace } from '../cerveau/espace.js';
import { RESERVE, definirBlocs } from './blocs-processeur.js';
import { lignesDe, assembler, versBlocs, L, DEPART, DONNEE, ETIQUETTE } from './assembleur.js';
import { DEFIS, jugerProgramme } from './emulateur.js';
import { binaire } from './instructions.js';
import { creerVueCPU } from './vue-cpu.js';
import { creerSorties } from './sorties.js';
import { boitesCompletes } from './outils.js';
import { charger as chargerBibliotheque } from './bibliotheque.js';

/** Le programme d'exemple de la première page : un saut par-dessus deux blocs (une étiquette, des données) */
export const EXEMPLE = [L.charger(14), L.afficher(), L.aller('fin'), L.ajouter(14), L.afficher(), L.etiquette('fin'), L.stop(), L.donnee(7, 14)];
/** L'exemple du mode libre : doubler un nombre, le ranger, puis le relire */
export const EXEMPLE_LIBRE = [L.charger(15), L.ajouter(15), L.ranger(14), L.charger(14), L.afficher(), L.stop(), L.donnee(21, 15)];

const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;
/** Le programme de départ d'un mode : le chapeau seul, avec les données du défi */
const departDe = (mode) => (DEFIS[mode] ? Object.entries(DEFIS[mode].depart).map(([k, v]) => L.donnee(v, +k)) : []);

export async function creerAtelierProcesseur(zone, livre) {
  const B = await chargerBlockly();
  definirBlocs(B);
  const A = { livre, mode: null, traduction: null, nIndices: 0 };
  const titre = el('div', { class: 'ap-titre' });
  const zoneBlocs = el('div', { class: 'ab-blocs ap-blocs' });
  const compteur = el('div', { class: 'ap-compteur', 'aria-live': 'polite' });
  const table = el('table', { class: 'table-verite table-memoire-cpu ap-ram' });
  const erreurs = el('div', { class: 'ap-erreurs', 'aria-live': 'polite' });
  const lien = el('div', { class: 'ap-lien', 'aria-live': 'polite' });
  const bVerifier = el('button', { class: 'principal', 'data-juger': '1', onclick: () => A.juger() }, '✅ Vérifier mon programme');
  const bIndice = el('button', { class: 'petit', 'data-indice': '1', onclick: () => A.indice() }, '💡 Un indice');
  const bEffacer = el('button', { class: 'petit', 'data-effacer': '1', onclick: () => A.effacer() }, '🧽 Tout effacer');
  const verdict = el('div', { class: 'ap-verdict', 'aria-live': 'polite' });
  const indices = el('ol', { class: 'ap-indices' });
  const barreDefi = el('div', { class: 'rangee ap-barre' }, bVerifier, bIndice, bEffacer);
  const quelProc = el('div', { class: 'ap-proc' });
  const zoneSorties = el('div');
  const zoneVue = el('div', { class: 'ap-vue' });
  A.el = el('div', { class: 'atelier-proc' },
    titre,
    el('div', { class: 'ap-haut' }, el('div', { class: 'ap-gauche' }, zoneBlocs, lien), el('div', { class: 'ap-memoire' }, compteur, table, erreurs)),
    barreDefi, verdict, indices,
    el('h4', { class: 'ap-sous-titre' }, '▶ Faire tourner le programme'), quelProc, zoneSorties, zoneVue);
  zone.append(A.el);

  A.ws = creerEspace(zoneBlocs, { reserve: RESERVE, depart: DEPART, replier: false, dire: (h) => livre.dire(h, 'attention'),
    surChangement: () => { if (!A.chargement) { A.traduire(); A.garder(); } } });
  A.sorties = creerSorties(zoneSorties);
  const boites = boitesCompletes(chargerBibliotheque());
  A.vue = creerVueCPU(zoneVue, { boites, octets: [], edition: false, chrono: false, memoire: false, quand: (ev, e) => {
    A.suivre(e);
    if (ev === 'arret') livre.signaler('arret', e);
  } });
  quelProc.innerHTML = A.vue.usine
    ? '🔒 Ton programme tourne sur le <b>processeur de l\'usine</b> : tu n\'as pas encore fabriqué le tien dans <a href="livre.html?l=robots/labo-logique">le labo de logique</a> (ou il lui manque une pièce).'
    : '💻 Ton programme tourne sur <b>TON processeur</b>, celui que tu as construit dans le labo, porte après porte !';

  /** Choisir un bloc du programme (un seul choisi à la fois) */
  const choisirBloc = (b) => { if (B.common && B.common.setSelected) B.common.setSelected(b); else b.select(); A.ws.ab.selection = b; };
  // --- le bloc ↔ sa case ---
  let caseLiee = -1, caseCP = -1;
  const blocDeCase = (k) => { const c = A.traduction && A.traduction.cases[k]; return c && c.id ? A.ws.getBlockById(c.id) : null; };
  function dessinerTable() {
    const r = A.traduction;
    const lignes = r.cases.map((c, k) => {
      const x = r.octets[k];
      const quoi = c.sorte === 'instruction' ? `📜 ${c.nom}` : c.sorte === 'donnee' ? `🔢 ${c.nom}` : '· (vide : 0)';
      return el('tr', { 'data-case': k, class: `${c.sorte}${k === caseLiee ? ' liee' : ''}${k === caseCP ? ' adressee' : ''}`, onclick: () => A.lier(k, true) },
        el('td', {}, `${k === caseCP ? '👉 ' : ''}${k}`), el('td', { html: octetHTML(x) }), el('td', {}, String(x)), el('td', {}, quoi));
    });
    table.replaceChildren(el('tr', {}, el('th', {}, 'case'), el('th', {}, 'octet'), el('th', {}, 'déc.'), el('th', {}, 'c\'est…')), ...lignes);
  }
  /** Lier une case et son bloc : la ligne du tableau et le bloc s'allument ensemble */
  A.lier = (k, depuisTable = false) => {
    caseLiee = k;
    const c = k >= 0 && A.traduction ? A.traduction.cases[k] : null;
    lien.innerHTML = c ? `🔗 ${c.sorte === 'vide' ? `case ${k} : vide` : `bloc touché → <b>case ${k}</b>`} : ${octetHTML(A.traduction.octets[k])} = ${A.traduction.octets[k]}${c.sorte === 'vide' ? ' = STOP' : ` = <b>${c.nom}</b>`}`
      : '🔗 Touche un bloc : tu verras son octet (et sa case s\'allume dans la mémoire).';
    const b = k >= 0 ? blocDeCase(k) : null;
    if (depuisTable && b) { choisirBloc(b); if (A.ws.voirZone) A.ws.voirZone(b.getBoundingRectangle(), 40); }
    if (depuisTable && !b && k >= 0) livre.dire(`La case ${k} est vide : elle vaut 0, et 0 se lit STOP. Aucun bloc ne l'a remplie.`, '');
    if (A.traduction) dessinerTable();
  };
  /** Le bloc choisi dans le programme → sa case (une étiquette nomme une case sans la prendre) */
  A.lierBloc = (id) => {
    const r = A.traduction;
    const k = id && r ? r.cases.findIndex((c) => c.id === id) : -1;
    A.lier(k);
    const b = id && A.ws.getBlockById(id);
    if (k < 0 && b && b.type === ETIQUETTE && r) {
      const nom = b.getFieldValue('ETIQ');
      lien.innerHTML = nom in r.etiquettes ? `🔗 📍 ${nom} ne prend pas de case : c'est un nom pour la <b>case ${r.etiquettes[nom]}</b>. « aller à ${nom} » devient SAUTER ${r.etiquettes[nom]}.` : `🔗 📍 ${nom} : posée deux fois !`;
    }
  };
  A.ws.addChangeListener((e) => { if (e.type === B.Events.SELECTED) A.lierBloc(e.newElementId); });
  /** Pendant que le processeur tourne : la case de l'instruction en cours, et son bloc */
  A.suivre = (e) => {
    const k = e.arret ? -1 : e.phase === 0 ? e.cp : (e.cp + 15) % 16;
    A.sorties.montrer(A.vue.ordi.affiches);
    if (k !== caseCP) { caseCP = k; if (A.traduction) dessinerTable(); }
    const c = k >= 0 && A.traduction ? A.traduction.cases[k] : null;
    A.ws.highlightBlock(c && c.id && A.ws.getBlockById(c.id) ? c.id : null);
  };

  // --- la traduction en direct ---
  A.traduire = () => {
    const json = lireEspace(A.ws);
    const { lignes, orphelins, depart } = lignesDe(json);
    const r = assembler(lignes);
    A.traduction = r; A.lignes = lignes;
    const utilisees = r.instructions + r.donnees;
    compteur.innerHTML = `🧮 <b>${r.instructions}</b> instruction${r.instructions > 1 ? 's' : ''} + <b>${r.donnees}</b> donnée${r.donnees > 1 ? 's' : ''} = ${utilisees} case${utilisees > 1 ? 's' : ''} sur 16 · <b class="${r.libres <= 0 ? 'plein' : ''}">${Math.max(0, r.libres)} libre${r.libres > 1 ? 's' : ''}</b>`;
    const msgs = r.erreurs.map((x) => el('div', { class: 'bulle-logique erreur', onclick: () => { const b = x.id && A.ws.getBlockById(x.id); if (b) choisirBloc(b); } }, `⚠️ ${x.phrase}`));
    if (!depart) msgs.unshift(el('div', { class: 'bulle-logique erreur' }, '⚠️ Il manque le bloc 🏁 « mon programme » (famille 🏁 Début) : c\'est sous lui que le programme commence.'));
    if (orphelins) msgs.push(el('div', { class: 'bulle-logique' }, `🧩 ${orphelins} bloc${orphelins > 1 ? 's ne sont' : ' n\'est'} pas accroché${orphelins > 1 ? 's' : ''} sous 🏁 : ${orphelins > 1 ? 'ils ne comptent' : 'il ne compte'} pas.`));
    erreurs.replaceChildren(...msgs);
    caseCP = -1;
    const sel = A.ws.ab.selection;
    A.lierBloc(sel && !sel.isDisposed() ? sel.id : null);
    A.vue.charger(r.octets);
    A.sorties.montrer([]);
    A.ws.highlightBlock(null);
    return r;
  };
  A.garder = () => { if (A.mode) livre.garder(`prog-${A.mode}`, lireEspace(A.ws)); };
  A.charger = (lignes) => {
    A.chargement = true;
    chargerEspace(A.ws, versBlocs(lignes));
    A.chargement = false;
    // le prochain bloc touché se pose sous la dernière instruction (avant les données), ou sous 🏁
    const hauts = A.ws.getTopBlocks(true);
    let b = hauts.find((x) => x.type === DEPART), sel = b;
    while (b && (b = b.getNextBlock()) && b.type !== DONNEE) sel = b;
    if (sel) choisirBloc(sel);
    A.traduire();
  };
  A.choisir = (mode) => {
    A.mode = mode;
    A.nIndices = 0;
    const d = DEFIS[mode];
    titre.innerHTML = d ? `<b>🎯 ${d.titre}</b> <span>${d.consigne} <small>(le juge essaie aussi d'autres nombres dans ${d.cases.map((k) => `la case ${k}`).join(', ')})</small></span>`
      : mode === 'libre' ? '<b>🌍 Mode libre</b> <span>Ton programme à toi : 16 cases, 8 instructions, à toi de jouer !</span>'
        : '<b>🧩 Des blocs aux octets</b> <span>Touche un bloc : sa case s\'allume dans la mémoire (et l\'inverse).</span>';
    barreDefi.classList.toggle('cache', !d);
    verdict.replaceChildren(); indices.replaceChildren();
    bIndice.textContent = '💡 Un indice';
    const garde = livre.lire(`prog-${mode}`, null);
    if (garde && garde.blocks) { A.chargement = true; chargerEspace(A.ws, garde); A.chargement = false; A.traduire(); } else A.charger(mode === 'exemple' ? EXEMPLE : departDe(mode));
  };
  A.effacer = () => { A.charger(departDe(A.mode)); A.garder(); verdict.replaceChildren(); };
  A.indice = () => {
    const d = DEFIS[A.mode];
    if (!d) return;
    if (A.nIndices < d.indices.length) indices.append(el('li', {}, d.indices[A.nIndices++]));
    bIndice.textContent = A.nIndices < d.indices.length ? `💡 Un autre indice (${A.nIndices}/${d.indices.length})` : '💡 Plus d\'indice';
  };
  A.juger = () => {
    const r = A.traduire();
    const d = DEFIS[A.mode];
    let res;
    if (!r.ok) res = { ok: false, phrase: 'Ton programme a une erreur (en rouge, sous la mémoire) : corrige-la d\'abord.' };
    else if (!r.instructions) res = { ok: false, phrase: 'Ton programme est vide : accroche des blocs sous 🏁 « mon programme ».' };
    else res = jugerProgramme(A.mode, r.octets);
    verdict.innerHTML = `<div class="bulle-logique ${res.ok ? 'bon' : 'erreur'}">${res.ok ? '🎉 ' : '🤔 '}${res.phrase}${res.ok ? ' Touche ⏯ Jouer pour le voir tourner sur le processeur.' : ''}</div>`;
    if (res.ok) { livre.reussir(`defi-${A.mode}`); livre.signaler('reussi', { defi: A.mode, titre: d.titre }); }
    return res;
  };
  A.detruire = () => A.vue.detruire();
  return A;
}
