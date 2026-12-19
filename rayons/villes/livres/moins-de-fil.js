// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 2 : le réseau le plus court (longueur totale minimale). Mesurer, parier, Kruskal, Prim, et pourquoi ça marche.
import { hasardGraine } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { creerAppli } from '../carte.js';
import { MST, MESURE, villesAuHasard } from '../donnees.js';
import { km, kmComparables, dist, total, kruskal, prim, echangeQuiRaccourcit, longueur, EPS } from '../geo.js';
import { analyser, sceneReseau, modeRelier, pastille, pluriel, nomFil, filmKruskal, filmPrim, ATTENDS, essaiAttendu } from '../jeu.js';

/** La règle : on touche deux points de la grille, elle mesure */
function pageRegle(app, livre, { carres = false, actif = true } = {}) {
  let de = null; let mesure = { de: MESURE[0], a: MESURE[1] };
  if (carres) { app.carte.taille(14, 11); mesure = { de: { x: 5, y: 7 }, a: { x: 8, y: 3 } }; }
  let ouvert = actif; // avant l'hypothèse, la règle ne mesure pas encore
  const montrer = () => {
    const V = [{ ...mesure.de, nom: '1' }, { ...mesure.a, nom: '2' }];
    const dx = Math.abs(mesure.a.x - mesure.de.x); const dy = Math.abs(mesure.a.y - mesure.de.y);
    app.carte.dessiner({ villes: V, fils: [{ a: 0, b: 1, ton: 'choix', longueur: false }], regle: { ...mesure, carres }, tons: { 0: 'choix', 1: 'choix' } });
    const l = dist(mesure.de, mesure.a);
    app.info(pastille(`${dx} carreau${dx > 1 ? 'x' : ''} en largeur`, 'attention') + pastille(`${dy} carreau${dy > 1 ? 'x' : ''} en hauteur`, 'attention') + pastille(`le fil : ${km(l)} km`, 'bon')
      + (carres ? `<br>${dx} × ${dx} + ${dy} × ${dy} = ${dx * dx} + ${dy * dy} = <b>${dx * dx + dy * dy}</b> → le nombre qui, multiplié par lui-même, donne ${dx * dx + dy * dy} : <b>${km(l)}</b>` : ''));
    if (!ouvert) app.info(ATTENDS);
  };
  app.gestes.point = (x, y) => {
    if (!ouvert) return;
    if (!de) { de = { x, y }; app.carte.dessiner({ villes: [{ x, y, nom: '1' }], fils: [], tons: { 0: 'attention' } }); app.info('Touche un deuxième point de la grille…'); return; }
    if (de.x === x && de.y === y) return;
    mesure = { de, a: { x, y } }; de = null; montrer(); livre.signaler('mesure', mesure);
  };
  app.gestes.ville = (i) => { const v = app.carte.scene.villes[i]; app.gestes.point(v.x, v.y); };
  montrer();
  return {
    /** Ouvre la règle (après l'hypothèse) et mesure ce fil-là */
    mesurer(a, b) { ouvert = true; de = null; mesure = { de: a, a: b }; montrer(); },
  };
}

