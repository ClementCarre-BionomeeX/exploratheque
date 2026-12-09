// =====================================================================
//  Les blocs de l'atelier des dés (Blockly, copié dans vendor/blockly)
// =====================================================================
//   await chargerBlockly()           charge Blockly (scripts classiques) une seule fois → window.Blockly
//   const ws = creerEspace(div)      l'espace de travail : blocs français, gros, menu « Dés / Calculs… »
//   lireEspace(ws)                   les blocs → programme (voir programme-des.js), ou null
//   chargerProgramme(ws, prog)       un programme → les blocs (efface l'espace)
//   etatEspace(ws) / chargerEtat(ws, etat)   sauvegarde Blockly brute (JSON)
//   signalerBloc(ws, id, message)    met un petit avertissement sur le bloc fautif (null = enlève tout)
// =====================================================================
import { FACES_POSSIBLES, MAX_RELANCES } from './programme-des.js';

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
  // Aimant plus fort : un bloc s'accroche dans un trou même posé un peu à côté (doigts d'enfant, tablette).
  if (B.config) { B.config.snapRadius = 56; B.config.connectingSnapRadius = 64; }
  for (const C of [B.Workspace, B.WorkspaceSvg]) {
    if (C && C.prototype && Object.prototype.hasOwnProperty.call(C.prototype, 'getAllVariables')) {
      C.prototype.getAllVariables = function getAllVariables() { return this.getVariableMap().getAllVariables(); };
    }
  }
}

// ---------- Couleurs (une par famille, comme dans Scratch) ----------
const COULEURS = { des: '#b8432f', calculs: '#2f6db5', groupes: '#7d4fb3', conditions: '#d07a00', relances: '#2e8b57', programme: '#5e3a1f' };

const op = (liste) => liste.map((x) => (Array.isArray(x) ? x : [x, x]));

