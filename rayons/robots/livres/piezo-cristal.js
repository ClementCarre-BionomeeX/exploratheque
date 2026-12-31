// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le cristal qu'on écrase » : l'effet piézoélectrique direct. L'allume-gaz sans pile, les frères Curie,
// la maille jouet du quartz (les centres des + et des − se séparent), la tension proportionnelle à la force, les usages.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, photoPiezo, schema, grands, graphe, s, mot, avantDeVoir, essai } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as P from '../moteurs/piezo.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const CRISTAL = mot('cristal', 'Une matière dont les atomes sont rangés en motif qui se répète, toujours pareil, comme les carreaux d\'un carrelage.');
const TENSION = mot('tension', 'La « poussée » qui fait avancer l\'électricité dans un fil. On la mesure en volts (V). Une pile ronde pousse avec 1,5 V.');
const ETINCELLE = mot('étincelle', 'Un tout petit éclair : l\'électricité saute à travers l\'air d\'un bout de métal à l\'autre.');
const ATOME = mot('atome', 'Le plus petit morceau d\'un élément (le silicium, l\'oxygène, le fer…). Tout ce qui nous entoure est fait d\'atomes.');
const CHARGE = mot('charge', 'Un atome peut avoir un peu trop ou pas assez d\'électrons. Il porte alors une charge : − (trop d\'électrons) ou + (pas assez).');
const MODELE = mot('modèle', 'Une recette simplifiée qui imite un morceau du monde. Elle oublie des détails exprès : elle est fausse, mais utile.');
const PROPORTIONNEL = mot('proportionnel', 'Deux fois plus de l\'un donne deux fois plus de l\'autre ; trois fois plus donne trois fois plus, et ainsi de suite.');
const FICHE_SI = 'livre.html?l=atomes/element&z=14&cle=atomes/element-14';
const FICHE_O = 'livre.html?l=atomes/element&z=8&cle=atomes/element-8';
const LIVRE_INVERSE = 'livre.html?l=robots/piezo-inverse';

// ====================================================================
//  L'allume-gaz : on appuie, une étincelle… et pas de pile
// ====================================================================
function allumeGaz(app, livre) {
  app.vider(); app.titre('L\'allume-gaz');
  const W = 520, H = 250;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un allume-gaz : une poignée avec une gâchette et un long bec' }), W, H);
  // la poignée, le bec, la gâchette
  S.append(s('path', { d: 'M40 120 Q40 90 70 90 H230 Q250 90 250 110 V150 Q250 170 230 170 H120 L95 215 H55 L70 170 Q40 165 40 140 Z', fill: '#e9e2d6', stroke: '#4a4036', 'stroke-width': 3 }),
    s('rect', { x: 250, y: 112, width: 220, height: 18, rx: 6, fill: '#b9c0c7', stroke: '#4a525a', 'stroke-width': 2 }));
  const gachette = s('rect', { x: 128, y: 168, width: 22, height: 34, rx: 6, fill: '#d94f2b', stroke: '#7a2a14', 'stroke-width': 2 });
  S.append(gachette);
  // l'intérieur (caché tant qu'on n'a pas ouvert) : un marteau, un ressort, un petit cristal, deux fils jusqu'au bout du bec
  const dedans = s('g', { opacity: 0 });
  dedans.append(s('rect', { x: 60, y: 100, width: 170, height: 60, rx: 8, fill: '#fff', stroke: '#4a4036', 'stroke-width': 2, 'stroke-dasharray': '6 4' }),
    s('path', { d: 'M72 130 l6 -10 l6 20 l6 -20 l6 20 l6 -20 l6 10', fill: 'none', stroke: '#6a6a6a', 'stroke-width': 2.5 }),
    s('text', { x: 90, y: 154, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'ressort' }));
  const marteau = s('rect', { x: 118, y: 118, width: 26, height: 24, rx: 3, class: 'fer-rob' });
  dedans.append(marteau, s('text', { x: 131, y: 112, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'marteau' }),
    s('rect', { x: 170, y: 116, width: 24, height: 28, rx: 2, fill: '#cfe9f5', stroke: '#2a6f8a', 'stroke-width': 2 }),
    s('text', { x: 182, y: 112, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'cristal' }),
    s('path', { d: 'M194 124 H460', fill: 'none', stroke: '#c27a2e', 'stroke-width': 2 }), s('path', { d: 'M194 136 H452', fill: 'none', stroke: '#c27a2e', 'stroke-width': 2 }),
    s('text', { x: 330, y: 158, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'deux fils jusqu\'au bout du bec' }));
  S.append(dedans);
  const eclair = s('path', { d: 'M466 112 l14 -14 l-6 12 l14 -6 l-12 16 l8 -2 l-14 12', fill: '#ffd34d', stroke: '#e08a00', 'stroke-width': 2, opacity: 0 });
  S.append(eclair, s('text', { x: 470, y: 160, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'bout du bec' }));
  const etat = { ouvert: false, appuis: 0 };
  const bAppui = el('button', { class: 'principal', onclick: () => appuyer() }, '👆 Appuyer sur la gâchette');
  const bOuvrir = el('button', { onclick: () => ouvrir() }, '🔍 Ouvrir l\'allume-gaz');
  function appuyer() {
    etat.appuis++;
    gachette.setAttribute('transform', 'translate(0 -10)'); marteau.setAttribute('transform', 'translate(24 0)');
    eclair.setAttribute('opacity', 1);
    clearTimeout(app.attente);
    app.attente = setTimeout(() => { gachette.removeAttribute('transform'); marteau.removeAttribute('transform'); eclair.setAttribute('opacity', 0); }, 450);
    livre.signaler('etincelle', { appuis: etat.appuis });
  }
  function ouvrir(v = !etat.ouvert) {
    etat.ouvert = v; dedans.setAttribute('opacity', v ? 1 : 0);
    bOuvrir.textContent = v ? '🔒 Refermer' : '🔍 Ouvrir l\'allume-gaz';
    if (v) livre.signaler('ouvert');
  }
  app.corps.append(S, el('div', { class: 'rangee' }, bAppui, bOuvrir), photoPiezo('allume-gaz', 'Un vrai allume-gaz de cuisine, de près.'));
  app.allume = { appuyer, ouvrir, etat, bOuvrir };
}

