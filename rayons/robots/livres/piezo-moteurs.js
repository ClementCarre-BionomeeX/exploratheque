// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les moteurs à cristaux » : faire un grand chemin avec de tout petits pas. Le moteur chenille (deux pinces et
// un pousseur, programmé en blocs), le moteur à glissement (lent : on tient, vite : on glisse), le moteur à onde des
// objectifs photo, et la comparaison avec le moteur à aimants.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, photoPiezo, schema, grands, s, mot, avantDeVoir, essai } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as P from '../moteurs/piezo.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const PINCE = mot('pince', 'Un cristal qui, allumé ou éteint, serre le rail ou le lâche. Serrée, elle ne peut pas glisser.');
const POUSSEUR = mot('pousseur', 'Le cristal du milieu : il s\'allonge ou raccourcit quand on change la tension.');
const FROTTEMENT = mot('frottement', 'Ce qui empêche deux surfaces qui se touchent de glisser l\'une sur l\'autre. Il tient bon si on pousse doucement, il lâche si on tire d\'un coup sec.');
const NANOMETRE = mot('nanomètre', 'Un milliardième de mètre : un cheveu est des dizaines de milliers de fois plus épais.');
const LIVRE_INVERSE = 'livre.html?l=robots/piezo-inverse';
const LIVRE_MOTEUR = 'livre.html?l=robots/moteur';
const LIVRE_ELECTROAIMANT = 'livre.html?l=robots/electroaimant';
const LIVRE_BLOCS = 'livre.html?l=robots/programmer-blocs';
const ECHELLE = 34; // un pas du modèle = 34 unités du dessin (en vrai : quelques nanomètres)
const REPETITIONS = 5;

// ====================================================================
//  Le moteur chenille : le dessin, et un programme en blocs
// ====================================================================
function dessinChenille(S, e, { bloc = null } = {}) {
  const g = s('g');
  const Y = 120, X0 = 120;
  g.append(s('rect', { x: 20, y: Y + 26, width: 480, height: 14, rx: 4, fill: '#d8cfbf', stroke: '#9a8f80', 'stroke-width': 2 }));
  for (let k = 0; k <= 14; k++) g.append(s('line', { x1: 20 + k * ECHELLE, x2: 20 + k * ECHELLE, y1: Y + 28, y2: Y + 38, stroke: '#9a8f80', 'stroke-width': 1.5 }));
  g.append(s('text', { x: 260, y: Y + 62, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'le rail (chaque trait = un pas)' }));
  const xA = X0 + e.x * ECHELLE, long = e.long ? ECHELLE : 0, xB = xA + 90 + long;
  const pince = (x, serree, nom) => {
    const gp = s('g');
    gp.append(s('rect', { x: x - 18, y: Y - 22, width: 36, height: 44, rx: 6, fill: serree ? '#e26a5a' : '#f4d9a8', stroke: serree ? '#8a2a1e' : '#a07a30', 'stroke-width': 2.5 }),
      s('rect', { x: x - 20, y: Y + (serree ? 22 : 16), width: 40, height: serree ? 6 : 4, rx: 2, fill: serree ? '#8a2a1e' : '#cbb27a' }),
      s('text', { x, y: Y - 30, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: nom }),
      s('text', { x, y: Y + 6, 'text-anchor': 'middle', class: 'etiq-rob', texte: serree ? '🔒' : '🔓' }));
    return gp;
  };
  g.append(s('rect', { x: xA + 18, y: Y - 12, width: xB - xA - 36, height: 24, rx: 4, fill: e.long ? '#b9a6f0' : '#d9cff7', stroke: '#6a4dcb', 'stroke-width': 2.5 }),
    s('text', { x: (xA + xB) / 2, y: Y + 5, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: e.long ? 'long' : 'court' }),
    pince(xA, e.A, 'arrière'), pince(xB, e.B, 'avant'));
  const milieu = (xA + xB) / 2;
  g.append(s('path', { d: `M${milieu} ${Y - 58} v14`, stroke: '#2f8a4a', 'stroke-width': 3 }), s('text', { x: milieu, y: Y - 62, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'milieu' }));
  if (bloc) g.append(s('text', { x: 260, y: 22, 'text-anchor': 'middle', class: 'etiq-rob', texte: `${P.BLOCS_CHENILLE[bloc].icone} ${P.BLOCS_CHENILLE[bloc].t}` }));
  S.append(g);
  return g;
}

