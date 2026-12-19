// SPDX-License-Identifier: LGPL-3.0-or-later
// La courbe de Hilbert : un seul couloir qui passe par toutes les cases, fabriqué avec quatre copies tournées.
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { ordreHilbert, labHilbert, quart, COULEURS_QUARTS } from '../boite/methodes/hilbert.js';
import { Plateau, nomCase } from '../boite/modele.js';
import { jugerCouloir } from '../boite/bizarres.js';

/** Un plateau « courbe de Hilbert » : couleurs des quarts, le couloir tracé jusqu'à la case n° jusqua */
function plateauHilbert(niveau, jusqua = Infinity, numeros = niveau <= 2) {
  const t = 2 ** niveau; const p = new Plateau(t, t); const lab = p.lab;
  const o = ordreHilbert(niveau).map(([x, y]) => lab.index(x, y));
  for (let c = 0; c < lab.n; c++) p.couleurs[c] = niveau >= 1 ? COULEURS_QUARTS[quart(lab, c)] : 0;
  const fin = Math.min(o.length, jusqua);
  for (let k = 0; k < fin; k++) {
    if (k > 0) lab.casser(o[k - 1], o[k]);
    if (numeros) p.numeros[o[k]] = k + 1;
  }
  p.pile = o.slice(0, fin);
  return p;
}

/** Les images de la recette : le niveau n − 1, puis ses 4 copies (sans portes), puis les 3 portes */
function recette(niveau) {
  const t = 2 ** niveau; const m = t / 2;
  const avant = ordreHilbert(niveau - 1);
  const o = ordreHilbert(niveau);
  const images = [];
  const vide = () => { const p = new Plateau(t, t); for (let c = 0; c < p.n; c++) p.couleurs[c] = COULEURS_QUARTS[quart(p.lab, c)]; return p; };
  const p = vide();
  // les copies une par une : chacune est un morceau de « o » de longueur m²
  const morceau = avant.length;
  for (let q = 0; q < 4; q++) {
    const cases = o.slice(q * morceau, (q + 1) * morceau).map(([x, y]) => p.lab.index(x, y));
    for (let k = 1; k < cases.length; k++) p.lab.casser(cases[k - 1], cases[k]);
    const im = p.copie(); im.pile = [];
    images.push({ plateau: im, texte: q, cases: { [cases[0]]: 'bon', [cases[cases.length - 1]]: 'attention' } });
  }
  for (let q = 1; q < 4; q++) {
    const a = o[q * morceau - 1]; const b = o[q * morceau];
    const ia = p.lab.index(a[0], a[1]); const ib = p.lab.index(b[0], b[1]);
    p.lab.casser(ia, ib);
    images.push({ plateau: p.copie(), porte: [ia, ib] });
  }
  const fin = p.copie(); fin.pile = o.map(([x, y]) => p.lab.index(x, y));
  images.push({ plateau: fin, fini: true });
  return { images, m };
}

const QUARTS = ['en haut à gauche, <b>retournée</b> : elle descend', 'en bas à gauche, telle quelle', 'en bas à droite, telle quelle', 'en haut à droite, <b>retournée dans l\'autre sens</b> : elle remonte'];

function montrerRecette(app, niveau) {
  const { images } = recette(niveau);
  app.demo.titre(`Le niveau ${niveau} = 4 copies du niveau ${niveau - 1}`);
  animerDemo(app, images, (im) => {
    const murs = im.porte ? [{ a: im.porte[0], b: im.porte[1], ton: 'bon' }] : [];
    app.demo.montrer(im.plateau, { pion: false, visitees: false, fil: !!im.fini, numeros: false, cases: im.cases, murs });
    if (typeof im.texte === 'number') app.demo.info(`Copie ${im.texte + 1} : ${QUARTS[im.texte]}`);
    else if (im.porte) app.demo.info(`Une porte entre ${nomCase(im.plateau.lab, im.porte[0])} et ${nomCase(im.plateau.lab, im.porte[1])}`);
    else app.demo.info('Un seul couloir, de A1 jusqu\'en haut à droite');
  }, 1100);
}

