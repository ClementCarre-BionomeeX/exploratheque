// SPDX-License-Identifier: LGPL-3.0-or-later
// La frise d'une histoire : des cases (les étapes du schéma narratif) où l'on glisse des cartes-histoire.
// Glisser au doigt ou à la souris, ou toucher une carte puis une case. Utilisée par « Le chemin d'une histoire ».
import { el } from '../../../commun/outils.js';

export const ETAPES = [
  { id: 'si', nom: 'Situation initiale', debut: 'Il était une fois…', couleur: '#3a8fd0' },
  { id: 'ep', nom: 'Élément perturbateur', debut: 'Un jour… / Tout à coup…', couleur: '#d07a00' },
  { id: 'pe', nom: 'Péripéties', debut: 'Alors…', couleur: '#c2477f' },
  { id: 'er', nom: 'Élément de résolution', debut: 'Heureusement…', couleur: '#7d4fb3' },
  { id: 'sf', nom: 'Situation finale', debut: 'Finalement…', couleur: '#2e8b57' },
];

// L'histoire de Tom et du cerf-volant. Dans les textes : _imparfait_, *passé simple*, ^présent^ (pour colorier les verbes).
export const HISTOIRE_TOM = [
  { id: 'si', etape: 'si', texte: 'Il était une fois un garçon, Tom, qui _vivait_ au bord d\'une falaise pleine de vent. Chaque jour, il _faisait_ voler son cerf-volant rouge.' },
  { id: 'ep', etape: 'ep', texte: 'Un jour, une bourrasque *arracha* la ficelle : le cerf-volant *s\'envola* et *se coinça* tout en haut du vieux phare.' },
  { id: 'pe', etape: 'pe', texte: 'Alors Tom *grimpa* l\'escalier du phare, marche après marche. Mais en haut, la porte _était_ fermée à clé.' },
  { id: 'er', etape: 'er', texte: 'Heureusement, Tom *eut* une idée : il *siffla* sa chienne Biscotte, qui *se faufila* par la petite lucarne et *rapporta* le cerf-volant.' },
  { id: 'sf', etape: 'sf', texte: 'Finalement, Tom *attacha* une ficelle toute neuve. Depuis ce jour, Biscotte ^court^ toujours à côté du cerf-volant.' },
];
export const PERIPETIES_EN_PLUS = [
  { id: 'pe2', etape: 'pe', texte: 'Tom *redescendit* chercher le gardien du phare. Mais le gardien _était_ parti pêcher au large.' },
  { id: 'pe3', etape: 'pe', texte: 'Le vent *redoubla* : le cerf-volant *commença* à se déchirer. Il fallait faire vite !' },
];

/** Texte d'une carte : sans marques, ou avec les verbes coloriés */
export function texteCarte(t, verbes = false) {
  if (!verbes) return t.replace(/[_*^]/g, '');
  return t.replace(/_([^_]+)_/g, '<b class="hs-v-imp">$1</b>').replace(/\*([^*]+)\*/g, '<b class="hs-v-ps">$1</b>').replace(/\^([^^]+)\^/g, '<b class="hs-v-pr">$1</b>');
}

/**
 * Crée une frise. options : cartes (liste), cases (ids d'étapes, avec répétitions possibles pour les péripéties),
 * placees (tableau d'ids de cartes ou null), verbes, tension, surChange(ordre).
 */
