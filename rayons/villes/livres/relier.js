// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 1 : relier toutes les villes avec le moins de fils possible → pas de boucle, et fils = villes − 1.
import { hasardGraine } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { creerAppli } from '../carte.js';
import { SIX, SEPT, villesAuHasard } from '../donnees.js';
import { kruskal } from '../geo.js';
import { analyser, sceneReseau, modeRelier, pastille, pluriel, nomFil, ATTENDS, essaiAttendu } from '../jeu.js';

/** Fils pris au hasard, mais seulement entre deux familles différentes (comme le livre des labyrinthes) */
function reseauAuHasard(V, graine) {
  const h = hasardGraine(graine);
  const ordre = [];
  for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) ordre.push({ a, b, r: h() });
  ordre.sort((u, v) => u.r - v.r);
  return kruskal(V, ordre.map((f, k) => ({ a: f.a, b: f.b, l: k })));
}

/** Infos du réseau de l'enfant */
function infos(app, V, fils, { compteur = true } = {}) {
  const a = analyser(V, fils);
  app.info(pastille(pluriel(a.nbFils, 'fil'), compteur && a.relie && !a.boucle.length ? 'bon' : '')
    + pastille(a.relie ? 'tout est relié' : `${a.morceaux} morceaux`, a.relie ? 'bon' : 'attention')
    + pastille(a.boucle.length ? 'il y a une boucle' : 'pas de boucle', a.boucle.length ? 'erreur' : 'bon'));
  return a;
}

/** Une page où l'enfant relie des villes */
function pageRelier(app, livre, V, fils, { boucles = true, signal = null } = {}) {
  app.carte.taille(10, 7);
  const etat = { fils };
  const dessiner = (choisie) => app.carte.dessiner(sceneReseau(V, etat.fils, { boucles, choisie }));
  modeRelier(app, etat, {
    dessiner,
    apres() { const a = infos(app, V, etat.fils); if (signal) livre.signaler(signal, a); },
  });
  infos(app, V, etat.fils); dessiner(null);
  return etat;
}

const COUPE = [{ a: 0, b: 1 }, { a: 0, b: 3 }, { a: 2, b: 4 }, { a: 4, b: 5 }];
const BOUCLE = [{ a: 0, b: 1 }, { a: 1, b: 4 }, { a: 3, b: 4 }, { a: 0, b: 3 }, { a: 2, b: 4 }, { a: 4, b: 5 }];

/** Trois réseaux au hasard de 10 villes (le résultat de l'hypothèse « et pour 10 villes ? ») ; finit quand le 3e est dessiné */
function trois(app, livre) {
  const V = villesAuHasard(10, 4);
  return new Promise((fini) => {
    let k = 0;
    const un = () => {
      const r = reseauAuHasard(V, 11 + k * 17);
      app.titre(`Réseau au hasard n° ${k + 1}`);
      app.carte.dessiner(sceneReseau(V, r.fils.map(({ a, b }) => ({ a, b })), { longueurs: false }));
      app.info(pastille(pluriel(r.fils.length, 'fil'), 'bon') + pastille('tout est relié', 'bon') + pastille('pas de boucle', 'bon'));
      k++;
      if (k < 3) app.plus(1400, un); else { livre.signaler('trois'); fini(); }
    };
    un();
  });
}

