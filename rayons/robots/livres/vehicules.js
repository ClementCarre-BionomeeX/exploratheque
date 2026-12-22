// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les petits véhicules qui ont peur ou qui aiment » : les véhicules de Braitenberg (1984).
// Deux yeux de lumière, deux moteurs, deux fils : même côté ou croisés, qui poussent ou qui freinent.
// Le robot semble avoir peur, foncer, aimer, explorer… alors qu'il n'y a que deux fils.
import { el, hasardGraine, melanger } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe, s, enAttente, question, questionnaire } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { F, src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const MONDE = { largeur: 200, hauteur: 140, lumieres: [{ x: 140, y: 95 }] };
const DEPART = { x: 40, y: 45, cap: 0.25 };
const EXCITE = mot('excite', 'Plus l\'œil voit de lumière, plus le moteur tourne vite.');
const CALME = mot('calme', 'Plus l\'œil voit de lumière, plus le moteur ralentit.');

/** Le schéma des fils : deux yeux en haut, deux moteurs en bas */
function schema(fils, effet) {
  const S = s('svg', { class: 'fils-rob', viewBox: '0 0 160 130', role: 'img', 'aria-label': `schéma : fils ${fils === 'croise' ? 'croisés' : 'du même côté'}, qui ${effet === 'excite' ? 'poussent' : 'freinent'}` });
  const couleur = effet === 'excite' ? 'pousse' : 'freine';
  S.append(s('rect', { x: 30, y: 20, width: 100, height: 95, rx: 18, class: 'carrosserie-fils' }),
    s('circle', { cx: 50, cy: 22, r: 9, class: 'oeil-fils' }), s('circle', { cx: 110, cy: 22, r: 9, class: 'oeil-fils' }),
    s('rect', { x: 18, y: 85, width: 14, height: 28, rx: 3, class: 'roue-fils' }), s('rect', { x: 128, y: 85, width: 14, height: 28, rx: 3, class: 'roue-fils' }),
    s('text', { x: 50, y: 12, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'œil G' }), s('text', { x: 110, y: 12, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'œil D' }),
    s('text', { x: 25, y: 126, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'moteur G' }), s('text', { x: 135, y: 126, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'moteur D' }));
  const [a, b] = fils === 'croise' ? [[50, 31, 135, 85], [110, 31, 25, 85]] : [[50, 31, 25, 85], [110, 31, 135, 85]];
  S.append(s('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], class: `fil ${couleur}` }), s('line', { x1: b[0], y1: b[1], x2: b[2], y2: b[3], class: `fil ${couleur}` }),
    s('text', { x: 80, y: 70, 'text-anchor': 'middle', class: 'grad-rob grand', texte: effet === 'excite' ? '+ pousse' : '− freine' }));
  return S;
}

function vehicule(app, livre, type, { schemaVisible = true, signal = type } = {}) {
  const v = R.VEHICULES[type];
  app.vider(); app.titre(schemaVisible ? `Le ${v.nom}` : 'Un véhicule');
  const L = creerLabo(app, { monde: MONDE, depart: DEPART, voir: { oeils: true }, tableau: ['lumiere'], toucher: 'lampe', duree: 25, cerveau: R.cerveauVehicule(type, { reflexe: true }),
    fin: () => livre.signaler(`fini-${signal}`, {}) });
  if (schemaVisible) app.corps.append(el('div', { class: 'haut-fils' }, schema(v.fils, v.effet), el('p', { class: 'q-rob' }, '👆 Touche le terrain pour déplacer la lampe, puis ▶ Lancer.')));
  app.corps.append(L.el);
  app.labo = L;
  return L;
}

function unOeil(app, livre) {
  app.vider(); app.titre('Véhicule 1 : un œil, un moteur');
  const L = creerLabo(app, { monde: { largeur: 220, hauteur: 100, lumieres: [{ x: 190, y: 50 }] }, depart: { x: 20, y: 50, cap: 0 }, voir: { oeils: true }, tableau: ['lumiere', 'temps'], duree: 14,
    cerveau: (c) => { const x = (c.lumiere.gauche + c.lumiere.droite) / 2; const v = Math.min(R.VITESSE_MAX, 2 + R.GAIN * x); return c.choc ? { vg: 0, vd: 0 } : { vg: v, vd: v }; },
    fin: () => livre.signaler('fini-un', {}) });
  app.corps.append(L.el);
  app.labo = L;
}

// ---------- Le jeu des véhicules mystères ----------
const TYPES = Object.keys(R.VEHICULES);
function mysteres(app, livre) {
  app.vider(); app.titre('Les quatre véhicules mystères');
  // on observe d'abord (lancer, déplacer la lampe, relancer), puis UNE hypothèse par véhicule, verrouillée au toucher
  const question1 = (type) => {
    const v = R.VEHICULES[type];
    return { id: type, q: 'Lance-le, regarde (tu peux déplacer la lampe et relancer), puis fais ton hypothèse : lequel est-ce ?', bon: type,
      pourquoi: `Fils ${v.fils === 'croise' ? 'croisés' : 'du même côté'}, qui ${v.effet === 'excite' ? 'poussent' : 'freinent'} : ${(v.fils === 'croise') === (v.effet === 'excite') ? 'il tourne vers la lampe' : 'il se détourne de la lampe'}${v.effet === 'excite' ? ', et va plus vite quand elle est près.' : ', et ralentit quand elle est près.'}`,
      avant: () => { if (app.labo) app.labo.pause(); const L = creerLabo(app, { monde: MONDE, depart: DEPART, voir: { oeils: true }, tableau: [], toucher: 'lampe', duree: 25, cerveau: R.cerveauVehicule(type, { reflexe: true }) }); L.lancer(); app.labo = L; return L.el; } };
  };
  app.quiz = questionnaire(app, livre, { id: 'mysteres', ordre: () => melanger(TYPES).map(question1), choix: TYPES.map((t) => ({ v: t, t: R.VEHICULES[t].nom })), motResultat: 'C\'était',
    fin: (bons, n) => {
      if (bons === n) livre.reussir('mysteres');
      livre.signaler('mysteres-fini', { bons });
      return el('div', { class: `carte-appli${bons === n ? ' bon' : ''}` }, `${bons} sur ${n} reconnus. `, bons === n ? 'Tu lis les fils d\'un robot rien qu\'en le regardant bouger !' : 'Les indices à regarder : s\'approche-t-il de la lampe ou la fuit-il ? Accélère-t-il ou ralentit-il près d\'elle ?');
    } });
  app.reponse = () => app.quiz.repondre();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Les petits véhicules qui ont peur ou qui aiment',
  sousTitre: 'deux yeux, deux moteurs, deux fils',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Un œil', titre: 'Le plus petit cerveau du monde',
      texte: `<p>En 1984, le savant italien Valentino Braitenberg a écrit un drôle de livre : <i>Véhicules</i> ${src('braitenberg')}. Il imagine de tout petits robots, avec un cerveau… fait de quelques fils.</p>
<p>Le véhicule 1 a un seul œil de lumière, relié à ses moteurs. Plus l'œil voit de lumière, plus les moteurs tournent vite.</p>
<div data-hypothese="un-oeil"></div>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="fini-un" class="cache"><p>Il démarre doucement dans le noir, puis <b>accélère</b> en approchant, de plus en plus vite… et se cogne au pied de la lampe. On dirait qu'il est pressé d'arriver. Mais il n'a aucune envie : juste un fil.</p></div>`,
      entree: (app, livre) => {
        unOeil(app, livre);
        app.h = question(livre, { id: 'un-oeil', question: '🤔 <b>Avant de lancer :</b> que va-t-il faire en approchant de la lampe ?',
          choix: [{ v: 'ralentit', t: 'Il ralentit et s\'arrête devant', icone: '🐢' }, { v: 'accelere', t: 'Il accélère… et se cogne', icone: '💥' }, { v: 'tourne', t: 'Il tourne autour', icone: '🔄' }],
          pourquoi: [
            { v: 'regle', t: 'Plus il est près, plus il voit de lumière, donc plus il va vite', juste: true },
            { v: 'prudent', t: 'Un robot freine avant un obstacle', retour: 'Un robot prudent, oui… mais celui-ci n\'a qu\'un fil : plus de lumière = plus vite. Rien ne lui dit de freiner.' },
          ],
          reponse: 'accelere', reveler: (v, { restaure }) => { if (!restaure) app.labo.lancer(); } }, { bloquer: app.labo.el });
      },
      actions: { lancer: (app) => { app.h.montrerTout(); app.labo.lancer(); } },
    },
    {
      chapitre: 'Deux yeux', titre: 'Deux fils du même côté',
      texte: `<p>Maintenant, deux yeux et deux moteurs. L'œil gauche est relié au moteur gauche, l'œil droit au moteur droit. Le fil ${EXCITE} le moteur.</p>
<p>La lampe est un peu à gauche : l'œil gauche voit plus de lumière, donc la roue gauche tourne plus vite…</p>`,
      entree: (app, livre) => {
        vehicule(app, livre, 'peur');
        const ouvrir = enAttente(app.labo.el);
        const boite = pari('La roue gauche tourne plus vite que la droite. Le robot tourne…', [{ v: 'vers', t: 'vers la lampe', icone: '💡' }, { v: 'loin', t: 'loin de la lampe', icone: '🏃' }], () => { ouvrir(); app.labo.lancer(); },
          { livre, id: 'peur', reponse: 'loin', rappel: 'Pour tourner, un robot à deux roues fait aller une roue plus vite que l\'autre : il tourne du côté de la roue lente.',
            pourquoi: [
              { v: 'lente', t: 'Il tourne du côté de la roue lente, la droite', juste: true },
              { v: 'rapide', t: 'Il tourne du côté de la roue rapide', retour: 'Essaie en marchant : si ta jambe gauche fait de plus grands pas, tu tournes vers la droite. La roue rapide pousse le robot vers l\'autre côté.' },
            ],
            expliquer: () => 'Roue gauche plus rapide : il tourne vers la droite, loin de la lampe.' });
        app.corps.prepend(boite);
        app.pari = boite.hypothese;
      },
      quand: { 'fini-peur': (d, livre) => livre.dire('Il fuit la lumière, et plus elle est proche, plus il fuit vite. Braitenberg l\'appelait le véhicule qui a <b>peur</b>.') },
    },
    {
      chapitre: 'Deux yeux', titre: 'Deux fils croisés',
      texte: `<p>On <b>croise</b> les fils : l'œil gauche commande le moteur droit, l'œil droit le moteur gauche. Toujours un fil qui pousse.</p>
<div data-hypothese="croise"></div>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="fini-agression" class="cache"><p>Il tourne <b>vers</b> la lampe et fonce dessus de plus en plus vite ! Braitenberg l'appelait le véhicule de l'<b>agression</b> ${src('braitenbergNoms')}. Nous, on l'appelle le Fonceur.</p></div>`,
      entree: (app, livre) => {
        vehicule(app, livre, 'agression');
        app.h = question(livre, { id: 'croise', question: '🤔 Lampe à gauche → œil gauche fort → moteur <b>droit</b> rapide → il tourne…',
          choix: [{ v: 'vers', t: 'vers la lampe', icone: '💡' }, { v: 'loin', t: 'loin de la lampe', icone: '🏃' }],
          pourquoi: [
            { v: 'lente', t: 'Roue droite rapide : il tourne du côté de la roue lente, la gauche', juste: true },
            { v: 'pareil', t: 'Comme le véhicule d\'avant', retour: 'Les fils sont croisés : c\'est maintenant la roue de l\'AUTRE côté qui accélère. Tout s\'inverse.' },
          ],
          reponse: 'vers', reveler: (v, { restaure }) => { if (!restaure) app.labo.lancer(); } }, { bloquer: app.labo.el });
      },
      actions: { lancer: (app) => { app.h.montrerTout(); app.labo.lancer(); } },
    },
    {
      chapitre: 'Freiner', titre: 'Des fils qui freinent',
      texte: `<p>Et si le fil ${CALME} le moteur ? Dans le noir, les moteurs tournent vite ; près de la lumière, ils ralentissent.</p>
<p>Avec des fils du même côté qui freinent, on obtient l'<b>Amoureux</b> : il se tourne vers la lampe, s'approche de plus en plus doucement… et reste là, à la regarder. Braitenberg y voyait de l'<b>amour</b>.</p>
<button class="montre" data-action="lancer">Montre-moi</button>
<p>Avec des fils croisés qui freinent : l'<b>Explorateur</b>. Il s'approche, puis repart chercher ailleurs. Tu le verras dans le jeu des mystères.</p>
<div class="encadre-rob">On a donné à tous nos véhicules un petit réflexe en plus : s'ils touchent un mur, ils reculent en tournant. Sinon ils resteraient collés (Braitenberg, lui, n'avait pas mis de murs).</div>`,
      entree: (app, livre) => vehicule(app, livre, 'amour'),
      actions: { lancer: (app) => app.labo.lancer() },
    },
    {
      chapitre: 'Jouer', titre: 'Qui est qui ?',
      texte: `<p>Quatre véhicules, quatre façons de brancher deux fils :</p>
<table class="cas-rob"><tr><th></th><th>fils qui poussent</th><th>fils qui freinent</th></tr>
<tr><th>même côté</th><td>Peureux</td><td>Amoureux</td></tr><tr><th>croisés</th><td>Fonceur</td><td>Explorateur</td></tr></table>
<p>À droite, un véhicule dont on a caché les fils. Regarde-le bouger, et devine lequel c'est.</p>
<button class="montre" data-action="reponse">Montre-moi</button>`,
      entree: (app, livre) => mysteres(app, livre),
      actions: { reponse: (app) => app.reponse() },
    },
    {
      chapitre: 'Pour de vrai', titre: 'Les tortues de Grey Walter',
      texte: `<p>Bien avant Braitenberg, entre 1948 et 1949, le savant William Grey Walter avait construit deux vrais petits robots, Elmer et Elsie. On les appelait des « tortues » à cause de leur forme et de leur lenteur ${src('walter')}. Avec une cellule sensible à la lumière et deux moteurs, elles se promenaient vers la lumière.</p>
${photo('tortue-walter', 'Une copie d\'une tortue de Grey Walter, dans un musée : la bulle transparente est la carapace.', { petite: true })}
<div class="encadre-rob modele"><b>La grande leçon :</b> on a envie de dire « il a peur », « il aime ». Mais il n'y a que deux fils ! Un comportement qui <b>semble</b> malin peut venir d'un cerveau très simple. Quand on regarde un robot (ou un animal), il faut se méfier de ce qu'on croit voir : c'est notre <a href="livre.html?l=science/modeles">modèle</a> à nous qui parle.</div>`,
      entree: (app, livre) => vehicule(app, livre, 'exploration'),
    },
  ],
};
