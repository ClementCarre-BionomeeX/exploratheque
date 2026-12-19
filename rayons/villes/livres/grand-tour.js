// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le grand tour » (le voyageur de commerce) : compter les tours, le plus proche voisin, et le grand problème ouvert.
import { placerHypothese } from '../../../commun/hypothese.js';
import { creerAppli } from '../carte.js';
import { TOUR, PIEGE_VOISIN, villesAuHasard } from '../donnees.js';
import { km, nbTours, longueurTour, meilleurTour, plusProcheVoisin, decroiser, EPS } from '../geo.js';
import { filmVoisin, sceneTour, pastille, N } from '../jeu.js';

const grand = (b) => b.toLocaleString('fr-FR');

const CROISE = { v: 'croise', t: 'Mon tour ne se croise pas', retour: 'Bonne piste : un tour qui se croise n\'est jamais le meilleur (page « Décroiser »). Mais un tour sans croisement n\'est pas toujours le meilleur.' };

/**
 * L'enfant trace un tour en touchant les villes dans l'ordre, puis fait son HYPOTHÈSE sur ce tour
 * (hyp : { id, question, rappel, pourquoi, reponse(l, { best, nn }), bilan(l, { best, nn }) }) avant que je compare.
 * Une hypothèse par tour (memoire: false) : « ↺ Un autre tour » relance.
 */
function pageTour(app, livre, V, { memoire, hyp }) {
  let ordre = [0];
  const best = meilleurTour(V); const nn = plusProcheVoisin(V);
  let h = null;
  const ouvert = () => !h || h.etat === 'question';
  const dessiner = () => {
    const sc = sceneTour(V, ordre, 'bon');
    sc.tons = { ...sc.tons, [0]: 'attention' }; sc.choisie = ordre[ordre.length - 1];
    app.carte.dessiner(sc);
    const fini = ordre.length === V.length;
    app.info(pastille(ordre.map((i) => N(i, V)).join(' → ') + (fini ? ` → ${N(0, V)}` : '')) + pastille(`${km(fini ? longueurTour(V, ordre) : longueurTour(V, ordre) - (ordre.length > 1 ? Math.hypot(V[ordre[ordre.length - 1]].x - V[0].x, V[ordre[ordre.length - 1]].y - V[0].y) : 0))} km`, fini ? 'bon' : ''));
  };
  app.gestes.ville = (i) => {
    if (!ouvert()) { livre.dire('Ton hypothèse sur ce tour est verrouillée. Pour en tracer un autre : <b>↺ Un autre tour</b>.', 'attention'); return; }
    const der = ordre[ordre.length - 1];
    if (i === der && ordre.length > 1) { ordre.pop(); dessiner(); return; }
    if (ordre.includes(i)) { livre.dire(`Tu es déjà passé par ${N(i, V)}. Pour revenir en arrière, touche la dernière ville du tour.`, 'attention'); return; }
    ordre.push(i); livre.taire(); dessiner();
    if (ordre.length === V.length) {
      const l = longueurTour(V, ordre);
      livre.signaler('tour', l);
      livre.dire(`Tour complet : <b>${km(l)} km</b>. Avant que je compare, ton hypothèse (à gauche) !`);
    }
  };
  const outils = () => app.boutons([
    { texte: '↺ Recommencer', action: () => { if (!ouvert()) h.recommencer(); else { ordre = [0]; livre.taire(); dessiner(); } } },
    !ouvert() && { texte: '💡 Le meilleur tour', action: () => { app.carte.dessiner(sceneTour(V, best.ordre)); livre.dire(`Le meilleur tour : <b>${km(best.longueur)} km</b>.`); } },
  ]);
  const l = () => longueurTour(V, ordre);
  h = placerHypothese(livre, {
    id: hyp.id, question: hyp.question, rappel: hyp.rappel, pourquoi: hyp.pourquoi,
    choix: hyp.choix,
    memoire: false, rejouer: '↺ Un autre tour', motResultat: hyp.motResultat || `En essayant les ${grand(nbTours(V.length))} tours`,
    pret: () => (ordre.length === V.length ? true : 'Trace d\'abord ton tour complet sur la carte : touche toutes les villes.'),
    reponse: () => hyp.reponse(l(), { best, nn }),
    comparer: (pari, vrai, { defaut }) => `${defaut} ${hyp.bilan(l(), { best, nn })}`,
    reveler: () => { livre.taire(); if (memoire && l() <= best.longueur + EPS) livre.reussir(memoire); outils(); },
    recommencer: () => { ordre = [0]; livre.taire(); dessiner(); outils(); },
  });
  outils(); dessiner();
}