function definirBlocs(Blockly) {
  if (Blockly.Blocks.prog) return;
  const facesMenu = FACES_POSSIBLES.map((f) => [`D${f}`, String(f)]);
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'prog', message0: '🎲 On lance', message1: '%1', args1: [{ type: 'input_statement', name: 'DES', check: 'de' }],
      message2: '🔁 Relances %1', args2: [{ type: 'input_statement', name: 'RELANCES', check: 'relance' }],
      message3: '🏁 Résultat %1', args3: [{ type: 'input_value', name: 'RESULTAT', check: 'Number' }],
      colour: COULEURS.programme, tooltip: 'Le programme : les dés, les relances, puis le calcul du résultat.',
    },
    {
      type: 'de', message0: '%1 × %2', args0: [
        { type: 'field_number', name: 'N', value: 1, min: 1, max: 10, precision: 1 },
        { type: 'field_dropdown', name: 'FACES', options: facesMenu }],
      previousStatement: 'de', nextStatement: 'de', colour: COULEURS.des,
      tooltip: 'Combien de dés, et combien de faces. D6 = dé à 6 faces.',
    },
    {
      type: 'relance_chaque', message0: 'relancer chaque dé qui fait %1 %2 , %3 fois au plus',
      args0: [{ type: 'field_dropdown', name: 'OP', options: op([['', '='], ['au moins', '≥'], ['au plus', '≤']]) },
        { type: 'field_number', name: 'V', value: 1, min: 1, max: 100, precision: 1 },
        { type: 'field_number', name: 'FOIS', value: 1, min: 1, max: MAX_RELANCES, precision: 1 }],
      previousStatement: 'relance', nextStatement: 'relance', colour: COULEURS.relances,
      tooltip: `Chaque dé qui fait ce nombre est relancé. Au plus ${MAX_RELANCES} fois : ensuite on garde ce qui sort.`,
    },
    {
      type: 'relance_tout', message0: 'tout relancer si %1 %2 fois au plus',
      args0: [{ type: 'input_value', name: 'C', check: 'Boolean' }, { type: 'field_number', name: 'FOIS', value: 1, min: 1, max: MAX_RELANCES, precision: 1 }],
      previousStatement: 'relance', nextStatement: 'relance', colour: COULEURS.relances, inputsInline: true,
      tooltip: 'Si la question est vraie, on relance tous les dés. Au bout des relances, on garde le dernier lancer.',
    },
    { type: 'nombre', message0: '%1', args0: [{ type: 'field_number', name: 'V', value: 0, precision: 1 }], output: 'Number', colour: COULEURS.calculs, tooltip: 'Un nombre.' },
    {
      type: 'n_reduire', message0: '%1 de %2', args0: [
        { type: 'field_dropdown', name: 'F', options: [['la somme', 'somme'], ['le plus grand', 'grand'], ['le plus petit', 'petit'], ['celui du milieu', 'milieu']] },
        { type: 'input_value', name: 'L', check: 'Liste' }],
      output: 'Number', colour: COULEURS.calculs, inputsInline: true, tooltip: 'Un nombre tiré d\'un groupe de dés.',
    },
    {
      type: 'n_numero', message0: 'le dé n° %1 de %2', args0: [{ type: 'field_number', name: 'K', value: 1, min: 1, max: 20, precision: 1 }, { type: 'input_value', name: 'L', check: 'Liste' }],
      output: 'Number', colour: COULEURS.calculs, inputsInline: true, tooltip: 'Le dé à cette place (le 1er, le 2e…).',
    },
    {
      type: 'n_compter', message0: 'combien de dés font %1 %2 dans %3', args0: [
        { type: 'field_dropdown', name: 'OP', options: op([['', '='], ['au moins', '≥'], ['au plus', '≤']]) },
        { type: 'field_number', name: 'V', value: 6, min: 1, max: 100, precision: 1 }, { type: 'input_value', name: 'L', check: 'Liste' }],
      output: 'Number', colour: COULEURS.calculs, inputsInline: true, tooltip: 'Compte les dés qui font ce nombre.',
    },
    {
      type: 'n_op', message0: '%1 %2 %3', args0: [{ type: 'input_value', name: 'A', check: 'Number' },
        { type: 'field_dropdown', name: 'OP', options: op(['+', '−', '×']) }, { type: 'input_value', name: 'B', check: 'Number' }],
      output: 'Number', colour: COULEURS.calculs, inputsInline: true, tooltip: 'Additionner, soustraire ou multiplier.',
    },
    {
      type: 'n_ecart', message0: 'l\'écart entre %1 et %2', args0: [{ type: 'input_value', name: 'A', check: 'Number' }, { type: 'input_value', name: 'B', check: 'Number' }],
      output: 'Number', colour: COULEURS.calculs, inputsInline: true, tooltip: 'La différence, toujours positive : l\'écart entre 2 et 5 est 3.',
    },
    { type: 'l_tous', message0: 'tous les dés', output: 'Liste', colour: COULEURS.groupes, tooltip: 'Tous les dés lancés.' },
    {
      type: 'l_garder', message0: 'les %1 plus %2 de %3', args0: [{ type: 'field_number', name: 'K', value: 3, min: 1, max: 20, precision: 1 },
        { type: 'field_dropdown', name: 'SENS', options: [['grands', 'grands'], ['petits', 'petits']] }, { type: 'input_value', name: 'L', check: 'Liste' }],
      output: 'Liste', colour: COULEURS.groupes, inputsInline: true, tooltip: 'On garde seulement les meilleurs (ou les pires) dés.',
    },
    {
      type: 'l_ranger', message0: '%1 rangés du %2', args0: [{ type: 'input_value', name: 'L', check: 'Liste' },
        { type: 'field_dropdown', name: 'SENS', options: [['plus petit au plus grand', 'croissant'], ['plus grand au plus petit', 'decroissant']] }],
      output: 'Liste', colour: COULEURS.groupes, inputsInline: true, tooltip: 'Les dés rangés dans l\'ordre (utile avec « le dé n° »).',
    },
    {
      type: 'n_si', message0: 'si %1', args0: [{ type: 'input_value', name: 'C', check: 'Boolean' }],
      message1: 'alors %1', args1: [{ type: 'input_value', name: 'A', check: 'Number' }],
      message2: 'sinon %1', args2: [{ type: 'input_value', name: 'B', check: 'Number' }],
      output: 'Number', colour: COULEURS.conditions, tooltip: 'Si la question est vraie, le premier nombre, sinon le second.',
    },
    {
      type: 'b_cmp', message0: '%1 %2 %3', args0: [{ type: 'input_value', name: 'A', check: 'Number' },
        { type: 'field_dropdown', name: 'OP', options: op(['=', '≠', '<', '≤', '>', '≥']) }, { type: 'input_value', name: 'B', check: 'Number' }],
      output: 'Boolean', colour: COULEURS.conditions, inputsInline: true, tooltip: 'Une question vraie ou fausse.',
    },
    {
      type: 'b_motif', message0: '%1 dans %2', args0: [
        { type: 'field_dropdown', name: 'M', options: [['il y a un double', 'double'], ['tous pareils', 'pareils'], ['tous différents', 'differents']] },
        { type: 'input_value', name: 'L', check: 'Liste' }],
      output: 'Boolean', colour: COULEURS.conditions, inputsInline: true, tooltip: 'Double = au moins deux dés qui font pareil.',
    },
    {
      type: 'b_logique', message0: '%1 %2 %3', args0: [{ type: 'input_value', name: 'A', check: 'Boolean' },
        { type: 'field_dropdown', name: 'OP', options: op(['et', 'ou']) }, { type: 'input_value', name: 'B', check: 'Boolean' }],
      output: 'Boolean', colour: COULEURS.conditions, inputsInline: true, tooltip: '« et » : les deux sont vraies. « ou » : au moins une est vraie.',
    },
    { type: 'n_resultat', message0: 'le résultat', output: 'Number', colour: COULEURS.relances, tooltip: 'Le résultat calculé (à utiliser dans « tout relancer si »).' },
  ]);
}

