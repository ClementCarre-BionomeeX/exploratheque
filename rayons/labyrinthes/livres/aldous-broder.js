// SPDX-License-Identifier: LGPL-3.0-or-later
// La promenade au hasard (Aldous-Broder) : on se promène au hasard, on ne casse que pour entrer dans une case nouvelle.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/aldous-broder.js';
import { analyser, Plateau } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);
/** « 0 / 640 » sous le film donnerait la longueur de la promenade : caché tant que l'hypothèse n'est pas verrouillée */
const cacherLongueur = (app, oui) => { const c = app.film.etabli.barre.querySelector('.film-compte'); if (c) c.classList.toggle('cache', oui); };

const decor = () => ({ visitees: true, pion: true });

/** Numérote les cases dans l'ordre où la promenade les découvre */
function ordre(film) {
  const p = film.plateau.copie();
  let n = 1; p.numeros[0] = n++;
  for (const im of film.images) if (im.etape && im.etape.type === 'avancer') p.numeros[im.etape.b] = n++;
  p.courante = null;
  return p;
}

export default livreMethode({
  titre: 'La promenade au hasard',
  sousTitre: 'on ne casse que pour entrer chez quelqu\'un de nouveau',
  methode,
  etabli: { des: [{ de: 'direction' }], compteur: true },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 12,
    intro: 'On part de <b>A1</b>, marquée « visitée » (grise). Le pion va se promener au hasard. Appuie sur <b>Étape ▶</b> (ou <b>⏵ Tout seul</b> : la promenade peut être longue !).',
  },
  jouer: {
    colonnes: 4, lignes: 4,
    geste(p, a, b) {
      if (p.lab.ouvert(a, b)) return { type: 'fermer', a, b };
      if (p.courante !== null && (a === p.courante || b === p.courante)) return { type: 'avancer', a: p.courante, b: a === p.courante ? b : a };
      return { type: 'casser', a, b };
    },
    boutons: [{
      texte: '🚶 Y aller sans casser', classe: 'aller',
      action(p, jeu) {
        const v = jeu.etabli.des.direction.valeur;
        const n = v && p.courante !== null ? p.lab.voisin(p.courante, v) : null;
        return n === null ? null : { type: 'aller', c: n };
      },
    }],
    bravo: 'Ta promenade a découvert toutes les cases, chacune par une seule porte : ton labyrinthe est parfait.',
  },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Une promenade au hasard',
      texte: `<p>Cette méthode est presque trop simple : on se <b>promène au hasard</b> dans la grille.</p>
        <ol class="etapes-algo">
          <li>On part d'une case, on la marque « visitée ».</li>
          <li>On lance le <b>dé des directions</b> (si c'est le bord, on relance).</li>
          <li>Si la case voisine n'est <b>pas encore visitée</b> : on casse le mur, on y entre, on la marque.</li>
          <li>Si elle est <b>déjà visitée</b> : on y va quand même, mais <b>sans casser</b> de mur.</li>
          <li>On recommence jusqu'à ce que toutes les cases soient visitées.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi une promenade</button>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(5, 5), {}); },
      actions: {
        exemple(app) {
          const film = app.exemple(3, 5, 5);
          app.demo.titre('La promenade');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { visitees: true }), 70);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Comme un fantôme',
      texte: `<p>Le moment important, c'est quand le dé nous renvoie vers une case <b>déjà visitée</b>.</p>
        <p>On y va comme un <b>fantôme</b> qui passe à travers le mur, sans le casser. Pourquoi ? Parce que cette case est <b>déjà reliée</b> au reste par un chemin. Casser ce mur ferait un deuxième chemin… une <b>boucle</b> !</p>
        <p>Dans « À toi de jouer » :</p>
        <ul>
          <li>case pas visitée → touche le <b>mur</b> pour le casser et entrer ;</li>
          <li>case déjà visitée → touche <b>🚶 Y aller sans casser</b>.</li>
        </ul>`,
      entree(app) { app.demo.titre('Une promenade finie'); app.demo.montrer(app.exemple(3, 5, 5).plateau, { visitees: false, pion: false }); },
    },
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, le pion va se promener dans une grille <b>4 × 4</b> (16 cases) jusqu'à les avoir toutes visitées. Avant de regarder, fais une estimation :</p>
        <div data-hypothese="pas"></div>
        <div data-quand="hypothese-pas" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> (ou <b>⏵ Tout seul</b>) et lis la bulle.</p>
        <ul>
          <li>Les cases grises sont visitées.</li>
          <li>Une case <b>entourée de bleu</b> : on y va sans casser.</li>
          <li>Le mur vert : on vient de le casser pour entrer dans une case nouvelle.</li>
        </ul>
        <p>Remarque comme la fin est <b>longue</b> : le pion tourne longtemps dans les cases déjà visitées avant de trouver les dernières. <b>🎲 Un autre</b> fait une autre promenade : le nombre de pas change beaucoup !</p></div>`,
      entree(app) { cacherLongueur(app, true); },
      sortie(app) { cacherLongueur(app, false); },
      hypothese: (app) => ({
        id: 'pas',
        question: 'Combien de <b>pas</b> le pion fera-t-il (avec ou sans casser de mur) avant d\'avoir visité les 16 cases ?',
        rappel: ['Seulement 15 pas cassent un mur : un pour chaque case nouvelle.', 'Les autres pas vont, au hasard, vers des cases déjà visitées.'],
        nombre: { min: 10, max: 10000, echelle: 'log', depart: 30, unite: 'pas', reperes: [{ v: 15, t: '15' }, { v: 50, t: '50' }, { v: 200, t: '200' }, { v: 1000, t: '1 000' }] },
        tolerance: 2,
        pourquoi: [
          { v: 'quinze', t: 'Un pas par case nouvelle, à peu près', retour: 'Ce serait le cas si le dé envoyait toujours vers une case nouvelle. Mais à la fin, presque tous les pas tombent sur des cases déjà visitées.' },
          { v: 'fin-longue', t: 'À la fin, il reste peu de cases blanches : on erre longtemps', juste: true },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && (im.etape.type === 'avancer' || im.etape.type === 'aller')),
        expliquer: () => 'Seuls 15 de ces pas ont cassé un mur : tous les autres ont traversé des cases déjà visitées, comme un fantôme.',
        reveler: () => cacherLongueur(app, false),
        finFilm: false,
      }),
    },
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Promène-toi dans une grille 4 × 4. Tu pars de <b>A1</b>.</p>
        <ol class="etapes-algo">
          <li>Lance le <b>dé des directions</b>. Bord ? Relance.</li>
          <li>Case pas encore visitée (blanche) → touche le mur pour le casser : tu y entres.</li>
          <li>Case déjà visitée (grise) → touche <b>🚶 Y aller sans casser</b>.</li>
        </ol>
        <p>Quand toutes les cases sont grises : <b>✔ J'ai terminé</b>. Je rejoue ta promenade avec tes lancers.</p>`,
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Une seule porte par case nouvelle',
      texte: `<p>Comme pour le fil d'Ariane, appelons <b>territoire</b> les cases visitées.</p>
        <ul>
          <li>On ne casse un mur <b>que</b> pour entrer dans une case <b>pas encore visitée</b>. Elle entre dans le territoire par <b>une seule porte</b>.</li>
          <li>On ne casse <b>jamais</b> un mur entre deux cases du territoire (on passe en fantôme). Donc <b>pas de boucle</b>.</li>
          <li>Chaque case, sauf la première, apporte exactement un passage : <b>cases − 1</b>.</li>
        </ul>
        <button class="montre" data-action="ordre">Montre-moi l'ordre de découverte</button>
        <div data-hypothese="tout-casser"></div>
        <div data-quand="hypothese-tout-casser" class="cache"><p>Des <b>boucles</b> partout (en rouge) et beaucoup trop de passages : la règle « une seule porte » est cassée. Mais rien n'est coupé : la promenade a tout visité. <button class="montre" data-action="toutCasser">Remontre-moi</button></p></div>`,
      hypothese: (app, livre) => variante({
        id: 'tout-casser',
        question: 'Et si on cassait <b>chaque</b> mur qu\'on traverse, même vers une case déjà visitée ?',
        reponse: 'boucle',
        reveler: () => jouer(app, livre, 'toutCasser'),
      }),
      entree(app) { app.demo.titre('Une promenade finie'); app.demo.montrer(app.exemple(3, 5, 5).plateau, { visitees: false, pion: false }); },
      actions: {
        ordre(app) { app.demo.montrer(ordre(app.exemple(3, 5, 5)), { visitees: false }); app.demo.info('1 = la case de départ'); },
        toutCasser(app, livre) {
          const p = new Plateau(5, 5); const lab = p.lab; const h = hasardGraine(3);
          let c = 0; p.visitees.add(0);
          while (p.visitees.size < lab.n) {
            const vs = lab.voisins(c); const v = vs[Math.floor(h() * vs.length)];
            lab.casser(c, v.c); c = v.c; p.visitees.add(c);
          }
          const a = analyser(lab);
          app.demo.montrer(p, { visitees: false, pion: false, cases: Object.fromEntries(a.casesBoucle.map((x) => [x, 'boucle'])) });
          app.demo.info(`${a.passages} passages au lieu de ${a.cible}`);
          livre.signaler('tout');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Mais est-ce que ça finit ?',
      texte: `<p>Une promenade au hasard pourrait-elle oublier une case pour toujours ? En théorie, le pion pourrait tourner en rond très, très longtemps… mais plus il se promène, plus il a de chances de tomber sur chaque case. La probabilité de ne <b>jamais</b> trouver une case est de <b>0</b> : la promenade finit toujours par tout visiter.</p>
        <p>Le prix à payer : c'est <b>lent</b>, surtout à la fin, quand il ne reste que quelques cases blanches et que le pion erre dans le territoire.</p>
        <div class="encadre retiens">Une seule porte par case nouvelle + on finit par tout visiter = labyrinthe <b>parfait</b>.</div>
        <div class="encadre">Un super pouvoir : avec cette méthode, <b>tous</b> les labyrinthes parfaits possibles de la grille ont <b>exactement la même chance</b> de sortir. Les autres méthodes ont des préférences (l'arbre binaire adore les couloirs en haut et à droite). C'est un résultat difficile, démontré par des mathématiciens, Aldous et Broder, qui ont donné leur nom à la méthode.</div>`,
      entree(app) { app.demo.titre('Une autre promenade'); app.demo.montrer(app.exemple(9, 5, 5).plateau, { visitees: false, pion: false }); },
    },
  ],
});
