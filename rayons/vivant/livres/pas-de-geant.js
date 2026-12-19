// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Pourquoi pas de scarabée géant ? » : loi du carré et du cube, respiration par diffusion, l'exception du Carbonifère.
import { el, nombre } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer } from '../insectes/hypotheses-ins.js';

/** Agrandir de k fois : ce qui se passe (tout est relatif à la bête de départ) */
export function agrandir(k) {
  return {
    longueur: k,
    poids: k ** 3,           // le volume (donc le poids) suit le cube
    force: k ** 2,           // la force d'une patte suit la surface de sa coupe (le carré)
    charge: k,               // poids ÷ force : chaque cm² de patte porte k fois plus
    diffusion: k ** 2,       // le temps de diffusion suit le carré de la distance
  };
}

function reglageK(app, livre, k0, quand, max = 25) {
  const sortie = el('b');
  const r = el('input', { type: 'range', min: 1, max, step: 1, value: k0 });
  const maj = () => { const k = Number(r.value); sortie.textContent = `× ${k}`; quand(k); livre.signaler('k', k); if (k >= 10) livre.signaler('k10', k); };
  r.addEventListener('input', maj);
  app.corps.append(el('div', { class: 'reglage-ins' }, el('label', {}, 'Agrandir : ', sortie), r));
  app.curseurK = { r, maj };
  maj();
}

// ---------- Le cube ----------
function cube(app, livre, k0 = 2, { masque = false } = {}) {
  app.vider(); app.titre('Le cube qui grandit <span class="schema-ins">schéma</span>');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 300' });
  const res = el('div');
  app.corps.append(S, res);
  reglageK(app, livre, k0, (k) => {
    k = Math.min(k, 6);
    S.replaceChildren();
    const c = Math.min(40, 220 / k), x0 = 120, y0 = 270;
    // face avant (k × k petits carrés) + dessus + côté en perspective
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
      S.append(svg('rect', { x: x0 + i * c, y: y0 - (j + 1) * c, width: c, height: c, fill: '#e8c27a', stroke: '#7a5a22' }));
      const d = c * 0.45;
      if (j === k - 1) S.append(svg('path', { d: `M${x0 + i * c},${y0 - k * c} l${d},${-d} l${c},0 l${-d},${d} Z`, fill: '#f3d9a0', stroke: '#7a5a22' }));
      if (i === k - 1) S.append(svg('path', { d: `M${x0 + k * c},${y0 - (j + 1) * c} l${d},${-d} l0,${c} l${-d},${d} Z`, fill: '#c9a060', stroke: '#7a5a22' }));
    }
        const kk = Number(app.curseurK.r.value);
    res.innerHTML = `<div class="grands-chiffres"><div>côté<b>× ${kk}</b></div><div>surface d'une face<b>× ${nombre(kk ** 2)}</b>(${kk} × ${kk})</div><div>volume, poids<b>× ${nombre(kk ** 3)}</b>(${kk} × ${kk} × ${kk})</div></div>`;
  }, 6);
  cacherResultat(app, res, masque);
}

/** Hypothèse d'abord : le tableau et le curseur restent flous jusqu'au verrou */
function cacherResultat(app, res, oui) {
  masquer(res, oui);
  masquer(app.corps.querySelector('.reglage-ins'), oui);
}

