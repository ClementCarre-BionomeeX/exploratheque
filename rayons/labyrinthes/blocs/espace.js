// SPDX-License-Identifier: LGPL-3.0-or-later
// L'espace de travail Blockly de l'atelier à blocs (labyrinthes).
//   await chargerBlockly()          charge Blockly (copié dans vendor/blockly) une seule fois → window.Blockly
//   const ws = creerEspace(div, { surChangement })   gros blocs (rendu « zelos »), réserve toujours ouverte
//   lireEspace(ws)                  le programme (JSON de Blockly, comme les fichiers de programmes/)
//   chargerEspace(ws, json)         remplace tout par ce programme
//   allumer(ws, id)                 allume le bloc en cours (null = éteint)
//
// Pensé pour la tablette (retour du 09/12) :
//   - la RÉSERVE reste ouverte à gauche, un titre par famille (pas d'onglets à deviner) ;
//   - TOUCHER un bloc de la réserve le pose tout seul : sous le bloc touché avant (ou dedans s'il est
//     en forme de C et vide), sinon au bout du programme ;
//   - gros boutons ＋ et − pour le zoom, et un bouton « Replier » (ou toucher deux fois un bloc en C)
//     pour ranger un morceau du programme sur une seule ligne.

import { BLOCS, FAMILLES, CONDITIONS, LIEUX_HASARD } from './definitions.js';
import { el } from '../../../commun/outils.js';
import { BLOCS_SOURIS, FAMILLES_SOURIS, CONDITIONS_SOURIS, AVEC_CONDITION_SOURIS } from './definitions-souris.js';

const BASE = new URL('../../../vendor/blockly/', import.meta.url).href;
let chargement = null;

function script(src) {
  return new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = ok; s.onerror = () => ko(new Error(`Impossible de charger ${src}`));
    document.head.append(s);
  });
}

export function chargerBlockly() {
  if (!chargement) {
    chargement = (async () => {
      if (!window.Blockly) await script(`${BASE}blockly_compressed.js`);
      if (!window.Blockly.Msg.ADD_COMMENT || window.Blockly.Msg.ADD_COMMENT === 'Add Comment') await script(`${BASE}msg/fr.js`);
      sansAvertissement(window.Blockly);
      definirBlocs(window.Blockly);
      return window.Blockly;
    })();
  }
  return chargement;
}

// Blockly 12.3.1 appelle lui-même des méthodes du Workspace qu'il déclare dépréciées (getAllVariables,
// getVariableById…) : un avertissement dans la console. On les remplace par la forme conseillée
// (les mêmes méthodes sur getVariableMap(), même résultat).
const VERS_LA_CARTE = ['getAllVariables', 'getVariableById', 'getVariable', 'getVariablesOfType', 'createVariable'];
function sansAvertissement(B) {
  // Aimant plus fort : un bloc s'accroche même posé un peu à côté (doigts d'enfant, tablette).
  if (B.config) { B.config.snapRadius = 56; B.config.connectingSnapRadius = 64; }
  // Blockly 12 fait défiler l'espace quand un bloc reçoit le « focus » (au clic) : le bloc bouge sous le doigt
  // entre l'appui et le relâché, et le menu touché ne s'ouvre pas (retour du 10/12). On coupe ce défilement
  // automatique ; nos propres appels passent par voirZone().
  if (B.WorkspaceSvg && !B.WorkspaceSvg.prototype.voirZone) {
    B.WorkspaceSvg.prototype.voirZone = B.WorkspaceSvg.prototype.scrollBoundsIntoView;
    B.WorkspaceSvg.prototype.scrollBoundsIntoView = function sansDefilementAuto() {};
  }
  // Un bloc du PROGRAMME est toujours modifiable : même si une ancienne sauvegarde ou une copie de la réserve
  // dit « editable: false » (cause des menus qui ne s'ouvraient pas, 10/12), on l'ignore hors de la réserve.
  if (B.Block && !B.Block.prototype.setEditableOrigine) {
    B.Block.prototype.setEditableOrigine = B.Block.prototype.setEditable;
    B.Block.prototype.setEditable = function toujoursModifiable(v) { return this.setEditableOrigine(this.isInFlyout ? v : true); };
  }
  // Dans la réserve, toucher un menu d'un bloc POSE le bloc dans le programme (et ce menu s'y ouvre ensuite)
  if (B.Field && B.Field.prototype.isClickableInFlyout) B.Field.prototype.isClickableInFlyout = function nonCliquable() { return false; };
  for (const C of [B.Workspace, B.WorkspaceSvg]) {
    if (!C || !C.prototype) continue;
    for (const m of VERS_LA_CARTE) {
      if (Object.prototype.hasOwnProperty.call(C.prototype, m)) {
        C.prototype[m] = function versLaCarte(...args) { const carte = this.getVariableMap(); return carte[m](...args); };
      }
    }
  }
}

