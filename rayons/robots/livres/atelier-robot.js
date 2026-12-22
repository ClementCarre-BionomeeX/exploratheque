// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « L'atelier du robot » : programmer le petit robot avec des blocs (mêmes gestes que les ateliers à
// blocs des labyrinthes : réserve toujours ouverte, toucher pour poser, gros zoom, blocs-lignes à menus).
// Des missions jugées (drapeau, carré, mur, boîte, ligne, lumière) et « Mon monde » avec un éditeur de terrain.
import { el, nombre } from '../../../commun/outils.js';
import { hypothese, placerHypothese } from '../../../commun/hypothese.js';
import { terrain, fixe, mot } from '../cerveau/dessin.js';
import * as R from '../cerveau/robot.js';
import { MISSIONS, mission } from '../cerveau/missions.js';
import { preparer, departs, TOUR_PLACE } from '../cerveau/interprete.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace, allumer } from '../cerveau/espace.js';

const VIDE = { blocks: { languageVersion: 0, blocks: [{ type: 'r_quand_lancer', x: 20, y: 20 }] } };
const VITESSES_ANIM = [1, 2, 4];
export const MONDE_LIBRE = { largeur: 240, hauteur: 160, murs: [[120, 0, 120, 60]], obstacles: [{ x: 180, y: 110, r: 14 }], lumieres: [{ x: 210, y: 30 }], rubans: [[[20, 130], [90, 130], [100, 90]]] };
export const DEPART_LIBRE = { x: 30, y: 40, cap: 0 };
const OUTILS = [['mur', '🧱 mur'], ['ruban', '⚫ ruban'], ['lampe', '💡 lampe'], ['boite', '📦 boîte'], ['drapeau', '🚩 drapeau'], ['robot', '🤖 départ'], ['tourner', '↻ tourner le robot'], ['gomme', '🧽 gomme']];
const TOURNER = Math.PI / 4;

