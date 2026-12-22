// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier « Mon processeur fabrique des labyrinthes » (étape C du processeur labyrinthe) : écrire avec les blocs de
// l'atelier des labyrinthes (blocs-generateur.js), voir le petit compilateur les traduire EN DIRECT en code machine du
// processeur v2 (compilateur.js : chaque bloc ↔ ses instructions, allumés ensemble), puis faire tourner le programme
// sur le processeur v2 (celui de l'enfant, sinon celui de l'usine) avec le labyrinthe-2 à côté. Les défis sont jugés
// sur de nombreuses graines du dé (defis-generateur.js).
//
//   const A = await creerAtelierGenerateur(zone, livre)
//   A.choisir(mode)     'exemple' | 'exemple-si' | 'libre' | un défi de DEFIS_GEN
//   A.charger(json)     un programme (JSON Blockly, blocs « g_ » ou de l'atelier des labyrinthes) ; A.compilation ; A.juger()
//   A.lierBloc(id) / A.lierLigne(adresse) ; A.graine(g) ; A.vue (vue-cpu2.js) ; A.ws
import { el } from '../../../commun/outils.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace } from '../cerveau/espace.js';
import { definirBlocsGen, RESERVE_GEN, DEPART_GEN, versGen } from './blocs-generateur.js';
import { compiler2, ROUTINES } from './compilateur.js';
import { DEFIS_GEN, jugerGeneration, planChercher, cheminDe, compterGeneration, NB_ESSAIS } from './defis-generateur.js';
import { predictionJuge } from './prediction.js';
import { creerVueCPU2 } from './vue-cpu2.js';
import { boitesCompletes } from './outils.js';
import { charger as chargerBibliotheque } from './bibliotheque.js';
import { planVide } from './souris.js';
import { programme, X } from '../../labyrinthes/blocs/ecrire.js';

