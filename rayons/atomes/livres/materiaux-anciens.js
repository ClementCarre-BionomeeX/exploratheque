// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les matériaux des Anciens » : ce qu'on fabriquait avant de connaître les éléments (métaux, alliages,
// chaux, alun, verre, couleurs), comment les idées ont changé (quatre éléments, Démocrite, alchimistes, Lavoisier, Davy),
// pourquoi l'aluminium et le calcium sont arrivés si tard, et le vieux rêve de changer le plomb en or.
// Faits sourcés : rayons/atomes/anciens/faits.js (vérifiés par tests/atomes-anciens-check.mjs).
import { el, nombre } from '../../../commun/outils.js';
import { chargerElements, adresseFiche, ADRESSE_TABLEAU } from '../atomes.js';
import { F, src, METHODES, methodeDe } from '../anciens/faits.js';
import { METAUX, ECHELLE, OUTILS, LAVOISIER, EVENEMENTS, CACHES, ARTISAN, MILLIARDS_PAR_GRAMME } from '../anciens/donnees-livre.js';
import CREDITS from '../anciens/images/credits.js';
import { hypothese, noterHypothese } from '../../../commun/hypothese.js';

const ELEMENTS = await chargerElements();
const E = (z) => ELEMENTS[z - 1];
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
/** L'article devant un nom d'élément : « le calcium », « l'aluminium » */
const le = (nom) => (/^[aeiouyéèêh]/i.test(nom) ? 'l\'' : 'le ');
const fiche = (z, texte) => `<a href="${adresseFiche(z)}">${texte || E(z).nom}</a>`;
const MODELES = 'livre.html?l=science/modeles';
const DALTON = `${MODELES}#p9`;
const VRAI_OU_UTILE = 'livre.html?l=science/vrai-ou-utile';
const ETRE_SUR = 'livre.html?l=science/etre-sur';
const BONNE_EXPERIENCE = 'livre.html?l=science/bonne-experience';
const ALLIAGE = mot('alliage', 'Un mélange de métaux fondus ensemble (ou d\'un métal et d\'un peu de carbone). Il a souvent de meilleures qualités que chaque ingrédient seul.');
const NATIF = mot('natif', 'Un métal « natif » se trouve tout pur dans la nature, sans être mélangé à de l\'oxygène ou à autre chose.');
const OXYGENE = mot('oxygène', 'Un gaz de l\'air. Il s\'accroche à beaucoup de métaux : c\'est pour ça que la plupart des métaux sont cachés dans des pierres.');
const MORDANT = mot('mordant', 'Un produit qui « accroche » la couleur au tissu, pour qu\'elle ne parte pas au lavage.');
const ELECTROLYSE = mot('électrolyse', 'Faire passer un courant électrique dans une matière fondue ou dissoute pour la séparer en morceaux plus simples.');
const PREPUB = mot('prépublication', 'Un article que les chercheurs mettent en ligne avant que d\'autres savants l\'aient relu et vérifié.');
const RELECTURE = mot('relecture par d\'autres savants', 'Avant qu\'une revue publie un article, des spécialistes qui n\'ont pas fait le travail le lisent et cherchent les erreurs.');

/** Une image du livre, avec son crédit sous l'image (le zoom le reprend) */
function figure(id, legende) {
  const c = CREDITS[id];
  return el('figure', { class: 'figure-sci an-figure' },
    el('img', { src: `rayons/atomes/anciens/images/${c.fichier}`, alt: legende.replace(/<[^>]*>/g, ''), loading: 'lazy' }),
    el('figcaption', { html: `${legende} <small class="credit">Image : ${c.auteur}, ${c.licence}, <a href="${c.page}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` }));
}
const an = (a) => (a < 0 ? `${nombre(-a)} av. J.-C.` : String(a));
const anneeElement = (z) => (E(z).decouverte === 'Antiquité' ? 'Antiquité' : String(E(z).decouverte));

function appli(zone) {
  const titre = el('h3', { class: 'titre-appli' });
  const corps = el('div', { class: 'corps-sci an-corps' });
  zone.append(titre, corps);
  return {
    zone, corps,
    titre(t) { titre.textContent = t; },
    vider() { clearInterval(this.minuteur); clearTimeout(this.attente); corps.replaceChildren(); },
  };
}

// ====================================================================
//  L'atelier des Anciens : les cartes des matériaux
// ====================================================================
const MATERIAUX = [
  { id: 'metaux', icone: '🥇', nom: 'Sept métaux', dit: 'or, argent, cuivre, étain, plomb, fer, mercure', page: 2 },
  { id: 'alliages', icone: '🔔', nom: 'Bronze, laiton, acier', dit: 'des métaux mélangés', page: 3 },
  { id: 'chaux', icone: '🧱', nom: 'Chaux, mortier, plâtre', dit: 'pour coller les pierres', page: 4 },
  { id: 'alun', icone: '💎', nom: 'L\'alun', dit: 'pour fixer les couleurs', page: 5 },
  { id: 'verre', icone: '🏺', nom: 'Natron, verre, argile', dit: 'vases, vitres, poteries', page: 6 },
  { id: 'couleurs', icone: '🎨', nom: 'Ocre et bleu égyptien', dit: 'des couleurs pour peindre', page: 6 },
  { id: 'soufre', icone: '🌋', nom: 'Le soufre', dit: 'trouvé pur près des volcans', page: 2 },
  { id: 'charbon', icone: '🪵', nom: 'Le charbon de bois', dit: 'le feu qui libère les métaux', page: 2 },
];
function atelier(app, livre, marque = []) {
  app.vider(); app.titre('L\'atelier des Anciens');
  app.corps.append(el('p', { class: 'q-sci' }, 'Il y a plus de 2 000 ans, sans connaître un seul « élément », les artisans savaient déjà fabriquer tout ça. Touche une carte pour aller à sa page.'),
    el('div', { class: 'an-grille' }, MATERIAUX.map((m) => el('button', { class: `an-carte${marque.includes(m.id) ? ' an-marque' : ''}`, onclick: () => livre.allerA(m.page - 1) },
      el('span', { class: 'an-icone' }, m.icone), el('b', {}, m.nom), el('small', {}, m.dit)))));
}

// ====================================================================
//  Les sept métaux
// ====================================================================
function septMetaux(app, livre, { avecPlanetes = false, marque = null } = {}) {
  app.vider(); app.titre(avecPlanetes ? 'Les sept métaux et leurs planètes' : 'Les sept métaux de l\'Antiquité');
  const legende = el('div', { class: 'an-legende' },
    el('span', {}, el('i', { style: { background: METHODES.natif.couleur } }), ' trouvé tout pur'),
    el('span', {}, el('i', { style: { background: METHODES.feu.couleur } }), ' sorti de sa pierre par le feu'));
  app.corps.append(legende, el('div', { class: 'an-metaux' }, METAUX.map((m) => el('div', {
    class: `an-metal${marque && marque !== m.obtenu ? ' an-pale' : ''}`, style: { '--c': METHODES[m.obtenu].couleur },
  },
  el('div', { class: 'an-sym' }, avecPlanetes ? m.symbole : E(m.z).symbole),
  el('div', {}, el('b', { html: fiche(m.z, m.nom.charAt(0).toUpperCase() + m.nom.slice(1)) }),
    avecPlanetes ? el('small', {}, ` = ${m.planete}`) : null,
    el('p', {}, m.comment))))));
  if (!avecPlanetes) app.corps.append(figure('pepite-or', 'Une pépite d\'or : l\'or se trouve tout pur dans la nature.'));
}

// ====================================================================
//  Les alliages : le mélangeur
// ====================================================================
const RECETTES = [
  { a: 'cuivre', b: 'étain', nom: 'bronze', icone: '🔔', image: 'char-solaire', legende: 'Le char solaire de Trundholm (Danemark), en bronze : un cheval qui tire un disque doré.', texte: 'Le <b>bronze</b> : surtout du cuivre, avec environ 12 % d\'étain. Plus dur que le cuivre seul. Inventé vers 3 500 ans avant J.-C. !' },
  { a: 'cuivre', b: 'zinc (dans sa pierre)', nom: 'laiton', icone: '🎺', image: 'laiton-sesterce', legende: 'Une pièce romaine en laiton (un sesterce de l\'empereur Auguste) : les Romains appelaient ce laiton « orichalque ».', texte: 'Le <b>laiton</b> : du cuivre et du zinc. Doré et brillant. Les Romains le faisaient en chauffant le cuivre avec un minerai de zinc, sans connaître le zinc lui-même.' },
  { a: 'fer', b: 'un peu de carbone', nom: 'acier', icone: '⚔️', image: 'acier-wootz', legende: 'Un sabre d\'Inde du Sud en acier « wootz », à côté de son fourreau rouge.', texte: 'L\'<b>acier</b> : du fer avec un tout petit peu de carbone. Le carbone vient du charbon de bois du feu.' },
];
function melangeur(app, livre) {
  app.vider(); app.titre('Le mélangeur de métaux');
  const choix = new Set();
  const res = el('div', { class: 'carte-appli an-resultat' }, 'Choisis deux ingrédients.');
  const photoAlliage = el('div', { class: 'an-photo-alliage' }); // la photo suit l'alliage obtenu ; vide tant qu'il n'y en a pas
  const ING = ['cuivre', 'étain', 'zinc (dans sa pierre)', 'fer', 'un peu de carbone'];
  const boutons = ING.map((i) => el('button', { class: 'an-ing', 'data-ing': i, onclick: () => basculer(i) }, i));
  function basculer(i) {
    if (choix.has(i)) choix.delete(i); else { if (choix.size >= 2) choix.clear(); choix.add(i); }
    for (const b of boutons) b.classList.toggle('actif', choix.has(b.dataset.ing));
    if (choix.size < 2) { res.replaceChildren('Choisis deux ingrédients.'); photoAlliage.replaceChildren(); return; }
    const r = RECETTES.find((x) => choix.has(x.a) && choix.has(x.b));
    if (r) {
      res.replaceChildren(el('span', { class: 'an-gros' }, r.icone), el('span', { html: r.texte }));
      photoAlliage.replaceChildren(figure(r.image, r.legende));
      livre.reussir(`alliage-${r.nom}`); livre.signaler('alliage', r.nom);
    } else { res.replaceChildren('Ce mélange n\'a pas de nom ancien connu. Essaie une autre paire !'); photoAlliage.replaceChildren(); }
  }
  app.melanger = (a, b) => { choix.clear(); basculer(a); basculer(b); };
  app.corps.append(el('div', { class: 'an-ings' }, boutons), res, photoAlliage);
}

