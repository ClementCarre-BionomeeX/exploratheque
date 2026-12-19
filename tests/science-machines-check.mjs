// SPDX-License-Identifier: LGPL-3.0-or-later
// Vérifie « L'atelier des machines mystères » (rayon Faire de la science, planche La méthode) :
// chaque règle de la bibliothèque (exemple qui dit OUI, idées qui marchent avec l'exemple mais qu'un test peut tuer,
// pas deux règles pareilles), la répartition par monde et niveau, la liste de mots, le générateur (pas de règle bête,
// pas de règle qui dit pareil qu'un de ses morceaux), les codes de partage, la machine du jour, le score.
// usage : node tests/science-machines-check.mjs   → « N vérifications, aucune erreur » (sinon code de sortie 1)
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (f) => import(pathToFileURL(path.join(RACINE, f)));
let n = 0; const erreurs = [];
const vrai = (nom, c) => { n++; if (!c) erreurs.push(`${nom} : faux`); };

const B = await imp('rayons/science/methode/briques.js');
const A = await imp('rayons/science/methode/atelier-regles.js');
const M = await imp('rayons/science/methode/machines.js');
const { MOTS } = await imp('rayons/science/methode/mots.js');

// ---------- 1. La bibliothèque ----------
const BIB = A.BIBLIOTHEQUE;
vrai(`au moins 60 règles (${BIB.length})`, BIB.length >= 60);
vrai('identifiants uniques', new Set(BIB.map((e) => e.id)).size === BIB.length);
const repartition = {};
for (const m of B.ORDRE_MONDES) {
  repartition[m] = [1, 2, 3, 4].map((k) => BIB.filter((e) => e.m === m && e.niv === k).length);
  for (let k = 0; k < 4; k++) vrai(`${m} : au moins 2 règles au niveau ${k + 1}`, repartition[m][k] >= 2);
}
vrai('des règles « vicieuses mais justes »', BIB.filter((e) => e.vicieuse).length >= 8);
vrai('des règles avec ET, OU, SAUF', ['et', 'ou', 'sauf'].every((c) => BIB.some((e) => e.r.includes(` ${c} `))));

const fs = {}; // id → fonction
for (const e of BIB) {
  let niv;
  try { niv = A.machineDeBibliotheque(e); } catch (err) { erreurs.push(`${e.id} : ${err.message}`); continue; }
  const f = niv.f; fs[e.id] = f;
  const etages = B.essaisDe(e.m);
  vrai(`${e.id} : l'exemple est un essai valable`, B.MONDES[e.m].valable(e.ex));
  vrai(`${e.id} : l'exemple dit OUI`, f(e.ex));
  vrai(`${e.id} : la machine dit aussi NON quelque part`, !!B.desaccord(etages, f, () => true));
  vrai(`${e.id} : 5 autres idées`, e.autres.length >= 4 && e.autres.length <= 6);
  vrai(`${e.id} : toutes les idées marchent avec l'exemple`, M.ideesVivantes(niv, []).length === niv.idees.length);
  for (const id of niv.idees) {
    if (id === niv.regle) continue;
    const ex = M.contreExemple(niv, id, []);
    vrai(`${e.id} / « ${niv.regles[id].texte} » : un test peut la tuer`, ex && niv.regles[id].f(ex.t) !== f(ex.t) && ex.machine === f(ex.t));
  }
  // deux idées de la liste ne disent jamais exactement pareil (sinon on ne pourrait pas prouver)
  for (let i = 0; i < niv.idees.length; i++) for (let j = i + 1; j < niv.idees.length; j++) {
    vrai(`${e.id} : « ${niv.regles[niv.idees[i]].texte} » et « ${niv.regles[niv.idees[j]].texte} » diffèrent`,
      !!B.desaccord(etages, niv.regles[niv.idees[i]].f, niv.regles[niv.idees[j]].f));
  }
  // la règle réécrite avec les briques est reconnue
  vrai(`${e.id} : la règle écrite en briques est acceptée`, M.contreExemple(niv, B.compiler(B.lire(e.m, e.r)), []) === null);
  // les mots montrés sont des mots de la liste
  if (e.m === 'mots') vrai(`${e.id} : l'exemple « ${e.ex} » est dans la liste de mots`, MOTS.includes(e.ex));
  // le français des règles
  for (const id of niv.idees) {
    const t = niv.regles[id].texte;
    vrai(`${e.id} : « ${t} » sans faute de liaison`, !/ à le | de le | que [aeiouy]| à les |  /i.test(t) && /^[A-ZÀ-Ý(]/.test(t));
  }
}
// pas deux règles pareilles dans un même monde
for (const m of B.ORDRE_MONDES) {
  const L = BIB.filter((e) => e.m === m && fs[e.id]);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    vrai(`${L[i].id} et ${L[j].id} : deux règles différentes`, !!B.desaccord(B.essaisDe(m), fs[L[i].id], fs[L[j].id]));
  }
}

// ---------- 2. La liste de mots ----------
const INTERDITS = ['mort', 'tuer', 'sang', 'caca', 'pipi', 'merde', 'con', 'cul', 'bete', 'idiot', 'nul', 'guerre', 'arme', 'fusil', 'peur', 'monstre', 'malade'];
vrai(`au moins 200 mots (${MOTS.length})`, MOTS.length >= 200);
vrai('pas de doublon dans les mots', new Set(MOTS).size === MOTS.length);
for (const w of MOTS) {
  vrai(`mot « ${w} » : des lettres seulement`, B.MOT_VALABLE.test(w));
  vrai(`mot « ${w} » : pas un mot interdit`, !INTERDITS.includes(B.normaliserMot(w)));
}
vrai('les mots ont toutes les lettres utiles (palindromes, ordre alphabétique…)', ['radar', 'kayak', 'bijou', 'chou'].every((w) => MOTS.includes(w)));

