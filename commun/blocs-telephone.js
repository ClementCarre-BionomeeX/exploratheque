// SPDX-License-Identifier: LGPL-3.0-or-later
// Les ateliers à blocs (Blockly) sur téléphone (commun/telephone.js ; contrat : specs/telephone/CONTRAT.md § 7).
// La réserve de blocs prendrait toute la largeur : sur téléphone elle se range dans un tiroir « ➕ Blocs ».
//   - toucher « ➕ Blocs » ouvre le tiroir (la réserve) ;
//   - toucher un bloc du tiroir le prend « en main » (✋ … ✖) et referme le tiroir ;
//   - toucher un endroit libre du programme l'y pose (toucher un bloc du programme l'accroche dessous) ;
//   - 🗑 jette le bloc touché, ＋ / − zooment le programme. Faire glisser reste possible (bonus).
// Hors téléphone, rien ne change (la barre est cachée, la réserve reste ouverte à gauche).
//
// Chaque atelier appelle, juste après Blockly.inject :
//   brancherBlocsTelephone(ws, scene, poser)   poser(modele) → le nouveau bloc (la copie posée par l'atelier)
// et, dans son écouteur « toucher un bloc de la réserve le pose » :
//   if (prendreEnMain(ws, modele)) return;      sur téléphone, le bloc est seulement pris en main
import { el } from './outils.js';
import { estTelephone, surEcran } from './telephone.js';

const ETATS = new WeakMap();

/** Sur téléphone : le bloc touché dans le tiroir est pris en main (on le posera au prochain toucher) */
export function prendreEnMain(ws, modele) {
  const s = ETATS.get(ws);
  if (!s || !estTelephone()) return false;
  s.enMain = modele;
  s.tiroir(false);
  s.majEnMain();
  return true;
}

