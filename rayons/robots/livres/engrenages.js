// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Engrenages : vite ou fort ? » : compter les dents, le sens qui s'inverse et la roue folle,
// petit mène grand (plus lent, plus fort), le réducteur à étages, le défi, le vélo, l'histoire.
// Les engrenages dessinés tournent vraiment ensemble : chaque roue suit la précédente selon le rapport des dents (calculs.js).
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, schema, grands, s, mot, fixe, avantDeVoir } from '../moteurs/dessins.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { F, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const PIGNON = mot('pignon', 'La plus petite des deux roues dentées qui s\'engrènent.');
const ENGRENER = mot('s\'engrènent', 'Les dents de l\'une entrent dans les creux de l\'autre : quand l\'une tourne, elle pousse l\'autre.');
const RAPPORT = mot('rapport', 'Combien de fois plus vite (ou plus lentement) tourne une roue par rapport à l\'autre.');
const COUPLE = mot('couple', 'La force qui fait tourner. Une clé à molette longue donne plus de couple : on dévisse plus facilement.');
const TPM_MOTEUR = 6000; // tours par minute : la vitesse du petit moteur dans tout le livre (même modèle que « Plus vite, moins vite » à 3 V)

/** Le contour d'une roue dentée (dents en trapèze) */
function contourRoue(n, r, m) {
  const pts = [];
  const ext = r + m, int = r - 1.25 * m;
  for (let k = 0; k < n; k++) {
    const a = (2 * Math.PI * k) / n, d = Math.PI / n;
    for (const [aa, rr] of [[a - d * 0.5, int], [a - d * 0.3, ext], [a + d * 0.3, ext], [a + d * 0.5, int]]) pts.push(`${(rr * Math.cos(aa)).toFixed(1)},${(-rr * Math.sin(aa)).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

/**
 * Une rangée d'engrenages qui tournent ensemble.
 * roues : [{ n, axe? }] ; axe: 'meme' = sur le même axe que la précédente (réducteur), sinon elle s'engrène avec la précédente.
 * Renvoie { svg, tourner(dθ), angleDe(i), tours(i) }.
 */
function rangee(roues, { W = 520, H = 260, m = 3.2, transparence = 1, couleurs = ['#e08a1a', '#3d6fb5', '#2e8b57', '#c2477f', '#7d4fb3', '#8a5a33'] } = {}) {
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${roues.length} roues dentées qui tournent ensemble` }), W, H);
  // positions : on aligne les axes de gauche à droite
  let x = 0; const pos = [];
  roues.forEach((r, i) => {
    const rayon = (m * r.n) / 2;
    if (i === 0) x = rayon + m * 2;
    else if (r.axe !== 'meme') x += (m * roues[i - 1].n) / 2 + rayon;
    pos.push({ x, rayon });
  });
  const largeur = x + pos[pos.length - 1].rayon + m * 2;
  const echelle = Math.min(1, (W - 20) / largeur);
  const g = s('g', { transform: `translate(${(W - largeur * echelle) / 2} ${H / 2}) scale(${echelle})` });
  S.append(g);
  const formes = roues.map((r, i) => {
    const f = s('g', {}, s('path', { d: contourRoue(r.n, pos[i].rayon, m), fill: couleurs[i % couleurs.length], stroke: '#333', 'stroke-width': 1.2, 'fill-opacity': transparence }),
      s('circle', { r: Math.max(5, pos[i].rayon * 0.18), fill: '#fff', stroke: '#333', 'stroke-width': 1.2 }),
      s('line', { x1: 0, y1: 0, x2: pos[i].rayon * 0.75, y2: 0, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    const etiquette = r.axe === 'meme' || roues[i + 1]?.axe === 'meme' ? null : s('text', { x: pos[i].x, y: pos[i].rayon + m + 18, 'text-anchor': 'middle', class: 'etiq-rob', texte: `${r.n} dents` });
    g.append(f); if (etiquette) g.append(etiquette);
    return f;
  });
  // angles : la roue 0 mène ; chaque roue suit la précédente
  const angles = roues.map(() => 0);
  const cumul = roues.map(() => 0);
  function majAngles(a0) {
    angles[0] = a0;
    for (let i = 1; i < roues.length; i++) {
      if (roues[i].axe === 'meme') angles[i] = angles[i - 1];
      else angles[i] = Math.PI + Math.PI / roues[i].n - (angles[i - 1] * roues[i - 1].n) / roues[i].n;
    }
    formes.forEach((f, i) => f.setAttribute('transform', `translate(${pos[i].x} 0) rotate(${(-angles[i] * 180) / Math.PI})`));
  }
  // vitesses relatives (pour compter les tours sans erreur d'arrondi)
  const relative = [1];
  for (let i = 1; i < roues.length; i++) relative.push(roues[i].axe === 'meme' ? relative[i - 1] : (-relative[i - 1] * roues[i - 1].n) / roues[i].n);
  majAngles(0);
  return {
    svg: S, relative,
    tourner(d) { cumul[0] += d; for (let i = 1; i < roues.length; i++) cumul[i] = cumul[0] * relative[i]; majAngles(angles[0] + d); },
    tours: (i) => cumul[i] / (2 * Math.PI),
    remettre() { cumul.fill(0); majAngles(0); },
  };
}

/** Anime une rangée : vitesse en tours par seconde de la première roue ; renvoie un arrêt */
function animer(app, R, toursParSeconde = 0.25, quand) {
  let dernier = performance.now();
  const boucle = (t) => {
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
    if (app.vitesse !== 0) R.tourner(2 * Math.PI * (app.vitesse ?? toursParSeconde) * dt);
    if (quand) quand();
    app.anim = requestAnimationFrame(boucle);
  };
  app.anim = requestAnimationFrame(boucle);
}

// ====================================================================
//  Page 1 : compter les tours
// ====================================================================
function compter(app, livre) {
  app.vider(); app.titre('Deux roues dentées');
  const R = rangee([{ n: 12 }, { n: 24 }]);
  const sortie = el('div');
  app.vitesse = 0;
  const maj = () => sortie.replaceChildren(grands([['petite (12 dents)', `${fixe(Math.abs(R.tours(0)), 2)} tour`], ['grande (24 dents)', `${fixe(Math.abs(R.tours(1)), 2)} tour`]]));
  let cible = null;
  animer(app, R, 0, () => {
    if (cible !== null) {
      const reste = cible - R.tours(0);
      if (reste <= 0.0005) { app.vitesse = 0; cible = null; livre.signaler('unTour', { grande: Math.abs(R.tours(1)) }); }
      else app.vitesse = Math.min(0.5, reste * 3 + 0.05);
    }
    maj();
  });
  const unTour = () => { R.remettre(); cible = 1; };
  const commandes = el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: unTour }, '↻ Un tour de la petite'), el('button', { onclick: () => { cible = null; app.vitesse = app.vitesse ? 0 : 0.3; } }, '⏯ Tourner / arrêter'), el('button', { class: 'petit', onclick: () => { cible = null; app.vitesse = 0; R.remettre(); } }, 'Remettre à zéro'));
  app.corps.append(R.svg, sortie, commandes);
  app.compter = { unTour, R, boutons: [...commandes.querySelectorAll('button')] };
}

