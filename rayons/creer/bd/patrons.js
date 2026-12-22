// SPDX-License-Identifier: LGPL-3.0-or-later
// Les PATRONS de l'atelier BD (conception : rayons/creer/CONCEPTION-PATRONS-BD.md).
// Un patron garde une case, une bande (cases voisines), une page ou une histoire (des pages), avec ce que l'enfant a
// choisi de garder ; ce qui n'est pas gardé devient un EMPLACEMENT à remplir (« ici, un personnage qui parle »).
// Ce module ne touche pas l'écran : il fabrique des patrons depuis une BD, et pose un patron dans une BD.
//
// Un patron (gardé dans le magasin IndexedDB « patrons » du joueur, voir stockage.js) :
// { format: 'exploratheque-bd-patron', version: 1, id, nom, niveau: 'case'|'bande'|'page'|'histoire', cree, modifie,
//   verrou?, garde: { forme, decors, personnages, bulles: 'vides'|'texte'|'non', dessins },
//   case?:     { w, h, bord?, elements: [...], emplacements: [...] }   (mm, depuis le coin de la case)
//   bande?:    { w, h, cases: [ { x, y, w, h, case: {…patron de case…} } ] }   (mm, depuis le coin de la bande)
//   page?:     { orientation, cases: [ { x, y, w, h, case: {…} } ] }          (mm, sur la page)
//   histoire?: { pages: [ {…comme page…} ] } }
// Dans un patron de case, un élément « case: '@' » est découpé dans sa case ; un décor sans boîte remplit la case.
// Un personnage gardé emporte sa fiche (perso) pour marcher dans une autre BD.
import { A4, MARGE, GOUTTIERE, boiteElement, boiteTrait, caseSous, casesModele, nouvelId, svgPage, couperTexte } from './format.js';

export const FORMAT_PATRON = 'exploratheque-bd-patron';
export const NIVEAUX = [
  { id: 'case', icone: '▢', nom: 'Case' },
  { id: 'bande', icone: '▭▭', nom: 'Bande' },
  { id: 'page', icone: '📄', nom: 'Page' },
  { id: 'histoire', icone: '📚', nom: 'Histoire' },
];
export const GARDE_DEFAUT = Object.freeze({ forme: true, decors: true, personnages: false, bulles: 'vides', dessins: false });
export const EMPLACEMENTS = {
  decor: { icone: '🏞️', aide: 'ici, le décor' },
  personnage: { icone: '🧑', aide: 'ici, un personnage' },
  texte: { icone: '💬', aide: 'ici, ce qu\'il dit' },
  bruit: { icone: '💥', aide: 'ici, un bruit' },
  dessin: { icone: '✏️', aide: 'ici, ton dessin' },
};
const copie = (o) => JSON.parse(JSON.stringify(o));
const PROPORTIONS = new Set(['personnage', 'autocollant', 'badge', 'onomatopee', 'bruit']); // gardent leurs proportions

// ---------------------------------------------------------------- Les cases : ordre de lecture, contenu, transport
/** Les rangées de cases (de haut en bas), chacune de gauche à droite */
export function rangees(pg) {
  const r = [];
  for (const c of [...pg.cases].sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2))) {
    const x = r.find((q) => Math.abs((q.y + q.h / 2) - (c.y + c.h / 2)) < Math.min(q.h, c.h) / 2);
    if (x) x.cases.push(c); else r.push({ y: c.y, h: c.h, cases: [c] });
  }
  return r.map((q) => q.cases.sort((a, b) => a.x - b.x));
}
/** Les cases dans l'ordre de lecture */
export const ordreLecture = (pg) => rangees(pg).flat();
/** Ce qu'une case contient : ce qui y est découpé, et ce dont le centre y tombe ; pas un objet bien plus grand que la case */
export function contenuCase(pg, k) {
  return pg.elements.filter((e) => {
    if (e.case && pg.cases.some((c) => c.id === e.case)) return e.case === k.id;
    if (e.type === 'fond') return false;
    const b = boiteElement(pg, e);
    if (b.w > k.w * 1.5 || b.h > k.h * 1.5) return false;
    return caseSous(pg, b.x + b.w / 2, b.y + b.h / 2) === k;
  });
}
/** Les emplacements d'une case */
export const emplacementsCase = (pg, k) => (pg.emplacements || []).filter((s) => (s.case ? s.case === k.id : caseSous(pg, s.x + s.w / 2, s.y + s.h / 2) === k));
/** Emmène un élément (ou un emplacement) d'un rectangle à un autre, mis à l'échelle : bulles, récitatifs, images et
 *  emplacements de texte s'étirent ; héros, autocollants, bruits, badges gardent leurs proportions */
