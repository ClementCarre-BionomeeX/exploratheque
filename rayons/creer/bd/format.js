// SPDX-License-Identifier: LGPL-3.0-or-later
// LE FORMAT D'UNE BD de L'Exploratheque (contrat partagé entre l'atelier de BD et les livres « Raconter une histoire »).
// Ce fichier ne change que par AJOUTS (jamais de champ renommé ou retiré).
//
// Un document BD est un objet JSON :
// {
//   format: 'exploratheque-bd', version: 1,
//   id: 'bd-…', titre: 'Le chat qui volait', auteur: 'Moi',
//   licence: 'CC BY-SA' (facultatif), source: 'exemple:<id>' (facultatif, d'où vient le document),
//   personnages: [ { id: 'p1', nom: 'Lila', tete: 'rond', …voir personnage.js… } ],   // les personnages fabriqués, réutilisables
//   pages: [ {
//     id: 'pg1', orientation: 'portrait' | 'paysage',          // feuille A4 : 210 × 297 mm ou 297 × 210 mm
//     cases: [ { id: 'c1', x, y, w, h } ],                      // en millimètres, depuis le coin en haut à gauche
//     elements: [ { id, type, x, y, w, h, … } ],                // dessinés dans l'ordre (le dernier est devant)
//     emplacements: [ { id, type, x, y, w, h, case, aide, … } ] // facultatif (ajouté le 22/12/2026, patrons) : les places
//                   « à remplir » laissées par un patron (« ici, un personnage qui parle »). Montrées seulement dans
//                   l'atelier : svgPage ne les dessine pas (ni PNG, ni impression). Absent quand il n'y en a pas.
//   } ]
// }
// Champs communs à tous les éléments : id, type, x, y, w, h (mm), rot (degrés, 0), miroir (false),
//   case (id de la case où l'élément est découpé, ou absent : pas découpé), calque ('fond' | 'dessin' | 'bulles').
// Types d'éléments :
//   fond        { decor: 'foret'|'mer'|'chateau'|'ville'|'espace'|'abysses'|'maison'|'ecole'|'montagne'|'ciel'|'nuit'
//                 ou 'couleur' avec couleur: '#…' }  — sans x/y/w/h, il remplit sa case
//   personnage  { persoId: 'p1' (dans doc.personnages) ou perso: { …fiche… }, expression: 'joyeux'|'triste'|'surpris'|'fache'|'peur'|'neutre' }
//   bulle       { forme: 'parole'|'pensee'|'cri'|'chuchote', texte, queue: { x, y } (pointe, mm) ou null, police (taille en mm, 6) }
//   recitatif   { texte, couleur ('#fff3b0'), police (mm) }       — l'encadré du narrateur
//   onomatopee  { texte: 'BOUM', couleur, style: 'boum'|'doux'|'dodo' }
//   trait       { outil: 'crayon'|'feutre'|'regle'|'gomme', couleur, epaisseur (mm), points: [[x, y], …] (mm, sur la page) }
//               (x, y, w, h = la boîte autour des points ; une gomme efface ce qui a été dessiné avant elle dans son calque)
//               decors: true (gomme seulement, facultatif, ajouté le 22/12/2026) : elle efface aussi le calque « fond » posé
//               avant elle (décors, images). Absent dans les BD d'avant : leurs gommes n'effacent pas les décors.
//   image       { src: 'data:…' ou 'idb:<clé>' (image importée gardée dans l'appareil), ajuster: 'contenir'|'remplir' }
//   autocollant { nom: 'etoile'|'coeur'|… (voir autocollants.js) }
//   badge       { licence: 'CC BY-SA', auteur: '…', svg: '<svg…>' (facultatif, dessin fourni par les livres du droit d'auteur),
//                 cle, version, annee, titre, url (facultatifs : voir rayons/creer/droits/badge.js) }
//
// Fonctions :
//   validerDocument(doc)             → liste des problèmes (vide = document parfait)
//   normaliserDocument(doc)          → copie propre (valeurs par défaut, ids, nombres bornés, éléments inconnus retirés)
//   nouveauDocument({ titre, auteur, orientation, modele })
//   casesModele(modele, orientation) → cases d'un modèle de planche ('1', '2', '3', '4', '6', 'bande3', 'bande4', 'grand-haut', 'gauffrier9')
//   svgPage(doc, { page, images, calques, prefixe, cadre }) → texte SVG d'une page (viewBox en mm ; cadre = ne montrer qu'un rectangle)
//   svgElement(doc, e, { page, images })  → texte SVG d'un seul élément (le <g data-id> de svgPage), pour le redessiner seul
//   dessinerPlanche(conteneur, doc, { page, cadre }) → dessine la page (lecture seule) dans le conteneur ; renvoie l'élément <svg>
//   encoderDoc(doc) / decoderDoc(texte) → texte compact pour une adresse (« z » + deflate base64url, ou « j » + JSON base64url)
//
// ADRESSES pour ouvrir un document dans l'atelier :
//   livre.html?l=creer/atelier-bd&exemple=<id>   charge rayons/creer/histoire/exemples/<id>.json  (adresseExemple(id))
//   livre.html?l=creer/atelier-bd#bd=<code>        document passé par un autre livre               (await adresseDocument(doc))
// L'atelier en fait une nouvelle BD dans « Mes BD » (sans écraser celles de l'enfant).

import { svgDecor, DECORS, LARGEUR_DECOR, HAUTEUR_DECOR } from './decors.js';
import { svgAutocollant, AUTOCOLLANTS } from './autocollants.js';
import { svgPersonnage, normaliserPerso, LARGEUR_PERSO, HAUTEUR_PERSO, CHOIX_PERSO } from './personnage.js';