function boutonsNiveaux(app, action, niveaux = [1, 2, 3, 4]) {
  app.demo.barre.replaceChildren(...niveaux.map((n) => {
    const b = document.createElement('button');
    b.textContent = `Niveau ${n}`; b.className = 'petit'; b.dataset.niveau = n;
    b.onclick = () => { for (const x of app.demo.barre.children) x.setAttribute('aria-pressed', String(x === b)); action(n); };
    return b;
  }));
}

/** Quatre U pas tournés : les fins ne touchent pas les débuts */
function pasTourner(app, livre) {
  const p = new Plateau(4, 4); const lab = p.lab; const u = ordreHilbert(1);
  const debuts = []; const fins = [];
  for (const [bx, by] of [[0, 0], [0, 2], [2, 2], [2, 0]]) {
    const cs = u.map(([x, y]) => lab.index(bx + x, by + y));
    for (let k = 1; k < cs.length; k++) lab.casser(cs[k - 1], cs[k]);
    debuts.push(cs[0]); fins.push(cs[cs.length - 1]);
  }
  for (let c = 0; c < lab.n; c++) p.couleurs[c] = COULEURS_QUARTS[quart(lab, c)];
  const cases = {}; debuts.forEach((c) => { cases[c] = 'bon'; }); fins.forEach((c) => { cases[c] = 'attention'; });
  const fleches = [1, 2, 3].map((q) => [fins[q - 1], debuts[q]]);
  app.demo.titre('Quatre U, pas tournés');
  app.demo.montrer(p, { pion: false, cases, fleches });
  app.demo.info('Les fins ne touchent pas les débuts');
  livre.signaler('pasTourne');
}

/** Un serpent 6 × 6 : un seul couloir, ligne par ligne */
function serpent(app) {
  const p = new Plateau(6, 6); const lab = p.lab; const o = [];
  for (let y = 0; y < 6; y++) for (let k = 0; k < 6; k++) o.push(lab.index(y % 2 ? 5 - k : k, y));
  for (let k = 1; k < o.length; k++) lab.casser(o[k - 1], o[k]);
  p.pile = o;
  app.demo.titre('Un serpent 6 × 6');
  app.demo.montrer(p, { pion: false, fil: true });
  app.demo.info('Aussi un seul couloir, mais sans copies');
}