async function monter(zone, livre) {
  await chargerBlockly();
  if (zone.parentElement) zone.parentElement.classList.add('cerveau-rob');
  const A = { livre, id: null, ex: null, raf: null, vitesse: 1, outil: null, trait: null };
  // --- commandes ---
  const btnLancer = el('button', { class: 'vert ab-lecture', onclick: () => (A.raf ? A.pause() : A.lancer()) }, '▶ Lancer');
  const btnZero = el('button', { class: 'ab-zero', onclick: () => A.recommencer() }, '⏹ Recommencer');
  const btnVite = el('button', { class: 'petit at-vitesse', title: 'Vitesse de l\'animation', onclick: () => { A.vitesse = VITESSES_ANIM[(VITESSES_ANIM.indexOf(A.vitesse) + 1) % VITESSES_ANIM.length]; btnVite.textContent = `× ${A.vitesse}`; } }, '× 1');
  const verdict = el('div', { class: 'at-verdict', 'aria-live': 'polite' });
  const titre = el('div', { class: 'at-titre' });
  const prediction = el('div', { class: 'at-prediction' });
  const outils = el('div', { class: 'rangee at-outils cache' }, ...OUTILS.map(([k, t]) => el('button', { class: 'petit', 'data-outil': k, onclick: () => A.choisirOutil(k) }, t)),
    el('button', { class: 'petit', onclick: () => A.effacerMonde() }, '🗑 Tout effacer'));
  const zoneBlocs = el('div', { class: 'ab-blocs' });
  const zoneTerrain = el('div', { class: 'at-terrain' });
  const capteurs = el('div', { class: 'tableau-rob at-capteurs' });
  A.el = el('div', { class: 'atelier-blocs atelier-robot' },
    el('div', { class: 'ab-commandes' }, titre, el('div', { class: 'rangee' }, btnLancer, btnZero, btnVite)), outils, prediction, verdict,
    el('div', { class: 'ab-corps' }, zoneBlocs, el('div', { class: 'ab-plateau' }, zoneTerrain, capteurs)));
  zone.append(A.el);
  A.ws = creerEspace(zoneBlocs, { surChangement: () => { A.garder(); if (A.ex) A.recommencer(); }, dire: (h) => livre.dire(h, 'attention') });

  // --- le monde de la mission ---
  A.defMission = () => (A.id === 'libre' ? { id: 'libre', titre: 'Mon monde', monde: A.mondeLibre, depart: A.departLibre, duree: 120, juger: () => null, consigne: 'Ton monde à toi : construis, programme, essaie !' } : mission(A.id));
  A.dessiner = () => {
    const m = A.defMission();
    const monde = A.ex ? A.ex.monde : R.creerMonde(m.monde);
    const robot = A.ex ? A.ex.robot : R.creerRobot(m.depart);
    if (!A.t) { A.t = terrain({ monde, robot, voir: { cone: true, ligne: true, oeils: true }, surToucher: (p, phase) => A.toucher(p, phase) }); zoneTerrain.append(A.t.svg); A.t.svg.classList.toggle('editable', !!A.outil); }
    A.t.monde = monde; A.t.robot = robot; A.t.voir.cone = A.id === 'mur' || A.id === 'libre'; A.t.dessiner();
    const c = R.capteurs(robot, monde);
    capteurs.replaceChildren(
      el('div', { class: `capteur-rob${c.choc ? ' allume' : ''}` }, '🛡️ pare-chocs', el('b', {}, c.choc ? `touché à ${c.choc}` : 'rien')),
      el('div', { class: 'capteur-rob' }, '🦇 ultrason', el('b', {}, c.ultrason.distance === null ? 'pas d\'écho' : `${fixe(c.ultrason.distance, 0)} cm`)),
      el('div', { class: 'capteur-rob' }, '⚫ ligne G / D', el('b', {}, `${c.ligne.gauche} / ${c.ligne.droite}`)),
      el('div', { class: 'capteur-rob' }, '💡 lumière G / D', el('b', {}, `${nombre(c.lumiere.gauche, 0)} / ${nombre(c.lumiere.droite, 0)}`)),
      el('div', { class: 'capteur-rob' }, '⏱️ temps', el('b', {}, `${fixe(robot.temps, 1)} s`)));
  };
  A.choisir = (id) => {
    A.arreterAnim(); A.ex = null;
    if (A.id) A.garder();
    A.id = id;
    const m = A.defMission();
    titre.innerHTML = `<b>${m.icone || '🌍'} ${m.titre}</b> <span>${m.consigne}</span>`;
    outils.classList.toggle('cache', id !== 'libre');
    if (id !== 'libre') A.choisirOutil(null);
    verdict.textContent = ''; verdict.className = 'at-verdict';
    A.oublierPrediction();
    A.charger(livre.lire(`prog-${id}`, null) || VIDE);
    A.dessiner(); majBoutons();
  };
  A.charger = (json) => { A.chargement = true; chargerEspace(A.ws, json); A.chargement = false; };
  A.garder = () => { if (A.id && !A.chargement) livre.garder(`prog-${A.id}`, lireEspace(A.ws)); };

  // --- faire tourner le programme ---
  A.preparer = () => {
    const json = lireEspace(A.ws);
    if (!departs(json).length) { livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b> (famille 🏁 Début et fin) : c\'est là que ton programme commence.', 'attention'); return false; }
    const m = A.defMission();
    A.ex = preparer(json, R.creerMonde(m.monde), m.depart, { dureeMax: m.duree });
    verdict.textContent = ''; verdict.className = 'at-verdict';
    return true;
  };
  // Hypothèse d'abord : avant chaque nouveau lancement d'une mission, on prédit ce que fera le programme (une carte,
  // verrouillée au toucher) ; le robot roule ensuite, et le verdict est comparé à la prédiction.
  A.lancer = () => {
    if (!A.ex || A.ex.fini) {
      const m = A.defMission();
      if (m.predire) { A.demanderPrediction(); return; }
      if (!A.preparer()) return;
    }
    A.animer();
  };
  A.oublierPrediction = () => { if (A.attente) { const f = A.attente; A.attente = null; f('interrompu'); } prediction.replaceChildren(); };
  A.demanderPrediction = () => {
    const m = A.defMission();
    if (!departs(lireEspace(A.ws)).length) { A.preparer(); return; }
    if (prediction.querySelector('.hyp-carte:not([disabled])')) { livre.dire('🔮 Choisis d\'abord ta prédiction, juste au-dessus du terrain.', 'attention'); return; }
    A.oublierPrediction();
    const h = hypothese({ livre, id: `predire-${m.id}`, compact: true, memoire: false, question: `🔮 <b>Avant de lancer</b> : ${m.predire.question}`,
      choix: m.predire.choix, motResultat: 'Ce que fait ton programme',
      reveler: () => new Promise((ok) => { A.attente = ok; if (A.preparer()) A.animer(); else A.oublierPrediction(); }),
      reponse: (pari, r) => r,
      comparer: (pari, vrai, { defaut }) => (vrai === 'interrompu' ? 'Le programme a été arrêté avant la fin : on n\'a pas pu vérifier ta prédiction.' : `${defaut.replace(/ Une surprise[^.]*\./, '')}${vrai === pari ? '' : ' 💡 Une surprise : relis ton programme bloc par bloc, comme le robot, pour trouver où il ne fait pas ce que tu pensais.'}`) });
    prediction.replaceChildren(h.el);
    A.prediction = h;
  };
  A.animer = () => {
    let avant = performance.now(), reste = 0;
    const image = (t) => {
      reste += Math.min(0.1, (t - avant) / 1000) * A.vitesse; avant = t;
      let fini = false;
      while (reste >= R.DT && !fini) { reste -= R.DT; fini = A.unPas(); }
      A.dessiner(); allumer(A.ws, A.ex && !A.ex.fini ? A.ex.bloc : null);
      if (fini) { A.arreterAnim(); return; }
      A.raf = requestAnimationFrame(image);
    };
    A.raf = requestAnimationFrame(image); majBoutons();
  };
  /** Un pas ; renvoie true quand c'est fini (verdict rendu) */
  A.unPas = () => {
    const ex = A.ex, m = A.defMission();
    ex.pas();
    const v = m.juger(ex);
    if (v || ex.fini) { A.rendre(v || (ex.raison === 'temps' ? { ok: false, texte: 'Le temps de la mission est écoulé.' } : null)); ex.fini = true; return true; }
    return false;
  };
  A.rendre = (v) => {
    const ex = A.ex;
    if (A.attente) { const f = A.attente; A.attente = null; f(A.defMission().predire.resultat(ex)); }
    if (!v) { verdict.textContent = `Programme fini en ${fixe(ex.robot.temps, 1)} s.`; verdict.className = 'at-verdict'; livre.signaler('fini', {}); return; }
    verdict.innerHTML = `${v.ok ? '🎉 <b>Mission réussie !</b>' : '🔧 <b>Pas encore.</b>'} ${v.texte}`;
    verdict.className = `at-verdict ${v.ok ? 'bon' : 'rate'}`;
    if (v.ok) { livre.reussir(A.id); livre.signaler('reussi', { id: A.id }); } else livre.signaler('rate', { id: A.id });
  };
  A.toutDeSuite = () => { A.arreterAnim(); if (!A.ex || A.ex.fini) A.preparer(); if (!A.ex) return; while (!A.unPas()) { /* jusqu'au verdict */ } A.dessiner(); allumer(A.ws, null); majBoutons(); };
  A.pause = () => { A.arreterAnim(); };
  A.arreterAnim = () => { cancelAnimationFrame(A.raf); A.raf = null; majBoutons(); };
  A.recommencer = () => { A.arreterAnim(); A.oublierPrediction(); A.ex = null; allumer(A.ws, null); verdict.textContent = ''; verdict.className = 'at-verdict'; A.dessiner(); };
  // un exemple ne remplace aucun projet (💾 Mes projets) : il en devient un si on le change
  A.exemple = () => { if (livre.projets) livre.projets.exemple(`${mission(A.id).titre}`); A.charger(mission(A.id).exemple()); A.garder(); A.recommencer(); };
  function majBoutons() { btnLancer.textContent = A.raf ? '⏸ Pause' : '▶ Lancer'; }

  // --- Mon monde : l'éditeur ---
  A.mondeLibre = livre.lire('monde-libre', null) || JSON.parse(JSON.stringify(MONDE_LIBRE));
  A.departLibre = livre.lire('depart-libre', null) || { ...DEPART_LIBRE };
  A.choisirOutil = (k) => {
    A.outil = A.outil === k ? null : k;
    for (const b of outils.querySelectorAll('[data-outil]')) b.classList.toggle('actif', b.dataset.outil === A.outil);
    if (A.t) A.t.svg.classList.toggle('editable', !!A.outil);
  };
  A.garderMonde = () => { livre.garder('monde-libre', A.mondeLibre); livre.garder('depart-libre', A.departLibre); };
  A.effacerMonde = () => { A.mondeLibre = { largeur: MONDE_LIBRE.largeur, hauteur: MONDE_LIBRE.hauteur }; A.garderMonde(); A.recommencer(); };
  A.toucher = ([x, y], phase) => {
    if (A.id !== 'libre' || !A.outil) return;
    const M = A.mondeLibre, k = A.outil;
    x = Math.round(Math.max(0, Math.min(M.largeur, x))); y = Math.round(Math.max(0, Math.min(M.hauteur, y)));
    if (A.ex) { A.arreterAnim(); A.ex = null; }
    if (k === 'mur' || k === 'ruban') {
      if (phase === 'debut') A.trait = [[x, y]];
      else if (A.trait && phase === 'bouge') { if (k === 'ruban') { const d = A.trait[A.trait.length - 1]; if (Math.hypot(x - d[0], y - d[1]) > 6) A.trait.push([x, y]); } else A.trait[1] = [x, y]; }
      else if (A.trait && phase === 'fin') {
        if (k === 'ruban' && A.trait.length < 2) A.trait.push([x, y]);
        if (k === 'mur') { const [a] = A.trait; if (Math.hypot(x - a[0], y - a[1]) > 4) (M.murs = M.murs || []).push([a[0], a[1], x, y]); }
        else if (A.trait.length >= 2) (M.rubans = M.rubans || []).push(A.trait);
        A.trait = null; A.garderMonde();
      }
      A.dessiner();
      if (A.trait && A.trait.length >= 2) A.t.svg.append(dessinTrait(A.t, A.trait, k));
      return;
    }
    if (phase !== 'debut') return;
    if (k === 'lampe') (M.lumieres = M.lumieres || []).push({ x, y });
    if (k === 'boite') (M.obstacles = M.obstacles || []).push({ x, y, r: 12 });
    if (k === 'drapeau') (M.zones = M.zones || []).push({ x, y, r: 12, icone: '🚩' });
    if (k === 'robot') { A.departLibre.x = x; A.departLibre.y = y; }
    if (k === 'tourner') A.departLibre.cap = (A.departLibre.cap || 0) - TOURNER;
    if (k === 'gomme') gommer(M, x, y);
    A.garderMonde(); A.dessiner();
  };
  return A;
}

