// SPDX-License-Identifier: LGPL-3.0-or-later
// La mise en page « téléphone » (cadrage : CADRAGE-TELEPHONE.md ; contrat des specs : specs/telephone/CONTRAT.md).
//
// Détection par les capacités de l'écran, jamais par le nom du navigateur. La règle est écrite à l'identique ici et dans
// commun/style.css (bloc « TÉLÉPHONE ») :
//     (max-width: 600px), (max-height: 500px) and (pointer: coarse)
// Quand elle est vraie, <html> porte data-ecran="telephone" (et data-sens="portrait" | "paysage").
//
// Dans un livre (brancherLivre, appelé par commun/livre.js) :
//   - deux onglets 📖 Lire / 🛠 Faire : une moitié du livre à la fois, plein écran ; l'autre hors de l'écran et inert ;
//   - une barre de navigation (📚, Lire, Faire, ☰) en haut (debout) ou en gouttière à gauche (couché) ;
//   - une barre des pages en bas : ◀, « Page n/N · a/b », les points, ▶ ;
//   - un texte trop long est coupé en sous-pages (jamais de défilement) : livre.sousPages, livre.sousPage, livre.allerSousPage(k) ;
//   - le menu ☰ : Qui joue ?, Mes projets, Parcours, Sommaire, Mes hypothèses ;
//   - « Montre-moi » et le verrou d'un « Mon hypothèse » passent sur Faire ; le point ● de Lire dit qu'il y a du nouveau.
// Hors téléphone, rien de tout cela n'est visible et la double page habituelle ne change pas.

import { el } from './outils.js';

export const REGLE = '(max-width: 600px), (max-height: 500px) and (pointer: coarse)';
// (aussi chargé sans navigateur, par les tests des moteurs sous Node : alors, jamais un téléphone)
const dansNavigateur = typeof window !== 'undefined' && typeof document !== 'undefined' && !!window.matchMedia;
const requete = dansNavigateur ? window.matchMedia(REGLE) : { matches: false, addEventListener() {} };
/** Vrai si l'écran est (ou se comporte comme) un téléphone */
export const estTelephone = () => requete.matches;
const abonnes = new Set();
/** f(estTelephone, paysage) à chaque changement d'écran (rotation, fenêtre redimensionnée) */
export function surEcran(f) { abonnes.add(f); return () => abonnes.delete(f); }
export const enPaysage = () => dansNavigateur && innerWidth > innerHeight;

function marquer() {
  if (!dansNavigateur) return;
  const r = document.documentElement;
  if (requete.matches) { r.dataset.ecran = 'telephone'; r.dataset.sens = enPaysage() ? 'paysage' : 'portrait'; } else {
    if (r.dataset.ecran === 'telephone') delete r.dataset.ecran;
    delete r.dataset.sens;
  }
}
marquer();
let sensAvant = dansNavigateur ? document.documentElement.dataset.sens || '' : '';
let telAvant = estTelephone();
function changement() {
  marquer();
  const sens = (dansNavigateur && document.documentElement.dataset.sens) || '';
  if (sens === sensAvant && telAvant === estTelephone()) return;
  sensAvant = sens; telAvant = estTelephone();
  for (const f of abonnes) f(estTelephone(), sens === 'paysage');
}
requete.addEventListener('change', changement);
if (dansNavigateur) window.addEventListener('resize', changement);

// ---------------------------------------------------------------------------------------------------------
// Les sous-pages : découper le texte d'une page en morceaux qui tiennent à l'écran
// ---------------------------------------------------------------------------------------------------------
const PLANCHER = 0.75; // en dessous, l'appli devient illisible : il lui faut une variante (ou le bandeau « tablette »)
const HORS = 'tel-hors'; // classe : pas sur cette sous-page (display: none)
/** Ce qui ne se coupe jamais entre deux sous-pages */
// (une boîte « Mon hypothèse » plus haute que l'écran s'ouvre : ses étapes vont sur des sous-pages, chacune entière)
const INSECABLE = 'figure, table, img, svg, canvas, button, h2, h3, h4, pre, details:not([open]), summary, p, .vignette, .fin-parcours, .hyp-historique, .hyp-etape, .hyp-compacte';
const TITRE = 'h2, h3, h4, .hyp-entete'; // un titre ne reste jamais seul en bas d'une sous-page
// Couché, le texte va sur deux colonnes (la gauche pleine avant la droite, aucun bloc à cheval) ; une sous-page qui
// commence par un bloc large (boîte d'hypothèse, tableau, figure) reste sur une colonne, toute la largeur.
const LARGE = '.hypothese, table, figure:not(.vignette), .fin-parcours, pre';
const estLarge = (u) => u.matches(LARGE) || !!u.closest(LARGE) || !!u.querySelector(LARGE);
const COUPABLE = new Set(['DIV', 'SECTION', 'UL', 'OL', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DL', 'DETAILS']); // (un <details> ouvert et trop haut s'ouvre aussi)

/** Range les morceaux de texte nus (directement dans le conteneur) dans des paragraphes <p class="tel-bout"> qu'on peut
 *  cacher : ce sont des phrases (un lien dedans est un lien « dans une phrase », comme dans un <p>) */
function envelopperTexte(conteneur) {
  let enCours = null;
  for (const n of [...conteneur.childNodes]) {
    const enLigne = n.nodeType === 3 ? n.textContent.trim() !== '' : n.nodeType === 1 && getComputedStyle(n).display.startsWith('inline') && !n.matches('button, img, svg, input, select, textarea, label');
    if (enLigne) {
      if (!enCours) { enCours = document.createElement('p'); enCours.className = 'tel-bout'; n.before(enCours); }
      enCours.append(n);
    } else if (n.nodeType === 1) enCours = null;
  }
}

/** Les boutons communs de l'appli que le contrat des specs nomme (zoom de commun/plan-zoom.js…), seulement sur téléphone */
const MARQUES = [['[data-camera="plus"]', 'zoom-plus'], ['[data-camera="moins"]', 'zoom-moins']];
function marquerAppli(zone, oui) {
  for (const [sel, nom] of MARQUES) for (const e of zone.querySelectorAll(sel)) { if (oui) e.dataset.tel = nom; else if (e.dataset.tel === nom) delete e.dataset.tel; }
}

/** Dans un bloc qui n'est pas un paragraphe, une phrase avec un lien devient un paragraphe (texte et appli) */
export function phrasesAvecLiens(racine) {
  for (const a of racine.querySelectorAll('a[href]')) {
    const parent = a.parentElement;
    if (!parent || parent.closest('p, li, td, th, small, figcaption, blockquote, dd, button, svg, [contenteditable]')) continue;
    if (!getComputedStyle(a).display.startsWith('inline')) continue;
    const texte = [...parent.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== '');
    if (texte) envelopperTexte(parent);
  }
}

/** Sur téléphone, une cible dessinée en SVG plus petite qu'un doigt (44 px) reçoit une zone touchable transparente de 44 px
 *  (le dessin ne change pas). Un <g> la reçoit en enfant ; une forme seule (cercle, rectangle…) est rangée dans un <g> qui
 *  prend son rôle, et la zone lui transmet le toucher. */
const NS = 'http://www.w3.org/2000/svg';
const CIBLE_SVG = 'svg [tabindex]:not([tabindex="-1"]), svg [role="button"], svg [onclick]';
export function agrandirCiblesSvg(racine) {
  for (const e of racine.querySelectorAll(CIBLE_SVG)) {
    if (e.closest('.injectionDiv, [data-tel-hors-mesure]') || e.tagName === 'svg' || e.classList.contains('tel-zone')) continue;
    if (!e.getClientRects().length) continue;
    const r = e.getBoundingClientRect();
    const deja = e.tagName === 'g' && e.querySelector(':scope > rect.tel-zone');
    if (r.width >= 44 && r.height >= 44 && !deja) continue;
    const m = e.getScreenCTM && e.getScreenCTM();
    if (!m || !m.a) continue;
    const kx = Math.hypot(m.a, m.b) || 1, ky = Math.hypot(m.c, m.d) || 1; // pixels d'écran par unité du dessin
    let bb;
    try { bb = e.getBBox(); } catch { continue; }
    let g = e;
    if (e.tagName !== 'g') { // une forme seule : on la range dans un <g> qui devient la cible
      g = document.createElementNS(NS, 'g');
      for (const at of ['tabindex', 'role', 'aria-label', 'aria-pressed']) if (e.hasAttribute(at)) { g.setAttribute(at, e.getAttribute(at)); e.removeAttribute(at); }
      g.classList.add('tel-cible-svg');
      e.replaceWith(g); g.append(e);
      g.addEventListener('keydown', (ev) => { if (ev.target === g) e.dispatchEvent(new KeyboardEvent('keydown', { key: ev.key, bubbles: true })); });
    }
    let z = g.querySelector(':scope > rect.tel-zone');
    if (!z) {
      z = document.createElementNS(NS, 'rect');
      z.setAttribute('class', 'tel-zone'); z.setAttribute('fill', 'transparent');
      if (g !== e) z.addEventListener('click', (ev) => { ev.stopPropagation(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: ev.clientX, clientY: ev.clientY })); });
      g.prepend(z);
    }
    const w = Math.max(bb.width, 46 / kx), h = Math.max(bb.height, 46 / ky);
    z.setAttribute('x', String(bb.x + bb.width / 2 - w / 2)); z.setAttribute('y', String(bb.y + bb.height / 2 - h / 2));
    z.setAttribute('width', String(w)); z.setAttribute('height', String(h));
  }
}
/** Un lien seul (pas dans une phrase : rien d'autre que lui dans son bloc) se touche du doigt : 44 px au moins */
export function liensCibles(racine) {
  for (const e of racine.querySelectorAll('a[href]')) {
    if (e.classList.contains('tel-lien-cible') || !e.getClientRects().length || !getComputedStyle(e).display.startsWith('inline')) continue;
    let bloc = e.parentElement;
    while (bloc && getComputedStyle(bloc).display.startsWith('inline')) bloc = bloc.parentElement;
    const phrase = bloc && bloc.textContent.replace(e.textContent, '').replace(/\s+/g, '').length > 0;
    const r = e.getBoundingClientRect();
    if (!phrase && (r.width < 44 || r.height < 44)) e.classList.add('tel-lien-cible');
  }
}

/** Hors téléphone : les zones touchables ajoutées disparaissent (le dessin n'a jamais changé) */
export function retirerZonesSvg(racine) { for (const z of racine.querySelectorAll('rect.tel-zone')) z.remove(); }

