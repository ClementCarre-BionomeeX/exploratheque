// SPDX-License-Identifier: LGPL-3.0-or-later
// Quand une baleine tombe : la frise des habitants d'une carcasse, des premiers jours au siècle.
// Durées : les plus longues observées pour chaque étape (Wikipédia « Whale fall »), mises bout à bout.
import { el } from '../../../commun/outils.js';
import { F, nb } from '../abysses/abysses-calculs.js';
import { carteEspece, photoLivre, photoEspece, sources, vig, vigRangee } from '../abysses/abysses-ui.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';
import { placerHypothese } from '../../../commun/hypothese.js';

const AN = 365.25;
/** Les étapes, mises bout à bout avec leurs durées maximales (en jours) */
export function etapes() {
  const d1 = F('baleine_etape1_max') * AN, d2 = F('baleine_etape2_max') * AN, d3 = F('baleine_etape3_max') * AN;
  return [
    { n: 1, nom: 'Les charognards', debut: 0, fin: d1, couleur: '#b5452f', qui: ['myxines', 'requins dormeurs', 'petits crustacés (amphipodes)'] },
    { n: 2, nom: 'Les opportunistes', debut: d1, fin: d1 + d2, couleur: '#c08a2a', qui: ['vers mangeurs d\'os (Osedax)', 'vers et crustacés dans la vase'] },
    { n: 3, nom: 'Les bactéries du soufre', debut: d1 + d2, fin: d1 + d2 + d3, couleur: '#4a8a5a', qui: ['tapis de bactéries', 'moules, palourdes, patelles, escargots'] },
    { n: 4, nom: 'Le récif', debut: d1 + d2 + d3, fin: Infinity, couleur: '#4a6a9a', qui: ['animaux qui filtrent l\'eau, accrochés aux os'] },
  ];
}
export const etapeA = (t) => etapes().find((e) => t < e.fin);
export const T_MAX = 150 * AN; // la frise va jusqu'à 150 ans
/** Jours pour que les charognards mangent une masse m (kg) à v kg par jour */
export const joursPourManger = (m, v) => m / v;

// frise logarithmique : 1 jour → 150 ans
const posDe = (t) => Math.log10(Math.max(1, t)) / Math.log10(T_MAX);
const tDe = (p) => Math.pow(10, p * Math.log10(T_MAX));

function texteDuree(t) {
  if (t < 60) return `${nb(t)} jour${t >= 2 ? 's' : ''}`;
  if (t < 2 * AN) return `${nb(t / 30.44)} mois`;
  return `${nb(t / AN)} ans`;
}

function scene(t) {
  const e = etapeA(t);
  const chair = e.n === 1 ? 1 - t / e.fin : 0;
  const mats = e.n === 3 ? 1 : 0;
  let s = `<svg viewBox="0 0 600 300" role="img" aria-label="Schéma d'une carcasse de baleine au fond">
    <rect width="600" height="300" fill="#04101e"/><rect y="250" width="600" height="50" fill="#3a2e22"/>
    <text x="8" y="292" fill="#fff8" font-size="12">schéma</text>`;
  // os
  for (let k = 0; k < 14; k++) s += `<path d="M${120 + k * 26} 232 q 6 -26 0 -40" stroke="#e8e0cc" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M90 236 L470 236" stroke="#e8e0cc" stroke-width="9" stroke-linecap="round"/><ellipse cx="80" cy="226" rx="38" ry="20" fill="#e8e0cc"/>`;
  if (chair > 0) s += `<path d="M40 230 C 80 150, 400 140, 520 210 L 560 180 L 560 250 L 520 235 C 400 260, 80 262, 40 230 Z" fill="#6a5a66" opacity="${0.15 + 0.85 * chair}"/>`;
  if (mats) s += `<path d="M95 238 L465 238" stroke="#f4f4f4" stroke-width="14" opacity=".55" stroke-linecap="round"/>`;
  const poisson = (x, y, c, l = 40) => `<path d="M${x} ${y} q ${l / 2} -${l / 5} ${l} 0 q -${l / 2} ${l / 5} -${l} 0 Z M${x + l} ${y} l ${l / 4} -${l / 6} v ${l / 3} Z" fill="${c}"/>`;
  if (e.n === 1) { s += poisson(150, 150, '#8a7a8a', 60) + poisson(380, 120, '#7a8a9a', 110) + poisson(300, 200, '#8a7a8a', 50); for (let k = 0; k < 12; k++) s += `<circle cx="${100 + k * 33}" cy="${215 + (k % 3) * 6}" r="3" fill="#ffd9a0"/>`; }
  if (e.n === 2) for (let k = 0; k < 18; k++) s += `<path d="M${110 + k * 20} 232 q 4 -12 0 -20" stroke="#ff6a8a" stroke-width="3" fill="none"/>`;
  if (e.n === 3) for (let k = 0; k < 10; k++) s += `<ellipse cx="${120 + k * 34}" cy="${246}" rx="9" ry="5" fill="#2a2a3a" stroke="#88a"/>`;
  if (e.n === 4) for (let k = 0; k < 9; k++) s += `<path d="M${130 + k * 38} 230 l -6 -26 m 6 26 l 6 -26 m -6 26 l 0 -30" stroke="#ffb0d0" stroke-width="2"/>`;
  s += `<text x="300" y="34" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">Étape ${e.n} : ${e.nom}</text></svg>`;
  return s;
}

