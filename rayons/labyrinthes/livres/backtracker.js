// SPDX-License-Identifier: LGPL-3.0-or-later
// Le fil d'Ariane (backtracker) : avancer au hasard vers une case pas encore visitée, reculer quand on est coincé.
import { vignette } from '../../../commun/vignette.js';
import { VIGNETTES } from '../vignettes.js';
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/backtracker.js';
import { analyser, nomCase } from '../boite/modele.js';
import { creerPile } from '../boite/listes.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);

const decor = () => ({ visitees: true, pion: true, fil: true });

/** Numérote les cases dans l'ordre où le film les visite */
function ordreDeVisite(film) {
  const p = film.plateau.copie();
  let n = 1; p.numeros[0] = n++;
  for (const im of film.images) if (im.etape && im.etape.type === 'avancer') p.numeros[im.etape.b] = n++;
  return p;
}

export default livreMethode({
  titre: 'Le fil d\'Ariane',
  sousTitre: 'avancer au hasard, reculer quand on est coincé',
  methode,
  etabli: {
    des: [{ de: 'direction' }],
    pile: { titre: 'La pile (le fil)' },
    compteur: true,
  },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 5,
    intro: 'On part de <b>A1</b>, en haut à gauche. Elle est marquée « visitée » (grise) et posée sur la pile. Le fil rose suit la pile. Appuie sur <b>Étape ▶</b>.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste(p, a, b) {
      if (p.courante !== null && (a === p.courante || b === p.courante)) {
        const vers = a === p.courante ? b : a;
        // re-toucher le mur qu'on vient de casser : on défait (le journal l'oublie)
        if (p.lab.ouvert(a, b)) return { type: 'fermer', a, b };
        return { type: 'avancer', a: p.courante, b: vers };
      }
      return { type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b };
    },
    boutons: [{ texte: '↩ Reculer', classe: 'reculer', action: (p) => (p.courante === null ? null : { type: 'reculer' }) }],
    bravo: 'Tu as tenu le fil jusqu\'au bout : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Le fil d\'Ariane',
      texte: `${vignette(VIGNETTES.minotaure)}<p>Dans la légende, Thésée entre dans le labyrinthe du Minotaure en déroulant le fil que lui a donné Ariane. Pour ressortir, il n'a qu'à le suivre à l'envers.</p>
        <p>Pour <b>fabriquer</b> un labyrinthe, on fait pareil :</p>
        <ol class="etapes-algo">
          <li>On part d'une case, on la marque « visitée ».</li>
          <li>Parmi ses voisins <b>pas encore visités</b>, on en choisit un au hasard. On casse le mur entre les deux, on y va, on la marque, et on déroule le fil.</li>
          <li>Si tous les voisins sont déjà visités (cul-de-sac), on <b>recule</b> le long du fil jusqu'à une case qui a encore un voisin libre.</li>
          <li>Quand le fil est entièrement rembobiné jusqu'au départ, c'est fini.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), { fil: true }); },
      actions: {
        exemple(app) {
          const film = app.exemple(4, 6, 6);
          app.demo.titre('Le fil se déroule… et se rembobine');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { fil: true }), 110);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Le fil, c\'est une pile',
      texte: `<p>Dans l'ordinateur, le fil s'appelle une <span class="mot" data-def="Une liste où l'on ne touche qu'au dessus : on pose en haut, on enlève en haut. Comme une pile d'assiettes.">pile</span>.</p>
        <ul>
          <li>Quand on <b>avance</b> sur une nouvelle case, on la <b>pose en haut</b> de la pile.</li>
          <li>Quand on <b>recule</b>, on <b>enlève</b> la case du haut : la case courante redevient celle d'en dessous.</li>
        </ul>
        <button class="montre" data-action="pile">Montre-moi la pile à un moment</button>
        <p>Le panneau « La pile » écrit les cases, la plus récente en haut. Le fil rose relie ces mêmes cases sur la grille.</p>
        <div class="encadre">Pour choisir un voisin au hasard, on lance le <b>dé des directions</b> (nord, est, sud, ouest). S'il tombe sur un bord ou sur une case déjà visitée, on relance.</div>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), { fil: true }); },
      actions: {
        pile(app) {
          const film = app.exemple(4, 6, 6);
          const im = film.images.filter((x) => x.etape && x.etape.type === 'reculer')[2] || film.images[film.images.length - 1];
          app.vue('demo');
          app.demo.titre('Au milieu de la fabrication');
          app.demo.montrer(im.plateau, { fil: true });
          if (!app.pileDemo) {
            app.pileDemo = creerPile({ titre: 'La pile', nom: (c) => nomCase(im.plateau.lab, c) });
            app.demo.cote.append(app.pileDemo.el);
          }
          app.pileDemo.montrer(im.plateau.pile);
        },
      },
      sortie(app) { if (app.pileDemo) { app.pileDemo.el.remove(); app.pileDemo = null; } },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va tenir le fil sur une grille <b>4 × 4</b> (16 cases). Avant de regarder, une question :</p>
        <div data-hypothese="reculs"></div>
        <div data-quand="hypothese-reculs" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Les cases <b>en pointillés bleus</b> : les voisins pas encore visités, entre lesquels le dé choisit.</li>
          <li>Le <b>fil rose</b> et le panneau « La pile » : le chemin pour revenir en arrière.</li>
          <li>Une case <b>orange</b> : un cul-de-sac, on recule.</li>
        </ul>
        <p>Remarque : quand tout est visité, on recule quand même jusqu'au départ. C'est comme ça qu'on est <b>sûr</b> de n'avoir oublié personne. Essaie <b>🎲 Un autre</b> : le nombre de reculs change-t-il ?</p></div>`,
      hypothese: () => ({
        id: 'reculs',
        question: 'Du début à la fin (pile vide), combien de fois le pion <b>reculera</b>-t-il ?',
        rappel: ['Chaque case visitée est posée <b>une fois</b> sur la pile.', 'Reculer, c\'est enlever la case du dessus de la pile. À la fin, la pile est vide.'],
        nombre: { min: 0, max: 40, pas: 1, depart: 5, unite: 'reculs' },
        tolerance: 0,
        pourquoi: [
          { v: 'culs', t: 'Une fois par cul-de-sac', retour: 'Un cul-de-sac fait reculer… mais on recule souvent plusieurs fois de suite, et encore à la fin jusqu\'au départ.' },
          { v: 'pile', t: 'Chaque case entre une fois dans la pile et en sort une fois', juste: true },
          { v: 'hasard', t: 'Ça dépend du hasard', retour: 'Le hasard change <b>quand</b> on recule, pas combien de fois : chaque case sort de la pile exactement une fois.' },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'reculer'),
        expliquer: () => '16 cases posées sur la pile, 16 cases enlevées : 16 reculs, quel que soit le hasard.',
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fabrique un labyrinthe 5 × 5 avec le fil d'Ariane. Tu pars de <b>A1</b>.</p>
        <ol class="etapes-algo">
          <li>Regarde les voisins <b>pas encore visités</b> (pas gris) du pion.</li>
          <li>S'il y en a plusieurs : lance le <b>dé des directions</b>. Bord ou case grise ? Relance.</li>
          <li>Touche le mur dans la direction du dé : tu avances, la case se marque et va sur la pile.</li>
          <li>S'il n'y en a qu'un, pas besoin de dé : vas-y.</li>
          <li>S'il n'y en a aucun : touche <b>↩ Reculer</b>.</li>
        </ol>
        <p>Quand toutes les cases sont grises, tu peux t'arrêter (ou reculer jusqu'au bout). Puis <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le territoire grandit par une seule porte',
      texte: `<p>Appelons <b>territoire</b> l'ensemble des cases visitées (grises). Au départ : une seule case.</p>
        <p>Chaque fois qu'on avance, on casse un mur vers une case <b>pas encore visitée</b>. Cette case entre dans le territoire par <b>une seule porte</b> : le mur qu'on vient de casser.</p>
        <ul>
          <li>On ne casse <b>jamais</b> un mur entre deux cases déjà visitées. Or une boucle aurait besoin d'un tel mur. Donc <b>pas de boucle</b>.</li>
          <li>Chaque nouvelle case apporte <b>exactement un</b> passage. La première case n'en apporte pas. Donc à la fin : <b>cases − 1</b> passages.</li>
        </ul>
        <button class="montre" data-action="ordre">Montre-moi l'ordre d'arrivée des cases</button>
        <div class="encadre retiens">Une nouvelle case entre toujours par une seule porte, jamais de mur cassé entre deux cases du territoire : c'est la première moitié de la garantie.</div>`,
      entree(app) { app.demo.titre('Un fil d\'Ariane fini'); app.demo.montrer(app.exemple(4, 6, 6).plateau, { visitees: false }); },
      actions: {
        ordre(app) { app.demo.montrer(ordreDeVisite(app.exemple(4, 6, 6)), { visitees: false }); app.demo.info('1 = la case de départ'); },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Personne n\'est oublié',
      texte: `<p>Reste à être sûr que <b>toutes</b> les cases sont visitées à la fin. Pourquoi ?</p>
        <p>On n'enlève une case de la pile que si elle n'a <b>plus aucun voisin libre</b>. À la fin, la pile est vide : toutes les cases visitées ont été enlevées, donc aucune n'a de voisin libre.</p>
        <p>Imagine qu'une case soit oubliée. La grille est d'un seul morceau : en marchant de la case de départ vers la case oubliée, on passerait forcément d'une case visitée à une case pas visitée, juste à côté. Mais alors cette case visitée avait un voisin libre : impossible !</p>
        <div class="encadre retiens">Pas de boucle (page d'avant) + tout est visité, donc relié = <b>labyrinthe parfait</b>, à chaque fois.</div>
        <div data-hypothese="saut"></div>
        <div data-quand="hypothese-saut" class="cache"><p><button class="montre" data-action="saut">Remontre-moi</button> Si on saute vers une case pas visitée sans casser de mur, elle n'a <b>aucune porte</b> vers le territoire : elle reste coupée (en violet). La règle « une seule porte » est cassée ! Pour réparer, il faut sauter vers une case libre <b>à côté du territoire</b> et casser un mur vers lui : c'est la méthode <b>Chasse et tue</b>.</p></div>`,
      entree(app) { app.demo.titre('Un fil d\'Ariane fini'); app.demo.montrer(app.exemple(4, 6, 6).plateau, { visitees: false }); },
      hypothese: (app, livre) => variante({
        id: 'saut',
        question: 'Invente ta variante : et si, coincé, on <b>sautait</b> vers une case pas visitée <b>au hasard</b> (sans casser de mur) au lieu de reculer ?',
        reponse: 'coupe',
        pourquoi: [
          { v: 'sans-porte', t: 'La case où l\'on saute n\'a aucune porte vers le territoire', juste: true },
          { v: 'pas-visitee', t: 'On ne va que vers des cases pas visitées, donc pas de boucle', retour: 'C\'est vrai, pas de boucle ! Mais le saut se fait sans porte : le nouveau morceau est coupé du territoire.' },
        ],
        reveler: () => jouer(app, livre, 'saut'),
      }),
      actions: {
        saut(app, livre) {
          // Variante cassée : au premier cul-de-sac, on saute au hasard au lieu de reculer.
          const film = app.exemple(4, 6, 6);
          const k = film.images.findIndex((im) => im.etape && im.etape.type === 'reculer');
          const avant = film.images[k - 1].plateau.copie(); const lab = avant.lab;
          // on refait un petit fil d'Ariane à partir d'une case libre loin, sans la relier
          const libres = []; for (let c = 0; c < lab.n; c++) if (!avant.visitees.has(c)) libres.push(c);
          let c = libres[libres.length - 1]; avant.visitees.add(c);
          for (let pas = 0; pas < 6; pas++) {
            const v = lab.voisins(c).find((x) => !avant.visitees.has(x.c));
            if (!v) break; lab.casser(c, v.c); c = v.c; avant.visitees.add(c);
          }
          avant.courante = c; avant.pile = [];
          const a = analyser(lab, 0);
          const cases = {}; for (const x of a.nonAtteintes) if (avant.visitees.has(x)) cases[x] = 'loin';
          app.demo.montrer(avant, { cases });
          app.demo.info('Saut sans porte : un morceau coupé');
          livre.signaler('saut');
        },
      },
    },
  ],
});