export const FORMAT = 'exploratheque-bd';
export const VERSION = 1;
export const A4 = Object.freeze({ portrait: { l: 210, h: 297 }, paysage: { l: 297, h: 210 } });
export const TYPES = ['fond', 'personnage', 'bulle', 'recitatif', 'onomatopee', 'trait', 'image', 'autocollant', 'badge'];
export const CALQUES = ['fond', 'dessin', 'bulles'];
export const FORMES_BULLE = ['parole', 'pensee', 'cri', 'chuchote'];
export const OUTILS_TRAIT = ['crayon', 'feutre', 'regle', 'gomme'];
export const STYLES_ONOMATOPEE = ['boum', 'doux', 'dodo'];
export const TYPES_EMPLACEMENT = ['decor', 'personnage', 'texte', 'bruit', 'dessin'];
export const MARGE = 10;      // marge de la feuille (mm)
export const GOUTTIERE = 5;   // espace blanc entre deux cases (mm) : les grands l'appellent la « gouttière »
export const POLICE_BD = '"Baloo 2", "Comic Sans MS", "Trebuchet MS", sans-serif';

const CALQUE_PAR_TYPE = { fond: 'fond', image: 'fond', personnage: 'dessin', trait: 'dessin', autocollant: 'dessin', bulle: 'bulles', recitatif: 'bulles', onomatopee: 'bulles', badge: 'bulles' };
export const calqueParDefaut = (type) => CALQUE_PAR_TYPE[type] || 'dessin';

// ---------------------------------------------------------------- Modèles de planche
/** Les modèles de cases proposés (nom pour l'enfant + lignes : chaque ligne = liste de largeurs relatives) */
export const MODELES = {
  1: { nom: '1 grande case', lignes: [[1]] },
  2: { nom: '2 cases', lignes: [[1], [1]] },
  3: { nom: '3 cases', lignes: [[1], [1, 1]] },
  4: { nom: '4 cases', lignes: [[1, 1], [1, 1]] },
  6: { nom: '6 cases', lignes: [[1, 1], [1, 1], [1, 1]] },
  bande3: { nom: 'Bande de 3', lignes: [[1, 1, 1]], bande: true },
  bande4: { nom: 'Bande de 4', lignes: [[1, 1, 1, 1]], bande: true },
  'grand-haut': { nom: 'Grande case + 3', lignes: [[1], [1, 1, 1]], hauteurs: [3, 2] },
  gauffrier9: { nom: '9 cases', lignes: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
};

/** Les cases d'un modèle, placées sur une feuille A4 (ids c1, c2…) */
export function casesModele(modele, orientation = 'portrait') {
  const m = MODELES[modele] || MODELES[4];
  const { l, h } = A4[orientation] || A4.portrait;
  const largeur = l - 2 * MARGE;
  // Une « bande » (strip) occupe le tiers haut de la feuille, comme dans un journal.
  const hauteur = m.bande ? Math.round((h - 2 * MARGE) / (orientation === 'paysage' ? 2 : 3)) : h - 2 * MARGE;
  const poids = m.hauteurs || m.lignes.map(() => 1);
  const total = poids.reduce((a, b) => a + b, 0);
  const hUtile = hauteur - GOUTTIERE * (m.lignes.length - 1);
  const cases = [];
  let y = MARGE;
  m.lignes.forEach((ligne, i) => {
    const hl = hUtile * poids[i] / total;
    const somme = ligne.reduce((a, b) => a + b, 0);
    const lUtile = largeur - GOUTTIERE * (ligne.length - 1);
    let x = MARGE;
    for (const part of ligne) {
      const w = lUtile * part / somme;
      cases.push({ id: `c${cases.length + 1}`, x: arrondi(x), y: arrondi(y), w: arrondi(w), h: arrondi(hl) });
      x += w + GOUTTIERE;
    }
    y += hl + GOUTTIERE;
  });
  return cases;
}

const arrondi = (v) => Math.round(v * 10) / 10;
let compteurId = 0;
export const nouvelId = (prefixe = 'e') => `${prefixe}${Date.now().toString(36)}${(compteurId++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

export function nouvellePage(orientation = 'portrait', modele = 4) {
  return { id: nouvelId('pg'), orientation, cases: modele == null ? [] : casesModele(modele, orientation), elements: [] };
}

export function nouveauDocument({ titre = 'Ma BD', auteur = '', orientation = 'portrait', modele = 4 } = {}) {
  return { format: FORMAT, version: VERSION, id: nouvelId('bd'), titre, auteur, personnages: [], pages: [nouvellePage(orientation, modele)] };
}

// ---------------------------------------------------------------- Validation / normalisation
const estNombre = (v) => typeof v === 'number' && Number.isFinite(v);
const COULEUR = /^#[0-9a-f]{3}([0-9a-f]{3})?([0-9a-f]{2})?$/i;
const borne = (v, min, max, defaut) => (estNombre(v) ? Math.min(max, Math.max(min, v)) : defaut);
const texte = (v, max = 400) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Vérifie un document à la lettre. Renvoie la liste des problèmes trouvés (en français). */
export function validerDocument(doc) {
  const pb = [];
  if (!doc || typeof doc !== 'object') return ['ce n\'est pas un objet'];
  if (doc.format !== FORMAT) pb.push(`format doit valoir « ${FORMAT} »`);
  if (doc.version !== VERSION) pb.push(`version doit valoir ${VERSION}`);
  if (typeof doc.titre !== 'string') pb.push('titre manquant');
  if (!Array.isArray(doc.pages) || !doc.pages.length) pb.push('il faut au moins une page');
  const persos = new Set((doc.personnages || []).map((p) => p.id));
  if (doc.personnages !== undefined && !Array.isArray(doc.personnages)) pb.push('personnages doit être une liste');
  (doc.pages || []).forEach((p, i) => {
    const ici = `page ${i + 1}`;
    if (!A4[p.orientation]) pb.push(`${ici} : orientation « portrait » ou « paysage »`);
    const { l, h } = A4[p.orientation] || A4.portrait;
    const ids = new Set();
    for (const c of p.cases || []) {
      if (![c.x, c.y, c.w, c.h].every(estNombre)) pb.push(`${ici} : case ${c.id} sans x, y, w, h`);
      else if (c.x < 0 || c.y < 0 || c.x + c.w > l + 0.01 || c.y + c.h > h + 0.01 || c.w <= 0 || c.h <= 0) pb.push(`${ici} : case ${c.id} hors de la feuille`);
      if (!c.id || ids.has(c.id)) pb.push(`${ici} : case sans id ou id en double (${c.id})`);
      ids.add(c.id);
    }
    const idsCases = new Set((p.cases || []).map((c) => c.id));
    for (const e of p.elements || []) {
      const ce = `${ici} : élément ${e.id || '?'} (${e.type})`;
      if (!TYPES.includes(e.type)) { pb.push(`${ce} : type inconnu`); continue; }
      if (!e.id) pb.push(`${ce} : id manquant`);
      if (e.case != null && !idsCases.has(e.case)) pb.push(`${ce} : case « ${e.case} » introuvable`);
      if (e.calque != null && !CALQUES.includes(e.calque)) pb.push(`${ce} : calque inconnu`);
      if (e.type === 'fond') {
        if (e.decor !== 'couleur' && !DECORS[e.decor]) pb.push(`${ce} : décor inconnu « ${e.decor} »`);
        if (e.case == null && ![e.x, e.y, e.w, e.h].every(estNombre)) pb.push(`${ce} : un fond a besoin d'une case ou de x, y, w, h`);
        continue;
      }
      if (e.type === 'trait') {
        if (!Array.isArray(e.points) || e.points.length < 1 || !e.points.every((q) => Array.isArray(q) && estNombre(q[0]) && estNombre(q[1]))) pb.push(`${ce} : points invalides`);
        if (e.outil != null && !OUTILS_TRAIT.includes(e.outil)) pb.push(`${ce} : outil inconnu`);
        continue;
      }
      if (![e.x, e.y, e.w, e.h].every(estNombre)) pb.push(`${ce} : x, y, w, h manquants`);
      if (e.type === 'bulle') {
        if (e.forme != null && !FORMES_BULLE.includes(e.forme)) pb.push(`${ce} : forme de bulle inconnue`);
        if (typeof e.texte !== 'string') pb.push(`${ce} : texte manquant`);
        if (e.queue != null && !(estNombre(e.queue.x) && estNombre(e.queue.y))) pb.push(`${ce} : queue invalide`);
      }
      if ((e.type === 'recitatif' || e.type === 'onomatopee') && typeof e.texte !== 'string') pb.push(`${ce} : texte manquant`);
      if (e.type === 'personnage') {
        if (e.persoId != null && !persos.has(e.persoId)) pb.push(`${ce} : personnage « ${e.persoId} » introuvable`);
        if (e.persoId == null && (e.perso == null || typeof e.perso !== 'object')) pb.push(`${ce} : il faut persoId ou perso`);
        if (e.expression != null && !CHOIX_PERSO.expression.some((x) => x.id === e.expression)) pb.push(`${ce} : expression inconnue`);
      }
      if (e.type === 'autocollant' && !AUTOCOLLANTS[e.nom]) pb.push(`${ce} : autocollant inconnu « ${e.nom} »`);
      if (e.type === 'image' && !/^(data:image\/|idb:)/.test(e.src || '')) pb.push(`${ce} : image sans src (data: ou idb:)`);
      if (e.type === 'badge' && typeof e.licence !== 'string') pb.push(`${ce} : licence manquante`);
    }
  });
  return pb;
}