// ====================================================================
//  Page 2 : le sens, et la roue folle
// ====================================================================
function sens(app, livre) {
  app.vider(); app.titre('Dans quel sens ?');
  const etat = { folle: false };
  const zone = el('div');
  function construire() {
    cancelAnimationFrame(app.anim);
    const roues = etat.folle ? [{ n: 16 }, { n: 12 }, { n: 24 }] : [{ n: 16 }, { n: 24 }];
    const R = rangee(roues);
    app.vitesse = 0.2;
    zone.replaceChildren(R.svg, el('p', { class: 'q-rob' }, etat.folle ? 'Trois roues : la première et la dernière tournent dans le même sens ! La roue du milieu ne change pas la vitesse de la dernière : seules la première (16 dents) et la dernière (24 dents) comptent.' : 'Deux roues : quand la première tourne dans un sens, la seconde tourne dans l\'autre.'));
    animer(app, R, 0.2);
  }
  const bouton = el('button', { onclick: () => { etat.folle = !etat.folle; construire(); } }, '➕ Ajouter / enlever une roue au milieu');
  app.corps.append(zone, el('div', { class: 'rangee' }, bouton));
  app.sens = { folle(v) { etat.folle = v; construire(); }, bouton };
  construire();
}

// ====================================================================
//  Page 3 : le simulateur — vite ou fort ?
// ====================================================================
function simulateur(app, livre) {
  app.vider(); app.titre('Le simulateur : vite ou fort ?');
  const etat = livre.lire('simu', { a: 12, b: 36 });
  const zone = el('div');
  const sortie = el('div');
  let attente = false; // hypothèse d'abord : les boutons de dents attendent le verrou
  const choix = (cle, texte) => el('div', { class: 'choix-dents' }, el('b', {}, texte), el('div', { class: 'rangee' }, ...C.ROUES.map((n) => el('button', { class: 'petit', disabled: attente, 'aria-pressed': String(etat[cle] === n), 'data-dents': `${cle}${n}`, onclick: () => regler({ [cle]: n }) }, String(n)))));
  const zoneChoix = el('div');
  function regler(e) {
    Object.assign(etat, e); livre.garder('simu', etat);
    cancelAnimationFrame(app.anim);
    const R = rangee([{ n: etat.a }, { n: etat.b }]);
    app.vitesse = 0.25;
    animer(app, R, 0.25);
    const p = C.paire(etat.a, etat.b);
    const plus = p.vitesse > 1 ? 'plus vite' : p.vitesse < 1 ? 'plus lentement' : 'aussi vite';
    zone.replaceChildren(R.svg);
    sortie.replaceChildren(grands([['moteur', `${nombre(TPM_MOTEUR, 0)} tours/min`], ['roue de sortie', `${nombre(C.toursSortie(TPM_MOTEUR, p.vitesse), 0)} tours/min`], ['vitesse', p.vitesse >= 1 ? `× ${nombre(p.vitesse, 2)}` : `÷ ${nombre(p.force, 2)}`], ['force pour tourner', p.force >= 1 ? `× ${nombre(p.force, 2)}` : `÷ ${nombre(p.vitesse, 2)}`]]),
      el('p', { class: 'q-rob', html: `La roue du moteur a <b>${etat.a}</b> dents, celle de sortie <b>${etat.b}</b>. Pendant que le moteur fait 1 tour, la sortie fait ${etat.a} ÷ ${etat.b} = <b>${nombre(p.vitesse, 2)}</b> tour : elle tourne ${plus}, et ${p.force > 1 ? 'plus fort' : p.force < 1 ? 'moins fort' : 'pareil'}.` }));
    zoneChoix.replaceChildren(choix('a', 'Roue du moteur :'), choix('b', 'Roue de sortie :'));
    livre.signaler('simu', { ...etat });
  }
  app.corps.append(zone, sortie, zoneChoix, el('p', { class: 'etiquette' }, `Le moteur tourne à ${nombre(TPM_MOTEUR, 0)} tours par minute (le modèle du livre « Plus vite, moins vite », à 3 V). On oublie les frottements : un vrai engrenage perd un peu de force.`));
  app.simu = { regler, attendre(v) { attente = v; for (const b of zoneChoix.querySelectorAll('button')) b.disabled = v; } };
  regler({});
}

