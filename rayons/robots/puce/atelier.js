// SPDX-License-Identifier: LGPL-3.0-or-later
// L'atelier « Construis tes composants » (planche 🔬 Dans la puce) : une barre de 10 cases de cristal à doper,
// le banc d'essai qui dit ce qu'on a fabriqué, le teste (pile dans les deux sens, ou robinet de base), trace sa courbe,
// et les défis. La physique est dans composant.js (sans DOM, vérifiée par tests/robots-semi-check.mjs).
import { el, nombre } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
import { s } from '../../science/modeles/dessins.js';
import { CASES, MATERIAUX, NOMS_SORTES, DEFIS, analyser, courant, courantCollecteur, brille, I_LUMIERE } from './composant.js';
import { courbeIV } from './courbe.js';
import { reglette, phrase } from './dessins.js';
import { IB_MAX, micro, milli } from './transistor.js';

const T = 52, X0 = 46, Y0 = 34; // taille d'une case, marges
const DEUX_BOUTS = ['vide', 'resistance', 'diode', 'led'];

// « Hypothèse d'abord » (19/12) : sur les pages de défi, on dit ce qu'on a fabriqué AVANT de voir le verdict et le banc.
/** Les cartes de la prédiction (une par sorte ; « pin » et « quatre » vont dans « autre chose ») */
export const CHOIX_SORTES = [
  { v: 'vide', t: 'Presque un isolant', icone: '⚪' }, { v: 'resistance', t: 'Une résistance', icone: '〰️' },
  { v: 'diode', t: 'Une diode', icone: '▶️' }, { v: 'led', t: 'Une LED', icone: '💡' },
  { v: 'npn', t: 'Un transistor NPN', icone: '🚰' }, { v: 'pnp', t: 'Un transistor PNP', icone: '🚰' },
  { v: 'transistor-rate', t: 'Deux diodes dos à dos', icone: '⛔' }, { v: 'autre', t: 'Autre chose', icone: '❓' },
];
export const sortePredite = (sorte) => (CHOIX_SORTES.some((c) => c.v === sorte) ? sorte : 'autre');
const TROIS_PATTES = ['npn', 'pnp', 'transistor-rate'];

/** Ce que l'atelier explique pour chaque sorte (courbe comprise) */
export const EXPLICATIONS = {
  vide: 'Que du silicium pur : tous ses électrons sont pris dans les liaisons. Presque rien ne passe, dans un sens comme dans l\'autre. Ta courbe est collée à zéro.',
  resistance: 'Une seule sorte de zone dopée : des porteurs libres partout, le courant passe aussi bien dans les deux sens. Ta courbe est une ligne droite qui passe par zéro : deux fois plus de tension, deux fois plus de courant (la loi d\'Ohm).',
  diode: 'Une zone P contre une zone N : une jonction. Le courant passe quand le + est du côté P, et pas dans l\'autre sens. Ta courbe est plate, puis se redresse d\'un coup après le seuil.',
  led: 'Une jonction PN dans un matériau qui fait de la lumière : une LED ! Elle s\'allume dans le sens passant, au-dessus de son seuil.',
  npn: 'N, une base P fine, N : un transistor NPN. Le petit courant de base commande un gros courant du collecteur. Teste-le avec le robinet.',
  pnp: 'P, une base N fine, P : un transistor PNP. Il marche comme le NPN, mais avec des trous à la place des électrons et la pile à l\'envers. L\'atelier la retourne pour toi.',
  'transistor-rate': 'N, P, N… mais la base est trop épaisse (plus de 2 cases) : les électrons se perdent dedans avant d\'arriver au collecteur. Ce ne sont que deux diodes dos à dos : rien ne passe.',
  pin: 'Du silicium pur entre ta zone P et ta zone N. Les grands savent fabriquer ça (une « diode PIN »), mais notre atelier simple ne sait pas la calculer. Remplis le milieu !',
  quatre: 'Quatre zones ou plus (N-P-N-P…). Ça existe (les grands l\'appellent un thyristor), mais c\'est hors de notre atelier. Essaie avec 1, 2 ou 3 zones.',
};

