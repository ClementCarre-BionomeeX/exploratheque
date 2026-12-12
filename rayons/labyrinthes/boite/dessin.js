// SPDX-License-Identifier: LGPL-3.0-or-later
// Dessine un Plateau en SVG : cases, murs, poteaux, couleurs, numéros, pion, pile, flèches, surbrillances.
//
//   const d = creerDessin({ surMur(a, b) {…}, surCase(i) {…} });
//   zone.append(d.el);
//   d.dessiner(plateau, decor);
//
// decor (tout est facultatif) :
//   axes        lettres et chiffres autour de la grille (true)
//   couleurs    colorier les cases avec plateau.couleurs (true)
//   familles    colorier automatiquement chaque famille de cases reliées (false)
//   visitees    griser les cases marquées (true)
//   numeros     écrire plateau.numeros (true)
//   pion        montrer la case courante (true)
//   fil         tracer le fil de la pile (false)
//   liste       entourer les cases de la liste (true) ; rangListe : écrire 1, 2, 3… dedans (false)
//   fleches     [[a, b], …] flèches de a vers b
//   cases       { i: 'bon' | 'erreur' | 'attention' | 'choix' | 'boucle' | 'loin' }
//   murs        [{ a, b, ton: 'erreur' | 'bon' | 'attention', attendu: true (pointillés) }]
//   cible       'murs' (on touche les murs), 'cases' (on touche les cases) ou null
//   mursCasses  montrer les murs cassés en pointillés très clairs (false)
//   zones       [{ x, y, l, h }] rectangles de cases teintés en bleu clair (ex. la salle à couper de la division)
//   fantomes    { murs: [{ a, b, casse }], marques: [i], couleurs: { i: couleur } } : des changements NOTÉS mais pas encore
//               faits (boucle « en même temps » de l'atelier à blocs) : murs en pointillés, couleurs pâles, petits ronds gris
//   pions       [i] des pions pâles (les cases qui travaillent en même temps)
//   calque      { lab, facteur } un autre labyrinthe dessiné par-dessus, agrandi (sinon plateau.calque) :
//               ses murs fermés en rouge transparent (le petit modèle du fractal, le labyrinthe doublé…) ; false pour le cacher
//   teintes     { i: 'couleur css' } remplit des cases d'une couleur choisie (distances, scores…)
//   etiquettes  { i: 'texte' } petit texte dans le coin d'une case (🏠 départ, 🧀 sortie…)
//   souris      { cap: 'nord'|'est'|'sud'|'ouest' } : le pion est une souris tournée vers son cap
//   voile       [cases] cases cachées sous le brouillard (ce que la souris ne voit pas)
//   traits      [{ a, b, n }] traits de craie en travers du passage entre a et b (n = 1 ou 2)

import { el } from '../../../commun/outils.js';
import { familles } from './modele.js';

const T = 40; // taille d'une case
export const NB_COULEURS = 24;
const ANGLES = { nord: 0, est: 90, sud: 180, ouest: 270 };
/** Une souris vue de dessus (corps, oreilles, yeux, museau rose, queue), tournée vers « cap » ('nord'…) :
 *  le museau montre où elle regarde. cx, cy : centre ; t : taille de la case. */
export function svgSouris(cx, cy, t, cap = 'est') {
  const k = t / 40;
  return `<g class="souris-dessin" data-regard="${cap}" transform="translate(${cx} ${cy}) rotate(${ANGLES[cap] ?? 90}) scale(${k})">`
    + '<path class="souris-queue" d="M0 12 C 4 18, -6 20, -2 26 S 6 30, 2 34" fill="none"/>'
    + '<ellipse class="souris-corps" cx="0" cy="3" rx="9" ry="12"/>'
    + '<circle class="souris-oreille" cx="-7" cy="-8" r="5"/><circle class="souris-oreille" cx="7" cy="-8" r="5"/>'
    + '<circle class="souris-oreille-in" cx="-7" cy="-8" r="2.6"/><circle class="souris-oreille-in" cx="7" cy="-8" r="2.6"/>'
    + '<path class="souris-tete" d="M-7 -5 Q0 -22 7 -5 Z"/>'
    + '<circle class="souris-oeil" cx="-3" cy="-9" r="1.4"/><circle class="souris-oeil" cx="3" cy="-9" r="1.4"/>'
    + '<circle class="souris-nez" cx="0" cy="-17.5" r="1.8"/>'
    + '<path class="souris-moustache" d="M-1 -16 L-9 -18 M-1 -15 L-9 -14 M1 -16 L9 -18 M1 -15 L9 -14" fill="none"/>'
    + '</g>';
}

