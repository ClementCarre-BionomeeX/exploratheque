// SPDX-License-Identifier: LGPL-3.0-or-later
// La boîte magique : la machine mystère de L'Exploratheque dans une vraie boîte (Raspberry Pi, écran, 3 molettes,
// 6 boutons d'arcade). Cette page ne se joue qu'avec ces commandes : pas de souris, pas de clic.
// Sur le Pi, un petit programme traduit molettes et boutons en touches de clavier (voir LISEZMOI.md) ;
// sur un ordinateur, on joue directement au clavier avec les mêmes touches.
// Le moteur est celui du site (rayons/science/methode/machines.js) : rien n'est recopié ici.
import {
  NIVEAUX, PIECES, PLAN, reglesDe, repondre, contreExemple, bilan,
  evaluerPlan, analyserPlan, nbNonPredits, chargerUnivers,
} from '../rayons/science/methode/machines.js';

// ---------------------------------------------------------------------------------------------
// Les commandes : chaque molette et chaque bouton envoie une touche
// ---------------------------------------------------------------------------------------------
/** Molette i : [touche « + », touche « – », touche « appui »] (colonnes d'un clavier AZERTY) */
export const MOLETTES = [['a', 'q', 'w'], ['z', 's', 'x'], ['e', 'd', 'c']];
/** Boutons d'arcade : couleur → touches */
export const BOUTONS = { vert: ['1', 'o'], rouge: ['2', 'n'], jaune: ['3', 'j'], bleu: ['4', 'b'], blanc: ['5', 'l'], noir: ['6', 'escape', 'backspace'] };
export const BORNES = { min: -99, max: 99 };
const APPUI_LONG = 1500; // ms : un appui long sur le noir ramène au menu
const RAPIDE = 70; // ms entre deux crans : on tourne vite, la molette avance de 5

const MODES = [
  { id: 'test', nom: 'Test par test', icone: '🔬', dit: 'Tu paries OUI ou NON, et la machine répond tout de suite.' },
  { id: 'plan', nom: 'Plan d\'expérience', icone: '🧪', dit: 'Tu choisis une idée, tu prépares tous tes tests, la machine juge ton plan, puis tu lances tout d\'un coup.' },
  { id: 'labo', nom: 'Labo', icone: '🥼', dit: 'Comme un vrai labo : aucune aide. La machine donne seulement ses réponses, à toi de conclure avec ton carnet.' },
];

// ---------------------------------------------------------------------------------------------
// L'état de la boîte
// ---------------------------------------------------------------------------------------------
const S = {
  ecran: 'machine', // machine | mode | intro | idee | jeu | annonce | solution
  choix: 0, // la ligne surlignée dans un menu
  niv: NIVEAUX[0], mode: 'test',
  val: [0, 0, 0], active: 0,
  tests: [], // mode test : { t, pari, oui }
  plan: [], // mode plan : { t, pari } ; mode labo : { t }
  lance: null, // le plan lancé : { lignes, revele, conclu } (revele = lignes déjà montrées)
  series: [], // mode labo : les séries déjà lancées
  idee: null, // mode plan : l'idée mise à l'épreuve ; mode labo : l'idée annoncée (pour la relecture)
  relecture: null,
  annonces: 0, dernierRetour: null, message: '', occupe: false,
  univers: null, batterie: null, aGauche: '',
};
const derniersCrans = [0, 0, 0];

const formes = () => S.niv.genre === 'formes';
const R = () => reglesDe(S.niv);
const texteIdee = (id) => R()[id].texte;
const triplet = () => (formes() ? S.val.map((i) => PIECES[i]) : [...S.val]);
const memeT = (a, b) => a.every((x, i) => x === b[i]);

