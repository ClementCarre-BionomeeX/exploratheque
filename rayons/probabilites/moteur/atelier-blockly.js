// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  Les blocs de l'atelier des dés (Blockly, copié dans vendor/blockly)
// =====================================================================
//   await chargerBlockly()           charge Blockly (scripts classiques) une seule fois → window.Blockly
//   const ws = creerEspace(div)      l'espace de travail : blocs français, gros, réserve toujours ouverte
//   lireEspace(ws)                   les blocs → programme (voir programme-des.js), ou null
//   chargerProgramme(ws, prog)       un programme → les blocs (efface l'espace)
//   etatEspace(ws) / chargerEtat(ws, etat)   sauvegarde Blockly brute (JSON)
//   signalerBloc(ws, id, message)    met un petit avertissement sur le bloc fautif (null = enlève tout)
//   zoomer(ws, sens) / ajuster(ws)   gros boutons + et − de l'atelier ; « tout voir »
//
// Refonte du 09/12 : plus AUCUN bloc rond à glisser dans un petit trou rond. Le résultat est une PILE
// de lignes (« je prends le plus grand dé », « j'ajoute … »), chaque ligne se pose SOUS une autre,
// comme dans Scratch ; ce qu'on choisit est dans des menus déroulants sur la ligne elle-même.
// Le « si … alors … sinon » a la forme d'un C qui contient des lignes (c'est encore de l'empilement).
// « et / ou » (13/12) : sous la question d'un « si » (ou d'un « je relance tout si »), une ligne de plus
// commence par le menu [＋ et / ou ▾] ; choisir « et » ou « ou » fait apparaître une 2e question sur cette ligne.
// Deux questions au plus, côte à côte : pas de condition emboîtée dans une autre.
// =====================================================================
import { reserveLisible } from '../../../commun/reserve-blocs.js';
import { FACES_POSSIBLES, MAX_RELANCES, VERBES, SOURCES, AVEC_NOMBRE, MOTIFS, COMPARAISONS, LIENS, DEUX_QUESTIONS } from './programme-des.js';
import { brancherBlocsTelephone, prendreEnMain } from '../../../commun/blocs-telephone.js';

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

/** Charge Blockly + les messages français, puis définit nos blocs. */
export function chargerBlockly() {
  if (!chargement) {
    chargement = (async () => {
      if (!window.Blockly) await script(`${BASE}blockly_compressed.js`);
      await script(`${BASE}msg/fr.js`);
      sansAvertissement(window.Blockly);
      definirBlocs(window.Blockly);
      return window.Blockly;
    })();
  }
  return chargement;
}

// Blockly 12.3.1 appelle lui-même workspace.getAllVariables(), qu'il déclare dépréciée : un avertissement
// dans la console à chaque chargement de blocs. On remplace par la forme conseillée (même résultat).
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
  // Dans la réserve (toujours ouverte), toucher un menu ou un bouton d'un bloc doit POSER le bloc,
  // pas ouvrir le menu : les champs n'y sont pas cliquables.
  if (B.Field && B.Field.prototype.isClickableInFlyout) B.Field.prototype.isClickableInFlyout = function nonCliquable() { return false; };
  for (const C of [B.Workspace, B.WorkspaceSvg]) {
    if (C && C.prototype && Object.prototype.hasOwnProperty.call(C.prototype, 'getAllVariables')) {
      C.prototype.getAllVariables = function getAllVariables() { return this.getVariableMap().getAllVariables(); };
    }
  }
}

// ---------- Couleurs (une par famille, comme dans Scratch) ----------
const COULEURS = { des: '#b8432f', calculs: '#2f6db5', groupes: '#7d4fb3', conditions: '#a65f00', relances: '#267a4c', programme: '#5e3a1f' }; // AA : texte blanc ≥ 4,5:1 (tests/blocs-contraste.cjs)

const op = (liste) => liste.map((x) => (Array.isArray(x) ? x : [x, x]));
// Le petit bouton « replier » (un triangle blanc dans un rond), sur les blocs en C
const BOUTON_REPLIER = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff" fill-opacity=".9"/><path d="M6 9h12l-6 7z" fill="#5e3a1f"/></svg>')}`;