export function creerAtelier(parent, livre) {
  const sauve = livre.lire('barre', null);
  const etat = {
    cases: Array.isArray(sauve) && sauve.length === CASES ? sauve : Array(CASES).fill('i'),
    materiau: livre.lire('materiau', 'silicium'),
    outil: 'n', V: 0, Ib: 0, defi: DEFIS[0].id,
    essais: {}, base: {},
    predire: false, // pages de défi : prédire avant de voir
  };
  const cleBarre = () => `${etat.cases.join('')}|${etat.materiau}`;
  const vue = () => !etat.predire || livre.lire('barre-predite', null) === cleBarre();
  const boite = el('div', { class: 'corps-elec' });
  parent.append(boite);

  // ---------- les outils ----------
  const OUTILS = [['n', '🟠 Dope N (phosphore)'], ['p', '🟢 Dope P (bore)'], ['i', '⚪ Silicium pur']];
  const boutonsOutils = OUTILS.map(([k, t]) => el('button', { 'data-outil': k, 'aria-pressed': String(k === etat.outil), onclick: () => { etat.outil = k; for (const b of boutonsOutils) b.setAttribute('aria-pressed', String(b.dataset.outil === k)); } }, t));
  const boutonsMat = Object.entries(MATERIAUX).map(([k, m]) => el('button', { 'data-materiau': k, 'aria-pressed': String(k === etat.materiau), onclick: () => { etat.materiau = k; livre.garder('materiau', k); for (const b of boutonsMat) b.setAttribute('aria-pressed', String(b.dataset.materiau === k)); changer(); } }, `${m.symbole}`));
  const effacer = el('button', { onclick: () => { etat.cases = Array(CASES).fill('i'); changer(); } }, '🧹 Tout effacer');
  boite.append(el('div', { class: 'outils-puce' }, ...boutonsOutils, effacer), el('div', { class: 'outils-puce' }, el('b', {}, 'Matériau : '), ...boutonsMat, el('small', { class: 'nom-materiau' })));

  // ---------- la barre ----------
  const W = X0 * 2 + CASES * T, H = Y0 * 2 + T * 1.6;
  const S = s('svg', { class: 'barre-puce', viewBox: `0 0 ${W} ${H + 22}`, role: 'img', 'aria-label': 'la barre de 10 cases à doper, avec ses contacts' });
  const gCases = s('g'), gContacts = s('g');
  S.append(gCases, gContacts);
  const cases = [];
  for (let k = 0; k < CASES; k++) {
    const g = s('g', { class: 'case-puce i', 'data-case': k, role: 'button', tabindex: 0, 'aria-label': `case ${k + 1}` });
    const r = s('rect', { x: X0 + k * T, y: Y0, width: T, height: T * 1.6 });
    const t = s('text', { x: X0 + k * T + T / 2, y: Y0 + T * 0.8 + 6, 'text-anchor': 'middle' });
    g.append(r, t);
    g.addEventListener('click', () => { if (etat.cases[k] !== etat.outil) { etat.cases[k] = etat.outil; changer(); } });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.dispatchEvent(new Event('click')); } });
    gCases.append(g); cases.push({ g, t });
  }
  const verdict = el('div', { class: 'verdict-puce', 'aria-live': 'polite' });
  const zonePrediction = el('div', { class: 'prediction-puce' });
  boite.append(el('div', { class: 'boite-cristal' }, S), zonePrediction, verdict);

  // ---------- le banc d'essai ----------
  const banc = el('div', { class: 'corps-elec' });
  const mesure = phrase('');
  const lampe = el('span', { class: 'lampe-puce', title: 'la lumière de ta barre (ou la LED témoin du transistor)' });
  const pile = reglette('🔋 Pile (+ à gauche) :', { min: -4.5, max: 4.5, pas: 0.1, valeur: 0, format: (x) => `${String(x.toFixed(1)).replace('.', ',')} V`, change: (x) => { etat.V = x; essayer(); } });
  const robinet = reglette('🚰 Robinet de base :', { min: 0, max: IB_MAX * 1e6, pas: 5, valeur: 0, format: (x) => `${x} µA`, change: (x) => { etat.Ib = x * 1e-6; essayer(); } });
  let courbe = null;
  const zoneCourbe = el('div');
  banc.append(pile.boite, robinet.boite, el('div', { class: 'rangee' }, lampe, mesure), zoneCourbe);
  const titreBanc = el('h4', {}, '🧪 Le banc d\'essai');
  boite.append(titreBanc, banc);

  // ---------- les défis ----------
  const reussis = new Set(Object.keys(livre.reussites()).filter((k) => DEFIS.some((d) => `defi-${d.id}` === k)).map((k) => k.slice(5)));
  const listeDefis = el('div', { class: 'defis-puce' });
  const but = phrase('');
  const boutonsDefis = DEFIS.map((d) => el('button', { 'data-defi': d.id, class: reussis.has(d.id) ? 'reussi' : '', onclick: () => choisir(d.id) }, `${DEFIS.indexOf(d) + 1}. ${d.titre}`));
  listeDefis.append(...boutonsDefis);
  boite.prepend(el('div', { class: 'boite-defis-puce' }, el('b', {}, '🏆 Défis : '), listeDefis, but));
  function choisir(id) {
    etat.defi = id;
    for (const b of boutonsDefis) b.setAttribute('aria-pressed', String(b.dataset.defi === id));
    const d = DEFIS.find((x) => x.id === id);
    but.innerHTML = `<b>${d.titre} :</b> ${d.but}${reussis.has(id) ? ' ✔️ Réussi !' : ''}`;
  }

  let A = null;
  function changer() {
    A = analyser(etat.cases, etat.materiau);
    livre.garder('barre', etat.cases);
    etat.essais = {}; etat.base = {};
    // la barre
    etat.cases.forEach((t, k) => { cases[k].g.setAttribute('class', `case-puce ${t}`); cases[k].t.textContent = t === 'i' ? MATERIAUX[etat.materiau].symbole : t.toUpperCase(); cases[k].t.style.fontSize = cases[k].t.textContent.length > 2 ? '12px' : ''; });
    boite.querySelector('.nom-materiau').textContent = MATERIAUX[etat.materiau].nom;
    // les contacts : les deux bouts, et la base pour trois zones
    gContacts.replaceChildren(
      s('rect', { x: X0 - 26, y: Y0 + 10, width: 26, height: T * 1.6 - 20, class: 'contact-puce' }),
      s('rect', { x: X0 + CASES * T, y: Y0 + 10, width: 26, height: T * 1.6 - 20, class: 'contact-puce' }),
      s('text', { x: X0 - 13, y: Y0 - 8, 'text-anchor': 'middle', class: 'etiquette-bac', texte: TROIS_PATTES.includes(A.sorte) ? 'émetteur' : 'bout gauche' }),
      s('text', { x: X0 + CASES * T + 13, y: Y0 - 8, 'text-anchor': 'middle', class: 'etiquette-bac', texte: TROIS_PATTES.includes(A.sorte) ? 'collecteur' : 'bout droit' }));
    if (TROIS_PATTES.includes(A.sorte)) {
      const b = A.suite[1], x = X0 + ((b.debut + b.fin + 1) / 2) * T;
      gContacts.append(s('rect', { x: x - 10, y: Y0 + T * 1.6, width: 20, height: 26, class: 'contact-puce' }), s('text', { x: x + 16, y: Y0 + T * 1.6 + 20, class: 'etiquette-bac', texte: 'base' }));
    }
    verdict.innerHTML = `Tu as fabriqué : <b>${NOMS_SORTES[A.sorte]}</b>.<br>${EXPLICATIONS[A.sorte]}`;
    montrerOuPredire();
    // le banc qui convient
    const deux = DEUX_BOUTS.includes(A.sorte), trois = TROIS_PATTES.includes(A.sorte);
    pile.boite.style.display = deux ? '' : 'none';
    robinet.boite.style.display = trois ? '' : 'none';
    zoneCourbe.replaceChildren();
    courbe = null;
    if (deux) {
      courbe = courbeIV({ Vmin: -4.5, Vmax: 4.5, Imin: -25, Imax: 25, courant: (V) => courant(A, V), aide: AIDE_DEUX });
      zoneCourbe.append(courbe.boite);
    } else if (trois) {
      courbe = courbeIV({ Vmin: 0, Vmax: IB_MAX * 1e6, Imin: 0, Imax: 15, pasX: 5, courant: (x) => courantCollecteur(A, x * 1e-6), titreX: 'courant de base (microampères)', titreY: 'courant du collecteur (mA)', formatX: (v) => nombre(v, 0), aide: AIDE_TROIS,
        lire: (x, mA) => `Avec ${Math.round(x)} µA dans la base, il passe ${nombre(mA, 1)} mA dans la LED témoin.` });
      zoneCourbe.append(courbe.boite);
    }
    livre.signaler('fabrique', { sorte: A.sorte });
    essayer();
  }

  /** Mode prédiction : tant que la barre n'est pas prédite, le verdict et le banc restent cachés */
  let prediction = null;
  function montrerOuPredire() {
    const ok = vue();
    for (const x of [verdict, titreBanc, banc]) x.classList.toggle('cache', !ok);
    if (ok) { if (!prediction || prediction.cle !== cleBarre()) { zonePrediction.replaceChildren(); prediction = null; } return; }
    prediction = hypothese({
      livre, id: 'atelier-barre', compact: true, memoire: false,
      question: '🔬 Avant de tester : qu\'as-tu fabriqué ? (regarde tes zones, et l\'épaisseur de la base)',
      choix: CHOIX_SORTES, reponse: sortePredite(A.sorte), motResultat: 'Ce que voit l\'atelier',
      reveler: () => { livre.garder('barre-predite', cleBarre()); for (const x of [verdict, titreBanc, banc]) x.classList.remove('cache'); essayer(); },
    });
    prediction.el.hypothese = prediction;
    prediction.cle = cleBarre();
    zonePrediction.replaceChildren(prediction.el);
  }

  function essayer() {
    if (!vue()) { lampe.style.background = '#ddd'; lampe.style.boxShadow = ''; mesure.innerHTML = ''; return; } // pas d'essai avant la prédiction
    let texte = '', allume = false, couleur = '#ddd';
    if (DEUX_BOUTS.includes(A.sorte)) {
      const I = courant(A, etat.V);
      allume = brille(A, I);
      if (allume) couleur = MATERIAUX[etat.materiau].couleur;
      texte = etat.V === 0 ? 'Bouge la réglette de la pile pour tester.' : `${String(Math.abs(etat.V).toFixed(1)).replace('.', ',')} V ${etat.V > 0 ? '(+ à gauche)' : '(+ à droite)'} → courant : <b>${texteI(I)}</b>${allume ? ' 💡' : ''}`;
      if (etat.V >= 1) etat.essais.plus = 1;
      if (etat.V <= -1) etat.essais.moins = 1;
      if (Math.abs(I) >= I_LUMIERE) etat.essais.passe = 1;
      if (Math.abs(etat.V) >= 1 && Math.abs(I) < 1e-6) etat.essais.bloque = 1;
      if (allume) etat.essais.lumiere = 1;
      if (courbe) courbe.point(etat.V);
    } else if (TROIS_PATTES.includes(A.sorte)) {
      const Ic = courantCollecteur(A, etat.Ib);
      allume = Ic >= I_LUMIERE; if (allume) couleur = MATERIAUX.rouge.couleur;
      texte = `base : <b>${micro(etat.Ib)}</b> → collecteur : <b>${milli(Ic)}</b> ; LED témoin ${allume ? 'allumée 💡' : 'éteinte'}`;
      if (etat.Ib === 0) etat.base.ferme = 1;
      if (allume) etat.base.ouvert = 1;
      if (courbe) courbe.point(etat.Ib * 1e6);
    } else texte = A.sorte === 'vide' ? '' : 'Pas de test pour ce montage : change ta barre.';
    lampe.style.background = couleur;
    lampe.style.boxShadow = allume ? `0 0 14px ${couleur}` : '';
    mesure.innerHTML = texte;
    verifier();
  }

  function verifier() {
    for (const d of DEFIS) {
      if (reussis.has(d.id)) continue;
      if (d.verifier({ A, essais: etat.essais, base: etat.base })) {
        reussis.add(d.id); livre.reussir(`defi-${d.id}`);
        boutonsDefis[DEFIS.indexOf(d)].classList.add('reussi');
        livre.dire(`🏆 Défi réussi : ${d.titre} !`, 'bon');
        livre.signaler('defi', { id: d.id, n: reussis.size });
        if (d.id === etat.defi) choisir(d.id);
      }
    }
  }

  changer(); choisir(etat.defi);
  return {
    etat, boite,
    analyse: () => A,
    reussis: () => [...reussis],
    choisir,
    /** Pages de défi : prédire ce qu'on a fabriqué avant de voir le verdict et le banc */
    prediction(oui) { etat.predire = !!oui; if (!oui) zonePrediction.replaceChildren(); prediction = null; montrerOuPredire(); essayer(); },
    predire: (v) => (prediction && prediction.etat === 'question' ? prediction.parier(v) : Promise.resolve(false)),
    /** construire une barre d'un coup (Montre-moi) : 'nnnnpnnnnn' */
    construire(t, materiau) { if (materiau) boutonsMat.find((b) => b.dataset.materiau === materiau).click(); etat.cases = t.split(''); pile.mettre(0); robinet.mettre(0); changer(); },
    pile: (v) => pile.mettre(v),
    robinet: (uA) => robinet.mettre(uA),
    detruire() { boite.remove(); },
  };
}