// ---------------------------------------------------------------------------------------------
// Le son (petits bips, sans fichier)
// ---------------------------------------------------------------------------------------------
let audio = null;
function bip(freq, duree = 0.08, volume = 0.15, quand = 0) {
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = 'square';
    const t0 = audio.currentTime + quand;
    g.gain.setValueAtTime(volume, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + duree);
    o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + duree);
  } catch { /* pas de son : tant pis */ }
}
const SONS = {
  cran: () => bip(1200, 0.02, 0.03),
  clic: () => bip(700, 0.05, 0.08),
  suspense: () => [0, 0.15, 0.3, 0.45].forEach((q, i) => bip(400 + 60 * i, 0.08, 0.08, q)),
  oui: () => { bip(660, 0.12, 0.15); bip(990, 0.2, 0.15, 0.12); },
  non: () => { bip(300, 0.12, 0.15); bip(200, 0.25, 0.15, 0.12); },
  surprise: () => [0, 0.08, 0.16].forEach((q) => bip(1500, 0.05, 0.1, q)),
  bravo: () => [523, 659, 784, 1046].forEach((f, i) => bip(f, 0.15, 0.15, i * 0.12)),
  refus: () => bip(150, 0.15, 0.1),
};

// ---------------------------------------------------------------------------------------------
// Les actions
// ---------------------------------------------------------------------------------------------
function remettreValeurs() {
  S.val = formes() ? S.niv.exemple.map((p) => PIECES.indexOf(p)) : [...S.niv.exemple];
}

function nouvellePartie() {
  remettreValeurs();
  Object.assign(S, { tests: [], plan: [], lance: null, series: [], idee: null, relecture: null, annonces: 0, dernierRetour: null, message: '' });
}

function menu() { Object.assign(S, { ecran: 'machine', choix: NIVEAUX.indexOf(S.niv), message: '' }); }

/** Les listes de choix (machines, modes, idées) se font défiler avec n'importe quelle molette */
function listeCourante() {
  if (S.ecran === 'machine') return NIVEAUX;
  if (S.ecran === 'mode') return MODES;
  if (S.ecran === 'idee' || S.ecran === 'annonce') return S.niv.idees;
  return null;
}

function tourner(i, sens) {
  if (S.occupe) return;
  const liste = listeCourante();
  if (liste) { S.choix = (S.choix + sens + liste.length) % liste.length; SONS.cran(); return; }
  if (S.ecran !== 'jeu' || (S.lance && S.mode !== 'test')) return;
  const maintenant = performance.now();
  const pas = maintenant - derniersCrans[i] < RAPIDE ? 5 : 1;
  derniersCrans[i] = maintenant;
  S.active = i;
  if (formes()) S.val[i] = (S.val[i] + sens + PIECES.length) % PIECES.length;
  else S.val[i] = Math.max(BORNES.min, Math.min(BORNES.max, S.val[i] + sens * pas));
  S.message = '';
  SONS.cran();
}

function appuiMolette(i) {
  if (listeCourante()) return valider();
  if (S.ecran === 'intro') return valider();
  if (S.ecran !== 'jeu') return;
  S.active = i;
  S.val[i] = 0; // remise à zéro (ou première pièce)
  SONS.clic();
}

/** Valider le choix d'un menu (appui sur une molette ou bouton vert) */
function valider() {
  SONS.clic();
  if (S.ecran === 'machine') { S.niv = NIVEAUX[S.choix]; S.ecran = 'mode'; S.choix = MODES.findIndex((m) => m.id === S.mode); return; }
  if (S.ecran === 'mode') { S.mode = MODES[S.choix].id; nouvellePartie(); S.ecran = 'intro'; return; }
  if (S.ecran === 'intro') { if (S.mode === 'plan') { S.ecran = 'idee'; S.choix = 0; } else S.ecran = 'jeu'; return; }
  if (S.ecran === 'idee') { S.idee = S.niv.idees[S.choix]; S.ecran = 'jeu'; return; }
  if (S.ecran === 'annonce') return annoncer(S.niv.idees[S.choix]);
}