// ---------- Programme → état Blockly (JSON) ----------
const TOUS = { type: 'l_tous' };
const ombreNombre = (v = 0) => ({ shadow: { type: 'nombre', fields: { V: v } } });

function blocListe(e) {
  if (!e || e.t === 'tous') return { shadow: TOUS };
  if (e.t === 'garder') return { shadow: TOUS, block: { type: 'l_garder', fields: { K: e.k, SENS: e.sens || 'grands' }, inputs: { L: blocListe(e.l) } } };
  if (e.t === 'ranger') return { shadow: TOUS, block: { type: 'l_ranger', fields: { SENS: e.sens || 'croissant' }, inputs: { L: blocListe(e.l) } } };
  return { shadow: TOUS };
}
function bloc(e) {
  switch (e.t) {
    case 'nombre': return { type: 'nombre', fields: { V: Number(e.v) } };
    case 'reduire': return { type: 'n_reduire', fields: { F: e.f }, inputs: { L: blocListe(e.l) } };
    case 'numero': return { type: 'n_numero', fields: { K: e.k }, inputs: { L: blocListe(e.l) } };
    case 'compter': return { type: 'n_compter', fields: { OP: e.op || '=', V: e.v }, inputs: { L: blocListe(e.l) } };
    case 'op': return { type: 'n_op', fields: { OP: e.op }, inputs: { A: entree(e.a), B: entree(e.b) } };
    case 'ecart': return { type: 'n_ecart', inputs: { A: entree(e.a), B: entree(e.b) } };
    case 'si': return { type: 'n_si', inputs: { C: entree(e.c, false), A: entree(e.a), B: entree(e.b) } };
    case 'resultat': return { type: 'n_resultat' };
    case 'cmp': return { type: 'b_cmp', fields: { OP: e.op }, inputs: { A: entree(e.a), B: entree(e.b) } };
    case 'motif': return { type: 'b_motif', fields: { M: e.m }, inputs: { L: blocListe(e.l) } };
    case 'logique': return { type: 'b_logique', fields: { OP: e.op }, inputs: { A: entree(e.a, false), B: entree(e.b, false) } };
    default: throw new Error(`Bloc inconnu : ${e.t}`);
  }
}
/** Une entrée : bloc réel (avec ombre « nombre » dessous si c'est un nombre) */
function entree(e, nombre = true) {
  const o = nombre ? ombreNombre(e && e.t === 'nombre' ? Number(e.v) : 0) : {};
  if (e && !(nombre && e.t === 'nombre')) o.block = bloc(e);
  return o;
}
function pile(liste) {
  let suivant;
  for (let i = liste.length - 1; i >= 0; i--) {
    const b = liste[i];
    if (suivant) b.next = { block: suivant };
    suivant = b;
  }
  return suivant ? { block: suivant } : undefined;
}