/** Tous les tours de 5 villes, un par un */
function filmTousLesTours(V) {
  const n = V.length; const tours = [];
  const reste = [...Array(n).keys()].slice(1);
  (function permuter(suite) {
    if (suite.length === n) { if (suite[1] < suite[n - 1]) tours.push(suite.slice()); return; }
    for (const v of reste) if (!suite.includes(v)) { suite.push(v); permuter(suite); suite.pop(); }
  })([0]);
  const best = Math.min(...tours.map((t) => longueurTour(V, t)));
  return tours.map((t, k) => {
    const l = longueurTour(V, t);
    return { scene: sceneTour(V, t, l <= best + EPS ? 'bon' : 'choix'), info: pastille(`tour n° ${k + 1} sur ${tours.length}`) + pastille(`${km(l)} km`, l <= best + EPS ? 'bon' : ''),
      texte: `Tour n° ${k + 1} : ${[...t, 0].map((i) => N(i, V)).join(' → ')}, <b>${km(l)} km</b>.${l <= best + EPS ? ' C\'est le meilleur !' : ''}`, ton: l <= best + EPS ? 'bon' : '' };
  });
}

export default {
  titre: 'Le grand tour',
  sousTitre: 'passer par toutes les villes et revenir',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'La tournée du facteur',
      texte: `<p>Un facteur part de <b>A</b>. Il doit passer par <b>toutes</b> les villes, une fois chacune, puis <b>revenir</b> à A. Il veut faire le moins de km possible.</p>
        <p>Ici, il n'y a pas de routes : on va tout droit d'une ville à l'autre.</p>
        <p><b>Touche les villes dans l'ordre</b> de ta tournée. Quand tu as touché la dernière, le facteur rentre à A tout seul.</p>
        <p>Ensuite, avant que je compare : ton tour est-il le meilleur ?</p>
        <div data-hypothese="tour6"></div>
        <div data-quand="tour" class="cache"><p>Pour être sûr d'avoir le meilleur tour, j'ai essayé <b>tous</b> les tours possibles. Combien y en a-t-il ? Page suivante !</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('La tournée');
        pageTour(app, livre, TOUR, { memoire: 'tour6', hyp: {
          id: 'tour6', question: 'Ton tour est-il le plus court possible ?',
          choix: [{ v: 'oui', t: 'Oui, c\'est le meilleur tour', icone: '🏆' }, { v: 'non', t: 'Non, il existe un tour plus court', icone: '🔍' }],
          rappel: 'Le facteur passe une fois par chaque ville et revient à A.',
          pourquoi: [CROISE, { v: 'proche', t: 'Je suis toujours allé à la ville la plus proche', retour: 'Aller toujours au plus près, c\'est la méthode du « plus proche voisin » : souvent bonne, mais elle peut se tromper (page « Quand le voisin se trompe »).' }],
          reponse: (l, { best }) => (l <= best.longueur + EPS ? 'oui' : 'non'),
          bilan: (l, { best }) => `Ton tour : <b>${km(l)} km</b>. Le meilleur : <b>${km(best.longueur)} km</b>.${l <= best.longueur + EPS ? '' : ` Il y a ${km(l - best.longueur)} km d'écart : « 💡 Le meilleur tour » le montre.`}`,
        } });
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Combien de tours ?',
      texte: () => `<p>Prenons 5 villes. Avant de compter avec moi, une hypothèse :</p>
        <div data-hypothese="nb5"></div>
        <div data-quand="hypothese-nb5" class="cache"><p>On part de A. Pour la 2<sup>e</sup> ville, il y a 4 choix ; puis 3 ; puis 2 ; puis 1. Ça fait 4 × 3 × 2 × 1 = <b>24</b> façons.</p>
        <p>Mais chaque tour est compté <b>deux fois</b> : une fois dans un sens, une fois dans l'autre (A→B→C→D→E→A et A→E→D→C→B→A, c'est le même trajet !). Il reste <b>12</b> tours.</p>
        <button class="montre" data-action="tous">Remontre-moi les 12 tours</button>
        <table class="table-villes"><tr><th>villes</th><th>tours différents</th></tr>
        ${[3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((n) => `<tr><td>${n}</td><td>${grand(nbTours(n))}</td></tr>`).join('')}
        <tr><td>52</td><td class="enorme">${grand(nbTours(52))}</td></tr></table>
        <p>Le nombre de tours explose, comme le nombre de façons de mélanger des cartes dans <a href="livre.html?l=cartes/combien-de-facons">Combien de façons ?</a> On y retrouve d'ailleurs le <b><span class="mot" data-def="4 ! (« factorielle 4 ») = 4 × 3 × 2 × 1 = 24. On multiplie tous les nombres de 1 jusqu'à 4.">point d'exclamation</span></b> : pour n villes, il y a (n − 1) ! ÷ 2 tours.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('5 villes'); app.carte.dessiner({ villes: TOUR.slice(0, 5), fils: [] });
        placerHypothese(livre, {
          id: 'nb5', question: 'Avec 5 villes, combien de tours <b>différents</b> le facteur peut-il faire ?',
          rappel: ['Le tour part de A, passe une fois par chaque ville et revient à A.', 'Un tour fait dans un sens ou dans l\'autre, c\'est le même trajet.'],
          nombre: { min: 1, max: 120, pas: 1, depart: 30, unite: 'tours' }, tolerance: 2,
          pourquoi: [
            { v: 'choix', t: '4 choix pour la 2e ville, puis 3, puis 2, puis 1… et les deux sens comptent pour un', juste: true },
            { v: 'cinq', t: 'Une ville de départ différente à chaque fois : 5' },
            { v: 'carre', t: '5 villes × 5 villes = 25' },
          ],
          reponse: Number(nbTours(5)),
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.tous(app); },
        });
      },
      actions: { tous(app) { app.titre('Les 12 tours de 5 villes'); app.film.charger(filmTousLesTours(TOUR.slice(0, 5))); } },
    },
    // ---------------- Essayer ----------------
    {
      chapitre: 'Le plus proche voisin', titre: 'Une idée simple : le plus proche voisin',
      texte: `<p>Essayer tous les tours, c'est beaucoup trop long dès qu'il y a beaucoup de villes. Voici une idée simple :</p>
        <ol class="etapes-villes">
          <li data-etape="0">On part de A.</li>
          <li data-etape="1">On va toujours à la ville <b>la plus proche</b> qu'on n'a pas encore visitée.</li>
          <li data-etape="2">Quand on a tout visité, on rentre à A.</li>
        </ol>
        <p>Appuie sur <b>Étape ▶</b>.</p>
        <div data-hypothese="voisin"></div>
        <div data-quand="hypothese-voisin" class="cache encadre">${(() => { const nn = plusProcheVoisin(TOUR); const b = meilleurTour(TOUR); return `Ici, le plus proche voisin fait <b>${km(nn.longueur)} km</b>, et le meilleur tour <b>${km(b.longueur)} km</b>. Pas mal du tout !`; })()}</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Le plus proche voisin'); const f = filmVoisin(TOUR); app.film.charger(f.images);
        const b = meilleurTour(TOUR); const trop = (f.longueur / b.longueur - 1) * 100;
        placerHypothese(livre, {
          id: 'voisin', question: 'Sur la carte de la tournée, le tour du plus proche voisin sera…',
          rappel: 'Le plus proche voisin regarde seulement la ville suivante, jamais la suite du voyage.',
          choix: [{ v: 'meilleur', t: 'Le meilleur tour', icone: '🏆' }, { v: 'peu', t: 'Un peu plus long (moins de 10 % de trop)', icone: '🤏' }, { v: 'beaucoup', t: 'Beaucoup plus long (plus de 30 % de trop)', icone: '😬' }],
          reponse: trop < 0.01 ? 'meilleur' : trop < 10 ? 'peu' : trop >= 30 ? 'beaucoup' : 'peu',
          motResultat: 'Ce qu\'il fait',
          comparer: (pari, vrai, { defaut }) => `${defaut} Le voisin : ${km(f.longueur)} km ; le meilleur : ${km(b.longueur)} km, soit ${Math.round(trop)} % de trop. Mais ce n'est pas toujours aussi bien : page suivante !`,
          reveler: (pari, { restaure }) => { if (!restaure) app.film.aller(f.images.length - 1); },
        });
      },
    },
    {
      chapitre: 'Le plus proche voisin', titre: 'Quand le voisin se trompe',
      texte: () => {
        const nn = plusProcheVoisin(PIEGE_VOISIN); const b = meilleurTour(PIEGE_VOISIN);
        return `<p>Sur cette carte, regarde ce que fait le plus proche voisin. Appuie sur <b>Étape ▶</b>.</p>
        <p>Il commence très bien… mais en allant toujours au plus près, il <b>oublie</b> des villes et doit revenir les chercher de très loin !</p>
        <div data-hypothese="piege"></div>
        <div data-quand="hypothese-piege" class="cache"><div class="rangee"><button class="montre" data-action="voisin">Le plus proche voisin</button> <button class="montre" data-action="meilleur">Le meilleur tour</button></div>
        <p>Plus proche voisin : <b>${km(nn.longueur)} km</b>. Meilleur tour : <b>${km(b.longueur)} km</b>. Le voisin fait <b>${Math.round((nn.longueur / b.longueur - 1) * 100)} %</b> de trop !</p></div>
        <div class="encadre attention">Aller au plus près à chaque fois, ce n'est pas forcément le mieux pour le voyage entier. Une méthode « gourmande » qui prend ce qui est bon <b>tout de suite</b> peut se tromper. (Pour le réseau le plus court, elle avait raison… mais pas ici !)</div>`;
      },
      entree(app, livre) {
        app.reinit(); app.titre('Le piège'); app.film.charger(filmVoisin(PIEGE_VOISIN).images);
        const nn = plusProcheVoisin(PIEGE_VOISIN); const b = meilleurTour(PIEGE_VOISIN);
        placerHypothese(livre, {
          id: 'piege', question: 'Regarde le tour du voisin jusqu\'au bout (Étape ▶). Combien de % de trop fait-il, par rapport au meilleur tour ?',
          rappel: ['10 % de trop : 110 km au lieu de 100 km.', 'Le voisin oublie des villes et doit revenir les chercher de loin.'],
          nombre: { min: 0, max: 100, pas: 1, depart: 10, unite: '% de trop' }, tolerance: 10,
          pourquoi: [
            { v: 'retour', t: 'Les grands trajets pour revenir chercher les villes oubliées coûtent cher', juste: true },
            { v: 'proche', t: 'Il va toujours au plus près, il ne peut pas faire beaucoup de trop' },
          ],
          reponse: Math.round((nn.longueur / b.longueur - 1) * 100),
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.meilleur(app); },
        });
      },
      actions: {
        voisin(app) { app.titre('Le plus proche voisin'); app.film.charger(filmVoisin(PIEGE_VOISIN).images); app.film.aller(PIEGE_VOISIN.length); },
        meilleur(app) { app.film.arreter(); const b = meilleurTour(PIEGE_VOISIN); app.titre('Le meilleur tour'); app.carte.dessiner(sceneTour(PIEGE_VOISIN, b.ordre)); app.info(pastille(`${km(b.longueur)} km`, 'bon')); },
      },
    },
    // ---------------- Défi ----------------
    {
      chapitre: 'Défi', titre: 'Défi : bats le plus proche voisin',
      texte: `<p>Une nouvelle carte de 8 villes. Trace un tour plus court que celui du plus proche voisin !</p>
        <p>Une astuce : un bon tour ne se <b>croise</b> jamais lui-même.</p>
        <div data-hypothese="defi"></div>
        <button class="montre" data-action="nouvelle">Une autre carte</button>`,
      entree(app, livre) {
        app.reinit(); const g = livre.lire('carte-defi', 1); app.titre(`Carte n° ${g}`);
        pageTour(app, livre, villesAuHasard(8, 40 + g), { memoire: 'defi-tour', hyp: {
          id: 'defi', question: 'Ton tour est-il plus court que celui du plus proche voisin ?',
          choix: [{ v: 'oui', t: 'Oui, il bat le plus proche voisin', icone: '🏆' }, { v: 'non', t: 'Non, le voisin fait aussi bien ou mieux', icone: '📮' }],
          motResultat: 'En faisant le tour du voisin',
          rappel: 'Le plus proche voisin part de A et va toujours à la ville la plus proche pas encore visitée.',
          pourquoi: [CROISE, { v: 'oublie', t: 'Le voisin va oublier des villes et revenir de loin', retour: 'C\'est son piège : quand il oublie des villes, le retour coûte cher. Sur certaines cartes, pourtant, il s\'en sort très bien.' }],
          reponse: (l, { nn }) => (l < nn.longueur - EPS ? 'oui' : 'non'),
          bilan: (l, { best, nn }) => `Ton tour : <b>${km(l)} km</b>. Le plus proche voisin : ${km(nn.longueur)} km. Le meilleur : <b>${km(best.longueur)} km</b>.`,
        } });
      },
      actions: { nouvelle(app, livre) { livre.garder('carte-defi', livre.lire('carte-defi', 1) + 1); livre.allerA(livre.page); } },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pas de méthode magique', titre: 'Un grand mystère des maths',
      texte: () => {
        const ans = (n) => Number(nbTours(n)) / 1e9 / 3600 / 24 / 365.25;
        return `<p>Pour le réseau le plus court, les familles et la tache trouvent <b>toujours</b> le meilleur, et vite. Pour le chemin le plus court, l'onde aussi. Et pour le grand tour ?</p>
        <p>Imagine un ordinateur qui essaie <b>un milliard</b> de tours par seconde :</p>
        <ul>
          <li>15 villes : ${grand(nbTours(15))} tours, environ ${Math.round(Number(nbTours(15)) / 1e9)} secondes ;</li>
          <li>20 villes : environ <b>${Math.round(ans(20))} ans</b> ;</li>
          <li data-quand="hypothese-vingt-cinq" class="cache">25 villes : environ <b>${grand(BigInt(Math.round(ans(25) / 1e6)))} millions d'années</b>.</li>
        </ul>
        <div data-hypothese="vingt-cinq"></div>
        <div data-quand="hypothese-vingt-cinq" class="cache"><div class="encadre retiens">Personne au monde ne connaît une méthode <b>rapide</b> qui trouve <b>toujours</b> le meilleur grand tour. Et personne n'a réussi à prouver qu'une telle méthode n'existe pas !</div>
        <p>C'est l'un des plus grands mystères des mathématiques. Un institut américain promet même <b>un million de dollars</b> à qui le résoudra (on l'appelle « P contre NP »). Peut-être toi, un jour ?</p>
        <p>En attendant, on utilise des méthodes <b>rapides et bonnes</b>, mais sans garantie d'avoir le meilleur. Page suivante, une astuce qui marche très bien.</p></div>`;
      },
      entree(app, livre) {
        const ans = (n) => Number(nbTours(n)) / 1e9 / 3600 / 24 / 365.25;
        placerHypothese(livre, {
          id: 'vingt-cinq', question: 'Et pour <b>25 villes</b>, combien de temps faudrait-il à cet ordinateur ?',
          rappel: ['15 villes : environ 44 secondes. 20 villes : environ 2 ans.', 'Une ville de plus multiplie le nombre de tours : par 20 pour la 21e ville, par 21 pour la 22e, et ainsi de suite.'],
          nombre: { min: 1, max: 1e12, echelle: 'log', depart: 100, unite: 'années', reperes: [{ v: 10, t: '10 ans' }, { v: 1000, t: 'mille ans' }, { v: 1e6, t: 'un million d\'années' }, { v: 1e9, t: 'un milliard d\'années' }] },
          pourquoi: [
            { v: 'fois', t: 'Cinq villes de plus : × 20 × 21 × 22 × 23 × 24, des millions de fois plus', juste: true },
            { v: 'plus', t: 'Cinq villes de plus, ça ajoute quelques années' },
            { v: 'double', t: 'Un peu plus de villes, à peu près le double de temps' },
          ],
          reponse: ans(25),
          comparer: (pari, vrai, { defaut }) => `${defaut} Bien plus que l'âge des dinosaures (66 millions d'années, c'est à peine 7 fois plus) !`,
        });
        app.reinit(); const V = villesAuHasard(12, 7); const nn = plusProcheVoisin(V); app.titre(`12 villes : ${grand(nbTours(12))} tours`); app.carte.dessiner(sceneTour(V, nn.ordre, 'choix')); app.info(pastille(`plus proche voisin : ${km(nn.longueur)} km`)); },
    },
    {
      chapitre: 'Pas de méthode magique', titre: 'L\'astuce : décroiser',
      texte: `<p>Quand un tour <b>se croise</b>, on peut toujours le raccourcir : on enlève les deux trajets qui se croisent, et on reconnecte les villes « dans l'autre sens ».</p>
        <p>Pourquoi c'est plus court ? Dans un quadrilatère, les deux diagonales (qui se croisent) sont plus longues, ensemble, que deux côtés opposés.</p>
        <div data-hypothese="decroiser"></div>
        <div data-quand="hypothese-decroiser" class="cache"><button class="montre" data-action="decroiser">Remontre-moi : on décroise le tour du voisin</button></div>
        <div data-quand="decroise" class="cache"><p>Sur cette carte, en décroisant, on arrive au meilleur tour. Ce n'est pas toujours le cas : parfois, on reste coincé sur un tour sans croisement… mais pas le meilleur. Les vrais logiciels combinent beaucoup d'astuces comme celle-ci.</p></div>
        <p>Tu peux tester tout ça sur ta propre carte dans l'<a href="livre.html?l=villes/atelier">Atelier des villes</a>.</p>`,
      entree(app, livre) {
        app.reinit(); const nn = plusProcheVoisin(PIEGE_VOISIN); app.titre('Le tour du plus proche voisin'); app.carte.dessiner(sceneTour(PIEGE_VOISIN, nn.ordre, 'choix')); app.info(pastille(`${km(nn.longueur)} km`));
        const b = meilleurTour(PIEGE_VOISIN);
        placerHypothese(livre, {
          id: 'decroiser', question: 'On décroise le tour du voisin, encore et encore, tant qu\'il se croise. À la fin, on aura…',
          rappel: [`Le tour du voisin : ${km(nn.longueur)} km. Le meilleur tour : ${km(b.longueur)} km.`, 'Chaque décroisement raccourcit le tour.'],
          choix: [{ v: 'meilleur', t: `Le meilleur tour (${km(b.longueur)} km)`, icone: '🏆' }, { v: 'coince', t: 'Un tour sans croisement, mais pas le meilleur', icone: '🤏' }, { v: 'pire', t: 'Un tour plus long qu\'au début', icone: '📈' }],
          reponse: 'meilleur', motResultat: 'Sur cette carte',
          comparer: (pari, vrai, { defaut }) => `${defaut}${pari === 'coince' ? ' Ton idée était bonne en général : sur d\'autres cartes, on reste parfois coincé sur un tour sans croisement qui n\'est pas le meilleur.' : ''}${pari === 'pire' ? ' Chaque décroisement remplace deux trajets qui se croisent par deux plus courts : le tour ne peut que raccourcir.' : ''}`,
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.decroiser(app, livre); },
        });
      },
      actions: {
        decroiser(app, livre) {
          const V = PIEGE_VOISIN; const nn = plusProcheVoisin(V); const d = decroiser(V, nn.ordre);
          const images = [{ scene: sceneTour(V, nn.ordre, 'choix'), info: pastille(`${km(nn.longueur)} km`), texte: `Le tour du plus proche voisin : ${km(nn.longueur)} km.` }];
          for (const e of d.etapes) {
            const sc = sceneTour(V, e.avant, 'choix');
            const enleve = new Set(e.enleve.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)));
            sc.fils = sc.fils.map((f) => (enleve.has(f.a < f.b ? `${f.a}-${f.b}` : `${f.b}-${f.a}`) ? { ...f, ton: 'erreur' } : f));
            images.push({ scene: sc, ton: 'attention', info: pastille(`${km(longueurTour(V, e.avant))} km`), texte: `Ces deux trajets (en rouge) : ${e.enleve.map(([a, b]) => `${N(a, V)}–${N(b, V)}`).join(' et ')}. On les remplace par deux autres.` });
            images.push({ scene: sceneTour(V, e.apres, 'choix'), info: pastille(`${km(longueurTour(V, e.apres))} km`, 'bon'), texte: `Décroisé : ${km(e.gain)} km de gagnés.` });
          }
          const fin = images[images.length - 1];
          fin.scene = sceneTour(V, d.ordre, 'bon'); fin.texte += ` Plus rien à décroiser : <b>${km(d.longueur)} km</b>.`; fin.ton = 'bon';
          app.film.charger(images, { surFin: () => livre.signaler('decroise') });
        },
      },
    },
  ],
};
