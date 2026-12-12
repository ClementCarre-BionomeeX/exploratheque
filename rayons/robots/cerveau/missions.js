// SPDX-License-Identifier: LGPL-3.0-or-later
// Les missions de l'atelier du robot : un monde, un départ, une durée, un juge, et un programme exemple qui réussit
// (tests/robots-cerveau-check.mjs le fait tourner). Aucun DOM.
import * as R from './robot.js';
import { PISTE, DEPART_PISTE, jugerPiste, PERIODE_LIGNE } from './cerveaux.js';

// ---------- Écrire un programme en JSON de Blockly, en court ----------
let compteur = 0;
/** b('r_avancer', { ALLURE: 'rapide' }, { FAIRE: [ … ] }) */
export const b = (type, fields, entrees) => ({ type, fields, entrees });
function enJson(liste, x = 20, y = 20) {
  const chaine = (l) => {
    if (!l.length) return null;
    const [t, ...reste] = l;
    const o = { type: t.type, id: `ex${++compteur}` };
    if (t.fields) o.fields = { ...t.fields };
    if (t.entrees) { o.inputs = {}; for (const [k, v] of Object.entries(t.entrees)) { const c = chaine(v); if (c) o.inputs[k] = { block: c }; } }
    const n = chaine(reste);
    if (n) o.next = { block: n };
    return o;
  };
  const tete = chaine([b('r_quand_lancer'), ...liste]);
  tete.x = x; tete.y = y;
  return { blocks: { languageVersion: 0, blocks: [tete] } };
}
export const programme = (...liste) => enJson(liste);

const dansZone = (r, z) => Math.hypot(r.x - z.x, r.y - z.y) <= z.r;

