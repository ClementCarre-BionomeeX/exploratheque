// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Voir avec des échos » : la chauve-souris, l'écho (aller-retour), le calcul avec 343 m/s, le cône,
// les murs en biais, le petit bruit des mesures, et un robot qui s'arrête avant le mur.
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
import { vignette } from '../../../commun/vignette.js';
import { VIGNETTES } from '../../atomes/vignettes.js';
import { appli, photo, pari, mot, fixe, s, question } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { F, V, src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const SON_CM = V.son * 100; // cm par seconde
const RALENTI = 500;        // l'animation de l'écho est 500 fois plus lente que la réalité
/** Durée de l'aller-retour (s) pour un obstacle à d cm */
export const allerRetour = (d) => (2 * d) / SON_CM;
/** Distance (cm) pour un écho revenu en t secondes */
export const distanceEcho = (t) => (SON_CM * t) / 2;
export const EXERCICES = [34, 85, 150]; // distances (cm) des trois exercices de calcul
export const ARRET = 20;    // cm : le robot doit s'arrêter avant
export const VITESSE_ARRET = 30;

const ECHO = mot('écho', 'Un son qui a rebondi sur un obstacle et qui revient vers celui qui l\'a fait.');
const FREQUENCE = mot('fréquence', 'Combien de fois par seconde l\'air vibre. Beaucoup de vibrations par seconde = un son aigu. On la compte en hertz (Hz) ; 1 kilohertz (kHz) = 1 000 vibrations par seconde.');

// ---------- 2. L'écho, vu de côté et au ralenti ----------
function echoDeCote(app, livre) {
  app.vider(); app.titre('Le son part, rebondit, revient (au ralenti)');
  const etat = { d: 100, t0: null, mesure: null, premier: null };
  const S = s('svg', { class: 'cote-rob', viewBox: '0 0 360 120', role: 'img', 'aria-label': 'schéma vu de côté : le capteur à gauche envoie un son vers un mur à droite' });
  const info = el('div', { class: 'tableau-rob' });
  const X0 = 30, ECH = 300 / 300; // 1 cm = 1 unité, mur jusqu'à 300 cm
  const curseur = el('input', { type: 'range', min: 20, max: 300, step: 10, value: etat.d, 'aria-label': 'Distance du mur', oninput: (e) => { etat.d = Number(e.target.value); etat.t0 = null; dessiner(0); } });
  function dessiner(tAnim) {
    const xm = X0 + etat.d * ECH;
    const g = [s('rect', { x: X0 - 22, y: 46, width: 22, height: 28, rx: 3, class: 'boitier-us' }), s('text', { x: X0 - 11, y: 90, 'text-anchor': 'middle', class: 'grad-rob grand', texte: 'capteur' }),
      s('rect', { x: xm, y: 10, width: 8, height: 100, class: 'mur-cote' }), s('text', { x: xm + 4, y: 118, 'text-anchor': 'middle', class: 'grad-rob grand', texte: `${etat.d} cm` }),
      s('text', { x: 4, y: 12, class: 'grad-rob grand', texte: 'schéma, vu de côté' })];
    if (etat.t0 !== null) {
      const t = tAnim / RALENTI; // secondes « vraies »
      const parcouru = Math.min(2 * etat.d, SON_CM * t);
      const aller = parcouru <= etat.d;
      const x = aller ? X0 + parcouru : X0 + 2 * etat.d - parcouru;
      for (let k = 0; k < 3; k++) g.push(s('path', { d: `M${x - k * 5},${42 - k * 3} q${aller ? 6 : -6},${18 + k * 3} 0,${36 + k * 6}`, class: `onde-rob ${aller ? '' : 'retour'}` }));
    }
    S.replaceChildren(...g);
    info.replaceChildren(el('div', { class: 'capteur-rob' }, '⏱️ aller-retour (en vrai)', el('b', {}, etat.mesure === null ? '…' : `${fixe(etat.mesure * 1000, 2)} ms`)),
      el('div', { class: 'capteur-rob' }, '🐢 au ralenti', el('b', {}, `× ${nombre(RALENTI)}`)));
  }
  function crier() {
    etat.mesure = null;
    const debut = performance.now(), duree = allerRetour(etat.d) * RALENTI * 1000;
    etat.t0 = debut;
    const image = (m) => {
      const ecoule = m - debut;
      if (ecoule >= duree) { etat.mesure = allerRetour(etat.d); dessiner(duree / 1000); livre.signaler('echo', { d: etat.d, t: etat.mesure }); if (etat.premier === null) etat.premier = etat.d; else if (etat.d === 2 * etat.premier) livre.signaler('double', {}); return; }
      dessiner(ecoule / 1000); app.raf = requestAnimationFrame(image);
    };
    app.raf = requestAnimationFrame(image);
  }
  const boite = el('div', {}, S, el('label', { class: 'reglage-rob' }, 'Distance du mur ', curseur), el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: crier }, '📣 Envoyer un cri')), info);
  app.corps.append(boite);
  dessiner(0);
  app.echo = { el: boite, crier, aller(d) { etat.d = d; curseur.value = d; etat.t0 = null; dessiner(0); } };
}

