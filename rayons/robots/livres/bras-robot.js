// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le bras qui attrape » : un bras à deux articulations (épaule, coude) vu de côté.
// Les moteurs des articulations (servomoteurs), la commande directe (des angles à la main), le problème à
// l'envers (de la main aux angles : loi des cosinus, deux solutions, trop loin / trop près), le jeu de la balle
// et du gobelet, le bras qui sent ses propres angles, et de vrais bras de robots.
import { el, nombre } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe, s, enAttente, question } from '../cerveau/dessin.js';
import { src } from '../cerveau/faits.js';
import * as B from '../cerveau/bras.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const VITESSE_SERVO = 120; // degrés par seconde pour l'animation (réglage)
const L1 = B.BRAS, L2 = B.AVANT_BRAS;
export const EXEMPLES = { droitHaut: B.direct(90, 0).main, coudePlie: B.direct(0, 90).main, cible: [10, 8] };

const ARTICULATION = mot('articulation', 'L\'endroit où deux morceaux du bras se rejoignent et peuvent tourner l\'un par rapport à l\'autre, comme ton coude.');
const SERVO = mot('servomoteur', 'Un petit moteur avec, dedans, un capteur d\'angle et un petit cerveau : on lui demande « tourne jusqu\'à 40° », il tourne et s\'arrête pile à 40°.');
const CINE_INV = mot('cinématique inverse', 'Le calcul « à l\'envers » : je sais où je veux la main, je calcule les angles des articulations.');
const COSINUS = mot('loi des cosinus', 'Une règle de géométrie : si on connaît les trois côtés d\'un triangle, on peut calculer ses trois angles.');
const PROPRIO = mot('proprioception', 'Le sens qui te dit où sont tes bras et tes jambes, même les yeux fermés.');

