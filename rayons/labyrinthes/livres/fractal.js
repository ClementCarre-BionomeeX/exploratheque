// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe fractal : un petit labyrinthe parfait recopié dans chacune de ses propres cases,
// avec une seule porte entre deux blocs là où il a un passage.
import { hasardGraine } from '../../../commun/outils.js';
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { fractale, porte, motifBloc, jugerFractal } from '../boite/methodes/fractal.js';
import { Plateau, Labyrinthe, analyser } from '../boite/modele.js';
import { labyrintheParfait } from '../boite/bizarres.js';
import { variante, questionPassages } from '../boite/hypotheses.js';

const GRAINE = 5;

/** Un plateau pour montrer un labyrinthe fractal : blocs coloriés, modèle en calque */
function plateauFractal(lab, petit, niveau) {
  const p = new Plateau(lab.colonnes, lab.lignes); p.lab = lab;
  const k = petit.colonnes; const s = lab.colonnes / k; // taille d'un grand bloc
  for (let c = 0; c < lab.n; c++) p.couleurs[c] = Math.floor(lab.y(c) / s) * k + Math.floor(lab.x(c) / s);
  if (niveau >= 2) p.calque = { lab: petit, facteur: s };
  return p;
}

function montrerNiveau(app, k, niveau) {
  const petit = labyrintheParfait(k, k, GRAINE);
  const lab = fractale(petit, niveau, hasardGraine(GRAINE));
  app.demo.titre(`Petit modèle ${k} × ${k}, niveau ${niveau} : ${lab.colonnes} × ${lab.lignes}`);
  app.demo.montrer(plateauFractal(lab, petit, niveau), { pion: false, axes: lab.colonnes <= 12 });
  const a = analyser(lab, 0);
  app.demo.info(a.parfait ? `Parfait : ${a.passages} passages pour ${a.cases} cases` : 'Pas parfait ?!');
}

function choixNiveaux(app, rappel) {
  const bouton = (texte, f) => { const b = document.createElement('button'); b.className = 'petit'; b.textContent = texte; b.onclick = () => { for (const x of app.demo.barre.children) x.setAttribute('aria-pressed', String(x === b)); f(); }; return b; };
  app.demo.barre.replaceChildren(
    bouton('2 × 2, niveau 2', () => rappel(2, 2)), bouton('2 × 2, niveau 3', () => rappel(2, 3)), bouton('2 × 2, niveau 4', () => rappel(2, 4)),
    bouton('3 × 3, niveau 2', () => rappel(3, 2)), bouton('3 × 3, niveau 3', () => rappel(3, 3)),
  );
}

/** Variante : deux portes entre deux blocs voisins */
function fractalDeux(app, livre) {
  const petit = labyrintheParfait(3, 3, GRAINE); const lab = fractale(petit, 2, hasardGraine(GRAINE));
  const [A, B] = [...petit.passages][0].split('-').map(Number);
  let extra = null;
  for (let i = 0; i < 3 && !extra; i++) { const [a, b] = porte(lab, petit, A, B, 3, i); if (!lab.ouvert(a, b)) { lab.casser(a, b); extra = [a, b]; } }
  const an = analyser(lab, 0);
  app.demo.montrer(plateauFractal(lab, petit, 2), { pion: false, cases: Object.fromEntries(an.casesBoucle.map((c) => [c, 'boucle'])), murs: [{ a: extra[0], b: extra[1], ton: 'erreur' }] });
  app.demo.info(`Une porte de trop : ${an.passages} passages pour ${an.cases} cases`);
  livre.signaler('deux');
}

