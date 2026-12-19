// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Comment être sûr ? » : ce qui rend une idée scientifique digne de confiance.
// Preuve ou avis, refaire l'expérience (réplication), une prédiction qui aurait pu rater, la relecture par les pairs,
// « je ne sais pas encore », sûr à combien, et le détecteur d'arguments. Faits : rayons/science/histoire/donnees/faits.json.
import { el, nombre, pourcent, hasardGraine } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { v, n, an, src, appliSimple, svg, trier, question } from '../histoire/histoire.js';
import { hypothese, noterHypothese } from '../../../commun/hypothese.js';

const mot = (m, d) => `<span class="mot" data-def="${d.replace(/"/g, '&quot;')}">${m}</span>`;

// ---------------------------------------------------------------------------------------------
//  1. Preuve ou avis
// ---------------------------------------------------------------------------------------------
export const PREUVE_OU_AVIS = [
  { id: 'chocolat', t: '« Le chocolat, c\'est meilleur que la vanille. »', bac: 'avis', pourquoi: 'C\'est un goût : chacun a le sien, et personne n\'a tort.' },
  { id: 'sacs', t: '« J\'ai pesé les deux sacs : le rouge est plus lourd. »', bac: 'preuve', pourquoi: 'N\'importe qui peut refaire la pesée et vérifier.' },
  { id: 'film', t: '« Ce film est trop nul. »', bac: 'avis', pourquoi: 'Ton ami a le droit de l\'adorer : c\'est un avis.' },
  { id: 'oiseaux', t: '« Chaque matin pendant un mois, on a compté les oiseaux à la mangeoire. »', bac: 'preuve', pourquoi: 'Des observations notées avec soin : on peut les regarder, les recompter.' },
  { id: 'biot', t: '« Biot a rapporté des pierres et les récits de nombreux témoins. »', bac: 'preuve', pourquoi: 'Ce sont des preuves : des objets qu\'on peut examiner et des témoignages nombreux (voir le livre « Les savants qui avaient tort »).' },
  { id: 'bleu', t: '« Le bleu est la plus belle couleur. »', bac: 'avis', pourquoi: 'Une préférence, pas quelque chose qu\'on peut vérifier.' },
  { id: 'tous', t: '« Tout le monde dit que c\'est vrai. »', bac: 'avis', pourquoi: 'Beaucoup d\'avis ne font pas une preuve : avant 1803, presque tous les savants pensaient que les pierres ne tombent pas du ciel !' },
  { id: 'thermo', t: '« Le thermomètre du jardin indique moins qu\'hier à la même heure. »', bac: 'preuve', pourquoi: 'Une mesure qu\'on peut lire et comparer.' },
];

// ---------------------------------------------------------------------------------------------
//  2. Refaire l'expérience : des « labos » imaginaires lancent un dé ordinaire
// ---------------------------------------------------------------------------------------------
export const LANCERS_PETIT = 12;      // lancers d'un petit labo
export const LANCERS_GRAND = 600;     // lancers du grand labo
export const SIX_DU_PREMIER = 5;      // le premier labo (imaginaire) a eu de la chance : 5 six sur 12
export const GRAINE_LABOS = 2026;

/** Le nombre de 6 obtenus en `lancers` lancers d'un dé ordinaire (hasard reproductible) */
export function lancerSix(hasard, lancers) { let k = 0; for (let i = 0; i < lancers; i++) if (Math.floor(hasard() * 6) === 5) k++; return k; }

// ---------------------------------------------------------------------------------------------
//  6. Sûr à combien ? (zones = nos estimations, pas des mesures)
// ---------------------------------------------------------------------------------------------
export const CONFIANCE = [
  { id: 'ronde', t: '🌍 La Terre est (à peu près) ronde.', zone: [95, 100], pourquoi: `Établi comme un fait depuis l'Antiquité ${src('terreRonde')} ; Ératosthène a même calculé le tour de la Terre ${src('eratosthene')}. Depuis, tout le confirme : on peut être presque complètement sûr.` },
  { id: 'continents', t: '🧩 Les continents bougent.', zone: [90, 100], pourquoi: `Rejeté longtemps, mais aujourd'hui de très nombreuses preuves vont dans le même sens ${src('zebre')}.` },
  { id: 'pluie', t: '🌧️ La météo annonce de la pluie demain : il pleuvra.', zone: [50, 90], pourquoi: `Les prévisions sont utiles, mais jamais parfaites : l'atmosphère est ${mot('chaotique', 'Chaotique : un tout petit changement aujourd\'hui peut donner un grand changement dans quelques jours. Ça rend les prévisions lointaines impossibles.')} ${src('meteoChaos')}.` },
  { id: 'etude', t: '📄 Une seule étude, jamais refaite, a trouvé un effet surprenant.', zone: [20, 60], pourquoi: `Prudence : quand on a refait ${n('rpp100')} études de psychologie, le résultat n'a été retrouvé que dans ${n('rpp36', 1)} % des cas ${src('rpp36')}. Ça ne veut pas dire « faux », ça veut dire « pas encore sûr ».` },
  { id: 'fusion', t: '⚗️ On peut faire de la « fusion froide » sur une table.', zone: [0, 15], pourquoi: `Beaucoup de laboratoires ont essayé de refaire l'expérience, sans y arriver ${src('fusionRatee')}. On ne dit pas « impossible pour toujours », mais on n'y croit guère.` },
  { id: 'vulcain', t: '🪐 Il existe une planète Vulcain, plus près du Soleil que Mercure.', zone: [0, 10], pourquoi: `On l'a cherchée et jamais trouvée, et la théorie d'Einstein explique ce qu'elle devait expliquer ${src('vulcain')}.` },
];
export const CONFIANCE_REUSSITE = 4; // zones atteintes pour réussir le défi

