// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre binaire : la méthode la plus simple. Chaque case casse son mur nord OU son mur est.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode from '../boite/methodes/arbre-binaire.js';
import { nomCase, Plateau, analyser } from '../boite/modele.js';
import { variante, compterImages } from '../boite/hypotheses.js';

/** La flèche de chaque case : vers la case avec qui elle a cassé son mur (nord ou est) */
function fleches(p) {
  const f = [];
  for (let c = 0; c < p.lab.n; c++) {
    const nord = p.lab.voisin(c, 'nord'); const est = p.lab.voisin(c, 'est');
    if (nord !== null && p.lab.ouvert(c, nord)) f.push([c, nord]);
    else if (est !== null && p.lab.ouvert(c, est)) f.push([c, est]);
  }
  return f;
}

/** Le chemin en suivant les flèches depuis c jusqu'au coin */
function cheminFleches(p, c) {
  const ch = [c];
  const f = new Map(fleches(p));
  while (f.has(c) && ch.length <= p.lab.n) { c = f.get(c); ch.push(c); }
  return ch;
}

/** Variante cassée : chaque case casse nord OU sud au hasard (graine fixe) */
function arbreNordSud(app, livre) {
  // Variante cassée : chaque case (sauf la ligne du haut et du bas…) casse nord OU sud au hasard.
  const p = new Plateau(5, 5); const lab = p.lab; const f = [];
  let graine = 4;
  const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
  for (let c = 0; c < lab.n; c++) {
    const choix = ['nord', 'sud'].map((d) => lab.voisin(c, d)).filter((v) => v !== null);
    const v = choix[Math.floor(hasard() * choix.length)];
    lab.casser(c, v); f.push([c, v]);
  }
  const a = analyser(lab, 0);
  const cases = Object.fromEntries(a.nonAtteintes.map((c) => [c, 'loin']));
  app.demo.titre('Variante « nord ou sud »');
  app.demo.montrer(p, { pion: false, fleches: f, cases });
  app.demo.info(`${a.passages} passages au lieu de ${a.cible} · ${a.nbFamilles} morceaux séparés`);
  livre.signaler('nordSud');
}

const decor = () => ({ visitees: true, pion: true });