/** Montre ou cache les champs selon les menus (le nombre après « le dé n° », la comparaison après une question…) */
function majForme(bloc, change = {}) {
  const val = (nom) => (nom in change ? change[nom] : bloc.getFieldValue(nom));
  const voir = (nom, oui) => { const f = bloc.getField(nom); if (f && f.isVisible() !== oui) f.setVisible(oui); };
  if (bloc.getField('QUOI')) voir('P', AVEC_NOMBRE.has(val('QUOI')));
  for (const k of ['', '2']) {
    if (!bloc.getField(`GAUCHE${k}`)) continue;
    const deux = k === '' || DEUX_QUESTIONS.has(val('LIEN'));
    const g = val(`GAUCHE${k}`);
    const motif = MOTIFS.some(([, v]) => v === g);
    voir(`GAUCHE${k}`, deux);
    voir(`P${k}`, deux && !motif && AVEC_NOMBRE.has(g));
    voir(`OP${k}`, deux && !motif); voir(`N${k}`, deux && !motif);
  }
  if (bloc.rendered && bloc.queueRender) bloc.queueRender();
}
function menuQuiChange(B, options) {
  return new B.FieldDropdown(options, function changer(v) { const b = this.getSourceBlock(); if (b) majForme(b, { [this.name]: v }); return undefined; });
}
/** Les champs d'une question : [menu] [nombre] [= ≠ < …] [nombre] ; k = '' (1re question) ou '2' (après « et / ou ») */
function champsQuestion(B, input, nomAcc, k = '') {
  const gauche = [[nomAcc, 'acc'], ...SOURCES.filter(([, v]) => v !== 'nombre'), ...MOTIFS];
  input.appendField(menuQuiChange(B, gauche), `GAUCHE${k}`)
    .appendField(new B.FieldNumber(1, 0, 100, 1), `P${k}`)
    .appendField(new B.FieldDropdown(op(COMPARAISONS)), `OP${k}`)
    .appendField(new B.FieldNumber(10, -1000, 1000, 1), `N${k}`);
}
/** La ligne « [＋ et / ou ▾] [2e question] » sous la question */
function ligneEtOu(B, bloc, nomAcc) {
  const l = bloc.appendDummyInput('LIEN_L').appendField(menuQuiChange(B, LIENS), 'LIEN');
  champsQuestion(B, l, nomAcc, '2');
  const g = bloc.getField('GAUCHE2'); if (g) g.setValue('double');
  return l;
}