/** Les fils de l'enfant et l'aide « est-ce le plus court ? » */
function pageReseau(app, livre, V, cleMemoire, { essai = null } = {}) {
  const etat = { fils: livre.lire(cleMemoire, []) };
  const minimum = kruskal(V);
  let indice = null;
  const dessiner = (choisie) => {
    const sc = sceneReseau(V, etat.fils, { boucles: true, choisie });
    if (indice) {
      sc.fils = sc.fils.map((f, k) => (k === indice.enlever ? { ...f, ton: 'erreur', tirets: true } : f));
      sc.fils.push({ ...indice.ajouter, ton: 'choix' });
    }
    app.carte.dessiner(sc);
  };
  const infos = () => {
    const a = analyser(V, etat.fils);
    app.info(pastille(`total : ${km(a.total)} km`, 'bon') + pastille(pluriel(a.nbFils, 'fil')) + pastille(a.relie ? 'tout est relié' : `${a.morceaux} morceaux`, a.relie ? 'bon' : 'attention') + (a.boucle.length ? pastille('boucle', 'erreur') : ''));
  };
  const rel = modeRelier(app, etat, { dessiner, apres() { indice = null; livre.garder(cleMemoire, etat.fils); infos(); } });
  infos(); dessiner(null);
  app.boutons([
    { texte: '✔ Est-ce le plus court ?', classe: 'vert', action: () => {
      const a = analyser(V, etat.fils);
      if (!a.relie) { livre.dire(`D'abord, relie tout : ton pays est en ${a.morceaux} morceaux.`, 'attention'); return; }
      if (a.boucle.length) { livre.dire('Il y a une boucle (en rouge) : un de ses fils est de trop. Enlève le plus long fil de la boucle, ça raccourcit forcément !', 'attention'); return; }
      essai?.finir(a.total); // le résultat de l'hypothèse « quelle idée donne le plus court ? »
      const e = echangeQuiRaccourcit(V, etat.fils);
      if (!e) {
        livre.dire(`Bravo ! <b>${km(a.total)} km</b> : c'est le réseau le plus court possible. Personne ne peut faire mieux.`, 'bon');
        livre.reussir(cleMemoire); livre.signaler('minimum');
        return;
      }
      indice = e; rel.oublier(); dessiner(null);
      const f = etat.fils[e.enlever];
      const mini = minimum.fils.reduce((s, x) => s + x.l, 0); const fc = kmComparables([a.total, mini]);
      livre.dire(`Ton réseau fait <b>${fc.texte(a.total)} km</b>. Le plus court fait <b>${fc.texte(mini)} km</b>.${fc.precis ? ' <i>(Au dixième près, les deux s\'écrivaient pareil : on regarde avec un chiffre de plus.)</i>' : ''} Un échange pour raccourcir : ajoute le fil bleu <b>${nomFil(e.ajouter, V)}</b> (${km(longueur(V, e.ajouter))} km), ça fait une boucle ; enlève le fil rouge <b>${nomFil(f, V)}</b> (${km(longueur(V, f))} km). Tu gagnes ${km(e.gain)} km.`, 'attention');
      livre.signaler('echange');
    } },
    { texte: '⇄ Faire l\'échange', id: 'echange', action: () => {
      if (!indice) { livre.dire('Appuie d\'abord sur « Est-ce le plus court ? ».'); return; }
      etat.fils.splice(indice.enlever, 1); etat.fils.push(indice.ajouter); indice = null;
      livre.garder(cleMemoire, etat.fils); infos(); dessiner(null); livre.taire();
    } },
    { texte: '↺ Tout enlever', action: () => { etat.fils.length = 0; indice = null; livre.garder(cleMemoire, []); infos(); dessiner(null); livre.taire(); } },
  ]);
}

/** Un réseau tout relié et sans boucle, au hasard (pour montrer les échanges) */
function arbreAuHasard(V, graine) {
  const h = hasardGraine(graine);
  const ordre = [];
  for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) ordre.push({ a, b, l: h() });
  return kruskal(V, ordre).fils.map(({ a, b }) => ({ a, b }));
}

