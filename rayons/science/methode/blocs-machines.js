// SPDX-License-Identifier: LGPL-3.0-or-later
// Les BLOCS de l'atelier des machines mystères (Blockly, copié dans vendor/blockly), comme dans Scratch.
//   await chargerBlockly()                 charge Blockly une seule fois → window.Blockly (+ nos blocs)
//   const ws = creerEspace(div, monde, { surChangement, dire })   gros blocs (rendu « zelos »), réserve toujours ouverte
//   poserRegle(ws, regle)                  une règle (plate ou en arbre, voir briques.js) → les blocs
//   lireRegle(ws)                          les blocs → { regle: { m, a }, detaches } (a = null si la machine est vide)
//   zoomer(ws, sens)                       les gros boutons ＋ et －
//
// Mêmes gestes que les ateliers à blocs des labyrinthes et des dés (retours des 09 et 10/12) :
//   - la RÉSERVE reste ouverte à gauche, un titre par famille ;
//   - TOUCHER un bloc de la réserve le pose tout seul : dans le bloc en C sélectionné (s'il est vide),
//     sinon sous le bloc sélectionné, sinon au bout de la machine ;
//   - toucher un menu d'un bloc de la réserve pose le bloc, puis ouvre ce menu sur le bloc posé ;
//   - les blocs posés sont toujours modifiables, l'espace ne défile pas tout seul quand on touche un bloc.
// Les blocs sont des LIGNES avec des menus (pas de trous ronds) :
//   « [le 1er nombre ▾] [✔ ▾] / [est plus grand que ▾] [10 ▾] », « [✔ ▾] / [les trois dés se suivent ▾] »
//   (le « / » : la propriété est sur une 2e ligne du bloc, pour que la réserve reste lisible) ;
//   et trois blocs en C pour combiner : TOUTES (ET), AU MOINS UNE (OU), SAUF SI.
import { el } from '../../../commun/outils.js';
import { reserveLisible, plancher } from '../../../commun/reserve-blocs.js';
import { MONDES, ORDRE_MONDES, lire, versArbre, compiler, desaccord, echantillon } from './briques.js';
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

// Les mêmes réglages que les autres ateliers à blocs (voir rayons/labyrinthes/blocs/espace.js)
const VERS_LA_CARTE = ['getAllVariables', 'getVariableById', 'getVariable', 'getVariablesOfType', 'createVariable'];
const AIMANT = 56; const AIMANT_ACCROCHE = 64;
function sansAvertissement(B) {
  // Aimant plus fort : un bloc s'accroche même posé un peu à côté (doigts d'enfant, tablette).
  if (B.config) { B.config.snapRadius = AIMANT; B.config.connectingSnapRadius = AIMANT_ACCROCHE; }
  // Pas de défilement automatique quand un bloc reçoit le focus (sinon le menu touché ne s'ouvre pas) ; nos appels : voirZone()
  if (B.WorkspaceSvg && !B.WorkspaceSvg.prototype.voirZone) {
    B.WorkspaceSvg.prototype.voirZone = B.WorkspaceSvg.prototype.scrollBoundsIntoView;
    B.WorkspaceSvg.prototype.scrollBoundsIntoView = function sansDefilementAuto() {};
  }
  // Un bloc posé est toujours modifiable (même une ancienne sauvegarde qui dirait le contraire)
  if (B.Block && !B.Block.prototype.setEditableOrigine) {
    B.Block.prototype.setEditableOrigine = B.Block.prototype.setEditable;
    B.Block.prototype.setEditable = function toujoursModifiable(v) { return this.setEditableOrigine(this.isInFlyout ? v : true); };
  }
  // Dans la réserve, toucher un menu POSE le bloc (le menu s'ouvre ensuite sur le bloc posé)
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

// =====================================================================
// Les blocs
// =====================================================================
const COULEURS = { machine: '#5e3a1f', toutes: '#d07a00', une: '#7d4fb3', sauf: '#b8432f', ligne: '#2f6db5', phrase: '#2e8b57' };
export const TYPE_LIGNE = (monde, type) => `mm_${monde}_${type}`;
const COMBINER = { toutes: 'mm_toutes', une: 'mm_une', sauf: 'mm_sauf' };
const MACHINE = 'mm_machine';
const CONNEXION = 'condition';

const typesDe = (monde) => [...new Set(MONDES[monde].sujets.map((s) => s.type))];
const indices = (t, f) => t.map((x, i) => (f(x) ? i : -1)).filter((i) => i >= 0);
/** Une propriété dont le texte change avec la valeur (« est rouge / bleue », « est un cœur ») : ses valeurs vont dans le même menu */
const DEPLIEE_MAX = 4;
const depliee = (p) => !!p.val && p.val.length <= DEPLIEE_MAX && !p.val.some((o) => typeof o.v === 'string' && o.v[0] === '#');
const PLACE = '…';
/** Le texte d'une propriété, accordé au sujet (« est paire » pour la somme, « sont pairs » pour exactement deux nombres) */
// (dans le menu, sans les exemples entre parenthèses : le bloc reste court ; la phrase sous les blocs les garde)
const sansParentheses = (t) => t.replace(/\s*\((comme|grande|pair|rouge)[^)]*\)/, '');
function texteProp(p, g, valeur) {
  if (valeur) return sansParentheses(p.dire(g, valeur.t, valeur.v));
  const t = sansParentheses(p.dire(g, PLACE, PLACE));
  return t.endsWith(PLACE) ? t.slice(0, -PLACE.length).trim() : t;
}