// ---------- 3. Le générateur ----------
let inventees = 0;
for (const m of B.ORDRE_MONDES) for (let k = 1; k <= 4; k++) for (let g = 1; g <= 6; g++) {
  const x = B.inventerMachine(m, k, g * 7919 + k);
  vrai(`générateur ${m} niveau ${k} graine ${g} : une machine`, !!x);
  if (!x) continue;
  inventees++;
  const f = B.compiler(x.regle);
  const tous = B.essaisDe(m);
  const part = B.partDeOui(f, B.echantillon(m));
  vrai(`générateur ${m}/${k}/${g} : ni toujours OUI ni toujours NON (${part.toFixed(3)})`, part >= 0.02 && part <= 0.98);
  vrai(`générateur ${m}/${k}/${g} : l'exemple dit OUI`, f(x.exemple) && B.MONDES[m].valable(x.exemple));
  if (m === 'mots') vrai(`générateur mots/${k}/${g} : l'exemple est un vrai mot`, MOTS.includes(x.exemple));
  vrai(`générateur ${m}/${k}/${g} : au plus ${k < 3 ? 2 : 3} lignes`, x.regle.l.length <= (k < 3 ? 2 : 3) && (k > 1 || x.regle.l.length === 1));
  for (const l of x.regle.l) if (x.regle.l.length > 1) vrai(`générateur ${m}/${k}/${g} : chaque ligne compte`, !!B.desaccord([B.echantillon(m)], f, B.compiler({ m, l: [l], c: [] })));
  for (const i of x.idees) {
    const gI = B.compiler(i);
    vrai(`générateur ${m}/${k}/${g} : l'idée « ${B.texteRegle(i)} » marche avec l'exemple`, gI(x.exemple));
    vrai(`générateur ${m}/${k}/${g} : l'idée « ${B.texteRegle(i)} » peut être tuée`, !!B.desaccord(tous, f, gI));
  }
  vrai(`générateur ${m}/${k}/${g} : même graine, même machine`, JSON.stringify(B.inventerMachine(m, k, g * 7919 + k)) === JSON.stringify(x));
}
vrai(`120 machines inventées (${inventees})`, inventees === 120);

// ---------- 4. Codes de partage ----------
for (const e of BIB) {
  const regle = B.lire(e.m, e.r);
  const code = B.coder({ regle, exemple: e.ex, nom: 'La machine de papa' });
  const d = B.decoder(code);
  vrai(`code ${e.id} : se relit`, d && JSON.stringify(d.regle) === JSON.stringify(regle) && JSON.stringify(d.exemple) === JSON.stringify(e.ex) && d.nom === 'La machine de papa');
  vrai(`code ${e.id} : court et sans caractère spécial (${code.length})`, code.length <= 80 && /^[A-Za-z0-9_-]+$/.test(code));
  vrai(`code ${e.id} : la règle ne se lit pas en clair`, !code.includes(e.id) && !/monte|pair/.test(code));
}
vrai('code abîmé refusé', B.decoder('nimportequoi') === null && B.decoder('') === null);
vrai('code avec un exemple qui ne va pas refusé', B.decoder(B.coder({ regle: B.lire('des', 'chaque pair'), exemple: [7, 8, 9] })) === null);

// ---------- 5. Machine du jour, score ----------
const j1 = A.machineDuJour('2026-12-11'), j1b = A.machineDuJour('2026-12-11'), j2 = A.machineDuJour('2026-12-12');
vrai('machine du jour : la même toute la journée', j1.texte === j1b.texte && JSON.stringify(j1.exemple) === JSON.stringify(j1b.exemple));
vrai('machine du jour : change le lendemain', j1.texte !== j2.texte || j1.monde !== j2.monde);
for (let d = 1; d <= 31; d++) { const x = A.machineDuJour(`2027-01-${String(d).padStart(2, '0')}`); vrai(`machine du jour 2027-01-${d}`, !!x && x.f(x.exemple)); }
vrai('score : 3 tests dont 2 NON, prouvée = 100 − 24 + 10 + 30', A.scoreDefi({ tests: 3, chercheNon: 2, prouvee: true }) === 116);
vrai('score : jamais négatif', A.scoreDefi({ tests: 40, chercheNon: 0, prouvee: false }) === 0);

// ---------- 6. Les briques : chaque sujet a des propriétés, chaque ligne possible se compile et s'écrit ----------
for (const m of B.ORDRE_MONDES) {
  const W = B.MONDES[m];
  W.sujets.forEach((s, si) => {
    const props = B.propsPour(m, si);
    vrai(`${m} / ${s.t || s.id} : des propriétés`, props.length > 0);
    for (const { p, i: pi } of props) for (let vi = 0; vi < (p.val ? p.val.length : 1); vi++) for (const neg of [0, 1]) {
      const regle = { m, l: [[si, neg, pi, vi]], c: [] };
      const t = B.texteRegle(regle);
      const f = B.compiler(regle);
      if (!/ à le | de le |undefined|null/.test(t) && typeof f(W.auHasard(Math.random)) === 'boolean') continue;
      vrai(`${m} : « ${t} »`, false);
    }
  });
}