/** Contrôle générique : aucun élément visible de l'appli ne sort de la zone « Faire » (ni à droite, ni en bas, ni à gauche) */
/** Les onglets d'une bande (panneaux du livre, parties automatiques) gardent des noms entiers : si l'un ne tient pas, toute la
 *  bande passe au nom court (l'émoji, ou le numéro de la partie), le nom entier restant dans aria-label et title */
const EMOJI = /^\p{Extended_Pictographic}/u;
function nomsQuiTiennent(bande) {
  if (!bande || bande.hidden) return;
  const boutons = [...bande.querySelectorAll('[role="tab"]')];
  for (const b of boutons) { if (!b.dataset.nom) b.dataset.nom = b.textContent; b.textContent = b.dataset.nom; b.removeAttribute('aria-label'); b.removeAttribute('title'); }
  const coupe = () => boutons.some((b) => !b.hidden && b.getClientRects().length && b.scrollWidth > b.clientWidth + 1);
  if (!coupe()) return;
  const court = (n) => {
    const m = n.match(/^(\d+\.)\s*(\S+)/); // « 3. 🔬 Mode… » → « 3. 🔬 », « 2. Bactérie… » → « 2 »
    if (m) return EMOJI.test(m[2]) ? `${m[1]} ${m[2]}` : m[1].replace('.', '');
    const e = n.trim().split(/\s+/)[0];
    return EMOJI.test(e) ? e : n.trim().split(/\s+/)[0];
  };
  for (const b of boutons) { b.textContent = court(b.dataset.nom); b.setAttribute('aria-label', b.dataset.nom); b.title = b.dataset.nom; }
}

/** Les boutons d'une fenêtre feuilletée : seulement ceux qui servent (◀ ▶ pour une fenêtre plus large), grisés au bord */
function majFenetre(f, barre) {
  const [h, b, g, d] = barre.children;
  // (une fenêtre cachée — par un panneau — garde ce qu'on savait d'elle : sinon la barre apparaîtrait et disparaîtrait d'un
  //  réglage à l'autre, et le réglage changerait d'avis à chaque fois ; qu'elle soit à l'écran, c'est la feuille de style)
  if (!f.getClientRects().length) return;
  const haute = f.scrollHeight > f.clientHeight + 2, large = f.scrollWidth > f.clientWidth + 2;
  barre.dataset.sert = haute || large ? '1' : '';
  barre.hidden = !(haute || large);
  h.hidden = b.hidden = !haute; g.hidden = d.hidden = !large;
  h.disabled = f.scrollTop <= 1; b.disabled = f.scrollTop + f.clientHeight >= f.scrollHeight - 1;
  g.disabled = f.scrollLeft <= 1; d.disabled = f.scrollLeft + f.clientWidth >= f.scrollWidth - 1;
}

/** Dans l'appli, une boîte qui coupe ce qui dépasse (overflow hidden/clip, ex. une fenêtre feuilletée) contient ce nœud : il peut sortir de l'écran */
function dansUnDefilant(e, appli, deCote = false) {
  for (let x = e.parentElement; x && x !== appli; x = x.parentElement) {
    const o = getComputedStyle(x);
    if (/(hidden|clip)/.test(o.overflowY + o.overflowX)) return true; // (une boîte à ascenseur vertical, elle, défile : elle ne compte pas ici)
    // (ce qui ne dépasse que sur le côté, dans un grand tableau qui glisse de côté — la matrice des caractères — : permis)
    if (deCote && /(auto|scroll)/.test(o.overflowX)) return true;
  }
  return false;
}

export function toutVisible(zone, appli) {
  const z = zone.getBoundingClientRect();
  const bas = z.top + zone.clientHeight, droite = z.left + zone.clientWidth;
  for (const e of appli.querySelectorAll('*:not(svg *)')) {
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.bottom > bas + 1 || r.right > droite + 1 || r.left < z.left - 1) {
      if (e.checkVisibility && !e.checkVisibility({ visibilityProperty: true })) continue;
      if (e.closest('[data-tel-hors-ecran]')) continue; // (rare) ce qui sort exprès, et le dit
      if (dansUnDefilant(e, appli, r.bottom <= bas + 1)) continue; // (le contenu d'une boîte qui coupe ou glisse de côté)
      return false;
    }
  }
  return true;
}

// Les panneaux et la galerie par défaut (un livre qui n'en déclare pas) : les pages « pari, expérience, graphique » des
// rayons de science, et les longues listes de cartes. Ils ne servent qu'aux pages où ils trouvent quelque chose.
const SCI = ':is(.corps-sci:not(.corps-logique), .corps-rob, .corps-en)';
export const PANNEAUX_DEFAUT = [
  { nom: '🔬 Mon pari', el: `${SCI} > section.hypothese` },
  { nom: '👀 L\'expérience', el: `${SCI} > :not(section.hypothese, .boite-graphe-sci, details.aide-lire, .lecture-phrase, figure.figure-sci, .rangee:has(> a.bouton))` },
  { nom: '📈 Le graphique', el: `${SCI} > :is(.boite-graphe-sci, details.aide-lire, .lecture-phrase)` },
  { nom: '🖼️ Image', el: `${SCI} > :is(figure.figure-sci, .rangee:has(> a.bouton))` },
];
export const GALERIE_DEFAUT = { el: '.corps-sci > :is(.si-lignes, .schemas-elec, .atm-photos, .lu-deux-images, .si-intrus-liste, .cartes-elec:has(> :nth-child(5))), .ch-scene > :is(ol.ch-etapes, table.ch-tableau), .proba-app table.grille-table, .corps-sci > table.vu-table', entete: true };
const panneauxDe = (def) => def.telephonePanneaux || PANNEAUX_DEFAUT;

/** Le corps d'une appli : en descendant les enveloppes à un seul enfant visible, le premier bloc qui en a plusieurs */
function corpsDe(a) {
  for (const x of a.querySelectorAll('.tel-appli-colonnes')) x.classList.remove('tel-appli-colonnes');
  let x = a;
  for (let k = 0; k < 6; k++) {
    const enfants = [...x.children].filter((c) => c.getClientRects().length && c.getBoundingClientRect().height > 1 && !c.matches('.tel-ui, .tel-panneaux, h3.titre-appli, .titre-appli') && !/absolute|fixed/.test(getComputedStyle(c).position));
    const absolus = [...x.children].filter((c) => c.getClientRects().length && /absolute|fixed/.test(getComputedStyle(c).position) && !c.matches('.tel-ui')).length;
    if (x !== a && enfants.length < 2 && absolus >= 2) return null; // (un dessin fait de morceaux posés en absolu : une scène, pas un corps)
    if (enfants.length >= 2) {
      // (un petit bloc à côté d'un grand qui fait toute l'appli — un « Comment lire » et la carte de l'appli : on entre dans le grand)
      const h = enfants.map((c) => c.getBoundingClientRect().height), tot = h.reduce((t, v) => t + v, 0);
      const k = h.indexOf(Math.max(...h));
      const dedans = [...enfants[k].children].filter((c) => c.getClientRects().length && c.getBoundingClientRect().height > 1 && !/absolute|fixed/.test(getComputedStyle(c).position));
      const petit = enfants.length === 2 ? enfants[1 - k] : null;
      if (enfants.length === 2 && h[k] > 0.75 * tot && tot - h[k] < 120 && petit && (petit.matches('details') || !petit.querySelector('button, input, select, textarea')) && dedans.length >= 2 && !enfants[k].matches('svg, canvas, table, .injectionDiv')) { x = enfants[k]; continue; }
      return x;
    }
    if (enfants.length !== 1 || enfants[0].matches('svg, canvas, table, .injectionDiv')) return null;
    x = enfants[0];
  }
  return null;
}

/** Une longue liste de blocs pareils (même balise, même classe, au moins 4) plus haute que la moitié de l'écran :
 *  elle se feuillette comme une galerie */
function listeHomogene(a, hEcran) {
  let mieux = null, n = 0;
  for (const x of a.querySelectorAll('div, section')) {
    if (x.closest('svg, .injectionDiv, .tel-ui, table, details, .hypothese') || !x.getClientRects().length) continue;
    const enf = [...x.children].filter((c) => !c.matches('.tel-ui'));
    if (enf.length < 4 || enf.length <= n) continue;
    const cle = (c) => `${c.tagName}.${(c.getAttribute('class') || '').replace(/\b(tel-[a-z-]+|actif|choisi|lu|fait|ouvert)\b/g, '').trim()}`;
    const k0 = cle(enf[0]);
    if (!enf.every((c) => cle(c) === k0)) continue;
    if (x.getBoundingClientRect().height < hEcran * 0.5) continue;
    mieux = x; n = enf.length;
  }
  return mieux;
}

const signatureDe = (a) => `${a.scrollWidth}×${a.scrollHeight}×${a.childElementCount}`;