export function versEtat(prog) {
  const des = pile(prog.des.map((g) => ({ type: 'de', fields: { N: g.n, FACES: String(g.faces) } })));
  const relances = pile((prog.relances || []).map((r) => (r.t === 'chaque'
    ? { type: 'relance_chaque', fields: { OP: r.op || '=', V: r.v, FOIS: r.fois } }
    : { type: 'relance_tout', fields: { FOIS: r.fois }, inputs: { C: entree(r.c, false) } })));
  const inputs = {};
  if (des) inputs.DES = des;
  if (relances) inputs.RELANCES = relances;
  if (prog.resultat) inputs.RESULTAT = { block: bloc(prog.resultat) };
  return { blocks: { languageVersion: 0, blocks: [{ type: 'prog', x: 16, y: 16, deletable: false, inputs }] } };
}

// ---------- Blocs → programme ----------
function lireListe(b) {
  if (!b) return null;
  if (b.type === 'l_tous') return { t: 'tous', id: b.id };
  if (b.type === 'l_garder') return { t: 'garder', id: b.id, k: Number(b.getFieldValue('K')), sens: b.getFieldValue('SENS'), l: lireListe(b.getInputTargetBlock('L')) };
  if (b.type === 'l_ranger') return { t: 'ranger', id: b.id, sens: b.getFieldValue('SENS'), l: lireListe(b.getInputTargetBlock('L')) };
  return lireExpr(b);
}
function lireExpr(b) {
  if (!b) return null;
  const e = (n) => lireExpr(b.getInputTargetBlock(n));
  const l = () => lireListe(b.getInputTargetBlock('L'));
  const f = (n) => b.getFieldValue(n);
  switch (b.type) {
    case 'nombre': return { t: 'nombre', id: b.id, v: Number(f('V')) };
    case 'n_reduire': return { t: 'reduire', id: b.id, f: f('F'), l: l() };
    case 'n_numero': return { t: 'numero', id: b.id, k: Number(f('K')), l: l() };
    case 'n_compter': return { t: 'compter', id: b.id, op: f('OP'), v: Number(f('V')), l: l() };
    case 'n_op': return { t: 'op', id: b.id, op: f('OP'), a: e('A'), b: e('B') };
    case 'n_ecart': return { t: 'ecart', id: b.id, a: e('A'), b: e('B') };
    case 'n_si': return { t: 'si', id: b.id, c: e('C'), a: e('A'), b: e('B') };
    case 'n_resultat': return { t: 'resultat', id: b.id };
    case 'b_cmp': return { t: 'cmp', id: b.id, op: f('OP'), a: e('A'), b: e('B') };
    case 'b_motif': return { t: 'motif', id: b.id, m: f('M'), l: l() };
    case 'b_logique': return { t: 'logique', id: b.id, op: f('OP'), a: e('A'), b: e('B') };
    case 'l_tous': case 'l_garder': case 'l_ranger': return lireListe(b);
    default: return null;
  }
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
      if (b.type === 'relance_tout') return { t: 'tout', id: b.id, c: lireExpr(b.getInputTargetBlock('C')), fois: Number(b.getFieldValue('FOIS')) };
      return null;
    }),
    resultat: lireExpr(prog.getInputTargetBlock('RESULTAT')),
  };
}

/** Enlève les identifiants de blocs (pour garder ou comparer un programme) */
export function sansId(prog) { return JSON.parse(JSON.stringify(prog, (k, v) => (k === 'id' ? undefined : v))); }

// ---------- Menu des blocs ----------
const avec = (type, fields, inputs) => ({ kind: 'block', type, ...(fields ? { fields } : {}), ...(inputs ? { inputs } : {}) });
const L = { L: { shadow: TOUS } };
const AB = { A: ombreNombre(), B: ombreNombre() };