// ---------- Le lucane agrandi ----------
function lucaneGeant(app, livre, k0 = 1, { oxygene = false, masque = false } = {}) {
  app.vider(); app.titre('Le lucane agrandi <span class="schema-ins">schéma</span>');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 260' });
  const res = el('div');
  app.corps.append(S, res, el('div', { class: 'galerie-ins' }, photo('lucane', 'Le vrai lucane cerf-volant mâle', { classe: 'petite' })));
  const L0 = v('lucaneMale'); // cm
  reglageK(app, livre, k0, (k) => {
    const a = agrandir(k);
    S.replaceChildren();
    // le lucane dessiné de profil, ses pattes plient quand la charge augmente (schéma)
    const echelle = 0.55 + Math.log(k) * 0.33, plie = Math.min(1, (a.charge - 1) / 12);
    const g = svg('g', { transform: `translate(300,${150 - plie * 30}) scale(${echelle})` });
    const yP = 20 + plie * 0; // pattes
    for (const x of [-40, 0, 40]) g.append(svg('path', { d: `M${x},10 L${x - 15 - plie * 25},${30 + 10 - plie * 22} L${x - 20 - plie * 40},${60 - plie * 40}`, stroke: '#3b240c', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }));
    // corps : couleur = oxygène qui arrive (plus c'est grand, plus le centre manque d'oxygène)
    const manque = oxygene ? Math.min(1, (a.diffusion - 1) / 150) : 0;
    const grad = svg('radialGradient', { id: 'o2' }, svg('stop', { offset: '0%', 'stop-color': manque > 0.02 ? `rgb(${90 + 120 * manque},${60 - 30 * manque},${30})` : '#6b4318' }), svg('stop', { offset: '100%', 'stop-color': '#6b4318' }));
    S.append(svg('defs', {}, grad));
    g.append(svg('ellipse', { cx: 0, cy: 0, rx: 70, ry: 26, fill: 'url(#o2)', stroke: '#2a1806', 'stroke-width': 3 }));
    g.append(svg('circle', { cx: 78, cy: -4, r: 16, fill: '#4a2e0e' }));
    g.append(svg('path', { d: 'M90,-12 C120,-40 140,-30 150,-50 M90,4 C125,0 140,15 155,0', stroke: '#2a1806', 'stroke-width': 5, fill: 'none' }));
    S.append(g);
    S.append(svg('line', { x1: 0, x2: 600, y1: 215, y2: 215, stroke: '#8a7a5a', 'stroke-width': 3 }));
    S.append(svg('text', { x: 10, y: 250, texte: `longueur : ${nombre(L0 * k, 1)} cm${plie >= 1 ? ' — les pattes ne tiennent plus !' : ''}` }));
    res.innerHTML = `<table class="tableau-ins"><tr><th>quand on agrandit × ${k}</th><th>devient</th></tr>
      <tr><td>la longueur</td><td class="nb">× ${nombre(a.longueur)}</td></tr>
      <tr><td>le poids (le volume)</td><td class="nb">× ${nombre(a.poids)}</td></tr>
      <tr><td>la force des pattes (leur coupe)</td><td class="nb">× ${nombre(a.force)}</td></tr>
      <tr><td>ce que porte chaque cm² de patte</td><td class="nb"><b>× ${nombre(a.charge)}</b></td></tr>
      ${oxygene ? `<tr><td>le temps pour que l'oxygène atteigne le fond des trachées</td><td class="nb"><b>× ${nombre(a.diffusion)}</b></td></tr>` : ''}</table>`;
    app.info(k === 1 ? `Un vrai lucane mâle : ${n('lucaneMale')} cm ${src('lucaneMale')}.` : '');
  });
  cacherResultat(app, res, masque);
}

// ---------- L'oxygène ----------
function oxygene(app) {
  app.vider(); app.titre('L\'air : aujourd\'hui et au Carbonifère');
  const [a, b] = v('oxygeneCarbonifere'), auj = v('oxygeneAujourdhui');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 170' });
  const barre = (y, val, val2, texte, coul) => {
    S.append(svg('text', { x: 10, y: y + 18, texte }));
    S.append(svg('rect', { x: 200, y, width: val * 10, height: 26, fill: coul }));
    if (val2) S.append(svg('rect', { x: 200 + val * 10, y, width: (val2 - val) * 10, height: 26, fill: coul, opacity: 0.45 }));
    S.append(svg('text', { x: 206 + (val2 || val) * 10, y: y + 18, texte: `${nombre(val, 2)}${val2 ? ` à ${nombre(val2)}` : ''} %` }));
  };
  barre(30, auj, null, 'aujourd\'hui', '#5a9ad0');
  barre(80, a, b, 'Carbonifère (au plus haut)', '#2a6fb0');
  for (let t = 0; t <= 30; t += 10) S.append(svg('line', { x1: 200 + t * 10, x2: 200 + t * 10, y1: 118, y2: 124, stroke: '#333' }), svg('text', { x: 200 + t * 10, y: 138, 'text-anchor': 'middle', texte: `${t} %` }));
  S.append(svg('line', { x1: 200, x2: 520, y1: 118, y2: 118, stroke: '#333' }));
  S.append(svg('text', { x: 10, y: 160, style: 'font-weight: 800', texte: 'part d\'oxygène dans l\'air (en %) →' }));
  app.corps.append(S, el('div', { class: 'etiquette', html: '<b>Comment lire :</b> plus la barre est longue, plus l\'air contient d\'oxygène (sur 100 bulles d\'air, combien sont de l\'oxygène). La partie claire : la valeur a changé au cours du Carbonifère.' }),
    el('div', { class: 'galerie-ins' }, photo('meganeura', 'Un fossile de <i>Meganeura monyi</i>'), photo('libellule', 'Une libellule d\'aujourd\'hui, pour comparer')));
}

