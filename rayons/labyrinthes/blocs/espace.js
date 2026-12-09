// L'espace de travail Blockly de l'atelier à blocs (labyrinthes).
//   await chargerBlockly()          charge Blockly (copié dans vendor/blockly) une seule fois → window.Blockly
//   const ws = creerEspace(div, { surChangement })   gros blocs (rendu « zelos »), boîte à blocs en catégories
//   lireEspace(ws)                  le programme (JSON de Blockly, comme les fichiers de programmes/)
//   chargerEspace(ws, json)         remplace tout par ce programme
//   allumer(ws, id)                 allume le bloc en cours (null = éteint)

import { BLOCS, CATEGORIES } from './definitions.js';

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
      const B = window.Blockly;
      if (!B.Blocks.quand_lancer) B.common.defineBlocksWithJsonArray(BLOCS);
      return B;
    })();
  }
  return chargement;
}

// Blockly 12.3.1 appelle lui-même des méthodes du Workspace qu'il déclare dépréciées (getAllVariables,
// getVariableById…) : un avertissement dans la console. On les remplace par la forme conseillée
// (les mêmes méthodes sur getVariableMap(), même résultat).
const VERS_LA_CARTE = ['getAllVariables', 'getVariableById', 'getVariable', 'getVariablesOfType', 'createVariable'];
function sansAvertissement(B) {
  // Aimant plus fort : un bloc s'accroche dans un trou même posé un peu à côté (doigts d'enfant, tablette).
  if (B.config) { B.config.snapRadius = 56; B.config.connectingSnapRadius = 64; }
  for (const C of [B.Workspace, B.WorkspaceSvg]) {
    if (!C || !C.prototype) continue;
    for (const m of VERS_LA_CARTE) {
      if (Object.prototype.hasOwnProperty.call(C.prototype, m)) {
        C.prototype[m] = function versLaCarte(...args) { const carte = this.getVariableMap(); return carte[m](...args); };
      }
    }
  }
}

function boiteABlocs() {
  return {
    kind: 'categoryToolbox',
    contents: CATEGORIES.map((c) => (c.custom
      ? { kind: 'category', name: c.nom, colour: c.couleur, custom: c.custom }
      : { kind: 'category', name: c.nom, colour: c.couleur, contents: c.blocs })),
  };
}

const ECHELLE = 0.9;

export function creerEspace(div, { surChangement } = {}) {
  const B = window.Blockly;
  const theme = B.Theme.defineTheme('exploratheque-labyrinthes', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#fffdf7', toolboxBackgroundColour: '#efe5cf', toolboxForegroundColour: '#2b2620',
      flyoutBackgroundColour: '#f6efdf', flyoutForegroundColour: '#2b2620', flyoutOpacity: 0.97,
      scrollbarColour: '#b07a48', insertionMarkerColour: '#2b2620', insertionMarkerOpacity: 0.3,
    },
    fontStyle: { family: 'Nunito, "Segoe UI", system-ui, sans-serif', weight: 'bold', size: 14 },
    startHats: true,
  });
  const ws = B.inject(div, {
    toolbox: boiteABlocs(), renderer: 'zelos', theme, media: `${BASE}media/`, sounds: false, trashcan: true,
    zoom: { controls: true, startScale: ECHELLE, maxScale: 1.6, minScale: 0.35, pinch: true, wheel: false },
    move: { scrollbars: true, drag: true, wheel: true },
  });
  // Catégorie « Mémoire » : la pile, la liste, et les boîtes (on peut en créer)
  const memoire = CATEGORIES.find((c) => c.custom === 'MEMOIRE');
  ws.registerToolboxCategoryCallback('MEMOIRE', (w) => {
    const vars = w.getVariableMap().getAllVariables();
    const items = [...memoire.blocs, { kind: 'button', text: '📦 Créer une boîte', callbackkey: 'CREER_BOITE' }];
    if (!vars.length) items.push({ kind: 'label', text: 'Une boîte retient une case ou un nombre.' });
    for (const v of vars.slice(0, 8)) {
      items.push({ kind: 'block', type: 'retenir', fields: { VAR: { id: v.getId() } }, inputs: { VAL: { shadow: { type: 'case_courante' } } } });
      items.push({ kind: 'block', type: 'boite', fields: { VAR: { id: v.getId() } } });
    }
    return items;
  });
  ws.registerButtonCallback('CREER_BOITE', (bouton) => B.Variables.createVariableButtonHandler(bouton.getTargetWorkspace(), null, ''));
  if (surChangement) {
    ws.addChangeListener((e) => {
      if (e.isUiEvent || e.type === B.Events.FINISHED_LOADING) return;
      if (ws.isDragging && ws.isDragging()) return;
      surChangement(e);
    });
  }
  new ResizeObserver(() => B.svgResize(ws)).observe(div);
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
    for (const v of json.variables || []) if (!ws.getVariableMap().getVariableById(v.id)) ws.getVariableMap().createVariable(v.name, '', v.id);
    for (const b of (json.blocks && json.blocks.blocks) || []) B.serialization.blocks.append(b, ws);
  } finally { B.Events.enable(); }
  ajuster(ws);
}

/** Zoom pour que le programme tienne en largeur (sans dépasser le zoom normal), puis montre son coin haut-gauche */
export function ajuster(ws) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  ws.setScale(Math.max(0.55, Math.min(ECHELLE, (vue.viewWidth - 30) / largeur)));
  ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale);
}

let allume = null;
export function allumer(ws, id) {
  if (id === allume) return;
  allume = id;
  ws.highlightBlock(id || null);
}