/** Copie propre d'un document (ne modifie pas l'original). Tolérant : répare ce qui peut l'être. */
export function normaliserDocument(entree) {
  const d = entree && typeof entree === 'object' ? entree : {};
  const doc = {
    format: FORMAT, version: VERSION,
    id: typeof d.id === 'string' && d.id ? d.id : nouvelId('bd'),
    titre: texte(d.titre, 120) || 'Ma BD',
    auteur: texte(d.auteur, 80),
    personnages: [],
    pages: [],
  };
  if (typeof d.licence === 'string') doc.licence = d.licence.slice(0, 40);
  if (typeof d.source === 'string') doc.source = d.source.slice(0, 120);
  if (estNombre(d.modifie)) doc.modifie = d.modifie;
  const idsPersos = new Set();
  for (const p of Array.isArray(d.personnages) ? d.personnages : []) {
    const n = normaliserPerso(p);
    n.id = typeof p.id === 'string' && p.id && !idsPersos.has(p.id) ? p.id : nouvelId('p');
    idsPersos.add(n.id);
    doc.personnages.push(n);
  }
  for (const p of Array.isArray(d.pages) ? d.pages : []) doc.pages.push(normaliserPage(p, idsPersos));
  if (!doc.pages.length) doc.pages.push(nouvellePage('portrait', 4));
  return doc;
}

function normaliserPage(p, idsPersos) {
  const orientation = A4[p?.orientation] ? p.orientation : 'portrait';
  const { l, h } = A4[orientation];
  const page = { id: typeof p?.id === 'string' && p.id ? p.id : nouvelId('pg'), orientation, cases: [], elements: [] };
  const vus = new Set();
  for (const c of Array.isArray(p?.cases) ? p.cases : []) {
    if (![c.x, c.y, c.w, c.h].every(estNombre)) continue;
    const x = borne(c.x, 0, l - 5, 0), y = borne(c.y, 0, h - 5, 0);
    const cas = { id: typeof c.id === 'string' && c.id && !vus.has(c.id) ? c.id : nouvelId('c'), x, y, w: borne(c.w, 5, l - x, 50), h: borne(c.h, 5, h - y, 50) };
    if (c.bord === false) cas.bord = false;
    vus.add(cas.id);
    page.cases.push(cas);
  }
  const vusE = new Set();
  for (const e of Array.isArray(p?.elements) ? p.elements : []) {
    const n = normaliserElement(e, l, h, vus, idsPersos);
    if (!n) continue;
    if (vusE.has(n.id)) n.id = nouvelId();
    vusE.add(n.id);
    page.elements.push(n);
  }
  const emp = [];
  for (const e of Array.isArray(p?.emplacements) ? p.emplacements : []) {
    if (!e || !TYPES_EMPLACEMENT.includes(e.type) || ![e.x, e.y, e.w, e.h].every(estNombre)) continue;
    const n = { id: typeof e.id === 'string' && e.id ? e.id : nouvelId('em'), type: e.type, x: e.x, y: e.y, w: Math.max(1, e.w), h: Math.max(1, e.h) };
    if (typeof e.case === 'string' && vus.has(e.case)) n.case = e.case;
    n.aide = texte(e.aide, 80);
    if (CHOIX_PERSO.expression.some((x) => x.id === e.humeur)) n.humeur = e.humeur;
    if (typeof e.element === 'string' && vusE.has(e.element)) n.element = e.element;
    emp.push(n);
  }
  if (emp.length) page.emplacements = emp;
  return page;
}