export function creerFrise({ cartes, cases, placees = null, verbes = false, tension = false, surChange = () => {} }) {
  const racine = el('div', { class: 'hs-frise-app' });
  const etat = { cartes, cases, ordre: placees ? placees.slice() : cases.map(() => null), choisie: null, verbes, tension };
  const zoneTension = el('div', { class: 'hs-tension' });
  const rangee = el('div', { class: 'hs-frise' });
  const reserve = el('div', { class: 'hs-reserve-cartes' });
  racine.append(zoneTension, rangee, reserve);

  const carteDe = (id) => etat.cartes.find((c) => c.id === id);
  function poser(idCarte, iCase) {
    const avant = etat.ordre.indexOf(idCarte);
    if (iCase === null) { if (avant >= 0) etat.ordre[avant] = null; }
    else {
      const occupant = etat.ordre[iCase];
      if (avant >= 0) etat.ordre[avant] = occupant; // échange
      etat.ordre[iCase] = idCarte;
    }
    etat.choisie = null;
    dessiner();
    surChange(etat.ordre.slice());
  }

  function vignette(c) {
    const n = el('div', { class: `hs-carte-histoire${etat.choisie === c.id ? ' choisie' : ''}`, 'data-carte': c.id, tabindex: '0', role: 'button', html: texteCarte(c.texte, etat.verbes) });
    n.addEventListener('pointerdown', (e) => glisser(e, c.id, n));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { etat.choisie = etat.choisie === c.id ? null : c.id; dessiner(); } });
    return n;
  }

  function dessiner() {
    rangee.replaceChildren(...etat.cases.map((idEtape, i) => {
      const et = ETAPES.find((x) => x.id === idEtape);
      const id = etat.ordre[i];
      return el('div', { class: `hs-case${id ? ' pleine' : ''}`, 'data-case': i, style: { '--c': et.couleur },
        onclick: (e) => { if (etat.choisie && !e.target.closest('.hs-carte-histoire')) poser(etat.choisie, i); } },
      el('div', { class: 'hs-case-nom' }, `${i + 1}. ${et.nom}`), el('div', { class: 'hs-case-debut' }, et.debut),
      id ? vignette(carteDe(id)) : el('div', { class: 'hs-case-vide' }, etat.choisie ? 'Touche ici pour poser la carte' : 'Glisse une carte ici'));
    }));
    const libres = etat.cartes.filter((c) => !etat.ordre.includes(c.id));
    reserve.replaceChildren(...libres.map(vignette));
    reserve.classList.toggle('cache', !libres.length);
    dessinerTension();
  }

  function dessinerTension() {
    zoneTension.classList.toggle('cache', !etat.tension);
    if (!etat.tension) return;
    // hauteur de la tension : calme au début, monte à chaque péripétie, au plus haut juste avant la résolution, calme à la fin
    let nPe = 0;
    const totalPe = etat.cases.filter((x) => x === 'pe').length;
    const v = etat.cases.map((x) => (x === 'si' ? 1 : x === 'ep' ? 3 : x === 'pe' ? 3 + (++nPe) * (4 / totalPe) : x === 'er' ? 8 : 1.5));
    const n = v.length, W = 100 * n, H = 70;
    const pts = v.map((y, i) => [50 + i * 100, H - 6 - y * 7]);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
    const sommet = pts[v.indexOf(Math.max(...v))];
    zoneTension.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="hs-courbe"><path d="${d}" fill="none" stroke="#c2477f" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#c2477f"/>`).join('')}</svg><div class="hs-sommet" style="left:${(sommet[0] / W) * 100}%">⛰️ point culminant</div>`;
  }

  // ---------- Glisser ----------
  function glisser(e, idCarte, noeud) {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY;
    let fantome = null;
    const bouger = (ev) => {
      if (!fantome && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      if (!fantome) {
        const r = noeud.getBoundingClientRect();
        fantome = noeud.cloneNode(true);
        fantome.classList.add('hs-fantome');
        Object.assign(fantome.style, { width: `${r.width}px`, left: `${r.left}px`, top: `${r.top}px` });
        fantome.dataset.dx = x0 - r.left; fantome.dataset.dy = y0 - r.top;
        document.body.append(fantome);
        noeud.classList.add('hs-soulevee');
      }
      fantome.style.left = `${ev.clientX - fantome.dataset.dx}px`;
      fantome.style.top = `${ev.clientY - fantome.dataset.dy}px`;
      for (const c of rangee.children) c.classList.toggle('survol', c === caseSous(ev));
    };
    const caseSous = (ev) => { const sous = document.elementsFromPoint(ev.clientX, ev.clientY); return sous.map((s) => s.closest && s.closest('.hs-case')).find(Boolean) || null; };
    const lacher = (ev) => {
      window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher);
      if (!fantome) { etat.choisie = etat.choisie === idCarte ? null : idCarte; dessiner(); return; } // simple toucher : choisir
      fantome.remove();
      const c = caseSous(ev);
      const surReserve = document.elementsFromPoint(ev.clientX, ev.clientY).some((s) => s === reserve || reserve.contains(s));
      if (c) poser(idCarte, Number(c.dataset.case));
      else if (surReserve) poser(idCarte, null);
      else dessiner();
    };
    window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', lacher); window.addEventListener('pointercancel', lacher);
  }

  dessiner();
  return {
    racine,
    ordre: () => etat.ordre.slice(),
    poser,
    regler(o) { Object.assign(etat, o); if (o.cases && !o.ordre) etat.ordre = etat.cases.map((_, i) => etat.ordre[i] ?? null); dessiner(); },
    texte() { return etat.ordre.filter(Boolean).map((id) => texteCarte(carteDe(id).texte)).join(' '); },
  };
}
