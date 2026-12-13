// SPDX-License-Identifier: LGPL-3.0-or-later
// La réserve des ateliers à blocs (Blockly, réserve toujours ouverte à gauche) : sa taille, la même règle partout
// (labyrinthes, dés, machines mystères, robot).
//
//   const r = reserveLisible(ws, scene, boite, { police: 14 });   // à appeler juste après Blockly.inject
//   r.ajuster()        quand la place change (ResizeObserver) : recalcule le zoom de la réserve
//   r.echelle          le zoom actuel de la réserve
//
// La règle (13/12, retour « la réserve est trop étroite à 1024 px, on ne lit pas les blocs ») :
//   - le zoom de la réserve ne suit pas celui du programme (+ et − ne touchent que le programme) ;
//   - on cherche le zoom qui fait tenir le bloc le plus large dans PART de la largeur ;
//   - jamais plus petit qu'un texte de PLANCHER_PX pixels à l'écran (sinon on ne lit plus), quitte à
//     prendre un peu plus de place que PART ; jamais plus gros que MAX (au-delà, la réserve mange le programme).
// Les blocs très larges (robot : roues et « attendre jusqu'à ce que » ; machines : les conditions) sont écrits
// sur deux lignes dans leur atelier, pour que cette règle laisse de la place au programme.

export const PART = 0.55;
export const PLANCHER_PX = 12.5;
/** La taille de police d'un thème Blockly est en points : 1 pt = 4/3 px */
const PX_PAR_POINT = 4 / 3;
export const MAX = 0.85;
const MARGE = 30; // la barre de défilement et le bord de la réserve, en pixels
const PAS = 0.02; // en dessous de cet écart, on ne redessine pas la réserve

/** Le plus petit zoom lisible pour la police du thème Blockly (« size », en points) */
export const plancher = (police) => PLANCHER_PX / (police * PX_PAR_POINT);

/** Le zoom de la réserve : largeur = place disponible (px), plusLarge = largeur du bloc le plus large (unités Blockly) */
export function echelleReserve(largeur, plusLarge, { police = 14, max = MAX, part = PART } = {}) {
  const tient = (largeur * part - MARGE) / Math.max(1, plusLarge);
  return Math.min(max, Math.max(plancher(police), tient));
}

/** Branche la règle sur la réserve d'un espace Blockly ; boite = la réserve (flyoutToolbox) */
export function reserveLisible(ws, scene, boite, options = {}) {
  const reserve = ws.getFlyout && ws.getFlyout();
  const r = { echelle: options.max || MAX, ajuster() {} };
  if (!reserve) return r;
  reserve.getFlyoutScale = () => r.echelle;
  r.ajuster = () => {
    const largeur = scene.clientWidth;
    if (!largeur) return;
    const plusLarge = Math.max(1, ...reserve.getWorkspace().getTopBlocks(false).map((b) => b.getHeightWidth().width));
    const voulu = echelleReserve(largeur, plusLarge, options);
    if (Math.abs(voulu - r.echelle) < PAS) return;
    r.echelle = voulu;
    ws.updateToolbox(boite);
  };
  ws.updateToolbox(boite);
  r.ajuster();
  return r;
}