function normaliserElement(e, l, h, idsCases, idsPersos) {
  if (!e || !TYPES.includes(e.type)) return null;
  const n = { id: typeof e.id === 'string' && e.id ? e.id : nouvelId(), type: e.type };
  if (e.case != null && idsCases.has(e.case)) n.case = e.case;
  n.calque = CALQUES.includes(e.calque) ? e.calque : calqueParDefaut(e.type);
  if (e.type === 'trait') {
    const pts = (Array.isArray(e.points) ? e.points : []).filter((q) => Array.isArray(q) && estNombre(q[0]) && estNombre(q[1])).slice(0, 4000)
      .map(([x, y]) => [arrondi(borne(x, -50, l + 50, 0)), arrondi(borne(y, -50, h + 50, 0))]);
    if (!pts.length) return null;
    n.outil = OUTILS_TRAIT.includes(e.outil) ? e.outil : 'crayon';
    n.couleur = COULEUR.test(e.couleur || '') ? e.couleur : '#2b2620';
    n.epaisseur = borne(e.epaisseur, 0.2, 30, 1);
    n.points = pts;
    if (n.outil === 'gomme' && e.decors === true) n.decors = true;
    Object.assign(n, boiteTrait(pts));
    return n;
  }
  if (e.type === 'fond') {
    n.decor = e.decor === 'couleur' || DECORS[e.decor] ? e.decor : 'ciel';
    if (n.decor === 'couleur') n.couleur = COULEUR.test(e.couleur || '') ? e.couleur : '#ffffff';
    if ([e.x, e.y, e.w, e.h].every(estNombre)) Object.assign(n, { x: e.x, y: e.y, w: Math.max(1, e.w), h: Math.max(1, e.h) });
    else if (n.case == null) Object.assign(n, { x: 0, y: 0, w: l, h });
    return n;
  }
  n.x = borne(e.x, -l, 2 * l, MARGE); n.y = borne(e.y, -h, 2 * h, MARGE);
  n.w = borne(e.w, 2, 3 * l, 40); n.h = borne(e.h, 2, 3 * h, 40);
  if (estNombre(e.rot) && e.rot) n.rot = ((e.rot % 360) + 360) % 360;
  if (e.miroir) n.miroir = true;
  switch (e.type) {
    case 'personnage':
      if (typeof e.persoId === 'string' && idsPersos.has(e.persoId)) n.persoId = e.persoId;
      else n.perso = normaliserPerso(e.perso || {});
      if (CHOIX_PERSO.expression.some((x) => x.id === e.expression)) n.expression = e.expression;
      break;
    case 'bulle':
      n.forme = FORMES_BULLE.includes(e.forme) ? e.forme : 'parole';
      n.texte = texte(e.texte);
      n.queue = e.queue && estNombre(e.queue.x) && estNombre(e.queue.y) ? { x: e.queue.x, y: e.queue.y } : null;
      n.police = borne(e.police, 2, 30, 6);
      break;
    case 'recitatif':
      n.texte = texte(e.texte);
      n.couleur = COULEUR.test(e.couleur || '') ? e.couleur : '#fff3b0';
      n.police = borne(e.police, 2, 30, 5);
      break;
    case 'onomatopee':
      n.texte = texte(e.texte, 30) || 'BOUM';
      n.couleur = COULEUR.test(e.couleur || '') ? e.couleur : '#e8536a';
      n.style = STYLES_ONOMATOPEE.includes(e.style) ? e.style : 'boum';
      break;
    case 'image':
      if (!/^(data:image\/|idb:)/.test(e.src || '')) return null;
      n.src = e.src;
      n.ajuster = e.ajuster === 'remplir' ? 'remplir' : 'contenir';
      if (typeof e.nom === 'string') n.nom = e.nom.slice(0, 80);
      break;
    case 'autocollant':
      n.nom = AUTOCOLLANTS[e.nom] ? e.nom : 'etoile';
      break;
    case 'badge':
      n.licence = texte(e.licence, 40) || '©';
      n.auteur = texte(e.auteur, 80);
      if (typeof e.svg === 'string' && /^\s*<svg[\s>]/.test(e.svg) && !/<script|on\w+\s*=/i.test(e.svg)) n.svg = e.svg.slice(0, 20000);
      // champs du badge de rayons/creer/droits/badge.js, gardés tels quels
      for (const k of ['cle', 'version', 'titre', 'url']) if (typeof e[k] === 'string') n[k] = e[k].slice(0, 200);
      if (estNombre(e.annee)) n.annee = e.annee;
      break;
    default:
  }
  return n;
}

export function boiteTrait(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x: arrondi(x0), y: arrondi(y0), w: arrondi(Math.max(0.1, x1 - x0)), h: arrondi(Math.max(0.1, y1 - y0)) };
}

/** La boîte (x, y, w, h) d'un élément ; un fond sans boîte prend celle de sa case */
export function boiteElement(page, e) {
  if (e.type === 'fond' && !estNombre(e.w)) {
    const c = page.cases.find((k) => k.id === e.case);
    if (c) return { x: c.x, y: c.y, w: c.w, h: c.h };
    const { l, h } = A4[page.orientation] || A4.portrait;
    return { x: 0, y: 0, w: l, h };
  }
  if (e.type === 'trait') return { ...boiteTraitCache(e.points) };
  return { x: e.x, y: e.y, w: e.w, h: e.h };
}