const PHRASES = {
  serre: 'La pince serre le rail.', lache: 'La pince lâche le rail.', deja: 'Rien ne change : c\'était déjà comme ça.',
  'avant-bouge': 'La pince arrière tient : c\'est la pince avant qui bouge.', 'arriere-bouge': 'La pince avant tient : c\'est la pince arrière qui bouge.',
  bloque: 'Les deux pinces serrent : le pousseur ne peut pas bouger, il est coincé !', flotte: 'Aucune pince ne tient : le moteur flotte, il ne pousse sur rien.',
};

function chenilleAppli(app, livre, { programmable = false } = {}) {
  app.vider(); app.titre(programmable ? 'Programme la chenille' : 'Le moteur chenille (dessin très agrandi)');
  const W = 520, H = 220;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un moteur chenille sur un rail : une pince arrière, un pousseur au milieu, une pince avant' }), W, H);
  const etat = { e: P.ETAT_CHENILLE(), programme: livre.lire('programme-chenille', []), enCours: false };
  let dessin = null;
  const phrase = el('p', { class: 'q-rob', 'aria-live': 'polite' }, 'Au départ : la pince arrière serre, la pince avant est lâchée, le pousseur est court.');
  const sortie = el('div');
  const montrer = (bloc) => { if (dessin) dessin.remove(); dessin = dessinChenille(S, etat.e, { bloc }); sortie.replaceChildren(grands([['le milieu a avancé de', `${nombre(P.milieuChenille(etat.e), 1)} pas`]])); };
  function remettre() { clearTimeout(app.attente); etat.enCours = false; etat.e = P.ETAT_CHENILLE(); montrer(null); phrase.textContent = 'Au départ : la pince arrière serre, la pince avant est lâchée, le pousseur est court.'; }
  /** Joue une liste de blocs, un par un, lentement */
  function jouer(blocs, { fois = 1, fin = null } = {}) {
    remettre(); etat.enCours = true;
    const tous = Array.from({ length: fois }, () => blocs).flat();
    let k = 0;
    const suite = () => {
      if (k >= tous.length) { etat.enCours = false; if (fin) fin(P.milieuChenille(etat.e)); return; }
      const b = tous[k++]; const r = P.pasChenille(etat.e, b); etat.e = r.etat;
      montrer(b); phrase.textContent = `${P.BLOCS_CHENILLE[b].icone} ${P.BLOCS_CHENILLE[b].t} : ${PHRASES[r.quoi]}`;
      marquer(k - 1);
      app.attente = setTimeout(suite, programmable ? 520 : 1100);
    };
    suite();
  }
  // le programme (blocs façon Scratch : toucher un bloc de la réserve l'ajoute à la fin ; toucher un bloc du programme l'enlève)
  const rangeeProg = el('div', { class: 'programme-piezo', 'aria-label': 'ton programme' });
  let marquer = () => {};
  const classe = (b) => `bloc-piezo${b === 'allonger' || b === 'raccourcir' ? ' pousse' : ''}`;
  function dessinerProgramme() {
    rangeeProg.replaceChildren(...etat.programme.map((b, i) => el('button', { class: classe(b), title: 'Toucher pour enlever ce bloc', onclick: () => { etat.programme.splice(i, 1); livre.garder('programme-chenille', etat.programme); dessinerProgramme(); } }, `${P.BLOCS_CHENILLE[b].icone} ${P.BLOCS_CHENILLE[b].t}`)));
    marquer = (k) => { const n = etat.programme.length; [...rangeeProg.children].forEach((c, i) => c.classList.toggle('actif', n > 0 && i === k % n)); };
  }
  const reserve = el('div', { class: 'reserve-piezo' }, ...Object.keys(P.BLOCS_CHENILLE).map((b) => el('button', { class: classe(b), onclick: () => { if (etat.programme.length < 8) { etat.programme.push(b); livre.garder('programme-chenille', etat.programme); dessinerProgramme(); } } }, `${P.BLOCS_CHENILLE[b].icone} ${P.BLOCS_CHENILLE[b].t}`)));
  const bLancer = el('button', { class: 'principal', onclick: () => lancer() }, `▶ Répéter ${REPETITIONS} fois`);
  const bVider = el('button', { onclick: () => { etat.programme = []; livre.garder('programme-chenille', []); dessinerProgramme(); remettre(); } }, '🗑️ Tout effacer');
  function lancer() {
    if (!etat.programme.length) { phrase.textContent = 'Le programme est vide : touche des blocs pour l\'écrire.'; return; }
    jouer(etat.programme, { fois: REPETITIONS, fin: (avance) => { phrase.textContent = avance < 0 ? `Bravo : la chenille a reculé de ${nombre(-avance, 1)} pas !` : avance > 0 ? `La chenille a avancé de ${nombre(avance, 1)} pas. Il faut qu'elle recule !` : 'La chenille n\'a pas bougé du tout.'; livre.signaler('programme', { avance }); if (avance < 0) livre.reussir('chenille-recule'); } });
  }
  if (programmable) { app.corps.append(S, sortie, el('p', { class: 'etiquette' }, `Ton programme (${REPETITIONS} répétitions, 8 blocs au plus) :`), rangeeProg, reserve, el('div', { class: 'rangee' }, bLancer, bVider), phrase); dessinerProgramme(); }
  else app.corps.append(S, sortie, phrase);
  app.chenille = { jouer, remettre, etat, lancer, bLancer, programme: (l) => { etat.programme = [...l]; dessinerProgramme(); } };
  montrer(null);
}