function monter(zone, livre) {
  const etat = { t: 3 };
  const dessin = el('div', { class: 'aby-baleine' });
  const frise = el('div', { class: 'aby-frise' });
  const cur = el('input', { type: 'range', min: 0, max: 1000, value: Math.round(posDe(etat.t) * 1000), style: { width: '100%' }, oninput: () => poser(tDe(cur.value / 1000)) });
  const lecture = el('div', { class: 'aby-thermo' });
  const qui = el('div', { class: 'aby-baleine-qui' });
  const lu = zoneLecture('Touche une étape de la frise pour lire quand elle commence et quand elle finit.');
  const lire = commentLire('baleine-frise', 'la frise du temps', [
    'La frise se lit de <b>gauche à droite</b> : à gauche, le jour où la baleine touche le fond ; à droite, 150 ans plus tard.',
    'Les repères en dessous (1 jour, 1 mois, 1 an, 10 ans, 100 ans) ne sont <b>pas espacés régulièrement</b> : d\'un repère au suivant, le temps est à peu près <b>multiplié par 10</b> (1 mois, c\'est environ 30 jours). C\'est pour faire tenir dans la même frise une étape de quelques mois et une étape de 50 ans.',
    'Chaque bande de couleur est une <b>étape</b>, avec sa durée la plus longue observée. Touche-la pour lire ses dates.',
    'Le <b>trait rouge</b> est le moment choisi avec le curseur ; le dessin au-dessus montre la carcasse à ce moment-là.']);
  zone.append(el('div', { class: 'titre-appli' }, 'Une baleine au fond'), dessin, lecture, lire, cur, frise, lu, qui,
    el('p', { class: 'aby-note' }, 'Frise : chaque étape avec sa durée la plus longue observée, mises bout à bout. Souvent, ça va plus vite. L\'échelle du temps se resserre vers la droite (chaque trait = 10 fois plus long).'),
    sources('baleine_etape1_max', 'baleine_etape2_max', 'baleine_etape3_min', 'baleine_recif'));
  const E = etapes();
  for (const e of E) {
    const a = posDe(e.debut) * 100, b = Math.min(100, posDe(e.fin) * 100);
    const phrase = `Étape ${e.n}, <b>${e.nom}</b> : elle commence ${e.debut < 1 ? 'dès que la baleine touche le fond' : `environ ${texteDuree(e.debut)} après la chute`} et ${e.fin === Infinity ? 'on ne sait pas quand elle finit (la frise s\'arrête à 150 ans)' : `peut durer jusqu'à ${texteDuree(e.fin)} après la chute`}.`;
    frise.append(lisible(el('div', { class: 'etape', style: { left: `min(${a}%, calc(100% - 44px))`, width: `max(${b - a}%, 44px)`, top: `${(e.n % 2) * 26}px`, background: e.couleur }, title: e.nom }, el('b', {}, `${e.n}.`), el('span', { class: 'etape-nom' }, ` ${e.nom}`)), phrase, lu));
  }
  const marque = el('div', { class: 'curseur-frise' });
  frise.append(marque);
  for (const [t, txt] of [[1, '1 jour'], [30, '1 mois'], [AN, '1 an'], [10 * AN, '10 ans'], [100 * AN, '100 ans']]) {
    frise.append(el('div', { style: { position: 'absolute', left: `${posDe(t) * 100}%`, bottom: '-18px', fontSize: '.7em', transform: 'translateX(-50%)' } }, txt));
  }
  function poser(t) {
    etat.t = Math.max(1, Math.min(T_MAX, t));
    cur.value = Math.round(posDe(etat.t) * 1000);
    const e = etapeA(etat.t);
    dessin.innerHTML = scene(etat.t);
    marque.style.left = `${posDe(etat.t) * 100}%`;
    lecture.textContent = `⏱ ${texteDuree(etat.t)} après la chute`;
    qui.replaceChildren(el('div', { class: 'aby-chaine' }, el('span', {}, 'Qui est là ?'), ...e.qui.map((q) => el('b', {}, q))),
      ...(e.n === 2 ? [carteEspece('osedax', { faits: 2 })] : []),
      ...(e.n === 1 ? [el('div', { html: vigRangee('myxine', 'requin-dormeur', { id: 'hirondellea', nom: 'Un amphipode', note: "ici un amphipode des grandes fosses (Hirondellea gigas) : il en existe beaucoup d'espèces" }) })] : []),
      ...(e.n === 3 ? [el('div', { html: vigRangee('moules-profondes') })] : []));
    livre.signaler('temps', { t: etat.t, etape: e.n });
  }
  const app = { etat, poser, annees: (a) => poser(a * AN), effacer: () => poser(3) };
  poser(etat.t);
  return app;
}

