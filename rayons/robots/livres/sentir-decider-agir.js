// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Sentir, décider, agir » : la boucle de tout robot. Le thermostat, le mot « robot », robot ou pas robot ?,
// la boucle pas à pas, l'ordre des règles, et pourquoi il faut sentir SANS ARRÊT (boucle fermée).
import { el, nombre } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';

const BOUCLE = mot('boucle', 'Quelque chose qui recommence sans arrêt : sentir, décider, agir, sentir, décider, agir…');
// ---------- Le thermostat (un modèle de pièce très simple : réglages, pas des mesures) ----------
export const PIECE = { dehors: 8, depart: 15, consigne: 20, chauffe: 0.5, fuite: 0.03 }; // °C, °C par minute, part perdue par minute
/** Une minute de plus dans la pièce : le radiateur réchauffe, la chaleur fuit vers dehors */
export const CYCLE_THERMO = 2; // minutes entre deux regards du thermostat
export const minute = (T, allume) => T + (allume ? PIECE.chauffe : 0) - PIECE.fuite * (T - PIECE.dehors);

function thermostat(app, livre) {
  app.vider(); app.titre('Le thermostat : le plus petit robot de la maison');
  const etat = { T: PIECE.depart, consigne: PIECE.consigne, minutes: 0, allume: false };
  const ecran = el('div', { class: 'thermo-rob' });
  const journal = el('div', { class: 'journal-rob' });
  const choix = el('select', { 'aria-label': 'Température voulue', onchange: () => { etat.consigne = Number(choix.value); dessiner(); } }, ...[16, 18, 20, 22].map((v) => el('option', { value: v, selected: v === etat.consigne ? '' : null }, `${v} °C`)));
  function cycle() {
    const sent = etat.T;                              // SENTIR
    const decide = sent < etat.consigne;              // DÉCIDER
    etat.allume = decide;                             // AGIR
    for (let k = 0; k < CYCLE_THERMO; k++) etat.T = minute(etat.T, etat.allume);
    etat.minutes += CYCLE_THERMO;
    journal.prepend(el('div', {}, `👁️ ${fixe(sent, 1)} °C → 🧠 ${decide ? `moins de ${etat.consigne} : j'allume` : `${etat.consigne} ou plus : j'éteins`} → 🔥 ${decide ? 'radiateur allumé' : 'radiateur éteint'}`));
    dessiner();
    if (etat.minutes >= 60) livre.signaler('heure', {});
  }
  function dessiner() {
    ecran.replaceChildren(el('div', { class: 'capteur-rob' }, '🌡️ dans la pièce', el('b', {}, `${fixe(etat.T, 1)} °C`)),
      el('div', { class: `capteur-rob${etat.allume ? ' allume' : ''}` }, '🔥 radiateur', el('b', {}, etat.allume ? 'allumé' : 'éteint')),
      el('div', { class: 'capteur-rob' }, '⏱️ temps', el('b', {}, `${etat.minutes} min`)));
  }
  app.corps.append(el('label', { class: 'reglage-rob' }, 'Je veux ', choix), ecran,
    el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: cycle }, `⏭ ${CYCLE_THERMO} minutes de plus`), el('button', { onclick: () => { for (let k = 0; k < 60 / CYCLE_THERMO; k++) cycle(); } }, '⏩ une heure')), journal);
  dessiner();
  app.thermo = { heure: () => { for (let k = 0; k < 60 / CYCLE_THERMO; k++) cycle(); }, etat };
}