// Le menu reste toujours ouvert à gauche (pas de catégories à toucher pour voir les blocs) :
// chaque famille a un titre coloré, puis ses blocs. Retour du 09/12 : « je ne comprends pas où sont les blocs ».
const FAMILLES = [
    { kind: 'category', name: '🎲 Dés', colour: COULEURS.des, contents: [
      avec('de', { N: 3, FACES: '6' }), avec('de', { N: 1, FACES: '20' }), avec('de', { N: 2, FACES: '4' }), avec('de', { N: 1, FACES: '10' })] },
    { kind: 'category', name: '➕ Calculs', colour: COULEURS.calculs, contents: [
      avec('n_reduire', { F: 'somme' }, L), avec('n_reduire', { F: 'grand' }, L), avec('n_reduire', { F: 'petit' }, L), avec('n_reduire', { F: 'milieu' }, L),
      avec('n_op', { OP: '+' }, AB), avec('n_op', { OP: '−' }, AB), avec('n_op', { OP: '×' }, AB), avec('n_ecart', null, AB),
      avec('nombre', { V: 1 }), avec('n_numero', { K: 1 }, L), avec('n_compter', { OP: '=', V: 6 }, L)] },
    { kind: 'category', name: '📚 Groupes', colour: COULEURS.groupes, contents: [
      avec('l_tous'), avec('l_garder', { K: 3, SENS: 'grands' }, L), avec('l_garder', { K: 1, SENS: 'petits' }, L), avec('l_ranger', { SENS: 'croissant' }, L)] },
    { kind: 'category', name: '❓ Si…', colour: COULEURS.conditions, contents: [
      avec('n_si', null, AB), avec('b_cmp', { OP: '=' }, AB), avec('b_cmp', { OP: '≥' }, AB), avec('b_motif', { M: 'double' }, L), avec('b_logique', { OP: 'et' })] },
    { kind: 'category', name: '🔁 Relances', colour: COULEURS.relances, contents: [
      avec('relance_chaque', { OP: '=', V: 1, FOIS: 1 }),
      { kind: 'block', type: 'relance_tout', fields: { FOIS: 2 }, inputs: { C: { block: { type: 'b_cmp', fields: { OP: '<' }, inputs: { A: { block: { type: 'n_resultat' } }, B: ombreNombre(5) } } } } },
      avec('n_resultat')] },
];
export const MENU = {
  kind: 'flyoutToolbox',
  contents: FAMILLES.flatMap((f) => [{ kind: 'label', text: f.name, 'web-class': 'titre-famille-blocs' }, ...f.contents, { kind: 'sep', gap: 28 }]),
};

// ---------- L'espace de travail ----------
const ECHELLE = 0.85;
export function creerEspace(div, { surChangement } = {}) {
  const B = window.Blockly;
  const theme = B.Theme.defineTheme('exploratheque-des', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#fffdf7', toolboxBackgroundColour: '#efe5cf', toolboxForegroundColour: '#2b2620',
      flyoutBackgroundColour: '#f6efdf', flyoutForegroundColour: '#2b2620', flyoutOpacity: 0.97,
      scrollbarColour: '#b07a48', insertionMarkerColour: '#2b2620', insertionMarkerOpacity: 0.3,
    },
    fontStyle: { family: 'Nunito, "Segoe UI", system-ui, sans-serif', weight: 'bold', size: 12 },
    startHats: true,
  });
  const ws = B.inject(div, {
    toolbox: MENU, renderer: 'zelos', theme, media: `${BASE}media/`, sounds: false, trashcan: true,
    zoom: { controls: true, startScale: ECHELLE, maxScale: 1.6, minScale: 0.4, pinch: true, wheel: false },
    move: { scrollbars: true, drag: true, wheel: true }, maxInstances: { prog: 1 },
  });
  if (surChangement) {
    ws.addChangeListener((e) => {
      if (e.isUiEvent || e.type === B.Events.FINISHED_LOADING) return;
      if (ws.isDragging && ws.isDragging()) return;
      surChangement(e);
    });
  }
  new ResizeObserver(() => B.svgResize(ws)).observe(div);
  toucherPourPoser(ws);
  return ws;
}