export function transporter(e, de, vers) {
  if (e.type === 'fond' && e.w == null) return; // il remplit sa case : il la suit tout seul
  const sx = vers.w / de.w, sy = vers.h / de.h;
  const tx = (x) => vers.x + (x - de.x) * sx, ty = (y) => vers.y + (y - de.y) * sy;
  if (e.type === 'trait') { e.points = e.points.map(([x, y]) => [tx(x), ty(y)]); Object.assign(e, boiteTrait(e.points)); return; }
  const cx = tx(e.x + e.w / 2), cy = ty(e.y + e.h / 2);
  const garde = PROPORTIONS.has(e.type);
  const sw = garde ? Math.min(sx, sy) : sx, sh = garde ? Math.min(sx, sy) : sy;
  e.w *= sw; e.h *= sh; e.x = cx - e.w / 2; e.y = cy - e.h / 2;
  if (e.queue) e.queue = { x: tx(e.queue.x), y: ty(e.queue.y) };
}
const boite = (c) => ({ x: c.x, y: c.y, w: c.w, h: c.h });
const unir = (l) => { const x = Math.min(...l.map((c) => c.x)), y = Math.min(...l.map((c) => c.y)); return { x, y, w: Math.max(...l.map((c) => c.x + c.w)) - x, h: Math.max(...l.map((c) => c.y + c.h)) - y }; };