function dessinTrait(t, pts, k) {
  const NS = 'http://www.w3.org/2000/svg';
  const p = document.createElementNS(NS, 'polyline');
  p.setAttribute('points', pts.map(([x, y]) => `${x},${t.Y(y)}`).join(' '));
  p.setAttribute('class', k === 'mur' ? 'mur-rob' : 'ruban-rob');
  if (k === 'ruban') p.setAttribute('stroke-width', R.RUBAN);
  p.setAttribute('fill', 'none');
  return p;
}
/** Enlève ce qui est le plus près du doigt (à moins de 12 cm) */
function gommer(M, x, y) {
  let mieux = null;
  const essayer = (liste, i, d) => { if (d < 12 && (!mieux || d < mieux.d)) mieux = { liste, i, d }; };
  (M.murs || []).forEach((m, i) => essayer(M.murs, i, R.distSegment(x, y, ...m)));
  (M.rubans || []).forEach((rb, i) => essayer(M.rubans, i, Math.min(...rb.slice(1).map((p, k) => R.distSegment(x, y, ...rb[k], ...p)))));
  for (const nom of ['lumieres', 'obstacles', 'zones']) (M[nom] || []).forEach((o, i) => essayer(M[nom], i, Math.hypot(o.x - x, o.y - y) - (o.r || 0)));
  if (mieux) mieux.liste.splice(mieux.i, 1);
}

