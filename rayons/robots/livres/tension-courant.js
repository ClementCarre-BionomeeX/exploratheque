// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Pousser et couler : tension et courant » : le modèle de l'eau (et ses limites), le volt, l'ampère,
// la loi d'Ohm, les tensions qui s'ajoutent en série, les courants qui s'ajoutent en parallèle, le sens du courant.
import { el, nombre } from '../../../commun/outils.js';
import { appli, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE, pari, s, hypothese, hypotheseAvant } from '../circuits/outils-livres.js';
import { graphe } from '../../science/modeles/dessins.js';
import { F, src } from '../circuits/faits.js';
import { creerBac } from '../circuits/bac.js';
import { PLANS } from '../circuits/plans.js';
import { resoudre } from '../circuits/solveur.js';
import { PILES, ohms, volts, amperes } from '../circuits/pieces.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const E1 = PILES.aa.E;
/** Le courant dans une résistance R branchée sur n piles rondes en série (calculé par le solveur) */
export function courantOhm(n, R) {
  const pieces = [{ id: 'r', type: 'resistance', a: 'A', b: 'B', R }];
  for (let k = 0; k < n; k++) pieces.push({ id: `p${k}`, type: 'pile', a: k === 0 ? 'A' : `N${k}`, b: k === n - 1 ? 'B' : `N${k + 1}`, E: E1, r: PILES.aa.r });
  return resoudre(pieces).I.r;
}
export const DEFI = { n: 6, R: 1000 }; // 9 V sur 1 000 Ω
export const REPONSE_DEFI = Math.round(courantOhm(DEFI.n, DEFI.R) * 1000); // en mA (le solveur compte la petite résistance des piles)

function bac(app, livre, titre, options, surveiller) {
  app.vider(); app.titre(titre);
  app.bac = creerBac(app.corps, { colonnes: 5, lignes: 3, ...options, quand: (ev, d) => { if (surveiller) surveiller(ev, d, livre, app); } });
  return app.bac;
}

// ====================================================================
//  Le modèle de l'eau
// ====================================================================
function eau(app, livre) {
  app.vider(); app.titre('Le modèle de l\'eau');
  const etat = { pompe: 2, tuyau: 2, phase: 0 };
  const S = s('svg', { class: 'tuyaux-elec', viewBox: '0 0 560 300', role: 'img', 'aria-label': 'schéma : une pompe fait tourner de l\'eau dans une boucle de tuyaux, avec un passage étroit' });
  const info = phrase('');
  const chemin = 'M80,240 L80,60 L480,60 L480,240 Z';
  let derniere = performance.now();
  function debit() { return etat.pompe * etat.tuyau; } // le débit grandit avec la poussée et avec la largeur du passage
  function boucle(t) {
    const dt = Math.min(0.05, (t - derniere) / 1000); derniere = t;
    etat.phase += dt * debit() * 22;
    S.replaceChildren();
    S.append(s('path', { d: chemin, class: 'tuyau' }), s('path', { d: chemin, class: 'eau-trait' }));
    // le passage étroit (en haut à droite) : plus il est étroit, plus il freine
    const l = [0, 4, 9, 18][etat.tuyau]; // largeur d'eau dans le passage (18 = aussi large que le tuyau)
    S.append(s('rect', { x: 300, y: 60 - 16, width: 100, height: 32, fill: '#fffdf6' }), s('rect', { x: 300, y: 60 - l / 2 - 4, width: 100, height: l + 8, fill: '#8a8a8a' }), s('rect', { x: 300, y: 60 - l / 2, width: 100, height: l, class: 'eau' }));
    // la pompe (à gauche)
    S.append(s('circle', { cx: 80, cy: 150, r: 34, fill: '#2c2c2c' }), s('text', { x: 80, y: 156, 'text-anchor': 'middle', fill: '#fff', texte: 'pompe' }));
    // les gouttes qui avancent
    const L = 2 * (400 + 180), n = 26;
    for (let k = 0; k < n; k++) {
      let d = ((k / n) * L + etat.phase) % L;
      let x, y;
      if (d < 180) { x = 80; y = 240 - d; } else if ((d -= 180) < 400) { x = 80 + d; y = 60; } else if ((d -= 400) < 180) { x = 480; y = 60 + d; } else { d -= 180; x = 480 - d; y = 240; }
      S.append(s('circle', { cx: x, cy: y, r: 4, class: 'goutte' }));
    }
    S.append(s('text', { x: 350, y: 30, 'text-anchor': 'middle', texte: 'passage étroit' }), s('text', { x: 280, y: 280, 'text-anchor': 'middle', texte: `débit : ${'💧'.repeat(Math.max(1, Math.round(debit() / 1.5)))}` }));
    app.anim = requestAnimationFrame(boucle);
  }
  const maj = () => { info.innerHTML = `Pompe ${['', 'douce', 'moyenne', 'forte'][etat.pompe]}, passage ${['', 'très étroit', 'moyen', 'large'][etat.tuyau]} : l'eau tourne ${debit() >= 6 ? 'vite' : debit() >= 3 ? 'moyennement vite' : 'lentement'}.`; livre.signaler('regle', { ...etat }); };
  const curseur = (titre, cle) => el('label', { class: 'rangee' }, titre, el('input', { type: 'range', min: 1, max: 3, step: 1, value: etat[cle], 'aria-label': titre, oninput: (e) => { etat[cle] = +e.target.value; maj(); } }));
  app.corps.append(S, curseur('Force de la pompe (la tension) :', 'pompe'), curseur('Largeur du passage (moins de résistance) :', 'tuyau'), info);
  app.eau = { etat, maj };
  maj(); boucle(performance.now());
}