// ---------- La scène : le bras vu de côté ----------
// Coordonnées du dessin : x de −20 à 20, y de −9 à 19 (y vers le haut ; on retourne pour l'écran).
const Y = (y) => -y;
/** Le bras rentrerait-il dans la table ? (coude ou main trop bas) */
const dansLaTable = (e, c) => { const d = B.direct(e, c); return d.coude[1] < B.TABLE + 0.6 || d.main[1] < B.TABLE + 0.6; };
function scene(app, livre, { sliders = true, toucher = null, jeu = false, voirPortee = false, etiquettes = false } = {}) {
  const etat = { epaule: 60, coude: 45, pince: 'ouverte', balle: jeu ? { x: B.BALLE.x, y: B.TABLE + B.BALLE.r, tenue: false, dans: false } : null, cible: null, solutions: null, voirPortee };
  const S = s('svg', { class: 'br-scene', viewBox: '-20 -20 40 29', role: 'img', 'aria-label': 'schéma : un bras de robot vu de côté, avec une épaule et un coude' });
  const lecture = el('div', { class: 'tableau-rob' });
  const champ = (cle, nom) => {
    const [min, max] = B.LIMITES[cle];
    const curseur = el('input', { type: 'range', min, max, step: 1, value: etat[cle], 'aria-label': `Angle ${nom}`, oninput: (e) => { arreterAnim(); const v = Number(e.target.value); if (dansLaTable(cle === 'epaule' ? v : etat.epaule, cle === 'coude' ? v : etat.coude)) { e.target.value = Math.round(etat[cle]); return; } etat[cle] = v; majBalle(); dessiner(); livre.signaler('angles', { ...etat }); } });
    return { curseur, ligne: el('label', { class: 'reglage-rob' }, `${nom} `, curseur) };
  };
  const ce = champ('epaule', 'Épaule'), cc = champ('coude', 'Coude');
  let raf = null;
  const arreterAnim = () => { cancelAnimationFrame(raf); raf = null; };

  function main() { return B.direct(etat.epaule, etat.coude).main; }
  /** Le point entre les deux doigts de la pince (là où se tient la balle) */
  function prise() { const [x, y] = main(), a = ((etat.epaule + etat.coude) * Math.PI) / 180; return [x + 0.9 * Math.cos(a), y + 0.9 * Math.sin(a)]; }
  function majBalle() {
    if (etat.balle && etat.balle.tenue) { const [x, y] = prise(); etat.balle.x = x; etat.balle.y = Math.max(B.TABLE + B.BALLE.r, y); }
  }
  function dessiner() {
    const { coude: [cx, cy], main: [mx, my] } = B.direct(etat.epaule, etat.coude);
    const g = [];
    g.push(s('rect', { x: -20, y: Y(B.TABLE), width: 40, height: 3, class: 'br-table' }));
    g.push(s('text', { x: -19.5, y: -18.3, class: 'br-texte petit', texte: 'schéma, vu de côté' }));
    if (etat.voirPortee) {
      g.push(s('circle', { cx: 0, cy: 0, r: L1 + L2, class: 'br-portee' }), s('circle', { cx: 0, cy: 0, r: Math.abs(L1 - L2), class: 'br-portee' }));
    }
    if (jeu) {
      const G = B.GOBELET;
      g.push(s('path', { d: `M${G.x0},${Y(B.TABLE + G.h)} L${G.x0 + 0.4},${Y(B.TABLE)} L${G.x1 - 0.4},${Y(B.TABLE)} L${G.x1},${Y(B.TABLE + G.h)}`, class: 'br-gobelet' }));
    }
    g.push(s('rect', { x: -2.2, y: Y(0) + 0.5, width: 4.4, height: -B.TABLE - 0.5, class: 'br-socle' }));
    if (etat.solutions) {
      for (const k of ['haut', 'bas']) {
        const sol = etat.solutions[k];
        const d = B.direct(sol.epaule, sol.coude);
        g.push(s('polyline', { points: `0,0 ${d.coude[0]},${Y(d.coude[1])} ${d.main[0]},${Y(d.main[1])}`, class: `br-fantome ${B.dansLimites(sol) ? '' : 'impossible'}` }));
      }
    }
    if (etat.cible) g.push(s('path', { d: `M${etat.cible[0] - 0.8},${Y(etat.cible[1]) - 0.8} l1.6,1.6 m0,-1.6 l-1.6,1.6`, class: 'br-cible' }));
    g.push(s('line', { x1: 0, y1: 0, x2: cx, y2: Y(cy), class: 'br-membre' }), s('line', { x1: cx, y1: Y(cy), x2: mx, y2: Y(my), class: 'br-membre avant' }));
    // la pince : deux doigts autour de la direction de l'avant-bras
    const a = ((etat.epaule + etat.coude) * Math.PI) / 180, ouvert = etat.pince === 'ouverte' ? 0.7 : 0.35;
    for (const sgn of [1, -1]) {
      const bx = mx + 1.4 * Math.cos(a + sgn * ouvert), by = my + 1.4 * Math.sin(a + sgn * ouvert);
      g.push(s('line', { x1: mx, y1: Y(my), x2: bx, y2: Y(by), class: 'br-doigt' }));
    }
    g.push(s('circle', { cx: 0, cy: 0, r: 0.9, class: 'br-articulation' }), s('circle', { cx, cy: Y(cy), r: 0.75, class: 'br-articulation' }));
    if (etiquettes) {
      g.push(s('text', { x: 1.3, y: 1.6, class: 'br-texte', texte: 'épaule' }), s('text', { x: cx + 1, y: Y(cy) - 1, class: 'br-texte', texte: 'coude' }), s('text', { x: mx + 1.2, y: Y(my) + 1.8, class: 'br-texte', texte: 'main (pince)' }));
    }
    if (etat.balle) g.push(s('circle', { cx: etat.balle.x, cy: Y(etat.balle.y), r: B.BALLE.r, class: 'br-balle' }));
    S.replaceChildren(...g);
    ce.curseur.value = Math.round(etat.epaule); cc.curseur.value = Math.round(etat.coude);
    lecture.replaceChildren(
      el('div', { class: 'capteur-rob' }, '💪 épaule', el('b', {}, `${nombre(etat.epaule, 0)}°`)),
      el('div', { class: 'capteur-rob' }, '💪 coude', el('b', {}, `${nombre(etat.coude, 0)}°`)),
      el('div', { class: 'capteur-rob' }, '✋ main', el('b', {}, `${fixe(mx, 1)} cm devant, ${fixe(my, 1)} cm de haut`)));
  }
  /** Tourne les deux moteurs ensemble jusqu'aux angles voulus (animation) ; fini() à l'arrivée */
  function allerA(epaule, coude, fini) {
    arreterAnim();
    const e0 = etat.epaule, c0 = etat.coude;
    const duree = Math.max(Math.abs(epaule - e0), Math.abs(coude - c0)) / VITESSE_SERVO * 1000;
    const debut = performance.now();
    const image = (t) => {
      const k = duree ? Math.min(1, (t - debut) / duree) : 1;
      etat.epaule = e0 + (epaule - e0) * k; etat.coude = c0 + (coude - c0) * k;
      majBalle(); dessiner();
      if (k < 1) raf = requestAnimationFrame(image); else { raf = null; if (fini) fini(); }
    };
    raf = requestAnimationFrame(image);
  }
  const versMonde = (ev) => { const p = S.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(S.getScreenCTM().inverse()); return [q.x, -q.y]; };
  if (toucher) { S.classList.add('br-touchable'); S.addEventListener('pointerdown', (ev) => { ev.preventDefault(); toucher(versMonde(ev)); }); }
  const commande = el('div', { class: 'br-commande' }, ...(sliders ? [ce.ligne, cc.ligne] : []), lecture);
  app.corps.append(S, commande);
  app.nettoyer = arreterAnim;
  dessiner();
  return { svg: S, commande, etat, dessiner, allerA, main, prise, majBalle, regler(e, c) { arreterAnim(); etat.epaule = e; etat.coude = c; majBalle(); dessiner(); } };
}