// ====================================================================
//  La chaux : du calcaire au mortier
// ====================================================================
const ETAPES_CHAUX = [
  { icone: '🪨', titre: 'Du calcaire', texte: 'Une pierre très courante.', couleur: '#e9e2cf' },
  { icone: '🔥', titre: 'Au four, vers 900 °C', texte: 'Le feu chasse un gaz hors de la pierre.', couleur: '#f3b48a' },
  { icone: '⚪', titre: 'La chaux vive', texte: 'Une poudre blanche. Elle cache du calcium… mais personne ne le savait.', couleur: '#fafafa' },
  { icone: '💧', titre: '+ eau + sable', texte: 'On obtient une pâte : le mortier.', couleur: '#d9e6f2' },
  { icone: '🧱', titre: 'Le mortier durcit', texte: 'Il colle les pierres des murs, des ponts, des aqueducs.', couleur: '#e7d3b0' },
];
function chaux(app, livre) {
  app.vider(); app.titre('De la pierre au mortier');
  let k = 0;
  const cases = ETAPES_CHAUX.map((e, i) => el('div', { class: 'an-etape', style: { background: e.couleur } }, el('span', { class: 'an-gros' }, e.icone), el('b', {}, e.titre), el('small', {}, e.texte), i < ETAPES_CHAUX.length - 1 ? el('span', { class: 'an-fleche', 'aria-hidden': 'true' }, '➜') : null));
  const montrer = () => cases.forEach((c, i) => c.classList.toggle('an-cache', i > k));
  const suivant = el('button', { onclick: () => { k = Math.min(k + 1, cases.length - 1); montrer(); if (k === cases.length - 1) livre.signaler('mortier'); } }, 'Étape suivante ▶');
  const recommencer = el('button', { class: 'petit', onclick: () => { k = 0; montrer(); } }, 'Recommencer');
  app.jouer = () => { k = 0; montrer(); clearInterval(app.minuteur); app.minuteur = setInterval(() => { suivant.click(); if (k >= cases.length - 1) clearInterval(app.minuteur); }, 700); };
  montrer();
  app.corps.append(el('div', { class: 'an-etapes' }, cases), el('div', { class: 'rangee' }, suivant, recommencer),
    figure('four-a-chaux', 'Des fours à chaux en pierre, au pays de Galles : on y cuisait le calcaire.'));
}

// ====================================================================
//  L'alun : fixer les couleurs
// ====================================================================
function alun(app, livre) {
  app.vider(); app.titre('Teindre avec ou sans alun');
  let lavages = 0;
  const tissu = (avec) => el('div', { class: 'an-tissu', 'data-avec': avec ? 'oui' : 'non' }, el('div', { class: 'an-toile' }), el('b', {}, avec ? 'Avec alun' : 'Sans alun'));
  const t1 = tissu(false), t2 = tissu(true);
  const info = el('p', { class: 'q-sci' }, 'Deux tissus trempés dans la même teinture rouge. Lave-les !');
  const maj = () => {
    t1.style.setProperty('--teinte', Math.max(0.08, 1 - lavages * 0.3)); t2.style.setProperty('--teinte', Math.max(0.75, 1 - lavages * 0.05));
    if (lavages >= 3) { info.textContent = 'Sans alun, la couleur part dans l\'eau. Avec l\'alun, elle reste accrochée au tissu.'; livre.signaler('lave'); }
  };
  app.laver = () => { lavages++; maj(); };
  maj();
  app.corps.append(info, el('div', { class: 'an-tissus' }, t1, t2),
    el('div', { class: 'rangee' }, el('button', { onclick: app.laver }, '🫧 Laver'), el('button', { class: 'petit', onclick: () => { lavages = 0; maj(); info.textContent = 'Deux tissus trempés dans la même teinture rouge. Lave-les !'; } }, 'Recommencer')),
    el('p', { class: 'an-note' }, 'Ceci est un dessin pour comprendre le rôle de l\'alun, pas une vraie mesure.'),
    figure('alun', 'Un cristal d\'alun : il contient de l\'aluminium, mais on ne savait pas l\'en sortir.'));
}

// ====================================================================
//  Natron, verre, argile, couleurs
// ====================================================================
function verreCouleurs(app) {
  app.vider(); app.titre('Verre, poteries et couleurs');
  const cartes = [
    ['🧂', 'Le natron', 'Un sel naturel. On s\'en servait pour nettoyer… et pour fabriquer le verre.'],
    ['🏺', 'Le verre', 'Sable + natron + chaux, fondus ensemble. Les Romains en faisaient des vases et des bouteilles.'],
    ['🫙', 'L\'argile', 'On la modèle, puis on la cuit très chaud : elle devient dure, c\'est la poterie.'],
    ['🟫', 'L\'ocre', 'Une terre jaune ou rouge. Sa couleur vient du fer qu\'elle contient.'],
  ];
  app.corps.append(el('div', { class: 'an-grille an-grille-2' }, cartes.map(([i, t, d]) => el('div', { class: 'carte-appli carte-exemple' }, el('div', { class: 'icone-sci' }, i), el('div', {}, el('b', {}, t), el('p', {}, d))))),
    el('div', { class: 'an-deux-images' }, figure('bleu-egyptien', 'Du bleu égyptien en poudre : sable, chaux et cuivre cuits ensemble.'), figure('verre-romain', 'Un flacon en verre romain (entre l\'an 1 et l\'an 200).')));
}

// ====================================================================
//  Jeu : que pouvait fabriquer un artisan romain ?
// ====================================================================
function artisan(app, livre) {
  app.vider(); app.titre('Que pouvait fabriquer un artisan romain ?');
  const score = el('div', { class: 'an-score' });
  const bilans = {};
  const majScore = () => {
    const n = Object.keys(bilans).length, bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${n} hypothèse${n > 1 ? 's' : ''} sur ${ARTISAN.length} objets · ${bons} confirmée${bons > 1 ? 's' : ''}`;
    if (n === ARTISAN.length) { livre.signaler('artisan', bons); if (bons === ARTISAN.length) livre.reussir('artisan'); }
  };
  // Une seule réponse par objet (règle « hypothèse d'abord ») : toucher Oui ou Non verrouille, puis on explique
  const lignes = ARTISAN.map((o, i) => {
    const h = hypothese({
      livre, id: `artisan-${i}`, compact: true, question: '',
      choix: [{ v: 'oui', t: '✔ Oui' }, { v: 'non', t: '✘ Non' }],
      reponse: o.ok ? 'oui' : 'non',
      comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient.' : '🤔 Surprise !'} ${o.ok ? 'Oui :' : 'Non :'} ${o.pourquoi} ${src(o.fait)}`,
      expliquer: () => `${o.pourquoi} ${src(o.fait)}`,
      apres: (b) => { bilans[i] = b.proche; majScore(); },
    });
    return { h, ligne: el('div', { class: 'an-objet', 'data-objet': i }, el('span', { class: 'an-icone' }, o.icone), el('b', {}, o.nom), h.el) };
  });
  app.toutRepondre = () => lignes.forEach(({ h }) => h.montrer());
  app.corps.append(score, el('div', { class: 'an-objets' }, lignes.map((l) => l.ligne)));
  majScore();
}

// ====================================================================
//  Les quatre éléments
// ====================================================================
function quatreElements(app, livre) {
  app.vider(); app.titre('Les quatre éléments d\'Empédocle');
  const E4 = [['🔥', 'Feu', '#e8743b', 160, 40], ['💨', 'Air', '#9cc7e8', 280, 160], ['💧', 'Eau', '#3b7fd0', 160, 280], ['🪨', 'Terre', '#9a7a4a', 40, 160]];
  const svg = `<svg viewBox="0 0 320 320" class="an-svg-4" role="img" aria-label="Les quatre éléments : feu, air, eau, terre">
    <circle cx="160" cy="160" r="112" fill="none" stroke="var(--trait)" stroke-width="3" stroke-dasharray="6 6"/>
    ${E4.map(([i, n, c, x, y]) => `<g class="an-el4" data-el="${n}"><circle cx="${x}" cy="${y}" r="38" fill="${c}" opacity=".85"/><text x="${x}" y="${y + 2}" text-anchor="middle" font-size="28">${i}</text><text x="${x}" y="${y + 26}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${n}</text></g>`).join('')}
    <text x="160" y="166" text-anchor="middle" font-size="15" fill="var(--encre)">tout ?</text></svg>`;
  const exemple = el('div', { class: 'carte-appli' }, 'Touche « Montre-moi » à gauche : un morceau de bois qui brûle, vu avec les lunettes d\'Empédocle.');
  app.bois = () => {
    exemple.innerHTML = '🪵 Le bois brûle : <b>du feu</b> sort (les flammes), <b>de l\'air</b> monte (la fumée), <b>de l\'eau</b> bout parfois au bout de la bûche (la sève), et il reste <b>de la terre</b> (la cendre). Pour un Grec d\'il y a 2 500 ans, c\'était une très bonne explication !';
    livre.signaler('bois');
  };
  app.corps.append(el('div', { html: svg }), exemple);
}

// ====================================================================
//  Démocrite : couper en deux
// ====================================================================
function couper(app, livre) {
  app.vider(); app.titre('Couper un grain d\'or en deux… et encore en deux');
  let n = 0;
  const boite = el('div', { class: 'an-coupe' });
  const info = el('p', { class: 'q-sci' });
  const maj = () => {
    const taille = Math.max(4, 220 / 2 ** (n / 2));
    boite.replaceChildren(el('div', { class: 'an-grain', style: { width: `${taille}px`, height: `${taille}px` } }));
    info.innerHTML = n === 0 ? 'Un grain d\'or. Touche « Couper » !'
      : n < 8 ? `Coupé ${n} fois : il reste 1 morceau sur ${nombre(2 ** n)}.`
        : `Coupé ${n} fois. Trop petit pour le voir ! Démocrite pensait qu'on finit par tomber sur un grain <b>qu'on ne peut plus couper</b> : un <b>atome</b>. Mais il n'avait aucun moyen de le vérifier.`;
    if (n >= 8) livre.signaler('atome');
  };
  app.couper = () => { n++; maj(); };
  maj();
  app.corps.append(info, boite, el('div', { class: 'rangee' }, el('button', { onclick: app.couper }, '✂️ Couper'), el('button', { class: 'petit', onclick: () => { n = 0; maj(); } }, 'Recommencer')));
}

