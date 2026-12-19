// SPDX-License-Identifier: LGPL-3.0-or-later
// Le promeneur qui efface ses boucles (Wilson) : un promeneur au hasard cherche le labyrinthe,
// efface ses boucles en chemin, et son chemin entre dans le labyrinthe par une seule porte.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/wilson.js';
import { analyser, Plateau } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);
/** « 0 / 640 » sous le film donnerait la longueur de la promenade : caché tant que l'hypothèse n'est pas verrouillée */
const cacherLongueur = (app, oui) => { const c = app.film.etabli.barre.querySelector('.film-compte'); if (c) c.classList.toggle('cache', oui); };

const decor = () => ({ visitees: true, pion: true, fil: true });

/** L'image juste avant le premier effacement d'une boucle d'au moins « taille » cases */
function avantEffacer(film, taille = 3) {
  const k = film.images.findIndex((im, i) => im.etape && im.etape.type === 'effacer'
    && film.images[i - 1].plateau.pile.length - film.images[i - 1].plateau.pile.indexOf(im.etape.b) - 1 >= taille);
  return k;
}

export default livreMethode({
  titre: 'Le promeneur qui efface ses boucles',
  sousTitre: 'une promenade au hasard, sans jamais tourner en rond',
  methode,
  etabli: {
    des: [{ de: 'direction' }],
    pile: { titre: 'Le chemin (pile)' },
    compteur: true,
  },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 7,
    intro: 'Le labyrinthe commence avec <b>A1</b> toute seule (grise). Le promeneur (le pion) part de <b>B1</b>. Son chemin est le fil rose, écrit aussi dans la pile. Appuie sur <b>Étape ▶</b> (ou <b>⏵ Tout seul</b>).',
    fin: () => 'Tous les chemins sont entrés dans le labyrinthe, chacun par une seule porte.',
  },
  jouer: {
    colonnes: 4, lignes: 4,
    geste(p, a, b) {
      if (p.lab.ouvert(a, b)) return { type: 'fermer', a, b };
      if (p.courante !== null && (a === p.courante || b === p.courante)) {
        const c = p.courante; const n = a === c ? b : a;
        if (p.visitees.has(n)) return { type: 'brancher', a: c, b: n };
        if (p.pile.includes(n)) return { type: 'effacer', a: c, b: n };
        return { type: 'pas', a: c, b: n };
      }
      return { type: 'casser', a, b };
    },
    bravo: 'Ton promeneur a effacé toutes ses boucles : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un promeneur cherche le labyrinthe',
      texte: `<p>Au début, le labyrinthe n'a qu'<b>une</b> case : la case de départ <b>A1</b>.</p>
        <ol class="etapes-algo">
          <li>Un promeneur part d'une case qui n'est pas encore dans le labyrinthe.</li>
          <li>Il se promène au hasard (<b>dé des directions</b>), <b>sans casser</b> de mur. On retient son chemin.</li>
          <li>S'il retombe sur son propre chemin, il a fait une boucle : on <b>l'efface</b>.</li>
          <li>Quand il touche le labyrinthe, on casse les murs le long de son chemin : tout le chemin entre dans le labyrinthe.</li>
          <li>Un nouveau promeneur part de la case suivante, jusqu'à ce que tout soit dans le labyrinthe.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>
        <p>C'est la méthode de <b>Wilson</b>, un mathématicien qui l'a inventée en 1996.</p>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(5, 5), decor()); },
      actions: {
        exemple(app) {
          const film = app.exemple(45, 5, 5);
          app.demo.titre('Les promeneurs');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, decor()), 120);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Effacer les boucles',
      texte: `<p>Le promeneur va au hasard : il lui arrive de <b>tourner en rond</b> et de retomber sur une case de son propre chemin.</p>
        <p>Si on gardait ce chemin, on casserait des murs tout autour d'une boucle… et le labyrinthe aurait une <b>boucle</b> !</p>
        <p>Alors on <b>efface la boucle</b> : le chemin revient à la case où il s'est recoupé, comme si le promeneur n'avait jamais fait ce tour.</p>
        <button class="montre" data-action="effacer">Montre-moi une boucle effacée</button>
        <div class="encadre">Le chemin est une <span class="mot" data-def="Une liste où l'on ne touche qu'au dessus : on pose en haut, on enlève en haut. Comme une pile d'assiettes.">pile</span> : un pas pose une case en haut ; effacer une boucle enlève toutes les cases au-dessus de la case retrouvée.</div>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(5, 5), decor()); },
      actions: {
        effacer(app) {
          const film = app.exemple(45, 5, 5);
          const k = avantEffacer(film);
          const avant = film.images[k - 1].plateau; const e = film.images[k].etape;
          const boucle = avant.pile.slice(avant.pile.indexOf(e.b) + 1);
          const cases = Object.fromEntries(boucle.map((x) => [x, 'erreur']));
          app.demo.titre('Le promeneur a tourné en rond…');
          app.demo.info('En rouge : la boucle');
          animerDemo(app, [avant, avant, film.images[k].plateau], (p, i) => {
            app.demo.montrer(p, { ...decor(), cases: i < 2 ? cases : {}, fleches: i === 1 ? [[e.a, e.b]] : [] });
            if (i === 2) { app.demo.titre('… on efface la boucle'); app.demo.info('Le chemin est revenu en arrière'); }
          }, 1400);
        },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, les promeneurs vont fabriquer un labyrinthe <b>4 × 4</b> (16 cases). Avant de regarder, fais une estimation :</p>
        <div data-hypothese="pas"></div>
        <div data-quand="hypothese-pas" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> (ou <b>⏵ Tout seul</b>) et lis la bulle.</p>
        <ul>
          <li>Cases <b>grises</b> : le labyrinthe.</li>
          <li>Le pion et le <b>fil rose</b> : le promeneur et son chemin (aussi écrit dans la pile).</li>
          <li>Cases <b>rouges</b> : une boucle qu'on efface.</li>
          <li>Murs <b>verts</b> : on branche le chemin sur le labyrinthe.</li>
        </ul>
        <p>Le premier promeneur met souvent longtemps : le labyrinthe est tout petit, difficile à trouver. Les suivants vont beaucoup plus vite ! <b>🎲 Un autre</b> refait tout avec un autre hasard.</p></div>`,
      entree(app) { cacherLongueur(app, true); },
      sortie(app) { cacherLongueur(app, false); },
      hypothese: (app) => ({
        id: 'pas',
        question: 'Combien de <b>pas</b> feront tous les promeneurs ensemble, sur la grille 4 × 4 ?',
        rappel: ['Chaque pas va vers une case voisine au hasard : case blanche, case de son chemin (la boucle s\'efface) ou case grise (on se branche).', 'Sur la même grille, la <a href="livre.html?l=labyrinthes/aldous-broder">promenade au hasard</a> fait souvent <b>plusieurs centaines</b> de pas.'],
        nombre: { min: 10, max: 10000, echelle: 'log', depart: 300, unite: 'pas', reperes: [{ v: 15, t: '15' }, { v: 50, t: '50' }, { v: 200, t: '200' }, { v: 1000, t: '1 000' }] },
        tolerance: 2,
        pourquoi: [
          { v: 'comme', t: 'Autant que la promenade au hasard : c\'est aussi une promenade', retour: 'Le premier promeneur cherche longtemps, mais ensuite le labyrinthe est grand et facile à trouver : c\'est bien plus rapide.' },
          { v: 'grandit', t: 'Plus le labyrinthe grandit, plus les promeneurs le trouvent vite', juste: true },
          { v: 'quinze', t: 'Un pas par case : 15', retour: 'Les promeneurs font aussi des pas qui seront effacés avec les boucles.' },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && ['pas', 'effacer', 'brancher'].includes(im.etape.type)),
        expliquer: () => 'Compte aussi les pas effacés avec les boucles : ils n\'ont rien laissé dans le labyrinthe.',
        reveler: () => cacherLongueur(app, false),
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Promène-toi dans une grille 4 × 4. Le labyrinthe commence en <b>A1</b>, le promeneur part de <b>B1</b>.</p>
        <ol class="etapes-algo">
          <li>Lance le <b>dé des directions</b>. Bord ? Relance.</li>
          <li>Touche le mur dans cette direction : le promeneur y va.
            <ul>
              <li>case blanche : un pas de plus sur le chemin ;</li>
              <li>case de son chemin : la boucle s'efface toute seule ;</li>
              <li>case grise : le chemin entre dans le labyrinthe, et un nouveau promeneur part.</li>
            </ul>
          </li>
        </ol>
        <p>Quand tout est gris : <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Un seul chemin pour entrer',
      texte: `<p>Regarde un chemin au moment où il touche le labyrinthe.</p>
        <ul>
          <li>Ses boucles ont été effacées : il ne passe <b>jamais deux fois</b> par la même case.</li>
          <li>Toutes ses cases sont <b>nouvelles</b>, sauf la toute dernière, qui est dans le labyrinthe : il le touche par <b>une seule porte</b>.</li>
        </ul>
        <p>Quand on casse les murs du chemin, chaque case nouvelle apporte exactement <b>un</b> passage, et aucun mur n'est cassé entre deux cases qui étaient déjà reliées. Le labyrinthe reste <b>d'un seul morceau</b> et <b>sans boucle</b>, avec <b>cases − 1</b> passages.</p>
        <div data-hypothese="sans-effacer"></div>
        <div data-quand="hypothese-sans-effacer" class="cache"><p><button class="montre" data-action="sansEffacer">Remontre-moi</button> Le trajet s'est recoupé : en cassant tous ses murs, on a fabriqué des <b>boucles</b> (en rouge). Effacer les boucles, c'est ce qui garde « une seule porte ».</p></div>`,
      entree(app) { app.demo.titre('Un labyrinthe de promeneurs'); app.demo.montrer(app.exemple(45, 5, 5).plateau, { visitees: false }); },
      hypothese: (app, livre) => variante({
        id: 'sans-effacer',
        question: 'Et si on n\'effaçait <b>pas</b> les boucles, et qu\'on cassait les murs de tout le trajet de chaque promeneur ?',
        reponse: 'boucle',
        pourquoi: [
          { v: 'recoupe', t: 'Le trajet repasse par ses propres cases', juste: true },
          { v: 'coupe', t: 'Une partie n\'aura aucune porte', retour: 'Chaque promeneur finit par se brancher sur le labyrinthe : rien ne reste coupé. Le problème, ce sont les passages en trop.' },
        ],
        expliquer: () => 'Le dessin montre le trajet du premier promeneur : ses boucles sont déjà là (les cases blanches attendent les promeneurs suivants).',
        reveler: () => jouer(app, livre, 'sansEffacer'),
      }),
      actions: {
        sansEffacer(app, livre) {
          // Variante cassée : un seul promeneur part de E5 et casse tous les murs qu'il traverse jusqu'à A1.
          let p; let a;
          for (let g = 1; g < 50; g++) {
            p = new Plateau(5, 5); const lab = p.lab; const h = hasardGraine(g);
            let c = 24; p.visitees.add(0);
            while (c !== 0) {
              const vs = lab.voisins(c); const v = vs[Math.floor(h() * vs.length)];
              lab.casser(c, v.c); c = v.c; p.visitees.add(c);
            }
            a = analyser(lab);
            if (a.nbBoucles >= 2 && a.nbBoucles <= 5) break;
          }
          app.demo.montrer(p, { visitees: true, cases: Object.fromEntries(a.casesBoucle.map((x) => [x, 'boucle'])) });
          app.demo.info(`Un trajet de E5 à A1 sans effacer : ${a.nbBoucles} boucles`);
          livre.signaler('sans');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le promeneur finit toujours par arriver',
      texte: `<p>Un promeneur au hasard pourrait-il ne <b>jamais</b> trouver le labyrinthe ? En théorie il pourrait tourner très longtemps, mais la probabilité qu'il ne le trouve jamais est de <b>0</b> : il finit toujours par arriver. Et chaque arrivée fait entrer au moins une case nouvelle. Quand il n'y a plus de case blanche, c'est fini.</p>
        <div class="encadre retiens">Les boucles effacées : chaque chemin entre par <b>une seule porte</b> (pas de boucle) + chaque promeneur finit par arriver (tout est relié) = labyrinthe <b>parfait</b>, à chaque fois.</div>
        <div class="encadre">Comme la <a href="livre.html?l=labyrinthes/aldous-broder">promenade au hasard</a>, cette méthode a un super pouvoir : <b>tous</b> les labyrinthes parfaits de la grille ont <b>exactement la même chance</b> de sortir. Mais elle est bien plus rapide : seul le premier promeneur cherche longtemps.</div>`,
      entree(app) { app.demo.titre('Un autre labyrinthe de promeneurs'); app.demo.montrer(app.exemple(117, 5, 5).plateau, { visitees: false }); },
    },
  ],
});