/** Les tests dont la machine a déjà donné la réponse (pour le contre-exemple d'une annonce fausse) */
function testsConnus() {
  if (S.mode === 'test') return S.tests;
  const lances = S.mode === 'labo' ? S.series.flat() : [];
  const encours = S.lance ? S.lance.lignes.slice(0, S.lance.revele) : [];
  return [...lances, ...encours].map(({ t, oui }) => ({ t, oui }));
}

function annoncer(id) {
  S.annonces++;
  const juste = id === S.niv.regle;
  const ce = juste ? null : contreExemple(S.niv, id, testsConnus());
  S.dernierRetour = { id, juste, ce };
  if (S.mode === 'labo') { S.idee = id; S.relecture = null; }
  S.ecran = 'jeu';
  (juste ? SONS.bravo : SONS.non)();
}

function tester(pari) {
  const t = triplet();
  S.occupe = true; S.message = '';
  SONS.suspense();
  rendre();
  setTimeout(() => {
    const oui = repondre(S.niv, t);
    S.tests.push({ t, pari, oui });
    S.occupe = false;
    (oui ? SONS.oui : SONS.non)();
    if (oui !== pari) setTimeout(SONS.surprise, 350);
    rendre();
  }, 900);
}

function ajouterLigne(pari) {
  const t = triplet();
  if (S.plan.length >= PLAN.max) { S.message = `Un plan, c'est ${PLAN.max} tests au plus. Lance-le avec le bouton bleu.`; SONS.refus(); return; }
  if (S.plan.some((l) => memeT(l.t, t))) { S.message = 'Ce test est déjà dans ton plan.'; SONS.refus(); return; }
  S.plan.push(S.mode === 'labo' ? { t } : { t, pari });
  S.message = '';
  SONS.clic();
}

function analyse() {
  if (S.mode !== 'plan' || !S.idee) return null;
  return analyserPlan(S.niv, S.idee, S.plan.map(({ t }) => ({ t })), S.univers);
}

/** Le bouton bleu : lancer le plan (les réponses arrivent une à une), ou repartir */
function bleu() {
  if (S.mode === 'test') return;
  if (S.lance && S.lance.conclu) {
    if (S.mode === 'labo' && S.idee && !S.relecture) {
      S.relecture = analyserPlan(S.niv, S.idee, S.lance.lignes.map(({ t }) => ({ t })), S.univers);
      SONS.clic(); return;
    }
    // nouveau plan (plan) ou nouvelle série (labo)
    if (S.mode === 'labo') S.series.push(S.lance.lignes);
    Object.assign(S, { plan: [], lance: null, relecture: null, dernierRetour: null, message: '' });
    if (S.mode === 'plan') { S.ecran = 'idee'; S.choix = Math.max(0, S.niv.idees.indexOf(S.idee)); }
    SONS.clic(); return;
  }
  if (S.lance) return;
  if (S.mode === 'plan') {
    if (S.plan.length < PLAN.min) { S.message = `Prépare au moins ${PLAN.min} tests avant de lancer.`; SONS.refus(); return; }
    if (nbNonPredits(S.plan) === 0) { S.message = 'Ton plan ne cherche jamais le NON : ajoute au moins un test où ton idée dit NON.'; SONS.refus(); return; }
  } else if (S.plan.length === 0) { S.message = 'Ajoute d\'abord des tests avec le bouton vert.'; SONS.refus(); return; }
  const lignes = S.mode === 'plan'
    ? evaluerPlan(S.niv, S.plan).lignes
    : S.plan.map(({ t }) => ({ t, oui: repondre(S.niv, t) }));
  S.lance = { lignes, revele: 0, conclu: false };
  S.occupe = true; S.message = '';
  const suivante = () => {
    if (S.lance.revele >= lignes.length) { S.lance.conclu = true; S.occupe = false; rendre(); return; }
    const l = lignes[S.lance.revele++];
    (l.oui ? SONS.oui : SONS.non)();
    rendre();
    setTimeout(suivante, 650);
  };
  SONS.suspense();
  setTimeout(suivante, 800);
  rendre();
}