// ---------- Les pages ----------
function chaine(app, livre) {
  app.vider(); app.titre('Un bras de robot');
  app.bras = scene(app, livre, { sliders: false, etiquettes: true });
  app.coucou = () => { const b = app.bras; b.allerA(120, 60, () => b.allerA(120, 120, () => b.allerA(120, 60, () => b.allerA(60, 45)))); };
}

function commande(app, livre) {
  app.vider(); app.titre('Commande directe : tu choisis les angles');
  app.bras = scene(app, livre, { etiquettes: true });
}

function paris(app, livre) {
  app.vider(); app.titre('Où va la main ?');
  const b = scene(app, livre, { sliders: true });
  b.regler(45, 0);
  // les curseurs et la lecture des angles donneraient la réponse : bloqués jusqu'au 2e pari
  const ouvrir = enAttente(b.commande, '🔬 Fais d\'abord tes deux paris');
  const deuxieme = el('div');
  const chaine = { v: 'chaine', t: 'On suit la chaîne : d\'abord le bras, puis l\'avant-bras, qui part du coude', juste: true };
  const premier = pari('Épaule à 90° (bras vers le haut) et coude à 0° (tout droit). La main est…', [{ v: 'haut', t: 'tout en haut', icone: '⬆️' }, { v: 'devant', t: 'devant, à hauteur d\'épaule', icone: '➡️' }, { v: 'bas', t: 'en bas', icone: '⬇️' }],
    () => new Promise((fini) => { const fin1 = () => { if (!fini) return; const f = fini; fini = null; f();
      const second = pari('Et maintenant épaule à 0° (bras à l\'horizontale) et coude à 90°. La main est…', [{ v: 'a', t: `à ${L1} cm devant, ${L2} cm plus haut` }, { v: 'b', t: `à ${L1 + L2} cm devant` }, { v: 'c', t: `à ${L2} cm devant, ${L1} cm plus haut` }],
        // la comparaison et les curseurs n'attendent pas la fin de l'animation (un curseur touché l'arrêterait)
        () => { ouvrir(); livre.signaler('paris-finis', {}); return new Promise((fini2) => { b.allerA(0, 90, fini2); setTimeout(fini2, 1500); }); },
        { livre, id: 'bras-2', reponse: 'a',
          pourquoi: [chaine, { v: 'tout', t: 'Le coude à 90° tourne tout le bras', retour: 'Le coude ne tourne que l\'avant-bras : le bras, lui, reste à l\'horizontale.' }],
          expliquer: () => `Le bras va tout droit devant (${L1} cm), puis l'avant-bras monte tout droit (${L2} cm) : la main est ${L1} cm devant et ${L2} cm plus haut que l'épaule.` });
      deuxieme.replaceChildren(second);
      app.pari2 = second.hypothese;
    }; b.allerA(90, 0, fin1); setTimeout(fin1, 1500); }),
    { livre, id: 'bras-1', reponse: 'haut',
      rappel: `Le bras mesure ${L1} cm, l'avant-bras ${L2} cm. Coude à 0° : l'avant-bras continue tout droit dans le prolongement du bras.`,
      pourquoi: [chaine, { v: 'coude', t: 'C\'est le coude qui décide où va la main', retour: 'Le coude ne bouge que l\'avant-bras ; c\'est l\'épaule qui oriente tout le bras.' }],
      expliquer: () => `Bras et avant-bras alignés vers le ciel : la main est à ${L1} + ${L2} = ${L1 + L2} cm au-dessus de l'épaule.` });
  app.corps.prepend(premier, deuxieme);
  app.pari = premier.hypothese;
  app.bras = b;
}