/** La case qui contient un point (la plus petite) */
export function caseSous(page, x, y) {
  let best = null;
  for (const c of page.cases) if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h && (!best || c.w * c.h < best.w * best.h)) best = c;
  return best;
}

// ---------------------------------------------------------------- Dessin (SVG)
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (v) => (Math.round(v * 100) / 100).toString();

/** Coupe un texte en lignes qui tiennent dans une largeur (estimation de la largeur des lettres) */
export function couperTexte(t, largeur, taille) {
  const larg = (s) => [...s].reduce((a, c) => a + (/[A-ZÀ-ÖØ-Þ0-9MW]/.test(c) ? 0.66 : /[il.,'!:;|]/.test(c) ? 0.28 : c === ' ' ? 0.3 : 0.52), 0) * taille;
  const lignes = [];
  for (const para of String(t).split('\n')) {
    let ligne = '';
    for (const mot of para.split(/\s+/).filter(Boolean)) {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (larg(essai) <= largeur || !ligne) ligne = essai;
      else { lignes.push(ligne); ligne = mot; }
    }
    lignes.push(ligne);
  }
  return { lignes, largeurMax: Math.max(0, ...lignes.map(larg)) };
}

/** Texte centré qui rétrécit pour tenir dans la boîte */
function texteDans(t, cx, cy, w, h, taille, { ancre = 'middle', x0 = 0, couleur = '#2b2620', gras = 600 } = {}) {
  let p = taille, r;
  for (let k = 0; k < 24; k++) {
    r = couperTexte(t, w, p);
    if ((r.lignes.length * p * 1.12 <= h && r.largeurMax <= w * 1.02) || p < 1.6) break;
    p *= 0.9;
  }
  const hl = p * 1.12;
  const y0 = cy - (r.lignes.length * hl) / 2 + p * 0.82;
  const x = ancre === 'start' ? x0 : cx;
  return `<text x="${f(x)}" y="${f(y0)}" font-family='${POLICE_BD}' font-weight="${gras}" font-size="${f(p)}" fill="${couleur}" text-anchor="${ancre}">${r.lignes.map((li, i) => `<tspan x="${f(x)}" y="${f(y0 + i * hl)}">${esc(li)}</tspan>`).join('')}</text>`;
}

function dessinBulle(e) {
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2, rx = e.w / 2, ry = e.h / 2;
  const S = 'stroke="#2b2620" stroke-width="0.8" stroke-linejoin="round"';
  let forme = '', queue = '', queueDessus = '';
  const q = e.queue;
  const pointBord = (a, k = 1) => [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)];
  if (q && e.forme !== 'pensee') {
    const a = Math.atan2((q.y - cy) / ry, (q.x - cx) / rx);
    const ecart = e.forme === 'cri' ? 0.32 : 0.22;
    const [ax, ay] = pointBord(a - ecart, 0.85), [bx, by] = pointBord(a + ecart, 0.85);
    const d = e.forme === 'cri'
      ? `M${f(ax)} ${f(ay)} L${f((ax + q.x) / 2 + (by - ay) * 0.25)} ${f((ay + q.y) / 2 - (bx - ax) * 0.25)} L${f(q.x)} ${f(q.y)} L${f((bx + q.x) / 2)} ${f((by + q.y) / 2)} L${f(bx)} ${f(by)} Z`
      : `M${f(ax)} ${f(ay)} Q${f((ax + bx) / 2 * 0.6 + q.x * 0.4)} ${f((ay + by) / 2 * 0.6 + q.y * 0.4)} ${f(q.x)} ${f(q.y)} Q${f((ax + bx) / 2 * 0.4 + q.x * 0.6)} ${f((ay + by) / 2 * 0.4 + q.y * 0.6)} ${f(bx)} ${f(by)} Z`;
    queue = `<path d="${d}" fill="#fff" ${S}${e.forme === 'chuchote' ? ' stroke-dasharray="2 1.5"' : ''}/>`;
    queueDessus = `<path d="${d}" fill="#fff" stroke="none"/>`;
  }
  if (e.forme === 'pensee') {
    const n = Math.max(8, Math.round((rx + ry) / 4));
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI, am = (a0 + a1) / 2;
      const [x0, y0] = pointBord(a0, 0.9), [x1, y1] = pointBord(a1, 0.9), [xm, ym] = pointBord(am, 1.12);
      d += `${i ? '' : `M${f(x0)} ${f(y0)}`} Q${f(xm)} ${f(ym)} ${f(x1)} ${f(y1)}`;
    }
    forme = `<path d="${d} Z" fill="#fff" ${S}/>`;
    if (q) {
      const a = Math.atan2((q.y - cy) / ry, (q.x - cx) / rx);
      const [bx, by] = pointBord(a, 1.05);
      const r0 = Math.max(1.2, Math.min(rx, ry) * 0.14);
      queue = [0.25, 0.6, 1].map((t, i) => `<circle cx="${f(bx + (q.x - bx) * t)}" cy="${f(by + (q.y - by) * t)}" r="${f(r0 * (1 - i * 0.3))}" fill="#fff" ${S}/>`).join('');
    }
  } else if (e.forme === 'cri') {
    const n = Math.max(12, Math.round((rx + ry) / 3));
    const pts = [];
    for (let i = 0; i < 2 * n; i++) { const a = (i / (2 * n)) * 2 * Math.PI; pts.push(pointBord(a, i % 2 ? 0.86 : 1.08)); }
    forme = `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="#fff" stroke="#2b2620" stroke-width="1" stroke-linejoin="round"/>`;
  } else {
    forme = `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" ${S}${e.forme === 'chuchote' ? ' stroke-dasharray="2 1.5"' : ''}/>`;
  }
  const marge = e.forme === 'cri' ? 0.62 : 0.72;
  const txt = texteDans(e.texte || '…', cx, cy, e.w * marge, e.h * marge, e.police || 6, { gras: e.forme === 'cri' ? 800 : 600, couleur: e.forme === 'chuchote' ? '#5a5048' : '#2b2620' });
  return (e.forme === 'pensee' ? forme + queue : queue + forme + queueDessus) + txt;
}

function dessinOnomatopee(e) {
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  const t = e.texte || 'BOUM';
  const taille = Math.min(e.h * 0.8, (e.w / Math.max(1, [...t].length)) * 1.6);
  const fond = e.style === 'boum'
    ? (() => { const n = 14, pts = []; for (let i = 0; i < 2 * n; i++) { const a = (i / (2 * n)) * 2 * Math.PI; const k = i % 2 ? 0.62 : 1; pts.push(`${f(cx + (e.w / 2) * k * Math.cos(a))},${f(cy + (e.h / 2) * k * Math.sin(a))}`); } return `<polygon points="${pts.join(' ')}" fill="#ffe27a" stroke="#2b2620" stroke-width="0.6" opacity=".95"/>`; })()
    : '';
  const contour = e.style === 'doux' ? '#ffffff' : '#2b2620';
  const inclinaison = e.style === 'dodo' ? -8 : 0;
  const tx = `<text x="${f(cx)}" y="${f(cy + taille * 0.34)}" font-family='${POLICE_BD}' font-weight="800" font-size="${f(taille)}" text-anchor="middle" fill="${e.couleur}" stroke="${contour}" stroke-width="${f(Math.max(0.5, taille * 0.08))}" paint-order="stroke" stroke-linejoin="round"${inclinaison ? ` transform="rotate(${inclinaison} ${f(cx)} ${f(cy)})"` : ''}${e.style === 'doux' ? ' font-style="italic"' : ''}>${esc(t)}</text>`;
  return fond + tx;
}

function dessinBadge(e) {
  if (e.svg) return `<image x="${f(e.x)}" y="${f(e.y)}" width="${f(e.w)}" height="${f(e.h)}" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(e.svg)}"/>`;
  const r = Math.min(e.w, e.h) * 0.12;
  const symbole = /^CC/i.test(e.licence) ? 'cc' : /domaine|CC0/i.test(e.licence) ? '0' : '©';
  const d = Math.min(e.h * 0.8, e.w * 0.3);
  return `<rect x="${f(e.x)}" y="${f(e.y)}" width="${f(e.w)}" height="${f(e.h)}" rx="${f(r)}" fill="#fff" stroke="#2b2620" stroke-width="0.6"/>
<circle cx="${f(e.x + e.h / 2)}" cy="${f(e.y + e.h / 2)}" r="${f(d / 2)}" fill="#2b2620"/>
<text x="${f(e.x + e.h / 2)}" y="${f(e.y + e.h / 2 + d * 0.18)}" font-family='${POLICE_BD}' font-weight="800" font-size="${f(d * 0.5)}" text-anchor="middle" fill="#fff">${symbole}</text>
${texteDans(`${e.licence}${e.auteur ? `\npar ${e.auteur}` : ''}`, e.x + e.h + (e.w - e.h) / 2, e.y + e.h / 2, e.w - e.h - 2, e.h * 0.85, e.h * 0.3, { gras: 700 })}`;
}

// Le tracé d'un trait, gardé en cache : les tableaux de points ne sont jamais modifiés sur place
// (déplacer ou agrandir un trait lui donne un nouveau tableau), donc le tableau sert de clé.
const tracesEnCache = new WeakMap();
function cheminTrait(pts) {
  const deja = tracesEnCache.get(pts);
  if (deja) return deja;
  let d;
  if (pts.length === 1) d = `M${f(pts[0][0])} ${f(pts[0][1])} l0.01 0`;
  else {
    const morceaux = [`M${f(pts[0][0])} ${f(pts[0][1])}`];
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [x2, y2] = pts[i + 1];
      morceaux.push(`Q${f(x)} ${f(y)} ${f((x + x2) / 2)} ${f((y + y2) / 2)}`);
    }
    const z = pts[pts.length - 1];
    morceaux.push(`L${f(z[0])} ${f(z[1])}`);
    d = morceaux.join(' ');
  }
  tracesEnCache.set(pts, d);
  return d;
}
const boitesEnCache = new WeakMap();
/** La boîte d'un trait (en cache, même clé que le tracé) */
function boiteTraitCache(pts) {
  let b = boitesEnCache.get(pts);
  if (!b) { b = boiteTrait(pts); boitesEnCache.set(pts, b); }
  return b;
}
const attributsTrait = (e) => (e.outil === 'feutre'
  ? `stroke="${e.couleur}" stroke-width="${f(e.epaisseur)}" stroke-opacity=".85"`
  : `stroke="${e.couleur}" stroke-width="${f(e.epaisseur)}"`);