// ---------------------------------------------------------------------------------------------
//  7. Le détecteur d'arguments
// ---------------------------------------------------------------------------------------------
export const ARGUMENTS = [
  { id: 'cousin', t: '« C\'est vrai parce que mon cousin l\'a dit. »', bac: 'mauvais', pourquoi: 'Ton cousin peut avoir raison… mais « qui le dit » n\'est pas une preuve. On demande : comment le sait-il ?' },
  { id: 'trois', t: '« Trois expériences différentes, dans trois laboratoires, donnent le même résultat. »', bac: 'bon', pourquoi: 'C\'est la réplication : si d\'autres trouvent pareil, ce n\'était sans doute pas un coup de chance.' },
  { id: 'naturel', t: '« C\'est naturel, donc c\'est bon pour la santé. »', bac: 'mauvais', pourquoi: `Beaucoup de choses naturelles sont dangereuses (des champignons, par exemple). « Naturel » ne veut pas dire « bon » ${src('naturel')}.` },
  { id: 'prediction', t: '« La théorie a prédit quelque chose de jamais vu, et on l\'a trouvé là où elle disait. »', bac: 'bon', pourquoi: 'Une prédiction qui aurait pu rater et qui réussit, c\'est très fort (Neptune !).' },
  { id: 'tous', t: '« Tout le monde le croit, donc c\'est vrai. »', bac: 'mauvais', pourquoi: 'Les savants de l\'Académie croyaient tous que les pierres ne tombent pas du ciel… et ils avaient tort.' },
  { id: 'comparaison', t: '« On a comparé avec un groupe de plantes qui n\'a rien reçu. »', bac: 'bon', pourquoi: 'Sans comparaison, on ne sait pas si l\'effet vient vraiment de ce qu\'on a essayé.' },
  { id: 'unefois', t: '« Ça a marché une fois pour moi, donc ça marche toujours. »', bac: 'mauvais', pourquoi: `Une seule histoire, c'est une ${mot('anecdote', 'Une petite histoire vécue, racontée, mais pas vérifiée avec soin.')} ${src('anecdote')} : ça a peut-être marché par hasard.` },
  { id: 'mesures', t: '« On a mesuré cent fois et calculé la moyenne. »', bac: 'bon', pourquoi: 'Beaucoup de mesures, c\'est moins de place pour le hasard.' },
  { id: 'celebre', t: '« Un savant très célèbre l\'a dit, alors c\'est forcément vrai. »', bac: 'mauvais', pourquoi: `Même les grands savants se trompent : Le Verrier a trouvé Neptune, puis a cru à une planète Vulcain qui n'existe pas ${src('vulcain')}. L'avis d'un expert compte, mais ce n'est pas une preuve ${src('autorite')}.` },
  { id: 'refait', t: '« J\'ai refait le calcul moi-même, et je trouve pareil. »', bac: 'bon', pourquoi: 'Vérifier soi-même, c\'est déjà de la science.' },
  { id: 'pasprouve', t: '« Personne n\'a prouvé que c\'est faux, donc c\'est vrai. »', bac: 'mauvais', pourquoi: 'Ne pas savoir que c\'est faux ne prouve pas que c\'est vrai. Parfois, la bonne réponse est « on ne sait pas encore ».' },
  { id: 'pourrait', t: '« Voici ce qu\'on devrait voir si mon idée était fausse… et on ne le voit pas. »', bac: 'bon', pourquoi: 'L\'idée a pris le risque d\'être démentie, et elle a tenu bon.' },
];
export const ARGUMENTS_REUSSITE = 10;

// ---------------------------------------------------------------------------------------------
//  Les scènes de l'appli
// ---------------------------------------------------------------------------------------------
function scenePreuves(app, livre) {
  app.vider();
  app.titre('🔎 Preuve ou avis ?');
  app.corps.append(el('div', { class: 'hi-consigne', html: 'Range chaque phrase : touche-la, puis touche le bon bac.' }));
  const t = trier(app.corps, {
    cartes: PREUVE_OU_AVIS,
    bacs: [{ id: 'preuve', t: '🔎 Une preuve (on peut vérifier)' }, { id: 'avis', t: '💭 Un avis ou un goût' }],
    quandFini: (j, tot) => { app.info(`${j} bien rangées sur ${tot}.`, j === tot ? 'bon' : ''); if (j === tot) livre.reussir('preuves'); livre.signaler('tri', j); },
  });
  app.auto = () => { for (const c of PREUVE_OU_AVIS) { if (c.id in t.place) continue; app.corps.querySelector(`[data-carte="${c.id}"]`).click(); app.corps.querySelector(`[data-bac="${c.bac}"]`).click(); } };
}