function definirBlocs(Blockly) {
  if (Blockly.Blocks.prog) return;
  const B = Blockly;
  const facesMenu = FACES_POSSIBLES.map((f) => [`D${f}`, String(f)]);
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'de', message0: '%1 × %2', args0: [
        { type: 'field_number', name: 'N', value: 1, min: 1, max: 10, precision: 1 },
        { type: 'field_dropdown', name: 'FACES', options: facesMenu }],
      previousStatement: 'de', nextStatement: 'de', colour: COULEURS.des,
      tooltip: 'Combien de dés, et combien de faces. D6 = dé à 6 faces.',
    },
    {
      type: 'relance_chaque', message0: 'je relance chaque dé qui fait %1 %2', message1: '%1 fois au plus',
      args0: [{ type: 'field_dropdown', name: 'OP', options: op([['', '='], ['au moins', '≥'], ['au plus', '≤']]) },
        { type: 'field_number', name: 'V', value: 1, min: 1, max: 100, precision: 1 }],
      args1: [{ type: 'field_number', name: 'FOIS', value: 1, min: 1, max: MAX_RELANCES, precision: 1 }], inputsInline: false,
      previousStatement: 'relance', nextStatement: 'relance', colour: COULEURS.relances,
      tooltip: `Chaque dé qui fait ce nombre est relancé. Au plus ${MAX_RELANCES} fois : ensuite on garde ce qui sort.`,
    },
    {
      type: 'garder_des', message0: 'je garde les %1 %2 dés',
      args0: [{ type: 'field_number', name: 'K', value: 3, min: 1, max: 20, precision: 1 },
        { type: 'field_dropdown', name: 'SENS', options: [['plus grands', 'grands'], ['plus petits', 'petits']] }],
      previousStatement: 'etape', nextStatement: 'etape', colour: COULEURS.groupes,
      tooltip: 'Les lignes en dessous ne regardent plus que ces dés-là.',
    },
  ]);

  B.Blocks.prog = {
    init() {
      this.appendDummyInput().appendField('🎲 On lance');
      this.appendStatementInput('DES').setCheck('de');
      this.appendDummyInput().appendField('🔁 Relances');
      this.appendStatementInput('RELANCES').setCheck('relance');
      this.appendDummyInput().appendField('🏁 Résultat');
      this.appendStatementInput('ETAPES').setCheck('etape');
      this.setColour(COULEURS.programme);
      this.setTooltip('Le programme : les dés, les relances, puis les lignes qui calculent le résultat.');
    },
  };
  B.Blocks.etape = {
    init() {
      this.appendDummyInput('LIGNE')
        .appendField(new B.FieldDropdown(VERBES), 'VERBE')
        .appendField(menuQuiChange(B, SOURCES), 'QUOI')
        .appendField(new B.FieldNumber(1, 0, 100, 1), 'P');
      this.setPreviousStatement(true, 'etape');
      this.setNextStatement(true, 'etape');
      this.setColour(COULEURS.calculs);
      this.setTooltip('Une ligne de la recette. « Ce que j\'ai » passe d\'une ligne à la suivante ; à la fin, c\'est le résultat.');
      majForme(this);
    },
  };
  B.Blocks.si = {
    init() {
      const tete = this.appendDummyInput('TETE')
        .appendField(new B.FieldImage(BOUTON_REPLIER, 24, 24, 'replier', (f) => replier(f.getSourceBlock())), 'REPLIER')
        .appendField('si');
      champsQuestion(B, tete, 'ce que j\'ai');
      ligneEtOu(B, this, 'ce que j\'ai');
      this.appendStatementInput('ALORS').setCheck('etape').appendField('alors');
      this.appendStatementInput('SINON').setCheck('etape').appendField('sinon');
      this.setPreviousStatement(true, 'etape');
      this.setNextStatement(true, 'etape');
      this.setColour(COULEURS.conditions);
      this.setTooltip('Si la question est vraie, on fait les lignes de « alors », sinon celles de « sinon » (on peut laisser vide). Le menu « ＋ et / ou » ajoute une 2e question : « et » = les deux vraies, « ou » = au moins une.');
      majForme(this);
    },
  };
  B.Blocks.relance_tout = {
    init() {
      const l = this.appendDummyInput('LIGNE').appendField('je relance tout si');
      champsQuestion(B, l, 'le résultat');
      ligneEtOu(B, this, 'le résultat');
      this.appendDummyInput('FOIS_L').appendField(new B.FieldNumber(1, 1, MAX_RELANCES, 1), 'FOIS').appendField('fois au plus');
      this.setInputsInline(false);
      this.setPreviousStatement(true, 'relance');
      this.setNextStatement(true, 'relance');
      this.setColour(COULEURS.relances);
      this.setTooltip('Si la question est vraie, on relance tous les dés. Au bout des relances, on garde le dernier lancer.');
      majForme(this);
    },
  };
}

function replier(b) { if (b && !b.isInFlyout && !b.isCollapsed()) b.setCollapsed(true); }
/** Rouvre un bloc replié. Blockly remontre alors TOUS les champs : on recache ceux que les menus cachent (majForme) */
function deplier(b) { b.setCollapsed(false); majForme(b); }