/** Un élément (hors traits, dessinés à part à cause de la gomme) */
function dessinElement(doc, page, e, opts) {
  const b = boiteElement(page, e);
  let corps = '';
  switch (e.type) {
    case 'fond':
      corps = e.decor === 'couleur'
        ? `<rect x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" fill="${e.couleur}"/>`
        : `<svg x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" viewBox="0 0 ${LARGEUR_DECOR} ${HAUTEUR_DECOR}" preserveAspectRatio="xMidYMid slice">${svgDecor(e.decor)}</svg>`;
      break;
    case 'personnage': {
      const fiche = (e.persoId && (doc.personnages || []).find((p) => p.id === e.persoId)) || e.perso || {};
      corps = `<svg x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" viewBox="-6 -8 ${LARGEUR_PERSO + 12} ${HAUTEUR_PERSO + 10}" preserveAspectRatio="xMidYMax meet" overflow="visible">${svgPersonnage(fiche, { expression: e.expression })}</svg>`;
      break;
    }
    case 'autocollant':
      corps = `<svg x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" viewBox="-4 -8 108 112" preserveAspectRatio="xMidYMid meet" overflow="visible">${svgAutocollant(e.nom)}</svg>`;
      break;
    case 'image': {
      const src = e.src.startsWith('idb:') ? resoudreImage(opts.images, e.src) : e.src;
      corps = src
        ? `<image x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" href="${esc(src)}" preserveAspectRatio="${e.ajuster === 'remplir' ? 'xMidYMid slice' : 'xMidYMid meet'}"/>`
        : `<rect x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" fill="#eee" stroke="#aaa" stroke-dasharray="2 2"/><text x="${f(b.x + b.w / 2)}" y="${f(b.y + b.h / 2)}" font-size="5" text-anchor="middle" fill="#888">image</text>`;
      if (e.ajuster === 'remplir') corps = `<svg x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" viewBox="${f(b.x)} ${f(b.y)} ${f(b.w)} ${f(b.h)}">${corps}</svg>`;
      break;
    }
    case 'bulle': corps = dessinBulle(e); break;
    case 'recitatif':
      corps = `<rect x="${f(e.x)}" y="${f(e.y)}" width="${f(e.w)}" height="${f(e.h)}" fill="${e.couleur || '#fff3b0'}" stroke="#2b2620" stroke-width="0.7"/>${texteDans(e.texte || '…', e.x + e.w / 2, e.y + e.h / 2, e.w - 4, e.h - 2.5, e.police || 5, { ancre: 'start', x0: e.x + 2, gras: 600 })}`;
      break;
    case 'onomatopee': corps = dessinOnomatopee(e); break;
    case 'badge': corps = dessinBadge(e); break;
    default: return '';
  }
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const tr = [];
  if (e.rot) tr.push(`rotate(${f(e.rot)} ${f(cx)} ${f(cy)})`);
  if (e.miroir) tr.push(`translate(${f(2 * cx)} 0) scale(-1 1)`);
  return `<g data-id="${esc(e.id)}" data-type="${e.type}"${tr.length ? ` transform="${tr.join(' ')}"` : ''}>${corps}</g>`;
}

