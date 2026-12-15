// SPDX-License-Identifier: LGPL-3.0-or-later
// Les blocs de l'atelier « Mon processeur fabrique des labyrinthes » (étape C, choix C-L73) : les MÊMES blocs que
// l'atelier à blocs des labyrinthes (mêmes mots, mêmes couleurs : rayons/labyrinthes/blocs/definitions.js), avec
// seulement les choix que le petit compilateur sait traduire (compilateur.js), et trois choses en plus pour chercher
// la sortie : « aller en un voisin non visité, par un passage 🎲 », « la case courante est le fromage 🧀 » (et le
// contraire, et « a des passages vers des cases non visitées »), et « 📺 afficher la case courante ».
// Les types ont un « g_ » devant (pour ne pas se mélanger avec ceux de l'atelier des labyrinthes) ; le compilateur
// les lit sans le « g_ ». Données pures, plus definirBlocsGen(Blockly).
import { COULEURS, LIEUX, MURS_CASSER, CONDITIONS as CONDITIONS_LABY, AJOUTS } from '../../labyrinthes/blocs/definitions.js';
import { BLOCS_COMPILES } from './compilateur.js';

export { COULEURS };
export const COULEUR_AFFICHER = '#8a5a33';
export const DEPART_GEN = 'g_quand_lancer';

const garder = (options, permis) => options.filter((o) => permis.includes(o[1]));
export const LIEUX_GEN = [...garder(LIEUX, BLOCS_COMPILES.aller), ['un voisin non visité, par un passage 🎲', 'passage-non-visite']];
export const LIEUX_AVANCER = garder(LIEUX, BLOCS_COMPILES.avancer);
export const MURS_GEN = garder(MURS_CASSER, BLOCS_COMPILES.casser);
const CASE_EN_PLUS = [['est le fromage 🧀', 'fromage'], ['n\'est pas le fromage 🧀', 'pas-fromage'], ['a des passages vers des cases non visitées', 'passages-non-visites'], ['n\'a aucun passage vers une case non visitée', 'aucun-passage-non-visite']];
const CASE_GARDEES = ['voisins-non-visites', 'aucun-voisin-non-visite', 'voisins-visites', 'visitee', 'pas-visitee', 'bord-nord', 'bord-est', 'bord-sud', 'bord-ouest', 'pas-bord-nord', 'pas-bord-est', 'pas-bord-sud', 'pas-bord-ouest'];
export const CONDITIONS_GEN = {
  case: { texte: CONDITIONS_LABY.case.texte, options: [...garder(CONDITIONS_LABY.case.options, CASE_GARDEES), ...CASE_EN_PLUS] },
  pile: CONDITIONS_LABY.pile,
  liste: CONDITIONS_LABY.liste,
  grille: { texte: CONDITIONS_LABY.grille.texte, options: garder(CONDITIONS_LABY.grille.options, ['reste-non-visitees', 'toutes-visitees']) },
  piece: CONDITIONS_LABY.piece,
};
export const sujetGen = (cond) => Object.keys(CONDITIONS_GEN).find((k) => CONDITIONS_GEN[k].options.some((o) => o[1] === cond)) || 'case';

const dd = (name, options) => ({ type: 'field_dropdown', name, options });
const S = (name) => ({ type: 'input_statement', name });
const instr = (couleur) => ({ previousStatement: null, nextStatement: null, colour: COULEURS[couleur], inputsInline: true });
const COND = [dd('SUJET', Object.entries(CONDITIONS_GEN).map(([k, v]) => [v.texte, k])), dd('COND', CONDITIONS_GEN.case.options)];