function cible(app, livre, { portee = false } = {}) {
  app.vider(); app.titre(portee ? 'Trop loin, trop près' : 'Je veux la main ICI');
  const info = el('div', { class: 'q-rob' }, '👆 Touche le dessin : la main y va toute seule.');
  let prefere = 'haut';
  const btnSol = el('button', { class: 'petit', onclick: () => { prefere = prefere === 'haut' ? 'bas' : 'haut'; if (b.etat.cible) viser(b.etat.cible); } }, '🔁 L\'autre solution');
  function viser(p) {
    const [x, y] = p;
    b.etat.cible = p;
    const ou = B.portee(x, y);
    if (ou !== 'ok') {
      b.etat.solutions = null; b.dessiner();
      const d = Math.hypot(x, y);
      info.innerHTML = ou === 'loin'
        ? `🚫 <b>Trop loin !</b> Ce point est à ${fixe(d, 1)} cm de l'épaule. Même tout tendu, le bras ne fait que ${L1} + ${L2} = ${L1 + L2} cm.`
        : `🚫 <b>Trop près !</b> Ce point est à ${fixe(d, 1)} cm de l'épaule. Plié au maximum, la main reste à ${L1} − ${L2} = ${Math.abs(L1 - L2)} cm.`;
      livre.signaler(ou, {});
      return;
    }
    if (y < B.TABLE + 0.6) { info.textContent = '🚫 La main rentrerait dans la table !'; return; }
    b.etat.solutions = B.inverse(x, y);
    let sol = B.choisir(x, y, prefere);
    if (sol && dansLaTable(sol.epaule, sol.coude)) { const autre = b.etat.solutions[sol.laquelle === 'haut' ? 'bas' : 'haut']; sol = B.dansLimites(autre) && !dansLaTable(autre.epaule, autre.coude) ? { ...autre, laquelle: sol.laquelle === 'haut' ? 'bas' : 'haut' } : null; }
    if (!sol) { b.dessiner(); info.innerHTML = '🚫 Ce point est à portée… mais les moteurs ne peuvent pas tourner assez pour y aller (les deux solutions sont en rouge).'; return; }
    b.allerA(sol.epaule, sol.coude);
    const autre = B.dansLimites(b.etat.solutions[sol.laquelle === 'haut' ? 'bas' : 'haut']);
    info.innerHTML = `Calcul : épaule <b>${nombre(sol.epaule, 0)}°</b>, coude <b>${nombre(sol.coude, 0)}°</b> (coude ${sol.laquelle === 'haut' ? 'en haut' : 'en bas'}).${autre ? ' Les traits pointillés montrent les deux façons possibles.' : ' Une seule des deux façons est possible pour les moteurs.'}`;
    livre.signaler('vise', { sol });
  }
  const b = scene(app, livre, { sliders: false, toucher: viser, voirPortee: portee });
  app.corps.prepend(info, el('div', { class: 'rangee' }, btnSol));
  app.cibleEl = el('div', { class: 'br-cible-boite' }, ...app.corps.childNodes);
  app.corps.append(app.cibleEl);
  app.bras = b; app.viser = viser;
}