/** Recalcule les textes d'un menu (les valeurs ne changent pas : seulement l'accord) */
function rafraichir(champ) {
  if (!champ) return;
  const bloc = champ.getSourceBlock && champ.getSourceBlock();
  if (bloc && bloc.isDisposed && bloc.isDisposed()) return;
  champ.generatedOptions = null;
  const opts = champ.getOptions(false);
  champ.selectedOption = opts.find((o) => o[1] === champ.getValue()) || opts[0];
  try { if (champ.forceRerender) champ.forceRerender(); } catch { /* bloc pas encore dessiné */ }
}

/** Un bloc-ligne : un sujet, ✔ ou ne… pas, une propriété (et parfois une valeur) — pour un type de sujet d'un monde */
function blocLigne(B, monde, type) {
  const M = MONDES[monde];
  const phrase = type === 'tout';
  const sujets = indices(M.sujets, (s) => s.type === type);
  const props = indices(M.props, (p) => p.type === type);
  return {
    init() {
      const bloc = this;
      bloc.etat = { si: sujets[0], neg: 0, pi: props[0] };
      const g = () => { const s = M.sujets[bloc.etat.si]; return { fem: !!s.fem, plur: !!s.plur, neg: !!bloc.etat.neg }; };
      const ligne = bloc.appendDummyInput('LIGNE');
      if (!phrase) {
        ligne.appendField(new B.FieldDropdown(sujets.map((i) => [M.sujets[i].t, String(i)]), function quandSujet(v) {
          bloc.etat.si = Number(v); setTimeout(() => rafraichir(bloc.getField('PROP')), 0); return v;
        }), 'SUJET');
      }
      ligne.appendField(new B.FieldDropdown(phrase ? [['✔ c\'est vrai :', '0'], ['✘ ce n\'est pas vrai que', '1']] : [['✔', '0'], ['✘ ne… pas', '1']], function quandNeg(v) {
        bloc.etat.neg = Number(v); setTimeout(() => rafraichir(bloc.getField('PROP')), 0); return v;
      }), 'NEG');
      // la propriété et sa valeur vont sur une 2e ligne : en une seule, les blocs étaient si larges que la réserve
      // devenait illisible à 1024 px (13/12) ; ça reste une ligne de menus, sans rien d'emboîté
      const suite = bloc.appendDummyInput('SUITE');
      bloc.setInputsInline(false);
      suite.appendField(new B.FieldDropdown(function optionsProp() {
        const t = [];
        for (const pi of props) {
          const p = M.props[pi];
          if (depliee(p)) p.val.forEach((o, vi) => t.push([phrase ? sansParentheses(p.dire({}, o.t, o.v)) : texteProp(p, g(), o), `${pi}:${vi}`]));
          else t.push([phrase ? texteProp(p, {}) : texteProp(p, g()), String(pi)]);
        }
        return t;
      }, function quandProp(v) {
        const pi = Number(String(v).split(':')[0]);
        bloc.etat.pi = pi;
        const p = M.props[pi];
        const val = bloc.getField('VAL');
        if (val) {
          val.generatedOptions = null;
          const n = p.val && !depliee(p) ? p.val.length : 1;
          if (Number(val.getValue()) >= n) val.setValue('0'); else rafraichir(val);
          val.setVisible(!!p.val && !depliee(p));
          if (bloc.rendered && bloc.queueRender) bloc.queueRender();
        }
        return v;
      }), 'PROP');
      suite.appendField(new B.FieldDropdown(function optionsVal() {
        const p = M.props[bloc.etat.pi];
        return p.val && !depliee(p) ? p.val.map((o, k) => [o.t, String(k)]) : [['—', '0']];
      }), 'VAL');
      const p0 = M.props[bloc.etat.pi];
      bloc.getField('VAL').setVisible(!!p0.val && !depliee(p0));
      bloc.setPreviousStatement(true, CONNEXION);
      bloc.setNextStatement(true, CONNEXION);
      bloc.setColour(phrase ? COULEURS.phrase : COULEURS.ligne);
      bloc.setTooltip(phrase ? 'Une phrase sur les trois ensemble. ✘ : dire le contraire.' : 'Une condition. ✘ ne… pas : dire le contraire (pour « chaque », aucun ne l\'est).');
    },
  };
}