/**
 * Les blocs, plus une règle : dans « si » et « tant que », le deuxième menu (COND) dépend du premier (SUJET).
 * Changer « la pile » en « la case courante » remplace la liste de ce qu'on peut en dire.
 */
function definirBlocs(B) {
  if (B.Blocks.quand_lancer) return;
  if (!B.Extensions.isRegistered('condition_vivante')) {
    B.Extensions.register('condition_vivante', function conditionVivante() {
      const bloc = this;
      const ancien = bloc.getField('COND');
      const entree = ancien.getParentInput();
      entree.removeField('COND');
      const champ = new B.FieldDropdown(function options() { return CONDITIONS[bloc.sujet || 'case'].options; });
      entree.appendField(champ, 'COND');
      bloc.getField('SUJET').setValidator((v) => {
        if (!CONDITIONS[v]) return null;
        bloc.sujet = v;
        const opts = CONDITIONS[v].options;
        const c = bloc.getField('COND');
        if (c) c.generatedOptions = null; // Blockly garde les options en cache : on les fait recalculer
        if (c && !opts.some((o) => o[1] === c.getValue())) c.setValue(opts[0][1]);
        return v;
      });
    });
  }
  // « aller en » : la ligne du filtre (↳ …) n'existe que pour un lieu tiré au hasard 🎲
  if (!B.Extensions.isRegistered('filtre_vivant')) {
    B.Extensions.register('filtre_vivant', function filtreVivant() {
      const bloc = this;
      const montrer = (lieu) => {
        const f = bloc.getField('FILTRE');
        const ligne = f && f.getParentInput();
        if (!ligne) return;
        const voir = LIEUX_HASARD.has(lieu);
        if (ligne.isVisible() === voir) return;
        ligne.setVisible(voir);
        if (bloc.rendered && bloc.queueRender) bloc.queueRender();
      };
      bloc.getField('LIEU').setValidator((v) => { montrer(v); return v; });
      montrer(bloc.getFieldValue('LIEU'));
    });
  }
  // La même règle pour les conditions de la souris (mode « 🐭 Sortir ») : « si [devant ▾] [il y a un passage ▾] »
  if (!B.Extensions.isRegistered('condition_souris')) {
    B.Extensions.register('condition_souris', function conditionSouris() {
      const bloc = this;
      const ancien = bloc.getField('COND');
      const entree = ancien.getParentInput();
      entree.removeField('COND');
      const champ = new B.FieldDropdown(function options() { return CONDITIONS_SOURIS[bloc.sujet || 'devant'].options; });
      entree.appendField(champ, 'COND');
      bloc.getField('SUJET').setValidator((v) => {
        if (!CONDITIONS_SOURIS[v]) return null;
        bloc.sujet = v;
        const opts = CONDITIONS_SOURIS[v].options;
        const c = bloc.getField('COND');
        if (c) c.generatedOptions = null;
        if (c && !opts.some((o) => o[1] === c.getValue())) c.setValue(opts[0][1]);
        return v;
      });
    });
  }
  B.common.defineBlocksWithJsonArray(BLOCS_SOURIS.map((b) => (AVEC_CONDITION_SOURIS.has(b.type) ? { ...b, extensions: ['condition_souris'] } : b)));
  const avecCondition = new Set(['tant_que', 'si', 'si_sinon']);
  const avecFiltre = new Set(['aller']);
  B.common.defineBlocksWithJsonArray(BLOCS.map((b) => (avecCondition.has(b.type) ? { ...b, extensions: ['condition_vivante'] }
    : avecFiltre.has(b.type) ? { ...b, extensions: ['filtre_vivant'] } : b)));
}

/** La réserve : toujours ouverte, un titre par famille puis ses blocs tout prêts */
export const RESERVE = {
  kind: 'flyoutToolbox',
  contents: FAMILLES.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'ab-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 30 }]),
};
/** La réserve du mode « 🐭 Sortir » : seulement les blocs de la souris */
export const RESERVE_SOURIS = {
  kind: 'flyoutToolbox',
  contents: FAMILLES_SOURIS.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'ab-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 30 }]),
};

