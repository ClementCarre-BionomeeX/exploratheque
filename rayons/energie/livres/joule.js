// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le joule » : 1 J ≈ monter une pomme d'un mètre ; des estimations hypothèse d'abord (un sac de pommes,
// l'escalier, une barre chocolatée, une pile) ; la règle des énergies du photon au Soleil ; les petites unités des
// atomes (électronvolt, kJ/mol) et la calorie.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, s, grands, nb, joules, puissanceDix } from '../commun.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';
import { regleLog, ENFANT, ETAGE, escalier } from '../echelle.js';

const POMME = F.pomme.v / 1000; // kg
const MOLE = mot('mole', 'Un paquet géant d\'atomes : 602 214 076 000 000 000 000 000 atomes (6,022 × 10²³). Les chimistes comptent les atomes par moles, comme on compte les œufs par douzaines.');

// ---------- Page 1 : monter des pommes ----------
function pagePommes(app, livre, { pommes = 1, hauteurM = 1 } = {}) {
  app.vider(); app.titre('Monter des pommes');
  const W = 420, H = 260;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Des pommes sur une étagère et une règle en mètres' });
  const y = (h) => H - 30 - h * 70;
  for (let h = 0; h <= 3; h++) S.append(s('line', { x1: 40, y1: y(h), x2: 300, y2: y(h), stroke: '#d8c9a8', 'stroke-dasharray': '4 4' }), s('text', { x: 34, y: y(h) + 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: `${h} m` }));
  const tas = s('g');
  const etiquette = s('text', { x: 310, y: 30, class: 'etiq-en grand' });
  S.append(tas, etiquette);
  const sortie = el('div');
  const etat = { pommes, h: hauteurM };
  function dessiner() {
    tas.replaceChildren();
    for (let i = 0; i < etat.pommes; i++) tas.append(s('text', { x: 60 + (i % 10) * 22, y: y(etat.h) - 4 - Math.floor(i / 10) * 22, class: 'etiq-en grand', texte: '🍎' }));
    tas.append(s('rect', { x: 50, y: y(etat.h), width: 240, height: 6, fill: '#8a5a33' }));
    const e = C.hauteur(etat.pommes * POMME, etat.h);
    etiquette.textContent = joules(e);
    sortie.replaceChildren(grands([['pommes', etat.pommes], ['masse', `${nb(etat.pommes * POMME * 1000)} g`], ['hauteur', `${etat.h} m`], ['énergie', joules(e)]]));
  }
  const curPommes = el('input', { type: 'range', min: 1, max: 20, value: etat.pommes, 'aria-label': 'Nombre de pommes' });
  const curH = el('input', { type: 'range', min: 0, max: 3, step: 0.5, value: etat.h, 'aria-label': 'Hauteur' });
  curPommes.addEventListener('input', () => { etat.pommes = Number(curPommes.value); dessiner(); });
  curH.addEventListener('input', () => { etat.h = Number(curH.value); dessiner(); });
  app.corps.append(S, sortie, el('label', { class: 'curseur-en' }, '🍎 Pommes : ', curPommes), el('label', { class: 'curseur-en' }, '📏 Hauteur : ', curH),
    el('p', { class: 'note-en' }, `Une pomme de ${nb(F.pomme.v, 0)} g. Énergie = masse (en kg) × ${nb(C.G, 2)} × hauteur (en m).`));
  dessiner();
  app.pommes = { regler(p, h) { etat.pommes = p; etat.h = h; curPommes.value = p; curH.value = h; dessiner(); }, curseurs: [curPommes, curH] };
}

// ---------- Page 2 : l'escalier ----------
function pageEscalier(app) {
  app.vider(); app.titre('Monter un étage');
  const W = 420, H = 240;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Un escalier d\'un étage' });
  let d = `M30 ${H - 20}`;
  for (let i = 0; i < 12; i++) d += ` h22 v-15`;
  S.append(s('path', { d: `${d} h60`, fill: 'none', stroke: '#7a5a3a', 'stroke-width': 4 }), s('text', { x: 40, y: H - 30, class: 'etiq-en grand', texte: '🧒' }),
    s('line', { x1: 380, y1: H - 20, x2: 380, y2: H - 200, stroke: '#2e8b57', 'stroke-width': 2 }), s('text', { x: 386, y: H - 110, class: 'etiq-en', texte: `${ETAGE} m` }));
  const resultat = el('div', { class: 'cache' }, grands([['masse', `${ENFANT} kg`], ['hauteur', `${ETAGE} m`], ['énergie', `${ENFANT} × ${nb(C.G, 2)} × ${ETAGE} ≈ ${nb(escalier(), 0)} J`]]));
  app.corps.append(S, resultat, el('p', { class: 'note-en' }, `Réglages : un enfant de ${ENFANT} kg, un étage de ${ETAGE} m (ce sont des valeurs typiques, pas des mesures).`));
  app.escalier = { montrer() { resultat.classList.remove('cache'); } };
}