function blocEnC(B, texte, couleur, aide) {
  return {
    init() {
      this.appendDummyInput('TETE').appendField(texte);
      this.appendStatementInput('DANS').setCheck(CONNEXION);
      this.setPreviousStatement(true, CONNEXION);
      this.setNextStatement(true, CONNEXION);
      this.setColour(couleur);
      this.setTooltip(aide);
    },
  };
}

function definirBlocs(B) {
  if (B.Blocks[MACHINE]) return;
  B.Blocks[MACHINE] = {
    init() {
      this.appendDummyInput('TETE').appendField('🤖 La machine dit OUI quand tout ceci est vrai :');
      this.appendStatementInput('CORPS').setCheck(CONNEXION);
      this.setColour(COULEURS.machine);
      this.setDeletable(false);
      this.setTooltip('Pose les conditions dans ce bloc. Toutes doivent être vraies pour que la machine dise OUI.');
    },
  };
  B.Blocks[COMBINER.toutes] = blocEnC(B, 'TOUTES ces conditions (ET)', COULEURS.toutes, 'Vrai seulement si toutes les conditions dedans sont vraies.');
  B.Blocks[COMBINER.une] = blocEnC(B, 'AU MOINS UNE de ces conditions (OU)', COULEURS.une, 'Vrai si au moins une des conditions dedans est vraie (une seule suffit).');
  B.Blocks[COMBINER.sauf] = blocEnC(B, 'SAUF SI tout ceci est vrai', COULEURS.sauf, 'La machine dit NON si toutes les conditions dedans sont vraies.');
  for (const monde of ORDRE_MONDES) for (const type of typesDe(monde)) B.Blocks[TYPE_LIGNE(monde, type)] = blocLigne(B, monde, type);
}

