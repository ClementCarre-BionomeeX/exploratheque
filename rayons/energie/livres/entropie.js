// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Du chaud vers le froid : l'entropie » (planche 🔥 Les lois de la chaleur) : les choses qui ne reviennent
// pas en arrière, la chaleur qui va du chaud vers le froid (second principe), compter les façons de ranger des billes
// (comme compter les cases des dés ou les pile-face des pièces), la boîte qui ne se « re-range » jamais, le chiffre
// géant de 100 billes, et l'entropie de Boltzmann.
import { el } from '../../../commun/outils.js';
import { appli, avantDeVoir, mot, s, grands, nb, colonnes, commentLire, zoneLecture, lisible, puissanceDix } from '../commun.js';
import { boiteDeux } from '../particules.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const MICRO = mot('micro-état', 'Une façon précise de ranger toutes les billes : on sait où est CHACUNE. « La bille 1 à gauche, la 2 à droite… »');
const MACRO = mot('macro-état', 'Ce qu\'on voit de loin, sans regarder chaque bille : « 2 à gauche, 2 à droite ».');
const ENTROPIE = mot('entropie', 'Une mesure du nombre de façons de ranger les grains (atomes, molécules, billes…) sans que ça se voie de loin.');
const ISOLE = mot('isolé', 'Qui n\'échange rien avec le dehors : ni énergie, ni matière.');

// ---------- Page 1 : les billes qui se répandent ----------
function pageRepandre(app, livre) {
  app.vider(); app.titre('Une boîte, une porte ouverte');
  const B = boiteDeux(app, { n: 30 });
  const lancer = el('button', { class: 'principal', onclick: () => { B.lancer(12); livre.signaler('lance'); } }, '▶ Ouvrir et laisser bouger');
  app.corps.append(B.el, el('div', { class: 'rangee-en' }, lancer, el('button', { onclick: () => B.arreter() }, '⏸ Pause')),
    el('p', { class: 'note-en' }, 'Modèle : à chaque instant, une bille prise au hasard passe par la porte, de l\'autre côté. Comme des molécules qui s\'agitent au hasard.'));
  app.boite = B; app.lancer = lancer;
}

// ---------- Page 2 : deux blocs, chaud et froid ----------
function pageBlocs(app, livre) {
  app.vider(); app.titre('Un bloc chaud contre un bloc froid');
  const nA = 500, nB = 500;
  let M = C.deuxBlocs(nA, nB, 4000, 500);
  const W = 460, H = 200, x0 = 40, bas = H - 30, tmax = 400;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Deux courbes : l\'énergie moyenne par atome du bloc chaud et du bloc froid au cours du temps' });
  S.append(s('line', { x1: x0, y1: 10, x2: x0, y2: bas, stroke: '#555' }), s('line', { x1: x0, y1: bas, x2: W - 10, y2: bas, stroke: '#555' }),
    s('text', { x: x0 + 4, y: 18, class: 'etiq-en petit', texte: '↑ énergie par atome (≈ température)' }), s('text', { x: W - 10, y: H - 8, 'text-anchor': 'end', class: 'etiq-en petit', texte: 'temps →' }));
  const lA = s('polyline', { fill: 'none', stroke: '#d0402a', 'stroke-width': 3 }), lB = s('polyline', { fill: 'none', stroke: '#2a6fb0', 'stroke-width': 3 });
  S.append(lA, lB);
  const y = (e) => bas - (e / 9) * (bas - 20);
  let pA = [], pB = [], t = 0;
  const sortie = el('div');
  function point() {
    pA.push(`${(x0 + (t / tmax) * (W - x0 - 10)).toFixed(1)},${y(M.eA / nA).toFixed(1)}`);
    pB.push(`${(x0 + (t / tmax) * (W - x0 - 10)).toFixed(1)},${y(M.eB / nB).toFixed(1)}`);
    lA.setAttribute('points', pA.join(' ')); lB.setAttribute('points', pB.join(' '));
    sortie.replaceChildren(grands([['🟥 bloc chaud', `${nb(M.eA / nA, 1)} par atome`], ['🟦 bloc froid', `${nb(M.eB / nB, 1)} par atome`]]));
  }
  function remettre() { clearInterval(app.minuteur); M = C.deuxBlocs(nA, nB, 4000, 500); pA = []; pB = []; t = 0; point(); }
  function lancer() {
    remettre();
    app.minuteur = setInterval(() => { for (let k = 0; k < 1500; k++) M.pas(); t++; point(); if (t >= tmax) { clearInterval(app.minuteur); livre.signaler('egal'); } }, 16);
  }
  const bouton = el('button', { class: 'principal', onclick: lancer }, '▶ Coller les deux blocs');
  app.corps.append(commentLire('blocs-courbes', 'ces deux courbes', ['La courbe <b>rouge</b> : l\'énergie moyenne d\'un atome du bloc chaud. La <b>bleue</b> : celle du bloc froid.', 'Plus la courbe est haute, plus le bloc est chaud.', 'De gauche à droite, le temps passe.', 'Les petits zigzags, c\'est le hasard : notre modèle n\'a que 1 000 atomes. Un vrai objet en a des milliards de milliards, et ses zigzags seraient bien trop petits pour être vus.']),
    S, sortie, el('div', { class: 'rangee-en' }, bouton),
    el('p', { class: 'note-en' }, 'Modèle : 500 atomes de chaque côté, et des « grains » d\'énergie (4 000 dans le chaud, 500 dans le froid) qui sautent au hasard d\'un atome à n\'importe quel autre.'));
  remettre();
  app.blocs = { lancer, bouton };
}