// ====================================================================
//  Les alchimistes : relier métal et planète
// ====================================================================
function planetes(app, livre) {
  app.vider(); app.titre('Relie chaque métal à sa planète');
  const ordrePlanetes = [3, 0, 5, 1, 6, 2, 4].map((i) => METAUX[i]);
  // D'abord les sept paires proposées (on peut changer d'avis), puis on vérifie tout d'un coup : pas d'essai-erreur
  let choisi = null; let verifie = false;
  const paires = new Map(); // métal z → planète z
  const info = el('p', { class: 'q-sci' }, 'Touche un métal, puis la planète que tu lui donnes. Quand les sept paires sont faites, vérifie-les.');
  const indices = el('ul', { class: 'an-indices' },
    el('li', {}, '☉ L\'or brille jaune, comme le Soleil.'),
    el('li', {}, '☽ L\'argent est blanc et pâle, comme la Lune.'),
    el('li', {}, '♂ Mars est la planète rouge : rouge comme la rouille.'),
    el('li', {}, '☿ La planète la plus rapide va avec le métal qui coule et file entre les doigts.'),
    el('li', {}, '♄ Saturne, la plus lente et la plus lointaine, va avec le métal le plus lourd et le plus terne.'),
    el('li', {}, '♀ Le cuivre venait de l\'île de Chypre, l\'île de la déesse Vénus.'));
  const gauche = METAUX.map((m) => el('button', { class: 'an-relie', 'data-metal': m.z, onclick: () => { if (verifie) return; choisi = m; maj(); } }, m.nom));
  const droite = ordrePlanetes.map((m) => el('button', { class: 'an-relie', 'data-planete': m.z, onclick: () => associer(m) }, `${m.symbole} ${m.planete}`));
  const btnVerifier = el('button', { class: 'principal', onclick: () => verifier() }, '🔒 Je vérifie mes 7 paires');
  const resultat = el('div', { class: 'an-objets' });
  function associer(p) {
    if (verifie) return;
    if (!choisi) { info.textContent = 'Choisis d\'abord un métal à gauche.'; return; }
    for (const [mz, pz] of paires) if (pz === p.z) paires.delete(mz); // une planète ne va qu'avec un métal
    paires.set(choisi.z, p.z); choisi = null; maj();
  }
  function verifier(montrer = false) {
    verifie = true;
    const bons = METAUX.filter((m) => paires.get(m.z) === m.z);
    resultat.replaceChildren(...METAUX.map((m) => {
      const pz = paires.get(m.z); const p = METAUX.find((x) => x.z === pz);
      const ok = pz === m.z;
      return el('div', { class: `an-objet ${montrer ? '' : ok ? 'an-bon' : 'an-faux'}` }, el('b', {}, m.nom),
        el('span', {}, montrer ? `${m.symbole} ${m.planete}` : `${ok ? '✔️' : '💡'} ${p ? `${p.symbole} ${p.planete}` : '—'}${ok ? '' : ` → ${m.symbole} ${m.planete}`}`));
    }));
    if (!montrer) {
      info.innerHTML = `${bons.length} paire${bons.length > 1 ? 's' : ''} sur 7 comme les alchimistes. ${bons.length === 7 ? 'Tu as bien lu les indices !' : 'Relis les indices pour celles qui t\'ont surpris : chaque paire a sa raison (couleur, vitesse, île de Vénus…).'} Le mercure porte encore aujourd'hui le nom de sa planète.`;
      noterHypothese(livre, { id: 'planetes', question: 'Relier les sept métaux à leurs planètes', pari: `${bons.length} paires sur 7 justes`, reponse: '7 paires', proche: bons.length === 7 });
      livre.garder('planetes', [...paires]);
      if (bons.length === 7) livre.reussir('planetes');
      livre.signaler('planetes');
    }
    maj();
  }
  function maj() {
    for (const b of gauche) {
      const z = +b.dataset.metal; const pz = paires.get(z);
      b.classList.toggle('actif', !!(choisi && z === choisi.z));
      b.classList.toggle('an-trouve', verifie && pz === z);
      b.textContent = pz ? `${METAUX.find((m) => m.z === z).nom} → ${METAUX.find((m) => m.z === pz).symbole}` : METAUX.find((m) => m.z === z).nom;
      b.disabled = verifie;
    }
    for (const b of droite) { b.classList.toggle('an-pris', [...paires.values()].includes(+b.dataset.planete)); b.disabled = verifie; }
    btnVerifier.disabled = verifie || paires.size < METAUX.length;
  }
  app.toutRelier = () => { if (verifie) return; paires.clear(); for (const m of METAUX) paires.set(m.z, m.z); verifier(true); info.textContent = 'Voici les sept paires des alchimistes.'; };
  app.corps.append(el('details', { class: 'an-lire', open: true }, el('summary', {}, '📚 Ce qu\'on sait (les indices)'), indices), info,
    el('div', { class: 'an-relier' }, el('div', {}, gauche), el('div', {}, droite)),
    el('div', { class: 'rangee' }, btnVerifier, el('button', { class: 'petit', onclick: () => planetes(app, livre) }, 'Recommencer')), resultat);
  maj();
}

// ====================================================================
//  Lavoisier : avait-il raison ?
// ====================================================================
const VERDICTS = {
  element: { nom: 'Vrai élément', icone: '✔️' },
  casse: { nom: 'Cassé plus tard', icone: '🔨' },
  pasMatiere: { nom: 'Pas une matière', icone: '💡' },
};
function lavoisier(app, livre) {
  app.vider(); app.titre('Lavoisier avait-il raison ?');
  const score = el('div', { class: 'an-score' });
  const bilans = {};
  const majScore = () => {
    const bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${Object.keys(bilans).length} hypothèse${Object.keys(bilans).length > 1 ? 's' : ''} sur ${LAVOISIER.length} · ${bons} confirmée${bons > 1 ? 's' : ''}`;
    if (bons === LAVOISIER.length) { livre.reussir('lavoisier'); livre.signaler('lavoisier'); }
  };
  const explication = (c) => (c.verdict === 'element' ? `C'est bien un élément : ${fiche(c.z, E(c.z).nom)}.`
    : c.verdict === 'casse' ? `En ${c.annee}, on en a sorti un métal, le ${fiche(c.z, E(c.z).nom)} (${c.qui}).`
      : 'La lumière et la chaleur ne sont pas des matières : on ne peut pas les peser.');
  const hs = [];
  const lignes = LAVOISIER.map((c, i) => {
    const h = hypothese({
      livre, id: `lavoisier-${i}`, compact: true, question: '',
      choix: Object.entries(VERDICTS).map(([v, d]) => ({ v, t: `${d.icone} ${d.nom}` })),
      reponse: c.verdict,
      comparer: (pari, vrai) => `${pari === vrai ? '👍 Ton hypothèse tient.' : '🤔 Surprise !'} ${explication(c)}`,
      expliquer: () => explication(c),
      apres: (b) => { bilans[i] = b.proche; majScore(); },
    });
    hs.push(h);
    return el('div', { class: 'an-objet', 'data-substance': i }, el('b', {}, c.nom.charAt(0).toUpperCase() + c.nom.slice(1)), h.el);
  });
  app.toutRepondre = () => hs.forEach((h) => h.montrer());
  app.corps.append(score, el('div', { class: 'an-objets' }, lignes), figure('tableau-lavoisier', 'Le « Tableau des substances simples » de Lavoisier, dans son livre de 1789.'));
  majScore();
}