// =====================================================================
// Ligne ⇄ champs ; arbre ⇄ blocs
// =====================================================================
function champsLigne(monde, [si, neg, pi, vi]) {
  const M = MONDES[monde]; const s = M.sujets[si]; const p = M.props[pi];
  const f = {};
  if (s.type !== 'tout') f.SUJET = String(si);
  f.NEG = neg ? '1' : '0';
  f.PROP = depliee(p) ? `${pi}:${vi}` : String(pi);
  f.VAL = p.val && !depliee(p) ? String(vi) : '0';
  return { type: TYPE_LIGNE(monde, s.type), fields: f };
}
function ligneDuBloc(monde, b) {
  const M = MONDES[monde];
  const [pi, vd] = String(b.getFieldValue('PROP')).split(':').map(Number);
  const p = M.props[pi];
  const si = b.getField('SUJET') ? Number(b.getFieldValue('SUJET')) : M.sujets.findIndex((s) => s.type === 'tout');
  const vi = depliee(p) ? vd : p.val ? Number(b.getFieldValue('VAL')) : 0;
  return [si, Number(b.getFieldValue('NEG')), pi, vi];
}

function pile(liste) {
  let suivant;
  for (let i = liste.length - 1; i >= 0; i--) { const b = liste[i]; if (suivant) b.next = { block: suivant }; suivant = b; }
  return suivant ? { block: suivant } : undefined;
}
const OP_BLOC = { et: COMBINER.toutes, ou: COMBINER.une, sauf: COMBINER.sauf };
function blocNoeud(monde, n) {
  if (n.t === 'l') return champsLigne(monde, n.l);
  const dans = pile(n.e.map((x) => blocNoeud(monde, x)));
  return { type: OP_BLOC[n.t], ...(dans ? { inputs: { DANS: dans } } : {}) };
}
/** L'état Blockly d'une règle : le bloc 🤖 et sa pile */
export function etatDeRegle(regle) {
  const a = versArbre(regle).a;
  const corps = pile((a.t === 'et' ? a.e : [a]).map((x) => blocNoeud(regle.m, x)));
  return { type: MACHINE, x: 16, y: 16, deletable: false, ...(corps ? { inputs: { CORPS: corps } } : {}) };
}

const NOEUD_BLOC = { [COMBINER.toutes]: 'et', [COMBINER.une]: 'ou', [COMBINER.sauf]: 'sauf' };
function lirePile(monde, b) {
  const t = [];
  for (; b; b = b.getNextBlock()) {
    if (b.isEnabled && !b.isEnabled()) continue;
    if (NOEUD_BLOC[b.type]) t.push({ t: NOEUD_BLOC[b.type], e: lirePile(monde, b.getInputTargetBlock('DANS')) });
    else if (b.type.startsWith(`mm_${monde}_`)) t.push({ t: 'l', l: ligneDuBloc(monde, b) });
  }
  return t;
}
/** Les blocs → la règle ({ m, a }) ; detaches = nombre de blocs posés à côté de la machine (ils ne comptent pas) */
export function lireRegle(ws) {
  const monde = ws.mb.monde;
  const machine = ws.getTopBlocks(true).find((b) => b.type === MACHINE);
  const a = { t: 'et', e: machine ? lirePile(monde, machine.getInputTargetBlock('CORPS')) : [] };
  const detaches = ws.getTopBlocks(false).filter((b) => b.type !== MACHINE).length;
  return { regle: { m: monde, a }, detaches };
}

export function poserRegle(ws, regle) {
  const B = window.Blockly;
  B.Events.disable();
  try {
    ws.clear();
    B.serialization.blocks.append(etatDeRegle(regle), ws);
  } finally { B.Events.enable(); }
  ajuster(ws);
}