// ---------- Robot ou pas robot ? ----------
const MACHINES = [
  { nom: '🎶 une boîte à musique', sent: false, decide: false, agit: true, mot: 'Elle agit (elle joue), mais toujours pareil : elle ne sent rien et ne décide rien. C\'est un <b>automate</b>.' },
  { nom: '🚗 une voiture télécommandée', sent: false, decide: false, agit: true, mot: 'Elle agit, mais c\'est TOI qui sens et qui décides. Elle est <b>télécommandée</b>.' },
  { nom: '🌡️ un thermostat', sent: true, decide: true, agit: true, mot: 'Il sent, décide et agit tout seul : un tout petit robot (même s\'il ne bouge pas).' },
  { nom: '🚪 une porte automatique de magasin', sent: true, decide: true, agit: true, mot: 'Elle sent qu\'on arrive, décide de s\'ouvrir, et agit avec un moteur : la boucle complète !' },
  { nom: '🧹 un robot aspirateur', sent: true, decide: true, agit: true, mot: 'Pare-chocs, capteurs de vide, roues : il sent, décide et agit sans arrêt.' },
  { nom: '🍞 un grille-pain', sent: false, decide: false, agit: true, mot: 'Une minuterie : il chauffe le temps réglé, sans regarder si le pain est grillé. (Certains modèles ont un capteur… ils deviennent un peu robots !)' },
];
function robotOuPas(app, livre) {
  app.vider(); app.titre('Robot ou pas robot ?');
  let k = 0, bons = 0;
  const zone = el('div', { class: 'corps-rob' });
  function poser() {
    if (k >= MACHINES.length) {
      zone.replaceChildren(el('div', { class: `carte-appli ${bons === MACHINES.length ? 'bon' : ''}` }, `${bons} sur ${MACHINES.length}. Un robot, c'est la boucle complète : sentir, décider, agir, tout seul.`), el('button', { onclick: () => { k = 0; bons = 0; poser(); } }, '↻ Rejouer'));
      if (bons === MACHINES.length) livre.reussir('robot-ou-pas');
      livre.signaler('tri-fini', { bons });
      return;
    }
    const m = MACHINES[k], robot = m.sent && m.decide && m.agit;
    const reponse = el('div');
    const repondre = (v) => {
      for (const b of boutons) b.disabled = true;
      if (v === robot) bons++;
      reponse.replaceChildren(el('div', { class: `carte-appli ${v === robot ? 'bon' : ''}` }, el('div', { class: 'cases-sda' }, `👁️ sent : ${m.sent ? 'oui' : 'non'} · 🧠 décide : ${m.decide ? 'oui' : 'non'} · 💪 agit : ${m.agit ? 'oui' : 'non'}`), el('span', { html: m.mot })),
        el('button', { class: 'principal suivant-rob', onclick: () => { k++; poser(); } }, 'Suivant ▶'));
    };
    const boutons = [el('button', { 'data-v': 'oui', onclick: () => repondre(true) }, '🤖 C\'est un robot'), el('button', { 'data-v': 'non', onclick: () => repondre(false) }, '⚙️ Pas vraiment')];
    zone.replaceChildren(el('div', { class: 'q-rob' }, el('b', {}, `${k + 1}. `), m.nom), el('div', { class: 'rangee' }, ...boutons), reponse);
    app.repondre = () => repondre(robot);
  }
  app.corps.append(zone);
  poser();
}

// ---------- La boucle, pas à pas ----------
const CYCLE = 0.25; // s : un tour de boucle dans cette page (ralenti pour bien voir)
function pasAPas(app, livre) {
  app.vider(); app.titre('Un tour de boucle à la fois');
  let manoeuvre = 0, sens = 1;
  const trace = el('div', { class: 'boucle-sda' });
  const cerveau = (c) => {
    let regle, ordre;
    if (manoeuvre > 0) { manoeuvre -= 1; regle = 'je suis en train de me dégager'; ordre = { vg: -12 * sens, vd: 12 * sens }; }
    else if (c.choc) { manoeuvre = 4; sens = c.choc === 'gauche' ? -1 : 1; regle = `pare-chocs touché à ${c.choc} → je vais tourner vers la ${c.choc === 'gauche' ? 'droite' : 'gauche'}`; ordre = { vg: -12 * sens, vd: 12 * sens }; }
    else { regle = 'rien ne touche → tout droit'; ordre = { vg: 20, vd: 20 }; }
    trace.replaceChildren(el('div', { class: 'etape-sda sentir' }, el('b', {}, '👁️ SENTIR'), ` pare-chocs : ${c.choc ? `touché à ${c.choc}` : 'rien'}`),
      el('div', { class: 'etape-sda decider' }, el('b', {}, '🧠 DÉCIDER'), ` ${regle}`),
      el('div', { class: 'etape-sda agir' }, el('b', {}, '💪 AGIR'), ` roue gauche ${nombre(ordre.vg, 0)}, roue droite ${nombre(ordre.vd, 0)} cm/s`));
    return ordre;
  };
  const L = creerLabo(app, { monde: { largeur: 200, hauteur: 110, obstacles: [{ x: 120, y: 55, r: 14 }] }, depart: { x: 40, y: 50, cap: 0, periode: CYCLE }, tableau: ['choc', 'temps'], duree: 30, cerveau });
  L.recommencerAnim = () => { const fin = L.robot.temps + CYCLE; while (L.robot.temps < fin - 1e-9) { R.reflechir(L.robot, L.monde, cerveau); R.pas(L.robot, L.monde); } L.t.dessiner(); L.majTableau(); livre.signaler('tour', {}); };
  app.corps.append(trace, el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => L.recommencerAnim() }, '⏭ Un tour de boucle')), L.el);
  app.labo = L;
  L.recommencerAnim();
}