function noirCourt() {
  if (S.ecran === 'annonce' || S.ecran === 'solution') { S.ecran = 'jeu'; return SONS.clic(); }
  if (S.ecran === 'mode') { S.ecran = 'machine'; S.choix = NIVEAUX.indexOf(S.niv); return SONS.clic(); }
  if (S.ecran === 'idee' || S.ecran === 'intro') { S.ecran = 'mode'; S.choix = MODES.findIndex((m) => m.id === S.mode); return SONS.clic(); }
  if (S.ecran === 'jeu' && S.mode !== 'test' && !S.lance && S.plan.length) { S.plan.pop(); S.message = 'Dernier test enlevé.'; return SONS.clic(); }
  S.message = 'Garde le bouton noir appuyé pour revenir au menu.';
}

function bouton(c) {
  if (S.occupe) return;
  if (c === 'noir') return noirCourt();
  if (listeCourante() || S.ecran === 'intro') { if (c === 'vert') valider(); return; }
  if (S.ecran === 'solution') { if (c === 'blanc') S.ecran = 'jeu'; return; }
  if (S.ecran !== 'jeu') return;
  S.dernierRetour = c === 'jaune' ? S.dernierRetour : null;
  if (c === 'vert' || c === 'rouge') {
    const pari = c === 'vert';
    if (S.mode === 'test') return tester(pari);
    if (S.lance) return;
    if (S.mode === 'labo' && !pari) return; // au labo, le vert ajoute un test, le rouge ne sert pas
    return ajouterLigne(pari);
  }
  if (c === 'bleu') return bleu();
  if (c === 'jaune') {
    if (S.mode !== 'test' && !(S.lance && S.lance.conclu)) { S.message = 'Lance d\'abord ton plan (bouton bleu), puis annonce la règle.'; SONS.refus(); return; }
    S.ecran = 'annonce'; S.choix = 0; SONS.clic(); return;
  }
  if (c === 'blanc') {
    if (!S.annonces) { S.message = 'Annonce d\'abord une règle avec le bouton jaune. La solution vient après !'; SONS.refus(); return; }
    S.ecran = 'solution'; SONS.clic();
  }
}

// ---------------------------------------------------------------------------------------------
// Le clavier (ou le programme des molettes sur le Pi)
// ---------------------------------------------------------------------------------------------
const TOUCHE = new Map();
MOLETTES.forEach(([plus, moins, appui], i) => { TOUCHE.set(plus, ['tourner', i, 1]); TOUCHE.set(moins, ['tourner', i, -1]); TOUCHE.set(appui, ['appui', i]); });
for (const [c, ts] of Object.entries(BOUTONS)) for (const t of ts) TOUCHE.set(t, ['bouton', c]);
let noirDepuis = 0;

/** Une action venue d'une touche (exportée pour les tests) */
export function action(a) {
  if (a[0] === 'tourner') tourner(a[1], a[2]);
  else if (a[0] === 'appui') appuiMolette(a[1]);
  else if (a[0] === 'bouton') bouton(a[1]);
  rendre();
}

function surTouche(e) {
  const k = e.key.toLowerCase();
  let a = TOUCHE.get(k);
  if (k === 'arrowleft' || k === 'arrowright') { S.active = (S.active + (k === 'arrowright' ? 1 : 2)) % 3; return rendre(); }
  if (k === 'arrowup' || k === 'arrowdown') a = ['tourner', S.active, k === 'arrowup' ? 1 : -1];
  if (k === 'enter') a = ['appui', S.active];
  if (!a) return;
  e.preventDefault();
  if (a[0] !== 'tourner' && e.repeat) return;
  if (a[0] === 'bouton' && a[1] === 'noir') { if (!noirDepuis) noirDepuis = performance.now(); return; }
  action(a);
}
function surToucheRelachee(e) {
  const a = TOUCHE.get(e.key.toLowerCase());
  if (!a || a[1] !== 'noir' || !noirDepuis) return;
  const long = performance.now() - noirDepuis >= APPUI_LONG;
  noirDepuis = 0;
  if (long) { menu(); SONS.clic(); rendre(); } else action(a);
}