/** Variante : une porte oubliée */
function fractalOubli(app, livre) {
  const petit = labyrintheParfait(3, 3, GRAINE); const lab = fractale(petit, 2, hasardGraine(GRAINE));
  // on referme la porte qui coupe le plus de blocs
  let meilleur = null; let n = -1;
  for (const cle of petit.passages) {
    const [A, B] = cle.split('-').map(Number);
    for (let i = 0; i < 3; i++) {
      const [a, b] = porte(lab, petit, A, B, 3, i);
      if (!lab.ouvert(a, b)) continue;
      lab.fermer(a, b); const m = analyser(lab, 0).nonAtteintes.length; lab.casser(a, b);
      if (m > n && m < lab.n / 2) { n = m; meilleur = [a, b]; }
    }
  }
  lab.fermer(meilleur[0], meilleur[1]);
  const an = analyser(lab, 0);
  app.demo.montrer(plateauFractal(lab, petit, 2), { pion: false, cases: Object.fromEntries(an.nonAtteintes.map((c) => [c, 'loin'])), murs: [{ a: meilleur[0], b: meilleur[1], ton: 'erreur' }] });
  app.demo.info(`Une porte oubliée : ${an.nbFamilles} morceaux`);
  livre.signaler('oubli');
}

export default livreMethode({
  titre: 'Le labyrinthe fractal',
  sousTitre: 'un labyrinthe dans chaque case',
  methode,
  etabli: { des: [{ de: 'nombre', titre: 'Dé de la porte', faces: 3 }], compteur: true },
  decor: () => ({ pion: false }),
  demo: { compteur: true },
  regarder: {
    colonnes: 9, lignes: 9, graine: GRAINE,
    intro: 'Une grille 9 × 9, découpée en <b>9 blocs</b> de 3 × 3 (un par couleur). Appuie sur <b>Étape ▶</b>.',
    fin: () => 'Neuf petits labyrinthes parfaits, reliés comme un grand labyrinthe parfait : le tout est <b>parfait</b>.',
  },
  atelier: {
    colonnes: 4, lignes: 4, outils: ['murs'], compteur: true, familles: true, taille: true, tailles: [[4, 4], [9, 9]],
    titre: 'À toi de jouer',
    decor: (p) => { const k = Math.round(Math.sqrt(p.lab.colonnes)); return { calque: { lab: motifBloc(p.lab, k, 0, 0), facteur: k } }; },
    juger: (p) => jugerFractal(p.lab),
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un labyrinthe dans chaque case',
      texte: `<p>Prends un petit labyrinthe parfait de 3 × 3 cases. Maintenant, imagine que tu regardes chaque case <b>à la loupe</b>… et que dans chaque case, il y a <b>le même petit labyrinthe</b> !</p>
        <p>C'est un labyrinthe <span class="mot" data-def="Une forme qui contient des copies d'elle-même, de plus en plus petites. Comme un chou romanesco ou une fougère.">fractal</span> : quand on zoome, on retrouve la même forme.</p>
        <button class="montre" data-action="voir">Montre-moi</button>
        <div data-quand="voir" class="cache"><p>Les <b>murs rouges</b>, ce sont les murs du petit labyrinthe dessiné <b>en grand</b>. Et dans chaque bloc de couleur, il y a ce même petit labyrinthe, en petit.</p></div>`,
      entree(app) {
        app.demo.titre('Le petit labyrinthe parfait 3 × 3');
        app.demo.montrer(plateauFractal(labyrintheParfait(3, 3, GRAINE), labyrintheParfait(3, 3, GRAINE), 1), { pion: false, couleurs: false });
      },
      actions: { voir(app, livre) { montrerNiveau(app, 3, 2); livre.signaler('voir'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'La recette',
      texte: `<ol class="etapes-algo">
          <li>On fabrique un <b>petit labyrinthe parfait</b> (n'importe quelle méthode). C'est le modèle.</li>
          <li>On le <b>recopie</b> dans chaque bloc. Les blocs sont encore tous fermés.</li>
          <li>On regarde le modèle <b>en grand</b> : chaque bloc est une de ses cases. Là où il a un <b>passage</b> entre deux blocs, on ouvre <b>une seule porte</b> dans le mur qui les sépare. Là où il a un mur, on n'ouvre rien.</li>
        </ol>
        <button class="montre" data-action="recette">Montre-moi la recette</button>
        <p>Le dé choisit seulement <b>où</b> mettre chaque porte le long du mur.</p>`,
      entree(app) { app.demo.titre('Une grille 9 × 9'); app.demo.montrer(plateauFractal(new Labyrinthe(9, 9), labyrintheParfait(3, 3, GRAINE), 1), { pion: false }); },
      actions: {
        recette(app) {
          const film = app.exemple(GRAINE, 9, 9);
          app.demo.titre('La recette, en accéléré');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { pion: false }), 450);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Encore plus loin',
      texte: `<p>Et on peut recommencer ! Le labyrinthe 9 × 9 qu'on vient de fabriquer peut à son tour être recopié dans chaque case du petit modèle : on obtient un labyrinthe 27 × 27. Puis 81 × 81…</p>
        <p>À chaque <b>niveau</b>, le côté est multiplié par la taille du modèle : 3, 9, 27, 81…</p>
        <div data-hypothese="niveau4"></div>
        <div data-quand="hypothese-niveau4" class="cache"><p>Choisis un modèle et un niveau sous la grille.</p></div>
        <div class="encadre">Le calque rouge montre toujours le <b>petit modèle</b>, dessiné en très grand. Regarde dans un bloc : tu retrouves le niveau d'avant !</div>`,
      entree(app) { montrerNiveau(app, 2, 3); },
      hypothese: (app) => ({
        id: 'niveau4',
        question: 'À droite : un modèle 2 × 2, niveau 3. Au <b>niveau 4</b>, combien de <b>cases en tout</b> aura le labyrinthe ?',
        rappel: ['À chaque niveau, le <b>côté</b> est multiplié par la taille du modèle.', 'Le nombre de cases, c\'est côté × côté.'],
        nombre: { min: 4, max: 1024, pas: 1, depart: 64, unite: 'cases' },
        tolerance: 0,
        pourquoi: [
          { v: 'cote', t: 'Le côté double : 8 → 16, puis 16 × 16', juste: true },
          { v: 'plus', t: 'On ajoute un modèle de plus : quelques cases en plus', retour: 'Chaque niveau <b>multiplie</b> le côté, il n\'ajoute pas : le labyrinthe grandit très vite.' },
          { v: 'double', t: 'Les cases doublent : 64 × 2', retour: 'C\'est le <b>côté</b> qui double ; le nombre de cases, lui, est multiplié par 2 × 2 = 4.' },
        ],
        reponse: 256,
        expliquer: () => 'Niveau 3 : 8 × 8 = 64 cases. Niveau 4 : côté 16, donc 16 × 16 = <b>256</b> cases, 4 fois plus.',
        reveler: () => { choixNiveaux(app, (k, n) => montrerNiveau(app, k, n)); montrerNiveau(app, 2, 4); },
      }),
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>D'abord, le petit labyrinthe parfait est recopié dans les <b>9 blocs</b>.</li>
          <li>Puis le même labyrinthe apparaît <b>en grand</b>, en rouge.</li>
          <li>Pour chaque passage du grand modèle, le <b>dé de la porte</b> choisit où ouvrir l'unique porte.</li>
        </ul>
        <div data-hypothese="passages"></div>
        <div data-quand="hypothese-passages" class="cache"><p>Surveille le compteur : 9 blocs × 8 passages, plus 8 portes = 80. Et 81 cases − 1 = 80 !</p></div>`,
      hypothese: () => questionPassages({
        colonnes: 9, lignes: 9,
        rappel: ['Chaque bloc est une copie d\'un petit labyrinthe parfait de 3 × 3 = 9 cases.', 'Entre deux blocs reliés : <b>une seule</b> porte, là où le petit modèle a un passage.'],
        pourquoi: [
          { v: 'blocs', t: '9 blocs × 8 passages, plus les 8 portes du grand modèle', juste: true },
          { v: 'moins-un', t: 'Le compteur magique : 81 − 1', retour: 'Oui ! Et le calcul par blocs tombe pile pareil : 9 × 8 + 8 = 80.' },
          { v: 'blocs-seuls', t: '9 blocs × 8 passages', retour: 'Il manque les <b>portes</b> entre les blocs : 8 de plus (le petit modèle a 8 passages).' },
        ],
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'Fabrique ton labyrinthe fractal', vue: 'jeu',
      texte: `<p>Fabrique un labyrinthe fractal 4 × 4 avec un petit modèle 2 × 2.</p>
        <ol class="etapes-algo">
          <li>Dans le bloc <b>en haut à gauche</b> (A1, B1, A2, B2), fabrique un petit labyrinthe parfait : casse 3 murs sur 4.</li>
          <li>Le calque rouge te montre ce modèle <b>en grand</b>.</li>
          <li>Recopie-le dans les trois autres blocs.</li>
          <li>Ouvre <b>une seule porte</b> entre deux blocs, seulement là où il n'y a pas de mur rouge.</li>
        </ol>
        <p>Puis <b>✔ Valide mon labyrinthe</b>.</p>
        <div class="encadre defi">Choisis <b>9 × 9</b> pour le faire avec un modèle 3 × 3 !</div>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi il reste parfait',
      texte: `<p>Rappel : parfait = <b>tout relié</b> et <b>pas de boucle</b>.</p>
        <ul>
          <li><b>Dans un bloc</b> : c'est une copie du petit labyrinthe parfait. Tout y est relié, sans boucle.</li>
          <li><b>Entre les blocs</b> : si on regarde chaque bloc comme une seule grosse case, les portes dessinent le petit modèle <b>en grand</b>. Il est parfait : tous les blocs sont reliés, sans boucle de blocs.</li>
          <li>Une boucle devrait donc sortir d'un bloc et y revenir… par la <b>même</b> porte, puisqu'il n'y en a qu'une entre deux blocs voisins. Impossible !</li>
        </ul>
        <p>Avec le compteur : 9 blocs × (9 − 1) passages, plus (9 − 1) portes = 9 × 9 − 1. Pile <b>cases − 1</b>.</p>
        <button class="montre" data-action="familles">Montre-moi les blocs comme des familles</button>
        <div class="encadre retiens">Des morceaux parfaits, reliés entre eux comme un labyrinthe parfait, avec <b>une seule porte</b> à chaque fois : le tout est parfait. Et ça marche à tous les niveaux.</div>`,
      entree(app) { montrerNiveau(app, 3, 2); },
      actions: {
        familles(app) {
          // Avant les portes : 9 familles (une par bloc). Chaque porte en fusionne deux.
          const film = app.exemple(GRAINE, 9, 9);
          const k = film.images.findIndex((im) => im.etape && im.etape.type === 'grand');
          animerDemo(app, film.images.slice(k).filter((im) => !im.etape || im.etape.type !== 'de'), (im) => {
            app.demo.montrer(im.plateau, { pion: false, familles: true });
            app.demo.info(`${analyser(im.plateau.lab).nbFamilles} familles`);
          }, 700);
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Et avec deux portes ?',
      texte: `<p>La règle importante, c'est <b>une seule porte</b> entre deux blocs. Que se passe-t-il si on en ouvre deux ?</p>
        <div data-hypothese="deux-portes"></div>
        <div data-quand="hypothese-deux-portes" class="cache"><button class="montre" data-action="deux">Remontre-moi deux portes</button></div>
        <div data-quand="deux" class="cache"><p>Une <b>boucle</b> (en rouge) : on sort du bloc par une porte, on rentre par l'autre. Le labyrinthe n'est plus parfait.</p></div>
        <div data-hypothese="porte-oubliee"></div>
        <div data-quand="hypothese-porte-oubliee" class="cache"><button class="montre" data-action="oubli">Remontre-moi la porte oubliée</button></div>
        <div data-quand="oubli" class="cache"><p>Des blocs entiers (en violet) sont <b>coupés</b> du reste : règle 1 cassée.</p></div>
        <div class="encadre defi">Et si le petit modèle n'était <b>pas</b> parfait (avec une boucle) ? Essaie dans « À toi de jouer » : le juge te dira ce qui ne va pas.</div>`,
      entree(app) { montrerNiveau(app, 3, 2); },
      hypothese: (app, livre) => [
        variante({ id: 'deux-portes', question: 'On ouvre <b>deux</b> portes entre deux blocs voisins, au lieu d\'une. Que devient le labyrinthe ?', reponse: 'boucle', reveler: () => fractalDeux(app, livre) }),
        variante({ id: 'porte-oubliee', question: 'Et si on <b>oublie</b> une porte entre deux blocs ?', reponse: 'coupe', reveler: () => fractalOubli(app, livre) }),
      ],
      actions: {
        deux(app, livre) { fractalDeux(app, livre); },
        oubli(app, livre) { fractalOubli(app, livre); },
      },
    },
  ],
});