// ---------- 3. Le calcul ----------
function calcul(app, livre) {
  app.vider(); app.titre('À toi de calculer');
  // une seule réponse par écho (on calcule, on verrouille), puis le calcul complet et l'écart
  let k = 0, bons = 0, h = null;
  const zone = el('div', { class: 'corps-rob' });
  const suivant = () => el('button', { class: 'principal suivant-rob', onclick: () => { k++; poser(); } }, 'Suivant ▶');
  function poser() {
    if (k >= EXERCICES.length) {
      h = null;
      zone.replaceChildren(el('div', { class: `carte-appli${bons === EXERCICES.length ? ' bon' : ''}` }, bons === EXERCICES.length ? '🎉 Les trois distances sont justes : tu calcules comme le petit cerveau du capteur !'
        : `${bons} calcul${bons > 1 ? 's' : ''} juste${bons > 1 ? 's' : ''} sur ${EXERCICES.length}. Le piège le plus fréquent : oublier de diviser par 2 (le son fait l'aller ET le retour).`),
      el('button', { onclick: () => { k = 0; bons = 0; poser(); } }, '↻ Rejouer'));
      if (bons === EXERCICES.length) livre.reussir('calcul');
      livre.signaler('calcul-fini', { bons });
      return;
    }
    const d = EXERCICES[k], t = allerRetour(d);
    const bas = el('div');
    h = hypothese({ livre, id: `calcul-${k + 1}`, memoire: false, rejouer: false,
      question: `<b>${k + 1}.</b> L'écho revient en ${fixe(t * 1000, 3)} millisecondes (${fixe(t, 5)} s). L'obstacle est à combien de centimètres ?`,
      rappel: `distance = vitesse du son × temps ÷ 2 ; le son fait ${nombre(SON_CM)} cm par seconde.`,
      nombre: { min: 0, max: 300, pas: 1, depart: 100, unite: 'cm' }, tolerance: 1,
      pourquoi: [
        { v: 'calcul', t: `${nombre(SON_CM)} × le temps, puis ÷ 2`, juste: true },
        { v: 'sans2', t: `${nombre(SON_CM)} × le temps`, retour: 'Sans diviser par 2, on compte l\'aller ET le retour : on trouve le double de la distance.' },
      ],
      reponse: d, expliquer: () => `${nombre(SON_CM)} × ${fixe(t, 5)} s ≈ ${nombre(2 * d)} cm d'aller-retour, ÷ 2 = <b>${d} cm</b>.`,
      apres: (bilan) => { if (bilan.proche) bons++; bas.replaceChildren(suivant()); } });
    zone.replaceChildren(h.el, bas);
    app.calcul = { parier: () => h.parier(d), h };
    app.repondre = () => { if (h.etat !== 'question') return; h.montrer(); bas.replaceChildren(suivant()); };
  }
  app.corps.append(zone);
  poser();
}