// ====================================================================
//  Page 4 : le réducteur à étages
// ====================================================================
function reducteur(app, livre) {
  app.vider(); app.titre('Le réducteur : des étages');
  const etat = { etages: 2 };
  const zone = el('div'); const sortie = el('div');
  function regler(k) {
    etat.etages = k;
    cancelAnimationFrame(app.anim);
    const roues = [{ n: 8 }];
    for (let i = 0; i < k; i++) { roues.push({ n: 40 }); if (i < k - 1) roues.push({ n: 8, axe: 'meme' }); }
    const R = rangee(roues, { m: 4.4, H: 280, transparence: 0.7 });
    app.vitesse = 0.6;
    animer(app, R, 0.6);
    const r = C.etages(Array.from({ length: k }, () => [8, 40]));
    zone.replaceChildren(R.svg);
    sortie.replaceChildren(grands([['étages', k], ['moteur', `${nombre(TPM_MOTEUR, 0)} tours/min`], ['sortie', `${nombre(C.toursSortie(TPM_MOTEUR, r.vitesse), 1)} tours/min`], ['force', `× ${nombre(r.force, 0)}`]]));
    livre.signaler('etages', { k });
  }
  const boutons = [1, 2, 3].map((k) => el('button', { onclick: () => regler(k) }, `${k} étage${k > 1 ? 's' : ''}`));
  app.corps.append(zone, sortie, el('div', { class: 'rangee' }, ...boutons),
    el('p', { class: 'etiquette' }, 'Dans chaque étage, une petite roue de 8 dents mène une grande de 40. La grande est collée à la petite de l\'étage suivant, sur le même axe (on les voit l\'une sur l\'autre, comme si elles étaient transparentes). Les étiquettes : la toute première roue a 8 dents, chaque grande roue 40.'));
  app.reducteur = { regler, boutons };
  regler(2);
}