// ====================================================================
//  La loi d'Ohm : on mesure, on trace
// ====================================================================
function ohm(app, livre) {
  app.vider(); app.titre('Plus de piles, plus de courant ?');
  const etat = { n: 1, R: 220, points: livre.lire('ohm', []) };
  const G = graphe({ largeur: 560, hauteur: 290, x: { min: 0, max: 10, titre: 'tension de la pile (volts)', format: (v) => nombre(v, 0) }, y: { min: 0, max: 45, titre: 'courant (milliampères)', format: (v) => nombre(v, 0) },
    aide: ['Un point = une mesure : sa place de gauche à droite dit la tension (combien de piles), sa hauteur dit le courant mesuré.', 'Plus un point est haut, plus il passe de courant.', 'Les points d\'une même résistance ont la même couleur.', 'Touche un point pour lire sa mesure.'] });
  const couleurs = { 220: 'point-sien', 470: 'point-gris', 1000: 'point-vrai' };
  const grand = el('div', { class: 'grands-sci' });
  function dessiner() {
    G.effacer();
    for (const p of etat.points) G.couche.append(s('circle', { cx: G.X(p.U), cy: G.Y(p.I * 1000), r: 7, class: couleurs[p.R] || 'point-gris', onclick: () => G.lire(`${p.n} pile${p.n > 1 ? 's' : ''} (${volts(p.U, 1)}) et ${ohms(p.R)} : <b>${amperes(p.I)}</b>.`) }));
    grand.innerHTML = `<div>piles rondes<b>${etat.n}</b></div><div>tension<b>${volts(etat.n * E1, 1)}</b></div><div>résistance<b>${ohms(etat.R)}</b></div>`;
  }
  function mesurer() {
    const I = courantOhm(etat.n, etat.R);
    etat.points.push({ n: etat.n, U: etat.n * E1, R: etat.R, I }); livre.garder('ohm', etat.points.slice(-24));
    G.lire(`${etat.n} pile${etat.n > 1 ? 's' : ''} (${volts(etat.n * E1, 1)}) et ${ohms(etat.R)} : l'ampèremètre lit <b>${amperes(I)}</b>.`);
    dessiner(); livre.signaler('mesure', { n: etat.points.length });
  }
  app.corps.append(grand,
    el('div', { class: 'rangee' }, 'Piles :', ...[1, 2, 3, 4, 6].map((n) => el('button', { class: 'petit', onclick: () => { etat.n = n; dessiner(); } }, `${n}`)),
      'Résistance :', ...[220, 470, 1000].map((R) => el('button', { class: 'petit', onclick: () => { etat.R = R; dessiner(); } }, ohms(R)))),
    el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: mesurer }, '🌊 Mesurer le courant'), el('button', { class: 'petit', onclick: () => { etat.points = []; livre.garder('ohm', []); dessiner(); G.lire(''); } }, 'Effacer')),
    G.boite);
  app.ohm = { etat, mesurer, regler(n, R) { etat.n = n; if (R) etat.R = R; dessiner(); } };
  dessiner();
}