export function creerDessin({ surMur, surCase } = {}) {
  const boite = el('div', { class: 'lab-plateau' });
  let dernier = null;
  boite.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mur]');
    if (m && surMur) { const [a, b] = m.dataset.mur.split('-').map(Number); surMur(a, b, e); return; }
    const c = e.target.closest('[data-case]');
    if (c && surCase) surCase(Number(c.dataset.case), e);
  });
  return {
    el: boite,
    dessiner(p, decor = {}) { dernier = { p, decor }; boite.innerHTML = svg(p, decor); },
    redessiner() { if (dernier) boite.innerHTML = svg(dernier.p, dernier.decor); },
  };
}

function svg(p, decor) {
  const lab = p.lab; const W = lab.colonnes; const H = lab.lignes;
  const axes = decor.axes !== false;
  const M = axes ? 24 : 8;
  const largeur = W * T + M + 8; const hauteur = H * T + M + 8;
  const o = [];
  const cx = (i) => (lab.x(i) + 0.5) * T; const cy = (i) => (lab.y(i) + 0.5) * T;
  o.push(`<svg class="lab-svg cible-${decor.cible || 'rien'}" viewBox="${-M} ${-M} ${largeur} ${hauteur}" role="img" aria-label="labyrinthe ${W} sur ${H}">`);
  o.push(`<defs><marker id="pointe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="pointe"/></marker></defs>`);
  if (axes) {
    for (let x = 0; x < W; x++) o.push(`<text class="axe" x="${(x + 0.5) * T}" y="${-8}">${String.fromCharCode(65 + x)}</text>`);
    for (let y = 0; y < H; y++) o.push(`<text class="axe" x="${-12}" y="${(y + 0.5) * T + 5}">${y + 1}</text>`);
  }
  // Cases
  const fam = decor.familles ? familles(lab).famille : null;
  const liste = new Set(decor.liste === false ? [] : p.liste);
  for (let i = 0; i < lab.n; i++) {
    const x = lab.x(i) * T; const y = lab.y(i) * T;
    let classe = 'case';
    let style = '';
    const coul = fam ? fam[i] : (decor.couleurs !== false ? p.couleurs[i] : null);
    if (coul !== null && coul !== undefined) style = `fill:var(--fam-${((coul % NB_COULEURS) + NB_COULEURS) % NB_COULEURS})`;
    if (decor.teintes && decor.teintes[i]) style = `fill:${decor.teintes[i]}`;
    else if (decor.visitees !== false && p.visitees.has(i)) classe += ' visitee';
    o.push(`<rect class="${classe}" x="${x}" y="${y}" width="${T}" height="${T}"${style ? ` style="${style}"` : ''}/>`);
    const s = decor.cases && decor.cases[i];
    if (s) o.push(`<rect class="surb surb-${s}" x="${x + 3}" y="${y + 3}" width="${T - 6}" height="${T - 6}" rx="5"/>`);
    if (liste.has(i)) o.push(`<rect class="dans-liste" x="${x + 5}" y="${y + 5}" width="${T - 10}" height="${T - 10}" rx="6"/>`);
  }
  // Zones (rectangles de cases teintés)
  for (const z of decor.zones || []) o.push(`<rect class="zone" x="${z.x * T}" y="${z.y * T}" width="${z.l * T}" height="${z.h * T}"/>`);
  // Fantômes : couleurs et marques notées, pas encore faites
  const fantomes = decor.fantomes || null;
  if (fantomes) {
    for (const [i, coul] of Object.entries(fantomes.couleurs || {})) {
      if (coul === null || coul === undefined) continue;
      const c = Number(i);
      o.push(`<rect class="fantome-couleur" x="${lab.x(c) * T + 7}" y="${lab.y(c) * T + 7}" width="${T - 14}" height="${T - 14}" rx="4" style="fill:var(--fam-${((coul % NB_COULEURS) + NB_COULEURS) % NB_COULEURS})"/>`);
    }
    for (const c of fantomes.marques || []) o.push(`<circle class="fantome-marque" cx="${cx(c)}" cy="${cy(c)}" r="${T * 0.12}"/>`);
  }
  // Fil de la pile
  if (decor.fil && p.pile.length > 1) {
    o.push(`<polyline class="fil" points="${p.pile.map((c) => `${cx(c)},${cy(c)}`).join(' ')}"/>`);
  }
  // Murs cassés (facultatif)
  if (decor.mursCasses) {
    for (const [a, b] of lab.murs()) if (lab.ouvert(a, b)) o.push(ligneMur(lab, a, b, 'mur-casse'));
  }
  // Murs
  for (const [a, b] of lab.murs()) if (!lab.ouvert(a, b)) o.push(ligneMur(lab, a, b, 'mur'));
  o.push(`<rect class="bord" x="0" y="0" width="${W * T}" height="${H * T}"/>`);
  // Poteaux
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) o.push(`<rect class="poteau" x="${x * T - 3}" y="${y * T - 3}" width="6" height="6" rx="1.5"/>`);
  // Calque : les murs d'un autre labyrinthe, agrandis (une de ses cases = facteur × facteur cases d'ici)
  const calque = decor.calque === false ? null : (decor.calque || p.calque);
  if (calque) {
    const L = calque.lab; const F = calque.facteur * T;
    for (const [a, b] of L.murs()) {
      if (L.ouvert(a, b)) continue;
      const x = L.x(a); const y = L.y(a);
      o.push(b === a + 1
        ? `<line class="calque" x1="${(x + 1) * F}" y1="${y * F}" x2="${(x + 1) * F}" y2="${(y + 1) * F}"/>`
        : `<line class="calque" x1="${x * F}" y1="${(y + 1) * F}" x2="${(x + 1) * F}" y2="${(y + 1) * F}"/>`);
    }
    o.push(`<rect class="calque" x="0" y="0" width="${L.colonnes * F}" height="${L.lignes * F}" fill="none"/>`);
  }
  // Traits de craie (en travers d'un passage ouvert)
  for (const t of decor.traits || []) o.push(traitsCraie(lab, t.a, t.b, t.n));
  // Murs en surbrillance
  for (const m of decor.murs || []) o.push(ligneMur(lab, m.a, m.b, `mur-surb surb-${m.ton || 'attention'}${m.attendu ? ' attendu' : ''}`));
  // Fantômes : murs notés (cassés : vert pointillé ; posés : orange pointillé)
  if (fantomes) for (const m of fantomes.murs || []) o.push(ligneMur(lab, m.a, m.b, `fantome-mur ${m.casse ? 'fantome-casse' : 'fantome-pose'}`));
  // Flèches
  for (const [a, b] of decor.fleches || []) {
    const ax = cx(a); const ay = cy(a); const bx = cx(b); const by = cy(b);
    const k = 0.62;
    o.push(`<line class="fleche" x1="${ax}" y1="${ay}" x2="${ax + (bx - ax) * k}" y2="${ay + (by - ay) * k}" marker-end="url(#pointe)"/>`);
  }
  // Numéros, rangs dans la liste
  for (let i = 0; i < lab.n; i++) {
    if (decor.numeros !== false && p.numeros[i] !== null && p.numeros[i] !== undefined) {
      o.push(`<text class="numero" x="${cx(i)}" y="${cy(i) + 6}">${p.numeros[i]}</text>`);
    }
  }
  for (const [i, t] of Object.entries(decor.etiquettes || {})) {
    o.push(`<text class="etiquette" x="${lab.x(+i) * T + T - 11}" y="${lab.y(+i) * T + 15}">${t}</text>`);
  }
  if (decor.rangListe) p.liste.forEach((c, k) => o.push(`<text class="rang" x="${lab.x(c) * T + 9}" y="${lab.y(c) * T + 14}">${k + 1}</text>`));
  // Pion
  const dessinePion = () => (decor.souris
    ? svgSouris(cx(p.courante), cy(p.courante), T, decor.souris.cap || 'est')
    : `<circle class="pion" cx="${cx(p.courante)}" cy="${cy(p.courante)}" r="${T * 0.24}"/>`);
  if (decor.pion !== false && p.courante !== null && p.courante !== undefined && !decor.voile) o.push(dessinePion());
  // Brouillard : ce qui n'a pas encore été vu
  if (decor.voile) {
    const cachees = new Set(decor.voile);
    for (const i of cachees) o.push(`<rect class="voile" x="${lab.x(i) * T - 1}" y="${lab.y(i) * T - 1}" width="${T + 2}" height="${T + 2}"/>`);
    // les murs des cases visibles restent visibles (la souris voit les murs de sa case)
    for (const [a, b] of lab.murs()) if (!lab.ouvert(a, b) && !(cachees.has(a) && cachees.has(b))) o.push(ligneMur(lab, a, b, 'mur'));
    for (let i = 0; i < lab.n; i++) {
      if (cachees.has(i)) continue;
      const x = lab.x(i) * T; const y = lab.y(i) * T;
      if (lab.x(i) === 0) o.push(`<line class="mur" x1="${x}" y1="${y}" x2="${x}" y2="${y + T}"/>`);
      if (lab.x(i) === W - 1) o.push(`<line class="mur" x1="${x + T}" y1="${y}" x2="${x + T}" y2="${y + T}"/>`);
      if (lab.y(i) === 0) o.push(`<line class="mur" x1="${x}" y1="${y}" x2="${x + T}" y2="${y}"/>`);
      if (lab.y(i) === H - 1) o.push(`<line class="mur" x1="${x}" y1="${y + T}" x2="${x + T}" y2="${y + T}"/>`);
    }
    if (p.courante !== null && p.courante !== undefined && decor.pion !== false) o.push(dessinePion());
  }
  for (const c of decor.pions || []) o.push(`<circle class="pion pion-fantome" cx="${cx(c)}" cy="${cy(c)}" r="${T * 0.2}"/>`);
  // Zones à toucher (au-dessus de tout)
  if (decor.cible === 'murs') {
    for (const [a, b] of lab.murs()) o.push(`<polygon class="touche-mur" data-mur="${a}-${b}" points="${losange(lab, a, b)}"/>`);
  } else if (decor.cible === 'cases') {
    for (let i = 0; i < lab.n; i++) o.push(`<rect class="touche-case" data-case="${i}" x="${lab.x(i) * T}" y="${lab.y(i) * T}" width="${T}" height="${T}"/>`);
  }
  o.push('</svg>');
  return o.join('');
}