function sceneLabos(app, livre) {
  app.vider();
  app.titre('🎲 Ce dé est-il truqué ?');
  const hasard = hasardGraine(GRAINE_LABOS);
  const labos = [{ nom: 'Labo 1', lancers: LANCERS_PETIT, six: SIX_DU_PREMIER }];
  app.corps.append(el('div', { class: 'hi-consigne', html: `Un laboratoire imaginaire a lancé un dé <b>${LANCERS_PETIT} fois</b> et obtenu <b>${SIX_DU_PREMIER} six</b>. Il annonce : « Ce dé fait beaucoup trop de 6, il est truqué ! » D'autres laboratoires vont refaire l'expérience.` }));
  const graphe = el('div', { class: 'hi-graphe-labos' });
  const phrase = phraseLecture();
  const boutons = el('div', { class: 'rangee' },
    el('button', { 'data-role': 'petit', onclick: () => ajouter(LANCERS_PETIT) }, `🔁 Un autre labo refait (${LANCERS_PETIT} lancers)`),
    el('button', { 'data-role': 'grand', disabled: true, title: 'Fais d\'abord ton estimation', onclick: () => ajouter(LANCERS_GRAND) }, `🏭 Un grand labo (${nombre(LANCERS_GRAND)} lancers)`));
  // Hypothèse d'abord : si le dé est normal, combien de 6 sur 600 lancers ? Le grand labo répond.
  const estimation = hypothese({
    livre, id: 'grand-labo', compact: true,
    question: `🤔 Avant le grand labo : si le dé est <b>normal</b>, combien de 6 devrait-il obtenir sur ${nombre(LANCERS_GRAND)} lancers ?`,
    rappel: 'Un dé a six faces : un dé normal donne un 6 environ une fois sur six.',
    nombre: { min: 0, max: LANCERS_GRAND, pas: 10, depart: 250, unite: 'six' },
    tolerance: 20,
    pourquoi: [{ v: 'sixieme', t: `Un sixième de ${nombre(LANCERS_GRAND)}`, juste: true }, { v: 'labo1', t: `Comme le labo 1 : ${SIX_DU_PREMIER} sur ${LANCERS_PETIT}, en plus grand` }],
    reveler: () => { const l = ajouter(LANCERS_GRAND); boutons.querySelector('[data-role="grand"]').disabled = false; return l.six; },
    comparer: (pari, vrai, { defaut }) => `${defaut} Un sixième de ${nombre(LANCERS_GRAND)}, c'est ${nombre(LANCERS_GRAND / 6)} : le grand labo tombe tout près. ${Math.abs(pari - SIX_DU_PREMIER / LANCERS_PETIT * LANCERS_GRAND) < 30 ? `Le labo 1, en grand, aurait donné ${nombre(SIX_DU_PREMIER / LANCERS_PETIT * LANCERS_GRAND)} : bien trop.` : ''}`,
  });
  const verdict = el('div', { class: 'cache' });
  question(verdict, {
    livre, idHyp: 'de-truque',
    intitule: '⚖️ <b>À toi de juger :</b> ce dé est-il truqué ? (une seule réponse)',
    options: [
      { id: 'truque', t: '😈 Oui, truqué', juste: false, pourquoi: 'Regarde les autres labos : leurs barres tournent autour du trait pointillé. Le labo 1 a sans doute eu de la chance.' },
      { id: 'normal', t: '🎲 Non, il a l\'air normal', juste: true, pourquoi: 'Ce dé était ordinaire. Le labo 1 a eu un coup de chance : avec peu de lancers, ça arrive souvent. Refaire l\'expérience l\'a montré.' },
      { id: 'savoir', t: '🤷 On ne peut pas savoir', juste: false, pourquoi: 'Avec un seul petit labo, c\'était vrai ! Mais avec le grand labo et tous les autres, on en sait beaucoup plus.' },
    ],
    quand: (o) => { if (o.juste) livre.reussir('de'); livre.signaler('verdict'); },
  });
  app.corps.append(graphe, phrase, boutons, estimation.el, verdict);
  const MAX = 0.5;
  const dessiner = () => {
    graphe.replaceChildren();
    const barres = el('div', { class: 'hi-barres hi-barres-labos' });
    for (const [i, l] of labos.entries()) {
      const part = l.six / l.lancers;
      barres.append(el('button', { class: `hi-barre ${i === 0 ? 'premier' : ''} ${l.lancers === LANCERS_GRAND ? 'grand' : ''}`, 'data-labo': i, style: { '--h': `${(Math.min(part, MAX) / MAX) * 100}%` },
        onclick: () => { phrase.innerHTML = `${l.nom} : <b>${l.six}</b> six sur ${nombre(l.lancers)} lancers, soit ${pourcent(part)}. Un dé normal donne un 6 environ ${pourcent(1 / 6)} du temps (le trait pointillé).`; } },
      el('span', {}, pourcent(part, 0))));
    }
    barres.append(el('div', { class: 'hi-trait-attendu', style: { bottom: `${(1 / 6 / MAX) * 100}%` }, title: 'un sixième' }));
    poserAxe(barres, { max: MAX * 100, format: (x) => `${nombre(x)} %` });
    // poserAxe gradue en « points de pourcentage » : on remet les barres à l'échelle 0–50
    graphe.append(titreAxe('part des lancers qui ont donné 6'), barres,
      el('div', { class: 'hi-etiquettes hi-etiquettes-labos' }, ...labos.map((l) => el('span', {}, `${l.nom}`, el('small', {}, `${nombre(l.lancers)} lancers`)))),
      aideLecture(['Une barre = un laboratoire.', 'Sa hauteur : la part de ses lancers qui ont donné un 6 (lis-la sur les pourcentages à gauche).', 'Le trait pointillé : ce que donne un dé normal, environ un lancer sur six.', 'Barre plus foncée : le grand labo, avec beaucoup plus de lancers.', 'Touche une barre pour lire ses nombres.']));
  };
  const ajouter = (lancers) => {
    if (labos.length >= 8) labos.splice(1, 1);
    labos.push({ nom: `Labo ${labos.length + 1}`, lancers, six: lancerSix(hasard, lancers) });
    labos.forEach((l, i) => { l.nom = `Labo ${i + 1}`; });
    dessiner();
    if (labos.length >= 4) verdict.classList.remove('cache');
    if (lancers === LANCERS_GRAND) livre.signaler('grand');
    livre.signaler('replique', labos.length);
    return labos[labos.length - 1];
  };
  dessiner();
  app.auto = () => { for (let i = 0; i < 3; i++) ajouter(LANCERS_PETIT); if (estimation.etat === 'question') { estimation.montrer(); ajouter(LANCERS_GRAND); boutons.querySelector('[data-role="grand"]').disabled = false; } else ajouter(LANCERS_GRAND); };
}

