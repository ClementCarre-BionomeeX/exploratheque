// SPDX-License-Identifier: LGPL-3.0-or-later
// La « caméra » d'un grand plan de travail en SVG : on s'y promène et on zoome, au doigt comme à la souris.
// Partagée par le labo des circuits (rayons/robots/circuits/bac.js, option grand) et le labo de logique
// (rayons/robots/logique/plan.js).
//
//   glisser un doigt (ou la souris) sur le fond = déplacer la vue ; deux doigts = zoom (le point sous les doigts reste
//   sous les doigts) ; molette = zoom autour de la flèche (Ctrl + molette, le pincement du pavé tactile, va plus vite).
//
// creerCamera(svg, o) → camera
//   o.bornes()        [x, y, w, h] : le plan de travail (la vue ne s'en éloigne pas) ; absent = plan sans bord
//   o.kMin, o.kMax()  zoom permis, en unités SVG par pixel d'écran (k petit = on s'approche) ; par défaut 0,3 et 4
//   o.contenu()       [x, y, w, h] de ce qu'il y a à voir (pour « Tout voir ») ; null = rien
//   o.depart()        [x, y, w, h] à montrer au départ (par défaut : tout voir)
//   o.glisser(debut)  appelé quand un doigt part en glissé (au-delà de o.seuil, 8 px) ; debut = { e, cible, x0, y0, svg0, shift }.
//                     Renvoie { bouger(e, svg), finir(e, annule) } pour prendre la main (déplacer une pièce, tirer un fil…),
//                     ou null : alors le glissé déplace la vue.
//   o.toucher(e, debut) appelé au relâché d'un toucher sans glissé (facultatif ; sinon on laisse passer le « click »)
//   o.pince()         appelé quand un deuxième doigt arrive (pour annuler un geste en cours)
// camera : { x, y, k, zoomer(f, cx, cy), voir(rect), toutVoir(), versSvg(cx, cy), versEcran(x, y), borner(),
//            boutons({ cible, agrandir }) → <div> (＋ − 🔍 Tout voir ⛶ Plein écran), aGlisse, detruire() }
// Après un glissé, le « click » qui suit est avalé (sinon il poserait une pièce).
import { el } from './outils.js';

