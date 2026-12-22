// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le zéro absolu » (planche 🔥) : la température, c'est l'agitation ; il y a un « plus froid possible »,
// −273,15 °C = 0 K ; la course au froid (Faraday, Dewar, la nébuleuse du Boomerang, le record de 2018) ;
// le troisième principe : on s'en approche, on ne l'atteint jamais. Et les trois principes résumés.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, s, nb, commentLire, zoneLecture, lisible, puissanceDix } from '../commun.js';
import { agitation } from '../particules.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

export const FROIDS = [
  { t: '🏠 une chambre (20 °C)', k: C.kelvin(20), phrase: 'Une chambre à 20 °C : 293 kelvins.' },
  { t: `🧪 Faraday, ${1845}`, k: C.kelvin(F.faraday.v), cle: 'faraday', phrase: `Vers 1845, Michael Faraday liquéfie des gaz et atteint ${nb(F.faraday.v)} °C, soit environ ${nb(C.kelvin(F.faraday.v), 0)} K.` },
  { t: `💧 Dewar, ${F.dewarAn.v}`, k: C.kelvin(F.dewar.v), cle: 'dewar', phrase: `En ${F.dewarAn.v}, James Dewar liquéfie l'hydrogène à ${nb(F.dewar.v)} °C, environ ${nb(C.kelvin(F.dewar.v), 0)} K.` },
  { t: '🌌 nébuleuse du Boomerang', k: F.boomerang.v, cle: 'boomerang', phrase: 'La nébuleuse du Boomerang, un nuage de gaz dans l\'espace : environ 1 K, l\'endroit naturel le plus froid connu.' },
  { t: `❄️ record, ${F.recordAn.v}`, k: F.record.v * 1e-12, cle: 'record', phrase: `En ${F.recordAn.v}, des chercheurs de Brême (Allemagne) atteignent ${F.record.v} picokelvins : ${F.record.v} millièmes de milliardième de kelvin au-dessus du zéro absolu.` },
];

function regleFroid(app, { flou = [] } = {}) {
  const W = 460, H = 320, x0 = 90, lmin = -12, lmax = 3;
  const y = (k) => H - 20 - ((Math.log10(k) - lmin) / (lmax - lmin)) * (H - 100);
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une règle des températures en kelvins, chaque cran divise par 10' });
  S.append(s('line', { x1: x0, y1: y(10 ** lmin), x2: x0, y2: y(10 ** lmax), stroke: '#2a6fb0', 'stroke-width': 4 }));
  for (let e = lmin; e <= lmax; e += 3) S.append(s('line', { x1: x0 - 6, y1: y(10 ** e), x2: x0 + 6, y2: y(10 ** e), stroke: '#555' }), s('text', { x: x0 - 10, y: y(10 ** e) + 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: e === 0 ? '1 K' : `${puissanceDix(10 ** e, 0).replace('1 × ', '')} K` }));
  S.append(s('text', { x: x0 - 10, y: H - 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: '↓ vers 0 K (jamais atteint)' }));
  const lecture = zoneLecture('Touche une étiquette pour la lire.');
  // les étiquettes s'écartent pour ne pas se chevaucher (au moins 22 px), reliées à leur vraie place par un trait
  const ordre = FROIDS.map((f, i) => ({ f, i, yv: y(f.k) })).sort((a, b) => b.yv - a.yv);
  let precedent = Infinity;
  for (const o of ordre) { o.ye = Math.min(o.yv, precedent - 22); precedent = o.ye; }
  for (const { f, i, yv, ye } of ordre) {
    const g = s('g', { class: flou.includes(i) ? 'flou-hyp-en' : null }, s('circle', { cx: x0, cy: yv, r: 6, fill: '#c4621a' }), s('line', { x1: x0 + 6, y1: yv, x2: x0 + 40, y2: ye, stroke: '#b9a37c' }),
      s('text', { x: x0 + 44, y: ye + 4, class: 'etiq-en', texte: f.t }),
      s('text', { x: W - 4, y: ye + 4, 'text-anchor': 'end', class: 'etiq-en petit', texte: f.k >= 1 ? `${nb(f.k, 0)} K` : `${puissanceDix(f.k, 1)} K` }));
    S.append(g); lisible(g, f.phrase, lecture);
  }
  app.corps.append(el('div', { class: 'graphe-en' }, commentLire('regle-froid', 'la règle du froid', ['En haut, le plus chaud ; en bas, le plus froid, en kelvins.', 'Chaque grand cran <b>divise par 1 000</b> : la règle descend vers le zéro absolu sans jamais l\'atteindre.', 'Touche une étiquette pour lire son histoire.']), S, lecture));
}