// ====================================================================
//  Page 5 : le défi
// ====================================================================
const DEFIS = [
  { v: 1 / 3, t: 'La roue du robot doit tourner <b>3 fois plus lentement</b> que le moteur.' },
  { v: 2, t: 'Le ventilateur doit tourner <b>2 fois plus vite</b> que le moteur.' },
  { v: 1 / 5, t: 'Le treuil doit être <b>5 fois plus fort</b> (donc 5 fois plus lent).' },
  { v: 3 / 2, t: 'La roue doit faire <b>3 tours pendant que le moteur en fait 2</b>.' },
  { v: 1 / 6, t: 'La grue doit être <b>6 fois plus forte</b>.' },
];
function defi(app, livre) {
  app.vider(); app.titre('Défi des engrenages');
  // Hypothèse d'abord : on calcule, on choisit les deux roues, on vérifie UNE fois ; puis le calcul et une solution
  const etat = { niveau: Math.min(livre.lire('niveau', 0), DEFIS.length - 1), a: null, b: null, fait: false };
  const q = el('p', { class: 'q-rob' });
  const zone = el('div'); const res = el('div', { 'aria-live': 'polite' });
  const boutons = el('div');
  const verif = el('button', { class: 'principal', disabled: true, onclick: () => verifier() }, '🔒 Je vérifie mes roues');
  const suivant = el('button', { hidden: true, onclick: () => { etat.niveau++; livre.garder('niveau', etat.niveau); poser(); } }, 'Niveau suivant ▶');
  function poser() {
    const d = DEFIS[etat.niveau];
    q.innerHTML = `Niveau ${etat.niveau + 1} sur ${DEFIS.length}. ${d.t} Calcule, choisis la roue du moteur et la roue de sortie, puis vérifie : une seule fois !`;
    etat.a = etat.b = null; etat.fait = false; suivant.hidden = true; zone.replaceChildren(); res.replaceChildren(); dessinerBoutons();
  }
  function dessinerBoutons() {
    const ligne = (cle, t) => el('div', { class: 'choix-dents' }, el('b', {}, t), el('div', { class: 'rangee' }, ...C.ROUES.map((n) => el('button', { class: 'petit', disabled: etat.fait, 'aria-pressed': String(etat[cle] === n), onclick: () => { etat[cle] = n; dessinerBoutons(); } }, String(n)))));
    boutons.replaceChildren(ligne('a', 'Roue du moteur :'), ligne('b', 'Roue de sortie :'));
    verif.disabled = etat.fait || !(etat.a && etat.b);
  }
  const fraction = (x) => (x >= 1 ? `${nombre(x, 2)} tours` : `1 tour sur ${nombre(1 / x, 2)}`);
  function verifier(montre = false) {
    if (etat.fait || !(etat.a && etat.b)) return false;
    etat.fait = true; dessinerBoutons();
    cancelAnimationFrame(app.anim);
    const R = rangee([{ n: etat.a }, { n: etat.b }], { H: 220 });
    app.vitesse = 0.25; animer(app, R, 0.25);
    zone.replaceChildren(R.svg);
    const v = C.paire(etat.a, etat.b).vitesse, d = DEFIS[etat.niveau];
    const ok = Math.abs(v - d.v) < 1e-9;
    const sols = C.solutionsDefi(d.v);
    const autre = sols.find(([a, b]) => a !== etat.a || b !== etat.b);
    const html = montre ? `👀 Une solution : <b>${etat.a} → ${etat.b}</b>, car ${etat.a} ÷ ${etat.b} = ${nombre(v, 3)}.${autre ? ` Une autre : ${autre[0]} → ${autre[1]}.` : ''}`
      : ok ? `Ton choix : <b>${etat.a} → ${etat.b}</b>. ${etat.a} ÷ ${etat.b} = ${nombre(v, 3)} : c'est exactement ce qu'il fallait !${autre ? ` Une autre solution : ${autre[0]} → ${autre[1]}.` : ''}`
        : `Ton choix : <b>${etat.a} → ${etat.b}</b>. ${etat.a} ÷ ${etat.b} = ${nombre(v, 2)} : la sortie fait ${fraction(v)} quand le moteur en fait 1, donc elle va ${v > d.v ? 'plus vite' : 'plus lentement'} que voulu (il fallait ${fraction(d.v)}). ${v > 0 && (v > 1) !== (d.v > 1) ? 'Astuce : pour aller plus lentement, la petite roue est au moteur ; pour aller plus vite, la grande. ' : ''}Une solution : <b>${sols[0][0]} → ${sols[0][1]}</b>.`;
    res.replaceChildren(el('p', { class: `verdict-rob${ok ? ' proche' : ''}`, html }));
    if (!montre) noterHypothese(livre, { id: `defi-${etat.niveau + 1}`, question: `Engrenages, niveau ${etat.niveau + 1}`, pari: `${etat.a} → ${etat.b}`, reponse: `${sols[0][0]} → ${sols[0][1]}`, proche: ok });
    if (ok && !montre) { livre.reussir(`defi-${etat.niveau + 1}`); livre.signaler('gagne', { niveau: etat.niveau }); }
    if (etat.niveau < DEFIS.length - 1) suivant.hidden = false;
    else res.append(el('p', { class: 'etiquette' }, 'C\'était le dernier niveau !'));
    return ok;
  }
  app.corps.append(q, boutons, el('div', { class: 'rangee' }, verif, suivant), zone, res);
  app.defi = {
    solution: () => C.solutionsDefi(DEFIS[etat.niveau].v)[0],
    choisir(a, b) { etat.a = a; etat.b = b; dessinerBoutons(); },
    verifier,
    resoudre() { const [a, b] = C.solutionsDefi(DEFIS[etat.niveau].v)[0]; etat.a = a; etat.b = b; dessinerBoutons(); return verifier(true); },
    niveau: () => etat.niveau,
  };
  poser();
}

