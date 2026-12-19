// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe tressé : un labyrinthe parfait dont on supprime les culs-de-sac. Des boucles, exprès.
import { hasardGraine } from '../../../commun/outils.js';
import { livreMethode, animerDemo } from '../boite/livre-methode.js';
import methode, { tresser } from '../boite/methodes/tresse.js';
import { Plateau, analyser, chemin, nomCase } from '../boite/modele.js';
import { labyrintheParfait, culsDeSac, suivreMur } from '../boite/bizarres.js';
import { variante, passagesFin } from '../boite/hypotheses.js';

const plateauDe = (lab) => { const p = new Plateau(lab.colonnes, lab.lignes); p.lab = lab; return p; };
const parfait = (g = 4) => labyrintheParfait(6, 6, g);
const tresse = (g = 4) => tresser(parfait(g), hasardGraine(g));
const orange = (lab) => Object.fromEntries(culsDeSac(lab).map((c) => [c, 'attention']));

/** Toucher deux cases : le plus court chemin en vert, et un autre chemin (s'il existe) en bleu */
function deuxChemins(app, lab, base = {}) {
  let premiere = null;
  const p = plateauDe(lab);
  app.demo.montrer(p, { pion: false, cible: 'cases', ...base });
  app.demo.info('Touche une case de départ…');
  app.surCaseDemo = (c) => {
    if (premiere === null) { premiere = c; app.demo.montrer(p, { pion: false, cible: 'cases', ...base, cases: { [c]: 'attention' } }); app.demo.info(`Départ : <b>${nomCase(lab, c)}</b>. Touche une case d'arrivée…`); return; }
    const ch = chemin(lab, premiere, c);
    let autre = null;
    for (let k = 0; ch && k < ch.length - 1 && !autre; k++) { lab.fermer(ch[k], ch[k + 1]); autre = chemin(lab, premiere, c); lab.casser(ch[k], ch[k + 1]); }
    const cases = {};
    if (autre) for (const x of autre) cases[x] = 'choix';
    for (const x of ch) cases[x] = 'bon';
    cases[premiere] = 'attention'; cases[c] = 'attention';
    const fl = (t) => t.slice(0, -1).map((x, k) => [x, t[k + 1]]);
    app.demo.montrer(p, { pion: false, cible: 'cases', ...base, cases, fleches: [...fl(ch), ...(autre ? fl(autre) : [])] });
    app.demo.info(autre ? `<b>Deux</b> chemins de ${nomCase(lab, premiere)} à ${nomCase(lab, c)} : un vert, un bleu.` : `Un seul chemin, ${ch.length - 1} pas.`);
    premiere = null;
  };
}

/** Les culs-de-sac du labyrinthe parfait, en orange */
function voirCuls(app, livre) {
  const lab = parfait(); app.demo.montrer(plateauDe(lab), { pion: false, cases: orange(lab) });
  app.demo.info(`${culsDeSac(lab).length} culs-de-sac`); livre.signaler('voir');
}

/** Le tressage en accéléré, mur par mur */
function tresserDemo(app, livre) {
  const { ouverts } = tresse();
  const lab = parfait();
  const images = [null, ...ouverts];
  app.demo.titre('On tresse…');
  const murs = [];
  animerDemo(app, images, (o) => {
    if (o) { lab.casser(o[0], o[1]); murs.push({ a: o[0], b: o[1], ton: 'bon' }); }
    app.demo.montrer(plateauDe(lab), { pion: false, cases: orange(lab), murs });
    app.demo.info(`${culsDeSac(lab).length} culs-de-sac`);
  }, 650);
  livre.signaler('tresse');
}

/** Un labyrinthe tressé où la main droite tourne en rond sans trouver le trésor */
function piegeMainDroite() {
  for (let g = 1; g < 200; g++) {
    const lab = tresse(g).lab;
    const tour = suivreMur(lab, 0, null, 'est');
    const oubliees = [];
    for (let c = 0; c < lab.n; c++) if (!tour.visitees.has(c)) oubliees.push(c);
    if (oubliees.length >= 3) {
      // le trésor : la case oubliée la plus proche du centre
      const centre = (c) => Math.abs(lab.x(c) - 2.5) + Math.abs(lab.y(c) - 2.5);
      oubliees.sort((x, y) => centre(x) - centre(y));
      return { g, lab, tresor: oubliees[0], oubliees };
    }
  }
  return null;
}

