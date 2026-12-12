// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 3 : « je sais déjà quelque chose » — un indice change les chances.
import { el } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, calcul, brute, simple, tirerUne, compter, phraseChance } from '../jeu.js';
import { grilleCartes, afficheFraction, pari, simulateur, panneau, vues, carteMini } from '../widgets.js';

const INDICES = ['rouge', 'noire', 'coeur', 'pique', 'figure', 'as', 'petite'];
const PAS_FIGURE = { nom: 'pas une figure', court: 'pas une figure', test: (c) => !c.figure };
const INDICE = (id) => (id === 'pasfigure' ? PAS_FIGURE : C[id]);

/** Les indices vrais sur une carte secrète, du plus vague au plus précis */
function indicesSur(carte) {
  const t = [];
  t.push(carte.rouge ? { texte: 'Elle est <b>rouge</b>.', test: (c) => c.rouge } : { texte: 'Elle est <b>noire</b>.', test: (c) => !c.rouge });
  t.push(carte.v > 7 ? { texte: 'Elle est <b>plus forte que 7</b> (8, 9, 10, V, D ou R).', test: (c) => c.v > 7 }
    : { texte: 'Elle est <b>7 ou moins</b> (as, 2, 3, 4, 5, 6 ou 7).', test: (c) => c.v <= 7 });
  t.push(carte.figure ? { texte: 'C\'est une <b>figure</b>.', test: (c) => c.figure } : { texte: 'Ce n\'est <b>pas une figure</b>.', test: (c) => !c.figure });
  t.push({ texte: `C'est un <b>${carte.famille.nom} ${carte.famille.sym}</b>.`, test: (c) => c.f === carte.f });
  t.push(carte.v % 2 === 0 ? { texte: 'Sa valeur est <b>paire</b> (en comptant V = 11, D = 12, R = 13).', test: (c) => c.v % 2 === 0 }
    : { texte: 'Sa valeur est <b>impaire</b> (as = 1, V = 11, D = 12, R = 13).', test: (c) => c.v % 2 === 1 });
  return t;
}