// ---------- Programme → état Blockly (JSON) ----------
function pile(liste) {
  let suivant;
  for (let i = liste.length - 1; i >= 0; i--) {
    const b = liste[i];
    if (suivant) b.next = { block: suivant };
    suivant = b;
  }
  return suivant ? { block: suivant } : undefined;
}
function champsTest(c) {
  if (c && DEUX_QUESTIONS.has(c.t)) {
    const b = Object.fromEntries(Object.entries(champsTest(c.b)).map(([k, v]) => [`${k}2`, v]));
    return { ...champsTest(c.a), LIEN: c.t, ...b };
  }
  if (!c) return { GAUCHE: 'double' };
  if (c.t === 'motif') return { GAUCHE: c.m || 'double' };
  return { GAUCHE: (c.a && c.a.f) || 'acc', P: Number(c.a && c.a.p) || 1, OP: c.op || '=', N: Number(c.v) || 0 };
}
function blocEtape(e) {
  if (e.t === 'calc') return { type: 'etape', fields: { VERBE: e.verbe || 'prendre', QUOI: (e.quoi && e.quoi.f) || 'somme', P: Number(e.quoi && e.quoi.p) || (e.quoi && e.quoi.f === 'nombre' ? 0 : 1) } };
  if (e.t === 'garder') return { type: 'garder_des', fields: { K: e.k, SENS: e.sens || 'grands' } };
  if (e.t === 'si') {
    const inputs = {};
    const a = pile((e.alors || []).map(blocEtape)), s = pile((e.sinon || []).map(blocEtape));
    if (a) inputs.ALORS = a;
    if (s) inputs.SINON = s;
    return { type: 'si', fields: champsTest(e.c), inputs };
  }
  throw new Error(`Ligne inconnue : ${e.t}`);
}

export function versEtat(prog) {
  const des = pile(prog.des.map((g) => ({ type: 'de', fields: { N: g.n, FACES: String(g.faces) } })));
  const relances = pile((prog.relances || []).map((r) => (r.t === 'chaque'
    ? { type: 'relance_chaque', fields: { OP: r.op || '=', V: r.v, FOIS: r.fois } }
    : { type: 'relance_tout', fields: { ...champsTest(r.c), FOIS: r.fois } })));
  const etapes = pile((prog.etapes || []).filter(Boolean).map(blocEtape));
  const inputs = {};
  if (des) inputs.DES = des;
  if (relances) inputs.RELANCES = relances;
  if (etapes) inputs.ETAPES = etapes;
  return { blocks: { languageVersion: 0, blocks: [{ type: 'prog', x: 16, y: 16, deletable: false, inputs }] } };
}

// ---------- Blocs → programme ----------
function lireTest(b, k = '') {
  const lien = b.getField('LIEN') ? b.getFieldValue('LIEN') : 'aucun';
  if (k === '' && DEUX_QUESTIONS.has(lien)) return { t: lien, a: lireTest(b, '1'), b: lireTest(b, '2') };
  const s = k === '2' ? '2' : '';
  const g = b.getFieldValue(`GAUCHE${s}`);
  if (MOTIFS.some(([, v]) => v === g)) return { t: 'motif', m: g };
  const a = { f: g };
  if (AVEC_NOMBRE.has(g)) a.p = Number(b.getFieldValue(`P${s}`));
  return { t: 'cmp', a, op: b.getFieldValue(`OP${s}`), v: Number(b.getFieldValue(`N${s}`)) };
}
function lireEtape(b) {
  if (b.type === 'etape') {
    const quoi = { f: b.getFieldValue('QUOI') };
    if (AVEC_NOMBRE.has(quoi.f)) quoi.p = Number(b.getFieldValue('P'));
    return { t: 'calc', id: b.id, verbe: b.getFieldValue('VERBE'), quoi };
  }
  if (b.type === 'garder_des') return { t: 'garder', id: b.id, k: Number(b.getFieldValue('K')), sens: b.getFieldValue('SENS') };
  if (b.type === 'si') {
    return { t: 'si', id: b.id, c: lireTest(b), alors: lirePile(b.getInputTargetBlock('ALORS'), lireEtape), sinon: lirePile(b.getInputTargetBlock('SINON'), lireEtape) };
  }
  return null;
}
function lirePile(b, lire) { const t = []; for (; b; b = b.getNextBlock()) { const x = lire(b); if (x) t.push(x); } return t; }