// =====================================================================
// La réserve d'un monde : un titre par famille, des blocs tout prêts
// =====================================================================
const NOMS_FAMILLES = {
  nombres: { nombre: '🔢 Sur un nombre', tout: '📜 Sur les trois nombres ensemble' },
  des: { nombre: '🎲 Sur un dé', tout: '📜 Sur les trois dés ensemble' },
  tuiles: { tuile: '🔷 Sur une tuile', nombre: '🧮 Le nombre de dessins', tout: '📜 Sur les trois tuiles ensemble' },
  cartes: { carte: '🃏 Sur une carte', nombre: '🧮 La somme des valeurs', tout: '📜 Sur les trois cartes ensemble' },
  mots: { mot: '🔤 Sur le mot', lettre: '🔡 Sur une lettre', nombre: '🧮 Des comptes de lettres' },
};
// Des exemples tout prêts (écrits en briques abrégées, voir lire() dans briques.js)
const MODELES = {
  nombres: ['e1 pair', 'chaque sup:10', 'un egal:7', 'e3 sup:#0', 'max inf:20', 'somme mult:3', 'tout monte', 'tout deuxEgaux', 'tout differents'],
  des: ['e1 pair', 'chaque sup:3', 'un egal:6', 'somme sup:10', 'tout deuxPareils', 'tout suite', 'tout monte'],
  tuiles: ['e1 forme:rond', 'chaque couleur:rouge', 'un taille:grand', 'e2 memeCouleur:#0', 'ex1 dessins:3', 'total pair', 'tout memeCouleur3', 'tout troisFormes'],
  cartes: ['e1 couleur:true', 'chaque famille:0', 'un figure', 'e2 valSup:#0', 'un valEgal:1', 'somme sup:20', 'tout paire', 'tout monte'],
  mots: ['mot contient:a', 'mot double', 'l1 voyelle', 'lder lettre:e', 'chaque consonne', 'nbL pair', 'nbV sup:2'],
};

const avec = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
/**
 * Une réserve NEUTRE (mode scientifique) : un seul bloc par famille, avec les premiers choix de ses menus… sauf s'il
 * disait à lui seul exactement pareil que la machine cachée (eviter = sa fonction) : on prend alors le choix suivant.
 * Ainsi la réserve ne montre jamais la règle cherchée, ni une liste d'idées toutes faites.
 */
function lignesNeutres(monde, eviter) {
  const M = MONDES[monde];
  return typesDe(monde).map((type) => {
    for (const si of indices(M.sujets, (s) => s.type === type)) {
      for (const pi of indices(M.props, (p) => p.type === type)) {
        const l = [si, 0, pi, 0];
        if (desaccord([echantillon(monde)], eviter, compiler({ m: monde, l: [l], c: [] }))) return l;
      }
    }
    return null;
  }).filter(Boolean);
}
export function reserveDe(monde, { eviter = null } = {}) {
  const lignes = eviter ? lignesNeutres(monde, eviter) : MODELES[monde].map((t) => lire(monde, t).l[0]);
  const familles = [{ nom: '🧩 Pour combiner', blocs: [avec(COMBINER.toutes), avec(COMBINER.une), avec(COMBINER.sauf)] }];
  for (const type of typesDe(monde)) {
    const blocs = lignes.filter((l) => MONDES[monde].sujets[l[0]].type === type).map((l) => { const c = champsLigne(monde, l); return avec(c.type, c.fields); });
    if (blocs.length) familles.push({ nom: NOMS_FAMILLES[monde][type], blocs });
  }
  return {
    kind: 'flyoutToolbox',
    contents: familles.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'mb-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 26 }]),
  };
}

// =====================================================================
// L'espace de travail
// =====================================================================
export const ECHELLE = 1.05;
const ECHELLE_MIN_AJUSTE = 0.7;
const POLICE = 14; // taille du texte des blocs (la réserve garde un texte lisible : commun/reserve-blocs.js)
// Écran étroit : la réserve est une rangée en haut, qui prend au plus RESERVE_PART de la hauteur
const LARGEUR_ETROITE = 560; const RESERVE_MAX_ETROIT = 0.7; const RESERVE_PART = 0.38;