// ---------- Page 3 : compter les façons (4 billes, 4 pièces) ----------
const COMPTE4 = [4, 3, 2, 1, 0].map((g) => ({ g, n: Number(C.combinaisons(4, g)) }));
function pageCompter(app, livre, { flou = true } = {}) {
  app.vider(); app.titre('Toutes les façons de ranger 4 billes');
  const zone = el('div', { class: 'facons-en' });
  // les 16 rangements, groupés par nombre de billes à gauche
  for (const { g } of COMPTE4) {
    const col = el('div', { class: 'col-facons-en' }, el('b', {}, `${g} à gauche`));
    for (let m = 0; m < 16; m++) {
      const bits = [0, 1, 2, 3].map((i) => (m >> i) & 1);
      if (bits.filter((b) => b).length !== g) continue;
      const S = s('svg', { viewBox: '0 0 84 26', class: 'mini-boite-en', role: 'img', 'aria-label': `billes ${bits.map((b, i) => `${i + 1} ${b ? 'à gauche' : 'à droite'}`).join(', ')}` });
      S.append(s('rect', { x: 1, y: 1, width: 82, height: 24, rx: 4, fill: '#fffaf2', stroke: '#8a6a3a' }), s('line', { x1: 42, y1: 1, x2: 42, y2: 25, stroke: '#8a6a3a', 'stroke-width': 2 }));
      let iG = 0, iD = 0;
      bits.forEach((b, i) => { const x = b ? 8 + 9 * iG++ : 50 + 9 * iD++; S.append(s('circle', { cx: x + 3, cy: 13, r: 4, fill: ['#c4621a', '#2a6fb0', '#2e8b57', '#7d4fb3'][i] }), s('text', { x: x + 3, y: 24, 'text-anchor': 'middle', style: 'font-size:6px', texte: String(i + 1) })); });
      col.append(S);
    }
    zone.append(col);
  }
  const tableau = el('table', { class: 'tableau-en' },
    el('tr', {}, el('th', {}, '4 billes'), ...COMPTE4.map((c) => el('th', {}, `${c.g} G · ${4 - c.g} D`))),
    el('tr', {}, el('th', {}, 'façons'), ...COMPTE4.map((c) => el('td', {}, String(c.n)))),
    el('tr', {}, el('th', {}, '4 pièces'), ...COMPTE4.map((c) => el('th', {}, `${c.g} pile · ${4 - c.g} face`))),
    el('tr', {}, el('th', {}, 'façons'), ...COMPTE4.map((c) => el('td', {}, String(c.n)))));
  const tout = el('div', {}, zone, commentLire('tableau-billes-pieces', 'le tableau billes et pièces', ['Ligne du haut : combien de billes à gauche (G) et à droite (D). En dessous : de combien de façons on peut le faire.', 'Lignes du bas : 4 pièces qu\'on lance. « Pile » joue le rôle de « à gauche ».', 'Les nombres sont les <b>mêmes</b> : 1, 4, 6, 4, 1. Une bille, c\'est comme une pièce : deux côtés possibles.', `En tout : ${nb(Number(C.toutesFacons(4)))} façons (2 × 2 × 2 × 2).`]), tableau);
  if (flou) tout.classList.add('flou-hyp-en');
  app.corps.append(tout);
  app.compter = { tout };
}