function scenePrediction(app, livre) {
  app.vider();
  app.titre('🌑 L\'éclipse de 1919');
  app.corps.append(el('div', { class: 'hi-consigne', html: `Pendant une ${mot('éclipse', 'Quand la Lune passe exactement devant le Soleil : en plein jour, il fait presque nuit et on voit les étoiles près du Soleil.')}, on photographie les étoiles près du Soleil. Si la lumière est déviée par le Soleil, elles paraissent un peu déplacées. De combien ? Deux prédictions s'affrontent.` }));
  const MAXA = 2.2;
  const S = svg('svg', { class: 'hi-regle-arc', viewBox: '0 0 400 152', role: 'img', 'aria-label': 'Règle des déviations en secondes d\'arc' });
  const X = (a) => 20 + (a / MAXA) * 360;
  const dessiner = (mesures = []) => {
    S.replaceChildren(svg('line', { x1: X(0), x2: X(MAXA), y1: 70, y2: 70, class: 'hi-axe' }));
    for (let a = 0; a <= 2; a += 0.5) S.append(svg('line', { x1: X(a), x2: X(a), y1: 66, y2: 74, class: 'hi-axe' }), svg('text', { x: X(a), y: 88, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: nombre(a, 1) }));
    S.append(svg('text', { x: 200, y: 148, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'déviation (en secondes d\'arc) →' }));
    S.append(svg('path', { d: `M${X(v('newton083'))},66 l-6,-12 l12,0 Z`, class: 'hi-marque-newton' }), svg('text', { x: X(v('newton083')), y: 48, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'Newton' }));
    S.append(svg('path', { d: `M${X(v('deviation'))},66 l-6,-12 l12,0 Z`, class: 'hi-marque-einstein' }), svg('text', { x: X(v('deviation')), y: 48, 'text-anchor': 'middle', class: 'hi-petit-texte', texte: 'Einstein' }));
    for (const m of mesures) S.append(svg('circle', { cx: X(m.a), cy: m.y, r: 6, class: `hi-mesure ${m.c}` }), svg('text', { x: X(m.a) + 9, y: m.y + 4, class: 'hi-petit-texte', texte: m.t }));
  };
  const message = el('div', { class: 'hi-lecture' });
  const etapes = el('div', { class: 'rangee cache' });
  let mesures = [];
  const RAISONS_1919 = [
    { id: 'ancien', t: 'La théorie de Newton marche depuis des siècles' },
    { id: 'nouveau', t: 'La théorie d\'Einstein est plus récente et va plus loin' },
    { id: 'mesure', t: 'Les mesures d\'une éclipse sont difficiles : ni l\'un ni l\'autre pile' },
  ];
  const deja = livre.lire('pari1919', null);
  question(app.corps, {
    intitule: `🎲 <b>Ton pari</b> : Newton dit ${n('newton083')} seconde d'arc, Einstein dit ${n('deviation')}. Qui aura raison ? Verrouille ton pari avant les mesures.`,
    options: [{ id: 'newton', t: 'Newton' }, { id: 'einstein', t: 'Einstein' }, { id: 'aucun', t: 'Aucun des deux' }],
    raisons: RAISONS_1919,
    deja: deja ? { id: deja, raison: livre.lire('raison1919', null) } : null,
    quand: (o, r) => { livre.garder('pari1919', o.id); livre.garder('raison1919', r ? r.id : null); etapes.classList.remove('cache'); message.innerHTML = 'Pari verrouillé. Maintenant, les mesures !'; },
  });
  if (deja) etapes.classList.remove('cache');
  const ETAPES = [
    { id: '1919', t: `📷 ${an('eclipse1919', 1)} : l'éclipse`, m: { a: v('deviation') + 0.12, y: 22, c: 'm1919', t: an('eclipse1919', 1) },
      dire: () => `En ${an('eclipse1919', 1)}, les photos les plus nettes donnent un peu plus que la prédiction d'Einstein ${src('auDessus')}. Mais un autre télescope a donné des images floues, mises de côté ${src('flou')} : ce n'était pas encore une certitude.` },
    { id: '1922', t: `📷 ${an('etoiles1922')} : on recommence`, m: { a: v('deviation'), y: 104, c: 'm1922', t: an('etoiles1922') },
      dire: () => `En ${an('etoiles1922')}, une autre éclipse, en Australie. Avec plus de ${n('etoiles200')} étoiles, le résultat d'Einstein est confirmé ${src('etoiles200')}.` },
    { id: 'radio', t: '📡 Avec des ondes radio', m: { a: v('deviation'), y: 126, c: 'mradio', t: 'radio' },
      dire: () => `Ce sont des mesures avec des ondes radio, à la fin des années ${an('radio1960')}, qui montrent de façon certaine la valeur d'Einstein ${src('radio1960')}.` },
  ];
  let k = 0, mesuresNotees = false;
  const suivante = () => {
    if (k >= ETAPES.length) return;
    const e = ETAPES[k++];
    mesures = [...mesures, e.m];
    dessiner(mesures);
    message.innerHTML = e.dire();
    bouton.textContent = k < ETAPES.length ? ETAPES[k].t : '✓ Toutes les mesures sont là';
    bouton.disabled = k >= ETAPES.length;
    if (k >= ETAPES.length) {
      const p = livre.lire('pari1919', null);
      const r = RAISONS_1919.find((x) => x.id === livre.lire('raison1919', null));
      const noms = { newton: 'Newton', einstein: 'Einstein', aucun: 'aucun des deux' };
      message.innerHTML += `<br>${p === 'einstein' ? '👍 Ton pari tient : les mesures tombent sur la valeur d\'Einstein.' : p ? `🤔 Ton pari : ${noms[p]}. Les mesures, de plus en plus précises, tombent sur la valeur d'Einstein : c'est aussi ce qui a surpris beaucoup de physiciens de l'époque !` : ''}${r ? ` Ta raison : « ${r.t} ». ${r.id === 'ancien' ? 'Une théorie qui marche depuis longtemps peut quand même être dépassée : il suffit d\'une mesure qui aurait pu la confirmer et qui ne le fait pas.' : r.id === 'mesure' ? 'Bonne prudence : la première mesure ne suffisait pas, il a fallu la refaire.' : 'Plus récente ne veut pas dire plus juste : ce sont les mesures qui ont tranché.'}` : ''}`;
      if (p && !mesuresNotees) { mesuresNotees = true; noterHypothese(livre, { id: 'eclipse', question: 'Éclipse de 1919 : Newton ou Einstein ?', pari: noms[p], raison: r ? r.t : '', reponse: 'Einstein', proche: p === 'einstein' }); }
      livre.signaler('mesures');
    }
  };
  const bouton = el('button', { class: 'principal', onclick: suivante }, ETAPES[0].t);
  etapes.append(bouton);
  app.corps.append(S, etapes, message, el('div', { class: 'hi-legende' }, 'Points de couleur : les mesures. Leur position est dessinée d\'après les phrases des sources (« un peu au-dessus », « confirmé »), pas des valeurs exactes.'));
  dessiner();
  app.auto = () => { etapes.classList.remove('cache'); while (k < ETAPES.length) suivante(); };
}

export const ARTICLE = [
  { id: 'titre', t: '« L\'engrais Superpousse fait pousser les plantes plus vite. »', faute: false },
  { id: 'une', t: 'Nous avons essayé <b>une seule fois</b>, sur <b>une seule plante</b>.', faute: true, pourquoi: 'Une seule plante : elle était peut-être en meilleure santé dès le départ. Il faut en essayer beaucoup.' },
  { id: 'sans', t: 'La plante a grandi de 5 cm en une semaine.', faute: false },
  { id: 'compare', t: 'Nous ne l\'avons pas comparée à une plante <b>sans</b> engrais.', faute: true, pourquoi: 'Sans comparaison, on ne sait pas si une plante sans engrais n\'aurait pas grandi autant !' },
  { id: 'conclusion', t: 'Donc Superpousse rend <b>toutes</b> les plantes géantes.', faute: true, pourquoi: 'La conclusion va beaucoup plus loin que l\'expérience : une plante, ce n\'est pas « toutes les plantes », et 5 cm, ce n\'est pas « géant ».' },
];