// ---------- 4. Le cône ----------
function cone(app) {
  app.vider(); app.titre('Un cône de son');
  const L = creerLabo(app, { monde: { largeur: 200, hauteur: 120, obstacles: [{ x: 120, y: 78, r: 5 }] }, depart: { x: 40, y: 60, cap: 0 }, voir: { cone: true }, tableau: ['ultrason'], toucher: 'obstacle', conduite: true });
  app.corps.append(el('p', { class: 'q-rob' }, '👆 Touche le terrain pour déplacer le petit poteau. Mets-le un peu sur le côté : l\'ultrason le voit-il encore ?'), L.el);
  app.labo = L;
}

// ---------- 5. Les murs en biais ----------
function biais(app, livre) {
  app.vider(); app.titre('Un mur en biais');
  const etat = { angle: 0 };
  const mur = (a) => { const r = (a * Math.PI) / 180, cx = 140, cy = 60, l = 50; return [cx - l * Math.sin(r), cy - l * Math.cos(r), cx + l * Math.sin(r), cy + l * Math.cos(r)]; };
  const L = creerLabo(app, { monde: { largeur: 200, hauteur: 120, murs: [mur(0)], bordsMuets: true }, depart: { x: 40, y: 60, cap: 0 }, voir: { cone: true }, tableau: ['ultrason'] });
  const curseur = el('input', { type: 'range', min: 0, max: 80, step: 5, value: 0, 'aria-label': 'Angle du mur', oninput: (e) => regler(Number(e.target.value)) });
  const nom = el('b', {}, '0°');
  function regler(a) {
    etat.angle = a; nom.textContent = `${a}°`; curseur.value = a;
    L.monde.murs[0] = mur(a); L.t.dessiner(); L.majTableau();
    if (L.derniers.ultrason.distance === null) livre.signaler('perdu', { a });
  }
  const boite = el('div', {}, el('label', { class: 'reglage-rob' }, 'Tourner le mur ', curseur, nom), L.el);
  app.corps.append(boite);
  app.labo = L; app.regler = regler; app.biaisEl = boite;
  // le premier angle (de 5 en 5) où l'écho est perdu : calculé avec le même capteur, sans bruit
  app.angleLimite = (() => { for (let a = 0; a <= 80; a += 5) { const m = R.creerMonde({ largeur: 200, hauteur: 120, murs: [mur(a)], bordsMuets: true }); if (R.ultrason(L.robot, m, { bruite: false }).distance === null) return a; } return 80; })();
  /** Tourne le mur de 5 en 5 jusqu'à perdre l'écho (animation) */
  app.balayer = () => new Promise((fini) => { let a = 0; const pas = () => { regler(a); if (a >= app.angleLimite) { fini(); return; } a += 5; app.minuteur = setTimeout(pas, 160); }; pas(); });
}

// ---------- 6. Le bruit ----------
function bruit(app, livre) {
  app.vider(); app.titre('Dix mesures du même mur');
  const L = creerLabo(app, { monde: { largeur: 200, hauteur: 120, murs: [[110, 20, 110, 100]] }, depart: { x: 40, y: 60, cap: 0 }, voir: { cone: true }, tableau: [] });
  const liste = el('div', { class: 'mesures-rob' });
  const moyenne = el('div', { class: 'q-rob' });
  const mesures = [];
  const vraie = 110 - 40 - R.RAYON;
  const mesurer = () => {
    const u = R.ultrason(L.robot, L.monde);
    mesures.push(u.distance);
    liste.append(el('span', { class: 'jeton-rob' }, `${fixe(u.distance, 1)} cm`));
    const m = mesures.reduce((a, b) => a + b, 0) / mesures.length;
    moyenne.innerHTML = `Moyenne de ${mesures.length} mesure${mesures.length > 1 ? 's' : ''} : <b>${fixe(m, 1)} cm</b> (vraie distance : ${vraie} cm).`;
    if (mesures.length >= 10) livre.signaler('dix', { m });
  };
  app.corps.append(L.el, el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: mesurer }, '📏 Mesurer'), el('button', { onclick: () => { for (let k = mesures.length; k < 10; k++) mesurer(); } }, 'Dix d\'un coup')), liste, moyenne);
  app.mesurer = mesurer;
}

