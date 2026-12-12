// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le chemin le plus court » : sur un réseau de routes, l'onde d'encre (Dijkstra).
import { creerAppli } from '../carte.js';
import { ROUTES_VILLES as V, ROUTES } from '../donnees.js';
import { km, cle, dijkstra, longueurChemin, compterChemins, EPS } from '../geo.js';
import { filmDijkstra, pastille, pluriel, N } from '../jeu.js';

const DEPART = 0; const ARRIVEE = 8;
const routesScene = (ton = 'route') => ROUTES.map((r) => ({ ...r, ton }));

/** L'enfant construit un chemin en touchant les villes une par une */
function pageChemin(app, livre) {
  let suite = [DEPART];
  const meilleur = dijkstra(V, ROUTES, DEPART).dist[ARRIVEE];
  const dessiner = () => {
    const dans = new Set(suite.slice(0, -1).map((v, i) => cle(v, suite[i + 1])));
    app.carte.dessiner({
      villes: V, fils: ROUTES.map((r) => ({ ...r, ton: dans.has(cle(r.a, r.b)) ? 'bon' : 'route' })),
      tons: { ...Object.fromEntries(suite.map((i) => [i, 'bon'])), [DEPART]: 'attention', [ARRIVEE]: 'attention' }, choisie: suite[suite.length - 1],
    });
    const l = longueurChemin(V, ROUTES, suite);
    app.info(pastille(suite.map((i) => N(i, V)).join(' → ')) + pastille(`${km(l)} km`, suite[suite.length - 1] === ARRIVEE ? 'bon' : ''));
  };
  app.gestes.ville = (i) => {
    const der = suite[suite.length - 1];
    if (i === der && suite.length > 1) { suite.pop(); dessiner(); return; }
    if (suite.includes(i)) { livre.dire(`Tu es déjà passé par ${N(i, V)}. Touche la dernière ville du chemin pour revenir en arrière.`, 'attention'); return; }
    if (!ROUTES.some((r) => cle(r.a, r.b) === cle(der, i))) { livre.dire(`Pas de route entre ${N(der, V)} et ${N(i, V)} : on ne peut rouler que sur les routes.`, 'attention'); return; }
    suite.push(i); livre.taire(); dessiner();
    if (i === ARRIVEE) {
      const l = longueurChemin(V, ROUTES, suite);
      if (l <= meilleur + EPS) { livre.dire(`Arrivé en <b>${km(l)} km</b> : c'est le chemin le plus court !`, 'bon'); livre.reussir('chemin'); }
      else livre.dire(`Arrivé en <b>${km(l)} km</b>. Il existe un chemin plus court ! Touche la dernière ville pour revenir en arrière et essaie autre chose.`, 'attention');
      livre.signaler('arrive', l);
    }
  };
  app.boutons([{ texte: '↺ Recommencer', action: () => { suite = [DEPART]; livre.taire(); dessiner(); } }]);
  dessiner();
}

