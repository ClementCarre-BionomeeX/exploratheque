// SPDX-License-Identifier: LGPL-3.0-or-later
// Ligne par ligne (Eller) : des familles de couleurs, une ligne à la fois ; jamais deux portes dans la même famille,
// et chaque famille descend au moins une fois.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { murRegarde } from '../boite/methodes/eller.js';
import { analyser, nomCase, Plateau } from '../boite/modele.js';
import { hasardGraine } from '../../../commun/outils.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);

const decor = (x) => {
  const p = (x && x.plateau) || x;
  const m = p ? murRegarde(p) : null;
  return { pion: true, visitees: false, fleches: m ? [[m.a, m.b]] : [] };
};

/** Variante cassée : la même méthode, mais SANS l'obligation de descendre */
function sansObligation(W, H, graine) {
  const p = new Plateau(W, H); const lab = p.lab; const h = hasardGraine(graine);
  let k = 0;
  const fusion = (a, b) => { const g = p.couleurs[b]; for (let c = 0; c < p.n; c++) if (p.couleurs[c] === g) p.couleurs[c] = p.couleurs[a]; };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) if (p.couleurs[y * W + x] === null) p.couleurs[y * W + x] = k++;
    for (let x = 0; x + 1 < W; x++) {
      const c = y * W + x;
      if (p.couleurs[c] !== p.couleurs[c + 1] && (y === H - 1 || h() < 0.5)) { lab.casser(c, c + 1); fusion(c, c + 1); }
    }
    if (y === H - 1) break;
    for (let x = 0; x < W; x++) {
      const c = y * W + x;
      if (h() < 0.5) { lab.casser(c, c + W); p.couleurs[c + W] = p.couleurs[c]; }
    }
  }
  return p;
}