// ====================================================================
//  Davy : la pile casse la chaux
// ====================================================================
function davy(app, livre) {
  app.vider(); app.titre('Davy casse la chaux avec l\'électricité');
  let etape = 0;
  const svg = el('div', { class: 'an-electrolyse' });
  const texte = el('p', { class: 'q-sci' });
  const ETAPES = [
    'La pile de Volta : des disques de cuivre et de zinc empilés, avec des cartons trempés dans de l\'eau salée. Elle donne du courant.',
    'Un peu de chaux mouillée, mélangée à de l\'oxyde de mercure.',
    'Le courant passe dans la chaux…',
    '… et il arrache le calcium à l\'oxygène ! Un métal tout neuf, gris argenté : le calcium (1808).',
  ];
  const dessin = (k) => `<svg viewBox="0 0 320 200" role="img" aria-label="La pile, les fils, la chaux et le calcium">
    <g>${Array.from({ length: 8 }, (_, i) => `<rect x="30" y="${40 + i * 16}" width="50" height="7" fill="#c77a3a"/><rect x="30" y="${47 + i * 16}" width="50" height="7" fill="#9aa3ab"/>`).join('')}<text x="55" y="190" text-anchor="middle" font-size="13" fill="var(--encre)">pile</text></g>
    ${k >= 1 ? '<rect x="200" y="110" width="90" height="50" rx="8" fill="#f4f1ea" stroke="#999"/><text x="245" y="190" text-anchor="middle" font-size="13" fill="var(--encre)">chaux</text>' : ''}
    ${k >= 2 ? `<path d="M80 44 H240 V110" stroke="#c0392b" stroke-width="3" fill="none" class="${k === 2 ? 'an-courant' : ''}"/><path d="M80 166 H180 V140 H210" stroke="#2f6db5" stroke-width="3" fill="none" class="${k === 2 ? 'an-courant' : ''}"/>` : ''}
    ${k >= 3 ? '<circle cx="240" cy="125" r="9" fill="#b8c2cc" stroke="#555"/><circle cx="258" cy="140" r="6" fill="#b8c2cc" stroke="#555"/><text x="250" y="96" text-anchor="middle" font-size="14" font-weight="700" fill="var(--encre)">calcium !</text>' : ''}
  </svg>`;
  const maj = () => { svg.innerHTML = dessin(etape); texte.textContent = ETAPES[etape]; if (etape === 3) livre.signaler('calcium'); };
  app.jouer = () => { etape = 0; maj(); clearInterval(app.minuteur); app.minuteur = setInterval(() => { etape++; maj(); if (etape >= 3) clearInterval(app.minuteur); }, 900); };
  maj();
  app.corps.append(texte, svg, el('div', { class: 'rangee' }, el('button', { onclick: () => { etape = Math.min(3, etape + 1); maj(); } }, 'Étape suivante ▶'), el('button', { class: 'petit', onclick: () => { etape = 0; maj(); } }, 'Recommencer')),
    el('div', { class: 'an-deux-images' }, figure('davy', 'Humphry Davy, peint par Thomas Lawrence.'), figure('pile-volta', 'Une pile de Volta : des rondelles de cuivre et de zinc empilées.')));
}

// ====================================================================
//  L'échelle : qui s'accroche le plus à l'oxygène ?
// ====================================================================
function echelle(app, livre) {
  app.vider(); app.titre('Qui s\'accroche le plus à l\'oxygène ?');
  const lignes = ECHELLE.map((r, i) => {
    const e = E(r.z), o = OUTILS[r.outil], a = anneeElement(r.z);
    return el('div', { class: 'an-barreau', 'data-outil': r.outil, style: { '--c': o.couleur, '--l': `${100 - i * 6}%` } },
      el('span', { class: 'an-symb', html: fiche(r.z, e.symbole) }),
      el('span', { class: 'an-barre' }, el('span', {}, e.nom)),
      el('span', { class: 'an-outil', title: o.nom }, o.icone),
      el('span', { class: `an-an${a === 'Antiquité' ? ' an-antique' : ''}` }, a));
  });
  const lire = el('details', { class: 'an-lire', open: true }, el('summary', {}, 'Comment lire ce dessin ?'),
    el('ul', {},
      el('li', {}, 'Chaque ligne est un métal. ', el('b', {}, 'En haut'), ' : il s\'accroche très fort à l\'oxygène. ', el('b', {}, 'En bas'), ' : presque pas.'),
      el('li', {}, 'La longueur de la barre suit cet ordre : plus elle est longue, plus le métal s\'accroche.'),
      el('li', {}, 'L\'icône dit l\'outil qu\'il faut pour libérer le métal : ', ...Object.values(OUTILS).flatMap((x) => [`${x.icone} ${x.nom}`, ' · ']).slice(0, -1), '.'),
      el('li', {}, 'À droite : l\'année où on a obtenu le métal pour la première fois.')));
  app.marquer = (outil) => lignes.forEach((l) => l.classList.toggle('an-pale', !!outil && l.dataset.outil !== outil));
  app.corps.append(el('div', { class: 'an-echelle' }, el('div', { class: 'an-axe' }, '⬆ s\'accroche plus'), lignes, el('div', { class: 'an-axe' }, '⬇ s\'accroche moins')), lire,
    el('div', { class: 'rangee' }, Object.entries(OUTILS).map(([k, x]) => el('button', { class: 'petit', onclick: () => { app.marquer(k); livre.signaler('outil', k); } }, `${x.icone} ${x.nom}`)), el('button', { class: 'petit', onclick: () => app.marquer(null) }, 'Tout')));
}