function sceneRelecture(app, livre) {
  app.vider();
  app.titre('🧐 Tu es relecteur');
  app.corps.append(el('div', { class: 'hi-consigne', html: `Un chercheur (imaginaire) envoie son article à une revue. Tu es l'un des ${mot('pairs', 'Un pair : quelqu\'un du même métier, qui s\'y connaît autant.')} qui le relisent. <b>Il y a 3 problèmes.</b> Marque les phrases qui posent problème (touche encore pour enlever une marque), puis rends ton avis : une seule fois, comme un vrai relecteur.` }));
  const feuille = el('div', { class: 'hi-article' });
  const marquees = new Set();
  let rendu = false;
  const message = el('div', { class: 'hi-lecture' });
  const nbFautes = ARTICLE.filter((x) => x.faute).length;
  const rendre = el('button', { class: 'principal', disabled: true, onclick: () => avis() }, '🔒 Je rends mon avis');
  for (const p of ARTICLE) {
    feuille.append(el('button', { class: 'hi-phrase', 'data-phrase': p.id, onclick: (e) => {
      if (rendu) return;
      if (marquees.has(p.id)) marquees.delete(p.id); else marquees.add(p.id);
      e.currentTarget.classList.toggle('marquee', marquees.has(p.id));
      rendre.disabled = marquees.size === 0;
      rendre.textContent = `🔒 Je rends mon avis (${marquees.size} phrase${marquees.size > 1 ? 's' : ''} marquée${marquees.size > 1 ? 's' : ''})`;
    } }, el('span', { html: p.t })));
  }
  function avis(montre = false) {
    rendu = true; rendre.disabled = true;
    let trouves = 0, fausses = 0;
    const lignes = [];
    for (const p of ARTICLE) {
      const b = feuille.querySelector(`[data-phrase="${p.id}"]`);
      b.disabled = true; b.classList.remove('marquee');
      const m = montre ? p.faute : marquees.has(p.id);
      if (p.faute && m) { trouves++; b.classList.add('juste'); lignes.push(`✓ ${p.pourquoi}`); }
      else if (p.faute) { b.classList.add('ratee'); lignes.push(`💡 Problème non vu : ${p.pourquoi}`); }
      else if (m) { fausses++; b.classList.add('rien'); }
    }
    message.innerHTML = `${montre ? 'Voici les 3 problèmes.' : `Tu as trouvé ${trouves} problème${trouves > 1 ? 's' : ''} sur ${nbFautes}${fausses ? `, et marqué ${fausses} phrase${fausses > 1 ? 's' : ''} qui ne pos${fausses > 1 ? 'ent' : 'e'} pas de problème (elle${fausses > 1 ? 's disent' : ' dit'} juste ce qu'on a fait ou ce qu'on cherche)` : ''}.`}<br>${lignes.join('<br>')}<br>L'avis du relecteur : « À refaire, avec beaucoup de plantes et un groupe sans engrais. »`;
    if (!montre) {
      noterHypothese(livre, { id: 'relecture', question: 'Trouver les 3 problèmes de l\'article', pari: `${trouves} trouvés, ${fausses} fausse${fausses > 1 ? 's' : ''} alerte${fausses > 1 ? 's' : ''}`, reponse: `${nbFautes} problèmes`, proche: trouves === nbFautes && fausses === 0 });
      if (trouves === nbFautes && fausses === 0) livre.reussir('relecture');
    }
    livre.signaler('relu');
  }
  app.corps.append(feuille, el('div', { class: 'rangee' }, rendre, el('button', { class: 'petit', onclick: () => sceneRelecture(app, livre) }, '↺ Relire un autre exemplaire')), message);
  app.auto = () => { if (!rendu) avis(true); };
}

export const PAS_ENCORE = [
  {
    q: 'Qu\'est-ce qui fait bouger les plaques de la Terre (et les continents avec) ?',
    options: [
      { id: 'sur', t: 'On sait tout, c\'est réglé depuis longtemps.', juste: false, pourquoi: 'Pas tout à fait !' },
      { id: 'honnete', t: 'On a de bonnes pistes, mais les détails ne sont pas encore bien compris.', juste: true, pourquoi: `Oui, c'est ce que disent les géologues aujourd'hui ${src('forcesMal')}. On sait que les plaques bougent ; on cherche encore exactement pourquoi.` },
      { id: 'rien', t: 'On n\'en sait rien du tout.', juste: false, pourquoi: 'On en sait beaucoup ! Juste pas tout.' },
    ],
  },
  {
    q: 'Quel temps fera-t-il dans un mois, l\'après-midi, devant chez toi ?',
    options: [
      { id: 'sur', t: 'Les ordinateurs de la météo peuvent le dire.', juste: false, pourquoi: 'Même les plus gros ordinateurs ne peuvent pas prévoir si loin.' },
      { id: 'honnete', t: 'Personne ne peut le prévoir précisément si longtemps à l\'avance.', juste: true, pourquoi: `Oui : l'atmosphère est chaotique, un tout petit écart grandit avec les jours ${src('meteoChaos')}. Dire « on ne peut pas savoir », c'est la réponse scientifique.` },
      { id: 'beau', t: 'Il fera beau, j\'en suis sûr.', juste: false, pourquoi: 'Peut-être… mais rien ne permet d\'en être sûr.' },
    ],
  },
  {
    q: 'La « fusion froide » (produire de l\'énergie nucléaire sur une table, sans chaleur énorme) marche-t-elle ?',
    options: [
      { id: 'oui', t: 'Oui, deux chimistes l\'ont annoncé.', juste: false, pourquoi: `Ils l'ont annoncé en ${an('fusion1989')} ${src('fusion1989')}… mais les autres n'ont pas réussi à refaire l'expérience.` },
      { id: 'honnete', t: 'Rien ne montre que ça marche : personne n\'a réussi à refaire l\'expérience de façon convaincante.', juste: true, pourquoi: `Oui. Même un essai récent, publié en ${an('fusion2019')}, a échoué ${src('fusion2019')}. On ne dit pas « impossible pour toujours » : on dit « rien ne le montre ».` },
      { id: 'bete', t: 'Non, c\'est une idée stupide.', juste: false, pourquoi: 'Ce n\'était pas stupide d\'essayer ! L\'idée a été testée, et les tests n\'ont pas marché. C\'est différent.' },
    ],
  },
];