function resoudreImage(images, src) {
  if (!images) return null;
  const cle = src.slice(4);
  return typeof images === 'function' ? images(cle) : images instanceof Map ? images.get(cle) : images[cle];
}

const estGomme = (e) => e.type === 'trait' && e.outil === 'gomme';
/** Le dessin d'un seul élément (trait compris), tel qu'il est dans la page, sans sa découpe ni son masque */
function dessinUn(doc, page, e, opts) {
  if (estGomme(e)) return `<g data-id="${esc(e.id)}" data-type="trait" data-gomme="1"><path d="${cheminTrait(e.points)}" fill="none" stroke="transparent" stroke-width="${f(e.epaisseur)}" stroke-linecap="round"/></g>`;
  if (e.type === 'trait') return `<g data-id="${esc(e.id)}" data-type="trait"><path d="${cheminTrait(e.points)}" fill="none" ${attributsTrait(e)} stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return dessinElement(doc, page, e, opts);
}
/** Le texte SVG d'un seul élément de la page (le <g data-id> que svgPage dessine) : pour le redessiner seul */
export function svgElement(doc, e, { page = 0, images = null } = {}) {
  const pg = doc.pages[page] || doc.pages[0];
  return dessinUn(doc, pg, e, { images });
}
/** La zone qu'un élément peut couvrir (boîte, épaisseur, rotation, débordements), en mm : sert à borner les masques */
function zoneElement(page, e) {
  const b = boiteElement(page, e);
  let x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
  if (e.rot) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(b.w, b.h) / 2; x0 = cx - r; x1 = cx + r; y0 = cy - r; y1 = cy + r; }
  if (e.queue && estNombre(e.queue.x) && estNombre(e.queue.y)) { x0 = Math.min(x0, e.queue.x); y0 = Math.min(y0, e.queue.y); x1 = Math.max(x1, e.queue.x); y1 = Math.max(y1, e.queue.y); }
  const m = 2 + (e.type === 'trait' ? e.epaisseur : 0.3 * Math.max(b.w, b.h));
  return { x: x0 - m, y: y0 - m, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m };
}
const croise = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const unir = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };

let compteurRendu = 0;
/**
 * Le texte SVG d'une page.
 * options : page (numéro, 0), images (Map/objet/fonction clé → URL pour les « idb: »), calques ({ fond: true, dessin: true, bulles: true }),
 *           prefixe (pour les ids internes), largeur/hauteur (attributs du <svg>), classe,
 *           cadre ({ x, y, w, h } en mm : ne montrer que ce rectangle, comme une caméra qui zoome).
 */
export function svgPage(doc, { page = 0, images = null, calques = null, prefixe = null, largeur = null, hauteur = null, classe = 'planche-bd', cadre = null } = {}) {
  const pg = doc.pages[page] || doc.pages[0];
  const { l, h } = A4[pg.orientation] || A4.portrait;
  const pre = prefixe || `bd${(compteurRendu++).toString(36)}`;
  const vis = { fond: true, dessin: true, bulles: true, ...(calques || {}) };
  const opts = { images };
  const defs = pg.cases.map((c) => `<clipPath id="${pre}-${esc(c.id)}"><rect x="${f(c.x)}" y="${f(c.y)}" width="${f(c.w)}" height="${f(c.h)}"/></clipPath>`);
  
  const parCalque = { fond: [], dessin: [], bulles: [] };
  for (const e of pg.elements) (parCalque[e.calque] || parCalque[calqueParDefaut(e.type)]).push(e);

  // Les traits et la gomme : une gomme cache (masque) ce qui a été dessiné avant elle dans le même calque.
  // Chaque élément touché reçoit un masque borné à sa boîte, fait des seules gommes qui le recouvrent
  // (au lieu d'un masque pleine page par coup de gomme, imbriqué dans les précédents : bien plus léger à peindre).
  const masques = new Map(); // gommes touchées → { id, zone }
  const gommesVues = new Map(); // gomme → id de son tracé dans <defs>
  const traceGomme = (g) => {
    if (!gommesVues.has(g)) {
      const id = `${pre}-t${gommesVues.size}`;
      gommesVues.set(g, id);
      defs.push(`<path id="${id}" d="${cheminTrait(g.points)}" fill="none" stroke="#000" stroke-width="${f(g.epaisseur)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    return gommesVues.get(g);
  };
  const envelopper = (e, s, gommes) => {
    const coupe = e.case && pg.cases.some((c) => c.id === e.case) ? ` clip-path="url(#${pre}-${esc(e.case)})"` : '';
    const zone = zoneElement(pg, e);
    const touche = gommes.filter((g) => croise(zone, zoneElement(pg, g)));
    let masque = '';
    if (touche.length) {
      const cle = touche.map(traceGomme).join(' ');
      let m = masques.get(cle);
      if (!m) { m = { id: `${pre}-g${masques.size}`, zone, gommes: cle }; masques.set(cle, m); } else m.zone = unir(m.zone, zone);
      masque = ` mask="url(#${m.id})"`;
    }
    return coupe || masque ? `<g data-pour="${esc(e.id)}"${coupe}${masque}>${s}</g>` : s;
  };
  // Les gommes qui touchent un élément : celles de son calque posées après lui, et pour le calque « fond »,
  // les gommes « decors » du calque dessin posées après lui (si ce calque est visible)
  const rang = new Map(pg.elements.map((e, i) => [e, i]));
  const gommes = pg.elements.filter(estGomme);
  const calqueDe = (e) => (CALQUES.includes(e.calque) ? e.calque : calqueParDefaut(e.type));
  const gommesSur = (e) => gommes.filter((g) => rang.get(g) > rang.get(e)
    && (calqueDe(g) === calqueDe(e) || (calqueDe(e) === 'fond' && g.decors && vis[calqueDe(g)])));
  const rendreCalque = (liste) => {
    let acc = '';
    for (const e of liste) {
      const s = dessinUn(doc, pg, e, opts);
      if (!s) continue;
      acc += estGomme(e) ? s : envelopper(e, s, gommesSur(e));
    }
    return acc;
  };
  const fondsCases = pg.cases.map((c) => `<rect data-fond-case="${esc(c.id)}" x="${f(c.x)}" y="${f(c.y)}" width="${f(c.w)}" height="${f(c.h)}" fill="#fff"/>`).join('');
  const bords = pg.cases.filter((c) => c.bord !== false).map((c) => `<rect data-case="${esc(c.id)}" x="${f(c.x)}" y="${f(c.y)}" width="${f(c.w)}" height="${f(c.h)}" fill="none" stroke="#2b2620" stroke-width="0.9"/>`).join('');
  const corps = [
    `<rect width="${l}" height="${h}" fill="#fff"/>`, fondsCases,
    `<g class="calque-fond"${vis.fond ? '' : ' display="none"'}>${rendreCalque(parCalque.fond)}</g>`,
    `<g class="calque-dessin"${vis.dessin ? '' : ' display="none"'}>${rendreCalque(parCalque.dessin)}</g>`,
    `<g class="cases">${bords}</g>`,
    `<g class="calque-bulles"${vis.bulles ? '' : ' display="none"'}>${rendreCalque(parCalque.bulles)}</g>`,
  ].join('');
  for (const m of masques.values()) {
    const z = m.zone;
    defs.push(`<mask id="${m.id}" maskUnits="userSpaceOnUse" x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}"><rect x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}" fill="#fff"/>${m.gommes.split(' ').map((id) => `<use href="#${id}"/>`).join('')}</mask>`);
  }
  const taille = `${largeur ? ` width="${largeur}"` : ''}${hauteur ? ` height="${hauteur}"` : ''}`;
  const vue = cadre && [cadre.x, cadre.y, cadre.w, cadre.h].every(estNombre) ? `${f(cadre.x)} ${f(cadre.y)} ${f(cadre.w)} ${f(cadre.h)}` : `0 0 ${l} ${h}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${classe}" viewBox="${vue}"${taille} data-orientation="${pg.orientation}" role="img" aria-label="${esc(doc.titre || 'BD')} — page ${page + 1}"><defs>${defs.join('')}</defs>${corps}</svg>`;
}

