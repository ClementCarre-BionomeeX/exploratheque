// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier de bande dessinée : une feuille A4 à l'écran, on dessine au doigt ou au stylet,
// on trace des cases, on pose des décors, des personnages, des bulles… Tout est gardé dans l'appareil.
//   const atelier = await creerAtelier(zone, livre);
//   atelier.choisirOutil('bulle'); atelier.doc; atelier.nouvelleBD({ orientation: 'paysage', modele: 3 });
import { el } from '../../../commun/outils.js';
import {
  A4, MODELES, casesModele, nouvelId, nouvellePage, nouveauDocument, normaliserDocument, svgPage,
  boiteElement, boiteTrait, caseSous, decoderDoc, FORMES_BULLE, svgElement,
} from './format.js';
import { DECORS, svgDecor } from './decors.js';
import { AUTOCOLLANTS, svgAutocollant } from './autocollants.js';
import { CHOIX_PERSO } from './personnage.js';
import { ouvrirFabrique, vignettePerso } from './fabrique.js';
import * as stock from './stockage.js';
import { ouvrirGalerie } from '../../../commun/projets.js';
import * as patrons from './patrons.js';
import { telechargerPNG, imprimer, preparerImpression } from './export.js';
import { elementBadge, badgeSVG, dernierBadge, phraseBadge, cleLicence, RATIO_BADGE } from '../droits/badge.js';
import { LICENCES as LICENCES_CC } from '../droits/licences.js';

export const OUTILS = [
  { id: 'main', icone: '👆', nom: 'Choisir' },
  { id: 'crayon', icone: '✏️', nom: 'Crayon' },
  { id: 'feutre', icone: '🖍️', nom: 'Feutre' },
  { id: 'regle', icone: '📏', nom: 'Règle' },
  { id: 'gomme', icone: '🧽', nom: 'Gomme' },
  { id: 'case', icone: '⬜', nom: 'Case' },
  { id: 'modele', icone: '▦', nom: 'Modèles' },
  { id: 'decor', icone: '🏞️', nom: 'Décors' },
  { id: 'personnage', icone: '🧑', nom: 'Héros' },
  { id: 'bulle', icone: '💬', nom: 'Bulles' },
  { id: 'recitatif', icone: '📜', nom: 'Récitatif' },
  { id: 'onomatopee', icone: '💥', nom: 'Bruits' },
  { id: 'autocollant', icone: '⭐', nom: 'Autocollants' },
  { id: 'image', icone: '🖼️', nom: 'Image' },
  { id: 'badge', icone: '🏷️', nom: 'Licence' },
  { id: 'calques', icone: '🗂️', nom: 'Calques' },
];
const DESSIN = new Set(['crayon', 'feutre', 'regle', 'gomme']);
const PALETTE = ['#2b2620', '#6b6052', '#ffffff', '#e8536a', '#f39c34', '#ffd84a', '#5bbf5f', '#2e8b57', '#5aa1d8', '#2f6db5', '#7d4fb3', '#f2a1c4', '#8a5a33', '#ffe0c4'];
const EPAISSEURS = [{ v: 0.5, nom: 'Fin' }, { v: 1.2, nom: 'Moyen' }, { v: 2.5, nom: 'Épais' }, { v: 5, nom: 'Très épais' }];
const MOTS_BRUIT = ['BOUM', 'PAF', 'ZZZ', 'SPLASH', 'CRAC', 'VROUM', 'DING', 'TOC TOC', 'ATCHOUM', 'MIAOU', 'OUAF', 'BZZZ', 'GLOUPS', 'POUF', 'HI HI', 'SNIF', 'CLAC', 'WOUAH'];
// Les licences du livre « Choisis la licence de ton œuvre » (rayons/creer/droits/)
const LICENCES = ['tous-droits', 'by', 'by-sa', 'by-nc', 'by-nd', 'by-nc-sa', 'by-nc-nd', 'cc0'].map((id) => ({ id, nom: id === 'tous-droits' ? '© Demande-moi' : LICENCES_CC[id].court }));
const NOMS_TYPES = { fond: 'Décor', personnage: 'Personnage', bulle: 'Bulle', recitatif: 'Récitatif', onomatopee: 'Bruit', trait: 'Trait', image: 'Image', autocollant: 'Autocollant', badge: 'Licence' };
const NOMS_FORMES = { parole: '💬 Parole', pensee: '💭 Pensée', cri: '🗯️ Cri', chuchote: '🤫 Chuchoté' };
const NOMS_CALQUES = { fond: '🏞️ Fond (décors, images)', dessin: '✏️ Dessin (traits, personnages)', bulles: '💬 Bulles et textes' };
const DECOUPE = new Set(['fond', 'personnage', 'image']); // découpés par leur case
const OUTILS_POSE = new Set(['personnage', 'bulle', 'recitatif', 'onomatopee', 'autocollant', 'badge']);
// ce qu'un outil de pose reprend au lieu de poser par-dessus (pas un décor, une image ou un trait : on pose dessus)
const REPRENABLES = new Set(['personnage', 'bulle', 'recitatif', 'onomatopee', 'autocollant', 'badge']);
const TEXTE = new Set(['bulle', 'recitatif', 'onomatopee']);
const MAX_HISTOIRE = 80;
const POIGNEE_PX = 44;          // une poignée se touche sur 44 px (taille d'un doigt d'enfant)
const POIGNEE_VISIBLE_PX = 28;  // le rond dessiné
const BANDE_BORD_PX = 28;       // la bande, le long du bord d'une case, qui choisit la case avec 👆
const MARGE_VUE_CASE = 4;       // mm montrés autour de la case en mode « 🔍 Cette case »
const DELAI_SAUVEGARDE = 500;   // ms sans changement avant d'écrire la BD
const ATTENTE_MAX_SAUVEGARDE = 3000; // ms : même si l'on n'arrête pas de changer, on écrit au moins aussi souvent
const DELAI_VIGNETTE = 1000;    // ms : la vignette de la page se refait après une pause