// ====================================================================
//  La maille jouet du quartz : on écrase, on tire
// ====================================================================
function mailleQuartz(app, livre) {
  app.vider(); app.titre('Dans le quartz (modèle jouet)');
  const W = 520, H = 300, CX = 200, CY = 150;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'six atomes sur un hexagone, trois + et trois −, entre deux plaques, avec un appareil qui mesure la tension' }), W, H);
  const zone = s('g'); S.append(zone);
  const etat = { e: 0 };
  const info = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const sortie = el('div');
  function dessiner() {
    zone.replaceChildren();
    const m = P.maille(etat.e);
    const haut = Math.min(...m.atomes.map((a) => a.y)) - 24, bas = Math.max(...m.atomes.map((a) => a.y)) + 24;
    const t = P.tensionMaille(etat.e);
    const signeHaut = t > 0 ? '−' : t < 0 ? '+' : '', signeBas = t > 0 ? '+' : t < 0 ? '−' : '';
    // les deux plaques de métal (en haut et en bas) qui appuient ou tirent
    zone.append(s('rect', { x: CX - 110, y: CY + haut - 12, width: 220, height: 12, rx: 3, class: 'fer-rob' }), s('rect', { x: CX - 110, y: CY + bas, width: 220, height: 12, rx: 3, class: 'fer-rob' }));
    if (etat.e > 0.02) zone.append(s('text', { x: CX, y: CY + haut - 20, 'text-anchor': 'middle', class: 'etiq-rob', texte: '⬇ on écrase ⬇' }), s('text', { x: CX, y: CY + bas + 30, 'text-anchor': 'middle', class: 'etiq-rob', texte: '⬆ on écrase ⬆' }));
    if (etat.e < -0.02) zone.append(s('text', { x: CX, y: CY + haut - 20, 'text-anchor': 'middle', class: 'etiq-rob', texte: '⬆ on tire ⬆' }), s('text', { x: CX, y: CY + bas + 30, 'text-anchor': 'middle', class: 'etiq-rob', texte: '⬇ on tire ⬇' }));
    if (signeHaut) zone.append(s('text', { x: CX + 124, y: CY + haut - 2, class: 'etiq-rob', texte: `face ${signeHaut}` }), s('text', { x: CX + 124, y: CY + bas + 10, class: 'etiq-rob', texte: `face ${signeBas}` }));
    // les liaisons de l'hexagone
    const pts = m.atomes.map((a) => `${CX + a.x},${CY + a.y}`).join(' ');
    zone.append(s('polygon', { points: pts, fill: 'none', stroke: '#9a8f80', 'stroke-width': 3 }));
    for (const a of m.atomes) {
      zone.append(s('circle', { cx: CX + a.x, cy: CY + a.y, r: a.signe > 0 ? 17 : 13, fill: a.signe > 0 ? '#f0a8a0' : '#9cc4f0', stroke: a.signe > 0 ? '#a8322a' : '#2a5fa8', 'stroke-width': 2.5 }),
        s('text', { x: CX + a.x, y: CY + a.y + 5, 'text-anchor': 'middle', class: 'etiq-rob', texte: a.signe > 0 ? '+' : '−' }));
    }
    // les deux centres : croix rouge (+) et croix bleue (−)
    const croix = (c, couleur) => s('path', { d: `M${CX + c.x - 9} ${CY + c.y} h18 M${CX + c.x} ${CY + c.y - 9} v18`, stroke: couleur, 'stroke-width': 4, 'stroke-linecap': 'round' });
    zone.append(croix(m.moins, '#2a5fa8'), croix(m.plus, '#c0392b'));
    // l'appareil de mesure, à droite
    const VX = 420, VY = 150;
    zone.append(s('circle', { cx: VX, cy: VY, r: 56, fill: '#fff', stroke: '#4a4036', 'stroke-width': 3 }),
      s('text', { x: VX - 40, y: VY + 34, class: 'etiq-rob petit', texte: '−' }), s('text', { x: VX + 34, y: VY + 34, class: 'etiq-rob petit', texte: '+' }),
      s('text', { x: VX, y: VY + 46, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'tension' }),
      s('path', { d: `M${CX + 110} ${CY + haut - 6} H${VX - 30} V${VY - 50}`, fill: 'none', stroke: '#c27a2e', 'stroke-width': 2 }),
      s('path', { d: `M${CX + 110} ${CY + bas + 6} H${VX + 30} V${VY + 50}`, fill: 'none', stroke: '#c27a2e', 'stroke-width': 2 }));
    const angle = Math.max(-1, Math.min(1, t / 5)) * 60;
    zone.append(s('line', { x1: VX, y1: VY, x2: VX + 44 * Math.sin((angle * Math.PI) / 180), y2: VY - 44 * Math.cos((angle * Math.PI) / 180), stroke: '#c0392b', 'stroke-width': 4, 'stroke-linecap': 'round' }), s('circle', { cx: VX, cy: VY, r: 5, fill: '#333' }));
    sortie.replaceChildren(grands([['écrasement', etat.e > 0 ? `${nombre(etat.e * 100, 0)} %` : etat.e < 0 ? `tiré ${nombre(-etat.e * 100, 0)} %` : 'aucun'], ['tension (crans)', nombre(t, 1)]]));
    info.innerHTML = Math.abs(etat.e) < 0.02
      ? 'Au repos, la croix rouge (le centre des +) et la croix bleue (le centre des −) sont au même endroit : vu de loin, le cristal n\'a pas de charge. L\'aiguille ne bouge pas.'
      : etat.e > 0 ? 'On écrase : le + du haut et le − du bas rentrent vers le milieu. La croix rouge descend, la croix bleue monte : les deux centres se séparent. La face du bas devient +, celle du haut − : c\'est une tension !'
        : 'On tire : le + du haut et le − du bas s\'éloignent du milieu. Les croix se séparent dans l\'autre sens.';
    if (Math.abs(etat.e) > 0.02) livre.signaler('maille', { e: etat.e, t });
  }
  const regler = (e) => { etat.e = Math.max(-1, Math.min(1, Math.round(e * 10) / 10)); curseur.value = etat.e * 10; dessiner(); };
  const curseur = el('input', { type: 'range', min: -10, max: 10, step: 1, value: 0, 'aria-label': 'Écraser (à droite) ou tirer (à gauche)', oninput: (e) => regler(+e.target.value / 10) });
  const bMoins = el('button', { 'aria-label': 'tirer un peu plus', onclick: () => regler(etat.e - 0.1) }, '⬆ Tirer');
  const bPlus = el('button', { 'aria-label': 'écraser un peu plus', onclick: () => regler(etat.e + 0.1) }, '⬇ Écraser');
  const bZero = el('button', { onclick: () => regler(0) }, 'Lâcher');
  app.corps.append(S, sortie, el('label', { class: 'curseur-rob' }, 'tirer', curseur, 'écraser'), el('div', { class: 'rangee' }, bMoins, bZero, bPlus), info,
    el('p', { class: 'etiquette' }, 'Un modèle jouet : le vrai quartz a ses atomes rangés en spirales, en trois dimensions. Mais l\'idée est la même : quand on le déforme, le centre des + et le centre des − ne sont plus au même endroit.'));
  app.maille = { regler, etat, commandes: [curseur, bMoins] };
  dessiner();
}