// ---------- Sentir une fois, ou sentir tout le temps ----------
export const MUR_DEPART = 180, MUR_ARRIVEE = 120, MUR_VITESSE = 15; // le mur avance (un copain le pousse) : cm, cm, cm/s
function boucleFermee(app, livre) {
  app.vider(); app.titre('Et si le mur bouge ?');
  const etat = { mode: null };
  const resultat = el('div', { class: 'q-rob' }, 'Choisis un cerveau.');
  // le mur se rapproche pendant les 4 premières secondes
  const murA = (t) => Math.max(MUR_ARRIVEE, MUR_DEPART - MUR_VITESSE * t);
  const L = creerLabo(app, { monde: { largeur: 220, hauteur: 100, murs: [[MUR_DEPART, 10, MUR_DEPART, 90]] }, depart: { x: 20, y: 50, cap: 0, periode: 0.1 }, voir: { cone: true }, tableau: ['ultrason', 'temps'], duree: 12,
    cerveau: () => ({ vg: 0, vd: 0 }),
    fin: (r) => { const d = murA(r.temps) - r.x - R.RAYON; resultat.innerHTML = r.cogne ? '💥 <b>Boum !</b> Le robot a foncé dans le mur.' : `✔️ Arrêté à ${fixe(d, 0)} cm du mur.`; livre.signaler(etat.mode, { cogne: r.cogne }); } });
  const distance0 = MUR_DEPART - 20 - R.RAYON; // ce que l'ultrason mesure au départ
  const cerveaux = {
    // mesure UNE fois au départ, calcule le temps pour s'arrêter à 15 cm, puis fonce les yeux fermés
    une: () => { const t = (distance0 - 15) / 20; return (c, r) => { const x = murA(r.temps); L.monde.murs[0] = [x, 10, x, 90]; return r.temps < t ? { vg: 20, vd: 20 } : { vg: 0, vd: 0 }; }; },
    // écoute tout le temps
    toujours: () => (c, r) => { const x = murA(r.temps); L.monde.murs[0] = [x, 10, x, 90]; return c.ultrason.distance !== null && c.ultrason.distance < 15 ? { vg: 0, vd: 0 } : { vg: 20, vd: 20 }; },
  };
  const lancer = (mode) => { etat.mode = mode; L.cerveau = cerveaux[mode](); L.recommencer(); L.monde.murs[0] = [MUR_DEPART, 10, MUR_DEPART, 90]; L.t.dessiner(); L.lancer(); };
  app.corps.append(el('div', { class: 'rangee' }, el('button', { 'data-mode': 'une', onclick: () => lancer('une') }, '🙈 Mesurer une fois, puis foncer'), el('button', { 'data-mode': 'toujours', onclick: () => lancer('toujours') }, '👂 Écouter tout le temps')), L.el, resultat);
  L.commandes.classList.add('cache'); // on lance avec les deux boutons du haut
  app.labo = L; app.lancer = lancer;
}