// ====================================================================
export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Pousser et couler : tension et courant',
  sousTitre: 'les volts poussent, les ampères coulent, les ohms freinent',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le modèle', titre: 'De l\'eau dans des tuyaux',
      texte: `<p>On ne voit pas les électrons. Pour réfléchir, les électriciens imaginent souvent de l'<b>eau dans des tuyaux</b> :</p>
<ul><li>la pile, c'est une <b>pompe</b> : elle pousse. Sa poussée, c'est la <b>${MOTS.tension}</b> (en volts). D'ailleurs, un autre nom de la tension en anglais, c'est « pression électrique » ${src('pressionElectrique')} ;</li>
<li>le <b>${MOTS.courant}</b>, c'est le <b>débit</b> : combien d'eau passe chaque seconde (en ampères) ;</li>
<li>une <b>${MOTS.resistance}</b>, c'est un <b>passage étroit</b> qui freine.</li></ul>
<div data-hypothese="eau-vite"></div>
<p>Ensuite, joue avec les deux curseurs pour vérifier.</p>
<button class="montre" data-action="fort">Montre-moi</button>
${modele(`Les tuyaux sont un ${MOTS.modele}. Ce qu'ils expliquent bien : poussée, débit, freinage. Ce qu'ils expliquent mal : un tuyau coupé laisse couler l'eau par terre, alors qu'un fil coupé ne laisse rien « couler » dehors — le courant s'arrête net. Voir ${LIENS.modeles}.`)}`,
      entree(app, livre) {
        eau(app, livre);
        const fort = () => { app.eau.etat.pompe = 3; app.eau.etat.tuyau = 3; for (const r of app.corps.querySelectorAll('input[type=range]')) r.value = 3; app.eau.maj(); };
        hypotheseAvant(app, livre, { id: 'eau-vite', question: 'Qu\'est-ce qui fait tourner l\'eau plus vite ?',
          rappel: 'La pompe pousse (la tension). Le passage étroit freine (la résistance).',
          choix: [{ v: 'pompe', t: 'Une pompe plus forte', icone: '💪' }, { v: 'passage', t: 'Un passage plus large', icone: '↔️' }, { v: 'deux', t: 'Les deux', icone: '✌️' }],
          reponse: 'deux', motResultat: 'Ce que montrent les curseurs',
          pourquoi: [{ v: 'pousse-freine', t: 'Pousser plus fort aide, et freiner moins aide aussi', juste: true }],
          expliquer: () => 'Pompe forte et passage large : l\'eau tourne le plus vite. Essaie chaque curseur seul : chacun change le débit.',
          reveler: (v, { restaure }) => { if (!restaure) fort(); } });
      },
      actions: { fort(app) { app.hyp.montrer(); app.eau.etat.pompe = 3; app.eau.etat.tuyau = 3; for (const r of app.corps.querySelectorAll('input[type=range]')) r.value = 3; app.eau.maj(); } },
    },
    {
      chapitre: 'Mesurer', titre: 'La tension, en volts',
      texte: `<p>La tension se mesure en <b>volts</b> (symbole V), du nom d'Alessandro Volta ${src('voltNom')}.</p>
<p>Pour la mesurer, on prend un ${MOTS.multimetre} et on pose ses deux fils sur <b>deux points</b> du circuit. Il dit de combien la poussée est plus forte au point rouge qu'au point noir.</p>
<p>Essaie : choisis <b>📏 Tension</b>, touche un point, puis un autre :</p>
<ul><li>de chaque côté de la <b>pile</b> ;</li><li>de chaque côté de la <b>lampe</b> ;</li><li>aux deux bouts d'un simple <b>fil</b>.</li></ul>
<div data-hypothese="tension-fil"></div>
<button class="montre" data-action="pile">Montre-moi la pile</button>
<p data-quand="mesure" class="cache">La pile donne un peu moins que 4,5 V quand elle travaille : une pile perd un peu de sa poussée à l'intérieur d'elle-même. Presque toute la poussée « tombe » dans la lampe, et presque rien dans un fil.</p>
${SECURITE_BASE}`,
      entree(app, livre) {
        const b = bac(app, livre, 'Mesure des tensions', { outils: ['fil'], circuit: PLANS.simple }, (ev, d, l) => { if (ev === 'mesure' && d.type === 'V') l.signaler('mesure'); }); app.bac.outil('mesureV');
        hypotheseAvant(app, livre, { id: 'tension-fil', question: 'La pile plate pousse avec 4,5 V. Aux deux bouts d\'un simple <b>fil</b> du circuit, le multimètre va lire…',
          rappel: 'Une tension, c\'est une différence de poussée entre deux points. Un fil ne freine presque pas.',
          choix: [{ v: 'pile', t: 'environ 4,5 V, comme la pile', icone: '🔋' }, { v: 'moitie', t: 'environ la moitié', icone: '½' }, { v: 'zero', t: 'presque 0 V', icone: '0️⃣' }],
          reponse: 'zero', motResultat: 'Le multimètre lit',
          pourquoi: [
            { v: 'freine', t: 'Un fil ne freine presque pas : la poussée n\'y « tombe » presque pas', juste: true },
            { v: 'partout', t: 'La pile pousse partout pareil', retour: 'La pile pousse sur toute la boucle, mais la tension se mesure entre deux points : entre les deux bouts d\'un fil, presque aucune différence.' },
          ],
          reveler: (v, { restaure }) => { if (!restaure) b.mesurerV([4, 1], [4, 2]); } });
      },
      actions: { pile(app) { app.hyp.montrer(); app.bac.mesurerV([0, 1], [0, 2]); } },
    },
    {
      chapitre: 'Mesurer', titre: 'Le courant, en ampères',
      texte: `<p>Le courant se mesure en <b>ampères</b> (symbole A) ${src('ampere')}, du nom d'André-Marie Ampère, un savant français ${src('ampereNom')}.</p>
<p>Pour mesurer un courant, il faut que le courant <b>passe dans</b> le multimètre : on coupe le circuit et on met l'appareil dans la boucle. Ici, c'est plus facile : choisis <b>🌊 Courant</b> et touche une pièce.</p>
<div data-hypothese="courant-serie"></div>
<button class="montre" data-action="mesurer">Montre-moi</button>
<p data-quand="hypothese-courant-serie" class="cache">Mesure partout : c'est <b>le même courant</b> dans toute la boucle ${src('serieMemeCourant')} ! Les lampes ne mangent pas les électrons : elles prennent de l'<b>énergie</b> (la poussée), et les électrons ressortent aussi nombreux qu'ils sont entrés.</p>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Mesure des courants', { outils: ['fil'], circuit: PLANS.serie }, (ev, d, l) => { if (ev === 'mesure' && d.type === 'A') l.signaler('mesure'); }); app.bac.outil('mesureA');
        hypotheseAvant(app, livre, { id: 'courant-serie', question: 'Deux lampes en série. Le courant dans la <b>deuxième</b> lampe, comparé à la première, est…',
          rappel: 'Le courant, c\'est combien d\'électrons passent chaque seconde.',
          choix: [{ v: 'moins', t: 'plus faible : la première lampe en a mangé', icone: '📉' }, { v: 'pareil', t: 'le même', icone: '🟰' }, { v: 'plus', t: 'plus fort', icone: '📈' }],
          reponse: 'pareil', motResultat: 'L\'ampèremètre lit',
          pourquoi: [
            { v: 'mange', t: 'Une lampe mange des électrons pour briller', retour: 'Les lampes prennent de l\'<b>énergie</b>, pas des électrons : ils ressortent aussi nombreux qu\'ils sont entrés.' },
            { v: 'boucle', t: 'Les électrons qui entrent dans une lampe en ressortent tous', juste: true },
          ],
          reveler: (v, { restaure }) => { if (!restaure) { const [x, y] = b.trouver('lampe'); b.mesurerI(x.id); app.plusTard(() => b.mesurerI(y.id), 1200); } } });
      },
      actions: { mesurer(app) { app.hyp.montrer(); const [a, b] = app.bac.trouver('lampe'); app.bac.mesurerI(a.id); app.plusTard(() => app.bac.mesurerI(b.id), 1200); } },
    },
    {
      chapitre: 'La loi d\'Ohm', titre: 'Plus on pousse, plus ça coule',
      texte: `<p>Expérience : une résistance de 220 Ω (Ω se lit « ohm »), et de plus en plus de piles rondes à la file.</p>
<div data-hypothese="ohm-double"></div>
<p>Ensuite, mesure avec 1, 2, 3, 4 et 6 piles. Regarde les points sur le graphique.</p>
<button class="montre" data-action="serie">Montre-moi</button>
<div data-quand="hypothese-ohm-double" class="cache"><p>Les points sont <b>alignés</b>, sur une droite qui part de zéro : 2 fois plus de piles, 2 fois plus de courant ; 3 fois plus de piles, 3 fois plus de courant. On dit que le courant est <b>proportionnel</b> à la tension.</p>
<p>Essaie avec une autre résistance : 470 Ω, puis 1 000 Ω (1 kΩ). Les points sont toujours alignés, mais la droite monte <b>moins vite</b> : plus la résistance est grande, plus elle freine.</p></div>`,
      entree(app, livre) {
        ohm(app, livre);
        hypotheseAvant(app, livre, { id: 'ohm-double', question: 'Même résistance (220 Ω). Si on passe de 2 piles à 4 piles, le courant va…',
          rappel: 'Les piles à la file : leurs poussées s\'ajoutent. La résistance freine toujours autant.',
          choix: [{ v: 'double', t: 'doubler', icone: '×2' }, { v: 'peu', t: 'augmenter un peu', icone: '↗️' }, { v: 'pareil', t: 'rester pareil', icone: '🟰' }],
          reponse: 'double', motResultat: 'Ce que montrent les mesures',
          pourquoi: [
            { v: 'pousse', t: 'Deux fois plus de poussée, deux fois plus de débit', juste: true },
            { v: 'frein', t: 'La résistance limite le courant, quoi qu\'on fasse', retour: 'La résistance freine, mais toujours de la même façon : si on pousse deux fois plus fort, il passe deux fois plus.' },
          ],
          reveler: (v, { restaure }) => { if (restaure) return undefined; let k = 0; for (const n of [1, 2, 3, 4, 6]) app.plusTard(() => { app.ohm.regler(n, 220); app.ohm.mesurer(); }, 350 * k++); return new Promise((ok) => app.plusTard(ok, 350 * k)); } });
      },
      actions: { serie(app) { app.hyp.montrer(); let k = 0; for (const n of [1, 2, 3, 4, 6]) app.plusTard(() => { app.ohm.regler(n, 220); app.ohm.mesurer(); }, 350 * k++); } },
    },
    {
      chapitre: 'La loi d\'Ohm', titre: 'La loi d\'Ohm',
      texte: `<p>En 1827, le savant allemand Georg Ohm publie ses mesures de courants dans des fils de différentes longueurs ${src('ohm1827')}. Il trouve la règle que tu viens de voir :</p>
<p style="text-align:center;font-size:1.3em"><b>tension = résistance × courant</b><br><small>U = R × I</small></p>
<p>(U pour la tension, I pour le courant, R pour la résistance ; l'unité de la résistance, l'<b>ohm</b>, porte son nom ${src('ohmNom')}.)</p>
<p>On peut la retourner : <b>courant = tension ÷ résistance</b>. Avec 9 V et 1 000 Ω : 9 ÷ 1 000 = 0,009 A, c'est-à-dire 9 milliampères (un milliampère, c'est un millième d'ampère).</p>
<p>Un fil long freine plus qu'un fil court ${src('filLong')}, un fil épais moins qu'un fil fin ${src('filEpais')} : comme un tuyau long et étroit freine l'eau.</p>
<p>✏️ <b>Défi</b> dans l'appli : prédis le courant (une seule réponse), puis compare avec le calcul du labo.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Défi : combien de milliampères ?');
        const vrai = courantOhm(DEFI.n, DEFI.R) * 1000;
        const h = hypothese({ livre, id: 'ohm-defi', question: 'Six piles rondes à la file (6 × 1,5 V = 9 V) et une résistance de 1 000 Ω. Combien de milliampères ?',
          rappel: ['courant = tension ÷ résistance', 'Un milliampère (mA), c\'est un millième d\'ampère.'],
          nombre: { min: 0, max: 50, pas: 0.5, depart: 25, unite: 'mA', format: (v) => String(Math.round(v * 10) / 10).replace('.', ',') },
          tolerance: 0.5, reponse: vrai,
          pourquoi: [
            { v: 'ohm', t: '9 ÷ 1 000 = 0,009 A, c\'est-à-dire 9 mA', juste: true },
            { v: 'gros', t: 'Une grosse résistance laisse passer très peu', retour: 'Bonne intuition : 1 000 Ω freinent beaucoup. Le calcul dit combien : 9 ÷ 1 000 = 0,009 A, soit 9 mA.' },
          ],
          expliquer: () => `9 ÷ 1 000 = 0,009 A = 9 mA. Le calculateur du labo trouve <b>${amperes(vrai / 1000)}</b> (un poil moins : les piles freinent un tout petit peu elles aussi).`,
          rejouer: false,
          apres: (b) => { if (b.proche) livre.reussir('ohm'); } });
        app.corps.append(h.el);
        app.defiOhm = h;
      },
    },
    {
      chapitre: 'S\'ajouter', titre: 'En série, les poussées se partagent',
      texte: `<p>Deux lampes en série, sur la pile plate de 4,5 V.</p>
<div data-hypothese="tension-serie"></div>
<p>Ensuite, mesure la tension de chaque côté de chaque lampe (📏), puis aux bornes de la pile.</p>
<button class="montre" data-action="mesurer">Montre-moi</button>
<p data-quand="hypothese-tension-serie" class="cache">Chaque lampe reçoit à peu près <b>la moitié</b> de la poussée de la pile, et les deux moitiés ensemble font la poussée totale. Sur un tour complet de la boucle, la poussée donnée par la pile est entièrement « dépensée » dans les pièces.</p>
<p>C'est aussi pour ça qu'on <b>empile</b> les piles à la file pour pousser plus fort : leurs tensions s'ajoutent (souviens-toi de la pile plate : trois éléments de 1,5 V).</p>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Deux lampes en série', { outils: ['fil'], circuit: PLANS.serie }, (ev, d, l) => { if (ev === 'mesure' && d.type === 'V') l.signaler('mesure'); }); app.bac.outil('mesureV');
        hypotheseAvant(app, livre, { id: 'tension-serie', question: 'Combien de volts le multimètre va-t-il lire aux deux bouts d\'<b>une</b> des deux lampes ?',
          rappel: 'Les deux lampes sont pareilles. Presque toute la poussée de la pile « tombe » dans les lampes, presque rien dans les fils.',
          choix: [{ v: 'tout', t: 'environ 4,5 V chacune', icone: '🔋' }, { v: 'moitie', t: 'environ la moitié chacune', icone: '½' }, { v: 'rien', t: 'presque 0 V', icone: '0️⃣' }],
          reponse: 'moitie', motResultat: 'Le multimètre lit',
          pourquoi: [{ v: 'partage', t: 'Deux lampes pareilles se partagent la poussée', juste: true }, { v: 'chacune', t: 'Chaque lampe est branchée sur la pile', retour: 'Elles sont branchées <b>à la file</b> : la poussée de la pile doit traverser les deux, chacune en prend une part.' }],
          reveler: (v, { restaure }) => { if (!restaure) { b.mesurerV([1, 0], [2, 0]); app.plusTard(() => b.mesurerV([2, 0], [3, 0]), 1300); } } });
      },
      actions: { mesurer(app) { app.hyp.montrer(); app.bac.mesurerV([1, 0], [2, 0]); app.plusTard(() => app.bac.mesurerV([2, 0], [3, 0]), 1300); app.plusTard(() => app.bac.mesurerV([0, 1], [0, 2]), 2600); } },
    },
    {
      chapitre: 'S\'ajouter', titre: 'En parallèle, les courants s\'ajoutent',
      texte: `<p>Deux lampes en parallèle, chacune sur son chemin.</p>
<div data-hypothese="courant-parallele"></div>
<p>Ensuite, mesure le courant (🌊) dans chaque lampe, puis dans la pile.</p>
<button class="montre" data-action="mesurer">Montre-moi</button>
<p data-quand="hypothese-courant-parallele" class="cache">Le courant de la pile se <b>partage</b> entre les deux chemins, puis les deux courants se <b>rejoignent</b>. Le courant de la pile, c'est la somme des deux. Rien ne se perd à un croisement : tout ce qui arrive repart.</p>`,
      entree(app, livre) {
        const b = bac(app, livre, 'Deux lampes en parallèle', { outils: ['fil'], circuit: PLANS.parallele }, (ev, d, l) => { if (ev === 'mesure' && d.type === 'A') l.signaler('mesure'); }); app.bac.outil('mesureA');
        hypotheseAvant(app, livre, { id: 'courant-parallele', question: 'Le courant qui sort de la <b>pile</b>, comparé à celui d\'<b>une</b> lampe, est…',
          rappel: 'Chaque lampe a son propre chemin. Les deux chemins partent de la pile et y reviennent.',
          choix: [{ v: 'pareil', t: 'le même', icone: '🟰' }, { v: 'double', t: 'environ le double (la somme des deux)', icone: '➕' }, { v: 'moitie', t: 'la moitié', icone: '½' }],
          reponse: 'double', motResultat: 'L\'ampèremètre lit',
          pourquoi: [{ v: 'somme', t: 'Rien ne se perd à un croisement : tout ce qui arrive repart', juste: true }],
          reveler: (v, { restaure }) => { if (!restaure) { const [x, y] = b.trouver('lampe'); b.mesurerI(x.id); app.plusTard(() => b.mesurerI(y.id), 1300); app.plusTard(() => b.mesurerI(b.trouver('pile')[0].id), 2600); } } });
      },
      actions: { mesurer(app) { app.hyp.montrer(); const [a, b] = app.bac.trouver('lampe'); app.bac.mesurerI(a.id); app.plusTard(() => app.bac.mesurerI(b.id), 1300); app.plusTard(() => app.bac.mesurerI(app.bac.trouver('pile')[0].id), 2600); } },
    },
    {
      chapitre: 'Le sens', titre: 'Le courant va du + au −… et les électrons ?',
      texte: `<p>Les électriciens disent : « le courant sort par le <b>+</b> de la pile et revient par le <b>−</b> ». C'est le <b>sens conventionnel</b> ${src('sensConventionnel')} — « conventionnel » veut dire : on s'est mis d'accord pour le dire comme ça.</p>
<p>Mais dans un fil de métal, les ${MOTS.electrons} vont… <b>dans l'autre sens</b>, du − vers le + ${src('electronsInverse')} ! On s'était mis d'accord sur le sens du courant <b>avant</b> de savoir que les électrons existaient. Et comme ça ne change aucun calcul, on a gardé l'habitude.</p>
<p>Touche <b>🔵 Montrer les électrons</b> sous le dessin.</p>
<button class="montre" data-action="electrons">Montre-moi</button>`,
      entree(app, livre) { bac(app, livre, 'Deux façons de voir le même courant', { outils: ['fil'], circuit: PLANS.simple, electrons: false }); },
      actions: { electrons(app) { app.bac.electrons(true); } },
    },
    {
      chapitre: 'Le sens', titre: 'Ce qu\'on a compris',
      texte: `<p>📝 À retenir :</p>
<ul><li>La <b>tension</b> (en volts) pousse ; on la mesure entre deux points.</li>
<li>Le <b>courant</b> (en ampères) coule ; on le mesure en le faisant passer dans l'appareil.</li>
<li>La <b>résistance</b> (en ohms) freine : courant = tension ÷ résistance (la loi d'Ohm).</li>
<li>En <b>série</b> : même courant partout, les tensions se partagent.</li>
<li>En <b>parallèle</b> : même tension pour chacun, les courants s'ajoutent.</li></ul>
<p>Tu sais maintenant tout ce qu'il faut pour choisir la bonne résistance pour une LED : c'est dans ${LIENS.livre('composants', 'La boîte des composants')}.</p>
<p>Et pour mesurer pour de vrai avec un multimètre, rappelle-toi que toute mesure se trompe un peu : ${LIENS.mesurer}.</p>`,
      entree(app) {
        app.vider(); app.titre('Les trois unités');
        app.corps.append(...[['V', 'volt', 'la tension (la poussée)', 'Alessandro Volta'], ['A', 'ampère', 'le courant (le débit)', 'André-Marie Ampère'], ['Ω', 'ohm', 'la résistance (le freinage)', 'Georg Ohm']].map(([sym, nom, quoi, qui]) =>
          el('div', { class: 'carte-appli carte-exemple' }, el('div', { class: 'icone-sci' }, sym), el('div', {}, el('b', {}, `le ${nom}`), el('p', {}, `pour ${quoi}, nommé d'après ${qui}.`)))));
      },
    },
  ],
};
