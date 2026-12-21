// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La vie et la flèche du temps » (planche 🔥) : ton corps rejette autant de chaleur qu'il mange d'énergie ;
// on reste « rangé » en mangeant de l'énergie de bonne qualité et en rendant de la chaleur tiède (Schrödinger) ;
// les plantes et le Soleil, les recycleurs ; la flèche du temps (Eddington) avec un film de billes à l'endroit ou à l'envers.
import { el, hasardGraine } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, s, grands, nb, joules } from '../commun.js';
import { boiteDeux } from '../particules.js';
import { boite } from '../calculs.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const SECONDES_JOUR = 24 * 60 * 60;
const REPOS = F.pRepos.v; // W

function pageCorps(app) {
  app.vider(); app.titre('Ton corps, une petite chaudière');
  const W = 420, H = 220;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Un corps : la nourriture entre, la chaleur sort' });
  S.append(s('text', { x: 40, y: 120, class: 'etiq-en grand', texte: '🍞🍎🧀' }), s('path', { d: 'M120 112 H170', stroke: '#2e8b57', 'stroke-width': 12 }),
    s('text', { x: 200, y: 130, class: 'etiq-en', style: 'font-size:60px', texte: '🧍' }), s('path', { d: 'M260 112 H320', stroke: '#d0402a', 'stroke-width': 12 }), s('text', { x: 325, y: 120, class: 'etiq-en grand', texte: '♨️ chaleur' }),
    s('text', { x: 40, y: 80, class: 'etiq-en petit', texte: 'énergie de bonne qualité' }), s('text', { x: 280, y: 80, class: 'etiq-en petit', texte: 'chaleur tiède' }));
  const res = el('div', { class: 'cache' }, grands([['au repos', `${REPOS} W`], ['secondes par jour', nb(SECONDES_JOUR)], ['chaleur par jour', joules(REPOS * SECONDES_JOUR)], ['nourriture d\'un jour', joules(F.jour.v)]]));
  app.corps.append(S, res);
  app.corpsRes = res;
}

function pageFilm(app, livre) {
  app.vider(); app.titre('Le film des billes');
  const n = 24, pas = 160;
  const B = boiteDeux(app, { n });
  // on fabrique un vrai film (toutes à gauche → mélangées), avec un hasard fixe, puis on le passe À L'ENVERS
  const alea = hasardGraine(7);
  const modele = boite(n, alea);
  const suite = [];
  for (let k = 0; k < pas; k++) suite.push(modele.bouger());
  for (const i of suite) B.basculer(i, false);
  B.basculer(suite[suite.length - 1]); B.basculer(suite[suite.length - 1]); // redessiner l'état de départ du film
  let k = suite.length - 1;
  const jouer = () => {
    clearInterval(app.minuteur);
    // remettre au début du film (l'état mélangé)
    while (k < suite.length - 1) { k++; B.basculer(suite[k], false); }
    B.basculer(suite[k]); B.basculer(suite[k]);
    app.minuteur = setInterval(() => { if (k < 0) { clearInterval(app.minuteur); livre.signaler('film'); return; } B.basculer(suite[k]); k--; }, 30);
  };
  const bouton = el('button', { class: 'principal', onclick: jouer }, '🎬 Passer le film');
  app.corps.append(B.el, el('div', { class: 'rangee-en' }, bouton), el('p', { class: 'note-en' }, 'Le compteur d\'échanges ne bouge pas : c\'est un film qu\'on regarde, pas une expérience en direct.'));
  app.film = { jouer, bouton };
  app.attente = setTimeout(jouer, 500); // le film passe une fois tout seul
}