export default {
  titre: 'Le moins de fil possible',
  sousTitre: 'le réseau le plus court',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Mesurer un fil',
      texte: `<p>Maintenant, le fil coûte cher : on veut en utiliser <b>le moins de kilomètres possible</b>. Il faut donc savoir <b>mesurer</b> un fil.</p>
        <p>Un carreau de la grille fait <b>1 km</b> de côté. Un fil tout droit le long de la grille, c'est facile : on <b>compte les carreaux</b>.</p>
        <p>Mais un fil <b>en travers</b> ? Il est plus long que la largeur, plus long que la hauteur… mais plus court que les deux mis bout à bout. On le mesure <b>à vol d'oiseau</b> : tout droit, comme un oiseau qui vole d'une ville à l'autre.</p>
        <p>Avant de mesurer, une hypothèse :</p>
        <div data-hypothese="diagonale"></div>
        <div data-quand="hypothese-diagonale" class="cache"><p>Un fil qui traverse <b>un</b> carreau en diagonale mesure environ <b>1,4 km</b>, pas 2 ! Couper en travers, c'est plus court.</p>
        <p>À toi : <b>touche deux points de la grille</b>. La règle compte les carreaux en largeur et en hauteur, et donne la longueur du fil.</p></div>
        <div class="encadre">Les longueurs sont arrondies au <b><span class="mot" data-def="On garde un seul chiffre après la virgule : 1,41421… devient 1,4.">dixième</span></b> de km. La page suivante (un bonus) montre comment on calcule la longueur sans règle.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('La règle');
        const regle = pageRegle(app, livre, { actif: false });
        placerHypothese(livre, {
          id: 'diagonale', question: 'Un fil qui traverse <b>un</b> carreau en diagonale (d\'un coin au coin opposé) mesure…',
          rappel: ['Un carreau fait 1 km de côté.', 'Aller en largeur puis en hauteur : 1 km + 1 km = 2 km.'],
          choix: [{ v: '1', t: '1 km, comme un côté' }, { v: '1,4', t: 'Environ 1,4 km' }, { v: '2', t: '2 km, largeur + hauteur' }],
          pourquoi: [
            { v: 'travers', t: 'Tout droit, c\'est plus court que largeur puis hauteur, mais plus long qu\'un seul côté', juste: true },
            { v: 'meme', t: 'Le fil traverse un seul carreau, donc 1 km' },
            { v: 'deux', t: 'Le fil va à la fois en largeur et en hauteur' },
          ],
          reponse: '1,4', motResultat: 'La règle mesure',
          reveler: () => regle.mesurer({ x: 2, y: 3 }, { x: 3, y: 4 }),
        });
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Bonus : le truc des carrés',
      texte: `<p>Voici un secret vieux de plus de 2 500 ans. On dessine un <b>carré</b> sur chaque côté du triangle formé par la largeur, la hauteur et le fil.</p>
        <ul>
          <li>Le carré sur la largeur (3 carreaux) contient 3 × 3 = <b>9</b> petits carreaux.</li>
          <li>Le carré sur la hauteur (4 carreaux) contient 4 × 4 = <b>16</b> petits carreaux.</li>
          <li>Et le grand carré, sur le fil, contient… 9 + 16 = <b>25</b> carreaux !</li>
        </ul>
        <p>Quel nombre, multiplié par lui-même, donne 25 ? <b>5</b>, car 5 × 5 = 25. Le fil mesure donc 5 km.</p>
        <p class="regle">largeur × largeur + hauteur × hauteur = fil × fil</p>
        <div data-hypothese="carres"></div>
        <div data-quand="hypothese-carres" class="cache"><p>Essaie avec d'autres points : la ligne sous le titre fait le calcul.</p></div>
        <div class="encadre">C'est le <b><span class="mot" data-def="Pythagore était un savant grec, il y a 2 500 ans. Son théorème marche pour tous les triangles qui ont un coin carré (un angle droit).">théorème de Pythagore</span></b>. Il ne marche que si le triangle a un <b>coin carré</b>, comme ici entre la largeur et la hauteur.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Le truc des carrés');
        const regle = pageRegle(app, livre, { carres: true, actif: false });
        placerHypothese(livre, {
          id: 'carres', question: 'Un fil fait <b>6 carreaux</b> en largeur et <b>8 carreaux</b> en hauteur. Combien mesure-t-il ?',
          rappel: ['largeur × largeur + hauteur × hauteur = fil × fil', '3 et 4 carreaux : 9 + 16 = 25 = 5 × 5, le fil fait 5 km.'],
          nombre: { min: 1, max: 20, pas: 0.5, depart: 14, unite: 'km', format: (v) => km(v) }, tolerance: 0.5,
          pourquoi: [
            { v: 'carres', t: '6 × 6 + 8 × 8 = 100, et 10 × 10 = 100', juste: true },
            { v: 'somme', t: '6 + 8 = 14 : on ajoute la largeur et la hauteur' },
            { v: 'plus', t: 'Le fil est le plus long côté : 8 et un peu plus' },
          ],
          reponse: 10,
          comparer: (pari, vrai, { defaut }) => `${defaut} 6 × 6 = 36 et 8 × 8 = 64 ; 36 + 64 = 100, et 10 × 10 = 100 : le fil fait 10 km. C'est le triangle 3-4-5 agrandi deux fois !`,
          reveler: () => regle.mesurer({ x: 3, y: 10 }, { x: 9, y: 2 }),
        });
      },
    },
    // ---------------- Parier ----------------
    {
      chapitre: 'Parier', titre: 'À toi : le réseau le plus court',
      texte: `<p>Relie les 7 villes avec <b>le moins de kilomètres de fil</b> possible. Le total s'affiche au-dessus de la carte.</p>
        <p>Tu sais déjà qu'il faut <b>6 fils</b> (villes − 1) et pas de boucle. Mais lesquels ? Avant de poser des fils, choisis ton idée :</p>
        <div data-hypothese="idee"></div>
        <p>Ensuite, relie les villes en suivant ton idée, puis <b>✔ Est-ce le plus court ?</b> Je compare avec le vrai minimum. Si on peut faire mieux, je te montre un <b>échange</b> qui raccourcit.</p>
        <div data-quand="echange" class="cache"><p>Un échange : on <b>ajoute</b> un fil plus court (bleu), ça fait une boucle, et on <b>enlève</b> un fil plus long de cette boucle (rouge). Tout reste relié, et c'est plus court ! Appuie sur <b>⇄ Faire l'échange</b>, puis vérifie encore.</p></div>
        <div data-quand="minimum" class="cache encadre retiens">Tu as trouvé le réseau le plus court ! Les pages suivantes montrent deux méthodes qui le trouvent <b>à coup sûr</b>, sans tâtonner.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Le réseau le plus court');
        const essai = essaiAttendu();
        const mini = total(MST, kruskal(MST).fils);
        let tien = null;
        app.carte.dessiner(sceneReseau(MST, [])); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'idee', question: 'Quelle idée donne le réseau le plus court ?',
          rappel: ['Tout relié, sans boucle : 6 fils pour 7 villes.', 'Le nombre sur un fil, c\'est sa longueur en km.'],
          choix: [
            { v: 'courts', t: 'Prendre les fils les plus courts d\'abord, en sautant ceux qui font une boucle', icone: '📏' },
            { v: 'etoile', t: 'Relier toutes les villes à celle du milieu', icone: '✳️' },
            { v: 'chaine', t: 'Faire une chaîne qui passe par toutes les villes', icone: '〰️' },
          ],
          reponse: 'courts', motResultat: 'L\'idée qui marche à coup sûr',
          comparer: (pari, vrai, { defaut }) => `${defaut}${tien !== null ? ` Ton réseau fait <b>${km(tien)} km</b> ; le plus court fait <b>${km(mini)} km</b>.` : ''} Les pages suivantes montrent deux méthodes qui suivent cette idée et trouvent le plus court <b>à coup sûr</b>.`,
          reveler: (pari, { restaure }) => {
            pageReseau(app, livre, MST, 'essai-mst', { essai });
            if (restaure) return undefined;
            livre.dire('🔒 Hypothèse verrouillée. Relie les 7 villes en suivant ton idée, puis <b>✔ Est-ce le plus court ?</b>');
            return essai.attendre().then((t) => { tien = t; });
          },
        });
      },
    },
    // ---------------- Kruskal ----------------
    {
      chapitre: 'Les familles', titre: 'Les familles qui fusionnent',
      texte: `<p>Tu te souviens du livre <a href="livre.html?l=labyrinthes/kruskal">Les familles qui fusionnent</a> ? On tirait un mur <b>au hasard</b> et on le cassait s'il séparait deux familles différentes.</p>
        <p>Ici, c'est <b>la même méthode</b>, avec un seul changement : au lieu de tirer un fil au hasard, on prend <b>le plus court qui reste</b>.</p>
        <ol class="etapes-villes">
          <li data-etape="0">On range tous les fils possibles, du plus court au plus long. Chaque ville est seule dans sa famille.</li>
          <li data-etape="1">On prend le plus court qui reste. S'il relie deux familles <b>différentes</b>, on le pose : elles fusionnent.</li>
          <li data-etape="2">S'il relie deux villes de la <b>même</b> famille, il ferait une boucle : on le saute.</li>
          <li data-etape="3">On s'arrête quand il ne reste qu'une famille.</li>
        </ol>
        <p>Appuie sur <b>Étape ▶</b> sous la carte. La liste à droite montre les fils pris (✔) et sautés (✖).</p>
        <p>Les mathématiciens l'appellent la méthode de <b>Kruskal</b>.</p>`,
      entree(app) { app.reinit(); app.titre('Le plus court d\'abord'); app.film.charger(filmKruskal(MST).images); },
    },
    // ---------------- Prim ----------------
    {
      chapitre: 'La tache', titre: 'La tache qui pousse',
      texte: `<p>Autre méthode, venue du livre <a href="livre.html?l=labyrinthes/prim">La tache qui pousse</a>. Une tache d'encre part d'une ville et grandit.</p>
        <ol class="etapes-villes">
          <li data-etape="0">La tache commence sur une seule ville.</li>
          <li data-etape="1">On regarde tous les fils qui <b>sortent</b> de la tache (une ville dedans, une ville dehors). On pose <b>le plus court</b> : la tache avale une ville de plus.</li>
          <li data-etape="2">On s'arrête quand la tache a recouvert toutes les villes.</li>
        </ol>
        <p>Dans le livre des labyrinthes, la tache poussait vers une case <b>au hasard</b> ; ici, toujours par <b>le fil le plus court</b>. La tache ne peut jamais faire de boucle : chaque fil va vers une ville <b>nouvelle</b>.</p>
        <p>Les mathématiciens l'appellent la méthode de <b>Prim</b>.</p>`,
      entree(app) { app.reinit(); app.titre('La tache qui pousse'); app.film.charger(filmPrim(MST, 0).images); },
    },
    {
      chapitre: 'La tache', titre: 'Deux méthodes, un seul total',
      texte: `<p>Les deux méthodes ne posent pas les fils dans le même ordre, et la tache peut partir de n'importe quelle ville.</p>
        <div data-hypothese="deux"></div>
        <div data-quand="hypothese-deux" class="cache"><button class="montre" data-action="comparer">Montre-moi sur une autre carte</button></div>
        <div data-quand="compare" class="cache"><p>Le <b>même total</b> ! Recommence avec d'autres cartes : ça tombe toujours juste. Les deux méthodes trouvent le réseau le plus court, et il n'y a qu'un seul « plus court total ».</p></div>
        <div class="encadre">Pour vérifier, j'ai aussi un moyen très lent : essayer <b>tous</b> les réseaux possibles un par un. Pour 7 villes, il y en a des dizaines de milliers ! Les deux méthodes trouvent le même minimum en quelques étapes.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Kruskal et Prim'); app.carte.dessiner(sceneReseau(MST, kruskal(MST).fils.map(({ a, b }) => ({ a, b, ton: 'bon' })), { couleurs: false }));
        placerHypothese(livre, {
          id: 'deux', question: 'Sur une nouvelle carte de 8 villes, les familles (Kruskal) et la tache (Prim) trouveront…',
          rappel: ['Les familles prennent le plus court fil qui reste, sans boucle.', 'La tache prend le plus court fil qui sort d\'elle.'],
          choix: [{ v: 'meme', t: 'Le même total de km', icone: '🟰' }, { v: 'different', t: 'Des totaux différents', icone: '↔️' }, { v: 'depart', t: 'Ça dépend de la ville où part la tache', icone: '📍' }],
          pourquoi: [
            { v: 'plus-court', t: 'Les deux trouvent le réseau le plus court, et il n\'y a qu\'un plus court total', juste: true },
            { v: 'ordre', t: 'Elles ne posent pas les fils dans le même ordre' },
          ],
          reponse: 'meme', motResultat: 'Sur la carte',
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.comparer(app, livre); },
        });
      },
      actions: {
        comparer(app, livre) {
          const g = (livre.lire('graine-comparer', 0) || 0) + 1; livre.garder('graine-comparer', g);
          const V = villesAuHasard(8, 100 + g);
          const k = kruskal(V); const p = prim(V, Math.floor(V.length / 2));
          const tk = total(V, k.fils); const tp = total(V, p.fils);
          app.titre(`Carte n° ${g} : 8 villes`);
          app.carte.dessiner(sceneReseau(V, k.fils.map(({ a, b }) => ({ a, b, ton: 'bon' })), { couleurs: false }));
          app.info(pastille(`familles (Kruskal) : ${km(tk)} km`, 'bon') + pastille(`tache (Prim) : ${km(tp)} km`, 'bon') + (Math.abs(tk - tp) < EPS ? pastille('pareil !', 'bon') : ''));
          livre.signaler('compare');
        },
      },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le truc de l\'échange',
      texte: `<p>Prends n'importe quel réseau qui relie tout sans boucle. Imagine qu'il a <b>oublié</b> un fil court.</p>
        <ol>
          <li>On <b>ajoute</b> ce fil court : ça fait une <b>boucle</b> (ses deux villes étaient déjà reliées).</li>
          <li>Sur cette boucle, il y a un fil <b>plus long</b> que lui. On l'<b>enlève</b> : la boucle disparaît, tout reste relié (le message fait le tour par l'autre côté).</li>
          <li>On a échangé un fil long contre un fil court : le réseau est <b>plus court</b> !</li>
        </ol>
        <div data-hypothese="echanges"></div>
        <div data-quand="hypothese-echanges" class="cache"><button class="montre" data-action="echanges">Remontre-moi les échanges</button></div>
        <div data-quand="fin" class="cache"><p>À la fin, plus aucun échange ne raccourcit : on a le réseau le plus court.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Un réseau pas très court'); const f = arbreAuHasard(MST, 3); app.carte.dessiner(sceneReseau(MST, f, { couleurs: false })); app.info(pastille(`${km(total(MST, f))} km`));
        const mini = km(total(MST, kruskal(MST).fils));
        placerHypothese(livre, {
          id: 'echanges', question: `Ce réseau fait ${km(total(MST, f))} km. On fait des échanges tant qu'il y en a un qui raccourcit. À la fin, on aura…`,
          rappel: [`Le réseau le plus court de cette carte fait ${mini} km (page « À toi »).`, 'Un échange : ajouter un fil court, enlever un fil plus long de la boucle.'],
          choix: [{ v: 'min', t: `Le réseau le plus court (${mini} km)`, icone: '🏆' }, { v: 'presque', t: 'Un réseau un peu plus long que le plus court', icone: '🤏' }, { v: 'depend', t: 'Ça dépend des échanges choisis', icone: '🎲' }],
          pourquoi: [
            { v: 'coince', t: 'Un réseau plus long a toujours un échange qui raccourcit', juste: true },
            { v: 'bloque', t: 'On peut rester bloqué avant le plus court' },
          ],
          reponse: 'min', motResultat: 'Après les échanges',
          comparer: (pari, vrai, { defaut }) => `${defaut} Tant que le réseau n'est pas le plus court, il oublie un fil court : il y a donc toujours un échange qui raccourcit. (Regarde le film sous la carte.)`,
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.echanges(app, livre); },
        });
      },
      actions: {
        echanges(app, livre) {
          let fils = arbreAuHasard(MST, 3);
          const images = [{ scene: sceneReseau(MST, fils, { couleurs: false }), texte: `Un réseau fait au hasard : ${km(total(MST, fils))} km.`, info: pastille(`${km(total(MST, fils))} km`) }];
          for (let k = 0; k < 20; k++) {
            const e = echangeQuiRaccourcit(MST, fils);
            if (!e) break;
            const sc = sceneReseau(MST, fils, { couleurs: false });
            sc.fils = sc.fils.map((f, j) => (j === e.enlever ? { ...f, ton: 'erreur', tirets: true } : e.boucle.includes(j) ? { ...f, ton: 'attention' } : f));
            sc.fils.push({ ...e.ajouter, ton: 'choix' });
            const enleve = fils[e.enlever];
            images.push({ scene: sc, ton: 'attention', info: pastille(`${km(total(MST, fils))} km`), texte: `On ajoute <b>${nomFil(e.ajouter, MST)}</b> (${km(longueur(MST, e.ajouter))} km, en bleu) : ça fait une boucle (en orange). On enlève son fil le plus long, <b>${nomFil(enleve, MST)}</b> (${km(longueur(MST, enleve))} km, en rouge).` });
            fils = fils.filter((_, j) => j !== e.enlever).concat([e.ajouter]);
            images.push({ scene: sceneReseau(MST, fils, { couleurs: false }), info: pastille(`${km(total(MST, fils))} km`, 'bon'), texte: `Échange fait : ${km(total(MST, fils))} km. ${km(e.gain)} km de gagnés !` });
          }
          images[images.length - 1].texte += ' Plus aucun échange ne raccourcit : c\'est le réseau le plus court.';
          images[images.length - 1].ton = 'bon';
          app.film.charger(images, { surFin: () => livre.signaler('fin') });
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi les familles ne se trompent jamais',
      texte: `<p>Les familles prennent toujours <b>le plus court fil</b> qui ne fait pas de boucle. Est-ce qu'elles pourraient rater le meilleur réseau ?</p>
        <p>Imagine un réseau meilleur que celui des familles. Le premier fil où ils ne sont pas d'accord : les familles l'ont pris, le « meilleur » ne l'a pas.</p>
        <ul>
          <li>Ajoute ce fil au « meilleur » réseau : ça fait une boucle.</li>
          <li>Sur cette boucle, il y a un fil que les familles n'ont <b>pas</b> pris (sinon les familles auraient fait une boucle).</li>
          <li>Ce fil-là n'est pas plus court : les familles regardent les fils <b>du plus court au plus long</b>, elles l'auraient vu avant… et pris, car il ne faisait pas de boucle.</li>
          <li>Donc on peut l'échanger : le « meilleur » réseau ne devient pas plus long, et il ressemble un peu plus à celui des familles.</li>
        </ul>
        <p>En recommençant, on transforme le « meilleur » réseau en celui des familles <b>sans jamais l'allonger</b>. Celui des familles est donc au moins aussi court : c'est le plus court !</p>
        <div class="encadre retiens">Le plus court d'abord, sans jamais faire de boucle : on obtient <b>toujours</b> le réseau le plus court. C'est pareil pour la tache : le fil le plus court qui sort de la tache fait toujours partie d'un meilleur réseau (même truc de l'échange : tout réseau doit sortir de la tache par un fil, et on peut l'échanger contre le plus court).</div>
        <p>La suite : <a href="livre.html?l=villes/panne">Le réseau qui résiste à une panne</a>.</p>`,
      entree(app) { app.reinit(); app.titre('Le réseau le plus court'); const k = kruskal(MST); app.carte.dessiner(sceneReseau(MST, k.fils.map(({ a, b }) => ({ a, b, ton: 'bon' })), { couleurs: false })); app.info(pastille(`${km(total(MST, k.fils))} km`, 'bon')); },
    },
  ],
};