export default livreMethode({
  titre: 'Ligne par ligne',
  sousTitre: 'des familles qui descendent une ligne à la fois',
  methode,
  etabli: { des: [{ de: 'piece' }], compteur: true },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 5,
    intro: 'Les cases de la ligne 1 ont chacune leur couleur : 4 familles. Les autres lignes sont encore blanches. La flèche montre le mur qu\'on regarde. Appuie sur <b>Étape ▶</b>.',
    fin: () => 'Une seule famille à la fin : tout est relié, sans boucle.',
  },
  jouer: {
    colonnes: 4, lignes: 4,
    geste: (p, a, b) => ({ type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b }),
    boutons: [{ texte: '🧱 Garder ce mur', classe: 'garder', action: (p) => { const m = murRegarde(p); return m ? { type: 'garder', a: m.a, b: m.b } : null; } }],
    bravo: 'Toutes tes familles ont fini par se rejoindre, sans boucle : ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Une ligne à la fois',
      texte: `<p>Cette méthode fabrique le labyrinthe <b>ligne par ligne</b>, de haut en bas, comme on écrit. Elle utilise des <b>familles</b> (des couleurs), comme <a href="livre.html?l=labyrinthes/kruskal">les familles qui fusionnent</a>.</p>
        <ol class="etapes-algo">
          <li>Chaque case de la ligne qui n'a pas de couleur reçoit une couleur <b>nouvelle</b>.</li>
          <li>On regarde les murs vers l'<b>est</b>, de gauche à droite. Deux familles différentes : la pièce décide si on casse (les familles fusionnent). Même famille : on garde le mur.</li>
          <li>On regarde les murs vers le <b>sud</b>. La pièce décide si la case <b>descend</b> : la case du dessous prend sa couleur.</li>
          <li>On passe à la ligne suivante. Sur la <b>dernière</b> ligne, on relie toutes les familles qui restent.</li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi</button>
        <p>C'est la méthode d'<b>Eller</b>, inventée en 1982.</p>`,
      entree(app) { app.demo.titre('La première ligne : une couleur par case'); app.demo.montrer(app.depart(6, 5), decor(app.depart(6, 5))); },
      actions: {
        exemple(app) {
          const film = app.exemple(3, 6, 5);
          app.demo.titre('Ligne par ligne…');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, decor(im)), 160);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Deux règles qui sauvent tout',
      texte: `<p>La pièce décide presque tout. Mais deux règles passent avant elle :</p>
        <ul>
          <li><b>Même couleur vers l'est ?</b> On <b>garde</b> le mur, sans lancer la pièce. Les deux cases sont déjà reliées (peut-être par un détour dans les lignes du dessus) : casser ferait une <b>boucle</b>.</li>
          <li><b>Dernière case de sa famille dans la ligne, et personne de sa famille n'est descendu ?</b> Elle <b>doit descendre</b>. Sinon la famille resterait coincée au-dessus, coupée du reste pour toujours.</li>
        </ul>
        <button class="montre" data-action="obligee">Montre-moi une case obligée de descendre</button>
        <div data-quand="obligee" class="cache"><p>La flèche montre la case obligée : aucune case de sa couleur n'est descendue, et c'est la dernière de sa couleur dans la ligne.</p></div>
        <div class="encadre">Dans « À toi de jouer », pour garder un mur, touche <b>🧱 Garder ce mur</b>. Pour le casser, touche le mur.</div>`,
      entree(app) { app.demo.titre('Une grille à remplir'); app.demo.montrer(app.depart(6, 5), decor(app.depart(6, 5))); },
      actions: {
        obligee(app, livre) {
          const film = app.exemple(3, 6, 5);
          const k = film.images.findIndex((im, i) => i > 8 && im.etape && im.etape.type === 'casser' && /doit descendre/.test(im.etape.texte));
          const avant = film.images[k - 1].plateau; const e = film.images[k].etape;
          app.demo.titre('Ligne ' + (avant.lab.y(e.a) + 1) + ', vers le sud');
          app.demo.montrer(avant, { ...decor(avant), cases: { [e.a]: 'attention' } });
          app.demo.info(`<b>${nomCase(avant.lab, e.a)}</b> doit descendre`);
          livre.signaler('obligee');
        },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va remplir une grille <b>4 × 4</b> ligne par ligne. Elle a <b>24 murs intérieurs</b> : 12 debout │ et 12 couchés ─. Eller regarde chacun d'eux une seule fois, et le casse ou le garde. Avant de regarder :</p>
        <div data-hypothese="gardes"></div>
        <div data-quand="hypothese-gardes" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>La <b>flèche</b> violette : le mur qu'on regarde.</li>
          <li>Les <b>couleurs</b> : les familles. Quand on casse entre deux couleurs, elles fusionnent.</li>
          <li>Une case qui descend donne sa couleur à la case du dessous.</li>
        </ul>
        <p>Remarque : on n'a jamais besoin de regarder plus haut que la ligne d'au-dessus. Avec cette méthode, on pourrait fabriquer un labyrinthe <b>infiniment long</b>, ligne après ligne, sans tout retenir ! Essaie <b>🎲 Un autre</b> : le nombre de murs gardés change-t-il ?</p></div>`,
      hypothese: () => ({
        id: 'gardes',
        question: 'Sur les 24 murs intérieurs, combien seront <b>gardés</b> (encore debout à la fin) ?',
        rappel: ['À la fin, le labyrinthe est <b>parfait</b>.', 'Le <a href="livre.html?l=labyrinthes/secret">compteur magique</a> : un labyrinthe parfait a <b>cases − 1</b> passages.'],
        nombre: { min: 0, max: 24, pas: 1, depart: 12, unite: 'murs' },
        tolerance: 0,
        pourquoi: [
          { v: 'moitie', t: 'La moitié, à cause de la pièce', retour: 'La pièce décide <b>quels</b> murs tombent, mais pas combien : il en faut 15 cassés pour un labyrinthe parfait de 16 cases.' },
          { v: 'calcul', t: '24 murs − 15 passages', juste: true },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'garder'),
        expliquer: () => '16 cases → 15 passages (cases − 1). Donc 24 − 15 = 9 murs gardés, quel que soit le hasard.',
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fabrique un labyrinthe 4 × 4, ligne par ligne. La flèche montre le mur à décider.</p>
        <ol class="etapes-algo">
          <li>Vers l'est : même couleur → <b>🧱 Garder ce mur</b>. Couleurs différentes → lance la <b>pièce</b> : pile = touche le mur pour le casser, face = garde-le. (Dernière ligne : couleurs différentes, on casse toujours.)</li>
          <li>Vers le sud : dernière case de sa couleur dans la ligne et personne de sa couleur n'est descendu → touche le mur (elle doit descendre). Sinon, lance la <b>pièce</b> : pile = casse, face = garde.</li>
        </ol>
        <p>Les nouvelles couleurs arrivent toutes seules. Quand la flèche a disparu : <b>✔ J'ai terminé</b>.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Jamais deux portes dans la même famille',
      texte: `<p>Une famille, ce sont des cases <b>toutes reliées entre elles</b>, sans boucle. Regarde les murs qu'on casse :</p>
        <ul>
          <li>vers l'<b>est</b> : toujours entre deux familles <b>différentes</b>. Elles n'étaient pas reliées : ce mur devient leur seul chemin. Pas de boucle.</li>
          <li>vers le <b>sud</b> : la case du dessous n'avait <b>pas encore de couleur</b>. Elle entre dans la famille par <b>une seule porte</b>. Pas de boucle.</li>
        </ul>
        <div class="encadre retiens">Comme pour les familles qui fusionnent : jamais deux portes dans la même famille, donc <b>pas de boucle</b>.</div>`,
      entree(app) { app.demo.titre('Un labyrinthe ligne par ligne'); const p = app.exemple(3, 6, 5).plateau; app.demo.montrer(p, decor(p)); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Aucune famille abandonnée',
      texte: `<p>Reste à être sûr que tout est <b>relié</b> à la fin.</p>
        <ul>
          <li>Grâce à l'obligation de descendre, chaque famille a <b>toujours</b> au moins une case dans la ligne suivante : aucune famille ne reste coincée en haut.</li>
          <li>Sur la <b>dernière ligne</b>, on casse tous les murs entre familles différentes : toutes les familles qui restent fusionnent en <b>une seule</b>.</li>
        </ul>
        <div class="encadre retiens">Jamais deux portes dans la même famille (pas de boucle) + aucune famille abandonnée et tout fusionne à la fin (tout est relié) = labyrinthe <b>parfait</b>, à chaque fois.</div>
        <div data-hypothese="oubli"></div>
        <div data-quand="hypothese-oubli" class="cache"><p><button class="montre" data-action="oubli">Remontre-moi</button> Des cases (en violet) sont <b>coupées</b> du reste : leur famille n'est jamais descendue, et plus personne ne pouvait la rejoindre.</p></div>`,
      entree(app) { app.demo.titre('Un labyrinthe ligne par ligne'); const p = app.exemple(3, 6, 5).plateau; app.demo.montrer(p, decor(p)); },
      hypothese: (app, livre) => variante({
        id: 'oubli',
        question: 'Et si on oubliait l\'obligation de descendre, et que la pièce décidait toujours ?',
        reponse: 'coupe',
        pourquoi: [
          { v: 'coincee', t: 'Une famille pourrait ne jamais descendre', juste: true },
          { v: 'boucle', t: 'On casserait un mur dans une même famille', retour: 'Non : la règle « même couleur → on garde » est toujours là. Le danger, c\'est une famille que personne ne rejoint plus.' },
        ],
        reveler: () => jouer(app, livre, 'oubli'),
      }),
      actions: {
        oubli(app, livre) {
          let p; let a;
          for (let g = 1; g < 100; g++) { p = sansObligation(6, 5, g); a = analyser(p.lab, p.n - 1); if (!a.relie && !a.boucle) break; }
          app.demo.titre('Sans l\'obligation de descendre');
          app.demo.montrer(p, { pion: false, visitees: false, cases: Object.fromEntries(a.nonAtteintes.map((x) => [x, 'loin'])) });
          app.demo.info(`${a.nbFamilles} morceaux séparés`);
          livre.signaler('oubli');
        },
      },
    },
  ],
});
