// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Voir avec des échos » : la chauve-souris, l'écho (aller-retour), le calcul avec 343 m/s, le cône,
// les murs en biais, le petit bruit des mesures, et un robot qui s'arrête avant le mur.
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { vignette } from '../../../commun/vignette.js';
import { VIGNETTES } from '../../atomes/vignettes.js';
import { appli, photo, pari, mot, fixe, s } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { F, V, src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';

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
  app.corps.append(S, el('label', { class: 'reglage-rob' }, 'Distance du mur ', curseur), el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: crier }, '📣 Envoyer un cri')), info);
  dessiner(0);
  app.echo = { crier, aller(d) { etat.d = d; curseur.value = d; etat.t0 = null; dessiner(0); } };
}

// ---------- 3. Le calcul ----------
function calcul(app, livre) {
  app.vider(); app.titre('À toi de calculer');
  let k = 0;
  const zone = el('div', { class: 'corps-rob' });
  function poser() {
    if (k >= EXERCICES.length) { zone.replaceChildren(el('div', { class: 'carte-appli bon' }, '🎉 Les trois distances sont justes : tu calcules comme le petit cerveau du capteur !')); livre.reussir('calcul'); livre.signaler('calcul-fini', {}); return; }
    const d = EXERCICES[k], t = allerRetour(d);
    const champ = el('input', { type: 'number', min: 0, step: 1, 'aria-label': 'distance en centimètres', class: 'champ-rob' });
    const reponse = el('div');
    const verifier = () => {
      const x = Number(String(champ.value).replace(',', '.'));
      if (Math.abs(x - d) <= 1) { reponse.replaceChildren(el('div', { class: 'carte-appli bon' }, `✔️ Oui : ${nombre(SON_CM)} × ${fixe(t * 1000, 3)} ms ÷ 2 ≈ ${d} cm.`), el('button', { class: 'principal suivant-rob', onclick: () => { k++; poser(); } }, 'Suivant ▶')); }
      else reponse.replaceChildren(el('div', { class: 'carte-appli' }, `💡 Pas tout à fait. Aide : ${fixe(t * 1000, 3)} ms = ${fixe(t, 5)} s. Multiplie par ${nombre(SON_CM)} cm/s, puis divise par 2 (aller ET retour).`));
    };
    zone.replaceChildren(el('div', { class: 'q-rob' }, el('b', {}, `${k + 1}. `), `L'écho revient en ${fixe(t * 1000, 3)} millisecondes. L'obstacle est à combien de centimètres ?`),
      el('div', { class: 'rangee' }, champ, el('span', {}, 'cm'), el('button', { class: 'principal', onclick: verifier }, 'Vérifier')), reponse);
    app.repondre = () => { champ.value = String(d); verifier(); };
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
  app.corps.append(el('label', { class: 'reglage-rob' }, 'Tourner le mur ', curseur, nom), L.el);
  app.labo = L; app.regler = regler;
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
function arret(app, livre) {
  app.vider(); app.titre(`S'arrêter à ${ARRET} cm du mur`);
  const L = creerLabo(app, { monde: { largeur: 220, hauteur: 100, murs: [[200, 10, 200, 90]] }, depart: { x: 20, y: 50, cap: 0, periode: 0.1 }, voir: { cone: true }, tableau: ['ultrason', 'temps'], duree: 10,
    cerveau: cerveauArret(), fin: (r, l) => { const d = 200 - r.x - R.RAYON; livre.signaler('arrete', { d }); livre.dire(`Arrêté à <b>${fixe(d, 1)} cm</b> du mur (le nez du robot).`); } });
  app.corps.append(el('p', { class: 'q-rob' }, `Le cerveau : « si l'ultrason mesure moins de ${ARRET} cm, moteurs arrêtés ; sinon, en avant à ${VITESSE_ARRET} cm/s ». Il lit ses capteurs 10 fois par seconde.`), L.el);
  app.labo = L;
}

export default {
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
<p>🤔 <b>Pari :</b> si le mur est <b>deux fois plus loin</b>, l'écho met combien de temps ? Essaie avec 100 cm, puis 200 cm.</p>
<button class="montre" data-action="double">Montre-moi</button>
<div data-quand="double" class="cache"><p>Deux fois plus loin, deux fois plus long : le son va toujours à la même vitesse. Le temps dit donc la distance.</p></div>`,
      entree: (app, livre) => echoDeCote(app, livre),
      actions: { double: (app) => { app.echo.aller(100); app.echo.crier(); setTimeout(() => { app.echo.aller(200); app.echo.crier(); }, allerRetour(100) * RALENTI * 1000 + 400); } },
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
<p>👉 Tourne le mur petit à petit. À partir de quel angle le capteur ne reçoit plus rien ? (Les bords de cette pièce sont couverts de mousse : elle avale le son, comme dans les studios d'enregistrement.)</p>
<button class="montre" data-action="biais">Montre-moi</button>
<div data-quand="perdu" class="cache"><p>« Pas d'écho » ne veut pas dire « pas de mur » ! Les capteurs de recul des voitures ont le même souci : ils peuvent rater des objets plats ou trop petits ${src('reculPlat')}.</p></div>
<div class="encadre-rob modele">Dans le simulateur, au-delà de ${R.BIAIS_MAX_US}° de biais, l'écho est perdu. C'est un modèle simple : un vrai mur un peu rugueux renvoie toujours un peu de son.</div>`,
      entree: (app, livre) => biais(app, livre),
      actions: { biais: (app) => app.regler(80) },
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
<p>🤔 <b>Pari :</b> le cerveau dit « stop à ${ARRET} cm ». Le robot s'arrêtera-t-il exactement à ${ARRET} cm ?</p>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="arrete" class="cache"><p>Un peu plus près ! Entre deux lectures (un dixième de seconde), le robot roule encore de ${fixe(VITESSE_ARRET / 10, 0)} cm. Plus il va vite, plus il faut freiner tôt. (Un vrai robot glisse aussi un peu en freinant.)</p>
<p>Programme ton propre robot prudent dans <a href="livre.html?l=robots/atelier-robot">l'atelier du robot</a>.</p></div>`,
      entree: (app, livre) => arret(app, livre),
      actions: { lancer: (app) => app.labo.lancer() },
    },
  ],
};
