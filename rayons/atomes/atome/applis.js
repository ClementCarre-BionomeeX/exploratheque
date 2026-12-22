// SPDX-License-Identifier: LGPL-3.0-or-later
// Les applis du livre « C'est quoi, un atome ? » :
//   zoom(app, livre)          du grain de sable au noyau, ×10 à chaque pas (tailles des sources)
//   combien(app, livre)       combien d'atomes côte à côte dans un grain, un cheveu…
//   visite(app, livre)        un atome de carbone dessiné : toucher une particule pour savoir ce que c'est
//   balance(app, livre)       un proton contre des électrons sur une balance (1 836)
//   frise(app, livre)         qui a trouvé quoi (1897, 1911, 1920, 1932)
//   constructeur(app, livre)  ajouter des protons, des neutrons, des électrons : quel élément, neutre ou pas
//   couchesAppli(app, livre)  les électrons rangés en couches (2, 8, 8…) et le petit tableau des 20 premiers
//   vallee(app, livre)        combien de neutrons ? un point par noyau stable (protons → neutrons), la ligne « autant »
//   hypothese(app, livre)     un élément tiré au sort : ton hypothèse d'abord (règle + nombre), puis la réponse sur le graphique
//   mainsJeu(app, livre)      le jeu « qui se tient la main » : partager les électrons du dehors
import { el, nombre } from '../../../commun/outils.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { chargerElements, adresseFiche } from '../atomes.js';
import * as C from './calculs.js';
import { F, V, src } from './faits.js';
import { dessinAtome as dessinModeleScience } from '../../science/modeles/dessins.js';
import CREDITS from './images/credits.js';
import { aideLecture } from '../../graphiques/lecture.js';

const ELEMENTS = await chargerElements();
export const E = (z) => ELEMENTS[z - 1];

const NS = 'http://www.w3.org/2000/svg';
/** Élément SVG : s('circle', {cx, cy, r}) ; texte: '…' pour un <text> */
export function s(nom, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'texte') n.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}

/** L'appli de droite : un titre et un corps qu'on remplit à chaque page */
export function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-sci atm-corps' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() { clearInterval(this.minuteur); clearTimeout(this.attente); cancelAnimationFrame(this.anim); corps.replaceChildren(); },
  };
}

