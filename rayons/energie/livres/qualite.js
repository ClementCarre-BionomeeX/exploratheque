// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « L'énergie de bonne qualité » (planche 🔥) : pourquoi on dit « consommer » une énergie qui se conserve ;
// énergie concentrée ou éparpillée (le thé et la baignoire) ; la chaleur à 20 °C ne fait rien tourner ; le bateau
// qui voudrait avancer avec la chaleur de la mer ; l'échelle de la qualité.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, s, grands, nb, joules } from '../commun.js';
import { moteurChaleur } from '../moteur.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const AMBIANTE = 20;                 // °C : la pièce (réglage)
const THE = { kg: 0.25, t: 80 };     // une tasse de thé (réglage)
const BAIN = { kg: 150, t: 30 };     // une baignoire tiède (réglage : 150 litres)
export const chaleurAuDessus = (o) => C.chaufferEau(o.kg, o.t - AMBIANTE);

/** L'échelle de la qualité : en haut ce qui sert à tout, en bas la chaleur tiède */
function echelle(app, { surligner = null } = {}) {
  const W = 420, H = 260;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une échelle : électricité et mouvement en haut, chaleur très chaude au milieu, chaleur tiède en bas' });
  const marches = [
    { y: 30, t: '⚡ électricité, 🏃 mouvement, 🏔️ hauteur', c: '#2e8b57', id: 'haut' },
    { y: 95, t: '💡 lumière, 🍪 chimique', c: '#6aa84f', id: 'lumiere' },
    { y: 160, t: '🔥 chaleur très chaude (une flamme)', c: '#e0a02a', id: 'flamme' },
    { y: 225, t: '🌡️ chaleur tiède (20 °C, partout)', c: '#c0603a', id: 'tiede' },
  ];
  for (const m of marches) S.append(s('rect', { x: 20, y: m.y - 22, width: 300, height: 40, rx: 8, fill: m.c, opacity: surligner && surligner !== m.id ? 0.35 : 1 }), s('text', { x: 30, y: m.y + 4, class: 'etiq-en blanc', texte: m.t }));
  S.append(s('path', { d: 'M360 30 V215', stroke: '#555', 'stroke-width': 4 }), s('path', { d: 'M350 205 L360 225 L370 205 Z', fill: '#555' }),
    s('text', { x: 372, y: 120, class: 'etiq-en petit', texte: 'tout' }), s('text', { x: 372, y: 134, class: 'etiq-en petit', texte: 'seul' }));
  app.corps.append(S, el('p', { class: 'note-en' }, 'L\'énergie descend l\'échelle toute seule (la flèche). Pour la remonter, il faut une machine… qui en fait descendre encore plus ailleurs.'));
}