export function lireEspace(ws) {
  const prog = ws.getTopBlocks(true).find((b) => b.type === 'prog');
  if (!prog) return null;
  return {
    id: prog.id,
    des: lirePile(prog.getInputTargetBlock('DES'), (b) => (b.type === 'de' ? { n: Number(b.getFieldValue('N')), faces: Number(b.getFieldValue('FACES')) } : null)),
    relances: lirePile(prog.getInputTargetBlock('RELANCES'), (b) => {
      if (b.type === 'relance_chaque') return { t: 'chaque', id: b.id, op: b.getFieldValue('OP'), v: Number(b.getFieldValue('V')), fois: Number(b.getFieldValue('FOIS')) };
      if (b.type === 'relance_tout') return { t: 'tout', id: b.id, c: lireTest(b), fois: Number(b.getFieldValue('FOIS')) };
      return null;
    }),
    etapes: lirePile(prog.getInputTargetBlock('ETAPES'), lireEtape),
  };
}

/** Enlève les identifiants de blocs (pour garder ou comparer un programme) */
export function sansId(prog) { return JSON.parse(JSON.stringify(prog, (k, v) => (k === 'id' ? undefined : v))); }

/** Un état Blockly gardé est-il fait avec les blocs d'aujourd'hui ? (sinon : ancien atelier, à migrer) */
export function etatActuel(etat) {
  const connus = new Set(['prog', 'de', 'etape', 'garder_des', 'si', 'relance_chaque', 'relance_tout']);
  let ok = true;
  const voir = (b) => {
    if (!b || !ok) return;
    if (!connus.has(b.type)) { ok = false; return; }
    for (const i of Object.values(b.inputs || {})) { voir(i.block); voir(i.shadow); }
    if (b.next) voir(b.next.block);
  };
  const blocs = etat && etat.blocks && etat.blocks.blocks;
  if (!Array.isArray(blocs)) return false;
  blocs.forEach(voir);
  return ok;
}

// ---------- Menu des blocs ----------
const avec = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
const ligneMenu = (VERBE, QUOI, P) => avec('etape', P === undefined ? { VERBE, QUOI } : { VERBE, QUOI, P });

// Le menu reste toujours ouvert à gauche (pas de catégories à toucher pour voir les blocs) :
// chaque famille a un titre coloré, puis ses blocs. Retour du 09/12 : « je ne comprends pas où sont les blocs ».
const FAMILLES = [
  { name: '🎲 Dés', contents: [avec('de', { N: 3, FACES: '6' }), avec('de', { N: 1, FACES: '20' }), avec('de', { N: 2, FACES: '4' }), avec('de', { N: 1, FACES: '10' })] },
  { name: '🧮 Lignes de calcul', contents: [
    ligneMenu('prendre', 'somme'), ligneMenu('prendre', 'grand'), ligneMenu('prendre', 'petit'),
    ligneMenu('ajouter', 'grand'), ligneMenu('enlever', 'milieu'), ligneMenu('ajouter', 'nombre', 1), ligneMenu('multiplier', 'nombre', 2),
    ligneMenu('prendre', 'numero', 1), ligneMenu('prendre', 'rang', 1), ligneMenu('prendre', 'compter', 6), ligneMenu('prendre', 'doubles')] },
  { name: '📚 Garder des dés', contents: [avec('garder_des', { K: 3, SENS: 'grands' }), avec('garder_des', { K: 1, SENS: 'petits' })] },
  { name: '❓ Si…', contents: [
    avec('si', { GAUCHE: 'double' }), avec('si', { GAUCHE: 'acc', OP: '≥', N: 10 }), avec('si', { GAUCHE: 'numero', P: 1, OP: '=', N: 20 }),
    avec('si', { GAUCHE: 'numero', P: 1, OP: '=', N: 6, LIEN: 'ou', GAUCHE2: 'numero', P2: 2, OP2: '=', N2: 6 })] },
  { name: '🔁 Relances', contents: [
    avec('relance_chaque', { OP: '=', V: 1, FOIS: 1 }), avec('relance_tout', { GAUCHE: 'acc', OP: '<', N: 5, FOIS: 2 })] },
];
export const MENU = {
  kind: 'flyoutToolbox',
  contents: FAMILLES.flatMap((f) => [{ kind: 'label', text: f.name, 'web-class': 'titre-famille-blocs' }, ...f.contents, { kind: 'sep', gap: 28 }]),
};