// ====================================================================
//  Le moteur à glissement : lent, le chariot suit ; vite, il glisse
// ====================================================================
function glissementAppli(app, livre) {
  app.vider(); app.titre('Le moteur à glissement');
  const W = 520, H = 200;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un cristal pousse une tige sur laquelle est posé un petit chariot' }), W, H);
  const zone = s('g'); S.append(zone);
  const etat = { gestes: [], anim: null };
  const phrase = el('p', { class: 'q-rob', 'aria-live': 'polite' }, 'Le cristal (à gauche) pousse une tige. Un chariot est posé sur la tige et tient par frottement.');
  const sortie = el('div');
  function dessiner(tige, chariot) {
    zone.replaceChildren();
    zone.append(s('rect', { x: 20, y: 90, width: 60, height: 50, rx: 5, fill: '#cfe9f5', stroke: '#2a6f8a', 'stroke-width': 3 }), s('text', { x: 50, y: 120, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'cristal' }),
      s('rect', { x: 80 + tige * ECHELLE, y: 108, width: 400, height: 12, rx: 3, class: 'fer-rob' }),
      s('rect', { x: 150 + chariot * ECHELLE, y: 76, width: 56, height: 32, rx: 6, fill: '#ffd34d', stroke: '#8a6a10', 'stroke-width': 2.5 }),
      s('text', { x: 178 + chariot * ECHELLE, y: 97, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'chariot' }));
    for (let k = 0; k <= 9; k++) zone.append(s('line', { x1: 178 + k * ECHELLE, x2: 178 + k * ECHELLE, y1: 160, y2: 170, stroke: '#9a8f80', 'stroke-width': 2 }));
    zone.append(s('text', { x: 178, y: 188, class: 'etiq-rob petit', texte: 'départ' }));
  }
  function rejouer() {
    const r = P.glissement(etat.gestes);
    const der = r.etapes[r.etapes.length - 1];
    dessiner(der ? der.tige : 0, r.chariot);
    sortie.replaceChildren(grands([['gestes', etat.gestes.length], ['le chariot a avancé de', `${r.chariot} pas`]]));
    if (der) phrase.textContent = der.quoi === 'deja' ? 'Le cristal ne peut pas aller plus loin dans ce sens : il ne s\'allonge que d\'un pas.' : der.quoi === 'suit' ? 'Doucement : le frottement tient, le chariot suit la tige.' : 'D\'un coup sec : le frottement lâche, la tige glisse sous le chariot, qui reste sur place.';
    livre.signaler('glisse', { chariot: r.chariot });
  }
  const geste = (g) => { etat.gestes.push(g); rejouer(); };
  const gestes = [['lent+', '🐢 Allonger lentement'], ['vite-', '⚡ Raccourcir vite'], ['lent-', '🐢 Raccourcir lentement'], ['vite+', '⚡ Allonger vite']];
  const boutons = gestes.map(([g, t]) => el('button', { onclick: () => geste(g) }, t));
  const bZero = el('button', { onclick: () => { etat.gestes = []; rejouer(); phrase.textContent = 'On repart du début.'; } }, '↺ Recommencer');
  app.corps.append(S, sortie, el('div', { class: 'rangee' }, ...boutons), el('div', { class: 'rangee' }, bZero), phrase);
  app.glisse = {
    geste, boutons, etat,
    jouer(liste) { etat.gestes = []; let k = 0; clearInterval(app.minuteur); rejouer(); app.minuteur = setInterval(() => { if (k >= liste.length) { clearInterval(app.minuteur); return; } geste(liste[k++]); }, 500); },
  };
  dessiner(0, 0);
  sortie.replaceChildren(grands([['gestes', 0], ['le chariot a avancé de', '0 pas']]));
}

