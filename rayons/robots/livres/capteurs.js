// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les sens des robots » : un robot sans capteur se cogne ; le pare-chocs, la lumière (photorésistance),
// l'infrarouge (ligne, vide), l'écho, les crans des roues ; puis un jeu « quel capteur ? ».
import { el, nombre } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe, enAttente, question, questionnaire } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { F, src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const CAPTEUR = mot('capteur', 'Une pièce qui mesure quelque chose du monde (la lumière, un choc, une distance…) et le change en signal électrique que le cerveau du robot peut lire.');
const SIGNAL = mot('signal', 'Un petit courant électrique qui porte une information : allumé ou éteint, un peu ou beaucoup.');
const INTERRUPTEUR = mot('interrupteur', 'Deux lames de métal : quand elles se touchent, le courant passe ; quand elles s\'écartent, il ne passe plus.');
const RESISTANCE = mot('résistance', 'Un composant qui freine le courant. Plus la résistance est grande, moins le courant passe.');
const ENCODEUR = mot('encodeur', 'Un capteur qui compte les crans d\'un disque fixé sur la roue : il sait de combien la roue a tourné.');
const TOUR = Math.PI * R.DIAMETRE_ROUE; // cm parcourus pour un tour de roue
const CRANS_PARI = 40;
export const CALCULS = { tour: TOUR, pari: (CRANS_PARI / R.CRANS) * TOUR, metre: Math.round((100 / TOUR) * R.CRANS) };

const salle = { largeur: 200, hauteur: 120 };
function aveugle(app) {
  app.vider(); app.titre('Un robot sans aucun capteur');
  const L = creerLabo(app, { monde: { ...salle, murs: [[150, 20, 150, 100]] }, depart: { x: 30, y: 60, cap: 0 }, tableau: ['temps', 'distance'], duree: 10,
    cerveau: () => ({ vg: R.VITESSES.moyen, vd: R.VITESSES.moyen }), fin: (r, l) => app.livre.signaler('aveugle', { cogne: r.cogne }) });
  app.corps.append(L.el, el('p', { class: 'q-rob' }, 'Son seul programme : « moteurs en avant ». Il ne sait pas qu\'il y a un mur.'));
  app.labo = L;
}

function sens(app) {
  app.vider(); app.titre('Nos sens et ceux des robots');
  const lignes = [
    ['👁️', 'les yeux', 'une photorésistance (lumière), une caméra'],
    ['👂', 'les oreilles', 'un micro, un capteur à ultrasons (écho)'],
    ['✋', 'la peau (toucher)', 'un pare-chocs, un bouton'],
    ['🌀', 'l\'oreille interne (équilibre)', 'un accéléromètre, un gyroscope'],
    ['💪', 'sentir où est son bras sans regarder', 'un encodeur (compte les tours d\'une roue)'],
  ];
  app.corps.append(el('div', { class: 'carte-appli tableau-sens' }, ...lignes.map(([i, h, r]) => el('div', { class: 'ligne-sens' }, el('span', { class: 'icone-sens' }, i), el('div', {}, el('b', {}, h), el('small', {}, `robot : ${r}`))))),
    el('p', { class: 'etiquette' }, 'Le dernier sens a un nom : la proprioception (« sentir sa propre position »). Les robots en ont besoin aussi !'));
}

// Le cerveau « pare-chocs » : quand ça touche, reculer un moment puis tourner du côté opposé
function cerveauChoc() {
  let manoeuvre = 0, sens = 1;
  return (c) => {
    if (c.choc && manoeuvre <= 0) { manoeuvre = 1.2; sens = c.choc === 'gauche' ? -1 : 1; }
    if (manoeuvre > 0) {
      manoeuvre -= R.DT;
      return manoeuvre > 0.6 ? { vg: -15, vd: -15 } : { vg: -12 * sens, vd: 12 * sens };
    }
    return { vg: 20, vd: 20 };
  };
}
function choc(app) {
  app.vider(); app.titre('Le pare-chocs : toucher pour savoir');
  const L = creerLabo(app, { monde: { ...salle, obstacles: [{ x: 110, y: 80, r: 14 }, { x: 70, y: 30, r: 10 }], murs: [[160, 0, 160, 50]] }, depart: { x: 25, y: 60, cap: 0.3 }, voir: {}, tableau: ['choc', 'temps'], duree: 40, cerveau: cerveauChoc(),
    apres: (r) => { if (r.choc) app.livre.signaler('choc', {}); } });
  const ouvrir = enAttente(L.el);
  const boite = pari('Le pare-chocs est touché <b>à gauche</b>. Pour se dégager, le robot devrait tourner…', [{ v: 'gauche', t: 'vers la gauche', icone: '↰' }, { v: 'droite', t: 'vers la droite', icone: '↱' }], () => { ouvrir(); L.lancer(); },
    { livre: app.livre, id: 'choc', reponse: 'droite',
      rappel: 'Il a deux interrupteurs, un à gauche et un à droite : il sait de quel côté il a touché.',
      pourquoi: [
        { v: 'libre', t: 'On tourne du côté libre, loin de ce qu\'on a touché', juste: true },
        { v: 'voir', t: 'On tourne vers ce qu\'on a touché, pour aller voir', retour: 'Un robot curieux ! Mais en tournant vers la gauche, il retournerait droit dans l\'obstacle.' },
      ],
      expliquer: () => 'L\'obstacle est à gauche : on tourne à droite, du côté libre. Regarde le robot faire.' });
  app.corps.append(boite, L.el);
  app.pari = boite.hypothese;
  app.labo = L;
}

function lumiere(app) {
  app.vider(); app.titre('Deux yeux de lumière');
  const L = creerLabo(app, { monde: { ...salle, lumieres: [{ x: 150, y: 90 }] }, depart: { x: 60, y: 60, cap: 0 }, voir: { oeils: true, lampes: true }, tableau: ['lumiere'], toucher: 'lampe', conduite: true });
  app.corps.append(el('p', { class: 'q-rob' }, '👆 Touche le terrain pour y poser la lampe. Regarde les deux jauges.'), L.el);
  L.t.svg.addEventListener('pointerup', () => { const l = L.derniers.lumiere; app.livre.signaler('lampe', l); });
  app.labo = L;
  app.lampeAGauche = () => { L.monde.lumieres[0].x = L.robot.x + 10; L.monde.lumieres[0].y = L.robot.y + 45; L.t.dessiner(); L.majTableau(); app.livre.dire(`Lampe à gauche : œil gauche ${nombre(L.derniers.lumiere.gauche, 0)}, œil droit ${nombre(L.derniers.lumiere.droite, 0)}. L'œil du côté de la lampe voit plus.`); };
}

function infrarouge(app) {
  app.vider(); app.titre('Sous le robot : deux yeux infrarouges');
  const L = creerLabo(app, { monde: { ...salle, rubans: [[[20, 30], [100, 30], [140, 90], [185, 90]]] }, depart: { x: 40, y: 60, cap: -Math.PI / 2 }, voir: { ligne: true }, tableau: ['ligne'], conduite: true,
    apres: (r, l) => { const c = l.derniers.ligne; if (c.gauche === 'noir' || c.droite === 'noir') app.livre.signaler('noir', c); } });
  app.corps.append(el('p', { class: 'q-rob' }, 'Conduis le robot au-dessus du ruban noir. Les deux petits points devant lui sont les capteurs : ils deviennent noirs.'), L.el);
  app.labo = L;
}

function echo(app) {
  app.vider(); app.titre('Écouter l\'écho');
  const L = creerLabo(app, { monde: { ...salle, obstacles: [{ x: 140, y: 60, r: 15 }], murs: [[60, 105, 120, 105]] }, depart: { x: 40, y: 60, cap: 0 }, voir: { cone: true }, tableau: ['ultrason'], conduite: true });
  app.corps.append(el('p', { class: 'q-rob' }, 'Les traits bleus : le son qui revient. Fais tourner le robot (↺ ↻) et regarde la distance changer.'), L.el);
  app.labo = L;
}

function crans(app) {
  app.vider(); app.titre('Compter les crans des roues');
  const L = creerLabo(app, { monde: { ...salle, largeur: 260 }, depart: { x: 20, y: 60, cap: 0 }, tableau: ['encodeurs', 'distance'], conduite: true,
    apres: (r, l) => { const e = l.derniers.encodeurs; if (Math.abs(e.gauche - CALCULS.metre) <= 3 && Math.abs(e.droite - CALCULS.metre) <= 3 && r.vg === 0 && r.vd === 0) { app.livre.reussir('metre'); app.livre.signaler('metre', {}); } } });
  L.t.voir.trace = true;
  // le labo (qui montre les crans ET le chemin parcouru) reste flouté tant que les deux hypothèses ne sont pas verrouillées
  const ouvrir = enAttente(L.el, '🔬 Fais d\'abord tes deux hypothèses');
  const faits = new Set();
  app.fait = (id) => { faits.add(id); if (faits.size >= 2) ouvrir(); };
  const boite = pari(`Après ${CRANS_PARI} crans (les deux roues), le robot a roulé environ…`, [{ v: 'a', t: '20 cm' }, { v: 'b', t: '38 cm' }, { v: 'c', t: '1 m' }], () => app.fait('crans'),
    { livre: app.livre, id: 'crans', reponse: 'b',
      rappel: `${R.CRANS} crans = un tour de roue. Un tour fait avancer de π × ${R.DIAMETRE_ROUE} cm ≈ ${fixe(TOUR, 1)} cm.`,
      pourquoi: [
        { v: 'tours', t: `${CRANS_PARI} crans, c'est ${fixe(CRANS_PARI / R.CRANS, 0)} tours de roue`, juste: true },
        { v: 'cm', t: 'Un cran, c\'est à peu près un centimètre', retour: `Un cran, c'est bien moins : ${fixe(TOUR, 1)} cm ÷ ${R.CRANS} ≈ ${fixe(TOUR / R.CRANS, 1)} cm.` },
      ],
      expliquer: () => `${CRANS_PARI} crans = ${fixe(CRANS_PARI / R.CRANS, 0)} tours ; ${fixe(CRANS_PARI / R.CRANS, 0)} × ${fixe(TOUR, 1)} ≈ <b>${fixe(CALCULS.pari, 1)} cm</b>.` });
  app.corps.append(boite, L.el);
  app.pari = boite.hypothese;
  app.labo = L;
}

const QUIZ = [
  { q: 'Le robot aspirateur arrive en haut d\'un escalier.', bon: 'ir', pourquoi: 'Ses yeux infrarouges, dessous, ne voient plus le sol revenir : il y a du vide !' },
  { q: 'Le robot doit savoir s\'il a fait 2 mètres.', bon: 'encodeur', pourquoi: 'Il compte les crans de ses roues : il sait combien de tours elles ont fait.' },
  { q: 'Le robot doit s\'arrêter avant de toucher le mur.', bon: 'ultrason', pourquoi: 'L\'écho donne la distance AVANT de toucher. Le pare-chocs, lui, sentirait le mur trop tard.' },
  { q: 'Le robot doit aller vers la fenêtre ensoleillée.', bon: 'lumiere', pourquoi: 'Deux yeux de lumière : il tourne du côté où c\'est le plus fort.' },
  { q: 'Le robot est coincé contre un pied de chaise qu\'il n\'a pas vu.', bon: 'choc', pourquoi: 'Le pare-chocs : quand tout le reste a raté, toucher dit « stop ».' },
];
const NOMS_CAPTEURS = [['choc', '🛡️ pare-chocs'], ['lumiere', '💡 lumière'], ['ir', '⚫ infrarouge dessous'], ['ultrason', '🦇 ultrason'], ['encodeur', '⚙️ crans des roues']];
function quiz(app, livre) {
  app.vider(); app.titre('Quel capteur ?');
  // une hypothèse par situation : toucher un capteur verrouille, puis l'explication
  app.quiz = questionnaire(app, livre, { id: 'quiz', questions: QUIZ, choix: NOMS_CAPTEURS.map(([v, t]) => ({ v, t })), motResultat: 'Le capteur qui aide le mieux',
    fin: (bons, n) => {
      if (bons === n) livre.reussir('quiz');
      livre.signaler('quiz-fini', { bons });
      return el('div', { class: `carte-appli${bons === n ? ' bon' : ''}` }, el('b', {}, `${bons} hypothèse${bons > 1 ? 's' : ''} sur ${n} comme l'ingénieur.`), ' ',
        bons === n ? 'Tu choisis les sens d\'un robot comme un ingénieur !' : 'Les 💡, ce sont les surprises : leur explication dit quel sens manquait au robot.');
    } });
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Les sens des robots',
  sousTitre: 'toucher, lumière, écho, et sentir ses propres roues',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Pourquoi', titre: 'Un robot sans aucun sens',
      texte: `<p>Imagine un robot avec deux moteurs, deux roues… et rien d'autre. On lui dit : « avance ».</p>
<div data-hypothese="aveugle"></div>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="aveugle" class="cache"><p>Il fonce, il touche le mur… et il continue de pousser. Ses roues tournent dans le vide. Il ne sait <b>pas</b> qu'il y a un mur : il n'a aucun moyen de le savoir.</p>
<p>Un robot sans sens, c'est comme toi qui marcherais les yeux bandés, les oreilles bouchées, avec des gants épais. Pour faire quelque chose d'utile, un robot doit d'abord <b>sentir</b> le monde.</p></div>`,
      entree: (app, livre) => {
        aveugle(app);
        app.h = question(livre, { id: 'aveugle', question: '🤔 <b>Avant de lancer :</b> que va-t-il faire quand il arrivera au mur ?',
          rappel: 'Son seul programme : « moteurs en avant ». Il n\'a aucun capteur.',
          choix: [{ v: 'arrete', t: 'Il s\'arrête juste avant', icone: '🛑' }, { v: 'tourne', t: 'Il tourne pour l\'éviter', icone: '↪️' }, { v: 'pousse', t: 'Il pousse le mur sans s\'arrêter', icone: '💥' }],
          pourquoi: [
            { v: 'voit', t: 'Il voit bien qu\'il y a un mur', retour: 'Toi, tu le verrais… mais ce robot n\'a aucun capteur : rien ne lui dit qu\'il y a un mur.' },
            { v: 'programme', t: 'Il fait seulement ce que dit son programme', juste: true },
          ],
          reponse: 'pousse', reveler: (v, { restaure }) => { if (!restaure) app.labo.lancer(); } }, { bloquer: app.labo.el });
      },
      actions: { lancer: (app) => { app.h.montrerTout(); app.labo.lancer(); } },
    },
    {
      chapitre: 'Pourquoi', titre: 'Un capteur, c\'est quoi ?',
      texte: `<p>Un ${CAPTEUR} est une pièce qui mesure une chose du monde et la change en ${SIGNAL} électrique. Le « cerveau » du robot (une petite puce, un ordinateur minuscule) lit ces signaux.</p>
<p>Ça ressemble à tes sens : tes yeux changent la lumière en signaux nerveux que ton cerveau lit. Regarde le tableau à droite : à chaque sens humain, son capteur de robot.</p>
<div class="encadre-rob modele"><b>Attention, c'est une comparaison.</b> Un capteur est beaucoup plus simple qu'un œil : une photorésistance dit « combien de lumière », pas « je vois un chat ». C'est un <a href="livre.html?l=science/modeles">modèle</a> utile, pas une copie.</div>`,
      entree: (app) => sens(app),
    },
    {
      chapitre: 'Toucher', titre: 'Le pare-chocs',
      texte: `<p>Le capteur le plus simple : un ${INTERRUPTEUR} caché derrière le pare-chocs. Le pare-chocs touche un mur, il s'enfonce, les deux lames se touchent : le courant passe. Le cerveau lit « touché ! ».</p>
${photo('roomba', 'Un des premiers robots aspirateurs Roomba (sorti en 2002) : tout l\'avant gris clair est un grand pare-chocs.', { petite: true })}
<p>Les robots aspirateurs s'en servent : quand le pare-chocs touche un obstacle, ils reculent ou changent de chemin ${src('roombaChoc')}.</p>
<p>Notre robot a <b>deux</b> interrupteurs : un à gauche, un à droite. Il sait donc <b>de quel côté</b> il a touché. Fais ton pari à droite.</p>
<div data-quand="choc" class="cache"><p>👀 Regarde l'arc rouge sur le devant du robot : c'est le côté touché.</p></div>`,
      entree: (app) => choc(app),
      actions: { lancer: (app) => app.labo.lancer() },
    },
    {
      chapitre: 'Lumière', titre: 'Sentir la lumière',
      texte: `<p>Une <b>photorésistance</b> est un petit composant dont la ${RESISTANCE} <b>baisse</b> quand il reçoit plus de lumière ${src('ldr')} : plus il y a de lumière, plus le courant passe. Le cerveau mesure ce courant : il sait « combien de lumière ».</p>
${photo('photoresistance', 'Une photorésistance : le serpentin orange réagit à la lumière.', { petite: true })}
<p>Elle n'est pas instantanée : il lui faut à peu près 10 millisecondes (un centième de seconde) pour réagir ${src('ldrRetard')}. Pour un robot qui roule doucement, c'est assez rapide.</p>
<p>Notre robot a <b>deux</b> yeux de lumière, un de chaque côté.</p>
<div data-hypothese="lampe"></div>
<button class="montre" data-action="gauche">Montre-moi</button>
<div class="encadre-rob modele">Dans le simulateur, la lumière baisse avec la distance et quand la lampe n'est pas en face de l'œil. C'est un modèle simple : une vraie lampe, de vrais murs qui reflètent… ce serait plus compliqué.</div>
<p>Pour savoir comment brancher une photorésistance, va voir <a href="livre.html?l=robots/composants">la boîte des composants</a>.</p>`,
      entree: (app, livre) => {
        lumiere(app);
        app.h = question(livre, { id: 'lampe', question: 'On pose la lampe <b>à gauche</b> du robot. Quel œil voit le plus de lumière ?',
          choix: [{ v: 'gauche', t: 'l\'œil gauche', icone: '👈' }, { v: 'droit', t: 'l\'œil droit', icone: '👉' }, { v: 'pareil', t: 'les deux pareil', icone: '🟰' }],
          pourquoi: [
            { v: 'pres', t: 'L\'œil du côté de la lampe est plus près, et il la regarde en face', juste: true },
            { v: 'pareil', t: 'La lampe éclaire toute la pièce pareil', retour: 'Elle éclaire partout, mais pas pareil : la lumière baisse avec la distance, et quand la lampe n\'est pas en face de l\'œil.' },
          ],
          reponse: 'gauche', reveler: (v, { restaure }) => { if (!restaure) app.lampeAGauche(); } }, { bloquer: app.labo.el });
      },
      actions: { gauche: (app) => { app.h.montrerTout(); app.lampeAGauche(); } },
    },
    {
      chapitre: 'Lumière', titre: 'Une lumière invisible',
      texte: `<p>Sous beaucoup de robots, il y a de petits capteurs qui envoient vers le sol une lumière <b>infrarouge</b>. Elle est invisible pour nos yeux ${src('infrarouge')}.</p>
<p>Un capteur juste à côté mesure ce qui revient :</p>
<ul><li>sol <b>blanc</b> : la lumière rebondit, beaucoup revient ;</li><li>ruban <b>noir</b> : le noir avale la lumière, presque rien ne revient ;</li><li>du <b>vide</b> (une marche d'escalier) : rien ne revient non plus !</li></ul>
<p>Les robots aspirateurs ont ces « capteurs de falaise » dessous pour ne pas tomber dans l'escalier ${src('roombaVide')}.</p>
${photo('roomba-dessous', 'Le dessous d\'un robot aspirateur : les petites fenêtres au bord cachent les capteurs de vide.', { petite: true })}
<div data-quand="noir" class="cache"><p>✔️ Tu as vu un capteur devenir noir. Ce même capteur sert à <b>suivre une ligne</b> : c'est le livre <a href="livre.html?l=robots/suiveur-ligne">Voir une ligne noire</a>.</p></div>`,
      entree: (app) => infrarouge(app),
    },
    {
      chapitre: 'Écho', titre: 'Écouter son propre cri',
      texte: `<p>La chauve-souris crie et écoute l'écho. Certains robots font pareil avec un petit haut-parleur et un petit micro : un capteur à <b>ultrasons</b>, des sons trop aigus pour nos oreilles.</p>
<p>Plus l'écho revient tard, plus l'obstacle est loin. Les voitures s'en servent pour se garer : les capteurs de recul dans les pare-chocs sont des capteurs à ultrasons ${src('recul')}.</p>
${photo('hc-sr04', 'Un capteur à ultrasons de bricolage : un « haut-parleur » (T) et un « micro » (R).', { petite: true })}
<p>Tout le détail (et le calcul avec la vitesse du son) est dans le livre <a href="livre.html?l=robots/ultrason">Voir avec des échos</a>.</p>`,
      entree: (app) => echo(app),
    },
    {
      chapitre: 'Soi-même', titre: 'Sentir ses propres roues',
      texte: `<p>Un robot a aussi besoin de savoir ce que fait <b>son propre corps</b>. Sur l'axe de chaque roue, un disque troué tourne devant une petite lumière : à chaque trou, la lumière passe, c'est un cran. C'est un ${ENCODEUR} : il change la rotation de la roue en signaux ${src('encodeur')}.</p>
${photo('disque-encodeur', 'Le disque d\'un encodeur (d\'une imprimante) : les très fins traits sont les « crans ».', { petite: true })}
<p>Notre robot compte ${R.CRANS} crans par tour, avec des roues de ${R.DIAMETRE_ROUE} cm de diamètre. Un tour de roue le fait avancer de la longueur du tour de la roue : π × ${R.DIAMETRE_ROUE} ≈ ${fixe(TOUR, 1)} cm.</p>
<p>Fais d'abord le pari à droite. Puis le <b>défi</b> : conduire le robot pour qu'il fasse 1 mètre, en regardant <b>seulement les crans</b> (pas le chemin parcouru !). Avant de conduire, ton estimation :</p>
<div data-hypothese="metre"></div>
<div data-quand="hypothese-metre" class="cache"><p>Maintenant, conduis le robot et arrête les moteurs (⏹️) quand les crans y sont.</p></div>
<div data-quand="metre" class="cache"><p>🎉 Bravo ! 100 cm ÷ ${fixe(TOUR, 1)} cm ≈ ${fixe(100 / TOUR, 1)} tours, × ${R.CRANS} crans ≈ ${CALCULS.metre} crans.</p></div>
<div class="encadre-rob">Sur un vrai robot, les roues glissent un peu : les crans disent « j'ai fait 1 m » alors que c'était 98 cm. Plus on roule, plus l'erreur grandit. C'est pour ça que les robots combinent plusieurs capteurs.</div>`,
      entree: (app, livre) => {
        crans(app);
        question(livre, { id: 'metre', question: 'Combien de crans faut-il compter pour faire 1 mètre (100 cm) ?',
          nombre: { min: 0, max: 300, pas: 1, depart: 50, unite: 'crans' }, tolerance: 3,
          pourquoi: [
            { v: 'tours', t: 'Je compte les tours de roue dans 100 cm, puis × les crans d\'un tour', juste: true },
            { v: 'cm', t: 'Un cran par centimètre', retour: `Un cran fait bien moins d'un centimètre (${fixe(TOUR / R.CRANS, 1)} cm) : il en faut un peu plus de 100.` },
          ],
          reponse: CALCULS.metre,
          expliquer: () => `100 cm ÷ ${fixe(TOUR, 1)} cm ≈ ${fixe(100 / TOUR, 1)} tours, × ${R.CRANS} crans ≈ <b>${CALCULS.metre} crans</b>.`,
          reveler: () => app.fait('metre') });
      },
    },
    {
      chapitre: 'Jouer', titre: 'Quel capteur ?',
      texte: `<p>À toi d'être l'ingénieur ou l'ingénieure : pour chaque situation, choisis le capteur qui aide le mieux le robot.</p>
<p>Il n'y a pas toujours un seul bon capteur dans la vraie vie. Les vrais robots en ont souvent plusieurs : ils « recoupent » ce qu'ils sentent.</p>
<button class="montre" data-action="repondre">Montre-moi</button>
<div data-quand="quiz-fini" class="cache"><p>Prochaine étape : un robot qui suit une ligne toute seule avec ses capteurs infrarouges, dans <a href="livre.html?l=robots/suiveur-ligne">Voir une ligne noire</a>.</p></div>`,
      entree: (app, livre) => quiz(app, livre),
      actions: { repondre: (app) => app.quiz.repondre() },
    },
  ],
};