// ---------- L'espace de travail ----------
const ECHELLE = 1;          // zoom de départ (plus gros qu'avant : retour du 09/12)
const ECHELLE_MIN_AJUSTE = 0.75; // en ouvrant un programme ; « Tout voir » peut descendre plus bas
const POLICE = 12; // taille du texte des blocs (la réserve garde un texte lisible : commun/reserve-blocs.js)
export function creerEspace(div, { surChangement } = {}) {
  const B = window.Blockly;
  const theme = B.Theme.defineTheme('exploratheque-des', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#fffdf7', toolboxBackgroundColour: '#efe5cf', toolboxForegroundColour: '#2b2620',
      flyoutBackgroundColour: '#f6efdf', flyoutForegroundColour: '#2b2620', flyoutOpacity: 0.97,
      scrollbarColour: '#b07a48', insertionMarkerColour: '#2b2620', insertionMarkerOpacity: 0.3,
    },
    fontStyle: { family: 'Nunito, "Segoe UI", system-ui, sans-serif', weight: 'bold', size: POLICE },
    startHats: true,
  });
  const ws = B.inject(div, {
    toolbox: MENU, renderer: 'zelos', theme, media: `${BASE}media/`, sounds: false, trashcan: true,
    // les boutons + et − sont de gros boutons de l'atelier (voir zoomer), pas les petites loupes de Blockly
    zoom: { controls: false, startScale: ECHELLE, maxScale: 2, minScale: 0.4, pinch: true, wheel: false },
    move: { scrollbars: true, drag: true, wheel: true }, maxInstances: { prog: 1 },
  });
  if (surChangement) {
    ws.addChangeListener((e) => {
      if (e.isUiEvent || e.type === B.Events.FINISHED_LOADING) return;
      if (ws.isDragging && ws.isDragging()) return;
      surChangement(e);
    });
  }
  // la réserve ne suit pas le zoom du programme : elle reste lisible et laisse de la place au programme
  const reserve = reserveLisible(ws, div, MENU, { police: POLICE });
  new ResizeObserver(() => { reserve.ajuster(); B.svgResize(ws); }).observe(div);
  toucherPourPoser(ws);
  replierAuDoigt(ws);
  return ws;
}

/** Les gros boutons + et − : sens = 1 (plus gros) ou −1 (plus petit) */
export function zoomer(ws, sens) { ws.zoomCenter(sens); return ws.scale; }

export function chargerProgramme(ws, prog) {
  window.Blockly.serialization.workspaces.load(versEtat(prog), ws);
  ajuster(ws);
}
/** Zoom pour que le programme tienne en largeur (sans dépasser le zoom normal), puis montre son coin haut-gauche */
export function ajuster(ws, min = ECHELLE_MIN_AJUSTE) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  ws.setScale(Math.max(min, Math.min(ECHELLE, (vue.viewWidth - 30) / largeur)));
  ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale);
}
// (Blockly 12.3.1 : workspaces.save() appelle une fonction dépréciée et écrit un avertissement ; on garde seulement les blocs)
export function etatEspace(ws) {
  const S = window.Blockly.serialization.blocks;
  return { blocks: { languageVersion: 0, blocks: ws.getTopBlocks(false).map((b) => S.save(b, { addCoordinates: true })) } };
}
export function chargerEtat(ws, etat) { window.Blockly.serialization.workspaces.load(etat, ws); }

export function signalerBloc(ws, id, message) {
  for (const b of ws.getAllBlocks(false)) b.setWarningText(null);
  if (id && message) { const b = ws.getBlockById(id); if (b) b.setWarningText(message); }
}

// ---------- Replier un bloc (au doigt) ----------
// Le bouton ▾ des blocs « si » les replie ; toucher deux fois vite un bloc le replie aussi ;
// toucher un bloc replié le rouvre. (Le menu du clic droit n'existe pas sur tablette.)
function replierAuDoigt(ws) {
  const B = window.Blockly;
  let dernier = null;
  ws.addChangeListener((e) => {
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const b = ws.getBlockById(e.blockId);
    if (!b) return;
    if (b.isCollapsed()) { deplier(b); dernier = null; return; }
    const t = Date.now();
    if (dernier && dernier.id === b.id && t - dernier.t < 450 && b.type !== 'prog') { b.setCollapsed(true); dernier = null; return; }
    dernier = { id: b.id, t };
  });
}