// ---------------------------------------------------------------- Garder
/** Le patron d'une case (mm depuis le coin de la case) */
export function garderCase(doc, pg, k, garde = GARDE_DEFAUT) {
  const de = boite(k), vers = { x: 0, y: 0, w: k.w, h: k.h };
  const elements = [], emplacements = [];
  const place = (type, b, extra = {}) => emplacements.push({ type, x: b.x, y: b.y, w: b.w, h: b.h, aide: EMPLACEMENTS[type].aide, ...extra });
  const contenu = contenuCase(pg, k);
  const bulles = contenu.filter((e) => e.type === 'bulle' && e.queue);
  const anciens = emplacementsCase(pg, k);
  const indexDe = new Map(); // id d'un élément de la BD → sa place dans le patron
  let decorVide = false;
  for (const e of contenu) {
    const avant = elements.length;
    const x = copie(e);
    delete x.id;
    if (e.case === k.id) x.case = '@'; else delete x.case;
    const b = boiteElement(pg, e);
    switch (e.type) {
      case 'fond': case 'image':
        if (garde.decors) elements.push(x); else decorVide = true;
        break;
      case 'personnage':
        if (garde.personnages) {
          x.perso = copie((e.persoId && (doc.personnages || []).find((p) => p.id === e.persoId)) || e.perso || {});
          delete x.persoId;
          elements.push(x);
        } else {
          const parle = bulles.some((q) => q.queue.x >= b.x - 2 && q.queue.x <= b.x + b.w + 2 && q.queue.y >= b.y - 2 && q.queue.y <= b.y + b.h + 2);
          place('personnage', b, { aide: parle ? 'ici, un personnage qui parle' : 'ici, un personnage', ...(e.expression ? { humeur: e.expression } : {}) });
        }
        break;
      case 'bulle': case 'recitatif':
        if (garde.bulles === 'non') break;
        if (garde.bulles === 'vides') {
          x.texte = '';
          elements.push(x);
          if (!anciens.some((q) => q.element === e.id)) place('texte', b, { aide: e.type === 'recitatif' ? 'ici, le narrateur' : 'ici, ce qu\'il dit', ref: elements.length - 1 });
        } else elements.push(x);
        break;
      case 'onomatopee':
        if (garde.dessins) elements.push(x); else if (garde.bulles !== 'non') place('bruit', b);
        break;
      case 'trait': case 'autocollant':
        if (garde.dessins) elements.push(x);
        break;
      default: // le badge de licence reste dans sa BD
    }
    if (elements.length > avant) indexDe.set(e.id, avant);
  }
  if (decorVide && !anciens.some((q) => q.type === 'decor')) place('decor', de);
  // les emplacements encore vides de la case (elle venait peut-être d'un patron) sont gardés aussi
  for (const s of anciens) {
    const y = copie(s); delete y.id; delete y.case; delete y.element;
    if (s.element) { if (!indexDe.has(s.element)) continue; y.ref = indexDe.get(s.element); }
    emplacements.push(y);
  }
  for (const e of [...elements, ...emplacements]) transporter(e, de, vers);
  return { w: k.w, h: k.h, ...(k.bord === false ? { bord: false } : {}), elements, emplacements };
}
/** Les cases d'une bande, à partir de la case k (n cases dans l'ordre de lecture) */
export function casesBande(pg, k, n) {
  const ordre = ordreLecture(pg);
  let i = Math.max(0, ordre.findIndex((c) => c.id === k.id));
  n = Math.max(1, Math.min(n, ordre.length));
  if (i + n > ordre.length) i = ordre.length - n;
  return ordre.slice(i, i + n);
}
export function garderBande(doc, pg, cases, garde) {
  const B = unir(cases);
  return { w: B.w, h: B.h, cases: cases.map((c) => ({ x: c.x - B.x, y: c.y - B.y, w: c.w, h: c.h, case: garderCase(doc, pg, c, garde) })) };
}
export function garderPage(doc, pg, garde) {
  return { orientation: pg.orientation, cases: ordreLecture(pg).map((c) => ({ ...boite(c), case: garderCase(doc, pg, c, garde) })) };
}
/** Un patron tout neuf (niveau : case → k ; bande → k et n ; page ; histoire → les pages de 0 à n - 1) */
export function fabriquerPatron(doc, page, { niveau, k = null, n = 2, garde = GARDE_DEFAUT, nom = '' }) {
  const pg = doc.pages[page];
  const g = { ...GARDE_DEFAUT, ...garde };
  if (niveau !== 'case') g.forme = true; // une bande, une page, une histoire gardent toujours leurs cases
  const p = { format: FORMAT_PATRON, version: 1, id: nouvelId('pt'), nom: String(nom || '').trim().slice(0, 60) || 'Mon patron', niveau, cree: Date.now(), garde: g };
  if (niveau === 'case') p.case = garderCase(doc, pg, k, g);
  else if (niveau === 'bande') p.bande = garderBande(doc, pg, casesBande(pg, k, n), g);
  else if (niveau === 'page') p.page = garderPage(doc, pg, g);
  else p.histoire = { pages: doc.pages.slice(0, Math.max(1, n)).map((q) => garderPage(doc, q, g)) };
  return p;
}