export default {
  titre: 'Relier toutes les villes',
  sousTitre: 'avec le moins de fils possible',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Des villes à relier',
      texte: `<p>Sur cette carte, il y a 6 villes : A, B, C, D, E et F. On veut les relier par des <b>fils de téléphone</b>.</p>
        <p>Un message peut passer par plusieurs fils et traverser d'autres villes. Il suffit donc que, de chaque ville, on puisse aller à <b>chaque autre ville</b> en suivant des fils.</p>
        <p>Pour poser un fil : <b>touche une ville, puis une autre</b>. Pour l'enlever : touche le fil (ou les deux villes à nouveau).</p>
        <div data-quand="fil" class="cache"><p>Regarde les <b>couleurs</b> : deux villes reliées (même par un détour) prennent la même couleur. On dit qu'elles sont de la même <b><span class="mot" data-def="Un groupe de villes reliées entre elles par des fils. Au début, chaque ville est seule dans sa famille.">famille</span></b>, comme dans les labyrinthes.</p></div>
        <div class="encadre">La grille sert à mesurer : un carreau fait <b>1 km</b> de côté. Le nombre écrit sur un fil, c'est sa longueur en km.</div>`,
      entree(app, livre) { app.reinit(); app.titre('Relie les 6 villes'); pageRelier(app, livre, SIX, [], { signal: 'fil' }); },
    },
    {
      chapitre: 'Comprendre', titre: 'Règle 1 : tout est relié',
      texte: `<p>Si on n'a pas mis assez de fils, le pays est coupé en <b>morceaux</b> : un message ne peut pas passer d'un morceau à l'autre.</p>
        <p>Sur la carte, un pays coupé : deux couleurs = deux <b>familles</b> = deux morceaux.</p>
        <div data-hypothese="morceaux"></div>
        <div data-quand="hypothese-morceaux" class="cache"><p>Vérifie sur la carte : ajoute <b>un seul</b> fil entre une ville d'une couleur et une ville de l'autre couleur.</p>
        <button class="montre" data-action="coupe">Remontre-moi le pays coupé</button></div>
        <div data-quand="relie" class="cache"><p class="regle">✔ Une seule famille : tout est relié.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Deux morceaux');
        app.carte.dessiner(sceneReseau(SIX, COUPE)); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'morceaux', question: 'Combien de fils faut-il <b>ajouter</b>, au moins, pour que tout soit relié ?',
          rappel: ['Un message peut passer par plusieurs fils et traverser d\'autres villes.', 'Même couleur = même famille : ces villes sont déjà reliées entre elles.'],
          nombre: { min: 1, max: 9, pas: 1, depart: 3, unite: 'fils' }, tolerance: 0,
          pourquoi: [
            { v: 'un', t: 'Un fil entre les deux morceaux suffit : le message traverse ensuite les villes', juste: true },
            { v: 'chaque', t: 'Il faut relier chaque ville d\'un morceau à une ville de l\'autre' },
            { v: 'trois', t: 'Chaque morceau a trois villes, il faut trois fils' },
          ],
          reponse: 1,
          comparer: (pari, vrai, { defaut }) => `${defaut} Un seul fil, n'importe lequel entre une ville d'une couleur et une ville de l'autre : les deux familles fusionnent, et tout le monde reçoit les messages en passant par les autres villes.`,
          reveler: () => { pageRelier(app, livre, SIX, COUPE.map((f) => ({ ...f })), { signal: 'change' }); },
        });
      },
      actions: {
        coupe(app, livre) { app.titre('Deux morceaux'); pageRelier(app, livre, SIX, COUPE.map((f) => ({ ...f })), { signal: 'change' }); },
      },
      quand: { change(a, livre) { if (a.relie) livre.signaler('relie'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Règle 2 : pas de boucle',
      texte: `<p>Une <b>boucle</b>, c'est quand on peut partir d'une ville, suivre des fils et revenir au départ <b>sans repasser par le même fil</b>.</p>
        <p>Sur la carte, les fils en <b>rouge</b> forment une boucle.</p>
        <div data-hypothese="boucle"></div>
        <div data-quand="hypothese-boucle" class="cache"><p>Vérifie : coupe <b>n'importe lequel</b> des fils rouges (touche-le). Le message fait simplement le tour par l'autre côté.</p>
        <p>Un fil sur une boucle ne sert donc à rien pour relier : c'est un <b>fil de trop</b>.</p>
        <button class="montre" data-action="boucle">Remontre-moi la boucle</button></div>
        <div data-quand="sansboucle" class="cache"><p class="regle">✔ Plus de boucle, et tout est encore relié.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Une boucle');
        app.carte.dessiner(sceneReseau(SIX, BOUCLE, { boucles: true })); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'boucle', question: 'Si on coupe <b>un</b> des fils rouges, que se passe-t-il ?',
          rappel: 'Un message peut passer par plusieurs fils et traverser d\'autres villes.',
          choix: [{ v: 'relie', t: 'Tout reste relié', icone: '🔗' }, { v: 'coupe', t: 'Le pays est coupé en deux', icone: '✂️' }, { v: 'depend', t: 'Ça dépend du fil rouge coupé', icone: '🤔' }],
          pourquoi: [
            { v: 'tour', t: 'Le message peut faire le tour par l\'autre côté de la boucle', juste: true },
            { v: 'chemin', t: 'Chaque fil est le seul chemin entre ses deux villes' },
          ],
          reponse: 'relie', motResultat: 'Ce qui se passe',
          comparer: (pari, vrai, { defaut }) => `${defaut} Quel que soit le fil rouge coupé, ses deux villes restent reliées par le reste de la boucle.`,
          reveler: () => { pageRelier(app, livre, SIX, BOUCLE.map((f) => ({ ...f })), { signal: 'change' }); },
        });
      },
      actions: {
        boucle(app, livre) { app.titre('Une boucle'); pageRelier(app, livre, SIX, BOUCLE.map((f) => ({ ...f })), { signal: 'change' }); },
      },
      quand: { change(a, livre) { if (a.relie && !a.boucle.length) livre.signaler('sansboucle'); } },
    },
    // ---------------- Essayer ----------------
    {
      chapitre: 'Essayer', titre: 'À toi : le moins de fils',
      texte: `<p>Il faut relier les <b>7 villes</b> avec <b>le moins de fils possible</b>. Tout doit être relié !</p>
        <p>Ne t'occupe pas de la longueur des fils pour l'instant : on compte seulement <b>combien</b> il y en a.</p>
        <div data-hypothese="sept"></div>
        <p>Après ton hypothèse : relie les villes sur la carte, puis appuie sur <b>✔ J'ai fini</b>.</p>
        <div data-quand="gagne" class="cache encadre retiens">Tout relié, sans boucle : <b>6 fils pour 7 villes</b>. Avec moins, impossible de tout relier ; avec plus, il y aurait forcément une boucle.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Relie les 7 villes');
        const essai = essaiAttendu();
        const demarrer = () => {
          const etat = pageRelier(app, livre, SEPT, livre.lire('essai', []));
          app.boutons([
            { texte: '✔ J\'ai fini', classe: 'vert', action: () => {
              livre.garder('essai', etat.fils);
              const a = analyser(SEPT, etat.fils);
              if (!a.relie) livre.dire(`Pas encore tout relié : ton pays est en <b>${a.morceaux} morceaux</b> (${a.morceaux} couleurs). Ajoute un fil entre deux couleurs différentes.`, 'attention');
              else if (a.boucle.length) livre.dire(`Tout est relié ! Mais il y a une <b>boucle</b> (les fils rouges) : un de ces fils est de trop. Tu as ${a.nbFils} fils, on peut faire avec moins.`, 'attention');
              else { livre.dire(`Tout est relié avec <b>${a.nbFils} fils</b>, sans boucle. Impossible de faire mieux.`, 'bon'); livre.reussir('relier7'); livre.signaler('gagne'); essai.finir(a.nbFils); }
            } },
            { texte: '↺ Tout enlever', action: () => { etat.fils.length = 0; livre.garder('essai', []); livre.allerA(livre.page); } },
          ]);
        };
        app.carte.dessiner(sceneReseau(SEPT, [])); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'sept', question: 'Combien de fils faut-il, au moins, pour relier les 7 villes ?',
          rappel: ['Règle 1 : tout doit être relié (une seule famille).', 'Règle 2 : un fil sur une boucle est un fil de trop.'],
          nombre: { min: 1, max: 21, pas: 1, depart: 10, unite: 'fils' }, tolerance: 0,
          pourquoi: [
            { v: 'fusion', t: 'Chaque fil utile réunit deux familles : de 7 familles à 1, il faut 6 réunions', juste: true },
            { v: 'chaque', t: 'Une ville, un fil : 7 fils' },
            { v: 'tous', t: 'Il faut relier chaque ville à toutes les autres' },
          ],
          reponse: 6,
          comparer: (pari, vrai, { defaut }) => `${defaut} Ton réseau le montre : 7 villes, 6 fils, sans boucle. Les pages « Pourquoi » expliquent que c'est <b>toujours</b> villes − 1.`,
          reveler: (pari, { restaure }) => {
            demarrer();
            if (restaure) return undefined;
            livre.dire('🔒 Hypothèse verrouillée. À toi de vérifier : relie les 7 villes avec le moins de fils possible, puis <b>✔ J\'ai fini</b>.');
            return essai.attendre();
          },
        });
      },
    },
    // ---------------- Parier ----------------
    {
      chapitre: 'Parier', titre: 'Parie : et pour 10 villes ?',
      texte: `<p>Imagine maintenant <b>10 villes</b>. On les relie <b>au hasard</b>, en évitant seulement les boucles, jusqu'à ce que tout soit relié.</p>
        <div data-hypothese="dix"></div>
        <div data-quand="hypothese-dix" class="cache"><p>Trois réseaux tout différents… et chaque fois <b>9 fils</b> ! Les pages suivantes expliquent pourquoi c'est <b>toujours</b> 9.</p>
        <button class="montre" data-action="essayer">Remontre-moi trois réseaux au hasard</button></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('10 villes'); app.carte.dessiner({ villes: villesAuHasard(10, 4), fils: [] });
        placerHypothese(livre, {
          id: 'dix', question: 'Combien de fils y aura-t-il à la fin ?',
          rappel: ['Pour 7 villes, tout relié sans boucle : 6 fils.'],
          choix: ['5', '9', '10', '45'].map((v) => ({ v, t: `${v} fils` })).concat([{ v: 'hasard', t: 'Ça dépend du hasard', icone: '🎲' }]),
          pourquoi: [
            { v: 'moins1', t: 'Comme pour 7 villes : une de moins que les villes', juste: true },
            { v: 'hasard', t: 'Le hasard ne pose jamais les mêmes fils' },
            { v: 'tous', t: 'On relie chaque ville à toutes les autres' },
          ],
          reponse: '9', motResultat: 'Ce qu\'on trouve',
          comparer: (pari, vrai, { defaut }) => `${defaut}${pari === 'hasard' ? ' Le hasard change <b>quels</b> fils sont posés, mais pas <b>combien</b>.' : ''}`,
          reveler: (pari, { restaure }) => (restaure ? undefined : trois(app, livre)),
        });
      },
      actions: { essayer(app, livre) { trois(app, livre); } },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Pas à pas : les familles fusionnent',
      texte: `<p>Appuie sur <b>Étape ▶</b> sous la carte. On tire des fils au hasard :</p>
        <ol class="etapes-villes">
          <li data-etape="0">Au départ, chaque ville est seule dans sa famille : 7 villes, 7 couleurs.</li>
          <li data-etape="1">Les deux villes sont de familles <b>différentes</b> : on pose le fil, les familles fusionnent. Une famille de moins !</li>
          <li data-etape="2">Les deux villes sont de la <b>même</b> famille : elles sont déjà reliées. Le fil ferait une boucle : on ne le pose pas.</li>
          <li data-etape="3">Il ne reste qu'une famille : c'est fini.</li>
        </ol>
        <p>Compte les fils posés à la fin…</p>`,
      entree(app) {
        app.reinit(); app.titre('Les familles fusionnent');
        const r = reseauAuHasard(SEPT, 5);
        const images = [{ scene: { villes: SEPT, fils: [], couleurs: Object.fromEntries(SEPT.map((_, i) => [i, i])), longueurs: false }, etape: 0, texte: '7 villes, 7 familles (7 couleurs), 0 fil.', info: pastille('7 familles') + pastille('0 fil') }];
        const pris = [];
        for (const e of r.etapes) {
          if (e.pris) pris.push(e.fil);
          const rang = [...new Set(e.couleurs)];
          images.push({
            scene: { villes: SEPT, longueurs: false, couleurs: Object.fromEntries(e.couleurs.map((c, i) => [i, rang.indexOf(c)])), fils: [...pris.map((f) => ({ ...f, ton: f === e.fil ? 'bon' : '' })), ...(e.pris ? [] : [{ ...e.fil, ton: 'erreur', tirets: true }])] },
            etape: e.pris ? 1 : 2, ton: e.pris ? '' : 'attention',
            texte: e.pris ? `Fil <b>${nomFil(e.fil, SEPT)}</b> : deux familles différentes, on le pose. Plus que ${pluriel(rang.length, 'famille')}.` : `Fil <b>${nomFil(e.fil, SEPT)}</b> : même famille, il ferait une boucle. On ne le pose pas.`,
            info: pastille(pluriel(rang.length, 'famille')) + pastille(pluriel(pris.length, 'fil')),
          });
        }
        images.push({ scene: { villes: SEPT, longueurs: false, couleurs: Object.fromEntries(SEPT.map((_, i) => [i, 0])), fils: pris.map((f) => ({ ...f, ton: 'bon' })) }, etape: 3, ton: 'bon', texte: `Une seule famille. Fils posés : <b>${pris.length}</b> = 7 − 1.`, info: pastille('1 famille', 'bon') + pastille(pluriel(pris.length, 'fil'), 'bon') });
        app.film.charger(images);
      },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi villes − 1 ?',
      texte: `<p>Au départ, il n'y a aucun fil : chaque ville est seule dans sa famille. Avec 7 villes, il y a <b>7 familles</b>.</p>
        <p>Chaque fois qu'on pose un fil, deux choses peuvent arriver :</p>
        <ul>
          <li>ses deux villes sont de familles <b>différentes</b> : les familles fusionnent, il y en a <b>une de moins</b> ;</li>
          <li>ses deux villes sont de la <b>même</b> famille : elles étaient déjà reliées, le fil fabrique une <b>boucle</b>, et le nombre de familles ne bouge pas.</li>
        </ul>
        <p>Sans boucle, chaque fil fait donc <b>exactement une</b> fusion. Pour passer de 7 familles à 1, il faut 6 fusions, donc <b>6 fils</b>.</p>
        <div class="encadre retiens">Relier toutes les villes sans boucle demande <b>toujours</b> le même nombre de fils :
        <p class="regle">fils = villes − 1</p>
        Moins, ce n'est pas tout relié. Plus, il y a forcément une boucle.</div>`,
      entree(app) { app.reinit(); app.titre('6 fils pour 7 villes'); app.carte.dessiner(sceneReseau(SEPT, reseauAuHasard(SEPT, 5).fils.map(({ a, b }) => ({ a, b })), { longueurs: false })); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le même secret que les labyrinthes !',
      texte: `<p>Tu as peut-être reconnu ce compteur. Dans le livre <a href="livre.html?l=labyrinthes/secret">Le secret des labyrinthes parfaits</a>, on avait :</p>
        <p class="regle">passages = cases − 1</p>
        <p>C'est <b>exactement</b> la même chose ! Les <b>cases</b> du labyrinthe sont les <b>villes</b>, et les <b>passages</b> (les murs cassés) sont les <b>fils</b>. Un labyrinthe parfait, c'est des cases toutes reliées, sans boucle… comme notre réseau de villes.</p>
        <div class="encadre">Les mathématiciens ont un mot pour ces dessins faits de points et de traits : un <b><span class="mot" data-def="Des points (les villes, les cases…) et des traits qui relient certains points entre eux (les fils, les passages…).">graphe</span></b>. Et un graphe tout relié et sans boucle, ils l'appellent un <b><span class="mot" data-def="Un graphe tout relié et sans boucle. Comme un arbre : de chaque branche, un seul chemin mène au tronc.">arbre</span></b>. Un labyrinthe parfait et notre réseau de 6 fils sont deux arbres !</div>
        <p>Dans le livre suivant, <a href="livre.html?l=villes/moins-de-fil">Le moins de fil possible</a>, on s'occupe enfin de la <b>longueur</b> des fils… et on va retrouver deux méthodes des labyrinthes.</p>`,
      entree(app) { app.reinit(); app.titre('Un arbre de villes'); app.carte.dessiner(sceneReseau(SEPT, reseauAuHasard(SEPT, 8).fils.map(({ a, b }) => ({ a, b })), { longueurs: false })); },
    },
  ],
};