const TEXTE_MISSION = (id, intro, astuce) => ({
  chapitre: id === 'libre' ? 'Mon monde' : 'Missions',
  titre: id === 'libre' ? 'Mon monde à moi' : `${mission(id).icone} ${mission(id).titre}`,
  texte: `${intro}${astuce ? `<div class="encadre-rob">${astuce}</div>` : ''}${id === 'libre' ? '' : '<button class="montre" data-action="exemple">Montre-moi</button>'}
<div data-quand="reussi" class="cache"><p>🎉 Bravo ! Passe à la mission suivante (▶ Suivant).</p></div>`,
  entree: (A) => A.choisir(id),
  actions: { exemple: (A) => A.exemple() },
});

export default {
  titre: 'L\'atelier du robot',
  sousTitre: 'programme le petit robot avec des blocs',
  appliLarge: true, // la réserve de blocs reste lisible à 1024 px (commun/reserve-blocs.js)
  // Sur téléphone (commun/telephone.js) : un panneau à la fois ; la réserve est dans le tiroir « ➕ Blocs »
  telephonePanneaux: [
    { nom: '🧩 Programme', el: '.ab-blocs' },
    { nom: '🤖 Robot', el: '.ab-plateau, .ab-commandes' },
  ],
  flechesPourAppli: true,
  // 💾 Mes projets (commun/projets.js) : un projet = les programmes de chaque mission + « Mon monde » dessiné
  projets: { atelier: 'robots-atelier', titre: '🤖 L\'atelier du robot', icone: '🤖', cles: /^(prog-.+|monde-libre|depart-libre)$/ },
  monter,
  pages: [
    {
      chapitre: 'Comment', titre: 'Ton robot, tes blocs',
      texte: `<p>À droite, le petit robot vu de dessus, et à gauche, la <b>réserve</b> de blocs.</p>
<ul><li>👆 <b>Touche</b> un bloc de la réserve : il se pose tout seul sous le dernier bloc.</li>
<li>Touche un <b>menu ▾</b> pour changer ce que fait le bloc (vite ou lentement, à gauche ou à droite…).</li>
<li>Pour enlever un bloc, glisse-le vers la poubelle 🗑 ou vers la réserve.</li>
<li><b>＋</b> et <b>−</b> : agrandir ou rapetisser les blocs.</li>
<li>🔮 Avant chaque lancement, tu <b>prédis</b> ce que va faire ton programme. Si le robot te surprend, relis tes blocs : c'est comme ça qu'on trouve ses erreurs.</li></ul>
<p>Le plus important : un bloc moteur dit seulement « mets les roues comme ça ». Le robot roule <b>pendant</b> le bloc « ⏳ attendre ». Sans attendre, le programme finit tout de suite… et les moteurs s'arrêtent !</p>
<p>Première mission : <b>arrêter le robot dans le cercle du drapeau</b>, qui est à 150 cm du robot. En allant <b>vite</b>, le robot fait ${R.VITESSES.rapide} cm par seconde. </p>
<div data-hypothese="secondes"></div>
<button class="montre" data-action="exemple">Montre-moi</button>
<div data-quand="reussi" class="cache"><p>🎉 Bravo ! Mission réussie.</p></div>`,
      entree: (A) => {
        A.choisir('drapeau');
        A.hSecondes = placerHypothese(A.livre, { id: 'secondes', question: 'Combien de secondes faut-il attendre (en allant vite) ?',
          nombre: { min: 0, max: 10, pas: 0.5, depart: 2, unite: 's' }, tolerance: 0.5,
          pourquoi: [
            { v: 'diviser', t: `150 cm, à ${R.VITESSES.rapide} cm par seconde : je divise`, juste: true },
            { v: 'essayer', t: 'J\'essaierai plusieurs durées', retour: 'Essayer marche aussi… mais un calcul trouve la bonne durée du premier coup : le robot fait le même chemin chaque seconde.' },
          ],
          reponse: 150 / R.VITESSES.rapide, expliquer: () => `150 ÷ ${R.VITESSES.rapide} = <b>${150 / R.VITESSES.rapide} secondes</b>. Mets cette durée dans le bloc « ⏳ attendre ».` });
      },
      actions: { exemple: (A) => { if (A.hSecondes && A.hSecondes.etat === 'question') A.hSecondes.montrer(); A.exemple(); } },
    },
    TEXTE_MISSION('carre', `<p>Fais faire au robot un grand carré, et ramène-le à la maison 🏠.</p>
<p>Un carré, c'est 4 fois : un côté tout droit, puis un quart de tour. Le bloc <b>répéter 4 fois</b> t'évite d'écrire 4 fois la même chose.</p>`,
    `Pour tourner : « tourner à gauche sur place », puis « attendre 1 seconde » = un quart de tour (les roues sont réglées pour ça, à environ ${fixe(TOUR_PLACE, 1)} cm par seconde chacune).`),
    TEXTE_MISSION('mur', `<p>Le robot doit s'arrêter <b>entre 5 et 15 cm</b> du mur, sans le toucher. Mais on ne te dit pas où est le mur !</p>
<p>Il faut donc <b>écouter</b> avec l'ultrason. Le bloc « ⏳ attendre jusqu'à ce que… » regarde le capteur sans arrêt.</p>`,
    'Relis le livre <a href="livre.html?l=robots/ultrason">Voir avec des échos</a> si tu as oublié comment marche l\'ultrason.'),
    TEXTE_MISSION('boite', `<p>Une boîte est sur le chemin du drapeau. Le robot ne la voit pas : il n'a que son <b>pare-chocs</b>.</p>
<p>L'idée : avancer… et <b>si</b> le pare-chocs est touché, faire une manœuvre pour passer à côté. Il faut le vérifier sans arrêt : mets ton « si » dans un « répéter pour toujours ».</p>`, ''),
    TEXTE_MISSION('ligne', `<p>Fais un tour complet de la piste en suivant le ruban noir, avec les deux capteurs de ligne.</p>
<p>Souviens-toi des quatre cas du livre <a href="livre.html?l=robots/suiveur-ligne">Voir une ligne noire</a> : noir à gauche → tourner à gauche ; noir à droite → tourner à droite ; sinon tout droit.</p>`,
    'Le bloc « roue gauche … roue droite … » permet de faire un virage serré : une roue en avant, l\'autre en arrière.'),
    TEXTE_MISSION('lumiere', `<p>Amène le robot près de la lampe. Il a deux yeux de lumière.</p>
<p>Si la lumière est plus forte à gauche, il faut que la roue droite aille plus vite (pour tourner à gauche), et l'inverse. C'est le Fonceur du livre <a href="livre.html?l=robots/vehicules">des petits véhicules</a>… mais en blocs !</p>`, ''),
    TEXTE_MISSION('libre', `<p>À toi de construire ! Choisis un outil au-dessus du terrain, puis touche (ou glisse) sur le terrain :</p>
<ul><li>🧱 mur : glisse du début à la fin ; ⚫ ruban : dessine le chemin en glissant ;</li><li>💡 lampe, 📦 boîte, 🚩 drapeau : touche où tu veux ;</li><li>🤖 départ : où le robot commence ; ↻ : le tourner ; 🧽 gomme : touche ce que tu veux enlever.</li></ul>
<p>Puis écris un programme et regarde ce que fait ton robot. Ton monde et ton programme restent gardés sur cet appareil.</p>`, ''),
  ],
};
