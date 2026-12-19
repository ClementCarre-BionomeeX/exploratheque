// SPDX-License-Identifier: LGPL-3.0-or-later
// Chasse et tue (hunt-and-kill) : avancer au hasard, et quand on est coincé, chasser la première case libre qui touche le territoire.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { proie } from '../boite/methodes/chasse-et-tue.js';
import { nomCase } from '../boite/modele.js';
import { compterImages } from '../boite/hypotheses.js';

/** Le moment de la première chasse (labyrinthe 6 × 6 de la graine 4) : le plateau juste avant, et la case trouvée */
function premiereChasse(app) {
  const film = app.exemple(4, 6, 6);
  const k = film.images.findIndex((im) => im.etape && im.etape.type === 'chasser');
  const avant = film.images[Math.max(0, k - 1)].plateau;
  return { avant, q: proie(avant) };
}

/** Les cases que la chasse pourrait viser : pas visitées et qui touchent le territoire (rangées par nom, pas par ordre de lecture) */
function candidates(p) {
  const c = [];
  for (let i = 0; i < p.lab.n; i++) if (!p.visitees.has(i) && p.lab.voisins(i).some((v) => p.visitees.has(v.c))) c.push(nomCase(p.lab, i));
  return c.sort();
}

const decor = () => ({ visitees: true, pion: true });

