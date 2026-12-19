// SPDX-License-Identifier: LGPL-3.0-or-later
// Fiche d'un élément : livre.html?l=atomes/element&z=26&cle=atomes/element-26
// Gauche : l'élément raconté en petites étapes. Droite : la fiche illustrée.
import { el, nombre, echapper } from '../../../commun/outils.js';
import { vignettes } from '../../../commun/vignette.js';
import { VIGNETTES } from '../vignettes.js';
import {
  chargerElements, FAMILLES_PLURIEL, adresseFiche, ADRESSE_TABLEAU, ADRESSE_LEGO, inconnu, degres, enC, joli, fois, ORIGINES, FAMILLES,
} from '../atomes.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';

// Photos des êtres vivants nommés dans les textes des éléments (vignettes.js) : champ du texte → numéro → vignettes
const PHOTOS_VIVANT = {
  surprise: { 12: ['vache'], 20: ['corail'] },
  ouTrouver: { 15: ['chauve-souris'], 53: ['algues'] },
  recitDecouverte: { 35: ['algues'], 53: ['algues'] },
};
const photosVivant = (champ, z) => vignettes(...(PHOTOS_VIVANT[champ][z] || []).map((id) => VIGNETTES[id]));
const cartePhotos = (champ, z) => (PHOTOS_VIVANT[champ][z] ? el('div', { html: photosVivant(champ, z) }) : null);

const ELEMENTS = await chargerElements();
const z = Math.min(118, Math.max(1, Number(new URLSearchParams(location.search).get('z')) || 1));
const E = ELEMENTS[z - 1];
const CUIVRE = ELEMENTS[28];
const ARGENT = ELEMENTS[46];
const nomMaj = (e) => e.nom.charAt(0).toUpperCase() + e.nom.slice(1);
const voyelle = /^[aeiouyéèêâîôûhAEIOUYÉH]/;
/** « le fer », « l'oxygène » */
const le = (e) => (voyelle.test(e.nom) ? `l'${e.nom}` : `le ${e.nom}`);
const Le = (e) => (voyelle.test(e.nom) ? `L'${e.nom}` : `Le ${e.nom}`);
const de = (e) => (voyelle.test(e.nom) ? `d'${e.nom}` : `de ${e.nom}`);
const inc = (e) => `<span class="at-inconnu">${inconnu(e)}</span>`;

// Repères du thermomètre (°C), voir SOURCES.md
const REPERES = [
  { c: -18, nom: 'congélateur', icone: '🧊' },
  { c: 20, nom: 'ici (20 °C)', icone: '🏠', ici: true },
  { c: 100, nom: 'eau qui bout', icone: '♨️' },
  { c: 250, nom: 'four', icone: '🍕' },
  { c: 1200, nom: 'lave', icone: '🌋' },
  { c: 5500, nom: 'surface du Soleil', icone: '☀️' },
];
const AIR = 0.0012; // g/cm³ (repère)
const KMIN = 0.5; const KMAX = 6273.15;
// Échelle du thermomètre : morceaux de même largeur entre ces températures (°C), pour bien voir le froid comme le très chaud
const PALIERS = [-273.15, -100, 0, 100, 300, 1000, 3000, 6000];
function position(k) { // 0…1
  const c = Math.max(PALIERS[0], Math.min(PALIERS[PALIERS.length - 1], k - 273.15));
  let i = 0;
  while (i < PALIERS.length - 2 && c > PALIERS[i + 1]) i++;
  return (i + (c - PALIERS[i]) / (PALIERS[i + 1] - PALIERS[i])) / (PALIERS.length - 1);
}
function depuisPosition(p) {
  const n = PALIERS.length - 1;
  const i = Math.min(n - 1, Math.floor(p * n));
  return PALIERS[i] + (p * n - i) * (PALIERS[i + 1] - PALIERS[i]) + 273.15;
}

function etatA(e, k) {
  const f = e.fusionK; const b = e.ebullitionK;
  if (f === null && b === null) return null;
  if (b !== null && f !== null && b < f) return k < b ? 'solide' : 'gaz'; // passe directement de solide à gaz
  if (f !== null && k < f) return 'solide';
  if (b !== null && k >= b) return 'gaz';
  if (f !== null && (b !== null || k < f)) return 'liquide';
  return null;
}

function masseTexte(grammes) {
  if (grammes >= 1000) return `${joli(grammes / 1000)} kg`;
  if (grammes >= 1) return `${joli(grammes)} g`;
  if (grammes >= 1e-3) return `${joli(grammes * 1e3)} mg`;
  if (grammes >= 1e-6) return `${joli(grammes * 1e6)} µg (millionièmes de gramme)`;
  return `${joli(grammes)} g`;
}

// Les éléments dont l'histoire commence avant les atomes : un lien vers « Les matériaux des Anciens »
const ADRESSE_ANCIENS = 'livre.html?l=atomes/materiaux-anciens';
const lienAnciens = (e) => (e.noteDecouverte || e.decouverte === 'Antiquité'
  ? `<a href="${ADRESSE_ANCIENS}">📖 Lire « Les matériaux des Anciens » : ce qu'on savait avant de connaître les éléments</a>` : '');

function annee(e) {
  if (e.decouverte === 'Antiquité') return 'connu depuis l\'Antiquité';
  return e.decouverte ? `en ${e.decouverte}` : null;
}

// ---------- Construction de la fiche (page de droite) ----------
function carte(id, titre, ...contenu) {
  return el('section', { class: 'carte-appli', 'data-carte': id }, el('h3', { class: 'titre-appli' }, titre), ...contenu);
}
function ligne(etiquette, html) {
  return el('div', { class: 'at-ligne' }, el('span', { class: 'etiquette' }, etiquette), el('div', { html }));
}