export default livreMethode({
  titre: 'L\'arbre binaire',
  sousTitre: 'nord ou est, pile ou face',
  methode,
  etabli: { des: [{ de: 'piece' }], compteur: true },
  decor,
  regarder: {
    colonnes: 4, lignes: 4, graine: 11,
    intro: 'Voici une grille 4 × 4 : tous les murs sont encore là. Le pion bleu est sur la première case, <b>A1</b>, en haut à gauche. Appuie sur <b>Étape ▶</b>.',
  },
  jouer: {
    colonnes: 5, lignes: 5,
    geste: (p, a, b) => ({ type: p.lab.ouvert(a, b) ? 'fermer' : 'casser', a, b }),
    bravo: 'Chaque case a cassé exactement un mur, et ton labyrinthe est parfait.',
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Une seule règle',
      texte: `<p>Voici la méthode la plus simple qui existe pour fabriquer un labyrinthe parfait.</p>
        <p>On part d'une grille où <b>tous les murs</b> sont debout. Puis on passe sur chaque case, l'une après l'autre, dans l'ordre où on lit : ligne par ligne, de gauche à droite.</p>
        <p class="regle">Chaque case casse UN seul mur : celui du nord ↑ ou celui de l'est →.</p>
        <p>Qui choisit ? Une pièce ! <b>Pile</b> : on casse le mur du nord. <b>Face</b> : on casse le mur de l'est.</p>
        <button class="montre" data-action="exemple">Montre-moi un labyrinthe fait comme ça</button>
        <p data-quand="exemple" class="cache">Il a l'air compliqué, et pourtant chaque case n'a fait qu'un tout petit choix.</p>`,
      entree(app) { app.demo.montrer(app.depart(5, 5), { pion: false }); app.demo.titre('Une grille pleine de murs'); },
      actions: {
        exemple(app, livre) {
          const film = app.exemple(5, 5, 5);
          app.demo.titre('Un labyrinthe « arbre binaire »');
          animerDemo(app, film.images.filter((im) => !im.etape || im.etape.type !== 'de'), (im) => app.demo.montrer(im.plateau, { pion: true, visitees: false }), 140);
          livre.signaler('exemple');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Et au bord ?',
      texte: `<p>Attention aux bords de la grille : le grand mur qui fait le tour ne se casse <b>jamais</b> (sinon on sortirait du labyrinthe).</p>
        <ul>
          <li>Sur la <b>ligne du haut</b>, il n'y a pas de mur au nord à casser : on casse toujours l'est. Pas besoin de pièce.</li>
          <li>Dans la <b>colonne de droite</b>, pas de mur à l'est : on casse toujours le nord.</li>
          <li>La case du <b>coin en haut à droite</b> n'a ni l'un ni l'autre : elle ne casse rien du tout.</li>
        </ul>
        <button class="montre" data-action="bords">Montre-moi les bords</button>
        <p>Résultat : en haut, un long couloir ; à droite, un autre long couloir. C'est la signature de l'arbre binaire !</p>`,
      actions: {
        bords(app) {
          const p = app.depart(5, 5); const lab = p.lab; const cases = {};
          for (let c = 0; c < lab.n; c++) {
            if (lab.y(c) === 0 && lab.x(c) === lab.colonnes - 1) cases[c] = 'erreur';
            else if (lab.y(c) === 0) cases[c] = 'attention';
            else if (lab.x(c) === lab.colonnes - 1) cases[c] = 'choix';
          }
          app.demo.montrer(p, { pion: false, cases });
          app.demo.info('<span style="color:var(--attention)">■</span> toujours est · <span style="color:var(--accent)">■</span> toujours nord · <span style="color:var(--erreur)">■</span> rien');
        },
      },
      entree(app) { app.demo.titre('Les bords'); app.demo.montrer(app.depart(5, 5), { pion: false }); },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>À droite, l'ordinateur va suivre la méthode sur une grille <b>4 × 4</b> (16 cases). Avant de le regarder, une question :</p>
        <div data-hypothese="lancers"></div>
        <div data-quand="hypothese-lancers" class="cache">
        <p>Appuie sur <b>⏮</b> puis <b>Étape ▶</b> : la bulle en bas de cette page explique chaque étape.</p>
        <ul>
          <li>Le <b>pion bleu</b> montre la case courante.</li>
          <li>Le mur qu'on vient de casser est surligné en vert.</li>
          <li>Les cases déjà faites sont grisées.</li>
        </ul>
        <p>Regarde le <b>compteur magique</b> : chaque étape ajoute un passage. À la fin, il y a exactement <b>cases − 1</b> passages.</p>
        <p>Le bouton <b>🎲 Un autre</b> refait tout avec d'autres lancers de pièce : le nombre de lancers change-t-il ?</p></div>`,
      hypothese: () => ({
        id: 'lancers',
        question: 'Sur la grille 4 × 4, combien de fois l\'ordinateur lancera-t-il la <b>pièce</b> ?',
        rappel: ['On lance la pièce seulement quand la case peut casser le nord <b>et</b> l\'est.', 'Ligne du haut : toujours l\'est. Colonne de droite : toujours le nord. Le coin en haut à droite : rien.'],
        nombre: { min: 0, max: 16, pas: 1, depart: 16, unite: 'lancers' },
        tolerance: 0,
        pourquoi: [
          { v: 'toutes', t: 'Une fois par case', retour: 'Les cases du bord du haut et du bord de droite n\'ont pas le choix : pas besoin de pièce pour elles.' },
          { v: 'bords', t: 'Pas de pièce sur la ligne du haut ni sur la colonne de droite', juste: true },
        ],
        reponse: (pari, images) => compterImages(images, (im) => im.etape && im.etape.type === 'de'),
        expliquer: () => 'Il reste 3 lignes sur 4 et 3 colonnes sur 4 qui ont le choix : 3 × 3 = 9 cases lancent la pièce.',
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>À toi de fabriquer un labyrinthe 5 × 5 avec la méthode de l'arbre binaire.</p>
        <ol class="etapes-algo">
          <li>Regarde où est le <b>pion bleu</b> : c'est la case courante.</li>
          <li>Si elle peut casser le nord <b>et</b> l'est : touche <b>🎲 Lancer</b> sur la pièce.</li>
          <li>Touche le mur à casser (pile = nord, face = est). Le pion passe tout seul à la case suivante.</li>
        </ol>
        <p>Tu t'es trompé ? <b>↶ Annuler</b> (ou touche de nouveau le mur) : une erreur réparée tout de suite est oubliée.</p>
        <p>Quand tu as fini, touche <b>✔ J'ai terminé</b> : je rejoue tout avec <i>tes</i> lancers de pièce et je te dis si tu as bien suivi la méthode.</p>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Chaque case a sa flèche',
      texte: `<p>Avec l'arbre binaire, on obtient <b>toujours</b> un labyrinthe parfait, quels que soient les lancers. Pourquoi ? Voici l'idée.</p>
        <p>Dessinons dans chaque case une <b>flèche</b> vers la case avec qui elle a cassé son mur.</p>
        <button class="montre" data-action="fleches">Montre-moi les flèches</button>
        <ul>
          <li>Chaque case a <b>exactement une</b> flèche (elle casse un seul mur)…</li>
          <li>… sauf le coin en haut à droite, qui n'en a <b>aucune</b>.</li>
        </ul>
        <p>Une flèche = un passage. Donc sur 25 cases, il y a 24 passages : <b>cases − 1</b>. Le compteur magique est juste !</p>
        <div class="encadre">Attention : est-ce que deux cases pourraient casser le <i>même</i> mur, et compter un passage deux fois ? Non ! Une case ne casse que vers le nord ou l'est. Pour que deux cases cassent le même mur, il faudrait que l'une casse vers le sud ou l'ouest. Impossible.</div>`,
      entree(app) { const p = app.exemple(8, 5, 5).plateau; app.demo.titre('Les flèches'); app.demo.montrer(p, { pion: false, visitees: false }); },
      actions: {
        fleches(app) { const p = app.exemple(8, 5, 5).plateau; app.demo.montrer(p, { pion: false, visitees: false, fleches: fleches(p), cases: { [p.lab.colonnes - 1]: 'attention' } }); },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Toutes les flèches mènent au coin',
      texte: `<p>Pars de n'importe quelle case et suis les flèches. <b>Touche une case</b> à droite pour essayer !</p>
        <p>Chaque flèche monte ↑ ou va à droite →. On ne redescend jamais, on ne revient jamais à gauche. Donc on ne peut <b>pas tourner en rond</b> : on finit forcément par s'arrêter…</p>
        <p>… et la seule case où l'on peut s'arrêter, c'est celle qui n'a pas de flèche : <b>le coin en haut à droite</b>.</p>
        <div class="encadre retiens">Toutes les cases sont reliées au coin, donc toutes les cases sont reliées entre elles : <b>tout est relié</b>.</div>
        <div data-quand="chemin" class="cache"><p>Tu vois ? Le chemin arrive toujours au coin.</p></div>`,
      entree(app, livre) {
        const p = app.exemple(8, 5, 5).plateau;
        const f = fleches(p);
        app.demo.titre('Touche une case');
        app.demo.montrer(p, { pion: false, visitees: false, fleches: f, cible: 'cases' });
        app.surCaseDemo = (c) => {
          const ch = cheminFleches(p, c);
          const cases = Object.fromEntries(ch.map((x) => [x, 'bon']));
          cases[c] = 'attention';
          const fl = ch.slice(0, -1).map((x, k) => [x, ch[k + 1]]);
          app.demo.montrer(p, { pion: false, visitees: false, fleches: fl, cases, cible: 'cases' });
          app.demo.info(`${nomCase(p.lab, c)} → … → ${nomCase(p.lab, ch[ch.length - 1])} en ${ch.length - 1} flèche${ch.length > 2 ? 's' : ''}`);
          livre.signaler('chemin');
        };
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Et pas de boucle',
      texte: `<p>On a montré deux choses :</p>
        <ol><li>il y a <b>cases − 1</b> passages ;</li><li><b>tout est relié</b>.</li></ol>
        <p>Souviens-toi du <a href="livre.html?l=labyrinthes/secret">secret des labyrinthes parfaits</a> : chaque passage qui relie deux familles différentes les fusionne. Au départ, il y a 25 familles (une par case). Pour n'en garder qu'une, il faut 24 fusions, donc 24 passages <b>utiles</b>. Nous avons exactement 24 passages et tout est relié : aucun n'a été gaspillé à fabriquer une boucle.</p>
        <div class="encadre retiens">Une case = une flèche (sauf une), et les flèches mènent toutes au même endroit sans tourner en rond. <b>C'est la garantie.</b></div>
        <div class="encadre defi">Invente ta variante ! Et si la pièce choisissait entre <b>nord et ouest</b> ? Et entre <b>nord et sud</b> ? Pose-toi les deux questions : chaque case a-t-elle exactement une flèche (sauf une) ? Les flèches mènent-elles toutes au même endroit sans tourner en rond ?</div>
        <div data-hypothese="nord-sud"></div>
        <div data-quand="hypothese-nord-sud" class="cache"><button class="montre" data-action="nordSud">Remontre-moi nord ou sud</button><p>Avec nord ou sud, deux catastrophes. D'abord, deux cases l'une au-dessus de l'autre peuvent se pointer <b>l'une vers l'autre</b> : elles cassent le même mur, ce passage compte pour deux, et il en manque. Ensuite, on ne casse <b>jamais</b> de mur entre deux colonnes : chaque colonne reste coupée des autres (les cases en violet ne sont pas reliées à A1). Les flèches tournent en rond au lieu de mener toutes au même coin : la garantie est perdue !</p></div>`,
      entree(app) { const p = app.exemple(8, 5, 5).plateau; app.demo.titre('Un arbre binaire fini'); app.demo.montrer(p, { pion: false, visitees: false, fleches: fleches(p) }); },
      hypothese: (app, livre) => variante({
        id: 'nord-sud',
        question: 'Et si la pièce choisissait entre <b>nord et sud</b> ? Que deviendrait le labyrinthe ?',
        reponse: 'coupe',
        pourquoi: [
          { v: 'colonnes', t: 'On ne casse jamais de mur entre deux colonnes', juste: true },
          { v: 'face-a-face', t: 'Deux cases peuvent se pointer l\'une vers l\'autre', retour: 'Oui : elles cassent le même mur, et il manque un passage. Mais regarde surtout les murs entre deux colonnes : personne ne les casse.' },
          { v: 'une-fleche', t: 'Chaque case a encore sa flèche', retour: 'Une flèche par case ne suffit pas : il faut aussi que toutes les flèches mènent au même endroit.' },
        ],
        reveler: () => arbreNordSud(app, livre),
      }),
      actions: {
        nordSud(app, livre) { arbreNordSud(app, livre); },
      },
    },
  ],
});
