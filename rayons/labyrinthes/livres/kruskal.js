// SPDX-License-Identifier: LGPL-3.0-or-later
// Les familles qui fusionnent (Kruskal) : un mur au hasard ; deux familles différentes → on casse et elles fusionnent,
// même famille → on garde le mur (sinon boucle).
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { mursATirer } from '../boite/methodes/familles.js';
import { analyser, nomCase } from '../boite/modele.js';
import { lireProgramme } from '../blocs/programmes/index.js';
import { comparerFamilles, texteComparaison, filmFamilles, VERSIONS_FAMILLES, FOIS } from '../blocs/comparer.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);

const decor = () => ({ pion: false, visitees: false });
const nbFamilles = (p) => new Set(p.couleurs).size;

// « Aller plus vite ? » : les trois versions en blocs, avec LE MÊME hasard (graine), sur une grille 6 × 4
const GRAINE_VITE = 11;
async function montrerVersion(app, livre, id) {
  const v = VERSIONS_FAMILLES.find((x) => x.id === id);
  const prog = await lireProgramme(id);
  const images = filmFamilles(prog.blocs, 6, 4, GRAINE_VITE);
  app.demo.titre(v.nom);
  animerDemo(app, images, (im) => {
    app.demo.montrer(im.plateau, decor());
    app.demo.info(`${nbFamilles(im.plateau)} famille${nbFamilles(im.plateau) > 1 ? 's' : ''} · 🎲 tirages : <b>${im.tirages}</b> — utiles : <b>${im.utiles}</b>`);
    if (im.fin) livre.dire(`<b>${v.nom}</b> (${v.detail}) : <b>${im.tirages}</b> tirage${im.tirages > 1 ? 's' : ''}, dont <b>${im.utiles}</b> utile${im.utiles > 1 ? 's' : ''}.`);
  }, 260);
  return images[images.length - 1].tirages;
}
async function lancer200(app, livre) {
  if (app.compare) return;
  app.compare = true;
  try {
    const r = await comparerFamilles({ fois: FOIS, colonnes: 8, lignes: 8, surProgres: (f, t) => livre.dire(`Je fabrique ${FOIS} labyrinthes 8 × 8 avec chaque version… ${Math.round((100 * f) / t)} %`) });
    livre.dire(texteComparaison(r, 8, 8, FOIS), 'bon');
    livre.signaler('compare', r);
  } finally { app.compare = false; }
}

