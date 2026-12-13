// SPDX-License-Identifier: LGPL-3.0-or-later
// Le secret des labyrinthes parfaits : deux règles (tout relié, pas de boucle) et le compteur magique.
import { hasardGraine } from '../../../commun/outils.js';
import { livreMethode } from '../boite/livre-methode.js';
import familles from '../boite/methodes/familles.js';
import backtracker from '../boite/methodes/backtracker.js';
import { derouler } from '../boite/methode.js';
import { analyser, chemin, nomCase, Plateau } from '../boite/modele.js';

/** Un labyrinthe parfait tout fait (pour les exemples) */
const parfait = (graine = 6, c = 6, l = 6) => derouler(backtracker, c, l, hasardGraine(graine)).plateau;

/** Montre une analyse : cases pas atteintes en violet, boucles en rouge */
function montrerAnalyse(app, p, extra = {}) {
  const a = analyser(p.lab, 0);
  const cases = {};
  for (const c of a.nonAtteintes) cases[c] = 'loin';
  for (const c of a.casesBoucle) cases[c] = 'boucle';
  app.demo.montrer(p, { pion: false, visitees: false, cases, ...extra });
  return a;
}

/** Toucher deux cases : montre le(s) chemin(s) entre elles */
function toucherDeuxCases(app, livre, p, signal, base = {}) {
  let premiere = null;
  app.demo.montrer(p, { pion: false, visitees: false, cible: 'cases', ...base });
  app.demo.info('Touche une case de départ…');
  app.surCaseDemo = (c) => {
    if (premiere === null) {
      premiere = c;
      app.demo.montrer(p, { pion: false, visitees: false, cible: 'cases', ...base, cases: { ...(base.cases || {}), [c]: 'attention' } });
      app.demo.info(`Départ : <b>${nomCase(p.lab, c)}</b>. Touche une case d'arrivée…`);
      return;
    }
    const ch = chemin(p.lab, premiere, c);
    const autre = ch ? autreChemin(p.lab, ch) : null;
    const cases = {};
    if (autre) for (const x of autre) cases[x] = 'choix';
    if (ch) for (const x of ch) cases[x] = 'bon';
    cases[premiere] = 'attention'; cases[c] = 'attention';
    const fl = (t) => t.slice(0, -1).map((x, k) => [x, t[k + 1]]);
    app.demo.montrer(p, { pion: false, visitees: false, cible: 'cases', ...base, cases, fleches: ch ? [...fl(ch), ...(autre ? fl(autre) : [])] : [] });
    app.demo.info(!ch ? 'Aucun chemin !'
      : autre ? `<b>Deux</b> chemins de ${nomCase(p.lab, premiere)} à ${nomCase(p.lab, c)} : un vert, un bleu !`
        : `De <b>${nomCase(p.lab, premiere)}</b> à <b>${nomCase(p.lab, c)}</b> : un seul chemin, ${ch.length - 1} pas.`);
    premiere = null;
    if (signal) livre.signaler(signal);
  };
}

/** Un deuxième chemin qui n'emprunte pas tous les passages du premier (s'il y a une boucle) */
function autreChemin(lab, ch) {
  for (let k = 0; k < ch.length - 1; k++) {
    lab.fermer(ch[k], ch[k + 1]);
    const autre = chemin(lab, ch[0], ch[ch.length - 1]);
    lab.casser(ch[k], ch[k + 1]);
    if (autre) return autre;
  }
  return null;
}