export default livreMethode({
  titre: 'Chasse et tue',
  sousTitre: 'avancer, et quand on est coincé, partir à la chasse',
  methode,
  etabli: { des: [{ de: 'direction' }], compteur: true },
  decor,
  regarder: {
    colonnes: 5, lignes: 4, graine: 8,
    intro: 'On part de <b>A1</b>, marquée « visitée ». Appuie sur <b>Étape ▶</b>. Les cases <b>orange</b> sont celles que la chasse a trouvées.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste(p, a, b) {
      if (p.lab.ouvert(a, b)) return { type: 'fermer', a, b };
      if (p.courante !== null && (a === p.courante || b === p.courante)) {
        const vers = a === p.courante ? b : a;
        if (!p.visitees.has(vers)) return { type: 'avancer', a: p.courante, b: vers };
      }
      const va = p.visitees.has(a); const vb = p.visitees.has(b);
      if (va !== vb) return { type: 'chasser', a: va ? a : b, b: va ? b : a };
      return { type: 'casser', a, b };
    },
    bravo: 'Tu as chassé toutes les cases : ton labyrinthe est parfait.',
  },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Avancer… puis chasser',
      texte: `<p>Chasse et tue commence comme le <a href="livre.html?l=labyrinthes/backtracker">fil d'Ariane</a> :</p>
        <ol class="etapes-algo">
          <li>On part d'une case, on la marque.</li>
          <li>On avance au hasard vers un voisin <b>pas encore visité</b> (dé des directions), en cassant le mur.</li>
          <li>Quand on est <b>coincé</b> (plus de voisin libre), on ne recule pas : on part à la <b>chasse</b> !</li>
        </ol>
        <p>Pas de pile, pas de fil à retenir : c'est son avantage.</p>
        <button class="montre" data-action="exemple">Montre-moi</button>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), {}); },
      actions: {
        exemple(app) {
          const film = app.exemple(4, 6, 6);
          app.demo.titre('Avancer, chasser, avancer…');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { visitees: true, ...(im.etape && im.etape.montrer) }), 130);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La chasse',
      texte: `<p>Pour chasser, on lit la grille comme un livre : ligne par ligne, de gauche à droite. On cherche la <b>première</b> case qui :</p>
        <ul>
          <li>n'est <b>pas encore visitée</b> ;</li>
          <li>et <b>touche</b> au moins une case visitée.</li>
        </ul>
        <p>On casse le mur entre elle et une case visitée qu'elle touche (s'il y en a plusieurs, le dé choisit). Puis on repart en avant depuis cette case.</p>
        <p>À droite, le pion est <b>coincé</b> : plus aucun voisin libre. Les cases grises sont le territoire.</p>
        <div data-hypothese="chasse"></div>
        <div data-quand="hypothese-chasse" class="cache"><p>En lisant ligne par ligne, la chasse s'arrête sur la <b>première</b> case blanche qui touche une case grise. <button class="montre" data-action="proie">Remontre-moi la chasse</button></p></div>
        <p>Quand la chasse ne trouve plus aucune case, c'est fini.</p>`,
      entree(app) { const { avant } = premiereChasse(app); app.demo.titre('Coincé ! Où va chasser le pion ?'); app.demo.montrer(avant, { visitees: true }); },
      hypothese: (app, livre) => {
        const { avant, q } = premiereChasse(app);
        return {
          id: 'chasse',
          question: 'Quelle case la chasse va-t-elle trouver ?',
          rappel: ['On lit la grille comme un livre : ligne 1 de A à F, puis ligne 2…', 'On cherche la <b>première</b> case pas visitée (blanche) qui <b>touche</b> une case visitée (grise).'],
          choix: candidates(avant).map((n) => ({ v: n, t: n })),
          pourquoi: [
            { v: 'lecture', t: 'C\'est la première, en lisant ligne par ligne', juste: true },
            { v: 'proche', t: 'C\'est la plus proche du pion', retour: 'La chasse ne regarde pas où est le pion : elle lit la grille depuis le haut, ligne par ligne.' },
            { v: 'hasard', t: 'Le dé la choisit', retour: 'Le dé ne sert qu\'à choisir le <b>mur</b> à casser, si la case touche plusieurs cases grises. La case, elle, est la première en lisant.' },
          ],
          reponse: nomCase(avant.lab, q.c),
          motResultat: 'La chasse trouve',
          reveler: () => livre.pages[livre.page].actions.proie(app),
        };
      },
      actions: {
        proie(app) {
          const { avant, q } = premiereChasse(app);
          const cases = {};
          if (q) { cases[q.c] = 'attention'; for (const v of q.vus) cases[v.c] = 'choix'; }
          app.demo.titre('Coincé ! La chasse commence');
          app.demo.montrer(avant, { visitees: true, cases });
          app.demo.info('Orange : la case trouvée · bleu : ses voisines visitées');
        },
      },
    },
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va suivre la méthode sur une grille <b>5 × 4</b>. Une question avant de regarder :</p>
        <div data-hypothese="reculs"></div>
        <div data-quand="hypothese-reculs" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Pointillés bleus : les choix possibles pour le dé.</li>
          <li>Case orange : la case trouvée par la chasse.</li>
        </ul></div>`,
      hypothese: () => ({
        id: 'reculs',
        question: 'Le <a href="livre.html?l=labyrinthes/backtracker">fil d\'Ariane</a> reculait une fois par case. Et ici, combien de fois le pion <b>reculera</b>-t-il d\'une case ?',
        rappel: ['Coincé, le fil d\'Ariane recule case par case en suivant sa pile.', 'Chasse et tue n\'a <b>pas de pile</b> : coincé, il part à la chasse.'],
        nombre: { min: 0, max: 30, pas: 1, depart: 10, unite: 'reculs' },
        tolerance: 0,
        pourquoi: [
          { v: 'pareil', t: 'Comme le fil d\'Ariane : une fois par case', retour: 'Le fil d\'Ariane recule grâce à sa pile. Chasse et tue n\'en a pas : il ne sait pas d\'où il vient !' },
          { v: 'chasse', t: 'Au lieu de reculer, il saute directement sur la case chassée', juste: true },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'reculer'),
        expliquer: () => 'Zéro recul : quand il est coincé, le pion repart directement de la case trouvée par la chasse.',
        finFilm: false,
      }),
    },
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fabrique un labyrinthe 5 × 5 avec Chasse et tue. Tu pars de <b>A1</b>.</p>
        <ol class="etapes-algo">
          <li>Voisins pas visités autour du pion ? S'il y en a plusieurs, lance le dé (relance si ce n'est pas un choix). Touche le mur pour avancer.</li>
          <li>Coincé ? Cherche la première case blanche (en lisant la grille) qui touche une case grise. Touche le mur entre elles (le dé choisit si elle touche plusieurs cases grises).</li>
        </ol>
        <p>Quand tout est gris : <b>✔ J'ai terminé</b>.</p>`,
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Toujours une seule porte',
      texte: `<p>Regarde les deux sortes de murs que l'on casse :</p>
        <ul>
          <li>en <b>avançant</b> : de la case courante (visitée) vers une case <b>pas visitée</b> ;</li>
          <li>en <b>chassant</b> : d'une case visitée vers une case <b>pas visitée</b>.</li>
        </ul>
        <p>Dans les deux cas, une case nouvelle entre dans le territoire par <b>une seule porte</b>. Jamais de mur cassé entre deux cases visitées : <b>pas de boucle</b>, et <b>cases − 1</b> passages.</p>
        <div class="encadre retiens">C'est la même garantie que le fil d'Ariane et la promenade au hasard : <b>une seule porte par case nouvelle</b>.</div>`,
      entree(app) { app.demo.titre('Un labyrinthe chasse et tue'); app.demo.montrer(app.exemple(4, 6, 6).plateau, { visitees: false, pion: false }); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'La chasse n\'oublie personne',
      texte: `<p>La chasse s'arrête quand elle ne trouve <b>aucune</b> case pas visitée qui touche le territoire. Est-ce que ça veut dire que tout est visité ?</p>
        <p>Oui ! Imagine qu'il reste une case blanche. La grille est d'un seul morceau : en marchant d'une case grise vers elle, on passerait forcément d'une case grise à une case blanche juste à côté. Cette case blanche-là touche le territoire : la chasse l'aurait trouvée.</p>
        <div class="encadre retiens">Une seule porte par case nouvelle + la chasse finit par tout trouver = labyrinthe <b>parfait</b>, à chaque fois.</div>
        <div class="encadre defi">Pourquoi faut-il que la case chassée <b>touche</b> le territoire ? Relis le défi du <a href="livre.html?l=labyrinthes/backtracker#p6">fil d'Ariane</a> : sauter n'importe où sans porte coupe le labyrinthe en morceaux.</div>`,
      entree(app) { app.demo.titre('Un labyrinthe chasse et tue'); app.demo.montrer(app.exemple(7, 6, 6).plateau, { visitees: false, pion: false }); },
    },
  ],
});