// ====================================================================
//  La frise des découvertes
// ====================================================================
function frise(app, livre) {
  app.vider(); app.titre('118 éléments : quand et comment on les a trouvés');
  const W = 760, H = 330, X0 = 92, X1 = 744, BAS = 280, R = 7.5, A0 = 1660, A1 = 2020, PAS = 10;
  const x = (a) => X0 + ((a - A0) / (A1 - A0)) * (X1 - X0);
  const piles = new Map();
  const points = ELEMENTS.map((e) => {
    const antique = e.decouverte === 'Antiquité';
    const cle = antique ? 'A' : Math.floor(e.decouverte / PAS) * PAS;
    const k = piles.get(cle) || 0; piles.set(cle, k + 1);
    return { e, m: methodeDe(e.z), cx: antique ? 40 : x(cle + PAS / 2), cy: BAS - R - k * (2 * R + 1) };
  });
  const graduations = [1700, 1750, 1800, 1850, 1900, 1950, 2000];
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="an-frise" role="img" aria-label="Chaque élément est un rond, placé selon l'année où on l'a trouvé et colorié selon la façon dont on l'a trouvé">
    <rect x="14" y="20" width="52" height="${BAS - 20}" fill="var(--papier-ombre)" rx="6"/>
    <line x1="${X0 - 6}" y1="${BAS}" x2="${X1}" y2="${BAS}" stroke="var(--encre-douce)"/>
    ${graduations.map((g) => `<line x1="${x(g)}" y1="${BAS}" x2="${x(g)}" y2="${BAS + 6}" stroke="var(--encre-douce)"/><text x="${x(g)}" y="${BAS + 22}" text-anchor="middle" font-size="14" fill="var(--encre)">${g}</text>`).join('')}
    <text x="40" y="${BAS + 22}" text-anchor="middle" font-size="12" fill="var(--encre)">Antiquité</text>
    <text x="${(X0 + X1) / 2}" y="${H - 4}" text-anchor="middle" font-size="13" fill="var(--encre-douce)">année de découverte (un paquet de ronds = 10 ans)</text>
    ${points.map((p) => `<g class="an-pt" data-z="${p.e.z}" data-m="${p.m}" tabindex="0"><circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${R}" fill="${METHODES[p.m].couleur}"/><text x="${p.cx.toFixed(1)}" y="${(p.cy + 3).toFixed(1)}" text-anchor="middle" font-size="7.5" fill="#fff" font-weight="700">${p.e.symbole}</text></g>`).join('')}
  </svg>`;
  const info = el('div', { class: 'at-info' }, 'Touche un rond pour savoir quel élément c\'est.');
  const boite = el('div', { class: 'an-frise-boite', html: svg });
  boite.addEventListener('click', (ev) => {
    const g = ev.target.closest('.an-pt'); if (!g) return;
    const e = E(+g.dataset.z), m = METHODES[g.dataset.m];
    info.replaceChildren(el('b', {}, `${e.symbole} · ${e.nom}`), ` — ${e.decouverte === 'Antiquité' ? 'connu depuis l\'Antiquité' : `en ${e.decouverte}`} — ${m.icone} ${m.court} `, el('a', { class: 'bouton', href: adresseFiche(e.z) }, 'Fiche ▶'));
    boite.querySelectorAll('.an-pt.choisi').forEach((x) => x.classList.remove('choisi')); g.classList.add('choisi');
  });
  const filtres = el('div', { class: 'an-legende an-filtres' }, Object.entries(METHODES).map(([k, m]) => el('button', { class: 'petit', 'data-m': k, onclick: () => app.montrer(k) }, el('i', { style: { background: m.couleur } }), ` ${m.icone} ${m.nom} (${points.filter((p) => p.m === k).length})`)),
  el('button', { class: 'petit', onclick: () => app.montrer(null) }, 'Tous'));
  app.montrer = (k) => {
    boite.querySelectorAll('.an-pt').forEach((g) => g.classList.toggle('an-pale', !!k && g.dataset.m !== k));
    filtres.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('actif', b.dataset.m === k));
    if (k) livre.signaler('methode', k);
  };
  const lire = el('details', { class: 'an-lire' }, el('summary', {}, 'Comment lire ce dessin ?'),
    el('ul', {},
      el('li', {}, 'Chaque ', el('b', {}, 'rond'), ' est un élément (son symbole est écrit dedans).'),
      el('li', {}, 'Plus un rond est ', el('b', {}, 'à droite'), ', plus on l\'a trouvé tard. La colonne grise à gauche : ceux qu\'on connaissait déjà dans l\'Antiquité.'),
      el('li', {}, 'Les ronds trouvés pendant les mêmes 10 ans sont ', el('b', {}, 'empilés'), ' : une pile haute = beaucoup de découvertes en peu de temps.'),
      el('li', {}, 'La ', el('b', {}, 'couleur'), ' dit comment on l\'a trouvé. Touche une couleur dans la légende pour ne voir qu\'elle.')));
  app.corps.append(boite, info, filtres, lire);
}

// ====================================================================
//  L'aluminium, plus cher que l'or
// ====================================================================
const HISTOIRE_ALU = [
  { an: 1807, prix: 'inconnu', texte: 'Davy devine qu\'un métal se cache dans l\'alun. Il le baptise « aluminium », d\'après <i>alumen</i>, le nom latin de l\'alun.', fait: 'davyNom' },
  { an: 1825, prix: 'introuvable', texte: 'Ørsted obtient un peu d\'aluminium encore impur. Deux ans plus tard, Wöhler en fait du pur… mais en toute petite quantité.', fait: 'oersted' },
  { an: 1855, prix: 'plus cher que l\'or', texte: 'L\'aluminium coûte plus cher que l\'or ! À l\'Exposition universelle de Paris, on montre des lingots d\'aluminium à côté des bijoux de la couronne de France. On raconte que l\'empereur Napoléon III gardait ses rares couverts en aluminium pour ses invités les plus importants.', fait: 'expo1855' },
  { an: 1884, prix: 'comme l\'argent', texte: 'On pose une petite pyramide d\'aluminium de 2,83 kg tout en haut du monument à Washington. À cette époque, l\'aluminium coûte à peu près autant que l\'argent.', fait: 'washington', image: 'pyramidion' },
  { an: 1886, prix: 'bon marché', texte: 'Charles Hall (aux États-Unis) et Paul Héroult (en France), tous les deux âgés de 22 ans, trouvent chacun de leur côté comment sortir l\'aluminium avec l\'électricité, en grande quantité. Son prix s\'effondre.', fait: 'hallHeroult' },
];
function aluminium(app, livre) {
  app.vider(); app.titre('L\'aluminium : de trésor à papier d\'emballage');
  let k = 0;
  const NIVEAUX = ['bon marché', 'comme l\'argent', 'plus cher que l\'or'];
  const carte = el('div', { class: 'carte-appli an-alu' });
  const jauge = el('div', { class: 'an-jauge' }, NIVEAUX.slice().reverse().map((n) => el('div', { 'data-n': n }, n)));
  const frise_ = el('div', { class: 'an-annees' }, HISTOIRE_ALU.map((h, i) => el('button', { class: 'petit', onclick: () => { k = i; maj(); } }, String(h.an))));
  const maj = () => {
    const h = HISTOIRE_ALU[k];
    carte.replaceChildren(...[el('b', { class: 'an-gros' }, String(h.an)), el('p', { html: `${h.texte} ${src(h.fait)}` }), h.image ? figure(h.image, 'On pose la pointe en aluminium du monument à Washington, en décembre 1884 (gravure de l\'époque).') : null].filter(Boolean));
    jauge.querySelectorAll('div').forEach((d) => d.classList.toggle('actif', d.dataset.n === h.prix));
    frise_.querySelectorAll('button').forEach((b, i) => b.classList.toggle('actif', i === k));
    if (k === HISTOIRE_ALU.length - 1) livre.signaler('alu1886');
  };
  app.aller = (i) => { k = i; maj(); };
  maj();
  app.corps.append(frise_, el('div', { class: 'an-alu-ligne' }, el('div', {}, el('small', {}, 'Le prix de l\'aluminium'), jauge), carte),
    el('div', { class: 'rangee' }, el('button', { onclick: () => { k = Math.min(k + 1, HISTOIRE_ALU.length - 1); maj(); } }, 'Et ensuite ? ▶')));
}

// ====================================================================
//  Jeu : quand a-t-on su ?
// ====================================================================
function quandAtOnSu(app, livre) {
  app.vider(); app.titre('Quand a-t-on su ? Range du plus ancien au plus récent');
  const melange = [4, 1, 6, 0, 3, 5, 2].map((i) => EVENEMENTS[i]);
  // L'enfant range tout, puis vérifie une seule fois : on compare son ordre au vrai, sans « essaie encore »
  const ordre = []; let verifie = false;
  const info = el('p', { class: 'q-sci' }, 'Touche les moments dans l\'ordre, du plus ancien au plus récent. Touche un moment déjà rangé pour le retirer.');
  const rangee = el('ol', { class: 'an-ordre' });
  const btn = el('button', { class: 'principal', onclick: () => verifier() }, '🔒 Je vérifie mon ordre');
  const cartes = melange.map((e) => el('button', { class: 'an-evt', onclick: () => basculer(e) }, `${e.icone} ${e.texte}`));
  function basculer(e) {
    if (verifie) return;
    const k = ordre.indexOf(e);
    if (k >= 0) ordre.splice(k, 1); else ordre.push(e);
    maj();
  }
  function maj() {
    cartes.forEach((c, i) => { const k = ordre.indexOf(melange[i]); c.classList.toggle('an-trouve', k >= 0); c.dataset.rang = k >= 0 ? k + 1 : ''; c.disabled = verifie; });
    if (!verifie) rangee.replaceChildren(...ordre.map((e) => el('li', {}, `${e.icone} ${e.texte}`)));
    btn.disabled = verifie || ordre.length < EVENEMENTS.length;
  }
  function verifier(montrer = false) {
    verifie = true;
    const bien = ordre.filter((e, k) => e === EVENEMENTS[k]).length;
    rangee.replaceChildren(...EVENEMENTS.map((e, k) => el('li', { class: montrer ? '' : ordre[k] === e ? 'an-bon' : 'an-faux', html: `<b>${an(e.an)}</b> · ${e.icone} ${e.texte} ${src(e.fait)}${!montrer && ordre[k] !== e ? ` <small>(tu avais mis ici : ${ordre[k].icone} ${ordre[k].texte})</small>` : ''}` })));
    if (!montrer) {
      const avant = ordre.findIndex((e) => e.an > 0) < ordre.findLastIndex((e) => e.an < 0);
      info.innerHTML = `${bien} moment${bien > 1 ? 's' : ''} sur ${EVENEMENTS.length} à la bonne place. ${bien === EVENEMENTS.length ? 'Tout est dans l\'ordre !' : avant ? 'Indice pour la suite : tout ce qui est « av. J.-C. » vient avant l\'an 1, et 3 500 av. J.-C. est le plus ancien.' : 'Regarde les dates : elles disent pourquoi chaque moment est à sa place.'}`;
      noterHypothese(livre, { id: 'quand', question: 'Ranger sept moments du plus ancien au plus récent', pari: `${bien} sur ${EVENEMENTS.length} à la bonne place`, reponse: `${EVENEMENTS.length} sur ${EVENEMENTS.length}`, proche: bien === EVENEMENTS.length });
      if (bien === EVENEMENTS.length) livre.reussir('quand');
      livre.signaler('quand');
    } else info.textContent = 'Voici le bon ordre.';
    maj();
  }
  app.ranger = () => { if (verifie) return; ordre.splice(0, ordre.length, ...EVENEMENTS); verifier(true); };
  app.corps.append(info, el('div', { class: 'an-evts' }, cartes), rangee,
    el('div', { class: 'rangee' }, btn, el('button', { class: 'petit', onclick: () => quandAtOnSu(app, livre) }, 'Recommencer')));
  maj();
}

// ====================================================================
//  Jeu : l'élément caché
// ====================================================================
function caches(app, livre) {
  app.vider(); app.titre('Quel élément se cache dedans ?');
  const score = el('div', { class: 'an-score' });
  const bilans = {};
  const majScore = () => {
    const bons = Object.values(bilans).filter(Boolean).length;
    score.textContent = `${Object.keys(bilans).length} hypothèse${Object.keys(bilans).length > 1 ? 's' : ''} sur ${CACHES.length} · ${bons} confirmée${bons > 1 ? 's' : ''}`;
    if (bons === CACHES.length) { livre.reussir('caches'); livre.signaler('caches'); }
  };
  const hs = [];
  const lignes = CACHES.map((c, i) => {
    const h = hypothese({
      livre, id: `cache-${i}`, compact: true, question: '',
      choix: c.choix.map((z) => ({ v: z, t: `${E(z).symbole} ${E(z).nom}` })),
      reponse: c.z,
      comparer: (pari, vrai) => (pari === vrai ? `👍 Ton hypothèse tient : c'est bien ${le(E(c.z).nom)}${fiche(c.z)}. ${src(c.fait)}` : `🤔 Ce n'est pas ${le(E(pari).nom)}${E(pari).nom} : c'est ${le(E(c.z).nom)}${fiche(c.z)}. ${src(c.fait)}`),
      expliquer: () => `C'est ${le(E(c.z).nom)}${fiche(c.z)}. ${src(c.fait)}`,
      apres: (b) => { bilans[i] = b.proche; majScore(); },
    });
    hs.push(h);
    return el('div', { class: 'an-objet', 'data-cache': i }, el('span', { class: 'an-icone' }, c.icone), el('b', {}, c.nom), h.el);
  });
  app.toutTrouver = () => hs.forEach((h) => h.montrer());
  app.corps.append(score, el('div', { class: 'an-objets' }, lignes));
  majScore();
}