export default {
  titre: 'L\'énergie de bonne qualité',
  sousTitre: 'pourquoi on « consomme » une énergie qui ne se perd pas',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Consommer ?',
      titre: 'Une énergie qui ne se perd pas… et qu\'on consomme',
      texte: `<p>Premier principe : l'énergie ne se perd jamais (livre <a href="livre.html?l=energie/transformations">Rien ne se perd</a>). Pourtant, on « consomme » de l'électricité, et une batterie se vide !</p>
        <div data-hypothese="batterie"></div>
        <div data-quand="hypothese-batterie" class="cache"><p>L'énergie de la batterie est toujours là, dans la pièce, sous forme de <b>chaleur tiède</b> : le téléphone a chauffé un peu, son écran a éclairé les murs qui ont chauffé un peu… Elle n'a pas disparu, elle est <b>descendue</b> l'échelle de droite.</p>
        <p>Consommer de l'énergie, c'est la faire descendre : d'une forme qui sert à tout vers une chaleur tiède qui ne sert presque plus à rien.</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('L\'échelle de la qualité');
        echelle(app);
        avantDeVoir(livre, {
          id: 'batterie', question: 'La batterie d\'un téléphone s\'est vidée. Son énergie…',
          rappel: 'L\'énergie ne peut être ni créée ni détruite.',
          choix: [{ v: 'disparue', t: 'a disparu', icone: '💨' }, { v: 'piece', t: 'est dans la pièce, en chaleur tiède', icone: '🌡️' }, { v: 'reseau', t: 'est repartie dans la prise', icone: '🔌' }],
          pourquoi: [{ v: 'principe', t: 'Elle ne peut pas disparaître ; les appareils finissent tous par chauffer', juste: true }, { v: 'vide', t: 'Vide veut dire qu\'il n\'y a plus rien', retour: 'Il n\'y a plus rien dans la batterie, oui. Mais l\'énergie est passée ailleurs.' }],
          reponse: 'piece',
        });
      },
    },
    {
      titre: 'Concentrée ou éparpillée',
      texte: `<p>Une tasse de thé à ${THE.t} °C (${nb(THE.kg * 1000)} g d'eau) et une baignoire tiède à ${BAIN.t} °C (${BAIN.kg} litres), dans une pièce à ${AMBIANTE} °C.</p>
        <div data-hypothese="bain"></div>
        <div data-quand="hypothese-bain" class="cache"><p>Par rapport à la pièce, le thé a ${joules(chaleurAuDessus(THE))} de chaleur en plus ; la baignoire, <b>${joules(chaleurAuDessus(BAIN))}</b> : environ ${nb(chaleurAuDessus(BAIN) / chaleurAuDessus(THE), 0)} fois plus ! (${nb(C.EAU)} J par kilo et par degré ${src('eau')}.)</p>
        <p>Pourtant, tu ne peux pas faire de thé avec l'eau du bain. Son énergie est <b>éparpillée</b> dans beaucoup d'eau à peine tiède. Celle du thé est <b>concentrée</b> : elle a une meilleure « qualité ». Plus l'énergie est éparpillée, plus il y a de façons de la ranger entre les molécules : plus l'<b>entropie</b> est grande (livre <a href="livre.html?l=energie/entropie">Du chaud vers le froid</a>).</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Le thé et la baignoire');
        const res = el('div', { class: 'cache' }, grands([['🍵 thé', joules(chaleurAuDessus(THE))], ['🛁 baignoire', joules(chaleurAuDessus(BAIN))]]));
        app.corps.append(el('div', { class: 'grands-en' }, el('div', {}, `🍵 ${nb(THE.kg * 1000)} g à ${THE.t} °C`, el('b', {}, 'chaud')), el('div', {}, `🛁 ${BAIN.kg} L à ${BAIN.t} °C`, el('b', {}, 'tiède'))), res,
          el('p', { class: 'note-en' }, `Réglages : pièce à ${AMBIANTE} °C, tasse de ${nb(THE.kg * 1000)} g, baignoire de ${BAIN.kg} L. On compte la chaleur au-dessus de celle de la pièce.`));
        avantDeVoir(livre, {
          id: 'bain', question: 'Lequel contient le plus d\'énergie de chaleur, en plus de celle de la pièce ?',
          choix: [{ v: 'the', t: 'La tasse de thé, bien plus chaude', icone: '🍵' }, { v: 'bain', t: 'La baignoire, bien plus grosse', icone: '🛁' }],
          pourquoi: [{ v: 'masse', t: '600 fois plus d\'eau, 6 fois moins de degrés en plus', juste: true }, { v: 'chaud', t: 'Le plus chaud a le plus d\'énergie', retour: 'Chaud ne veut pas dire beaucoup : une étincelle est très chaude, mais minuscule.' }],
          reponse: 'bain', reveler: () => res.classList.remove('cache'),
        });
      },
    },
    {
      chapitre: '20 °C',
      titre: 'La chaleur à 20 °C ne fait rien tourner',
      texte: `<p>L'air de ta chambre contient une énorme quantité d'énergie : ses molécules s'agitent sans arrêt ! Pourrait-on s'en servir pour faire tourner un moteur ?</p>
        <p>À droite, un moteur à chaleur : il prend de la chaleur d'un côté et en rejette de l'autre. Les deux côtés sont à 20 °C.</p>
        <div data-hypothese="vingt"></div>
        <div data-quand="hypothese-vingt" class="cache"><p>La roue ne bouge pas. Un moteur à chaleur a besoin d'un côté <b>chaud</b> et d'un côté <b>froid</b>. Monte le curseur du chaud : la roue se met à tourner. C'est la grande découverte de Sadi Carnot (livre <a href="livre.html?l=energie/moteur-thermique">Le moteur à chaleur de Carnot</a>).</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Un moteur à chaleur');
        const M = moteurChaleur(app, { chaud: 20, froid: 20, min: 0, max: 300 });
        app.corps.append(M.el);
        app.moteur = M;
        avantDeVoir(livre, {
          id: 'vingt', question: 'Les deux côtés du moteur sont à 20 °C, comme ta chambre. La roue va-t-elle tourner ?',
          choix: [{ v: 'oui', t: 'Oui, l\'air est plein d\'énergie', icone: '🔄' }, { v: 'non', t: 'Non, pas du tout', icone: '⏸️' }],
          pourquoi: [{ v: 'difference', t: 'La chaleur ne coule que du chaud vers le froid : ici, rien ne coule', juste: true }, { v: 'energie', t: 'Il y a de l\'énergie, donc elle peut servir', retour: 'Il y a beaucoup d\'énergie, oui ! Mais elle est partout pareille : rien ne la fait couler à travers le moteur.' }],
          reponse: 'non',
        }, { bloques: M.curseurs, flous: [M.el] });
      },
    },
    {
      titre: 'Le bateau qui pompe la mer',
      texte: `<p>Un inventeur propose un bateau génial : il prend un peu de la chaleur de la mer (il y en a tellement !), la change en mouvement pour avancer, et rejette derrière lui de l'eau un tout petit peu plus froide. Pas de carburant !</p>
        <p>Il respecte le premier principe : l'énergie vient bien de la mer.</p>
        <div data-hypothese="bateau"></div>
        <div data-quand="hypothese-bateau" class="cache"><p>Impossible. Pour tirer du mouvement de la chaleur, il faut qu'elle coule vers un endroit plus <b>froid</b>, et le bateau n'en a pas. Ce serait une machine à mouvement perpétuel « de la seconde espèce », interdite par le second principe ${src('perpetuel')}. Rudolf Clausius l'avait remarqué sur les machines à vapeur : la partie de l'énergie qu'on ne peut plus utiliser ne fait que grandir ${src('clausiusVapeur')}.</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Le bateau de l\'inventeur');
        const W = 420, H = 180;
        const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Un bateau sur la mer, une flèche de chaleur qui monte de la mer vers le bateau' });
        S.append(s('rect', { x: 0, y: 110, width: W, height: 70, fill: '#5a9bd4' }), s('text', { x: 170, y: 100, class: 'etiq-en grand', texte: '🚢' }), s('path', { d: 'M200 150 V112', stroke: '#e0702a', 'stroke-width': 6 }),
          s('text', { x: 210, y: 140, class: 'etiq-en blanc', texte: 'chaleur de la mer ?' }), s('text', { x: 20, y: 30, class: 'etiq-en', texte: 'mer à 15 °C partout' }));
        app.corps.append(S);
        avantDeVoir(livre, {
          id: 'bateau', question: 'Ce bateau peut-il marcher ?',
          choix: [{ v: 'oui', t: 'Oui, l\'énergie vient de la mer', icone: '✅' }, { v: 'non', t: 'Non, impossible', icone: '🚫' }],
          pourquoi: [{ v: 'froid', t: 'Il lui faudrait un endroit plus froid où rejeter de la chaleur', juste: true }, { v: 'premier', t: 'L\'énergie viendrait de nulle part', retour: 'Non : elle vient de la mer, le premier principe est content. C\'est le second qui bloque.' }],
          reponse: 'non',
        });
      },
    },
    {
      titre: 'Ce qu\'il faut retenir',
      texte: `<ul><li>1️⃣ <b>Premier principe</b> : l'énergie se conserve ;</li>
        <li>2️⃣ <b>Second principe</b> : toute seule, elle descend l'échelle de qualité, elle s'éparpille, l'entropie grandit ;</li>
        <li>⚡ « consommer » de l'énergie, c'est la faire descendre : de l'électricité ou de la nourriture vers de la chaleur tiède ;</li>
        <li>🔥 pour tirer du mouvement de la chaleur, il faut du chaud <b>et</b> du froid.</li></ul>
        <p>Les êtres vivants font tout le temps descendre l'énergie pour rester en vie : livre <a href="livre.html?l=energie/vie-entropie">La vie et la flèche du temps</a>.</p>
        <button class="montre" data-action="tiede">Montre-moi où finit toute l'énergie</button>`,
      entree(app) { app.vider(); app.titre('L\'échelle de la qualité'); echelle(app); },
      actions: { tiede: (app) => { app.vider(); app.titre('L\'échelle de la qualité'); echelle(app, { surligner: 'tiede' }); } },
    },
  ],
};