function jeu(app, livre) {
  app.vider(); app.titre('La balle dans le gobelet');
  const info = el('div', { class: 'q-rob' }, '👆 Touche le dessin pour envoyer la main, ou règle les angles. Puis ✊ attrape et 🖐 lâche.');
  const b = scene(app, livre, { toucher: (p) => viser(p), jeu: true });
  function viser([x, y]) {
    if (B.portee(x, y) !== 'ok') { info.textContent = '🚫 Trop loin ou trop près pour le bras.'; return; }
    if (y < B.TABLE + 0.6) { info.textContent = '🚫 La main rentrerait dans la table !'; return; }
    let sol = B.choisir(x, y, 'haut');
    if (sol && dansLaTable(sol.epaule, sol.coude)) sol = B.choisir(x, y, sol.laquelle === 'haut' ? 'bas' : 'haut');
    if (!sol || dansLaTable(sol.epaule, sol.coude)) { info.textContent = '🚫 Les moteurs ne peuvent pas aller là sans cogner la table.'; return; }
    b.allerA(sol.epaule, sol.coude);
  }
  function attraper() {
    const [x, y] = b.prise(), balle = b.etat.balle;
    if (balle.tenue) return;
    b.etat.pince = 'fermee';
    if (Math.hypot(x - balle.x, y - balle.y) <= B.PRISE) { balle.tenue = true; balle.dans = false; b.majBalle(); info.textContent = '✊ Attrapée ! Va au-dessus du gobelet.'; livre.signaler('attrape', {}); }
    else info.textContent = '✊ La pince se ferme… sur du vide. Approche la main plus près de la balle.';
    b.dessiner();
  }
  function lacher() {
    const balle = b.etat.balle;
    b.etat.pince = 'ouverte';
    if (!balle.tenue) { b.dessiner(); return; }
    balle.tenue = false;
    const ou = B.tombe(balle.x);
    const auDessus = balle.y - B.BALLE.r >= B.TABLE + B.GOBELET.h - 1e-9;
    if (ou === 'gobelet' && auDessus) { balle.y = B.TABLE + B.BALLE.r + 0.3; balle.dans = true; info.innerHTML = '🎉 <b>Dans le gobelet !</b>'; livre.reussir('gobelet'); livre.signaler('gobelet', {}); }
    else { balle.y = B.TABLE + B.BALLE.r; info.textContent = ou === 'gobelet' ? '💡 La balle a cogné le bord : lâche-la plus haut, au-dessus du gobelet.' : '💡 Raté : la balle tombe sur la table. Recommence !'; }
    b.dessiner();
  }
  const remettre = () => { Object.assign(b.etat.balle, { x: B.BALLE.x, y: B.TABLE + B.BALLE.r, tenue: false, dans: false }); b.etat.pince = 'ouverte'; b.regler(60, 45); info.textContent = 'La balle est revenue.'; };
  app.corps.prepend(info, el('div', { class: 'rangee' }, el('button', { class: 'principal br-attraper', onclick: attraper }, '✊ Attraper'), el('button', { class: 'br-lacher', onclick: lacher }, '🖐 Lâcher'), el('button', { onclick: remettre }, '↻ Remettre la balle')));
  app.bras = b;
  app.solution = () => {
    const s1 = B.choisir(B.BALLE.x, B.TABLE + B.BALLE.r, 'haut');
    b.allerA(s1.epaule, s1.coude, () => { attraper(); const cx = (B.GOBELET.x0 + B.GOBELET.x1) / 2; const s2 = B.choisir(cx, B.TABLE + B.GOBELET.h + 3, 'haut'); b.allerA(s2.epaule, s2.coude, lacher); });
  };
}