/** Zoom de départ des blocs (plus gros qu'avant : 0,9 → 1,1) et zoom fixe de la réserve */
export const ECHELLE = 1.1;
// La réserve prend au plus 45 % de la largeur : son zoom s'adapte (entre 0,62 et 0,82)
const RESERVE_MIN = 0.62; const RESERVE_MAX = 0.82; const RESERVE_PART = 0.45;

export function creerEspace(div, { surChangement, dire, reserve: boite = RESERVE } = {}) {
  const B = window.Blockly;
  const theme = B.Theme.defineTheme('exploratheque-labyrinthes', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#fffdf7', toolboxBackgroundColour: '#efe5cf', toolboxForegroundColour: '#2b2620',
      flyoutBackgroundColour: '#f3ead6', flyoutForegroundColour: '#2b2620', flyoutOpacity: 1,
      scrollbarColour: '#b07a48', insertionMarkerColour: '#2b2620', insertionMarkerOpacity: 0.3,
    },
    fontStyle: { family: 'Nunito, "Segoe UI", system-ui, sans-serif', weight: 'bold', size: 14 },
    startHats: true,
  });
  // En haut : une barre (astuce, Replier, − et +) ; dessous : Blockly
  const barre = el('div', { class: 'ab-barre-espace' });
  const scene = el('div', { class: 'ab-scene' });
  div.append(barre, scene);
  const ws = B.inject(scene, {
    toolbox: boite, renderer: 'zelos', theme, media: `${BASE}media/`, sounds: false, trashcan: true,
    zoom: { controls: false, startScale: ECHELLE, maxScale: 2, minScale: 0.4, pinch: true, wheel: false },
    move: { scrollbars: true, drag: true, wheel: true },
  });
  ws.ab = { selection: null, dire: dire || (() => {}) };
  // La réserve garde sa taille quand on zoome sur le programme (sinon elle mangerait toute la place)
  const reserve = ws.getFlyout();
  let echelleReserve = RESERVE_MAX;
  const ajusterReserve = () => {
    if (!reserve) return;
    const fw = reserve.getWorkspace();
    const large = Math.max(1, ...fw.getTopBlocks(false).map((b) => b.getHeightWidth().width));
    const voulu = Math.max(RESERVE_MIN, Math.min(RESERVE_MAX, (scene.clientWidth * RESERVE_PART - 30) / large));
    if (Math.abs(voulu - echelleReserve) < 0.02) return;
    echelleReserve = voulu;
    remplirReserve();
  };
  // Les menus des blocs de la réserve ne s'ouvrent pas : toucher n'importe où sur un bloc le pose
  const remplirReserve = () => { ws.updateToolbox(boite); }; // les menus de la réserve ne s'ouvrent pas (isClickableInFlyout) : toucher pose le bloc
  if (reserve) { reserve.getFlyoutScale = () => echelleReserve; remplirReserve(); ajusterReserve(); }
  if (surChangement) {
    ws.addChangeListener((e) => {
      if (e.isUiEvent || e.type === B.Events.FINISHED_LOADING) return;
      if (ws.isDragging && ws.isDragging()) return;
      surChangement(e);
    });
  }
  new ResizeObserver(() => { ajusterReserve(); B.svgResize(ws); }).observe(scene);
  toucherPourPoser(ws);
  boutons(ws, barre);
  return ws;
}

/** Le programme tel qu'il est dans l'espace (seulement les blocs : la forme des fichiers de programmes/) */
export function lireEspace(ws) {
  const S = window.Blockly.serialization.blocks;
  return { blocks: { languageVersion: 0, blocks: ws.getTopBlocks(true).map((b) => S.save(b, { addCoordinates: true })) } };
}

export function chargerEspace(ws, json) {
  const B = window.Blockly;
  B.Events.disable();
  try {
    ws.clear();
    for (const b of (json.blocks && json.blocks.blocks) || []) B.serialization.blocks.append(b, ws);
  } finally { B.Events.enable(); }
  ajuster(ws);
}

/** Zoom pour que le programme tienne à peu près en largeur (sans trop rapetisser), puis montre son coin haut-gauche */
export function ajuster(ws) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  ws.setScale(Math.max(0.85, Math.min(ECHELLE, (vue.viewWidth - 30) / largeur)));
  ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale);
}