// ---------- Pages 4-5 : la boîte qui tourne ----------
function pageRetour(app, livre, { n = 10, vitesse = 20, mesurer = false } = {}) {
  app.vider(); app.titre(mesurer ? 'Combien de temps pour revenir ?' : 'Reviendront-elles toutes à gauche ?');
  let nb_ = n;
  const mesure = el('div');
  let B;
  function construire(k) {
    app.vider(); app.titre(mesurer ? 'Combien de temps pour revenir ?' : 'Reviendront-elles toutes à gauche ?');
    nb_ = k;
    B = boiteDeux(app, { n: k });
    const etat = { retours: 0, dernier: 0, depart: false };
    B.quand((b) => { if (b.nG === nb_) { etat.retours++; etat.dernier = b.pas; } maj(); });
    const maj = () => {
      const moy = etat.retours ? B.boite.pas / etat.retours : null;
      mesure.replaceChildren(grands([['« toutes à gauche » revues', etat.retours], ['échanges en tout', B.boite.pas.toLocaleString('fr-FR')], ['en moyenne, un retour tous les', moy ? `${nb(moy, 0)} échanges` : '—']]));
    };
    maj();
    const choix = el('div', { class: 'rangee-en' }, ...[4, 10, 100].map((m) => el('button', { 'aria-pressed': String(m === k), 'data-n': m, onclick: () => construire(m) }, `${m} billes`)));
    const lancer = el('button', { class: 'principal', onclick: () => B.lancer(vitesse) }, '▶ Laisser bouger');
    const vite = el('button', { onclick: () => B.lancer(2000) }, '⏩ Très vite');
    const proba = el('p', { class: 'note-en', html: `Chance que les ${k} billes soient toutes à gauche à un instant donné : 1 sur 2<sup>${k}</sup> = 1 sur ${k <= 30 ? nb(2 ** k) : puissanceDix(2 ** k, 2)}. Comme tirer « pile » ${k} fois de suite avec une pièce.` });
    app.corps.append(choix, B.el, el('div', { class: 'rangee-en' }, lancer, vite, el('button', { onclick: () => B.arreter() }, '⏸ Pause')), mesure, proba);
    app.boite = B; app.boutons = [lancer, vite, ...choix.querySelectorAll('button')];
    app.retour = { construire, etat };
  }
  construire(n);
}