export default livreMethode({
  titre: 'Les familles qui fusionnent',
  sousTitre: 'un mur au hasard, et jamais deux portes dans la même famille',
  methode,
  etabli: {
    des: [{ de: 'mur', titre: 'Dé des murs', parmi: (p) => (p ? mursATirer(p) : []) }],
    compteur: true,
  },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 9,
    intro: 'Une grille de 16 cases, tous les murs debout. Chaque case a sa couleur : au début, chaque case est <b>seule dans sa famille</b>. 16 cases, 16 familles. Appuie sur <b>Étape ▶</b>.',
    fin: () => 'Il ne reste qu\'<b>une</b> famille : tout est relié, et aucun mur cassé n\'a fait de boucle.',
  },
  jouer: {
    colonnes: 4, lignes: 4,
    geste: (p, a, b) => ({ type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b }),
    boutons: [{
      texte: '🧱 Garder ce mur', classe: 'garder',
      action(p, jeu) {
        const v = jeu.etabli.des.mur.valeur;
        if (!v) return null;
        const [a, b] = String(v).split('-').map(Number);
        return { type: 'garder', a, b };
      },
    }],
    apres(p, jeu) {
      const n = nbFamilles(p);
      jeu.etabli.info(`<b>${n}</b> famille${n > 1 ? 's' : ''}`);
    },
    bravo: 'Tes familles ont toutes fusionné, sans jamais deux portes dans la même : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Chaque case, sa famille',
      texte: `<p>Au départ, tous les murs sont debout. Chaque case est toute seule : c'est une <b>famille</b> à elle toute seule, avec sa couleur.</p>
        <ol class="etapes-algo">
          <li>On tire un mur au hasard, parmi ceux qu'on n'a pas encore regardés.</li>
          <li>Les deux cases sont de familles <b>différentes</b> (deux couleurs) : on <b>casse</b> le mur. Les deux familles <b>fusionnent</b> : tout le monde prend la même couleur.</li>
          <li>Les deux cases sont de la <b>même</b> famille (même couleur) : on <b>garde</b> le mur.</li>
          <li>On s'arrête quand il ne reste qu'<b>une</b> famille.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>
        <p>Les mathématiciens l'appellent la méthode de <b>Kruskal</b>. Tu l'as peut-être déjà vue dans le livre du <a href="livre.html?l=labyrinthes/secret">secret des labyrinthes parfaits</a>.</p>`,
      entree(app) { app.demo.titre('24 cases, 24 familles'); app.demo.montrer(app.depart(6, 4), decor()); },
      actions: {
        exemple(app) {
          const film = app.exemple(5, 6, 4);
          app.demo.titre('Les familles fusionnent…');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type === 'casser'), (im) => {
            app.demo.montrer(im.plateau, decor());
            app.demo.info(`${nbFamilles(im.plateau)} familles`);
          }, 150);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Même couleur ? On garde le mur',
      texte: `<p>Le moment important, c'est quand le dé tombe sur un mur entre deux cases de la <b>même couleur</b>.</p>
        <p>Même couleur veut dire : ces deux cases sont <b>déjà reliées</b> par un chemin, peut-être très long. Si on cassait le mur, on aurait un deuxième chemin entre elles… une <b>boucle</b> !</p>
        <button class="montre" data-action="garder">Montre-moi un mur à garder</button>
        <div data-quand="garder" class="cache"><p>Le mur en rouge sépare deux cases de la même famille. Le chemin vert (les flèches) les relie déjà. On le <b>garde</b>, et on ne le regardera plus jamais.</p></div>
        <div class="encadre">Pour tirer un mur au hasard, on lance le <b>dé des murs</b> : il a une face pour chaque mur qu'on n'a pas encore regardé. Dans « À toi de jouer », un mur à garder se garde avec le bouton <b>🧱 Garder ce mur</b>.</div>`,
      entree(app) { app.demo.titre('Au milieu de la fabrication'); app.demo.montrer(app.depart(6, 4), decor()); },
      actions: {
        garder(app, livre) {
          const film = app.exemple(5, 6, 4);
          const k = film.images.findIndex((im, i) => i > 30 && im.etape && im.etape.type === 'garder');
          const e = film.images[k].etape; const p = film.images[k].plateau;
          // le chemin qui relie déjà les deux cases
          const venu = new Map([[e.a, null]]); const file = [e.a];
          while (file.length) { const c = file.shift(); for (const v of p.lab.relieesA(c)) if (!venu.has(v)) { venu.set(v, c); file.push(v); } }
          const ch = []; for (let c = e.b; c !== null; c = venu.get(c)) ch.push(c);
          app.demo.montrer(p, { ...decor(), murs: [{ a: e.a, b: e.b, ton: 'erreur' }], fleches: ch.slice(0, -1).map((c, i) => [c, ch[i + 1]]), cases: Object.fromEntries(ch.map((c) => [c, 'bon'])) });
          app.demo.info(`<b>${nomCase(p.lab, e.a)}</b> et <b>${nomCase(p.lab, e.b)}</b> : même famille`);
          livre.signaler('garder');
        },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va faire fusionner les 16 familles d'une grille <b>4 × 4</b>. Il lui faut casser <b>15</b> murs (16 familles → 1). Avant de regarder, une question :</p>
        <div data-hypothese="tirages"></div>
        <div data-quand="hypothese-tirages" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Le <b>dé des murs</b> tire un mur pas encore regardé.</li>
          <li>Mur <b>vert</b> : deux couleurs différentes, on le casse, les familles fusionnent.</li>
          <li>Mur <b>rouge</b> : même couleur, on le garde.</li>
        </ul>
        <p>Regarde comme les murs gardés arrivent surtout à la fin : les familles sont devenues grandes, et le dé tombe souvent à l'intérieur d'une famille. Essaie <b>🎲 Un autre</b> plusieurs fois.</p></div>`,
      hypothese: () => ({
        id: 'tirages',
        question: 'Combien de fois lancera-t-on le <b>dé des murs</b> ?',
        rappel: ['Chaque lancer tire un mur pas encore regardé.', 'Deux couleurs différentes : on le casse. La même couleur : on le garde.', 'On s\'arrête quand il ne reste qu\'une famille : 15 murs cassés.'],
        choix: [{ v: 'moins', t: 'Moins de 15', icone: '⬇️' }, { v: 'pile', t: 'Pile 15', icone: '🎯' }, { v: 'plus', t: 'Plus de 15', icone: '⬆️' }],
        pourquoi: [
          { v: 'garde', t: 'Il faut un lancer par mur cassé, et des lancers « pour rien » sur les murs gardés', juste: true },
          { v: 'un-par-mur', t: 'Chaque lancer casse un mur', retour: 'Pas toujours : quand le dé tombe entre deux cases de la même couleur, on garde le mur, et ce lancer n\'a rien cassé.' },
        ],
        reponse: (pari, images) => { const n = compterImages(images, (im) => im.etape && im.etape.type === 'de'); return n < 15 ? 'moins' : n === 15 ? 'pile' : 'plus'; },
        expliquer: () => 'Moins de 15, c\'est impossible : chaque mur cassé a demandé son lancer. Pile 15 arrive seulement si le dé ne tombe jamais dans une famille ; chaque mur gardé coûte un lancer de plus.',
        motResultat: 'Dans ce film',
        finFilm: true,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fais fusionner les familles d'une grille 4 × 4.</p>
        <ol class="etapes-algo">
          <li>Lance le <b>dé des murs</b>. Il dit entre quelles cases est le mur (par exemple « B2 | C2 »).</li>
          <li>Deux couleurs <b>différentes</b> ? Touche ce mur pour le casser : les familles fusionnent.</li>
          <li>La <b>même</b> couleur ? Touche <b>🧱 Garder ce mur</b>.</li>
        </ol>
        <p>Quand il ne reste qu'une famille (une seule couleur) : <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Jamais deux portes dans la même famille',
      texte: `<p>Une <b>famille</b>, c'est un groupe de cases toutes reliées entre elles, et sans boucle.</p>
        <ul>
          <li>On ne casse un mur qu'entre <b>deux familles différentes</b>. Elles n'étaient pas reliées du tout : le mur cassé devient leur <b>seul</b> chemin. La nouvelle famille n'a <b>pas de boucle</b>.</li>
          <li>Un mur entre deux cases de la <b>même</b> famille ferait une boucle : on le garde, toujours.</li>
          <li>Chaque mur cassé fait <b>une famille de moins</b>. 16 familles au départ, 1 à la fin : 15 murs cassés, <b>cases − 1</b>.</li>
        </ul>
        <div data-hypothese="meme-couleur"></div>
        <div data-quand="hypothese-meme-couleur" class="cache"><p><button class="montre" data-action="boucle">Remontre-moi</button> Voilà une <b>boucle</b> (en rouge) : les deux cases étaient déjà reliées, maintenant il y a deux chemins. Et un passage de trop au compteur.</p></div>`,
      entree(app) { app.demo.titre('Des familles fusionnées'); app.demo.montrer(app.exemple(5, 6, 4).plateau, decor()); },
      hypothese: (app, livre) => variante({
        id: 'meme-couleur',
        question: 'Et si on cassait, <b>une seule fois</b>, un mur entre deux cases de la <b>même couleur</b> ?',
        reponse: 'boucle',
        reveler: () => jouer(app, livre, 'boucle'),
      }),
      actions: {
        boucle(app, livre) {
          const film = app.exemple(5, 6, 4);
          const k = film.images.findIndex((im, i) => i > 30 && im.etape && im.etape.type === 'garder');
          const e = film.images[k].etape;
          const p = film.plateau.copie(); p.lab.casser(e.a, e.b);
          const a = analyser(p.lab);
          app.demo.montrer(p, { ...decor(), cases: Object.fromEntries(a.casesBoucle.map((x) => [x, 'boucle'])), murs: [{ a: e.a, b: e.b, ton: 'erreur' }] });
          app.demo.info(`${a.passages} passages au lieu de ${a.cible}`);
          livre.signaler('boucle');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Toujours une seule famille à la fin',
      texte: `<p>Est-ce qu'on pourrait rester coincé avec <b>deux</b> familles, sans plus aucun mur à casser ?</p>
        <p>Non ! La grille est d'un seul morceau. Entre deux familles, il y a forcément quelque part un mur qui les sépare (une case d'une couleur collée à une case de l'autre). Ce mur-là n'a jamais été gardé, puisqu'on ne garde que les murs <b>dans</b> une famille. Le dé finira par tomber dessus, et on le cassera.</p>
        <div class="encadre retiens">Ne casser qu'entre <b>deux familles différentes</b> (pas de boucle) + continuer jusqu'à <b>une seule famille</b> (tout est relié) = labyrinthe <b>parfait</b>, à chaque fois.</div>
        <div class="encadre">Remarque : cette méthode ne se promène pas ! Elle casse des murs <b>n'importe où</b> dans la grille, et des petits morceaux de labyrinthe poussent partout à la fois avant de se rejoindre.</div>`,
      entree(app) { app.demo.titre('Un autre labyrinthe des familles'); app.demo.montrer(app.exemple(8, 6, 4).plateau, decor()); },
    },
    // ---------------- Aller plus vite ? ----------------
    {
      chapitre: 'Aller plus vite ?', titre: 'Aller plus vite ?',
      texte: `<p>À la fin, les familles sont grandes : le dé tombe souvent sur un mur <b>dans</b> une famille, et on le garde. Beaucoup de tirages pour rien ! Dans l'<a href="livre.html?l=labyrinthes/atelier-blocs">atelier à blocs</a>, on peut écrire trois versions et compter les <b>tirages 🎲</b> et ceux qui sont <b>utiles</b> (un mur cassé) :</p>
        <ul>
          <li><b>naïf</b> : une case au hasard, puis un de ses voisins ;</li>
          <li><b>filtré</b> : seulement une case qui a un voisin d'une autre couleur, puis un voisin d'une autre couleur : chaque tirage casse un mur ;</li>
          <li><b>exact</b> : un mur au hasard parmi <b>tous</b> ceux qui séparent deux couleurs.</li>
        </ul>
        <div data-hypothese="naif"></div>
        <div data-quand="hypothese-naif" class="cache"><p>Regarde les trois, avec le même hasard : <button class="montre" data-action="naif">Le naïf</button> <button class="montre" data-action="filtre">Le filtré</button> <button class="montre" data-action="exact">L'exact</button></p></div>
        <p>Les trois font <b>toujours</b> un labyrinthe parfait (on ne casse qu'entre deux familles). Mais Kruskal, c'est : <b>chaque mur entre deux familles a la même chance</b>. Seul l'exact fait ça ! Tirer d'abord une case avantage les murs des cases qui en ont peu (au bord, ou presque entourées par leur famille). Les labyrinthes n'ont donc pas tout à fait la même allure.</p>
        <p data-quand="hypothese-naif" class="cache"><button class="montre" data-action="compter">Lancer ${FOIS} fois</button> et compter les culs-de-sac et les passages le long du bord.</p>`,
      entree(app) { app.demo.titre('Trois versions, le même hasard'); app.demo.montrer(app.depart(6, 4), decor()); },
      hypothese: (app, livre) => ({
        id: 'naif',
        question: 'Sur une grille 6 × 4 (24 cases), le <b>naïf</b> doit casser 23 murs. Combien de tirages 🎲 fera-t-il en tout ?',
        rappel: ['Un tirage est <b>utile</b> s\'il casse un mur entre deux couleurs ; sinon il est perdu.', 'Au début, toutes les cases ont des couleurs différentes ; à la fin, presque tous les voisins sont de la même couleur.'],
        nombre: { min: 20, max: 2000, echelle: 'log', depart: 23, unite: 'tirages', reperes: [{ v: 23, t: '23' }, { v: 50, t: '50' }, { v: 100, t: '100' }, { v: 300, t: '300' }] },
        tolerance: 1.5,
        pourquoi: [
          { v: 'pile', t: 'Un tirage par mur cassé : 23', retour: 'C\'est le filtré qui fait ça ! Le naïf tire souvent deux cases de la même famille, surtout à la fin.' },
          { v: 'perdus', t: 'Beaucoup de tirages sont perdus à la fin, quand les familles sont grandes', juste: true },
        ],
        reveler: () => montrerVersion(app, livre, 'kruskal'),
        expliquer: () => 'Seuls 23 tirages ont été utiles. Le <b>filtré</b> n\'en fait que 23, et l\'<b>exact</b> aussi : compare avec les boutons ci-dessous.',
      }),
      actions: {
        naif: (app, livre) => montrerVersion(app, livre, 'kruskal'),
        filtre: (app, livre) => montrerVersion(app, livre, 'kruskal-filtre'),
        exact: (app, livre) => montrerVersion(app, livre, 'kruskal-exact'),
        compter: (app, livre) => lancer200(app, livre),
      },
    },
  ],
});