// ---------------------------------------------------------------------------------------------
// L'affichage
// ---------------------------------------------------------------------------------------------
const ech = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const COUL = { rouge: '#e5484d', bleu: '#3e8cf0', jaune: '#f5c518' };
function piece(p, taille = 1) {
  const [f, c] = p.split('-'); const k = COUL[c];
  const forme = f === 'rond' ? `<circle cx="50" cy="50" r="40" fill="${k}"/>`
    : f === 'carre' ? `<rect x="12" y="12" width="76" height="76" rx="6" fill="${k}"/>`
      : `<polygon points="50,8 92,88 8,88" fill="${k}"/>`;
  return `<svg class="piece" viewBox="0 0 100 100" style="width:${taille}em;height:${taille}em">${forme}</svg>`;
}
const signe = (x) => (x < 0 ? `−${-x}` : String(x));
const ecrireT = (t) => t.map((x) => (typeof x === 'string' ? piece(x, 1.1) : signe(x))).join('<span class="tiret"> – </span>');
const OUI = '<b class="oui">OUI</b>', NON = '<b class="non">NON</b>';
const ouiNon = (v) => (v ? OUI : NON);

/** Ce que fait chaque bouton en ce moment (la légende en bas de l'écran) */
function legende() {
  const L = { vert: '', rouge: '', jaune: '', bleu: '', blanc: '', noir: '' };
  if (listeCourante() || S.ecran === 'intro') { L.vert = 'Choisir'; L.noir = S.ecran === 'machine' ? '' : 'Retour'; return L; }
  if (S.ecran === 'solution') { L.blanc = 'Cacher'; L.noir = 'Retour'; return L; }
  if (S.mode === 'test') { L.vert = 'Je parie OUI'; L.rouge = 'Je parie NON'; }
  else if (!S.lance) {
    if (S.mode === 'plan') { L.vert = 'Ajouter : mon idée dit OUI'; L.rouge = 'Ajouter : mon idée dit NON'; } else L.vert = 'Ajouter ce test';
    L.bleu = S.mode === 'labo' ? 'Lancer la série' : 'Lancer le plan';
  } else if (S.lance.conclu) L.bleu = S.mode === 'labo' && S.idee && !S.relecture ? 'Relecture du plan' : S.mode === 'labo' ? 'Nouvelle série' : 'Nouveau plan';
  L.jaune = 'Je connais la règle';
  L.blanc = 'Solution';
  L.noir = S.mode !== 'test' && !S.lance && S.plan.length ? 'Enlever le dernier test' : 'Menu (appui long)';
  return L;
}

function rendreListe(items, texte, sousTexte = () => '') {
  return `<ol class="menu">${items.map((x, i) => `<li class="${i === S.choix ? 'choisi' : ''}">${texte(x)}${sousTexte(x) ? `<small>${sousTexte(x)}</small>` : ''}</li>`).join('')}</ol>`;
}

function rendreGauche() {
  const m = MODES.find((x) => x.id === S.mode);
  if (S.ecran === 'machine') return `<h1>Choisis ta machine</h1>${rendreListe(NIVEAUX, (n) => n.nom, (n) => `exemple : ${ecrireT(n.exemple)} → OUI`)}<p class="aide">Tourne une molette pour choisir, appuie dessus (ou sur le vert) pour valider.</p>`;
  if (S.ecran === 'mode') return `<h1>${ech(S.niv.nom)} : quel mode ?</h1>${rendreListe(MODES, (x) => `${x.icone} ${x.nom}`, (x) => x.dit)}`;
  if (S.ecran === 'intro') {
    return `<h1>${ech(S.niv.nom)}</h1><p class="grand">Cette machine connaît une <b>règle secrète</b>. Elle t'en donne un exemple :</p>
      <p class="exemple">${ecrireT(S.niv.exemple)} → ${OUI}</p>
      <p class="grand">Quelle règle imagines-tu ? <b>Écris-la dans ton carnet</b> avant de commencer.</p>
      <p class="aide">${m.icone} Mode ${m.nom} : ${m.dit}</p>`;
  }
  if (S.ecran === 'idee') return `<h1>Quelle idée mets-tu à l'épreuve ?</h1>${rendreListe(S.niv.idees, texteIdee)}<p class="aide">Ton plan devra montrer si cette idée tient le coup.</p>`;
  if (S.ecran === 'annonce') return `<h1>💡 Quelle est la règle ?</h1>${rendreListe(S.niv.idees, texteIdee)}<p class="aide">Tourne pour choisir, appuie pour annoncer. Le noir annule.</p>`;
  if (S.ecran === 'solution') return `<h1>La règle de la machine</h1><p class="solution">« ${ech(texteIdee(S.niv.regle))} »</p><p class="aide">Est-ce que tes tests te permettaient de la trouver ? Lesquels auraient pu t'y mener plus vite ?</p>`;
  return rendreJeu();
}

