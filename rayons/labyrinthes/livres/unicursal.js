// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe à un seul chemin (unicursal) : on double un labyrinthe parfait.
import { hasardGraine } from '../../../commun/outils.js';
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { doubler, unicursal, passagesDoubles, jugerDouble } from '../boite/methodes/unicursal.js';
import { tresser } from '../boite/methodes/tresse.js';
import { Plateau, Labyrinthe, analyser, nomCase } from '../boite/modele.js';
import { labyrintheParfait, ordreCouloir } from '../boite/bizarres.js';
import { questionPassages } from '../boite/hypotheses.js';

const GRAINE = 3;

/** Un plateau doublé : la grille 2× plus grande, avec le modèle en calque */
function plateauDouble(modele, lab = null) {
  const p = new Plateau(2 * modele.colonnes, 2 * modele.lignes);
  if (lab) p.lab = lab;
  p.calque = { lab: modele, facteur: 2 };
  return p;
}

/** Fait avancer le pion le long du couloir unique (fil rose) */
function parcourir(app, modele, titre) {
  const u = unicursal(modele);
  const ordre = ordreCouloir(u.lab, u.entree);
  app.demo.titre(titre);
  const pas = ordre.map((_, k) => k + 1);
  animerDemo(app, pas, (k) => {
    const p = plateauDouble(modele, u.lab); p.pile = ordre.slice(0, k); p.courante = ordre[k - 1];
    app.demo.montrer(p, { fil: true, cases: { [u.entree]: 'bon', [u.sortie]: 'bon' } });
    app.demo.info(k < ordre.length ? `${k} cases sur ${u.lab.n}…` : `Sortie ! ${u.lab.n} cases, sans jamais avoir eu le choix.`);
  }, ordre.length > 80 ? 60 : 120);
}

/** Le modèle tressé doublé : plusieurs boucles */
function uniTresse(app, livre) {
  const m = tresser(labyrintheParfait(4, 4, GRAINE), hasardGraine(GRAINE)).lab; const d = doubler(m);
  app.demo.titre('Modèle tressé : plusieurs boucles');
  app.demo.montrer(plateauDouble(m, d), { pion: false, familles: true });
  app.demo.info(`${analyser(d).nbFamilles} boucles séparées`);
  livre.signaler('tresse');
}