export default livreMethode({
  titre: 'La courbe de Hilbert',
  sousTitre: 'un seul couloir qui passe partout',
  methode,
  etabli: { compteur: true },
  decor: () => ({ visitees: false }),
  demo: { compteur: true },
  regarder: {
    colonnes: 4, lignes: 4, autre: false,
    intro: 'Une grille 4 × 4, découpée en <b>quatre quarts</b> de couleurs différentes. Le couloir part de <b>A1</b> (case n° 1). Appuie sur <b>Étape ▶</b>.',
    bilan: (p) => `${p.lab.nbPassages} passages pour ${p.lab.n} cases : un seul couloir, de A1 à D1.`,
  },
  atelier: {
    colonnes: 4, lignes: 4, outils: ['murs'], compteur: true, taille: true, tailles: [[2, 2], [4, 4], [8, 8]],
    titre: 'À toi de jouer', texteEffacer: '🧹 Tout effacer',
    decor: (p) => ({ cases: { 0: 'bon', [p.lab.colonnes - 1]: 'bon' } }),
    juger(p) {
      const lab = p.lab; const W = lab.colonnes;
      const v = jugerCouloir(lab, 0, W - 1);
      if (v.ok) {
        const h = labHilbert(Math.round(Math.log2(W)));
        const pareil = [...h.passages].every((k) => lab.passages.has(k));
        v.message += pareil ? '<br>🌀 Et c\'est <b>exactement</b> la courbe de Hilbert !'
          : '<br>C\'est un couloir qui passe partout… mais ce n\'est pas la courbe de Hilbert. Essaie avec les quatre copies tournées !';
        if (pareil) v.hilbert = true;
      }
      return v;
    },
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un couloir qui passe partout',
      texte: `<p>Voici un labyrinthe très bizarre : il n'a <b>aucun carrefour</b>. C'est un seul long couloir qui passe par <b>toutes</b> les cases, chacune <b>une seule fois</b>.</p>
        <p>Ce couloir a un nom : la <span class="mot" data-def="Un mathématicien allemand, David Hilbert, l'a dessinée en 1891.">courbe de Hilbert</span>. Les numéros donnent l'ordre de passage.</p>
        <button class="montre" data-action="tracer">Montre-moi le couloir se tracer</button>
        <p>Choisis un <b>niveau</b> sous la grille : 2 × 2, 4 × 4, 8 × 8, 16 × 16. Le fil rose suit le couloir.</p>
        <div class="encadre">Remarque : le couloir commence toujours en <b>A1</b> (en haut à gauche) et finit en haut à <b>droite</b>.</div>`,
      entree(app) {
        app.demo.titre('Niveau 2 : 4 × 4');
        const voir = (n) => { app.niveau = n; app.demo.titre(`Niveau ${n} : ${2 ** n} × ${2 ** n}`); app.demo.montrer(plateauHilbert(n), { pion: false, fil: true, numeros: n <= 2 }); };
        boutonsNiveaux(app, voir);
        voir(2);
      },
      actions: {
        tracer(app) {
          const n = app.niveau || 2; const t = 4 ** n;
          const images = []; const pas = Math.max(1, Math.round(t / 64));
          for (let k = 1; k <= t; k += pas) images.push(k);
          if (images[images.length - 1] !== t) images.push(t);
          animerDemo(app, images, (k) => app.demo.montrer(plateauHilbert(n, k), { pion: false, fil: true, numeros: n <= 2 }), n <= 2 ? 350 : 90);
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La recette : quatre copies',
      texte: `<p>Le secret de la courbe de Hilbert : chaque niveau est fait avec <b>quatre copies</b> du niveau d'avant.</p>
        <ol class="etapes-algo">
          <li>On coupe la grille en <b>quatre quarts</b>.</li>
          <li>Dans chaque quart, on met une copie du niveau d'avant. Les deux copies du <b>bas</b> sont telles quelles ; celle d'en haut à gauche est <b>retournée</b> pour descendre, celle d'en haut à droite est retournée dans l'autre sens pour <b>remonter</b>.</li>
          <li>La fin de chaque copie (orange) touche le début de la suivante (vert) : on les relie par <b>une seule porte</b>.</li>
        </ol>
        <button class="montre" data-action="recette">Montre-moi la recette</button>
        <p>Choisis le niveau à fabriquer sous la grille.</p>
        <div class="encadre">Une recette qui se sert d'elle-même, ça s'appelle une recette <span class="mot" data-def="Qui se répète à l'intérieur d'elle-même : pour faire le niveau 3, on a besoin du niveau 2, qui a besoin du niveau 1…">récursive</span>. Le niveau 0, c'est une seule case.</div>`,
      entree(app) {
        app.niveauRecette = 2;
        boutonsNiveaux(app, (n) => { app.niveauRecette = n; montrerRecette(app, n); }, [1, 2, 3, 4]);
        app.demo.titre('Le niveau 1 : un U');
        app.demo.montrer(plateauHilbert(1), { pion: false, fil: true });
      },
      actions: { recette(app) { montrerRecette(app, app.niveauRecette || 2); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Pourquoi tourner les copies ?',
      texte: `<p>Et si on mettait quatre copies <b>sans les tourner</b> ?</p>
        <div data-hypothese="pas-tourne"></div>
        <div data-quand="hypothese-pas-tourne" class="cache"><button class="montre" data-action="pasTourne">Remontre-moi quatre copies pas tournées</button></div>
        <div data-quand="pasTourne" class="cache"><p>Chaque copie finit en haut à droite de son quart (orange)… mais la copie suivante commence en haut à gauche du sien (vert), <b>loin</b> : il faudrait sauter par-dessus des cases. Les flèches rouges montrent les sauts impossibles.</p>
        <p>En <b>retournant</b> les copies du haut, on s'arrange pour que chaque fin touche le début suivant. C'est toute l'astuce !</p></div>`,
      entree(app) { app.demo.titre('Le niveau 1 : un U'); app.demo.montrer(plateauHilbert(1), { pion: false, fil: true }); },
      hypothese: (app, livre) => ({
        id: 'pas-tourne',
        question: 'Quatre copies de ce U, <b>toutes dans le même sens</b>, une par quart d\'une grille 4 × 4. Peut-on les relier en un seul couloir, avec une porte entre deux copies voisines ?',
        rappel: ['Le U commence en <b>haut à gauche</b> (A1) et finit en <b>haut à droite</b>.', 'Une porte relie deux cases <b>voisines</b> : la fin d\'une copie doit toucher le début de la suivante.'],
        choix: [{ v: 'oui', t: 'Oui, ça se relie', icone: '🔗' }, { v: 'non', t: 'Non, les bouts sont trop loin', icone: '↔️' }],
        pourquoi: [
          { v: 'bouts', t: 'Chaque copie finit à droite, la suivante commence à gauche de son quart', juste: true },
          { v: 'portes', t: 'On peut toujours ouvrir une porte entre deux quarts', retour: 'Une porte ne relie que deux cases <b>côte à côte</b>. Ici, la fin d\'une copie et le début de la suivante ne se touchent pas.' },
        ],
        reponse: 'non', motResultat: 'Ce qui arrive',
        reveler: () => pasTourner(app, livre),
      }),
      actions: {
        pasTourne(app, livre) { pasTourner(app, livre); },
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>Le niveau 2 se trace case par case. Appuie sur <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Les <b>quatre couleurs</b> : les quatre copies du niveau 1 (un petit U chacune).</li>
          <li>Les numéros : l'ordre de passage du couloir.</li>
          <li>Regarde bien quand le couloir <b>change de couleur</b> : c'est la seule porte entre deux copies.</li>
        </ul>
        <div data-hypothese="portes"></div>`,
      hypothese: () => ({
        id: 'portes',
        question: 'Du début (A1) à la fin (D1), combien de fois le couloir <b>changera-t-il de couleur</b> ?',
        rappel: ['Le niveau 2, ce sont <b>quatre copies</b> du niveau 1, une par quart (une couleur par quart).', 'Entre deux copies qui se suivent : <b>une seule porte</b>.'],
        nombre: { min: 0, max: 15, pas: 1, depart: 4, unite: 'fois' },
        tolerance: 0,
        pourquoi: [
          { v: 'quatre', t: 'Une fois par copie : 4', retour: 'On démarre déjà dans la première couleur : on ne change que <b>entre</b> deux copies. 4 copies → 3 portes.' },
          { v: 'entre', t: 'Une porte entre deux copies qui se suivent', juste: true },
        ],
        reponse: (pari, images) => {
          const p = images[images.length - 1].plateau;
          return [...p.lab.passages].filter((k) => { const [a, b] = k.split('-').map(Number); return quart(p.lab, a) !== quart(p.lab, b); }).length;
        },
        expliquer: () => '4 copies, reliées à la file : 3 portes, comme 4 wagons ont 3 attaches.',
        finFilm: false,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'Trace-la toi-même', vue: 'jeu',
      texte: `<p>Trace la courbe de Hilbert du niveau 2 (4 × 4) en cassant des murs. Elle doit aller de <b>A1</b> à <b>D1</b> (les cases vertes).</p>
        <ol class="etapes-algo">
          <li>Commence par le U <b>retourné</b> en haut à gauche : il descend.</li>
          <li>Puis le U en bas à gauche, le U en bas à droite…</li>
          <li>… et le U retourné en haut à droite, qui remonte jusqu'en D1.</li>
          <li>N'oublie pas les <b>portes</b> entre les copies !</li>
        </ol>
        <p>Puis <b>✔ Valide mon labyrinthe</b> : je vérifie que c'est un seul couloir, sans carrefour, qui passe par toutes les cases.</p>
        <div class="encadre defi">choisis <b>8 × 8</b> et trace le niveau 3 (quatre copies du niveau 2) !</div>`,
      quand: { parfait(v, livre) { if (v.hilbert) livre.reussir('hilbert'); } },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Chaque case, une seule fois',
      texte: `<p>Pourquoi le couloir passe-t-il par <b>toutes</b> les cases, chacune <b>une seule fois</b>, à tous les niveaux ?</p>
        <ul>
          <li><b>Niveau 0</b> : une case, on y passe une fois. Facile.</li>
          <li>Si le niveau d'avant passe une fois par chaque case de son carré, alors chaque copie passe une fois par chaque case de <b>son quart</b>.</li>
          <li>Les quatre quarts ne se chevauchent pas et couvrent toute la grille : chaque case est dans <b>un seul</b> quart, donc visitée <b>une seule fois</b>.</li>
          <li>Les copies sont reliées par <b>une seule porte</b>, de la fin de l'une au début de la suivante : un seul couloir, sans carrefour.</li>
        </ul>
        <p>Et ça recommence à chaque niveau : ça marche pour le niveau 1, donc pour le 2, donc pour le 3… pour toujours.</p>
        <button class="montre" data-action="compter">Montre-moi les numéros du niveau 3</button>
        <div class="encadre retiens">Un seul couloir, sans carrefour ni boucle, qui passe partout : c'est aussi un labyrinthe <b>parfait</b> ! Le compteur le confirme : cases − 1 passages. Mais c'est un labyrinthe très facile : on n'a jamais le choix.</div>`,
      entree(app) { app.demo.titre('Niveau 3 : 8 × 8'); app.demo.montrer(plateauHilbert(3), { pion: false, fil: true, numeros: false }); },
      actions: {
        compter(app) { app.demo.montrer(plateauHilbert(3, Infinity, true), { pion: false, fil: false }); app.demo.info('De 1 à 64 : chaque numéro une fois'); },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Et pour une grille 6 × 6 ?',
      texte: `<p>La recette coupe la grille en <b>quatre quarts égaux</b>, puis chaque quart en quatre, et ainsi de suite jusqu'à une seule case.</p>
        <p>Ça ne marche donc que pour les côtés 1, 2, 4, 8, 16, 32… (on double à chaque niveau). Ce sont les <span class="mot" data-def="2, 2 × 2 = 4, 2 × 2 × 2 = 8…">puissances de 2</span>.</p>
        <div data-hypothese="six"></div>
        <div data-quand="hypothese-six" class="cache"><button class="montre" data-action="serpent">Remontre-moi le serpent</button></div>
        <p>Des courbes comme celle de Hilbert servent pour de vrai : pour ranger des points d'une image ou d'une carte de façon que deux points proches sur le couloir soient aussi proches sur la grille.</p>`,
      entree(app) { app.demo.titre('Niveau 2'); app.demo.montrer(plateauHilbert(2), { pion: false, fil: true }); },
      hypothese: (app) => ({
        id: 'six',
        question: 'Pour une grille <b>6 × 6</b> (6 n\'est pas une puissance de 2), existe-t-il un couloir sans carrefour qui passe par <b>toutes</b> les cases, chacune une seule fois ?',
        rappel: ['La recette de Hilbert coupe en quatre quarts égaux, jusqu\'à une seule case : elle ne marche que pour 1, 2, 4, 8, 16…', 'Une autre recette peut exister.'],
        choix: [{ v: 'oui', t: 'Oui, avec une autre forme', icone: '🐍' }, { v: 'non', t: 'Non, impossible', icone: '🚫' }],
        pourquoi: [
          { v: 'serpent', t: 'Un serpent qui fait des allers-retours, ligne par ligne', juste: true },
          { v: 'puissance', t: 'Il faut une puissance de 2', retour: 'Pour la <b>courbe de Hilbert</b>, oui. Mais d\'autres couloirs n\'ont pas besoin de quarts égaux.' },
        ],
        reponse: 'oui', motResultat: 'La réponse',
        reveler: () => serpent(app),
      }),
      actions: {
        serpent(app) { serpent(app); },
      },
    },
  ],
});