export default {
  titre: 'Le zéro absolu',
  sousTitre: 'le plus froid possible, et le troisième principe',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le plus froid',
      titre: 'Plus froid, plus lent',
      texte: `<p>Tu te souviens : la chaleur, c'est l'agitation des atomes (livre <a href="livre.html?l=energie/c-est-quoi">C'est quoi, l'énergie ?</a>). Plus c'est froid, plus ils sont lents.</p>
        <p>À droite, un modèle : des billes qui s'agitent selon la température. Le curseur se libère après ton hypothèse.</p>
        <div data-hypothese="lent"></div>
        <div data-quand="hypothese-lent" class="cache"><p>Plus on refroidit, plus les atomes ralentissent. Il y a donc un « plus froid possible » : quand ils ont perdu toute l'agitation qu'on peut leur prendre. C'est le <b>zéro absolu</b>. (En vrai, la physique des tout petits dit qu'ils gardent un minuscule frémissement, même là.)</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Des atomes qui ralentissent');
        const A = agitation(app, { n: 24, temperature: 293, etiquette: '' });
        const lire = (k) => `${nb(k - C.ZERO_C, 2)} °C = ${k} K`;
        const sortie = el('output', {}, lire(293));
        const cur = el('input', { type: 'range', min: 0, max: 400, step: 1, value: 293, 'aria-label': 'Température en kelvins' });
        cur.addEventListener('input', () => { A.regler(Number(cur.value)); sortie.textContent = lire(Number(cur.value)); });
        app.corps.append(A.el, el('label', { class: 'curseur-en' }, '🌡️ ', cur, sortie));
        app.zero = { regler(k) { cur.value = k; cur.dispatchEvent(new Event('input')); } };
        avantDeVoir(livre, {
          id: 'lent', question: 'Si on refroidit encore et encore, sans s\'arrêter, les atomes…',
          choix: [{ v: 'toujours', t: 'ralentissent toujours, il n\'y a pas de limite au froid', icone: '♾️' }, { v: 'limite', t: 'ralentissent jusqu\'à presque s\'arrêter : il y a un plus froid possible', icone: '🛑' }, { v: 'accelere', t: 'finissent par accélérer', icone: '⏩' }],
          pourquoi: [{ v: 'zero', t: 'On ne peut pas aller plus lent qu\'immobile', juste: true }, { v: 'chaud', t: 'Le chaud, lui, n\'a pas de limite : le froid non plus', retour: 'Le chaud peut monter très haut, mais le froid a un fond : on ne peut pas avoir moins que « pas d\'agitation ».' }],
          reponse: 'limite', reveler: () => app.zero.regler(5),
        }, { bloques: [cur] });
      },
    },
    {
      titre: 'Le zéro absolu',
      texte: `<p>Les physiciens ont mesuré ce « plus froid possible ». L'échelle des kelvins commence pile là : 0 K ${src('kelvinDebut')}.</p>
        <div data-hypothese="degres"></div>
        <div data-quand="hypothese-degres" class="cache"><p>Le zéro absolu vaut <b>${nb(F.zeroAbsolu.v, 2)} °C</b> ${src('zeroAbsolu')}. C'est le fond de l'échelle : rien ne peut être plus froid.</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Le zéro absolu');
        regleFroid(app);
        avantDeVoir(livre, {
          id: 'degres', question: 'Le zéro absolu (0 K), c\'est combien en <b>degrés Celsius</b> ?',
          rappel: 'L\'eau gèle à 0 °C. Les gaz que liquéfiait Faraday : vers −130 °C.',
          nombre: { min: -1000, max: 0, pas: 0.05, unite: '°C', depart: -100, format: (v) => nb(v, 2), formatEcart: (v) => nb(v, 2) }, tolerance: 30,
          pourquoi: [{ v: 'kelvin', t: 'Je me souviens des kelvins : on ajoute 273,15', juste: true }, { v: 'loin', t: 'Des millions de degrés sous zéro', retour: 'Le chaud peut monter à des millions de degrés (le cœur du Soleil), mais le froid s\'arrête bien plus tôt.' }],
          reponse: F.zeroAbsolu.v,
        });
      },
    },
    {
      chapitre: 'La course',
      titre: 'La course au froid',
      texte: `<p>Depuis deux siècles, des scientifiques font la course pour s'approcher du zéro absolu. Vers 1845, Michael Faraday liquéfie presque tous les gaz connus et atteint ${nb(F.faraday.v)} °C ${src('faraday')}. En ${F.dewarAn.v}, James Dewar liquéfie l'hydrogène à ${nb(F.dewar.v)} °C ${src('dewar')} ${src('dewarAn')}.</p>
        <p>Dans l'espace, la nébuleuse du Boomerang est à environ ${F.boomerang.v} K : le plus froid naturel connu ${src('boomerang')}.</p>
        <div data-hypothese="record"></div>
        <div data-quand="hypothese-record" class="cache"><p>En ${F.recordAn.v}, des chercheurs de l'université de Brême ont atteint <b>${F.record.v} picokelvins</b>, soit ${puissanceDix(F.record.v * 1e-12, 1)} K ${src('record')} : ${F.record.v} millièmes de milliardième de degré au-dessus du zéro absolu !</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('La course au froid');
        regleFroid(app, { flou: [4] });
        avantDeVoir(livre, {
          id: 'record', question: `Le record de froid en laboratoire (${F.recordAn.v}) : à combien de kelvins au-dessus du zéro absolu ?`,
          rappel: 'Sur la règle, chaque grand cran divise par 1 000.',
          nombre: { min: 1e-15, max: 10, echelle: 'log', unite: 'kelvins', depart: 0.01, reperes: [{ v: 1e-3, t: 'un millième' }, { v: 1e-6, t: 'un millionième' }, { v: 1e-9, t: 'un milliardième' }] },
          pourquoi: [{ v: 'tres', t: 'Bien plus froid que l\'espace : les labos font mieux que la nature', juste: true }, { v: 'espace', t: 'Comme l\'espace, environ 1 K', retour: 'Les laboratoires ont fait bien mieux que l\'espace : des milliards de fois plus près du zéro.' }],
          reponse: F.record.v * 1e-12, reveler: () => app.corps.querySelectorAll('.flou-hyp-en').forEach((x) => x.classList.remove('flou-hyp-en')),
        });
      },
    },
    {
      chapitre: 'Le 3e principe',
      titre: 'On s\'approche, on n\'arrive jamais',
      texte: `<p>Pourquoi le record n'est-il pas 0 K pile ?</p>
        <div data-hypothese="jamais"></div>
        <div data-quand="hypothese-jamais" class="cache"><p>Non : on peut s'approcher du zéro absolu, mais on ne peut <b>jamais</b> l'atteindre ${src('zeroInatteignable')}. Plus on est près, plus il devient difficile de retirer encore un peu de chaleur.</p>
        <p>C'est le <b>troisième principe</b> de la thermodynamique : en s'approchant du zéro absolu, l'entropie s'approche d'une valeur fixe, la plus petite ${src('troisiemePrincipe')}. Il n'y a presque plus qu'une seule façon de ranger les atomes.</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('La course au froid');
        regleFroid(app);
        avantDeVoir(livre, {
          id: 'jamais', question: 'Avec une machine parfaite et beaucoup de temps, pourrait-on atteindre <b>exactement</b> 0 K ?',
          choix: [{ v: 'oui', t: 'Oui, un jour', icone: '✅' }, { v: 'non', t: 'Non, jamais exactement', icone: '🚫' }],
          pourquoi: [{ v: 'dur', t: 'Chaque pas vers le zéro est plus dur que le précédent', juste: true }, { v: 'techno', t: 'Il manque juste une meilleure machine', retour: 'Ce n\'est pas une question de machine : c\'est une loi de la nature.' }],
          reponse: 'non',
        });
      },
    },
    {
      titre: 'Les trois principes',
      texte: `<p>Voici les lois de la chaleur que tu as rencontrées dans ce rayon :</p>
        <ol><li><b>Premier principe</b> : l'énergie ne se crée pas et ne se perd pas, elle se transforme (<a href="livre.html?l=energie/transformations">Rien ne se perd</a>) ;</li>
        <li><b>Second principe</b> : toute seule, la chaleur va du chaud vers le froid, l'entropie d'un système isolé grandit (<a href="livre.html?l=energie/entropie">Du chaud vers le froid</a>, <a href="livre.html?l=energie/moteur-thermique">Carnot</a>) ;</li>
        <li><b>Troisième principe</b> : on ne peut jamais atteindre le zéro absolu.</li></ol>
        <p>Un physicien a résumé ça en blague : « 1. Tu ne peux pas gagner. 2. Tu ne peux même pas faire match nul. 3. Tu ne peux pas quitter la partie. »</p>
        <button class="montre" data-action="froid">Montre-moi des atomes presque immobiles</button>`,
      entree(app) {
        app.vider(); app.titre('Des atomes qui ralentissent');
        const A = agitation(app, { n: 24, temperature: 293 });
        app.corps.append(A.el);
        app.agit = A;
      },
      actions: { froid: (app) => app.agit.regler(3) },
    },
  ],
};
