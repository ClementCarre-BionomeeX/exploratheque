// SPDX-License-Identifier: LGPL-3.0-or-later
// La tache qui pousse (Prim) : une tache d'encre qui grandit d'une case à la fois, toujours par une seule porte.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/prim.js';
import { analyser, nomCase } from '../boite/modele.js';
import { creerListe } from '../boite/listes.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);
/** Le compteur magique du film dit « cases − 1 » : caché tant que l'hypothèse n'est pas verrouillée */
const cacherCompteur = (app, oui) => { const c = app.film.etabli.compteur; if (c) c.el.classList.toggle('cache', oui); };

const decor = () => ({ visitees: true, pion: false });

/** Numérote les cases dans l'ordre où elles entrent dans la tache */
function ordre(film) {
  const p = film.plateau.copie();
  let n = 1; p.numeros[0] = n++;
  for (const im of film.images) if (im.etape && im.etape.type === 'pousser') p.numeros[im.etape.b] = n++;
  return p;
}

export default livreMethode({
  titre: 'La tache qui pousse',
  sousTitre: 'un territoire qui grandit par une seule porte à la fois',
  methode,
  etabli: {
    des: [
      { de: 'case', titre: 'Dé des cases', parmi: (p) => (p ? p.liste : []) },
      { de: 'direction' },
    ],
    liste: { titre: 'À visiter' },
    compteur: true,
  },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 6,
    intro: 'La tache commence en <b>A1</b> (grise). Ses voisins non visités, <b>B1</b> et <b>A2</b>, sont dans la liste « à visiter » (entourés d\'orange). Appuie sur <b>Étape ▶</b>.',
    fin: () => 'La liste est vide : la tache a recouvert toute la grille.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste(p, a, b) {
      if (p.lab.ouvert(a, b)) return { type: 'fermer', a, b };
      const va = p.visitees.has(a); const vb = p.visitees.has(b);
      if (va !== vb) {
        const dedans = va ? a : b; const dehors = va ? b : a;
        if (p.liste.includes(dehors)) return { type: 'pousser', a: dedans, b: dehors };
      }
      return { type: 'casser', a, b };
    },
    bravo: 'Ta tache a tout recouvert, une porte à la fois : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Une tache d\'encre',
      texte: `<p>Fais tomber une goutte d'encre sur un papier : la tache grandit, petit à petit, tout autour. Cette méthode fabrique un labyrinthe de la même façon.</p>
        <ol class="etapes-algo">
          <li>La tache commence sur une case de départ. On la marque « visitée ».</li>
          <li>On regarde toutes les cases qui <b>touchent</b> la tache sans en faire partie, et on en <b>prend une au hasard</b>.</li>
          <li>On casse <b>un seul</b> mur entre cette case et la tache : la case entre dans la tache.</li>
          <li>On recommence jusqu'à ce que la tache recouvre toute la grille.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>
        <p>Les mathématiciens l'appellent la méthode de <b>Prim</b>, du nom d'un savant qui l'a décrite en 1957.</p>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), { pion: false }); },
      actions: {
        exemple(app) {
          const film = app.exemple(4, 6, 6);
          app.demo.titre('La tache pousse…');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type === 'pousser'), (im) => app.demo.montrer(im.plateau, { pion: false }), 140);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La liste « à visiter »',
      texte: `<p>Pour ne pas chercher partout les cases qui touchent la tache, on les écrit dans une <span class="mot" data-def="Des noms écrits les uns après les autres. On peut en ajouter, en retirer, en prendre un au hasard.">liste</span> : la liste <b>« à visiter »</b>.</p>
        <ul>
          <li>Au départ, on y met les voisins de la case de départ.</li>
          <li>Quand une case entre dans la tache, on la <b>retire</b> de la liste…</li>
          <li>… et on y <b>ajoute</b> ses voisins non visités (ceux qui n'y sont pas déjà).</li>
        </ul>
        <button class="montre" data-action="liste">Montre-moi la liste à un moment</button>
        <div class="encadre">Pour prendre au hasard dans la liste, on lance le <b>dé des cases</b> : il a autant de faces que la liste a de cases. Si la case choisie touche la tache de plusieurs côtés, le <b>dé des directions</b> choisit par où elle entre.</div>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), { pion: false }); },
      actions: {
        liste(app) {
          const film = app.exemple(4, 6, 6);
          const im = film.images.filter((x) => x.etape && x.etape.type === 'pousser')[11];
          app.demo.titre('Au milieu de la fabrication');
          app.demo.montrer(im.plateau, { pion: false });
          app.demo.info('Entourées d\'orange : les cases de la liste');
          if (!app.listeDemo) {
            app.listeDemo = creerListe({ titre: 'À visiter', nom: (c) => nomCase(im.plateau.lab, c) });
            app.demo.cote.append(app.listeDemo.el);
          }
          app.listeDemo.montrer(im.plateau.liste);
        },
      },
      sortie(app) { if (app.listeDemo) { app.listeDemo.el.remove(); app.listeDemo = null; } },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, la tache va pousser dans une grille <b>4 × 4</b> (16 cases), en partant de <b>A1</b>. Avant de regarder, une question :</p>
        <div data-hypothese="poussees"></div>
        <div data-quand="hypothese-poussees" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Cases <b>grises</b> : la tache.</li>
          <li>Cases <b>entourées d'orange</b> : la liste « à visiter » (aussi écrite dans le panneau).</li>
          <li>Pointillés bleus : les choix possibles pour le dé.</li>
        </ul>
        <p>Remarque : la tache pousse un peu partout à la fois, pas en un long couloir comme le fil d'Ariane. Ses labyrinthes ont beaucoup de petits culs-de-sac.</p></div>`,
      entree(app) { cacherCompteur(app, true); },
      sortie(app) { cacherCompteur(app, false); },
      hypothese: (app) => ({
        id: 'poussees',
        question: 'Combien de fois la tache va-t-elle <b>pousser</b> avant que la liste « à visiter » soit vide ?',
        rappel: ['Au départ, la tache, c\'est une seule case : A1.', 'Chaque poussée fait entrer <b>une</b> case de la liste dans la tache, par une seule porte.', 'À la fin, la tache recouvre toute la grille.'],
        nombre: { min: 0, max: 40, pas: 1, depart: 30, unite: 'poussées' },
        tolerance: 0,
        pourquoi: [
          { v: 'seize', t: 'Une poussée par case', retour: 'Presque : A1 est dans la tache dès le départ, elle n\'a pas besoin de poussée.' },
          { v: 'quinze', t: '16 cases à la fin, 1 au départ : 15 cases à faire entrer', juste: true },
          { v: 'liste', t: 'Ça dépend de la longueur de la liste', retour: 'La liste grandit et rapetisse, mais chaque poussée ajoute exactement une case à la tache : le total est toujours le même.' },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'pousser'),
        expliquer: () => 'Une poussée = une case de plus et un passage de plus : 15 poussées, 15 passages, <b>cases − 1</b>.',
        reveler: () => cacherCompteur(app, false),
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fais pousser une tache dans une grille 5 × 5. Elle part de <b>A1</b>.</p>
        <ol class="etapes-algo">
          <li>Lance le <b>dé des cases</b> : il choisit une case de la liste « à visiter » (s'il n'en reste qu'une, pas besoin de dé).</li>
          <li>Si cette case touche la tache d'un seul côté, touche ce mur. Si elle la touche de plusieurs côtés, lance d'abord le <b>dé des directions</b> (relance si ce n'est pas un côté de la tache).</li>
          <li>La case devient grise, et ses voisins entrent tout seuls dans la liste.</li>
        </ol>
        <p>Quand la liste est vide : <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Une seule porte à chaque fois',
      texte: `<p>La tache, c'est un <b>territoire</b>. Au départ, une seule case, et aucun passage.</p>
        <p>À chaque tour, une case <b>pas encore visitée</b> entre dans le territoire par <b>une seule porte</b> : le mur qu'on casse entre elle et la tache.</p>
        <ul>
          <li>Elle est reliée à la tache par ce passage : la tache reste <b>d'un seul morceau</b>.</li>
          <li>On ne casse <b>jamais</b> un mur entre deux cases de la tache. Or une boucle aurait besoin d'un tel mur : <b>pas de boucle</b>.</li>
          <li>Chaque case, sauf la première, apporte un passage : <b>cases − 1</b>.</li>
        </ul>
        <button class="montre" data-action="ordre">Montre-moi l'ordre d'arrivée des cases</button>
        <div data-hypothese="deux-portes"></div>
        <div data-quand="hypothese-deux-portes" class="cache"><p><button class="montre" data-action="toutes">Remontre-moi</button> Une seule porte en trop suffit : voilà une <b>boucle</b> (cases en rouge) ! La case relie deux cases de la tache qui étaient <b>déjà</b> reliées par un chemin : maintenant il y en a deux. La règle « une seule porte » est cassée.</p></div>`,
      entree(app) { app.demo.titre('Une tache finie'); app.demo.montrer(app.exemple(4, 6, 6).plateau, { visitees: false, pion: false }); },
      hypothese: (app, livre) => variante({
        id: 'deux-portes',
        question: 'Et si, <b>une seule fois</b>, une case qui touche la tache de deux côtés entrait par <b>deux</b> portes ?',
        reponse: 'boucle',
        reveler: () => jouer(app, livre, 'toutes'),
      }),
      actions: {
        ordre(app) { app.demo.montrer(ordre(app.exemple(4, 6, 6)), { visitees: false, pion: false }); app.demo.info('1 = la case de départ'); },
        toutes(app, livre) {
          // Variante cassée : UNE SEULE FOIS, une case qui touche la tache de deux côtés entre par deux portes.
          const film = app.exemple(4, 6, 6);
          const k = film.images.findIndex((im, i) => i > 20 && im.etape && im.etape.type === 'pousser'
            && film.images[i - 1].plateau.lab.voisins(im.etape.b).filter((v) => film.images[i - 1].plateau.visitees.has(v.c)).length > 1);
          const e = film.images[k].etape; const avant = film.images[k - 1].plateau;
          const autre = avant.lab.voisins(e.b).find((v) => avant.visitees.has(v.c) && v.c !== e.a).c;
          const p = film.plateau.copie(); const lab = p.lab;
          lab.casser(e.b, autre);
          const a = analyser(lab);
          app.demo.montrer(p, { visitees: false, pion: false, cases: Object.fromEntries(a.casesBoucle.map((x) => [x, 'boucle'])), murs: [{ a: e.b, b: autre, ton: 'erreur' }] });
          app.demo.info(`${a.passages} passages au lieu de ${a.cible} : la porte en trop est en rouge`);
          livre.signaler('toutes');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'La tache recouvre tout',
      texte: `<p>On s'arrête quand la liste « à visiter » est vide. Est-ce que ça veut dire que <b>toutes</b> les cases sont dans la tache ?</p>
        <p>Oui ! La liste contient <b>toutes</b> les cases qui touchent la tache sans en faire partie (on ajoute les voisins de chaque nouvelle case). Imagine qu'il reste une case blanche. La grille est d'un seul morceau : en marchant de la tache vers elle, on passerait d'une case grise à une case blanche juste à côté. Cette case blanche touche la tache : elle serait dans la liste. Impossible si la liste est vide !</p>
        <div class="encadre retiens">Une seule porte par case nouvelle + la tache recouvre tout = labyrinthe <b>parfait</b>, à chaque fois. C'est la même garantie que le fil d'Ariane, mais la tache pousse de partout à la fois.</div>`,
      entree(app) { app.demo.titre('Une autre tache'); app.demo.montrer(app.exemple(11, 6, 6).plateau, { visitees: false, pion: false }); },
    },
  ],
});