export default livreMethode({
  titre: 'Le labyrinthe à un seul chemin',
  sousTitre: 'doubler les couloirs d\'un labyrinthe parfait',
  methode,
  etabli: { compteur: true },
  decor: () => ({ pion: false }),
  demo: { compteur: true },
  regarder: {
    colonnes: 6, lignes: 6, graine: GRAINE,
    intro: 'On va doubler un labyrinthe parfait 3 × 3. La grille de droite est 2 fois plus grande : 6 × 6. Appuie sur <b>Étape ▶</b>.',
    bilan: (p) => `Un seul couloir de ${p.lab.n} cases, de A1 à A2. ${p.lab.nbPassages} passages pour ${p.lab.n} cases : c'est aussi un labyrinthe parfait… sans aucun choix !`,
  },
  atelier: {
    colonnes: 6, lignes: 6, outils: ['murs'], compteur: true, familles: true, titre: 'À toi de jouer', texteEffacer: '🎲 Un autre modèle',
    grille: (c, l) => plateauDouble(labyrintheParfait(c / 2, l / 2, Math.floor(Math.random() * 9999) + 1)),
    decor: () => ({ cases: { 0: 'bon', 6: 'bon' } }),
    juger: (p) => jugerDouble(p),
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un labyrinthe sans aucun choix',
      texte: `<p>Les labyrinthes très anciens, comme ceux dessinés sur le sol de certaines cathédrales, sont bizarres : ils n'ont <b>aucun carrefour</b>. Un seul chemin, très long, qui serpente partout. On ne peut <b>pas</b> s'y perdre !</p>
        <p>On les appelle <span class="mot" data-def="« Une seule course » en latin : un seul chemin à suivre.">unicursaux</span>.</p>
        <button class="montre" data-action="parcours">Montre-moi le chemin</button>
        <p>Ce livre montre une astuce pour en fabriquer à partir de n'importe quel labyrinthe <b>parfait</b> (dessiné en rouge).</p>`,
      entree(app) { const u = unicursal(labyrintheParfait(4, 4, GRAINE)); app.demo.titre('Un labyrinthe à un seul chemin'); app.demo.montrer(plateauDouble(labyrintheParfait(4, 4, GRAINE), u.lab), { pion: false, cases: { [u.entree]: 'bon', [u.sortie]: 'bon' } }); app.demo.info('Entrée et sortie en vert'); },
      actions: { parcours(app) { parcourir(app, labyrintheParfait(4, 4, GRAINE), 'On suit le seul chemin'); } },
    },
    {
      chapitre: 'Comprendre', titre: 'L\'idée : la main sur le mur',
      texte: `<p>Dans un labyrinthe parfait, pose la <b>main droite sur le mur</b> et marche sans jamais la lâcher. Tu passes dans chaque couloir <b>deux fois</b> : une fois à l'aller (le mur à ta droite), une fois au retour (l'autre mur à ta droite).</p>
        <p>Et si on dessinait ces <b>deux voies</b>, côte à côte, dans chaque couloir ? On obtient le labyrinthe <b>doublé</b> : chaque case du modèle devient <b>4 petites cases</b> (2 × 2).</p>
        <button class="montre" data-action="voies">Montre-moi les deux voies</button>
        <div data-quand="voies" class="cache"><p>Le fil rose fait le tour de tous les murs rouges du modèle, en les longeant. À la fin, il revient juste à côté de son point de départ : c'est <b>une seule grande boucle</b>.</p></div>`,
      entree(app) { const m = labyrintheParfait(3, 3, GRAINE); app.demo.titre('Le modèle, en rouge'); app.demo.montrer(plateauDouble(m), { pion: false }); },
      actions: {
        voies(app, livre) {
          const m = labyrintheParfait(3, 3, GRAINE); const d = doubler(m); const ordre = ordreCouloir(d, 0);
          app.demo.titre('Les deux voies');
          animerDemo(app, ordre.map((_, k) => k + 1), (k) => {
            const p = plateauDouble(m, d); p.pile = ordre.slice(0, k); if (k === ordre.length) p.pile.push(ordre[0]);
            p.courante = ordre[k - 1];
            app.demo.montrer(p, { fil: true });
          }, 160);
          livre.signaler('voies');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La recette des 4 petites cases',
      texte: `<p>Pour chaque case du modèle, on regarde ses <b>4 côtés</b> :</p>
        <ul>
          <li>un côté <b>fermé</b> (un mur rouge ou le bord) : les deux petites cases de ce côté sont reliées. La voie <b>longe</b> le mur.</li>
          <li>un côté <b>ouvert</b> (un passage) : chaque petite case de ce côté continue <b>tout droit</b> dans la case voisine.</li>
        </ul>
        <p>Enfin, on <b>coupe</b> la grande boucle à un endroit, en remettant un seul mur : ça fait une entrée et une sortie.</p>
        <button class="montre" data-action="recette">Montre-moi la recette</button>
        <p>Touche une case de la grille pour voir comment on double <b>cette</b> case.</p>`,
      entree(app) {
        const m = labyrintheParfait(3, 3, GRAINE);
        const d = new Labyrinthe(6, 6);
        app.demo.titre('Touche une case du modèle');
        app.demo.montrer(plateauDouble(m, d), { pion: false, cible: 'cases' });
        app.surCaseDemo = (i) => {
          const c = m.index(Math.floor(d.x(i) / 2), Math.floor(d.y(i) / 2));
          const r = passagesDoubles(m, d, c);
          for (const [a, b] of r) d.casser(a, b);
          const fermes = ['nord', 'est', 'sud', 'ouest'].filter((dir) => { const v = m.voisin(c, dir); return v === null || !m.ouvert(c, v); });
          app.demo.montrer(plateauDouble(m, d), { pion: false, cible: 'cases', murs: r.map(([a, b]) => ({ a, b, ton: 'bon' })) });
          app.demo.info(`Case ${nomCase(m, c)} : ${fermes.length} côté${fermes.length > 1 ? 's' : ''} fermé${fermes.length > 1 ? 's' : ''}, ${4 - fermes.length} ouvert${4 - fermes.length > 1 ? 's' : ''}`);
        };
      },
      actions: {
        recette(app) {
          const film = app.exemple(GRAINE, 6, 6);
          app.surCaseDemo = null;
          app.demo.titre('La recette, en accéléré');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { pion: false }), 600);
        },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Les <b>murs rouges</b> : le labyrinthe parfait de départ, en grand.</li>
          <li>Les cases <b>en pointillés bleus</b> : les 4 petites cases qu'on est en train de doubler.</li>
          <li>Les murs <b>verts</b> : les passages qu'on ouvre.</li>
        </ul>
        <div data-hypothese="passages"></div>
        <div data-quand="hypothese-passages" class="cache"><p>Surveille le compteur : quand tout est doublé, il y a <b>autant</b> de passages que de cases (36). Une de trop… c'est la grande boucle ! On la coupe : 35.</p></div>`,
      hypothese: () => questionPassages({
        colonnes: 6, lignes: 6,
        rappel: ['À la fin, un <b>seul chemin</b> passe par toutes les petites cases, de l\'entrée à la sortie, sans carrefour.', 'Un seul chemin entre deux cases, tout relié : c\'est un labyrinthe <b>parfait</b>.'],
        pourquoi: [
          { v: 'moins-un', t: 'C\'est un labyrinthe parfait : cases − 1', juste: true },
          { v: 'double', t: 'Deux fois les passages du modèle', retour: 'Le modèle 3 × 3 a 8 passages ; le doublé en a bien plus : chaque petite case est reliée à la suivante le long du chemin, 36 cases → 35 liens.' },
          { v: 'cases', t: 'Autant que de cases : 36', retour: 'C\'est le compte <b>avant</b> la coupe : la grande boucle a un passage de trop. On remet un mur entre A1 et A2 : 35.' },
        ],
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'Double ce labyrinthe', vue: 'jeu',
      texte: `<p>Le labyrinthe parfait en rouge est le modèle. Fabrique son labyrinthe à un seul chemin en cassant des murs noirs.</p>
        <ol class="etapes-algo">
          <li>Chaque grosse case du modèle = 4 petites cases.</li>
          <li>Le long d'un mur rouge (ou du bord) : relie les deux petites cases, la voie longe le mur.</li>
          <li>Là où le modèle a un passage : les deux voies continuent tout droit.</li>
          <li>Ne traverse <b>jamais</b> un mur rouge !</li>
          <li>À la fin, laisse le mur entre <b>A1</b> et <b>A2</b> fermé : c'est l'entrée et la sortie.</li>
        </ol>
        <p>Puis <b>✔ Valide mon labyrinthe</b>. <b>🎨 Familles</b> colorie chaque morceau de voie : à la fin, il ne doit en rester qu'un.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Jamais de carrefour',
      texte: `<p>Regarde une petite case, par exemple celle d'en haut à gauche d'une grosse case. Elle touche <b>deux</b> côtés de la grosse case : le nord et l'ouest.</p>
        <ul>
          <li>Côté nord : soit elle est reliée à sa voisine de droite (mur), soit elle continue vers le nord (passage). <b>Une</b> sortie.</li>
          <li>Côté ouest : pareil, <b>une</b> sortie.</li>
        </ul>
        <p>Chaque petite case a donc <b>exactement deux sorties</b> : on entre par l'une, on sort par l'autre. Jamais de carrefour, jamais de cul-de-sac !</p>
        <button class="montre" data-action="compter">Montre-moi les sorties</button>
        <div class="encadre retiens">Des cases qui ont toutes deux sorties, ça ne peut faire que des <b>boucles</b> : on avance sans jamais avoir le choix, jusqu'à revenir au départ.</div>`,
      entree(app) { const m = labyrintheParfait(3, 3, GRAINE); app.demo.titre('Le labyrinthe doublé'); app.demo.montrer(plateauDouble(m, doubler(m)), { pion: false }); },
      actions: {
        compter(app) {
          const m = labyrintheParfait(3, 3, GRAINE); const d = doubler(m); const p = plateauDouble(m, d);
          for (let c = 0; c < d.n; c++) p.numeros[c] = d.relieesA(c).length;
          app.demo.montrer(p, { pion: false }); app.demo.info('Chaque case : 2 sorties');
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Une seule boucle, grâce au parfait',
      texte: `<p>Pourquoi <b>une seule</b> boucle, et pas plusieurs ?</p>
        <p>Les voies longent les murs. Chaque boucle fait le tour d'un <b>morceau de murs</b> accrochés ensemble. Or, dans un labyrinthe <b>parfait</b>, tous les murs sont accrochés au bord : un mur qui flotterait tout seul au milieu (un îlot) aurait un couloir qui tourne autour… une boucle, interdite !</p>
        <p>Un seul morceau de murs → une seule boucle qui en fait le tour → on la coupe → <b>un seul chemin</b> qui passe partout.</p>
        <div data-hypothese="modele-tresse"></div>
        <div data-quand="hypothese-modele-tresse" class="cache"><button class="montre" data-action="tresse">Remontre-moi le modèle tressé</button></div>
        <div data-quand="tresse" class="cache"><p>Le modèle est un labyrinthe <b>tressé</b> (avec des îlots de murs). Doublé, il donne <b>plusieurs boucles</b> séparées (une couleur par boucle) : une autour de l'extérieur, une autour de chaque îlot. Couper la grande boucle ne mène pas partout. C'est pour ça qu'il faut partir d'un labyrinthe <b>parfait</b>.</p></div>`,
      entree(app) { const m = labyrintheParfait(4, 4, GRAINE); app.demo.titre('Modèle parfait : une boucle'); app.demo.montrer(plateauDouble(m, doubler(m)), { pion: false, familles: true }); app.demo.info(`${analyser(doubler(m)).nbFamilles} boucle`); },
      hypothese: (app, livre) => ({
        id: 'modele-tresse',
        question: 'Et si on doublait un labyrinthe <b>tressé</b> (avec des boucles, donc des îlots de murs) ? Combien de boucles de voies obtiendrait-on ?',
        rappel: ['Les voies longent les murs : chaque boucle fait le tour d\'un <b>morceau de murs</b> accrochés ensemble.', 'Un labyrinthe tressé a des îlots de murs, détachés du bord.'],
        choix: [{ v: 'une', t: 'Toujours une seule boucle', icone: '1️⃣' }, { v: 'plusieurs', t: 'Plusieurs boucles séparées', icone: '🔢' }],
        pourquoi: [
          { v: 'ilots', t: 'Une boucle autour du bord, et une autour de chaque îlot', juste: true },
          { v: 'recette', t: 'La recette des 4 petites cases marche toujours', retour: 'La recette donne bien 2 sorties à chaque petite case… mais rien n\'oblige les boucles à se rejoindre.' },
        ],
        reponse: 'plusieurs', motResultat: 'Ce qui arrive',
        reveler: () => uniTresse(app, livre),
      }),
      actions: {
        tresse(app, livre) { uniTresse(app, livre); },
      },
    },
  ],
});