// ---------------------------------------------------------------- Poser
/** Vide une case (son contenu et ses emplacements) */
function viderCase(pg, k) {
  const partis = new Set(contenuCase(pg, k));
  pg.elements = pg.elements.filter((e) => !partis.has(e));
  if (pg.emplacements) {
    const restent = pg.emplacements.filter((s) => !emplacementsCase(pg, k).includes(s));
    if (restent.length) pg.emplacements = restent; else delete pg.emplacements;
  }
}
/** Pose un patron de case dans la case k (son contenu d'avant part : ↶ le remet) */
export function poserCase(doc, pg, k, pc, { forme = false } = {}) {
  viderCase(pg, k);
  if (forme && pc.bord === false) k.bord = false;
  const de = { x: 0, y: 0, w: pc.w, h: pc.h }, vers = boite(k);
  const ids = [];
  for (const e of pc.elements || []) {
    const x = copie(e);
    x.id = nouvelId();
    if (x.case === '@') x.case = k.id; else delete x.case;
    if (x.type === 'personnage' && x.perso) {
      const fiche = x.perso;
      if (fiche.id) {
        if (!(doc.personnages || []).some((q) => q.id === fiche.id)) (doc.personnages = doc.personnages || []).push(copie(fiche));
        x.persoId = fiche.id; delete x.perso;
      }
    }
    transporter(x, de, vers);
    pg.elements.push(x);
    ids.push(x.id);
  }
  for (const s of pc.emplacements || []) {
    const y = copie(s);
    y.id = nouvelId('em'); y.case = k.id;
    if (Number.isInteger(y.ref) && ids[y.ref]) y.element = ids[y.ref];
    delete y.ref;
    transporter(y, de, vers);
    (pg.emplacements = pg.emplacements || []).push(y);
  }
}
/** Pose un patron de case là où l'on a touché, hors des cases : une case de sa taille y naît */
export function poserCaseIci(doc, pg, p, pc) {
  const { l, h } = A4[pg.orientation];
  const w = Math.min(pc.w, l), hh = Math.min(pc.h, h);
  const k = { id: nouvelId('c'), x: Math.max(0, Math.min(l - w, p.x - w / 2)), y: Math.max(0, Math.min(h - hh, p.y - hh / 2)), w, h: hh };
  pg.cases.push(k);
  poserCase(doc, pg, k, pc, { forme: true });
  return k;
}
/** Pose une bande : la rangée de la case touchée est remplacée par les cases de la bande (hors des cases : de marge à marge) */
export function poserBande(doc, pg, k, pb, p = null) {
  const { l, h } = A4[pg.orientation];
  let B, place = pg.cases.length;
  if (k) {
    const rangee = rangees(pg).find((r) => r.includes(k));
    B = unir(rangee);
    place = Math.min(...rangee.map((c) => pg.cases.indexOf(c)));
    for (const c of rangee) viderCase(pg, c);
    pg.cases = pg.cases.filter((c) => !rangee.includes(c));
  } else {
    const w = l - 2 * MARGE, hh = Math.min(h - 2 * MARGE, pb.h * w / pb.w);
    B = { x: MARGE, y: Math.max(0, Math.min(h - hh, p.y - hh / 2)), w, h: hh };
  }
  const sx = B.w / pb.w, sy = B.h / pb.h;
  const nouvelles = pb.cases.map((bc) => ({ id: nouvelId('c'), x: B.x + bc.x * sx, y: B.y + bc.y * sy, w: bc.w * sx, h: bc.h * sy }));
  pg.cases.splice(place, 0, ...nouvelles);
  nouvelles.forEach((c, i) => poserCase(doc, pg, c, pb.cases[i].case, { forme: true }));
  return nouvelles;
}
/** Une page neuve faite d'un patron de page */
export function pageDuPatron(doc, pp) {
  const pg = { id: nouvelId('pg'), orientation: A4[pp.orientation] ? pp.orientation : 'portrait', cases: [], elements: [] };
  for (const c of pp.cases) {
    const k = { id: nouvelId('c'), x: c.x, y: c.y, w: c.w, h: c.h };
    pg.cases.push(k);
    poserCase(doc, pg, k, c.case, { forme: true });
  }
  return pg;
}
/** Les pages neuves d'un patron de page ou d'histoire */
export const pagesDuPatron = (doc, pt) => (pt.niveau === 'page' ? [pageDuPatron(doc, pt.page)] : pt.niveau === 'histoire' ? pt.histoire.pages.map((pp) => pageDuPatron(doc, pp)) : []);

