// SPDX-License-Identifier: LGPL-3.0-or-later
// La division : on part d'une salle vide et on AJOUTE des murs, chacun avec une seule porte.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { salleCourante, murPar, facesPosition, facesPorte } from '../boite/methodes/division.js';
import { analyser } from '../boite/modele.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);

const decor = (x) => {
  const p = (x && x.plateau) || x;
  const d = { pion: false, visitees: false };
  if (!p || !p.etat) return d;
  if (p.etat.porte) d.murs = p.etat.porte.map(([a, b]) => ({ a, b, ton: 'attention' }));
  else {
    const s = salleCourante(p);
    if (s) d.zones = [s];
  }
  return d;
};

/** Le film de la division, sans les lancers de dés */
const gestes = (film) => film.images.filter((im) => !im.etape || im.etape.type !== 'de');

export default livreMethode({
  titre: 'La division',
  sousTitre: 'une salle vide, des murs, et une seule porte dans chaque mur',
  methode,
  etabli: {
    des: [
      { de: 'piece' },
      { de: 'nombre', cle: 'position', titre: 'Dé de la position', faces: (p) => (p ? facesPosition(p) : 0) },
      { de: 'nombre', cle: 'porte', titre: 'Dé de la porte', faces: (p) => (p ? facesPorte(p) : 0) },
    ],
    compteur: true,
  },
  decor,
  demo: { compteur: true },
  regarder: {
    colonnes: 4, lignes: 4, graine: 4,
    intro: 'Au départ, <b>aucun mur</b> à l\'intérieur : une grande salle vide de 4 × 4 (en bleu : la salle qu\'on va couper). Le compteur dit 24 passages : beaucoup trop ! Appuie sur <b>Étape ▶</b>.',
    fin: () => 'Chaque mur a reçu exactement une porte.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste(p, a, b) {
      if (!p.lab.ouvert(a, b)) return { type: 'casser', a, b };
      const mur = p.etat.porte ? null : murPar(p.lab, salleCourante(p), a, b);
      if (mur) return { type: 'poser', a: mur.morceaux[0][0], b: mur.morceaux[0][1] };
      return { type: 'fermer', a, b };
    },
    bravo: 'Chacun de tes murs a une seule porte : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'À l\'envers : on ajoute des murs',
      texte: `<p>Toutes les autres méthodes partent d'une grille pleine de murs et en <b>cassent</b>. Celle-ci fait le contraire : elle part d'une grande <b>salle vide</b>, sans aucun mur à l'intérieur, et elle <b>pose</b> des murs.</p>
        <ol class="etapes-algo">
          <li>On pose un mur tout droit, d'un bord à l'autre de la salle : elle est coupée en deux.</li>
          <li>On ouvre <b>une seule porte</b> dans ce mur (on casse un de ses morceaux).</li>
          <li>On recommence dans chacune des deux moitiés…</li>
          <li>… jusqu'à ce que toutes les salles ne fassent plus qu'<b>une case</b> de large ou de haut : ce sont des couloirs.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>`,
      entree(app) { app.demo.titre('Une salle vide'); app.demo.montrer(app.depart(6, 6), { pion: false }); },
      actions: {
        exemple(app) {
          const film = app.exemple(2, 6, 6);
          app.demo.titre('On coupe, on ouvre une porte, on recommence…');
          animerDemo(app, gestes(film), (im) => app.demo.montrer(im.plateau, decor(im)), 450);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Un mur, une porte',
      texte: `<p>Pour couper une salle, trois questions, et le hasard répond :</p>
        <ul>
          <li><b>Dans quel sens ?</b> En travers du côté le plus long (une salle large reçoit un mur debout │, une salle haute un mur couché ─). Salle carrée : la <b>pièce</b> décide, pile = couché, face = debout.</li>
          <li><b>Où ?</b> Le <b>dé de la position</b> choisit parmi les places possibles (1 = la plus en haut, ou la plus à gauche).</li>
          <li><b>Où est la porte ?</b> Le <b>dé de la porte</b> choisit un des morceaux du mur (1 = le plus à gauche, ou le plus en haut).</li>
        </ul>
        <button class="montre" data-action="premier">Montre-moi le premier mur</button>
        <p>Quand une salle est coupée, on s'occupe d'abord de la moitié <b>du haut</b> (ou de gauche), puis de l'autre. La salle à couper est toujours en bleu clair.</p>`,
      entree(app) { app.demo.titre('Une salle vide'); app.demo.montrer(app.depart(6, 6), decor(app.depart(6, 6))); },
      actions: {
        premier(app) {
          const im = gestes(app.exemple(2, 6, 6)).slice(0, 3);
          app.demo.titre('Une salle vide');
          animerDemo(app, im, (x, i) => {
            app.demo.montrer(x.plateau, decor(x));
            app.demo.titre(['Une salle vide', 'Un mur d\'un bord à l\'autre', 'Une seule porte : deux salles'][i]);
          }, 1300);
        },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va diviser une salle vide de <b>4 × 4</b>. Avant de regarder, une question :</p>
        <div data-hypothese="portes"></div>
        <div data-quand="hypothese-portes" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>En bleu : la salle qu'on coupe maintenant.</li>
          <li>Mur <b>vert</b> : le mur qu'on vient de poser, ou la porte qu'on vient d'ouvrir.</li>
          <li>Mur <b>orange</b> : le mur qui attend sa porte.</li>
        </ul>
        <p>Regarde le <b>compteur magique</b> : il commence bien trop haut et descend… pile jusqu'à cases − 1. Avec <b>🎲 Un autre</b>, le nombre de murs change parfois : et celui des portes ?</p></div>`,
      hypothese: () => ({
        id: 'portes',
        question: 'À la fin, combien de <b>portes</b> aura-t-on ouvertes, comparé au nombre de <b>murs</b> posés ?',
        rappel: ['On pose un mur d\'un bord à l\'autre de la salle, puis on ouvre <b>une seule porte</b> dedans.', 'On recommence dans chaque moitié, jusqu\'aux couloirs.'],
        choix: [{ v: 'moins', t: 'Moins de portes que de murs', icone: '⬇️' }, { v: 'autant', t: 'Autant de portes que de murs', icone: '🟰' }, { v: 'plus', t: 'Plus de portes que de murs', icone: '⬆️' }],
        pourquoi: [
          { v: 'une', t: 'Chaque mur reçoit exactement une porte', juste: true },
          { v: 'longs', t: 'Les longs murs ont besoin de plusieurs portes', retour: 'Même un très long mur n\'a qu\'<b>une</b> porte : deux portes feraient une boucle (tu le verras à la page « Deux moitiés, une seule porte »).' },
        ],
        reponse: (pari, images) => {
          const murs = compterImages(images, (im) => im.etape && im.etape.type === 'poser');
          const portes = compterImages(images, (im) => im.etape && im.etape.type === 'casser');
          return portes < murs ? 'moins' : portes === murs ? 'autant' : 'plus';
        },
        expliquer: () => 'Une porte par mur, ni plus ni moins : c\'est la règle qui rend la division parfaite.',
        motResultat: 'Dans ce film',
        finFilm: true,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Divise une salle vide de 5 × 5. La salle à couper est en bleu.</p>
        <ol class="etapes-algo">
          <li>Salle carrée ? Lance d'abord la <b>pièce</b> (pile = couché ─, face = debout │). Sinon, le mur va en travers du côté long.</li>
          <li>Lance le <b>dé de la position</b> (1 = la place la plus en haut, ou la plus à gauche), puis touche un morceau de cet endroit : tout le mur se pose.</li>
          <li>Lance le <b>dé de la porte</b> (1 = le morceau le plus à gauche, ou le plus en haut) et touche ce morceau : la porte s'ouvre.</li>
        </ol>
        <p>Quand il n'y a plus de salle en bleu : <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Deux moitiés, une seule porte',
      texte: `<p>Pense à une salle qu'on vient de couper. Imagine que chaque moitié devienne, à la fin, un labyrinthe parfait. Alors la salle entière est parfaite aussi :</p>
        <ul>
          <li><b>Tout est relié</b> : dans chaque moitié on va partout, et on passe d'une moitié à l'autre par la porte.</li>
          <li><b>Pas de boucle</b> : une boucle qui passerait dans les deux moitiés devrait traverser le mur <b>deux fois</b>, à l'aller et au retour. Mais il n'y a qu'<b>une</b> porte !</li>
        </ul>
        <p>Et chaque moitié est parfaite pour la même raison, jusqu'aux couloirs d'une case de large, qui sont parfaits tout seuls (un couloir tout droit, pas de boucle possible). De proche en proche, tout le labyrinthe est parfait.</p>
        <div class="encadre defi">Invente des variantes : et si on oubliait la porte ? Et si on en ouvrait deux ?</div>
        <div data-hypothese="sans-porte"></div>
        <div data-quand="hypothese-sans-porte" class="cache"><p><b>Sans porte</b> : un morceau est coupé du reste (en violet). <button class="montre" data-action="sansPorte">Remontre-moi</button></p></div>
        <div data-hypothese="deux-portes"></div>
        <div data-quand="hypothese-deux-portes" class="cache"><p><b>Deux portes</b> : une boucle (en rouge) qui passe par une porte et revient par l'autre. <button class="montre" data-action="deuxPortes">Remontre-moi</button></p></div>`,
      hypothese: (app, livre) => [
        variante({ id: 'sans-porte', question: 'Et si on oubliait la porte du <b>premier</b> mur ?', reponse: 'coupe', reveler: () => jouer(app, livre, 'sansPorte') }),
        variante({ id: 'deux-portes', question: 'Et si on ouvrait <b>deux</b> portes dans le premier mur ?', reponse: 'boucle', reveler: () => jouer(app, livre, 'deuxPortes') }),
      ],
      entree(app) { app.demo.titre('Une division finie'); app.demo.montrer(app.exemple(2, 6, 6).plateau, { pion: false }); },
      actions: {
        sansPorte(app, livre) {
          // Variante cassée : le premier mur n'a pas de porte.
          const film = app.exemple(2, 6, 6);
          const k = film.images.findIndex((im) => im.etape && im.etape.type === 'casser');
          const e = film.images[k].etape;
          const p = film.plateau.copie(); p.lab.fermer(e.a, e.b);
          const a = analyser(p.lab, 0);
          const loin = a.nonAtteintes.length > p.n / 2 ? Array.from({ length: p.n }, (_, c) => c).filter((c) => !a.nonAtteintes.includes(c)) : a.nonAtteintes;
          app.demo.montrer(p, { pion: false, cases: Object.fromEntries(loin.map((x) => [x, 'loin'])), murs: [{ a: e.a, b: e.b, ton: 'erreur' }] });
          app.demo.info('Le premier mur, sans porte');
          livre.signaler('sans');
        },
        deuxPortes(app, livre) {
          // Variante cassée : le premier mur reçoit une deuxième porte.
          const film = app.exemple(2, 6, 6);
          const k = film.images.findIndex((im) => im.etape && im.etape.type === 'poser');
          const morceaux = film.images[k].plateau.etat.porte;
          const porte = film.images[k + 2].etape;
          // la deuxième porte : le morceau le plus loin de la vraie porte
          const j = morceaux.findIndex(([u, v]) => (u === porte.a && v === porte.b) || (u === porte.b && v === porte.a));
          const autre = morceaux[j < morceaux.length / 2 ? morceaux.length - 1 : 0];
          const p = film.plateau.copie(); p.lab.casser(autre[0], autre[1]);
          const a = analyser(p.lab);
          app.demo.montrer(p, { pion: false, cases: Object.fromEntries(a.casesBoucle.map((x) => [x, 'boucle'])), murs: [{ a: autre[0], b: autre[1], ton: 'erreur' }] });
          app.demo.info('Le premier mur, avec deux portes');
          livre.signaler('deux');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le compteur descend pile au bon endroit',
      texte: `<p>Au départ, la salle vide de 6 × 6 a <b>60</b> passages, alors qu'un labyrinthe parfait de 36 cases en a <b>35</b>. Beaucoup trop : plein de boucles.</p>
        <p>Chaque mur posé <b>ferme</b> tous les passages qu'il traverse, et sa porte en <b>rouvre un seul</b>. Le compteur descend, mur après mur…</p>
        <div data-hypothese="arret"></div>
        <div data-quand="hypothese-arret" class="cache"><p><button class="montre" data-action="compteur">Remontre-moi le compteur</button> … il s'arrête <b>pile</b> sur 35, à chaque fois, quel que soit le hasard. Normal : le labyrinthe est parfait, et tout labyrinthe parfait a exactement <b>cases − 1</b> passages.</p></div>
        <div class="encadre retiens">Une seule porte par mur : les deux moitiés restent reliées par <b>un seul chemin</b>. Labyrinthe <b>parfait</b>, à chaque fois.</div>
        <div class="encadre">Les labyrinthes de la division se reconnaissent : de <b>longs murs tout droits</b>, comme des pièces dans une maison. On peut même s'arrêter avant la fin et garder de grandes salles : ça fait un donjon !</div>`,
      entree(app) { app.demo.titre('Une salle vide'); app.demo.montrer(app.depart(6, 6), decor(app.depart(6, 6))); },
      hypothese: (app, livre) => ({
        id: 'arret',
        question: 'La salle vide de 6 × 6 part de 60 passages. Sur quel nombre le compteur s\'arrêtera-t-il ?',
        rappel: ['Chaque mur posé ferme tous les passages qu\'il traverse ; sa porte en rouvre un seul.', 'À la fin, le labyrinthe est parfait.'],
        nombre: { min: 0, max: 60, pas: 1, depart: 60, unite: 'passages' },
        tolerance: 0,
        pourquoi: [
          { v: 'parfait', t: 'Un labyrinthe parfait de 36 cases a 35 passages', juste: true },
          { v: 'hasard', t: 'Ça dépend d\'où tombent les murs', retour: 'Le hasard change la forme des murs, pas le nombre de passages à la fin : tout labyrinthe parfait de 36 cases en a 35.' },
        ],
        reponse: 35,
        reveler: () => new Promise((ok) => { jouer(app, livre, 'compteur'); setTimeout(ok, 600); }),
      }),
      actions: {
        compteur(app, livre) {
          const film = app.exemple(7, 6, 6);
          app.demo.titre('Le compteur descend…');
          animerDemo(app, gestes(film), (im) => app.demo.montrer(im.plateau, decor(im)), 350);
          livre.signaler('compteur');
        },
      },
    },
  ],
});