export function chargerProgramme(ws, prog) {
  window.Blockly.serialization.workspaces.load(versEtat(prog), ws);
  ajuster(ws);
}
// (Blockly 12.3.1 : workspaces.save() appelle une fonction dépréciée et écrit un avertissement ; on garde seulement les blocs)
/** Zoom pour que le programme tienne en largeur (sans dépasser le zoom normal), puis montre son coin haut-gauche */
export function ajuster(ws) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  ws.setScale(Math.max(0.6, Math.min(ECHELLE, (vue.viewWidth - 30) / largeur)));
  ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale);
}
export function etatEspace(ws) {
  const S = window.Blockly.serialization.blocks;
  return { blocks: { languageVersion: 0, blocks: ws.getTopBlocks(false).map((b) => S.save(b, { addCoordinates: true })) } };
}
export function chargerEtat(ws, etat) { window.Blockly.serialization.workspaces.load(etat, ws); }

export function signalerBloc(ws, id, message) {
  for (const b of ws.getAllBlocks(false)) b.setWarningText(null);
  if (id && message) { const b = ws.getBlockById(id); if (b) b.setWarningText(message); }
}

// ---------- Toucher pour poser ----------
// Glisser un bloc dans un trou bien précis est difficile quand les blocs s'emboîtent beaucoup
// (retour du 09/12). Ici, TOUCHER un bloc de la réserve le pose tout seul :
//   - dans le premier trou libre (ou contenant un nombre gris) du bloc sélectionné (celui qu'on a touché avant) ;
//   - sinon dans le premier trou vide du programme (en lisant de haut en bas).
// Le bloc sélectionné reste sélectionné : toucher deux blocs de suite remplit ses deux trous.
function trousDe(bloc) {
  const t = [];
  for (const input of bloc.inputList) {
    const c = input.connection;
    if (!c) continue;
    const cible = c.targetBlock();
    t.push({ c, cible, vide: !cible || cible.isShadow() });
  }
  return t;
}
function accepte(ws, conn, bloc) {
  const autre = conn.type === window.Blockly.ConnectionType.NEXT_STATEMENT ? bloc.previousConnection : bloc.outputConnection;
  if (!autre) return null;
  return ws.connectionChecker.canConnect(autre, conn, false) ? autre : null;
}
function chercherTrou(ws, bloc, nouveau, seulementVides) {
  for (const { c, cible, vide } of trousDe(bloc)) {
    if (c.type === window.Blockly.ConnectionType.NEXT_STATEMENT) {
      // trou d'empilement (les dés) : on pose au bout de la pile
      let dernier = cible; while (dernier && dernier.getNextBlock()) dernier = dernier.getNextBlock();
      const conn = dernier ? dernier.nextConnection : c;
      const autre = accepte(ws, conn, nouveau);
      if (autre) return { conn, autre };
      continue;
    }
    if (vide || !seulementVides) { const autre = accepte(ws, c, nouveau); if (autre && vide) return { conn: c, autre }; }
    if (cible && !cible.isShadow()) { const r = chercherTrou(ws, cible, nouveau, seulementVides); if (r) return r; }
  }
  return null;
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
  reserve.getWorkspace().addChangeListener((e) => {
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const modele = reserve.getWorkspace().getBlockById(e.blockId);
    if (!modele) return;
    const etat = B.serialization.blocks.save(modele.getRootBlock(), { addCoordinates: false, saveIds: false });
    B.Events.setGroup(true);
    const nouveau = B.serialization.blocks.append(etat, ws);
    const prog = ws.getTopBlocks(true).find((b) => b.type === 'prog');
    const cibles = [selection && !selection.isDisposed() ? selection : null, prog].filter(Boolean);
    let place = null;
    for (const c of cibles) { place = chercherTrou(ws, c, nouveau, true); if (place) break; }
    if (place) {
      const ancien = place.conn.targetBlock();
      if (ancien && ancien.isShadow()) { /* le nombre gris est remplacé, Blockly le garde en réserve */ }
      place.conn.connect(place.autre);
    } else {
      // aucun trou libre : on le pose à côté du programme, bien visible
      const r = prog ? prog.getBoundingRectangle() : { right: 20, top: 20 };
      nouveau.moveTo(new B.utils.Coordinate(r.right + 30, r.top));
    }
    B.Events.setGroup(false);
    if (selection && !selection.isDisposed()) selection.select();
    nouveau.getSvgRoot().classList.add('clignote-bloc');
    setTimeout(() => nouveau.getSvgRoot()?.classList.remove('clignote-bloc'), 900);
  });
}