// ---------------------------------------------------------------- Aperçu
const escXml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Les emplacements en SVG (pointillés, icône et aide) : pour l'atelier et les vignettes, jamais pour l'export */
export function svgEmplacements(liste, { attributs = () => '' } = {}) {
  return liste.map((s) => {
    const t = EMPLACEMENTS[s.type] || EMPLACEMENTS.dessin;
    const texte = `${t.icone} ${s.aide || t.aide}`;
    const cadre = `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="1.5" fill="rgba(255,243,214,.6)" stroke="#b86a00" stroke-width="0.7" stroke-dasharray="2.5 1.8"`;
    // Un décor ou un dessin couvre toute la case : seule son étiquette (en haut à gauche) se touche, pour que la case
    // reste à toi (la choisir, dessiner dedans) ; un héros, un texte, un bruit se touchent partout
    if (s.type === 'decor' || s.type === 'dessin') {
      const taille = Math.max(2.4, Math.min(4.5, s.h / 9, s.w / 12));
      const w = Math.min(s.w - 2, texte.length * taille * 0.55 + 3), h = taille * 1.9;
      return `<g class="bd-emplacement" data-emplacement="${escXml(s.id || '')}" data-type="${s.type}"${attributs(s)}>${cadre.replace('rgba(255,243,214,.6)', 'none')} pointer-events="none"/><rect x="${s.x + 1}" y="${s.y + 1}" width="${w}" height="${h}" rx="1.2" fill="#fff3d6" stroke="#b86a00" stroke-width="0.5"/><text x="${s.x + 2}" y="${s.y + 1 + h * 0.68}" font-size="${taille}" font-weight="700" fill="#7a4a00" font-family="sans-serif">${escXml(texte)}</text></g>`;
    }
    const taille = Math.max(2.2, Math.min(5, s.h / 5, s.w / 7));
    const { lignes } = couperTexte(texte, s.w * 0.86, taille);
    const y0 = s.y + s.h / 2 - ((lignes.length - 1) * taille * 1.15) / 2 + taille * 0.35;
    return `<g class="bd-emplacement" data-emplacement="${escXml(s.id || '')}" data-type="${s.type}"${attributs(s)}>${cadre}/><text x="${s.x + s.w / 2}" font-size="${taille}" font-weight="700" fill="#7a4a00" text-anchor="middle" font-family="sans-serif">${lignes.map((li, k) => `<tspan x="${s.x + s.w / 2}" y="${y0 + k * taille * 1.15}">${escXml(li)}</tspan>`).join('')}</text></g>`;
  }).join('');
}
/** Une BD d'aperçu pour un patron (sa première page), et le rectangle à montrer */
function docApercu(pt) {
  const doc = { format: 'exploratheque-bd', version: 1, id: 'apercu', titre: pt.nom || 'Patron', auteur: '', personnages: [], pages: [] };
  let cadre = null;
  if (pt.niveau === 'case' || pt.niveau === 'bande') {
    const z = pt.niveau === 'case' ? { w: pt.case.w, h: pt.case.h, cases: [{ x: 0, y: 0, w: pt.case.w, h: pt.case.h, case: pt.case }] } : pt.bande;
    const orientation = z.w > z.h ? 'paysage' : 'portrait';
    const { l, h } = A4[orientation];
    const s = Math.min(1, (l - 4) / z.w, (h - 4) / z.h);
    const pp = { orientation, cases: z.cases.map((c) => ({ x: 2 + c.x * s, y: 2 + c.y * s, w: c.w * s, h: c.h * s, case: c.case })) };
    doc.pages.push(pageDuPatron(doc, pp));
    cadre = { x: 0, y: 0, w: z.w * s + 4, h: z.h * s + 4 };
  } else {
    const pp = pt.niveau === 'page' ? pt.page : pt.histoire.pages[0];
    doc.pages.push(pageDuPatron(doc, pp));
  }
  return { doc, cadre };
}
/** La vignette d'un patron (texte SVG) */
export function apercuSVG(pt, { images = null } = {}) {
  try {
    const { doc, cadre } = docApercu(pt);
    const s = svgPage(doc, { page: 0, images, cadre, prefixe: `pa${Math.random().toString(36).slice(2, 7)}`, classe: 'planche-bd bd-apercu-patron' });
    const n = pt.niveau === 'histoire' ? `<text x="${(cadre?.x || 0) + 4}" y="${(cadre?.y || 0) + 16}" font-size="14" font-weight="800" fill="#2f6db5">${pt.histoire.pages.length} p.</text>` : '';
    return s.replace(/<\/svg>$/, `${svgEmplacements(doc.pages[0].emplacements || [])}${n}</svg>`);
  } catch (e) { return ''; }
}