function scenePasEncore(app, livre) {
  app.vider();
  app.titre('🤔 « Je ne sais pas encore »');
  app.corps.append(el('div', { class: 'hi-consigne', html: 'Pour chaque question, choisis la réponse la plus <b>honnête</b>.' }));
  const bons = new Set();
  const repondues = new Set();
  const boites = PAS_ENCORE.map((x, i) => question(app.corps, {
    livre, idHyp: `pas-encore-${i}`,
    intitule: `<b>${i + 1}.</b> ${x.q}`, options: x.options,
    quand: (o) => {
      repondues.add(i);
      if (o.juste) bons.add(i);
      if (repondues.size === PAS_ENCORE.length) {
        app.info(bons.size === PAS_ENCORE.length ? '🎉 Trois réponses honnêtes !' : `${bons.size} réponse${bons.size > 1 ? 's' : ''} honnête${bons.size > 1 ? 's' : ''} sur ${PAS_ENCORE.length}. Relis les explications : la réponse honnête dit ce qu'on sait <b>et</b> ce qu'on ne sait pas encore.`, bons.size === PAS_ENCORE.length ? 'bon' : '');
        if (bons.size === PAS_ENCORE.length) livre.reussir('pas-encore');
        livre.signaler('honnete');
      }
    },
  }));
  app.auto = () => { boites.forEach((q) => q.repondre('honnete')); };
}

function sceneConfiance(app, livre) {
  app.vider();
  app.titre('🎚️ Sûr à combien ?');
  app.corps.append(el('div', { class: 'hi-consigne', html: 'Pour chaque phrase, règle le curseur : à quel point peut-on en être sûr ? Puis touche « Valider » : une seule estimation par phrase, réfléchis avant. (Nos zones sont des <b>estimations</b>, pas des mesures : on accepte une large marge.)' }));
  const atteintes = new Set();
  const valides = new Set();
  for (const c of CONFIANCE) {
    const sortie = el('b', {}, '50 %');
    const r = el('input', { type: 'range', min: 0, max: 100, step: 5, value: 50, 'aria-label': c.t });
    const retour = el('div', { class: 'hi-pourquoi' });
    const zone = el('div', { class: 'hi-zone cache', style: { left: `${c.zone[0]}%`, width: `${c.zone[1] - c.zone[0]}%` } });
    r.addEventListener('input', () => { sortie.textContent = `${r.value} %`; });
    let valide = false;
    const valider = () => {
      if (valide) return;
      valide = true; r.disabled = true; bouton.disabled = true; // une seule estimation par phrase
      const x = Number(r.value), dedans = x >= c.zone[0] && x <= c.zone[1];
      zone.classList.remove('cache');
      retour.innerHTML = `${dedans ? `👍 Ton estimation (${x} %) tombe dans notre zone.` : `Ton estimation : ${x} %. Nous, on dirait plutôt entre ${c.zone[0]} et ${c.zone[1]} % (la zone verte) : ${x < c.zone[0] ? 'on peut en être plus sûr que ça' : 'on peut en être moins sûr que ça'}.`} ${c.pourquoi}`;
      noterHypothese(livre, { id: `confiance-${c.id}`, question: `Sûr à combien ? ${c.t}`, pari: `${x} %`, reponse: `${c.zone[0]} à ${c.zone[1]} %`, proche: dedans });
      if (dedans) atteintes.add(c.id);
      valides.add(c.id);
      if (atteintes.size >= CONFIANCE_REUSSITE) livre.reussir('confiance');
      if (valides.size === CONFIANCE.length || atteintes.size >= CONFIANCE_REUSSITE) livre.signaler('confiance');
    };
    const bouton = el('button', { class: 'petit', 'data-role': 'valider', onclick: valider }, '🔒 Valider');
    app.corps.append(el('div', { class: 'hi-confiance', 'data-confiance': c.id },
      el('div', {}, c.t),
      el('div', { class: 'hi-curseur' }, el('span', {}, 'pas sûr'), el('div', { class: 'hi-piste' }, zone, r), el('span', {}, 'sûr'), sortie,
        bouton), retour));
  }
  app.auto = () => {
    for (const c of CONFIANCE) {
      const b = app.corps.querySelector(`[data-confiance="${c.id}"]`);
      const r = b.querySelector('input');
      if (r.disabled) continue;
      r.value = Math.round((c.zone[0] + c.zone[1]) / 2 / 5) * 5; r.dispatchEvent(new Event('input'));
      b.querySelector('[data-role="valider"]').click();
    }
  };
}

function sceneDetecteur(app, livre) {
  app.vider();
  app.titre('🚨 Le détecteur d\'arguments');
  let montre = false; // « Montre-moi » donne les réponses : ce n'est alors pas une réussite
  app.corps.append(el('div', { class: 'hi-consigne', html: `Range chaque phrase : un <b>bon</b> argument (il donne une vraie raison de croire) ou un <b>mauvais</b> argument (il en a l'air, mais ce n'est pas une raison). Défi : au moins ${ARGUMENTS_REUSSITE} sur ${ARGUMENTS.length}.` }));
  const t = trier(app.corps, {
    cartes: ARGUMENTS,
    bacs: [{ id: 'bon', t: '✅ Bon argument' }, { id: 'mauvais', t: '🚨 Mauvais argument' }],
    quandFini: (j, tot) => {
      const ok = j >= ARGUMENTS_REUSSITE;
      app.info(montre ? 'Voici les réponses, avec leurs explications. Recommence le tri toi-même pour relever le défi !' : `${j} sur ${tot}. ${ok ? '🏆 Détecteur réglé !' : 'Relis les explications, puis recommence avec le bouton de la page.'}`, ok && !montre ? 'bon' : 'attention');
      if (ok && !montre) livre.reussir('detecteur');
      livre.signaler('detecteur', j);
    },
  });
  app.auto = () => { montre = true; for (const c of ARGUMENTS) { if (c.id in t.place) continue; app.corps.querySelector(`[data-carte="${c.id}"]`).click(); app.corps.querySelector(`[data-bac="${c.bac}"]`).click(); } };
}