export function brancherBlocsTelephone(ws, scene, poser) {
  const B = window.Blockly;
  const reserve = ws.getFlyout && ws.getFlyout();
  if (!B || !reserve || ETATS.has(ws)) return;
  const svgReserve = () => reserve.svgGroup_ || scene.querySelector('svg.blocklyFlyout');
  const s = { enMain: null, choisi: null, ouvert: false };
  ETATS.set(ws, s);
  if (getComputedStyle(scene).position === 'static') scene.style.position = 'relative';

  const btnTiroir = el('button', { type: 'button', class: 'tel-blocs-tiroir', 'data-tel': 'tiroir-bouton', 'aria-expanded': 'false', 'aria-label': 'Blocs : ouvrir la réserve', onclick: () => s.tiroir(!s.ouvert) }, '➕ Blocs');
  const nom = el('span', { class: 'tel-en-main-nom' });
  const enMain = el('span', { class: 'tel-en-main', 'data-tel': 'en-main', hidden: true }, '✋ ', nom,
    el('button', { type: 'button', 'data-tel': 'en-main-annuler', 'aria-label': 'Reposer ce bloc', onclick: () => { s.enMain = null; s.majEnMain(); } }, '✖'));
  const btnJeter = el('button', { type: 'button', 'data-tel': 'supprimer', 'aria-label': 'Jeter le bloc touché', onclick: () => {
    const b = s.choisi;
    if (b && !b.isDisposed() && b.workspace === ws && b.isDeletable()) { b.checkAndDelete(); s.choisi = null; }
  } }, '🗑');
  const btnPlus = el('button', { type: 'button', 'data-tel': 'zoom-plus', 'aria-label': 'Zoomer : blocs plus gros', onclick: () => ws.zoomCenter(1) }, '＋');
  const btnMoins = el('button', { type: 'button', 'data-tel': 'zoom-moins', 'aria-label': 'Dézoomer : blocs plus petits', onclick: () => ws.zoomCenter(-1) }, '−');
  const barre = el('div', { class: 'tel-blocs-barre tel-ui' }, btnTiroir, enMain, btnJeter, btnPlus, btnMoins);
  scene.append(barre);

  s.majEnMain = () => {
    enMain.hidden = !s.enMain;
    for (const x of [btnJeter, btnPlus, btnMoins]) x.hidden = !!s.enMain; // une seule rangée : le programme reste libre à toucher
    nom.textContent = s.enMain ? String(s.enMain.toString()).slice(0, 14) : '';
  };
  // Sur téléphone, la poubelle grise de Blockly est cachée (une seule poubelle : 🗑) : elle ne doit plus avaler un bloc lâché dans son coin
  const poubelle = ws.trashcan;
  if (poubelle && poubelle.getClientRect) {
    const rect = poubelle.getClientRect.bind(poubelle);
    poubelle.getClientRect = () => (estTelephone() ? null : rect());
  }
  // Tiroir fermé : la réserve ne compte plus dans la place de Blockly (le programme prend toute la largeur)
  const largeurReserve = reserve.getWidth.bind(reserve), hauteurReserve = reserve.getHeight.bind(reserve);
  reserve.getWidth = () => (estTelephone() && !s.ouvert ? 0 : largeurReserve());
  reserve.getHeight = () => (estTelephone() && !s.ouvert ? 0 : hauteurReserve());
  s.tiroir = (oui) => {
    s.ouvert = !!oui && estTelephone();
    btnTiroir.setAttribute('aria-expanded', String(s.ouvert));
    // (caché par la feuille de style, pas par Blockly : un bloc de la réserve cachée par Blockly serait détruit)
    scene.classList.toggle('tel-tiroir-ferme', estTelephone() && !s.ouvert);
    try { B.svgResize(ws); } catch { /* espace pas encore dessiné */ }
  };
  const appliquer = (tel) => {
    const r = svgReserve();
    if (r) { if (tel) r.dataset.tel = 'tiroir'; else delete r.dataset.tel; }
    s.enMain = null; s.majEnMain();
    if (tel) s.tiroir(false); else { s.ouvert = false; btnTiroir.setAttribute('aria-expanded', 'false'); scene.classList.remove('tel-tiroir-ferme'); try { B.svgResize(ws); } catch { /* rien */ } }
  };
  surEcran((tel) => appliquer(tel));
  appliquer(estTelephone());
  // Un atelier peut avoir deux espaces (ex. « Fabriquer » et « Sortir ») : seul celui qui est à l'écran porte les noms du contrat
  const noms = [[btnTiroir, 'tiroir-bouton'], [enMain, 'en-main'], [btnJeter, 'supprimer'], [btnPlus, 'zoom-plus'], [btnMoins, 'zoom-moins']];
  setInterval(() => { const vu = !!scene.getClientRects().length; for (const [e, v] of noms) if (vu) e.dataset.tel = v; else delete e.dataset.tel; }, 300);

  // Où l'enfant a touché (pour poser le bloc à cet endroit)
  let point = null;
  scene.addEventListener('pointerdown', (e) => { point = { x: e.clientX, y: e.clientY }; }, true);
  ws.addChangeListener((e) => {
    if (e.type === B.Events.SELECTED) s.choisi = e.newElementId ? ws.getBlockById(e.newElementId) : null;
    if (!s.enMain || !estTelephone()) return;
    // toucher le fond du programme (CLICK), ou un bloc du programme (SELECTED : un toucher sur un menu du bloc ne donne pas de CLICK)
    const surBloc = e.type === B.Events.SELECTED && !!e.newElementId;
    if (!surBloc && !(e.type === B.Events.CLICK && (e.targetType === 'workspace' || e.targetType === 'block'))) return;
    const modele = s.enMain;
    s.enMain = null; s.majEnMain();
    if (modele.isDisposed && modele.isDisposed()) return;
    const ici = point;
    setTimeout(() => {
      const nouveau = poser(modele);
      if (!nouveau || nouveau.isDisposed() || nouveau.getParent() || !ici || surBloc || e.targetType !== 'workspace') return;
      // posé seul : à l'endroit touché
      const xy = B.utils.svgMath.screenToWsCoordinates(ws, new B.utils.Coordinate(ici.x, ici.y));
      nouveau.moveTo(xy);
    }, 0);
  });
}