// Un ou deux traits de craie en travers du passage entre a et b (à cheval sur la porte)
function traitsCraie(lab, a, b, n = 1) {
  if (a > b) [a, b] = [b, a];
  const x = lab.x(a); const y = lab.y(a); const o = [];
  const ecarts = n >= 2 ? [-5, 5] : [0];
  for (const e of ecarts) {
    o.push(b === a + 1
      ? `<line class="craie craie-${n}" x1="${(x + 1) * T - 9}" y1="${(y + 0.5) * T + e}" x2="${(x + 1) * T + 9}" y2="${(y + 0.5) * T + e}"/>`
      : `<line class="craie craie-${n}" x1="${(x + 0.5) * T + e}" y1="${(y + 1) * T - 9}" x2="${(x + 0.5) * T + e}" y2="${(y + 1) * T + 9}"/>`);
  }
  return o.join('');
}

function ligneMur(lab, a, b, classe) {
  if (a > b) [a, b] = [b, a];
  const x = lab.x(a); const y = lab.y(a);
  if (b === a + 1) return `<line class="${classe}" x1="${(x + 1) * T}" y1="${y * T}" x2="${(x + 1) * T}" y2="${(y + 1) * T}"/>`;
  return `<line class="${classe}" x1="${x * T}" y1="${(y + 1) * T}" x2="${(x + 1) * T}" y2="${(y + 1) * T}"/>`;
}

// Le losange autour d'un mur : ses deux poteaux et le centre des deux cases.
// Toucher n'importe où près d'un mur le touche (gros doigts bienvenus).
function losange(lab, a, b) {
  if (a > b) [a, b] = [b, a];
  const x = lab.x(a); const y = lab.y(a);
  const pts = b === a + 1
    ? [[x + 1, y], [x + 1.5, y + 0.5], [x + 1, y + 1], [x + 0.5, y + 0.5]]
    : [[x, y + 1], [x + 0.5, y + 0.5], [x + 1, y + 1], [x + 0.5, y + 1.5]];
  return pts.map(([u, v]) => `${u * T},${v * T}`).join(' ');
}