export function creerCamera(S, o = {}) {
  const cam = { x: 0, y: 0, k: 1, pret: false, aGlisse: false };
  const seuil = o.seuil || 8;
  const kMin = o.kMin ?? 0.3;
  const kMax = () => (o.kMax ? o.kMax() : 4);
  S.setAttribute('preserveAspectRatio', 'xMinYMin meet');
  const taille = () => [S.clientWidth || 1, S.clientHeight || 1];
  const kPour = ([, , w, h]) => { const [cw, ch] = taille(); return Math.max(w / cw, h / ch); };
  function borner() {
    const [cw, ch] = taille();
    cam.k = Math.min(kMax(), Math.max(kMin, cam.k));
    const w = cw * cam.k, h = ch * cam.k;
    if (o.bornes) { // le centre de la vue reste sur le plan de travail
      const [bx, by, bw, bh] = o.bornes();
      cam.x = Math.min(bx + bw - w / 2, Math.max(bx - w / 2, cam.x));
      cam.y = Math.min(by + bh - h / 2, Math.max(by - h / 2, cam.y));
    }
    S.setAttribute('viewBox', `${cam.x} ${cam.y} ${w} ${h}`);
  }
  function voir(r) {
    const [cw, ch] = taille();
    cam.k = Math.min(kMax(), Math.max(kMin, kPour(r)));
    cam.x = r[0] + r[2] / 2 - cw * cam.k / 2; cam.y = r[1] + r[3] / 2 - ch * cam.k / 2;
    borner();
  }
  const versSvg = (cx, cy) => { const m = S.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); return [p.x, p.y]; };
  const versEcran = (x, y) => { const m = S.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y]; };
  function zoomer(f, cx, cy) { // f > 1 : on s'approche ; (cx, cy) : le point de l'écran qui ne bouge pas
    if (cx === undefined) { const r = S.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const [sx, sy] = versSvg(cx, cy), k = cam.k;
    cam.k = Math.min(kMax(), Math.max(kMin, k / f));
    cam.x = sx - (sx - cam.x) * cam.k / k; cam.y = sy - (sy - cam.y) * cam.k / k;
    borner();
  }
  function toutVoir() {
    const r = o.contenu ? o.contenu() : null;
    if (r) voir(r); else if (o.bornes) voir(o.bornes());
  }
  const observateur = new ResizeObserver(() => {
    if (!S.clientWidth) return;
    if (!cam.pret) { cam.pret = true; if (o.depart) voir(o.depart()); else toutVoir(); return; }
    borner();
  });
  observateur.observe(S);

  // ---------- les gestes ----------
  const doigts = new Map();
  let geste = null;
  S.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // un doigt « principal » qui se pose = aucun autre doigt sur l'écran : on oublie un doigt dont le relâché s'est
    // perdu (sinon le geste suivant serait pris pour un pincement à deux doigts, et plus rien ne glisse)
    if (e.isPrimary) doigts.clear();
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (doigts.size === 1) {
      cam.aGlisse = false;
      geste = { type: 'peut-etre', id: e.pointerId, e, cible: e.target, x0: e.clientX, y0: e.clientY, cam0: { x: cam.x, y: cam.y, k: cam.k }, svg0: versSvg(e.clientX, e.clientY), shift: e.shiftKey };
    } else if (doigts.size === 2) {
      const [[ax, ay], [bx, by]] = [...doigts.values()];
      const m = [(ax + bx) / 2, (ay + by) / 2];
      if (geste && geste.main) geste.main.finir(e, true);
      if (o.pince) o.pince();
      cam.aGlisse = true;
      geste = { type: 'pince', d0: Math.hypot(bx - ax, by - ay) || 1, m0: m, cam0: { x: cam.x, y: cam.y, k: cam.k }, s0: versSvg(...m) };
    }
  });
  S.addEventListener('pointermove', (e) => {
    if (!doigts.has(e.pointerId)) return;
    doigts.set(e.pointerId, [e.clientX, e.clientY]);
    if (!geste) return;
    if (geste.type === 'pince' && doigts.size >= 2) {
      const [[ax, ay], [bx, by]] = [...doigts.values()];
      const m = [(ax + bx) / 2, (ay + by) / 2], d = Math.hypot(bx - ax, by - ay) || 1;
      const { cam0, s0, m0 } = geste;
      cam.k = Math.min(kMax(), Math.max(kMin, cam0.k * geste.d0 / d));
      const px = (s0[0] - cam0.x) / cam0.k + (m[0] - m0[0]), py = (s0[1] - cam0.y) / cam0.k + (m[1] - m0[1]);
      cam.x = s0[0] - px * cam.k; cam.y = s0[1] - py * cam.k;
      borner();
      return;
    }
    if (e.pointerId !== geste.id) return;
    const dx = e.clientX - geste.x0, dy = e.clientY - geste.y0;
    if (geste.type === 'peut-etre') {
      if (Math.hypot(dx, dy) < seuil) return;
      cam.aGlisse = true;
      try { S.setPointerCapture(e.pointerId); } catch (x) { /* déjà relâché */ }
      const main = o.glisser ? o.glisser(geste) : null;
      if (main) { geste.type = 'main'; geste.main = main; } else geste.type = 'vue';
    }
    if (geste.type === 'vue') { cam.x = geste.cam0.x - dx * cam.k; cam.y = geste.cam0.y - dy * cam.k; borner(); }
    else if (geste.type === 'main') geste.main.bouger(e, versSvg(e.clientX, e.clientY));
  });
  const fin = (e) => {
    if (!doigts.has(e.pointerId)) return;
    doigts.delete(e.pointerId);
    if (!geste) return;
    if (geste.type === 'pince') { if (!doigts.size) geste = null; return; }
    if (e.pointerId !== geste.id) return;
    const annule = e.type === 'pointercancel';
    if (geste.type === 'main') geste.main.finir(e, annule);
    else if (geste.type === 'peut-etre' && !annule && o.toucher) o.toucher(e, geste);
    geste = null;
  };
  S.addEventListener('pointerup', fin);
  S.addEventListener('pointercancel', fin);
  // après un glissé, le « clic » qui suit ne fait rien
  S.addEventListener('click', (e) => { if (cam.aGlisse) { e.stopPropagation(); e.preventDefault(); cam.aGlisse = false; } }, true);
  S.addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomer(Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
  }, { passive: false });

  // ---------- les boutons de la vue ----------
  let surPleinEcran = null;
  function boutons({ cible, agrandir, classe = 'camera-bac', classePlein = 'plein-ecran-bac' } = {}) {
    const b = {};
    const enPleinEcran = () => document.fullscreenElement === cible;
    function pleinEcran() {
      if (enPleinEcran()) { document.exitFullscreen(); return; }
      if (cible.requestFullscreen && document.fullscreenEnabled) cible.requestFullscreen().catch(() => agrandir && agrandir());
      else if (agrandir) agrandir();
    }
    const bouton = (nom, texte, aria, faire) => (b[nom] = el('button', { class: 'petit bouton-camera', 'data-camera': nom, title: aria, 'aria-label': aria, onclick: faire }, texte));
    const boite = el('div', { class: classe },
      bouton('plus', '＋', 'Zoomer (s\'approcher)', () => zoomer(1.4)),
      bouton('moins', '−', 'Dézoomer (voir plus loin)', () => zoomer(1 / 1.4)),
      bouton('tout', '🔍 Tout voir', 'Voir tout le montage', toutVoir),
      bouton('plein', '⛶ Plein écran', 'Plein écran', pleinEcran));
    surPleinEcran = () => { b.plein.textContent = enPleinEcran() ? '↙ Sortir du plein écran' : '⛶ Plein écran'; cible.classList.toggle(classePlein, enPleinEcran()); };
    document.addEventListener('fullscreenchange', surPleinEcran);
    return boite;
  }

  return Object.assign(cam, {
    zoomer, voir, toutVoir, versSvg, versEcran, borner, boutons,
    detruire() { observateur.disconnect(); if (surPleinEcran) document.removeEventListener('fullscreenchange', surPleinEcran); },
  });
}
