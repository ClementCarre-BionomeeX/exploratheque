// Les familles qui fusionnent (Kruskal) : un mur au hasard ; deux familles différentes → on casse et elles fusionnent,
// même famille → on garde le mur (sinon boucle).
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { mursATirer } from '../boite/methodes/familles.js';
import { analyser, nomCase } from '../boite/modele.js';

const decor = () => ({ pion: false, visitees: false });
const nbFamilles = (p) => new Set(p.couleurs).size;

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
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Le <b>dé des murs</b> tire un mur pas encore regardé.</li>
          <li>Mur <b>vert</b> : deux couleurs différentes, on le casse, les familles fusionnent.</li>
          <li>Mur <b>rouge</b> : même couleur, on le garde.</li>
        </ul>
        <p>Regarde comme les murs gardés arrivent surtout à la fin : les familles sont devenues grandes, et le dé tombe souvent à l'intérieur d'une famille.</p>`,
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
        <div class="encadre defi">Et si on cassait, <b>une seule fois</b>, un mur entre deux cases de la même couleur ? <button class="montre" data-action="boucle">Montre-moi</button></div>
        <div data-quand="boucle" class="cache"><p>Voilà une <b>boucle</b> (en rouge) : les deux cases étaient déjà reliées, maintenant il y a deux chemins. Et un passage de trop au compteur.</p></div>`,
      entree(app) { app.demo.titre('Des familles fusionnées'); app.demo.montrer(app.exemple(5, 6, 4).plateau, decor()); },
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
  ],
});
