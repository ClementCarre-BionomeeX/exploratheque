// SPDX-License-Identifier: LGPL-3.0-or-later
// =====================================================================
//  L'appli du livre « La forme des dés » : une vue 3D et quatre façons de s'en servir
// =====================================================================
//   app.galerie(id)            un dé à tourner au doigt (solides de Platon, D10, D30, doubles pyramides, dés longs)
//   app.sommet(p, k) / plier() des polygones réguliers posés autour d'un coin, qu'on essaie de replier
//   app.famille(nom, n, h)     double pyramide ou trapézoèdre à 2n faces, avec deux curseurs (n, hauteur)
//   app.long(n) / lancerLong() un dé long à n faces, qu'on lance ; et beaucoup de lancers (moteur de dés exact)
// =====================================================================
import { el, nombre, de as lancerDe } from '../../../commun/outils.js';
import { calculer, fraction } from '../moteur/des.js';
import { creerSimulation } from '../moteur/simulation.js';
import { choixBoutons, texteChance } from '../moteur/ui.js';
import * as P from './polyedres.js';
import { creerVue, mulM, rotX, rotY } from './vue3d.js';

export const COULEURS = { platon: '#2f6db5', d10: '#7d4fb3', d30: '#b8432f', bipyramide: '#2e8b57', trapezoedre: '#7d4fb3', long: '#9a7b5c' };

/** Les dés de la galerie : id → { texte du bouton, fabrique, couleur } */
export const GALERIE = [
  { id: 'tetraedre', texte: 'D4', fab: P.tetraedre, couleur: COULEURS.platon },
  { id: 'cube', texte: 'D6', fab: P.cube, couleur: COULEURS.platon },
  { id: 'octaedre', texte: 'D8', fab: P.octaedre, couleur: COULEURS.platon },
  { id: 'dodecaedre', texte: 'D12', fab: P.dodecaedre, couleur: COULEURS.platon },
  { id: 'icosaedre', texte: 'D20', fab: P.icosaedre, couleur: COULEURS.platon },
  { id: 'd10', texte: 'D10', fab: P.FORMES.d10, couleur: COULEURS.d10 },
  { id: 'bipyramide14', texte: 'D14', fab: () => P.bipyramide(7, 1.5), couleur: COULEURS.bipyramide },
  { id: 'd30', texte: 'D30', fab: P.triacontaedre, couleur: COULEURS.d30 },
  { id: 'long3', texte: 'D3 long', fab: () => P.deLong(3), couleur: COULEURS.long },
  { id: 'long5', texte: 'D5 long', fab: () => P.deLong(5), couleur: COULEURS.long },
  { id: 'long7', texte: 'D7 long', fab: () => P.deLong(7), couleur: COULEURS.long },
];

const PLURIELS = { triangle: 'triangles', 'carré': 'carrés', pentagone: 'pentagones', 'cerf-volant': 'cerfs-volants', losange: 'losanges', rectangle: 'rectangles' };
const { POLYGONES, SOLIDE_DU_COIN } = P;

// ---------- Petites mesures pour la fiche ----------
function aire(pts) {
  let s = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) s = P.add(s, P.cross(pts[i], pts[(i + 1) % pts.length]));
  return P.norme(s) / 2;
}
const pointsFace = (f, i) => f.faces[i].map((j) => f.sommets[j]);
const { faceReguliere, enHaut, numeros, valeursLong } = P;
function etiquettesFaces(f, valeurs) {
  return f.comptent.map((i, k) => {
    const pts = pointsFace(f, i);
    return { pos: P.mul(P.centre(pts), 1.0), normale: P.normale(pts), texte: String(valeurs[k]), taille: 0.62 * Math.sqrt(aire(pts)) };
  });
}