/** Le bloc à allumer : lui, ou le plus grand bloc replié qui le contient (sinon on ne verrait rien) */
function visible(ws, id) {
  let b = id ? ws.getBlockById(id) : null;
  let montre = b;
  while (b) { if (b.isCollapsed()) montre = b; b = b.getParent(); }
  return montre ? montre.id : null;
}
// (chaque espace garde son bloc allumé : il peut y en avoir deux dans la page, Fabriquer et Sortir)
export function allumer(ws, id) {
  const v = visible(ws, id);
  if (ws.ab && v === ws.ab.allume) return;
  if (ws.ab) ws.ab.allume = v;
  ws.highlightBlock(v || null);
}

// ---------- Toucher pour poser ----------
// Glisser un bloc au bon endroit est difficile au doigt. Toucher un bloc de la réserve le pose :
//   - un bloc en C sélectionné qui a un creux vide : dans ce creux (le premier vide) ;
//   - un autre bloc sélectionné : juste en dessous (les blocs d'après se décalent) ;
//   - rien de sélectionné : au bout du programme (sous 🏁).
// Le bloc posé devient le bloc sélectionné : toucher plusieurs blocs de suite les empile dans l'ordre.
const creux = (b) => b.inputList.filter((i) => i.type === window.Blockly.inputs.inputTypes.STATEMENT && i.connection);
const estEnC = (b) => creux(b).length > 0;

function placer(ws, nouveau, selection) {
  const B = window.Blockly;
  if (!nouveau.previousConnection) return false;
  const peut = (conn) => ws.connectionChecker.canConnect(nouveau.previousConnection, conn, false);
  if (selection && !selection.isDisposed() && selection.workspace === ws) {
    const vide = creux(selection).find((i) => !i.connection.targetBlock());
    if (vide && !selection.isCollapsed() && peut(vide.connection)) { vide.connection.connect(nouveau.previousConnection); return true; }
    if (selection.nextConnection && peut(selection.nextConnection)) { selection.nextConnection.connect(nouveau.previousConnection); return true; }
  }
  const depart = ws.getTopBlocks(true).find((b) => b.type === 'quand_lancer');
  if (depart) {
    let dernier = depart; while (dernier.getNextBlock()) dernier = dernier.getNextBlock();
    if (dernier.nextConnection && peut(dernier.nextConnection)) { dernier.nextConnection.connect(nouveau.previousConnection); return true; }
  }
  void B;
  return false;
}


// Si on touche le MENU d'un bloc de la réserve, on retient lequel : une fois le bloc posé dans le programme,
// ce menu s'ouvre tout seul (retour du 10/12 : « pourquoi je ne peux pas changer les conditions ? »).
let champTouche = null;
document.addEventListener('pointerdown', (ev) => {
  const t = ev.target;
  champTouche = t && t.closest && t.closest('.blocklyFlyout') ? t : null;
}, true);
function nomDuChampTouche(modele) {
  if (!champTouche) return null;
  for (const input of modele.inputList) for (const f of input.fieldRow) {
    const r = f.getSvgRoot && f.getSvgRoot();
    if (f.name && r && r.contains(champTouche) && typeof f.showEditor === 'function' && f.isClickable && f.EDITABLE !== false) return f.name;
  }
  return null;
}
function ouvrirChamp(bloc, nom) {
  if (!nom || !bloc || bloc.isDisposed()) return;
  const f = bloc.getField(nom);
  if (f && f.isClickable()) { try { f.showEditor(); } catch { /* rien */ } }
}

function toucherPourPoser(ws) {
  const B = window.Blockly;
  // Un bloc du programme doit toujours être modifiable (les anciennes réserves copiaient « editable: false »,
  // et on ne pouvait plus changer ses menus : retour du 10/12)
  const rendreModifiable = () => { for (const b of ws.getAllBlocks(false)) if (!b.isEditable() && !b.isShadow()) b.setEditable(true); };
  ws.addChangeListener((e) => { if (e.type === B.Events.BLOCK_CREATE || e.type === B.Events.FINISHED_LOADING) rendreModifiable(); });
  rendreModifiable();
  const reserve = ws.getFlyout && ws.getFlyout();
  if (!reserve) return;
  ws.addChangeListener((e) => {
    if (e.type === B.Events.SELECTED && e.newElementId) {
      const b = ws.getBlockById(e.newElementId);
      if (b) ws.ab.selection = b;
    }
    if (e.type === B.Events.CLICK && e.targetType === 'workspace') ws.ab.selection = null;
  });
  reserve.getWorkspace().addChangeListener((e) => {
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const modele = reserve.getWorkspace().getBlockById(e.blockId);
    if (!modele) return;
    const champ = nomDuChampTouche(modele);
    const nouveau = poserCopie(ws, modele.getRootBlock());
    // Blockly sélectionne le bloc de la réserve après nous : on rend la sélection au bloc posé
    setTimeout(() => {
      if (modele.unselect && !modele.isDisposed()) modele.unselect();
      if (nouveau && !nouveau.isDisposed()) { nouveau.select(); ws.ab.selection = nouveau; majReplier(ws); }
      setTimeout(() => ouvrirChamp(nouveau, champ), 60);
    }, 0);
  });
}

