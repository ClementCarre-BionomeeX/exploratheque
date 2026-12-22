// SPDX-License-Identifier: LGPL-3.0-or-later
// La palette d'un labo (circuits, logique) dans un tiroir, sur téléphone (commun/telephone.js ; contrat : specs/telephone/CONTRAT.md § 7).
//   un toucher ouvre le tiroir, un toucher choisit (le tiroir se referme, « ✋ … ✖ » dit ce que je tiens),
//   un toucher sur le plan de travail pose. Hors téléphone, rien ne change (la palette reste ouverte, sans bouton).
//
// tiroirTelephone({
//   palette,            l'élément de la palette (ses <button> sont les pièces / les outils)
//   nom: 'Outils',      le nom du bouton du tiroir
//   plan,               le plan de travail (il porte data-tel="plan" et data-pieces sur téléphone)
//   compter(),          le nombre de pièces posées
//   retenir: true,      le toucher sur la palette ne fait que « prendre en main » (l'appli ne pose rien tout de suite)
//   poser(bouton, x, y) pose ce qu'on tient au point (x, y) de l'écran ; renvoie vrai si une pièce a été posée
//   annuler(),          (facultatif) ce que fait « ✖ » en plus de vider la main
// })
import { el } from './outils.js';
import { estTelephone, surEcran } from './telephone.js';

export function tiroirTelephone({ palette, nom, plan, compter, retenir = false, poser, annuler = () => {} }) {
  if (typeof document === 'undefined' || !palette || !plan) return null; // (moteur testé sans navigateur)
  const s = { ouvert: false, enMain: null };
  const btn = el('button', { type: 'button', class: 'tel-tiroir-bouton', 'aria-expanded': 'false', 'aria-label': `${nom} : ouvrir le tiroir`, onclick: () => tiroir(!s.ouvert) }, `🧰 ${nom}`);
  const libelle = el('span', { class: 'tel-en-main-nom' });
  const enMain = el('span', { class: 'tel-en-main', hidden: true }, '✋ ', libelle,
    el('button', { type: 'button', 'aria-label': 'Ne plus rien tenir', onclick: () => { tenir(null); annuler(); } }, '✖'));
  const barre = el('div', { class: 'tel-tiroir-barre tel-ui' }, btn, enMain);
  palette.before(barre);
  if (getComputedStyle(palette.parentElement).position === 'static') palette.parentElement.style.position = 'relative';

  function tiroir(oui) {
    s.ouvert = !!oui && estTelephone();
    btn.setAttribute('aria-expanded', String(s.ouvert));
    palette.classList.toggle('tel-palette-fermee', estTelephone() && !s.ouvert);
    palette.classList.toggle('tel-palette-ouverte', s.ouvert);
  }
  function tenir(b) {
    s.enMain = b;
    enMain.hidden = !b;
    libelle.textContent = b ? b.textContent.trim().slice(0, 22) : '';
  }
  const majPieces = () => { if (estTelephone()) plan.dataset.pieces = String(compter()); };
  function appliquer(tel) {
    for (const [e, v] of [[btn, 'tiroir-bouton'], [palette, 'tiroir'], [plan, 'plan'], [enMain, 'en-main'], [enMain.lastChild, 'en-main-annuler']]) {
      if (tel) e.dataset.tel = v; else delete e.dataset.tel;
    }
    if (!tel) { delete plan.dataset.pieces; palette.classList.remove('tel-palette-fermee', 'tel-palette-ouverte'); tenir(null); } else { tiroir(false); majPieces(); }
  }
  surEcran(appliquer);
  appliquer(estTelephone());

  // Choisir dans la palette : le tiroir se referme, la pièce est « en main »
  palette.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !estTelephone() || !palette.contains(b)) return;
    if (retenir) { e.stopImmediatePropagation(); e.preventDefault(); }
    tenir(b);
    tiroir(false);
  }, true);
  // Poser : un toucher (sans glisser) sur le plan
  let depart = null;
  plan.addEventListener('pointerdown', (e) => { depart = { x: e.clientX, y: e.clientY, n: compter() }; }, true);
  plan.addEventListener('pointerup', (e) => {
    const d = depart; depart = null;
    setTimeout(majPieces, 60);
    if (!d || !s.enMain || !estTelephone() || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    const b = s.enMain, x = e.clientX, y = e.clientY;
    setTimeout(() => {
      if (compter() === d.n) poser(b, x, y); // (l'appli n'a rien posé elle-même à cet endroit)
      if (retenir) tenir(null);
      majPieces();
    }, 30);
  }, true);
  setInterval(majPieces, 500);
  return { tiroir, tenir };
}