// ====================================================================
//  Plus on appuie, plus il y a de tension (graphique)
// ====================================================================
function courbePoids(app, livre) {
  app.vider(); app.titre('Des dictionnaires sur le cristal');
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: 8, titre: 'dictionnaires posés sur le cristal', format: (v) => nombre(v, 0), cibles: 8 }, y: { min: 0, max: 14, titre: 'tension (crans)', format: (v) => nombre(v, 0) },
    aide: ['Chaque point est une mesure du modèle : on pose des dictionnaires sur le cristal et on lit la tension.', 'De gauche à droite : de plus en plus de dictionnaires (donc de plus en plus de force).', 'Plus un point est haut, plus la tension est grande.', 'Les points sont sur une ligne droite qui part de zéro : c\'est le signe que les deux sont proportionnels.', 'Touche un point pour lire sa valeur.'] });
  const lire = (n) => G.lire(`<b>${n} dictionnaire${n > 1 ? 's' : ''}</b> : tension de <b>${nombre(P.tensionPoids(n), 1)} crans</b>.`);
  G.couche.append(s('line', { x1: G.X(0), y1: G.Y(0), x2: G.X(8), y2: G.Y(P.tensionPoids(8)), class: 'marque-sci' }));
  for (let n = 0; n <= 8; n++) G.couche.append(s('circle', { cx: G.X(n), cy: G.Y(P.tensionPoids(n)), r: 7, class: 'point-bleu', onclick: () => lire(n) }));
  app.corps.append(G.boite);
  app.courbe = { lire };
  avantDeVoir(livre, {
    id: 'dicos', question: 'Avec <b>6 dictionnaires</b> sur le cristal, combien de crans de tension ?',
    rappel: [`Avec 2 dictionnaires, l'aiguille montre ${nombre(P.tensionPoids(2), 0)} crans.`, 'Antoine Becquerel a mesuré que l\'électricité produite est à peu près proportionnelle à la pression.'],
    nombre: { min: 0, max: 30, pas: 1, depart: 5, unite: 'crans' }, tolerance: 0,
    pourquoi: [
      { v: 'fois3', t: '6 dictionnaires, c\'est 3 fois 2 : 3 fois plus de tension', juste: true },
      { v: 'plus4', t: '4 dictionnaires de plus : 4 crans de plus', retour: 'Ce serait vrai si chaque dictionnaire donnait 1 cran. Ici, 2 dictionnaires en donnent 3 : chacun en donne un et demi.' },
      { v: 'pareil', t: 'Le cristal donne toujours la même tension' },
    ],
    reponse: P.tensionPoids(6), reveler: () => lire(6),
  }, { flous: [G.boite] });
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU,
  titre: 'Le cristal qu\'on écrase',
  sousTitre: 'la piézoélectricité : de l\'électricité en appuyant',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Découvrir',
      titre: 'Une étincelle sans pile',
      texte: `<p>Dans beaucoup de cuisines, on allume le gaz avec un <b>allume-gaz</b> : on appuie sur la gâchette, clic, une petite ${ETINCELLE} jaillit au bout du bec.</p>
        <p>Une étincelle, c'est de l'électricité. Pourtant, on ne change jamais la pile d'un allume-gaz… Avant de l'ouvrir, une hypothèse :</p>
        <div data-hypothese="allume"></div>
        <div data-quand="hypothese-allume" class="cache"><p>Ouvre-le à droite : un ressort, un petit marteau… et un ${CRISTAL}. Quand on appuie, le marteau frappe le cristal d'un coup sec. Le cristal écrasé fabrique une forte ${TENSION}, qui saute en étincelle ${src('allumeGaz')} ${src('briquetBouton', 'briquet')}.</p></div>`,
      entree: (app, livre) => {
        allumeGaz(app, livre);
        avantDeVoir(livre, {
          id: 'allume', question: 'D\'où vient l\'électricité de l\'étincelle ?',
          rappel: ['On ne change jamais la pile d\'un allume-gaz, et il n\'y a pas de fil vers une prise.', 'Il faut appuyer fort sur la gâchette : clic !'],
          choix: [{ v: 'pile', t: 'Une petite pile cachée qui dure très longtemps', icone: '🔋' }, { v: 'cristal', t: 'Un cristal qu\'on écrase d\'un coup', icone: '💎' }, { v: 'aimant', t: 'Un aimant qui passe dans une bobine', icone: '🧲' }],
          pourquoi: [
            { v: 'appui', t: 'C\'est l\'appui sur la gâchette qui donne l\'énergie', juste: true },
            { v: 'pile', t: 'Il faut toujours une pile pour faire de l\'électricité', retour: 'Il y a d\'autres façons : un aimant qui bouge près d\'une bobine (la dynamo du vélo)… ou un cristal qu\'on écrase.' },
          ],
          reponse: 'cristal', reveler: () => app.allume.ouvrir(true),
          expliquer: () => 'Pas de pile : c\'est un cristal, frappé par un petit marteau à ressort.',
        }, { bloques: [app.allume.bOuvrir] });
      },
      actions: { ouvrir: (app) => app.allume.ouvrir(true) },
    },
    {
      titre: 'Piézo veut dire « presser »',
      texte: `<p>Ce pouvoir s'appelle la <b>piézoélectricité</b>. « Piézo » vient d'un mot grec qui veut dire <b>presser</b>, serrer ${src('piezoPresser')}. C'est donc « l'électricité en pressant ».</p>
        <p>Qui l'a découvert ? Deux frères français, <b>Pierre et Jacques Curie</b>, en ${F.curie1880.v} ${src('curie1880')}. Ils pressent des cristaux et mesurent l'électricité qui apparaît sur leurs faces.</p>
        <p>Ils l'essaient sur du quartz, de la tourmaline, de la topaze, du sel de Rochelle… et même des cristaux de <b>sucre</b> ${src('curieCristaux')} !</p>
        <p>En ${F.balance1885.v}, les deux frères construisent un instrument de mesure avec un quartz : la <b>balance à quartz</b> ${src('balance1885')}. À droite, un exemplaire offert par Pierre Curie à un autre grand savant.</p>
        ${essai('Pierre Curie, c\'est le mari de Marie Curie. Mais la piézoélectricité, il l\'a découverte avec son frère, avant de rencontrer Marie.')}`,
      entree: (app) => {
        app.vider(); app.titre('Les frères Curie');
        app.corps.append(grands([['découverte', F.curie1880.v], ['par', 'Pierre et Jacques Curie'], ['balance à quartz', F.balance1885.v]]),
          photoPiezo('balance-curie', 'Une balance à quartz piézoélectrique, offerte par Pierre Curie à Lord Kelvin (musée de Glasgow).'));
      },
    },
    {
      chapitre: 'Dans le cristal',
      titre: 'Des + et des − qui se décalent',
      texte: `<p>Le quartz est fait de deux sortes d'${ATOME}s : du <a href="${FICHE_SI}">silicium</a> et de l'<a href="${FICHE_O}">oxygène</a> ${src('quartzSilice')}. Dans le cristal, les atomes de silicium portent une ${CHARGE} <b>+</b>, ceux d'oxygène une charge <b>−</b>.</p>
        <p>À droite, un ${MODELE} : six atomes en hexagone, un + et un − qui alternent. Au repos, le centre des trois + (croix rouge) est pile au même endroit que le centre des trois − (croix bleue). Vu de loin, tout s'annule.</p>
        <p>Écrase le cristal avec ⬇ : regarde les deux croix et l'aiguille.</p>
        <button class="montre" data-action="ecraser">Montre-moi l'écrasement</button>
        <div data-quand="maille" class="cache"><p>Les deux croix se séparent : un côté du cristal a « plus de + », l'autre « plus de − ». C'est exactement ce que dit la science : déformer le quartz décale ses ions + et − ${src('quartzIons')}.</p>
</div>
        <p>Et si on <b>tire</b> au lieu d'écraser ? Écrase d'abord, puis fais ton hypothèse :</p><div data-hypothese="tirer"></div>`,
      entree: (app, livre) => {
        mailleQuartz(app, livre);
        avantDeVoir(livre, {
          id: 'tirer', question: 'On écrase : l\'aiguille part à droite. Si on tire sur le cristal, l\'aiguille…',
          rappel: ['En écrasant, le + du haut descend et le − du bas monte : les centres se séparent.', 'En tirant, ces deux atomes s\'éloignent du milieu au lieu de s\'en rapprocher.'],
          choix: [{ v: 'autre', t: 'part à gauche', icone: '↩️' }, { v: 'meme', t: 'part à droite aussi', icone: '↪️' }, { v: 'rien', t: 'ne bouge pas', icone: '⏸️' }],
          pourquoi: [
            { v: 'inverse', t: 'Les centres se séparent dans l\'autre sens, donc les faces changent de signe', juste: true },
            { v: 'force', t: 'C\'est une force dans les deux cas, donc pareil', retour: 'Une force, oui, mais dans l\'autre sens : les atomes bougent à l\'envers, les charges des faces aussi.' },
          ],
          reponse: 'autre', reveler: () => app.maille.regler(-0.6),
          expliquer: () => 'En tirant, la croix rouge monte et la croix bleue descend : la face du haut devient +, celle du bas −. L\'aiguille part à gauche.',
        }, { bloques: app.maille.commandes });
      },
      actions: { ecraser: (app) => app.maille.regler(0.6) },
    },
    {
      titre: 'Plus on appuie, plus ça pousse',
      texte: `<p>Un physicien, Antoine Becquerel, mesure avec soin : l'électricité produite est à peu près ${PROPORTIONNEL}le à la pression ${src('proportionnel')}. Deux fois plus fort, deux fois plus de tension.</p>
        <p>À droite, le modèle : on empile des dictionnaires sur un cristal et on lit la tension. Avec 2 dictionnaires, ${nombre(P.tensionPoids(2), 0)} crans. Et avec 6 ?</p>
        <div data-hypothese="dicos"></div>
        <div data-quand="hypothese-dicos" class="cache"><p>Les points forment une <b>ligne droite qui part de zéro</b>. Sur un graphique, c'est la signature de deux choses proportionnelles. Touche les points pour lire chaque mesure.</p>
        <p>C'est pour ça que l'allume-gaz utilise un <b>marteau</b> : un coup sec écrase le cristal très fort, d'un seul coup, et la tension devient assez grande pour sauter en étincelle.</p></div>
        <p class="etiquette">Les « crans » sont une unité du modèle, pas de vrais volts : le nombre exact dépend du cristal.</p>`,
      entree: (app, livre) => courbePoids(app, livre),
    },
    {
      chapitre: 'Partout autour de nous',
      titre: 'Où se cache-t-il ?',
      texte: `<p>On trouve des cristaux qu'on écrase dans plein d'objets :</p>
        <ul><li>les <b>allume-gaz</b> et les briquets « électroniques » ${src('allumeGaz')} ;</li>
        <li>des <b>interrupteurs sans pile ni fil</b> : l'appui du doigt fabrique juste assez d'électricité pour envoyer un message à la lampe (photo à droite) ;</li>
        <li>les vieux <b>tourne-disques</b> : la pointe suit le sillon du disque, plie un cristal de quartz, et la petite tension devient de la musique ${src('tourneDisque')} ;</li>
        <li>les sondes d'<b>échographie</b>, qui écoutent les échos des ultrasons ${src('echographie')}.</li></ul>
        <p>Et maintenant, une question à l'envers : si écraser un cristal donne de l'électricité… que se passe-t-il si on <b>donne</b> de l'électricité à un cristal ?</p>
        <p>Les frères Curie l'ont vérifié dès qu'on le leur a prédit ${src('lippmann')}. La réponse est dans le livre suivant : <a href="${LIVRE_INVERSE}">Le cristal qui bouge quand on l'allume</a>.</p>`,
      entree: (app) => {
        app.vider(); app.titre('Des cristaux cachés');
        app.corps.append(photoPiezo('interrupteur-sans-pile', 'Un interrupteur sans pile ni fil : l\'appui du doigt fournit l\'énergie.'),
          photoPiezo('allume-gaz', 'L\'allume-gaz, le plus connu.'));
      },
    },
  ],
};