// ====================================================================
//  Le rêve des alchimistes : l'échelle des masses
// ====================================================================
const MARCHES = [
  { nom: '1 gramme', g: 1, ex: 'notre repère' },
  { nom: '1 milligramme', g: 1e-3, ex: '1 000 fois moins' },
  { nom: '1 microgramme', g: 1e-6, ex: 'encore 1 000 fois moins' },
  { nom: '1 nanogramme', g: 1e-9, ex: 'encore 1 000 fois moins' },
  { nom: '29 picogrammes', g: 29e-12, ex: 'tout l\'or fait au LHC de 2015 à 2018', or: true },
];
function reveAlchimistes(app, livre) {
  app.vider(); app.titre('Changer le plomb en or : c\'est possible… mais combien ?');
  const lignes = MARCHES.map((m) => {
    const l = Math.max(2, 100 + Math.log10(m.g) * 7.5); // la barre perd la même longueur à chaque marche de 1 000
    return el('div', { class: `an-marche${m.or ? ' an-or' : ''}` }, el('b', {}, m.nom), el('span', { class: 'an-barre-masse', style: { width: `${l}%` } }), el('small', {}, m.ex));
  });
  const atome = `<svg viewBox="0 0 320 90" class="an-atomes" role="img" aria-label="Plomb 82 protons, moins 3 protons, donne or 79 protons">
    <circle cx="45" cy="45" r="32" fill="#7d8790"/><text x="45" y="42" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">Pb</text><text x="45" y="60" text-anchor="middle" fill="#fff" font-size="11">82</text>
    <text x="118" y="40" text-anchor="middle" font-size="13" fill="var(--encre)">− 3 protons</text><path d="M88 50 H150" stroke="var(--encre)" stroke-width="2" marker-end="url(#fl)"/>
    <defs><marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--encre)"/></marker></defs>
    <circle cx="190" cy="45" r="31" fill="#d4a017"/><text x="190" y="42" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">Au</text><text x="190" y="60" text-anchor="middle" fill="#fff" font-size="11">79</text>
    <text x="232" y="40" font-size="12" fill="var(--encre)">or,</text><text x="232" y="56" font-size="12" fill="var(--encre)">un instant</text></svg>`;
  const lire = el('details', { class: 'an-lire', open: true }, el('summary', {}, 'Comment lire ces barres ?'),
    el('ul', {},
      el('li', {}, 'Chaque barre est une masse. À chaque marche, on ', el('b', {}, 'divise par 1 000'), ' : la barre raccourcit toujours du même bout.'),
      el('li', {}, 'Si on dessinait les vraies longueurs, la barre de l\'or du LHC serait invisible : il en faudrait ', el('b', {}, `environ ${MILLIARDS_PAR_GRAMME} milliards`), ' de fois plus pour faire 1 gramme.')));
  app.montrerOr = () => {
    lignes.forEach((l) => l.classList.toggle('an-pale', !l.classList.contains('an-or')));
    livre.signaler('masses');
    app.attente = setTimeout(() => lignes.forEach((l) => l.classList.toggle('an-pale', false)), 1500);
  };
  app.corps.append(el('div', { html: atome }), el('div', { class: 'an-marches' }, lignes), lire);
}

const QUESTIONS = [
  { q: 'Qui l\'annonce ?', r: 'L\'entreprise elle-même, dans son propre article et sur son site. Ce n\'est pas une équipe extérieure qui a vérifié.', fait: 'marathonSite' },
  { q: 'D\'autres savants l\'ont-ils relu ?', r: `Pas encore à l'annonce : c'est une ${PREPUB}, pas encore passée par la ${RELECTURE}.`, fait: 'marathonPasRelu' },
  { q: 'Est-ce mesuré ?', r: 'Non : c\'est <b>calculé</b> par ordinateur. Et les centrales à fusion dont il parle sont pour le futur.', fait: 'marathonSimulation', fait2: 'marathonFutur' },
  { q: 'Quelles limites ?', r: 'Il faut trier le mercure : la bonne sorte, le mercure 198, n\'est que 10 % du mercure naturel.', fait: 'marathon198' },
  { q: 'Et cet or, il est comme l\'autre ?', r: 'Au début, il serait un peu radioactif. Il faudrait le ranger de 7 à 17 ans, jusqu\'à ce qu\'il soit moins radioactif… qu\'une banane !', fait: 'marathonAttente', fait2: 'marathonBanane' },
];
function annonce(app, livre) {
  app.vider(); app.titre('Les questions d\'un esprit scientifique');
  const ouvertes = new Set();
  const cartes = QUESTIONS.map((x, i) => {
    const r = el('div', { class: 'an-pourquoi' });
    const b = el('button', { class: 'an-question', onclick: () => ouvrir(i) }, `❓ ${x.q}`);
    function ouvrir(k) {
      r.innerHTML = `${x.r} ${src(x.fait)}${x.fait2 ? ` ${src(x.fait2)}` : ''}`;
      b.classList.add('actif'); ouvertes.add(k);
      if (ouvertes.size === QUESTIONS.length) { livre.signaler('annonce'); livre.reussir('annonce'); }
    }
    return el('div', { class: 'an-objet' }, b, r);
  });
  app.toutOuvrir = () => cartes.forEach((c) => c.querySelector('button').click());
  app.corps.append(el('div', { class: 'an-objets' }, cartes),
    el('div', { class: 'carte-appli an-verdict' }, el('b', {}, 'Prépublication ou article relu ?'),
      el('p', { html: 'L\'or du CERN a été <b>mesuré</b>, et l\'article est paru dans une revue après relecture. L\'or de Marathon Fusion est un <b>calcul</b> en prépublication. Les deux sont intéressants, mais on ne leur fait pas la même confiance.' })));
}