// ---------------------------------------------------------------- Les patrons tout prêts (lecture seule)
const RI = { livre: 'creer/raconter-images', nomLivre: 'Raconter en images' };
const CH = { livre: 'creer/histoire-chemin', nomLivre: 'Le chemin d\'une histoire' };
const em = (type, x, y, w, h, extra = {}) => ({ type, x, y, w, h, aide: EMPLACEMENTS[type].aide, ...extra });
const bulle = (forme, x, y, w, h, q, texte = '') => ({ type: 'bulle', forme, texte, x, y, w, h, queue: q, police: 6, calque: 'bulles' });
const recit = (texte, x, y, w, h = 11) => ({ type: 'recitatif', texte, x, y, w, h, couleur: '#fff3b0', police: 5, calque: 'bulles' });
const decor = (d) => ({ type: 'fond', decor: d, case: '@', calque: 'fond' });
/** Une case de w × h avec un récitatif rempli, un emplacement de héros et un emplacement de décor */
const caseEtape = (w, h, texte) => ({ w, h, elements: [recit(texte, 1.5, 1.5, Math.min(70, w - 3))], emplacements: [em('decor', 0, 0, w, h), em('personnage', w * 0.35, h * 0.3, Math.min(w * 0.3, h * 0.4), h * 0.6)] });
function pageDeCases(cases, contenu, orientation = 'portrait') { return { orientation, cases: cases.map((c, i) => ({ x: c.x, y: c.y, w: c.w, h: c.h, case: contenu(c, i) })) }; }
/** Les cases d'une page portrait en rangées (nombre de cases par rangée) */
function rangeesPage(parRangee, orientation = 'portrait') {
  const { l, h } = A4[orientation];
  const hr = (h - 2 * MARGE - GOUTTIERE * (parRangee.length - 1)) / parRangee.length;
  const cases = [];
  parRangee.forEach((n, j) => { const w = (l - 2 * MARGE - GOUTTIERE * (n - 1)) / n; for (let i = 0; i < n; i++) cases.push({ x: MARGE + i * (w + GOUTTIERE), y: MARGE + j * (hr + GOUTTIERE), w, h: hr }); });
  return cases;
}
const DEBUTS = ['Il était une fois…', 'Un jour…', 'Alors…', 'Heureusement…', 'Finalement…'];
const tp = (id, nom, niveau, source, donnees) => ({ format: FORMAT_PATRON, version: 1, id, nom, niveau, toutPret: true, verrou: true, garde: { ...GARDE_DEFAUT }, ...source, [niveau]: donnees });