export default livreMethode({
  titre: 'Le secret des labyrinthes parfaits',
  sousTitre: 'deux règles et un compteur magique',
  methode: familles,
  etabli: { des: [{ de: 'mur', titre: 'Mur au hasard' }], compteur: true },
  decor: () => ({ pion: false }),
  demo: { compteur: true },
  regarder: {
    colonnes: 4, lignes: 3, graine: 3,
    intro: 'Une grille de 12 cases, tous les murs debout. Chaque case a sa couleur : au début, chaque case est <b>toute seule dans sa famille</b>. 12 cases, 12 familles. Appuie sur <b>Étape ▶</b>.',
    fin: () => 'Il ne reste qu\'<b>une</b> famille : tout est relié, et aucun mur cassé n\'a fait de boucle.',
  },
  atelier: { colonnes: 5, lignes: 5, outils: ['murs'], familles: true, compteur: true, taille: true, titre: 'À toi de jouer' },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un labyrinthe parfait',
      texte: `<p>Un labyrinthe <b>parfait</b>, c'est un labyrinthe où, entre deux cases, il existe <b>un chemin, et un seul</b>.</p>
        <p>Essaie : <b>touche une case</b> à droite, puis une autre. Le chemin entre les deux s'allume.</p>
        <div data-quand="chemin" class="cache"><p>Recommence avec d'autres cases : il y a toujours un chemin… et jamais deux différents.</p></div>
        <p>Pour être parfait, un labyrinthe doit donc respecter <b>deux règles</b> :</p>
        <ol>
          <li class="regle">Tout est relié.</li>
          <li class="regle">Il n'y a pas de boucle.</li>
        </ol>
        <p>Toutes les méthodes de ce rayon fabriquent des labyrinthes parfaits. Ce livre te donne leur <b>secret</b>.</p>`,
      entree(app, livre) { app.demo.titre('Touche deux cases'); toucherDeuxCases(app, livre, parfait(), 'chemin'); },
    },
    {
      chapitre: 'Comprendre', titre: 'Règle 1 : tout est relié',
      texte: `<p>Si un mur de trop est resté debout, une partie du labyrinthe peut être <b>coupée</b> du reste : aucun chemin n'y mène.</p>
        <button class="montre" data-action="coupe">Montre-moi un labyrinthe coupé</button>
        <div data-quand="coupe" class="cache"><p>Les cases en <b>violet</b> sont impossibles à atteindre depuis A1. Le labyrinthe est en <b>deux morceaux</b>.</p></div>
        <p>On dit que chaque morceau est une <b>famille</b> : des cases reliées entre elles. Un labyrinthe parfait n'a qu'<b>une seule famille</b>.</p>`,
      entree(app) { app.demo.titre('Un labyrinthe parfait'); app.demo.montrer(parfait(), { pion: false, visitees: false }); },
      actions: {
        coupe(app, livre) {
          const p = parfait().copie(); const lab = p.lab;
          // on remet un passage au milieu : le labyrinthe se coupe en deux
          const passages = [...lab.passages];
          let meilleur = passages[0]; let ecart = Infinity;
          for (const k of passages) {
            const [a, b] = k.split('-').map(Number);
            lab.fermer(a, b);
            const n = analyser(lab, 0).nonAtteintes.length;
            lab.casser(a, b);
            if (Math.abs(n - lab.n / 3) < ecart) { ecart = Math.abs(n - lab.n / 3); meilleur = k; }
          }
          const [a, b] = meilleur.split('-').map(Number);
          lab.fermer(a, b);
          const r = montrerAnalyse(app, p, { murs: [{ a, b, ton: 'erreur' }] });
          app.demo.titre('Un mur de trop');
          app.demo.info(`${r.nbFamilles} familles`);
          livre.signaler('coupe');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Règle 2 : pas de boucle',
      texte: `<p>Si on casse un mur de trop, on fabrique une <b>boucle</b> : un chemin qui tourne en rond. Alors, entre deux cases, il y a <b>deux</b> chemins différents.</p>
        <button class="montre" data-action="boucle">Montre-moi une boucle</button>
        <div data-quand="boucle" class="cache"><p>Les cases en <b>rouge</b> forment la boucle. Touche deux cases rouges : il y a deux façons d'aller de l'une à l'autre (une de chaque côté de la boucle). Le labyrinthe n'est plus parfait.</p></div>`,
      entree(app) { app.demo.titre('Un labyrinthe parfait'); app.demo.montrer(parfait(), { pion: false, visitees: false }); },
      actions: {
        boucle(app, livre) {
          const p = parfait().copie(); const lab = p.lab;
          // on casse le mur fermé qui donne la plus grande boucle (mais pas trop)
          let meilleur = null; let taille = 0;
          for (const [a, b] of lab.murs()) {
            if (lab.ouvert(a, b)) continue;
            const ch = chemin(lab, a, b);
            if (ch && ch.length <= 8 && ch.length > taille) { taille = ch.length; meilleur = [a, b]; }
          }
          lab.casser(meilleur[0], meilleur[1]);
          const a = analyser(lab, 0);
          toucherDeuxCases(app, livre, p, null, { cases: Object.fromEntries(a.casesBoucle.map((c) => [c, 'boucle'])) });
          app.demo.titre('Un mur cassé de trop');
          app.demo.info('Touche deux cases rouges…');
          livre.signaler('boucle');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Le compteur magique',
      texte: `<p>Voici le grand secret. Dans un labyrinthe parfait :</p>
        <p class="regle">nombre de passages = nombre de cases − 1</p>
        <p>Un <b>passage</b>, c'est un mur cassé à l'intérieur. Un labyrinthe parfait de 36 cases a toujours <b>35</b> passages. Ni 34, ni 36. Quelle que soit la méthode !</p>
        <p>Essaie : casse des murs au hasard et regarde les <b>familles</b> (les couleurs) et le compteur.</p>
        <button class="montre" data-action="casser">Casse un mur au hasard</button>
        <button class="montre" data-action="remettre">Tout remettre</button>
        <div data-quand="fusion" class="cache"><p>Quand un mur sépare <b>deux couleurs différentes</b>, le casser fusionne les deux familles : il y a une famille de moins.</p></div>
        <div data-quand="memefamille" class="cache"><p>Oh ! Ce mur séparait deux cases de la <b>même</b> couleur. Elles étaient déjà reliées : en le cassant, on a fait une <b>boucle</b> (en rouge).</p></div>`,
      entree(app) { app.demo.titre('Les familles'); app.compteurPlateau = grilleFamilles(); montrerFamilles(app); },
      actions: {
        casser(app, livre) {
          const p = app.compteurPlateau; const lab = p.lab;
          const fermes = lab.murs().filter(([a, b]) => !lab.ouvert(a, b));
          if (!fermes.length) return;
          const [a, b] = fermes[Math.floor(Math.random() * fermes.length)];
          const meme = p.couleurs[a] === p.couleurs[b];
          familles.appliquer(p, { type: 'casser', a, b });
          montrerFamilles(app, [{ a, b, ton: meme ? 'erreur' : 'bon' }]);
          livre.signaler(meme ? 'memefamille' : 'fusion');
        },
        remettre(app) { app.compteurPlateau = grilleFamilles(); montrerFamilles(app); },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde les familles fusionner', vue: 'film',
      texte: `<p>À droite, on casse des murs au hasard, mais <b>seulement</b> s'ils séparent deux familles différentes.</p>
        <p>Appuie sur <b>Étape ▶</b> et surveille :</p>
        <ul>
          <li>les <b>couleurs</b> : à chaque mur cassé, deux familles n'en font plus qu'une ;</li>
          <li>le <b>compteur</b> : chaque mur cassé ajoute un passage ;</li>
          <li>les murs en <b>rouge</b> : ceux qu'on garde, parce que les casser ferait une boucle.</li>
        </ul>
        <p>12 familles au départ, 1 à la fin : il a fallu exactement <b>11</b> fusions, donc 11 passages. 12 − 1 !</p>`,
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi !', vue: 'jeu',
      texte: `<p>Fabrique un labyrinthe parfait 5 × 5, <b>sans méthode</b> : casse les murs que tu veux, en touchant la grille.</p>
        <ul>
          <li>Surveille le <b>compteur magique</b> : il te faut exactement 24 passages.</li>
          <li>Le bouton <b>🎨 Familles</b> colorie chaque groupe de cases reliées.</li>
        </ul>
        <p>Quand tu crois avoir fini : <b>✔ Valide mon labyrinthe</b>. Je regarde si tout est relié et s'il y a des boucles.</p>
        <div class="encadre defi">Avec les familles allumées : essaie de ne <b>jamais</b> casser un mur entre deux cases de la même couleur. Tu verras que tu tombes pile sur 24.</div>`,
      quand: { parfait(v, livre) { livre.reussir('parfait'); } },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi cases − 1 ?',
      texte: `<p>Au départ, tous les murs sont debout : chaque case est seule dans sa famille. Avec 25 cases, il y a <b>25 familles</b>.</p>
        <p>Chaque fois qu'on casse un mur, deux choses peuvent arriver :</p>
        <ul>
          <li>les deux cases sont de familles <b>différentes</b> : les familles fusionnent, il y en a <b>une de moins</b> ;</li>
          <li>elles sont de la <b>même</b> famille : elles étaient déjà reliées, on fabrique une <b>boucle</b>. Le nombre de familles ne bouge pas.</li>
        </ul>
        <p>Dans un labyrinthe parfait, il n'y a pas de boucle : chaque passage a donc fait <b>une</b> fusion. Et à la fin il reste <b>une seule</b> famille : on est passé de 25 à 1, c'est-à-dire 24 fusions.</p>
        <div class="encadre retiens">24 fusions = 24 passages = 25 − 1. C'est pour ça que le compteur tombe toujours juste : <b>passages = cases − 1</b>.</div>`,
      entree(app) { app.demo.titre('Un labyrinthe parfait 5 × 5'); const p = parfait(2, 5, 5); app.demo.montrer(p, { pion: false, visitees: false, familles: true }); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Le secret pour inventer',
      texte: `<p>Le compteur donne un super pouvoir : il suffit de vérifier <b>deux</b> choses sur trois.</p>
        <ul>
          <li>Tout est relié <b>et</b> passages = cases − 1 → il n'y a forcément <b>pas de boucle</b> (aucun passage n'a été gaspillé).</li>
          <li>Pas de boucle <b>et</b> passages = cases − 1 → <b>tout est relié</b> (chaque passage a fait une fusion, on arrive à 1 famille).</li>
        </ul>
        <p>Toutes les méthodes des autres livres sont des façons malignes de respecter <b>une seule consigne</b> :</p>
        <div class="encadre retiens">Ne casser un mur qu'entre <b>deux familles différentes</b>, et continuer jusqu'à ce qu'il n'en reste qu'<b>une</b>.</div>
        <div class="encadre">Pour être honnête : dans l'<a href="livre.html?l=labyrinthes/atelier-blocs">atelier à blocs</a>, le programme « naïf » (une case au hasard, puis un de ses voisins) respecte bien cette consigne, mais ce n'est <b>pas tout à fait</b> la méthode de Kruskal. Une case du bord a moins de voisins, alors ses murs sortent plus souvent : ses labyrinthes ont un peu plus de passages <b>le long du bord</b>. Le livre <a href="livre.html?l=labyrinthes/kruskal">Kruskal</a> le montre (« Aller plus vite ? »).</div>
        <p>Dans chaque livre, la page « Pourquoi ça marche toujours ? » montre comment la méthode s'y prend pour en être <b>sûre</b>, quels que soient les dés. Quand tu inventeras ta méthode, pose-toi la même question : <i>est-ce que c'est garanti, même avec des dés malchanceux ?</i></p>
        <p>À essayer : <a href="livre.html?l=labyrinthes/arbre-binaire">L'arbre binaire</a>, <a href="livre.html?l=labyrinthes/sidewinder">Le serpentin</a>, <a href="livre.html?l=labyrinthes/backtracker">Le fil d'Ariane</a>, et l'<a href="livre.html?l=labyrinthes/atelier-libre">Atelier libre</a>.</p>`,
      entree(app) {
        app.demo.titre('Une famille, aucune boucle');
        const p = parfait(2, 5, 5);
        app.demo.montrer(p, { pion: false, visitees: false, familles: true });
      },
    },
  ],
});

function grilleFamilles() {
  const p = new Plateau(4, 3);
  familles.preparer(p);
  return p;
}
function montrerFamilles(app, murs = []) {
  const p = app.compteurPlateau;
  const a = analyser(p.lab, 0);
  app.demo.montrer(p, { pion: false, murs, cases: Object.fromEntries(a.casesBoucle.map((c) => [c, 'boucle'])) });
  app.demo.info(`${a.nbFamilles} famille${a.nbFamilles > 1 ? 's' : ''} · ${a.passages} passage${a.passages > 1 ? 's' : ''}`);
}