const copie = (o) => JSON.parse(JSON.stringify(o));
// Historique par partage de structure : une copie légère de chaque page (cases et éléments recopiés à plat).
// Les tableaux de points des traits sont partagés, car ils ne sont jamais modifiés sur place (on en fait toujours un nouveau).
const clonerPage = (pg) => ({ ...pg, cases: pg.cases.map((c) => ({ ...c })), elements: pg.elements.map((e) => (e.queue ? { ...e, queue: { ...e.queue } } : { ...e })), ...(pg.emplacements ? { emplacements: pg.emplacements.map((x) => ({ ...x })) } : {}) });
const clonerDoc = (d) => ({ ...d, personnages: copie(d.personnages || []), pages: d.pages.map(clonerPage) });
const COPIE_SECURITE = ' — copie de sécurité';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export async function creerAtelier(zone, livre) {
  const E = {
    doc: null, page: 0, outil: 'crayon', couleur: '#2b2620', epaisseur: 1.2,
    forme: 'parole', bruit: 'BOUM', couleurBruit: '#e8536a', styleBruit: 'boum', couleurRecit: '#fff3b0',
    decor: 'foret', autocollant: 'etoile', persoChoisi: null, expression: 'joyeux', licence: cleLicence(dernierBadge()?.licence) || 'by-sa',
    selection: null, selectionCase: null, images: new Map(), persosCommuns: [],
    visibles: { fond: true, dessin: true, bulles: true }, verrous: { fond: false, dessin: false, bulles: false },
    histoire: [], futur: [], stylet: false, zoom: 1,
    echange: null, // id de la case à échanger : le prochain toucher sur une autre case l'échange
    vueCase: null, // « 🔍 Cette case » : { page: id de la page, id: id de la case } montrée en grand
    // Patrons : le panneau de droite ('garder' ou 'patrons'), ce qu'on garde, l'onglet du tiroir, le patron qu'on pose,
    // l'emplacement qu'on remplit, et les patrons du joueur (magasin « patrons »)
    panneau: null, garder: null, tiroir: 'case', pose: null, cibleEmplacement: null, mesPatrons: [],
    tiroirPage: 0, // la page de la liste du tiroir (0 = la première), gardée avec l'onglet (memoTiroir)
  };

  // ------------------------------------------------------------------ Construction de l'interface
  const racine = el('div', { class: 'bd-atelier' });
  const titre = el('input', { type: 'text', class: 'bd-titre', maxlength: '120', placeholder: 'Titre de ma BD', 'aria-label': 'Titre de la BD' });
  const auteur = el('input', { type: 'text', class: 'bd-auteur', maxlength: '80', placeholder: 'Auteur ou autrice', 'aria-label': 'Auteur' });
  // ↶ ↷ en tête de la colonne d'outils, juste à côté de la feuille (un toucher, de la taille d'un outil)
  const btnAnnuler = el('button', { type: 'button', class: 'bd-annuler bd-bouton-histoire', title: 'Annuler (revenir en arrière)', onclick: () => annuler() },
    el('span', { class: 'bd-icone', 'aria-hidden': 'true' }, '↶'), el('span', { class: 'bd-nom' }, 'Annuler'));
  const btnRefaire = el('button', { type: 'button', class: 'bd-refaire bd-bouton-histoire', title: 'Refaire', onclick: () => refaire() },
    el('span', { class: 'bd-icone', 'aria-hidden': 'true' }, '↷'), el('span', { class: 'bd-nom' }, 'Refaire'));
  const etat = el('span', { class: 'bd-etat', 'aria-live': 'polite' }, '');
  const haut = el('div', { class: 'bd-haut' },
    el('button', { type: 'button', class: 'bd-mes', onclick: () => ouvrirMesBD() }, '📚', el('span', {}, 'Mes BD')),
    el('label', { class: 'bd-champ' }, el('span', {}, 'Titre'), titre),
    el('label', { class: 'bd-champ' }, el('span', {}, 'Par'), auteur),
    el('button', { type: 'button', class: 'bd-garder', title: 'Garder comme patron (une case, une bande, une page ou toute l\'histoire)', onclick: () => ouvrirGarder() }, '⭐', el('span', {}, 'Garder')),
    el('button', { type: 'button', class: 'bd-patrons', title: 'Mes patrons : les reprendre en deux touchers', onclick: () => ouvrirTiroir() }, '📐', el('span', {}, 'Patrons')),
    el('button', { type: 'button', class: 'bd-png', title: 'Enregistrer cette page en image PNG', onclick: () => exporterPNG() }, '🖼️', el('span', {}, 'PNG')),
    el('button', { type: 'button', class: 'bd-imprimer', title: 'Imprimer (ou enregistrer en PDF) : une page A4 par feuille', onclick: () => lancerImpression() }, '🖨️', el('span', {}, 'Imprimer')),
    etat);

  const boutonsOutils = new Map();
  const outils = el('div', { class: 'bd-outils', role: 'toolbar', 'aria-label': 'Outils' },
    btnAnnuler, btnRefaire,
    ...OUTILS.map((o) => {
      const b = el('button', { type: 'button', class: 'bd-outil', 'data-outil': o.id, 'aria-pressed': 'false', onclick: () => choisirOutil(o.id) },
        el('span', { class: 'bd-icone', 'aria-hidden': 'true' }, o.icone), el('span', { class: 'bd-nom' }, o.nom));
      boutonsOutils.set(o.id, b);
      return b;
    }));
  const feuille = el('div', { class: 'bd-feuille' });
  const zoneFeuille = el('div', { class: 'bd-zone-feuille' }, feuille);
  const options = el('div', { class: 'bd-options' });
  const listePages = el('div', { class: 'bd-liste-pages' });
  const btnPoserFin = el('button', { type: 'button', class: 'bd-poser-fin', hidden: '', title: 'Poser le patron à la fin de la BD', onclick: () => poserPages(E.doc.pages.length - 1) }, '➕', el('span', {}, 'À la fin'));
  const pages = el('div', { class: 'bd-pages' },
    listePages, btnPoserFin,
    el('div', { class: 'bd-pages-boutons' },
      el('button', { type: 'button', class: 'bd-page-plus', onclick: () => ajouterPage() }, '➕ Page'),
      el('button', { type: 'button', onclick: () => dupliquerPage() }, '⧉ Copier'),
      el('button', { type: 'button', title: 'Avancer la page', onclick: () => deplacerPage(-1) }, '◀'),
      el('button', { type: 'button', title: 'Reculer la page', onclick: () => deplacerPage(1) }, '▶'),
      el('button', { type: 'button', class: 'bd-orientation', onclick: () => tournerPage() }, '🔄 Tourner'),
      el('button', { type: 'button', class: 'bd-page-moins', onclick: () => supprimerPage() }, '🗑 Page'),
      el('span', { class: 'bd-zoom' },
        el('button', { type: 'button', title: 'Rapetisser la feuille', onclick: () => zoomer(1 / 1.4) }, '🔍−'),
        el('button', { type: 'button', title: 'Agrandir la feuille', onclick: () => zoomer(1.4) }, '🔍+'))));
  // La barre de case : sur la rangée des pages, tant qu'une case est choisie (un toucher par action)
  const barreCase = el('div', { class: 'bd-barre-case', role: 'toolbar', 'aria-label': 'La case choisie', hidden: '' });
  pages.append(barreCase);
  const fichier = el('input', { type: 'file', accept: 'image/*', class: 'bd-fichier', hidden: '' });
  racine.append(haut, el('div', { class: 'bd-milieu' }, outils, zoneFeuille, options), pages, fichier);
  zone.append(racine);

  const pageCourante = () => E.doc.pages[E.page];
  const elementPar = (id) => pageCourante().elements.find((e) => e.id === id);
  const casePar = (id) => pageCourante().cases.find((c) => c.id === id);

  // ------------------------------------------------------------------ Historique et sauvegarde
  function memoriser() {
    E.histoire.push({ doc: clonerDoc(E.doc), page: E.page });
    if (E.histoire.length > MAX_HISTOIRE) E.histoire.shift();
    E.futur = [];
  }
  // Annuler / Refaire échangent le document vivant et l'instantané : aucune copie à ce moment-là
  function restaurer(instant) {
    const idsAvant = E.doc.pages.map((pg) => pg.id).join(' ');
    E.doc = instant.doc; E.page = Math.min(instant.page, E.doc.pages.length - 1);
    E.selection = null; E.selectionCase = null; E.echange = null;
    titre.value = E.doc.titre; auteur.value = E.doc.auteur;
    dessinerFeuille(); dessinerOptions(); majBoutons();
    if (E.doc.pages.map((pg) => pg.id).join(' ') !== idsAvant) dessinerPages(); else dessinerPagesBientot();
    sauverBientot();
  }
  function annuler() { if (!E.histoire.length) return; E.futur.push({ doc: E.doc, page: E.page }); restaurer(E.histoire.pop()); }
  function refaire() { if (!E.futur.length) return; E.histoire.push({ doc: E.doc, page: E.page }); restaurer(E.futur.pop()); }

  let minuteur = null, sauvegarde = Promise.resolve();
  let sale = false; // un changement pas encore gardé
  let saleDepuis = 0;
  // Sauvegarde groupée : une écriture après une pause, au plus tard ATTENTE_MAX_SAUVEGARDE après le premier changement,
  // et tout de suite quand on quitte la page (pagehide, visibilitychange plus bas)
  function sauverBientot() {
    if (!sale) { saleDepuis = Date.now(); etat.textContent = '…'; }
    sale = true;
    clearTimeout(minuteur);
    minuteur = setTimeout(sauverMaintenant, Math.max(0, Math.min(DELAI_SAUVEGARDE, ATTENTE_MAX_SAUVEGARDE - (Date.now() - saleDepuis))));
  }
  function sauverMaintenant() {
    clearTimeout(minuteur);
    if (E.doc && E.doc.verrou) {
      // BD verrouillée 🔒 : jamais écrite ; un changement part dans une copie, qui devient la BD ouverte
      if (!sale) return sauvegarde;
      const avant = E.doc.titre || 'Ma BD';
      E.doc = copieDe(E.doc, `${avant.replace(COPIE_SECURITE, '')} (copie)`);
      titre.value = E.doc.titre;
      dire(`🔒 « ${avant} » est verrouillée : tes changements sont dans une nouvelle BD, <b>« ${E.doc.titre} »</b>.`, 'bon');
    }
    sale = false;
    if (projets.surChange) projets.surChange();
    sauvegarde = stock.garderDoc(E.doc).then(() => { etat.textContent = '✔ Gardé'; etat.title = 'Ta BD est gardée dans cet appareil (rien n\'est envoyé sur Internet).'; });
    try { livre?.garder('derniere', E.doc.id); } catch { /* rien */ }
    return sauvegarde;
  }
  /** Après chaque changement : redessine et garde */
  function changer({ pagesAussi = true } = {}) {
    dessinerFeuille();
    dessinerOptions();
    if (pagesAussi) dessinerPagesBientot();
    majBoutons();
    sauverBientot();
  }

  // ------------------------------------------------------------------ Dessin de la feuille
  let svg = null, surcouche = null;
  const NS = 'http://www.w3.org/2000/svg';
  const nouveau = (balise, attrs = {}) => { const n = document.createElementNS(NS, balise); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

  /** Le rectangle de la page montré à l'écran (en mm) */
  // En mode « 🔍 Cette case », la vue est la case (et une marge de MARGE_VUE_CASE mm), comme une caméra qui zoome
  function caseVue() {
    const v = E.vueCase;
    if (!v) return null;
    const c = v.page === pageCourante().id ? casePar(v.id) : null;
    if (!c) E.vueCase = null;
    return c;
  }
  function vue() {
    const { l, h } = A4[pageCourante().orientation];
    const c = caseVue();
    if (!c) return { x: 0, y: 0, w: l, h };
    const x = Math.max(0, c.x - MARGE_VUE_CASE), y = Math.max(0, c.y - MARGE_VUE_CASE);
    return { x, y, w: Math.min(l, c.x + c.w + MARGE_VUE_CASE) - x, h: Math.min(h, c.y + c.h + MARGE_VUE_CASE) - y };
  }

  function dessinerFeuille() {
    const pg = pageCourante();
    const v = vue();
    feuille.innerHTML = svgPage(E.doc, { page: E.page, images: E.images, calques: E.visibles, prefixe: 'ed', classe: 'planche-bd bd-edition', cadre: caseVue() ? v : null });
    racine.classList.toggle('bd-mode-case', !!caseVue());
    svg = feuille.firstElementChild;
    for (const c of ['fond', 'dessin', 'bulles']) if (E.verrous[c]) svg.querySelector(`.calque-${c}`)?.setAttribute('pointer-events', 'none');
    feuille.dataset.orientation = pg.orientation;
    feuille.style.setProperty('--ratio', `${v.w} / ${v.h}`);
    surcouche = nouveau('g', { class: 'bd-surcouche' });
    svg.append(surcouche);
    // La taille à l'écran est gardée : pas de mesure (mise en page forcée) à chaque dessin, seulement si la vue change
    if (!tailleEcran || tailleEcran.cle !== cleVue()) mesurerFeuille();
    appliquerTaille();
    dessinerSurcouche();
  }
  const cleVue = () => { const v = vue(); return `${v.x} ${v.y} ${v.w} ${v.h} ${E.zoom}`; };

  /** Millimètres par pixel d'écran (sans mesurer : la taille de la feuille est connue) */
  function mmParPx() { return tailleEcran && tailleEcran.largeur ? vue().w / tailleEcran.largeur : 0.3; }
  /** Un nœud de la feuille par son id d'élément */
  const noeudElement = (id) => svg?.querySelector(`[data-id="${CSS.escape(id)}"]`);
  /** Redessine un seul élément (la bulle pendant qu'on écrit, l'objet qu'on agrandit…) sans refaire la feuille */
  function redessinerElement(id) {
    const e = elementPar(id), n = noeudElement(id);
    if (!e || !n) { dessinerFeuilleBientot(); return; }
    const t = document.createElementNS(NS, 'svg');
    t.innerHTML = svgElement(E.doc, e, { page: E.page, images: E.images });
    if (t.firstElementChild) n.replaceWith(t.firstElementChild);
  }

  function dessinerSurcouche() {
    if (!surcouche) return;
    surcouche.replaceChildren();
    surcouche.removeAttribute('transform');
    const k = mmParPx();
    const pg = pageCourante();
    // En mode « Choisir », les bords des cases se touchent pour choisir une case
    if (E.outil === 'main') {
      for (const c of pg.cases) surcouche.append(nouveau('rect', { x: c.x, y: c.y, width: c.w, height: c.h, fill: 'none', stroke: 'transparent', 'stroke-width': Math.max(3, BANDE_BORD_PX * k), 'data-bord-case': c.id, 'pointer-events': 'stroke' }));
    }
    // « 🔍 Cette case » : autour de la case, la page est voilée
    const cv = caseVue();
    if (cv) {
      const v = vue();
      surcouche.append(nouveau('path', { d: `M${v.x} ${v.y}h${v.w}v${v.h}h${-v.w}Z M${cv.x} ${cv.y}v${cv.h}h${cv.w}v${-cv.h}Z`, fill: 'rgba(140,151,164,.55)', 'fill-rule': 'evenodd', 'pointer-events': 'none', class: 'bd-voile-case' }));
    }
    // Les emplacements à remplir (jamais dans svgPage : ni PNG, ni impression)
    if (pg.emplacements?.length) {
      const g = nouveau('g', { class: 'bd-emplacements' });
      g.innerHTML = patrons.svgEmplacements(pg.emplacements);
      surcouche.append(g);
    }
    // ⭐ : ce qui sera gardé est entouré ; 📐 : les endroits où poser sont en tirets orange
    for (const z of zonesEntourees()) surcouche.append(nouveau('rect', { x: z.x, y: z.y, width: z.w, height: z.h, fill: z.cible ? 'rgba(240,160,32,.12)' : 'none', stroke: z.cible ? '#b86a00' : '#f0a020', 'stroke-width': (z.cible ? 3 : 5) * k, 'stroke-dasharray': z.cible ? `${8 * k} ${5 * k}` : '', 'pointer-events': 'none', class: z.cible ? 'bd-cible-pose' : 'bd-garde-zone' }));
    const sel = nouveau('g', { class: 'bd-sel' });
    surcouche.append(sel);
    const poignees = (b, quoi) => {
      sel.append(nouveau('rect', { x: b.x, y: b.y, width: b.w, height: b.h, fill: 'none', stroke: '#2f6db5', 'stroke-width': 2.5 * k, 'stroke-dasharray': `${6 * k} ${4 * k}`, 'pointer-events': 'none', class: 'bd-cadre-selection' }));
      // Poignées de 44 px à toucher (rond visible plus petit) ; aux coins, elles débordent vers l'extérieur
      // pour laisser le milieu d'un petit objet libre (le glisser) ; une case a aussi des poignées au milieu des côtés.
      const d = (POIGNEE_PX / 4) * k;
      const coins = [[b.x - d, b.y - d, 'nw'], [b.x + b.w + d, b.y - d, 'ne'], [b.x - d, b.y + b.h + d, 'sw'], [b.x + b.w + d, b.y + b.h + d, 'se']];
      if (quoi === 'case') coins.push([b.x + b.w / 2, b.y - d, 'n'], [b.x + b.w / 2, b.y + b.h + d, 's'], [b.x - d, b.y + b.h / 2, 'w'], [b.x + b.w + d, b.y + b.h / 2, 'e']);
      for (const [cx, cy, coin] of coins) sel.append(poignee(cx, cy, k, { 'data-poignee': coin, 'data-quoi': quoi, class: `bd-poignee bd-poignee-${coin}` }));
    };
    if (E.selection) {
      const e = elementPar(E.selection);
      if (!e) { E.selection = null; return; }
      poignees(boiteElement(pg, e), 'element');
      if (e.type === 'bulle') {
        const q = e.queue || { x: e.x + e.w * 0.3, y: e.y + e.h + 12 };
        sel.append(poignee(q.x, q.y, k, { 'data-poignee': 'queue', class: 'bd-poignee bd-poignee-queue' }, '#ffd84a', '#2b2620'));
      }
    } else if (E.selectionCase) {
      const c = casePar(E.selectionCase);
      if (c) sel.append(nouveau('rect', { x: c.x, y: c.y, width: c.w, height: c.h, fill: 'none', stroke: '#f0a020', 'stroke-width': 5 * k, 'stroke-opacity': 0.85, 'pointer-events': 'none', class: 'bd-halo-case' }));
      // ⇄ : les autres cases attendent qu'on en touche une
      if (c && E.echange) for (const o of pg.cases) if (o.id !== c.id) surcouche.append(nouveau('rect', { x: o.x, y: o.y, width: o.w, height: o.h, fill: 'rgba(240,160,32,.14)', stroke: '#b86a00', 'stroke-width': 3 * k, 'stroke-dasharray': `${8 * k} ${5 * k}`, 'pointer-events': 'none', class: 'bd-cible-echange' }));
      if (c) poignees(c, 'case'); else E.selectionCase = null;
    }
  }

  /** Une poignée : un rond de 44 px à toucher, un rond visible de 28 px */
  function poignee(cx, cy, k, attrs, fond = '#fff', trait = '#2f6db5') {
    const g = nouveau('g', attrs);
    g.append(nouveau('circle', { cx, cy, r: (POIGNEE_PX / 2) * k, fill: 'transparent' }),
      nouveau('circle', { cx, cy, r: (POIGNEE_VISIBLE_PX / 2) * k, fill: fond, stroke: trait, 'stroke-width': 3 * k }));
    return g;
  }

  // La feuille garde ses proportions A4 et tient dans la zone (× zoom)
  let tailleEcran = null; // { largeur, hauteur } en px, et la vue mesurée (cle)
  function mesurerFeuille() {
    const { w: l, h } = vue();
    const r = zoneFeuille.getBoundingClientRect();
    const w = Math.max(120, r.width - 16), hh = Math.max(120, r.height - 16);
    const largeur = Math.min(w, hh * l / h) * E.zoom;
    tailleEcran = { largeur, hauteur: largeur * h / l, cle: cleVue() };
  }
  function appliquerTaille() {
    if (!svg || !tailleEcran) return;
    svg.style.width = `${tailleEcran.largeur}px`;
    svg.style.height = `${tailleEcran.hauteur}px`;
    feuille.classList.toggle('zoomee', E.zoom > 1.01);
  }
  function ajusterFeuille() {
    if (E.panneau === 'patrons') paginerTiroir();
    if (!svg) return;
    mesurerFeuille();
    appliquerTaille();
    dessinerSurcoucheBientot();
  }
  let rafSurcouche = 0;
  const dessinerSurcoucheBientot = () => { cancelAnimationFrame(rafSurcouche); rafSurcouche = requestAnimationFrame(dessinerSurcouche); };
  function zoomer(f) { E.zoom = Math.min(4, Math.max(1, E.zoom * f)); ajusterFeuille(); }
  const observateur = new ResizeObserver(() => ajusterFeuille());
  observateur.observe(zoneFeuille);

  // ------------------------------------------------------------------ Liste des pages
  // Les vignettes : toutes refaites quand les pages changent (ajout, ordre…) ; sinon seulement celle de la page
  // changée, après une pause (DELAI_VIGNETTE)
  let minuteurPages = null;
  const vignettesSales = new Set();
  const dessinerPagesBientot = () => { vignettesSales.add(E.page); clearTimeout(minuteurPages); minuteurPages = setTimeout(refaireVignettes, DELAI_VIGNETTE); };
  function refaireVignettes() {
    clearTimeout(minuteurPages);
    if (listePages.children.length !== E.doc.pages.length) { dessinerPages(); return; }
    for (const i of vignettesSales) { const b = listePages.children[i]; if (b && E.doc.pages[i]) b.innerHTML = contenuVignette(i); }
    vignettesSales.clear();
  }
  const contenuVignette = (i) => svgPage(E.doc, { page: i, images: E.images, prefixe: `v${i}` }) + `<span>${i + 1}</span>`;
  function dessinerPages() {
    clearTimeout(minuteurPages);
    vignettesSales.clear();
    listePages.replaceChildren(...E.doc.pages.map((pg, i) => {
      const b = el('button', { type: 'button', class: `bd-vignette-page ${pg.orientation}${i === E.page ? ' actif' : ''}`, title: `Page ${i + 1}`, 'aria-label': `Page ${i + 1}`, onclick: () => (posePages() ? poserPages(i) : allerPage(i)) });
      b.innerHTML = contenuVignette(i);
      return b;
    }));
  }
  function allerPage(i) {
    E.page = Math.max(0, Math.min(E.doc.pages.length - 1, i)); E.selection = null; E.selectionCase = null; E.zoom = 1; E.vueCase = null;
    dessinerFeuille(); dessinerOptions();
    if (listePages.children.length !== E.doc.pages.length) dessinerPages();
    else { refaireVignettes(); [...listePages.children].forEach((b, j) => b.classList.toggle('actif', j === E.page)); }
  }
  function ajouterPage() {
    memoriser();
    E.doc.pages.splice(E.page + 1, 0, nouvellePage(pageCourante().orientation, 4));
    E.page++; E.selection = null; E.selectionCase = null;
    changer(); dessinerPages();
    livre?.signaler?.('page-ajoutee', { n: E.doc.pages.length });
  }
  function dupliquerPage() {
    memoriser();
    const c = copie(pageCourante());
    c.id = nouvelId('pg');
    for (const e of c.elements) e.id = nouvelId();
    E.doc.pages.splice(E.page + 1, 0, c);
    E.page++;
    changer(); dessinerPages();
  }
  function deplacerPage(d) {
    const j = E.page + d;
    if (j < 0 || j >= E.doc.pages.length) return;
    memoriser();
    const [p] = E.doc.pages.splice(E.page, 1);
    E.doc.pages.splice(j, 0, p);
    E.page = j;
    changer(); dessinerPages();
  }
  function supprimerPage() {
    if (E.doc.pages.length < 2) { dire('Une BD garde au moins une page.'); return; }
    memoriser();
    E.doc.pages.splice(E.page, 1);
    E.page = Math.min(E.page, E.doc.pages.length - 1);
    E.selection = null; E.selectionCase = null;
    changer(); dessinerPages();
    dire('Page enlevée. Tu peux la récupérer avec ↶ Annuler.');
  }
  function tournerPage() {
    memoriser();
    const pg = pageCourante();
    const avant = A4[pg.orientation];
    pg.orientation = pg.orientation === 'portrait' ? 'paysage' : 'portrait';
    const apres = A4[pg.orientation];
    const sx = apres.l / avant.l, sy = apres.h / avant.h;
    const echelle = (o) => { o.x *= sx; o.y *= sy; o.w *= sx; o.h *= sy; };
    pg.cases.forEach(echelle);
    for (const e of pg.elements) {
      if (e.type === 'trait') { e.points = e.points.map(([x, y]) => [x * sx, y * sy]); Object.assign(e, boiteTrait(e.points)); } else if (e.w != null) {
        const cx = (e.x + e.w / 2) * sx, cy = (e.y + e.h / 2) * sy;
        const s = Math.min(sx, sy);
        if (e.type === 'fond') echelle(e); else { e.w *= s; e.h *= s; e.x = cx - e.w / 2; e.y = cy - e.h / 2; }
        if (e.queue) e.queue = { x: e.queue.x * sx, y: e.queue.y * sy };
      }
    }
    for (const x of pg.emplacements || []) echelle(x);
    E.zoom = 1; E.vueCase = null;
    changer(); dessinerPages();
  }

  // ------------------------------------------------------------------ Outils et panneau d'options
  function choisirOutil(id) {
    if (!boutonsOutils.has(id)) return;
    E.outil = id;
    E.panneau = null; E.pose = null; E.cibleEmplacement = null;
    if (id !== 'main') { E.selection = null; E.selectionCase = null; }
    for (const [k, b] of boutonsOutils) { b.classList.toggle('actif', k === id); b.setAttribute('aria-pressed', String(k === id)); }
    racine.dataset.outil = id;
    if (id === 'image') fichier.click();
    dessinerSurcouche();
    dessinerOptions();
    livre?.signaler?.('outil', { outil: id });
  }

  const titreOptions = (t, aide) => [el('h4', {}, t), aide ? el('p', { class: 'bd-aide' }, aide) : null];
  const boutonChoix = (texte, actif, action, attrs = {}) => el('button', { type: 'button', class: `bd-choix${actif ? ' actif' : ''}`, onclick: action, ...attrs }, texte);

  function paletteCouleurs(valeur, choisir) {
    return el('div', { class: 'bd-palette' },
      ...PALETTE.map((c) => el('button', { type: 'button', class: `bd-couleur${valeur === c ? ' actif' : ''}`, style: `background:${c}`, 'aria-label': `couleur ${c}`, 'data-couleur': c, onclick: () => choisir(c) })),
      el('label', { class: 'bd-couleur-libre', title: 'Une autre couleur' }, '🎨', el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(valeur) ? valeur : '#2b2620', oninput: (ev) => choisir(ev.target.value) })));
  }
  function choixEpaisseur() {
    return el('div', { class: 'bd-epaisseurs' }, ...EPAISSEURS.map((ep) => el('button', { type: 'button', class: `bd-epaisseur${E.epaisseur === ep.v ? ' actif' : ''}`, 'data-epaisseur': ep.v, onclick: () => { E.epaisseur = ep.v; dessinerOptions(); } },
      el('i', { style: `width:${Math.max(4, ep.v * 6)}px;height:${Math.max(4, ep.v * 6)}px;background:${E.outil === 'gomme' ? '#bbb' : E.couleur}` }), ep.nom)));
  }

  function dessinerOptions() {
    const o = E.outil;
    let contenu = [];
    btnPoserFin.hidden = !posePages();
    if (E.panneau === 'garder') contenu = [panneauGarder()];
    else if (E.panneau === 'patrons') contenu = [panneauTiroir()];
    else if (E.selection && elementPar(E.selection)) contenu = panneauSelection(elementPar(E.selection));
    else if (E.selectionCase && casePar(E.selectionCase)) contenu = panneauCase(casePar(E.selectionCase));
    else if (o === 'main') contenu = titreOptions('👆 Choisir', 'Touche un dessin, une bulle, un personnage… pour le déplacer, le grandir ou l\'effacer. Touche le bord d\'une case pour choisir la case.');
    else if (o === 'crayon' || o === 'feutre') contenu = [...titreOptions(o === 'crayon' ? '✏️ Crayon' : '🖍️ Feutre', o === 'crayon' ? 'Un trait net, comme un crayon bien taillé.' : 'Un trait un peu transparent : on peut colorier par-dessus un contour.'),
      paletteCouleurs(E.couleur, (c) => { E.couleur = c; dessinerOptions(); }), choixEpaisseur()];
    else if (o === 'regle') contenu = [...titreOptions('📏 Règle', 'Pose le doigt au début du trait, glisse jusqu\'à la fin : le trait est bien droit.'), paletteCouleurs(E.couleur, (c) => { E.couleur = c; dessinerOptions(); }), choixEpaisseur()];
    else if (o === 'gomme') contenu = [...titreOptions('🧽 Gomme', 'Elle efface ce qui est dessous : traits, personnages, autocollants et décors (pas les bulles). Pour enlever un objet entier : 👆 Choisir puis 🗑.'), choixEpaisseur()];
    else if (o === 'case') contenu = [...titreOptions('⬜ Tracer une case', 'Glisse ton doigt en diagonale : un rectangle apparaît. Les bords s\'alignent tout seuls sur les autres cases.'),
      el('button', { type: 'button', class: 'bd-large', onclick: () => { if (!pageCourante().cases.length) return; memoriser(); pageCourante().cases = []; changer(); } }, '🧹 Enlever toutes les cases')];
    else if (o === 'modele') contenu = [...titreOptions('▦ Modèles de planche', 'Choisis un découpage : les cases de la page sont remplacées (tes dessins restent).'),
      el('div', { class: 'bd-modeles' }, ...Object.entries(MODELES).map(([id, m]) => {
        const b = el('button', { type: 'button', class: 'bd-modele', 'data-modele': id, onclick: () => appliquerModele(id) });
        const { l, h } = A4[pageCourante().orientation];
        b.innerHTML = `<svg viewBox="0 0 ${l} ${h}"><rect width="${l}" height="${h}" fill="#fff"/>${casesModele(id, pageCourante().orientation).map((c) => `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" fill="#fdf0d0" stroke="#2b2620" stroke-width="3"/>`).join('')}</svg><span>${m.nom}</span>`;
        return b;
      }))];
    else if (o === 'decor') contenu = [...titreOptions('🏞️ Décors', 'Choisis un décor, puis touche une case pour le mettre dedans (ou la feuille s\'il n\'y a pas de case).'),
      el('div', { class: 'bd-decors' }, ...Object.entries(DECORS).map(([id, d]) => {
        const b = el('button', { type: 'button', class: `bd-decor${E.decor === id ? ' actif' : ''}`, 'data-decor': id, onclick: () => { E.decor = id; if (!remplirAvec({ decor: id })) dessinerOptions(); } });
        b.innerHTML = `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${svgDecor(id)}</svg><span>${d.nom}</span>`;
        return b;
      }))];
    else if (o === 'personnage') contenu = panneauPersonnages();
    else if (o === 'bulle') contenu = [...titreOptions('💬 Bulles', 'Choisis la forme, puis touche la feuille là où la bulle doit aller. Tire le rond jaune pour diriger la pointe (la « queue ») vers celui qui parle.'),
      el('div', { class: 'bd-grille2' }, ...FORMES_BULLE.map((f) => boutonChoix(NOMS_FORMES[f], E.forme === f, () => { E.forme = f; dessinerOptions(); }, { 'data-forme': f })))];
    else if (o === 'recitatif') contenu = [...titreOptions('📜 Récitatif', 'L\'encadré du narrateur : « Le lendemain… », « Pendant ce temps… ». Touche la feuille pour le poser.'),
      paletteCouleurs(E.couleurRecit, (c) => { E.couleurRecit = c; dessinerOptions(); })];
    else if (o === 'onomatopee') contenu = [...titreOptions('💥 Bruits', 'Les grands disent « onomatopées » : des mots qui imitent un bruit. Choisis-en un (ou écris le tien), puis touche la feuille.'),
      el('div', { class: 'bd-mots' }, ...MOTS_BRUIT.map((m) => boutonChoix(m, E.bruit === m, () => { E.bruit = m; if (!remplirAvec({ bruit: m })) dessinerOptions(); }, { 'data-mot': m }))),
      el('input', { type: 'text', class: 'bd-mot-libre', maxlength: '30', placeholder: 'Mon bruit…', value: MOTS_BRUIT.includes(E.bruit) ? '' : E.bruit, oninput: (ev) => { E.bruit = ev.target.value.toUpperCase() || 'BOUM'; } }),
      el('div', { class: 'bd-grille3' }, ...[['boum', '💥 Explosion'], ['doux', '🌸 Doux'], ['dodo', '😴 Penché']].map(([s, n]) => boutonChoix(n, E.styleBruit === s, () => { E.styleBruit = s; dessinerOptions(); }))),
      paletteCouleurs(E.couleurBruit, (c) => { E.couleurBruit = c; dessinerOptions(); })];
    else if (o === 'autocollant') {
      const groupes = { formes: 'Formes', animaux: 'Animaux', objets: 'Objets', signes: 'Signes de BD' };
      contenu = [...titreOptions('⭐ Autocollants', 'Choisis, puis touche la feuille pour coller.'),
        ...Object.entries(groupes).map(([g, nom]) => el('div', {}, el('div', { class: 'etiquette' }, nom), el('div', { class: 'bd-autocollants' },
          ...Object.entries(AUTOCOLLANTS).filter(([, a]) => a.groupe === g).map(([id, a]) => {
            const b = el('button', { type: 'button', class: `bd-autocollant${E.autocollant === id ? ' actif' : ''}`, title: a.nom, 'aria-label': a.nom, 'data-autocollant': id, onclick: () => { E.autocollant = id; dessinerOptions(); } });
            b.innerHTML = `<svg viewBox="-4 -8 108 112">${svgAutocollant(id)}</svg>`;
            return b;
          }))))];
    } else if (o === 'image') contenu = [...titreOptions('🖼️ Importer une image', 'Une photo ou un dessin de ta tablette. L\'image reste dans l\'appareil : rien n\'est envoyé sur Internet. Attention : si ce n\'est pas toi qui l\'as faite, demande la permission avant de la publier !'),
      el('button', { type: 'button', class: 'bd-large principal', onclick: () => fichier.click() }, '📂 Choisir une image')];
    else if (o === 'badge') contenu = [...titreOptions('🏷️ Ma licence', 'Le badge dit ce que les autres ont le droit de faire avec ta BD. Choisis, puis touche la feuille (en bas, d\'habitude).'),
      el('div', { class: 'bd-grille2' }, ...LICENCES.map((li) => boutonChoix(li.nom, E.licence === li.id, () => { E.licence = li.id; dessinerOptions(); }, { 'data-licence': li.id }))),
      el('p', { class: 'bd-aide bd-phrase-licence' }, phraseBadge({ licence: E.licence }) || ''),
      el('p', { class: 'bd-aide' }, E.doc.auteur ? `Signé : ${E.doc.auteur}` : 'Écris ton nom dans « Par » en haut pour signer le badge.')];
    else if (o === 'calques') contenu = [...titreOptions('🗂️ Calques', 'La feuille est faite de trois couches transparentes posées l\'une sur l\'autre. Cache une couche pour mieux voir, ou verrouille-la pour ne pas la toucher par erreur.'),
      ...['bulles', 'dessin', 'fond'].map((c) => el('div', { class: 'bd-calque' }, el('span', {}, NOMS_CALQUES[c]),
        el('button', { type: 'button', class: `bd-oeil${E.visibles[c] ? ' actif' : ''}`, 'data-calque': c, title: 'Montrer / cacher', onclick: () => { E.visibles[c] = !E.visibles[c]; dessinerFeuille(); dessinerOptions(); } }, E.visibles[c] ? '👁 Visible' : '🙈 Caché'),
        el('button', { type: 'button', class: `bd-verrou${E.verrous[c] ? ' actif' : ''}`, title: 'Verrouiller', onclick: () => { E.verrous[c] = !E.verrous[c]; dessinerFeuille(); dessinerOptions(); } }, E.verrous[c] ? '🔒 Verrouillé' : '🔓 Libre')))];
    options.replaceChildren(...contenu.filter(Boolean));
    if (E.panneau === 'patrons') paginerTiroir();
    dessinerBarreCase();
  }

  function panneauPersonnages() {
    const tous = [...E.doc.personnages, ...E.persosCommuns.filter((p) => !E.doc.personnages.some((q) => q.id === p.id))];
    if (!E.persoChoisi && tous.length) E.persoChoisi = tous[0].id;
    return [...titreOptions('🧑 Personnages', tous.length ? 'Choisis un personnage, son humeur, puis touche la feuille pour le poser. Le même personnage peut revenir dans toutes les cases.' : 'Fabrique ton premier personnage !'),
      el('button', { type: 'button', class: 'bd-large principal bd-fabriquer', onclick: () => fabriquer() }, '➕ Fabriquer un personnage'),
      el('div', { class: 'bd-persos' }, ...tous.map((p) => {
        const b = el('button', { type: 'button', class: `bd-perso${E.persoChoisi === p.id ? ' actif' : ''}`, 'data-perso': p.id, onclick: () => { E.persoChoisi = p.id; if (!remplirAvec({ perso: p.id })) dessinerOptions(); } });
        b.innerHTML = `${vignettePerso(p, { expression: E.expression })}<span>${p.nom.replace(/[<&]/g, '')}</span>`;
        return b;
      })),
      tous.length ? el('div', { class: 'bd-grille3' }, ...CHOIX_PERSO.expression.map((x) => boutonChoix(`${x.icone} ${x.nom}`, E.expression === x.id, () => { E.expression = x.id; dessinerOptions(); }, { 'data-expression': x.id }))) : null];
  }

  async function fabriquer(depart = null) {
    const fiche = await ouvrirFabrique(racine, depart);
    if (!fiche) return null;
    memoriser();
    if (!fiche.id) fiche.id = nouvelId('p');
    const i = E.doc.personnages.findIndex((p) => p.id === fiche.id);
    if (i >= 0) E.doc.personnages[i] = fiche; else E.doc.personnages.push(fiche);
    stock.ecrire('persos', fiche.id, fiche);
    const j = E.persosCommuns.findIndex((p) => p.id === fiche.id);
    if (j >= 0) E.persosCommuns[j] = fiche; else E.persosCommuns.push(fiche);
    E.persoChoisi = fiche.id;
    if (E.outil !== 'main') choisirOutil('personnage');
    changer();
    livre?.signaler?.('personnage-fabrique', { nom: fiche.nom });
    return fiche;
  }

  function panneauSelection(e) {
    const actions = el('div', { class: 'bd-actions' },
      el('button', { type: 'button', class: 'bd-supprimer', onclick: () => supprimerSelection() }, '🗑 Effacer'),
      el('button', { type: 'button', onclick: () => dupliquerSelection() }, '⧉ Copier'),
      el('button', { type: 'button', onclick: () => ordre(1) }, '⬆ Devant'),
      el('button', { type: 'button', onclick: () => ordre(-1) }, '⬇ Derrière'),
      e.type !== 'fond' ? el('button', { type: 'button', onclick: () => taille(1.15) }, '➕ Plus grand') : null,
      e.type !== 'fond' ? el('button', { type: 'button', onclick: () => taille(1 / 1.15) }, '➖ Plus petit') : null,
      !['fond', 'trait'].includes(e.type) ? el('button', { type: 'button', class: 'bd-miroir', onclick: () => modifier((x) => { x.miroir = !x.miroir; }) }, '↔ Miroir') : null,
      !['fond', 'trait'].includes(e.type) ? el('button', { type: 'button', onclick: () => modifier((x) => { x.rot = (((x.rot || 0) - 15) % 360 + 360) % 360; }) }, '↺ Tourner') : null,
      !['fond', 'trait'].includes(e.type) ? el('button', { type: 'button', onclick: () => modifier((x) => { x.rot = ((x.rot || 0) + 15) % 360; }) }, '↻ Tourner') : null);
    const blocs = [el('h4', {}, `${NOMS_TYPES[e.type]} choisi`), actions];
    if (TEXTE.has(e.type)) {
      const zoneTexte = el('textarea', { class: 'bd-texte', rows: e.type === 'onomatopee' ? '1' : '3', maxlength: e.type === 'onomatopee' ? '30' : '400', 'aria-label': 'Texte' });
      zoneTexte.value = e.texte;
      let premier = true;
      zoneTexte.addEventListener('input', () => {
        if (premier) { memoriser(); premier = false; }
        const x = elementPar(e.id); if (!x) return;
        x.texte = e.type === 'onomatopee' ? zoneTexte.value.toUpperCase() : zoneTexte.value;
        // l'emplacement « ici, ce qu'il dit » de cette bulle est rempli
        if (x.texte && retirerEmplacements((q) => q.element === x.id)) dessinerSurcouche();
        redessinerElement(x.id); dessinerPagesBientot(); sauverBientot();
      });
      blocs.push(el('label', { class: 'bd-etiquette-texte' }, 'Le texte :'), zoneTexte);
      if (e.type !== 'onomatopee') blocs.push(el('div', { class: 'bd-grille3' }, ...[['Petit', 4], ['Moyen', 6], ['Grand', 8]].map(([n, v]) => boutonChoix(`Aa ${n}`, e.police === v, () => modifier((x) => { x.police = v; }))) ));
    }
    if (e.type === 'bulle') blocs.push(el('div', { class: 'bd-grille2' }, ...FORMES_BULLE.map((f) => boutonChoix(NOMS_FORMES[f], e.forme === f, () => modifier((x) => { x.forme = f; }), { 'data-forme': f }))));
    if (e.type === 'onomatopee' || e.type === 'recitatif') blocs.push(paletteCouleurs(e.couleur, (c) => modifier((x) => { x.couleur = c; })));
    if (e.type === 'trait' && e.outil !== 'gomme') blocs.push(paletteCouleurs(e.couleur, (c) => modifier((x) => { x.couleur = c; })));
    if (e.type === 'personnage') {
      const fiche = e.persoId ? E.doc.personnages.find((p) => p.id === e.persoId) : e.perso;
      blocs.push(el('div', { class: 'etiquette' }, 'Son humeur dans cette case :'),
        el('div', { class: 'bd-grille3' }, ...CHOIX_PERSO.expression.map((x) => boutonChoix(`${x.icone} ${x.nom}`, (e.expression || fiche?.expression) === x.id, () => modifier((y) => { y.expression = x.id; }), { 'data-expression': x.id }))),
        el('button', { type: 'button', class: 'bd-large', onclick: async () => {
          const f = await fabriquer(fiche ? { ...fiche, id: e.persoId || undefined } : null);
          if (f && !e.persoId) modifier((y) => { y.persoId = f.id; delete y.perso; }, false);
        } }, '✏️ Modifier ce personnage (partout)'));
    }
    if (DECOUPE.has(e.type)) {
      const c = e.case ? casePar(e.case) : null;
      if (e.type === 'fond') blocs.push(el('div', { class: 'bd-decors petits' }, ...Object.entries(DECORS).map(([id, d]) => {
        const b = el('button', { type: 'button', class: `bd-decor${e.decor === id ? ' actif' : ''}`, onclick: () => modifier((x) => { x.decor = id; }) });
        b.innerHTML = `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${svgDecor(id)}</svg><span>${d.nom}</span>`;
        return b;
      })));
      if (c) blocs.push(el('button', { type: 'button', class: 'bd-large', onclick: () => { E.selection = null; E.selectionCase = c.id; dessinerSurcouche(); dessinerOptions(); } }, '⬜ Choisir sa case'));
      if (e.type !== 'fond') blocs.push(el('button', { type: 'button', class: `bd-large${e.case ? ' actif' : ''}`, onclick: () => modifier((x) => { if (x.case) delete x.case; else { const k = caseSous(pageCourante(), x.x + x.w / 2, x.y + x.h / 2); if (k) x.case = k.id; } }) }, e.case ? '✂ Découpé dans sa case' : '✂ Découper dans la case'));
      if (e.type === 'image') blocs.push(el('div', { class: 'bd-grille2' }, boutonChoix('Image entière', e.ajuster !== 'remplir', () => modifier((x) => { x.ajuster = 'contenir'; })), boutonChoix('Remplir le cadre', e.ajuster === 'remplir', () => modifier((x) => { x.ajuster = 'remplir'; }))));
    }
    if (e.type === 'badge') blocs.push(el('div', { class: 'bd-grille2' }, ...LICENCES.map((li) => boutonChoix(li.nom, cleLicence(e.cle || e.licence) === li.id, () => modifier((x) => { Object.assign(x, badge(li.id, x, x)); })))));
    blocs.push(el('button', { type: 'button', class: 'bd-large bd-fini', onclick: () => { E.selection = null; dessinerSurcouche(); dessinerOptions(); } }, '✔ Fini'));
    return blocs;
  }

  function panneauCase(c) {
    const decor = pageCourante().elements.find((e) => e.type === 'fond' && e.case === c.id);
    return [el('h4', {}, `⬜ Case ${numeroCase(c.id)} choisie`), el('p', { class: 'bd-aide' }, 'Glisse-la pour la déplacer (tout ce qu\'elle contient la suit), tire un rond pour changer sa taille. Les gros boutons sont sous la feuille.'),
      el('div', { class: 'bd-actions' },
        el('button', { type: 'button', class: 'bd-supprimer', onclick: () => enleverCase(c.id) }, '✖ Enlever'),
        el('button', { type: 'button', onclick: () => { memoriser(); const n = { ...copie(c), id: nouvelId('c'), x: Math.min(c.x + 8, A4[pageCourante().orientation].l - c.w), y: Math.min(c.y + 8, A4[pageCourante().orientation].h - c.h) }; pageCourante().cases.push(n); E.selectionCase = n.id; changer(); } }, '⧉ Copier'),
        el('button', { type: 'button', onclick: () => { memoriser(); const k = casePar(c.id); if (k.bord === false) delete k.bord; else k.bord = false; changer(); } }, c.bord === false ? '▭ Montrer le bord' : '⬚ Cacher le bord'),
        decor ? el('button', { type: 'button', class: 'bd-son-decor', onclick: () => { E.selection = decor.id; E.selectionCase = null; E.echange = null; dessinerSurcouche(); dessinerOptions(); } }, '🏞️ Son décor') : null),
      el('button', { type: 'button', class: 'bd-large bd-fini', onclick: () => finirCase() }, '✔ Fini')];
  }

  // ------------------------------------------------------------------ Les cases : ordre de lecture, contenu, barre de case
  // l'ordre de lecture, le contenu d'une case et le transport d'un rectangle à l'autre sont dans patrons.js
  const ordreLecture = (pg = pageCourante()) => patrons.ordreLecture(pg);
  const numeroCase = (id) => ordreLecture().findIndex((c) => c.id === id) + 1;
  const { contenuCase, transporter, emplacementsCase } = patrons;
  /** Échange deux cases de place, chacune avec tout son contenu */
  function echangerCases(idA, idB) {
    const pg = pageCourante(), a = casePar(idA), b = casePar(idB);
    if (!a || !b || a === b) return false;
    memoriser();
    const ma = [...contenuCase(pg, a), ...emplacementsCase(pg, a)], mb = [...contenuCase(pg, b), ...emplacementsCase(pg, b)];
    const ra = { x: a.x, y: a.y, w: a.w, h: a.h }, rb = { x: b.x, y: b.y, w: b.w, h: b.h };
    for (const e of ma) transporter(e, ra, rb);
    for (const e of mb) transporter(e, rb, ra);
    Object.assign(a, rb); Object.assign(b, ra);
    changer();
    livre?.signaler?.('case-echangee', {});
    return true;
  }
  function echangerAvec(idB) {
    const idA = E.echange;
    E.echange = null;
    const na = numeroCase(idA), nb = numeroCase(idB);
    if (echangerCases(idA, idB)) dire(`⇄ Cases ${na} et ${nb} échangées. ↶ Annuler pour revenir.`, 'bon');
  }
  /** ◀ ▶ : la case choisie change de place avec sa voisine dans l'ordre de lecture */
  function avancerCase(d) {
    const ordre = ordreLecture(), i = ordre.findIndex((c) => c.id === E.selectionCase), j = i + d;
    if (i < 0) return;
    if (j < 0 || j >= ordre.length) { dire(d < 0 ? 'C\'est déjà la première case.' : 'C\'est déjà la dernière case.'); return; }
    E.echange = null;
    echangerCases(ordre[i].id, ordre[j].id);
    dire(`La case est maintenant la n° ${j + 1}.`, 'bon');
  }
  /** ✖ : la case part avec tout ce qu'elle contient (↶ Annuler la remet) */
  function enleverCase(id) {
    const pg = pageCourante(), k = casePar(id);
    if (!k) return;
    memoriser();
    const partis = new Set([...contenuCase(pg, k), ...emplacementsCase(pg, k)]);
    pg.elements = pg.elements.filter((e) => !partis.has(e));
    if (pg.emplacements) { pg.emplacements = pg.emplacements.filter((x) => !partis.has(x)); if (!pg.emplacements.length) delete pg.emplacements; }
    pg.cases = pg.cases.filter((c) => c !== k);
    E.selectionCase = null; E.echange = null;
    changer();
    dire('✖ Case enlevée, avec tout ce qu\'elle contenait. ↶ Annuler pour la remettre.', 'bon');
    livre?.signaler?.('case-enlevee', {});
  }
  function finirCase() { E.selectionCase = null; E.echange = null; dessinerSurcouche(); dessinerOptions(); }
  /** 🔍 : la case en grand, avec tous les outils ; ◀ ▶ vont à la case voisine ; ✔ revient à la page */
  function voirCase(id) {
    const c = id && casePar(id);
    E.vueCase = c ? { page: pageCourante().id, id: c.id } : null;
    E.selection = null; E.selectionCase = null; E.echange = null; E.zoom = 1;
    dessinerFeuille(); dessinerOptions();
    livre?.signaler?.('vue-case', { case: c ? numeroCase(c.id) : 0 });
  }
  function dessinerBarreCase() {
    const cv = caseVue();
    const c = !cv && E.selectionCase && casePar(E.selectionCase);
    pages.classList.toggle('avec-barre-case', !!(c || cv));
    barreCase.hidden = !(c || cv);
    barreCase.classList.toggle('vue-case', !!cv);
    const b = (cls, icone, nom, action, attrs = {}) => el('button', { type: 'button', class: cls, onclick: action, ...attrs }, el('span', { class: 'bd-icone', 'aria-hidden': 'true' }, icone), el('span', {}, nom));
    if (cv) {
      const ordre = ordreLecture(), i = ordre.findIndex((x) => x.id === cv.id);
      barreCase.replaceChildren(
        b('bd-vue-avant', '◀', 'Case d\'avant', () => voirCase(ordre[i - 1]?.id), i <= 0 ? { disabled: '' } : {}),
        el('span', { class: 'bd-barre-titre' }, `🔍 Case ${i + 1} sur ${ordre.length}`),
        b('bd-vue-apres', '▶', 'Case d\'après', () => voirCase(ordre[i + 1]?.id), i >= ordre.length - 1 ? { disabled: '' } : {}),
        b('bd-vue-page bd-fini', '✔', 'Toute la page', () => voirCase(null)));
      return;
    }
    if (!c) { barreCase.replaceChildren(); return; }
    const ordre = ordreLecture(), i = ordre.findIndex((x) => x.id === c.id);
    barreCase.replaceChildren(
      el('span', { class: 'bd-barre-titre' }, `Case ${i + 1}`),
      b('bd-case-zoom', '🔍', 'Cette case', () => voirCase(c.id)),
      b(`bd-case-echanger${E.echange ? ' actif' : ''}`, '⇄', E.echange ? 'Touche l\'autre case' : 'Échanger', () => {
        E.echange = E.echange ? null : c.id;
        if (E.echange) dire('⇄ Touche la case avec laquelle échanger.');
        dessinerSurcouche(); dessinerBarreCase();
      }, { 'aria-pressed': String(!!E.echange) }),
      b('bd-case-avant', '◀', 'Avant', () => avancerCase(-1), i <= 0 ? { disabled: '' } : {}),
      b('bd-case-apres', '▶', 'Après', () => avancerCase(1), i >= ordre.length - 1 ? { disabled: '' } : {}),
      b('bd-case-enlever bd-supprimer', '✖', 'Enlever', () => enleverCase(c.id)),
      b('bd-case-fini bd-fini', '✔', 'Fini', () => finirCase()));
  }

  // ------------------------------------------------------------------ Patrons : ⭐ Garder, 📐 Mes patrons, poser, emplacements
  const dans = (q, b) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const NOM_NIVEAU = Object.fromEntries(patrons.NIVEAUX.map((n) => [n.id, n.nom]));
  const posePages = () => !!(E.pose && ['page', 'histoire'].includes(E.pose.niveau));
  async function chargerPatrons() { E.mesPatrons = (await stock.listePatrons()) || []; }
  /** Retire les emplacements qui vérifient f ; renvoie vrai s'il y en avait */
  function retirerEmplacements(f) {
    const pg = pageCourante();
    if (!pg.emplacements) return false;
    const restent = pg.emplacements.filter((q) => !f(q));
    if (restent.length === pg.emplacements.length) return false;
    if (restent.length) pg.emplacements = restent; else delete pg.emplacements;
    return true;
  }
  /** La case de départ de ⭐ : la case choisie, celle de « 🔍 Cette case », ou celle de l'objet choisi */
  function caseDeDepart() {
    if (E.selectionCase && casePar(E.selectionCase)) return casePar(E.selectionCase);
    if (caseVue()) return caseVue();
    const e = E.selection && elementPar(E.selection);
    if (e) { const b = boiteElement(pageCourante(), e); return caseSous(pageCourante(), b.x + b.w / 2, b.y + b.h / 2); }
    return null;
  }
  function ouvrirGarder() {
    const k = caseDeDepart();
    E.pose = null; E.cibleEmplacement = null;
    E.garder = { niveau: k ? 'case' : 'page', caseId: k?.id || null, n: 2, pages: E.doc.pages.length, garde: { ...patrons.GARDE_DEFAUT }, nom: '' };
    E.panneau = 'garder';
    dessinerOptions(); dessinerSurcouche();
  }
  const nomPropose = (g) => (g.niveau === 'case' ? `Ma case ${numeroCase(g.caseId) || 1}` : g.niveau === 'bande' ? `Ma bande de ${g.n} cases` : g.niveau === 'page' ? `Ma page de « ${E.doc.titre || 'Ma BD'} »` : `L'histoire « ${E.doc.titre || 'Ma BD'} »`);
  /** Ce que ⭐ entoure, ou les endroits où poser le patron choisi */
  function zonesEntourees() {
    const pg = pageCourante(), { l, h } = A4[pg.orientation];
    if (E.panneau === 'garder' && E.garder) {
      const g = E.garder, k = (g.caseId && casePar(g.caseId)) || ordreLecture()[0];
      if (g.niveau === 'case') return k ? [k] : [];
      if (g.niveau === 'bande') return k ? patrons.casesBande(pg, k, g.n) : [];
      return [{ x: 1, y: 1, w: l - 2, h: h - 2 }];
    }
    if (E.pose && ['case', 'bande'].includes(E.pose.niveau)) return pg.cases.map((c) => ({ ...c, cible: true }));
    return [];
  }
  function onglets(choisi, choisir) {
    return el('div', { class: 'bd-onglets', role: 'tablist' }, ...patrons.NIVEAUX.map((n) => el('button', { type: 'button', class: `bd-onglet${choisi === n.id ? ' actif' : ''}`, role: 'tab', 'data-niveau': n.id, 'aria-pressed': String(choisi === n.id), 'aria-selected': String(choisi === n.id), onclick: () => choisir(n.id) },
      el('span', { class: 'bd-icone', 'aria-hidden': 'true' }, n.icone), el('span', {}, n.nom))));
  }
  function panneauGarder() {
    const g = E.garder;
    if (g.niveau !== 'page' && g.niveau !== 'histoire' && !casePar(g.caseId)) g.caseId = ordreLecture()[0]?.id || null;
    const maj = () => { dessinerOptions(); dessinerSurcouche(); };
    const bascule = (cle, nom) => el('button', { type: 'button', class: 'bd-garde', 'data-garde': cle, 'aria-pressed': String(!!g.garde[cle]), onclick: () => { g.garde[cle] = !g.garde[cle]; maj(); } }, `${g.garde[cle] ? '☑' : '☐'} ${nom}`);
    const nombre = g.niveau === 'bande' || g.niveau === 'histoire';
    const max = g.niveau === 'bande' ? Math.min(4, pageCourante().cases.length) : E.doc.pages.length;
    const valeur = g.niveau === 'bande' ? g.n : g.pages;
    const changerNombre = (d) => { if (g.niveau === 'bande') g.n = Math.max(2, Math.min(max, g.n + d)); else g.pages = Math.max(1, Math.min(max, g.pages + d)); maj(); };
    const nom = el('input', { type: 'text', class: 'bd-garder-nom', maxlength: '60', 'aria-label': 'Le nom du patron', placeholder: nomPropose(g), value: g.nom || '' });
    nom.addEventListener('input', () => { g.nom = nom.value; });
    const peutGarder = g.niveau === 'page' || g.niveau === 'histoire' || !!g.caseId;
    return el('div', { class: 'bd-garder-panneau' },
      el('h4', {}, '⭐ Garder'),
      onglets(g.niveau, (n) => { g.niveau = n; if (n === 'bande') g.n = Math.max(2, Math.min(g.n, Math.min(4, pageCourante().cases.length))); maj(); }),
      el('div', { class: 'bd-garder-boutons' },
        el('button', { type: 'button', class: 'bd-garder-ok principal', onclick: () => garderMaintenant(), ...(peutGarder ? {} : { disabled: '' }) }, '✔ Garder'),
        el('button', { type: 'button', class: 'bd-garder-non', onclick: () => { E.panneau = null; maj(); } }, '✖ Non merci')),
      nombre ? el('div', { class: 'bd-garder-nombre' },
        el('span', {}, g.niveau === 'bande' ? `${valeur} cases` : `Pages 1 à ${valeur}`),
        el('button', { type: 'button', class: 'bd-nombre-moins', 'aria-label': 'Une de moins', onclick: () => changerNombre(-1), ...(valeur <= (g.niveau === 'bande' ? 2 : 1) ? { disabled: '' } : {}) }, '−'),
        el('button', { type: 'button', class: 'bd-nombre-plus', 'aria-label': 'Une de plus', onclick: () => changerNombre(1), ...(valeur >= max ? { disabled: '' } : {}) }, '+')) : null,
      nom,
      el('div', { class: 'etiquette' }, 'Ce que je garde :'),
      el('div', { class: 'bd-garder-cases' },
        g.niveau === 'case' ? bascule('forme', 'les cadres') : null, bascule('decors', 'les décors'), bascule('personnages', 'les héros'), bascule('dessins', 'mes dessins')),
      el('div', { class: 'etiquette' }, 'Les bulles :'),
      el('div', { class: 'bd-garder-bulles' }, ...[['vides', 'vides'], ['texte', 'avec le texte'], ['non', 'pas de bulle']].map(([v, n]) => el('button', { type: 'button', class: `bd-garde-bulles${g.garde.bulles === v ? ' actif' : ''}`, 'data-v': v, 'aria-pressed': String(g.garde.bulles === v), onclick: () => { g.garde.bulles = v; maj(); } }, n))),
      el('p', { class: 'bd-aide' }, 'Pas gardé = une place à remplir.'));
  }
  async function garderMaintenant() {
    const g = E.garder;
    const k = g.caseId && casePar(g.caseId);
    const pt = patrons.fabriquerPatron(E.doc, E.page, { niveau: g.niveau, k, n: g.niveau === 'bande' ? g.n : g.pages, garde: g.garde, nom: g.nom || nomPropose(g) });
    await stock.garderPatron(pt);
    await chargerPatrons();
    E.panneau = null;
    dessinerOptions(); dessinerSurcouche();
    dire(`⭐ Gardé dans 📐 Mes patrons, onglet ${NOM_NIVEAU[g.niveau]} : « ${pt.nom} ».`, 'bon');
    livre?.signaler?.('patron-garde', { niveau: g.niveau });
  }
  function ouvrirTiroir(niveau = null, choisi = null) {
    E.panneau = 'patrons'; E.selection = null; E.selectionCase = null; E.echange = null; E.cibleEmplacement = null;
    if (niveau && niveau !== E.tiroir) { E.tiroir = niveau; E.tiroirPage = 0; }
    if (choisi) E.tiroirVoirPose = true; // la page qui montre le patron choisi
    if (choisi) choisirPatron(choisi, { redessiner: false });
    dessinerOptions(); dessinerSurcouche();
    chargerPatrons().then(() => { if (E.panneau === 'patrons') dessinerOptions(); });
  }
  const BANDEAUX = { case: 'Touche la case à remplir (ou la feuille, hors des cases, pour une case neuve).', bande: 'Touche une rangée de cases : la bande la remplace.', page: 'Touche une page en bas : la nouvelle page se mettra après elle.', histoire: 'Touche ➕ au bout des pages (ou une page en bas) : les pages s\'ajoutent.' };
  function choisirPatron(pt, { redessiner = true } = {}) {
    E.pose = E.pose && E.pose.id === pt.id && redessiner ? null : pt;
    if (E.tiroir !== pt.niveau) { E.tiroir = pt.niveau; E.tiroirPage = 0; }
    if (E.pose) dire(`📐 « ${pt.nom} » : ${BANDEAUX[pt.niveau]}`);
    if (redessiner) { dessinerOptions(); dessinerSurcouche(); }
  }
  function carteTiroir(pt) {
    const b = el('button', { type: 'button', class: `bd-patron${E.pose?.id === pt.id ? ' actif' : ''}`, 'data-patron': pt.id, 'aria-pressed': String(E.pose?.id === pt.id), title: pt.nom, onclick: () => choisirPatron(pt), ...(pt.toutPret ? { 'data-tout-pret': '1' } : {}) });
    b.innerHTML = `<span class="bd-patron-vignette">${patrons.apercuSVG(pt, { images: E.images })}</span>`;
    b.append(el('span', { class: 'bd-patron-titre' }, `${pt.toutPret ? '' : '⭐ '}${pt.nom}`));
    return b;
  }
  function panneauTiroir() {
    const n = E.tiroir;
    const miens = E.mesPatrons.filter((p) => p.niveau === n);
    const pose = E.pose && E.pose.niveau === n ? E.pose : null;
    return el('div', { class: 'bd-tiroir' },
      el('h4', {}, '📐 Mes patrons'),
      onglets(n, (x) => { if (x !== E.tiroir) E.tiroirPage = 0; E.tiroir = x; if (E.pose && E.pose.niveau !== x) E.pose = null; dessinerOptions(); dessinerSurcouche(); }),
      pose ? el('div', { class: 'bd-pose' },
        el('p', { class: 'bd-aide' }, `« ${pose.nom} » : ${BANDEAUX[pose.niveau]}`),
        pose.livre ? el('p', { class: 'bd-aide bd-patron-source' }, `📖 D'où vient ce patron : « ${pose.nomLivre} », page « ${pose.titrePage} ».`) : null,
        el('div', { class: 'bd-garder-boutons' },
          pose.livre ? el('button', { type: 'button', class: 'bd-patron-livre', onclick: async () => { await sauverMaintenant(); location.href = `livre.html?l=${pose.livre}#p${pose.page}`; } }, '📖 Le livre') : null,
          el('button', { type: 'button', class: 'bd-poser-fini bd-fini', onclick: () => { E.pose = null; dessinerOptions(); dessinerSurcouche(); } }, '✔ Fini'))) : null,
      miens.length ? null : el('p', { class: 'bd-aide bd-tiroir-aide' }, '⭐ Garder, en haut, range ici les tiens.'),
      // la liste se découpe en pages (paginerTiroir, après la mise en page) : jamais de défilement pour atteindre un patron
      el('div', { class: 'bd-patrons-liste' }),
      el('div', { class: 'bd-tiroir-pages' },
        el('button', { type: 'button', class: 'bd-page-avant', 'aria-label': 'Page d\'avant', onclick: () => changerPageTiroir(-1) }, '◀'),
        el('span', { class: 'bd-page-n', 'aria-live': 'polite' }, ''),
        el('button', { type: 'button', class: 'bd-page-apres', 'aria-label': 'Page d\'après', onclick: () => changerPageTiroir(1) }, '▶')));
  }
  /** Les patrons de l'onglet : les miens d'abord, puis les tout prêts */
  const listeTiroir = () => [...E.mesPatrons.filter((p) => p.niveau === E.tiroir), ...patrons.TOUT_PRETS.filter((p) => p.niveau === E.tiroir)];
  const CARTE_PATRON_H = 92, CARTE_PATRON_L = 80, ECART_CARTES = 5; // px, comme dans creer.css (.bd-patron)
  /** Combien de cartes tiennent dans la place qui reste au panneau, sans défiler (au moins une) */
  function cartesParPage(liste) {
    const ro = options.getBoundingClientRect(), rl = liste.getBoundingClientRect();
    const nav = options.querySelector('.bd-tiroir-pages')?.getBoundingClientRect().height || 48;
    const st = getComputedStyle(options);
    const bas = ro.top + options.clientHeight - parseFloat(st.paddingBottom || 0) - 2;
    const hauteur = bas - (rl.top - ro.top + ro.top) - nav - 2 * ECART_CARTES;
    const colonnes = Math.max(1, Math.floor((rl.width + ECART_CARTES) / (CARTE_PATRON_L + ECART_CARTES)));
    const rangs = Math.max(1, Math.floor((hauteur + ECART_CARTES) / (CARTE_PATRON_H + ECART_CARTES)));
    return colonnes * rangs;
  }
  function paginerTiroir() {
    const liste = options.querySelector('.bd-tiroir .bd-patrons-liste');
    if (!liste) return;
    const tous = listeTiroir(), par = cartesParPage(liste), n = Math.max(1, Math.ceil(tous.length / par));
    if (E.tiroirVoirPose && E.pose) { const i = tous.findIndex((p) => p.id === E.pose.id); if (i >= 0) E.tiroirPage = Math.floor(i / par); E.tiroirVoirPose = false; }
    if (!Number.isInteger(E.tiroirPage) || E.tiroirPage < 0 || E.tiroirPage >= n) E.tiroirPage = 0;
    liste.replaceChildren(...tous.slice(E.tiroirPage * par, (E.tiroirPage + 1) * par).map(carteTiroir));
    const nav = options.querySelector('.bd-tiroir-pages');
    nav.querySelector('.bd-page-n').textContent = `page ${E.tiroirPage + 1}/${n}`;
    nav.querySelector('.bd-page-avant').disabled = E.tiroirPage <= 0;
    nav.querySelector('.bd-page-apres').disabled = E.tiroirPage >= n - 1;
    memoTiroir();
  }
  function changerPageTiroir(d) { E.tiroirPage += d; paginerTiroir(); }
  // L'onglet et la page du tiroir sont gardés pour le joueur (progression du livre) ; une valeur invalide → page 1
  const memoTiroir = () => { try { livre?.garder?.('tiroir-patrons', { onglet: E.tiroir, page: E.tiroirPage }); } catch { /* rien */ } };
  function relireTiroir() {
    let m = null;
    try { m = livre?.lire ? livre.lire('tiroir-patrons', null) : null; } catch { /* rien */ }
    E.tiroir = m && patrons.NIVEAUX.some((x) => x.id === m.onglet) ? m.onglet : 'case';
    E.tiroirPage = m && E.tiroir === m.onglet && Number.isInteger(m.page) && m.page >= 0 ? m.page : 0; // trop grande : ramenée à 0 par paginerTiroir
  }
  /** Le patron choisi, posé là où l'on a touché la feuille */
  function poserSurFeuille(p) {
    const pt = E.pose, pg = pageCourante();
    const k = caseSous(pg, p.x, p.y);
    if (pt.niveau === 'case') {
      if (!k && !pt.garde?.forme && !pt.toutPret) { dire('Touche une case pour y poser ce patron.'); return; }
      memoriser();
      if (k) patrons.poserCase(E.doc, pg, k, pt.case, { forme: !!pt.garde?.forme }); else patrons.poserCaseIci(E.doc, pg, p, pt.case);
      dire(`📐 Case remplie avec « ${pt.nom} ». ↶ pour revenir.`, 'bon');
    } else if (pt.niveau === 'bande') {
      memoriser();
      patrons.poserBande(E.doc, pg, k, pt.bande, p);
      dire(`📐 Bande « ${pt.nom} » posée. ↶ pour revenir.`, 'bon');
    } else { dire(BANDEAUX[pt.niveau]); return; }
    E.pose = null; // un toucher pour choisir, un pour poser : pour reposer, on retouche le patron
    changer();
    livre?.signaler?.('patron-pose', { niveau: pt.niveau });
  }
  /** Un patron de page ou d'histoire : ses pages neuves se mettent après la page i (aucune page n'est écrasée) */
  function poserPages(i) {
    const pt = E.pose;
    if (!pt) return;
    memoriser();
    const neuves = patrons.pagesDuPatron(E.doc, pt);
    E.pose = null;
    E.doc.pages.splice(i + 1, 0, ...neuves);
    E.page = i + 1; E.selection = null; E.selectionCase = null; E.vueCase = null; E.zoom = 1;
    changer(); dessinerPages();
    dire(`📐 ${neuves.length > 1 ? `${neuves.length} pages ajoutées` : 'Une page ajoutée'} avec « ${pt.nom} ». ↶ pour revenir.`, 'bon');
    livre?.signaler?.('patron-pose', { niveau: pt.niveau });
  }
  /** Toucher un emplacement : l'outil qu'il faut s'ouvre, le panneau sert à le remplir */
  function remplirEmplacement(id) {
    const pg = pageCourante(), q = (pg.emplacements || []).find((x) => x.id === id);
    if (!q) return;
    if (q.type === 'texte') {
      let e = q.element && elementPar(q.element);
      if (!e) { e = ajouter({ type: 'bulle', forme: 'parole', texte: '', x: q.x, y: q.y, w: q.w, h: q.h, queue: null, police: 6, calque: 'bulles' }); q.element = e.id; }
      if (E.outil !== 'main') choisirOutil('main');
      E.selection = e.id; E.selectionCase = null;
      dessinerSurcouche(); dessinerOptions(); focaliserTexte();
      return;
    }
    if (q.type === 'dessin') { if (q.case && casePar(q.case)) voirCase(q.case); choisirOutil('crayon'); dire('✏️ Dessine dans la case : le crayon est prêt.'); return; }
    const outil = { decor: 'decor', personnage: 'personnage', bruit: 'onomatopee' }[q.type];
    choisirOutil(outil);
    if (q.type === 'personnage' && q.humeur) E.expression = q.humeur;
    E.cibleEmplacement = q.id;
    dessinerOptions();
    dire({ decor: '🏞️ Choisis un décor à droite : il ira dans la case.', personnage: '🧑 Choisis un héros à droite : il ira à sa place.', bruit: '💥 Choisis un bruit à droite : il ira à sa place.' }[q.type]);
  }
  /** Le panneau a servi à remplir l'emplacement visé : renvoie vrai si c'est fait */
  function remplirAvec(choix) {
    const pg = pageCourante(), q = E.cibleEmplacement && (pg.emplacements || []).find((x) => x.id === E.cibleEmplacement);
    if (!q) { E.cibleEmplacement = null; return false; }
    memoriser();
    const b = { x: q.x, y: q.y, w: q.w, h: q.h };
    const k = q.case && casePar(q.case);
    if (choix.decor && q.type === 'decor') {
      pg.elements = pg.elements.filter((e) => !(e.type === 'fond' && k && e.case === k.id));
      pg.elements.unshift(k ? { id: nouvelId(), type: 'fond', decor: choix.decor, case: k.id, calque: 'fond' } : { id: nouvelId(), type: 'fond', decor: choix.decor, ...b, calque: 'fond' });
    } else if (choix.perso && q.type === 'personnage') {
      if (!E.doc.personnages.some((x) => x.id === choix.perso)) { const c = E.persosCommuns.find((x) => x.id === choix.perso); if (c) E.doc.personnages.push(copie(c)); }
      pg.elements.push({ id: nouvelId(), type: 'personnage', persoId: choix.perso, expression: q.humeur || E.expression, ...b, ...(k ? { case: k.id } : {}), calque: 'dessin' });
    } else if (choix.bruit && q.type === 'bruit') {
      pg.elements.push({ id: nouvelId(), type: 'onomatopee', texte: choix.bruit, couleur: E.couleurBruit, style: E.styleBruit, ...b, rot: E.styleBruit === 'boum' ? -8 : 0, calque: 'bulles' });
    } else { E.histoire.pop(); return false; }
    retirerEmplacements((x) => x.id === q.id);
    E.cibleEmplacement = null;
    changer();
    dire('✔ Rempli !', 'bon');
    return true;
  }
  /** « 💾 Mes projets » : les patrons du joueur, sous les BD (renommer, 🔒, jeter en deux touchers) */
  function sectionPatrons() {
    const z = el('div', { class: 'bd-mes-patrons' });
    const dessiner = async () => {
      await chargerPatrons();
      z.replaceChildren(el('h3', {}, '📐 Mes patrons'),
        E.mesPatrons.length ? el('div', { class: 'bd-patrons-cartes' }, ...E.mesPatrons.map((pt) => {
          const v = el('span', { class: 'bd-patron-vignette' });
          v.innerHTML = patrons.apercuSVG(pt, { images: E.images });
          const nom = el('input', { type: 'text', class: 'bd-patron-nom', value: pt.nom, maxlength: '60', 'aria-label': 'Le nom du patron', ...(pt.verrou ? { disabled: '' } : {}) });
          nom.addEventListener('change', async () => { const t = nom.value.trim(); if (t) { await stock.garderPatron({ ...pt, nom: t.slice(0, 60) }); await chargerPatrons(); } });
          let sur = false;
          const jeter = el('button', { type: 'button', class: 'bd-patron-jeter', ...(pt.verrou ? { disabled: '' } : {}), onclick: async () => {
            if (!sur) { sur = true; jeter.textContent = '🗑 Oui, jeter ?'; jeter.classList.add('bd-supprimer'); return; }
            await stock.effacer('patrons', pt.id); if (E.pose?.id === pt.id) E.pose = null; dessiner();
          } }, '🗑 Jeter');
          return el('div', { class: 'bd-patron-carte' }, v, nom, el('span', { class: 'bd-aide' }, `${patrons.NIVEAUX.find((x) => x.id === pt.niveau)?.icone || ''} ${NOM_NIVEAU[pt.niveau] || ''}`),
            el('div', { class: 'bd-patron-boutons' },
              el('button', { type: 'button', class: 'bd-patron-poser', onclick: () => { document.querySelector('.projets-fenetre .projets-fermer')?.click(); ouvrirTiroir(pt.niveau, pt); } }, '📐 Poser'),
              el('button', { type: 'button', class: 'bd-patron-verrou', 'aria-pressed': String(!!pt.verrou), onclick: async () => { await stock.garderPatron({ ...pt, verrou: !pt.verrou }); dessiner(); } }, pt.verrou ? '🔓 Libérer' : '🔒 Verrou'),
              jeter));
        })) : el('p', { class: 'bd-aide' }, 'Pas encore de patron : ⭐ Garder, dans l\'atelier, en range un ici.'));
    };
    dessiner();
    return z;
  }

  // ------------------------------------------------------------------ Modifier les éléments
  function modifier(f, garder = true) {
    const e = elementPar(E.selection);
    if (!e) return;
    if (garder) memoriser();
    f(e);
    changer();
  }
  function supprimerSelection() {
    if (E.selection) { memoriser(); pageCourante().elements = pageCourante().elements.filter((e) => e.id !== E.selection); E.selection = null; changer(); }
  }
  function dupliquerSelection() {
    const e = elementPar(E.selection); if (!e) return;
    memoriser();
    const c = copie(e); c.id = nouvelId();
    if (c.type === 'trait') { c.points = c.points.map(([x, y]) => [x + 6, y + 6]); Object.assign(c, boiteTrait(c.points)); } else if (c.w != null) { c.x += 6; c.y += 6; if (c.queue) c.queue = { x: c.queue.x + 6, y: c.queue.y + 6 }; }
    pageCourante().elements.push(c);
    E.selection = c.id;
    changer();
  }
  function ordre(d) {
    const els = pageCourante().elements, i = els.findIndex((e) => e.id === E.selection);
    if (i < 0) return;
    memoriser();
    const [e] = els.splice(i, 1);
    els.splice(d > 0 ? els.length : 0, 0, e);
    changer();
  }
  function taille(f) {
    modifier((e) => {
      const b = boiteElement(pageCourante(), e);
      redimensionner(e, b, { x: b.x + b.w / 2 - (b.w * f) / 2, y: b.y + b.h / 2 - (b.h * f) / 2, w: b.w * f, h: b.h * f });
    });
  }
  /** Change la boîte d'un élément (avec ses points ou sa queue) */
  function redimensionner(e, avant, apres) {
    const sx = apres.w / Math.max(0.1, avant.w), sy = apres.h / Math.max(0.1, avant.h);
    const tx = (x) => apres.x + (x - avant.x) * sx, ty = (y) => apres.y + (y - avant.y) * sy;
    if (e.type === 'trait') { e.points = e.points.map(([x, y]) => [tx(x), ty(y)]); Object.assign(e, boiteTrait(e.points)); return; }
    if (e.queue) e.queue = { x: tx(e.queue.x), y: ty(e.queue.y) };
    Object.assign(e, { x: apres.x, y: apres.y, w: Math.max(3, apres.w), h: Math.max(3, apres.h) });
  }
  function deplacer(e, dx, dy) {
    if (e.type === 'trait') { e.points = e.points.map(([x, y]) => [x + dx, y + dy]); Object.assign(e, boiteTrait(e.points)); return; }
    if (e.type === 'fond' && e.w == null) { const b = boiteElement(pageCourante(), e); Object.assign(e, b); }
    e.x += dx; e.y += dy;
    if (e.queue) e.queue = { x: e.queue.x + dx, y: e.queue.y + dy };
  }

  function appliquerModele(id) {
    memoriser();
    const pg = pageCourante();
    const anciennes = pg.cases;
    pg.cases = casesModele(id, pg.orientation).map((c) => ({ ...c, id: nouvelId('c') }));
    // Les éléments découpés suivent la nouvelle case sous leur centre (sinon ils ne sont plus découpés)
    for (const e of pg.elements) {
      if (!e.case) continue;
      const vieille = anciennes.find((c) => c.id === e.case);
      const b = e.w != null ? e : vieille;
      const k = b ? caseSous(pg, b.x + b.w / 2, b.y + b.h / 2) : null;
      if (k) { e.case = k.id; if (e.type === 'fond') { delete e.x; delete e.y; delete e.w; delete e.h; } } else delete e.case;
    }
    changer();
    livre?.signaler?.('modele', { modele: id });
  }

  // ------------------------------------------------------------------ Poser des éléments
  function ajouter(e, { choisir = true } = {}) {
    memoriser();
    e.id = e.id || nouvelId();
    pageCourante().elements.push(e);
    if (choisir) { E.selection = e.id; }
    changer();
    livre?.signaler?.('element', { type: e.type });
    return e;
  }

  /** Un élément badge (dessin fourni par rayons/creer/droits/badge.js) */
  function badge(licence, boiteMM, ancien = {}) {
    const e = elementBadge({ licence, auteur: E.doc.auteur || '', titre: E.doc.titre || '', annee: ancien.annee });
    return { ...ancien, ...e, svg: badgeSVG(e), x: boiteMM.x, y: boiteMM.y, w: boiteMM.w, h: boiteMM.h, calque: 'bulles' };
  }
  function poserA(p, rect) {
    const pg = pageCourante();
    const k = caseSous(pg, p.x, p.y);
    const boite = (w, h) => (rect && rect.w > 6 && rect.h > 6 ? rect : { x: p.x - w / 2, y: p.y - h / 2, w, h });
    switch (E.outil) {
      case 'decor': {
        memoriser();
        pg.elements = pg.elements.filter((e) => !(e.type === 'fond' && (k ? e.case === k.id : !e.case)));
        const f = k ? { id: nouvelId(), type: 'fond', decor: E.decor, case: k.id, calque: 'fond' }
          : { id: nouvelId(), type: 'fond', decor: E.decor, calque: 'fond', x: 0, y: 0, w: A4[pg.orientation].l, h: A4[pg.orientation].h };
        // Un nouveau décor se pose après les coups de gomme déjà passés à cet endroit (sinon il naîtrait troué) ;
        // ailleurs, il va tout au fond, comme avant
        const b = boiteElement(pg, f);
        let apres = -1;
        pg.elements.forEach((e, i) => { if (e.type === 'trait' && e.outil === 'gomme' && e.decors) { const g = boiteElement(pg, e); if (g.x < b.x + b.w && b.x < g.x + g.w && g.y < b.y + b.h && b.y < g.y + g.h) apres = i; } });
        pg.elements.splice(apres + 1, 0, f);
        changer();
        livre?.signaler?.('element', { type: 'fond' });
        return;
      }
      case 'personnage': {
        const id = E.persoChoisi;
        if (!id) { fabriquer(); return; }
        if (!E.doc.personnages.some((q) => q.id === id)) { const commun = E.persosCommuns.find((q) => q.id === id); if (commun) E.doc.personnages.push(copie(commun)); }
        const h = k ? Math.min(70, k.h * 0.8) : 60;
        const b = boite(h * 0.6, h);
        ajouter({ type: 'personnage', persoId: id, expression: E.expression, ...b, ...(k ? { case: k.id } : {}), calque: 'dessin' }, { choisir: false });
        return;
      }
      case 'bulle': {
        const b = boite(56, 28);
        const e = ajouter({ type: 'bulle', forme: E.forme, texte: E.forme === 'cri' ? 'OH NON !' : E.forme === 'pensee' ? 'Je me demande…' : 'Bonjour !', ...b, queue: { x: b.x + b.w * 0.3, y: b.y + b.h + 14 }, police: 7, calque: 'bulles' });
        focaliserTexte(e);
        return;
      }
      case 'recitatif': {
        const w = k ? Math.min(70, k.w - 4) : 70;
        const b = rect && rect.w > 6 ? rect : (k ? { x: k.x + 1.5, y: k.y + 1.5, w, h: 12 } : { x: p.x - w / 2, y: p.y - 6, w, h: 12 });
        const e = ajouter({ type: 'recitatif', texte: 'Pendant ce temps…', ...b, couleur: E.couleurRecit, police: 5, calque: 'bulles' });
        focaliserTexte(e);
        return;
      }
      case 'onomatopee': {
        const b = boite(Math.max(30, E.bruit.length * 9), 24);
        ajouter({ type: 'onomatopee', texte: E.bruit, couleur: E.couleurBruit, style: E.styleBruit, ...b, rot: E.styleBruit === 'boum' ? -8 : 0, calque: 'bulles' }, { choisir: false });
        return;
      }
      case 'autocollant': ajouter({ type: 'autocollant', nom: E.autocollant, ...boite(20, 20), calque: 'dessin' }, { choisir: false }); return;
      case 'badge': {
        const b = boite(54, 54 / RATIO_BADGE);
        ajouter(badge(E.licence, b), { choisir: false });
        return;
      }
      default:
    }
  }
  function focaliserTexte() {
    requestAnimationFrame(() => { const t = options.querySelector('.bd-texte'); if (t) { t.focus({ preventScroll: true }); t.select(); } });
  }

  // Importer une image de l'appareil (lue sur place, réduite si elle est énorme, gardée dans IndexedDB)
  fichier.addEventListener('change', async () => {
    const f = fichier.files && fichier.files[0];
    fichier.value = '';
    if (!f) return;
    const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(f); });
    if (!url) { dire('Je n\'arrive pas à lire cette image.', 'erreur'); return; }
    const { donnees, l, h } = await reduireImage(url);
    const cle = nouvelId('img');
    await stock.ecrire('images', cle, donnees);
    E.images.set(cle, donnees);
    const pg = pageCourante();
    const libre = pg.cases.find((c) => !pg.elements.some((e) => e.case === c.id && (e.type === 'image' || e.type === 'fond'))) || pg.cases[0];
    let b;
    if (libre) b = { x: libre.x, y: libre.y, w: libre.w, h: libre.h };
    else { const { l: L, h: H } = A4[pg.orientation]; const w = L * 0.6; b = { x: L * 0.2, y: H * 0.2, w, h: w * h / l }; }
    ajouter({ type: 'image', src: `idb:${cle}`, nom: f.name.slice(0, 80), ...b, ajuster: libre ? 'remplir' : 'contenir', ...(libre ? { case: libre.id } : {}), calque: 'fond' });
    if (E.outil !== 'main') choisirOutil('main');
    E.selection = pageCourante().elements[pageCourante().elements.length - 1].id;
    dessinerSurcouche(); dessinerOptions();
    livre?.signaler?.('image', {});
  });
  async function reduireImage(url) {
    const img = new Image();
    await new Promise((ok) => { img.onload = ok; img.onerror = ok; img.src = url; });
    const l = img.naturalWidth || 100, h = img.naturalHeight || 100, max = 1600;
    if (Math.max(l, h) <= max) return { donnees: url, l, h };
    const k = max / Math.max(l, h);
    const c = document.createElement('canvas');
    c.width = Math.round(l * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { donnees: c.toDataURL('image/jpeg', 0.88), l: c.width, h: c.height };
  }

  // ------------------------------------------------------------------ Le doigt et le stylet sur la feuille
  let geste = null;
  const contacts = new Map(); // doigts posés (pour glisser la feuille à deux doigts)
  const point = (ev) => {
    const m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const pointsDe = (ev) => (ev.getCoalescedEvents ? ev.getCoalescedEvents() : []).concat([ev]);

  zoneFeuille.addEventListener('pointerdown', (ev) => {
    if (!svg || (ev.button != null && ev.button > 0)) return;
    if (ev.pointerType === 'pen') E.stylet = true;
    if (ev.pointerType === 'touch') contacts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    // Deux doigts : on glisse la feuille (et on abandonne le trait commencé)
    if (contacts.size >= 2) {
      if (geste && geste.type !== 'glisser') { annulerGeste(); }
      geste = { type: 'glisser', id: null, depart: centreContacts(), scroll: { x: zoneFeuille.scrollLeft, y: zoneFeuille.scrollTop } };
      return;
    }
    if (geste) return; // un seul geste à la fois : la paume posée à côté est ignorée
    // Avec un stylet, le doigt ne dessine plus (la paume peut se poser) : il fait glisser la feuille
    if (E.stylet && ev.pointerType === 'touch' && E.outil !== 'main') {
      geste = { type: 'glisser', id: ev.pointerId, depart: { x: ev.clientX, y: ev.clientY }, scroll: { x: zoneFeuille.scrollLeft, y: zoneFeuille.scrollTop } };
      return;
    }
    const p = point(ev);
    const cible = ev.target;
    try { zoneFeuille.setPointerCapture?.(ev.pointerId); } catch { /* pointeur déjà relâché */ }
    ev.preventDefault();
    // ⇄ Échanger : ce toucher choisit l'autre case (ou annule, hors d'une autre case)
    // Un patron choisi dans 📐 : ce toucher le pose
    if (E.pose) { poserSurFeuille(p); return; }
    // Un emplacement « à remplir » : le toucher ouvre ce qu'il faut pour le remplir
    const place = cible.closest?.('[data-emplacement]');
    if (place) { remplirEmplacement(place.dataset.emplacement); return; }
    if (E.echange) {
      const bordE = cible.closest?.('[data-bord-case]');
      const k = bordE ? casePar(bordE.dataset.bordCase) : caseSous(pageCourante(), p.x, p.y);
      if (k && k.id !== E.echange) echangerAvec(k.id);
      else { E.echange = null; dire('Échange annulé.'); dessinerSurcouche(); dessinerOptions(); }
      return;
    }
    const poignee = cible.closest?.('[data-poignee]');
    if (poignee) {
      if (poignee.dataset.poignee === 'queue') { memoriser(); geste = { type: 'queue', id: ev.pointerId }; return; }
      const quoi = poignee.dataset.quoi;
      const objet = quoi === 'case' ? casePar(E.selectionCase) : elementPar(E.selection);
      const b = quoi === 'case' ? { ...objet } : boiteElement(pageCourante(), objet);
      memoriser();
      geste = { type: 'redim', id: ev.pointerId, coin: poignee.dataset.poignee, quoi, avant: b, original: copie(objet) };
      return;
    }
    if (DESSIN.has(E.outil)) {
      geste = { type: E.outil === 'regle' ? 'regle' : 'trait', id: ev.pointerId, points: [[p.x, p.y]], depart: p };
      geste.chemin = nouveau('path', { fill: 'none', stroke: E.outil === 'gomme' ? 'rgba(160,160,160,.6)' : E.couleur, 'stroke-width': E.epaisseur, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': E.outil === 'feutre' ? 0.85 : 1, d: `M${p.x} ${p.y} l0.01 0` });
      surcouche.append(geste.chemin);
      return;
    }
    if (E.outil === 'case') {
      geste = { type: 'case', id: ev.pointerId, depart: aimanter(p), rect: nouveau('rect', { fill: 'rgba(47,109,181,.12)', stroke: '#2f6db5', 'stroke-width': 0.8, 'stroke-dasharray': '3 2' }) };
      surcouche.append(geste.rect);
      return;
    }
    if (E.outil === 'main') {
      const bord = cible.closest?.('[data-bord-case]');
      let elt = cible.closest?.('[data-id]');
      // Toucher un décor dans une case choisit la case (on pense « la case », pas « son décor »)
      if (elt && elt.dataset.type === 'fond' && caseSous(pageCourante(), p.x, p.y)) elt = null;
      if (elt && !bord && !elt.dataset.gomme) { prendre(elt, p, ev); return; }
      const k = bord ? casePar(bord.dataset.bordCase) : caseSous(pageCourante(), p.x, p.y);
      E.selection = null; E.selectionCase = k ? k.id : null; E.echange = null;
      dessinerSurcouche(); dessinerOptions();
      if (k) geste = { type: 'deplacerCase', id: ev.pointerId, depart: p, avant: { ...k }, bouge: false };
      return;
    }
    if (E.outil === 'modele' || E.outil === 'calques' || E.outil === 'image') return;
    // Un outil de pose qui touche un objet déjà posé le choisit (et le fait glisser) au lieu d'en ajouter un autre
    if (OUTILS_POSE.has(E.outil)) {
      const elt = cible.closest?.('[data-id]');
      if (elt && REPRENABLES.has(elt.dataset.type)) { prendre(elt, p, ev); return; }
      if (E.selection) { E.selection = null; dessinerSurcouche(); dessinerOptions(); }
    }
    geste = { type: 'poser', id: ev.pointerId, depart: p, rect: nouveau('rect', { fill: 'rgba(255,216,74,.18)', stroke: '#d07a00', 'stroke-width': 0.6, 'stroke-dasharray': '2 2' }) };
    surcouche.append(geste.rect);
  });

  /** Choisit l'objet touché et commence à le glisser */
  function prendre(elt, p, ev) {
    const id = elt.dataset.id;
    const changement = E.selection !== id;
    E.selection = id; E.selectionCase = null; E.echange = null;
    if (changement) { dessinerSurcouche(); dessinerOptions(); }
    // l'objet glisse avec sa découpe et son masque (le nœud qui les porte), sans repeindre ce qu'il y a autour
    const noeud = elt.parentElement?.dataset.pour === id ? elt.parentElement : elt;
    geste = { type: 'deplacer', id: ev.pointerId, depart: p, cible: id, noeud, transformation: noeud.getAttribute('transform') || '', bouge: false };
  }
  const centreContacts = () => { const l = [...contacts.values()]; return { x: l.reduce((a, c) => a + c.x, 0) / l.length, y: l.reduce((a, c) => a + c.y, 0) / l.length }; };
  function annulerGeste() {
    if (!geste) return;
    if (geste.chemin) geste.chemin.remove();
    if (geste.rect) geste.rect.remove();
    if (geste.type === 'deplacer' && geste.noeud) geste.noeud.setAttribute('transform', geste.transformation);
    if (['redim', 'queue'].includes(geste.type)) { E.histoire.pop(); }
    geste = null;
    dessinerFeuille();
  }

  // Les bords d'une nouvelle case s'alignent sur les marges et les autres cases (à 3 mm près)
  function aimanter(p, sauf = null) {
    const pg = pageCourante(), { l, h } = A4[pg.orientation];
    const xs = [10, l - 10, 0, l], ys = [10, h - 10, 0, h];
    for (const c of pg.cases) {
      if (c.id === sauf) continue; xs.push(c.x, c.x + c.w, c.x - 5, c.x + c.w + 5); ys.push(c.y, c.y + c.h, c.y - 5, c.y + c.h + 5); }
    const proche = (v, liste) => { let best = v, d = 3; for (const u of liste) if (Math.abs(u - v) < d) { d = Math.abs(u - v); best = u; } return best; };
    return { x: proche(Math.max(0, Math.min(l, p.x)), xs), y: proche(Math.max(0, Math.min(h, p.y)), ys) };
  }

  zoneFeuille.addEventListener('pointermove', (ev) => {
    if (contacts.has(ev.pointerId)) contacts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (!geste) return;
    if (geste.type === 'glisser') {
      const c = geste.id == null ? centreContacts() : { x: ev.clientX, y: ev.clientY };
      if (geste.id != null && ev.pointerId !== geste.id) return;
      zoneFeuille.scrollLeft = geste.scroll.x - (c.x - geste.depart.x);
      zoneFeuille.scrollTop = geste.scroll.y - (c.y - geste.depart.y);
      return;
    }
    if (ev.pointerId !== geste.id) return;
    ev.preventDefault();
    const p = point(ev);
    if (geste.type === 'trait') {
      for (const q of pointsDe(ev)) { const r = point(q); const der = geste.points[geste.points.length - 1]; if (Math.hypot(r.x - der[0], r.y - der[1]) > 0.35) geste.points.push([r.x, r.y]); }
      geste.chemin.setAttribute('d', `M${geste.points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')}`);
    } else if (geste.type === 'regle') {
      geste.fin = p;
      geste.chemin.setAttribute('d', `M${geste.depart.x} ${geste.depart.y} L${p.x} ${p.y}`);
    } else if (geste.type === 'case') {
      const a = geste.depart, b = aimanter(p);
      geste.fin = b;
      Object.entries({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) }).forEach(([k, v]) => geste.rect.setAttribute(k, v));
    } else if (geste.type === 'poser') {
      const a = geste.depart;
      geste.fin = p;
      Object.entries({ x: Math.min(a.x, p.x), y: Math.min(a.y, p.y), width: Math.abs(p.x - a.x), height: Math.abs(p.y - a.y) }).forEach(([k, v]) => geste.rect.setAttribute(k, v));
    } else if (geste.type === 'deplacer') {
      const dx = p.x - geste.depart.x, dy = p.y - geste.depart.y;
      if (!geste.bouge && Math.hypot(dx, dy) < 1) return;
      geste.bouge = true;
      geste.dx = dx; geste.dy = dy;
      geste.noeud.setAttribute('transform', `translate(${dx} ${dy}) ${geste.transformation}`);
      surcouche.setAttribute('transform', `translate(${dx} ${dy})`);
    } else if (geste.type === 'deplacerCase') {
      // La case et ce qu'elle emporte glissent par « transform » ; la feuille n'est redessinée qu'au lâcher
      const dx = p.x - geste.depart.x, dy = p.y - geste.depart.y;
      if (!geste.bouge && Math.hypot(dx, dy) < 1) return;
      const k = casePar(E.selectionCase), { l, h } = A4[pageCourante().orientation];
      if (!geste.bouge) { geste.bouge = true; geste.noeuds = noeudsCase(k); }
      const ax = aimanter({ x: geste.avant.x + dx, y: geste.avant.y + dy }, k.id);
      geste.dx = Math.max(0, Math.min(l - k.w, ax.x)) - geste.avant.x; geste.dy = Math.max(0, Math.min(h - k.h, ax.y)) - geste.avant.y;
      for (const [n, t0] of geste.noeuds) n.setAttribute('transform', `translate(${geste.dx} ${geste.dy}) ${t0}`);
    } else if (geste.type === 'redim') {
      const a = geste.avant;
      let x0 = a.x, y0 = a.y, x1 = a.x + a.w, y1 = a.y + a.h;
      const q = geste.quoi === 'case' ? aimanter(p) : p;
      // un coin (nw, ne, sw, se) bouge deux bords ; une poignée de côté (n, s, e, w) un seul
      if (geste.coin.includes('w')) x0 = Math.min(q.x, x1 - 3); else if (geste.coin.includes('e')) x1 = Math.max(q.x, x0 + 3);
      if (geste.coin.includes('n')) y0 = Math.min(q.y, y1 - 3); else if (geste.coin.includes('s')) y1 = Math.max(q.y, y0 + 3);
      let n = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      if (geste.quoi === 'case') {
        const k = casePar(E.selectionCase), { l, h } = A4[pageCourante().orientation];
        n = { x: Math.max(0, n.x), y: Math.max(0, n.y) }; n.w = Math.min(l, x1) - n.x; n.h = Math.min(h, y1) - n.y;
        Object.assign(k, n);
        retoucherCase(k);
      } else {
        const e = elementPar(E.selection);
        // Personnages et autocollants gardent leurs proportions
        if (['personnage', 'autocollant', 'badge'].includes(e.type)) {
          const s = Math.max(n.w / a.w, n.h / a.h);
          n = { w: a.w * s, h: a.h * s };
          n.x = geste.coin.includes('w') ? x1 - n.w : x0; n.y = geste.coin.includes('n') ? y1 - n.h : y0;
        }
        const e0 = copie(geste.original);
        redimensionner(e0, a, n);
        Object.assign(e, e0);
        redessinerElement(e.id);
      }
      dessinerSurcouche();
    } else if (geste.type === 'queue') {
      const e = elementPar(E.selection);
      e.queue = { x: p.x, y: p.y };
      redessinerElement(e.id);
      dessinerSurcouche();
    }
  });
  let rafFeuille = 0;
  const dessinerFeuilleBientot = () => { cancelAnimationFrame(rafFeuille); rafFeuille = requestAnimationFrame(dessinerFeuille); };
  /** Les éléments qu'une case emporte quand elle bouge (un décor sans boîte suit sa case tout seul) */
  const membresCase = (pg, k) => contenuCase(pg, k).filter((e) => !(e.type === 'fond' && e.w == null));
  /** Les nœuds de la feuille qui bougent avec une case (avec leur transform d'origine) */
  function noeudsCase(k) {
    const pg = pageCourante(), id = CSS.escape(k.id);
    const noeuds = [...svg.querySelectorAll(`[data-fond-case="${id}"], [data-case="${id}"]`)];
    for (const e of contenuCase(pg, k)) {
      const i = CSS.escape(e.id);
      const n = svg.querySelector(`[data-pour="${i}"]`) || svg.querySelector(`[data-id="${i}"]`);
      if (n && !noeuds.includes(n)) noeuds.push(n);
    }
    const sel = surcouche?.querySelector('.bd-sel');
    if (sel) noeuds.push(sel);
    return noeuds.map((n) => [n, n.getAttribute('transform') || '']);
  }
  /** Une case agrandie : seuls son fond, son bord, sa découpe et son décor sont retouchés */
  function retoucherCase(k) {
    const id = CSS.escape(k.id);
    const attrs = { x: k.x, y: k.y, width: k.w, height: k.h };
    for (const n of svg.querySelectorAll(`[data-fond-case="${id}"], [data-case="${id}"], #ed-${id} > rect`)) for (const [a, v] of Object.entries(attrs)) n.setAttribute(a, v);
    for (const e of pageCourante().elements) if (e.type === 'fond' && e.case === k.id && e.w == null) redessinerElement(e.id);
  }

  const finir = (ev) => {
    contacts.delete(ev.pointerId);
    if (!geste) return;
    if (geste.type === 'glisser') { if (geste.id == null ? contacts.size === 0 : ev.pointerId === geste.id) geste = null; return; }
    if (ev.pointerId !== geste.id) return;
    const g = geste;
    geste = null;
    const annule = ev.type === 'pointercancel';
    if (g.chemin) g.chemin.remove();
    if (g.rect) g.rect.remove();
    surcouche?.removeAttribute('transform');
    if (annule) { dessinerFeuille(); return; }
    const pg = pageCourante();
    if (g.type === 'trait') {
      ajouter({ type: 'trait', outil: E.outil, couleur: E.outil === 'gomme' ? '#ffffff' : E.couleur, epaisseur: E.outil === 'gomme' ? E.epaisseur * 3 : E.epaisseur, points: g.points.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]), calque: 'dessin', ...(E.outil === 'gomme' ? { decors: true } : {}) }, { choisir: false });
      livre?.signaler?.('trait', { outil: E.outil });
      const t = pg.elements.at(-1), bt = t && t.type === 'trait' ? boiteElement(pg, t) : null;
      if (bt && E.outil !== 'gomme' && retirerEmplacements((q) => q.type === 'dessin' && dans({ x: bt.x + bt.w / 2, y: bt.y + bt.h / 2 }, q))) { dessinerSurcouche(); sauverBientot(); }
    } else if (g.type === 'regle') {
      if (g.fin && dist(g.depart, g.fin) > 1) {
        ajouter({ type: 'trait', outil: 'regle', couleur: E.couleur, epaisseur: E.epaisseur, points: [[g.depart.x, g.depart.y], [g.fin.x, g.fin.y]], calque: 'dessin' }, { choisir: false });
        livre?.signaler?.('trait', { outil: 'regle' });
      }
    } else if (g.type === 'case') {
      if (g.fin && Math.abs(g.fin.x - g.depart.x) > 8 && Math.abs(g.fin.y - g.depart.y) > 8) {
        memoriser();
        pg.cases.push({ id: nouvelId('c'), x: Math.min(g.depart.x, g.fin.x), y: Math.min(g.depart.y, g.fin.y), w: Math.abs(g.fin.x - g.depart.x), h: Math.abs(g.fin.y - g.depart.y) });
        changer();
        livre?.signaler?.('case', { n: pg.cases.length });
      } else dire('Pour tracer une case, glisse ton doigt en diagonale (un coin, puis le coin opposé).');
    } else if (g.type === 'poser') {
      const r = g.fin ? { x: Math.min(g.depart.x, g.fin.x), y: Math.min(g.depart.y, g.fin.y), w: Math.abs(g.fin.x - g.depart.x), h: Math.abs(g.fin.y - g.depart.y) } : null;
      poserA(g.depart, r);
    } else if (g.type === 'deplacer') {
      if (g.bouge) {
        memoriser();
        const e = elementPar(g.cible);
        deplacer(e, g.dx, g.dy);
        // Un personnage, un décor ou une image posé dans une autre case y est découpé
        if (DECOUPE.has(e.type) && e.case) { const b = boiteElement(pg, e); const k = caseSous(pg, b.x + b.w / 2, b.y + b.h / 2); if (k) e.case = k.id; }
        changer();
      }
    } else if (g.type === 'deplacerCase') {
      if (g.bouge) {
        // La case et ce qu'elle emporte prennent leur nouvelle place, puis la feuille est redessinée une fois
        memoriser();
        const k = casePar(E.selectionCase);
        for (const e of [...membresCase(pg, k), ...emplacementsCase(pg, k)]) deplacer(e, g.dx, g.dy); // calculé avant de bouger la case
        k.x = g.avant.x + g.dx; k.y = g.avant.y + g.dy;
        changer();
      }
    } else if (g.type === 'redim' || g.type === 'queue') changer();
  };
  zoneFeuille.addEventListener('pointerup', finir);
  zoneFeuille.addEventListener('pointercancel', finir);
  zoneFeuille.addEventListener('contextmenu', (ev) => ev.preventDefault());

  document.addEventListener('keydown', (ev) => {
    if (!racine.isConnected || ev.target.closest?.('input, textarea')) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (ev.shiftKey) refaire(); else annuler(); } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y') { ev.preventDefault(); refaire(); } else if ((ev.key === 'Delete' || ev.key === 'Backspace') && E.selection) { ev.preventDefault(); supprimerSelection(); } else if (ev.key === 'Escape') { E.selection = null; E.selectionCase = null; E.echange = null; dessinerSurcouche(); dessinerOptions(); }
  });

  // ------------------------------------------------------------------ Titre, auteur
  let titreMemorise = false;
  titre.addEventListener('focus', () => { titreMemorise = false; });
  auteur.addEventListener('focus', () => { titreMemorise = false; });
  const champ = (cle, input) => input.addEventListener('input', () => {
    if (!titreMemorise) { memoriser(); titreMemorise = true; }
    E.doc[cle] = input.value;
    for (const pg of E.doc.pages) for (const e of pg.elements) if (e.type === 'badge') Object.assign(e, badge(e.cle || e.licence, e, e));
    sauverBientot(); majBoutons();
    // seuls les badges (signés du titre et du nom) changent sur la feuille
    for (const e of pageCourante().elements) if (e.type === 'badge') redessinerElement(e.id);
    if (E.doc.pages.some((pg) => pg.elements.some((e) => e.type === 'badge'))) { for (let i = 0; i < E.doc.pages.length; i++) vignettesSales.add(i); dessinerPagesBientot(); }
  });
  champ('titre', titre); champ('auteur', auteur);

  function majBoutons() {
    btnAnnuler.disabled = !E.histoire.length;
    btnRefaire.disabled = !E.futur.length;
  }
  function dire(html, ton = 'attention') { if (livre?.dire) livre.dire(html, ton); etat.textContent = html.replace(/<[^>]+>/g, '').slice(0, 60); }

  // ------------------------------------------------------------------ Mes BD
  async function ouvrirDoc(doc, { garder = false } = {}) {
    E.doc = normaliserDocument(doc);
    E.page = 0; E.selection = null; E.selectionCase = null; E.histoire = []; E.futur = []; E.zoom = 1; E.vueCase = null;
    // Les images importées de ce document
    for (const pg of E.doc.pages) for (const e of pg.elements) {
      if (e.type === 'image' && e.src.startsWith('idb:') && !E.images.has(e.src.slice(4))) {
        const d = await stock.lire('images', e.src.slice(4));
        if (d) E.images.set(e.src.slice(4), d);
      }
    }
    sale = false;
    toutRedessiner();
    if (garder) { sale = true; await sauverMaintenant(); }
    try { livre?.garder('derniere', E.doc.id); } catch { /* rien */ }
    if (projets.surChange) projets.surChange();
  }
  function toutRedessiner() {
    titre.value = E.doc.titre; auteur.value = E.doc.auteur;
    dessinerFeuille(); dessinerOptions(); dessinerPages(); majBoutons();
  }

  async function nouvelleBD({ orientation = 'portrait', modele = 4, titre: t = 'Ma BD' } = {}) {
    await sauverMaintenant();
    await ouvrirDoc(nouveauDocument({ titre: t, auteur: E.doc?.auteur || '', orientation, modele }), { garder: true });
  }

  // « 📚 Mes BD » = la même fenêtre « 💾 Mes projets » que les autres ateliers (commun/projets.js). Une BD = un projet,
  // gardée comme avant dans IndexedDB (docs ; images et personnages à part, partagés). Verrou 🔒 : doc.verrou.
  const projets = {
    titre: '🎨 Mes BD', icone: '🎨',
    get idCourant() { return E.doc ? E.doc.id : null; },
    courant: () => (E.doc ? versProjet(E.doc) : null),
    nomAffiche: () => (E.doc ? E.doc.titre || 'Ma BD' : 'Ma BD'),
    liste: async () => (await stock.listeDocs()).map(versProjet),
    avantDeChanger: async () => { await sauverMaintenant(); await sauvegarde; },
    async nouveau(nom) { await nouvelleBD({ orientation: choixNouvelle.orientation, modele: Number(choixNouvelle.modele) || choixNouvelle.modele, titre: (nom || '').trim() || 'Ma BD' }); return true; },
    async ouvrirProjet(id) {
      await sauverMaintenant();
      const d = await stock.lire('docs', id);
      if (!d) return false;
      // une BD verrouillée s'ouvre en copie : elle, ne change jamais
      if (d.verrou) await ouvrirDoc(copieDe(d, `${String(d.titre || 'Ma BD').replace(COPIE_SECURITE, '')} (copie)`), { garder: true });
      else await ouvrirDoc(d);
      return true;
    },
    async enregistrerMaintenant() { await sauverMaintenant(); return projets.courant(); },
    async enregistrerSous(nom) {
      await sauverMaintenant();
      await ouvrirDoc(copieDe(E.doc, (nom || '').trim() || `${E.doc.titre} 2`), { garder: true });
      return true;
    },
    async renommer(id, nom) {
      const t = String(nom || '').trim().slice(0, 120);
      if (!t) return;
      if (E.doc && E.doc.id === id) { if (E.doc.verrou) return; E.doc.titre = t; titre.value = t; await sauverMaintenant(); return; }
      const d = await stock.lire('docs', id);
      if (d && !d.verrou) await stock.garderDoc({ ...d, titre: t });
    },
    async dupliquer(id) {
      await sauverMaintenant();
      const d = await stock.lire('docs', id);
      if (d) await stock.garderDoc(copieDe(d, `${String(d.titre || 'Ma BD').replace(COPIE_SECURITE, '')} (copie)`));
    },
    async verrouiller(id, oui) {
      await sauverMaintenant();
      const d = await stock.lire('docs', id);
      if (!d) return;
      await stock.ecrire('docs', id, { ...d, verrou: !!oui });
      if (E.doc && E.doc.id === id) E.doc.verrou = !!oui;
    },
    async supprimer(id) {
      const d = await stock.lire('docs', id);
      if (!d || d.verrou) return false;
      await stock.effacer('docs', id);
      if (E.doc && E.doc.id === id) {
        const reste = (await stock.listeDocs()).filter((x) => !x.verrou);
        if (reste.length) await ouvrirDoc(reste[0]); else await nouvelleBD();
      }
      return true;
    },
    async vignetteDe(p) {
      const d = await stock.lire('docs', p.id);
      if (!d) return null;
      const n = normaliserDocument(d);
      return `<div class="bd-carte-vignette ${n.pages[0].orientation}">${svgPage(n, { page: 0, images: E.images, prefixe: `m${n.id}` })}</div>`;
    },
    // le choix de la nouvelle BD (portrait, paysage, modèle de cases), au-dessus des cartes
    entete() {
      const z = el('div', { class: 'bd-nouvelle' });
      const dessiner = () => z.replaceChildren(
        el('div', { class: 'etiquette' }, 'Pour ✨ Nouveau :'),
        boutonChoix('▯ Portrait', choixNouvelle.orientation === 'portrait', () => { choixNouvelle.orientation = 'portrait'; dessiner(); }),
        boutonChoix('▭ Paysage', choixNouvelle.orientation === 'paysage', () => { choixNouvelle.orientation = 'paysage'; dessiner(); }),
        ...['1', '3', '4', '6', 'bande3'].map((m) => boutonChoix(MODELES[m].nom, choixNouvelle.modele === m, () => { choixNouvelle.modele = m; dessiner(); })));
      dessiner();
      return el('div', { class: 'bd-entete-projets' }, z, sectionPatrons());
    },
    galerie: () => ouvrirGalerie(projets),
  };
  const choixNouvelle = { orientation: 'portrait', modele: '4' };
  const versProjet = (d) => ({ id: d.id, nom: d.titre || 'Ma BD', cree: d.cree || d.modifie || 0, maj: d.modifie || 0, verrou: !!d.verrou });
  function copieDe(d, t) {
    const c = normaliserDocument({ ...copie(d), id: undefined, titre: t, verrou: false });
    c.id = nouvelId('bd'); delete c.verrou; delete c.source;
    return c;
  }
  async function ouvrirMesBD() {
    await sauverMaintenant();
    const g = ouvrirGalerie(projets);
    await g.pret;
    return g;
  }
  /** Migration (une fois par joueur) : chaque BD d'avant reste une BD, et reçoit sa copie de sécurité 🔒 */
  async function migrerBD() {
    const CLE = 'exploratheque.projets.creer-bd';
    let fait = null;
    try { fait = JSON.parse(localStorage.getItem(CLE)); } catch { /* rien */ }
    if (fait && fait.migre) return;
    const docs = await stock.listeDocs();
    for (const d of docs) {
      if (d.verrou || d.securite) continue;
      const c = { ...copie(d), id: nouvelId('bd'), titre: `${d.titre || 'Ma BD'}${COPIE_SECURITE}`, verrou: true, securite: d.id, modifie: (d.modifie || 1) - 1 };
      await stock.ecrire('docs', c.id, c);
    }
    try { localStorage.setItem(CLE, JSON.stringify({ migre: { quand: Date.now(), bd: docs.length } })); } catch { /* rien */ }
  }

  // ------------------------------------------------------------------ Exporter
  async function exporterPNG() {
    await sauverMaintenant();
    try {
      const nom = await telechargerPNG(E.doc, E.page, E.images);
      dire(`🖼️ Image enregistrée : <b>${nom}</b> (dans tes téléchargements).`, 'bon');
      livre?.signaler?.('export', { nom });
    } catch (e) { console.warn(e); dire('L\'image n\'a pas pu être fabriquée.', 'erreur'); }
  }
  function lancerImpression() {
    sauverMaintenant();
    imprimer(E.doc, E.images);
    livre?.signaler?.('impression', {});
  }
  // On garde tout de suite quand on quitte la page ou qu'on change d'appli
  window.addEventListener('pagehide', () => { if (E.doc) sauverMaintenant(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && E.doc) sauverMaintenant(); });
  window.addEventListener('beforeprint', () => { if (racine.isConnected && E.doc) preparerImpression(E.doc, E.images); });

  // ------------------------------------------------------------------ Démarrage
  E.persosCommuns = ((await stock.tout('persos')) || []);
  let depart = null, message = '';
  const params = new URLSearchParams(location.search);
  const hash = /[#&]bd=([^&]+)/.exec(location.hash);
  try {
    if (hash) {
      depart = await decoderDoc(hash[1]);
      depart.id = nouvelId('bd');
      message = `📥 « ${depart.titre} » est arrivée dans tes BD.`;
    } else if (params.get('exemple')) {
      const id = params.get('exemple');
      if (/^[a-z0-9-]+$/.test(id)) {
        const source = `exemple:${id}`;
        const deja = (await stock.listeDocs()).find((d) => d.source === source);
        if (deja) depart = deja;
        else {
          const r = await fetch(new URL(`../histoire/exemples/${id}.json`, import.meta.url));
          if (r.ok) { depart = normaliserDocument(await r.json()); depart.id = nouvelId('bd'); depart.source = source; message = `📥 L'exemple « ${depart.titre} » est ouvert : tu peux le changer comme tu veux.`; }
        }
      }
      params.delete('exemple');
      history.replaceState(null, '', `${location.pathname}?${params}`);
    }
  } catch (e) { console.warn('BD reçue illisible', e); }
  await migrerBD();
  if (!depart) {
    const docs = await stock.listeDocs();
    const derniere = livre?.lire ? livre.lire('derniere', null) : null;
    depart = docs.find((d) => d.id === derniere) || docs[0] || null;
  }
  if (depart) await ouvrirDoc(depart, { garder: true });
  else await ouvrirDoc(nouveauDocument({ titre: 'Ma première BD', modele: 4 }), { garder: true });
  choisirOutil('crayon');
  if (message) dire(message, 'bon');
  await chargerPatrons();
  relireTiroir();
  // Un livre envoie un patron tout prêt (…&patron=<id>) : le tiroir s'ouvre avec lui, prêt à poser
  if (params.get('patron')) {
    const pt = patrons.toutPret(params.get('patron')) || E.mesPatrons.find((x) => x.id === params.get('patron'));
    params.delete('patron');
    history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
    if (pt) ouvrirTiroir(pt.niveau, pt);
  }
  // Une BD envoyée par un lien #bd=… alors que l'atelier est déjà ouvert
  window.addEventListener('hashchange', async () => {
    const m = /[#&]bd=([^&]+)/.exec(location.hash);
    if (!m || !racine.isConnected) return;
    try {
      const d = await decoderDoc(m[1]);
      d.id = nouvelId('bd');
      await sauverMaintenant();
      await ouvrirDoc(d, { garder: true });
      dire(`📥 « ${d.titre} » est arrivée dans tes BD.`, 'bon');
    } catch (e) { console.warn('BD reçue illisible', e); }
  });

  return {
    get doc() { return E.doc; },
    get etat() { return E; },
    get page() { return E.page; },
    projets, choisirOutil, allerPage, ajouterPage, nouvelleBD, ouvrirMesBD, ouvrirDoc, annuler, refaire, fabriquer, appliquerModele,
    echangerCases, enleverCase, ordreLecture, voirCase, ouvrirGarder, ouvrirTiroir,
    async rechargerPersos() { E.persosCommuns = ((await stock.tout('persos')) || []); dessinerOptions(); }, get vueCase() { return caseVue()?.id || null; }, contenuCase: (id) => contenuCase(pageCourante(), casePar(id)),
    sauver: sauverMaintenant, exporterPNG, lancerImpression,
    choisir(id) { E.selection = id; E.selectionCase = null; dessinerSurcouche(); dessinerOptions(); },
    regler(o) { Object.assign(E, o); dessinerOptions(); },
    racine, feuille,
  };
}