/** Pose une copie de ce bloc (de la réserve) dans le programme ; renvoie le nouveau bloc */
export function poserCopie(ws, modele) {
  const B = window.Blockly;
  const etat = B.serialization.blocks.save(modele, { addCoordinates: false, saveIds: false });
  B.Events.setGroup(true);
  let nouveau;
  try {
    nouveau = B.serialization.blocks.append(etat, ws);
    const sel = ws.ab && ws.ab.selection;
    if (!placer(ws, nouveau, sel)) {
      // pas de place (🏁, ou pas de programme) : à côté de ce qu'il y a déjà, bien visible
      const boite = ws.getBlocksBoundingBox();
      const vide = !(boite.right > boite.left);
      const autres = ws.getTopBlocks(false).filter((b) => b !== nouveau);
      nouveau.moveTo(new B.utils.Coordinate(vide || !autres.length ? 20 : boite.right + 40, vide || !autres.length ? 20 : boite.top));
    }
  } finally { B.Events.setGroup(false); }
  nouveau.select();
  ws.ab.selection = nouveau;
  const r = nouveau.getBoundingRectangle();
  if (ws.voirZone) ws.voirZone(r, 40);
  const svg = nouveau.getSvgRoot();
  svg.classList.add('ab-clignote');
  setTimeout(() => svg.classList.remove('ab-clignote'), 900);
  majReplier(ws);
  return nouveau;
}

// ---------- Les gros boutons : zoom et replier ----------
function boutons(ws, barre) {
  const B = window.Blockly;
  const btnReplier = el('button', { class: 'ab-replier', type: 'button', title: 'Replier ou déplier le bloc en C touché (ou touche-le deux fois)',
    onclick: () => { const b = ws.ab.selection; if (b && !b.isDisposed() && estEnC(b)) replier(ws, b); else majReplier(ws, true); } }, '▸ Replier');
  barre.append(
    el('span', { class: 'ab-astuce' }, '👆 Touche un bloc de la réserve : il se pose tout seul.'),
    btnReplier,
    el('button', { class: 'ab-zoom-moins', type: 'button', title: 'Rapetisser les blocs', 'aria-label': 'Rapetisser', onclick: () => ws.zoomCenter(-1) }, '−'),
    el('button', { class: 'ab-zoom-plus', type: 'button', title: 'Agrandir les blocs', 'aria-label': 'Agrandir', onclick: () => ws.zoomCenter(1) }, '+'));
  ws.ab.btnReplier = btnReplier;
  // Toucher deux fois (vite) un bloc en C : replier / déplier
  let dernier = { id: null, t: 0 };
  ws.addChangeListener((e) => {
    if (e.type === B.Events.SELECTED) majReplier(ws);
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const t = performance.now();
    if (dernier.id === e.blockId && t - dernier.t < 450) {
      const b = ws.getBlockById(e.blockId);
      if (b && estEnC(b)) replier(ws, b);
      dernier = { id: null, t: 0 };
    } else dernier = { id: e.blockId, t };
  });
  majReplier(ws);
}

export function replier(ws, b) {
  b.setCollapsed(!b.isCollapsed());
  b.select();
  ws.ab.selection = b;
  majReplier(ws);
}

function majReplier(ws, avertir = false) {
  const btn = ws.ab && ws.ab.btnReplier;
  if (!btn) return;
  const b = ws.ab.selection;
  const ok = b && !b.isDisposed() && estEnC(b);
  btn.textContent = ok && b.isCollapsed() ? '▾ Déplier' : '▸ Replier';
  btn.classList.toggle('inactif', !ok);
  if (avertir) {
    ws.ab.dire('Touche d\'abord un bloc en forme de C (répéter, tant que, si, pour chaque…), puis <b>▸ Replier</b>. Tu peux aussi toucher ce bloc deux fois, vite.');
    btn.classList.add('ab-secoue');
    setTimeout(() => btn.classList.remove('ab-secoue'), 600);
  }
}