/** Les exemples : des couloirs (pour chaque case), et une pièce qui ne suffit pas (pas parfait) */
export const EXEMPLES = {
  exemple: () => versGen(programme([X.pourChaque('toutes', [X.marquer(), X.casser('est')])])),
  'exemple-si': () => versGen(programme([X.pourChaque('toutes', [X.marquer(), X.siSinon('pile', [X.casser('nord')], [X.casser('est')])])])),
  libre: () => versGen(programme([X.aller('depart'), X.marquer()])),
};
const vide = () => versGen(programme([]));
const LAB = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« ${titre} »</a>`;

export async function creerAtelierGenerateur(zone, livre) {
  const B = await chargerBlockly();
  definirBlocsGen(B);
  const A = { livre, mode: null, compilation: null, nIndices: 0, graineActuelle: 1 };
  const titre = el('div', { class: 'ap-titre' });
  const zoneBlocs = el('div', { class: 'ab-blocs ap-blocs' });
  const lien = el('div', { class: 'ap-lien', 'aria-live': 'polite' });
  const compteur = el('div', { class: 'ap-compteur', 'aria-live': 'polite' });
  const listing = el('ol', { class: 'listing2 listing-gen' });
  const erreurs = el('div', { class: 'ap-erreurs', 'aria-live': 'polite' });
  // « Hypothèse d'abord » (19/12) : ✅ Vérifier ouvre la prédiction ; le juge passe quand elle est verrouillée
  const bVerifier = el('button', { class: 'principal', 'data-juger': '1', onclick: () => A.prediction.ouvrir() }, '✅ Vérifier mon programme');
  const bIndice = el('button', { class: 'petit', 'data-indice': '1', onclick: () => A.indice() }, '💡 Un indice');
  const bEffacer = el('button', { class: 'petit', 'data-effacer': '1', onclick: () => A.effacer() }, '🧽 Tout effacer');
  const verdict = el('div', { class: 'ap-verdict', 'aria-live': 'polite' });
  const indices = el('ol', { class: 'ap-indices' });
  const barreDefi = el('div', { class: 'rangee ap-barre' }, bVerifier, bIndice, bEffacer);
  const zonePrediction = el('div');
  const bDe = el('button', { class: 'petit', 'data-autre-de': '1', title: 'Une autre graine du dé : un autre labyrinthe', onclick: () => A.graine(Math.floor(Math.random() * 9999) + 1) }, '🎲 Un autre dé');
  const infoDe = el('span', { class: 'petit-texte', 'aria-live': 'polite' });
  const quelProc = el('div', { class: 'ap-proc' });
  const bilan = el('div', { class: 'ap-bilan', 'aria-live': 'polite' });
  const zoneLab = el('div', { class: 'ap-labyrinthe' });
  const zoneVue = el('div', { class: 'ap-vue' });
  const zoneGraphe = el('div', { class: 'gen-graphe cache' });
  A.el = el('div', { class: 'atelier-proc atelier-gen' },
    zoneGraphe, titre,
    el('div', { class: 'ap-haut gen-haut' }, el('div', { class: 'ap-gauche' }, zoneBlocs, lien),
      el('div', { class: 'ap-memoire' }, el('b', {}, '⚙️ Le code machine'), compteur, listing, erreurs)),
    barreDefi, zonePrediction, verdict, indices,
    el('h4', { class: 'ap-sous-titre' }, '▶ Faire tourner le programme sur le processeur v2'), quelProc,
    el('div', { class: 'gen-bas' }, el('div', { class: 'ap-col-lab' }, el('div', { class: 'rangee' }, bDe, infoDe), zoneLab, bilan), zoneVue));
  zone.append(A.el);

  A.ws = creerEspace(zoneBlocs, { reserve: RESERVE_GEN, depart: DEPART_GEN, dire: (h) => livre.dire(h, 'attention'),
    surChangement: () => { if (!A.chargement) { A.compiler(); A.garder(); } } });
  const boites = boitesCompletes(chargerBibliotheque());
  A.vue = creerVueCPU2(zoneVue, { boites, octets: [], zoneLabyrinthe: zoneLab, memoire: true, listing: false, quand: (ev, e) => {
    A.suivre(e);
    if (ev === 'arret') { A.bilan(); livre.signaler('arret', e); }
  } });
  quelProc.innerHTML = A.vue.usine ? '🔒 Ton programme tourne sur le <b>processeur v2 de l\'usine</b> : tu n\'as pas encore fabriqué le tien (étage 🧭 de <a href="livre.html?l=robots/labo-logique">l\'arbre du labo</a>).'
    : '🧭 Ton programme tourne sur <b>TON processeur v2</b>, construit porte après porte !';

  const choisirBloc = (b) => { if (B.common && B.common.setSelected) B.common.setSelected(b); else b.select(); A.ws.ab.selection = b; };
  let blocLie = null, ligneCP = -1;
  let caseRoutine = null;   // la ligne de sous-programme touchée : son explication reste quand Blockly lâche le bloc choisi
  const texteRoutine = (l) => `🔗 Case ${l.adresse} : <b>${l.nom}</b>, dans le sous-programme « ${ROUTINES[l.routine]} » (écrit une fois par le compilateur, appelé par APPELER).`;
  /** La liste des instructions : une ligne par instruction, celles du bloc choisi allumées */
  function dessinerListing() {
    const r = A.compilation;
    const lignes = [];
    for (const l of r.lignes) {
      if (l.etiquette) lignes.push(el('li', { class: 'etiquette-gen' }, l.etiquette.split(', ').map((e) => (e.startsWith('R:') ? `📦 sous-programme : ${ROUTINES[e.slice(2)]}` : `📍 ${e}`)).join(' · ')));
      lignes.push(el('li', { class: `${l.bloc && l.bloc === blocLie ? 'liee' : ''}${l.adresse === ligneCP ? ' en-cours' : ''}${l.routine ? ' routine' : ''}`, 'data-adresse': l.adresse, onclick: () => A.lierLigne(l.adresse) },
        el('span', { class: 'adr-listing' }, String(l.adresse)), el('span', { class: 'octets-listing' }, `${l.code} ${l.arg}`),
        el('span', {}, `${l.nom}${l.variable ? ` (${l.variable})` : ''}`, l.com ? el('small', {}, ` ; ${l.com}`) : null)));
    }
    if (r.variables.length) lignes.push(el('li', { class: 'etiquette-gen' }, `🗂️ cases de travail : ${r.variables.map((v) => `${v.adresse}${v.nom === 'LISTE' ? `–${v.adresse + 24}` : ''} = ${v.nom}`).join(', ')}`));
    listing.replaceChildren(...lignes);
  }
  /** Le bloc choisi → ses instructions */
  A.lierBloc = (id) => {
    blocLie = id || null;
    const r = A.compilation;
    if (!r) return;
    const adr = (id && r.parBloc[id]) || [];
    const b = id && A.ws.getBlockById(id);
    if (b) caseRoutine = null;
    const lr = caseRoutine === null ? null : r.lignes.find((x) => x.adresse === caseRoutine && x.routine);
    if (!b && lr) lien.innerHTML = texteRoutine(lr);
    else if (!b) lien.innerHTML = '🔗 Touche un bloc : ses instructions s\'allument dans le code machine (et l\'inverse).';
    else if (!adr.length) lien.innerHTML = '🔗 Ce bloc n\'a pas encore d\'instruction (il n\'est pas accroché sous 🏁, ou c\'est une erreur).';
    else {
      const appels = r.lignes.filter((l) => l.bloc === id && l.code === 19).map((l) => ROUTINES[(l.vers || '').slice(2)]).filter(Boolean);
      lien.innerHTML = `🔗 Ce bloc → <b>${adr.length} instruction${adr.length > 1 ? 's' : ''}</b> (${adr.length * 2} cases, à partir de la case ${adr[0]})${appels.length ? ` ; il appelle ${appels.length > 1 ? 'des sous-programmes' : 'un sous-programme'} : ${[...new Set(appels)].join(' ; ')}` : ''}.`;
    }
    dessinerListing();
    A.el.dataset.lie = String(adr.length);
    const premiere = listing.querySelector('li.liee');
    if (premiere && listing.scrollHeight > listing.clientHeight) listing.scrollTop = Math.max(0, premiere.offsetTop - 30);
  };
  /** Une instruction touchée → son bloc */
  A.lierLigne = (adresse) => {
    const l = A.compilation.lignes.find((x) => x.adresse === adresse);
    if (!l) return;
    const b = l.bloc && A.ws.getBlockById(l.bloc);
    if (b) { choisirBloc(b); if (A.ws.voirZone) A.ws.voirZone(b.getBoundingRectangle(), 40); A.lierBloc(b.id); } else { caseRoutine = l.routine ? adresse : null; lien.innerHTML = texteRoutine(l); }
  };
  A.ws.addChangeListener((e) => { if (e.type === B.Events.SELECTED) A.lierBloc(e.newElementId); });
  /** Pendant que ça tourne : l'instruction en cours et son bloc */
  A.suivre = (e) => {
    const instr = e.arret ? -1 : e.phase === 0 ? e.cp : (e.cp - e.phase) & 255;
    if (instr !== ligneCP) { ligneCP = instr; if (A.compilation) dessinerListing(); }
    const l = A.compilation && A.compilation.lignes.find((x) => x.adresse === instr);
    A.ws.highlightBlock(l && l.bloc && A.ws.getBlockById(l.bloc) ? l.bloc : null);
  };
  /** Ce que donne le labyrinthe à la fin */
  A.bilan = () => {
    const d = DEFIS_GEN[A.mode];
    const lab = A.vue.ordi.lab, e = A.vue.etat;
    const instr = A.vue.ordi.instructions;
    if (d && d.sorte === 'chercher') {
      const ch = cheminDe(lab.depart);
      A.vue.chemin(ch, 24);
      bilan.innerHTML = `🔢 <b>${instr.toLocaleString('fr-FR')}</b> instructions. Le vrai chemin est surligné en jaune ; ton programme a affiché ${A.vue.ordi.affiches.length} case${A.vue.ordi.affiches.length > 1 ? 's' : ''}.`;
    } else {
      bilan.innerHTML = `🔢 <b>${instr.toLocaleString('fr-FR')}</b> instructions (${e.tics.toLocaleString('fr-FR')} tics) pour ce labyrinthe.`;
    }
    A.el.dataset.instructions = String(instr);
  };

  // --- la compilation en direct ---
  A.compiler = () => {
    const json = lireEspace(A.ws);
    const r = compiler2(json);
    A.compilation = r;
    const orph = (json.blocks.blocks || []).filter((b) => b.type !== DEPART_GEN).length;
    compteur.innerHTML = `🧮 <b>${r.instructions}</b> instructions = ${r.taille} cases · ${r.finDonnees - r.taille} cases de travail · pile : ${r.pile} cases · <b class="${r.finDonnees + r.pile > 256 ? 'plein' : ''}">${Math.max(0, 256 - r.finDonnees - r.pile)} libres</b> sur 256`;
    const msgs = r.erreurs.map((x) => el('div', { class: 'bulle-logique erreur', onclick: () => { const b = x.id && A.ws.getBlockById(x.id); if (b) choisirBloc(b); } }, `⚠️ ${x.phrase}`));
    if (orph) msgs.push(el('div', { class: 'bulle-logique' }, `🧩 ${orph} pile${orph > 1 ? 's' : ''} de blocs pas accrochée${orph > 1 ? 's' : ''} sous 🏁 : ${orph > 1 ? 'elles ne comptent' : 'elle ne compte'} pas.`));
    erreurs.replaceChildren(...msgs);
    ligneCP = -1;
    const sel = A.ws.ab.selection;
    A.lierBloc(sel && !sel.isDisposed() ? sel.id : null);
    A.vue.charger(r.ok ? r.octets : new Array(256).fill(0), { plan: A.planDepart(), graine: A.graineActuelle, longueur: r.ok ? r.taille : 0 });
    bilan.replaceChildren();
    A.ws.highlightBlock(null);
    A.el.dataset.instructionsCode = String(r.instructions);
    return r;
  };
  A.planDepart = () => (DEFIS_GEN[A.mode] && DEFIS_GEN[A.mode].sorte === 'chercher' ? planChercher(A.graineActuelle) : planVide('tout fermé'));
  A.graine = (g) => {
    A.graineActuelle = g;
    infoDe.textContent = `graine du dé : ${g}`;
    if (A.compilation) A.vue.charger(A.compilation.ok ? A.compilation.octets : new Array(256).fill(0), { plan: A.planDepart(), graine: g, longueur: A.compilation.taille });
    if (DEFIS_GEN[A.mode] && DEFIS_GEN[A.mode].sorte === 'chercher') A.vue.chemin([], 24);
    bilan.replaceChildren();
  };
  A.garder = () => { if (A.mode) livre.garder(`gen-${A.mode}`, lireEspace(A.ws)); };
  A.charger = (json) => {
    A.chargement = true;
    chargerEspace(A.ws, versGen(json));
    A.chargement = false;
    // le prochain bloc touché se pose au bout du programme
    let b = A.ws.getTopBlocks(true).find((x) => x.type === DEPART_GEN), sel = b;
    while (b && (b = b.getNextBlock())) sel = b;
    if (sel) choisirBloc(sel);
    return A.compiler();
  };
  /** La place du graphique du compteur d'instructions, au-dessus de l'atelier (false : la cacher) */
  A.zoneCompteur = (oui = true) => { zoneGraphe.replaceChildren(); zoneGraphe.classList.toggle('cache', !oui); return zoneGraphe; };
  A.choisir = (mode) => {
    A.zoneCompteur(false);
    A.mode = mode;
    A.nIndices = 0;
    const d = DEFIS_GEN[mode];
    titre.innerHTML = d ? `<b>🎯 ${d.titre}</b> <span>${d.consigne} <small>(le juge essaie ${d.sorte === 'chercher' ? '40 labyrinthes' : '40 graines du dé'} ; voir ${LAB(d.lien, d.livre)})</small></span>`
      : mode === 'libre' ? '<b>🌍 Mode libre</b> <span>Tes blocs à toi : le compilateur traduit, le processeur v2 fabrique. Essaie d\'inventer une méthode… est-ce qu\'elle donne toujours un labyrinthe parfait ?</span>'
        : '<b>🧩 Des blocs au code machine</b> <span>Touche un bloc : ses instructions s\'allument dans le code machine (et l\'inverse).</span>';
    barreDefi.classList.toggle('cache', !d);
    A.prediction.oublier();
    verdict.replaceChildren(); indices.replaceChildren();
    bIndice.textContent = '💡 Un indice';
    A.graineActuelle = 1; infoDe.textContent = 'graine du dé : 1';
    const garde = livre.lire(`gen-${mode}`, null);
    if (garde && garde.blocks) A.charger(garde); else A.charger(EXEMPLES[mode] ? EXEMPLES[mode]() : vide());
    A.vue.chemin([], d && d.sorte === 'chercher' ? 24 : null); // le fromage du défi « chercher » ne reste pas dans les autres modes
  };
  A.effacer = () => { A.charger(vide()); A.garder(); verdict.replaceChildren(); };
  A.indice = () => {
    const d = DEFIS_GEN[A.mode];
    if (!d) return;
    if (A.nIndices < d.indices.length) indices.append(el('li', {}, d.indices[A.nIndices++]));
    bIndice.textContent = A.nIndices < d.indices.length ? `💡 Un autre indice (${A.nIndices}/${d.indices.length})` : '💡 Plus d\'indice';
  };
  A.juger = () => {
    const r = A.compiler();
    const d = DEFIS_GEN[A.mode];
    let res;
    if (!r.ok) res = { ok: false, phrase: 'Le compilateur a trouvé une erreur (en rouge, sous le code machine) : corrige-la d\'abord.' };
    else if (r.instructions <= 3) res = { ok: false, phrase: 'Ton programme est vide : accroche des blocs sous 🏁.' };
    else res = jugerGeneration(A.mode, r.octets);
    // (on montre la graine où ça a raté, pour la regarder tourner)
    if (!res.ok && res.essais && res.essais.length) A.graine(res.essais[res.essais.length - 1].graine);
    verdict.innerHTML = `<div class="bulle-logique ${res.ok ? 'bon' : 'erreur'}">${res.ok ? '🎉 ' : '🤔 '}${res.phrase}${res.ok ? ' Touche ⏯ Jouer pour le voir sur le processeur.' : ' Ce labyrinthe-là est prêt en bas : touche ⏯ Jouer pour regarder.'}</div>`;
    if (res.ok) { livre.reussir(`gen-${A.mode}`); livre.signaler('reussi', { defi: A.mode, titre: d.titre, moyenne: res.moyenne }); }
    return res;
  };
  /** La prédiction avant le juge : avec combien des 40 graines du dé le programme réussit */
  A.prediction = predictionJuge({
    livre, id: () => `juge-gen-${A.mode}`, zone: zonePrediction, quoi: 'programme',
    mesure: () => {
      const d = DEFIS_GEN[A.mode];
      const pret = () => { const r = A.compiler(); return !r.ok ? 'Le compilateur a trouvé une erreur (en rouge, sous le code machine) : corrige-la d\'abord.' : r.instructions <= 3 ? 'Ton programme est vide : accroche des blocs sous 🏁.' : true; };
      return { total: NB_ESSAIS, unite: 'labyrinthes', pret,
        question: d.sorte === 'chercher' ? `Avant le juge : dans combien des <b>${NB_ESSAIS}</b> labyrinthes ton programme va-t-il afficher le bon chemin, sans casser un mur ?`
          : `Avant le juge : avec <b>${NB_ESSAIS}</b> graines du dé, combien de labyrinthes PARFAITS (tout relié, aucune boucle) ton programme va-t-il fabriquer ?`,
        rappel: d.sorte === 'chercher' ? ['Dans un labyrinthe parfait, il n\'y a qu\'un seul chemin entre la maison et le fromage.', 'Le juge essaie 40 labyrinthes différents : 🎲 Un autre dé en montre d\'autres, pour suivre ton programme.']
          : ['Un labyrinthe parfait de 25 cases a exactement 24 passages : un de moins, et une case est coupée ; un de plus, et il y a une boucle.', 'Chaque graine change les tirages du dé : suis ta méthode avec deux ou trois graines (🎲 Un autre dé, puis ⏯ Jouer).'] };
    },
    juger: () => {
      const res = A.juger();
      const r = A.compilation;
      if (res.ok) return { justes: NB_ESSAIS, ok: true };
      if (!r || !r.ok || r.instructions <= 3) return { justes: 0, ok: false };
      return { ...compterGeneration(A.mode, r.octets), ok: false };
    },
  });
  A.parier = (v, raison) => A.prediction.parier(v, raison);
  A.detruire = () => A.vue.detruire();
  return A;
}