// ---------- Page 6 : 100 billes ----------
function pageCent(app, { flou = true } = {}) {
  app.vider(); app.titre('100 billes : toutes les façons');
  const n = 100;
  const vals = Array.from({ length: n + 1 }, (_, k) => {
    const c = C.combinaisons(n, k), o = C.ordre(c);
    return { t: String(k), v: Number(c), phrase: `${k} bille${k > 1 ? 's' : ''} à gauche : ${k === 0 || k === n ? '1 seule façon' : `${o.exposant >= 6 ? `${nb(o.mantisse, 2)} × 10<sup>${o.exposant}</sup>` : nb(Number(c))} façons`}.` };
  });
  const moitie = C.ordre(C.combinaisons(n, n / 2));
  const g = colonnes(vals, { titreAxe: 'nombre de billes à gauche (sur 100)', etiquettes: 'peu', H: 220 });
  const tout = el('div', {}, commentLire('cent-billes', 'ces colonnes', ['Chaque colonne : un nombre de billes à gauche, de 0 à 100.', 'Sa hauteur : le nombre de façons de le faire (de micro-états).', 'Au milieu (50 à gauche, 50 à droite), la colonne est la plus haute. Aux bords (0 ou 100), elle est si petite qu\'on ne la voit pas : 1 seule façon !', 'Touche une colonne pour lire son nombre exact de façons.']), g,
    grands([['toutes à gauche', '1 façon'], ['moitié-moitié', `${nb(moitie.mantisse, 2)} × 10<sup>${moitie.exposant}</sup> façons`], ['chance de « toutes à gauche »', `1 sur ${puissanceDix(2 ** n, 2)}`]]));
  if (flou) tout.classList.add('flou-hyp-en');
  app.corps.append(tout);
  app.cent = { tout };
}

// ---------- Page 7 : deux dés ----------
function pageDes(app) {
  app.vider(); app.titre('Deux dés : la somme 7 a le plus de façons');
  const vals = Array.from({ length: 11 }, (_, i) => { const somme = i + 2, f = 6 - Math.abs(7 - somme); return { t: String(somme), v: f, phrase: `Somme ${somme} : ${f} façon${f > 1 ? 's' : ''} sur 36.` }; });
  app.corps.append(commentLire('des-facons', 'ces colonnes', ['Chaque colonne : une somme de deux dés, de 2 à 12.', 'Sa hauteur : le nombre de cases (sur 36) qui donnent cette somme.', 'Le 7 a 6 façons, le 2 et le 12 une seule : comme « moitié-moitié » et « toutes à gauche ».']),
    colonnes(vals, { titreAxe: 'somme des deux dés', H: 200 }));
}