// ====================================================================
//  Page 6 : le vélo
// ====================================================================
const PLATEAUX = [34, 50]; const PIGNONS = [11, 14, 18, 24, 32];
function velo(app, livre) {
  app.vider(); app.titre('Les vitesses du vélo');
  const etat = { p: 34, q: 32 };
  const sortie = el('div');
  const ligne = (cle, liste, t) => el('div', { class: 'choix-dents' }, el('b', {}, t), el('div', { class: 'rangee' }, ...liste.map((n) => el('button', { class: 'petit', 'aria-pressed': String(etat[cle] === n), onclick: () => regler({ [cle]: n }) }, `${n} dents`))));
  const zone = el('div');
  function regler(e) {
    Object.assign(etat, e);
    const r = etat.p / etat.q;
    zone.replaceChildren(ligne('p', PLATEAUX, 'Plateau (aux pédales) :'), ligne('q', PIGNONS, 'Pignon (à la roue) :'));
    sortie.replaceChildren(grands([['1 tour de pédale', `${fixe(r, 2)} tours de roue`], ['pour', r < 1.5 ? '⛰️ monter (facile, lent)' : r > 3 ? '🏁 descendre (dur, rapide)' : '🛣️ le plat']]));
    livre.signaler('velo', { ...etat });
  }
  app.corps.append(figure('cassette', 'Les pignons d\'un vélo (une « cassette ») : du plus petit au plus grand.'), zone, sortie,
    el('p', { class: 'etiquette' }, 'Ici la chaîne relie les deux roues dentées : elles tournent dans le même sens, mais la règle des dents est la même. Les nombres de dents sont des exemples courants.'));
  app.velo = { regler };
  regler({});
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Engrenages : vite ou fort ?',
  sousTitre: 'des roues dentées pour échanger la vitesse contre la force',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Des roues qui ont des dents',
      texte: `<p>Un petit moteur tourne <b>très vite</b> (des milliers de tours par minute) mais il est <b>faible</b> : il ne peut pas faire avancer un robot lourd tout seul.</p>
        <p>La solution : des <b>roues dentées</b>, ou engrenages. Leurs dents ${ENGRENER} ${src('engrenageDents')}. La plus petite des deux s'appelle le ${PIGNON} ${src('pignon')}.</p>
        <div data-hypothese="tour"></div>
        <div data-quand="hypothese-tour" class="cache"><button class="montre" data-action="tour">Montre-moi encore</button></div>
        <div data-quand="unTour" class="cache"><p>La grande ne fait qu'<b>un demi-tour</b>. Normal : la petite a poussé 12 dents, et la grande en a 24. 12 ÷ 24 = la moitié.</p></div>`,
      entree: (app, livre) => {
        compter(app, livre);
        avantDeVoir(livre, {
          id: 'tour', question: 'Quand la petite roue (12 dents) fait 1 tour, combien de tours fait la grande (24 dents) ?',
          rappel: 'Les dents s\'engrènent : chaque dent de la petite pousse une dent de la grande.',
          choix: [{ v: 'deux', t: '2 tours' }, { v: 'un', t: '1 tour' }, { v: 'demi', t: 'un demi-tour' }],
          pourquoi: [
            { v: 'dents', t: 'La petite pousse 12 dents ; la grande en a 24', juste: true },
            { v: 'ensemble', t: 'Elles sont accrochées, donc elles tournent pareil', retour: 'Accrochées par les dents, oui : elles avancent du même nombre de dents… pas du même nombre de tours.' },
          ],
          reponse: 'demi', reveler: () => app.compter.unTour(),
        }, { bloques: app.compter.boutons });
      },
      actions: { tour: (app) => app.compter.unTour() },
    },
    {
      titre: 'Chacune dans un sens',
      texte: `<p>Regarde le sens : quand une roue tourne dans le sens des aiguilles d'une montre, l'autre tourne dans l'autre sens. Le Grec Aristote l'avait déjà remarqué, vers ${F.aristoteAn.v} avant notre ère ${src('aristote')} !</p>
        <p>Et si on glisse une petite roue entre les deux ?</p>
        <div data-hypothese="folle"></div>
        <div data-quand="hypothese-folle" class="cache"><p>Chaque contact inverse le sens : deux contacts, deux inversions, on revient au sens du début.</p></div>
        <p>Une roue du milieu qui ne sert qu'à changer le sens s'appelle une <b>roue folle</b> ${src('roueFolle')}.</p>`,
      entree: (app, livre) => {
        sens(app, livre);
        avantDeVoir(livre, {
          id: 'folle', question: 'On glisse une petite roue entre les deux. La dernière roue tournera…',
          rappel: 'Deux roues qui s\'engrènent tournent en sens contraires.',
          choix: [{ v: 'meme', t: 'dans le même sens que la première', icone: '↻' }, { v: 'inverse', t: 'dans le sens inverse', icone: '↺' }],
          pourquoi: [
            { v: 'deux', t: 'Deux contacts : deux inversions', juste: true },
            { v: 'toujours', t: 'Des roues dentées tournent toujours en sens contraires', retour: 'Deux voisines, oui. Mais la première et la dernière ne se touchent plus : il y a deux contacts entre elles.' },
          ],
          reponse: 'meme', reveler: () => app.sens.folle(true),
          apres: (b) => { if (b.pari === 'meme') livre.reussir('folle'); },
        }, { bloques: [app.sens.bouton] });
      },
    },
    {
      chapitre: 'Vite ou fort',
      titre: 'Petit mène grand : plus lent, plus fort',
      texte: `<p>Voici la grande règle : <b>on ne peut pas tout avoir</b>.</p>
        <p>Quand une <b>petite</b> roue mène une <b>grande</b>, la grande tourne <b>moins vite</b>… mais <b>plus fort</b> ${src('engrenageCouple')}. Les ingénieurs disent qu'elle a plus de ${COUPLE}.</p>
        <p>Combien ? C'est le ${RAPPORT} des dents : 12 dents qui mènent 36 dents, c'est 3 fois plus lent et 3 fois plus fort.</p>
        <p>Le simulateur montre 12 → 36. Et si on échange : la grande roue au moteur, la petite en sortie ?</p>
        <div data-hypothese="echange"></div>
        <div data-quand="hypothese-echange" class="cache"><button class="montre" data-action="lent">12 → 36</button> <button class="montre" data-action="vite">36 → 12</button></div>
        <p class="etiquette">C'est comme un levier : avec un long bâton, tu soulèves un gros caillou, mais ta main fait beaucoup de chemin.</p>`,
      entree: (app, livre) => {
        simulateur(app, livre);
        app.simu.regler({ a: 12, b: 36 });
        app.simu.attendre(true);
        avantDeVoir(livre, {
          id: 'echange', question: '36 dents au moteur, 12 dents en sortie. La roue de sortie tourne…',
          rappel: 'Petite roue qui mène une grande : plus lent, plus fort. 12 → 36 : 3 fois plus lent, 3 fois plus fort.',
          choix: [{ v: 'vite', t: '3 fois plus vite, et moins fort', icone: '🐇' }, { v: 'lent', t: '3 fois plus lentement, et plus fort', icone: '🐢' }, { v: 'pareil', t: 'aussi vite', icone: '⏸️' }],
          pourquoi: [
            { v: 'inverse', t: 'C\'est l\'inverse : la grande pousse 36 dents, la petite fait 3 tours', juste: true },
            { v: 'fort', t: 'Une grande roue est toujours plus forte', retour: 'La grande roue n\'est forte que si c\'est elle qui est menée. Ici c\'est la petite qui est menée : elle va vite.' },
          ],
          reponse: 'vite', reveler: () => app.simu.regler({ a: 36, b: 12 }),
        }, { quandLibre: () => app.simu.attendre(false) });
      },
      actions: { lent: (app) => app.simu.regler({ a: 12, b: 36 }), vite: (app) => app.simu.regler({ a: 36, b: 12 }) },
    },
    {
      titre: 'Le réducteur à étages',
      texte: `<p>Un moteur à ${nombre(TPM_MOTEUR, 0)} tours par minute, c'est ${nombre(TPM_MOTEUR / 60, 0)} tours par seconde : beaucoup trop vite pour la roue d'un robot !</p>
        <p>Avec une petite roue de 8 dents qui mène une grande de 40, on divise par ${40 / 8}. Et on peut recommencer : la grande roue fait tourner une autre petite roue, collée sur son axe, qui mène une autre grande roue…</p>
        <p>Deux étages : ${40 / 8} × ${40 / 8} = <b>${(40 / 8) ** 2}</b> fois plus lent et plus fort. Et trois étages ?</p>
        <div data-hypothese="etages"></div>
        <div data-quand="hypothese-etages" class="cache"><p>Trois étages : ${40 / 8} × ${40 / 8} × ${40 / 8} = ${(40 / 8) ** 3} fois !</p>
        <button class="montre" data-action="un">1 étage</button> <button class="montre" data-action="trois">3 étages</button></div>
        <p>Presque tous les petits moteurs de robots ont un réducteur, souvent caché dans une boîte. Il y en a un dans chaque servomoteur (livre <a href="livre.html?l=robots/actionneurs">Les muscles des robots</a>).</p>`,
      entree: (app, livre) => {
        reducteur(app, livre);
        avantDeVoir(livre, {
          id: 'etages', question: 'Avec <b>3 étages</b>, combien de fois plus lent (et plus fort) ?',
          rappel: [`1 étage : ${40 / 8} fois.`, `2 étages : ${(40 / 8) ** 2} fois.`],
          nombre: { min: 1, max: 1000, echelle: 'log', depart: 30, unite: 'fois', reperes: [{ v: 15, t: '15' }, { v: 30, t: '30' }, { v: 125, t: '125' }] },
          pourquoi: [
            { v: 'fois', t: 'Chaque étage divise encore par 5', juste: true },
            { v: 'plus', t: 'Chaque étage ajoute 5 : 5 + 5 + 5', retour: 'Les étages ne s\'ajoutent pas : le 2e étage divise par 5 une vitesse déjà 5 fois plus petite. Ils se multiplient.' },
          ],
          reponse: (40 / 8) ** 3, reveler: () => app.reducteur.regler(3),
        }, { bloques: app.reducteur.boutons });
      },
      actions: { un: (app) => app.reducteur.regler(1), trois: (app) => app.reducteur.regler(3) },
    },
    {
      titre: 'Défi des engrenages',
      texte: `<p>À toi d'être ingénieur ! Pour chaque machine, choisis deux roues dans la boîte : ${C.ROUES.join(', ')} dents.</p>
        <p>Rappel : la sortie fait <b>dents du moteur ÷ dents de sortie</b> tours pendant que le moteur fait 1 tour.</p>
        <p>Pas de tâtonnement : calcule d'abord, choisis tes deux roues, puis vérifie <b>une seule fois</b> par niveau.</p>
        <button class="montre" data-action="aide">Montre-moi une solution</button>
        <div data-quand="gagne" class="cache"><p>Il y a souvent plusieurs bonnes réponses : 8 → 24 et 12 → 36 font toutes les deux 3 fois plus lent.</p></div>`,
      entree: (app, livre) => defi(app, livre),
      actions: { aide: (app) => app.defi.resoudre() },
    },
    {
      chapitre: 'Partout',
      titre: 'Le vélo',
      texte: `<p>Un vélo à vitesses, c'est un engrenage qu'on change en roulant ! La chaîne relie la roue dentée des pédales (le plateau) à celle de la roue arrière (le pignon).</p>
        <p>Pour monter une côte, on prend une vitesse « petite » : un petit plateau et un grand pignon ${src('veloMontee')}. On pédale vite, la roue tourne lentement, mais c'est facile : c'est la force qu'on gagne.</p>
        <button class="montre" data-action="monter">Vitesse pour monter</button> <button class="montre" data-action="descendre">Vitesse pour descendre</button>`,
      entree: (app, livre) => velo(app, livre),
      actions: { monter: (app) => app.velo.regler({ p: 34, q: 32 }), descendre: (app) => app.velo.regler({ p: 50, q: 11 }) },
    },
    {
      chapitre: 'Histoire',
      titre: 'Des engrenages très anciens',
      texte: `<p>Les engrenages sont parmi les plus vieilles machines. On a retrouvé dans la mer, près d'une île grecque, la <b>machine d'Anticythère</b> : un calculateur du ciel (le Soleil, la Lune, les planètes) plein de roues dentées en bronze ${src('anticythere')}. Ce sont les plus vieux engrenages retrouvés en Europe ${src('anticythereVieux')}. Il date de l'Antiquité grecque.</p>
        <p>L'horloge de la cathédrale de Salisbury, en Angleterre, construite en ${F.salisbury.v}, est la plus vieille horloge à engrenages qui marche encore ${src('salisbury')}.</p>
        <p>Et aujourd'hui ? Tu peux imprimer tes propres engrenages en 3D : voir <a href="livre.html?l=robots/aller-plus-loin">Pour aller plus loin</a>.</p>`,
      entree: (app) => { app.vider(); app.titre('La machine d\'Anticythère'); app.corps.append(figure('anticythere', 'Le plus gros morceau de la machine d\'Anticythère, au musée d\'Athènes : on devine les roues dentées rongées par la mer.')); },
    },
  ],
};