function yeuxFermes(app, livre) {
  app.vider(); app.titre('Le bras sait où il est');
  const b = scene(app, livre, { sliders: true });
  const calcul = el('div', { class: 'carte-appli br-calcul' });
  const maj = () => {
    const { epaule: e, coude: c } = b.etat, [x, y] = b.main();
    calcul.innerHTML = `Les capteurs d'angle disent : épaule ${nombre(e, 0)}°, coude ${nombre(c, 0)}°.<br>Le cerveau calcule : la main est à <b>${fixe(x, 1)} cm</b> devant et <b>${fixe(y, 1)} cm</b> de haut, sans rien regarder.`;
  };
  app.corps.append(calcul);
  b.dessiner = ((d) => () => { d(); maj(); })(b.dessiner);
  b.dessiner();
  app.bras = b;
}

function vrais(app) {
  app.vider(); app.titre('De vrais bras de robots');
  app.corps.append(el('div', { class: 'photos-rob', html: photo('bras-industriel', 'Un bras de robot d\'usine : on voit l\'épaule, le coude et le poignet.') + photo('unimate', 'Un Unimate 500 PUMA au Deutsches Museum de Munich : un descendant du premier Unimate, pas celui de 1961.') }));
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le bras qui attrape',
  sousTitre: 'épaule, coude, et le calcul à l\'envers',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Le bras', titre: 'Une chaîne de morceaux',
      texte: `<p>Un bras de robot a les mêmes fonctions qu'un bras humain ${src('brasHumain')}. C'est une <b>chaîne</b> : des morceaux rigides reliés par des ${ARTICULATION}s, et chaque articulation est tournée par un moteur ${src('brasChaine')}.</p>
<p>Au bout de la chaîne, il y a l'outil : une pince, une ventouse, un pinceau… Les ingénieurs disent que c'est la « main » du robot ${src('brasMain')}.</p>
<p>Notre bras, dessiné à droite, a deux articulations : l'<b>épaule</b> et le <b>coude</b>. Le bras mesure ${L1} cm, l'avant-bras ${L2} cm.</p>
<button class="montre" data-action="coucou">Montre-moi</button>
<div class="encadre-rob modele">Les bras d'usine ont plus d'articulations (ils tournent sur eux-mêmes, plient le poignet…). Le nôtre, avec deux, est un <a href="livre.html?l=science/modeles">modèle</a> simplifié : il ne bouge que dans le plan du dessin.</div>`,
      entree: (app, livre) => chaine(app, livre),
      actions: { coucou: (app) => app.coucou() },
    },
    {
      chapitre: 'Le bras', titre: 'Un moteur qui sait s\'arrêter',
      texte: `<p>Un moteur ordinaire tourne, tourne, tourne… Pour un bras, il faut un moteur qui tourne <b>jusqu'à un angle précis</b>, puis s'arrête et tient la position.</p>
<p>C'est un ${SERVO}. Dedans : un moteur, des engrenages, un capteur qui mesure l'angle, et un petit circuit qui compare « où je suis » à « où on m'a demandé d'aller ». Tant que ce n'est pas pareil, il tourne.</p>
<p>👉 À droite, tu commandes directement les deux servomoteurs avec les curseurs. C'est la <b>commande directe</b> : tu choisis les angles, le bras obéit.</p>
<p>Les autres « muscles » des robots sont dans le livre <a href="livre.html?l=robots/actionneurs">Les muscles des robots</a>.</p>`,
      entree: (app, livre) => commande(app, livre),
    },
    {
      chapitre: 'Le bras', titre: 'Des angles à la main',
      texte: `<p>Connaissant les deux angles, on peut <b>calculer</b> où est la main. Fais les deux paris à droite avant de regarder.</p>
<p>L'épaule fait bouger <b>tout</b> le bras (l'avant-bras suit). Le coude ne fait bouger que l'avant-bras.</p>
<div data-quand="paris-finis" class="cache"><p>Dans ce sens-là (des angles vers la main), le calcul est facile : on suit la chaîne, morceau après morceau. Les savants appellent ça la <b>cinématique directe</b>.</p></div>`,
      entree: (app, livre) => paris(app, livre),
    },
    {
      chapitre: 'À l\'envers', titre: 'Je veux la main ICI',
      texte: `<p>Mais en vrai, le robot a le problème <b>à l'envers</b> : il voit une balle et veut y mettre la main. Quels angles choisir ? C'est la ${CINE_INV} ${src('ik')}. Elle est bien plus difficile que l'autre sens ${src('ikDifficile')}.</p>
<p>Pour notre bras, il y a une astuce : épaule, coude et main forment un <b>triangle</b>. On connaît ses trois côtés : ${L1} cm, ${L2} cm, et la distance de l'épaule à la cible. Avec la ${COSINUS}, on en tire les angles.</p>
<div data-hypothese="facons"></div>
<p>👉 Puis touche le dessin à droite, et appuie sur « l'autre solution ».</p>
<button class="montre" data-action="viser">Montre-moi</button>
<div data-quand="vise" class="cache"><p>Il y a presque toujours <b>deux</b> façons d'atteindre le même point : coude en haut, ou coude en bas. Toi aussi : touche ton nez en levant le coude, puis en le baissant !</p></div>`,
      entree: (app, livre) => {
        cible(app, livre);
        app.h = question(livre, { id: 'facons', question: '🤔 Pour mettre la main sur un même point, combien de façons de plier le bras ?',
          choix: [{ v: '1', t: 'une seule' }, { v: '2', t: 'deux' }, { v: 'plein', t: 'plein de façons' }],
          pourquoi: [
            { v: 'triangle', t: 'Le triangle épaule-coude-main peut se retourner : coude en haut ou coude en bas', juste: true },
            { v: 'unique', t: 'Les côtés du triangle sont connus, donc il n\'y a qu\'un triangle', retour: 'Un seul triangle… mais on peut le poser de deux façons : pointe (le coude) vers le haut, ou vers le bas.' },
          ],
          reponse: '2', reveler: (v, { restaure }) => { if (!restaure) app.viser(EXEMPLES.cible); } }, { bloquer: app.cibleEl });
      },
      actions: { viser: (app) => { app.h.montrerTout(); app.viser(EXEMPLES.cible); } },
    },
    {
      chapitre: 'À l\'envers', titre: 'Trop loin, trop près',
      texte: `<p>Les deux cercles pointillés montrent où la main peut aller. Le grand : bras tout tendu, ${L1} + ${L2} = ${L1 + L2} cm. Le petit : bras plié au maximum, ${L1} − ${L2} = ${Math.abs(L1 - L2)} cm.</p>
<div data-hypothese="loin"></div>
<button class="montre" data-action="loin">Montre-moi</button>
<div data-quand="loin" class="cache"><p>Aucun ! Le triangle est impossible : un côté est plus long que les deux autres mis bout à bout. Un bon programme de robot vérifie ça <b>avant</b> de bouger, au lieu de tirer sur ses moteurs.</p></div>
<div data-quand="pres" class="cache"><p>Trop près aussi, c'est impossible : l'avant-bras est plus court que le bras, la main ne peut pas revenir jusqu'à l'épaule.</p></div>`,
      entree: (app, livre) => {
        cible(app, livre, { portee: true });
        app.h = question(livre, { id: 'loin', question: '🤔 Un point <b>hors</b> du grand cercle : quels angles le calcul va-t-il donner ?',
          choix: [{ v: 'tendu', t: 'Le bras tout tendu vers le point' }, { v: 'aucun', t: 'Aucun : c\'est impossible' }, { v: 'grands', t: 'Des angles très grands' }],
          pourquoi: [
            { v: 'triangle', t: 'Un côté du triangle serait plus long que les deux autres bout à bout', juste: true },
            { v: 'tendre', t: 'Le bras se tend autant qu\'il faut', retour: `Un bras de robot ne s'allonge pas : tout tendu, il fait ${L1 + L2} cm, pas plus.` },
          ],
          reponse: 'aucun', reveler: (v, { restaure }) => { if (!restaure) app.viser([-17, 12]); } }, { bloquer: app.cibleEl });
      },
      actions: { loin: (app) => { app.h.montrerTout(); app.viser([-17, 12]); } },
    },
    {
      chapitre: 'Jouer', titre: 'La balle dans le gobelet',
      texte: `<p><b>Mission :</b> attraper la balle rouge sur la table et la lâcher dans le gobelet.</p>
<ol><li>envoie la main sur la balle (touche-la sur le dessin) ;</li><li>✊ ferme la pince ;</li><li>va <b>au-dessus</b> du gobelet ;</li><li>🖐 ouvre la pince.</li></ol>
<p>C'est exactement le travail d'un bras d'usine qui range des pièces : on dit « prendre et poser ».</p>
<button class="montre" data-action="solution">Montre-moi</button>
<div data-quand="gobelet" class="cache"><p>🎉 Bravo ! Tu as programmé un « prendre et poser » complet.</p></div>`,
      entree: (app, livre) => jeu(app, livre),
      actions: { solution: (app) => app.solution() },
    },
    {
      chapitre: 'Sentir', titre: 'Les yeux fermés',
      texte: `<p>Ferme les yeux et touche ton nez : tu y arrives, car tu <b>sens</b> où sont ton bras et ta main. C'est la ${PROPRIO}.</p>
<p>Le bras de robot aussi : chaque servomoteur a un capteur d'angle (comme les crans des roues dans <a href="livre.html?l=robots/capteurs">Les sens des robots</a>). Avec les deux angles et la cinématique directe, son cerveau calcule où est la main, sans caméra.</p>
<p>👉 Bouge les curseurs : regarde le calcul du cerveau sous le dessin.</p>
<div class="encadre-rob">Si le bras porte quelque chose de lourd, il plie un tout petit peu : le calcul se trompe de quelques millimètres. Les robots très précis ajoutent une caméra pour vérifier.</div>`,
      entree: (app, livre) => yeuxFermes(app, livre),
    },
    {
      chapitre: 'Pour de vrai', titre: 'De vrais bras',
      texte: `<p>Le mot « robot » vient d'une pièce de théâtre tchèque publiée en 1920 ${src('robotMot')}. En tchèque, <i>robota</i> veut dire « travail pénible, corvée » ${src('robota')}.</p>
<p>Le premier robot d'usine, l'Unimate, était justement un bras : il a travaillé dans une usine de voitures en 1961 ${src('unimate')}. Son inventeur, George Devol, a fondé avec Joseph Engelberger la première entreprise de robots ${src('unimatePremiere')}.</p>
<p>Aujourd'hui, des bras peignent des voitures, emballent des colis, aident les chirurgiens… toujours avec la même idée : des articulations, des servomoteurs, des capteurs d'angle et un calcul à l'envers.</p>`,
      entree: (app) => vrais(app),
    },
  ],
};
