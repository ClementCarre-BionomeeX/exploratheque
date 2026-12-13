// SPDX-License-Identifier: LGPL-3.0-or-later
// L'éditeur de règles de l'atelier : des BLOCS comme dans Scratch (blocs-machines.js), posés dans le bloc 🤖 de la machine.
// Sert à annoncer une règle, à fabriquer une machine, à piéger papa. Pas de texte libre : des menus sur les blocs.
//   monterBriques(zone, monde, { regle, quandChange, titre, eviter }) → { element, pret, regle(), poser(r), texte(), f(), valide(), ws() }
import { el } from '../../../commun/outils.js';
import { propsPour, texteRegle, compiler, partDeOui, echantillon, versArbre, nettoyerArbre } from './briques.js';
import { chargerBlockly, creerEspace, poserRegle, lireRegle } from './blocs-machines.js';

/** Une règle de départ pour un monde : une seule condition, « le 1er … est … » */
export function regleDeDepart(monde) {
  const si = 0; const { i: pi } = propsPour(monde, si)[0];
  return { m: monde, a: { t: 'et', e: [{ t: 'l', l: [si, 0, pi, 0] }] } };
}

// Les espaces ouverts : on ferme ceux dont la zone a quitté la page (on remonte l'éditeur à chaque annonce)
const ouverts = new Set();
function fermerLesAnciens() {
  for (const ws of [...ouverts]) if (!ws.mb.div.isConnected) { ouverts.delete(ws); try { ws.mb.fermer(); } catch { /* déjà fermé */ } }
}

export function monterBriques(zone, monde, { regle = null, quandChange = null, titre = 'Ta règle, avec les blocs :', dire = null, eviter = null } = {}) {
  fermerLesAnciens();
  let r = versArbre(regle && regle.m === monde ? regle : regleDeDepart(monde));
  let detaches = 0;
  const blocs = el('div', { class: 'mb-blocs', 'data-monde': monde });
  const apercu = el('div', { class: 'br-apercu', 'aria-live': 'polite' });
  const racine = el('div', { class: 'br-editeur' }, titre ? el('div', { class: 'etiquette' }, titre) : '', blocs, apercu);
  zone.append(racine);
  let ws = null;

  const vide = () => !nettoyerArbre(r.a);
  function dessinerApercu() {
    apercu.className = `br-apercu${vide() ? ' attention' : ''}`;
    apercu.innerHTML = vide() ? '🤖 La machine est vide : pose au moins une condition dedans.'
      : `Ta règle se lit : « ${texteRegle(r)} »${detaches ? `<br><small>⚠ ${detaches > 1 ? `${detaches} blocs ne sont pas accrochés` : 'un bloc n\'est pas accroché'} à la machine 🤖 : ${detaches > 1 ? 'ils ne comptent' : 'il ne compte'} pas.</small>` : ''}`;
  }
  const lireBlocs = () => { if (!ws) return; const x = lireRegle(ws); r = x.regle; detaches = x.detaches; };
  const pret = chargerBlockly().then(() => {
    if (!blocs.isConnected) return null;
    ws = creerEspace(blocs, monde, {
      dire: dire || (() => {}), eviter,
      surChangement: () => { lireBlocs(); dessinerApercu(); if (quandChange) quandChange(JSON.parse(JSON.stringify(r))); },
    });
    ws.mb.div = blocs;
    ouverts.add(ws);
    poserRegle(ws, r);
    lireBlocs();
    dessinerApercu();
    return ws;
  });
  dessinerApercu();
  const copie = () => JSON.parse(JSON.stringify(r));
  return {
    element: racine,
    pret,
    ws: () => ws,
    regle: copie,
    poser(n) { if (n.m !== monde) return; r = versArbre(n); if (ws) { poserRegle(ws, r); lireBlocs(); } dessinerApercu(); },
    texte: () => texteRegle(r),
    f: () => compiler(r),
    valide: () => !vide(),
  };
}

/** Combien de OUI dit une règle (sur l'échantillon du monde) : pour aider à fabriquer une bonne machine */
export function partOui(regle) { return partDeOui(compiler(regle), echantillon(regle.m)); }