function promenade(app, lab, tresor, titre, quandFini) {
  const tour = suivreMur(lab, 0, tresor, 'est');
  const etapes = tour.trace.map((_, k) => k + 1);
  app.demo.titre(titre);
  animerDemo(app, etapes, (k) => {
    const p = plateauDe(lab); p.pile = tour.trace.slice(0, k); p.courante = tour.trace[k - 1];
    const fini = k === tour.trace.length;
    app.demo.montrer(p, { fil: true, cases: { [tresor]: fini && tour.arrive ? 'bon' : 'erreur' } });
    app.demo.info(!fini ? `${k} pas…` : tour.arrive ? `Trésor trouvé en ${k - 1} pas !` : `Revenu au départ après ${k - 1} pas : le trésor (en rouge) n'a jamais été atteint.`);
    if (fini && quandFini) quandFini(tour);
  }, 140);
  return tour;
}

export default livreMethode({
  titre: 'Le labyrinthe tressé',
  sousTitre: 'plus de culs-de-sac, des boucles exprès',
  methode,
  etabli: { des: [{ de: 'direction' }], compteur: true },
  decor: (im) => ({ pion: false, cases: im.etape && im.etape.montrer ? undefined : orange(im.plateau.lab) }),
  demo: { compteur: true },
  regarder: {
    colonnes: 6, lignes: 6, graine: 4,
    intro: 'On va partir d\'un labyrinthe parfait 6 × 6. Appuie sur <b>Étape ▶</b>.',
    bilan: (p) => { const a = analyser(p.lab); return `Plus aucun cul-de-sac. ${a.passages} passages pour ${a.cases} cases : c'est ${a.passages - a.cible} de plus que cases − 1, donc ${a.nbBoucles} boucles.`; },
  },
  atelier: {
    colonnes: 6, lignes: 6, outils: ['murs'], compteur: true, titre: 'À toi de jouer', texteEffacer: '🎲 Un autre labyrinthe',
    grille: (c, l) => { const p = new Plateau(c, l); p.lab = labyrintheParfait(c, l, Math.floor(Math.random() * 9999) + 1); return p; },
    decor: (p) => ({ cases: orange(p.lab) }),
    juger(p) {
      const lab = p.lab; const a = analyser(lab, 0); const cs = culsDeSac(lab);
      const ok = a.relie && cs.length === 0;
      const cases = {};
      for (const c of a.nonAtteintes) cases[c] = 'loin';
      for (const c of cs) cases[c] = 'attention';
      const ouverts = a.passages - a.cible;
      const lignes = [
        a.relie ? '✅ Tout est relié.' : `❌ ${a.nonAtteintes.length} case(s) en violet sont coupées du reste : as-tu remis un mur ?`,
        cs.length ? `❌ Il reste ${cs.length} cul${cs.length > 1 ? 's' : ''}-de-sac (en orange).` : '✅ Plus aucun cul-de-sac.',
        `🔁 ${a.nbBoucles} boucle${a.nbBoucles > 1 ? 's' : ''} : ${a.passages} passages au lieu de ${a.cible}.`,
      ];
      if (ok) lignes.push(`Tu as ouvert ${ouverts} mur${ouverts > 1 ? 's' : ''}. Défi : pouvais-tu en ouvrir moins ? (Un mur entre deux culs-de-sac en supprime deux d'un coup !)`);
      return { parfait: ok, analyse: a, message: (ok ? '<b>Bravo, ton labyrinthe est tressé !</b><br>' : '<b>Pas encore tressé.</b><br>') + lignes.join('<br>'), ton: ok ? 'bon' : 'erreur', decor: { cases } };
    },
  },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Des culs-de-sac partout',
      texte: `<p>Dans un labyrinthe parfait, il y a beaucoup de <b>culs-de-sac</b> : des cases qui n'ont qu'<b>une seule sortie</b>. Quand on y arrive, il faut faire demi-tour.</p>
        <div data-hypothese="culs"></div>
        <div data-quand="hypothese-culs" class="cache"><button class="montre" data-action="voir">Remontre-moi les culs-de-sac</button></div>
        <div data-quand="voir" class="cache"><p>Les cases <b>orange</b> sont des culs-de-sac. Pour les trouver, il suffit de compter les passages d'une case : <b>un seul</b> → cul-de-sac.</p></div>
        <p>Un labyrinthe <span class="mot" data-def="Comme une tresse de cheveux : les chemins se croisent et se rejoignent.">tressé</span>, c'est un labyrinthe <b>sans aucun cul-de-sac</b>. On ne peut jamais être coincé : on peut toujours continuer à avancer.</p>`,
      entree(app) { app.demo.titre('Un labyrinthe parfait'); app.demo.montrer(plateauDe(parfait()), { pion: false }); },
      hypothese: (app, livre) => ({
        id: 'culs',
        question: 'Regarde le labyrinthe à droite. Combien a-t-il de <b>culs-de-sac</b> ?',
        rappel: ['Un cul-de-sac : une case avec <b>une seule</b> sortie (trois murs autour d\'elle).'],
        nombre: { min: 0, max: 20, pas: 1, depart: 10, unite: 'culs-de-sac' },
        tolerance: 1,
        pourquoi: [
          { v: 'compter', t: 'J\'ai cherché les cases fermées de trois côtés', juste: true },
          { v: 'coins', t: 'Les coins sont toujours des culs-de-sac', retour: 'Pas forcément : un coin a déjà deux murs du bord, mais il peut avoir deux sorties. Il faut compter ses passages.' },
        ],
        reponse: culsDeSac(parfait()).length,
        reveler: () => voirCuls(app, livre),
      }),
      actions: { voir(app, livre) { voirCuls(app, livre); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Tresser : ouvrir les culs-de-sac',
      texte: `<p>La recette est très simple :</p>
        <ol class="etapes-algo">
          <li>On part d'un labyrinthe <b>parfait</b>.</li>
          <li>On regarde les cases dans l'ordre de lecture.</li>
          <li>Si la case est un <b>cul-de-sac</b>, on casse un de ses murs fermés, au hasard (le dé des directions ; on relance pour un bord).</li>
        </ol>
        <p>La case a maintenant deux sorties : ce n'est plus un cul-de-sac.</p>
        <div data-hypothese="murs-ouverts"></div>
        <div data-quand="hypothese-murs-ouverts" class="cache"><button class="montre" data-action="tresser">Remontre-moi</button></div>
        <div data-quand="tresse" class="cache"><p>Chaque mur cassé est en vert. Parfois, un seul mur supprime <b>deux</b> culs-de-sac d'un coup : quand il sépare deux culs-de-sac !</p></div>`,
      entree(app) { app.demo.titre('Un labyrinthe parfait'); const lab = parfait(); app.demo.montrer(plateauDe(lab), { pion: false, cases: orange(lab) }); },
      hypothese: (app, livre) => ({
        id: 'murs-ouverts',
        question: `Ce labyrinthe a <b>${culsDeSac(parfait()).length}</b> culs-de-sac (en orange). Combien de murs va-t-on casser pour le tresser ?`,
        rappel: ['Chaque cul-de-sac reçoit <b>une</b> sortie de plus.', 'Si le mur cassé sépare <b>deux</b> culs-de-sac, il les supprime tous les deux d\'un coup.'],
        nombre: { min: 0, max: 12, pas: 1, depart: 6, unite: 'murs' },
        tolerance: 0,
        pourquoi: [
          { v: 'un-par-cul', t: 'Un mur par cul-de-sac', juste: tresse().ouverts.length === culsDeSac(parfait()).length },
          { v: 'moins', t: 'Moins, si deux culs-de-sac se touchent', juste: tresse().ouverts.length < culsDeSac(parfait()).length },
        ],
        reponse: tresse().ouverts.length,
        expliquer: (r) => (r === culsDeSac(parfait()).length ? 'Ici, aucun mur ne séparait deux culs-de-sac : un mur par cul-de-sac.' : 'Un mur séparait deux culs-de-sac : il en a supprimé deux d\'un coup.'),
        reveler: () => tresserDemo(app, livre),
      }),
      actions: {
        tresser(app, livre) { tresserDemo(app, livre); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Ce n\'est plus un labyrinthe parfait',
      texte: `<p>Souviens-toi des deux règles d'un labyrinthe parfait : <b>1. tout est relié</b> ; <b>2. pas de boucle</b>.</p>
        <div data-hypothese="tresse-parfait"></div>
        <div data-quand="hypothese-tresse-parfait" class="cache"><ul>
          <li>Règle 1 : toujours vraie. On n'a fait que <b>casser</b> des murs, jamais en remettre : ce qui était relié le reste.</li>
          <li>Règle 2 : <b>cassée</b> ! Les cases en rouge sont sur des boucles.</li>
        </ul>
        <p>Essaie : <b>touche une case</b>, puis une autre. Souvent, il y a maintenant <b>deux chemins</b> (vert et bleu).</p>
        <div class="encadre">Le compteur magique le dit aussi : il y a plus de passages que cases − 1. Chaque passage en trop fait une boucle.</div></div>`,
      entree(app) { app.demo.titre('Le labyrinthe tressé'); app.demo.montrer(plateauDe(tresse().lab), { pion: false }); },
      hypothese: (app) => variante({
        id: 'tresse-parfait',
        question: 'Le labyrinthe parfait est maintenant <b>tressé</b> (plus de culs-de-sac). Est-il encore parfait ?',
        reponse: 'boucle',
        pourquoi: [
          { v: 'casser', t: 'On a cassé des murs entre des cases déjà reliées', juste: true },
          { v: 'remettre', t: 'On a pu couper une partie', retour: 'On n\'a fait que <b>casser</b> des murs, jamais en remettre : ce qui était relié le reste.' },
        ],
        reveler: () => {
          const lab = tresse().lab; const a = analyser(lab, 0);
          deuxChemins(app, lab, { cases: Object.fromEntries(a.casesBoucle.map((c) => [c, 'boucle'])) });
        },
      }),
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Regarde, pas à pas', vue: 'film',
      texte: `<p>Appuie sur <b>Étape ▶</b> et lis la bulle.</p>
        <ul>
          <li>Les cases <b>orange</b> : les culs-de-sac qui restent.</li>
          <li>Les cases <b>en pointillés bleus</b> : les voisines vers lesquelles on peut ouvrir un mur.</li>
          <li>Le mur <b>vert</b> : celui qu'on vient de casser.</li>
        </ul>
        <div data-hypothese="passages"></div>
        <div data-quand="hypothese-passages" class="cache"><p>Remarque : on ne fabrique <b>jamais</b> de nouveau cul-de-sac, puisqu'on ne fait qu'ajouter des sorties. Quand on a fini la dernière case, il n'en reste plus aucun.</p></div>`,
      hypothese: () => ({
        id: 'passages',
        question: 'Le film part d\'un labyrinthe parfait 6 × 6, puis le tresse. À la fin, combien de <b>passages</b> affichera le compteur ?',
        rappel: ['Un labyrinthe parfait de 36 cases a <b>35</b> passages (cases − 1).', 'Tresser casse un mur par cul-de-sac (moins si deux culs-de-sac se touchent). Les parfaits 6 × 6 de ce livre ont souvent 4 à 8 culs-de-sac.'],
        nombre: { min: 30, max: 60, pas: 1, depart: 35, unite: 'passages' },
        tolerance: 2,
        pourquoi: [
          { v: 'plus', t: '35, plus un passage par mur cassé', juste: true },
          { v: 'magique', t: 'Le compteur magique : 35', retour: 'Le compteur magique ne vaut que pour un labyrinthe <b>parfait</b>. Chaque mur cassé en plus ajoute un passage… et une boucle.' },
        ],
        reponse: (pari, images) => passagesFin(images),
        expliquer: (r) => `${r} passages = 35 + ${r - 35} murs cassés : ${r - 35} boucles.`,
      }),
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'À toi de tresser', vue: 'jeu',
      texte: `<p>Voici un labyrinthe parfait 6 × 6. Ses culs-de-sac sont en <b>orange</b>.</p>
        <p>Casse des murs jusqu'à ce qu'il n'y ait <b>plus aucune case orange</b>. Puis <b>✔ Valide mon labyrinthe</b>.</p>
        <ul>
          <li>Attention à ne pas <b>remettre</b> un mur : tu pourrais couper le labyrinthe en deux !</li>
          <li><b>🎲 Un autre labyrinthe</b> en donne un nouveau.</li>
        </ul>
        <div class="encadre defi">Essaie d'ouvrir <b>le moins de murs possible</b>. Astuce : cherche deux culs-de-sac côte à côte.</div>`,
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Toujours relié, jamais parfait',
      texte: `<p>Pourquoi est-on <b>sûr</b> du résultat ?</p>
        <ul>
          <li><b>Plus de cul-de-sac</b> : chaque cul-de-sac reçoit une deuxième sortie, et casser un mur ne fait jamais <b>perdre</b> de sortie. Donc aucun nouveau cul-de-sac n'apparaît.</li>
          <li><b>Tout est relié</b> : le labyrinthe de départ l'était, et casser un mur ne coupe jamais rien.</li>
          <li><b>Une boucle par mur cassé</b> : les deux cases étaient <b>déjà reliées</b> (tout est relié !). Le livre <a href="livre.html?l=labyrinthes/secret">Le secret</a> l'explique : casser un mur entre deux cases de la <b>même famille</b> fait une boucle.</li>
        </ul>
        <button class="montre" data-action="boucles">Montre-moi les boucles</button>
        <div class="encadre retiens">Labyrinthe tressé : passages = cases − 1 + murs ouverts. Il respecte la règle 1 (tout relié) mais pas la règle 2 (pas de boucle) : il n'est <b>plus parfait</b>, exprès.</div>`,
      entree(app) { app.demo.titre('Le labyrinthe tressé'); app.demo.montrer(plateauDe(tresse().lab), { pion: false }); },
      actions: {
        boucles(app) {
          const lab = tresse().lab; const a = analyser(lab, 0);
          app.demo.montrer(plateauDe(lab), { pion: false, cases: Object.fromEntries(a.casesBoucle.map((c) => [c, 'boucle'])) });
          app.demo.info(`${a.nbBoucles} murs ouverts = ${a.nbBoucles} boucles`);
        },
      },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi c\'est plus difficile',
      texte: `<p>Dans un labyrinthe parfait, il existe un truc imbattable : poser la <b>main droite sur le mur</b> et ne jamais la lâcher. On finit par passer <b>partout</b>, donc on trouve forcément le trésor.</p>
        <button class="montre" data-action="parfait">Main droite dans le labyrinthe parfait</button>
        <p>Pourquoi ça marche ? Dans un labyrinthe parfait, tous les murs sont <b>accrochés au bord</b> : en suivant le mur, on fait le tour de tous les murs, donc on longe toutes les cases.</p>
        <p>Dans un labyrinthe tressé, certains murs sont des <b>îlots</b>, détachés du bord. La main droite fait le tour de l'extérieur… et ne va jamais autour des îlots.</p>
        <div data-hypothese="main-droite"></div>
        <div data-quand="hypothese-main-droite" class="cache"><button class="montre" data-action="tresse">Remontre-moi la main droite dans le labyrinthe tressé</button></div>
        <div data-quand="rate" class="cache"><p>Raté ! On est revenu au départ sans jamais trouver le trésor. Et l'autre truc, « boucher les culs-de-sac », ne marche plus non plus : il n'y en a aucun ! Pour s'en sortir, il faut une vraie méthode, comme marquer les endroits déjà visités.</p></div>`,
      entree(app) { app.demo.titre('Où est le trésor ?'); const t = piegeMainDroite(); app.piege = t; app.demo.montrer(plateauDe(t.lab), { pion: false, cases: { [t.tresor]: 'erreur' } }); app.demo.info(`Le trésor est en <b>${nomCase(t.lab, t.tresor)}</b>`); },
      hypothese: (app, livre) => ({
        id: 'main-droite',
        question: 'Dans ce labyrinthe tressé, on part de A1, la main droite sur le mur. Trouvera-t-on le trésor ?',
        rappel: ['La main droite longe les murs <b>accrochés</b> à celui qu\'elle touche.', 'Dans un labyrinthe tressé, certains murs sont des <b>îlots</b>, détachés du bord.'],
        choix: [{ v: 'trouve', t: 'Oui, on finit par le trouver', icone: '💎' }, { v: 'rate', t: 'Non, on revient au départ sans lui', icone: '🔄' }],
        pourquoi: [
          { v: 'ilot', t: 'Le trésor est près d\'un îlot, loin des murs du bord', juste: true },
          { v: 'partout', t: 'La main droite passe toujours partout', retour: 'Seulement dans un labyrinthe <b>parfait</b>, où tous les murs sont accrochés au bord.' },
        ],
        reponse: 'rate', motResultat: 'Ce qui arrive',
        reveler: (pari, { restaure }) => new Promise((ok) => {
          const t = app.piege || piegeMainDroite();
          promenade(app, t.lab, t.tresor, 'Labyrinthe tressé : main droite sur le mur', (tour) => { if (!tour.arrive) livre.signaler('rate'); ok(); });
          if (restaure) ok();
        }),
      }),
      actions: {
        parfait(app) { const t = app.piege || piegeMainDroite(); promenade(app, labyrintheParfait(6, 6, t.g), t.tresor, 'Labyrinthe parfait : main droite sur le mur'); },
        tresse(app, livre) {
          const t = app.piege || piegeMainDroite();
          promenade(app, t.lab, t.tresor, 'Labyrinthe tressé : main droite sur le mur', (tour) => { if (!tour.arrive) livre.signaler('rate'); });
        },
      },
    },
  ],
});