export default {
  titre: 'La vie et la flèche du temps',
  sousTitre: 'rester rangé en mangeant de la bonne énergie',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Ton corps',
      titre: 'Ton corps chauffe la pièce',
      texte: `<p>Un adulte au repos utilise environ ${REPOS} W ${src('pRepos')} (livre <a href="livre.html?l=energie/puissance">Énergie et puissance</a>). Pour respirer, faire battre son cœur, réparer ses cellules, penser…</p>
        <p>Et où va cette énergie, à la fin ?</p>
        <div data-hypothese="jour"></div>
        <div data-quand="hypothese-jour" class="cache"><p>${REPOS} joules chaque seconde, pendant ${nb(SECONDES_JOUR)} secondes : <b>${joules(REPOS * SECONDES_JOUR)}</b> de chaleur par jour. Presque exactement ce qu'un adulte mange en un jour, environ ${joules(F.jour.v)} ${src('jour')} ! L'énergie de la nourriture ressort, presque toute, en chaleur.</p></div>`,
      entree(app, livre) {
        pageCorps(app);
        avantDeVoir(livre, {
          id: 'jour', question: `Au repos (${REPOS} W), combien de joules de chaleur ton corps rejette-t-il en <b>une journée</b> ?`,
          rappel: ['1 watt = 1 joule par seconde.', `Une journée : ${nb(SECONDES_JOUR)} secondes.`],
          nombre: { min: 100, max: 1e12, echelle: 'log', unite: 'joules', depart: 1e4, reperes: [{ v: 1e4, t: '10 000' }, { v: 1e6, t: 'un million' }, { v: 1e8, t: '100 millions' }] },
          pourquoi: [{ v: 'calcul', t: '100 × 86 400', juste: true }, { v: 'peu', t: 'Au repos, on ne dépense presque rien', retour: 'Même au repos, ton corps travaille sans arrêt : cœur, poumons, cerveau, température.' }],
          reponse: REPOS * SECONDES_JOUR, reveler: () => app.corpsRes.classList.remove('cache'),
        });
      },
    },
    {
      titre: 'Rester rangé',
      texte: `<p>Ton corps est extraordinairement <b>rangé</b> : des milliards de cellules, chacune à sa place, des molécules assemblées avec une précision folle. Le second principe dit que, tout seul, tout se dérange (livre <a href="livre.html?l=energie/entropie">Du chaud vers le froid</a>). Alors comment fais-tu ?</p>
        <div data-hypothese="manger"></div>
        <div data-quand="hypothese-manger" class="cache"><p>Tu manges de l'énergie de <b>bonne qualité</b> (concentrée, dans les molécules de la nourriture) et tu rends de la <b>chaleur tiède</b>, éparpillée. En faisant descendre cette énergie, tu peux garder ton corps rangé. Ton entropie reste basse… mais celle de la pièce autour de toi grandit, encore plus.</p>
        <p>En ${F.schrodinger.v}, le physicien Erwin Schrödinger l'explique dans un petit livre, <i>Qu'est-ce que la vie ?</i> ${src('schrodinger')}. Il dit d'abord que la vie « se nourrit d'entropie négative », puis corrige : sa vraie source, c'est l'énergie <b>libre</b>, celle qui peut encore servir ${src('schrodingerNeg')}.</p></div>`,
      entree(app, livre) {
        pageCorps(app);
        avantDeVoir(livre, {
          id: 'manger', question: 'L\'énergie ne se perd jamais. Pourquoi faut-il quand même manger tous les jours ?',
          choix: [{ v: 'detruit', t: 'Parce que le corps détruit l\'énergie', icone: '💥' }, { v: 'descend', t: 'Parce que le corps la change en chaleur tiède, qui ne peut plus servir', icone: '📉' }, { v: 'stocke', t: 'Parce que le corps la garde pour toujours', icone: '📦' }],
          pourquoi: [{ v: 'qualite', t: 'L\'énergie se garde, mais sa qualité baisse', juste: true }, { v: 'faim', t: 'Parce qu\'on a faim', retour: 'La faim est le signal ! La raison derrière, c\'est que l\'énergie mangée est devenue chaleur.' }],
          reponse: 'descend',
        });
      },
    },
    {
      chapitre: 'La Terre',
      titre: 'Les plantes et les recycleurs',
      texte: `<p>Au début de presque toutes les chaînes de la vie, il y a la lumière du Soleil, une énergie de très bonne qualité. Les plantes en gardent une petite part dans leurs molécules (${F.rPlante.v[0]} à ${F.rPlante.v[1]} % ${src('rPlante')}), les animaux mangent les plantes, d'autres animaux mangent ces animaux… (livre <a href="livre.html?l=vivant/neige-marine">La neige marine</a>). À chaque étape, une partie devient de la chaleur.</p>
        <p>À la fin, les champignons et les bactéries recyclent les restes (livre <a href="livre.html?l=vivant/decomposeurs">Les recycleurs de la forêt</a>).</p>
        <div data-hypothese="compost"></div>
        <div data-quand="hypothese-compost" class="cache"><p>Un tas de compost est <b>plus chaud</b> que l'air : en mangeant les feuilles mortes, les recycleurs font descendre leur énergie chimique, et la rendent en chaleur. C'est la dernière marche de la chaîne. Et dans les abysses, sans Soleil, des bactéries commencent la chaîne avec l'énergie chimique d'un gaz (livre <a href="livre.html?l=vivant/sources-chaudes">La vie sans soleil</a>).</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('La chaîne de la vie');
        app.corps.append(el('div', { class: 'chaine-en' }, ...[['☀️', 'lumière (très bonne qualité)'], ['🌿', 'plantes'], ['🐛', 'animaux'], ['🍄', 'recycleurs'], ['♨️', 'chaleur tiède']].flatMap(([i, t], k) => [k ? el('span', { class: 'fleche-en' }, '→') : null, el('span', { class: 'maillon-en' }, el('span', { class: 'icone-en' }, i), t)])));
        avantDeVoir(livre, {
          id: 'compost', question: 'Un gros tas de compost, l\'automne, est-il plus chaud, plus froid, ou pareil que l\'air ?',
          choix: [{ v: 'chaud', t: 'Plus chaud', icone: '♨️' }, { v: 'froid', t: 'Plus froid', icone: '🧊' }, { v: 'pareil', t: 'Pareil', icone: '🟰' }],
          pourquoi: [{ v: 'chaleur', t: 'Les recycleurs rendent de la chaleur en mangeant, comme nous', juste: true }, { v: 'humide', t: 'C\'est humide, donc froid', retour: 'Humide, oui, mais plein de petits êtres vivants qui travaillent et chauffent.' }],
          reponse: 'chaud',
        });
      },
    },
    {
      chapitre: 'Le temps',
      titre: 'La flèche du temps',
      texte: `<p>Si on te montre un film d'un verre qui se brise, tu sais tout de suite s'il passe à l'endroit ou à l'envers. Le temps a un sens, une « flèche » : c'est l'idée de l'astronome anglais Arthur Eddington, en ${F.fleche.v} ${src('fleche')} ${src('flecheSens')}.</p>
        <p>Regarde ce film de billes, puis décide.</p>
        <div data-hypothese="film"></div>
        <div data-quand="hypothese-film" class="cache"><p>Le film passait <b>à l'envers</b> : on a filmé des billes qui se mélangent, puis on l'a rembobiné. Dans le vrai sens du temps, les billes se mélangent, l'entropie grandit. Voir 24 billes se ranger toutes seules d'un côté, c'est tellement improbable qu'on reconnaît un film à l'envers.</p>
        <p>C'est peut-être ça, la flèche du temps : le sens dans lequel l'entropie grandit.</p></div>`,
      entree(app, livre) {
        pageFilm(app, livre);
        avantDeVoir(livre, {
          id: 'film', question: 'Regarde le film à droite (🎬 pour le revoir). Passait-il à l\'endroit ou à l\'envers ?',
          rappel: 'Des billes qui bougent au hasard se mélangent ; elles ne se rangent presque jamais toutes seules.',
          choix: [{ v: 'endroit', t: 'À l\'endroit', icone: '▶️' }, { v: 'envers', t: 'À l\'envers', icone: '◀️' }],
          pourquoi: [{ v: 'range', t: 'Les billes se rangent toutes d\'un côté : c\'est ultra improbable', juste: true }, { v: 'pareil', t: 'On ne peut pas savoir, chaque bille bouge au hasard', retour: 'Pour une seule bille, c\'est vrai ! Mais pour 24 billes qui finissent toutes du même côté, on peut parier sans risque.' }],
          reponse: 'envers',
        });
      },
    },
    {
      titre: 'Ce qu\'il faut retenir',
      texte: `<ul><li>🍞 Les êtres vivants mangent de l'énergie de bonne qualité et rendent de la chaleur tiède ;</li>
        <li>🧩 c'est ce qui leur permet de rester rangés, alors que tout, autour, se dérange ;</li>
        <li>⏳ le temps a une flèche : celui où l'entropie grandit.</li></ul>
        <p>Dernière question : jusqu'où peut-on refroidir ? Rendez-vous au <a href="livre.html?l=energie/zero-absolu">zéro absolu</a>.</p>
        <button class="montre" data-action="film">Montre-moi le film des billes</button>`,
      entree(app, livre) { pageFilm(app, livre); },
      actions: { film: (app) => app.film.jouer() },
    },
  ],
};