/** « Sois l'onde » : l'enfant choisit la prochaine ville à passer à l'encre */
function pageOnde(app, livre) {
  const res = dijkstra(V, ROUTES, DEPART);
  let k = 0; // nombre de villes déjà à l'encre
  const etatAvant = () => (k === 0
    ? { dist: V.map((_, i) => (i === DEPART ? 0 : Infinity)), fini: V.map(() => false), prec: V.map(() => null) }
    : res.etapes[k - 1]);
  const dessiner = () => {
    const e = etatAvant();
    const badges = {}; const badgeTons = {}; const tons = {};
    e.dist.forEach((d, i) => { if (d < Infinity) { badges[i] = km(d); badgeTons[i] = e.fini[i] ? 'encre' : 'crayon'; if (e.fini[i]) tons[i] = 'encre'; } });
    const encre = new Set(e.prec.filter((p, i) => p && e.fini[i]).map((p) => p.route));
    app.carte.dessiner({ villes: V, badges, badgeTons, tons, fils: ROUTES.map((r, j) => ({ ...r, ton: encre.has(j) ? 'encre' : 'route' })) });
    app.info(pastille(`${pluriel(k, 'ville')} à l'encre sur ${V.length}`, k === V.length ? 'bon' : ''));
  };
  app.gestes.ville = (i) => {
    if (k >= res.etapes.length) return;
    const e = etatAvant();
    if (e.fini[i]) { livre.dire(`${N(i, V)} est déjà à l'encre : son nombre ne change plus.`, 'attention'); return; }
    if (e.dist[i] === Infinity) { livre.dire(`${N(i, V)} n'a pas encore de nombre au crayon : l'onde ne l'a pas encore touchée.`, 'attention'); return; }
    const min = Math.min(...e.dist.filter((d, j) => !e.fini[j]));
    // On compare les nombres ÉCRITS (au dixième) : deux villes qui affichent le même nombre sont à égalité,
    // on peut prendre l'une ou l'autre. C'est sans risque : toutes les routes font plus de 0,1 km, donc passer
    // par l'une ne peut jamais raccourcir le chemin vers l'autre.
    if (km(e.dist[i]) !== km(min)) {
      const j = e.dist.findIndex((d, x) => !e.fini[x] && Math.abs(d - min) < EPS);
      livre.dire(`Pas encore : ${N(i, V)} a ${km(e.dist[i])} au crayon, mais <b>${N(j, V)}</b> a seulement ${km(min)}. L'onde arrive d'abord à la ville la plus proche.`, 'attention');
      return;
    }
    const egales = e.dist.filter((d, x) => !e.fini[x] && km(d) === km(min)).length;
    // à égalité, on accepte n'importe quelle ville la plus proche : on rejoue le calcul dans cet ordre
    if (res.etapes[k].ville !== i) Object.assign(res, rejouer([...res.etapes.slice(0, k).map((x) => x.ville), i]));
    k++;
    const e2 = res.etapes[k - 1];
    livre.dire((egales > 1 ? `À égalité (${km(min)}), tu pouvais prendre l'une ou l'autre. ` : '') + `Bien vu ! <b>${N(i, V)}</b> passe à l'encre : ${km(e2.dist[i])} km.` + (e2.maj.length ? ` On met à jour au crayon : ${e2.maj.map((w) => `${N(w, V)} (${km(e2.dist[w])})`).join(', ')}.` : ''), 'bon');
    dessiner();
    if (k === V.length) { livre.dire(`Toutes les villes sont à l'encre. ${N(ARRIVEE, V)} est à <b>${km(e2.dist[ARRIVEE])} km</b> de ${N(DEPART, V)}.`, 'bon'); livre.reussir('onde'); livre.signaler('fini'); }
  };
  app.boutons([{ texte: '↺ Recommencer', action: () => { Object.assign(res, dijkstra(V, ROUTES, DEPART)); k = 0; livre.taire(); dessiner(); } }]);
  dessiner();
}
/** Dijkstra en imposant l'ordre des premières villes (pour les égalités) */
function rejouer(ordreImpose) {
  const r = dijkstra(V, ROUTES, DEPART);
  const ordre = r.etapes.map((e) => e.ville);
  const voulu = [...ordreImpose, ...ordre.filter((v) => !ordreImpose.includes(v))];
  // recalcule les étapes dans cet ordre (les distances finales ne changent pas)
  const d = V.map((_, i) => (i === DEPART ? 0 : Infinity)); const fini = V.map(() => false); const prec = V.map(() => null);
  const etapes = voulu.map((v) => {
    fini[v] = true; const maj = [];
    ROUTES.forEach((ro, k) => {
      const w = ro.a === v ? ro.b : ro.b === v ? ro.a : -1;
      if (w < 0 || fini[w]) return;
      const nd = d[v] + Math.hypot(V[ro.a].x - V[ro.b].x, V[ro.a].y - V[ro.b].y);
      if (nd < d[w] - EPS) { d[w] = nd; prec[w] = { de: v, route: k }; maj.push(w); }
    });
    return { ville: v, dist: d.slice(), fini: fini.slice(), prec: prec.slice(), maj };
  });
  return { etapes, dist: d, prec };
}