// ---------- 7. S'arrêter avant le mur ----------
export function cerveauArret(seuil = ARRET, vitesse = VITESSE_ARRET) {
  return (c) => (c.ultrason.distance !== null && c.ultrason.distance < seuil ? { vg: 0, vd: 0 } : { vg: vitesse, vd: vitesse });
}
/** Où s'arrête le robot (le nez, en cm du mur) : le même calcul que le labo, fait d'avance */
export function arretCalcule() {
  const r = R.creerRobot({ x: 20, y: 50, cap: 0, periode: 0.1 }), m = R.creerMonde({ largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] });
  R.vivre(r, m, cerveauArret(), 10);
  return Math.round((200 - r.x - R.RAYON) * 10) / 10;
}
function arret(app, livre) {
  app.vider(); app.titre(`S'arrêter à ${ARRET} cm du mur`);
  const L = creerLabo(app, { monde: { largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] }, depart: { x: 20, y: 50, cap: 0, periode: 0.1 }, voir: { cone: true }, tableau: ['ultrason', 'temps'], duree: 10,
    cerveau: cerveauArret(), fin: (r, l) => { const d = 200 - r.x - R.RAYON; livre.signaler('arrete', { d }); livre.dire(`Arrêté à <b>${fixe(d, 1)} cm</b> du mur (le nez du robot).`); } });
  app.corps.append(el('p', { class: 'q-rob' }, `Le cerveau : « si l'ultrason mesure moins de ${ARRET} cm, moteurs arrêtés ; sinon, en avant à ${VITESSE_ARRET} cm/s ». Il lit ses capteurs 10 fois par seconde.`), L.el);
  app.labo = L;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Voir avec des échos',
  sousTitre: 'l\'ultrason, comme la chauve-souris',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Écho', titre: 'Comment la chauve-souris voit dans le noir',
      texte: `${vignette(VIGNETTES['chauve-souris'])}
<p>La nuit, la chauve-souris chasse les insectes sans les voir. Elle pousse des cris très aigus et écoute l'${ECHO} qui revient des arbres, des murs… et des moustiques.</p>
<p>Ses cris ont une ${FREQUENCE} entre 11 et 212 kilohertz selon les espèces ${src('chauveSouris')}. Au-dessus de 20 kilohertz, on parle d'<b>ultrasons</b> ${src('ultrason')} : c'est à peu près la limite de ce que peuvent entendre de jeunes oreilles humaines ${src('oreille')}. (Les enfants entendent des sons plus aigus que les adultes ${src('enfants')} !)</p>
<p>Un capteur à ultrasons de robot fait comme la chauve-souris : un petit haut-parleur crie, un petit micro écoute.</p>
${photo('hc-sr04', 'Un capteur à ultrasons de bricolage. T : le « haut-parleur » qui crie ; R : le « micro » qui écoute.', { petite: true })}`,
      entree: (app) => { app.vider(); app.titre('Un cri, un écho'); app.corps.append(el('div', { class: 'carte-appli', html: '<p>🦇 ➜ 🔊 ))) ➜ 🌳</p><p>🦇 ⬅ ((( 🔊 ⬅ 🌳</p><p class="etiquette">Le cri part, rebondit sur l\'obstacle, revient. Page suivante : on le regarde au ralenti.</p>' })); },
    },
    {
      chapitre: 'Écho', titre: 'Aller… et retour',
      texte: `<p>Le capteur envoie un cri très court, puis il <b>chronomètre</b> le temps jusqu'à l'écho.</p>
<p>👉 Envoie un cri à droite. L'animation est ${nombre(RALENTI)} fois plus lente que la réalité : en vrai, c'est bien trop rapide pour nos yeux.</p>
<div data-hypothese="double"></div>
<button class="montre" data-action="double">Montre-moi</button>
<div data-quand="double" class="cache"><p>Deux fois plus loin, deux fois plus long : le son va toujours à la même vitesse. Le temps dit donc la distance.</p></div>`,
      entree: (app, livre) => {
        echoDeCote(app, livre);
        app.h = question(livre, { id: 'double', question: '🤔 Si le mur est <b>deux fois plus loin</b> (200 cm au lieu de 100 cm), l\'écho met…',
          choix: [{ v: 'pareil', t: 'le même temps' }, { v: 'double', t: 'deux fois plus de temps' }, { v: 'quatre', t: 'quatre fois plus de temps' }],
          pourquoi: [
            { v: 'vitesse', t: 'Le son va toujours à la même vitesse : deux fois plus de chemin, deux fois plus de temps', juste: true },
            { v: 'faiblit', t: 'Le son s\'affaiblit en route, il ralentit', retour: 'Il s\'affaiblit, oui (il devient moins fort)… mais il ne ralentit pas : il va toujours à la même vitesse.' },
          ],
          reponse: 'double', reveler: (v, { restaure }) => { if (!restaure) app.doubler(); } }, { bloquer: app.echo.el });
        app.doubler = () => { app.echo.aller(100); app.echo.crier(); app.minuteur = setTimeout(() => { app.echo.aller(200); app.echo.crier(); }, allerRetour(100) * RALENTI * 1000 + 400); };
      },
      actions: { double: (app) => { app.h.montrerTout(); app.doubler(); } },
    },
    {
      chapitre: 'Calculer', titre: 'Le calcul du capteur',
      texte: `<p>Dans l'air à 20 °C, le son parcourt environ <b>343 mètres par seconde</b> ${src('son')}. C'est ${nombre(SON_CM)} centimètres par seconde.</p>
<p>Le son fait l'aller <b>et</b> le retour. Donc :</p>
<p class="formule-rob">distance = vitesse du son × temps ÷ 2</p>
<p>Exemple : écho en ${fixe(allerRetour(100) * 1000, 3)} ms (= ${fixe(allerRetour(100), 5)} s). ${nombre(SON_CM)} × ${fixe(allerRetour(100), 5)} ≈ 200 cm d'aller-retour, ÷ 2 = <b>100 cm</b>.</p>
<p>Le son est plus lent dans l'air froid : environ 331 m/s à 0 °C ${src('son0')}. Un capteur réglé pour 20 °C se trompe un peu dans une pièce froide ! Dans l'eau, le son va bien plus vite : ${nombre(F.sonEau.v[1])} m/s ${src('sonEau')}.</p>
<button class="montre" data-action="repondre">Montre-moi</button>`,
      entree: (app, livre) => calcul(app, livre),
      actions: { repondre: (app) => app.repondre() },
    },
    {
      chapitre: 'Les pièges', titre: 'Le son s\'étale en cône',
      texte: `<p>Le cri ne part pas en un fin trait : il s'étale, comme la lumière d'une lampe de poche. Notre capteur entend ce qui est dans un <b>cône</b> de ${R.CONE_US}° de chaque côté (un réglage du simulateur).</p>
<p>Conséquence : le capteur dit « quelque chose à 60 cm », mais pas <b>où</b> dans le cône. Un poteau un peu sur le côté donne la même distance qu'un poteau droit devant.</p>
<p>👉 Déplace le poteau à droite et regarde les traits bleus (le son qui revient) et les traits gris (le son qui part et ne revient pas).</p>`,
      entree: (app) => cone(app),
    },
    {
      chapitre: 'Les pièges', titre: 'Le mur en biais',
      texte: `<p>Un son qui frappe un mur lisse <b>en biais</b> rebondit… mais pas vers le capteur : il part ailleurs, comme une balle lancée de travers contre un mur.</p>
<p>(Les bords de cette pièce sont couverts de mousse : elle avale le son, comme dans les studios d'enregistrement.)</p>
<div data-hypothese="biais"></div>
<button class="montre" data-action="biais">Montre-moi</button>
<div data-quand="perdu" class="cache"><p>« Pas d'écho » ne veut pas dire « pas de mur » ! Les capteurs de recul des voitures ont le même souci : ils peuvent rater des objets plats ou trop petits ${src('reculPlat')}.</p></div>
<div data-quand="hypothese-biais" class="cache"><div class="encadre-rob modele">Dans le simulateur, un morceau de son qui frappe le mur à plus de ${R.BIAIS_MAX_US}° de biais est perdu. Mais le cri s'étale en cône : ses bords frappent le mur un peu moins en biais que le milieu, et il faut tourner le mur un peu plus pour tout perdre. C'est un modèle simple : un vrai mur un peu rugueux renvoie toujours un peu de son.</div></div>`,
      entree: (app, livre) => {
        biais(app, livre);
        app.h = question(livre, { id: 'biais', question: '👉 On tourne le mur petit à petit. À partir de quel angle le capteur ne reçoit plus rien ?',
          rappel: 'Une balle lancée de travers contre un mur repart de travers. Le cri du capteur s\'étale en cône.',
          nombre: { min: 0, max: 80, pas: 5, depart: 40, unite: '°' }, tolerance: 5,
          pourquoi: [
            { v: 'petit', t: 'Dès qu\'il est un peu de travers, le son repart ailleurs', retour: 'Pas tout de suite : tant que le son revient en partie vers le capteur, il entend un écho.' },
            { v: 'cone', t: 'Le cône aide : ses bords frappent le mur moins en biais', juste: true },
          ],
          reponse: app.angleLimite, reveler: (v, { restaure }) => (restaure ? undefined : app.balayer()) }, { bloquer: app.biaisEl });
      },
      actions: { biais: (app) => { app.h.montrerTout(); app.regler(80); } },
    },
    {
      chapitre: 'Les pièges', titre: 'Jamais deux fois pareil',
      texte: `<p>Mesure dix fois le même mur, sans bouger : tu n'auras pas dix fois le même nombre. Chaque mesure a un petit bruit (le chronomètre du capteur, l'air qui bouge…).</p>
<p>La moyenne de plusieurs mesures est plus sûre qu'une seule. C'est exactement ce qu'explique le livre <a href="livre.html?l=science/mesurer">Mesurer, c'est se tromper un peu</a>.</p>
<button class="montre" data-action="dix">Montre-moi</button>`,
      entree: (app, livre) => bruit(app, livre),
      actions: { dix: (app) => { for (let k = 0; k < 10; k++) app.mesurer(); } },
    },
    {
      chapitre: 'Utiliser', titre: 'Freiner avant le mur',
      texte: `<p>Avec l'ultrason, le robot peut s'arrêter <b>avant</b> de toucher, ce que le pare-chocs ne sait pas faire.</p>
<div data-hypothese="arret"></div>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="arrete" class="cache"><p>Un peu plus près ! Entre deux lectures (un dixième de seconde), le robot roule encore de ${fixe(VITESSE_ARRET / 10, 0)} cm. Plus il va vite, plus il faut freiner tôt. (Un vrai robot glisse aussi un peu en freinant.)</p>
<p>Programme ton propre robot prudent dans <a href="livre.html?l=robots/atelier-robot">l'atelier du robot</a>.</p></div>`,
      entree: (app, livre) => {
        arret(app, livre);
        app.h = question(livre, { id: 'arret', question: `🤔 Le cerveau dit « stop à ${ARRET} cm ». À combien de centimètres du mur le robot s'arrêtera-t-il ?`,
          rappel: `Il roule à ${VITESSE_ARRET} cm/s et lit son ultrason 10 fois par seconde.`,
          nombre: { min: 0, max: 40, pas: 1, depart: ARRET, unite: 'cm' }, tolerance: 1.5,
          pourquoi: [
            { v: 'pile', t: `Pile à ${ARRET} cm : c'est ce que dit le cerveau`, retour: 'Le cerveau le dit… mais il ne le voit qu\'à sa lecture suivante. Entre deux lectures, le robot roule encore.' },
            { v: 'roule', t: 'Un peu plus près : entre deux lectures, il roule encore', juste: true },
            { v: 'loin', t: 'Un peu plus loin : il freine en avance', retour: 'Il ne freine jamais en avance : il ne sait pas encore qu\'il est à moins de 20 cm.' },
          ],
          reponse: arretCalcule(), expliquer: () => `Entre deux lectures (un dixième de seconde), il roule encore de ${fixe(VITESSE_ARRET / 10, 0)} cm.`,
          reveler: (v, { restaure }) => { if (!restaure) app.labo.lancer(); } }, { bloquer: app.labo.el });
      },
      actions: { lancer: (app) => { app.h.montrerTout(); app.labo.lancer(); } },
    },
  ],
};