export const QUESTIONS_A_POSER = [
  ['🔎', 'Quelle est la preuve ?', 'Un avis, même de quelqu\'un de célèbre, n\'est pas une preuve.'],
  ['🔁', 'Est-ce que d\'autres ont refait l\'expérience ?', 'Un seul résultat peut être un coup de chance.'],
  ['🎯', 'Qu\'est-ce qui aurait pu montrer que c\'est faux ?', 'Une idée qui prend le risque d\'être démentie, et qui tient, est solide.'],
  ['🧐', 'Qui l\'a relu et vérifié ?', 'Les pairs cherchent les erreurs avant la publication.'],
  ['🎚️', 'Sûr à combien ?', 'Entre « sûr » et « pas du tout », il y a toute une échelle.'],
  ['🤔', 'Et si je ne sais pas ?', '« Je ne sais pas encore » est une réponse honnête.'],
];

function sceneOutils(app, livre) {
  app.vider();
  app.titre('🧰 Ma boîte à questions');
  app.corps.append(el('div', { class: 'hi-consigne' }, 'Six questions à se poser devant une affirmation. Touche une carte pour la retourner.'));
  const liste = el('div', { class: 'hi-indices' });
  QUESTIONS_A_POSER.forEach(([i, q, d], k) => liste.append(el('button', { class: 'hi-indice', 'data-outil': k, onclick: (e) => { e.currentTarget.classList.add('retournee'); if (liste.querySelectorAll('.retournee').length === QUESTIONS_A_POSER.length) livre.signaler('outils'); } },
    el('span', { class: 'hi-indice-titre' }, `${i} ${q}`), el('span', { class: 'hi-indice-texte' }, d))));
  app.corps.append(liste);
  app.auto = () => { for (const b of liste.children) b.click(); };
}