function rendreCases() {
  const bloque = S.lance && S.mode !== 'test';
  return `<div class="cases${bloque ? ' bloquees' : ''}">${S.val.map((v, i) => `<div class="case${i === S.active ? ' active' : ''}">
    <div class="valeur">${formes() ? piece(PIECES[v], 1) : signe(v)}</div><div class="molette">molette ${i + 1}</div></div>`).join('')}</div>`;
}

function rendreJeu() {
  let haut = '';
  if (S.mode === 'plan' && S.idee) haut = `<p class="idee-testee">🧪 Mon idée : « ${ech(texteIdee(S.idee))} »</p>`;
  let centre = '';
  if (S.mode === 'test') {
    const d = S.tests[S.tests.length - 1];
    if (S.occupe) centre = '<p class="verdict attente">La machine réfléchit…</p>';
    else if (d) centre = `<p class="verdict">${ecrireT(d.t)} → ${ouiNon(d.oui)}${d.oui !== d.pari ? ' <span class="surprise">😮 Surprise !</span>' : ''}</p>`;
    else centre = '<p class="verdict attente">Compose trois nombres, puis parie OUI ou NON.</p>';
  } else if (S.lance && !S.lance.conclu) centre = '<p class="verdict attente">La machine passe ton plan…</p>';
  else if (S.lance) centre = S.mode === 'plan' ? conclusionPlan() : '<p class="verdict">Toutes les réponses sont là. Compare avec ton carnet : que concluent tes tests ?</p>';
  else centre = `<p class="verdict attente">${S.mode === 'plan' ? 'Compose un test, puis dis ce que ton idée prédit : vert si elle dit OUI, rouge si elle dit NON.' : 'Compose un test et ajoute-le avec le vert. Note dans ton carnet ce que tu attends.'}</p>`;
  return `${haut}${rendreCases()}${centre}${retourAnnonce()}${S.message ? `<p class="message">${ech(S.message)}</p>` : ''}`;
}

function conclusionPlan() {
  const l = S.lance.lignes;
  const fausses = l.map((x, i) => (x.ok ? -1 : i + 1)).filter((i) => i > 0);
  return fausses.length
    ? `<p class="verdict">✗ Ton idée est <b>réfutée</b> par ${fausses.length > 1 ? 'les tests' : 'le test'} ${fausses.join(' et ')}. Une idée fausse éliminée, c'est un pas en avant !</p>`
    : `<p class="verdict">✓ Ton idée a <b>résisté</b> à tes ${l.length} tests.</p>`;
}

function retourAnnonce() {
  const r = S.dernierRetour; if (!r) return '';
  if (r.juste) return `<p class="retour bon">🎉 Bravo ! « ${ech(texteIdee(r.id))} », c'est bien la règle.</p>`;
  if (!r.ce) return `<p class="retour">Ce n'est pas la règle de la machine. Continue à chercher !</p>`;
  return `<p class="retour">Pas tout à fait ! Avec ${ecrireT(r.ce.t)}, l'idée « ${ech(texteIdee(r.id))} » dit ${ouiNon(r.ce.idee)}, mais la machine dit ${ouiNon(r.ce.machine)}.${r.ce.deja ? ' Ce test était déjà dans les tiens !' : ''}</p>`;
}