// ---------- 7. Les règles en BLOCS (arbres) : mêmes réponses que les anciennes règles, codes, textes ----------
for (const e of BIB) {
  const plate = B.lire(e.m, e.r); const arbre = B.versArbre(plate);
  const etages = e.m === 'des' ? B.essaisDe('des') : [B.echantillon(e.m)];
  vrai(`blocs ${e.id} : l'arbre dit pareil que la règle`, !B.desaccord(etages, B.compiler(plate), B.compiler(arbre)));
  vrai(`blocs ${e.id} : même texte (au « , » près)`, B.texteRegle(arbre).replace(/, SAUF/g, ' SAUF').replace(/[()]/g, '').toLowerCase() === B.texteRegle(plate).replace(/[()]/g, '').toLowerCase());
  const d = B.decoder(B.coder({ regle: arbre, exemple: e.ex, nom: 'Blocs' }));
  vrai(`blocs ${e.id} : le code se relit`, d && JSON.stringify(d.regle) === JSON.stringify({ m: e.m, a: B.nettoyerArbre(arbre.a) }) && d.nom === 'Blocs');
}
{
  const L = (t) => ({ t: 'l', l: B.lire('nombres', t).l[0] });
  const r = { m: 'nombres', a: { t: 'et', e: [{ t: 'ou', e: [{ t: 'et', e: [L('e1 pair'), L('e2 pair')] }, L('e3 egal:7')] }, { t: 'sauf', e: [L('tout monte')] }, { t: 'une', e: [] }, { t: 'ou', e: [] }] } };
  const f = B.compiler(r);
  vrai('blocs imbriqués : (2, 4, 1) → OUI', f([2, 4, 1]) === true);
  vrai('blocs imbriqués : (2, 4, 6) → NON (ils montent)', f([2, 4, 6]) === false);
  vrai('blocs imbriqués : (1, 3, 7) → NON (7 au bout mais ils montent)', f([1, 3, 7]) === false);
  vrai('blocs imbriqués : (9, 1, 7) → OUI', f([9, 1, 7]) === true);
  vrai('blocs imbriqués : (1, 2, 3) → NON', f([1, 2, 3]) === false);
  const t = B.texteRegle(r);
  vrai(`blocs imbriqués : le texte (${t})`, t === '((Le 1er nombre est pair ET le 2e nombre est pair) OU le 3e nombre est égal à 7), SAUF SI les trois nombres montent');
  vrai('blocs : un C vide ne compte pas', B.texteRegle({ m: 'nombres', a: { t: 'et', e: [L('e1 pair'), { t: 'sauf', e: [] }] } }) === 'Le 1er nombre est pair');
  vrai('blocs : machine vide', B.texteRegle({ m: 'nombres', a: { t: 'et', e: [] } }) === '(aucune condition)' && B.nettoyerArbre({ t: 'et', e: [{ t: 'ou', e: [] }] }) === null);
  const code = B.coder({ regle: r, exemple: [2, 4, 1] });
  const d = B.decoder(code);
  vrai('blocs imbriqués : le code se relit et dit pareil', d && !B.desaccord([B.echantillon('nombres')], f, B.compiler(d.regle)));
  vrai('blocs : un code d\'arbre abîmé ne casse rien', [3, 6, 9, 12].every((k) => { const x = B.decoder(code.slice(0, -k)); return x === null || !!x.regle; }));
  // ancien code (règle des menus de 3 lignes) : toujours lisible, et migré vers les blocs sans changer les réponses
  const ancien = B.coder({ regle: B.lire('nombres', 'e1 sup:#2 ou e2 egal:7'), exemple: [9, 7, 9] });
  const da = B.decoder(ancien);
  vrai('ancien code : toujours lisible', !!da && !!da.regle.l);
  vrai('ancien code : migré vers les blocs, mêmes réponses', !B.desaccord([B.echantillon('nombres')], B.compiler(da.regle), B.compiler(B.versArbre(da.regle))));
  let profond = { t: 'l', l: B.lire('nombres', 'e1 pair').l[0] };
  for (let k = 0; k < B.PROFONDEUR_MAX + 2; k++) profond = { t: 'ou', e: [profond] };
  vrai('blocs : un arbre beaucoup trop profond est refusé au décodage', B.decoder(B.coder({ regle: { m: 'nombres', a: { t: 'et', e: [profond] } }, exemple: [2, 4, 1] })) === null);
}

