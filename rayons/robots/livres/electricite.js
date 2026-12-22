// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « C'est quoi, l'électricité ? » : l'ambre et le ballon, les électrons dans le fil, les billes dans le tuyau,
// conducteurs et isolants, la pile de Volta, et pourquoi on ne touche jamais la prise.
import { el, nombre } from '../../../commun/outils.js';
import { appli, mot, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE, pari, s, hypothese, hypotheseAvant } from '../circuits/outils-livres.js';
import { F, src } from '../circuits/faits.js';
import { dessin } from '../circuits/symboles.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const E_AA = F.pileAA.v, E_PLATE = F.pilePlate.v, E_9 = F.pile9V.v, SECTEUR = F.secteur230.v[1];
const virg = (x) => String(x).replace('.', ',');
export const CALCULS = {
  fois230: Math.floor(SECTEUR / E_AA), // la prise pousse plus de 150 fois plus fort qu'une pile ronde
  elementsPlate: E_PLATE / E_AA,       // 3
  elements9: E_9 / E_AA,               // 6
};

// ====================================================================
//  Page : le ballon frotté
// ====================================================================
function ballon(app, livre) {
  app.vider(); app.titre('Le ballon frotté');
  const etat = { charges: 0, papiers: Array.from({ length: 7 }, (_, k) => ({ x: 70 + k * 52, y: 262, colle: false })) };
  const S = s('svg', { class: 'dessin-sci', viewBox: '0 0 460 300', role: 'img', 'aria-label': 'un ballon au-dessus de petits papiers' });
  const info = phrase('Frotte le ballon sur les cheveux, puis approche-le des petits papiers.');
  function dessiner(approche = false) {
    S.replaceChildren();
    const by = approche ? 160 : 90;
    S.append(s('ellipse', { cx: 230, cy: by, rx: 62, ry: 74, fill: '#e2475b' }), s('path', { d: `M230,${by + 74} l-6,10 h12 z`, fill: '#b8303f' }),
      s('path', { d: `M230,${by + 84} q10,20 -4,40`, fill: 'none', stroke: '#777', 'stroke-width': 2 }));
    for (let k = 0; k < Math.min(etat.charges, 24); k++) {
      const a = (k * 2.4), r = 18 + (k % 4) * 11;
      S.append(s('text', { x: 230 + r * Math.cos(a), y: by + 6 + r * Math.sin(a) * 1.2, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#fff', texte: '−' }));
    }
    S.append(s('rect', { x: 20, y: 270, width: 420, height: 12, fill: '#c9a46a' }));
    for (const p of etat.papiers) S.append(s('rect', { x: p.x, y: p.colle ? by + 50 + (p.x % 3) * 6 : p.y, width: 16, height: 8, fill: '#fff', stroke: '#888', transform: p.colle ? `rotate(${(p.x % 40) - 20} ${p.x} ${by + 50})` : '' }));
  }
  function frotter() {
    etat.charges += 4; etat.papiers.forEach((p) => { p.colle = false; });
    dessiner();
    info.innerHTML = `Tu as frotté ${etat.charges / 4} fois. Des ${MOTS.electrons} des cheveux sont passés sur le ballon : il porte maintenant <b>${etat.charges}</b> petits « moins » (dessinés en blanc ; les vrais sont bien trop petits pour être vus, et bien plus nombreux).`;
    livre.signaler('frotte', { n: etat.charges });
  }
  function approcher() {
    const n = Math.min(etat.papiers.length, Math.floor(etat.charges / 4));
    etat.papiers.forEach((p, k) => { p.colle = k < n; });
    dessiner(true);
    info.innerHTML = n ? `<b>${n} papier${n > 1 ? 's sautent' : ' saute'}</b> sur le ballon ! Plus tu as frotté, plus le ballon attire.` : 'Rien ne bouge : le ballon n\'est pas chargé. Frotte-le d\'abord !';
    if (n) { livre.signaler('attire', { n }); livre.reussir('ballon'); }
  }
  dessiner();
  app.corps.append(S, el('div', { class: 'rangee' },
    el('button', { class: 'principal', onclick: frotter }, '💇 Frotter sur les cheveux'),
    el('button', { onclick: approcher }, '🎈 Approcher des papiers'),
    el('button', { class: 'petit', onclick: () => { etat.charges = 0; etat.papiers.forEach((p) => { p.colle = false; }); dessiner(); info.textContent = 'Ballon tout neuf, pas chargé.'; } }, 'Recommencer')), info);
  app.ballon = { frotter, approcher, etat };
}

// ====================================================================
//  Page : les électrons dans le fil
// ====================================================================
function fil(app, livre, { billes = false } = {}) {
  app.vider(); app.titre(billes ? 'Le tuyau plein de billes' : 'Dans un fil de cuivre');
  const S = s('svg', { class: 'electrons-elec', viewBox: '0 0 560 200', role: 'img', 'aria-label': billes ? 'un tuyau rempli de billes' : 'le dedans d\'un fil : des atomes et des électrons qui bougent' });
  const etat = { pile: false, t0: performance.now(), pousses: 0 };
  const a = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const electrons = Array.from({ length: 34 }, (_, k) => ({ x: 30 + a(k) * 500, y: 55 + a(k + 99) * 90, vx: 0, vy: 0 }));
  const info = phrase('');
  let dernier = performance.now();
  function boucle(t) {
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t;
    S.replaceChildren();
    if (billes) {
      S.append(s('rect', { x: 30, y: 70, width: 500, height: 60, rx: 30, fill: '#e8eef2', stroke: '#8a8a8a', 'stroke-width': 4 }));
      const decal = Math.min(1, (t - etat.t0) / 400) * (etat.pousses ? 1 : 0);
      for (let k = 0; k < 9; k++) {
        const x = 62 + k * 54 + decal * 54;
        S.append(s('circle', { cx: Math.min(x, 600), cy: 100, r: 25, fill: k % 2 ? '#2f6db5' : '#5a8fd0', stroke: '#1d4c85', 'stroke-width': 2 }));
      }
      if (etat.pousses) S.append(s('text', { x: 28, y: 50, 'font-size': 15, 'font-weight': 800, fill: '#2b2620', texte: '👉 une bille entre' }), s('text', { x: 532, y: 50, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 800, fill: '#2b2620', texte: 'une bille sort, tout de suite 👉' }));
    } else {
      S.append(s('rect', { x: 10, y: 40, width: 540, height: 120, rx: 18, fill: '#f4d6b4', stroke: '#c07a3a', 'stroke-width': 3 }));
      for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) S.append(s('circle', { cx: 40 + i * 48, cy: 70 + j * 30, r: 11, fill: '#d9853a', opacity: 0.8 }), s('text', { x: 40 + i * 48, y: 75 + j * 30, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff', texte: '+' }));
      for (const e of electrons) {
        e.vx += (Math.random() - 0.5) * 900 * dt; e.vy += (Math.random() - 0.5) * 900 * dt;
        e.vx *= 0.9; e.vy *= 0.9;
        e.x += (e.vx + (etat.pile ? -60 : 0)) * dt; e.y += e.vy * dt;
        if (e.x < 20) e.x += 520; if (e.x > 540) e.x -= 520;
        e.y = Math.max(50, Math.min(150, e.y));
        S.append(s('circle', { cx: e.x, cy: e.y, r: 5, fill: '#2f6db5' }));
      }
      if (etat.pile) S.append(s('text', { x: 20, y: 28, 'font-size': 15, 'font-weight': 800, fill: '#2b2620', texte: '◀ les électrons glissent tous vers le + de la pile' }));
    }
    app.anim = requestAnimationFrame(boucle);
  }
  const boutons = billes
    ? [el('button', { class: 'principal', onclick: () => { etat.pousses++; etat.t0 = performance.now(); info.innerHTML = 'Tu pousses une bille à gauche : <b>au même instant</b>, une bille tombe à droite. Pourtant chaque bille n\'a avancé que d\'une place !'; livre.signaler('pousse'); } }, '👉 Pousser une bille')]
    : [el('button', { class: 'principal', onclick: () => { etat.pile = !etat.pile; info.innerHTML = etat.pile ? 'Pile branchée : tous les électrons gardent leur bougeotte, mais <b>en plus</b> ils glissent ensemble dans le même sens. Ce glissement d\'ensemble, c\'est le courant.' : 'Pile débranchée : les électrons s\'agitent dans tous les sens, mais en moyenne ils ne vont nulle part. Pas de courant.'; livre.signaler('pile', etat.pile); } }, '🔋 Brancher / débrancher la pile')];
  app.corps.append(S, el('div', { class: 'rangee' }, ...boutons), info,
    phrase(billes ? 'Dessin : les billes sont énormes et peu nombreuses. Dans un vrai fil, il y a des milliards de milliards d\'électrons.' : 'Dessin : les ronds orange sont les atomes de cuivre (ils restent en place), les points bleus les électrons libres. Le glissement est montré beaucoup plus vite qu\'en vrai.', 'etiquette'));
  info.innerHTML = billes ? 'Le tuyau est déjà plein de billes, comme un fil est déjà plein d\'électrons.' : 'Sans pile, les électrons s\'agitent au hasard.';
  app.fil = { etat };
  boucle(performance.now());
}

// ====================================================================
//  Page : conducteur ou isolant ?
// ====================================================================
const OBJETS = [
  { id: 'trombone', nom: 'un trombone', icone: '📎', conduit: true, matiere: 'métal (de l\'acier)' },
  { id: 'cuivre', nom: 'un fil de cuivre', icone: '🧶', conduit: true, matiere: 'métal (du cuivre)' },
  { id: 'cle', nom: 'une clé', icone: '🔑', conduit: true, matiere: 'métal' },
  { id: 'alu', nom: 'du papier d\'aluminium', icone: '🥈', conduit: true, matiere: 'métal (de l\'aluminium)' },
  { id: 'regle', nom: 'une règle en plastique', icone: '📏', conduit: false, matiere: 'plastique' },
  { id: 'gomme', nom: 'une gomme', icone: '🧽', conduit: false, matiere: 'caoutchouc' },
  { id: 'verre', nom: 'un verre', icone: '🥛', conduit: false, matiere: 'verre' },
  { id: 'papier', nom: 'une feuille de papier', icone: '📄', conduit: false, matiere: 'papier' },
];
export { OBJETS };
function testeur(app, livre) {
  app.vider(); app.titre('Le testeur : conducteur ou isolant ?');
  const vus = new Set(livre.lire('testes', []));
  const S = s('svg', { class: 'electrons-elec', viewBox: '0 0 460 220', role: 'img', 'aria-label': 'une pile, une lampe et deux pinces avec un objet entre elles' });
  const info = phrase('Choisis un objet : il se met entre les deux pinces. Avant de regarder la lampe, tu fais ton hypothèse : une seule réponse par objet.');
  const zoneHyp = el('div');
  let objet = null, cache = false;
  function dessiner() {
    const allume = objet && objet.conduit && !cache ? 1 : 0;
    S.replaceChildren();
    S.append(s('path', { d: 'M60,170 V60 H400 V170 H290 M170,170 H60', fill: 'none', stroke: '#d23c2c', 'stroke-width': 4 }));
    const g1 = s('g', { transform: 'translate(60,150) rotate(-90)' }); g1.innerHTML = dessin('pile', { L: 80 }); S.append(g1);
    const g2 = s('g', { transform: 'translate(190,60)' }); g2.innerHTML = dessin('lampe', { L: 80, allume }); S.append(g2);
    if (cache) S.append(s('circle', { cx: 230, cy: 60, r: 30, fill: '#f7f1fd', stroke: '#7d4fb3', 'stroke-width': 3 }), s('text', { x: 230, y: 70, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#7d4fb3', texte: '?' }));
    S.append(s('rect', { x: 160, y: 160, width: 22, height: 20, rx: 4, fill: '#444' }), s('rect', { x: 278, y: 160, width: 22, height: 20, rx: 4, fill: '#444' }));
    if (objet) S.append(s('text', { x: 230, y: 185, 'text-anchor': 'middle', 'font-size': 44, texte: objet.icone }));
    else S.append(s('text', { x: 230, y: 180, 'text-anchor': 'middle', 'font-size': 14, fill: '#6b6052', texte: '(rien entre les pinces)' }));
  }
  const bouton = (o) => choix.querySelector(`[data-objet="${o.id}"]`);
  /** La lampe montre le résultat ; compte = l'objet a été testé après une hypothèse (pas un « Montre-moi ») */
  function resultat(o, compte = true) {
    cache = false; dessiner();
    bouton(o).classList.add(o.conduit ? 'bon' : 'faux');
    info.innerHTML = o.conduit ? `💡 La lampe s'allume : ${o.nom} (${o.matiere}) est un <b>conducteur</b>.` : `La lampe reste éteinte : ${o.nom} (${o.matiere}) est un <b>isolant</b>.`;
    if (compte) { vus.add(o.id); livre.garder('testes', [...vus]); }
    if (compte && vus.size === OBJETS.length) { livre.reussir('testeur'); livre.signaler('tous'); }
    livre.signaler('teste', o);
  }
  function choisir(o, montre = false) {
    objet = o;
    for (const b of choix.children) b.setAttribute('aria-pressed', String(b.dataset.objet === o.id));
    zoneHyp.replaceChildren();
    if (vus.has(o.id) || montre) { resultat(o, !montre); return; }
    cache = true; dessiner();
    info.innerHTML = `${o.icone} ${o.nom} est entre les pinces. La lampe est cachée : ton hypothèse d'abord !`;
    const h = hypothese({ livre, id: `testeur-${o.id}`, compact: true, memoire: false, question: `Avec ${o.nom}, la lampe…`,
      choix: [{ v: 'allume', t: 's\'allume', icone: '💡' }, { v: 'eteinte', t: 'reste éteinte', icone: '⚫' }],
      reponse: o.conduit ? 'allume' : 'eteinte', motResultat: 'La lampe',
      expliquer: () => `C'est du ${o.matiere} : ${o.conduit ? 'un métal, il conduit' : 'pas un métal, il isole'}.`,
      reveler: () => resultat(o) });
    zoneHyp.append(h.el);
  }
  const choix = el('div', { class: 'choix-elec' }, ...OBJETS.map((o) => el('button', { 'data-objet': o.id, class: vus.has(o.id) ? (o.conduit ? 'bon' : 'faux') : '', onclick: () => choisir(o) }, `${o.icone} ${o.nom}`)));
  dessiner();
  app.corps.append(S, choix, zoneHyp, info);
  app.testeur = { choisir: (id, montre = false) => choisir(OBJETS.find((o) => o.id === id), montre) };
}

// ====================================================================
//  Page : empiler des éléments (la pile de Volta, et nos piles)
// ====================================================================
function empiler(app, livre) {
  app.vider(); app.titre('Empiler des éléments');
  let n = 1;
  const S = s('svg', { class: 'electrons-elec', style: 'max-width:240px', viewBox: '60 30 200 250', role: 'img', 'aria-label': 'une colonne d\'éléments de pile empilés' });
  const grand = el('div', { class: 'grands-sci' });
  const info = phrase('');
  function dessiner() {
    S.replaceChildren();
    for (let k = 0; k < n; k++) {
      const y = 270 - (k + 1) * 34;
      S.append(s('rect', { x: 100, y, width: 100, height: 30, rx: 6, fill: '#2c2c2c' }), s('rect', { x: 100, y, width: 100, height: 8, rx: 3, fill: '#d9a520' }),
        s('text', { x: 150, y: y + 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff', texte: `${virg(E_AA)} V` }));
    }
    S.append(s('text', { x: 215, y: 270 - n * 34 + 14, 'font-size': 18, 'font-weight': 800, fill: '#c0392b', texte: '+' }), s('text', { x: 215, y: 266, 'font-size': 18, 'font-weight': 800, fill: '#2b2620', texte: '−' }));
    grand.innerHTML = `<div>éléments empilés<b>${n}</b></div><div>poussée totale<b>${virg(+(n * E_AA).toFixed(1))} V</b></div>`;
    const nom = n === CALCULS.elementsPlate ? ' : c\'est une <b>pile plate de 4,5 V</b> !' : n === CALCULS.elements9 ? ' : c\'est une <b>pile carrée de 9 V</b> !' : '';
    info.innerHTML = `${n} élément${n > 1 ? 's' : ''} de ${virg(E_AA)} V l'un sur l'autre${nom}`;
    if (nom) livre.signaler('pile-connue', n);
  }
  const plus = el('button', { class: 'principal', disabled: true, onclick: () => { if (n < 6) { n++; dessiner(); } } }, '➕ Ajouter un élément');
  const moins = el('button', { disabled: true, onclick: () => { if (n > 1) { n--; dessiner(); } } }, '➖ Enlever');
  app.corps.append(pari('Avec 4 éléments de 1,5 V l\'un sur l\'autre, combien de volts ?', [{ v: 4, t: '4 V' }, { v: 5.5, t: '5,5 V' }, { v: 6, t: '6 V' }, { v: 1.5, t: '1,5 V' }], () => {
    n = 4; dessiner(); plus.disabled = false; moins.disabled = false;
    livre.reussir('empiler');
  }, { livre, id: 'empiler', reponse: 6, motResultat: 'La colonne pousse',
    rappel: 'Un élément de pile pousse avec 1,5 V. La pile plate (4,5 V), c\'est 3 éléments ; la pile carrée (9 V), 6 éléments.',
    pourquoi: [
      { v: 'ajoute', t: 'Les poussées s\'ajoutent : 1,5 + 1,5 + 1,5 + 1,5', juste: true },
      { v: 'pareil', t: 'Chaque élément pousse pareil, donc la colonne aussi', retour: 'Chaque élément pousse pareil, oui… mais ils poussent l\'un derrière l\'autre : leurs poussées s\'ajoutent.' },
      { v: 'compte', t: 'On compte 1 volt par élément', retour: 'Un élément pousse avec 1,5 V, pas 1 V : 4 éléments, 4 fois 1,5 V.' },
    ],
    expliquer: () => '1,5 + 1,5 + 1,5 + 1,5 = 6 V : les poussées s\'ajoutent. Tu peux maintenant empiler toi-même (➕ / ➖).' }),
  el('div', { class: 'pendule-haut' }, S, el('div', {}, grand, el('div', { class: 'rangee' }, plus, moins))), info);
  dessiner();
  app.empiler = { regler(k) { n = k; dessiner(); plus.disabled = false; moins.disabled = false; } };
}

// ====================================================================
//  Page : la prise, bien trop forte
// ====================================================================
function barres(app) {
  app.vider(); app.titre('Qui pousse le plus fort ?');
  const lignes = [['pile ronde', E_AA, '#2f6db5'], ['pile plate', E_PLATE, '#2f6db5'], ['pile carrée', E_9, '#2f6db5'], ['prise du mur', SECTEUR, '#c0392b']];
  const S = s('svg', { class: 'graphe-sci', viewBox: '0 0 560 250', role: 'img', 'aria-label': 'barres : la tension de trois piles et de la prise' });
  const X = (v) => 120 + (v / SECTEUR) * 380;
  lignes.forEach(([nom, v, c], k) => {
    const y = 30 + k * 52;
    S.append(s('text', { x: 112, y: y + 22, 'text-anchor': 'end', class: 'grad', texte: nom }), s('rect', { x: 120, y, width: Math.max(3, X(v) - 120), height: 32, fill: c, rx: 3 }),
      s('text', { x: X(v) + 8 > 480 ? X(v) - 8 : X(v) + 8, y: y + 22, 'text-anchor': X(v) + 8 > 480 ? 'end' : 'start', class: 'grad', style: X(v) + 8 > 480 ? 'fill:#fff' : undefined, texte: `${virg(v)} V` }));
  });
  S.append(s('line', { x1: 120, x2: 120, y1: 20, y2: 236, class: 'axe' }));
  app.corps.append(S, el('details', { class: 'aide-lire', open: true }, el('summary', {}, '❓ Comment lire ce dessin'),
    el('p', {}, 'Chaque barre, c\'est la poussée (la tension, en volts) d\'une source. Plus la barre est longue, plus ça pousse fort.'),
    el('p', {}, `La barre de la prise est si longue que les piles ont l'air minuscules : la prise pousse plus de ${CALCULS.fois230} fois plus fort qu'une pile ronde.`)));
}

// ====================================================================
export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'C\'est quoi, l\'électricité ?',
  sousTitre: 'des grains minuscules qui avancent tous ensemble',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir', titre: 'Partout autour de toi',
      texte: `<p>Une lampe, une tablette, une voiture électrique, une sonnette… et tous les robots. Ils marchent tous à l'<b>électricité</b>.</p>
<p>Mais c'est quoi, au juste ? On ne la voit pas, on ne l'entend pas (sauf quand un appareil fait du bruit). Dans ce livre, on va ouvrir un fil pour regarder dedans… en imagination.</p>
<p>🤔 <b>Avant de lire la suite :</b> d'après toi, est-ce que l'électricité, c'est une chose qui coule (comme de l'eau), une chose qui pousse, ou autre chose ? Garde ton idée en tête : on vérifiera.</p>
${SECURITE_BASE}`,
      entree(app) {
        app.vider(); app.titre('Ils marchent tous à l\'électricité');
        const cartes = [['💡', 'La lampe', 'Le courant traverse un fil fin qui chauffe tant qu\'il brille (ou une LED).'], ['📱', 'La tablette', 'Sa batterie fournit le courant à l\'écran, aux haut-parleurs, aux petits capteurs.'], ['🔔', 'La sonnette', 'Le courant fait vibrer une petite pièce : ça sonne.'], ['🤖', 'Le robot', 'Des moteurs pour bouger, des capteurs pour sentir, un petit cerveau électronique pour décider.']];
        app.corps.append(...cartes.map(([i, t, d]) => el('div', { class: 'carte-appli carte-exemple' }, el('div', { class: 'icone-sci' }, i), el('div', {}, el('b', {}, t), el('p', {}, d)))));
      },
    },
    {
      chapitre: 'Découvrir', titre: 'L\'ambre qui attire',
      texte: `<p>Il y a très longtemps, les gens savaient déjà une chose bizarre : si on frotte un bâton d'<b>ambre</b> (une résine d'arbre devenue dure comme une pierre) avec une fourrure de chat, il attire des plumes ! ${src('ambreFourrure')}</p>
<p>Un savant grec, Thalès de Milet, l'a observé vers l'an 600 avant notre ère. ${src('thales')}</p>
<p>En 1600, un savant anglais, William Gilbert, a inventé un mot pour ça, à partir du mot grec pour l'ambre : <i>elektron</i>. ${src('gilbert')} C'est de là que vient « électricité » !</p>
<p>Tu peux le refaire avec un ballon et tes cheveux. Essaie dans l'appli, puis pour de vrai.</p>
<button class="montre" data-action="frotter">Montre-moi</button>
<p data-quand="attire" class="cache">✅ Un ballon frotté sur les cheveux se charge en « moins » ${src('ballon')} : il a attrapé des ${MOTS.electrons} des cheveux. Et les cheveux, eux, peuvent se dresser ! ${src('cheveux')}</p>`,
      entree(app, livre) { ballon(app, livre); },
      actions: { frotter(app) { app.ballon.frotter(); app.ballon.frotter(); app.ballon.frotter(); setTimeout(() => app.ballon.approcher(), 600); } },
    },
    {
      chapitre: 'Dans le fil', titre: 'Des électrons qui se promènent',
      texte: `<p>Tout est fait d'atomes (tu peux en construire dans ${LIENS.atelier}). Autour de chaque atome tournent des grains encore plus petits : les ${MOTS.electrons}.</p>
<p>Dans un métal, comme le cuivre des fils, certains électrons ne restent pas attachés à leur atome : ils se promènent librement. Les métaux conduisent bien l'électricité justement parce qu'ils ont beaucoup de ces électrons libres. ${src('electronsLibres')}</p>
<p>Sans pile, ils s'agitent dans tous les sens, au hasard. Quand on branche une pile, ils glissent tous ensemble dans le même sens : c'est ça, le <b>${MOTS.courant}</b> électrique. ${src('electronsCourent')}</p>
<button class="montre" data-action="pile">Montre-moi</button>`,
      entree(app, livre) { fil(app, livre); },
      actions: { pile(app, livre) { if (!app.fil.etat.pile) app.corps.querySelector('button.principal').click(); } },
    },
    {
      chapitre: 'Dans le fil', titre: 'Lents… mais tout de suite là',
      texte: `<p>Quand tu appuies sur l'interrupteur, la lampe s'allume tout de suite.</p>
<div data-hypothese="electrons-vitesse"></div>
<p data-quand="hypothese-electrons-vitesse" class="cache">Eh non ! Dans un fil, les électrons avancent <b>très lentement</b> : dans un exemple de Wikipédia, à 23 micromètres par seconde ${src('deriveExemple')} (un micromètre, c'est un millième de millimètre). Une fourmi va des milliers de fois plus vite !</p>
<p data-quand="hypothese-electrons-vitesse" class="cache">Alors pourquoi la lampe s'allume-t-elle tout de suite ? Parce que le fil est <b>déjà plein</b> d'électrons, comme le tuyau est plein de billes : dès qu'on pousse d'un côté, ça pousse partout en même temps.</p>
${modele(`Les billes sont un ${MOTS.modele} : elles aident à comprendre « tout le tuyau pousse en même temps ». Mais les électrons ne se touchent pas comme des billes, et ils s'agitent sans arrêt. Un modèle est utile, jamais tout à fait vrai : voir ${LIENS.modeles}.`)}
<button class="montre" data-action="pousser">Montre-moi</button>`,
      entree(app, livre) {
        fil(app, livre, { billes: true });
        hypotheseAvant(app, livre, { id: 'electrons-vitesse', question: 'Les électrons foncent-ils à toute vitesse de l\'interrupteur jusqu\'à la lampe ?',
          rappel: ['Un fil de cuivre est plein d\'électrons libres, d\'un bout à l\'autre.', 'La pile les pousse tous ensemble.'],
          choix: [{ v: 'vite', t: 'Oui, très vite, comme la lumière', icone: '⚡' }, { v: 'moyen', t: 'À peu près à la vitesse d\'une voiture', icone: '🚗' }, { v: 'lent', t: 'Non, ils avancent très lentement', icone: '🐌' }],
          reponse: 'lent', motResultat: 'Ce qu\'on mesure',
          pourquoi: [
            { v: 'allume', t: 'La lampe s\'allume tout de suite, donc ils vont vite', retour: 'C\'est le piège : la lampe s\'allume tout de suite parce que le fil est <b>déjà plein</b> d\'électrons, pas parce qu\'ils vont vite.' },
            { v: 'plein', t: 'Le fil est déjà plein : pas besoin qu\'ils aillent vite', juste: true },
          ],
          reveler: () => app.corps.querySelector('button.principal').click() }, { zone: null });
      },
      actions: { pousser(app) { app.corps.querySelector('button.principal').click(); app.hyp.montrer(); } },
    },
    {
      chapitre: 'Dans le fil', titre: 'Conducteur ou isolant ?',
      texte: `<p>Le courant passe bien dans certaines matières : on les appelle des <b>${MOTS.conducteur}s</b>. Ce sont surtout les métaux. Le cuivre est si bon qu'il sert de référence pour comparer tous les autres ${src('cuivre')} (voir ${LIENS.cuivre}).</p>
<p>D'autres matières ne laissent presque pas passer le courant : ce sont les <b>${MOTS.isolant}s</b>. Le verre, le papier ${src('isolantsVerre')}, le caoutchouc et la plupart des plastiques ${src('isolantsPlastique')}.</p>
<p>C'est pour ça qu'un fil électrique est fait de <b>cuivre</b> (pour conduire) entouré de <b>plastique</b> (pour isoler : on peut le toucher, et deux fils ne se mélangent pas).</p>
<p>Teste les 8 objets. Avant chaque essai, la lampe est cachée : fais ton hypothèse (elle s'allume ou pas ?), en t'appuyant sur la règle des métaux.</p>
<button class="montre" data-action="tester">Montre-moi</button>
<p data-quand="tous" class="cache">✅ Tous testés ! Les métaux allument la lampe, les autres non. Tu peux le refaire pour de vrai avec une pile plate, une petite lampe et deux fils, avec un adulte.</p>`,
      entree(app, livre) { testeur(app, livre); },
      actions: { tester(app) { app.testeur.choisir('trombone', true); app.plusTard(() => app.testeur.choisir('gomme', true), 900); } },
    },
    {
      chapitre: 'La pile', titre: 'La pile de Volta',
      texte: `<p>En 1800, un savant italien, Alessandro Volta, empile des disques de cuivre et de zinc, séparés par du carton mouillé d'eau salée. ${src('volta')} Il obtient la première <b>pile</b> : un objet qui fait couler du courant sans s'arrêter (tant qu'elle n'est pas usée). Il l'annonce par une lettre le 20 mars 1800. ${src('voltaLettre')}</p>
<p>Le mot « pile » vient de là : c'était une vraie pile de disques !</p>
<p>Nos piles d'aujourd'hui marchent pareil, avec d'autres matières. Une pile ronde ordinaire pousse avec une ${MOTS.tension} de 1,5 <b>volt</b> ${src('pileAA')} (le volt, c'est l'unité de la poussée, ${src('voltNom')} en l'honneur de Volta).</p>
<p>Une pile plate de 4,5 V, c'est trois éléments de 1,5 V empilés ${src('pilePlate')} ; une pile carrée de 9 V, six éléments ${src('pile9V')}.</p>
<button class="montre" data-action="neuf">Montre-moi la pile de 9 V</button>`,
      entree(app, livre) { empiler(app, livre); },
      actions: { neuf(app) { app.empiler.regler(CALCULS.elements9); } },
    },
    {
      chapitre: 'La pile', titre: 'Jamais la prise du mur',
      texte: `<p>Les prises de la maison, en France comme dans toute l'Europe, donnent 230 volts ${src('secteur230')}. C'est plus de ${CALCULS.fois230} fois la poussée d'une pile ronde !</p>
${securite(`<p>Une petite pile, on peut la manipuler sans danger. La prise, <b>jamais</b> : elle pousse si fort que le courant peut traverser le corps. On n'y met ni doigt, ni objet, ni fil.</p>
<p>On n'expérimente qu'avec des <b>petites piles</b> (1,5 V, 4,5 V, 9 V), avec un adulte.</p>
<p>Les batteries au <b>lithium</b> (celles des téléphones, des tablettes) peuvent devenir <b>très chaudes</b> si on les abîme ou si on les court-circuite : on ne les ouvre pas, on ne les perce pas, on ne s'en sert pas pour bricoler.</p>`)}
<p>Bonne nouvelle : tous les robots de ce rayon marchent avec des piles.</p>`,
      entree(app) { barres(app); },
    },
    {
      chapitre: 'La pile', titre: 'Ce qu\'on a compris',
      texte: `<p>📝 À retenir :</p>
<ul><li>Dans un fil de métal, des <b>électrons</b> peuvent se promener.</li>
<li>Une <b>pile</b> les pousse : ils glissent tous ensemble, c'est le <b>courant</b>.</li>
<li>Ils avancent lentement, mais le fil est déjà plein : ça part tout de suite.</li>
<li>Les métaux <b>conduisent</b>, le plastique, le verre, le papier <b>isolent</b>.</li>
<li>La poussée d'une pile se mesure en <b>volts</b>. Petites piles seulement !</li></ul>
<p>Alors, ton idée du début ? L'électricité, c'est un peu des deux : quelque chose qui <b>coule</b> (le courant) parce que quelque chose <b>pousse</b> (la tension). On le verra dans ${LIENS.livre('tension-courant', 'Pousser et couler')}.</p>
<p>Prochain livre : ${LIENS.livre('circuit', 'Le circuit qui fait le tour')} — pourquoi il faut toujours une boucle.</p>`,
      entree(app) {
        app.vider(); app.titre('Un fil électrique, de près');
        app.corps.append(el('div', { class: 'carte-appli', html: `<svg class="electrons-elec" viewBox="0 0 560 140" role="img" aria-label="schéma d'un fil électrique coupé : du cuivre au milieu, du plastique autour"><rect x="20" y="40" width="420" height="60" rx="30" fill="#d23c2c"/><rect x="380" y="55" width="160" height="30" rx="6" fill="#d9853a"/><text x="200" y="76" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">plastique (isolant)</text><text x="470" y="120" text-anchor="middle" font-size="16" font-weight="800" fill="#2b2620">cuivre (conducteur)</text></svg><p class="etiquette">Schéma : un fil électrique, avec sa gaine de plastique ouverte au bout.</p>` }));
      },
    },
  ],
};