export function creerEspace(div, monde, { surChangement, dire, eviter = null } = {}) {
  const B = window.Blockly;
  const theme = B.Theme.defineTheme('exploratheque-machines', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: '#fffdf7', toolboxBackgroundColour: '#efe5cf', toolboxForegroundColour: '#2b2620',
      flyoutBackgroundColour: '#f3ead6', flyoutForegroundColour: '#2b2620', flyoutOpacity: 1,
      scrollbarColour: '#b07a48', insertionMarkerColour: '#2b2620', insertionMarkerOpacity: 0.3,
    },
    fontStyle: { family: 'Nunito, "Segoe UI", system-ui, sans-serif', weight: 'bold', size: POLICE },
    startHats: true,
  });
  const barre = el('div', { class: 'mb-barre' });
  const scene = el('div', { class: 'mb-scene' });
  div.append(barre, scene);
  const boite = reserveDe(monde, { eviter });
  // Écran étroit (téléphone) : la réserve passe EN HAUT, en une rangée qu'on fait défiler, et la machine garde toute la largeur
  const etroit = div.clientWidth > 0 && div.clientWidth < LARGEUR_ETROITE;
  div.classList.toggle('mb-etroit', etroit);
  const ws = B.inject(scene, {
    toolbox: boite, renderer: 'zelos', horizontalLayout: etroit, toolboxPosition: 'start', theme, media: `${BASE}media/`, sounds: false, trashcan: true,
    zoom: { controls: false, startScale: ECHELLE, maxScale: 2, minScale: 0.4, pinch: true, wheel: false },
    move: { scrollbars: true, drag: true, wheel: true }, maxInstances: { [MACHINE]: 1 },
  });
  ws.mb = { monde, selection: null, dire: dire || (() => {}) };
  // La réserve garde sa taille quand on zoome, et reste lisible (à côté : commun/reserve-blocs.js ;
  // en rangée sur un écran étroit : au plus RESERVE_PART de la hauteur, jamais un texte trop petit)
  let ajusterReserve;
  if (etroit) {
    const reserve = ws.getFlyout();
    let echelleReserve = RESERVE_MAX_ETROIT;
    ajusterReserve = () => {
      if (!reserve) return;
      const haut = Math.max(1, ...reserve.getWorkspace().getTopBlocks(false).map((b) => b.getHeightWidth().height));
      const voulu = Math.max(plancher(POLICE), Math.min(RESERVE_MAX_ETROIT, (scene.clientHeight * RESERVE_PART - 30) / haut));
      if (Math.abs(voulu - echelleReserve) < 0.02) return;
      echelleReserve = voulu;
      ws.updateToolbox(boite);
    };
    if (reserve) { reserve.getFlyoutScale = () => echelleReserve; ws.updateToolbox(boite); ajusterReserve(); }
  } else ajusterReserve = reserveLisible(ws, scene, boite, { police: POLICE }).ajuster;
  if (surChangement) {
    ws.addChangeListener((e) => {
      if (e.isUiEvent || e.type === B.Events.FINISHED_LOADING) return;
      if (ws.isDragging && ws.isDragging()) return;
      surChangement(e);
    });
  }
  const obs = new ResizeObserver(() => { if (!div.isConnected) return; ajusterReserve(); B.svgResize(ws); });
  obs.observe(scene);
  ws.mb.fermer = () => { obs.disconnect(); ws.dispose(); };
  toucherPourPoser(ws);
  brancherBlocsTelephone(ws, ws.getInjectionDiv().parentElement, (m) => poserCopie(ws, m));
  boutons(ws, barre);
  return ws;
}