export default {
  titre: 'Sentir, décider, agir',
  sousTitre: 'la boucle qui fait d\'une machine un robot',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'La boucle', titre: 'Trois mots pour tous les robots',
      texte: `<p>Tous les robots, du plus petit au plus grand, font la même chose, encore et encore :</p>
<ol><li>👁️ <b>sentir</b> : lire leurs capteurs ;</li><li>🧠 <b>décider</b> : choisir quoi faire, avec des règles ;</li><li>💪 <b>agir</b> : commander leurs moteurs (leurs « muscles »).</li></ol>
<p>Puis ils recommencent : c'est une ${BOUCLE}.</p>
<p>Le plus simple des robots est peut-être dans ta maison : le <b>thermostat</b>. Il sent la température et allume ou éteint le chauffage pour rester près de la température voulue ${src('thermostat')}.</p>
<p>👉 À droite, fais avancer le temps. Lis chaque ligne : 👁️ → 🧠 → 🔥.</p>
<button class="montre" data-action="heure">Montre-moi</button>
<div data-quand="heure" class="cache"><p>La température monte jusqu'à la consigne, puis le thermostat allume, éteint, allume… Elle reste tout près de ce que tu as demandé. Personne n'a touché à rien : la boucle fait tout.</p></div>
<div class="encadre-rob modele">La pièce du simulateur est un <a href="livre.html?l=science/modeles">modèle</a> très simple (le radiateur réchauffe toujours pareil, la chaleur s'en va dehors un peu à chaque minute). Les nombres sont des réglages, pas des mesures.</div>`,
      entree: (app, livre) => thermostat(app, livre),
      actions: { heure: (app) => app.thermo.heure() },
    },
    {
      chapitre: 'La boucle', titre: 'D\'où vient le mot « robot » ?',
      texte: `<p>Le mot « robot » vient d'une pièce de théâtre tchèque, <i>R.U.R.</i> de Karel Čapek, publiée en 1920 ${src('robotMot')}. En tchèque, <i>robota</i> veut dire « corvée », « travail pénible » ${src('robota')}.</p>
<p>Aujourd'hui, on appelle « robot » une machine qui fait toute seule la boucle <b>sentir → décider → agir</b>. Une machine qui agit sans sentir, ou qu'on commande à distance, n'est pas vraiment un robot.</p>
<p>👉 À droite : robot ou pas robot ? Pour chaque machine, demande-toi : sent-elle ? décide-t-elle ? agit-elle ?</p>
<button class="montre" data-action="repondre">Montre-moi</button>`,
      entree: (app, livre) => robotOuPas(app, livre),
      actions: { repondre: (app) => app.repondre() },
    },
    {
      chapitre: 'Pas à pas', titre: 'Un tour de boucle à la fois',
      texte: `<p>Un robot fait sa boucle très vite : des dizaines, des centaines de fois par seconde. Ici, on la ralentit : un tour de boucle à chaque fois que tu appuies.</p>
<p>Regarde les trois lignes au-dessus du terrain changer : <b>SENTIR</b> (ce que dit le pare-chocs), <b>DÉCIDER</b> (la règle choisie), <b>AGIR</b> (les vitesses des roues).</p>
<p>Le robot n'a qu'un pare-chocs. Il ne « voit » pas la boîte : il ne la découvre qu'en la touchant.</p>
<button class="montre" data-action="lancer">Montre-moi</button>`,
      entree: (app, livre) => pasAPas(app, livre),
      actions: { lancer: (app) => app.labo.lancer() },
    },
    {
      chapitre: 'Pas à pas', titre: 'L\'ordre des règles compte',
      texte: `<p>Le cerveau du robot de la page d'avant, ce sont trois règles, lues <b>dans l'ordre</b>. La première qui marche gagne :</p>
<ol><li>si je suis en train de me dégager, je continue ;</li><li>sinon, si le pare-chocs est touché, je commence à me dégager ;</li><li>sinon, tout droit.</li></ol>
<p>🤔 Et si on mettait « tout droit » en <b>premier</b> ? La règle « tout droit » marche toujours… donc les autres ne seraient <b>jamais</b> lues ! Le robot pousserait le mur pour toujours.</p>
<p>C'est un piège classique quand on programme : vérifier les cas <b>spéciaux</b> d'abord, le cas « normal » à la fin. Tu le retrouveras dans les blocs « si… sinon » de <a href="livre.html?l=robots/atelier-robot">l'atelier du robot</a>.</p>`,
      entree: (app, livre) => pasAPas(app, livre),
    },
    {
      chapitre: 'Toujours', titre: 'Sentir une fois ne suffit pas',
      texte: `<p>Deux cerveaux pour s'arrêter avant un mur :</p>
<ul><li>🙈 le premier <b>mesure une fois</b> au départ, calcule combien de temps rouler, puis fonce les yeux fermés ;</li><li>👂 le deuxième <b>écoute tout le temps</b> et s'arrête quand le mur est à moins de 15 cm.</li></ul>
<p>Mais attention : pendant que le robot roule, un copain <b>pousse le mur</b> vers lui !</p>
<p>🤔 Lequel va se cogner ?</p>
<button class="montre" data-action="les-deux">Montre-moi</button>
<div data-quand="une" class="cache"><p>🙈 Celui qui ne sent qu'une fois ne sait pas que le mur a bougé : son calcul était juste… pour un monde qui ne bouge pas.</p></div>
<div data-quand="toujours" class="cache"><p>👂 Celui qui sent tout le temps s'adapte : c'est tout l'intérêt de la boucle. Les ingénieurs disent « boucle fermée » : ce que fait le robot change ce qu'il sent, et ce qu'il sent change ce qu'il fait.</p></div>`,
      entree: (app, livre) => boucleFermee(app, livre),
      actions: { 'les-deux': (app) => { app.lancer('une'); app.labo.toutDeSuite(); app.lancer('toujours'); } },
    },
    {
      chapitre: 'Toujours', titre: 'À toi de faire un cerveau',
      texte: `<p>Tu connais maintenant le secret de tous les robots : <b>sentir, décider, agir… et recommencer</b>.</p>
<ul><li>les sens : <a href="livre.html?l=robots/capteurs">Les sens des robots</a> ;</li><li>des cerveaux de deux fils : <a href="livre.html?l=robots/vehicules">Les petits véhicules</a> ;</li><li>les muscles : <a href="livre.html?l=robots/moteur">Comment tourne un moteur</a>.</li></ul>
<p>Et pour écrire ton propre cerveau de robot : <a href="livre.html?l=robots/atelier-robot">l'atelier du robot</a>.</p>
${photo('roomba', 'Un robot aspirateur fait la boucle sentir-décider-agir des milliers de fois pendant qu\'il nettoie.', { petite: true })}`,
      entree: (app, livre) => robotOuPas(app, livre),
    },
  ],
};