// ====================================================================
//  Le livre
// ====================================================================
export default {
  titre: 'Les matériaux des Anciens',
  sousTitre: 'ce qu\'on savait faire avant de connaître les atomes',

  monter(zone) { return appli(zone); },

  pages: [
    {
      chapitre: 'Les matériaux', titre: 'Avant le tableau',
      texte: `<p>Aujourd'hui, on connaît <a href="${ADRESSE_TABLEAU}">118 éléments</a>. Mais il y a 2 000 ans, personne n'avait jamais entendu parler du calcium ou de l'aluminium.</p>
        <p>Pourtant, les artisans de l'Antiquité fabriquaient déjà des statues en métal, des murs solides, du verre, des teintures, des peintures…</p>
        <p>Ce livre raconte ce qu'ils utilisaient, et comment, petit à petit, on a découvert les <b>éléments cachés</b> dans ces matériaux.</p>
        <button class="montre" data-action="metaux">Montre-moi les métaux</button>`,
      entree(app, livre) { atelier(app, livre); },
      actions: { metaux(app, livre) { atelier(app, livre, ['metaux', 'alliages']); } },
    },
    {
      chapitre: 'Les matériaux', titre: 'Les sept métaux',
      texte: `<p>Dans l'Antiquité, on connaissait <b>sept métaux</b> : l'or, l'argent, le cuivre, l'étain, le plomb, le fer et le mercure ${src('septMetaux')}.</p>
        <p>Pourquoi ceux-là ? Parce qu'ils étaient <b>faciles à obtenir</b> :</p>
        <p>🪨 l'or et l'argent se trouvent souvent tout purs : on dit qu'ils sont ${NATIF}s ${src('natifs')} ;</p>
        <p>🔥 les autres sont cachés dans des pierres, accrochés à de l'${OXYGENE}. Un feu de <b>charbon de bois</b> vers 900 °C suffit à leur arracher cet oxygène ${src('etainFerCharbon')}. Le mercure sort même d'une pierre rouge chauffée vers 500 °C ${src('mercureChauffe')}.</p>
        <p>On connaissait aussi le <b>soufre</b>, qu'on trouve tout pur près des volcans ${src('soufreVolcans')}, et le <b>charbon de bois</b>, fait de carbone, qu'on obtient en chauffant fort du bois ${src('charbonDeBois')}.</p>
        <button class="montre" data-action="natifs">Montre-moi ceux qu'on trouve purs</button> <button class="montre" data-action="feu">Ceux qu'il faut chauffer</button>`,
      entree(app, livre) { septMetaux(app, livre); },
      actions: { natifs(app, livre) { septMetaux(app, livre, { marque: 'natif' }); }, feu(app, livre) { septMetaux(app, livre, { marque: 'feu' }); } },
    },
    {
      chapitre: 'Les matériaux', titre: 'Mélanger les métaux',
      texte: `<p>Un ${ALLIAGE}, c'est un mélange de métaux fondus ensemble. Il est souvent meilleur que chaque métal seul.</p>
        <p>Le plus célèbre : le <b>bronze</b>, du cuivre avec un peu d'étain ${src('bronzeRecette')}. Il est plus dur que le cuivre ${src('bronzeDur')}. On en fabrique depuis environ 3 500 ans avant J.-C. ${src('bronzeAn')} : c'est l'<b>âge du bronze</b>.</p>
        <p>Le <b>laiton</b> : du cuivre et du zinc ${src('laiton')}. Les Romains le fabriquaient avec un minerai de zinc ${src('laitonRomain')}, sans savoir que le zinc était un métal à part ${src('autresAntiques')}.</p>
        <p>L'<b>acier</b> : du fer avec un peu de carbone ${src('acier')}.</p>
        <p>Essaie le mélangeur à droite !</p>
        <button class="montre" data-action="bronze">Montre-moi le bronze</button>
        <div data-quand="alliage" class="cache encadre retiens">Les Anciens savaient <b>faire</b> ces mélanges sans savoir <b>de quoi</b> était fait chaque métal.</div>`,
      entree(app, livre) { melangeur(app, livre); },
      actions: { bronze(app) { app.melanger('cuivre', 'étain'); } },
    },
    {
      chapitre: 'Les matériaux', titre: 'La chaux : coller les pierres',
      texte: `<p>Depuis la préhistoire, on cuit une pierre très courante, le <b>calcaire</b>, dans un four à chaux ${src('chauxPrehistoire')}. Vers 900 °C, elle devient une poudre blanche : la <b>chaux vive</b> ${src('chauxFour')}.</p>
        <p>Avec de l'eau et du sable, la chaux fait du <b>mortier</b>, une pâte qui colle les pierres ${src('chauxMortier')}. Le béton des Romains, avec de la chaux, était utilisé partout dès 150 ans avant J.-C. ${src('betonRomain')}.</p>
        <p>Les Égyptiens faisaient du <b>plâtre</b> en cuisant une autre pierre, le gypse ${src('platreEgypte')}.</p>
        <p>Le secret : la chaux contient un élément, le ${fiche(20, 'calcium')}. Son nom vient d'ailleurs du latin <i>calx</i>, la chaux ${src('chauxCalcium')}. Mais pour le sortir de la chaux, il a fallu attendre <b>1808</b> et l'électricité.</p>
        <button class="montre" data-action="jouer">Montre-moi le four à chaux</button>
        <div data-quand="mortier" class="cache encadre retiens">Ce qu'on connaissait dans l'Antiquité, c'est la <b>chaux</b>, pas le <b>métal calcium</b>.</div>`,
      entree(app, livre) { chaux(app, livre); },
      actions: { jouer(app) { app.jouer(); } },
    },
    {
      chapitre: 'Les matériaux', titre: 'L\'alun : fixer les couleurs',
      texte: `<p>L'<b>alun</b> est un sel qui forme de jolis cristaux. Depuis l'Antiquité, il sert à rendre l'eau trouble plus claire et surtout à <b>teindre</b> les tissus ${src('alunMordant')}.</p>
        <p>C'est un ${MORDANT} : il accroche la teinture au tissu. Du Moyen Âge au XVIII<sup>e</sup> siècle, c'était un commerce très important ${src('alunTeinture')}.</p>
        <p>L'alun cache de l'${fiche(13, 'aluminium')}. Le nom « aluminium » vient même du latin <i>alumen</i>, l'alun ${src('davyNom')}. Mais le métal n'a été obtenu qu'en <b>1825</b> ${src('oersted')}.</p>
        <button class="montre" data-action="laver">Montre-moi le lavage</button>
        <div data-quand="lave" class="cache encadre retiens">Dans l'Antiquité, on connaissait l'<b>alun</b>, pas le <b>métal aluminium</b>.</div>`,
      entree(app, livre) { alun(app, livre); },
      actions: { laver(app) { app.laver(); app.laver(); app.laver(); } },
    },
    {
      chapitre: 'Les matériaux', titre: 'Verre, poteries et couleurs',
      texte: `<p>Le <b>natron</b> est un sel naturel. Les Romains le fondaient avec du <b>sable</b> et de la <b>chaux</b> pour faire du verre ${src('natronVerre')}. Il a donné son symbole au ${fiche(11, 'sodium')} : <b>Na</b>, pour <i>natrium</i> ${src('natronNa')}.</p>
        <p>La <b>poterie</b> : de l'argile modelée, puis cuite à haute température pour la rendre dure ${src('poterie')}.</p>
        <p>Les couleurs : l'<b>ocre</b>, une terre jaune ou rouge qui contient du ${fiche(26, 'fer')} ${src('ocre')}, et le <b>bleu égyptien</b>, le tout premier pigment <b>fabriqué</b> : du sable, de la chaux et du cuivre cuits ensemble ${src('bleuEgyptien')}.</p>`,
      entree(app) { verreCouleurs(app); },
    },
    {
      chapitre: 'Les matériaux', titre: 'Le défi de l\'artisan romain',
      texte: `<p>Imagine un artisan romain, il y a 2 000 ans. Il connaît les sept métaux, la chaux, l'alun, le natron, l'argile.</p>
        <p>Pour chaque objet à droite : <b>pouvait-il le fabriquer ?</b> Une seule réponse par objet : réfléchis avant de toucher.</p>
        <p>Ce qu'on sait : il peut utiliser tout ce qu'on <b>trouve</b> ou qu'on <b>cuit</b> au feu. Mais il n'a pas d'électricité.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>
        <div data-quand="artisan" class="cache encadre">Les objets impossibles ont tous besoin d'un métal qu'on n'a su sortir qu'avec l'électricité… ou de l'électricité elle-même.</div>`,
      entree(app, livre) { artisan(app, livre); },
      actions: { tout(app) { app.toutRepondre(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Les quatre éléments',
      texte: `<p>Mais <b>de quoi</b> est fait le monde ? Vers 450 avant J.-C., le Grec <b>Empédocle</b> propose : de <b>quatre éléments</b>, le feu, la terre, l'air et l'eau ${src('empedocle')}. Aristote reprend et range cette idée ${src('aristote')}.</p>
        <p>C'était faux… et pourtant <b>utile</b> : elle aidait à ranger et à décrire ce qu'on voyait. Pendant 2 000 ans, on l'a utilisée, jusqu'à ce qu'on commence à la tester par des expériences, au XVII<sup>e</sup> siècle ${src('quatreTeste')}.</p>
        <p>Un modèle peut être faux et utile : c'est l'idée du livre <a href="${VRAI_OU_UTILE}">Vrai ou utile ?</a>.</p>
        <button class="montre" data-action="bois">Montre-moi un bout de bois</button>`,
      entree(app, livre) { quatreElements(app, livre); },
      actions: { bois(app) { app.bois(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Démocrite : l\'atome sans expérience',
      texte: `<p>À la même époque, un autre Grec, <b>Démocrite</b> (vers 460 – vers 370 avant J.-C.) ${src('democrite')}, a une idée étonnante.</p>
        <p>Si on coupe un morceau de matière en deux, puis encore en deux, et encore… on finit par tomber sur des grains <b>qu'on ne peut plus couper</b>. Il les appelle les <b>atomes</b>. Pour lui, ils sont trop petits pour qu'on les voie ${src('democriteAtomes')}.</p>
        <p>Une bonne idée… mais <b>sans expérience</b> pour la prouver. Il faudra attendre plus de 2 000 ans et <a href="${DALTON}">John Dalton</a> pour que l'atome devienne une vraie théorie testée.</p>
        <button class="montre" data-action="couper">Montre-moi : coupe 8 fois</button>
        <div data-quand="atome" class="cache encadre retiens">Une idée n'est pas une preuve : il faut une <b>expérience</b> pour savoir si elle est vraie. Les <a href="${MODELES}">modèles de l'atome</a> racontent la suite.</div>`,
      entree(app, livre) { couper(app, livre); },
      actions: { couper(app) { for (let k = 0; k < 8; k++) app.couper(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Les alchimistes et les planètes',
      texte: `<p>Pendant des siècles, les <b>alchimistes</b> ont rêvé de changer le plomb en or ${src('alchimistesReve')}.</p>
        <p>Pour eux, chacun des sept métaux est lié à l'un des sept astres qu'on voit bouger dans le ciel ${src('planetes')}. L'or va avec le Soleil, l'argent avec la Lune, le plomb avec Saturne ${src('planetesSures')}.</p>
        <p>Il en reste une trace : le <b>mercure</b> porte encore le nom de sa planète ${src('mercureNom')} !</p>
        <p>Ils n'ont jamais réussi. La suite de l'histoire est à la fin de ce livre !</p>
        <p>À droite : lis les indices, propose les sept paires, puis vérifie-les toutes d'un coup.</p>
        <button class="montre" data-action="relier">Montre-moi les sept paires</button>`,
      entree(app, livre) { planetes(app, livre); },
      actions: { relier(app) { app.toutRelier(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Lavoisier : ce qu\'on ne peut pas casser',
      texte: `<p>En <b>1789</b>, le Français <b>Antoine Lavoisier</b> publie un livre de chimie ${src('lavoisier1789')} avec une idée nouvelle : une <b>substance simple</b>, c'est ce qu'aucune méthode connue n'arrive à casser en morceaux plus simples ${src('lavoisierDef')}.</p>
        <p>Il en dresse la liste : <b>33</b> substances. Aujourd'hui, seules 23 sont de vrais éléments ${src('lavoisier33')}. Dans sa liste, il y a… la <b>chaux</b> et la <b>terre d'alun</b> ${src('lavoisierListe')} ! Avec les outils de 1789 (le feu, les acides), personne n'arrivait à les casser.</p>
        <p>Il y a même la lumière et la chaleur ${src('lumiereChaleur')}.</p>
        <p>À droite : pour chaque substance de sa liste, avait-il raison ? Une seule réponse par ligne. Demande-toi : peut-on la peser ? Un outil plus fort (la pile électrique, en 1800) aurait-il pu la casser ?</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>
        <div data-quand="lavoisier" class="cache encadre retiens">Lavoisier n'avait pas « tort » : il disait honnêtement « on ne sait pas encore la casser ». Quand un nouvel outil est arrivé, la liste a changé.</div>`,
      entree(app, livre) { lavoisier(app, livre); },
      actions: { tout(app) { app.toutRepondre(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Davy et la pile électrique',
      texte: `<p>En <b>1800</b>, Alessandro Volta empile des disques de cuivre et de zinc séparés par des cartons mouillés d'eau salée : c'est la première <b>pile électrique</b> ${src('volta')}.</p>
        <p>L'Anglais <b>Humphry Davy</b> s'en sert comme d'un nouveau marteau : c'est l'${ELECTROLYSE}. En 1807, il sort de la potasse et de la soude deux métaux tout neufs, le ${fiche(19, 'potassium')} et le ${fiche(11, 'sodium')}. L'année suivante, le ${fiche(20, 'calcium')}, le strontium, le ${fiche(56, 'baryum')}, le ${fiche(12, 'magnésium')} et le bore ${src('davy')}.</p>
        <p>Le calcium sort de la <b>chaux</b> ${src('davyChaux')} : la « substance simple » de Lavoisier n'était pas si simple !</p>
        <p>Davy pense aussi que la chaleur n'est pas une matière ${src('davyCalorique')}.</p>
        <button class="montre" data-action="jouer">Montre-moi l'expérience</button>
        <div data-quand="calcium" class="cache encadre retiens">Nouvel outil, nouveaux éléments : la pile a permis de casser ce que le feu ne cassait pas.</div>`,
      entree(app, livre) { davy(app, livre); },
      actions: { jouer(app) { app.jouer(); } },
    },
    {
      chapitre: 'Les idées', titre: 'Pourquoi si tard ?',
      texte: `<p>Pourquoi le fer est-il connu depuis l'Antiquité, mais le calcium et l'aluminium seulement depuis 200 ans ?</p>
        <p>Parce que certains métaux <b>s'accrochent</b> beaucoup plus fort à l'oxygène que d'autres. Plus un métal s'accroche, plus il faut d'<b>énergie</b> pour le libérer ${src('reactivite')}.</p>
        <p>🪨 L'or ne s'accroche presque pas : on le trouve pur.<br>🔥 Le fer s'accroche un peu : le charbon de bois le lui arrache ${src('fonteOxygene')}.<br>⚡ L'aluminium s'accroche si fort que le charbon n'y arrive pas ${src('aluCarbone')} : il faut l'électricité.</p>
        <p>Lis le dessin à droite : <b>en haut</b>, les métaux trouvés <b>tard</b> ; <b>en bas</b>, ceux qu'on connaît depuis toujours.</p>
        <button class="montre" data-action="elec">Montre-moi ceux qui demandent l'électricité</button>
        <div data-quand="outil" class="cache encadre">Tous ceux qui demandent l'électricité ont été obtenus <b>après 1800</b>, l'année de la pile de Volta.</div>`,
      entree(app, livre) { echelle(app, livre); },
      actions: { elec(app, livre) { app.marquer('electricite'); livre.signaler('outil', 'electricite'); } },
    },
    {
      chapitre: 'Les idées', titre: 'La frise des découvertes',
      texte: `<p>À droite, les <b>118 éléments</b>, chacun à la date où on l'a trouvé, avec les dates du <a href="${ADRESSE_TABLEAU}">tableau</a>.</p>
        <p>Regarde les <b>couleurs</b> : à chaque nouvel <b>outil</b>, une vague de découvertes.</p>
        <p>⚡ Vers 1807-1808 : la <b>pile</b> de Davy.<br>🌈 Vers 1860 : le <b>spectroscope</b>, qui sépare la lumière d'une flamme en couleurs. Chaque élément a ses traits de couleur, comme une signature.<br>✴️ Vers 1900 : la <b>radioactivité</b>.<br>🔬 Après 1937 : les <b>machines</b> qui fabriquent des éléments qui n'existent presque pas dans la nature.</p>
        <button class="montre" data-action="voir" data-m="electricite">Montre-moi la vague de Davy</button> <button class="montre" data-action="voir" data-m="lumiere">La vague du spectroscope</button>`,
      entree(app, livre) { frise(app, livre); },
      actions: { voir(app, livre, d) { app.montrer(d.m); } },
    },
    {
      chapitre: 'L\'aluminium', titre: 'Plus cher que l\'or !',
      texte: `<p>Aujourd'hui, l'aluminium sert à faire des canettes et du papier d'emballage. Pourtant, il y a 170 ans, c'était un <b>trésor</b>.</p>
        <p>Le métal le plus courant de la croûte terrestre était le plus difficile à sortir de sa pierre ! Pendant des années, on l'a fabriqué en toutes petites quantités, et il coûtait plus cher que l'or ${src('aluCherQueOr')}.</p>
        <p>Puis, en <b>1886</b>, deux jeunes inventeurs trouvent une méthode avec l'<b>électricité</b>, et tout change.</p>
        <p>Touche les années à droite pour suivre l'histoire.</p>
        <button class="montre" data-action="fin">Montre-moi la fin de l'histoire</button>
        <div data-quand="alu1886" class="cache encadre retiens">Ce qui rend un métal précieux, ce n'est pas seulement sa rareté : c'est aussi la difficulté de le fabriquer.</div>`,
      entree(app, livre) { aluminium(app, livre); },
      actions: { fin(app) { app.aller(HISTOIRE_ALU.length - 1); } },
    },
    {
      chapitre: 'Jeux', titre: 'Quand a-t-on su ?',
      texte: `<p>Remets ces moments dans l'ordre, du plus ancien au plus récent, puis vérifie ton ordre en une fois.</p>
        <p>Attention : « av. J.-C. » veut dire <b>avant Jésus-Christ</b>. 3 500 av. J.-C. est donc <b>plus ancien</b> que 450 av. J.-C. !</p>
        <button class="montre" data-action="ranger">Montre-moi le bon ordre</button>
        <div data-quand="quand" class="cache encadre">Plus de 5 000 ans entre le premier bronze et l'aluminium bon marché !</div>`,
      entree(app, livre) { quandAtOnSu(app, livre); },
      actions: { ranger(app) { app.ranger(); } },
    },
    {
      chapitre: 'Jeux', titre: 'L\'élément caché',
      texte: `<p>Chaque matériau ancien cache un élément que les Anciens ne connaissaient pas (ou pas comme élément).</p>
        <p>Pour chacun, une seule hypothèse : pense à ce que tu as lu dans ce livre (le nom latin, la couleur, la recette). Après ta réponse, un lien t'emmène à sa <b>fiche</b>.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>`,
      entree(app, livre) { caches(app, livre); },
      actions: { tout(app) { app.toutTrouver(); } },
    },
    {
      chapitre: 'Aujourd\'hui', titre: 'Le rêve des alchimistes… mais pas rentable',
      texte: `<p><b>Changer le plomb en or</b>, c'était le rêve des alchimistes. Aujourd'hui, on sait le faire !</p>
        <p>L'or a 79 protons, le plomb 82. Au CERN, dans l'accélérateur LHC, des noyaux de plomb se frôlent à toute vitesse : parfois, la secousse leur arrache <b>3 protons</b>, et un noyau d'or apparaît ${src('cernFrole')} ${src('cernTrois')}. L'expérience ALICE l'a mesuré en 2025, dans une revue où d'autres savants relisent les articles ${src('aliceRevue')}.</p>
        <p>Jusqu'à 89 000 noyaux d'or par seconde ${src('cernDebit')}… mais de 2015 à 2018, ça ne fait que <b>29 picogrammes</b> en tout ${src('cernMasse')}. Et cet or ne dure qu'une infime fraction de seconde ${src('cernInstant')}. Pour un bijou, il en faudrait des milliers de milliards de fois plus ${src('cernBijou')}.</p>
        <p>Le rêve est réalisé… mais pas rentable du tout !</p>
        <button class="montre" data-action="echelle">Montre-moi la petite quantité</button>
        <div data-quand="masses" class="cache encadre retiens">Possible ne veut pas dire utile : en quatre ans, le LHC n'a pas fait assez d'or pour un seul bijou.</div>`,
      entree(app, livre) { reveAlchimistes(app, livre); },
      actions: { echelle(app) { app.montrerOr(); } },
    },
    {
      chapitre: 'Aujourd\'hui', titre: 'Une annonce à lire avec un esprit scientifique',
      texte: `<p>En juillet 2025, l'entreprise Marathon Fusion, à San Francisco ${src('marathonVille')}, a mis en ligne une ${PREPUB} ${src('marathonDepot')}.</p>
        <p>L'idée : dans de futures centrales à fusion, transformer du mercure en or. Environ 2 tonnes d'or par an pour une grosse centrale (1 gigawatt de chaleur) ${src('marathonDebit')}, de quoi gagner autant d'argent qu'avec l'électricité ${src('marathonRevenu')}.</p>
        <p>De l'or en tonnes ? Avant de s'enthousiasmer, un esprit scientifique se pose quelques <b>questions</b>. Touche-les à droite.</p>
        <p>Pour apprendre à juger une annonce : <a href="${ETRE_SUR}">Comment être sûr ?</a> et <a href="${BONNE_EXPERIENCE}">Une expérience honnête</a>.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>
        <div data-quand="annonce" class="cache encadre retiens">Une idée intéressante, mais pas encore une découverte : elle n'est ni <b>mesurée</b>, ni <b>relue</b> par d'autres savants.</div>`,
      entree(app, livre) { annonce(app, livre); },
      actions: { tout(app) { app.toutOuvrir(); } },
    },
    {
      chapitre: 'Aujourd\'hui', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>Les Anciens connaissaient <b>7 métaux</b>, ceux qu'on trouve purs ou qu'un feu de charbon de bois libère.</li>
        <li>Ils utilisaient la <b>chaux</b> et l'<b>alun</b> sans savoir qu'ils cachaient du <b>calcium</b> et de l'<b>aluminium</b>.</li>
        <li>Les <b>quatre éléments</b> étaient un modèle faux mais utile ; les <b>atomes</b> de Démocrite, une idée sans expérience.</li>
        <li>Lavoisier (1789) : un élément, c'est ce qu'on <b>ne sait pas casser</b>. La chaux était dans sa liste !</li>
        <li>La <b>pile</b> de Volta (1800) a permis à Davy de casser la chaux : le calcium en 1808.</li>
        <li>Plus un métal <b>s'accroche à l'oxygène</b>, plus il arrive tard. L'aluminium a été plus cher que l'or, jusqu'en 1886.</li>
        <li>Une annonce n'est pas une preuve : on regarde si elle est <b>mesurée</b> et <b>relue</b>.</li></ul></div>
        <p>Pour continuer : <a href="${ADRESSE_TABLEAU}">le tableau des 118 éléments</a>, la fiche du ${fiche(20, 'calcium')} et celle de l'${fiche(13, 'aluminium')}, et <a href="${MODELES}">les modèles de l'atome</a>, de Dalton au nuage.</p>`,
      entree(app, livre) { atelier(app, livre); },
    },
  ],
};