const livreBaleine = {
  titre: 'Quand une baleine tombe',
  sousTitre: 'un festin qui dure un siècle',
  monter,
  // sur téléphone, si l'appli ne tient pas : la baleine et sa frise, puis qui vient la manger (commun/telephone.js)
  telephonePanneaux: [
    { nom: '🐋 La baleine', el: '.appli > :is(.aby-baleine, .aby-thermo, details.lire-graphique, input, .aby-frise, .lecture-valeur)' },
    { nom: '🦀 Qui est là ?', el: '.appli > :is(.aby-baleine-qui, .aby-note, details.aby-sources)' },
  ],
  telephonePanneauxSiBesoin: true,
  actions: { aller(app, livre, d) { app.annees(Number(d.ans)); } },
  pages: [
    {
      chapitre: 'La chute', titre: 'Un festin tombé du ciel',
      texte: () => `<p>Quand une baleine meurt, son corps peut couler jusqu'au fond, souvent à plus de ${nb(F('baleine_profondeur'))} m. Pour les animaux du fond, qui reçoivent d'habitude quelques miettes de <a href="livre.html?l=vivant/neige-marine">neige marine</a>, c'est un festin gigantesque !</p>
        <p>Les biologistes ont découvert que la carcasse nourrit des animaux pendant des <b>dizaines d'années</b>, en <b>quatre étapes</b>. Fais glisser le curseur du temps.</p>
        <p class="aby-note">Mot savant : on parle de <i>succession écologique</i> : des habitants différents se succèdent au même endroit.</p>`,
      entree(app, livre) { app.poser(3); livre.zoneTexte.append(photoLivre('chute-baleine', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Les étapes', titre: 'Étape 1 : les charognards',
      texte: () => `<p>D'abord arrivent les <b>charognards mobiles</b> : des myxines (des poissons sans mâchoire qui ressemblent à des anguilles), des requins dormeurs, et des nuées de petits crustacés. Ils mangent la chair : <b>${F('baleine_mange_min')} à ${F('baleine_mange_max')} kg par jour</b> !</p>
        <p>Cette étape dure de quelques mois jusqu'à <b>${String(F('baleine_etape1_max')).replace('.', ',')} an</b>.</p>
        <div data-hypothese="festin"></div>
        <div data-quand="hypothese-festin" class="cache"><p>Le calcul : ${nb(F('cachalot_femelle') * 1000)} ÷ ${F('baleine_mange_min')} = ${nb(joursPourManger(F('cachalot_femelle') * 1000, F('baleine_mange_min')))} jours, et ${nb(F('cachalot_femelle') * 1000)} ÷ ${F('baleine_mange_max')} = ${nb(joursPourManger(F('cachalot_femelle') * 1000, F('baleine_mange_max')))} jours : entre ${nb(joursPourManger(F('cachalot_femelle') * 1000, F('baleine_mange_max')) / 30.44)} et ${nb(joursPourManger(F('cachalot_femelle') * 1000, F('baleine_mange_min')) / 30.44)} mois environ (un peu moins, car les os ne sont pas mangés par eux). Ça colle avec la durée de l'étape 1 !</p></div>
        <button class="montre" data-action="aller" data-ans="0.3">Montre-moi après 4 mois</button>${vig('myxine', 'requin-dormeur', { id: 'hirondellea', nom: 'Un amphipode', note: "ici un amphipode des grandes fosses (Hirondellea gigas) : il en existe beaucoup d'espèces" })}`,
      entree(app, livre) {
        const kg = F('cachalot_femelle') * 1000;
        placerHypothese(livre, {
          id: 'festin', question: `Une femelle cachalot pèse environ ${F('cachalot_femelle')} tonnes. À ${F('baleine_mange_min')} kg par jour, combien de jours faut-il aux charognards pour tout manger ?`,
          rappel: [`${F('cachalot_femelle')} tonnes, c'est ${nb(kg)} kg (une tonne = ${nb(1000)} kg).`, `Les charognards mangent ${F('baleine_mange_min')} à ${F('baleine_mange_max')} kg par jour.`],
          nombre: { min: 10, max: 100000, echelle: 'log', depart: 1000, unite: 'jours', format: (v) => nb(Math.round(v)), reperes: [{ v: 30, t: 'un mois' }, { v: 365, t: 'un an' }, { v: 3650, t: '10 ans' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'division', t: `${nb(kg)} kg partagés en parts de ${F('baleine_mange_min')} kg : une division`, juste: true },
            { v: 'vite', t: 'Il y a beaucoup de charognards : quelques jours suffisent', retour: `Ils sont nombreux, mais tous ensemble ils ne mangent que ${F('baleine_mange_min')} à ${F('baleine_mange_max')} kg par jour : il leur faut des mois.` },
          ],
          reponse: joursPourManger(kg, F('baleine_mange_min')),
          expliquer: () => `${nb(kg)} ÷ ${F('baleine_mange_min')} = <b>${nb(joursPourManger(kg, F('baleine_mange_min')))} jours</b>, à peu près un an.`,
        });
      },
    },
    {
      chapitre: 'Les étapes', titre: 'Étape 2 : les opportunistes',
      texte: () => `${vig('baleine-grise')}<p>La chair est partie, mais les os et la vase autour sont pleins de restes. Arrivent les <b>opportunistes</b> : des vers, des crustacés… et un ver incroyable, l'<b>Osedax</b>, le « mangeur d'os ».</p>
        <p>Il n'a ni bouche ni intestin ! Ses « racines » percent l'os avec de l'<b>acide</b>, et des bactéries digèrent pour lui. Il a été découvert en 2002 sur une baleine grise, à ${nb(2893)} m.</p>
        <p>Cette étape peut durer jusqu'à <b>${String(F('baleine_etape2_max')).replace('.', ',')} ans</b>.</p>
        <button class="montre" data-action="aller" data-ans="3">Montre-moi après 3 ans</button>`,
      entree(app, livre) { livre.zoneTexte.append(photoEspece('osedax', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Les étapes', titre: 'Étape 3 : les bactéries du soufre',
      texte: () => `${vig('moules-profondes')}<p>Les os d'une baleine sont pleins de <b>graisse</b> : ${F('baleine_lipides_min')} à ${F('baleine_lipides_max')} % du poids de l'animal. Des bactéries la mangent lentement, sans oxygène, et rejettent du <b>sulfure d'hydrogène</b>, le même gaz qu'aux <a href="livre.html?l=vivant/sources-chaudes">sources chaudes</a>.</p>
        <p>D'autres bactéries s'en servent pour fabriquer leur nourriture (la chimiosynthèse). Elles forment des tapis blancs, que broutent des moules, des palourdes, des patelles et des escargots.</p>
        <p>Cette étape est la plus longue : de <b>${F('baleine_etape3_min')} à peut-être ${F('baleine_etape3_max')} ans</b> !</p>
        <button class="montre" data-action="aller" data-ans="30">Montre-moi après 30 ans</button>`,
    },
    {
      chapitre: 'Les étapes', titre: 'Étape 4 : le récif',
      texte: `<p>Certains scientifiques pensent qu'il y a une dernière étape. Quand toute la nourriture des os est épuisée, il ne reste que les <b>minéraux</b> des os : une surface dure, au milieu de la vase molle.</p>
        <p>Des animaux qui filtrent l'eau s'y accrochent, comme sur un rocher : c'est l'<b>étape du récif</b>.</p>
        <button class="montre" data-action="aller" data-ans="140">Montre-moi après 140 ans</button>`,
    },
    {
      chapitre: 'Bilan', titre: 'Défi : à toi de placer le temps',
      texte: () => `<div class="encadre defi">Une baleine est tombée il y a <b>10 ans</b>. À quelle étape en est-elle ?</div>
        <div data-hypothese="dix"></div>
        <div data-quand="hypothese-dix" class="cache"><p>Après 10 ans, on est dans l'<b>étape 3</b> : les bactéries du soufre et leurs brouteurs. Elle peut encore durer des dizaines d'années. Promène le curseur pour voir les autres moments.</p></div>
        <p>Une carcasse peut abriter jusqu'à <b>cinq niveaux</b> dans sa chaîne alimentaire (des bactéries jusqu'aux chasseurs). Un seul repas tombé du ciel fait vivre une petite ville pendant un siècle.</p>`,
      entree(app, livre) {
        const E = etapes();
        const ans = (j) => String(Math.round(j / AN * 10) / 10).replace('.', ',');
        placerHypothese(livre, {
          id: 'dix', question: 'Une baleine tombée il y a 10 ans : à quelle étape en est-elle ?',
          rappel: [`Étape 1 : jusqu'à ${ans(E[0].fin)} an. Étape 2 : jusqu'à ${ans(E[1].fin - E[1].debut)} ans de plus.`, `Étape 3 : elle dure de ${F('baleine_etape3_min')} à ${F('baleine_etape3_max')} ans. Étape 4 : à la toute fin.`],
          choix: E.map((e) => ({ v: e.n, t: `Étape ${e.n} : ${e.nom.charAt(0).toLowerCase()}${e.nom.slice(1)}` })),
          pourquoi: [
            { v: 'addition', t: `Les étapes 1 et 2 réunies durent au plus ${ans(E[1].fin)} ans : à 10 ans, elles sont finies`, juste: true },
            { v: 'chair', t: 'Il reste sûrement de la chair à manger', retour: `La chair est mangée en un an environ (page des charognards) : après 10 ans, il ne reste que les os.` },
          ],
          reponse: etapeA(10 * AN).n, motResultat: 'Ce que montre la frise',
          reveler: () => app.annees(10),
        });
      },
    },
    {
      chapitre: 'Bilan', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ol>
        <li>Charognards : jusqu'à ${String(F('baleine_etape1_max')).replace('.', ',')} an, ${F('baleine_mange_min')} à ${F('baleine_mange_max')} kg de chair par jour.</li>
        <li>Opportunistes (dont Osedax, le mangeur d'os) : jusqu'à ${String(F('baleine_etape2_max')).replace('.', ',')} ans.</li>
        <li>Bactéries du soufre : ${F('baleine_etape3_min')} à ${F('baleine_etape3_max')} ans.</li>
        <li>Récif : les os nus servent de rocher.</li></ol></div>`,
    },
  ],
};

// En changeant de page, le curseur du temps revient au départ (3 jours) : le moment montré par un « Montre-moi »
// ne déborde pas sur l'étape suivante (chaque page a son propre bouton pour y aller).
for (const page of livreBaleine.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreBaleine;