// ---------- Page 3 : la barre chocolatée ----------
function pageBarre(app) {
  app.vider(); app.titre('Une barre chocolatée');
  const kcal = F.barreKcal.v, j = kcal * C.KCAL;
  const etages = j / escalier();
  const res = el('div', { class: 'cache' },
    grands([['sur l\'emballage', `${kcal} kcal`], ['en joules', `${kcal} × ${nb(C.KCAL)} ≈ ${nb(j / 1e6, 2)} million de J`], ['étages (muscles parfaits)', nb(etages, 0)], ['étages (vrais muscles, ¼)', nb(etages / 4, 0)]]),
    el('p', { class: 'note-en', html: `Les muscles ne changent qu'environ un quart de l'énergie de la nourriture en mouvement (de ${F.rMuscle.v[0]} à ${F.rMuscle.v[1]} %) ${src('rMuscle')} : le reste devient de la chaleur. C'est pour ça qu'on a chaud quand on court !` }));
  app.corps.append(el('div', { class: 'grands-en' }, el('div', {}, 'une barre chocolatée', el('b', {}, '🍫'))), res);
  app.barre = { montrer() { res.classList.remove('cache'); } };
}

// ---------- Page 4 : pile ou barre ----------
function pagePile(app) {
  app.vider(); app.titre('Une pile ou une barre ?');
  const lignes = [['🔋 une pile AA', F.pileAA.v, 'pileAA'], ['🍫 une barre chocolatée', F.barre.v, 'barre'], ['⛽ 1 gramme d\'essence', Math.sqrt(F.essence.v[0] * F.essence.v[1]), 'essence']];
  const zone = el('div', { class: 'cache' });
  const max = Math.max(...lignes.map((l) => l[1]));
  zone.append(...lignes.map(([t, v, cle]) => el('div', { class: 'ligne-barre-en' }, el('span', {}, t), el('div', { class: 'jauge-en' }, el('i', { style: { width: `${Math.max(0.6, (v / max) * 100)}%` } })), el('b', { html: `${joules(v)} ${src(cle)}` }))),
    el('p', { class: 'note-en' }, 'Les barres sont à la même échelle : la pile est si petite qu\'on la voit à peine. (L\'essence : 40 000 à 50 000 J par gramme, on montre le milieu.)'));
  app.corps.append(zone);
  app.pile = { montrer() { zone.classList.remove('cache'); } };
}

// ---------- Page 5 : la règle ----------
function pageRegle(app, { flou = [] } = {}) {
  app.vider(); app.titre('Du grain de lumière au Soleil');
  const R = regleLog({ flou });
  app.corps.append(R.el);
  app.regle = R;
}

// ---------- Page 6 : les unités des atomes ----------
function pageAtomes(app) {
  app.vider(); app.titre('Des unités pour les atomes');
  const evMol = C.EV * C.NA / 1000; // kJ/mol pour 1 eV par atome
  const lignes = [
    ['1 électronvolt (eV)', `${puissanceDix(C.EV, 3)} J`],
    ['1 mole d\'atomes', `${puissanceDix(C.NA, 3)} atomes`],
    ['1 eV pour chaque atome d\'une mole', `≈ ${nb(evMol, 1)} kJ/mol`],
    ['1 kilocalorie', `${nb(C.KCAL)} J`],
  ];
  const calc = el('div', { class: 'cache' });
  app.corps.append(el('table', { class: 'tableau-en' }, el('tr', {}, el('th', {}, 'unité'), el('th', {}, 'en joules ou en atomes')), ...lignes.map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b)))), calc);
  app.atomes = { montrer() {
    calc.classList.remove('cache');
    calc.replaceChildren(el('div', { class: 'bilan-en', html: `500 kJ/mol, c'est 500 000 J pour ${puissanceDix(C.NA, 3)} atomes. Pour <b>un seul</b> atome : 500 000 ÷ ${puissanceDix(C.NA, 3)} ≈ ${puissanceDix(C.kjMolVersJ(500), 2)} J, soit <b>${nb(C.kjMolVersEv(500), 1)} eV</b>. Un peu plus qu'un photon bleu (environ ${nb(F.photonVisible.v[1], 1)} eV) : un photon visible ne suffit pas, il faut de l'ultraviolet.` }));
  } };
}