// ---------- 8. Le mode scientifique (labo.js) : un modèle jugé par l'expérience, jamais par son texte ----------
{
  const LB = await imp('rayons/science/methode/labo.js');
  const { hasardGraine } = await imp('commun/outils.js');
  const regleL = (m, t) => B.lire(m, t);
  const arbreL = (m, t) => B.versArbre(B.lire(m, t));
  const L1 = (m, t) => ({ t: 'l', l: B.lire(m, t).l[0] });
  const echoue = (qs) => qs.findIndex((q) => q.modele !== q.oui);
  // la taille d'un modèle = le nombre de blocs dans la machine
  vrai('taille : une condition = 1 bloc', LB.tailleModele(regleL('nombres', 'chaque pair')) === 1);
  vrai('taille : 2 conditions + un SAUF SI = 3 blocs', LB.tailleModele(regleL('nombres', 'tout monte sauf chaque pair')) === 3);
  vrai('taille : un C vide ne compte pas', LB.tailleModele({ m: 'nombres', a: { t: 'et', e: [L1('nombres', 'e1 pair'), { t: 'ou', e: [] }] } }) === 1);
  vrai('taille : machine vide = 0', LB.tailleModele({ m: 'nombres', a: { t: 'et', e: [] } }) === 0);

  // (a) un modèle ÉQUIVALENT mais écrit autrement est accepté : n-pairs « chaque nombre est pair » ⇔ « aucun nombre n'est impair »
  const pairs = LB.machineParId('n-pairs');
  const autrement = { m: 'nombres', a: { t: 'et', e: [L1('nombres', 'chaque !impair')] } };
  const fA = B.compiler(autrement);
  vrai('équivalent : le texte est différent', B.texteRegle(autrement) !== pairs.texte);
  vrai('équivalent : d\'accord avec le carnet', LB.contreditCarnet(pairs, fA, [{ t: [1, 2, 4], oui: false }]) === null);
  vrai('équivalent : d\'accord sur tous les cas', LB.equivalent(pairs, fA));
  for (let g = 1; g <= 5; g++) {
    const qs = LB.poserQuestions(pairs, fA, [pairs.exemple], hasardGraine(g));
    vrai(`équivalent : résiste aux ${LB.NB_QUESTIONS} questions (graine ${g})`, qs.length === LB.NB_QUESTIONS && echoue(qs) < 0);
    vrai(`équivalent : des questions OUI et NON (graine ${g})`, qs.some((q) => q.oui) && qs.some((q) => !q.oui));
  }
  // un autre équivalent : « au moins un nombre est égal à 7 » ⇔ SAUF SI [chaque nombre ✘ égal à 7]
  const sept = LB.machineParId('n-sept');
  const sauf = { m: 'nombres', a: { t: 'et', e: [{ t: 'sauf', e: [L1('nombres', 'chaque !egal:7')] }] } };
  vrai('équivalent (SAUF SI) : accepté', LB.equivalent(sept, B.compiler(sauf)));
  vrai('simplicité : SAUF SI [une condition] = 2 blocs, plus que la machine (1)', LB.tailleModele(sauf) === 2 && LB.tailleReference(sept) === 1);

  // (b) une règle FAUSSE reçoit un contre-exemple : une question où le modèle se trompe, parmi les trois premières
  const faux = B.compiler(regleL('nombres', 'un egal:8'));
  for (let g = 1; g <= 5; g++) {
    const qs = LB.poserQuestions(sept, faux, [sept.exemple], hasardGraine(g));
    const k = echoue(qs);
    vrai(`fausse : un contre-exemple parmi les 3 premières questions (graine ${g}, ${k})`, k >= 0 && k < 3);
    vrai(`fausse : les questions sont des essais nouveaux et valables (graine ${g})`, qs.every((q) => B.MONDES.nombres.valable(q.t) && !LB.memeEssai(q.t, sept.exemple)) && new Set(qs.map((q) => JSON.stringify(q.t))).size === qs.length);
  }
  // contredit par le carnet : le contre-exemple est un essai de l'enfant
  const monte = LB.machineParId('n-monte');
  const c = LB.contreditCarnet(monte, B.compiler(regleL('nombres', 'chaque pair')), [{ t: [10, 12, 14], oui: true }, { t: [1, 2, 3], oui: true }]);
  vrai('carnet : « chaque pair » est contredit par l\'essai n° 2 (1 – 2 – 3)', c && c.i === 2 && c.oui === true && c.modele === false);
  vrai('carnet : l\'exemple de départ compte (n° 0)', LB.contreditCarnet(monte, B.compiler(regleL('nombres', 'chaque impair')), []).i === 0);

  // (c) simplification : un modèle juste mais trop gros, puis le plus simple
  const gros = { m: 'nombres', a: { t: 'et', e: [L1('nombres', 'chaque pair'), L1('nombres', 'chaque !impair')] } };
  vrai('simplification : le gros modèle est juste', LB.equivalent(pairs, B.compiler(gros)));
  vrai('simplification : 2 blocs > 1 (le plus simple connu)', LB.tailleModele(gros) === 2 && LB.tailleReference(pairs) === 1);
  vrai('simplification : la version simple a la taille de référence', LB.tailleModele(autrement) <= LB.tailleReference(pairs));
  vrai('même modèle : reconnu au blocs vides près', LB.memeModele(arbreL('nombres', 'chaque pair'), { m: 'nombres', a: { t: 'et', e: [L1('nombres', 'chaque pair'), { t: 'sauf', e: [] }] } }));

  // (d) « nouvelles questions » : un modèle SUR-AJUSTÉ (d'accord avec tout le carnet) tombe, puis un modèle révisé passe
  const carnet = [{ t: [10, 12, 14], oui: true }, { t: [6, 4, 2], oui: false }];
  const colle = B.compiler(regleL('nombres', 'tout pas:2'));
  vrai('sur-ajusté : d\'accord avec tout le carnet', LB.contreditCarnet(monte, colle, carnet) === null);
  const deja = LB.carnetComplet(monte, carnet).map((e) => e.t);
  for (let g = 1; g <= 5; g++) {
    const qs = LB.poserQuestions(monte, colle, deja, hasardGraine(g));
    vrai(`sur-ajusté : les nouvelles questions le cassent (graine ${g})`, echoue(qs) >= 0);
    const revise = B.compiler(regleL('nombres', 'tout monte'));
    const qs2 = LB.poserQuestions(monte, revise, [...deja, ...qs.map((q) => q.t)], hasardGraine(g + 10));
    vrai(`révisé : « tout monte » passe toutes les questions (graine ${g})`, echoue(qs2) < 0 && LB.contreditCarnet(monte, revise, [...carnet, ...qs.map((q) => ({ t: q.t, oui: q.oui }))]) === null);
  }
  // un modèle presque juste (« les trois nombres montent ET sont plus petits que 100 ») : seules de nouvelles sortes d'essais (grands nombres) le cassent
  const presque = B.compiler(regleL('nombres', 'tout monte et chaque inf:100'));
  const qsP = LB.poserQuestions(monte, presque, deja, hasardGraine(3));
  const kP = echoue(qsP);
  vrai(`presque juste : cassé par un essai avec un grand nombre (${kP >= 0 ? JSON.stringify(qsP[kP].t) : '-'})`, kP >= 0 && qsP[kP].t.some((x) => x >= 100));

  // (e) les cinq mondes, bibliothèque et machines inventées : questions valables, nouvelles, justes pour la machine elle-même
  for (const m of B.ORDRE_MONDES) {
    const machines = [LB.machineParId(A.parMonde(m)[4].id), LB.machineParId(`gen-${m}-2-4242`)];
    for (const x of machines) {
      vrai(`${m} / ${x.id} : retrouvée par son identifiant`, !!x && x.monde === m);
      const qs = LB.poserQuestions(x, x.f, [x.exemple], hasardGraine(9));
      vrai(`${m} / ${x.id} : ${LB.NB_QUESTIONS} questions valables et nouvelles`, qs.length === LB.NB_QUESTIONS && qs.every((q) => B.MONDES[m].valable(q.t) && !LB.memeEssai(q.t, x.exemple)));
      vrai(`${m} / ${x.id} : le vrai modèle résiste`, echoue(qs) < 0);
      const k = echoue(LB.poserQuestions(x, (t) => !x.f(t), [x.exemple], hasardGraine(9)));
      vrai(`${m} / ${x.id} : le modèle contraire tombe dès les premières questions`, k >= 0 && k < 3);
      const rival = x.regles[x.idees.find((id) => id !== 'regle')].f;
      vrai(`${m} / ${x.id} : une idée rivale tombe`, echoue(LB.poserQuestions(x, rival, [x.exemple], hasardGraine(2))) >= 0);
    }
  }
  // retrouver une machine pour reprendre une séance : bibliothèque, inventée, du jour, fabriquée, Wason
  const fab = B.coder({ regle: arbreL('mots', 'lder lettre:a'), exemple: 'panda', nom: 'Piège' });
  for (const id of ['n-monte', 'gen-des-3-99', 'jour-2026-12-13', `fab-${fab}`, 'wason']) {
    const x = LB.machineParId(id);
    vrai(`machineParId(${id.slice(0, 20)})`, !!x && x.id === id && x.f(x.exemple));
  }
  vrai('machineParId : inconnue → null', LB.machineParId('nimportequoi') === null && LB.machineParId('fab-abime') === null);
  const w = LB.machineWason();
  vrai('Wason : 2 – 4 – 6 → OUI, 6 – 4 – 2 → NON, 1 – 2 – 3 → OUI', w.f([2, 4, 6]) && !w.f([6, 4, 2]) && w.f([1, 2, 3]) && LB.tailleReference(w) === 1);
  // bilan : pas une note
  const bl = LB.bilanLabo({ essais: [{ t: [1, 2, 3], oui: true }, { t: [3, 2, 1], oui: false, q: true }], versions: [{ taille: 2, issue: 'question' }, { taille: 1, issue: 'solide', simple: true }] });
  vrai('bilan : essais, questions, versions, taille', bl.essais === 1 && bl.questions === 1 && bl.versions === 2 && bl.taille === 1 && bl.solide && bl.simple && !('note' in bl));
}