export default {
  titre: 'Le chemin le plus court',
  sousTitre: 'l\'onde d\'encre',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un réseau de routes',
      texte: `<p>Cette fois, les routes sont <b>déjà construites</b>. On ne peut pas aller tout droit d'une ville à l'autre : il faut suivre les routes.</p>
        <p>Tu pars de <b>A</b> et tu veux aller à <b>I</b>, le plus vite possible (en faisant le moins de km).</p>
        <p><b>Touche les villes une par une</b> pour tracer ton chemin, en suivant les routes. Pour revenir en arrière, touche la dernière ville.</p>
        <div data-quand="arrive" class="cache"><p>Comment être <b>sûr</b> qu'il n'y a pas plus court ? On pourrait essayer tous les chemins… page suivante !</p></div>`,
      entree(app, livre) { app.reinit(); app.titre('De A à I'); pageChemin(app, livre); },
    },
    {
      chapitre: 'Comprendre', titre: 'Essayer tous les chemins ?',
      texte: `<p>Sur cette petite carte, il y a déjà <b>${compterChemins(V.length, ROUTES, DEPART, ARRIVEE)}</b> chemins différents de A à I (sans repasser deux fois par la même ville).</p>
        <p>Sur la carte d'un vrai pays, avec des milliers de villes, il y en a tellement qu'aucun ordinateur ne pourrait tous les essayer. Pourtant, un GPS trouve le chemin le plus court en une seconde !</p>
        <p>Son secret : une <b>onde</b>. Imagine qu'on verse de l'encre à A, et qu'elle coule le long des routes, à la même vitesse partout. Les villes sont touchées par l'encre une par une : d'abord les plus proches de A, puis les plus lointaines.</p>
        <div class="encadre">La première fois que l'encre arrive à une ville, elle est arrivée par <b>le chemin le plus court</b> : c'est le plus rapide, forcément !</div>`,
      entree(app) { app.reinit(); app.titre('Les routes'); app.carte.dessiner({ villes: V, fils: routesScene(), tons: { [DEPART]: 'attention', [ARRIVEE]: 'attention' } }); },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'L\'onde, pas à pas',
      texte: `<p>On écrit à côté de chaque ville sa distance depuis A. Il y a deux sortes de nombres :</p>
        <ul>
          <li><b>au crayon</b> (gris, en italique) : une distance trouvée, mais qui peut encore <b>baisser</b> si on trouve mieux ;</li>
          <li><b>à l'encre</b> (bleu) : la distance définitive. Elle ne changera <b>plus jamais</b>.</li>
        </ul>
        <ol class="etapes-villes">
          <li data-etape="0">On écrit 0 au crayon à côté de A.</li>
          <li data-etape="1">Parmi les nombres au crayon, on prend le <b>plus petit</b> et on le repasse à l'encre. Puis, depuis cette ville, on regarde ses voisines : si passer par elle fait un plus petit nombre, on l'écrit au crayon (on efface l'ancien).</li>
          <li data-etape="2">Quand tout est à l'encre, on remonte de I jusqu'à A pour retrouver le chemin.</li>
        </ol>
        <p>Appuie sur <b>Étape ▶</b>.</p>`,
      entree(app) { app.reinit(); app.titre('L\'onde d\'encre'); app.film.charger(filmDijkstra(V, ROUTES, DEPART, ARRIVEE).images); },
    },
    // ---------------- Parier ----------------
    {
      chapitre: 'À toi', titre: 'À toi d\'être l\'onde',
      texte: `<p>C'est toi l'onde ! <b>Touche la prochaine ville</b> qui passe à l'encre.</p>
        <p>Rappel : c'est toujours la ville qui a <b>le plus petit nombre au crayon</b>. Ensuite, je mets à jour les nombres au crayon de ses voisines.</p>
        <p>Si deux villes ont le même plus petit nombre, tu peux choisir l'une ou l'autre.</p>
        <div data-quand="fini" class="cache encadre retiens">Chaque ville a reçu son nombre à l'encre <b>une seule fois</b>, et il n'a jamais changé.</div>`,
      entree(app, livre) { app.reinit(); app.titre('Sois l\'onde'); pageOnde(app, livre); },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'La première fois est la bonne',
      texte: `<p>Pourquoi un nombre à l'encre ne peut-il plus jamais baisser ?</p>
        <p>Prenons la ville qui a le plus petit nombre au crayon, disons <b>7 km</b>. Imagine un autre chemin, plus court, pour y arriver.</p>
        <ul>
          <li>Ce chemin part de A (à l'encre). À un moment, il doit <b>sortir</b> des villes à l'encre et passer par une ville au crayon.</li>
          <li>Mais toutes les villes au crayon ont un nombre <b>au moins égal à 7</b> (on a pris la plus petite !).</li>
          <li>Arrivé là, le chemin a déjà fait au moins 7 km… et il lui reste encore de la route. Il ne peut pas faire moins de 7 km !</li>
        </ul>
        <div class="encadre retiens">Le plus petit nombre au crayon est <b>déjà le bon</b> : on peut l'écrire à l'encre. C'est pour ça que l'onde trouve toujours le chemin le plus court.</div>
        <p>Il faut une seule condition : que les routes n'aient jamais une longueur <b>négative</b>. Ça tombe bien, une route ne raccourcit jamais un voyage !</p>`,
      entree(app) { app.reinit(); const f = filmDijkstra(V, ROUTES, DEPART, ARRIVEE); app.titre('Toutes les distances depuis A'); const im = f.images[f.images.length - 1]; app.carte.dessiner(im.scene); app.info(im.info); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Bonus : l\'onde dans ton GPS',
      texte: `<p>Cette méthode a été inventée en 1956 par un savant hollandais, <b>Edsger Dijkstra</b> (on dit « Daïkstra »). Il raconte l'avoir trouvée en une vingtaine de minutes, à la terrasse d'un café, sans papier ni crayon !</p>
        <p>Aujourd'hui, les GPS, les cartes sur les téléphones et même les réseaux d'ordinateurs d'Internet utilisent des cousins de l'onde de Dijkstra.</p>
        <div class="encadre">Tu remarques ? On n'a pas eu besoin d'essayer tous les chemins. L'onde regarde chaque route <b>une seule fois</b>. Avec 1 000 villes, c'est rapide, alors qu'essayer tous les chemins serait impossible.</div>
        <p>Dans l'<a href="livre.html?l=villes/atelier">Atelier des villes</a>, tu peux lancer l'onde sur ta propre carte. Et dans <a href="livre.html?l=villes/grand-tour">Le grand tour</a>, tu verras un problème qui ressemble beaucoup à celui-ci… mais pour lequel personne ne connaît de méthode aussi rapide !</p>`,
      entree(app) { app.reinit(); app.titre('Le chemin le plus court de A à I'); const f = filmDijkstra(V, ROUTES, DEPART, ARRIVEE); const im = f.images[f.images.length - 1]; app.carte.dessiner(im.scene); app.info(im.info); },
    },
  ],
};