export const BLOCS_GEN = [
  { type: DEPART_GEN, message0: '🏁 Quand je lance le programme', nextStatement: null, colour: COULEURS.controle,
    tooltip: 'Le programme commence ici. Le petit compilateur traduit les blocs accrochés dessous en instructions du processeur v2.' },
  { type: 'g_repeter', message0: 'répéter %1 fois', args0: [{ type: 'field_number', name: 'N', value: 10, min: 0, max: 255, precision: 1 }],
    message1: '%1', args1: [S('FAIRE')], ...instr('controle'), tooltip: 'Fait les blocs de l\'intérieur plusieurs fois (un compteur dans une case de la mémoire).' },
  { type: 'g_tant_que', message0: 'tant que %1 %2', args0: COND, message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Refait l\'intérieur tant que c\'est vrai : une question, un saut vers la fin si c\'est faux, et un saut qui remonte.' },
  { type: 'g_si', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], ...instr('controle'),
    tooltip: 'Fait l\'intérieur seulement si c\'est vrai : une question, puis un saut par-dessus si c\'est faux.' },
  { type: 'g_si_sinon', message0: 'si %1 %2', args0: COND, message1: '%1', args1: [S('ALORS')], message2: 'sinon %1', args2: [S('SINON')], ...instr('controle'),
    tooltip: 'Si c\'est vrai : le premier morceau. Sinon : le deuxième.' },
  { type: 'g_pour_chaque', message0: 'pour chaque case %1', args0: [dd('SORTE', [['de la grille', 'toutes']])], message1: '%1', args1: [S('FAIRE')], ...instr('controle'),
    tooltip: 'Le pion va dans chaque case (A1, B1… E5), et l\'intérieur est fait à chaque fois. Dans la machine : un compteur K de 0 à 24, et X ← K.' },
  { type: 'g_sortir', message0: 'sortir de la boucle', previousStatement: null, colour: COULEURS.controle, tooltip: 'Un saut vers la fin de la boucle.' },
  { type: 'g_arreter', message0: '🛑 arrêter le programme', previousStatement: null, colour: COULEURS.controle, tooltip: 'STOP.' },
  { type: 'g_aller', message0: 'aller en %1', args0: [dd('LIEU', LIEUX_GEN)], ...instr('pion'),
    tooltip: 'Le pion (le registre X) saute dans cette case, sans rien casser. La case d\'avant se souvient d\'où il vient.' },
  { type: 'g_avancer', message0: 'avancer 🔨 vers %1', args0: [dd('LIEU', LIEUX_AVANCER)], ...instr('pion'),
    tooltip: 'Casser le mur vers cette case, y aller, et la marquer : trois choses en un bloc.' },
  { type: 'g_casser', message0: 'casser le mur %1', args0: [dd('MUR', MURS_GEN)], ...instr('murs'), tooltip: 'CASSER : le mur de la case X, dans une direction.' },
  { type: 'g_marquer', message0: 'marquer la case courante', ...instr('marques'), tooltip: 'MARQUER : la case X devient « visitée ».' },
  { type: 'g_empiler', message0: 'poser la case courante sur la pile', ...instr('memoire'), tooltip: 'EMPILER : la case X va sur la pile du processeur.' },
  { type: 'g_depiler', message0: 'enlever le haut de la pile', ...instr('memoire'), tooltip: 'DÉPILER : la case du haut de la pile est enlevée.' },
  { type: 'g_ajouter', message0: 'ajouter %1 à la liste', args0: [dd('QUOI', garder(AJOUTS, BLOCS_COMPILES.ajouter))], ...instr('memoire'), tooltip: 'La case X est rangée au bout de la liste (25 cases de la mémoire).' },
  { type: 'g_vider', message0: 'vider la liste', ...instr('memoire'), tooltip: 'La longueur de la liste revient à 0.' },
  { type: 'g_afficher', message0: '📺 afficher la case courante', previousStatement: null, nextStatement: null, colour: COULEUR_AFFICHER, inputsInline: true,
    tooltip: 'AFFICHER : le numéro de la case X (0 = A1 … 24 = E5) va sur l\'écran.' },
];
const AVEC_CONDITION = new Set(['g_tant_que', 'g_si', 'g_si_sinon']);