export default {
  titre: 'Du chaud vers le froid : l\'entropie',
  sousTitre: 'le second principe, en comptant les façons de ranger',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Ce qui ne revient pas',
      titre: 'Les choses qui ne reviennent pas',
      texte: `<p>Verse un peu de lait dans un chocolat chaud : il se mélange tout seul. Tu as déjà vu le lait se « démélanger » tout seul, et remonter en goutte blanche ? Jamais !</p>
        <p>Une odeur de gâteau se répand dans toute la maison ; elle ne revient jamais toute seule dans le four. Une chambre rangée se dérange toute seule… et jamais l'inverse.</p>
        <p>À droite, 30 billes sont toutes dans la moitié gauche d'une boîte. On ouvre la porte du milieu.</p>
        <div data-hypothese="repandre"></div>
        <div data-quand="hypothese-repandre" class="cache"><p>Elles se répartissent des deux côtés, à peu près moitié-moitié… et y restent. Pourtant, chaque bille bouge au hasard et peut repasser à gauche ! Pourquoi ne reviennent-elles pas toutes ? C'est tout le secret de ce livre.</p></div>`,
      entree(app, livre) {
        pageRepandre(app, livre);
        avantDeVoir(livre, {
          id: 'repandre', question: 'Quand la porte est ouverte, les billes vont…',
          rappel: 'Chaque bille passe la porte au hasard, dans un sens ou dans l\'autre.',
          choix: [{ v: 'rester', t: 'rester toutes à gauche', icone: '⬅️' }, { v: 'moitie', t: 'se répartir des deux côtés', icone: '↔️' }, { v: 'droite', t: 'passer toutes à droite', icone: '➡️' }],
          pourquoi: [{ v: 'hasard', t: 'Au hasard, il n\'y a pas de raison d\'être d\'un côté plutôt que de l\'autre', juste: true }, { v: 'pousse', t: 'Elles se poussent pour avoir de la place', retour: 'Dans notre modèle, elles ne se poussent pas du tout ! Le hasard suffit.' }],
          reponse: 'moitie', reveler: () => app.lancer.click(),
        }, { bloques: [app.lancer] });
      },
    },
    {
      titre: 'Du chaud vers le froid',
      texte: `<p>Pose un bloc chaud contre un bloc froid. La chaleur, c'est l'agitation des atomes (livre <a href="livre.html?l=energie/c-est-quoi">C'est quoi, l'énergie ?</a>) : ici, des grains d'énergie qui sautent au hasard d'un atome à l'autre.</p>
        <div data-hypothese="blocs"></div>
        <div data-quand="hypothese-blocs" class="cache"><p>Les deux blocs finissent à la <b>même température</b>, tiède. La chaleur va toujours, toute seule, du plus chaud vers le plus froid ${src('chaudFroid')}. Jamais l'inverse sans aide : c'est le <b>second principe de la thermodynamique</b>, dit par Rudolf Clausius dans les années 1850 ${src('clausius')}.</p>
        <p>Le premier principe disait : l'énergie se conserve. Le second dit : elle s'<b>étale</b>.</p></div>`,
      entree(app, livre) {
        pageBlocs(app, livre);
        avantDeVoir(livre, {
          id: 'blocs', question: 'On colle un bloc chaud contre un bloc froid, et on attend. Que se passe-t-il ?',
          choix: [{ v: 'tiede', t: 'Ils deviennent tièdes tous les deux', icone: '🟰' }, { v: 'pire', t: 'Le chaud devient plus chaud, le froid plus froid', icone: '↕️' }, { v: 'rien', t: 'Chacun garde sa température', icone: '⏸️' }],
          pourquoi: [{ v: 'grains', t: 'Les grains d\'énergie sautent au hasard, ils s\'étalent', juste: true }, { v: 'froid', t: 'Le froid passe dans le chaud', retour: 'On le dit souvent (« ferme la porte, le froid entre »), mais c\'est la chaleur qui sort : le froid, c\'est seulement moins d\'agitation.' }],
          reponse: 'tiede', reveler: () => app.blocs.lancer(),
        }, { bloques: [app.blocs.bouton] });
      },
    },
    {
      chapitre: 'Compter',
      titre: 'Compter les façons de ranger',
      texte: `<p>Pour comprendre, prenons seulement <b>4 billes</b>, numérotées. Chacune peut être à gauche ou à droite.</p>
        <p>Une façon précise de les ranger (on sait où est chaque bille) s'appelle un ${MICRO} ${src('microEtat')}. Ce qu'on voit de loin (« combien à gauche ? ») s'appelle un ${MACRO}.</p>
        <p>C'est exactement comme dans <a href="livre.html?l=cartes/combien-de-facons">Combien de façons ?</a> : on compte des rangements.</p>
        <div data-hypothese="six"></div>
        <div data-quand="hypothese-six" class="cache"><p>Il y a <b>6</b> façons d'avoir 2 billes de chaque côté, mais une seule d'avoir les 4 à gauche. Et c'est le même tableau que 4 pièces lancées : 1, 4, 6, 4, 1 façons d'avoir 4, 3, 2, 1, 0 « pile ».</p>
        <p>Si chaque rangement a la même chance, le moitié-moitié sort 6 fois plus souvent que le « toutes à gauche ». Comme le 7 avec deux dés, qui a 6 façons sur 36 contre une seule pour le 2 (livre <a href="livre.html?l=probabilites/somme-deux-des">La somme de deux dés</a>).</p></div>`,
      entree(app, livre) {
        pageCompter(app, livre);
        avantDeVoir(livre, {
          id: 'six', question: 'Avec 4 billes numérotées, de combien de façons peut-on en avoir <b>2 à gauche et 2 à droite</b> ?',
          rappel: ['Pour avoir les 4 à gauche, il n\'y a qu\'une façon.', 'Pour en avoir 3 à gauche, il y a 4 façons : on choisit laquelle est à droite.'],
          nombre: { min: 0, max: 16, pas: 1, unite: 'façons', depart: 2 }, tolerance: 0,
          pourquoi: [{ v: 'paires', t: 'Je compte les paires possibles à mettre à gauche : 1-2, 1-3, 1-4, 2-3…', juste: true }, { v: 'deux', t: '2 à gauche, donc 2 façons', retour: 'Deux billes, oui, mais lesquelles ? 1 et 2, ou 1 et 3, ou 3 et 4… Il faut compter les paires.' }],
          reponse: Number(C.combinaisons(4, 2)), reveler: () => app.compter.tout.classList.remove('flou-hyp-en'),
        });
      },
    },
    {
      chapitre: 'La boîte',
      titre: 'Reviendront-elles toutes à gauche ?',
      texte: `<p>Revenons à la boîte. Les billes sont toutes à gauche, on ouvre la porte. Chaque bille change de côté au hasard.</p>
        <div data-hypothese="retour"></div>
        <div data-quand="hypothese-retour" class="cache"><p>Avec <b>4 billes</b>, elles reviennent souvent toutes à gauche : essaie ! Avec <b>10</b>, de temps en temps. Avec <b>100</b>… tu peux laisser tourner toute ta vie, ça n'arrivera pas.</p>
        <p>Ce n'est pas interdit : c'est seulement <b>extraordinairement rare</b>, comme faire « pile » 100 fois de suite.</p></div>`,
      entree(app, livre) {
        pageRetour(app, livre, { n: 10, vitesse: 20 });
        avantDeVoir(livre, {
          id: 'retour', question: 'Si on attend, les billes reviendront-elles toutes à gauche <b>toutes seules</b> ?',
          rappel: 'Avec 4 billes : 1 seule façon d\'être toutes à gauche sur 16.',
          choix: [{ v: 'jamais', t: 'Jamais : c\'est impossible', icone: '🚫' }, { v: 'rarement', t: 'Oui, mais d\'autant plus rarement qu\'elles sont nombreuses', icone: '🎲' }, { v: 'souvent', t: 'Oui, souvent, quel que soit leur nombre', icone: '🔁' }],
          pourquoi: [{ v: 'facons', t: '« Toutes à gauche » n\'a qu\'une façon, et le total double à chaque bille', juste: true }, { v: 'loi', t: 'Une loi de la physique l\'interdit', retour: 'Rien ne l\'interdit ! Chaque bille peut repasser à gauche. C\'est le nombre de façons qui le rend rarissime.' }],
          reponse: 'rarement', reveler: () => app.boite.lancer(20),
        }, { bloques: app.boutons });
      },
    },
    {
      titre: 'Au bout de combien de temps ?',
      texte: `<p>Avec 10 billes, combien d'échanges faut-il attendre, en moyenne, entre deux « toutes à gauche » ?</p>
        <div data-hypothese="combien"></div>
        <div data-quand="hypothese-combien" class="cache"><p>Il y a 2<sup>10</sup> = <b>${nb(C.retourMoyen(10))}</b> façons de ranger 10 billes, et une seule est « toutes à gauche ». En moyenne, il faut environ ${nb(C.retourMoyen(10))} échanges pour la revoir : laisse tourner « très vite » et regarde la moyenne mesurée s'en approcher (c'est un résultat des mathématiciens : le temps moyen de retour vaut 1 divisé par la chance de cet état).</p>
        <p>Avec 100 billes : 2<sup>100</sup>, environ ${puissanceDix(C.retourMoyen(100), 1)} échanges. À mille échanges par seconde, il faudrait des milliards de milliards de fois l'âge de l'Univers.</p></div>`,
      entree(app, livre) {
        pageRetour(app, livre, { n: 10, vitesse: 2000, mesurer: true });
        avantDeVoir(livre, {
          id: 'combien', question: 'Avec <b>10 billes</b>, combien d\'échanges en moyenne entre deux retours de « toutes à gauche » ?',
          rappel: ['Chaque bille : 2 côtés. 10 billes : 2 × 2 × … (10 fois) façons.', 'Une seule de ces façons est « toutes à gauche ».'],
          nombre: { min: 1, max: 1e7, echelle: 'log', unite: 'échanges', depart: 30, reperes: [{ v: 10, t: '10' }, { v: 100, t: '100' }, { v: 1000, t: '1 000' }, { v: 1e5, t: '100 000' }] },
          pourquoi: [{ v: 'puissance', t: '2 multiplié 10 fois par lui-même', juste: true }, { v: 'dix', t: '10 billes, 10 échanges pour les remettre', retour: 'Il suffirait de 10 échanges si on choisissait les bonnes billes. Mais le hasard choisit, et il remet souvent à droite celles qui étaient revenues.' }],
          reponse: C.retourMoyen(10), reveler: () => app.boite.lancer(2000),
        }, { bloques: app.boutons });
      },
    },
    {
      titre: '100 billes : un nombre géant',
      texte: `<p>Avec 100 billes, comptons les façons pour chaque nombre de billes à gauche. Le graphique est flouté le temps de ta réponse.</p>
        <div data-hypothese="cent"></div>
        <div data-quand="hypothese-cent" class="cache"><p>« Toutes à gauche » : <b>1</b> façon. « Moitié-moitié » : ${nb(C.ordre(C.combinaisons(100, 50)).mantisse, 2)} × 10<sup>${C.ordre(C.combinaisons(100, 50)).exposant}</sup> façons, un 1 suivi de 29 chiffres ! La chance que les 100 billes soient toutes à gauche : 1 sur 2<sup>100</sup>, comme tirer « pile » 100 fois de suite.</p>
        <p>Et dans un verre de lait, il n'y a pas 100 molécules, mais bien plus que des milliards de milliards… Voilà pourquoi le lait ne se démélange jamais.</p></div>`,
      entree(app, livre) {
        pageCent(app);
        avantDeVoir(livre, {
          id: 'cent', question: 'Avec 100 billes, combien de fois plus de façons pour « moitié-moitié » que pour « toutes à gauche » ?',
          rappel: ['4 billes : 6 façons contre 1.', '10 billes : 252 façons contre 1.'],
          nombre: { min: 1, max: 1e40, echelle: 'log', unite: 'fois', depart: 1000, reperes: [{ v: 1e3, t: 'mille' }, { v: 1e9, t: 'un milliard' }, { v: 1e20, t: '10²⁰' }, { v: 1e30, t: '10³⁰' }] },
          pourquoi: [{ v: 'explose', t: 'De 4 à 10 billes, ça a déjà bondi de 6 à 252', juste: true }, { v: 'cent', t: 'Environ 100 fois', retour: 'Ça grandit bien plus vite que le nombre de billes : chaque bille ajoutée multiplie presque par deux.' }],
          reponse: Number(C.combinaisons(100, 50)), reveler: () => app.cent.tout.classList.remove('flou-hyp-en'),
        });
      },
    },
    {
      chapitre: 'L\'entropie',
      titre: 'L\'entropie : compter les façons',
      texte: `<p>En ${F.entropieMot.v}, Rudolf Clausius invente un mot pour ce qui grandit quand la chaleur s'étale : l'${ENTROPIE}, d'après un mot grec qui veut dire « transformation » ${src('entropieMot')} ${src('entropieGrec')}.</p>
        <p>En ${F.boltzmann.v}, l'Autrichien Ludwig <b>Boltzmann</b> comprend ce qu'elle est ${src('boltzmann')} : elle mesure le <b>nombre de micro-états</b>, le nombre de façons de ranger les atomes sans que ça se voie de loin ${src('boltzmannMicro')}. Sa formule, S = k log W, est gravée sur sa tombe ${src('tombe')}.</p>
        <p>Le second principe devient presque évident : un système ${ISOLE} va vers ce qui a le plus de façons, et son entropie ne diminue pas ${src('entropieMonte')}. Pas parce qu'une force l'y pousse : parce que c'est, de très, très loin, le plus probable.</p>
        <p>Tu le savais déjà avec les dés : le 7 sort plus souvent parce qu'il a plus de façons. L'entropie, c'est la même idée, avec des milliards de milliards d'atomes.</p>
        <button class="montre" data-action="cent">Montre-moi les 100 billes</button>`,
      entree(app) { pageDes(app); },
      actions: { cent: (app) => pageCent(app, { flou: false }) },
    },
  ],
};
