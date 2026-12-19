// SPDX-License-Identifier: LGPL-3.0-or-later
// Le serpentin (sidewinder) : des séries de cases vers l'est, chacune avec UNE porte vers le nord.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/sidewinder.js';
import { analyser } from '../boite/modele.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** Joue un « Montre-moi » de la page courante (le résultat d'une hypothèse) */
const jouer = (app, livre, nom) => livre.pages[livre.page].actions[nom](app, livre);

/** Colorie chaque série (cases reliées vers l'est sur une même ligne) et repère sa porte nord */
function series(p) {
  const lab = p.lab; const q = p.copie(); const portes = [];
  let k = 0;
  for (let y = 0; y < lab.lignes; y++) {
    let debut = 0;
    for (let x = 0; x < lab.colonnes; x++) {
      const c = lab.index(x, y);
      q.couleurs[c] = k;
      const finSerie = x === lab.colonnes - 1 || !lab.ouvert(c, c + 1);
      if (finSerie) {
        for (let xx = debut; xx <= x; xx++) {
          const d = lab.index(xx, y); const n = lab.voisin(d, 'nord');
          if (n !== null && lab.ouvert(d, n)) portes.push({ a: d, b: n, ton: 'bon' });
        }
        k++; debut = x + 1;
      }
    }
  }
  q.courante = null; q.liste = [];
  return { plateau: q, portes };
}

const decor = () => ({ visitees: true, pion: true, rangListe: true });