class Telephone {
  constructor(livre) {
    this.livre = livre;
    this.onglet = 'lire';
    this.unites = [];
    this.coupes = [0]; // indice de la première unité de chaque sous-page
    this.sousPage = 0;
    this.ancre = null;
    this.actif = false;
    livre.sousPages = 1;
    livre.sousPage = 0;
    livre.allerSousPage = (k) => this.allerSousPage(k);
    this.construire();
    this.observer = new MutationObserver((l) => this.texteChange(l));
    this.observerTexte();
    // (un toucher réarme le disjoncteur des réglages en boucle, voir ajusterPlusTard)
    for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { this.boucle = []; this.gele = false; }, true);
    this.taille = new ResizeObserver(() => this.redimensionne());
    this.taille.observe(livre.zoneTexte);
    this.tailleBulle = new ResizeObserver(() => this.majBulle());
    this.tailleBulle.observe(livre.zoneBulle);
    // une image qui arrive change la hauteur du texte
    livre.zoneTexte.addEventListener('load', () => this.plusTard(), true);
    // L'appli (Faire) : ajustée pour tenir sans défiler (échelle ≥ PLANCHER), sinon variante ou bandeau « tablette »
    // (la barre d'adresse de Chrome Android qui se cache ou revient en défilant change la hauteur de Faire de ~60 px :
    //  si l'appli défile déjà avec le bandeau, on ne réajuste pas — sinon le réajustement la ramenait en haut, 22/12)
    this.tailleAppli = new ResizeObserver(() => {
      const d = livre.droite, w = d.clientWidth, h = d.clientHeight, avant = this.tailleFaire || { w: -1, h: -1 };
      this.tailleFaire = { w, h };
      if (w === avant.w && Math.abs(h - avant.h) < 120 && this.elBandeau && !this.elBandeau.hidden) return;
      this.ajusterPlusTard();
    });
    this.tailleAppli.observe(livre.droite);
    // L'appli grandit pendant qu'on joue (un panneau s'ouvre…) : si Faire se met à déborder, on réajuste
    setInterval(() => {
      const d = livre.droite;
      if (!this.actif || this.onglet !== 'faire' || this.enAjustement) return;
      const deborde = d.scrollHeight > d.clientHeight + 1 || d.scrollWidth > d.clientWidth + 1;
      const bandeau = this.elBandeau && !this.elBandeau.hidden;
      // (avec le bandeau, on ne recommence que si l'appli a changé de taille depuis le dernier ajustement)
      if (deborde && (!bandeau || this.signature !== signatureDe(livre.zoneAppli))) this.ajusterPlusTard();
      // le bandeau d'un ajustement raté alors que tout tient maintenant (l'appli a fini de se dessiner) : on revoit
      else if (!deborde && bandeau && !livre.def.telephoneTablette) this.ajusterPlusTard();
    }, 700);
    surEcran((tel) => this.appliquer(tel));
    this.appliquer(estTelephone());
  }

  // ---------- Construction des barres, du menu, du sommaire ----------
  construire() {
    const L = this.livre;
    const retour = L.def.retour || `./#${L.rayon}`;
    this.pastille = el('span', { class: 'tel-nouveau', 'data-tel': 'nouveau', hidden: true, 'aria-label': 'du nouveau dans le texte' }, '●');
    this.btnLire = el('button', { type: 'button', role: 'tab', class: 'tel-onglet', 'data-tel': 'onglet-lire', 'aria-selected': 'true', 'aria-label': 'Lire le texte', onclick: () => this.ouvrir('lire') },
      el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, '📖'), el('span', { class: 'tel-libelle' }, 'Lire'), this.pastille);
    this.btnFaire = el('button', { type: 'button', role: 'tab', class: 'tel-onglet', 'data-tel': 'onglet-faire', 'aria-selected': 'false', 'aria-label': 'Faire : l\'appli', onclick: () => this.ouvrir('faire') },
      el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, '🛠'), el('span', { class: 'tel-libelle' }, 'Faire'));
    this.btnMenu = el('button', { type: 'button', class: 'tel-menu-bouton', 'data-tel': 'menu', 'aria-expanded': 'false', 'aria-label': 'Menu', onclick: () => this.menu() },
      el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, '☰'), el('span', { class: 'tel-libelle' }, 'Menu'));
    this.nav = el('nav', { class: 'tel-nav tel-ui', 'data-tel': 'barre-navigation', 'aria-label': 'Navigation du livre' },
      el('a', { class: 'tel-biblio', 'data-tel': 'bibliotheque', href: retour, 'aria-label': 'Bibliothèque' },
        el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, '📚'), el('span', { class: 'tel-libelle' }, 'Biblio')),
      el('div', { class: 'tel-onglets', role: 'tablist', 'aria-label': 'Lire ou faire' }, this.btnLire, this.btnFaire),
      this.btnMenu);

    this.btnPrec = el('button', { type: 'button', class: 'tel-prec', 'data-tel': 'precedent', 'aria-label': 'Page précédente', onclick: () => this.precedent() }, '◀');
    this.btnSuiv = el('button', { type: 'button', class: 'tel-suiv', 'data-tel': 'suivant', 'aria-label': 'Page suivante', onclick: () => this.suivant() }, '▶');
    this.numero = el('div', { class: 'tel-numero', 'data-tel': 'numero' });
    this.points = el('div', { class: 'tel-points points', 'data-tel': 'points' });
    this.barrePages = el('nav', { class: 'tel-pages tel-ui', 'data-tel': 'barre-pages', 'aria-label': 'Pages du livre' },
      this.btnPrec, el('div', { class: 'tel-centre' }, this.numero, this.points), this.btnSuiv);

    this.panneau = el('div', { class: 'tel-panneau tel-ui', 'data-tel': 'menu-panneau', role: 'dialog', 'aria-label': 'Menu du livre', hidden: true });
    this.sommaire = el('div', { class: 'tel-panneau tel-sommaire tel-ui', 'data-tel': 'sommaire', role: 'dialog', 'aria-label': 'Sommaire', hidden: true });
    // le carnet des hypothèses (commun/hypothese.js) s'ouvre ici, au-dessus du livre
    this.carnet = el('div', { class: 'tel-carnet tel-ui' });
    document.body.append(this.nav, this.barrePages, this.panneau, this.sommaire, this.carnet);

    // Toucher à côté du menu (ou du sommaire) le ferme
    document.addEventListener('pointerdown', (e) => {
      if (!this.actif) return;
      for (const [p, b] of [[this.panneau, this.btnMenu], [this.sommaire, null]]) {
        if (!p.hidden && !p.contains(e.target) && !(b && b.contains(e.target))) this.fermerPanneaux();
      }
    }, true);

    // Bascules depuis le texte : le verrou d'une boîte « Mon hypothèse » complète → Faire
    L.zoneTexte.addEventListener('click', (e) => {
      if (!this.actif) return;
      const v = e.target.closest && e.target.closest('.hyp-verrou');
      if (!v || v.disabled || v.closest('.hyp-compacte')) return;
      const boite = v.closest('.hypothese');
      setTimeout(() => { if (boite && !boite.querySelector('.hyp-verrou:not(:disabled)')) { this.ouvrir('faire'); this.pastille.hidden = false; } }, 0);
    }, true);
    // On retient ce que l'enfant a touché dans le texte : après un redécoupage, on reste sur sa sous-page
    L.zoneTexte.addEventListener('pointerdown', (e) => { this.touche = e.target; }, true);
    // Glissement (bonus) : vers la gauche sur le texte → Faire ; vers la droite sur Faire (hors dessin, canevas, blocs, champ) → Lire
    const glisser = (zone, sens, permis) => {
      let x0 = null, y0 = 0;
      zone.addEventListener('touchstart', (e) => { if (!this.actif || e.touches.length !== 1 || !permis(e.target)) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      zone.addEventListener('touchend', (e) => {
        if (x0 === null) return;
        const t = e.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
        if (Math.abs(dx) > 60 && Math.abs(dy) < 50 && Math.sign(dx) === sens) this.ouvrir(sens < 0 ? 'faire' : 'lire');
      }, { passive: true });
    };
    glisser(L.zoneTexte, -1, (t) => !t.closest('input, textarea, select, [contenteditable]'));
    glisser(L.droite, +1, (t) => !t.closest('svg, canvas, input, textarea, select, [contenteditable], .blocklyDiv, .injectionDiv, [data-tel="plan"], [data-tel="tiroir"]'));
  }

  // ---------- Entrer / sortir du mode téléphone ----------
  appliquer(tel) {
    const L = this.livre;
    this.actif = tel;
    if (tel) {
      document.body.append(L.zoneBulle); // la bulle se lit dans les deux onglets, au-dessus de la barre des pages
      this.ouvrir(this.onglet, { force: true });
      this.majBulle();
    } else {
      L.gauche.insertBefore(L.zoneBulle, L.gauche.querySelector('.nav-pages'));
      document.documentElement.style.removeProperty('--tel-bulle');
      delete L.double.dataset.onglet;
      L.gauche.inert = false; L.droite.inert = false;
      this.fermerPanneaux();
      this.mettreEchelle(1);
      this.bandeau(false);
      marquerAppli(L.droite, false);
      retirerZonesSvg(L.zoneAppli);
      for (const e of L.zoneAppli.querySelectorAll('.tel-panneau-cache')) e.classList.remove('tel-panneau-cache');
      for (const e of L.zoneAppli.querySelectorAll('[style*="height"]')) if (e.style.minHeight === '0px') { e.style.height = ''; e.style.minHeight = ''; }
      L.droite.classList.remove('tel-avec-panneaux');
    }
    this.largeur = -1; // la rotation ramène à la première sous-page
    this.pageChangee({ rotation: true });
  }

  majBulle() {
    if (!this.actif) return;
    const b = this.livre.zoneBulle;
    const h = b.innerHTML.trim() ? Math.ceil(b.getBoundingClientRect().height) + 4 : 0;
    document.documentElement.style.setProperty('--tel-bulle', `${h}px`);
  }

  // ---------- Les onglets ----------
  ouvrir(quoi, { force = false } = {}) {
    const L = this.livre;
    if (!force && quoi === this.onglet && this.actif && L.double.dataset.onglet === quoi) { if (quoi === 'lire') this.pastille.hidden = true; return; }
    this.onglet = quoi;
    this.btnLire.setAttribute('aria-selected', String(quoi === 'lire'));
    this.btnFaire.setAttribute('aria-selected', String(quoi === 'faire'));
    if (!this.actif) return;
    L.double.dataset.onglet = quoi;
    L.gauche.inert = quoi !== 'lire';
    L.droite.inert = quoi !== 'faire';
    if (quoi === 'lire') this.pastille.hidden = true;
    else this.ajusterPlusTard();
    this.fermerPanneaux();
    this.majNumero();
    window.dispatchEvent(new CustomEvent('exploratheque-onglet', { detail: quoi }));
  }

  // ---------- Le texte change : redécouper, et peut-être allumer le point ● ----------
  observerTexte() { this.observer.observe(this.livre.zoneTexte, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open'], attributeOldValue: true, characterData: true }); }
  silence(f) {
    this.observer.disconnect();
    try { f(); } finally { this.observer.takeRecords(); this.observerTexte(); }
  }
  texteChange(liste) {
    if (!this.actif) return;
    const vraies = liste.filter((m) => !(m.type === 'attributes' && m.attributeName === 'class' && [HORS, 'tel-coupe'].some((c) => String(m.oldValue || '').includes(c) !== m.target.classList.contains(c))));
    if (!vraies.length) return;
    const nouveau = vraies.some((m) => m.type === 'childList' || m.type === 'characterData'
      || (m.type === 'attributes' && m.attributeName === 'class' && /\bcache\b/.test(m.oldValue || '') && !m.target.classList.contains('cache')));
    if (nouveau && this.onglet === 'faire') this.pastille.hidden = false;
    this.plusTard();
  }
  plusTard() {
    if (!this.actif || this.attente) return;
    this.attente = true;
    queueMicrotask(() => { this.attente = false; this.decouper({ garder: true }); });
  }
  redimensionne() {
    if (!this.actif) return;
    const l = Math.round(this.livre.zoneTexte.clientWidth);
    const rotation = l !== this.largeur;
    this.largeur = l;
    this.decouper({ garder: !rotation });
  }

  /** La page a changé (ou l'écran) : nouveau découpage, première sous-page, point ● éteint */
  pageChangee({ rotation = false } = {}) {
    this.observer.takeRecords();
    this.pastille.hidden = true;
    this.touche = null;
    if (rotation) this.largeur = this.actif ? Math.round(this.livre.zoneTexte.clientWidth) : -1;
    this.decouper({ garder: false });
    this.observer.takeRecords();
    this.reessais = 0;
    this.sansPanneaux = false;
    // sur téléphone, « 📖 Comment lire ce graphique » commence fermé (il prendrait la place de l'appli ; un toucher l'ouvre)
    if (this.actif) for (const x of this.livre.zoneAppli.querySelectorAll('details.lire-graphique[open], details.aide-lire[open]')) x.open = false;
    this.autoActif = null; this.autoOuvert = null;
    // (une autre page repart du premier panneau et de la première page de la galerie : sinon l'état de la page d'avant
    //  fuit — un panneau qui ne tient pas ici, une galerie à sa 3e page —, et la page n'a pas la même mise en page selon
    //  qu'on l'ouvre seule ou en feuilletant ; un changement de sens, lui, garde tout)
    if (!rotation) {
      if (this.panneauOuvert) { this.panneauOuvert = 0; if (this.boutonsPanneaux) this.panneaux(); }
      this.pageGalerie = 0; this.galerieIci = null;
    }
    this.ajusterPlusTard();
  }

  // ---------- L'appli : la faire tenir dans l'écran « Faire » ----------
  /** L'appli à l'échelle e, dans une colonne de w px (centrée) : sa largeur logique est w / e, elle s'y remet en page */
  mettreEchelle(e, w = null) {
    const a = this.livre.zoneAppli;
    this.echelle = e;
    const W = this.livre.droite.clientWidth;
    if (e === 1 && (!w || w >= W)) {
      a.style.removeProperty('--tel-echelle'); a.classList.remove('tel-reduite');
      for (const k of ['width', 'zoom', 'margin-left']) a.style.removeProperty(k);
      return;
    }
    w = Math.min(w || W, W);
    a.style.setProperty('--tel-echelle', String(e));
    a.classList.add('tel-reduite');
    // « zoom » (et pas transform) : la mise en page elle-même rapetisse, rien ne déborde en dessous
    // (les longueurs de l'élément zoomé sont multipliées par e : largeur logique w / e, marge (W - w) / 2 / e)
    a.style.width = `${w / e}px`;
    a.style.marginLeft = `${Math.max(0, (W - w) / 2) / e}px`;
    if (e === 1) a.style.removeProperty('zoom'); else a.style.zoom = String(e);
  }
  // ---------- Les panneaux d'une appli trop grande (def.telephonePanneaux) : un seul à l'écran, les autres à un toucher ----------
  // def.telephonePanneaux = [{ nom: '🧩 Programme', el: '.ab-blocs', remplir: true }, { nom: '🗺 Labyrinthe', el: '.ab-plateau, …' }, …]
  //   el : les éléments de l'appli de ce panneau (sélecteur, relu à chaque fois : l'appli peut se redessiner) ;
  //   ce qui n'est dans aucun panneau reste toujours visible ; remplir : true (le premier élément) ou un sélecteur : il prend la
  //   hauteur qui reste.
  //   livre.panneau(k) ouvre un panneau (un « Montre-moi » peut l'appeler pour montrer où il se passe quelque chose).
  panneaux() {
    const L = this.livre, P = panneauxDe(L.def);
    if (!P || !P.length) return false;
    if (this.sansPanneaux && this.elPanneaux) { // (panneaux par défaut : seulement si l'appli ne tient pas sans eux)
      this.elPanneaux.hidden = true; this.elPanneaux.removeAttribute('data-variante');
      L.droite.classList.remove('tel-avec-panneaux');
      for (const e of L.zoneAppli.querySelectorAll('.tel-panneau-cache')) e.classList.remove('tel-panneau-cache');
      return false;
    }
    if (!this.elPanneaux) {
      this.panneauOuvert = 0;
      this.boutonsPanneaux = P.map((p, k) => el('button', { type: 'button', role: 'tab', class: 'tel-panneau-onglet', 'aria-selected': String(k === 0), onclick: () => this.ouvrirPanneau(k) }, p.nom));
      this.elPanneaux = el('div', { class: 'tel-panneaux tel-ui', role: 'tablist', 'data-variante': 'telephone', 'aria-label': 'Les parties de l\'appli' }, ...this.boutonsPanneaux);
      L.droite.insertBefore(this.elPanneaux, L.zoneAppli);
      L.panneau = (k) => this.ouvrirPanneau(k);
      // un pari verrouillé dans un panneau : on passe au panneau suivant (l'expérience qui répond)
      L.zoneAppli.addEventListener('click', (e) => {
        const v = e.target.closest && e.target.closest('.hyp-verrou');
        if (!v || v.disabled || !this.actif) return;
        const boite = v.closest('.hypothese');
        setTimeout(() => {
          if (!boite || boite.querySelector('.hyp-verrou:not(:disabled)')) return;
          const P2 = panneauxDe(L.def);
          const k = P2.findIndex((p) => [...L.zoneAppli.querySelectorAll(p.el)].some((x) => x.contains(boite)));
          if (k < 0) return;
          for (let j = k + 1; j < P2.length; j++) if (!this.boutonsPanneaux[j].hidden) { this.ouvrirPanneau(j); return; }
        }, 0);
      }, true);
      // l'appli se redessine (changement de mode…) : on range à nouveau ses éléments
      // (un dessin SVG remplacé par un autre — l'appli le redessine quand sa taille change — ne compte pas : sinon le réglage
      //  et le dessin se relancent sans fin ; un changement de taille passe par la signature de l'appli)
      // (un texte qui change — un score, un compteur réécrit à chaque image d'un jeu — non plus : s'il fait déborder, la
      //  surveillance du débordement s'en charge ; sinon le réglage tournait à chaque image, 31/12)
      const redessin = (m) => [...m.addedNodes, ...m.removedNodes].every((n) => n instanceof SVGElement || n.nodeType === 3);
      // (nos propres boutons — numéro de la galerie… — ne comptent pas : sinon réglage et numéro se relancent sans fin,
      //  l'écran clignote, 31/12)
      new MutationObserver((l) => { if (this.actif && l.some((m) => !(m.target instanceof SVGElement) && !m.target.closest('svg, .injectionDiv, .tel-ui') && !redessin(m))) this.ajusterPlusTard(); })
        .observe(L.zoneAppli, { childList: true, subtree: true });
    }
    const a = L.zoneAppli;
    // un panneau sans rien à cette page n'a pas d'onglet ; si c'était l'ouvert, on ouvre le premier qui a quelque chose
    // (un élément caché par l'appli elle-même — .cache, hidden — ne compte pas)
    const pleins = P.map((p) => [...a.querySelectorAll(p.el)].some((e) => !e.closest('.cache, [hidden]')));
    // à une page où aucun panneau n'a rien (autre appli), pas de bande : l'appli est ajustée comme les autres
    const utile = pleins.includes(true);
    this.elPanneaux.hidden = !utile;
    if (utile) this.elPanneaux.setAttribute('data-variante', 'telephone'); else this.elPanneaux.removeAttribute('data-variante');
    L.droite.classList.toggle('tel-avec-panneaux', this.actif && utile);
    if (!utile) { for (const e of a.querySelectorAll('.tel-panneau-cache')) e.classList.remove('tel-panneau-cache'); return false; }
    for (let k = 0; pleins.filter(Boolean).length < 2 && k < P.length; k++) pleins[k] = true; // (au moins deux onglets : la bande ne change pas de forme d'une page à l'autre)
    P.forEach((p, k) => { this.boutonsPanneaux[k].hidden = !pleins[k]; });
    if (!pleins[this.panneauOuvert] && pleins.includes(true)) this.panneauOuvert = pleins.indexOf(true);
    P.forEach((p, k) => {
      for (const e of a.querySelectorAll(p.el)) e.classList.toggle('tel-panneau-cache', k !== this.panneauOuvert);
      this.boutonsPanneaux[k].setAttribute('aria-selected', String(k === this.panneauOuvert));
    });
    const p = P[this.panneauOuvert];
    const r = p.remplir ? [...a.querySelectorAll(typeof p.remplir === 'string' ? p.remplir : p.el)].find((e) => e.getClientRects().length) : null;
    if (r) {
      r.style.height = ''; r.style.minHeight = '';
      const d = L.droite;
      const bas = d.getBoundingClientRect().top + d.clientHeight - (parseFloat(getComputedStyle(a).paddingBottom) || 0);
      let fin = 0;
      for (const c of a.querySelectorAll('*:not(svg *)')) { const q = c.getBoundingClientRect(); if (q.height && c.getClientRects().length && !c.closest('.injectionDiv') && !dansUnDefilant(c, a)) fin = Math.max(fin, q.bottom); }
      const h = Math.max(80, Math.floor(r.getBoundingClientRect().height + bas - fin - 2));
      r.style.height = `${h}px`; r.style.minHeight = '0';
      const trop = d.scrollHeight - d.clientHeight; // (marges, arrondis) : on reprend ce qui dépasse encore
      if (trop > 0) r.style.height = `${Math.max(80, h - trop - 1)}px`;
      window.dispatchEvent(new Event('resize'));
    }
    return true;
  }
  // ---------- Une fenêtre qu'on feuillette (def.telephoneFenetres = '.vv-arbre-zone') : sur téléphone, une boîte à ascenseur
  // de l'appli ne défile plus au doigt ; des boutons ▲ ▼ (et ◀ ▶ si elle est plus large) l'avancent de 80 % de sa taille ----------
  fenetres() {
    // (par défaut : les boîtes « qui défilent » des robots — chronogrammes, grands tableaux —, si elles débordent)
    const L = this.livre, sel = L.def.telephoneFenetres || '.defile-chrono, .defile-table';
    for (const f of L.zoneAppli.querySelectorAll(sel)) {
      let barre = f.telBarre && f.telBarre.isConnected ? f.telBarre : null; // (ses boutons ; une galerie peut se glisser entre eux)
      if (!this.actif) { f.classList.remove('tel-fenetre'); if (barre) barre.hidden = true; continue; }
      f.classList.add('tel-fenetre');
      if (!barre) {
        const bouton = (txt, nom, dx, dy) => el('button', { type: 'button', 'aria-label': nom,
          onclick: () => f.scrollBy({ left: dx * f.clientWidth * 0.8, top: dy * f.clientHeight * 0.8, behavior: 'auto' }) }, txt);
        barre = el('div', { class: 'tel-fenetre-boutons tel-ui' },
          bouton('▲', 'Monter', 0, -1), bouton('▼', 'Descendre', 0, 1), bouton('◀', 'Vers la gauche', -1, 0), bouton('▶', 'Vers la droite', 1, 0));
        f.after(barre); f.telBarre = barre;
        f.addEventListener('scroll', () => majFenetre(f, barre), { passive: true });
      }
      majFenetre(f, barre);
    }
  }

  // ---------- Une galerie qu'on feuillette (def.telephoneGalerie = { el: '.vv-galerie' }) : des pages de cartes, ◀ ▶ ----------
  galerie() {
    const L = this.livre, G = L.def.telephoneGalerie || GALERIE_DEFAUT;
    if (!G) return;
    // (plusieurs galeries possibles, une par panneau : celle qui est à l'écran)
    const tous = [...L.zoneAppli.querySelectorAll(G.el)];
    let g = tous.find((x) => x.getClientRects().length && !x.closest('.tel-panneau-cache, .tel-auto-cache')) || tous[0] || null;
    if (!g && !L.def.telephoneGalerie) {
      // (une liste de cartes pareilles ; choisie une fois par page et par largeur : sinon, selon l'échelle ou les panneaux
      //  essayés, elle était galerie un coup sur deux, et la page clignotait entre deux mises en page, 31/12)
      const cle = `${L.page}:${L.droite.clientWidth}`;
      if (this.listeCle !== cle || (this.listeG && !this.listeG.isConnected)) { this.listeCle = cle; this.listeG = listeHomogene(L.zoneAppli, L.droite.clientHeight); }
      g = this.listeG;
    }
    for (const x of tous) if (x !== g) for (const c of x.children) c.classList.remove(HORS);
    if (g && g.tagName === 'TABLE' && g.tBodies.length === 1 && !g.querySelector(':scope > tr')) g = g.tBodies[0]; // (lignes dans un <tbody>)
    if (!this.pager) {
      this.pagePrec = el('button', { type: 'button', 'data-tel': 'galerie-precedente', 'aria-label': 'Fiches précédentes', onclick: () => { this.pageGalerie--; this.galerie(); } }, '◀ précédentes');
      this.pageSuiv = el('button', { type: 'button', 'data-tel': 'galerie-suivante', 'aria-label': 'Fiches suivantes', onclick: () => { this.pageGalerie++; this.galerie(); } }, 'suivantes ▶');
      this.pageNum = el('span', { class: 'tel-galerie-num' });
      this.pager = el('div', { class: 'tel-galerie-pages tel-ui' }, this.pagePrec, this.pageNum, this.pageSuiv);
      this.pageGalerie = 0;
    }
    // (la galerie d'avant — une autre page, une liste devenue courte — rend ses cartes et ses boutons : sinon elle restait
    //  feuilletée en douce, et la page n'avait pas la même mise en page selon qu'on l'ouvrait seule ou en feuilletant)
    if (this.galerieVue && this.galerieVue !== g) { for (const c of this.galerieVue.children) c.classList.remove(HORS); this.galerieVue = null; }
    if (!g || !this.actif) { if (g) for (const c of g.children) c.classList.remove(HORS); this.pager.hidden = true; return; }
    let apres = g.tagName === 'TBODY' ? g.parentElement : g; // (les boutons sous le tableau, pas dedans)
    if (apres.parentElement && apres.parentElement.matches('.tel-fenetre')) apres = apres.parentElement; // (ni dans une fenêtre qui glisse)
    if (this.pager.previousElementSibling !== apres) apres.after(this.pager);
    if (this.galerieVue !== g || this.galerieN !== g.children.length) { this.pageGalerie = 0; this.galerieVue = g; this.galerieN = g.children.length; }
    // (entete : la première rangée reste, ex. l'en-tête d'un tableau ; garde : ce qui reste toujours, ex. la règle d'une frise)
    const cartes = [...g.children].slice(G.entete && g.firstElementChild && g.firstElementChild.querySelector('th') ? 1 : 0).filter((c) => !c.matches('.tel-ui') && !(G.garde && c.matches(G.garde)));
    for (const c of cartes) c.classList.remove(HORS);
    if (!g.getClientRects().length) { this.pager.hidden = true; return; } // (sa galerie est dans un panneau fermé)
    const d = L.droite;
    const limite = d.getBoundingClientRect().top + d.clientHeight - this.pager.offsetHeight - 6 - (parseFloat(getComputedStyle(L.zoneAppli).paddingBottom) || 0) - 2;
    // les pages : autant de cartes qu'il en tient au-dessus des boutons, de rangée en rangée
    const pages = [];
    let i = 0;
    while (i < cartes.length) {
      pages.push(i);
      cartes.forEach((c, k) => c.classList.toggle(HORS, k < i));
      let j = i;
      while (j + 1 < cartes.length && cartes[j + 1].getBoundingClientRect().bottom <= limite) j++;
      // vérification : avec seulement cette page, « Faire » ne défile pas
      const montrer = () => cartes.forEach((c, k) => c.classList.toggle(HORS, k < i || k > j));
      montrer();
      while (j > i && d.scrollHeight - d.clientHeight > 1) { j--; montrer(); }
      i = j + 1;
    }
    // (la carte « en cours » de l'appli — l'étape où on en est — : quand elle change, on va à sa page)
    const ici = cartes.findIndex((c) => c.matches('.ici, .actif, .en-cours, [aria-current]:not([aria-current="false"])'));
    if (ici >= 0 && cartes[ici] !== this.galerieIci) {
      let k = pages.length - 1;
      while (k > 0 && pages[k] > ici) k--;
      this.pageGalerie = k;
    }
    this.galerieIci = ici >= 0 ? cartes[ici] : null;
    this.pageGalerie = Math.max(0, Math.min(pages.length - 1, this.pageGalerie));
    const de = pages[this.pageGalerie], a = (pages[this.pageGalerie + 1] ?? cartes.length) - 1;
    cartes.forEach((c, k) => c.classList.toggle(HORS, k < de || k > a));
    this.pagePrec.disabled = this.pageGalerie === 0;
    this.pageSuiv.disabled = this.pageGalerie >= pages.length - 1;
    const num = `${this.pageGalerie + 1} / ${pages.length}`;
    if (this.pageNum.textContent !== num) this.pageNum.textContent = num;
    this.pager.hidden = pages.length < 2; // (une seule page : pas de boutons)
  }

  /** Après un « Montre-moi » : on ouvre le panneau où il s'est passé quelque chose (ce qui vient d'apparaître, ou ce vers
   *  quoi l'appli a fait défiler la page) ; si le panneau ouvert en a, on y reste */
  apresMontre() {
    const L = this.livre, P = panneauxDe(L.def);
    if (!this.actif || !P || !P.length) return;
    const d = L.droite, a = L.zoneAppli;
    const touches = new Set();
    const obs = new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 && !(n instanceof SVGElement)) touches.add(n); });
    obs.observe(a, { childList: true, subtree: true });
    const ou = (n) => P.findIndex((p) => [...a.querySelectorAll(p.el)].some((e) => e.contains(n)));
    const regarder = (fin) => {
      if (fin) obs.disconnect();
      if (d.scrollTop > 0) { const r = d.getBoundingClientRect(); const ici = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 120)); if (ici) touches.add(ici); d.scrollTop = 0; }
      const compte = P.map(() => 0);
      for (const n of touches) if (n.isConnected) { const k = ou(n); if (k >= 0) compte[k]++; }
      if (compte[this.panneauOuvert] > 0) return;
      const k = compte.indexOf(Math.max(...compte));
      if (compte[k] > 0) this.ouvrirPanneau(k);
    };
    queueMicrotask(() => regarder(false)); // (l'appli a souvent déjà tout dessiné)
    setTimeout(() => regarder(false), 80);
    setTimeout(() => regarder(true), 450); // (défilement doux, dessin un peu plus tard)
  }

  ouvrirPanneau(k) {
    if (this.panneauOuvert !== k) this.autoOuvert = null; // (les parties automatiques d'un autre panneau)
    this.panneauOuvert = k;
    this.reessais = 0;
    if (this.actif && this.onglet !== 'faire') this.ouvrir('faire');
    this.panneaux();
    this.ajusterPlusTard();
  }

  ajusterPlusTard() {
    if (!this.actif || this.ajustement) return;
    // Pendant qu'on écrit (clavier ouvert, il change la hauteur de l'écran) : on ne refait pas la mise en page, trop lente
    // sur un téléphone et qui peut déplacer le champ ; on la refait quand le champ est quitté (31/12, « Mon plan d'histoire »)
    const actif = document.activeElement;
    if (actif && actif.matches('textarea, input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]), [contenteditable]') && this.livre.zoneAppli.contains(actif)) {
      if (!this.apresSaisie) { this.apresSaisie = true; actif.addEventListener('blur', () => { this.apresSaisie = false; setTimeout(() => this.ajusterPlusTard(), 50); }, { once: true }); }
      return;
    }
    // Disjoncteur : des réglages qui s'enchaînent sans que l'enfant touche à rien, c'est une boucle (deux mises en page qui
    // se renvoient la balle : galerie, panneaux, échelle…) : l'écran clignote. On s'arrête sur la dernière ; un toucher ou
    // une autre page/onglet réarme (31/12, « Le problème et le méchant », page 4)
    const t = performance.now(), cle = `${this.livre.page}:${this.onglet}:${this.sousPage}`;
    if (cle !== this.boucleCle) { this.boucleCle = cle; this.boucle = []; this.gele = false; }
    if (this.gele) return;
    this.boucle = (this.boucle || []).filter((x) => t - x < 1500);
    this.boucle.push(t);
    if (this.boucle.length > 12) { this.gele = true; console.info('téléphone : réglage en boucle, arrêté'); return; }
    this.ajustement = requestAnimationFrame(() => { this.ajustement = 0; this.ajuster(); });
  }
  /** Ajuste l'appli : elle tient telle quelle ; sinon dans une colonne plus étroite (un dessin proportionnel rapetisse),
   *  puis réduite (jamais sous PLANCHER) ; sinon sa variante, ou le bandeau « tablette » */
  ajuster() {
    if (!this.actif || this.enAjustement) return;
    const L = this.livre, d = L.droite, a = L.zoneAppli;
    this.enAjustement = true;
    const gardeHaut = d.scrollTop; // les essais d'échelle ne doivent pas ramener en haut ce que l'enfant regardait
    try {
      marquerAppli(d, true);
      // le bandeau d'abord (seulement s'il est demandé par l'atelier) : les panneaux et la galerie se mesurent sans lui
      this.bandeau(!!L.def.telephoneTablette && !this.bandeauFerme);
      this.panneauxAuto(null); // (on repart sans les panneaux automatiques)
      // les dessins plus larges que hauts (selon leur viewBox) pourront être limités en hauteur, couché (feuille de style)
      for (const sv of a.querySelectorAll('svg:not(svg svg):not(.blocklySvg):not(.blocklyFlyout):not(.plan-logique):not(.bac-circuits)')) {
        const vb = sv.viewBox && sv.viewBox.baseVal;
        const large = vb && vb.width ? vb.width >= vb.height : (Number(sv.getAttribute('width')) || 1) >= (Number(sv.getAttribute('height')) || 1);
        sv.toggleAttribute('data-tel-plafond', !!large);
        // (marqué aussi sur sa boîte : une appli qui redessine son SVG en entier — à chaque changement de taille — garde le
        //  plafond, sinon dessin et réglage se relancent sans fin)
        if (sv.parentElement && sv.parentElement !== a) sv.parentElement.toggleAttribute('data-tel-plafond-dessin', !!large);
      }
      this.panneaux();
      try { this.fenetres(); } catch (e) { console.warn('fenêtres :', e); }
      try { this.galerie(); } catch (e) { console.warn('galerie :', e); }
      phrasesAvecLiens(a);
      const variante = !!d.querySelector('[data-variante="telephone"]');
      const force = (!variante || L.def.telephoneTablette === 'toujours') && !!L.def.telephoneTablette && !this.bandeauFerme; // l'atelier le dit lui-même (ex. l'atelier de BD)
      this.bandeau(force);
      const W = d.clientWidth;
      const ds = getComputedStyle(d);
      const hauteur = () => { const ds2 = getComputedStyle(d); return d.clientHeight - (parseFloat(ds2.paddingTop) || 0) - (parseFloat(ds2.paddingBottom) || 0) - (this.elBandeau && !this.elBandeau.hidden ? this.elBandeau.offsetHeight : 0); };
      if (!W || !hauteur()) return;
      const essai = (e, w) => {
        this.mettreEchelle(e, w);
        const ra = a.getBoundingClientRect(), cs = getComputedStyle(a);
        let bas = 0;
        for (const c of a.children) { const r = c.getBoundingClientRect(); if (r.width || r.height) bas = Math.max(bas, r.bottom - ra.top); }
        const h = Math.max(bas / e + (parseFloat(cs.paddingBottom) || 0), a.scrollHeight > a.clientHeight + 1 ? a.scrollHeight : 0);
        return h * e <= hauteur() + 1 && a.scrollWidth * e <= w + 1 && d.scrollHeight <= d.clientHeight + 1 && toutVisible(d, a);
      };
      const largeurs = [W, ...[0.8, 0.65, 0.5, 0.42, 0.35].map((k) => Math.round(W * k)).filter((w) => w >= 240)];
      const echelles = [1, 0.95, 0.9, 0.85, 0.8, PLANCHER];
      // Les essais, du plus simple au plus serré : telle quelle ; couché, le corps sur deux colonnes ; une colonne plus
      // étroite ; la réduction (jamais sous PLANCHER). Les panneaux par défaut (ou déclarés « si besoin ») ne servent qu'à
      // une appli qui ne tient pas sans eux : on essaie d'abord sans (seulement les essais à l'échelle 1).
      const tenter = (complet) => {
        if (essai(1, W)) return true;
        if (!complet) for (const e of [0.95, 0.9]) if (essai(e, W)) return true;
        const corps = W >= 560 ? corpsDe(a) : null;
        if (corps) {
          corps.classList.add('tel-appli-colonnes');
          for (const e of complet ? echelles : [1, 0.95, 0.9]) if (essai(e, W)) return true;
          corps.classList.remove('tel-appli-colonnes');
        }
        if (!complet) return false;
        for (const e of echelles) for (const w of largeurs) if (!(e === 1 && w === W) && essai(e, w)) return true;
        return false;
      };
      const siBesoin = !L.def.telephonePanneaux || !!L.def.telephonePanneauxSiBesoin;
      // (déjà en panneaux automatiques à cette page et à cet écran : on y reste, sans tout réessayer — un onglet touché)
      if (this.autoActif === `${L.page}:${W}:${this.panneauOuvert}`) {
        if (this.panneauxAuto({ a, tenter, essai, echelles, W })) return this.bandeau(force);
        this.autoActif = null;
      }
      if (siBesoin) {
        this.panneaux(); // (crée la bande la première fois)
        this.sansPanneaux = true; this.panneaux(); this.galerie();
        if (tenter(false)) return this.bandeau(force);
        this.sansPanneaux = false; this.panneaux(); this.galerie();
      }
      if (tenter(true)) return this.bandeau(force);
      // Dernier recours avant le bandeau : les blocs du corps de l'appli répartis en panneaux automatiques
      if (this.panneauxAuto({ a, tenter, essai, echelles, W })) { this.autoActif = `${L.page}:${W}:${this.panneauOuvert}`; return this.bandeau(force); }
      this.mettreEchelle(1);
      this.bandeau(true); // T4 : en attendant sa variante (ou un panneau encore trop grand), l'appli défile, et on le dit honnêtement
      // (l'appli finit peut-être de se dessiner : Blockly, images… on réessaie deux fois avant de s'y tenir)
      if ((this.reessais = (this.reessais || 0) + 1) <= 2) setTimeout(() => this.ajusterPlusTard(), 600 * this.reessais);
    } finally {
      if (gardeHaut && d.scrollHeight > d.clientHeight + 1) d.scrollTop = gardeHaut;
      agrandirCiblesSvg(a);
      for (const bande of d.querySelectorAll(':scope > .tel-panneaux')) nomsQuiTiennent(bande);
      // (les boutons des fenêtres feuilletées, une fois tout rangé : fenêtre cachée par un panneau, rétrécie par les colonnes…)
      // (seulement montrer ou cacher selon que la fenêtre est à l'écran : recalculer ici si elle déborde relancerait le
      //  réglage sans fin — la barre apparaît, l'appli rapetisse, la fenêtre ne déborde plus, la barre disparaît…)
      for (const f of a.querySelectorAll('.tel-fenetre')) if (f.telBarre) f.telBarre.hidden = f.telBarre.dataset.sert !== '1';
      // (une image de l'appli pas encore chargée — on feuillette plus vite que le réseau — changera la mise en page :
      //  on refera le réglage quand elle arrivera, sinon la page ne serait pas réglée comme ouverte seule)
      for (const img of a.querySelectorAll('img')) {
        if (img.complete || img.dataset.telAttend) continue;
        img.dataset.telAttend = '1';
        const fini = () => { delete img.dataset.telAttend; this.reessais = 0; this.autoActif = null; this.ajusterPlusTard(); };
        img.addEventListener('load', fini, { once: true }); img.addEventListener('error', fini, { once: true });
      }
      liensCibles(a);
      this.signature = signatureDe(a);
      requestAnimationFrame(() => { this.enAjustement = false; });
    }
  }
  /** Panneaux automatiques : quand rien d'autre ne tient, les blocs du corps de l'appli sont répartis en groupes qui tiennent
   *  chacun à l'écran (dans l'ordre), un onglet par groupe. outils = null : tout remettre comme avant. */
  panneauxAuto(outils) {
    const L = this.livre, d = L.droite;
    const remettre = () => {
      for (const x of L.zoneAppli.querySelectorAll('.tel-auto-cache')) x.classList.remove('tel-auto-cache');
      if (this.elAuto) { this.elAuto.hidden = true; this.elAuto.removeAttribute('data-variante'); }
      if (!(this.elPanneaux && !this.elPanneaux.hidden)) d.classList.remove('tel-avec-panneaux');
      d.classList.remove('tel-avec-deux-bandes');
    };
    remettre();
    if (!outils) return false;
    // (sous les panneaux déclarés par le livre, s'il y en a : une deuxième bande, pour le panneau ouvert)
    const dessous = !!(this.elPanneaux && !this.elPanneaux.hidden);
    const { a, tenter } = outils;
    const corps = corpsDe(a);
    this.raisonAuto = corps ? '' : 'pas de corps'; // (pour les relevés : pourquoi pas de panneaux automatiques)
    this.corpsAuto = corps;
    if (!corps) return false;
    // les blocs : les enfants du corps ; un bloc bien plus haut que l'écran qui a lui-même plusieurs enfants est ouvert
    const visibles = (x) => [...x.children].filter((c) => c.getClientRects().length && c.getBoundingClientRect().height > 1 && !c.matches('.tel-ui'));
    const hEcran = L.droite.clientHeight;
    const blocs = [];
    const ouverts = new Set([corps]); // (les boîtes dont les enfants sont devenus des blocs)
    const ouvrir = (x, prof) => {
      ouverts.add(x);
      for (const c of visibles(x)) {
        if (prof < 2 && c.getBoundingClientRect().height > hEcran && !c.matches('svg, canvas, table, figure, .injectionDiv, .hypothese') && visibles(c).length >= 2) ouvrir(c, prof + 1);
        else blocs.push(c);
      }
    };
    ouvrir(corps, 0);
    if (blocs.length < 2) { this.raisonAuto = 'un seul bloc'; return false; }
    if (!this.elAuto) {
      this.elAuto = el('div', { class: 'tel-panneaux tel-panneaux-auto tel-ui', role: 'tablist', 'aria-label': 'Les parties de l\'appli' });
      d.insertBefore(this.elAuto, L.zoneAppli);
      this.autoOuvert = null;
    }
    this.elAuto.hidden = false;
    if (!dessous) this.elAuto.setAttribute('data-variante', 'telephone');
    this.elAuto.classList.toggle('tel-sous', dessous);
    d.classList.add('tel-avec-panneaux');
    d.classList.toggle('tel-avec-deux-bandes', dessous);
    const montrer = (groupe) => {
      for (const b of blocs) b.classList.toggle('tel-auto-cache', !groupe.includes(b));
      // (une boîte ouverte dont aucun bloc n'est dans la partie : cachée aussi, sinon ses marges restent)
      for (const p of ouverts) if (p !== corps) p.classList.toggle('tel-auto-cache', !groupe.some((b) => p.contains(b)));
    };
    // les groupes : on ajoute les blocs un à un tant que le groupe tient (essais complets : colonnes, réduction)
    const groupes = [];
    let courant = [];
    // (« Mon hypothèse » trop haute pour l'écran, couché : elle aussi se range en parties)
    // (un atelier à blocs ne se découpe pas : sa barre sans son espace de travail n'a pas de sens, et la boîte garde sa hauteur)
    const ouvrable = (b) => !b.matches('svg, canvas, table, figure, .injectionDiv, :has(> .injectionDiv), :has(> * > .injectionDiv)') && visibles(b).length >= 2;
    for (let i = 0; i < blocs.length; i++) {
      const b = blocs[i];
      montrer([...courant, b]);
      if (tenter(true)) { courant.push(b); continue; }
      if (courant.length) groupes.push(courant);
      courant = [b];
      montrer(courant);
      if (tenter(true)) continue;
      // un bloc seul ne tient pas : on le remplace par ses enfants, s'il en a ; sinon il faudra une vraie variante
      let x = b; // (une boîte qui n'enveloppe qu'une autre boîte : on descend jusqu'à celle qui a plusieurs enfants)
      while (visibles(x).length === 1 && !x.matches('svg, canvas, table, figure, .injectionDiv')) x = visibles(x)[0];
      if (!ouvrable(x)) { this.raisonAuto = `trop grand : ${x.tagName.toLowerCase()}.${x.getAttribute('class') || ''} (dans ${x.parentElement ? x.parentElement.tagName.toLowerCase() + '.' + (x.parentElement.getAttribute('class') || '') : '?'}, ${Math.round(x.getBoundingClientRect().width)}×${Math.round(x.getBoundingClientRect().height)})`; remettre(); return false; }
      const enf = visibles(x);
      for (let y = b; y; y = y === x ? null : visibles(y)[0]) ouverts.add(y);
      b.classList.remove('tel-auto-cache');
      blocs.splice(i, 1, ...enf);
      courant = []; i--;
    }
    if (courant.length) groupes.push(courant);
    if (groupes.length < 2) { remettre(); return false; }
    // les enfants des boîtes ouvertes qui n'étaient pas à l'écran (vides, cachés : un message qui se remplira plus tard)
    // vont avec le bloc d'avant : sinon, en apparaissant, ils resteraient visibles dans toutes les parties
    const groupeDe = new Map();
    groupes.forEach((g, k) => { for (const b of g) groupeDe.set(b, k); });
    for (const p of ouverts) {
      let k = 0;
      for (const c of p.children) {
        if (c.matches('.tel-ui') || ouverts.has(c)) continue;
        if (groupeDe.has(c)) { k = groupeDe.get(c); continue; }
        groupes[k].push(c); blocs.push(c); groupeDe.set(c, k);
      }
    }
    this.groupesAuto = groupes; // (pour les relevés)
    const nom = (g, k) => {
      // (le titre du premier bloc qui en a un ; sinon son premier texte ; sinon celui du bloc suivant…)
      const texte = (b) => { const t = b.querySelector('h3, h4, .titre-appli, legend, .etiquette, b, strong'); const morceaux = []; // (les textes, séparés : des boutons collés ne font pas un seul mot)
        const w = document.createTreeWalker(t || b, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const m = w.currentNode.textContent.trim(); if (m && !w.currentNode.parentElement.closest('style, script')) morceaux.push(m); }
        return morceaux.join(' ').replace(/\s+/g, ' ').trim(); };
      let x = g.map(texte).find(Boolean) || '';
      // (une partie qui continue la précédente — la suite d'une grille de cartes — porte son nom, « (suite) »)
      const TITRE = 'h3, h4, .titre-appli, legend, .hyp-entete';
      const avant = k > 0 ? groupes[k - 1][groupes[k - 1].length - 1] : null;
      // (des mots entiers, jamais coupés au milieu : si la bande est trop étroite, nomsQuiTiennent raccourcit tous les onglets)
      const mots = (t, n) => t.split(' ').filter(Boolean).slice(0, n).join(' ');
      if (avant && !g[0].matches(TITRE) && !g[0].querySelector(TITRE) && (x.length < 4 || avant.parentElement === g[0].parentElement)) {
        const base = noms[k - 1].replace(/^\d+\. /, '').replace(/ \(suite\)$/, '');
        return (noms[k] = `${k + 1}. ${mots(base, 2)} (suite)`);
      }
      return (noms[k] = x ? `${k + 1}. ${mots(x, 3)}` : `Partie ${k + 1}`);
    };
    const noms = [];
    // à l'arrivée sur la page, on ouvre le groupe le plus grand (l'appli elle-même, plutôt que son mode d'emploi)
    if (this.autoOuvert === null || this.autoOuvert === undefined) {
      // (le plus grand : celui qui a le plus de choses à toucher, puis la plus grande surface)
      const CIBLES = 'a[href], button, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"]), canvas, .injectionDiv';
      for (const b of [...blocs, ...ouverts]) b.classList.remove('tel-auto-cache');
      const aire = (g) => g.reduce((t, b) => { const r = b.getBoundingClientRect(); return t + r.width * r.height; }, 0);
      const aires = groupes.map((g) => g.reduce((t, b) => t + b.querySelectorAll(CIBLES).length, 0) * 1e7 + aire(g));
      this.autoOuvert = aires.indexOf(Math.max(...aires));
    }
    this.autoOuvert = Math.min(this.autoOuvert, groupes.length - 1);
    this.elAuto.replaceChildren(...groupes.map((g, k) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(k === this.autoOuvert), onclick: () => { this.autoOuvert = k; this.ajusterPlusTard(); } }, nom(g, k))));
    montrer(groupes[this.autoOuvert]);
    return tenter(true);
  }

  /** Le bandeau « 📱 Plus confortable sur tablette » (fermé d'un toucher, il ne revient pas dans ce livre) */
  bandeau(oui) {
    if (!this.elBandeau) {
      if (!oui) return;
      this.elBandeau = el('div', { class: 'tel-bandeau tel-ui', 'data-tel': 'bandeau-tablette', role: 'note' },
        el('span', {}, '📱 Plus confortable sur tablette'),
        el('button', { type: 'button', 'data-tel': 'bandeau-fermer', 'aria-label': 'Fermer ce message', onclick: () => { this.bandeauFerme = true; this.bandeau(false); this.ajusterPlusTard(); } }, '✖'));
      this.livre.droite.prepend(this.elBandeau);
    }
    this.elBandeau.hidden = !oui || !!this.bandeauFerme;
    this.livre.droite.classList.toggle('tel-avec-bandeau', !this.elBandeau.hidden);
  }

  /** L'unité (morceau qu'on ne coupe pas) qui contient ce nœud */
  uniteDe(n) {
    if (!n) return -1;
    return this.unites.findIndex((u) => u === n || u.contains(n));
  }

  decouper({ garder = false } = {}) {
    const L = this.livre;
    const t = L.zoneTexte;
    let ancre = null;
    if (garder && this.unites.length) {
      const k = this.uniteDe(this.touche);
      const debut = this.coupes[this.sousPage] || 0, fin = this.coupes[this.sousPage + 1] ?? this.unites.length;
      ancre = k >= debut && k < fin ? this.unites[k] : this.unites[debut];
    }
    this.silence(() => {
      for (const e of t.querySelectorAll(`.${HORS}, .tel-coupe, .tel-ouvert`)) e.classList.remove(HORS, 'tel-coupe', 'tel-ouvert');
      for (const e of t.querySelectorAll('.tel-zoome')) { e.classList.remove('tel-zoome'); e.style.removeProperty('zoom'); e.style.removeProperty('--tel-zu'); }
      t.classList.remove('tel-deux-colonnes');
      if (!this.actif || !L.pages.length) { this.unites = []; this.coupes = [0]; this.sousPage = 0; return; }
      envelopperTexte(t);
      phrasesAvecLiens(t);
      liensCibles(t);
      const style = getComputedStyle(t);
      const pb = parseFloat(style.paddingBottom) || 0;
      const hauteur = t.clientHeight - (parseFloat(style.paddingTop) || 0) - pb;
      // Les unités : les enfants du texte ; un bloc plus haut que l'écran qui n'est pas insécable est ouvert (ses enfants)
      const unites = [];
      const ouverts = [];
      const colonnes = document.documentElement.dataset.sens === 'paysage';
      const voir = (parent) => {
        for (const e of parent.children) {
          // (un bloc qui contient une boîte « sur toute la largeur » — column-span — a une boîte vide : on prend ses enfants)
          let r = e.getBoundingClientRect();
          if (e.children.length) {
            let haut = Infinity, bas = -Infinity;
            for (const x of [e, ...e.children]) { const q = x.getBoundingClientRect(); if (q.height > 0) { haut = Math.min(haut, q.top); bas = Math.max(bas, q.bottom); } }
            if (bas > haut) r = { height: bas - haut };
          }
          // sur deux colonnes, une liste s'ouvre toujours (ses lignes passent d'une colonne à l'autre)
          const ouvrir = r.height > hauteur || (colonnes && /^(UL|OL|DL)$/.test(e.tagName));
          // un tableau plus haut que l'écran se coupe entre ses lignes ; sa ligne d'en-tête reste sur chaque sous-page
          if (r.height > hauteur && e.tagName === 'TABLE') {
            e.classList.add('tel-ouvert');
            ouverts.push(e);
            for (const tr of e.querySelectorAll(':scope > tr, :scope > tbody > tr, :scope > thead > tr')) {
              const entete = !!tr.closest('thead') || (!tr.querySelector('td') && !!tr.querySelector('th'));
              if (!entete) unites.push(tr);
            }
            continue;
          }
          if (ouvrir && COUPABLE.has(e.tagName) && !e.matches(INSECABLE) && e.children.length >= 1) {
            envelopperTexte(e);
            e.classList.add('tel-ouvert');
            ouverts.push(e);
            voir(e);
          } else unites.push(e);
        }
      };
      voir(t);
      this.unites = unites;
      this.ouverts = ouverts;
      const n = unites.length;
      const coupes = [], modes = [];
      let i = 0;
      const montrer = (de, a) => { unites.forEach((u, k) => u.classList.toggle(HORS, k < de || k > a)); this.cacherVides(); };
      while (i < n) {
        coupes.push(i);
        // jusqu'où va une sous-page qui commence à l'unité i, sur deux colonnes ou sur une seule ?
        const jusque = (deux) => {
          t.classList.toggle('tel-deux-colonnes', deux);
          montrer(i, n - 1);
          const cadre = t.getBoundingClientRect();
          const limite = cadre.top + t.clientTop + t.clientHeight - pb + 1;
          const droite = cadre.left + t.clientLeft + t.clientWidth - (parseFloat(style.paddingRight) || 0) + 1;
          let j = i;
          while (j + 1 < n) {
            const u = unites[j + 1];
            const r = u.getBoundingClientRect();
            if (r.height === 0 && r.width === 0) { j++; continue; } // caché (.cache) : il suit
            if (deux && estLarge(u)) break; // un bloc large ne va pas dans une colonne
            const mb = deux ? 0 : parseFloat(getComputedStyle(u).marginBottom) || 0; // (sur deux colonnes, la marge du bas tombe au pied de la colonne)
            if (r.bottom + Math.max(0, mb) > limite || (deux && r.right > droite)) break; // (à droite : seulement sur deux colonnes)
            j++;
          }
          // vérification sur la vraie mise en page
          const deborde = () => t.scrollHeight - t.clientHeight > 1 || t.scrollWidth - t.clientWidth > 1;
          while (j > i && j + 1 < n && unites[j].matches(TITRE)) j--;
          montrer(i, j);
          while (j > i && deborde()) { j--; montrer(i, j); }
          // un seul bloc, encore trop haut (une étape d'hypothèse avec un dessin…) : on le réduit un peu (jamais sous 0,75 ;
          // ses boutons gardent 44 px à l'écran)
          for (let essai = 0; essai < 3 && j === i && deborde(); essai++) {
            const u = unites[i], z0 = Number(u.style.zoom) || 1;
            const z = Math.max(PLANCHER, z0 * Math.min((t.clientHeight - pb) / (t.scrollHeight - pb), t.clientWidth / t.scrollWidth) * 0.98); // (trop haut, ou trop large : un tableau)
            if (z >= z0 - 0.001) break;
            u.classList.add('tel-zoome'); u.style.zoom = String(z); u.style.setProperty('--tel-zu', String(z));
          }
          return j;
        };
        let deux = false;
        let j = jusque(false);
        if (colonnes && !estLarge(unites[i])) { const j2 = jusque(true); if (j2 >= j) { j = j2; deux = true; } else jusque(false); }
        modes.push(deux);
        i = j + 1;
      }
      if (!coupes.length) coupes.push(0);
      this.coupes = coupes;
      this.modes = modes;
      let k = 0;
      if (ancre) { const a = this.uniteDe(ancre); if (a >= 0) k = Math.max(0, coupes.findLastIndex((c) => c <= a)); }
      this.montrerSousPage(k);
    });
    this.majNumero();
  }
  /** Un bloc ouvert dont aucune unité n'est sur la sous-page est caché aussi (sinon on verrait son cadre vide) */
  cacherVides() {
    for (const o of [...(this.ouverts || [])].reverse()) {
      const vide = this.unites.every((u) => !o.contains(u) || u.classList.contains(HORS));
      o.classList.toggle('tel-coupe', vide);
    }
  }
  montrerSousPage(k) {
    const n = this.coupes.length;
    k = Math.max(0, Math.min(n - 1, k));
    this.sousPage = k;
    const de = this.coupes[k], a = (this.coupes[k + 1] ?? this.unites.length) - 1;
    this.unites.forEach((u, x) => u.classList.toggle(HORS, x < de || x > a));
    this.livre.zoneTexte.classList.toggle('tel-deux-colonnes', !!(this.modes && this.modes[k]));
    this.cacherVides();
    this.livre.sousPages = n;
    this.livre.sousPage = k;
    this.livre.zoneTexte.scrollTop = 0;
  }
  allerSousPage(k) {
    if (!this.actif) return;
    this.silence(() => this.montrerSousPage(k));
    this.touche = null;
    this.majNumero();
  }

  // ---------- Tourner les pages (et les sous-pages) ----------
  suivant() {
    const L = this.livre;
    if (this.actif && this.onglet === 'lire' && this.sousPage < this.coupes.length - 1) { this.allerSousPage(this.sousPage + 1); return true; }
    L.suivantPage();
    return true;
  }
  precedent() {
    const L = this.livre;
    // (sur Faire, ◀ ▶ tournent les pages : les sous-pages ne concernent que le texte)
    if (this.actif && this.onglet === 'lire' && this.sousPage > 0) { this.allerSousPage(this.sousPage - 1); return true; }
    if (L.page > 0) { L.allerA(L.page - 1); if (this.actif && this.onglet === 'lire') this.allerSousPage(this.coupes.length - 1); }
    return true;
  }

  majNumero() {
    const L = this.livre;
    const n = L.pages.length;
    const sp = this.actif ? this.coupes.length : 1, s = this.actif ? this.sousPage : 0;
    // la sous-page ne se dit que sur Lire (sur Faire, ◀ ▶ tournent les pages)
    const lire = this.onglet === 'lire';
    this.numero.textContent = n ? `Page ${L.page + 1}/${n}${sp > 1 && lire ? ` · ${s + 1}/${sp}` : ''}` : '';
    Object.assign(this.numero.dataset, { page: L.page + 1, pages: Math.max(n, 1), sousPage: s + 1, sousPages: sp });
    const vues = L.pagesVues ? L.pagesVues() : new Set();
    this.points.replaceChildren(...L.pages.map((_, i) => el('i', { class: i === L.page ? 'ici' : vues.has(i) ? 'vu' : '' })));
    this.points.classList.toggle('serres', n > 16);
    this.btnPrec.disabled = L.page === 0 && (s === 0 || !lire);
    const fin = L.page >= n - 1 && (s >= sp - 1 || !lire);
    this.btnSuiv.textContent = fin ? '📚 Autre activité' : '▶';
    this.btnSuiv.setAttribute('aria-label', fin ? 'Autre activité : revenir à la bibliothèque' : 'Page suivante');
    this.btnSuiv.classList.toggle('tel-fin', fin);
  }

  // ---------- Le menu ☰ et le sommaire ----------
  fermerPanneaux() {
    this.panneau.hidden = true;
    this.sommaire.hidden = true;
    this.btnMenu.setAttribute('aria-expanded', 'false');
  }
  menu() {
    if (!this.panneau.hidden) { this.fermerPanneaux(); return; }
    const L = this.livre;
    this.sommaire.hidden = true;
    const entree = (cle, icone, texte, action, extra = null) => el('button', { type: 'button', class: 'tel-entree', 'data-tel-menu': cle, onclick: () => { this.fermerPanneaux(); action(); } },
      el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, icone), el('span', { class: 'tel-entree-texte' }, texte, extra));
    const titre = typeof L.def.titre === 'function' ? L.def.titre(L) : L.def.titre;
    const parcours = L.barre.querySelector('.vers-parcours');
    const projets = L.barre.querySelector('.projets-bouton'); // « 💾 Mes projets » (commun/projets.js, posé par le livre ou l'atelier)
    const entrees = [
      entree('qui-joue', '👤', 'Qui joue ?', () => import('./qui-joue.js').then((m) => m.ouvrirQuiJoue({})).catch((e) => console.warn(e))),
      projets ? entree('mes-projets', '💾', 'Mes projets', () => projets.click(), el('small', { class: 'tel-entree-detail' }, ` (${(projets.querySelector('.projets-bouton-nom') || projets).textContent.trim()})`)) : null,
      parcours ? el('a', { class: 'tel-entree', 'data-tel-menu': 'parcours', href: parcours.getAttribute('href') }, el('span', { class: 'tel-icone', 'aria-hidden': 'true' }, '🧭'), el('span', { class: 'tel-entree-texte' }, 'Parcours')) : null,
      entree('sommaire', '📑', 'Sommaire', () => this.ouvrirSommaire()),
      entree('hypotheses', '📒', 'Mes hypothèses', () => this.ouvrirCarnet()),
    ].filter(Boolean);
    this.panneau.replaceChildren(
      el('div', { class: 'tel-panneau-tete' }, el('b', { class: 'tel-panneau-titre' }, titre),
        el('button', { type: 'button', class: 'tel-fermer', 'data-tel': 'menu-fermer', 'aria-label': 'Fermer le menu', onclick: () => this.fermerPanneaux() }, '✖ Fermer')),
      el('div', { class: `tel-entrees${entrees.length > 4 ? ' nombreuses' : ''}` }, ...entrees));
    this.panneau.hidden = false;
    this.btnMenu.setAttribute('aria-expanded', 'true');
  }
  ouvrirSommaire() {
    const L = this.livre;
    const chapitres = [];
    L.pages.forEach((p, i) => { const nom = p.chapitre || (chapitres.length ? null : 'Début'); if (nom && !chapitres.find((c) => c.nom === nom)) chapitres.push({ nom, debut: i }); });
    const ici = L.pages[L.page] && L.pages[L.page].chapitre;
    this.sommaire.replaceChildren(
      el('div', { class: 'tel-panneau-tete' }, el('b', { class: 'tel-panneau-titre' }, '📑 Sommaire'),
        el('button', { type: 'button', class: 'tel-fermer', 'aria-label': 'Fermer le sommaire', onclick: () => this.fermerPanneaux() }, '✖')),
      el('div', { class: `tel-entrees${chapitres.length > 4 ? ' nombreuses' : ''}` }, ...chapitres.map((c) => el('button', {
        type: 'button', class: `tel-entree${c.nom === ici ? ' actif' : ''}`, 'data-page': c.debut + 1,
        onclick: () => { this.fermerPanneaux(); L.allerA(c.debut); this.ouvrir('lire'); },
      }, el('span', { class: 'tel-entree-texte' }, c.nom), el('small', { class: 'tel-entree-detail' }, ` p. ${c.debut + 1}`)))));
    this.sommaire.hidden = false;
  }
  ouvrirCarnet() {
    import('./hypothese.js').then(({ boutonHistorique }) => {
      this.carnet.replaceChildren();
      const b = boutonHistorique(this.livre);
      b.hidden = true;
      this.carnet.append(b);
      b.click();
    }).catch((e) => console.warn(e));
  }
}

/** Branche la mise en page téléphone sur un livre ouvert (commun/livre.js) */
export function brancherLivre(livre) { return new Telephone(livre); }