/** Zoom pour que la machine tienne en largeur (sans trop rapetisser), puis montre son coin haut-gauche */
export function ajuster(ws) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  ws.setScale(Math.max(ECHELLE_MIN_AJUSTE, Math.min(ECHELLE, (vue.viewWidth - 30) / largeur)));
  ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale);
}
/** Si la machine dépasse en largeur après un ajout, on rapetisse un peu (jamais sous ECHELLE_MIN_AJUSTE) pour tout voir */
function rapetisserSiDeborde(ws) {
  const boite = ws.getBlocksBoundingBox();
  const vue = ws.getMetrics();
  const largeur = boite.right - boite.left;
  if (!vue || !vue.viewWidth || !(largeur > 0)) return;
  if (largeur * ws.scale <= vue.viewWidth - 20) return;
  const voulu = Math.max(ECHELLE_MIN_AJUSTE, (vue.viewWidth - 30) / largeur);
  if (voulu < ws.scale) { ws.setScale(voulu); ws.scroll(10 - boite.left * ws.scale, 10 - boite.top * ws.scale); }
}
export function zoomer(ws, sens) { ws.zoomCenter(sens); return ws.scale; }

// ---------- Toucher pour poser ----------
const creux = (b) => b.inputList.filter((i) => i.type === window.Blockly.inputs.inputTypes.STATEMENT && i.connection);
const estEnC = (b) => creux(b).length > 0;
function bout(conn) {
  let b = conn.targetBlock();
  if (!b) return conn;
  while (b.getNextBlock()) b = b.getNextBlock();
  return b.nextConnection;
}
function placer(ws, nouveau, selection) {
  if (!nouveau.previousConnection) return false;
  const peut = (conn) => conn && ws.connectionChecker.canConnect(nouveau.previousConnection, conn, false);
  if (selection && !selection.isDisposed() && selection.workspace === ws) {
    const vide = creux(selection).find((i) => !i.connection.targetBlock());
    if (vide && !selection.isCollapsed() && peut(vide.connection)) { vide.connection.connect(nouveau.previousConnection); return true; }
    if (selection.nextConnection && peut(selection.nextConnection)) { selection.nextConnection.connect(nouveau.previousConnection); return true; }
  }
  const machine = ws.getTopBlocks(true).find((b) => b.type === MACHINE);
  if (machine) {
    const c = bout(machine.getInput('CORPS').connection);
    if (peut(c)) { if (machine.isCollapsed()) machine.setCollapsed(false); c.connect(nouveau.previousConnection); return true; }
  }
  return false;
}

// Le MENU touché dans la réserve s'ouvre sur le bloc posé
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
  const rendreModifiable = () => { for (const b of ws.getAllBlocks(false)) if (!b.isEditable() && !b.isShadow()) b.setEditable(true); };
  ws.addChangeListener((e) => { if (e.type === B.Events.BLOCK_CREATE || e.type === B.Events.FINISHED_LOADING) rendreModifiable(); });
  rendreModifiable();
  const reserve = ws.getFlyout && ws.getFlyout();
  if (!reserve) return;
  ws.addChangeListener((e) => {
    if (e.type === B.Events.BLOCK_MOVE && e.newParentId && !(ws.isDragging && ws.isDragging())) rapetisserSiDeborde(ws);
    if (e.type === B.Events.SELECTED && e.newElementId) {
      const b = ws.getBlockById(e.newElementId);
      if (b) ws.mb.selection = b;
    }
    if (e.type === B.Events.CLICK && e.targetType === 'workspace') ws.mb.selection = null;
  });
  reserve.getWorkspace().addChangeListener((e) => {
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const modele = reserve.getWorkspace().getBlockById(e.blockId);
    if (!modele) return;
    const champ = nomDuChampTouche(modele);
    if (prendreEnMain(ws, modele.getRootBlock())) return; // téléphone : pris en main, posé au toucher suivant (commun/blocs-telephone.js)
    const nouveau = poserCopie(ws, modele.getRootBlock());
    setTimeout(() => {
      if (modele.unselect && !modele.isDisposed()) modele.unselect();
      if (nouveau && !nouveau.isDisposed()) { nouveau.select(); ws.mb.selection = nouveau; majReplier(ws); }
      setTimeout(() => ouvrirChamp(nouveau, champ), 60);
    }, 0);
  });
}