export const MISSIONS = [
  {
    id: 'drapeau', titre: 'Jusqu\'au drapeau', icone: '🚩',
    monde: { largeur: 220, hauteur: 100, zones: [{ x: 170, y: 50, r: 12, icone: '🚩' }] },
    depart: { x: 20, y: 50, cap: 0 }, duree: 20,
    consigne: 'Arrête le robot dans le cercle du drapeau.',
    // réussi quand le programme est fini (moteurs arrêtés) et que le robot est dans le cercle
    juger(ex) { const z = ex.monde.zones[0]; if (!ex.fini) return null; return dansZone(ex.robot, z) ? { ok: true, texte: 'Arrêté pile dans le cercle !' } : { ok: false, texte: `Arrêté à ${Math.round(Math.abs(z.x - ex.robot.x))} cm du drapeau.` }; },
    exemple: () => programme(b('r_avancer', { ALLURE: 'rapide' }), b('r_attendre', { DUREE: '5' }), b('r_arreter')),
  },
  {
    id: 'carre', titre: 'Faire un carré', icone: '⬛',
    monde: { largeur: 160, hauteur: 160, zones: [{ x: 40, y: 40, r: 10, icone: '🏠' }] },
    depart: { x: 40, y: 40, cap: 0 }, duree: 40,
    consigne: 'Fais un tour en carré et reviens à la maison 🏠.',
    juger(ex) {
      const r = ex.robot, z = ex.monde.zones[0];
      const loin = Math.max(...r.trace.map(([x, y]) => Math.hypot(x - z.x, y - z.y)));
      if (!ex.fini) return null;
      if (loin < 40) return { ok: false, texte: 'Le robot n\'est pas parti assez loin pour un carré.' };
      return dansZone(r, z) ? { ok: true, texte: 'Revenu à la maison après un grand tour !' } : { ok: false, texte: 'Le robot n\'est pas revenu dans le cercle de la maison.' };
    },
    // « tourner sur place » + « attendre 1 seconde » = un quart de tour (interprete.js, TOUR_PLACE)
    exemple: () => programme(b('r_repeter', { N: '4' }, { FAIRE: [b('r_avancer', { ALLURE: 'rapide' }), b('r_attendre', { DUREE: '3' }),
      b('r_tourner', { SENS: 'gauche', FACON: 'place' }), b('r_attendre', { DUREE: '1' })] }), b('r_arreter')),
  },
  {
    id: 'mur', titre: 'Freiner avant le mur', icone: '🧱',
    monde: { largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] },
    depart: { x: 20, y: 50, cap: 0 }, duree: 20,
    consigne: 'Arrête le robot entre 5 et 15 cm du mur, sans le toucher.',
    juger(ex) {
      const r = ex.robot, d = 200 - r.x - R.RAYON;
      if (r.cogne) return { ok: false, texte: 'Boum ! Le robot a touché le mur.' };
      if (!ex.fini) return null;
      return d >= 5 && d <= 15 ? { ok: true, texte: `Arrêté à ${Math.round(d)} cm du mur.` } : { ok: false, texte: `Arrêté à ${Math.round(d)} cm du mur : il faut entre 5 et 15 cm.` };
    },
    exemple: () => programme(b('r_avancer', { ALLURE: 'moyen' }), b('r_attendre_que', { SUJET: 'us', COND: 'moins-10' }), b('r_arreter')),
  },
  {
    id: 'boite', titre: 'Contourner la boîte', icone: '📦',
    monde: { largeur: 240, hauteur: 120, obstacles: [{ x: 110, y: 60, r: 18 }], zones: [{ x: 205, y: 95, r: 14, icone: '🚩' }] },
    depart: { x: 25, y: 60, cap: 0 }, duree: 40,
    consigne: 'Une boîte est sur le chemin du drapeau. Le robot ne la voit pas : il ne peut que la toucher.',
    juger(ex) { const z = ex.monde.zones[0]; if (dansZone(ex.robot, z)) return { ok: true, texte: 'Drapeau atteint malgré la boîte !' }; return ex.fini ? { ok: false, texte: 'Le drapeau n\'est pas atteint.' } : null; },
    exemple: () => programme(b('r_toujours', null, { FAIRE: [
      b('r_si_sinon', { SUJET: 'choc', COND: 'touche' }, {
        ALORS: [b('r_reculer', { ALLURE: 'moyen' }), b('r_attendre', { DUREE: '0.5' }), b('r_tourner', { SENS: 'gauche', FACON: 'place' }), b('r_attendre', { DUREE: '1' }),
          b('r_avancer', { ALLURE: 'moyen' }), b('r_attendre', { DUREE: '2' }), b('r_tourner', { SENS: 'droite', FACON: 'place' }), b('r_attendre', { DUREE: '1' })],
        SINON: [b('r_avancer', { ALLURE: 'moyen' })] })] })),
  },
  {
    id: 'ligne', titre: 'Suivre la ligne', icone: '〰️',
    monde: PISTE, depart: { ...DEPART_PISTE, periode: undefined }, duree: 90,
    consigne: 'Fais un tour complet de la piste sans quitter le ruban noir.',
    juger(ex) {
      const j = jugerPiste(ex.robot, ex.monde);
      if (j.perdu) return { ok: false, texte: 'Le robot a quitté la ligne.' };
      if (j.tours >= 1) return { ok: true, texte: `Un tour complet en ${Math.round(ex.robot.temps)} s !` };
      return ex.fini ? { ok: false, texte: `Seulement ${Math.round(Math.max(0, j.tours) * 100)} % du tour.` } : null;
    },
    exemple: () => programme(b('r_toujours', null, { FAIRE: [
      b('r_si_sinon', { SUJET: 'ligneG', COND: 'noir' }, {
        ALORS: [b('r_moteurs', { G: '-10', D: '20' })],
        SINON: [b('r_si_sinon', { SUJET: 'ligneD', COND: 'noir' }, { ALORS: [b('r_moteurs', { G: '20', D: '-10' })], SINON: [b('r_avancer', { ALLURE: 'moyen' })] })] })] })),
  },
  {
    id: 'lumiere', titre: 'Aller vers la lumière', icone: '💡',
    monde: { largeur: 220, hauteur: 140, lumieres: [{ x: 170, y: 105 }], zones: [{ x: 170, y: 105, r: 25 }] },
    depart: { x: 30, y: 30, cap: 0 }, duree: 40,
    consigne: 'Amène le robot près de la lampe (dans le cercle), comme un petit véhicule de Braitenberg.',
    juger(ex) { const z = ex.monde.zones[0]; if (dansZone(ex.robot, z)) return { ok: true, texte: 'Arrivé à la lumière !' }; return ex.fini ? { ok: false, texte: 'Pas encore près de la lampe.' } : null; },
    exemple: () => programme(b('r_toujours', null, { FAIRE: [
      b('r_si_sinon', { SUJET: 'lumiere', COND: 'gauche' }, { ALORS: [b('r_moteurs', { G: '10', D: '20' })], SINON: [b('r_moteurs', { G: '20', D: '10' })] })] })),
  },
];
export const mission = (id) => MISSIONS.find((m) => m.id === id);

/** Fait tourner un programme sur une mission jusqu'au verdict ; renvoie { ok, texte, ex } */
export async function essayer(json, m, preparer) {
  const ex = preparer(json, R.creerMonde(m.monde), m.depart, { dureeMax: m.duree });
  let v = null;
  while (!v) { ex.pas(); v = m.juger(ex); if (!v && ex.fini) v = m.juger(ex) || { ok: false, texte: 'Fini.' }; }
  return { ...v, ex };
}
void PERIODE_LIGNE;