export const TOUT_PRETS = [
  // Case
  tp('plan-large', 'Plan large : où sommes-nous ?', 'case', { ...RI, page: 4, titrePage: 'Choisir le plan de chaque case' },
    { w: 90, h: 65, elements: [decor('foret'), recit('', 1.5, 1.5, 60)], emplacements: [em('personnage', 58, 34, 9, 16, { aide: 'ici, un personnage, tout petit au loin' }), em('texte', 1.5, 1.5, 60, 11, { aide: 'ici, le narrateur', ref: 1 })] }),
  tp('gros-plan-peur', 'Gros plan qui a peur', 'case', { ...RI, page: 5, titrePage: 'Montrer l\'émotion sur le visage' },
    { w: 90, h: 90, elements: [bulle('pensee', 54, 4, 33, 20, { x: 46, y: 34 })], emplacements: [em('decor', 0, 0, 90, 90), em('personnage', 14, 22, 40, 66, { aide: 'ici, un personnage qui a peur', humeur: 'peur' }), em('texte', 54, 4, 33, 20, { aide: 'ici, ce qu\'il pense', ref: 0 })] }),
  tp('deux-qui-parlent', 'Deux qui parlent', 'case', { ...RI, page: 6, titrePage: 'Bulle, récitatif ou onomatopée ?' },
    { w: 90, h: 65, elements: [bulle('parole', 3, 3, 34, 16, { x: 17, y: 28 }), bulle('parole', 53, 3, 34, 16, { x: 73, y: 28 })],
      emplacements: [em('decor', 0, 0, 90, 65), em('personnage', 8, 27, 20, 36, { aide: 'ici, un personnage qui parle' }), em('personnage', 62, 27, 20, 36, { aide: 'ici, un personnage qui répond' }), em('texte', 3, 3, 34, 16, { ref: 0 }), em('texte', 53, 3, 34, 16, { aide: 'ici, ce qu\'il répond', ref: 1 })] }),
  tp('pendant-ce-temps', '« Pendant ce temps… »', 'case', { ...RI, page: 8, titrePage: 'Le temps passe dans la gouttière' }, caseEtape(90, 65, 'Pendant ce temps…')),
  // Bande
  tp('avant-pendant-apres', 'Avant, pendant, après', 'bande', { ...RI, page: 2, titrePage: 'Un moment clé par case' },
    { w: 190, h: 60, cases: [0, 1, 2].map((i) => ({ x: i * 65, y: 0, w: 60, h: 60, case: { w: 60, h: 60, elements: [], emplacements: [em('decor', 0, 0, 60, 60), em('personnage', 8 + i * 14, 18, 18, 38, { aide: ['ici, avant', 'ici, pendant', 'ici, après'][i] })] } })) }),
  tp('la-surprise', 'La surprise', 'bande', { ...RI, page: 9, titrePage: 'Une grande case pour le grand moment' },
    { w: 190, h: 60, cases: [[0, 40], [45, 40], [90, 100]].map(([x, w], i) => ({ x, y: 0, w, h: 60, case: { w, h: 60, elements: [], emplacements: [em('decor', 0, 0, w, 60), em(i < 2 ? 'personnage' : 'dessin', w * 0.2, 12, w * 0.6, 44, i < 2 ? {} : { aide: 'ici, la surprise !' })] } })) }),
  tp('le-temps-passe', 'Le temps passe', 'bande', { ...RI, page: 8, titrePage: 'Le temps passe dans la gouttière' },
    { w: 190, h: 60, cases: [0, 1, 2].map((i) => ({ x: i * 65, y: 0, w: 60, h: 60, case: i === 2 ? caseEtape(60, 60, 'Plus tard…') : { w: 60, h: 60, elements: [], emplacements: [em('decor', 0, 0, 60, 60), em('personnage', 21, 18, 18, 38)] } })) }),
  // Page
  tp('cinq-etapes', 'Les cinq étapes', 'page', { ...CH, page: 1, titrePage: 'Les cinq étapes' },
    pageDeCases(rangeesPage([2, 2, 1]), (c, i) => caseEtape(c.w, c.h, DEBUTS[i]))),
  tp('grande-case', 'La grande case du grand moment', 'page', { ...RI, page: 9, titrePage: 'Une grande case pour le grand moment' },
    pageDeCases(casesModele('grand-haut'), (c, i) => (i === 0
      ? { w: c.w, h: c.h, elements: [], emplacements: [em('dessin', 0, 0, c.w, c.h, { aide: 'ici, le grand moment' })] }
      : { w: c.w, h: c.h, elements: [], emplacements: [em('decor', 0, 0, c.w, c.h), em('personnage', c.w * 0.3, c.h * 0.25, c.w * 0.4, c.h * 0.7)] }))),
  // Histoire
  tp('trois-pages', 'Une histoire en 3 pages', 'histoire', { ...CH, page: 1, titrePage: 'Les cinq étapes' },
    { pages: [[0, 1], [2, 2, 2, 2], [3, 4]].map((etapes) => pageDeCases(rangeesPage(etapes.length === 2 ? [1, 1] : [2, 2]), (c, i) => caseEtape(c.w, c.h, i === 0 || etapes.length === 2 ? DEBUTS[etapes[i]] : 'Et puis…'))) }),
  tp('cinq-pages', 'Les cinq étapes en 5 pages', 'histoire', { ...CH, page: 2, titrePage: 'Remets l\'histoire dans l\'ordre' },
    { pages: DEBUTS.map((d) => pageDeCases(rangeesPage([1, 2]), (c, i) => caseEtape(c.w, c.h, i === 0 ? d : '…'))) }),
];
export const toutPret = (id) => TOUT_PRETS.find((p) => p.id === id) || null;