export default {
  titre: 'Pourquoi pas de scarabée géant ?',
  sousTitre: 'le carré, le cube et la respiration',
  monter(zone) { return appliSimple(zone); },
  pages: [
    {
      chapitre: 'Le cube', titre: 'Le cube qui grandit',
      texte: `<p>Prends un cube et multiplie son côté par <b>2</b>.</p>
        <ul><li>Chaque face devient 2 × 2 = <b>4 fois</b> plus grande.</li>
        <li>Le volume devient 2 × 2 × 2 = <b>8 fois</b> plus grand ${src('cubeDouble')}.</li></ul>
        <p>Et si on multiplie le côté par 3 ?</p>
        <div data-hypothese="cube3"></div>
        <div data-quand="hypothese-cube3" class="cache"><p>Côté × 3 : les faces × 9, le volume × 27. Le volume grandit <b>beaucoup plus vite</b> que les surfaces !</p>
        <p>Les savants appellent ça la <b><span class="mot" data-def="Quand on agrandit un objet k fois, ses surfaces sont multipliées par k × k (le carré) et son volume par k × k × k (le cube).">loi du carré et du cube</span></b>.</p>
        <button class="montre" data-action="trois">Montre-moi un cube × 3</button></div>`,
      entree(app, livre) {
        cube(app, livre, 2, { masque: true });
        placerHypothese(livre, {
          id: 'cube3', question: 'On multiplie le côté du cube par <b>3</b>. Son volume est multiplié par combien ?',
          rappel: ['Côté × 2 : chaque face × 4 (2 × 2), le volume × 8 (2 × 2 × 2).'],
          nombre: { min: 1, max: 60, pas: 1, depart: 6, unite: 'fois' }, tolerance: 2,
          pourquoi: [
            { v: 'trois', t: 'Côté × 3, donc tout × 3', retour: 'C\'est vrai pour une longueur… mais le volume compte dans les trois sens : 3 × 3 × 3.' },
            { v: 'neuf', t: 'Comme une face : 3 × 3', retour: '3 × 3 = 9, c\'est la face (le carré). Le volume a une dimension de plus : 3 × 3 × 3.' },
            { v: 'cube', t: '3 × 3 × 3, comme 2 × 2 × 2 pour le double', juste: true },
          ],
          reponse: 27,
          reveler: () => cube(app, livre, 3),
        });
      },
      actions: { trois(app, livre) { cube(app, livre, 3); } },
    },
    {
      chapitre: 'Le cube', titre: 'Le poids contre la force',
      texte: `<p>Pour un animal, c'est pareil :</p>
        <ul><li>son <b>poids</b> dépend de son volume : il suit le <b>cube</b> ;</li>
        <li>la <b>force</b> d'un muscle ou la solidité d'une patte dépend de sa <span class="mot" data-def="La surface qu'on voit quand on coupe la patte en travers, comme une rondelle de saucisson.">section</span> (sa coupe) : elle suit le <b>carré</b> ${src('muscleCarre')}.</li></ul>
        <p>On agrandit le lucane 10 fois. Chaque petit bout de ses pattes doit-il porter plus, ou moins, qu'avant ?</p>
        <div data-hypothese="charge"></div>
        <div data-quand="hypothese-charge" class="cache"><p>À × 10, il pèse 1 000 fois plus, mais ses pattes ne sont que 100 fois plus solides : chaque petit bout de patte doit porter <b>10 fois plus</b>.</p>
        <p>Agrandis-le encore avec le curseur.</p>
        <button class="montre" data-action="dix">Montre-moi le lucane × 10</button></div>
        <div data-quand="k10" class="cache"><p>Regarde les pattes plier. Un animal trop grand avec la même forme s'écroulerait sous son poids ${src('effondrement')}. </p></div>`,
      entree(app, livre) {
        lucaneGeant(app, livre, 1, { masque: true });
        placerHypothese(livre, {
          id: 'charge', question: 'Lucane agrandi × 10 : chaque cm² de patte porte combien de fois plus qu\'avant ?',
          rappel: ['Le poids suit le cube : × 10 → × 10 × 10 × 10.', 'La force d\'une patte suit le carré (sa coupe) : × 10 → × 10 × 10.'],
          nombre: { min: 0.1, max: 10000, echelle: 'log', depart: 1, unite: 'fois', reperes: [{ v: 0.1, t: '10 fois moins' }, { v: 1, t: 'pareil' }, { v: 10, t: '10' }, { v: 100, t: '100' }, { v: 1000, t: '1 000' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'poids', t: 'Il pèse 1 000 fois plus, donc 1 000 fois plus', retour: 'Le poids est bien × 1 000, mais les pattes aussi deviennent plus solides (× 100) : il reste 1 000 ÷ 100.' },
            { v: 'pareil', t: 'Tout grandit pareil, donc ça ne change rien', retour: 'C\'est l\'intuition de beaucoup de gens ! Mais le poids (le cube) grandit plus vite que la force (le carré).' },
            { v: 'divise', t: 'Poids ÷ force : 1 000 ÷ 100', juste: true },
          ],
          reponse: 10,
          reveler: () => lucaneGeant(app, livre, 10),
        });
      },
      actions: { dix(app, livre) { lucaneGeant(app, livre, 10); } },
    },
    {
      chapitre: 'Respirer', titre: 'Respirer par des tuyaux',
      texte: `<p>Nous, nous respirons avec des poumons, et notre <b>sang</b> transporte l'oxygène partout dans le corps.</p>
        <p>Un insecte n'a pas de poumons. L'air entre par de petits trous sur les côtés (les <span class="mot" data-def="Les petits trous sur les côtés du corps d'un insecte, par où l'air entre.">stigmates</span>), puis voyage dans des tuyaux de plus en plus fins, les <span class="mot" data-def="Les petits tuyaux remplis d'air qui traversent tout le corps d'un insecte.">trachées</span>, qui vont directement jusqu'aux cellules ${src('pasDeSang')}.</p>
        <p>Chez les petits insectes, l'oxygène avance dans ces tuyaux presque uniquement tout seul, par <b><span class="mot" data-def="Le mouvement des petites particules qui se répandent toutes seules d'un endroit où il y en a beaucoup vers un endroit où il y en a peu, comme une goutte d'encre dans l'eau.">diffusion</span></b> ${src('tracheesDiffusion')}. Même chez les gros, c'est la diffusion qui fait le dernier bout du chemin ${src('tracheesBout')}.</p>
        <p>Le problème : la diffusion est rapide sur de petites distances, mais très lente sur de grandes. Si la distance est <b>2 fois</b> plus longue, il faut <b>4 fois</b> plus de temps ; 10 fois plus longue : <b>100 fois</b> plus de temps ${src('diffusionCarre')}.</p>`,
      entree(app, livre) { lucaneGeant(app, livre, 1, { oxygene: true }); },
    },
    {
      chapitre: 'Respirer', titre: 'Le lucane géant étouffe',
      texte: `<p>Agrandis encore le lucane, et regarde la dernière ligne : le temps pour que l'oxygène arrive au bout des trachées.</p>
        <p>À × 20, notre lucane mesure 1,5 m. Combien de temps l'oxygène mettrait-il pour arriver au fond de ses trachées ?</p>
        <div data-hypothese="etouffe"></div>
        <div data-quand="hypothese-etouffe" class="cache"><p>L'oxygène mettrait <b>400 fois</b> plus de temps à arriver au fond de ses trachées. Le milieu de son corps manquerait d'oxygène (la couleur rouge du schéma).</p>
        <p>Pour les savants, la vitesse de diffusion des gaz est une des principales limites à la taille des insectes, avec le poids de leur carapace ${src('diffusionLimite')}.</p>
        <button class="montre" data-action="vingt">Montre-moi le lucane × 20</button></div>
        <div class="encadre retiens">Un scarabée géant s'écroulerait sous son poids et étoufferait. Le plus grand coléoptère vivant, le titan, dépasse à peine ${n('titanLongueur', 0)} mm ${src('titanLongueur')}.</div>
        ${vignettes([['lucane', 'Le vrai lucane cerf-volant'], ['titan', 'Le titan (<i>Titanus giganteus</i>)']])}`,
      entree(app, livre) {
        lucaneGeant(app, livre, 5, { oxygene: true, masque: true });
        placerHypothese(livre, {
          id: 'etouffe', question: 'Lucane agrandi × 20 : l\'oxygène met combien de fois plus de temps pour aller au fond des trachées ?',
          rappel: ['La diffusion suit le carré de la distance : 2 fois plus loin → 4 fois plus de temps ; 10 fois plus loin → 100 fois plus de temps.'],
          nombre: { min: 1, max: 100000, echelle: 'log', depart: 20, unite: 'fois', reperes: [{ v: 20, t: '20' }, { v: 400, t: '400' }, { v: 8000, t: '8 000' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'vingt', t: 'Il est 20 fois plus grand, donc 20 fois plus', retour: 'Pour une distance, oui ; mais le temps de diffusion suit le carré : 20 × 20.' },
            { v: 'carre', t: '20 × 20, comme 10 × 10 = 100', juste: true },
            { v: 'cube', t: '20 × 20 × 20, comme le poids', retour: 'Le poids suit le cube, mais la diffusion suit le carré de la distance : 20 × 20.' },
          ],
          reponse: 400,
          reveler: () => lucaneGeant(app, livre, 20, { oxygene: true }),
        });
      },
      actions: { vingt(app, livre) { lucaneGeant(app, livre, 20, { oxygene: true }); } },
    },
    {
      chapitre: 'Autrefois', titre: 'L\'exception du Carbonifère',
      texte: () => `<p>Il y a environ ${n('meganeuraAge', 0)} millions d'années ${src('meganeuraAge')}, au <b><span class="mot" data-def="Une période de l'histoire de la Terre, il y a environ ${nombre(Math.round(v('carbonifereDates')[0]))} à ${nombre(Math.round(v('carbonifereDates')[1]))} millions d'années.">Carbonifère</span></b>, vivait <b>Meganeura</b>, une sorte de libellule géante : <b>${n('meganeuraEnvergure', 0)} cm</b> d'une pointe d'aile à l'autre ${src('meganeuraEnvergure')}, avec des ailes de ${n('meganeuraAile', 0)} cm chacune ${src('meganeuraAile')} !</p>
        <p>À cette époque, l'air contenait plus d'oxygène : jusqu'à <b>${n('oxygeneCarbonifere', 0)} %</b> à certains moments ${src('oxygeneCarbonifere')}, contre <b>${nombre(v('oxygeneAujourdhui'), 2)} %</b> aujourd'hui ${src('oxygeneAujourdhui')}.</p>
        <p>Plus d'oxygène dans l'air, c'est plus d'oxygène qui diffuse dans les trachées : une bonne explication pour les insectes géants.</p>
        <div class="encadre attention">Mais les savants en discutent encore ! On a trouvé des libellules géantes plus tard, au Permien, quand l'oxygène avait déjà baissé ; une autre idée est qu'il n'y avait pas encore d'autres grands chasseurs volants ${src('oxygeneDebat')}. Meganeura devait souvent se poser pour bien oxygéner son corps ${src('meganeuraPerche')}.</div>`,
      entree(app) { oxygene(app); },
    },
  ],
};