// ---------------------------------------------------------------------------------------------
//  Le livre
// ---------------------------------------------------------------------------------------------
export default {
  titre: 'Comment être sûr ?',
  sousTitre: 'ce qui rend une idée digne de confiance',
  monter(zone) { return appliSimple(zone, 'hi-etre-sur'); },
  actions: { auto(app) { app.auto(); } },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Une preuve ou un avis ?',
      texte: `<p>Quand quelqu'un te dit « c'est vrai », comment savoir si tu peux le croire ? C'est la grande question de ce livre. On va en discuter ensemble.</p>
        <p>D'abord, il faut faire la différence entre deux choses :</p>
        <ul><li>une <b>preuve</b> : quelque chose qu'on peut vérifier, regarder, mesurer, refaire. Les savants disent aussi des ${mot('faits', 'Ce qui a été observé ou mesuré, et que d\'autres peuvent vérifier.')} ;</li>
        <li>un <b>avis</b> : ce que quelqu'un pense ou préfère. Les avis, c'est très bien ! Mais ça ne se vérifie pas.</li></ul>
        <p>Range les phrases de l'appli. Et attention à la dernière idée piège : beaucoup d'avis, est-ce que ça fait une preuve ?</p>
        <button class="montre" data-action="auto">Montre-moi</button>
        <div class="encadre retiens cache" data-quand="tri">Une preuve, <b>d'autres peuvent la vérifier</b>. Un avis, même partagé par tout le monde, reste un avis.</div>`,
      entree(app, livre) { scenePreuves(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: 'Refais l\'expérience !',
      texte: `<p>Un seul résultat, même bien mesuré, peut être un <b>coup de chance</b>. C'est pour ça que les savants demandent toujours : « est-ce que d'autres ont retrouvé la même chose ? ». Ça s'appelle la ${mot('réplication', 'Refaire une expérience, souvent dans un autre laboratoire, pour voir si on retrouve le même résultat.')}.</p>
        <p>Essaie avec le dé de l'appli : ajoute des laboratoires. Avant le grand labo, estime ce qu'il devrait trouver si le dé est normal.</p>
        <button class="montre" data-action="auto">Montre-moi</button>
        <div class="cache" data-quand="grand"><p>Avec peu de lancers, les résultats sautent beaucoup ; avec beaucoup de lancers, on s'approche de un sur six. C'est la même idée que dans <a href="livre.html?l=probabilites/somme-deux-des">La somme de deux dés</a> : un lancer est imprévisible, beaucoup de lancers sont prévisibles.</p></div>
        <p><b>Une vraie histoire.</b> En ${an('fusion1989')}, deux chimistes annoncent qu'ils produisent de l'énergie nucléaire sur une table, sans chaleur énorme : la « fusion froide » ${src('fusion1989')}. Partout dans le monde, des laboratoires essaient de refaire l'expérience… et échouent ${src('fusionRatee')}. À la fin de l'année, presque plus personne n'y croit ${src('fusionFin')}.</p>
        <p>Et ça n'arrive pas qu'aux autres : en ${an('rpp2015')}, des chercheurs ont refait ${n('rpp100')} études de psychologie ${src('rpp100')}. Sur ${n('rpp36', 0)} résultats, seuls ${n('rpp36', 1)} % ont été retrouvés ${src('rpp36')}. Ce n'est pas une honte : c'est la science qui fait le ménage.</p>
        <div class="encadre retiens cache" data-quand="verdict">Un résultat devient solide quand <b>d'autres le retrouvent</b>. Un seul labo, c'est un indice ; plusieurs, c'est une preuve.</div>`,
      entree(app, livre) { sceneLabos(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: 'Une prédiction qui aurait pu rater',
      texte: `<p>Une idée scientifique forte <b>prend un risque</b> : elle dit ce qu'on devrait voir, et si on ne le voit pas, elle est fausse. Le philosophe Karl Popper a appelé ça être ${mot('réfutable', 'Réfutable : on peut imaginer une observation qui montrerait que l\'idée est fausse. Ce n\'est pas un défaut, c\'est une qualité !')} ${src('popper1934')}. Exemple : « tous les cygnes sont blancs » ; un seul cygne noir suffit à montrer que c'est faux ${src('cygneNoir')}.</p>
        <p>En ${an('einstein1915', 0)}, Albert Einstein prédit que la lumière des étoiles qui passe près du Soleil est déviée de ${n('einstein1915', 1)} ${mot('seconde d\'arc', 'Une toute petite mesure d\'angle. Une seconde d\'arc, c\'est l\'angle sous lequel on verrait une pièce de monnaie à plusieurs kilomètres.')} ${src('einstein1915')}, deux fois plus que ce que donne le calcul avec Newton ${src('deviation')}. Si les mesures avaient donné l'autre nombre, sa théorie tombait.</p>
        <button class="montre" data-action="auto">Montre-moi les mesures</button>
        <div class="cache" data-quand="mesures"><p>🤫 Le savais-tu ? En ${an('einstein1911', 0)}, Einstein avait d'abord prédit le mauvais nombre ${src('newton083')}. Heureusement pour lui, en ${an('meteoChance', 0)} et en ${an('meteoChance', 1)}, le mauvais temps a empêché les astronomes de mesurer ${src('meteoChance')} !</p>
        <p>Neptune aussi était une prédiction qui aurait pu rater (voir <a href="livre.html?l=science/remise-en-question#p14">Les savants qui avaient tort</a>). Pour inventer tes propres prédictions, essaie <a href="livre.html?l=science/boite-noire">La machine mystère</a>.</p></div>
        <div class="encadre retiens cache" data-quand="mesures">Une prédiction <b>qui aurait pu échouer</b> et qui réussit, c'est l'une des meilleures raisons de faire confiance à une idée. Et il faut souvent plusieurs mesures, de plus en plus précises.</div>`,
      entree(app, livre) { scenePrediction(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: 'Les relecteurs',
      texte: `<p>Avant qu'un savant publie sa découverte dans une revue scientifique, d'autres savants du même domaine la relisent et la critiquent : c'est l'<b>évaluation par les pairs</b> ${src('pairs')}. Souvent, l'auteur ne sait même pas qui l'a relu ${src('pairsAnonyme')}. Ça existe depuis longtemps : on en trouve une trace dès ${an('oldenburg1665')} ${src('oldenburg1665')}.</p>
        <p>Les relecteurs posent des questions comme : « avez-vous essayé assez de fois ? », « avez-vous comparé ? », « votre conclusion n'est-elle pas trop grande ? ». À toi de jouer : relis l'article de l'appli, marque les problèmes, puis rends ton avis.</p>
        <button class="montre" data-action="auto">Montre-moi les problèmes</button>
        <div class="encadre attention cache" data-quand="relu">Les relecteurs ne refont pas l'expérience : ils ne peuvent pas tout voir. C'est pour ça qu'on a <b>aussi</b> besoin de la réplication (page 2).</div>`,
      entree(app, livre) { sceneRelecture(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: '« Je ne sais pas encore »',
      texte: `<p>Il y a une réponse que les bons scientifiques utilisent souvent, et qui demande du courage : « <b>je ne sais pas encore</b> ».</p>
        <p>Ce n'est pas un échec. C'est honnête, et c'est le point de départ de toutes les recherches : si on savait déjà, on ne chercherait pas !</p>
        <p>Il y a beaucoup de questions dont on ne connaît pas encore la réponse, même sur des choses qu'on étudie depuis longtemps. Choisis la réponse la plus honnête dans l'appli.</p>
        <button class="montre" data-action="auto">Montre-moi</button>
        <div class="encadre retiens cache" data-quand="honnete">« On ne sait pas encore » n'est pas « on ne sait rien ». Et « rien ne le montre » n'est pas « c'est impossible ».</div>`,
      entree(app, livre) { scenePasEncore(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: 'Sûr à combien ?',
      texte: `<p>Entre « je suis sûr » et « je n'en sais rien », il y a toute une échelle. Les savants parlent de ${mot('degré de confiance', 'À quel point on est sûr de quelque chose : un peu, beaucoup, presque complètement.')}.</p>
        <p>On n'est jamais sûr à 100 % de tout, mais on peut être <b>presque</b> sûr que la Terre est ronde, et seulement un peu sûr de la météo de demain.</p>
        <div class="encadre defi">Règle chaque curseur, puis valide : une seule estimation par phrase. Défi : au moins ${CONFIANCE_REUSSITE} estimations sur ${CONFIANCE.length} dans la zone verte.</div>
        <button class="montre" data-action="auto">Montre-moi</button>
        <div class="encadre retiens cache" data-quand="confiance">Plus il y a de preuves différentes qui vont dans le même sens, plus on peut être sûr. Mais on garde toujours une petite porte ouverte : de nouvelles preuves peuvent tout changer (c'est arrivé souvent !).</div>`,
      entree(app, livre) { sceneConfiance(app, livre); },
    },
    {
      chapitre: 'Essayer', titre: 'Le détecteur d\'arguments',
      texte: `<p>Un <b>argument</b>, c'est une raison qu'on donne pour convaincre. Certains sont de vraies raisons ; d'autres en ont seulement l'air.</p>
        <p>Tout le monde utilise parfois de mauvais arguments, même les adultes, même les savants ! Le détecteur sert d'abord à soi-même : « est-ce que ma raison est une bonne raison ? ».</p>
        <div class="encadre defi">Range les ${ARGUMENTS.length} phrases. Il faut au moins ${ARGUMENTS_REUSSITE} bonnes réponses.</div>
        <button class="montre" data-action="auto">Montre-moi</button>
        <button data-action="recommencer">↺ Recommencer le tri</button>
        <div class="encadre retiens cache" data-quand="detecteur">Les bons arguments parlent de <b>preuves</b> : mesures, comparaisons, expériences refaites, prédictions. Les mauvais parlent de <b>qui</b> le dit, de <b>combien</b> le croient, ou d'une seule histoire.</div>`,
      entree(app, livre) { sceneDetecteur(app, livre); },
      actions: { recommencer(app, livre) { sceneDetecteur(app, livre); } },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on retient',
      texte: `<div class="encadre retiens"><ul>
          <li>Une <b>preuve</b> se vérifie ; un <b>avis</b>, non.</li>
          <li>Un résultat devient solide quand <b>d'autres le retrouvent</b>.</li>
          <li>Une idée forte <b>prend le risque</b> d'être démentie.</li>
          <li>Les <b>pairs</b> relisent, mais ne peuvent pas tout voir.</li>
          <li>« Je ne sais pas encore » est une réponse honnête.</li>
          <li>On peut être sûr <b>à des degrés différents</b>, et changer d'avis avec de nouvelles preuves.</li></ul></div>
        <p>Pour voir des savants changer d'avis pour de vrai : <a href="livre.html?l=science/remise-en-question">Les savants qui avaient tort</a>.</p>
        <button class="montre" data-action="auto">Montre-moi ma boîte à questions</button>`,
      entree(app, livre) { sceneOutils(app, livre); },
    },
  ],
};