// ====================================================================
//  Le moteur à onde : une vague court sur l'anneau, le rotor posé dessus tourne
// ====================================================================
function ondeAppli(app, livre) {
  app.vider(); app.titre('Le moteur à onde (déroulé, au ralenti)');
  const W = 520, H = 200;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une bande qui ondule comme une vague, avec une barre posée sur les sommets des vagues' }), W, H);
  const vague = s('path', { fill: '#cfe9f5', stroke: '#2a6f8a', 'stroke-width': 3 });
  const rotor = s('g');
  const points = s('g');
  S.append(vague, points, rotor, s('text', { x: 260, y: 190, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'l\'anneau de métal et ses cristaux, déroulé à plat' }));
  const etat = { t: 0, marche: true, rotorX: 0 };
  const L = 520, A = 12, K = (2 * Math.PI) / 130;
  function anim() {
    if (etat.marche) { etat.t += 0.05; etat.rotorX = (etat.rotorX - 0.6 + 1000) % 1000; }
    let d = `M0 160 L0 ${110}`;
    for (let x = 0; x <= L; x += 8) d += ` L${x} ${110 - A * Math.sin(K * x - etat.t)}`;
    vague.setAttribute('d', d + ` L${L} 160 Z`);
    points.replaceChildren();
    for (let k = 0; k < 8; k++) { // des points de la surface : ils tournent sur de petits ovales
      const x0 = 30 + k * 65, ph = K * x0 - etat.t;
      points.append(s('circle', { cx: x0 + 6 * Math.cos(ph), cy: 110 - A * Math.sin(ph), r: 4, fill: '#c0392b' }));
    }
    rotor.replaceChildren(s('rect', { x: 0, y: 72, width: L, height: 24, fill: '#e9e2d6', stroke: '#4a4036', 'stroke-width': 2.5 }));
    for (let k = -1; k < 6; k++) rotor.append(s('text', { x: ((k * 110 + etat.rotorX) % 660) - 20, y: 89, class: 'etiq-rob', texte: '▮ rotor ▮' }));
    app.anim = requestAnimationFrame(anim);
  }
  const b = el('button', { onclick: () => { etat.marche = !etat.marche; b.textContent = etat.marche ? '⏸ Pause' : '▶ Reprendre'; } }, '⏸ Pause');
  app.corps.append(S, el('div', { class: 'rangee' }, b), el('p', { class: 'etiquette' }, 'Les points rouges sont des petits morceaux de la surface : chacun tourne sur un minuscule ovale, et pousse le rotor quand il est en haut. Le dessin est des milliers de fois plus lent et plus grand que la réalité.'));
  app.onde = { etat };
  anim();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU,
  titre: 'Les moteurs à cristaux',
  sousTitre: 'aller loin avec des pas de fourmi : les moteurs piézoélectriques',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le problème',
      titre: 'Un cristal qui bouge à peine',
      texte: `<p>Dans <a href="${LIVRE_INVERSE}">le livre d'avant</a>, un cristal s'allonge quand on lui donne une tension… mais d'un rien, bien trop peu pour être vu.</p>
        <p>Pourtant, des moteurs à cristaux déplacent des lentilles d'appareil photo de plusieurs millimètres. Comment ? Une hypothèse :</p>
        <div data-hypothese="loin"></div>
        <div data-quand="hypothese-loin" class="cache"><p>L'astuce : <b>répéter</b> le tout petit mouvement, encore et encore, très vite. Les moteurs piézo font des pas en boucle, ce qui leur permet d'aller aussi loin qu'on veut ${src('piezoPas')}. À droite, la chenille fait un cycle : regarde-la.</p>
        <button class="montre" data-action="cycle">Montre-moi un cycle</button></div>`,
      entree: (app, livre) => {
        chenilleAppli(app, livre);
        avantDeVoir(livre, {
          id: 'loin', question: 'Le cristal ne s\'allonge que d\'un tout petit peu. Comment aller loin avec lui ?',
          rappel: ['Le cristal s\'allonge ou raccourcit selon le sens de la tension.', 'On peut changer la tension des milliers de fois par seconde.'],
          choix: [{ v: 'repeter', t: 'Répéter un tout petit pas, très vite, encore et encore', icone: '🐜' }, { v: 'gros', t: 'Prendre un cristal énorme', icone: '🗿' }, { v: 'impossible', t: 'On ne peut pas : il bougera toujours à peine', icone: '🚫' }],
          pourquoi: [
            { v: 'pas', t: 'Beaucoup de petits pas font un long chemin, comme une fourmi', juste: true },
            { v: 'gros', t: 'Plus le cristal est gros, plus il bouge', retour: 'Un peu plus, oui, mais toujours très peu : jamais de quoi parcourir des centimètres.' },
          ],
          reponse: 'repeter', reveler: () => app.chenille.jouer(P.CYCLE_AVANT),
        });
      },
      actions: { cycle: (app) => app.chenille.jouer(P.CYCLE_AVANT) },
    },
    {
      chapitre: 'La chenille',
      titre: 'Deux pinces et un pousseur',
      texte: `<p>Le <b>moteur chenille</b> a trois cristaux : deux ${PINCE}s, et un ${POUSSEUR} entre elles ${src('chenilleTrois')}.</p>
        <p>Il avance comme une chenille arpenteuse :</p>
        <ol><li>la pince arrière serre, la pince avant lâche ;</li><li>le pousseur s'allonge : la pince avant avance ;</li><li>la pince avant serre, la pince arrière lâche ;</li><li>le pousseur raccourcit : la pince arrière avance à son tour.</li></ol>
        <p>Et on recommence. Regarde la chenille faire ${REPETITIONS} cycles :</p>
        <button class="montre" data-action="cinq">Montre-moi ${REPETITIONS} cycles</button>
        <div data-quand="programme" class="cache"></div>
        <p class="etiquette">Dans un vrai moteur, chaque pas ne fait que quelques ${NANOMETRE}s, et la chenille en fait des milliers par seconde. Les fabricants annoncent une précision au nanomètre ${src('piezoNano')}.</p>`,
      entree: (app, livre) => chenilleAppli(app, livre),
      actions: { cinq: (app) => app.chenille.jouer(P.CYCLE_AVANT, { fois: REPETITIONS }) },
    },
    {
      titre: 'Fais reculer la chenille',
      texte: `<p>À toi de programmer ! Les blocs, c'est comme dans <a href="${LIVRE_BLOCS}">Programmer avec des blocs</a> : touche un bloc pour l'ajouter au programme, touche-le dans le programme pour l'enlever.</p>
        <p>Le défi : faire <b>reculer</b> la chenille. Avant d'écrire le programme, une hypothèse :</p>
        <div data-hypothese="reculer"></div>
        <div data-quand="hypothese-reculer" class="cache"><p>Écris ton programme à droite, puis ▶ pour le répéter ${REPETITIONS} fois. Indice : regarde bien quelle pince tient quand le pousseur s'allonge.</p></div>
        <div data-quand="programme" class="cache"><p>Si la chenille reste coincée, regarde le message : deux pinces serrées en même temps bloquent le pousseur, et deux pinces lâchées le font flotter.</p></div>`,
      entree: (app, livre) => {
        chenilleAppli(app, livre, { programmable: true });
        avantDeVoir(livre, {
          id: 'reculer', question: 'Pour que la chenille recule, que faut-il changer dans le cycle ?',
          rappel: ['Quand le pousseur s\'allonge, c\'est la pince lâchée qui bouge : celle qui serre reste sur place.', 'Le cycle pour avancer : la pince arrière tient pendant que le pousseur s\'allonge.'],
          choix: [{ v: 'roles', t: 'Échanger les rôles : la pince avant tient pendant que le pousseur s\'allonge', icone: '🔁' }, { v: 'fort', t: 'Allonger le pousseur plus fort', icone: '💪' }, { v: 'impossible', t: 'Impossible : une chenille n\'avance que dans un sens', icone: '🚫' }],
          pourquoi: [
            { v: 'pince', t: 'C\'est la pince qui tient qui décide de quel côté on pousse', juste: true },
            { v: 'force', t: 'Plus de force, plus de mouvement', retour: 'Plus de force ferait de plus grands pas, mais toujours dans le même sens.' },
          ],
          reponse: 'roles',
        }, { bloques: [app.chenille.bLancer] });
      },
    },
    {
      chapitre: 'Le glissement',
      titre: 'Doucement, on tient ; d\'un coup, on glisse',
      texte: `<p>Une autre astuce, encore plus simple : un seul cristal pousse une tige, et un chariot est posé dessus. Il tient par ${FROTTEMENT}.</p>
        <p>Tu connais ce tour : tire <b>doucement</b> une nappe, et le verre posé dessus part avec elle ; tire-la <b>d'un coup sec</b>, et elle glisse sous le verre. C'est le moteur à glissement : le cristal s'allonge lentement (le frottement tient), puis raccourcit très vite (le frottement lâche) ${src('glissement')}.</p>
        <div data-hypothese="lentlent"></div>
        <div data-quand="hypothese-lentlent" class="cache"><p>Lentement dans les deux sens, le chariot fait l'aller… puis le retour : il revient à son départ. Il faut une différence entre l'aller et le retour. Essaie <b>🐢 Allonger lentement</b> puis <b>⚡ Raccourcir vite</b>, plusieurs fois.</p>
        <button class="montre" data-action="avancer">Montre-moi 5 bons pas</button></div>`,
      entree: (app, livre) => {
        glissementAppli(app, livre);
        avantDeVoir(livre, {
          id: 'lentlent', question: 'On allonge lentement, puis on raccourcit <b>lentement aussi</b>, 5 fois de suite. De combien de pas le chariot a-t-il avancé ?',
          rappel: ['Lentement : le frottement tient, le chariot suit la tige.', 'D\'un coup sec : le frottement lâche, la tige glisse sous le chariot.'],
          nombre: { min: 0, max: 10, pas: 1, depart: 5, unite: 'pas' }, tolerance: 0,
          pourquoi: [
            { v: 'retour', t: 'Il suit la tige à l\'aller ET au retour, donc il revient', juste: true },
            { v: 'cinq', t: '5 allers, donc 5 pas', retour: 'Il fait bien 5 allers… mais aussi 5 retours, qu\'il suit aussi.' },
          ],
          reponse: P.glissement(Array.from({ length: 5 }, () => ['lent+', 'lent-']).flat()).chariot,
          reveler: () => app.glisse.jouer(Array.from({ length: 5 }, () => ['lent+', 'lent-']).flat()),
        }, { bloques: app.glisse.boutons });
      },
      actions: { avancer: (app) => app.glisse.jouer(Array.from({ length: 5 }, () => ['lent+', 'vite-']).flat()) },
    },
    {
      chapitre: 'L\'onde',
      titre: 'Le moteur des appareils photo',
      texte: `<p>Dans beaucoup d'objectifs d'appareils photo, c'est un moteur à cristaux qui fait la mise au point (rendre l'image nette) ${src('usmAutofocus')}.</p>
        <p>C'est un anneau de métal avec des cristaux collés dessous. En les allumant chacun leur tour, on fait courir une <b>vague</b> tout autour de l'anneau, comme une « ola » dans un stade ${src('ondeCanon')}. Le rotor, posé sur les sommets, est poussé par chaque vague qui passe.</p>
        <p>Les cristaux font entre ${F.ultrasonsKHz.v[0]} et ${F.ultrasonsKHz.v[1]} mille va-et-vient par seconde ${src('ultrasonsKHz')}. Une hypothèse :</p>
        <div data-hypothese="silence"></div>
        <div data-quand="hypothese-silence" class="cache"><p>On ne l'entend pas : la montre à quartz vibre ${nombre(F.quartz32768.v, 0)} fois par seconde, et c'est déjà juste au-dessus de ce que l'oreille humaine entend ${src('quartzOreille')}. Ces moteurs vibrent encore plus vite : ce sont des <b>ultrasons</b>. C'est pour ça qu'on les appelle aussi « moteurs à ultrasons », et qu'ils sont si discrets pendant qu'on filme.</p></div>`,
      entree: (app, livre) => {
        ondeAppli(app, livre);
        avantDeVoir(livre, {
          id: 'silence', question: `Un moteur qui vibre ${F.ultrasonsKHz.v[0]} mille fois par seconde : est-ce qu'on l'entend siffler ?`,
          rappel: [`La montre à quartz vibre ${nombre(F.quartz32768.v, 0)} fois par seconde, et c'est juste trop aigu pour nos oreilles.`, 'Plus de va-et-vient par seconde = un son plus aigu.'],
          choix: [{ v: 'non', t: 'Non : c\'est trop aigu pour nos oreilles', icone: '🤫' }, { v: 'oui', t: 'Oui, un sifflement très aigu', icone: '😖' }, { v: 'grave', t: 'Oui, un bourdonnement grave', icone: '🐝' }],
          pourquoi: [
            { v: 'plus', t: `${F.ultrasonsKHz.v[0]} mille, c'est encore plus que ${nombre(F.quartz32768.v, 0)}, déjà inaudible`, juste: true },
            { v: 'vite', t: 'Plus ça vibre vite, plus on entend fort', retour: 'Vibrer plus vite rend le son plus aigu, pas plus fort. Au-delà d\'une limite, l\'oreille n\'entend plus rien du tout.' },
          ],
          reponse: 'non',
        });
      },
    },
    {
      chapitre: 'Comparer',
      titre: 'Cristaux ou aimants ?',
      texte: `<p>Les moteurs de ton robot (<a href="${LIVRE_MOTEUR}">Comment tourne un moteur</a>) marchent avec des aimants et des électroaimants (<a href="${LIVRE_ELECTROAIMANT}">L'aimant qu'on allume</a>). Les moteurs à cristaux, eux, n'en ont pas besoin. Leurs points forts ${src('piezoAvantages')} :</p>
        <ul><li>une <b>précision</b> extraordinaire, au nanomètre ;</li><li>ils <b>tiennent leur position</b> même éteints (les pinces ou le frottement tiennent) ;</li><li>on peut les faire <b>tout petits</b>, ou en anneau très fin.</li></ul>
        <p>Ils sont assez rapides : jusqu'à environ ${F.piezoVitesse.v[0]} mm par seconde, presque ${nombre(F.piezoVitesse.v[1], 1)} km/h ${src('piezoVitesse')}. Les premiers vrais moteurs piézo ont été construits à partir de ${F.lavrinenko.v} à Kyiv (Ukraine) ${src('lavrinenko')}.</p>
        <div data-hypothese="aimant"></div>
        <div data-quand="hypothese-aimant" class="cache"><p>Le moteur à cristaux ! Il n'a ni aimant ni bobine, alors un aimant géant ne le dérange pas ${src('piezoAimants')}. On s'en sert aussi dans les microscopes les plus fins, qui déplacent une pointe atome par atome ${src('microscopeTunnel')}.</p></div>`,
      entree: (app, livre) => {
        app.vider(); app.titre('Deux familles de moteurs');
        app.corps.append(photoPiezo('moteur-piezo', 'L\'intérieur d\'un moteur piézoélectrique.'),
          grands([['vitesse max', `${F.piezoVitesse.v[0]} mm/s`], ['précision', 'le nanomètre'], ['éteint', 'il tient sa place']]));
        avantDeVoir(livre, {
          id: 'aimant', question: 'Des scientifiques veulent bouger un objet <b>à l\'intérieur d\'un aimant géant</b>, bien plus fort qu\'un aimant de frigo. Quel moteur choisir ?',
          rappel: ['Un moteur électrique ordinaire tourne grâce à des aimants et des bobines.', 'Un moteur à cristaux bouge grâce à des cristaux qui s\'allongent et raccourcissent.'],
          choix: [{ v: 'piezo', t: 'Le moteur à cristaux', icone: '💎' }, { v: 'aimants', t: 'Le moteur à aimants', icone: '🧲' }, { v: 'egal', t: 'Les deux marchent pareil', icone: '⚖️' }],
          pourquoi: [
            { v: 'sans', t: 'Sans aimant ni bobine, l\'aimant géant ne peut pas le perturber', juste: true },
            { v: 'fort', t: 'Un moteur à aimants serait encore plus fort près d\'un aimant', retour: 'L\'aimant géant tirerait sur ses pièces en fer et sur ses aimants dans tous les sens : il ne tournerait plus normalement.' },
          ],
          reponse: 'piezo',
        });
      },
    },
  ],
};