/** Une photo du livre, avec son crédit sous l'image (le zoom d'image le reprend) */
export function figure(id, legende) {
  const c = CREDITS[id];
  return el('figure', { class: 'figure-sci atm-figure' },
    el('img', { src: `rayons/atomes/atome/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Image : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}

const phrase = (html, classe = 'atm-phrase') => el('p', { class: classe, html });
const voyelle = (nom) => /^[aeiouyhéè]/i.test(nom);
/** « du carbone », « de l'oxygène » */
export const du = (nom) => (voyelle(nom) ? `de l'${nom}` : `du ${nom}`);
/** « le carbone », « l'oxygène » */
export const le = (nom) => (voyelle(nom) ? `l'${nom}` : `le ${nom}`);

// ====================================================================
//  Le zoom : du grain de sable au noyau
// ====================================================================
const COTE = 400; // taille du dessin en pixels
const VOIT = {
  '-2': 'Des grains de sable. Le trait sombre en travers : un cheveu posé dessus.',
  '-3': 'Un seul grain de sable. Le cheveu est bien plus fin que lui.',
  '-4': 'Le cheveu, tout large. Sur lui, de tout petits grains verts : des bactéries.',
  '-5': 'Des bactéries posées sur le cheveu.',
  '-6': 'Une bactérie, toute grande. Dedans, un fil qui serpente : son ADN.',
  '-7': 'Le fil d\'ADN, dans la bactérie.',
  '-8': 'L\'ADN : deux fils enroulés l\'un autour de l\'autre, comme une échelle tordue.',
  '-9': 'Les fils de l\'ADN sont faits de perles : ce sont des atomes !',
  '-10': 'Un seul atome remplit la fenêtre. On voit son nuage d\'électrons. Le noyau est au centre… encore invisible.',
  '-11': 'On est dans le nuage d\'électrons. Toujours pas de noyau en vue.',
  '-12': 'Encore du nuage, presque vide. Le noyau est là, au centre, mais trop petit.',
  '-13': 'Un petit point au centre : le noyau !',
  '-14': 'Le noyau de l\'atome. Tout l\'atome est des dizaines de milliers de fois plus grand que lui.',
};
// grains de sable autour (centre x, y en mm, rayon en mm) : tous entre 0,0625 et 2 mm de large
const GRAINS = [[0.25, 0.05, 0.5], [-1.6, -1.9, 0.7], [1.9, -1.7, 0.45], [-2.4, 1.7, 0.6], [2.2, 2.1, 0.8], [-0.3, 3.4, 0.35], [3.6, 0.2, 0.3], [-3.5, -0.4, 0.4], [0.9, -3.4, 0.5], [-1.4, 0.3, 0.25]];
// bactéries sur le cheveu (centre x, y en µm, angle) : 2 µm de long, 0,7 µm de large
const BACTERIES = [[0, 0, 0], [-2.6, 2.2, 25], [3, -1.8, -20], [3.4, 2.6, 60], [-3.2, -2.4, 80], [0.4, -3.4, 10], [-4, 0.2, -35], [1.2, 3.6, 15]];
const COULEURS_ATOMES = ['#5a5a5a', '#d33c3c', '#3a6fd8', '#e08a1e', '#ffffff'];

function blob(cx, cy, r, graine) {
  // un grain un peu cabossé
  let d = '';
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * 2 * Math.PI, rr = r * (0.86 + 0.14 * Math.sin(graine * 3.1 + i * 2.3));
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
  }
  return d + 'Z';
}

export function zoom(app, livre) {
  app.vider(); app.titre('Le grand zoom : du grain de sable au noyau');
  const etat = { k: C.ZOOM_MIN, cible: C.ZOOM_MIN, plusLoin: C.ZOOM_MIN };
  const S = s('svg', { class: 'atm-zoom', viewBox: `0 0 ${COTE} ${COTE}`, role: 'img', 'aria-label': 'la fenêtre du zoom' });
  const defs = s('defs', {},
    s('clipPath', { id: 'atm-cadre' }, s('rect', { x: 0, y: 0, width: COTE, height: COTE })),
    s('radialGradient', { id: 'atm-nuage' }, s('stop', { offset: '0%', 'stop-color': '#9ec7f2', 'stop-opacity': '.95' }), s('stop', { offset: '70%', 'stop-color': '#cfe3f7', 'stop-opacity': '.7' }), s('stop', { offset: '100%', 'stop-color': '#eef5fc', 'stop-opacity': '0' })));
  const couche = s('g', { 'clip-path': 'url(#atm-cadre)' });
  const regle = s('g', { class: 'atm-regle' });
  S.append(defs, couche, regle);
  const largeur = el('div', { class: 'atm-largeur' });
  const voit = el('p', { class: 'atm-voit', 'aria-live': 'polite' });
  const curseur = el('input', { type: 'range', min: 0, max: C.ZOOM_MIN - C.ZOOM_MAX, step: 0.1, value: 0, 'aria-label': 'zoom',
    oninput: (e) => { etat.cible = C.ZOOM_MIN - Number(e.target.value); etat.k = etat.cible; dessiner(); } });
  const plus = el('button', { class: 'principal', onclick: () => aller(Math.round(etat.cible) - 1) }, '🔍 Zoomer ×10');
  const moins = el('button', { onclick: () => aller(Math.round(etat.cible) + 1) }, '↩ Reculer ×10');
  const verrou = el('p', { class: 'etiquette cache' }, '🔒 Fais d\'abord ton hypothèse, à gauche : le zoom s\'ouvre ensuite.');
  app.corps.append(largeur, el('div', { class: 'atm-zoom-boite' }, S), voit, el('div', { class: 'rangee atm-zoom-boutons' }, moins, curseur, plus), verrou,
    phrase('Les tailles sont vraies (d\'après les sources), mais tout est posé l\'un sur l\'autre pour le voyage : un cheveu sur un grain de sable, une bactérie sur le cheveu… C\'est un dessin.', 'etiquette'));

  function aller(k) {
    etat.cible = Math.max(C.ZOOM_MAX, Math.min(C.ZOOM_MIN, k));
    cancelAnimationFrame(app.anim);
    const pas = () => {
      const d = etat.cible - etat.k;
      if (Math.abs(d) < 0.02) { etat.k = etat.cible; dessiner(); return; }
      etat.k += d * 0.25; dessiner(); app.anim = requestAnimationFrame(pas);
    };
    pas();
  }
  app.zoomAller = aller;
  app.zoomEtat = etat;
  /** Ferme le zoom tant que l'hypothèse de la page n'est pas faite (sinon on compte les zooms au lieu de prévoir) */
  app.zoomFermer = (oui) => { etat.ferme = oui; verrou.classList.toggle('cache', !oui); dessiner(); };

  function dessiner() {
    const W = 10 ** etat.k, px = COTE / W; // pixels par mètre
    const X = (x) => COTE / 2 + x * px, Y = (y) => COTE / 2 + y * px;
    const L = (m) => m * px;
    couche.replaceChildren(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#f4efe4' }));
    const remplit = (cx, cy, r) => Math.hypot(cx, cy) + W * 0.75 < r; // le disque couvre toute la fenêtre
    // 1. le sable (mm)
    for (const [i, [gx, gy, gr]] of GRAINS.entries()) {
      const cx = gx * 1e-3, cy = gy * 1e-3, r = gr * 1e-3;
      if (remplit(cx, cy, r * 0.86)) couche.append(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#dcb872' }));
      else if (L(r) > 0.3 && L(r) < 1e5 && Math.abs(X(cx) - COTE / 2) < COTE + L(r) && Math.abs(Y(cy) - COTE / 2) < COTE + L(r)) {
        couche.append(s('path', { d: blob(X(cx), Y(cy), L(r), i + 1), fill: i ? '#cfae73' : '#dcb872', stroke: '#a8854a', 'stroke-width': 1.5 }));
      }
    }
    // 2. le cheveu (80 µm de large), couché à l'horizontale
    const demi = C.CHOSES[1].dessin / 2;
    if (W * 0.75 < demi) couche.append(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#6b4a30' }));
    else if (L(demi) > 0.2) {
      couche.append(s('rect', { x: -10, y: Y(-demi), width: COTE + 20, height: Math.max(1, L(2 * demi)), fill: '#6b4a30' }));
      if (L(demi) > 30) for (let k = -6; k <= 6; k++) couche.append(s('path', { d: `M${X(k * 30e-6)},${Y(-demi)} q ${L(8e-6)},${L(demi)} 0,${L(2 * demi)}`, fill: 'none', stroke: '#583b25', 'stroke-width': 1.2 })); // les écailles du cheveu
    }
    // 3. les bactéries (µm)
    for (const [i, [bx, by, ang]] of BACTERIES.entries()) {
      const lg = C.CHOSES[2].dessin, la = 0.7e-6, cx = bx * 1e-6, cy = by * 1e-6;
      if (i === 0 && W * 0.75 < la / 2) { couche.append(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#a8d5ae' })); continue; }
      if (L(lg) < 0.6 || L(lg) > 1e6) continue;
      couche.append(s('rect', { x: X(cx) - L(lg) / 2, y: Y(cy) - L(la) / 2, width: L(lg), height: L(la), rx: L(la) / 2, fill: '#a8d5ae', stroke: '#4f8f5c', 'stroke-width': L(lg) > 20 ? 2 : 0.6, transform: `rotate(${ang} ${X(cx)} ${Y(cy)})` }));
    }
    // 4. l'ADN dans la première bactérie : deux fils enroulés (largeur 2,4 nm, un tour tous les 3,4 nm pour le dessin)
    const A = C.CHOSES[3].dessin / 2, P = 3.4e-9, bout = 0.75e-6;
    const x0 = Math.max(-bout, -W * 0.6), x1 = Math.min(bout, W * 0.6);
    if (W < 3e-6 && W > 2e-10) {
      const ond = (x) => Math.sin(x / 0.11e-6) * 0.08e-6;
      if (L(A) < 0.8) { // de loin : un seul trait qui serpente
        let d = ''; for (let x = x0; x <= x1; x += (x1 - x0) / 300) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)},${Y(ond(x)).toFixed(1)}`;
        couche.append(s('path', { d, fill: 'none', stroke: '#7a4fb3', 'stroke-width': 1.6 }));
      } else {
        const pas = Math.min(P / 24, (x1 - x0) / 400);
        const brin = (signe) => { let d = ''; for (let x = x0; x <= x1; x += pas) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)},${Y(ond(x) + signe * A * Math.sin((2 * Math.PI * x) / P)).toFixed(1)}`; return d; };
        if (W > 4e-9) {
          for (let x = Math.ceil(x0 / (P / 10)) * (P / 10); x <= x1; x += P / 10) { const h = A * Math.sin((2 * Math.PI * x) / P); couche.append(s('line', { x1: X(x), x2: X(x), y1: Y(ond(x) + h), y2: Y(ond(x) - h), stroke: '#c9a4e8', 'stroke-width': Math.max(0.6, L(0.15e-9)) })); }
          couche.append(s('path', { d: brin(1), fill: 'none', stroke: '#7a4fb3', 'stroke-width': Math.max(1.2, L(0.3e-9)) }), s('path', { d: brin(-1), fill: 'none', stroke: '#5a3a93', 'stroke-width': Math.max(1.2, L(0.3e-9)) }));
        }
        // 5. les atomes : des perles de 100 pm, l'une contre l'autre le long des deux fils
        const ra = V.atome / 2;
        if (L(ra) > 0.7) {
          for (const signe of [1, -1]) {
            const yDe = (x) => ond(x) + signe * A * Math.sin((2 * Math.PI * x) / P);
            const perles = signe > 0 ? [[0, 0]] : [];
            for (const sens of [1, -1]) {
              let x = 0, prec = [0, yDe(0)], cumul = 0;
              const h = V.atome / 30, borne = Math.min(bout, W * 0.75);
              while (Math.abs(x) < borne) {
                x += sens * h; const y = yDe(x);
                cumul += Math.hypot(x - prec[0], y - prec[1]); prec = [x, y];
                if (cumul >= V.atome) { perles.push([x, y]); cumul = 0; }
              }
            }
            perles.forEach(([x, y], j) => {
              if (Math.abs(X(x) - COTE / 2) > COTE / 2 + L(ra) || Math.abs(Y(y) - COTE / 2) > COTE / 2 + L(ra)) return;
              const coul = COULEURS_ATOMES[(j * 7 + (signe > 0 ? 0 : 3)) % COULEURS_ATOMES.length];
              if (L(ra) > 30) couche.append(s('circle', { cx: X(x), cy: Y(y), r: L(ra), fill: 'url(#atm-nuage)' }));
              else couche.append(s('circle', { cx: X(x), cy: Y(y), r: L(ra), fill: coul, stroke: '#333', 'stroke-width': 0.5, opacity: 0.92 }));
            });
          }
        }
      }
    }
    if (W <= 2e-10) { // dans un seul atome : le nuage d'électrons
      const ra = V.atome / 2;
      couche.append(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#eef5fc' }));
      if (L(ra) < 1000) couche.append(s('circle', { cx: X(0), cy: Y(0), r: L(ra), fill: 'url(#atm-nuage)' }));
      else couche.append(s('rect', { x: 0, y: 0, width: COTE, height: COTE, fill: '#a9cdf3', opacity: 0.35 }));
    }
    // 6. le noyau (au centre), environ 40 000 fois plus petit que l'atome
    const rn = C.CHOSES[5].dessin / 2;
    if (W <= 2e-10 && L(rn) > 1) {
      couche.append(s('circle', { cx: X(0), cy: Y(0), r: Math.max(1.5, L(rn)), fill: '#d6452f', stroke: '#8b2a1c', 'stroke-width': 1 }));
      if (L(rn) > 14) couche.append(s('text', { x: X(0), y: Y(0) + L(rn) * 0.3, 'text-anchor': 'middle', class: 'atm-plus', style: `font-size:${Math.min(60, L(rn))}px`, texte: '+' }));
    }
    // la règle : un quart de la fenêtre
    const q = COTE / 4, rx = COTE / 2 - q / 2, ry = COTE - 46;
    regle.replaceChildren(s('rect', { x: rx - 10, y: ry - 16, width: q + 20, height: 28, rx: 6, fill: '#fff', opacity: 0.85 }),
      s('line', { x1: rx, x2: rx + q, y1: ry + 4, y2: ry + 4, stroke: '#222', 'stroke-width': 3 }),
      s('line', { x1: rx, x2: rx, y1: ry - 2, y2: ry + 10, stroke: '#222', 'stroke-width': 2 }),
      s('line', { x1: rx + q, x2: rx + q, y1: ry - 2, y2: ry + 10, stroke: '#222', 'stroke-width': 2 }),
      s('text', { x: rx + q / 2, y: ry - 3, 'text-anchor': 'middle', class: 'atm-regle-texte', texte: '¼ de la fenêtre' }));
    const kr = Math.round(etat.k);
    largeur.innerHTML = `Largeur de la fenêtre : <b>${C.nomLargeur(kr)}</b><br><small>Zoom ×${nombre(C.grossissement(kr))} depuis le début</small>`;
    voit.textContent = VOIT[String(kr)];
    curseur.value = String(C.ZOOM_MIN - etat.k);
    plus.disabled = !!etat.ferme || etat.cible <= C.ZOOM_MAX; moins.disabled = !!etat.ferme || etat.cible >= C.ZOOM_MIN; curseur.disabled = !!etat.ferme;
    if (Math.abs(etat.k - etat.cible) < 0.02 && kr < etat.plusLoin) { etat.plusLoin = kr; livre.signaler('zoom', { k: kr }); }
  }
  dessiner();
}

// ====================================================================
//  Combien d'atomes côte à côte ?
// ====================================================================
export const OBJETS_COMBIEN = [
  { id: 'grain', icone: '⏺️', nom: 'un grain de sable de 1 mm', taille: 1e-3, txt: '1 mm' },
  { id: 'cheveu', icone: '〰️', nom: 'un cheveu de 0,1 mm', taille: 1e-4, txt: '0,1 mm' },
  { id: 'bacterie', icone: '🦠', nom: 'une bactérie de 2 micromètres', taille: 2e-6, txt: '0,002 mm' },
];
export function combien(app, livre) {
  app.vider(); app.titre('Combien d\'atomes côte à côte ?');
  const zone = el('div', { class: 'atm-combien' });
  const resultat = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' }, 'Touche un objet.');
  for (const o of OBJETS_COMBIEN) {
    zone.append(el('button', { class: 'atm-objet', onclick: () => {
      const n = C.atomesSur(o.taille);
      resultat.innerHTML = `<b>${o.nom}</b> : ${o.txt} ÷ 100 picomètres = <b>${nombre(n)} atomes</b> côte à côte.<br><span class="etiquette">(1 mm = 10 millions de fois 100 picomètres.)</span>`;
      livre.signaler('combien', { id: o.id, n });
    } }, el('span', { class: 'atm-icone' }, o.icone), o.nom));
  }
  const rangee = s('svg', { class: 'atm-rangee', viewBox: '0 0 400 60', role: 'img', 'aria-label': 'une rangée d\'atomes côte à côte' });
  for (let i = 0; i < 14; i++) rangee.append(s('circle', { cx: 16 + i * 26, cy: 30, r: 13, fill: COULEURS_ATOMES[i % 4], stroke: '#333', 'stroke-width': 1 }));
  rangee.append(s('text', { x: 392, y: 36, 'text-anchor': 'end', class: 'atm-regle-texte', texte: '… etc.' }));
  app.corps.append(zone, resultat, rangee, phrase('Une rangée d\'atomes de 100 picomètres chacun, comme des perles sur un fil. On divise la longueur par la taille d\'un atome.', 'etiquette'));
}

// ====================================================================
//  Dessin d'un atome : noyau (protons, neutrons) et électrons en couches
// ====================================================================
/**
 * p protons, n neutrons, e électrons. options : { taille, dehors (couleur pour la couche du dehors), toucher(type) }.
 * Dessin pas à l'échelle : le noyau est montré énorme pour qu'on voie ses billes.
 */
export function dessinAtome(p, n, e, { taille = 300, dehors = true, toucher = null, symbole = '', cadre = null } = {}) {
  const cs = C.couches(e);
  const demi = cadre || Math.max(80, 62 + 30 * (cs.length - 1) + 14);
  const S = s('svg', { class: 'atm-atome', viewBox: `${-demi} ${-demi} ${2 * demi} ${2 * demi}`, width: taille, height: taille, role: 'img',
    'aria-label': `un atome : ${p} protons, ${n} neutrons, ${e} électrons` });
  cs.forEach((m, k) => {
    const r = 62 + k * 30, estDehors = dehors && k === cs.length - 1;
    S.append(s('circle', { r, class: 'atm-orbite' }));
    for (let i = 0; i < m; i++) {
      const a = (i / Math.max(m, 1)) * 2 * Math.PI - Math.PI / 2 + k * 0.35;
      const g = s('g', { class: `atm-electron${estDehors ? ' dehors' : ''}`, transform: `translate(${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)})`, 'data-type': 'electron', onclick: toucher ? () => toucher('electron') : null },
        s('circle', { r: 8 }), s('text', { y: 4, 'text-anchor': 'middle', texte: '−' }));
      S.append(g);
    }
  });
  // le noyau : billes rangées en tournesol, protons et neutrons mélangés
  const billes = [];
  let ip = 0, iN = 0;
  for (let i = 0; i < p + n; i++) {
    const veutProton = ip < p && (iN >= n || ip * (n || 1) <= iN * (p || 1));
    billes.push(veutProton ? 'proton' : 'neutron'); if (veutProton) ip++; else iN++;
  }
  const rb = p + n > 30 ? 6 : 7.5;
  billes.forEach((t, i) => {
    const r = rb * 1.15 * Math.sqrt(i), a = i * 2.39996;
    S.append(s('g', { class: `atm-${t}`, transform: `translate(${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)})`, 'data-type': t, onclick: toucher ? () => toucher(t) : null },
      s('circle', { r: rb }), t === 'proton' ? s('text', { y: rb * 0.45, 'text-anchor': 'middle', texte: '+' }) : null));
  });
  if (symbole && !p && !n) S.append(s('text', { y: 6, 'text-anchor': 'middle', class: 'atm-vide', texte: symbole }));
  return S;
}

// ====================================================================
//  La visite : toucher une particule
// ====================================================================
const PARTICULES = {
  proton: { nom: 'un proton', dit: 'Dans le noyau. Charge <b>+</b> (positive). Le nombre de protons dit de quel élément il s\'agit.' },
  neutron: { nom: 'un neutron', dit: 'Dans le noyau. <b>Pas de charge</b>. Il pèse à peu près autant qu\'un proton.' },
  electron: { nom: 'un électron', dit: 'Autour du noyau. Charge <b>−</b> (négative). Il est attiré par les protons, qui sont +.' },
};
export function visite(app, livre) {
  app.vider(); app.titre('Un atome de carbone, de près');
  const vus = new Set();
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' }, 'Touche une bille : un proton, un neutron ou un électron.');
  const dessin = dessinAtome(6, 6, 6, { taille: 320, dehors: false, toucher: (t) => {
    vus.add(t);
    info.innerHTML = `<b>C'est ${PARTICULES[t].nom}.</b> ${PARTICULES[t].dit}<br><span class="etiquette">Trouvés : ${vus.size} sur 3</span>`;
    if (vus.size === 3) { livre.reussir('particules'); livre.signaler('particules'); }
  } });
  app.corps.append(el('div', { class: 'atm-dessin' }, dessin), info,
    el('div', { class: 'atm-legende' }, el('span', { class: 'atm-leg proton' }, 'proton (+)'), el('span', { class: 'atm-leg neutron' }, 'neutron'), el('span', { class: 'atm-leg electron' }, 'électron (−)')),
    phrase('⚠️ Dessin pas à l\'échelle : à la vraie taille, le noyau serait un point invisible au milieu.', 'etiquette'));
}

// ====================================================================
//  La balance : un proton contre des électrons
// ====================================================================
export function balance(app, livre) {
  app.vider(); app.titre('La balance : un proton contre des électrons');
  const etat = { e: livre.lire('balance', 0) };
  const S = s('svg', { class: 'atm-balance', viewBox: '0 0 400 230', role: 'img', 'aria-label': 'une balance : un proton à gauche, des électrons à droite' });
  const fleau = s('g');
  S.append(s('path', { d: 'M200,70 L180,210 L220,210 Z', fill: '#8a5a33' }), s('rect', { x: 140, y: 208, width: 120, height: 10, rx: 4, fill: '#5e3a1f' }), fleau);
  const compte = el('div', { class: 'atm-compte', 'aria-live': 'polite' });
  const boutons = el('div', { class: 'rangee' }, ...[1, 10, 100, 1000].map((k) => el('button', { onclick: () => ajouter(k) }, `+ ${nombre(k)}`)),
    el('button', { onclick: () => ajouter(-1) }, '− 1'), el('button', { onclick: () => { etat.e = 0; maj(); } }, 'Vider'));
  app.corps.append(S, compte, boutons, phrase('Chaque petit point bleu à droite, c\'est un électron. Ajoute des électrons jusqu\'à ce que la balance soit bien droite.', 'etiquette'));
  function ajouter(k) { etat.e = Math.max(0, Math.min(5000, etat.e + k)); maj(); }
  function maj() {
    livre.garder('balance', etat.e);
    const diff = etat.e - V.masseProton;
    const angle = Math.max(-14, Math.min(14, diff === 0 ? 0 : Math.sign(diff) * (3 + 11 * Math.min(1, Math.abs(diff) / V.masseProton))));
    const pts = [];
    const nb = Math.min(etat.e, 400);
    for (let i = 0; i < nb; i++) pts.push(s('circle', { cx: 300 + ((i % 20) - 9.5) * 3.2, cy: 52 - Math.floor(i / 20) * 3.2, r: 1.4, fill: '#2f6db5' }));
    fleau.replaceChildren(s('g', { transform: `rotate(${angle} 200 70)` },
      s('rect', { x: 60, y: 66, width: 280, height: 8, rx: 4, fill: '#b07a48' }),
      s('path', { d: 'M60,70 L60,58 M340,70 L340,58', stroke: '#5e3a1f', 'stroke-width': 2 }),
      s('rect', { x: 50, y: 54, width: 60, height: 6, rx: 2, fill: '#5e3a1f' }), s('rect', { x: 268, y: 54, width: 64, height: 6, rx: 2, fill: '#5e3a1f' }),
      s('circle', { cx: 80, cy: 40, r: 13, fill: '#d6452f', stroke: '#8b2a1c' }), s('text', { x: 80, y: 46, 'text-anchor': 'middle', class: 'atm-plus-petit', texte: '+' }),
      ...pts));
    const ou = diff === 0 ? '⚖️ <b>La balance est droite !</b>' : diff < 0 ? 'Le proton est plus lourd : ajoute des électrons.' : 'Trop d\'électrons : ils pèsent plus lourd que le proton.';
    compte.innerHTML = `À droite : <b>${nombre(etat.e)}</b> électron${etat.e > 1 ? 's' : ''}${etat.e > 400 ? ' (on n\'en dessine que 400)' : ''}. ${ou}`;
    if (diff === 0) { livre.reussir('balance'); livre.signaler('balance'); }
  }
  app.balanceAjouter = ajouter;
  app.balanceRegler = (n) => { etat.e = n; maj(); };
  maj();
}

// ====================================================================
//  La frise : qui a trouvé quoi
// ====================================================================
const MODELES = 'livre.html?l=science/modeles';
// comment : comment ça a été trouvé ; change : ce que ça change dans l'image de l'atome ; modele : le petit dessin de l'époque
export const FRISE = [
  { an: F.thomson1897.v, qui: 'J. J. Thomson', photo: 'thomson', quoi: 'L\'<b>électron</b> : des grains de charge − qui sortent des atomes.', fait: 'thomson1897',
    comment: `Il fait passer des rayons dans un tube de verre presque vide d'air ${src('thomsonVide')}. Un aimant ou de l'électricité courbe ces rayons : ils sont donc faits de grains qui ont une charge, et cette charge est − ${src('thomsonDevie')}. Chaque grain est environ <b>1 400 fois plus léger</b> que l'atome le plus léger, l'hydrogène ${src('thomsonLeger')}. Thomson les appelle des « corpuscules » ; on dira plus tard des <b>électrons</b> ${src('thomsonCorpuscules')}.`,
    change: `On croyait l'atome impossible à casser : il a donc des morceaux ${src('thomsonCassable')} ! Thomson l'imagine comme une boule de charge +, avec les électrons éparpillés dedans ${src('thomsonBoule')}.`,
    modele: 'thomson', page: 10, nomModele: 'Thomson' },
  { an: F.rutherford1911.v[0], qui: 'Ernest Rutherford', photo: 'rutherford', quoi: 'Le <b>noyau</b> : toute la charge + est dans un tout petit cœur. (L\'expérience sur une feuille d\'or date de ' + F.rutherford1911.v[1] + '.)', fait: 'rutherford1911',
    comment: `En ${F.rutherford1911.v[1]}, ses élèves Geiger et Marsden lancent de toutes petites billes, très vite, sur une feuille d'<b>or</b> très fine ${src('orMince')} ${src('rutherford1911')}. Avec l'atome de Thomson, elles auraient toutes dû passer tout droit ${src('toutDroit')}. Mais un petit nombre repartent presque <b>en arrière</b> ${src('rebonds')} ! Il faut quelque chose de très dur et très petit pour les renvoyer.`,
    change: `Toute la charge + est serrée dans un <b>tout petit cœur</b> au milieu, le noyau, et les électrons sont autour ${src('coeurMinuscule')}. Ce cœur porte presque tout le poids de l'atome ${src('coeurLourd')}. Le reste est presque vide.`,
    modele: 'rutherford', page: 11, nomModele: 'Rutherford' },
  { an: F.proton1920.v, qui: 'Ernest Rutherford', photo: 'rutherford', quoi: 'Le nom <b>proton</b> (« premier » en grec) pour les billes + du noyau.', fait: 'proton1920',
    comment: `Les années d'avant, en cognant des atomes d'azote, Rutherford en a fait sortir des noyaux d'hydrogène, le noyau le plus léger ${src('azote')}. Ces noyaux d'hydrogène sont donc une <b>brique</b> de l'azote, et de tous les noyaux plus lourds ${src('brique')}. Il leur donne le nom de <b>proton</b>, « premier » en grec ${src('proton1920')}.`,
    change: `Le noyau est un tas de protons. À cette époque, on dessine l'atome de Niels Bohr (${F.bohr1913.v}) : le noyau au milieu, les électrons rangés en couches autour ${src('bohr1913')}.`,
    modele: 'bohr', page: 12, nomModele: 'Bohr' },
  { an: F.chadwick1932.v, qui: 'James Chadwick', photo: 'chadwick', quoi: 'Le <b>neutron</b> : la bille sans charge du noyau.', fait: 'chadwick1932',
    comment: `On avait remarqué qu'en lançant de toutes petites billes sur un métal, le béryllium, il en sortait un rayonnement nouveau qui traverse presque tout ${src('penetrant')}. Chadwick montre qu'il est fait de grains <b>sans charge</b>, à peu près aussi lourds qu'un proton ${src('sansCharge')} : les <b>neutrons</b>. Il reçoit le prix Nobel de physique en ${F.nobel1935.v} ${src('nobel1935')}.`,
    change: `Le noyau a deux sortes de billes : des protons et des neutrons ${src('deuxBilles')}. C'est le dessin de ce livre (ici, l'hélium : 2 protons, 2 neutrons, 2 électrons).`,
    modele: 'livre', page: 8, nomModele: 'les cinq modèles' },
];
/** Le petit dessin du modèle d'une carte de la frise */
function dessinModele(f) {
  return f.modele === 'livre' ? dessinAtome(2, 2, 2, { taille: 110 }) : dessinModeleScience(f.modele, 110);
}
export function frise(app, livre) {
  app.vider(); app.titre('Qui a trouvé quoi ?');
  const min = 1890, max = 1940, X = (a) => 30 + ((a - min) / (max - min)) * 340;
  const S = s('svg', { class: 'atm-frise', viewBox: '0 0 400 90', role: 'img', 'aria-label': 'une frise du temps de 1890 à 1940' });
  S.append(s('line', { x1: 20, x2: 380, y1: 50, y2: 50, stroke: '#6b6052', 'stroke-width': 3 }));
  for (let a = min; a <= max; a += 10) S.append(s('line', { x1: X(a), x2: X(a), y1: 44, y2: 56, stroke: '#6b6052' }), s('text', { x: X(a), y: 76, 'text-anchor': 'middle', class: 'atm-frise-an', texte: String(a) }));
  const info = el('div', { class: 'carte-appli atm-resultat atm-carte-frise', 'aria-live': 'polite' }, 'Touche un point de la frise.');
  const vus = new Set();
  const points = FRISE.map((f, i) => {
    const g = s('g', { class: 'atm-frise-pt', 'data-i': i, onclick: () => montrer(i) }, s('circle', { cx: X(f.an), cy: 50, r: 11 }), s('text', { x: X(f.an), y: 30, 'text-anchor': 'middle', texte: String(f.an) }));
    S.append(g); return g;
  });
  function montrer(i) {
    const f = FRISE[i]; vus.add(i);
    points.forEach((g, k) => g.classList.toggle('choisi', k === i));
    const lien = el('a', { href: `${MODELES}#p${f.page}` }, f.modele === 'livre' ? '« Tous les modèles sont faux… » : les cinq modèles' : `« Tous les modèles sont faux… » : le modèle de ${f.nomModele}`);
    info.replaceChildren(
      el('div', { class: 'atm-frise-tete' }, figure(f.photo, f.qui), el('div', {},
        el('h4', { html: `${f.an} — ${f.qui}` }), el('p', { html: f.quoi }))),
      el('h5', {}, '🔬 Comment il l\'a trouvé'), el('p', { class: 'atm-frise-comment', html: f.comment }),
      el('h5', {}, '🎨 Ce que ça change dans le dessin de l\'atome'),
      el('div', { class: 'atm-frise-modele' }, el('div', { class: 'atm-frise-dessin' }, dessinModele(f)), el('div', {}, el('p', { html: f.change }), el('p', {}, '📖 ', lien))));
    if (vus.size === FRISE.length) livre.signaler('frise');
  }
  app.friseMontrer = montrer;
  app.corps.append(S, phrase('De gauche à droite, les années. Chaque point est une découverte : touche-les tous.', 'etiquette'), info);
  montrer(0);
}

// ====================================================================
//  Le constructeur d'atomes
// ====================================================================
export const LIMITES = { p: C.Z_MAX, n: 24, e: C.Z_MAX };
export function constructeur(app, livre, { titre = 'Construis un atome', defi = null } = {}) {
  app.vider(); app.titre(titre);
  const etat = { ...livre.lire('atome', { p: 1, n: 0, e: 1 }) };
  const dessin = el('div', { class: 'atm-dessin' });
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' });
  const ligne = (cle, nom, classe) => {
    const val = el('b', { class: 'atm-val' });
    const r = el('div', { class: `atm-ligne ${classe}` }, el('span', { class: 'atm-nom' }, el('i', { class: `atm-pastille ${classe}` }), nom),
      el('button', { 'aria-label': `enlever un ${nom}`, onclick: () => changer(cle, -1) }, '−'), val,
      el('button', { 'aria-label': `ajouter un ${nom}`, onclick: () => changer(cle, 1) }, '+'));
    r.val = val; return r;
  };
  const lignes = { p: ligne('p', 'proton', 'proton'), n: ligne('n', 'neutron', 'neutron'), e: ligne('e', 'électron', 'electron') };
  app.corps.append(el('div', { class: 'atm-constructeur' }, dessin, el('div', { class: 'atm-commandes' }, lignes.p, lignes.n, lignes.e)), info);
  if (defi) app.corps.append(defi);
  function changer(cle, d) { etat[cle] = Math.max(0, Math.min(LIMITES[cle], etat[cle] + d)); maj(); }
  function regler(p, n, e) { Object.assign(etat, { p, n, e }); maj(); }
  function maj() {
    livre.garder('atome', { ...etat });
    for (const k of ['p', 'n', 'e']) lignes[k].val.textContent = etat[k];
    dessin.replaceChildren(dessinAtome(etat.p, etat.n, etat.e, { taille: 270, symbole: 'vide' }));
    const { p, n, e } = etat;
    if (!p) {
      info.innerHTML = '<b>Pas de proton : ce n\'est aucun élément.</b> Ajoute au moins un proton.';
    } else {
      const x = E(p), q = C.charge(p, e), nc = C.neutronsCourants(p, x.masse);
      const charge = q === 0 ? '<span class="atm-neutre">⚖️ neutre</span> : autant d\'électrons que de protons.'
        : q > 0 ? `<span class="atm-ion">un ion positif (+${q})</span> : il manque ${q} électron${q > 1 ? 's' : ''}.`
          : `<span class="atm-ion">un ion négatif (−${-q})</span> : ${-q} électron${-q > 1 ? 's' : ''} en trop.`;
      const av = C.avisNeutrons(p, n);
      const s_ = (k) => (k > 1 ? 's' : '');
      const radio = 'ce noyau n\'est pas stable : il finit par se transformer tout seul (on dit qu\'il est radioactif)';
      const avis = av.avis === 'nature' ? `<span class="atm-neutre">✔️ comme dans la nature</span> : avec ${n} neutron${s_(n)}, ce noyau est stable.`
        : av.avis === 'un-peu' ? `<span class="atm-ion">un peu trop${av.sens === 'peu' ? ' peu' : ''} de neutrons</span> : ${radio}. Le noyau stable le plus proche a ${av.proche} neutron${s_(av.proche)}.`
          : av.avis === 'bien' ? `<span class="atm-ion">bien trop${av.sens === 'peu' ? ' peu' : ''} de neutrons</span> : ${radio}, et très vite. Le noyau stable le plus proche a ${av.proche} neutron${s_(av.proche)}.` : '';
      const neutrons = `${avis} ${n === nc ? '' : `En moyenne, ${le(x.nom)} de la nature a à peu près ${nc} neutron${s_(nc)} ; avec ${n}, c'est toujours ${du(x.nom)}, en plus ${n > nc ? 'lourd' : 'léger'}.`}`;
      info.innerHTML = `<div class="atm-element"><span class="atm-symbole">${x.symbole}</span><span><b>${p} proton${p > 1 ? 's' : ''} : c'est ${du(x.nom)}</b> (n° ${p})<br>
        <a href="${adresseFiche(p)}">📖 la fiche ${du(x.nom)}</a></span></div>
        <p>${charge}</p><p class="etiquette">${neutrons}</p>`;
    }
    livre.signaler('atome', { ...etat });
  }
  app.regler = regler;
  app.etatAtome = etat;
  maj();
}


// ====================================================================
//  Combien de neutrons ? La vallée de stabilité
// ====================================================================
const VAL = { zMax: 95, nMax: 150, x0: 44, y0: 292, larg: 340, haut: 268 };
const VX = (z) => VAL.x0 + (z / VAL.zMax) * VAL.larg;
const VY = (n) => VAL.y0 - (n / VAL.nMax) * VAL.haut;
/** L'angle (en degrés, à l'écran) de la ligne « neutrons = k × protons » */
const angle = (k) => (Math.atan2(k * VAL.haut / VAL.nMax, VAL.larg / VAL.zMax) * 180) / Math.PI;
/** Le graphique : un point par noyau stable (et les radioactifs très lents), la ligne « autant que de protons » et la ligne « 1,5 fois » */
export function grapheVallee({ cache = false, toucher = null } = {}) {
  const S = s('svg', { class: 'atm-vallee', viewBox: '0 0 400 330', role: 'img', 'aria-label': 'un point par noyau : ses protons vers la droite, ses neutrons vers le haut' });
  for (let z = 0; z <= 80; z += 20) S.append(s('line', { x1: VX(z), x2: VX(z), y1: VY(0), y2: VY(VAL.nMax), class: 'atm-vallee-grille' }), s('text', { x: VX(z), y: VY(0) + 16, 'text-anchor': 'middle', class: 'atm-vallee-n', texte: String(z) }));
  for (let n = 0; n <= 140; n += 20) S.append(s('line', { x1: VX(0), x2: VX(VAL.zMax), y1: VY(n), y2: VY(n), class: 'atm-vallee-grille' }), s('text', { x: VX(0) - 6, y: VY(n) + 4, 'text-anchor': 'end', class: 'atm-vallee-n', texte: String(n) }));
  S.append(s('text', { x: VX(VAL.zMax), y: VY(0) + 32, 'text-anchor': 'end', class: 'atm-vallee-axe', texte: 'protons →' }),
    s('text', { x: 6, y: VY(VAL.nMax) - 8, class: 'atm-vallee-axe', texte: '↑ neutrons' }),
    s('line', { x1: VX(0), y1: VY(0), x2: VX(VAL.nMax * 0.95), y2: VY(VAL.nMax * 0.95), class: 'atm-vallee-autant' }),
    s('text', { x: VX(62), y: VY(62) + 13, 'text-anchor': 'middle', transform: `rotate(${-angle(1)} ${VX(62)} ${VY(62) + 13})`, class: 'atm-vallee-legende-autant', texte: 'autant de neutrons que de protons' }),
    s('line', { x1: VX(0), y1: VY(0), x2: VX(VAL.nMax / C.REGLE_GROS), y2: VY(VAL.nMax), class: 'atm-vallee-gros' }),
    s('text', { x: VX(28), y: VY(28 * C.REGLE_GROS) - 5, 'text-anchor': 'middle', transform: `rotate(${-angle(C.REGLE_GROS)} ${VX(28)} ${VY(28 * C.REGLE_GROS) - 5})`, class: 'atm-vallee-legende-gros', texte: '1,5 fois plus de neutrons' }));
  const points = s('g', { class: cache ? 'atm-vallee-points cache' : 'atm-vallee-points' });
  for (const [z, n] of C.LENTS) points.append(s('circle', { cx: VX(z), cy: VY(n), r: 2.4, class: 'atm-lent', 'data-z': z, 'data-n': n }));
  for (const [z, n] of C.STABLES) points.append(s('circle', { cx: VX(z), cy: VY(n), r: 2.4, class: 'atm-stable', 'data-z': z, 'data-n': n }));
  const marques = s('g');
  S.append(points, marques);
  if (toucher) S.addEventListener('click', (ev) => {
    const m = S.getScreenCTM(); if (!m) return;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    let meilleur = null, d = 14;
    for (const c of points.children) { const dd = Math.hypot(c.cx.baseVal.value - pt.x, c.cy.baseVal.value - pt.y); if (dd < d) { d = dd; meilleur = c; } }
    if (meilleur) toucher(Number(meilleur.dataset.z), Number(meilleur.dataset.n));
  });
  return {
    S,
    montrerPoints() { points.classList.remove('cache'); },
    surligner(z, n = null) {
      for (const c of points.children) c.classList.toggle('choisi', Number(c.dataset.z) === z && (n === null || Number(c.dataset.n) === n));
      for (const c of points.children) c.classList.toggle('meme', Number(c.dataset.z) === z);
    },
    estimation(z, n) {
      marques.replaceChildren(s('path', { d: `M${VX(z)},${VY(n) - 8} L${VX(z) + 2.4},${VY(n) - 2.5} L${VX(z) + 7.6},${VY(n) - 2.5} L${VX(z) + 3.4},${VY(n) + 1} L${VX(z) + 5},${VY(n) + 6.5} L${VX(z)},${VY(n) + 3} L${VX(z) - 5},${VY(n) + 6.5} L${VX(z) - 3.4},${VY(n) + 1} L${VX(z) - 7.6},${VY(n) - 2.5} L${VX(z) - 2.4},${VY(n) - 2.5} Z`, class: 'atm-vallee-etoile' }));
    },
  };
}
const LIRE_VALLEE = [
  'Chaque <b>point</b> est un noyau qui existe. Plus il est à <b>droite</b>, plus il a de <b>protons</b> ; plus il est <b>haut</b>, plus il a de <b>neutrons</b>.',
  'Les points <b>bleus</b> sont les noyaux <b>stables</b> : ils ne se défont jamais. Les points <b>orange</b> se défont très, très lentement (en plus de 100 millions d\'années).',
  'La ligne <b>grise</b> : là où il y aurait <b>autant de neutrons que de protons</b>. Au début, les points sont dessus ; ensuite, ils montent <b>au-dessus</b> : il y a plus de neutrons.',
  'La ligne <b>pointillée</b> : 1,5 fois plus de neutrons que de protons. Les plus gros noyaux s\'en approchent.',
  'Touche un point pour savoir quel noyau c\'est.',
];
const s_ = (k) => (k > 1 ? 's' : '');
function phraseNoyau(z, n) {
  const x = E(z), st = C.neutronsStables(z), lent = !st.includes(n);
  return `<b>${x.nom[0].toUpperCase() + x.nom.slice(1)}</b> (${x.symbole}) : <b>${z} proton${s_(z)}</b> et <b>${n} neutron${s_(n)}</b>, donc ${z + n} billes dans le noyau. ${lent ? 'Il se défait très, très lentement.' : 'Il est stable.'}`
    + (st.length > 1 ? ` ${le(x.nom)[0].toUpperCase() + le(x.nom).slice(1)} a ${st.length} noyaux stables : ${st.join(', ')} neutrons.` : '');
}
export function vallee(app, livre) {
  app.vider(); app.titre('Combien de neutrons ?');
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' }, 'Touche un point du graphique.');
  const g = grapheVallee({ toucher: (z, n) => montrer(z, n) });
  // sans nombre de neutrons : le noyau le plus proche de la moyenne de la nature (masse − protons)
  const courant = (z) => { const l = C.neutronsStables(z).length ? C.neutronsStables(z) : C.neutronsLents(z), m = C.neutronsCourants(z, E(z).masse); return l.reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a)); };
  function montrer(z, n = courant(z)) {
    g.surligner(z, n); info.innerHTML = phraseNoyau(z, n);
    livre.signaler('noyau', { z, n });
  }
  app.valleeMontrer = montrer;
  app.corps.append(g.S, aideLecture(LIRE_VALLEE), info);
}

// ---------- Ton hypothèse : un élément tiré au sort, l'estimation d'abord, la réponse ensuite ----------
const CHOIX_REGLE = [
  ['egal', 'Petit atome : autant de neutrons que de protons'],
  ['gros', 'Gros atome : environ 1,5 fois plus de neutrons'],
  ['autre', 'Une autre idée'],
];
export function hypothese(app, livre) {
  app.vider(); app.titre('Ton hypothèse : combien de neutrons ?');
  const ancien = livre.lire('hypotheses', 0); // avant le 19/12, le compteur était rangé sous cette clé
  const etat = { z: null, regle: null, fini: false, compte: livre.lire('hypotheses-neutrons', typeof ancien === 'number' ? ancien : 0) };
  const tete = el('div', { class: 'atm-hypo-tete' });
  const regles = CHOIX_REGLE.map(([cle, t]) => el('button', { class: 'atm-hypo-regle', 'data-regle': cle, 'aria-pressed': 'false', onclick: () => { if (etat.fini) return; etat.regle = cle; for (const b of regles) b.setAttribute('aria-pressed', String(b.dataset.regle === cle)); maj(); } }, t));
  const champ = el('input', { type: 'number', inputmode: 'numeric', min: '0', max: '200', class: 'atm-hypo-nombre', 'aria-label': 'ton nombre de neutrons', oninput: () => maj() });
  const pas = (d) => el('button', { class: 'atm-hypo-pas', 'aria-label': `${d > 0 ? 'ajouter' : 'enlever'} ${Math.abs(d)}`, onclick: () => { if (etat.fini) return; champ.value = String(Math.max(0, Math.min(200, (Number(champ.value) || 0) + d))); maj(); } }, d > 0 ? `+${d}` : `−${-d}`);
  const verifier = el('button', { class: 'principal atm-hypo-verifier', disabled: true, onclick: () => reveler() }, '🔎 Je vérifie');
  const autre = el('button', { class: 'atm-hypo-autre', onclick: () => tirer() }, '🎲 Un autre élément');
  const avant = el('div', { class: 'atm-hypo-avant' },
    el('p', { class: 'atm-hypo-q' }, el('b', {}, '1. '), 'Quelle règle utilises-tu ?'), el('div', { class: 'atm-hypo-regles' }, ...regles),
    el('p', { class: 'atm-hypo-q' }, el('b', {}, '2. '), 'Ton nombre de neutrons :'),
    el('div', { class: 'rangee atm-hypo-saisie' }, pas(-10), pas(-1), champ, pas(1), pas(10)),
    el('div', { class: 'rangee' }, verifier));
  const g = grapheVallee({ cache: true });
  const reponse = el('div', { class: 'carte-appli atm-resultat atm-hypo-reponse', 'aria-live': 'polite' }, 'Le graphique de la nature s\'affichera quand tu auras donné ton hypothèse.');
  app.corps.append(tete, avant, reponse, el('div', { class: 'atm-hypo-graphe' }, g.S), el('div', { class: 'rangee' }, autre));
  function maj() {
    verifier.disabled = etat.fini || !etat.regle || champ.value === '' || !(Number(champ.value) >= 0);
  }
  function tirer(z = null) {
    const liste = C.ELEMENTS_STABLES.filter((x) => x !== etat.z);
    etat.z = z ?? liste[Math.floor(Math.random() * liste.length)];
    etat.regle = null; etat.fini = false; champ.value = ''; champ.disabled = false;
    for (const b of regles) { b.setAttribute('aria-pressed', 'false'); b.disabled = false; }
    const x = E(etat.z);
    tete.innerHTML = `<span class="atm-symbole">${x.symbole}</span><span>L'élément tiré au sort : <b>${le(x.nom)}</b>, avec <b>${etat.z} proton${s_(etat.z)}</b>.<br>Combien de neutrons dans son noyau ?</span>`;
    reponse.innerHTML = 'Le graphique de la nature s\'affichera quand tu auras donné ton hypothèse.';
    g.surligner(-1); g.estimation(-50, -50);
    g.S.closest('.atm-hypo-graphe')?.classList.add('cache');
    autre.classList.add('cache');
    maj();
  }
  function reveler() {
    if (etat.fini) return;
    const z = etat.z, est = Math.round(Number(champ.value)), x = E(z);
    etat.fini = true; champ.disabled = true; for (const b of regles) b.disabled = true; maj();
    const j = C.jugerHypothese(z, est);
    const vrais = j.vrais.length === 1 ? `${j.vrais[0]}` : `${j.vrais.slice(0, -1).join(', ')} ou ${j.vrais.at(-1)} (${j.vrais.length} noyaux stables)`;
    const nom = le(x.nom);
    let txt = j.juste ? `Tu as dit <b>${est}</b>, la nature en met <b>${vrais}</b> : ta règle marche bien ici !`
      : `Tu as dit <b>${est}</b>, la nature en met <b>${vrais}</b>${j.pres ? ' : tout près !' : '.'}`;
    const R = C.REGLES, m = j.meilleure, calc = R[m].calcul(z);
    if (etat.regle === 'autre') txt += ` Avec les règles du livre : « autant » donnerait ${R.egal.calcul(z)}, « 1,5 fois » donnerait ${R.gros.calcul(z)}. Ici, c'est « ${R[m].nom} » qui marche le mieux.`;
    else if (etat.regle === m) txt += j.juste ? '' : ` Ta règle était la bonne idée pour cet atome${j.pres ? '' : ` : elle donne ${calc}`}.`;
    else txt += m === 'gros' ? ` Pour un gros atome comme ${nom} (${z} protons), la règle « 1,5 fois » marche mieux : elle donne ${calc}.` : ` Pour un petit atome comme ${nom} (${z} protons), la règle « autant que de protons » marche mieux : elle donne ${calc}.`;
    if (Math.min(j.distances.egal, j.distances.gros) > Math.max(1, Math.round(z / 10))) txt += ' Ici, la nature est <b>entre les deux règles</b> : plus l\'atome est gros, plus on s\'approche de 1,5 fois.';
    reponse.innerHTML = `<p>${txt}</p><p class="etiquette">Sur le graphique : ⭐ ton hypothèse, les gros points ${du(x.nom)} de la nature.</p>`;
    g.S.closest('.atm-hypo-graphe').classList.remove('cache');
    g.montrerPoints(); g.surligner(z); g.estimation(z, Math.min(est, VAL.nMax));
    autre.classList.remove('cache');
    etat.compte += 1; livre.garder('hypotheses-neutrons', etat.compte);
    noterHypothese(livre, { id: `neutrons-${z}`, question: `Combien de neutrons pour ${le(x.nom)} (${z} protons) ?`, pari: `${est} neutrons`, reponse: `${j.vrais.join(' ou ')} neutrons`, proche: j.juste || j.pres });
    livre.signaler('hypothese', { z, est, ...j });
    if (etat.compte >= 3) { livre.reussir('hypothese'); livre.signaler('hypotheses'); }
  }
  app.hypoTirer = tirer;
  app.hypoEtat = etat;
  tirer();
}

// ====================================================================
//  Les couches et le petit tableau des 20 premiers
// ====================================================================
// place dans le petit tableau : 8 colonnes (les familles), 4 lignes
const PLACE = (z) => {
  if (z === 1) return [1, 1]; if (z === 2) return [8, 1];
  if (z <= 10) return [z - 2, 2]; if (z <= 18) return [z - 10, 3]; return [z - 18, 4];
};
export function couchesAppli(app, livre, { mode = 'couches' } = {}) {
  app.vider(); app.titre(mode === 'dehors' ? 'Les électrons du dehors' : 'Les électrons se rangent en couches');
  const etat = { z: livre.lire('z', 11), trouves: new Set() };
  const dessin = el('div', { class: 'atm-dessin' });
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' });
  const grille = el('div', { class: 'atm-mini' });
  for (let z = 1; z <= C.Z_MAX; z++) {
    const [c, l] = PLACE(z);
    grille.append(el('button', { class: 'atm-mini-case', 'data-z': z, style: { gridColumn: String(c), gridRow: String(l) }, 'aria-label': `${E(z).nom}, ${z}`, onclick: () => choisir(z) },
      el('small', {}, z), el('b', {}, E(z).symbole), mode === 'dehors' ? el('span', { class: 'atm-points' }, '•'.repeat(C.dehors(z))) : null));
  }
  const remplir = el('button', { onclick: () => animer() }, '▶ Remplir électron par électron');
  app.corps.append(el('div', { class: 'atm-couches' }, dessin, info), grille,
    el('div', { class: 'rangee' }, remplir),
    phrase(mode === 'dehors' ? 'Les points sous chaque symbole : ses électrons du dehors. Regarde les colonnes.' : 'Touche un élément du petit tableau (les 20 premiers).', 'etiquette'));
  function choisir(z, eDessin = z) {
    clearInterval(app.minuteur);
    etat.z = z; livre.garder('z', z);
    montrer(z, eDessin);
    if (mode === 'dehors' && C.dehors(z) === 1) {
      etat.trouves.add(z);
      if ([1, 3, 11, 19].every((x) => etat.trouves.has(x))) { livre.reussir('un-dehors'); livre.signaler('un-dehors'); }
    }
    livre.signaler('element', { z });
  }
  function montrer(z, e) {
    for (const b of grille.children) b.classList.toggle('choisi', Number(b.dataset.z) === z);
    dessin.replaceChildren(dessinAtome(z, Math.max(0, C.neutronsCourants(z, E(z).masse)), e, { taille: 270 }));
    const cs = C.couches(e), d = C.dehors(e), m = C.mains(z);
    const pleine = C.coucheDehorsPleine(e);
    info.innerHTML = `<b>${E(z).nom}</b> (${z} électrons${e < z ? ` — on en est à ${e}` : ''})<br>
      Couches : <b>${cs.join(' + ')}</b><br>
      Dehors : <b class="atm-jaune">${d}</b> électron${d > 1 ? 's' : ''}${pleine ? ' — <b>couche pleine</b> 😌' : ''}<br>
      ${e === z && !pleine ? (m === null ? '<span class="etiquette">Il préfère donner ses électrons du dehors.</span>' : `<span class="etiquette">Il lui en manque <b>${m}</b> pour une couche pleine.</span>`) : ''}`;
  }
  function animer() {
    clearInterval(app.minuteur);
    let e = 0;
    const z = etat.z;
    app.minuteur = setInterval(() => { e++; montrer(z, e); if (e >= z) { clearInterval(app.minuteur); livre.signaler('rempli', { z }); } }, 450);
  }
  app.choisirZ = choisir;
  app.animer = animer;
  app.montrerEcranEau = () => montrerEcranEau(app);
  choisir(etat.z);
}

// ====================================================================
//  Le défi de l'eau : l'écran des couches pleines, et l'effort pour arracher un électron
// ====================================================================
// 1er électron arraché (kJ/mol, faits ieNa, ieMg, ieAl) et l'électron en trop du sodium à 12 électrons (fait eaNa)
export const IONISATION = [
  { z: 11, energie: F.ieNa.v[0], dehors: 1 },
  { z: 12, energie: F.ieMg.v[0], dehors: 2 },
  { z: 13, energie: F.ieAl.v[0], dehors: 3 },
];
export const SODIDE = [
  { nom: 'sodium à 12 e⁻', court: 'Na⁻', energie: F.eaNa.v, classe: 'sodide' },
  { nom: 'sodium', court: 'Na', energie: F.ieNa.v[0] },
  { nom: 'magnésium', court: 'Mg', energie: F.ieMg.v[0] },
];
/** Le modèle de l'écran : charge « visible » par les électrons du dehors = protons − électrons des couches pleines dessous */
export const chargeVisible = (z) => z - (C.couches(z).slice(0, -1).reduce((x, y) => x + y, 0));

/** Atomes dessinés côte à côte : noyau (+z), écran gris des couches pleines, électrons du dehors tirés par la charge visible */
export function dessinEcran(atomes) {
  const L = 128, H = 182;
  const S = s('svg', { class: 'atm-ecran', viewBox: `0 0 ${L * atomes.length} ${H}`, role: 'img', 'aria-label': atomes.map((a) => `${a.nom} : ${a.z} protons, écran de ${a.ecran} électrons, il reste +${a.z - a.ecran} visible pour ${a.e - a.ecran} électron(s) du dehors`).join(' ; ') });
  S.append(s('defs', {}, s('marker', { id: 'atm-fleche', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'atm-ecran-pointe' }))));
  atomes.forEach((a, i) => {
    const cx = L * i + L / 2, cy = 74, visible = a.z - a.ecran, dehors = a.e - a.ecran, R = 50;
    const g = s('g', { class: `atm-ecran-atome${a.classe ? ` ${a.classe}` : ''}` });
    g.append(s('circle', { cx, cy, r: 31, class: 'atm-ecran-ecran' }), s('circle', { cx, cy, r: R, class: 'atm-ecran-orbite' }),
      s('text', { x: cx, y: cy - 28, 'text-anchor': 'middle', class: 'atm-ecran-moins', texte: `écran ${a.ecran} −` }));
    for (let k = 0; k < dehors; k++) {
      const ang = -Math.PI / 6 + (k * 2 * Math.PI) / dehors;
      const ex = cx + R * Math.cos(ang), ey = cy + R * Math.sin(ang);
      const tx = cx + 18 * Math.cos(ang), ty = cy + 18 * Math.sin(ang);
      g.append(s('line', { x1: ex - 7 * Math.cos(ang), y1: ey - 7 * Math.sin(ang), x2: tx, y2: ty, class: 'atm-ecran-tire', 'stroke-width': 1.2 + 1.6 * visible / Math.max(1, a.partage ? dehors : 1), 'marker-end': 'url(#atm-fleche)' }),
        s('circle', { cx: ex, cy: ey, r: 6.5, class: 'atm-ecran-electron' }), s('text', { x: ex, y: ey + 3.5, 'text-anchor': 'middle', class: 'atm-ecran-e', texte: '−' }));
    }
    g.append(s('circle', { cx, cy, r: 15, class: 'atm-ecran-noyau' }), s('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', class: 'atm-ecran-plus', texte: `+${a.z}` }));
    g.append(s('text', { x: cx, y: 146, 'text-anchor': 'middle', class: 'atm-ecran-nom', texte: a.nom }),
      s('text', { x: cx, y: 163, 'text-anchor': 'middle', class: 'atm-ecran-reste', texte: a.partage ? `+${visible} pour ${dehors} électrons` : `il reste +${visible} visible` }),
      s('text', { x: cx, y: 177, 'text-anchor': 'middle', class: 'atm-ecran-sous', texte: a.partage ? 'et ils se repoussent' : `sur ${dehors > 1 ? 'chacun des ' + dehors : 'son seul'} électron${dehors > 1 ? 's' : ''}` }));
    S.append(g);
  });
  return S;
}
const LIRE_ECRAN = [
  'Au centre, le <b>noyau</b> et son nombre de <b>+</b> (ses protons).',
  'L\'anneau <b>gris</b> : les couches pleines de dessous, 10 électrons. Chacun de leurs − <b>cache</b> un + du noyau : c\'est l\'<b>écran</b>.',
  'Les ronds <b>jaunes</b> : les électrons du dehors. La flèche montre le noyau qui les tire : plus elle est <b>épaisse</b>, plus il reste de + <b>visibles</b> derrière l\'écran, et plus l\'électron est tenu fort.',
];
/** Barres « effort pour arracher un électron » (kJ/mol) */
export function grapheEfforts(barres, titre) {
  const L = 330, H = 200, x0 = 46, y0 = 162, haut = 138;
  const MAX = Math.ceil(Math.max(...barres.map((b) => b.energie)) / 200) * 200;
  const Y = (v) => y0 - (v / MAX) * haut;
  const S = s('svg', { class: 'atm-efforts', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': `${titre} : ${barres.map((b) => `${b.nom} ${Math.round(b.energie)}`).join(', ')} kilojoules par mole` });
  for (let v = 0; v <= MAX; v += 200) S.append(s('line', { x1: x0, x2: L - 6, y1: Y(v), y2: Y(v), class: 'atm-ion-grille' }), s('text', { x: x0 - 5, y: Y(v) + 4, 'text-anchor': 'end', class: 'atm-ion-nb', texte: nombre(v) }));
  S.append(s('text', { x: 4, y: 12, class: 'atm-ion-axe', texte: '↑ effort pour arracher un électron (kJ/mol)' }));
  const pas = (L - x0 - 10) / barres.length, larg = Math.min(54, pas - 18);
  barres.forEach((b, i) => {
    const x = x0 + 6 + i * pas + (pas - larg) / 2;
    S.append(s('rect', { x, y: Y(b.energie), width: larg, height: y0 - Y(b.energie), class: `atm-ion-barre${b.classe ? ` ${b.classe}` : ''}` }),
      s('text', { x: x + larg / 2, y: Y(b.energie) - 4, 'text-anchor': 'middle', class: 'atm-ion-val', texte: nombre(Math.round(b.energie)) }),
      s('text', { x: x + larg / 2, y: y0 + 15, 'text-anchor': 'middle', class: 'atm-ion-nom', texte: b.court }),
      s('text', { x: x + larg / 2, y: y0 + 29, 'text-anchor': 'middle', class: 'atm-ion-nb', texte: b.nom }));
  });
  return S;
}
const lireEfforts = (fin) => [
  'Chaque <b>barre</b> est un atome. Sa <b>hauteur</b> : l\'effort (l\'énergie) qu\'il faut pour lui arracher un électron du dehors.',
  'Les nombres sont en <b>kilojoules par mole</b> : une façon de compter l\'énergie pour une très grosse quantité d\'atomes. Seule la comparaison compte ici.',
  fin,
];
/** Le défi de l'eau : l'écran (Na, Mg, Al) et l'effort pour leur 1er électron */
export function montrerEcranEau(app) {
  app.corps.querySelector('.atm-ecran-boite')?.remove();
  app.corps.append(el('div', { class: 'carte-appli atm-ecran-boite' },
    el('b', {}, 'Le modèle de l\'écran'), dessinEcran(IONISATION.map((a) => ({ z: a.z, e: a.z, ecran: a.z - chargeVisible(a.z), nom: E(a.z).nom }))), aideLecture(LIRE_ECRAN),
    el('b', {}, 'Ce qu\'on mesure'), grapheEfforts(IONISATION.map((a) => ({ nom: E(a.z).nom, court: E(a.z).symbole, energie: a.energie })), 'Effort pour arracher le 1er électron'),
    aideLecture(lireEfforts('Le magnésium tient son 1<sup>er</sup> électron plus fort que le sodium, et il doit en donner <b>deux</b>. L\'aluminium est un peu plus bas que le magnésium : son 3<sup>e</sup> électron est sur une étagère plus haute, la p (pages « Et après ? »).'), { titre: 'Comment lire ces barres' })));
}
/** « Et si… ? » : le sodium à 12 électrons */
export function sodideAppli(app, livre) {
  app.vider(); app.titre('Et si le sodium avait 12 électrons ?');
  app.corps.append(el('div', { class: 'carte-appli' }, el('b', {}, 'Le modèle de l\'écran'),
    dessinEcran([{ z: 11, e: 11, ecran: 10, nom: 'sodium' }, { z: 11, e: 12, ecran: 10, nom: 'sodium à 12 e⁻', partage: true, classe: 'sodide' }]), aideLecture(LIRE_ECRAN)));
  const mesure = el('div', { class: 'carte-appli atm-sodide-mesure' }, el('p', { class: 'etiquette' }, '🔒 Ce qu\'on mesure apparaît après ton hypothèse.'));
  app.corps.append(mesure);
  app.montrerSodide = () => mesure.replaceChildren(el('b', {}, 'Ce qu\'on mesure'), grapheEfforts(SODIDE, 'Effort pour arracher un électron'),
    aideLecture(lireEfforts('Le sodium à 12 électrons (Na⁻) lâche son électron en trop avec à peu près <b>10 fois moins</b> d\'effort que le sodium ordinaire son seul électron du dehors.'), { titre: 'Comment lire ces barres' }));
}

// ====================================================================
//  Bore + azote = deux carbones ? (graphite / « graphite blanc », diamant / c-BN)
// ====================================================================
const ATOME_COULEUR = { C: '#555555', B: '#e58fb0', N: '#3a6fd8' };
/** Un morceau de feuillet en nid d'abeilles : chaque atome a 3 voisins ; `deux` = [A, B] alternés */
function dessinFeuillet(deux, titre) {
  const S = s('svg', { class: 'atm-cousin', viewBox: '0 0 150 132', role: 'img', 'aria-label': `${titre} : feuillet en nid d'abeilles, chaque atome a 3 voisins` });
  const a = 15, w = Math.sqrt(3) * a, pts = new Map(), liens = new Map();
  const cle = ([x, y]) => `${Math.round(x)},${Math.round(y)}`;
  const dans = ([x, y]) => x > 6 && x < 144 && y > 6 && y < 126;
  for (let r = -1; r < 7; r++) for (let q = -1; q < 7; q++) {
    const cx = 10 + q * w + (r % 2 ? w / 2 : 0), cy = 8 + r * 1.5 * a;
    const v = [...Array(6)].map((_, k) => [cx + a * Math.cos(Math.PI / 6 + k * Math.PI / 3), cy + a * Math.sin(Math.PI / 6 + k * Math.PI / 3)]);
    v.forEach((p, k) => { pts.set(cle(p), [p, deux[k % 2]]); const n = v[(k + 1) % 6]; liens.set([cle(p), cle(n)].sort().join('|'), [p, n]); });
  }
  for (const [p, q] of liens.values()) if (dans(p) && dans(q)) S.append(s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'atm-cousin-lien' }));
  for (const [[x, y], e] of pts.values()) if (dans([x, y])) S.append(s('circle', { cx: x, cy: y, r: 5.5, fill: ATOME_COULEUR[e], class: 'atm-cousin-atome', 'data-e': e }));
  return S;
}
/** Un atome et ses 4 voisins (le motif du diamant), en perspective */
function dessinQuatre(centre, voisin, titre) {
  const S = s('svg', { class: 'atm-cousin', viewBox: '0 0 150 132', role: 'img', 'aria-label': `${titre} : chaque atome a 4 voisins` });
  const c = [75, 70], v = [[75, 18], [28, 100], [122, 100], [88, 92]];
  for (const p of v) S.append(s('line', { x1: c[0], y1: c[1], x2: p[0], y2: p[1], class: 'atm-cousin-lien' }));
  for (const [i, p] of v.entries()) S.append(s('circle', { cx: p[0], cy: p[1], r: i === 3 ? 9 : 11, fill: ATOME_COULEUR[voisin], class: 'atm-cousin-atome', 'data-e': voisin, opacity: i === 3 ? .75 : 1 }));
  S.append(s('circle', { cx: c[0], cy: c[1], r: 12, fill: ATOME_COULEUR[centre], class: 'atm-cousin-atome', 'data-e': centre }));
  return S;
}
const LIRE_COUSINS = [
  'Chaque rond est un atome : <b>gris</b> = carbone, <b>rose</b> = bore, <b>bleu</b> = azote. Chaque trait est une liaison (des électrons partagés).',
  'En haut, les <b>feuillets</b> : chaque atome a 3 voisins, en nid d\'abeilles. À gauche le graphite (carbone), à droite le nitrure de bore : un bore, un azote, un bore…',
  'En bas, le <b>cristal dur</b> : chaque atome a 4 voisins (un est derrière). À gauche le diamant, à droite le nitrure de bore « cubique ».',
];
export function cousinsAppli(app, livre) {
  app.vider(); app.titre('Bore + azote, carbone + carbone');
  const bn = [];
  const carte = (titre, dessin) => el('figure', { class: 'atm-cousin-carte' }, dessin, el('figcaption', { html: titre }));
  const cachee = (titre, dessin) => { const c = el('figure', { class: 'atm-cousin-carte atm-cousin-bn cache-bn' }, el('div', { class: 'atm-cousin-mystere' }, '❓'), el('figcaption', {}, 'bore + azote ?')); bn.push([c, titre, dessin]); return c; };
  app.corps.append(el('div', { class: 'atm-cousins' },
    carte('<b>graphite</b> (carbone)', dessinFeuillet(['C', 'C'], 'graphite')), cachee('<b>nitrure de bore</b> en feuillets', () => dessinFeuillet(['B', 'N'], 'nitrure de bore en feuillets')),
    carte('<b>diamant</b> (carbone)', dessinQuatre('C', 'C', 'diamant')), cachee('<b>nitrure de bore</b> cubique', () => dessinQuatre('B', 'N', 'nitrure de bore cubique'))),
  el('p', { class: 'etiquette atm-cousins-note' }, 'Les cases ❓ : après ton hypothèse.'),
  aideLecture(LIRE_COUSINS, { titre: 'Comment lire ces dessins' }));
  app.montrerBN = () => {
    for (const [c, titre, dessin] of bn) { c.classList.remove('cache-bn'); c.replaceChildren(dessin(), el('figcaption', { html: titre })); }
    app.corps.querySelector('.atm-cousins-note')?.remove();
  };
}

// ====================================================================
//  Le jeu « qui se tient la main »
// ====================================================================
const COULEUR = { 1: '#ffffff', 6: '#555555', 7: '#3a6fd8', 8: '#d33c3c', 17: '#4caf50' };
const TEXTE_CLAIR = { 6: true, 7: true, 8: true };
function positions(n) {
  if (n === 2) return [[-80, 0], [80, 0]];
  if (n === 3) return [[0, 0], [-150, 0], [150, 0]];
  return [[0, 0], ...Array.from({ length: n - 1 }, (_, i) => { const a = -Math.PI / 2 + (i / (n - 1)) * 2 * Math.PI; return [Math.round(140 * Math.cos(a)), Math.round(115 * Math.sin(a))]; })];
}
export function mainsJeu(app, livre, { niveau = null } = {}) {
  app.vider(); app.titre('Qui se tient la main ?');
  const etat = { i: niveau ?? livre.lire('niveau', 0), liens: [], choisi: null };
  const choix = el('div', { class: 'atm-niveaux rangee' });
  const S = s('svg', { class: 'atm-jeu', viewBox: '-230 -165 460 330', role: 'img', 'aria-label': 'le jeu : des atomes à relier' });
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' });
  const boutons = el('div', { class: 'rangee' }, el('button', { onclick: () => { etat.liens = []; etat.choisi = null; etat.aide = false; dessiner(); } }, '↺ Recommencer'),
    el('button', { onclick: () => solution() }, '💡 Solution'));
  app.corps.append(choix, S, info, boutons, phrase('Les gros points jaunes qui clignotent : les <b>mains libres</b>. Les petits points pâles : les autres électrons du dehors, que l\'atome garde. Touche un atome, puis un autre : ils partagent une paire d\'électrons (une main chacun). Touche un trait pour le défaire. Deux ou trois traits entre les mêmes atomes, c\'est permis !', 'etiquette'));
  function niveaux() {
    const r = livre.reussites();
    choix.replaceChildren(...C.NIVEAUX.map((nv, i) => el('button', { class: i === etat.i ? 'actif' : '', onclick: () => { etat.i = i; etat.liens = []; etat.choisi = null; etat.aide = false; livre.garder('niveau', i); niveaux(); dessiner(); } },
      r[`mains-${nv.id}`] ? '✔️ ' : '', nv.formule)));
  }
  function dessiner() {
    const nv = C.NIVEAUX[etat.i], zs = nv.atomes, pos = positions(zs.length);
    const st = C.etatJeu(zs, etat.liens);
    S.replaceChildren();
    // les traits (paires partagées)
    for (const l of etat.liens) {
      const [ax, ay] = pos[l.a], [bx, by] = pos[l.b];
      const lg = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / lg, ny = (bx - ax) / lg;
      const g = s('g', { class: 'atm-lien', onclick: () => { etat.liens = C.lier(etat.liens, l.a, l.b, -1); dessiner(); } });
      g.append(s('line', { x1: ax, y1: ay, x2: bx, y2: by, class: 'atm-lien-zone' }));
      for (let k = 0; k < l.n; k++) {
        const d = (k - (l.n - 1) / 2) * 12;
        g.append(s('line', { x1: ax + nx * d, y1: ay + ny * d, x2: bx + nx * d, y2: by + ny * d, class: 'atm-lien-trait' }));
        const mx = (ax + bx) / 2 + nx * d, my = (ay + by) / 2 + ny * d, ux = (bx - ax) / lg, uy = (by - ay) / lg;
        g.append(s('circle', { cx: mx - ux * 6, cy: my - uy * 6, r: 4, class: 'atm-paire' }), s('circle', { cx: mx + ux * 6, cy: my + uy * 6, r: 4, class: 'atm-paire' }));
      }
      S.append(g);
    }
    // les atomes, avec leurs mains libres (points jaunes qui battent)
    zs.forEach((z, i) => {
      const [x, y] = pos[i];
      const g = s('g', { class: `atm-pion${etat.choisi === i ? ' choisi' : ''}`, transform: `translate(${x} ${y})`, 'data-i': i, onclick: () => toucher(i) });
      g.append(s('circle', { r: 30, fill: COULEUR[z], class: 'atm-pion-rond' }),
        s('text', { y: 9, 'text-anchor': 'middle', class: `atm-pion-sym${TEXTE_CLAIR[z] ? ' clair' : ''}`, texte: E(z).symbole }));
      // les électrons du dehors (points de Lewis) : les paires qui restent à l'atome, puis les mains libres qui battent
      const libres = st.libres[i], paires = C.dehors(z) - (C.mains(z) || 0);
      const places = paires + libres;
      for (let k = 0; k < places; k++) {
        const a = -Math.PI / 2 + (k / Math.max(places, 1)) * 2 * Math.PI + 0.4;
        const x2 = (41 * Math.cos(a)).toFixed(1), y2 = (41 * Math.sin(a)).toFixed(1);
        if (k < paires) g.append(s('circle', { cx: x2, cy: y2, r: 4.5, class: 'atm-garde' }));
        else g.append(s('circle', { cx: x2, cy: y2, r: 7, class: 'atm-main' }));
      }
      g.append(s('text', { y: 52, 'text-anchor': 'middle', class: 'atm-pion-info', texte: libres ? `${libres} main${libres > 1 ? 's' : ''} libre${libres > 1 ? 's' : ''}` : '✔' }));
      S.append(g);
    });
    if (st.fini && etat.aide) {
      info.innerHTML = `💡 Voilà une solution : ${nv.formule}, ${nv.molecule}. ${nv.dit} Touche ↺ pour essayer toi-même.`;
    } else if (st.fini) {
      info.innerHTML = `🎉 <b>Bravo : ${nv.formule}, ${nv.molecule} !</b> Chaque atome a sa couche du dehors pleine. ${nv.dit}`;
      livre.reussir(`mains-${nv.id}`); livre.signaler('molecule', { id: nv.id }); niveaux();
    } else {
      const reste = st.libres.reduce((a, b) => a + b, 0);
      info.innerHTML = `<b>${nv.nom}</b> : relie les atomes pour que toutes les mains soient tenues. Mains libres : <b>${reste}</b>.`;
    }
  }
  function toucher(i) {
    const nv = C.NIVEAUX[etat.i];
    if (etat.choisi === null) { etat.choisi = i; dessiner(); return; }
    if (etat.choisi === i) { etat.choisi = null; dessiner(); return; }
    if (C.peutLier(nv.atomes, etat.liens, etat.choisi, i)) etat.liens = C.lier(etat.liens, etat.choisi, i);
    else livre.dire('Impossible : un des deux atomes n\'a plus de main libre.', 'attention');
    etat.choisi = null; dessiner();
  }
  function solution() { etat.aide = true; etat.liens = C.resoudre(C.NIVEAUX[etat.i].atomes) || []; etat.choisi = null; dessiner(); }
  app.jeuToucher = toucher;
  app.jeuEtat = etat;
  niveaux(); dessiner();
}

// ====================================================================
//  Les photos : ce qu'on peut vraiment voir
// ====================================================================
export function photos(app) {
  app.vider(); app.titre('Trois vraies photos, de plus en plus près');
  app.corps.append(el('div', { class: 'atm-photos' },
    figure('sable', 'Des grains de sable du désert de Gobi. La photo fait <b>10 mm</b> de large : c\'est la première fenêtre du zoom.'),
    figure('bacteries', 'Des bactéries, au microscope électronique (chacune mesure environ 2 micromètres de long).'),
    figure('atomes-silicium', 'Des <b>atomes de silicium</b>, « vus » par un microscope à effet tunnel : chaque tache claire est un atome.')));
}

// ====================================================================
//  Donner au lieu de partager : le sodium et le chlore
// ====================================================================
export function donner(app, livre) {
  app.vider(); app.titre('Le sodium donne, le chlore prend');
  const etat = { donne: false };
  const zone = el('div', { class: 'atm-deux' });
  const info = el('div', { class: 'carte-appli atm-resultat', 'aria-live': 'polite' });
  const bouton = el('button', { class: 'principal', onclick: () => { etat.donne = !etat.donne; dessiner(); if (etat.donne) livre.signaler('donne'); } });
  app.corps.append(zone, info, el('div', { class: 'rangee' }, bouton));
  function dessiner() {
    const eNa = etat.donne ? 10 : 11, eCl = etat.donne ? 18 : 17;
    zone.replaceChildren(
      el('div', { class: 'atm-dessin' }, dessinAtome(11, 12, eNa, { taille: 210 }), el('b', {}, `sodium : ${C.couches(eNa).join(' + ')}`), el('small', {}, C.nomCharge(11, eNa))),
      el('div', { class: 'atm-fleche' }, etat.donne ? '✔' : '→ 1 électron →'),
      el('div', { class: 'atm-dessin' }, dessinAtome(17, 18, eCl, { taille: 210 }), el('b', {}, `chlore : ${C.couches(eCl).join(' + ')}`), el('small', {}, C.nomCharge(17, eCl))));
    info.innerHTML = etat.donne
      ? 'Le sodium a <b>donné</b> son électron du dehors : il lui reste une couche pleine de 8. Le chlore l\'a <b>pris</b> : sa couche du dehors est pleine, 8 aussi. Les voilà <b>ions</b> : le sodium +, le chlore −. Le + et le − s\'attirent : c\'est le sel de cuisine.'
      : 'Le sodium a <b>1</b> électron dehors. Le chlore en a <b>7</b> : il lui en manque 1.';
    bouton.textContent = etat.donne ? '↺ Remettre l\'électron' : '👉 Le sodium donne son électron';
  }
  app.donner = () => { if (!etat.donne) bouton.click(); };
  dessiner();
}

// ====================================================================
//  Un modèle : les couches et le nuage
// ====================================================================
function nuage(taille) {
  const S = s('svg', { class: 'atm-atome', viewBox: '-170 -170 340 340', width: taille, height: taille, role: 'img', 'aria-label': 'un atome dessiné comme un nuage flou' });
  const g = s('radialGradient', { id: 'atm-nuage2' }, s('stop', { offset: '0%', 'stop-color': '#6fa8e8', 'stop-opacity': '.9' }), s('stop', { offset: '55%', 'stop-color': '#a9cdf3', 'stop-opacity': '.6' }), s('stop', { offset: '100%', 'stop-color': '#eef5fc', 'stop-opacity': '0' }));
  S.append(s('defs', {}, g), s('circle', { r: 160, fill: 'url(#atm-nuage2)' }), s('circle', { r: 5, fill: '#d6452f' }));
  return S;
}
export function modele(app) {
  app.vider(); app.titre('Deux dessins du même atome');
  app.corps.append(el('div', { class: 'atm-deux' },
    el('div', { class: 'atm-dessin' }, dessinAtome(6, 6, 6, { taille: 220 }), el('b', {}, 'Les couches (Bohr)'), el('small', {}, 'simple : on compte les électrons, on voit ceux du dehors')),
    el('div', { class: 'atm-dessin' }, nuage(220), el('b', {}, 'Le nuage'), el('small', {}, 'plus juste : on ne sait que où l\'électron a des chances d\'être'))),
  phrase('Aucun des deux n\'est une photo. Ce sont deux <b>modèles</b> : deux façons utiles de se représenter une chose qu\'on ne voit pas.', 'atm-phrase'));
}

// ====================================================================
//  Ce qu'on a appris : les réussites
// ====================================================================
export const REUSSITES = [
  ['zoom', '🔍 Zoomer du grain de sable à l\'atome'],
  ['particules', '⚛️ Trouver proton, neutron et électron'],
  ['balance', '⚖️ Équilibrer un proton avec des électrons'],
  ['ion', '➕ Fabriquer un ion de sodium'],
  ['hypothese', '⭐ Faire trois hypothèses sur les neutrons'],
  ['constructeur', '🧱 Réussir les trois défis du constructeur'],
  ['un-dehors', '🟡 Trouver les 4 éléments à un seul électron dehors'],
  ['mains', '🤝 Finir tous les niveaux de « qui se tient la main »'],
];
export function bilan(app, livre) {
  app.vider(); app.titre('Tes réussites dans ce livre');
  const r = livre.reussites();
  app.corps.append(el('ul', { class: 'atm-bilan' }, ...REUSSITES.map(([cle, t]) => el('li', { class: r[cle] ? 'fait' : '' }, r[cle] ? '✔️ ' : '⬜ ', t))),
    dessinAtome(6, 6, 6, { taille: 200 }));
}