export default {
  titre: 'Je sais déjà quelque chose',
  sousTitre: 'quand un indice change les chances',

  monter(zone, livre) {
    const app = { indices: new Set() };
    app.consigne = el('div', { class: 'consigne' });
    app.fraction = afficheFraction({ total: 'cartes encore possibles' });
    app.grille = grilleCartes({
      quandChange: (g) => { app.fraction.maj(g.nbChoisies(), g.nbPossibles()); livre.signaler('choix', g); },
    });
    app.choixIndices = el('div', { class: 'choix-conditions a' }, el('span', { class: 'etiquette' }, 'Indice :'),
      ...INDICES.map((id) => el('button', { 'data-indice': id, 'data-essai': '', onclick: () => app.basculerIndice(id) }, C[id].court)),
      el('button', { 'data-indice': 'pasfigure', onclick: () => app.basculerIndice('pasfigure') }, 'pas une figure'),
      el('button', { onclick: () => app.poserIndices([]) }, 'aucun'));
    app.jeu = el('div');
    app.pari = pari({ question: '', choix: [], quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On tire une carte, on jette celles qui ne collent pas à l\'indice', jetes: 'cartes jetées', tirer: () => tirerUne() });
    app.vue = vues(zone, {
      indices: panneau('Ce que l\'on sait déjà', app.choixIndices),
      jeu: panneau('Devine la carte', app.jeu),
      grille: panneau(null, app.consigne, app.grille.element, app.fraction.element),
      pari: panneau('Parie d\'abord', app.pari.element),
      sim: panneau(null, app.sim.element),
    });
    app.dire = (t) => { app.consigne.innerHTML = t; };
    app.poserIndices = (ids) => {
      app.indices = new Set(ids);
      const tests = [...app.indices].map((id) => INDICE(id).test);
      for (const b of app.choixIndices.querySelectorAll('[data-indice]')) b.classList.toggle('actif', app.indices.has(b.dataset.indice));
      app.grille.griser(tests.length ? (c) => !tests.every((t) => t(c)) : null);
      livre.signaler('indices', app);
    };
    app.basculerIndice = (id) => {
      const s = new Set(app.indices);
      if (s.has(id)) s.delete(id); else s.add(id);
      app.poserIndices([...s]);
    };
    app.remettre = () => {
      app.grille.toutRemettre(); app.poserIndices([]);
      app.dire('Touche les cartes qui gagnent.');
      app.fraction.element.classList.remove('cache');
      app.vue.montrer('grille');
    };
    app.remettre();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Une carte cachée',
      texte: `<p>Ton amie tire une carte ${MOTS.hasard} et la cache contre elle.</p>
<p>« Est-ce que c'est un roi ? » Pour l'instant, tu ne sais rien. Les 52 cartes sont possibles, et il y a 4 rois :</p>
<p style="text-align:center">${calcul(4, 52)}</p>
<button class="montre" data-action="rois">Montre-moi</button>
<p>Mais ton amie jette un œil à sa carte et dit : « Je te donne un indice : c'est une ${MOTS.figure}. »</p>
<p>Est-ce que ça change ta chance ? Tourne la page !</p>`,
      entree(app) { app.remettre(); },
      actions: { rois(app) { app.grille.choisir(C.roi.test); } },
    },
    {
      chapitre: 'Comprendre', titre: 'On grise ce qui est impossible',
      texte: `<p>« C'est une figure. » Alors toutes les cartes qui ne sont pas des figures sont <b>impossibles</b> : on les grise.</p>
<button class="montre" data-action="indice">Montre-moi l'indice</button>
<p>Il ne reste que <b>12 cartes possibles</b> : les valets, les dames et les rois.</p>
<p>Parmi elles, combien de rois ? Toujours 4.</p>
<p style="text-align:center">${brute(4, 12)} = ${simple(4, 12)}</p>
<p>Tu avais 1 chance sur 13 ; tu as maintenant <b>1 chance sur 3</b> ! L'indice a beaucoup aidé.</p>
<button class="montre" data-action="rois">Montre-moi les rois</button>`,
      entree(app) { app.remettre(); app.grille.choisir(C.roi.test); },
      actions: {
        indice(app) { app.poserIndices(['figure']); app.dire('Indice : c\'est une figure.'); },
        rois(app) { app.poserIndices(['figure']); app.grille.choisir(C.roi.test); app.dire('Indice : c\'est une figure.'); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Le nouveau total',
      texte: `<p>Voici la règle : quand on sait quelque chose, <b>le nombre du bas change</b>.</p>
<div class="encadre">On ne compte plus « sur 52 », mais <b>sur les cartes encore possibles</b>.</div>
<p>Exemple : l'indice est « la carte est rouge ». Il reste 26 cartes possibles. Quelle chance d'avoir un cœur ?</p>
<p style="text-align:center">${calcul(13, 26)}</p>
<button class="montre" data-action="rouge">Montre-moi</button>
<p>Sans indice, un cœur, c'était 1 chance sur 4. Avec l'indice « rouge », c'est 1 chance sur 2.</p>`,
      entree(app) { app.remettre(); },
      actions: { rouge(app) { app.poserIndices(['rouge']); app.grille.choisir(C.coeur.test); app.dire('Indice : la carte est rouge.'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Un indice qui ne sert à rien',
      texte: `<p>Parfois, un indice ne change… rien du tout !</p>
<p>Ton amie dit : « C'est un cœur. » Quelle chance d'avoir un roi ?</p>
<p>Il reste 13 cartes possibles (les cœurs), et un seul roi parmi elles :</p>
<p style="text-align:center">${calcul(1, 13)}</p>
<button class="montre" data-action="coeur">Montre-moi</button>
<p>C'est <b>exactement</b> la même chance que sans indice (4 sur 52 = 1 sur 13) !</p>
<p>Pourquoi ? Parce que les rois sont <b>bien répartis</b> : il y en a un dans chaque famille. Savoir la famille ne dit rien sur la valeur. On dit que ces deux choses sont ${mot('indépendantes', 'Savoir l\'une ne change pas la chance de l\'autre.')}.</p>`,
      entree(app) { app.remettre(); },
      actions: { coeur(app) { app.poserIndices(['coeur']); app.grille.choisir(C.roi.test); app.dire('Indice : c\'est un cœur.'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Impossible ou certain',
      texte: `<p>Un indice peut même rendre les choses <b>impossibles</b>… ou <b>certaines</b>.</p>
<p>Indice : « c'est un cœur ».</p>
<ul><li>Chance d'avoir un pique ? Aucun pique n'est encore possible : ${brute(0, 13)} = <b>0 %</b>.</li>
<li>Chance d'avoir une carte rouge ? Toutes les cartes possibles sont rouges : ${brute(13, 13)} = <b>100 %</b>.</li></ul>
<button class="montre" data-action="pique">Montre-moi le pique</button>
<button class="montre" data-action="rouge">Montre-moi le rouge</button>`,
      entree(app) { app.remettre(); },
      actions: {
        pique(app) { app.poserIndices(['coeur']); app.grille.choisir(C.pique.test); app.dire('Indice : c\'est un cœur. Les piques sont tous grisés !'); },
        rouge(app) { app.poserIndices(['coeur']); app.grille.choisir(C.rouge.test); app.dire('Indice : c\'est un cœur. Toutes les cartes restantes sont rouges.'); },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Le labo des indices',
      texte: `<p>À toi ! En haut, choisis un ou plusieurs indices (ils s'ajoutent). Puis touche les cartes qui gagnent.</p>
<div class="encadre defi"><ol>
<li>Indice « noire » : quelle chance d'avoir un as ?</li>
<li>Indices « rouge » et « figure » : quelle chance d'avoir une dame ?</li>
<li>Trouve un indice qui rend la chance d'avoir un as <b>plus petite</b> que sans indice.</li></ol></div>
<p data-quand="d1" class="cache">✔ 1. Noire : 2 as noirs sur 26 cartes, ${calcul(2, 26)}. Comme sans indice !</p>
<p data-quand="d2" class="cache">✔ 2. Rouge et figure : 2 dames sur 6 cartes, ${calcul(2, 6)}.</p>
<p data-quand="d3" class="cache">✔ 3. Bien vu : avec « figure », aucun as n'est possible (0 %). L'indice peut aussi faire baisser une chance.</p>`,
      entree(app) { app.remettre(); app.vue.montrer('indices', 'grille'); },
      quand: {
        choix(g, livre, app) {
          const ids = [...app.indices].sort().join('+');
          if (ids === 'noire' && g.estExactement(C.as.test)) livre.signaler('d1');
          if (ids === 'figure+rouge' && g.estExactement(C.dame.test)) livre.signaler('d2');
        },
        indices(a, livre, app) {
          const tests = [...app.indices].map((id) => INDICE(id).test);
          const possibles = PAQUET.filter((c) => tests.every((t) => t(c)));
          if (possibles.length && compter(C.as.test, possibles) / possibles.length < 4 / 52) livre.signaler('d3');
        },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Devine la carte',
      texte: `<p>Un petit jeu : l'appli a tiré une carte secrète.</p>
<p>Touche « Un indice de plus » : chaque indice grise des cartes, et ta chance de deviner grandit.</p>
<p>Quand tu veux, touche une carte de la grille pour proposer ta réponse.</p>
<p>Regarde la fraction : le nombre du bas (les cartes encore possibles) rapetisse à chaque indice.</p>
<div class="encadre defi">Essaie de deviner en utilisant <b>le moins d'indices possible</b>.</div>`,
      entree(app, livre) {
        app.remettre();
        app.vue.montrer('jeu', 'grille');
        app.fraction.element.classList.add('cache');
        app.grille.actif = false;
        const liste = el('ul');
        const chance = el('div', { class: 'consigne' });
        const plus = el('button', { class: 'principal', 'data-essai': '', onclick: () => montrerIndice() }, 'Un indice de plus');
        const nouveau = el('button', { onclick: () => partie() }, '↺ Nouvelle carte');
        app.jeu.replaceChildren(el('div', { class: 'rangee' }, carteMini(null, { dos: true, classe: 'grosse-carte' }), plus, nouveau), liste, chance);
        let secret, indices, vus;
        const maj = () => {
          const tests = indices.slice(0, vus).map((i) => i.test);
          app.grille.griser((c) => !tests.every((t) => t(c)));
          const n = app.grille.nbPossibles();
          chance.innerHTML = `Ta chance de deviner du premier coup : ${brute(1, n)} = ${phraseChance(1, n)}.`;
          liste.replaceChildren(...indices.slice(0, vus).map((i) => el('li', { html: i.texte })));
          plus.disabled = vus >= indices.length;
        };
        const montrerIndice = () => { if (vus < indices.length) { vus++; maj(); } };
        const partie = () => {
          secret = tirerUne(); indices = indicesSur(secret); vus = 0; livre.taire();
          app.grille.effacerMarques(); app.grille.vider();
          app.dire('Touche une carte pour proposer ta réponse.');
          maj();
        };
        app.grille.quandClic = (c) => {
          if (c.id === secret.id) {
            livre.dire(`Bravo ! C'était bien ${c.nom}, trouvé${vus ? ` avec ${vus} indice${vus > 1 ? 's' : ''}` : ' sans aucun indice (quelle chance !)'}.`, 'bon');
            app.grille.caseDe(c.id).classList.add('tiree', 'eclair');
            livre.reussir('devine');
          } else {
            livre.dire(`Non, ce n'est pas ${c.nom}. On la grise, essaie encore !`, 'attention');
            const avant = new Set(app.grille.grises); avant.add(c.id);
            app.grille.griser(avant);
            const n = app.grille.nbPossibles();
            chance.innerHTML = `Ta chance de deviner maintenant : ${brute(1, n)} = ${phraseChance(1, n)}.`;
          }
          return true;
        };
        partie();
      },
      sortie(app) { app.grille.quandClic = null; app.fraction.element.classList.remove('cache'); },
    },
    {
      chapitre: 'Parier', titre: 'Parie : roi ou cœur ?',
      texte: `<p>Ton amie tire une carte et dit : « C'est une figure. »</p>
<p>Qu'est-ce qui est le plus probable maintenant : que ce soit <b>un roi</b>, ou que ce soit <b>un cœur</b> ?</p>
<p>Attention : sans indice, un cœur (13 cartes) est bien plus probable qu'un roi (4 cartes)…</p>
<div data-quand="pari" class="cache"><p>Comptons, en ne gardant que les 12 figures :</p>
<button class="montre" data-action="rois">Compte les rois</button> <button class="montre" data-action="coeurs">Compte les cœurs</button>
<p>Rois : ${brute(4, 12)} = ${simple(4, 12)}. Cœurs : ${brute(3, 12)} = ${simple(3, 12)}. Le roi gagne !</p>
<button class="montre" data-action="reveler">Dévoile la réponse</button></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'grille');
        app.poserIndices(['figure']);
        app.dire('Indice : c\'est une figure.');
        app.pari.definir('Sachant que c\'est une figure…', [
          { id: 'roi', texte: 'plutôt un roi' }, { id: 'coeur', texte: 'plutôt un cœur' }, { id: 'pareil', texte: 'autant l\'un que l\'autre' }]);
      },
      actions: {
        rois(app) { app.grille.vider(); app.grille.choisir(C.roi.test); },
        coeurs(app) { app.grille.vider(); app.grille.choisir(C.coeur.test); },
        reveler(app, livre) {
          app.pari.reveler('roi');
          livre.dire(`Roi : ${calcul(4, 12)} &nbsp;•&nbsp; Cœur : ${calcul(3, 12)}. L'indice a renversé la situation !`, 'bon');
        },
      },
    },
    {
      chapitre: 'Simuler', titre: 'Simuler un indice',
      texte: `<p>Comment simuler « on sait que c'est une figure » ? Avec une idée toute simple :</p>
<ol><li>on tire une carte au hasard ;</li><li>si ce n'est <b>pas</b> une figure, on la <b>jette</b> : ce tirage ne compte pas ;</li><li>sinon, on regarde si c'est un roi (ou un cœur).</li></ol>
<p>Les tirages jetés sont nombreux : environ 10 sur 13 ! Mais ceux qui restent sont exactement les situations où l'indice est vrai.</p>
<p>Lance la simulation. Le calcul dit : roi ${simple(4, 12)}, cœur ${simple(3, 12)}.</p><p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part des essais <b>gardés</b> qui ont réussi (les tirages jetés ne comptent pas), le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<p data-quand="beaucoup" class="cache">La simulation confirme : <b>sachant que c'est une figure</b>, le roi sort plus souvent que le cœur.</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const tirage = (test) => (c) => (c.figure ? test(c) : null);
        app.sim.definir([
          { nom: 'Un roi, sachant que c\'est une figure', exact: 1 / 3, exactHTML: `${simple(4, 12)} ≈ 33,33 %`, test: tirage(C.roi.test) },
          { nom: 'Un cœur, sachant que c\'est une figure', exact: 1 / 4, exactHTML: `${simple(3, 12)} = 25 %`, test: tirage(C.coeur.test) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 2000) livre.signaler('beaucoup'); };
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li>Un indice rend des cartes <b>impossibles</b> : on les grise.</li>
<li>La chance se calcule alors <b>sur les cartes encore possibles</b> : le nombre du bas change.</li>
<li>Roi, sachant que c'est une figure : ${brute(4, 12)} = ${simple(4, 12)} (au lieu de ${simple(4, 52)}).</li>
<li>Un indice peut faire monter une chance, la faire baisser, la rendre impossible ou certaine… ou ne rien changer du tout.</li>
<li>Pour simuler un indice : on <b>jette</b> les tirages qui ne collent pas à l'indice.</li></ul></div>
<p>Livre suivant : on tire deux cartes l'une après l'autre, et on dessine un arbre.</p>`,
      entree(app, livre) { app.remettre(); app.poserIndices(['figure']); app.grille.choisir(C.roi.test); livre.reussir('lu'); },
    },
  ],
};