// ---------- Toucher pour poser ----------
// Glisser un bloc au bon endroit est difficile au doigt (retour du 09/12). Ici, TOUCHER un bloc de la
// réserve le pose tout seul, toujours AU BOUT D'UNE PILE :
//   - une ligne de calcul / « garder » / « si » : au bout de la pile du bloc sélectionné (celui touché avant),
//     ou dans le « si » sélectionné (« alors » s'il est vide, puis « sinon » s'il est vide, sinon au bout d'« alors ») ;
//     sinon au bout de « Résultat » ;
//   - un dé : au bout de « On lance » ; une relance : au bout de « Relances ».
// Le bloc sélectionné reste sélectionné : toucher trois lignes de suite les empile dans l'ordre.
function bout(conn) {
  let b = conn.targetBlock();
  if (!b) return conn;
  while (b.getNextBlock()) b = b.getNextBlock();
  return b.nextConnection;
}
const ENTREE = { de: 'DES', relance: 'RELANCES', etape: 'ETAPES' };
function genre(bloc) { const c = bloc.previousConnection && bloc.previousConnection.getCheck(); return c ? c[0] : null; }

function chercherPlace(selection, prog, nouveau) {
  const g = genre(nouveau);
  if (selection && g === 'etape' && selection.type === 'si') {
    const alors = selection.getInput('ALORS').connection, sinon = selection.getInput('SINON').connection;
    return !alors.targetBlock() ? alors : !sinon.targetBlock() ? sinon : bout(alors);
  }
  if (selection && selection.type !== 'prog' && genre(selection) === g) {
    let b = selection; while (b.getNextBlock()) b = b.getNextBlock();
    return b.nextConnection;
  }
  if (prog && ENTREE[g]) return bout(prog.getInput(ENTREE[g]).connection);
  return null;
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
  const reserve = ws.getFlyout && ws.getFlyout();
  if (!reserve) return;
  let selection = null; // le dernier bloc du programme touché
  ws.addChangeListener((e) => {
    if (e.type === B.Events.SELECTED && e.newElementId) {
      const b = ws.getBlockById(e.newElementId);
      if (b && !b.isShadow()) selection = b;
    }
  });
  // Sur téléphone (commun/blocs-telephone.js) : le bloc touché est pris en main, posé au toucher suivant
  const poser = (racine, champ = null) => {
    const etat = B.serialization.blocks.save(racine, { addCoordinates: false, saveIds: false });
    B.Events.setGroup(true);
    const nouveau = B.serialization.blocks.append(etat, ws);
    const prog = ws.getTopBlocks(true).find((b) => b.type === 'prog');
    const sel = selection && !selection.isDisposed() && selection.workspace === ws ? selection : null;
    const conn = chercherPlace(sel, prog, nouveau);
    if (conn && ws.connectionChecker.canConnect(nouveau.previousConnection, conn, false)) {
      if (sel && sel.isCollapsed()) deplier(sel);
      conn.connect(nouveau.previousConnection);
    } else {
      // aucune place : on le pose à côté du programme, bien visible
      const r = prog ? prog.getBoundingRectangle() : { right: 20, top: 20 };
      nouveau.moveTo(new B.utils.Coordinate(r.right + 30, r.top));
    }
    B.Events.setGroup(false);
    if (sel) sel.select();
    nouveau.getSvgRoot().classList.add('clignote-bloc');
    setTimeout(() => nouveau.getSvgRoot()?.classList.remove('clignote-bloc'), 900);
    if (champ) setTimeout(() => ouvrirChamp(nouveau, champ), 80);
    return nouveau;
  };
  brancherBlocsTelephone(ws, ws.getInjectionDiv().parentElement, (m) => poser(m));
  reserve.getWorkspace().addChangeListener((e) => {
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const modele = reserve.getWorkspace().getBlockById(e.blockId);
    if (!modele) return;
    if (prendreEnMain(ws, modele.getRootBlock())) return;
    poser(modele.getRootBlock(), nomDuChampTouche(modele));
  });
}