// ---------- Dés longs : numéros, angles, arête du haut ----------
function infosLong(f) {
  const n = f.n;
  const faces = f.comptent.map((i) => { const nr = P.normale(pointsFace(f, i)); return { i, psi: Math.atan2(nr[2], nr[1]) }; });
  // en partant de la face du dessous (normale vers −z, angle −π/2), en tournant
  const depart = -Math.PI / 2;
  const rel = (a) => ((a - depart) % (2 * Math.PI) + 2 * Math.PI + 1e-9) % (2 * Math.PI);
  faces.sort((a, b) => rel(a.psi) - rel(b.psi));
  const valeurs = valeursLong(n);
  faces.forEach((x, k) => { x.valeur = valeurs[k]; });
  // sommet opposé à chaque face (n impair) : l'arête du haut quand cette face est en dessous
  for (const x of faces) {
    const a = x.psi + Math.PI;
    let meilleur = 0, d = Infinity;
    for (let k = 0; k < n; k++) {
      const ak = 2 * Math.PI * k / n - Math.PI / 2 - Math.PI / n;
      const e = Math.abs(Math.atan2(Math.sin(ak - a), Math.cos(ak - a)));
      if (e < d) { d = e; meilleur = k; }
    }
    x.arete = [n + meilleur, 2 * n + meilleur];
    x.dirArete = [0, Math.cos(a), Math.sin(a)];
  }
  return faces;
}
function etiquettesLong(f, infos) {
  if (f.n % 2 === 0) {
    return infos.map((x) => { const pts = pointsFace(f, x.i); return { pos: P.centre(pts), normale: P.normale(pts), texte: String(x.valeur), taille: 0.55 * Math.min(f.largeur, 1.1) }; });
  }
  // impair : le nombre est écrit le long de l'arête opposée à la face (celle qui sera en haut)
  return infos.map((x) => ({ pos: P.mul(x.dirArete, f.R * 1.04), normale: x.dirArete, texte: String(x.valeur), taille: 0.5 * Math.min(f.largeur, 1.1), couleur: '#ffe7b8', seuil: 0.08 }));
}
/** Orientation d'un dé long posé sur la table, tourné de phi autour de son axe */
const orientationLong = (phi) => mulM(mulM(mulM(rotY(-0.32), rotX(0.6)), rotX(-Math.PI / 2)), rotX(phi));

