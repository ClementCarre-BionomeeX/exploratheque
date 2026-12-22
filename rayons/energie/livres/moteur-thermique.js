// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le moteur à chaleur de Carnot » (planche 🔥) : la machine à vapeur (Newcomen, Watt et son condenseur),
// il faut du chaud ET du froid (Carnot, 1824), le kelvin, le rendement maximal 1 − T froid ÷ T chaud, et pourquoi
// on chauffe si fort.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, s, grands, nb } from '../commun.js';
import { moteurChaleur } from '../moteur.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const KELVIN = mot('kelvin', 'L\'unité de température des physiciens. Un kelvin a la même taille qu\'un degré Celsius, mais on commence à compter au zéro absolu, le plus froid possible.');
const SOURCE = mot('source', 'Ici, un endroit qui donne ou reçoit de la chaleur : un feu, de l\'air, une rivière…');
export const EXEMPLE = { chaud: 527, froid: 27 };

function pageMoteur(app, livre, opts) {
  app.vider(); app.titre('Le moteur à chaleur');
  const M = moteurChaleur(app, opts);
  app.corps.append(M.el, el('p', { class: 'note-en' }, 'Dessin : la flèche de gauche, la chaleur qui entre ; celle de droite, la chaleur rejetée vers le froid. La roue tourne d\'autant plus vite que le rendement maximal est grand.'));
  app.moteur = M;
  return M;
}

function pageThermometre(app) {
  app.vider(); app.titre('Celsius et kelvins');
  const W = 420, H = 300;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Deux échelles côte à côte : les degrés Celsius et les kelvins' });
  const y = (k) => H - 20 - (k / 400) * (H - 40);
  S.append(s('line', { x1: 150, y1: y(0), x2: 150, y2: y(400), stroke: '#555', 'stroke-width': 3 }), s('line', { x1: 270, y1: y(0), x2: 270, y2: y(400), stroke: '#555', 'stroke-width': 3 }),
    s('text', { x: 150, y: 12, 'text-anchor': 'middle', class: 'etiq-en', texte: '°C' }), s('text', { x: 270, y: 12, 'text-anchor': 'middle', class: 'etiq-en', texte: 'K' }));
  const reperes = [[0, 'zéro absolu'], [C.kelvin(0), 'la glace fond'], [C.kelvin(37), 'ton corps'], [C.kelvin(100), 'l\'eau bout']];
  const kCache = [];
  for (const [k, t] of reperes) {
    S.append(s('line', { x1: 140, y1: y(k), x2: 280, y2: y(k), stroke: '#c4621a', 'stroke-dasharray': '4 3' }),
      s('text', { x: 134, y: y(k) + 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: `${nb(k - C.ZERO_C, 2)} °C` }),
      s('text', { x: 300, y: y(k) - 4, class: 'etiq-en petit', texte: t }));
    const tk = s('text', { x: 286, y: y(k) + 12, class: 'etiq-en petit valeur-k', texte: `${nb(k, 2)} K` });
    kCache.push(tk); S.append(tk);
  }
  app.corps.append(S, el('p', { class: 'note-en' }, 'Les deux échelles ont des degrés de la même taille : seul le point de départ change.'));
  app.thermo = { S, kCache };
}