function rendreDroite() {
  if (S.ecran !== 'jeu' && S.ecran !== 'annonce' && S.ecran !== 'solution') return '';
  if (S.mode === 'test') {
    const b = bilan(S.tests);
    return `<h2>Mes tests</h2><p class="compteurs">${b.n} test${b.n > 1 ? 's' : ''} · 🎯 ${b.chercheNon} cherchaient le NON · 😮 ${b.surprises} surprise${b.surprises > 1 ? 's' : ''}</p>
      <ol class="liste" reversed>${[...S.tests].reverse().map((e) => `<li>${ecrireT(e.t)} → ${ouiNon(e.oui)} <small>tu pariais ${e.pari ? 'OUI' : 'NON'}${e.pari ? '' : ' 🎯'}${e.pari !== e.oui ? ' · 😮' : ''}</small></li>`).join('')}</ol>`;
  }
  if (S.mode === 'plan') return rendrePlan();
  return rendreLabo();
}

function rendrePlan() {
  const a = !S.lance && S.plan.length ? analyse() : null;
  const lignes = S.plan.map((l, i) => {
    const res = S.lance && i < S.lance.revele ? S.lance.lignes[i] : null;
    const x = a && a.lignes[i];
    const ideeDit = analyserPlan(S.niv, S.idee, [{ t: l.t }]).lignes[0].pari;
    const notes = [];
    if (!S.lance && ideeDit !== l.pari) notes.push(`⚠ d'après ton idée, ce test donne ${ideeDit ? 'OUI' : 'NON'}`);
    if (x && x.inutile) notes.push('ne sert pas : toutes les idées disent pareil ici');
    else if (x && x.doublon) notes.push('les autres tests font déjà ce travail');
    else if (x) notes.push(`sépare ton idée de ${x.separe.length} idée${x.separe.length > 1 ? 's' : ''} de la liste`);
    return `<li>${ecrireT(l.t)} · prévu ${ouiNon(l.pari)}${res ? ` · machine ${ouiNon(res.oui)} ${res.ok ? '<b class="oui">✓</b>' : '<b class="non">✗</b>'}` : ''}${notes.length ? `<small>${notes.join(' · ')}</small>` : ''}</li>`;
  }).join('');
  let jugement = '';
  if (a) {
    const n = nbNonPredits(S.plan);
    const simples = a.rivalesSimples ? a.nbRivalesSimples : a.rivales.length;
    const exemples = a.rivalesSimples ? a.rivalesSimples.map((r) => r.texte) : a.rivales.map(texteIdee);
    jugement = `<div class="jugement"><p>🎯 ${n} test${n > 1 ? 's' : ''} où ton idée dit NON${n ? '' : ' : il en faut au moins un !'}</p>
      ${simples === 0 ? '<p class="bon">Si tout sort comme tu prévois, aucune autre règle aussi simple ne collera : ton plan est concluant.</p>'
    : `<p>Si tout sort comme tu prévois, ${simples} autre${simples > 1 ? 's règles' : ' règle'} aussi simple${simples > 1 ? 's' : ''} collera${simples > 1 ? 'ient' : 'it'} aussi, par exemple :</p><ul>${exemples.slice(0, 3).map((t) => `<li>« ${ech(t)} »</li>`).join('')}</ul><p class="aide">Cherche un test où ton idée et ces règles ne sont pas d'accord.</p>`}
      ${a.rivalesCompliquees && a.rivalesCompliquees.n ? `<p class="aide">Et ${a.rivalesCompliquees.n.toLocaleString('fr-FR')} règles plus compliquées collent aussi : entre deux explications, on garde la plus simple (le rasoir d'Ockham).</p>` : ''}</div>`;
  }
  S.aGauche = jugement;
  return `<h2>Mon plan <small>(${S.plan.length} / ${PLAN.max} tests)</small></h2><ol class="liste">${lignes}</ol>`;
}

function rendreLabo() {
  const lignes = S.plan.map((l, i) => {
    const res = S.lance && i < S.lance.revele ? S.lance.lignes[i] : null;
    return `<li>${ecrireT(l.t)}${res ? ` → ${ouiNon(res.oui)}` : ''}</li>`;
  }).join('');
  let relecture = '';
  if (S.relecture) {
    const a = S.relecture, inutiles = a.lignes.map((x, i) => (x.inutile ? i + 1 : 0)).filter(Boolean);
    const simples = a.rivalesSimples ? a.nbRivalesSimples : a.rivales.length;
    relecture = `<div class="jugement"><p>📝 Relecture, pour l'idée « ${ech(texteIdee(S.idee))} » :</p>
      <p>${simples === 0 ? 'Ton plan la séparait de toutes les règles aussi simples.' : `${simples} règle${simples > 1 ? 's' : ''} aussi simple${simples > 1 ? 's' : ''} ${simples > 1 ? 'auraient' : 'aurait'} donné les mêmes réponses que ton idée.`}</p>
      ${inutiles.length ? `<p>Ne servaient pas : test${inutiles.length > 1 ? 's' : ''} ${inutiles.join(', ')}.</p>` : ''}</div>`;
  }
  const anciennes = S.series.length ? `<p class="aide">${S.series.length} série${S.series.length > 1 ? 's' : ''} déjà lancée${S.series.length > 1 ? 's' : ''} (${S.series.flat().length} tests).</p>` : '';
  S.aGauche = relecture;
  return `<h2>🥼 Ma série <small>(${S.plan.length} / ${PLAN.max} tests)</small></h2><ol class="liste">${lignes}</ol>${anciennes}`;
}

function rendreLegende() {
  const L = legende();
  return Object.entries(L).map(([c, t]) => `<div class="bouton ${c}${t ? '' : ' eteint'}"><span class="pastille"></span>${ech(t || '—')}</div>`).join('');
}

let racine = null;
export function rendre() {
  if (!racine) return;
  const m = MODES.find((x) => x.id === S.mode);
  racine.querySelector('.titre').innerHTML = S.ecran === 'machine' ? '✨ La boîte magique' : `✨ ${ech(S.niv.nom)} · ${m.icone} ${m.nom}`;
  racine.querySelector('.batterie').textContent = S.batterie ? `${S.batterie.charge ? '⚡' : '🔋'} ${S.batterie.pct} %` : '';
  S.aGauche = '';
  const droite = rendreDroite(); // calcule aussi S.aGauche (le jugement du plan, affiché sous les cases)
  racine.querySelector('.gauche').innerHTML = rendreGauche() + (S.ecran === 'jeu' ? S.aGauche : '');
  racine.querySelector('.droite').innerHTML = droite;
  racine.querySelector('main').classList.toggle('seule', !droite);
  racine.querySelector('.legende').innerHTML = rendreLegende();
}

/** Le niveau de batterie, écrit par le programme des molettes dans etat/batterie.json : { pct, charge } */
async function lireBatterie() {
  try { const r = await fetch('etat/batterie.json', { cache: 'no-store' }); if (r.ok) { S.batterie = await r.json(); rendre(); } } catch { /* pas de batterie */ }
}

export function demarrer(el) {
  racine = el;
  racine.innerHTML = '<header><span class="titre"></span><span class="batterie"></span></header><main><section class="gauche"></section><section class="droite"></section></main><footer class="legende"></footer>';
  addEventListener('keydown', surTouche);
  addEventListener('keyup', surToucheRelachee);
  chargerUnivers().then((U) => { S.univers = U; rendre(); }).catch(() => { /* l'analyse se contente des idées de la liste */ });
  lireBatterie(); setInterval(lireBatterie, 30000);
  remettreValeurs();
  rendre();
}

export const etat = S; // pour les tests