// ---------- 9. Le plan d'expérience (machines.js : evaluerPlan, ideesCompatibles, nbNonPredits, analyserPlan) ----------
{
  const LB = await imp('rayons/science/methode/labo.js');
  const w0 = M.NIVEAUX[0]; // 2 – 4 – 6, règle « monte »
  const T = true, F = false;
  const P1 = [[8, 10, 12], [1, 3, 5], [1, 2, 3], [10, 8, 6], [0, 50, 99], [97, 98, 99]].map((t, i) => ({ t, pari: [T, T, F, F, F, F][i] }));
  const r = M.evaluerPlan(w0, P1);
  vrai('evaluerPlan : une ligne par ligne du plan', r.lignes.length === 6 && r.lignes.every((l, i) => l.t === P1[i].t && l.pari === P1[i].pari));
  vrai('evaluerPlan : oui = réponse de la machine', r.lignes.map((l) => l.oui).join() === [T, T, T, F, T, T].join());
  vrai('evaluerPlan : ok = (pari === oui)', r.lignes.every((l) => l.ok === (l.pari === l.oui)));
  vrai('evaluerPlan : réfutée par les lignes 2, 4, 5', r.refutee && r.refutantes.join() === '2,4,5');
  const r2 = M.evaluerPlan(w0, [{ t: [0, 1, 99], pari: T }, { t: [99, 98, 0], pari: F }, { t: [42, 42, 42], pari: F }]);
  vrai('evaluerPlan : plan qui résiste (nombres de 0 à 99)', !r2.refutee && r2.refutantes.length === 0 && r2.lignes.every((l) => l.ok));
  vrai('evaluerPlan : plan vide', (() => { const x = M.evaluerPlan(w0, []); return x.lignes.length === 0 && !x.refutee; })());
  vrai('evaluerPlan : ne change pas le plan', P1.every((l) => !('oui' in l)));
  // idées compatibles : calculées avec les PARIS, sans la machine
  vrai('ideesCompatibles : plan vide = idées qui marchent avec l\'exemple', M.ideesCompatibles(w0, []).join() === w0.idees.join());
  vrai('ideesCompatibles : le plan P1 ne laisse que « +2 »', M.ideesCompatibles(w0, P1).join() === 'plus2');
  const confirme = [{ t: [8, 10, 12], pari: T }, { t: [20, 22, 24], pari: T }];
  vrai('ideesCompatibles : un plan qui ne fait que confirmer laisse 5 idées', M.ideesCompatibles(w0, confirme).join() === 'plus2,pairs,moyenne,monte,differents');
  const machineMenteuse = { ...w0, regle: 'pairs' };
  vrai('ideesCompatibles : ne regarde pas la machine', M.ideesCompatibles(machineMenteuse, P1).join() === M.ideesCompatibles(w0, P1).join());
  vrai('ideesCompatibles : l\'exemple de départ compte', M.ideesCompatibles({ ...w0, exemple: [1, 2, 50] }, []).join() === 'monte,differents');
  vrai('ideesCompatibles : nombres de 0 à 99', M.ideesCompatibles(w0, [{ t: [0, 98, 99], pari: T }, { t: [99, 0, 0], pari: F }]).join() === 'monte,differents');
  // le compteur des NON
  vrai('nbNonPredits', M.nbNonPredits(P1) === 4 && M.nbNonPredits(confirme) === 0 && M.nbNonPredits([]) === 0);
  vrai('nbNonPredits = bilan().chercheNon', M.nbNonPredits(P1) === M.bilan(P1).chercheNon);
  // l'analyse du PLAN, avant de lancer (sans la machine) : rivales, concluant, lignes inutiles / doublons
  const P3 = [[8, 10, 12], [5, 5, 17], [1, 2, 3], [20, 22, 24]].map((t) => ({ t }));
  const a3 = M.analyserPlan(w0, 'plus2', P3);
  vrai('analyserPlan : paris déduits de l\'idée', a3.lignes.map((l) => l.pari).join() === [T, F, F, T].join() && a3.lignes.every((l, i) => l.t === P3[i].t));
  vrai('analyserPlan : « trois nombres pairs » n\'est pas séparée', a3.rivales.join() === 'pairs' && !a3.concluant);
  vrai('analyserPlan : 5 – 5 – 17 inutile (toutes les idées disent NON)', a3.lignes[1].inutile && a3.lignes[1].separe.length === 0);
  vrai('analyserPlan : ce que sépare chaque ligne', a3.lignes[0].separe.join() === 'somme,moins10' && a3.lignes[2].separe.join() === 'moyenne,somme,monte,differents,moins10');
  vrai('analyserPlan : doublons (8-10-12 et 20-22-24 font le même travail que les autres)', a3.lignes[0].doublon && a3.lignes[3].doublon && !a3.lignes[2].doublon && !a3.lignes[0].inutile);
  vrai('analyserPlan : l\'idée elle-même n\'est jamais rivale', a3.rivales.every((id) => id !== 'plus2') && a3.lignes.every((l) => !l.separe.includes('plus2')));
  const a4 = M.analyserPlan(w0, 'plus2', [...P3, { t: [4, 8, 12] }]);
  vrai('analyserPlan : un test de plus suffit à tout départager', a4.concluant && a4.rivales.length === 0 && a4.lignes[4].separe.includes('pairs') && !a4.lignes[4].doublon);
  vrai('analyserPlan : plan vide = toutes les idées en jeu sont rivales', M.analyserPlan(w0, 'monte', []).rivales.join() === 'plus2,pairs,moyenne,somme,differents,moins10');
  vrai('analyserPlan : n\'utilise pas la machine', JSON.stringify(M.analyserPlan({ ...w0, regle: 'pairs' }, 'plus2', P3)) === JSON.stringify(a3));
  vrai('analyserPlan : nombres de 0 à 99', (() => { const x = M.analyserPlan(w0, 'monte', [{ t: [0, 98, 99] }, { t: [99, 0, 0] }, { t: [0, 1, 2] }]); return x.lignes.map((l) => l.pari).join() === [T, F, T].join() && x.rivales.join() === 'differents'; })());
  vrai('analyserPlan : l\'exemple de départ compte', M.analyserPlan({ ...w0, exemple: [1, 2, 50] }, 'monte', []).rivales.join() === 'differents');
  // une machine de l'atelier (briques), nombres de 0 à 99
  const wa = LB.machineWason();
  const PA = [[0, 1, 2], [99, 50, 0], [10, 20, 99], [7, 7, 7], [3, 60, 61]].map((t) => ({ t, pari: wa.regles.idee1.f(t) }));
  const ra = M.evaluerPlan(wa, PA);
  vrai('atelier : chaque ligne est valable', PA.every((l) => M.valable(wa, l.t)));
  vrai('atelier : evaluerPlan avec une idée des briques (« +2 »)', ra.refutee && ra.lignes.every((l) => l.oui === wa.f(l.t)) && ra.refutantes.every((i) => wa.f(PA[i].t) !== PA[i].pari));
  vrai('atelier : l\'idée qui a fait les paris est compatible', M.ideesCompatibles(wa, PA).includes('idee1'));
  // une idée écrite avec les blocs (une fonction) : les idées de la liste qui disent exactement pareil ne sont pas rivales
  const ab = M.analyserPlan(wa, B.compiler(B.lire('nombres', 'tout monte')), [{ t: [1, 2, 3] }, { t: [3, 2, 1] }, { t: [0, 50, 99] }]);
  vrai('atelier : idée en blocs = la règle → la règle n\'est pas une rivale', !ab.rivales.includes('regle') && ab.lignes.every((l) => !l.separe.includes('regle')));
  vrai('atelier : idée en blocs, paris déduits', ab.lignes.map((l) => l.pari).join() === [T, F, T].join());
  const ab2 = M.analyserPlan(wa, 'idee1', [{ t: [1, 3, 5] }]);
  vrai('atelier : idée de la liste, rivales', !ab2.rivales.includes('idee1') && ab2.rivales.length > 0 && !ab2.concluant);
  // compatibilité : les anciennes fonctions gardent leurs signatures et leurs réponses
  vrai('anciennes fonctions : mêmes signatures', M.repondre.length === 2 && M.valable.length === 2 && M.ideesVivantes.length === 2 && M.eliminees.length === 3 && M.bilan.length === 1 && M.contreExemple.length === 3);
  vrai('anciennes fonctions : mêmes réponses', M.repondre(w0, [1, 2, 3]) === true && M.valable(w0, [0, 99, 50]) && !M.valable(w0, [1, 2]) && M.ideesVivantes(w0, [{ t: [1, 2, 3], oui: true }]).join() === 'moyenne,somme,monte,differents,moins10'
    && M.eliminees(w0, ['plus2', 'monte'], { t: [1, 2, 3], oui: true }).join() === 'plus2' && M.contreExemple(w0, 'monte', []) === null && M.bilan([{ t: [1, 2, 3], oui: true, pari: false }]).surprises === 1);
}