/** Dessine une page d'une BD (lecture seule) dans un conteneur ; renvoie l'élément <svg>. */
export function dessinerPlanche(conteneur, doc, options = {}) {
  const propre = normaliserDocument(doc);
  conteneur.innerHTML = svgPage(propre, options);
  return conteneur.querySelector('svg');
}

// ---------------------------------------------------------------- Adresses
const versBase64url = (octets) => { let s = ''; for (let i = 0; i < octets.length; i += 0x8000) s += String.fromCharCode(...octets.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const depuisBase64url = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; };
async function fluxVersOctets(flux) { return new Uint8Array(await new Response(flux).arrayBuffer()); }

/** Document → texte compact pour une adresse (#bd=…) */
export async function encoderDoc(doc) {
  const octets = new TextEncoder().encode(JSON.stringify(doc));
  if (typeof CompressionStream === 'function') {
    try { return `z${versBase64url(await fluxVersOctets(new Blob([octets]).stream().pipeThrough(new CompressionStream('deflate-raw'))))}`; } catch { /* sans compression */ }
  }
  return `j${versBase64url(octets)}`;
}
/** Texte compact → document normalisé (lève une erreur si illisible) */
export async function decoderDoc(code) {
  const t = decodeURIComponent(String(code || '')).trim();
  let octets = depuisBase64url(t.slice(1));
  if (t[0] === 'z') octets = await fluxVersOctets(new Blob([octets]).stream().pipeThrough(new DecompressionStream('deflate-raw')));
  else if (t[0] !== 'j') throw new Error('code BD inconnu');
  return normaliserDocument(JSON.parse(new TextDecoder().decode(octets)));
}
/** Adresse (relative à la racine du site) qui ouvre un exemple de rayons/creer/histoire/exemples/<id>.json dans l'atelier */
export const adresseExemple = (id) => `livre.html?l=creer/atelier-bd&exemple=${encodeURIComponent(id)}`;
/** Adresse qui ouvre ce document dans l'atelier (comme nouvelle BD) */
export async function adresseDocument(doc) { return `livre.html?l=creer/atelier-bd#bd=${await encoderDoc(doc)}`; }