export default livreMethode({
  titre: 'Le serpentin',
  sousTitre: 'des séries, et une seule porte par série',
  methode,
  etabli: {
    des: [{ de: 'piece' }, { de: 'nombre', titre: 'Dé de la série', faces: (p) => Math.max(1, p ? p.liste.length : 1) }],
    liste: { titre: 'La série', rangs: true },
    compteur: true,
  },
  decor,
  regarder: {
    colonnes: 5, lignes: 4, graine: 21,
    intro: 'Voici une grille 5 × 4. On commence par la ligne du haut. Le pion bleu est sur <b>A1</b> ; les cases entourées en orange forment la <b>série</b> en cours. Appuie sur <b>Étape ▶</b>.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste: (p, a, b) => ({ type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b }),
    bravo: 'Chaque série a reçu une seule porte vers le nord, et ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Ligne par ligne',
      texte: `<p>Le serpentin avance ligne par ligne, de haut en bas, et dans chaque ligne de gauche à droite.</p>
        <p><b>La ligne du haut</b> devient un grand couloir : on casse tous ses murs vers l'est.</p>
        <p>Ensuite, dans chaque ligne, on fabrique des <b>séries</b> : des cases collées les unes aux autres vers l'est. À chaque case, on lance la pièce :</p>
        <ul>
          <li><b>Pile</b> : la série continue. On casse le mur de l'est.</li>
          <li><b>Face</b> : on <b>ferme</b> la série. On choisit au hasard <b>une seule</b> case de la série, et on casse son mur du nord : c'est la <b>porte</b> de la série.</li>
        </ul>
        <p>La dernière case d'une ligne ferme toujours sa série (il n'y a plus rien à l'est).</p>
        <button class="montre" data-action="exemple">Montre-moi un serpentin</button>`,
      entree(app) { app.demo.titre('Une grille pleine de murs'); app.demo.montrer(app.depart(6, 6), { pion: false, liste: false }); },
      actions: {
        exemple(app) {
          const film = app.exemple(9, 6, 6);
          app.demo.titre('Un labyrinthe « serpentin »');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { visitees: false, rangListe: true }), 120);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Les séries et leurs portes',
      texte: `<p>Regarde ce serpentin fini : chaque série a sa propre couleur.</p>
        <button class="montre" data-action="couleurs">Montre-moi les séries</button>
        <p>Les portes (en vert) sont les murs du nord qu'on a cassés. Compte-les : <b>chaque série a exactement une porte</b>, ni zéro, ni deux.</p>
        <p>Pour choisir la porte, on lance un dé qui a autant de faces que la série a de cases. Pour une série de 3 cases : un dé à 3 faces. La case n° 1 est celle de gauche.</p>
        <div class="encadre">Pas de dé à 3 faces à la maison ? Un dé à 6 faces : 1-2 → case 1, 3-4 → case 2, 5-6 → case 3.</div>`,
      entree(app) { app.demo.titre('Un serpentin fini'); app.demo.montrer(app.exemple(9, 6, 6).plateau, { pion: false, visitees: false }); },
      actions: {
        couleurs(app) { const { plateau, portes } = series(app.exemple(9, 6, 6).plateau); app.demo.montrer(plateau, { pion: false, murs: portes }); },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va suivre la méthode sur une grille <b>5 × 4</b> (5 colonnes, 4 lignes). Avant de regarder, une question :</p>
        <div data-hypothese="pieces"></div>
        <div data-quand="hypothese-pieces" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> et lis la bulle en bas de cette page.</p>
        <ul>
          <li>Le <b>pion bleu</b> : la case courante.</li>
          <li>Les cases <b>entourées en orange</b>, avec leur petit numéro : la série en cours. Elle est aussi écrite dans le panneau « La série ».</li>
          <li>Le mur qu'on vient de casser est en vert.</li>
        </ul>
        <p>Regarde bien le moment où une série se ferme : un dé choisit la case qui aura la porte, puis la série repart de zéro.</p>
        <p>Avec <b>🎲 Un autre</b>, le nombre de lancers de <b>pièce</b> change-t-il ? Et celui du dé de la série ?</p></div>`,
      hypothese: () => ({
        id: 'pieces',
        question: 'Sur la grille 5 × 4, combien de fois l\'ordinateur lancera-t-il la <b>pièce</b> ?',
        rappel: ['La ligne du haut devient un couloir : on casse tous ses murs vers l\'est, sans pièce.', 'Dans les autres lignes, chaque case lance la pièce… sauf la dernière de la ligne, qui ferme toujours sa série.'],
        nombre: { min: 0, max: 20, pas: 1, depart: 20, unite: 'lancers' },
        tolerance: 0,
        pourquoi: [
          { v: 'toutes', t: 'Une fois par case', retour: 'La ligne du haut et la dernière case de chaque ligne n\'ont pas besoin de pièce.' },
          { v: 'regle', t: 'Pas de pièce sur la ligne du haut, ni pour la dernière case d\'une ligne', juste: true },
          { v: 'hasard', t: 'Ça dépend du hasard', retour: 'Le hasard décide pile ou face, mais pas <b>combien</b> de fois on lance : ça, c\'est la règle qui le fixe.' },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'de' && im.etape.de === 'piece'),
        expliquer: () => '3 lignes (toutes sauf celle du haut) × 4 cases (toutes sauf la dernière) = 12 lancers, quel que soit le hasard.',
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fabrique un serpentin 5 × 5.</p>
        <ol class="etapes-algo">
          <li><b>Ligne du haut</b> : casse les murs vers l'est, l'un après l'autre.</li>
          <li>Ensuite, à chaque case : lance la <b>pièce</b>. Pile → casse le mur de l'est.</li>
          <li>Face (ou dernière case de la ligne) → la série se ferme : lance le <b>dé de la série</b> (il a autant de faces que la série a de cases), puis casse le mur du nord de la case qu'il a choisie.</li>
        </ol>
        <p>Le pion avance tout seul, et la série se remplit toute seule.</p>
        <p>Quand tu as fini : <b>✔ J'ai terminé</b>. Je rejoue tout avec tes lancers.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Un territoire qui grandit par une seule porte',
      texte: `<p>Imagine que chaque série est une <b>pièce</b> d'une maison. Le couloir du haut est la première pièce : c'est notre <b>territoire</b>, tout y est relié.</p>
        <p>Chaque nouvelle série s'accroche au territoire du dessus par <b>une seule porte</b>.</p>
        <button class="montre" data-action="grandir">Montre-moi le territoire qui grandit</button>
        <ul>
          <li><b>Au moins une porte</b> : la nouvelle pièce est reliée au territoire. Donc à la fin, <b>tout est relié</b>.</li>
          <li><b>Pas plus d'une porte</b> : pour faire une boucle, il faudrait pouvoir entrer dans la pièce par une porte et ressortir par une autre vers le territoire. Avec une seule porte, impossible : <b>pas de boucle</b>.</li>
        </ul>
        <div class="encadre retiens">Un territoire qui grandit toujours par <b>exactement une porte</b> reste parfait. C'est la garantie du serpentin.</div>`,
      entree(app) { const { plateau, portes } = series(app.exemple(9, 6, 6).plateau); app.demo.titre('Les pièces'); app.demo.montrer(plateau, { pion: false, murs: portes }); },
      actions: {
        grandir(app) {
          const { plateau, portes } = series(app.exemple(9, 6, 6).plateau);
          const lab = plateau.lab;
          const images = [];
          for (let y = 0; y < lab.lignes; y++) {
            const q = plateau.copie();
            for (let c = 0; c < lab.n; c++) q.couleurs[c] = lab.y(c) <= y ? 1 : null;
            images.push({ q, portes: portes.filter((m) => lab.y(m.a) === y) });
          }
          animerDemo(app, images, (im) => app.demo.montrer(im.q, { pion: false, murs: im.portes }), 900);
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le compteur tombe juste',
      texte: `<p>Comptons les passages d'une ligne de 6 cases, qui a par exemple 2 séries :</p>
        <ul>
          <li>Dans une série de 4 cases, il y a 3 murs cassés vers l'est. Dans une série de 2 cases, 1. Au total : <b>6 − 2 = 4</b> (le nombre de cases moins le nombre de séries).</li>
          <li>Plus <b>une porte par série</b> : 2 portes.</li>
          <li>Total : 4 + 2 = <b>6</b>, autant que de cases dans la ligne, quel que soit le nombre de séries !</li>
        </ul>
        <p>La ligne du haut (un seul couloir, sans porte) en a 6 − 1 = 5. Pour 6 lignes : 5 + 6 + 6 + 6 + 6 + 6 = 35 = 36 − 1. <b>Cases − 1</b>, toujours.</p>
        <div class="encadre defi">Invente des variantes : et si une série avait <b>deux</b> portes ? Et <b>zéro</b> porte ?</div>
        <div data-hypothese="deux-portes"></div>
        <div data-quand="hypothese-deux-portes" class="cache"><p>Deux portes : on peut entrer par l'une et ressortir par l'autre. Une <b>boucle</b> (en rouge) ! Et un passage de trop. <button class="montre" data-action="deuxPortes">Remontre-moi</button></p></div>
        <div data-hypothese="zero-porte"></div>
        <div data-quand="hypothese-zero-porte" class="cache"><p>Zéro porte : la série est coupée du reste (en violet). Il manque un passage. <button class="montre" data-action="zeroPorte">Remontre-moi</button></p></div>`,
      hypothese: (app, livre) => [
        variante({ id: 'deux-portes', question: 'Et si une série avait <b>deux</b> portes vers le nord ?', reponse: 'boucle', reveler: () => jouer(app, livre, 'deuxPortes') }),
        variante({ id: 'zero-porte', question: 'Et si une série n\'avait <b>aucune</b> porte vers le nord ?', reponse: 'coupe', reveler: () => jouer(app, livre, 'zeroPorte') }),
      ],
      entree(app) { app.demo.titre('Un serpentin fini'); app.demo.montrer(app.exemple(9, 6, 6).plateau, { pion: false, visitees: false }); },
      actions: {
        deuxPortes(app, livre) {
          const p = app.exemple(9, 6, 6).plateau.copie(); const lab = p.lab;
          // une série d'au moins 2 cases sous la première ligne : on ouvre une 2e porte
          for (let c = lab.colonnes; c < lab.n; c++) {
            const d = c + 1;
            if (lab.y(d) === lab.y(c) && lab.ouvert(c, d)) {
              const porte = [c, d].find((x) => !lab.ouvert(x, lab.voisin(x, 'nord')));
              if (porte !== undefined) { lab.casser(porte, lab.voisin(porte, 'nord')); break; }
            }
          }
          const a = analyser(lab);
          app.demo.montrer(p, { pion: false, visitees: false, cases: Object.fromEntries(a.casesBoucle.map((c) => [c, 'boucle'])) });
          app.demo.info(`${a.passages} passages pour ${a.cases} cases : un de trop`);
          livre.signaler('deux');
        },
        zeroPorte(app, livre) {
          const p = app.exemple(9, 6, 6).plateau.copie(); const lab = p.lab;
          for (let c = lab.n - 1; c >= lab.colonnes; c--) { const n = lab.voisin(c, 'nord'); if (lab.ouvert(c, n)) { lab.fermer(c, n); break; } }
          const a = analyser(lab);
          app.demo.montrer(p, { pion: false, visitees: false, cases: Object.fromEntries(a.nonAtteintes.map((c) => [c, 'loin'])) });
          app.demo.info(`${a.passages} passages pour ${a.cases} cases : il en manque un`);
          livre.signaler('zero');
        },
      },
    },
  ],
});