// ---------- L'appli ----------
export function monterFormes(zone, livre) {
  const app = { mode: null };
  const racine = el('div', { class: 'proba-app formes-app' });
  zone.append(racine);
  const carteVue = el('div', { class: 'carte-appli formes-carte-vue' });
  const titre = el('div', { class: 'titre-appli' });
  carteVue.append(titre);
  const vue = creerVue(carteVue);
  const zoneReglages = el('div', { class: 'formes-reglages' });
  const zoneFiche = el('div', { class: 'formes-fiche', 'aria-live': 'polite' });
  carteVue.append(zoneReglages, zoneFiche);
  const zoneSim = el('div', { class: 'formes-sim' });
  racine.append(carteVue, zoneSim);
  app.vue = vue;
  app.zoneFiche = zoneFiche; app.zoneReglages = zoneReglages; // pour le voile des hypothèses (livre « La forme des dés »)
  /** En changeant de page : la vue 3D revient comme au chargement (orientation, animation de pliage ou de lancer arrêtée) */
  app.remettre = () => { vue.remettre(); if (app.sim) app.sim.remettre(); };

  function ficheForme(f, { long = false } = {}) {
    const { S, A, F } = P.comptes(f);
    const N = f.comptent.length;
    const pareilles = f.comptent.every((i) => P.facesPareilles(f, f.comptent[0], i));
    const regulieres = f.comptent.every((i) => faceReguliere(f, i));
    const cotes = f.faces[f.comptent[0]].length;
    const nomFaces = regulieres && cotes === 4 ? 'carrés' : regulieres && cotes === 3 ? 'triangles équilatéraux' : PLURIELS[f.faceForme] || f.faceForme;
    const lecture = long ? (f.n % 2 ? 'une arête' : 'une face') : { face: 'une face', 'arête': 'une arête', pointe: 'une pointe' }[enHaut(f, f.comptent[0])];
    zoneFiche.innerHTML = `
      <div class="formes-compte"><span><b>${F}</b> faces</span><span><b>${S}</b> sommets</span><span><b>${A}</b> arêtes</span>
        <span class="formes-euler" title="Formule d'Euler">S − A + F = ${S} − ${A} + ${F} = <b>${S - A + F}</b></span></div>
      <ul class="formes-liste">
        ${long ? `<li>Faces qui <b>comptent</b> : les <b>${N}</b> rectangles. Les ${F - N} petites faces des deux pointes (en gris) ne comptent pas : le dé ne peut pas rester posé dessus.</li>`
    : `<li>Faces toutes pareilles : <b>${pareilles ? 'oui ✔' : 'non'}</b>${nomFaces ? ` (des ${nomFaces})` : ''}</li>
        <li>Faces régulières (côtés et coins tous égaux) : <b>${regulieres ? 'oui' : 'non'}</b></li>`}
        <li>Posé sur une face, en haut il y a <b>${lecture}</b>.</li>
        <li>Chance de chaque résultat : ${texteChance(fraction(1, N))}</li>
      </ul>`;
    app.derniereFiche = { S, A, F, N, pareilles, regulieres, lecture };
  }

  function vider() { zoneReglages.replaceChildren(); zoneFiche.replaceChildren(); zoneSim.replaceChildren(); app.sim = null; }

  // ---------- 1. Galerie ----------
  app.galerie = (id = 'cube', { groupe = null } = {}) => {
    const liste = groupe ? GALERIE.filter((g) => groupe.includes(g.id)) : GALERIE;
    if (app.mode !== 'galerie' || app.groupe !== String(groupe)) {
      vider();
      app.mode = 'galerie'; app.groupe = String(groupe);
      app.choixGalerie = choixBoutons({ etiquette: 'Dé :', choix: liste.map((g) => ({ valeur: g.id, texte: g.texte })), valeur: id, surChoix: (v) => app.galerie(v, { groupe }), classe: 'formes-bouton' });
      zoneReglages.append(app.choixGalerie);
    }
    const g = GALERIE.find((x) => x.id === id) || liste[0];
    app.choixGalerie.choisir(g.id);
    const f = g.fab();
    app.forme = f;
    const long = f.famille === 'long';
    titre.textContent = `${g.texte} : ${f.nom}`;
    if (long) {
      const infos = infosLong(f);
      vue.montrer(f, { couleur: g.couleur, gris: new Set(f.faces.map((_, i) => i).filter((i) => !f.comptent.includes(i))), etiquettes: etiquettesLong(f, infos), auto: true, orientation: mulM(rotX(-0.35), rotY(0.5)) });
    } else {
      vue.montrer(f, { couleur: g.couleur, etiquettes: etiquettesFaces(f, numeros(f)), auto: true });
    }
    ficheForme(f, { long });
    livre.signaler('forme', g.id);
  };

  // ---------- 2. Plier autour d'un sommet ----------
  app.sommet = (p = 3, k = 3) => {
    if (app.mode !== 'sommet') {
      vider();
      app.mode = 'sommet';
      app.choixP = choixBoutons({ etiquette: 'Polygone :', choix: [3, 4, 5, 6].map((x) => ({ valeur: x, texte: `${POLYGONES[x]} (${P.angleInterieur(x)}°)` })), valeur: p, surChoix: (v) => app.sommet(v, app.k), classe: 'formes-bouton' });
      app.choixK = choixBoutons({ etiquette: 'Combien autour du coin :', choix: [3, 4, 5, 6].map((x) => ({ valeur: x, texte: String(x) })), valeur: k, surChoix: (v) => app.sommet(app.p, v), classe: 'formes-bouton' });
      app.btnPlier = el('button', { class: 'vert formes-plier', onclick: () => app.plier() }, '🖐 Plier');
      app.btnAplat = el('button', { class: 'petit', onclick: () => app.aplatir() }, '↺ À plat');
      app.jauge = el('div', { class: 'formes-jauge' });
      zoneReglages.append(app.choixP, app.choixK, el('div', { class: 'rangee' }, app.btnPlier, app.btnAplat));
      zoneFiche.append(app.jauge);
    }
    app.p = p; app.k = k; app.t = 0;
    app.choixP.choisir(p); app.choixK.choisir(k);
    titre.textContent = `${k} ${POLYGONES[p]}s autour d'un coin`;
    dessinerSommet();
    dessinerJauge();
    livre.signaler('sommet', { p, k });
  };
  const COULEURS_SOMMET = ['#2f6db5', '#e0a020', '#2e8b57', '#c2477f', '#7d4fb3', '#b8432f'];
  function dessinerSommet() {
    const plat = P.sommetPlie(app.p, app.k, 0);
    // même cadre pour toute l'animation (calculé à plat) : le dessin ne saute pas
    app.cadreSommet = { centre: [0, 0, 0.25], rayon: Math.max(...plat.sommets.map((q) => P.norme(q))) * 0.92 };
    app.optsSommet = { deuxFaces: true, transparence: plat.chevauche ? 0.72 : 1, couleurFace: (i) => COULEURS_SOMMET[i % COULEURS_SOMMET.length], cadre: app.cadreSommet, auto: false };
    majSommet(P.sommetPlie(app.p, app.k, app.t), mulM(rotY(0.3), rotX(2.75)));
  }
  function majSommet(ss, orientation = vue.orientation) {
    // mêmes faces, seuls les sommets bougent
    app.etatSommet = ss;
    vue.montrer({ id: `sommet-${app.p}-${app.k}`, sommets: ss.sommets, faces: ss.faces, comptent: [], cadre: app.cadreSommet }, { ...app.optsSommet, orientation });
  }
  function dessinerJauge() {
    const s = P.sommetPlie(app.p, app.k, 0);
    const a = P.angleInterieur(app.p);
    const R = 54, C = 62;
    const point = (deg) => [C + R * Math.cos((deg - 90) * Math.PI / 180), C + R * Math.sin((deg - 90) * Math.PI / 180)];
    const part = (d0, d1, coul, extra = '') => {
      const [x0, y0] = point(d0), [x1, y1] = point(d1);
      return `<path d="M${C},${C} L${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${coul}" stroke="#fff" stroke-width="1.5" ${extra}/>`;
    };
    const coul = COULEURS_SOMMET;
    let svg = `<circle cx="${C}" cy="${C}" r="${R}" fill="#f1ead9" stroke="#b9ad99" stroke-dasharray="4 3"/>`;
    for (let i = 0; i < app.k; i++) {
      const d0 = i * a, d1 = (i + 1) * a;
      if (d0 >= 360) svg += part(d0 - 360, Math.min(d1 - 360, 359.9), '#c0392b', 'opacity=".75"');
      else svg += part(d0, Math.min(d1, 359.99), coul[i % coul.length]);
      if (d1 > 360 && d0 < 360) svg += part(0, d1 - 360, '#c0392b', 'opacity=".75"');
    }
    const calcul = `${app.k} × ${nombre(a)}° = <b>${nombre(s.somme)}°</b>`;
    let phrase;
    if (s.possible) phrase = `${calcul} : moins que 360°. Il reste un <b>trou de ${nombre(s.trou)}°</b>. En pliant, on referme le trou : ça fait un coin en 3D, celui du <b>${SOLIDE_DU_COIN[`${app.p},${app.k}`]}</b>.`;
    else if (s.plat) phrase = `${calcul} : <b>pile un tour complet</b>. Les ${POLYGONES[app.p]}s remplissent déjà tout le tour, bien à plat : il n'y a aucun trou à refermer, donc <b>pas de coin</b>. On peut seulement paver le sol.`;
    else phrase = `${calcul} : <b>plus qu'un tour</b> ! Les ${POLYGONES[app.p]}s se chevauchent déjà à plat (en rouge) : impossible d'en faire un coin.`;
    app.jauge.innerHTML = `<svg viewBox="0 0 124 124" class="formes-camembert" role="img" aria-label="Somme des angles autour du coin : ${nombre(s.somme)} degrés sur 360">${svg}
      <circle cx="${C}" cy="${C}" r="25" fill="#fffdf7"/><text x="${C}" y="${C + 6}" text-anchor="middle" class="formes-camembert-texte">${nombre(s.somme)}°</text></svg>
      <p>${phrase}</p>`;
    app.btnPlier.disabled = !s.possible;
  }
  app.plier = async () => {
    if (app.mode !== 'sommet') return;
    const s = P.sommetPlie(app.p, app.k, 0);
    if (!s.possible) { livre.signaler('plie', { p: app.p, k: app.k, possible: false }); return; }
    const t0 = app.t;
    await vue.animer(1300, (u) => {
      app.t = t0 + (1 - t0) * (1 - (1 - u) ** 3);
      majSommet(P.sommetPlie(app.p, app.k, app.t));
    });
    app.t = 1;
    livre.signaler('plie', { p: app.p, k: app.k, possible: true, solide: SOLIDE_DU_COIN[`${app.p},${app.k}`] });
  };
  app.aplatir = () => { if (app.mode === 'sommet') { app.t = 0; majSommet(P.sommetPlie(app.p, app.k, 0)); } };

  // ---------- 3. Familles : doubles pyramides et trapézoèdres ----------
  app.famille = (nom = 'bipyramide', n = 4, h = null) => {
    if (h === null) h = nom === 'bipyramide' ? 1.3 : 1.15;
    if (app.mode !== 'famille') {
      vider();
      app.mode = 'famille';
      app.choixFamille = choixBoutons({ etiquette: 'Famille :', choix: [{ valeur: 'bipyramide', texte: 'Double pyramide' }, { valeur: 'trapezoedre', texte: 'Trapézoèdre (comme le D10)' }], valeur: nom, surChoix: (v) => app.famille(v, app.n), classe: 'formes-bouton' });
      app.curseurN = el('input', { type: 'range', min: 3, max: 12, step: 1, value: n, 'aria-label': 'n : la moitié du nombre de faces', oninput: () => app.famille(app.nomFamille, Number(app.curseurN.value), app.h) });
      app.curseurH = el('input', { type: 'range', min: 0.25, max: 2.6, step: 0.05, value: h, 'aria-label': 'hauteur des pointes', oninput: () => app.famille(app.nomFamille, app.n, Number(app.curseurH.value)) });
      app.texteN = el('span', { class: 'formes-curseur-texte' });
      app.texteH = el('span', { class: 'formes-curseur-texte' });
      zoneReglages.append(app.choixFamille,
        el('label', { class: 'formes-curseur' }, app.texteN, app.curseurN),
        el('label', { class: 'formes-curseur' }, app.texteH, el('span', { class: 'formes-bornes' }, 'plat'), app.curseurH, el('span', { class: 'formes-bornes' }, 'pointu')));
    }
    app.nomFamille = nom; app.n = n; app.h = h;
    app.choixFamille.choisir(nom);
    app.curseurN.value = n; app.curseurH.value = h;
    const f = nom === 'bipyramide' ? P.bipyramide(n, h) : P.trapezoedre(n, h);
    app.forme = f;
    app.texteN.innerHTML = `n = <b>${n}</b> → 2 × ${n} = <b>${2 * n} faces</b>`;
    app.texteH.innerHTML = 'Hauteur des pointes :';
    titre.textContent = nom === 'bipyramide' ? `Double pyramide à ${2 * n} faces` : `Trapézoèdre à ${2 * n} faces`;
    const ancienne = vue.etat();
    vue.montrer(f, { couleur: COULEURS[nom], etiquettes: etiquettesFaces(f, numeros(f)), auto: ancienne.auto !== false });
    ficheForme(f);
    // roule-t-il bien ? angle entre deux faces voisines autour de la ceinture
    const nr = f.comptent.map((i) => P.normale(pointsFace(f, i)));
    let pli = 180;
    for (let a = 0; a < nr.length; a++) for (let b = a + 1; b < nr.length; b++) {
      const commun = f.faces[f.comptent[a]].filter((x) => f.faces[f.comptent[b]].includes(x)).length;
      if (commun === 2) pli = Math.min(pli, Math.acos(Math.max(-1, Math.min(1, P.dot(nr[a], nr[b])))) * 180 / Math.PI);
    }
    const aplati = f.sommets.reduce((m, q) => Math.max(m, Math.abs(q[2])), 0) < 0.55;
    let avis;
    if (aplati) avis = '⚠ Très plat : il retombe presque toujours sur une moitié, comme un palet. En théorie il reste juste, mais un tout petit défaut de fabrication suffirait à favoriser des faces.';
    else if (pli < 30) avis = `⚠ Deux faces voisines ne font qu'un petit pli (${nombre(pli)}°) : le dé roule longtemps et on lit mal la face du dessus.`;
    else avis = '✔ Bonne forme pour rouler et s\'arrêter.';
    zoneFiche.append(el('p', { class: `formes-avis ${avis.startsWith('✔') ? 'bon' : 'attention'}` }, avis));
    app.avis = avis;
    livre.signaler('famille', { nom, n, h, faces: 2 * n });
  };

  // ---------- 4. Dés longs ----------
  app.long = (n = 5) => {
    if (app.mode !== 'long') {
      vider();
      app.mode = 'long';
      app.choixLong = choixBoutons({ etiquette: 'Dé long :', choix: [3, 4, 5, 6, 7, 8, 9, 10].map((x) => ({ valeur: x, texte: `D${x}` })), valeur: n, surChoix: (v) => app.long(v), classe: 'formes-bouton' });
      app.btnLancer = el('button', { class: 'vert', onclick: () => app.lancerLong() }, '🎲 Lancer le dé long');
      app.resultat = el('span', { class: 'formes-resultat', 'aria-live': 'polite' });
      zoneReglages.append(app.choixLong, el('div', { class: 'rangee' }, app.btnLancer, app.resultat));
      app.sim = creerSimulation(zoneSim, {
        source: calculer([n]).source(), titre: 'Beaucoup de lancers du dé long', axeX: 'résultat du dé long',
        pari: false /* les paris se font dans « 🔬 Mon hypothèse » */, boutons: [1, 10, 100, 10000],
        sujet: (v) => `Le <b>${v}</b> est sorti`,
        surLancer: (i) => livre.signaler('lancers', i),
      });
      app.sim.nFaces = n;
    }
    app.n = n;
    app.jeton = (app.jeton || 0) + 1; // un lancer en cours sur l'ancien dé s'arrête
    app.roule = false; app.btnLancer.disabled = false;
    app.choixLong.choisir(n);
    const f = P.deLong(n);
    app.forme = f;
    app.infosLong = infosLong(f);
    app.phi = 0;
    titre.textContent = `Dé long à ${n} faces, posé sur la table`;
    app.resultat.innerHTML = n % 2 ? 'On lit l\'<b>arête du haut</b>.' : 'On lit la <b>face du dessus</b>.';
    vue.montrer(f, {
      couleur: COULEURS.long, gris: new Set(f.faces.map((_, i) => i).filter((i) => !f.comptent.includes(i))),
      etiquettes: etiquettesLong(f, app.infosLong), auto: false, ombre: true, orientation: orientationLong(0),
    });
    ficheForme(f, { long: true });
    if (app.sim && app.sim.nFaces !== n) { app.sim.changerSource(calculer([n]).source()); app.sim.nFaces = n; }
    livre.signaler('long', n);
  };
  app.lancerLong = async (valeur = null) => {
    if (app.mode !== 'long' || app.roule) return;
    const n = app.n;
    const v = valeur || lancerDe(n);
    const x = app.infosLong.find((y) => y.valeur === v);
    // pair : la face v vient en haut (angle +π/2) ; impair : elle vient en dessous (−π/2), son nombre est sur l'arête du haut
    const cible = (n % 2 ? -Math.PI / 2 : Math.PI / 2) - x.psi;
    const depart = app.phi;
    let fin = cible;
    while (fin > depart - 2 * Math.PI * 2) fin -= 2 * Math.PI;
    app.roule = true;
    const jeton = app.jeton;
    app.btnLancer.disabled = true;
    app.resultat.textContent = 'Il roule…';
    vue.regler({ aretes: [], couleurFace: null });
    await vue.animer(1100, (u) => {
      if (jeton !== app.jeton) return;
      const e = 1 - (1 - u) ** 3;
      app.phi = depart + (fin - depart) * e;
      vue.regler({ decalageY: -0.12 * Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) });
      vue.fixerOrientation(orientationLong(app.phi));
    });
    if (jeton !== app.jeton || app.mode !== 'long') return;
    app.phi = fin;
    vue.regler({ decalageY: 0 });
    if (n % 2) vue.regler({ aretes: [x.arete] });
    else vue.regler({ couleurFace: (i) => (i === x.i ? '#e0a020' : (app.forme.comptent.includes(i) ? COULEURS.long : '#b9ad99')) });
    app.resultat.innerHTML = n % 2 ? `Résultat : <b>${v}</b> (écrit sur l'arête du haut, en orange)` : `Résultat : <b>${v}</b> (la face du dessus, en jaune)`;
    app.btnLancer.disabled = false;
    app.roule = false;
    app.dernier = v;
    if (app.sim) app.sim.ajouter({ valeurs: [v], valeur: v });
    livre.signaler('lancerLong', { n, v });
  };

  return app;
}