export default {
  titre: 'Le moteur à chaleur de Carnot',
  sousTitre: 'il faut du chaud et du froid',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'La vapeur',
      titre: 'La machine à vapeur',
      texte: `<p>En ${F.newcomen.v}, l'Anglais Thomas Newcomen construit la première machine à vapeur vraiment utile, pour pomper l'eau des mines ${src('newcomen')}. On y fait bouillir de l'eau : la vapeur pousse un piston, puis on la refroidit avec de l'eau froide.</p>
        <p>En ${F.wattVapeur.v}, James Watt a une idée qui change tout : refroidir la vapeur dans un récipient <b>séparé</b>, toujours froid ${src('wattVapeur')}. Sa machine fait bien plus de travail avec le même charbon.</p>
        <div data-hypothese="watt"></div>
        <div data-quand="hypothese-watt" class="cache"><p>Un moteur à chaleur fait passer de la chaleur du chaud vers le froid, et en prend une partie au passage pour faire du mouvement. Sans un côté froid, la chaleur ne « coule » pas à travers le moteur. Le récipient séparé de Watt restait toujours bien froid.</p></div>`,
      entree(app, livre) {
        const M = pageMoteur(app, livre, { chaud: 100, froid: 100, min: 0, max: 100 });
        avantDeVoir(livre, {
          id: 'watt', question: 'Pourquoi avoir un côté <b>bien froid</b> aide-t-il une machine à vapeur ?',
          rappel: 'La chaleur va toute seule du chaud vers le froid (livre Du chaud vers le froid).',
          choix: [{ v: 'couler', t: 'La chaleur doit couler du chaud vers le froid à travers la machine', icone: '🌊' }, { v: 'abime', t: 'Pour que la machine ne s\'abîme pas', icone: '🛠️' }, { v: 'rien', t: 'Ça ne change rien, seul le feu compte', icone: '🔥' }],
          pourquoi: [{ v: 'principe', t: 'Le second principe : la chaleur ne coule que vers plus froid', juste: true }, { v: 'feu', t: 'C\'est le feu qui donne l\'énergie', retour: 'Le feu donne l\'énergie, oui. Mais pour qu\'elle traverse le moteur, il faut un endroit plus froid où elle puisse aller.' }],
          reponse: 'couler', reveler: () => M.regler(100, 20),
        }, { bloques: M.curseurs });
      },
    },
    {
      chapitre: 'Carnot',
      titre: 'Le chaud et le froid de Sadi Carnot',
      texte: `<p>En ${F.carnot.v}, un jeune ingénieur français, Sadi Carnot, publie un petit livre : <i>Réflexions sur la puissance motrice du feu</i> ${src('carnotLivre')}. On l'appelle aujourd'hui le « père de la thermodynamique » ${src('carnotPere')}.</p>
        <p>Il comprend qu'un moteur à chaleur a besoin de deux ${SOURCE}s : une chaude et une froide. Et que le mieux qu'il puisse faire dépend <b>seulement</b> de leurs températures ${src('carnotTemperatures')}.</p>
        <div data-hypothese="ecart"></div>
        <div data-quand="hypothese-ecart" class="cache"><p>Plus l'écart entre le chaud et le froid est grand, plus le moteur peut changer de chaleur en mouvement ${src('ecartTemperatures')}. Joue avec les deux curseurs : quand ils sont égaux, plus rien.</p></div>`,
      entree(app, livre) {
        const M = pageMoteur(app, livre, { chaud: 100, froid: 20, min: 0, max: 600 });
        avantDeVoir(livre, {
          id: 'ecart', question: 'Si on écarte davantage le chaud et le froid, le moteur peut faire…',
          choix: [{ v: 'plus', t: 'plus de mouvement avec la même chaleur', icone: '⬆️' }, { v: 'moins', t: 'moins de mouvement', icone: '⬇️' }, { v: 'pareil', t: 'pareil, seule la chaleur compte', icone: '🟰' }],
          pourquoi: [{ v: 'pente', t: 'Comme l\'eau : plus la chute est haute, plus la roue tourne fort', juste: true }],
          reponse: 'plus', reveler: () => M.regler(500, 20),
        }, { bloques: M.curseurs });
      },
    },
    {
      chapitre: 'Le kelvin',
      titre: 'Compter depuis le plus froid possible',
      texte: `<p>Pour faire ses calculs, il faut une échelle de température qui commence au <b>plus froid possible</b> : le zéro absolu (livre <a href="livre.html?l=energie/zero-absolu">Le zéro absolu</a>). C'est l'échelle des ${KELVIN}s, qui commence à 0 K ${src('kelvinDebut')}.</p>
        <p>Le zéro absolu vaut ${nb(F.zeroAbsolu.v, 2)} °C ${src('zeroAbsolu')}. Un kelvin a la même taille qu'un degré Celsius.</p>
        <div data-hypothese="zero"></div>
        <div data-quand="hypothese-zero" class="cache"><p>0 °C = <b>${nb(C.ZERO_C, 2)} K</b> : pour passer des degrés Celsius aux kelvins, on ajoute ${nb(C.ZERO_C, 2)} ${src('kelvin')}. Ton corps, à 37 °C, est à ${nb(C.kelvin(37), 2)} K.</p></div>`,
      entree(app, livre) {
        pageThermometre(app);
        avantDeVoir(livre, {
          id: 'zero', question: 'La glace fond à 0 °C. Combien de <b>kelvins</b> est-ce ?',
          rappel: `Le zéro absolu : ${nb(F.zeroAbsolu.v, 2)} °C = 0 K.`,
          nombre: { min: -300, max: 600, pas: 0.05, unite: 'kelvins', depart: 0, format: (v) => nb(v, 2), formatEcart: (v) => nb(v, 2) }, tolerance: 5,
          pourquoi: [{ v: 'monter', t: 'Pour aller de −273,15 à 0, on monte de 273,15', juste: true }, { v: 'zero', t: '0 reste 0', retour: 'Les deux échelles ne commencent pas au même endroit : le 0 des kelvins est tout en bas, bien plus froid.' }],
          reponse: C.ZERO_C,
        }, { flous: app.thermo.kCache });
      },
    },
    {
      titre: 'Ce que Carnot dit du rendement',
      texte: `<p>Voici la formule de Carnot, avec les températures en kelvins :</p>
        <p class="formule-en">rendement maximal = 1 − T froid ÷ T chaud</p>
        <p>Aucun moteur à chaleur, même parfait, ne peut faire mieux.</p>
        <div data-hypothese="carnot"></div>
        <div data-quand="hypothese-carnot" class="cache"><p>${EXEMPLE.chaud} °C = ${nb(C.kelvin(EXEMPLE.chaud), 2)} K et ${EXEMPLE.froid} °C = ${nb(C.kelvin(EXEMPLE.froid), 2)} K. 1 − ${nb(C.kelvin(EXEMPLE.froid), 2)} ÷ ${nb(C.kelvin(EXEMPLE.chaud), 2)} ≈ <b>${nb(C.carnot(EXEMPLE.chaud, EXEMPLE.froid) * 100, 1)} %</b>. Même parfait, ce moteur rejette plus d'un tiers de sa chaleur vers le froid. Les vrais moteurs font moins bien, à cause des frottements et des fuites.</p></div>`,
      entree(app, livre) {
        const M = pageMoteur(app, livre, { chaud: 100, froid: 100, min: 0, max: 1000 });
        avantDeVoir(livre, {
          id: 'carnot', question: `Une chaudière à <b>${EXEMPLE.chaud} °C</b>, de l'air à <b>${EXEMPLE.froid} °C</b>. Quel rendement maximal (en %) ?`,
          rappel: ['Ajoute 273,15 pour passer en kelvins.', 'Puis 1 − froid ÷ chaud.'],
          nombre: { min: 0, max: 100, pas: 0.5, unite: '%', depart: 90 }, tolerance: 5,
          pourquoi: [{ v: 'kelvins', t: '800 K et 300 K : 1 − 3/8', juste: true }, { v: 'celsius', t: 'En degrés : 1 − 27 ÷ 527', retour: 'Avec des °C, on trouverait 95 %, beaucoup trop ! Il faut des kelvins, qui commencent au vrai zéro.' }],
          reponse: C.carnot(EXEMPLE.chaud, EXEMPLE.froid) * 100, reveler: () => M.regler(EXEMPLE.chaud, EXEMPLE.froid),
        }, { bloques: M.curseurs });
      },
    },
    {
      titre: 'Chauffer plus, ou refroidir plus ?',
      texte: `<p>Toujours notre chaudière à ${EXEMPLE.chaud} °C et notre air à ${EXEMPLE.froid} °C. On peut gagner 100 degrés d'écart de deux façons.</p>
        <div data-hypothese="cent"></div>
        <div data-quand="hypothese-cent" class="cache"><p>Chaud à ${EXEMPLE.chaud + 100} °C : ${nb(C.carnot(EXEMPLE.chaud + 100, EXEMPLE.froid) * 100, 1)} %. Froid à ${EXEMPLE.froid - 100} °C : ${nb(C.carnot(EXEMPLE.chaud, EXEMPLE.froid - 100) * 100, 1)} %. En théorie, <b>refroidir</b> gagne plus !</p>
        <p>Mais sur Terre, le côté froid ne peut pas descendre beaucoup sous la température de l'air, autour de ${F.froid300.v} kelvins ${src('froid300')} : refroidir plus coûterait de l'énergie. Alors les ingénieurs chauffent le plus fort que les métaux supportent.</p></div>`,
      entree(app, livre) {
        const M = pageMoteur(app, livre, { chaud: EXEMPLE.chaud, froid: EXEMPLE.froid, min: -100, max: 1000 });
        avantDeVoir(livre, {
          id: 'cent', question: 'En théorie, qu\'est-ce qui augmente le plus le rendement maximal ?',
          choix: [{ v: 'chauffer', t: `Chauffer à ${EXEMPLE.chaud + 100} °C`, icone: '🔥' }, { v: 'refroidir', t: `Refroidir à ${EXEMPLE.froid - 100} °C`, icone: '❄️' }, { v: 'pareil', t: 'Pareil : 100 degrés, c\'est 100 degrés', icone: '🟰' }],
          pourquoi: [{ v: 'rapport', t: 'Ce qui compte, c\'est le rapport froid ÷ chaud, pas la différence', juste: true }, { v: 'difference', t: 'Seul l\'écart compte', retour: 'La formule divise : enlever 100 K à 300 K change bien plus le rapport qu\'ajouter 100 K à 800 K.' }],
          reponse: 'refroidir', reveler: () => M.regler(EXEMPLE.chaud, EXEMPLE.froid - 100),
        }, { bloques: M.curseurs });
      },
    },
    {
      titre: 'Ce qu\'il faut retenir',
      texte: `<ul><li>🔥❄️ Un moteur à chaleur a besoin d'une source chaude <b>et</b> d'une froide ;</li>
        <li>🌡️ son rendement maximal ne dépend que de leurs températures, en kelvins : 1 − T froid ÷ T chaud ;</li>
        <li>♨️ une partie de la chaleur part <b>toujours</b> vers le froid : c'est le second principe.</li></ul>
        <p>Les moteurs de voiture, les centrales à charbon et les centrales nucléaires sont tous des moteurs à chaleur : ils obéissent tous à Carnot.</p>
        <button class="montre" data-action="egal">Montre-moi un moteur sans écart</button>`,
      entree(app, livre) { pageMoteur(app, livre, { chaud: EXEMPLE.chaud, froid: EXEMPLE.froid, min: -100, max: 1000 }); },
      actions: { egal: (app) => app.moteur.regler(300, 300) },
    },
  ],
};