const texteI = (I) => {
  const a = Math.abs(I);
  if (a < 1e-6) return 'presque rien';
  return `${a >= 0.01 ? Math.round(a * 1000) : String((a * 1000).toFixed(a >= 0.001 ? 1 : 3)).replace('.', ',')} mA${I < 0 ? ' (de droite à gauche)' : ' (de gauche à droite)'}`;
};

const AIDE_DEUX = [
  'Ce graphique raconte tous les essais possibles avec la pile : à chaque réglage, combien de courant passe.',
  'En bas, de gauche à droite : la tension de la pile, en volts. À droite du 0, le + est à gauche de la barre ; à gauche du 0, la pile est retournée.',
  'En hauteur : le courant, en milliampères. Au-dessus du milieu, il va de gauche à droite ; en dessous, de droite à gauche.',
  'Une <b>droite</b> qui passe par le milieu : une résistance (pareil dans les deux sens). Une ligne <b>plate puis qui se redresse d\'un seul côté</b> : une diode. Une ligne <b>collée à zéro</b> : presque un isolant.',
  'Le point rouge, c\'est ton réglage. Touche le graphique : une phrase te dit ce qui se passe à cet endroit.',
];
const AIDE_TROIS = [
  'En bas : combien tu ouvres le robinet, c\'est-à-dire le petit courant qui entre par la base, en microampères.',
  'En hauteur : le courant de la LED témoin, qui traverse le transistor du collecteur à l\'émetteur, en milliampères (mille fois plus gros qu\'un microampère).',
  'Une ligne qui monte tout droit puis devient plate : un vrai transistor (il amplifie, puis il est grand ouvert). Une ligne collée à zéro : la base est trop épaisse, rien ne passe.',
  'Touche le graphique : une phrase te dit ce qu\'il raconte à cet endroit.',
];