/** Définit les blocs dans Blockly (une seule fois), avec le deuxième menu des conditions qui dépend du premier */
export function definirBlocsGen(B) {
  if (B.Blocks[DEPART_GEN]) return;
  if (!B.Extensions.isRegistered('condition_gen')) {
    B.Extensions.register('condition_gen', function conditionGen() {
      const bloc = this;
      const entree = bloc.getField('COND').getParentInput();
      entree.removeField('COND');
      entree.appendField(new B.FieldDropdown(function options() { return CONDITIONS_GEN[bloc.sujet || 'case'].options; }), 'COND');
      bloc.getField('SUJET').setValidator((v) => {
        if (!CONDITIONS_GEN[v]) return null;
        bloc.sujet = v;
        const opts = CONDITIONS_GEN[v].options;
        const c = bloc.getField('COND');
        if (c) c.generatedOptions = null;
        if (c && !opts.some((o) => o[1] === c.getValue())) c.setValue(opts[0][1]);
        return v;
      });
    });
  }
  B.common.defineBlocksWithJsonArray(BLOCS_GEN.map((b) => (AVEC_CONDITION.has(b.type) ? { ...b, extensions: ['condition_gen'] } : b)));
}

const bloc = (type, fields) => ({ kind: 'block', type, ...(fields ? { fields } : {}) });
const cond = (type, c) => bloc(type, { SUJET: sujetGen(c), COND: c });
export const FAMILLES_GEN = [
  { nom: '🔁 Contrôle', blocs: [bloc(DEPART_GEN), bloc('g_pour_chaque', { SORTE: 'toutes' }), cond('g_si', 'pile'), cond('g_si_sinon', 'bord-nord'), cond('g_tant_que', 'pile-pas-vide'), bloc('g_repeter', { N: 4 }), bloc('g_sortir'), bloc('g_arreter')] },
  { nom: '🚶 Le pion', blocs: [bloc('g_aller', { LIEU: 'depart' }), bloc('g_aller', { LIEU: 'voisin' }), bloc('g_avancer', { LIEU: 'voisin-non-visite' })] },
  { nom: '🧱 Les murs', blocs: [bloc('g_casser', { MUR: 'est' }), bloc('g_casser', { MUR: 'nord' }), bloc('g_casser', { MUR: 'avant' })] },
  { nom: '🎨 Les marques', blocs: [bloc('g_marquer')] },
  { nom: '📚 La pile et la liste', blocs: [bloc('g_empiler'), bloc('g_depiler'), bloc('g_ajouter', { QUOI: 'courante' }), bloc('g_vider')] },
  { nom: '📺 Afficher', blocs: [bloc('g_afficher')] },
];
export const RESERVE_GEN = {
  kind: 'flyoutToolbox',
  contents: FAMILLES_GEN.flatMap((f) => [{ kind: 'label', text: f.nom, 'web-class': 'ab-titre-famille' }, ...f.blocs, { kind: 'sep', gap: 30 }]),
};

/** Un programme écrit avec ecrire.js (types de l'atelier des labyrinthes) → les mêmes blocs avec « g_ » */
export function versGen(json) {
  const conv = (b) => {
    if (!b || typeof b !== 'object') return b;
    const c = { ...b, type: b.type.startsWith('g_') ? b.type : `g_${b.type}` };
    if (b.fields) { c.fields = { ...b.fields }; delete c.fields.ENSEMBLE; delete c.fields.FILTRE; if (c.fields.COND) c.fields.SUJET = sujetGen(c.fields.COND); }
    if (b.inputs) c.inputs = Object.fromEntries(Object.entries(b.inputs).map(([k, v]) => [k, { block: conv(v.block) }]));
    if (b.next) c.next = { block: conv(b.next.block) };
    return c;
  };
  return { blocks: { languageVersion: 0, blocks: ((json.blocks && json.blocks.blocks) || []).map(conv) } };
}