export default {
  titre: 'Le joule',
  sousTitre: 'l\'unité de l\'énergie, de la pomme au Soleil',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Un joule',
      titre: 'Une pomme, un mètre',
      texte: `<p>Pour mesurer l'énergie, les physiciens utilisent le <b>joule</b> (on écrit J), du nom de James Prescott Joule (livre <a href="livre.html?l=energie/transformations">Rien ne se perd</a>).</p>
        <p>Un joule, c'est à peu près l'énergie qu'il faut pour <b>monter une petite pomme d'un mètre</b>. Plus précisément, une pomme de ${nb(F.pomme.v, 2)} grammes ${src('pomme')}.</p>
        <p>La règle : énergie de hauteur = masse × ${nb(C.G, 2)} × hauteur ${src('gravite')}. Le ${nb(C.G, 2)}, c'est la force avec laquelle la Terre tire.</p>
        <div data-hypothese="sac"></div>
        <div data-quand="hypothese-sac" class="cache"><p>Dix pommes, c'est dix fois plus lourd : il faut dix fois plus d'énergie, environ <b>${nb(C.hauteur(10 * POMME, 1), 0)} joules</b>. Et pour les monter de 3 m au lieu de 1 m ? Trois fois plus encore. Essaie avec les curseurs.</p></div>`,
      entree(app, livre) {
        pagePommes(app, livre);
        avantDeVoir(livre, {
          id: 'sac', question: 'Combien de joules pour monter un sac de <b>10 pommes</b> d\'un mètre ?',
          rappel: '1 pomme, 1 mètre : 1 joule.',
          nombre: { min: 0, max: 50, pas: 1, unite: 'joules', depart: 25 }, tolerance: 2,
          pourquoi: [{ v: 'fois', t: '10 fois plus lourd, 10 fois plus d\'énergie', juste: true }, { v: 'pareil', t: 'Un mètre, c\'est toujours 1 joule', retour: 'Le mètre compte, mais la masse aussi : chaque pomme demande son joule.' }],
          reponse: C.hauteur(10 * POMME, 1), reveler: () => app.pommes.regler(10, 1),
        }, { bloques: app.pommes.curseurs });
      },
    },
    {
      titre: 'Monter l\'escalier',
      texte: `<p>Et toi ? Pour monter un étage, tu soulèves tout ton corps de quelques mètres.</p>
        <div data-hypothese="etage"></div>
        <div data-quand="hypothese-etage" class="cache"><p>Un enfant de ${ENFANT} kg qui monte ${ETAGE} m : ${ENFANT} × ${nb(C.G, 2)} × ${ETAGE} ≈ <b>${nb(escalier(), 0)} joules</b>. Presque mille pommes montées d'un mètre !</p></div>`,
      entree(app, livre) {
        pageEscalier(app);
        avantDeVoir(livre, {
          id: 'etage', question: `Combien de joules pour monter un étage (${ETAGE} m) quand on pèse ${ENFANT} kg ?`,
          rappel: [`Une pomme (0,1 kg) d'un mètre : 1 joule.`, `${ENFANT} kg, c'est environ ${nb(ENFANT / POMME, 0)} pommes.`],
          nombre: { min: 1, max: 1e6, echelle: 'log', unite: 'joules', depart: 100, reperes: [{ v: 30, t: '30' }, { v: 300, t: '300' }, { v: 3000, t: '3 000' }] },
          pourquoi: [{ v: 'pommes', t: '300 pommes, montées de 3 m', juste: true }, { v: 'pas', t: 'Je compte les marches', retour: 'Les marches ne changent rien : seule la hauteur totale compte.' }],
          reponse: escalier(), reveler: () => app.escalier.montrer(),
        });
      },
    },
    {
      chapitre: 'Estimer',
      titre: 'Dans une barre chocolatée',
      texte: `<p>Sur les emballages, l'énergie de la nourriture est écrite en <b>kilocalories</b> (kcal). Une kilocalorie vaut ${nb(C.KCAL)} joules ${src('kcal')}.</p>
        <p>Une barre chocolatée en contient environ ${F.barreKcal.v} ${src('barreKcal')}.</p>
        <div data-hypothese="barre"></div>
        <div data-quand="hypothese-barre" class="cache"><p>${F.barreKcal.v} × ${nb(C.KCAL)} ≈ <b>1,2 million de joules</b> ${src('barre')} ! Assez, en théorie, pour monter plus de mille étages… si les muscles ne perdaient rien. En vrai, ils en changent environ un quart en mouvement : quelques centaines d'étages, ce qui est déjà énorme.</p></div>`,
      entree(app, livre) {
        pageBarre(app);
        avantDeVoir(livre, {
          id: 'barre', question: 'Combien de joules dans une barre chocolatée ?',
          rappel: [`1 kcal = ${nb(C.KCAL)} J.`, `Une barre : ${F.barreKcal.v} kcal.`],
          nombre: { min: 100, max: 1e9, echelle: 'log', unite: 'joules', depart: 1e4, reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }] },
          pourquoi: [{ v: 'calcul', t: `${F.barreKcal.v} fois ${nb(C.KCAL)}, à peu près 300 × 4 000`, juste: true }, { v: 'petit', t: 'C\'est petit, une barre', retour: 'Petite, mais la nourriture est un des réservoirs d\'énergie les plus remplis qui soient.' }],
          reponse: F.barreKcal.v * C.KCAL, reveler: () => app.barre.montrer(),
        });
      },
    },
    {
      titre: 'Une pile ou une barre ?',
      texte: `<p>Une pile ronde (AA) fait marcher une télécommande pendant des mois. Elle doit contenir beaucoup d'énergie… non ?</p>
        <div data-hypothese="pile"></div>
        <div data-quand="hypothese-pile" class="cache"><p>Une pile AA contient environ ${nb(F.pileAA.v)} J ${src('pileAA')}, plus de <b>${nb(Math.floor(F.barre.v / F.pileAA.v / 10) * 10)} fois moins</b> qu'une barre chocolatée. La télécommande dure longtemps parce qu'elle consomme très peu à chaque fois. La nourriture et l'essence (${nb(F.essence.v[0])} à ${nb(F.essence.v[1])} J pour un seul gramme ${src('essence')}) sont des réserves d'énergie énormes.</p></div>`,
      entree(app, livre) {
        pagePile(app);
        avantDeVoir(livre, {
          id: 'pile', question: 'Qui contient le plus d\'énergie : une pile AA ou une barre chocolatée ?',
          choix: [{ v: 'pile', t: 'La pile', icone: '🔋' }, { v: 'barre', t: 'La barre', icone: '🍫' }, { v: 'pareil', t: 'À peu près pareil', icone: '🟰' }],
          pourquoi: [{ v: 'chiffre', t: 'La barre a plus d\'un million de joules', juste: true }, { v: 'dure', t: 'La pile dure des mois', retour: 'Elle dure parce que la télécommande en prend très peu, pas parce qu\'elle en contient beaucoup.' }],
          reponse: 'barre', reveler: () => app.pile.montrer(),
        });
      },
    },
    {
      chapitre: 'L\'échelle',
      titre: 'Du grain de lumière au Soleil',
      texte: `<p>Voici la grande règle des énergies. Elle va d'un seul grain de lumière jusqu'au Soleil entier. Tu as tant de « zéros » à écrire qu'on utilise des <b>puissances de 10</b> : 10⁶, c'est un million.</p>
        <p>Touche chaque étiquette pour la lire. Puis une question, avant de regarder les deux dernières valeurs (floutées) :</p>
        <div data-hypothese="soleil"></div>
        <div data-quand="hypothese-soleil" class="cache"><p>Le Soleil rayonne ${puissanceDix(F.soleilSeconde.v, 1)} J en <b>une seule seconde</b> ${src('soleilSeconde')} ; toute l'humanité a produit ${puissanceDix(F.monde.v, 1)} J pendant toute l'année 2023 ${src('monde')}. Le Soleil en fait environ <b>${nb(Math.round(F.soleilSeconde.v / F.monde.v / 1000) * 1000)} fois plus</b> en une seconde !</p></div>`,
      entree(app, livre) {
        pageRegle(app, { flou: ['soleil', 'humanite'] });
        avantDeVoir(livre, {
          id: 'soleil', question: 'Combien de fois plus d\'énergie le Soleil rayonne-t-il en <b>une seconde</b> que toute l\'humanité en <b>un an</b> ?',
          rappel: 'Sur la règle, un cran = 1 000 fois plus. La lumière qui tombe sur la Terre en un an est tout près du haut.',
          nombre: { min: 0.001, max: 1e9, echelle: 'log', unite: 'fois', depart: 1 },
          pourquoi: [{ v: 'crans', t: 'Je compte les crans entre les deux', juste: true }, { v: 'moins', t: 'L\'humanité, c\'est énorme', retour: 'Énorme pour nous… mais tout petit à côté d\'une étoile.' }],
          reponse: F.soleilSeconde.v / F.monde.v, reveler: () => app.regle.montrer('soleil'),
        });
      },
    },
    {
      chapitre: 'Les atomes',
      titre: 'Des unités pour les atomes',
      texte: `<p>Pour un seul atome ou un seul photon, le joule est bien trop gros. On utilise l'<b>électronvolt</b> (eV) : ${puissanceDix(C.EV, 3)} J ${src('ev')}. C'est l'unité du graphique des photons dans <a href="livre.html?l=atomes/lumiere-couleurs">La lumière et les couleurs</a> : un photon visible porte de ${nb(F.photonVisible.v[0], 1)} à ${nb(F.photonVisible.v[1], 1)} eV ${src('photonVisible')}.</p>
        <p>Les chimistes, eux, comptent les atomes par paquets géants, les ${MOLE}s : ${puissanceDix(C.NA, 3)} atomes ${src('avogadro')}. Ils écrivent des <b>kJ/mol</b> : des kilojoules (milliers de joules) pour une mole entière. C'est l'unité de « l'effort pour arracher un électron » dans le livre <a href="livre.html?l=atomes/atome">C'est quoi, un atome ?</a>.</p>
        <div data-hypothese="kjmol"></div>
        <div data-quand="hypothese-kjmol" class="cache"><p>500 kJ/mol, c'est environ <b>${nb(C.kjMolVersEv(500), 1)} eV</b> pour chaque atome : c'est la même énergie, écrite pour un atome au lieu d'une mole.</p></div>`,
      entree(app, livre) {
        pageAtomes(app);
        avantDeVoir(livre, {
          id: 'kjmol', question: 'Arracher un électron demande, par exemple, <b>500 kJ/mol</b>. Pour <b>un seul</b> atome, combien d\'électronvolts ?',
          rappel: `1 eV pour chaque atome d'une mole, c'est environ ${nb(C.EV * C.NA / 1000, 0)} kJ/mol.`,
          nombre: { min: 0.01, max: 1000, echelle: 'log', unite: 'eV', depart: 50 },
          pourquoi: [{ v: 'diviser', t: `500 ÷ ${nb(C.EV * C.NA / 1000, 0)}, environ 5`, juste: true }, { v: 'mille', t: 'kilo veut dire mille : 500 000', retour: 'Les 500 000 joules sont pour une mole entière : il faut les partager entre ses 6 × 10²³ atomes.' }],
          reponse: C.kjMolVersEv(500), reveler: () => app.atomes.montrer(),
        });
      },
    },
    {
      titre: 'Ce qu\'il faut retenir',
      texte: `<ul><li>🍎 <b>1 joule</b> : monter une petite pomme d'un mètre ;</li>
        <li>🍫 <b>1 kilocalorie</b> = ${nb(C.KCAL)} J : c'est aussi l'énergie pour chauffer 1 litre d'eau d'un degré ${src('eau')} ;</li>
        <li>✨ <b>1 électronvolt</b> : l'énergie d'un grain de lumière ou d'un électron ;</li>
        <li>⚗️ <b>1 kJ/mol</b> : mille joules pour une mole d'atomes.</li></ul>
        <p>Toutes ces unités mesurent la <b>même chose</b> : de l'énergie. Dans le livre suivant, on se demande à quelle <b>vitesse</b> on l'utilise : ce sont les watts.</p>
        <button class="montre" data-action="pile">Montre-moi la pile sur la règle</button>`,
      entree(app) { pageRegle(app); },
      actions: { pile: (app) => app.regle.montrer('pile') },
    },
  ],
};
