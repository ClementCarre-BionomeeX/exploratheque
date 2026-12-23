// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 3 : « je sais déjà quelque chose » — un indice change les chances.
import { el } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, calcul, brute, simple, tirerUne, compter, phraseChance } from '../jeu.js';
import { grilleCartes, afficheFraction, pari, simulateur, panneau, vues, carteMini, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';
import { noterHypothese } from '../../../commun/hypothese.js';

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
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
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
    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On tire une carte, on jette celles qui ne collent pas à l\'indice', jetes: 'cartes jetées', tirer: () => tirerUne() });
    app.vue = vues(zone, {
      indices: panneau('Ce que l\'on sait déjà', app.choixIndices),
      jeu: panneau('Devine la carte', app.jeu),
      pari: panneau('Parie d\'abord', app.pari.element),
      grille: panneau(null, app.consigne, app.grille.element, app.fraction.element),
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
      app.vue.panneaux.indices.classList.remove('attend-hypothese');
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
<p>Il ne reste que <b>12 cartes possibles</b> : les valets, les dames et les rois. Sans indice, un roi, c'était 1 chance sur 13.</p>
<div data-hypothese="indice-figure"></div>
<div data-quand="hypothese-indice-figure" class="cache"><p>Parmi les 12 figures, combien de rois ? Toujours 4.</p>
<p style="text-align:center">${brute(4, 12)} = ${simple(4, 12)}</p>
<p>Tu avais 1 chance sur 13 ; tu as maintenant <b>1 chance sur 3</b> ! L'indice a beaucoup aidé.</p>
<button class="montre" data-action="rois">Montre-moi les rois</button></div>`,
      entree(app, livre) {
        app.remettre(); app.grille.choisir(C.roi.test);
        questionCompacte(livre, {
          id: 'indice-figure', question: 'Sachant que c\'est une figure, ta chance d\'avoir un roi devient…',
          choix: [{ v: '1/13', t: '1 sur 13 (rien ne change)' }, { v: '1/12', t: '1 sur 12' }, { v: '1/3', t: '1 sur 3' }],
          reponse: '1/3', motResultat: 'La chance',
          reveler: () => { app.poserIndices(['figure']); app.grille.choisir(C.roi.test); app.dire('Indice : c\'est une figure.'); },
          expliquer: () => `4 rois parmi les 12 figures : ${brute(4, 12)} = ${simple(4, 12)}.`,
        });
      },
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
<div data-hypothese="indice-coeur"></div>
<div data-quand="hypothese-indice-coeur" class="cache"><p>Il reste 13 cartes possibles (les cœurs), et un seul roi parmi elles :</p>
<p style="text-align:center">${calcul(1, 13)}</p>
<button class="montre" data-action="coeur">Montre-moi</button>
<p>C'est <b>exactement</b> la même chance que sans indice (4 sur 52 = 1 sur 13) !</p></div>
<p>Pourquoi ? Parce que les rois sont <b>bien répartis</b> : il y en a un dans chaque famille. Savoir la famille ne dit rien sur la valeur. On dit que ces deux choses sont ${mot('indépendantes', 'Savoir l\'une ne change pas la chance de l\'autre.')}.</p>`,
      entree(app, livre) {
        app.remettre();
        questionCompacte(livre, {
          id: 'indice-coeur', question: 'Sachant que c\'est un cœur, la chance d\'avoir un roi…',
          choix: [{ v: 'monte', t: 'monte' }, { v: 'pareil', t: 'ne change pas' }, { v: 'baisse', t: 'baisse' }],
          pourquoi: [
            { v: 'moins', t: 'Il reste moins de cartes possibles', retour: 'Il reste moins de cartes (13 au lieu de 52)… mais aussi moins de rois (1 au lieu de 4) : les deux diminuent pareil.' },
            { v: 'reparti', t: 'Il y a exactement un roi dans chaque famille', juste: true },
          ],
          reponse: 'pareil', motResultat: 'Ce qui se passe',
          reveler: () => { app.poserIndices(['coeur']); app.grille.choisir(C.roi.test); app.dire('Indice : c\'est un cœur.'); },
          expliquer: () => `Avec l'indice : ${brute(1, 13)}. Sans indice : ${brute(4, 52)} = ${simple(4, 52)}. Pareil !`,
        });
      },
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
      texte: `<p>Trois questions d'abord : pour chacune, réfléchis avec ce que tu sais (les cartes encore possibles), puis touche ta réponse. Une seule réponse par question.</p>
<div data-hypothese="labo-noire"></div>
<p data-quand="hypothese-labo-noire" class="cache">✔ Noire : 2 as noirs sur 26 cartes, ${calcul(2, 26)}. Comme sans indice !</p>
<div data-hypothese="labo-dame"></div>
<p data-quand="hypothese-labo-dame" class="cache">✔ Rouge et figure : 2 dames sur 6 cartes, ${calcul(2, 6)}.</p>
<div data-hypothese="labo-baisse"></div>
<p data-quand="hypothese-labo-baisse" class="cache">✔ Avec « figure », aucun as n'est possible (0 %). Un indice peut aussi faire baisser une chance.</p>
<p>Ensuite, le labo s'ouvre : choisis un ou plusieurs indices en haut (ils s'ajoutent), puis touche les cartes qui gagnent pour vérifier d'autres idées.</p>`,
      entree(app, livre) {
        app.remettre(); app.vue.montrer('indices', 'grille');
        const hs = [];
        const ouvrir = () => {
          const pret = hs.length === 3 && hs.every((h) => h.etat === 'revele');
          app.vue.panneaux.indices.classList.toggle('attend-hypothese', !pret);
          app.grille.actif = pret;
          app.grille.element.classList.toggle('inactive', !pret);
          if (pret) app.dire('Le labo est ouvert : essaie d\'autres indices.');
        };
        const q = (o) => questionCompacte(livre, { ...o, apres: () => setTimeout(ouvrir) });
        hs.push(q({
          id: 'labo-noire', question: 'Indice « noire » : quelle chance d\'avoir un as ?',
          choix: [{ v: '1/26', t: '1 sur 26' }, { v: '1/13', t: '1 sur 13' }, { v: '1/2', t: '1 sur 2' }], reponse: '1/13', motResultat: 'La chance',
          reveler: () => { app.poserIndices(['noire']); app.grille.vider(); app.grille.choisir(C.as.test); },
        }));
        hs.push(q({
          id: 'labo-dame', question: 'Indices « rouge » et « figure » : quelle chance d\'avoir une dame ?',
          choix: [{ v: '1/12', t: '1 sur 12' }, { v: '1/6', t: '1 sur 6' }, { v: '1/3', t: '1 sur 3' }], reponse: '1/3', motResultat: 'La chance',
          reveler: () => { app.poserIndices(['rouge', 'figure']); app.grille.vider(); app.grille.choisir(C.dame.test); },
        }));
        hs.push(q({
          id: 'labo-baisse', question: 'Quel indice fait <b>baisser</b> la chance d\'avoir un as (1 sur 13 sans indice) ?',
          choix: [{ v: 'noire', t: '« noire »' }, { v: 'petite', t: '« plus petite que 5 »' }, { v: 'figure', t: '« figure »' }, { v: 'pasfigure', t: '« pas une figure »' }],
          reponse: 'figure', motResultat: 'L\'indice qui fait baisser',
          reveler: () => { app.poserIndices(['figure']); app.grille.vider(); app.grille.choisir(C.as.test); },
          expliquer: () => 'Les autres la laissent pareille (noire : 2 sur 26) ou la font monter (plus petite que 5 : 4 sur 16 ; pas une figure : 4 sur 40).',
        }));
        app.dire('Réponds d\'abord aux trois questions (dans le texte).');
        ouvrir();
      },
    },
    {
      chapitre: 'Essayer', titre: 'Devine la carte',
      texte: `<p>Un petit jeu : l'appli a tiré une carte secrète.</p>
<p>Touche « Un indice de plus » : chaque indice grise des cartes, et ta chance de deviner grandit.</p>
<p>Quand tu veux, touche une carte de la grille pour proposer ta réponse. Attention : <b>une seule proposition</b> par carte secrète !</p>
<p>Regarde ta chance sous la grille : le nombre de cartes encore possibles rapetisse à chaque indice.</p>
<div class="encadre defi">Avant de proposer, demande-toi : ma chance est-elle assez bonne, ou vaut-il mieux un indice de plus ?</div>`,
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
        let secret, indices, vus, fini;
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
          secret = tirerUne(); indices = indicesSur(secret); vus = 0; fini = false; livre.taire();
          app.grille.effacerMarques(); app.grille.vider();
          app.dire('Touche une carte pour proposer ta réponse.');
          maj();
        };
        // Une seule proposition par carte secrète : c'est un pari, avec sa chance connue (1 sur le nombre de cartes possibles)
        app.grille.quandClic = (c) => {
          if (fini || app.grille.grises.has(c.id)) return true;
          fini = true;
          const n = app.grille.nbPossibles();
          const ok = c.id === secret.id;
          app.grille.caseDe(secret.id).classList.add('tiree', 'eclair');
          plus.disabled = true;
          const chanceTxt = `Avec ${vus} indice${vus > 1 ? 's' : ''}, il restait ${n} carte${n > 1 ? 's' : ''} possible${n > 1 ? 's' : ''} : ta chance était ${brute(1, n)} = ${phraseChance(1, n)}.`;
          livre.dire(ok ? `Trouvé : c'était bien ${c.nom} ! ${chanceTxt}`
            : `Ta proposition : ${c.nom}. La carte secrète : <b>${secret.nom}</b> (elle clignote). ${chanceTxt} ${n > 2 ? 'Un indice de plus aurait grisé d\'autres cartes.' : 'Avec si peu de cartes, c\'était presque du pile ou face.'}`, ok ? 'bon' : '');
          noterHypothese(livre, { id: 'devine', question: `Devine la carte secrète (${vus} indice${vus > 1 ? 's' : ''}, chance 1 sur ${n})`, pari: c.nom, reponse: secret.nom, proche: ok });
          if (ok) livre.reussir('devine');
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
<div data-quand="hypothese-roi-ou-coeur" class="cache"><p>Recompte, en ne gardant que les 12 figures :</p>
<button class="montre" data-action="rois">Compte les rois</button> <button class="montre" data-action="coeurs">Compte les cœurs</button>
<p>Rois : ${brute(4, 12)} = ${simple(4, 12)}. Cœurs : ${brute(3, 12)} = ${simple(3, 12)}. Le roi gagne !</p></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'grille');
        app.poserIndices(['figure']);
        app.dire('Indice : c\'est une figure.');
        app.pari.definir('Sachant que c\'est une figure…', [
          { id: 'roi', texte: 'plutôt un roi' }, { id: 'coeur', texte: 'plutôt un cœur' }, { id: 'pareil', texte: 'autant l\'un que l\'autre' }], {
          id: 'roi-ou-coeur', reponse: 'roi',
          rappel: 'Indice : c\'est une figure. Les cartes encore possibles : valet, dame et roi des 4 familles.',
          pourquoi: [
            { v: 'compte', t: 'Parmi les figures : 4 rois, mais seulement 3 cœurs', juste: true },
            { v: 'avant', t: 'Il y a plus de cœurs que de rois dans le paquet', retour: 'Dans le paquet entier, oui (13 contre 4). Mais l\'indice a grisé 10 cœurs sur 13, et aucun roi.' },
          ],
          reveler: () => { app.grille.vider(); app.grille.choisir(C.roi.test); app.grille.marquer(C.coeur.test, 'marque-b'); app.dire('Les rois sont choisis ; les cœurs encore possibles ont un fond orange.'); },
          expliquer: () => `Roi : ${calcul(4, 12)} ; cœur : ${calcul(3, 12)}. L'indice a renversé la situation !`,
        });
      },
      actions: {
        rois(app) { app.grille.vider(); app.grille.choisir(C.roi.test); },
        coeurs(app) { app.grille.vider(); app.grille.choisir(C.coeur.test); },
      },
    },
    {
      chapitre: 'Simuler', titre: 'Simuler un indice',
      texte: `<p>Comment simuler « on sait que c'est une figure » ? Avec une idée toute simple :</p>
<ol><li>on tire une carte au hasard ;</li><li>si ce n'est <b>pas</b> une figure, on la <b>jette</b> : ce tirage ne compte pas ;</li><li>sinon, on regarde si c'est un roi (ou un cœur).</li></ol>
<p>Les tirages jetés sont nombreux : environ 10 sur 13 ! Mais ceux qui restent sont exactement les situations où l'indice est vrai.</p>
<p>Lance la simulation. Le calcul dit : roi ${simple(4, 12)}, cœur ${simple(3, 12)}.</p><p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part des essais <b>gardés</b> qui ont réussi (les tirages jetés ne comptent pas), le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<div data-hypothese="sim-indice"></div>
<p data-quand="beaucoup" class="cache">La simulation confirme : <b>sachant que c'est une figure</b>, le roi sort plus souvent que le cœur.</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const tirage = (test) => (c) => (c.figure ? test(c) : null);
        app.sim.definir([
          { nom: 'Un roi, sachant que c\'est une figure', exact: 1 / 3, exactHTML: `${simple(4, 12)} ≈ 33,33 %`, test: tirage(C.roi.test) },
          { nom: 'Un cœur, sachant que c\'est une figure', exact: 1 / 4, exactHTML: `${simple(3, 12)} = 25 %`, test: tirage(C.coeur.test) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 2000) livre.signaler('beaucoup'); };
        predireSimulation(livre, app.sim, {
          id: 'sim-indice', question: 'On garde <b>1 000</b> tirages où la carte est une figure. Combien seront des rois ?',
          rappel: 'Sachant que c\'est une figure : roi, 4 cartes sur 12.',
          nombre: { min: 0, max: 1000, pas: 1, depart: 500, unite: 'rois' }, tolerance: 40,
          pourquoi: [
            { v: 'tiers', t: '1 chance sur 3, donc environ 1 000 ÷ 3', juste: true },
            { v: 'treize', t: 'Un roi, c\'est 1 sur 13 : environ 77', retour: 'Ça, c\'est sans indice. Ici, on ne garde que les figures : parmi elles, les rois sont 1 sur 3.' },
          ],
          expliquer: () => 'Le calcul prévoyait environ <b>333</b> (1 000 ÷ 3).',
        });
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