function thermometre(e, livre) {
  const L = 640; const H = 160; const g = 14; const d = L - 14;
  const x = (k) => g + position(k) * (d - g);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (balise, attrs = {}, texte) => {
    const n = document.createElementNS(ns, balise);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (texte !== undefined) n.textContent = texte;
    return n;
  };
  const racine = svg('svg', { viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': 'Thermomètre' });
  const yB = 62; const hB = 26;
  // bandes solide / liquide / gaz
  const bandes = [];
  const f = e.fusionK; const b = e.ebullitionK;
  const couleurs = { solide: '#8d7a5f', liquide: '#3a86d4', gaz: '#bfe0f5' };
  if (f === null && b === null) {
    racine.append(svg('rect', { x: g, y: yB, width: d - g, height: hB, fill: '#e6e6e6', rx: 8 }));
    racine.append(svg('text', { x: L / 2, y: yB + 18, 'text-anchor': 'middle', 'font-size': 14, fill: '#666' }, `Fonte et ébullition : ${inconnu(e)}`));
  } else {
    const pts = [KMIN];
    if (b !== null && f !== null && b < f) { bandes.push(['solide', KMIN, b], ['gaz', b, KMAX]); } else {
      if (f !== null) { bandes.push(['solide', KMIN, f]); pts.push(f); }
      if (f !== null && b !== null) bandes.push(['liquide', f, b]);
      if (b !== null) bandes.push(['gaz', b, KMAX]);
      if (f !== null && b === null) bandes.push(['?', f, KMAX]);
      if (f === null && b !== null) bandes.unshift(['?', KMIN, b]);
    }
    for (const [etat, a, c] of bandes) {
      racine.append(svg('rect', { x: x(a), y: yB, width: Math.max(1, x(c) - x(a)), height: hB, fill: couleurs[etat] || '#e6e6e6' }));
      if (x(c) - x(a) > 50) racine.append(svg('text', { x: (x(a) + x(c)) / 2, y: yB + 18, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: etat === 'gaz' || etat === '?' ? '#234' : '#fff' }, etat === '?' ? '? (pas de mesure)' : etat));
    }
    racine.append(svg('rect', { x: g, y: yB, width: d - g, height: hB, fill: 'none', stroke: '#5e3a1f', 'stroke-width': 2, rx: 6 }));
    const marque = (k, texte, prevu) => {
      racine.append(svg('line', { x1: x(k), x2: x(k), y1: yB - 4, y2: yB + hB + 4, stroke: '#2b2620', 'stroke-width': 3 }));
      racine.append(svg('text', { x: Math.max(80, Math.min(L - 80, x(k))), y: yB + hB + 20, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#2b2620' }, `${texte} ${degres(k)}${prevu ? ' ?' : ''}`));
    };
    if (f !== null && !(b !== null && b < f)) marque(f, 'fond à', e.fusionPrevue);
    if (b !== null) {
      // si les deux marques se touchent, on décale le texte
      const proche = f !== null && Math.abs(x(b) - x(f)) < 90;
      if (proche) {
        racine.append(svg('line', { x1: x(b), x2: x(b), y1: yB - 4, y2: yB + hB + 4, stroke: '#2b2620', 'stroke-width': 3 }));
        racine.append(svg('text', { x: Math.max(80, Math.min(L - 80, x(b))), y: yB + hB + 38, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800 }, `${b < f ? 'devient gaz à' : 'bout à'} ${degres(b)}${e.ebullitionPrevue ? ' ?' : ''}`));
      } else marque(b, b < (f ?? Infinity) ? 'devient gaz à' : 'bout à', e.ebullitionPrevue);
    }
  }
  // repères
  REPERES.forEach((r, i) => {
    const k = r.c + 273.15;
    racine.append(svg('line', { x1: x(k), x2: x(k), y1: 30, y2: yB, stroke: r.ici ? '#2f6db5' : '#b07a48', 'stroke-width': r.ici ? 2.5 : 1.5, 'stroke-dasharray': r.ici ? '' : '3 3' }));
    racine.append(svg('text', { x: x(k), y: i % 2 ? 26 : 12, 'text-anchor': i === REPERES.length - 1 ? 'end' : 'middle', 'font-size': 11.5, fill: r.ici ? '#2f6db5' : '#5e3a1f', 'font-weight': 700 }, `${r.icone} ${r.nom}`));
  });
  // graduations
  for (const c of PALIERS) {
    racine.append(svg('line', { x1: x(c + 273.15), x2: x(c + 273.15), y1: H - 20, y2: H - 14, stroke: '#8a7d6a', 'stroke-width': 1.5 }));
    racine.append(svg('text', { x: x(c + 273.15), y: H - 2, 'text-anchor': c === PALIERS[0] ? 'start' : c === PALIERS[PALIERS.length - 1] ? 'end' : 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#6b6052' }, `${nombre(Math.round(c))} °C`));
  }
  // curseur
  const curseur = svg('g', {});
  curseur.append(svg('polygon', { points: '-8,0 8,0 0,12', fill: '#c0392b' }));
  curseur.append(svg('line', { x1: 0, x2: 0, y1: 12, y2: hB + 14, stroke: '#c0392b', 'stroke-width': 2 }));
  racine.append(curseur);

  const etatTexte = el('span', { class: 'at-etat-courant' });
  const reglette = el('input', { type: 'range', min: 0, max: 1000, step: 1, 'aria-label': 'Température' });
  const kDe = (v) => Math.max(KMIN, depuisPosition(v / 1000));
  const vDe = (k) => Math.round(position(k) * 1000);
  let dernier = null;
  // Toucher le thermomètre y pose le curseur (et la phrase dit l'état à cette température)
  racine.addEventListener('click', (ev) => {
    const r = racine.getBoundingClientRect();
    const vx = ((ev.clientX - r.left) / r.width) * L;
    api.regler(Math.max(KMIN, depuisPosition(Math.max(0, Math.min(1, (vx - g) / (d - g))))));
  });
  const aide = aideLecture([
    'De gauche à droite, la <b>température</b> monte : tout à gauche le froid le plus froid possible (−273 °C), tout à droite plus chaud que la surface du Soleil.',
    'La bande est coloriée selon ce que devient l\'élément : <b style="color:#8d7a5f">solide</b> (marron), <b style="color:#3a86d4">liquide</b> (bleu), <b style="color:#5b8fb0">gaz</b> (bleu très clair). Les traits noirs marquent où il fond et où il bout.',
    'En haut, des <b>repères</b> de la vie de tous les jours : congélateur, ta maison (20 °C), l\'eau qui bout, le four, la lave…',
    '<b>Attention, cette règle est étirée par morceaux</b> : entre deux graduations du bas, il y a toujours la même largeur, mais pas le même nombre de degrés. De 0 °C à 100 °C : 100 degrés. De 3 000 °C à 6 000 °C : 3 000 degrés dans la même largeur !',
    'Pourquoi ? Sur une règle ordinaire, tout ce qui se passe entre le congélateur et le four serait tassé dans un tout petit coin. Regarde le dessin :',
    'Fais glisser 🌡️, ou <b>touche le thermomètre</b> : la phrase à côté dit ce que devient l\'élément à cette température.',
  ], { titre: 'Comment lire ce thermomètre', apres: dessinRegleEtiree() });
  const api = {
    racine: el('div', { class: 'at-thermo' }, racine, el('div', { class: 'curseur' }, el('span', {}, '🌡️'), reglette, etatTexte),
      el('p', { class: 'etiquette at-etiree' }, '⚠️ Règle étirée par morceaux : chaque morceau entre deux graduations a la même largeur, pas le même nombre de degrés.'), aide),
    regler(k, prevenir = true) {
      reglette.value = vDe(k);
      curseur.setAttribute('transform', `translate(${x(k)},${yB - 14})`);
      const etat = etatA(e, k);
      etatTexte.textContent = `${degres(k)} : ${etat ? (etat === 'gaz' ? 'gaz' : etat) : 'on ne sait pas'}`;
      if (prevenir && etat !== dernier) { dernier = etat; livre.signaler('etat', { etat, k }); }
    },
  };
  reglette.addEventListener('input', () => api.regler(kDe(Number(reglette.value))));
  api.regler(293.15, false);
  dernier = etatA(e, 293.15);
  return api;
}

/** Petit dessin : la règle ordinaire (où 0 °C et 100 °C sont presque collés) contre la règle étirée du thermomètre */
function dessinRegleEtiree() {
  const L = 320, g = 10, d = 10, n = PALIERS.length - 1;
  const lin = (c) => g + ((c - PALIERS[0]) / (PALIERS[n] - PALIERS[0])) * (L - g - d);
  const eti = (i) => g + (i / n) * (L - g - d);
  let s = `<svg viewBox="0 0 ${L} 118" class="at-regle-etiree" role="img" aria-label="Règle ordinaire et règle étirée">`;
  s += '<text x="10" y="12" class="t">Règle ordinaire : chaque degré a la même place</text>';
  s += `<rect x="${g}" y="20" width="${L - g - d}" height="12" class="fond"/>`;
  s += `<rect x="${lin(0)}" y="20" width="${lin(250) - lin(0)}" height="12" class="vie"/>`;
  s += `<text x="${lin(0)}" y="46" class="n">0 °C … four (250 °C) : tout petit !</text>`;
  s += `<text x="${L - d}" y="46" text-anchor="end" class="n">6 000 °C</text>`;
  s += '<text x="10" y="68" class="t">Règle étirée (celle du thermomètre) : des morceaux égaux</text>';
  for (let i = 0; i < n; i++) {
    const ecart = PALIERS[i + 1] - PALIERS[i];
    s += `<rect x="${eti(i)}" y="76" width="${eti(i + 1) - eti(i)}" height="12" class="${i % 2 ? 'm2' : 'm1'}"/>`;
    s += `<text x="${(eti(i) + eti(i + 1)) / 2}" y="101" text-anchor="middle" class="n">${nombre(Math.round(ecart))}°</text>`;
  }
  s += `<rect x="${eti(2)}" y="76" width="${eti(3) + (eti(4) - eti(3)) * 0.75 - eti(2)}" height="12" class="vie"/>`;
  s += `<text x="${L / 2}" y="116" text-anchor="middle" class="n">sous chaque morceau : combien de degrés il contient</text>`;
  return `${s}</svg>`;
}

function densite(e) {
  const dd = e.densite;
  const boite = el('div');
  if (dd === null) {
    boite.append(el('p', { html: `Sa lourdeur : ${inc(e)}.` }));
    return { racine: boite, plonger() {}, remettre() {} };
  }
  const gaz = e.etat === 'gaz';
  const cube = el('div', { class: 'at-cube', style: { background: FAMILLES[e.famille] || '#ccc' } }, e.symbole);
  const bac = el('div', { class: 'at-bac' }, cube);
  const kg = dd; // g/cm³ × 1000 cm³ = dd kg
  const lignes = [];
  if (gaz) {
    lignes.push(`Un litre ${de(e)} pèse <b>${masseTexte(dd * 1000)}</b>. Un litre d'eau pèse 1 kg : ${le(e)} est <b>${joli(1 / dd)} fois plus léger</b> que l'eau.`);
    lignes.push(dd < AIR ? `Il est même plus léger que l'air (environ 1,2 g par litre) : un ballon rempli ${de(e)} s'envolerait !` : `Il est plus lourd que l'air (environ 1,2 g par litre) : il a tendance à rester en bas.`);
  } else {
    lignes.push(`Un cube de 10 cm de côté (1 litre) ${de(e)} pèserait <b>${masseTexte(kg * 1000)}</b>, comme <b>${joli(kg)}</b> bouteille${kg >= 2 ? 's' : ''} d'eau d'un litre.`);
    lignes.push(dd < 1 ? `C'est plus léger que l'eau : <b>il flotterait</b>.` : `C'est plus lourd que l'eau : <b>il coule</b>.`);
    if (e.etat === 'liquide') {
      const flottent = ELEMENTS.filter((x) => x.etat === 'solide' && x.densite && x.densite < dd && x.densite > 1 && !x.densitePrevue && x.z <= 92);
      if (flottent.length) lignes.push(`Sur ${le(e)} liquide, ${flottent.length} éléments solides flotteraient, par exemple ${flottent.filter((x) => [26, 82, 29, 47, 28, 22].includes(x.z)).map((x) => le(x)).join(', ') || le(flottent[0])}.`);
    }
  }
  if (e.densitePrevue) lignes.push('<i>Attention : cette valeur est prévue par le calcul, personne ne l\'a mesurée.</i>');
  if (!gaz) boite.append(bac);
  boite.append(...lignes.map((h) => el('p', { html: h })));
  return {
    racine: boite,
    plonger() {
      cube.style.transition = 'none'; cube.style.top = '-70px';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cube.style.transition = '';
        const eau = 67; // ligne d'eau (45 % de 150 px)
        cube.style.top = gaz ? (dd < AIR ? '-70px' : `${eau - 62}px`) : dd < 1 ? `${eau - 60 + 60 * dd}px` : `${150 - 62}px`;
      }));
    },
    // Le cube revient à sa place de départ (en quittant la page « Lourd ou léger ? »)
    remettre() { cube.style.transition = 'none'; cube.style.top = ''; void cube.offsetHeight; cube.style.transition = ''; },
  };
}

function barres(e) {
  const piste = (r) => Math.max(1, Math.min(100, ((Math.log10(Math.max(r, 1e-12)) + 12) / 12.05) * 100));
  const grille = el('div', { class: 'at-barres' });
  const phrase = el('p', { class: 'lecture-phrase', 'aria-live': 'polite' });
  let quoi = 'l\'électricité';
  const rangee = (nom, r, ref, moi) => {
    const sujet = nom === e.nom ? Le(e) : nom === 'cuivre' ? 'Le cuivre' : 'L\'argent';
    const quoiIci = quoi;
    const dire = () => { phrase.innerHTML = nom === 'cuivre' ? `Le <b>cuivre</b> est l'étalon : sa barre va jusqu'au bout (« comme le cuivre »).` : `${sujet} conduit ${quoiIci} <b>${fois(r)}</b> le cuivre. Sa barre s'arrête à ${crans(r)}.`; };
    grille.append(el('span', { class: moi ? 'moi' : '', onclick: dire }, nom),
      el('div', { class: 'piste', onclick: dire, title: 'Touche pour lire' }, el('div', { class: `remplie${ref ? ' ref' : ''}`, style: { width: `${piste(r)}%` } })));
  };
  const crans = (r) => {
    const k = Math.round(-Math.log10(Math.max(r, 1e-12)));
    return k <= 0 ? 'tout au bout, comme le cuivre ou plus loin' : `environ <b>${k} cran${k > 1 ? 's' : ''}</b> avant le bout (${k} fois « 10 fois moins »)`;
  };
  const axe = () => grille.append(el('span'), el('div', { class: 'at-axe-barres', 'aria-hidden': 'true' },
    ...[[1e-12, '÷ 1 000 milliards'], [1e-6, '÷ 1 million'], [1, 'cuivre']].map(([v, t]) => el('span', { style: { left: `${piste(v)}%` } }, t))));
  const boite = el('div', {}, grille);
  // électricité
  grille.append(el('b', { style: { gridColumn: '1 / -1' } }, '⚡ Électricité'));
  rangee('argent', ARGENT.conductiviteVsCuivre, true, e.z === 47);
  rangee('cuivre', 1, true, e.z === 29);
  quoi = 'l\'électricité';
  if (e.conductiviteVsCuivre !== null) { if (![29, 47].includes(e.z)) rangee(e.nom, e.conductiviteVsCuivre, false, true); } else grille.append(el('span', { class: 'moi' }, e.nom), el('span', { html: inc(e) }));
  // chaleur
  axe();
  grille.append(el('b', { style: { gridColumn: '1 / -1' } }, '🔥 Chaleur'));
  quoi = 'la chaleur';
  const th = (v) => v / CUIVRE.conductiviteThermique;
  rangee('argent', th(ARGENT.conductiviteThermique), true, e.z === 47);
  rangee('cuivre', 1, true, e.z === 29);
  if (e.conductiviteThermique !== null) { if (![29, 47].includes(e.z)) rangee(e.nom, th(e.conductiviteThermique), false, true); } else grille.append(el('span', { class: 'moi' }, e.nom), el('span', { html: inc(e) }));
  axe();
  boite.append(el('p', { class: 'etiquette' }, 'Chaque cran de la barre = 10 fois plus. Le cuivre sert dans les fils électriques et les casseroles.'), phrase,
    aideLecture([
      'Chaque barre dit si un élément <b>laisse bien passer</b> l\'électricité (ou la chaleur). On le compare au <b>cuivre</b>, le métal des fils électriques : sa barre va jusqu\'au bout.',
      'La barre est coupée en <b>crans</b> (les petits traits blancs). <b>Attention, ce n\'est pas une règle ordinaire</b> : chaque cran vers la gauche veut dire <b>10 fois moins</b>. Un cran : 10 fois moins que le cuivre. Deux crans : 100 fois moins. Trois crans : 1 000 fois moins… Sous les barres, « ÷ 1 million » veut dire « un million de fois moins que le cuivre ».',
      'Pourquoi ? Certains éléments conduisent des <b>milliards</b> de fois moins bien que le cuivre. Sur une règle ordinaire, leur barre serait si fine qu\'on ne la verrait pas du tout : on croirait « zéro ».',
      'Les barres marron sont les deux <b>repères</b> (argent et cuivre) ; la barre orange est l\'élément de la fiche.',
      '<b>Touche une barre</b> : une phrase dit combien de fois plus ou moins que le cuivre.',
    ], { titre: 'Comment lire ces barres' }));
  return boite;
}

function texteElec(e) {
  if (e.z === 29) return 'Le cuivre est notre étalon : c\'est le métal des fils électriques.';
  if (e.conductiviteVsCuivre === null) return `Conduit-il l'électricité ? ${inc(e)}.`;
  return `${Le(e)} conduit l'électricité ${fois(e.conductiviteVsCuivre)} le cuivre.`;
}
function texteChaleur(e) {
  if (e.z === 29) return 'Le cuivre conduit très bien la chaleur : on en fait des casseroles.';
  if (e.conductiviteThermique === null) return `Conduit-il la chaleur ? ${inc(e)}.`;
  return `Il conduit la chaleur ${fois(e.conductiviteThermique / CUIVRE.conductiviteThermique)} le cuivre.`;
}

function badges(e) {
  const b = el('div', { class: 'at-badges' });
  b.append(el('span', { class: `at-badge ${e.magnetique ? 'oui' : ''}` }, e.magnetique ? `🧲 attiré par les aimants${e.aimantFroid ? ' (au froid)' : ''}` : '🧲 pas magnétique (d\'après nos sources)'));
  b.append(el('span', { class: `at-badge ${e.radioactif ? 'oui' : 'calme'}` }, e.radioactif ? '☢️ radioactif' : '✓ pas radioactif'));
  b.append(el('span', { class: `at-badge ${e.danger ? 'danger' : 'calme'}` }, e.danger ? '⚠️ attention' : '✓ pas de danger signalé'));
  const details = [];
  if (e.magnetique && e.aimantFroid) details.push(`🧲 Un aimant l'attire ${e.aimantFroid}. À la température d'une pièce, beaucoup moins.`);
  if (e.radioactif && e.demiVieMaxAns) details.push(`☢️ Ses atomes se transforment tout seuls en d'autres atomes. Même pour sa sorte la plus durable, la moitié des atomes a disparu au bout de <b>${dureeTexte(e.demiVieMaxAns)}</b>.`);
  if (e.danger) details.push(`⚠️ ${echapper(e.danger)}`);
  return el('div', {}, b, ...details.map((h) => el('p', { html: h })));
}

function dureeTexte(ans) {
  const s = ans * 365.25 * 24 * 3600;
  if (s < 1e-3) return `${joli(s * 1e6)} millionièmes de seconde`;
  if (s < 1) return `${joli(s * 1000)} millièmes de seconde`;
  if (s < 120) return `${joli(s)} secondes`;
  if (s < 7200) return `${joli(s / 60)} minutes`;
  if (s < 3 * 86400) return `${joli(s / 3600)} heures`;
  if (ans < 2) return `${joli(s / 86400)} jours`;
  if (ans < 1e6) return `${joli(ans)} ans`;
  if (ans < 1e9) return `${joli(ans / 1e6)} millions d'années`;
  return `${joli(ans / 1e9)} milliards d'années`;
}

function origines(e) {
  if (!e.origines) return el('p', { html: inc(e) });
  return el('div', { class: 'at-origines' }, ...e.origines.map((o) => el('div', { class: 'at-origine' },
    el('span', { class: 'icone' }, ORIGINES[o].icone),
    el('div', {}, el('b', {}, ORIGINES[o].nom.charAt(0).toUpperCase() + ORIGINES[o].nom.slice(1)), el('div', {}, ORIGINES[o].texte)))));
}

function ouTrouver(e) {
  const g = el('div', { class: 'at-ou' });
  const rang = (icone, html) => g.append(el('span', { class: 'icone' }, icone), el('div', { html }));
  rang('🧍', e.corpsHumainKg !== null
    ? `Dans ton corps : un adulte de 70 kg en contient environ <b>${masseTexte(e.corpsHumainKg * 1000)}</b>.`
    : 'Dans le corps humain : pas dans notre liste des éléments du corps.');
  rang('🌍', e.croute !== null
    ? `Dans la croûte de la Terre : <b>${joli(e.croute)} g</b> par tonne de roche.`
    : `Dans la croûte de la Terre : ${inc(e)}.`);
  if (e.ocean !== null) rang('🌊', `Dans la mer : <b>${masseTexte(e.ocean / 1000)}</b> par litre d'eau de mer.`);
  rang('🪐', e.systemeSolaire !== null
    ? (() => {
      const echelles = [[100, '100'], [1e6, 'un million'], [1e9, 'un milliard'], [1e12, 'mille milliards'], [1e15, 'un million de milliards']];
      const [n, mot] = echelles.find(([k]) => e.systemeSolaire * k >= 1) || echelles[echelles.length - 1];
      return `Dans le Système solaire : <b>${joli(e.systemeSolaire * n)}</b> atome${e.systemeSolaire * n >= 2 ? 's' : ''} sur ${mot}.`;
    })()
    : `Dans le Système solaire : ${inc(e)}.`);
  return el('div', {}, g, e.ouTrouver ? el('p', {}, e.ouTrouver) : null);
}

function construireFiche(zone, livre) {
  const e = E;
  const fam = FAMILLES[e.famille] || '#ddd';
  const prec = e.z > 1 ? ELEMENTS[e.z - 2] : null;
  const suiv = e.z < 118 ? ELEMENTS[e.z] : null;
  const entete = el('div', { class: 'at-entete carte-appli large', 'data-carte': 'identite' },
    el('div', { class: 'at-grande-case', style: { '--fam': fam } }, el('span', { class: 'z' }, e.z), el('b', {}, e.symbole), el('span', { class: 'm' }, e.masse ? nombre(e.masse, 3) : '')),
    el('div', { class: 'at-entete-texte' },
      el('h2', {}, e.nom),
      el('div', { class: 'famille' }, `${e.famille} · ligne ${e.periode}${e.groupe ? ` · colonne ${e.groupe}` : ''}`),
      el('div', { class: 'at-etat-entete', html: `État à 20 °C : <b>${e.etat ?? inconnu(e)}</b>${e.etatPrevu ? ' <i>(prévu, jamais observé)</i>' : ''}` }),
      el('div', { class: 'at-etat-entete', html: `Aspect : ${e.aspect ? echapper(e.aspect) : inc(e)}` })),
    el('nav', { class: 'at-nav-elements' },
      prec ? el('a', { class: 'bouton', href: adresseFiche(prec.z), title: prec.nom }, `◀ ${prec.symbole}`) : null,
      el('a', { class: 'bouton', href: ADRESSE_TABLEAU }, '▦ Tableau'),
      suiv ? el('a', { class: 'bouton', href: adresseFiche(suiv.z), title: suiv.nom }, `${suiv.symbole} ▶`) : null));

  const thermo = thermometre(e, livre);
  const dens = densite(e);
  const fiche = el('div', { class: 'at-fiche' },
    entete,
    el('section', { class: 'carte-appli large', 'data-carte': 'thermo' }, el('h3', { class: 'titre-appli' }, '🌡️ Solide, liquide ou gaz ?'), thermo.racine),
    carte('nom', '📜 Son nom, sa découverte',
      ligne('Origine du nom', e.origineNom ? echapper(e.origineNom) : inc(e)),
      ligne('Découvert', [e.decouvreur ? echapper(e.decouvreur) : null, /^connu/i.test(e.decouvreur || '') || (e.decouvreur && e.decouverte === 'Antiquité') ? null : annee(e)].filter(Boolean).join(', ') || inc(e)),
      e.recitDecouverte ? el('p', {}, e.recitDecouverte) : null,
      e.noteDecouverte ? el('p', {}, e.noteDecouverte) : null, lienAnciens(e) ? el('p', { class: 'at-lien-anciens', html: lienAnciens(e) }) : null, cartePhotos('recitDecouverte', e.z)),
    carte('densite', '⚖️ Lourd ou léger ?', dens.racine),
    carte('conduction', '⚡ Conduit-il ?', barres(e), el('p', { html: texteElec(e) }), el('p', { html: texteChaleur(e) })),
    carte('badges', '🧲 Aimant, radioactivité, danger', badges(e)),
    carte('origine', '✨ Où ses atomes sont nés', origines(e)),
    carte('ou', '🔎 Où le trouver', ouTrouver(e), cartePhotos('ouTrouver', e.z)),
    carte('usages', '🛠️ À quoi il sert', e.usages && e.usages.length
      ? el('ul', {}, ...e.usages.map((u) => el('li', {}, u)))
      : el('p', {}, 'Nos sources ne lui connaissent pas d\'usage en dehors de la recherche.')),
    e.surprise ? el('section', { class: 'carte-appli at-surprise', 'data-carte': 'surprise' }, el('h3', { class: 'titre-appli' }, '😮 Le savais-tu ?'), el('p', {}, e.surprise), cartePhotos('surprise', e.z)) : null,
    carte('lego', '🧱 Jouer avec ses atomes',
      el('p', {}, 'Dans l\'atelier de chimie, on assemble des atomes comme des Lego pour fabriquer des molécules.'),
      el('a', { class: 'bouton', href: ADRESSE_LEGO }, '⚗️ Ouvrir l\'atelier de chimie')),
    el('p', { class: 'etiquette large' }, `Sources : PubChem (${(e.sources || []).join(', ')}), Wikipédia, Wikidata, J. Johnson. « ? » = valeur prévue par le calcul.`));
  zone.append(fiche);
  return {
    thermo, dens,
    /** Cache une carte de la fiche (sa réponse) tant que l'hypothèse n'est pas faite */
    masquer(id, oui) {
      const c = fiche.querySelector(`[data-carte="${id}"]`); if (c) c.classList.toggle('at-masque', oui);
      if (id === 'thermo') for (const l of fiche.querySelectorAll('.at-etat-entete')) l.classList.toggle('at-masque-ligne', oui);
    },
    viser(id) {
      for (const c of fiche.querySelectorAll('[data-carte]')) c.classList.toggle('vise', c.dataset.carte === id);
      const c = fiche.querySelector(`[data-carte="${id}"]`);
      if (c) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
  };
}

// ---------- Les pages de gauche ----------
// Hypothèse d'abord (règle de Clément, 19/12) : seulement quand les valeurs sont mesurées (pas prévues par le calcul)
const HYP_ETAT = !!E.etat && !E.etatPrevu && E.fusionK !== null && !E.fusionPrevue && !(E.ebullitionK !== null && E.ebullitionK < E.fusionK);
const HYP_FLOTTE = E.densite !== null && !E.densitePrevue && E.etat !== 'gaz';
function phraseEtat(e) {
  if (!e.etat) return `À 20 °C, est-ce un solide, un liquide ou un gaz ? ${inc(e)}.`;
  const t = { solide: 'un <b>solide</b>', liquide: 'un <b>liquide</b>', gaz: 'un <b>gaz</b>' }[e.etat];
  return `À la température d'une pièce (20 °C), ${le(e)} est ${t}${e.etatPrevu ? ' — du moins, c\'est ce que les savants prévoient' : ''}.`;
}

export default {
  titre: () => `${nomMaj(E)} (${E.symbole})`,
  sousTitre: () => `élément n° ${E.z} sur 118`,
  monter(zone, livre) { return construireFiche(zone, livre); },
  actions: {
    viser(app, livre, d) { app.viser(d.carte); },
  },
  pages: [
    {
      chapitre: 'Qui suis-je', titre: `Je suis ${le(E)}`,
      texte: () => `<p>Mon symbole est <b>${E.symbole}</b> et mon numéro est le <b>${E.z}</b>.</p>
<p>Ce numéro veut dire que chacun de mes atomes a <b>${E.z}</b> <span class="mot" data-def="De toutes petites billes au cœur de l'atome. Leur nombre décide de quel élément il s'agit.">proton${E.z > 1 ? 's' : ''}</span> en son cœur. ${E.z > 1 ? `Un de moins, et ce serait ${le(ELEMENTS[E.z - 2])} !` : 'Je suis le plus simple de tous.'}</p>
<p>Je fais partie de la famille des <b>${FAMILLES_PLURIEL[E.famille] || E.famille}</b>.</p>
<button class="montre" data-action="viser" data-carte="identite">Montre-moi ma carte</button>`,
      entree(app) { app.viser('identite'); },
    },
    {
      chapitre: 'Qui suis-je', titre: 'Mon nom',
      texte: () => `<p>${E.origineNom ? echapper(E.origineNom) : `D'où vient mon nom ? ${inc(E)}.`}</p>
<p>${/^connu/i.test(E.decouvreur || '') ? `Je suis ${echapper(E.decouvreur)}.` : E.decouvreur ? `Qui m'a découvert ? <b>${echapper(E.decouvreur)}</b>${E.decouverte && E.decouverte !== 'Antiquité' ? `, en <b>${E.decouverte}</b>` : ''}.${E.noteDecouverte ? ` ${E.noteDecouverte}` : ''}` : (annee(E) ? `On me connaît ${annee(E)}.` : '')}</p>
${lienAnciens(E) ? `<p>${lienAnciens(E)}</p>` : ''}
<button class="montre" data-action="viser" data-carte="nom">Montre-moi l'histoire</button>`,
      entree(app) { app.viser('nom'); },
    },
    {
      chapitre: 'Ce que je suis', titre: 'Solide, liquide ou gaz ?',
      texte: () => `${HYP_ETAT ? `<p>Un solide <b>fond</b> et devient liquide ; puis le liquide <b>bout</b> et devient gaz. Chaque élément a sa température de fonte et sa température d'ébullition.</p>
<div data-hypothese="etat"></div>
<div data-quand="hypothese-etat" class="cache"><p>${phraseEtat(E)}</p>` : `<p>${phraseEtat(E)}</p>
<p>Si on me chauffe, je change : un solide <b>fond</b> et devient liquide, puis le liquide <b>bout</b> et devient gaz.</p>`}
<p>Fais glisser la température 🌡️ sous le thermomètre et regarde ce que je deviens.</p>
${E.fusionK !== null ? '<button class="montre" data-action="fondre">Montre-moi quand je fonds</button>' : ''}
<button class="montre" data-action="ici">Reviens à 20 °C</button>
<div data-quand="etat" class="cache encadre">Tu as changé mon état ! Regarde la bulle en dessous.</div>${HYP_ETAT ? '</div>' : ''}`,
      entree(app, livre) {
        app.viser('thermo');
        if (!HYP_ETAT) return;
        app.masquer('thermo', true);
        placerHypothese(livre, {
          id: 'etat', question: `À 20 °C (la température d'une pièce), ${le(E)} est-il solide, liquide ou gaz ?`,
          rappel: [`${Le(E)} fond à <b>${degres(E.fusionK)}</b>${E.ebullitionK !== null && !E.ebullitionPrevue ? ` et bout à <b>${degres(E.ebullitionK)}</b>` : ''}.`, 'Plus froid que sa fonte : solide. Entre sa fonte et son ébullition : liquide. Plus chaud que son ébullition : gaz.'],
          choix: [{ v: 'solide', t: 'Solide', icone: '🧱' }, { v: 'liquide', t: 'Liquide', icone: '💧' }, { v: 'gaz', t: 'Gaz', icone: '💨' }],
          pourquoi: [
            { v: 'solide', t: '20 °C, c\'est plus froid que sa fonte', juste: E.etat === 'solide' },
            { v: 'liquide', t: '20 °C, c\'est entre sa fonte et son ébullition', juste: E.etat === 'liquide' },
            { v: 'gaz', t: '20 °C, c\'est plus chaud que son ébullition', juste: E.etat === 'gaz' },
            { v: 'metal', t: 'Les métaux sont solides', retour: /^métal/.test(E.famille) && E.etat !== 'solide' ? `Pas toujours : ${le(E)} est un métal, et pourtant il n'est pas solide à 20 °C. Ce sont les températures qui décident, pas la famille.` : 'C\'est souvent vrai, mais ce sont les <b>températures</b> qui décident : compare 20 °C à la fonte et à l\'ébullition.' },
          ],
          reponse: E.etat,
          reveler: () => { app.masquer('thermo', false); app.thermo.regler(293.15); },
        });
      },
      sortie(app) { app.masquer('thermo', false); },
      actions: {
        fondre(app) { app.thermo.regler(E.fusionK * (E.ebullitionK && E.ebullitionK < E.fusionK ? 0.98 : 1.02)); },
        ici(app) { app.thermo.regler(293.15); },
      },
      quand: {
        etat({ etat, k }, livre) {
          if (!etat) livre.dire(`À ${degres(k)} : ${inconnu(E)}.`);
          else livre.dire(`À ${degres(k)}, ${le(E)} est <b>${etat}</b>.`, etat === 'gaz' ? 'attention' : etat === 'liquide' ? '' : 'bon');
        },
      },
    },
    {
      chapitre: 'Ce que je suis', titre: 'Lourd ou léger ?',
      texte: () => `<p>Pour comparer, on prend la même taille de chaque chose : un <b>litre</b>, c'est-à-dire un cube de 10 cm de côté.</p>
<p>Un litre d'eau pèse 1 kg. Et un litre ${de(E)} ?</p>
${E.densite === null ? `<p>${inc(E)}.</p>` : E.etat === 'gaz' ? '<button class="montre" data-action="viser" data-carte="densite">Montre-moi combien pèse un litre</button>' : '<div data-hypothese="flotte"></div><div data-quand="hypothese-flotte" class="cache"><button class="montre" data-action="plonger">Replonge-le dans l\'eau</button></div>'}`,
      entree(app, livre) {
        app.dens.remettre(); app.viser('densite');
        if (!HYP_FLOTTE) return;
        app.masquer('densite', true);
        const metal = /^métal|lanthanide|actinide/.test(E.famille);
        placerHypothese(livre, {
          id: 'flotte', question: `On pose un cube ${de(E)} dans l'eau. Il flotte ou il coule ?`,
          rappel: ['Un litre d\'eau pèse 1 kg. Pour la même taille, ce qui pèse <b>moins</b> que l\'eau flotte ; ce qui pèse <b>plus</b> coule.', `${Le(E)} : famille des ${FAMILLES_PLURIEL[E.famille] || E.famille}, numéro ${E.z}${E.z > 20 ? ' (des atomes assez lourds)' : ' (des atomes légers)'}.`],
          choix: [{ v: 'flotte', t: 'Il flotte', icone: '🛟' }, { v: 'coule', t: 'Il coule', icone: '⚓' }],
          pourquoi: [
            { v: 'metal', t: 'C\'est un métal : les métaux sont lourds', retour: metal && E.densite < 1 ? `Surprise : ${le(E)} est un métal… et pourtant plus léger que l'eau ! Ses atomes sont légers et bien espacés.` : metal ? `Oui, et ${le(E)} confirme la règle : ${joli(E.densite)} kg par litre.` : `${Le(E)} n'est pas un métal : ce qui compte, c'est le poids d'un litre comparé à l'eau.` },
            { v: 'numero', t: 'Son numéro dit si ses atomes sont lourds', retour: `Bonne piste : plus le numéro est grand, plus l'atome est lourd. Mais il faut aussi savoir s'ils sont serrés : un litre ${de(E)} pèse ${joli(E.densite)} kg.` },
            { v: 'litre', t: 'Un litre de lui pèse plus (ou moins) qu\'un litre d\'eau', juste: true },
          ],
          pourquoiLibre: true,
          reponse: E.densite < 1 ? 'flotte' : 'coule',
          comparer: (pari, vrai, { defaut }) => `${defaut} Un litre ${de(E)} pèse <b>${joli(E.densite)} kg</b>, ${E.densite < 1 ? 'moins' : 'plus'} qu'un litre d'eau (1 kg).`,
          reveler: () => new Promise((ok) => { app.masquer('densite', false); app.dens.plonger(); setTimeout(ok, 1200); }),
        });
      },
      sortie(app) { app.masquer('densite', false); app.dens.remettre(); },
      actions: { plonger(app) { app.dens.plonger(); } },
    },
    {
      chapitre: 'Ce que je suis', titre: 'Est-ce que je conduis ?',
      texte: () => `<p>Un fil électrique est en <b>cuivre</b> parce que l'électricité y passe très facilement. L'<b>argent</b> fait encore un peu mieux.</p>
<p>${texteElec(E)}</p><p>${texteChaleur(E)}</p>
<button class="montre" data-action="viser" data-carte="conduction">Montre-moi les barres</button>`,
      entree(app) { app.viser('conduction'); },
    },
    {
      chapitre: 'Ce que je suis', titre: 'Aimant, radioactivité, danger',
      texte: () => `<p>${E.magnetique ? (E.aimantFroid ? `Un aimant m'attire, mais ${E.aimantFroid}.` : 'Un aimant m\'attire !') : 'Nos sources ne disent pas qu\'un aimant m\'attire.'}</p>
<p>${E.radioactif ? 'Je suis <b>radioactif</b> : mes atomes finissent par se casser tout seuls et se transformer.' : 'Je ne suis pas radioactif : mes atomes peuvent rester les mêmes pour toujours.'}</p>
<p>${E.danger ? `<b>Attention :</b> ${echapper(E.danger)}` : 'Nos sources ne signalent pas de danger particulier.'}</p>
<button class="montre" data-action="viser" data-carte="badges">Montre-moi</button>`,
      entree(app) { app.viser('badges'); },
    },
    {
      chapitre: 'Mon histoire', titre: 'Où je suis né',
      texte: () => `<p>Mes atomes n'ont pas toujours existé. ${E.origines && E.origines.length > 1 ? 'Ils ont été fabriqués à plusieurs endroits :' : 'Ils ont été fabriqués :'}</p>
<ul>${(E.origines || []).map((o) => `<li>${ORIGINES[o].icone} par ${ORIGINES[o].nom}</li>`).join('') || `<li>${inconnu(E)}</li>`}</ul>
<button class="montre" data-action="viser" data-carte="origine">Montre-moi</button>`,
      entree(app) { app.viser('origine'); },
    },
    {
      chapitre: 'Mon histoire', titre: 'Où me trouver',
      texte: () => `<p>${E.ouTrouver ? echapper(E.ouTrouver) : `Où me trouver ? ${inc(E)}.`}</p>${photosVivant('ouTrouver', E.z)}
<p>${E.corpsHumainKg !== null ? `Il y en a même un peu dans ton corps !` : ''}</p>
<button class="montre" data-action="viser" data-carte="ou">Montre-moi les quantités</button>`,
      entree(app) { app.viser('ou'); },
    },
    {
      chapitre: 'Mon histoire', titre: 'À quoi je sers',
      texte: () => `${E.usages && E.usages.length ? `<ul>${E.usages.map((u) => `<li>${echapper(u)}</li>`).join('')}</ul>` : '<p>On ne me fabrique que pour la recherche : je disparais trop vite pour servir à autre chose.</p>'}
${E.surprise ? `<div class="encadre at-surprise"><b>Le savais-tu ?</b> ${echapper(E.surprise)}${photosVivant('surprise', E.z)}</div>` : ''}
<p>${E.z < 118 ? `Prochain élément : <a href="${adresseFiche(E.z + 1)}">${ELEMENTS[E.z].nom} ▶</a>` : 'Je suis le dernier élément connu… pour l\'instant !'}</p>
<p><a href="${ADRESSE_TABLEAU}">Retour au tableau</a></p>`,
      entree(app) { app.viser(E.surprise ? 'surprise' : 'usages'); },
    },
  ],
};