/** Pose une copie de ce bloc (de la réserve) dans la machine ; renvoie le nouveau bloc */
export function poserCopie(ws, modele) {
  const B = window.Blockly;
  const etat = B.serialization.blocks.save(modele, { addCoordinates: false, saveIds: false });
  B.Events.setGroup(true);
  let nouveau;
  try {
    nouveau = B.serialization.blocks.append(etat, ws);
    if (!placer(ws, nouveau, ws.mb.selection)) {
      const boite = ws.getBlocksBoundingBox();
      nouveau.moveTo(new B.utils.Coordinate(boite.right > boite.left ? boite.right + 40 : 20, boite.right > boite.left ? boite.top : 20));
    }
  } finally { B.Events.setGroup(false); }
  nouveau.select();
  ws.mb.selection = nouveau;
  rapetisserSiDeborde(ws);
  if (ws.voirZone) ws.voirZone(nouveau.getBoundingRectangle(), 40);
  const svg = nouveau.getSvgRoot();
  svg.classList.add('mb-clignote');
  setTimeout(() => svg.classList.remove('mb-clignote'), 900);
  majReplier(ws);
  return nouveau;
}

// ---------- Les gros boutons : zoom et replier ----------
function boutons(ws, barre) {
  const B = window.Blockly;
  const btnReplier = el('button', { class: 'mb-replier', type: 'button', title: 'Replier ou déplier le bloc en C touché (ou touche-le deux fois)',
    onclick: () => { const b = ws.mb.selection; if (b && !b.isDisposed() && estEnC(b) && b.type !== MACHINE) replier(ws, b); else majReplier(ws, true); } }, '▸ Replier');
  barre.append(
    el('span', { class: 'mb-astuce' }, '👆 Touche un bloc de la réserve : il se pose tout seul dans la machine.'),
    btnReplier,
    el('button', { class: 'mb-zoom-moins', type: 'button', title: 'Rapetisser les blocs', 'aria-label': 'Rapetisser', onclick: () => zoomer(ws, -1) }, '－'),
    el('button', { class: 'mb-zoom-plus', type: 'button', title: 'Agrandir les blocs', 'aria-label': 'Agrandir', onclick: () => zoomer(ws, 1) }, '＋'));
  ws.mb.btnReplier = btnReplier;
  let dernier = { id: null, t: 0 };
  ws.addChangeListener((e) => {
    if (e.type === B.Events.SELECTED) majReplier(ws);
    if (e.type !== B.Events.CLICK || e.targetType !== 'block' || !e.blockId) return;
    const t = performance.now();
    const b = ws.getBlockById(e.blockId);
    if (b && b.isCollapsed()) { replier(ws, b); dernier = { id: null, t: 0 }; return; }
    if (dernier.id === e.blockId && t - dernier.t < 450) {
      if (b && estEnC(b) && b.type !== MACHINE) replier(ws, b);
      dernier = { id: null, t: 0 };
    } else dernier = { id: e.blockId, t };
  });
  majReplier(ws);
}
function replier(ws, b) {
  b.setCollapsed(!b.isCollapsed());
  b.select();
  ws.mb.selection = b;
  majReplier(ws);
}
function majReplier(ws, avertir = false) {
  const btn = ws.mb && ws.mb.btnReplier;
  if (!btn) return;
  const b = ws.mb.selection;
  const ok = b && !b.isDisposed() && estEnC(b) && b.type !== MACHINE;
  btn.textContent = ok && b.isCollapsed() ? '▾ Déplier' : '▸ Replier';
  btn.classList.toggle('inactif', !ok);
  if (avertir) {
    ws.mb.dire('Touche d\'abord un bloc en forme de C (TOUTES, AU MOINS UNE, SAUF SI), puis <b>▸ Replier</b>. Tu peux aussi le toucher deux fois, vite.');
    btn.classList.add('mb-secoue');
    setTimeout(() => btn.classList.remove('mb-secoue'), 600);
  }
}