// ---------- 10. L'inventaire des règles (univers.js, données de tools/univers-regles.mjs) ----------
{
  const UV = await imp('rayons/science/methode/univers.js');
  const LB = await imp('rayons/science/methode/labo.js');
  let t0 = performance.now();
  const U = await M.chargerUnivers();
  const tCharge = performance.now() - t0;
  vrai(`inventaire : plus de 1 135 lignes simples (${U.L}) et des paires (${U.C})`, U.L >= 1135 && U.C > 1000 && U.total === U.L + U.C + U.extras.length);
  vrai('inventaire : chargé une seule fois', (await M.chargerUnivers()) === U);
  // chaque ligne que les blocs peuvent composer (monde nombres) est dans l'inventaire (même réponses sur une grille)
  const G = []; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) for (let c = -6; c <= 6; c++) G.push([a, b, c]);
  const sigG = (f) => G.map((t) => (f(t) ? '1' : '0')).join('');
  const dansU = new Set(); for (let k = 0; k < U.L; k++) dansU.add(sigG(UV.regleUnivers(U, k).f));
  const NB = B.MONDES.nombres; let lignesBlocs = 0, absentes = 0;
  NB.sujets.forEach((s, si) => { for (const { p, i: pi } of B.propsPour('nombres', si)) for (let vi = 0; vi < (p.val ? p.val.length : 1); vi++) for (const neg of [0, 1]) {
    lignesBlocs++; const sg = sigG(B.compiler({ m: 'nombres', l: [[si, neg, pi, vi]], c: [] }));
    if (!/^0+$|^1+$/.test(sg) && !dansU.has(sg)) absentes++;
  } });
  vrai(`inventaire : les ${lignesBlocs} lignes des blocs y sont toutes (${absentes} absente(s))`, absentes === 0 && lignesBlocs >= 1824);
  // les machines existantes : bibliothèque (nombres) et « La machine mystère »
  const absBib = A.BIBLIOTHEQUE.filter((e) => e.m === 'nombres' && UV.trouverDansUnivers(U, B.compiler(B.lire('nombres', e.r))) < 0).map((e) => e.id);
  vrai(`inventaire : toutes les règles de la bibliothèque y sont (${absBib.join(', ') || 'oui'})`, absBib.length === 0);
  const absLivre = Object.keys(M.REGLES).filter((id) => M.NIVEAUX.some((n) => n.genre === 'nombres' && n.idees.includes(id)) && UV.trouverDansUnivers(U, M.REGLES[id].f) < 0);
  vrai(`inventaire : les règles de « La machine mystère » y sont (${absLivre.join(', ') || 'oui'})`, absLivre.length === 0);
  vrai('inventaire : une règle hors inventaire → -1', UV.trouverDansUnivers(U, ([a, b, c]) => a * 7 + b === c * 3 + 1) === -1);
  // chaque règle : une phrase, des blocs, une taille
  for (const k of [0, U.L - 1, U.L, U.L + U.C - 1, U.total - 1]) {
    const x = UV.regleUnivers(U, k);
    vrai(`inventaire : règle n° ${k} lisible et en blocs (« ${x.texte} »)`, /^[A-ZÀ-Ý(]/.test(x.texte) && B.tailleRegle(x.regle) === x.taille && typeof x.f([1, 2, 3]) === 'boolean');
  }
  // de 0 à 99 (et -99) : valable, écrit, analysé
  vrai('0 à 99 : valable et écrit', M.valable(M.NIVEAUX[0], [-99, 0, 99]) && B.MONDES.nombres.valable([-99, 0, 99]) && M.ecrireNombres([0, 50, 99]) === '0 – 50 – 99');
  // l'analyse avec l'inventaire
  const w = LB.machineWason();
  const plan = [[8, 10, 12], [20, 22, 24], [5, 5, 17], [1, 2, 3], [4, 8, 12], [3, 5, 7]].map((t) => ({ t }));
  const temps = [];
  let a;
  for (let i = 0; i < 5; i++) { t0 = performance.now(); a = M.analyserPlan(w, 'idee1', plan, U); temps.push(performance.now() - t0); }
  const tAnalyse = Math.max(...temps.slice(1));
  vrai(`analyse avec l'inventaire en moins de 200 ms (${tAnalyse.toFixed(1)} ms ; chargement ${tCharge.toFixed(0)} ms)`, tAnalyse < 200);
  vrai('analyse : sans l\'inventaire, même réponse qu\'avant', JSON.stringify(M.analyserPlan(w, 'idee1', plan)) === JSON.stringify({ rivales: a.rivales, concluant: a.rivales.length === 0, lignes: a.lignes }));
  vrai('analyse : taille de l\'idée « +2 » = 1 bloc', a.tailleIdee === 1);
  vrai('analyse : des rivales aussi simples (« le 2e = le 1er + 2 »…), donc pas concluant', !a.concluant && a.nbRivalesSimples >= 1 && a.rivalesSimples.length <= 3 && a.rivalesSimples.every((x) => x.taille <= 1) && a.rivalesSimples.some((x) => /le 1er \+ 2/.test(x.texte)));
  vrai('analyse : des règles plus compliquées collent toujours (2 exemples)', a.rivalesCompliquees.n > 0 && a.rivalesCompliquees.exemples.length === 2 && a.rivalesCompliquees.exemples.every((x) => x.taille > 1));
  vrai('analyse : collent = simples + compliquées, idée exclue', a.collent === a.nbRivalesSimples + a.rivalesCompliquees.n && !a.rivalesSimples.some((x) => /celui d'avant \+ 2$/.test(x.texte)) && a.inventaire === U.total);
  vrai('analyse : chaque rivale prédit les paris et dit OUI à l\'exemple', [...a.rivalesSimples, ...a.rivalesCompliquees.exemples].every((x) => { const g = UV.regleUnivers(U, x.k).f; return g(w.exemple) && a.lignes.every((l) => g(l.t) === l.pari); }));
  const fort = [[1, 2, 3], [3, 2, 1], [-5, 0, 99], [10, 9, 50], [5, 5, 6], [0, 1, 0], [-99, -98, -97], [50, 60, 55], [7, 8, 90], [90, 91, 92]].map((t) => ({ t }));
  const af = M.analyserPlan(w, 'regle', fort, U);
  vrai(`analyse : un plan de 10 tests départage « monte » de toutes les règles d'un bloc (concluant, ${af.rivalesCompliquees.n} plus compliquées collent)`, af.concluant && af.nbRivalesSimples === 0 && af.rivalesCompliquees.n > 0);
  const ab = M.analyserPlan(w, B.lire('nombres', 'tout monte et e1 inf:#2'), fort, U);
  vrai('analyse : une idée en briques (2 blocs, qui dit pareil que « monte ») → taille 2, « monte » n\'est pas une rivale (c\'est la même règle)', ab.tailleIdee === 2 && !ab.rivalesSimples.some((x) => x.texte === 'Les trois nombres montent'));
  vrai('analyse : une fonction seule = 1 bloc (ou la taille donnée)', M.analyserPlan(w, w.f, fort, U).tailleIdee === 1 && M.analyserPlan(w, w.f, fort, U, { taille: 3 }).tailleIdee === 3);
  vrai('analyse : l\'inventaire ne s\'applique pas aux autres mondes', !('inventaire' in M.analyserPlan(M.NIVEAUX[4], 'unRond', [{ t: ['rond-bleu', 'carre-bleu', 'carre-bleu'] }], U)));
  console.log(`Inventaire : ${U.total} règles (${U.L} lignes, ${U.C} paires, ${U.extras.length} de la bibliothèque) ; analyse ${tAnalyse.toFixed(1)} ms, chargement ${tCharge.toFixed(0)} ms`);
}

// ---------- 11. API utilisée par la boîte magique (boite/) : formes FIGÉES — ne pas casser ----------
// Si ce test tombe, la boîte magique (branche boite-magique) risque de casser : ajouter des champs, oui ; en enlever ou
// en changer le type, non. Voir RELEVE.md « API utilisée par boite/ ».
{
  const LB = await imp('rayons/science/methode/labo.js');
  const forme = (x, k = '') => (k === 'regle' ? typeof x : Array.isArray(x) ? (x.length ? [forme(x[0])] : []) : x === null ? 'null'
    : typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((c) => [c, forme(x[c], c)])) : typeof x);
  const egal = (nom, x, attendu) => vrai(`API boîte : forme de ${nom} (${JSON.stringify(forme(x))})`, JSON.stringify(forme(x)) === JSON.stringify(attendu));
  const U = await M.chargerUnivers();
  const w = LB.machineWason(), w0 = M.NIVEAUX[0];
  const P = [[-99, 0, 99], [1, 2, 3], [3, 2, 1], [5, 5, 5]];
  const ligneT = { t: ['number'] };
  egal('evaluerPlan', M.evaluerPlan(w, P.map((t) => ({ t, pari: true }))), { lignes: [{ ok: 'boolean', oui: 'boolean', pari: 'boolean', ...ligneT }], refutantes: ['number'], refutee: 'boolean' });
  const regleU = { k: 'number', regle: 'object', taille: 'number', texte: 'string' };
  egal('analyserPlan (avec l\'inventaire)', M.analyserPlan(w, 'idee1', P.map((t) => ({ t })), U), {
    collent: 'number', concluant: 'boolean', inventaire: 'number',
    lignes: [{ doublon: 'boolean', inutile: 'boolean', pari: 'boolean', separe: ['string'], ...ligneT }],
    nbRivalesSimples: 'number', rivales: ['string'], rivalesCompliquees: { exemples: [regleU], n: 'number' }, rivalesSimples: [regleU], tailleIdee: 'number',
  });
  egal('analyserPlan (sans inventaire)', M.analyserPlan(w0, 'plus2', P.map((t) => ({ t }))), { concluant: 'boolean', lignes: [{ doublon: 'boolean', inutile: 'boolean', pari: 'boolean', separe: ['string'], ...ligneT }], rivales: ['string'] });
  egal('nbNonPredits', M.nbNonPredits([{ t: [1, 2, 3], pari: false }]), 'number');
  egal('contreExemple', M.contreExemple(w0, 'plus2', []), { deja: 'boolean', idee: 'boolean', machine: 'boolean', ...ligneT });
  vrai('API boîte : contreExemple de la bonne règle = null', M.contreExemple(w0, 'monte', []) === null);
  egal('bilan', M.bilan([{ t: [1, 2, 3], oui: true, pari: false }]), { chercheNon: 'number', n: 'number', nonRecus: 'number', surprises: 'number' });
  vrai('API boîte : signatures', M.evaluerPlan.length === 2 && M.nbNonPredits.length === 1 && M.contreExemple.length === 3 && M.bilan.length === 1 && M.analyserPlan.length >= 3 && typeof M.chargerUnivers === 'function');
}

// répartition (pour le rapport)
console.log('Règles par monde et niveau (🌱 🌿 🌶️ 🔥) :');
for (const m of B.ORDRE_MONDES) console.log(`  ${m.padEnd(8)} ${repartition[m].join(' / ')}  = ${repartition[m].reduce((a, b) => a + b)}`);
if (erreurs.length) { console.log(erreurs.slice(0, 80).join('\n')); console.log(`${n} vérifications, ${erreurs.length} erreur(s)`); process.exit(1); }
console.log(`${n} vérifications, aucune erreur`);
