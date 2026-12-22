// SPDX-License-Identifier: LGPL-3.0-or-later
// Le labyrinthe qui pousse tout seul : l'automate cellulaire Mazectric (B3/S1234).
// C'est le CONTRE-EXEMPLE du rayon : aucune garantie. On mesure (mêmes questions que partout),
// puis on répare en 4 étapes : le cadre, relier les couloirs, la tresse, le chemin.
import { el } from '../../../commun/outils.js';
import {
  Cellules, REGLES, nomRegle, semer, generation, pousser, mesurer, casesMesure, versCellules,
  toutReparer, creerEtabliCellules, creerMesures, creerLecteur,
} from '../boite/cellules.js';
import { creerDessin } from '../boite/dessin.js';
import { Plateau } from '../boite/modele.js';
import { labyrintheParfait } from '../boite/bizarres.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { variante } from '../boite/hypotheses.js';

const TAILLE = 31;
const GRAINE = 7;
const plateauDe = (lab) => { const p = new Plateau(lab.colonnes, lab.lignes); p.lab = lab; return p; };

/** Ce que l'automate devient : une phrase */
function phraseFin(r) {
  if (r.fin === 'fige') return 'Plus rien ne bouge : le labyrinthe est <b>figé</b>.';
  if (r.fin === 'cycle') return `Il ne s'arrête jamais : il <b>tourne en rond</b>, la même image revient toutes les ${r.periode} générations. On s'arrête là.`;
  return 'Il bouge encore… on s\'arrête là.';
}

/** Le verdict d'une mesure, avec les issues de variante() : parfait, boucle, coupe ou deux */
const issue = (m) => (m.relie ? (m.nbBoucles ? 'boucle' : 'parfait') : (m.nbBoucles ? 'deux' : 'coupe'));

/** Hypothèse d'abord : une case à prédire (un mur serré, qui s'écroulera), la plus proche du centre */
function caseAPredire(g) {
  const cx = (g.colonnes - 1) / 2; const cy = (g.lignes - 1) / 2;
  let meilleure = null; let d = Infinity;
  for (let i = 0; i < g.mur.length; i++) {
    if (!g.mur[i] || g.murs8(i) < 5) continue;
    const x = i % g.colonnes; const y = Math.floor(i / g.colonnes);
    const e = (x - cx) ** 2 + (y - cy) ** 2;
    if (e < d) { d = e; meilleure = i; }
  }
  return meilleure;
}

/** Ce qu'une cellule devient avec la règle, expliqué */
function expliquer(g, i, regle) {
  const v = g.murs8(i);
  if (g.mur[i]) {
    return regle.survie.includes(v)
      ? `Un <b>mur</b> avec <b>${v}</b> voisin${v > 1 ? 's' : ''} mur${v > 1 ? 's' : ''} (en orange). ${v} est dans S = {${regle.survie.join(', ')}} : il <b>survit</b>, il reste un mur.`
      : `Un <b>mur</b> avec <b>${v}</b> voisin${v > 1 ? 's' : ''} mur${v > 1 ? 's' : ''} (en orange). ${v} n'est pas dans S = {${regle.survie.join(', ')}} : il <b>s'écroule</b>, il devient du sol.`;
  }
  return regle.naissance.includes(v)
    ? `Du <b>sol</b> avec <b>${v}</b> voisins murs (en orange). ${v} est dans B = {${regle.naissance.join(', ')}} : un mur y <b>naît</b> !`
    : `Du <b>sol</b> avec <b>${v}</b> voisin${v > 1 ? 's' : ''} mur${v > 1 ? 's' : ''} (en orange). ${v} n'est pas dans B = {${regle.naissance.join(', ')}} : il reste du sol.`;
}

/** Le même labyrinthe 4 × 4 dans les deux grilles */
function automateDeux(app, livre) {
  const lab = labyrintheParfait(4, 4, 6);
  app.etabli.cote.prepend(app.petitBoite);
  app.petit.dessiner(plateauDe(lab), { pion: false, axes: false });
  app.etabli.titre('Le même labyrinthe, en cellules');
  app.montrer(versCellules(lab));
  livre.signaler('deux');
}

/** 20 graines au hasard, mesurées : renvoie le nombre de parfaits */
function automateStats(app, livre) {
  let relies = 0; let sansBoucle = 0; let parfaits = 0; const lignes = [];
  for (let g = 1; g <= 20; g++) {
    const r = pousser(semer(TAILLE, TAILLE, 100 + g, 'carre'), REGLES.mazectric, 120);
    const m = mesurer(r.images[r.images.length - 1].grille);
    if (m.relie) relies++; if (m.nbBoucles === 0) sansBoucle++; if (m.relie && m.nbBoucles === 0) parfaits++;
    lignes.push(m.morceaux);
  }
  app.etabli.info('20 graines essayées');
  livre.dire(`Sur <b>20</b> graines : <b>${relies}</b> tout relié${relies > 1 ? 's' : ''}, <b>${sansBoucle}</b> sans boucle, <b>${parfaits}</b> parfait${parfaits > 1 ? 's' : ''}.<br>Nombre de morceaux à chaque fois : ${lignes.join(', ')}.`, parfaits ? '' : 'attention');
  livre.signaler('stats');
  return parfaits;
}

// ---------------------------------------------------------------------------
// L'appli : un établi de cellules, un panneau de mesures, un lecteur pas à pas
// ---------------------------------------------------------------------------
function monter(zone, livre) {
  const app = { livre, regle: { ...REGLES.mazectric }, forme: 'carre', graine: GRAINE, choix: 'tresse' };
  app.etabli = creerEtabliCellules({ surCase: (i) => app.surCase && app.surCase(i) });
  app.mesures = creerMesures();
  app.etabli.cote.append(app.mesures.el);
  app.lecteur = creerLecteur({ livre, vitesse: 500 });
  app.petit = creerDessin();
  app.petitBoite = el('div', { class: 'panneau petit-lab' }, el('div', { class: 'panneau-titre' }, 'Murs entre les cases'), app.petit.el);
  zone.append(app.etabli.el);

  /** L'exemple : une graine au hasard au milieu, Mazectric, jusqu'au bout */
  app.exemple = () => app._exemple || (app._exemple = pousser(semer(TAILLE, TAILLE, GRAINE, 'carre'), REGLES.mazectric));
  /** La grille à réparer : celle que l'enfant a fait pousser, sinon la fin de l'exemple */
  app.base = () => app.maGrille || app.exemple().images[app.exemple().images.length - 1].grille;
  app.reparations = () => {
    const base = app.base();
    if (!app._rep || app._rep.base !== base || app._rep.choix !== app.choix) app._rep = { base, choix: app.choix, r: toutReparer(base, app.choix) };
    return app._rep.r;
  };
  app.vider = (titre = '') => {
    app.lecteur.stop(); if (app.minuteur) { clearInterval(app.minuteur); app.minuteur = null; }
    app.etabli.titre(titre); app.etabli.info('');
    app.etabli.barre.replaceChildren(); app.etabli.dessous.replaceChildren(); app.etabli.el.classList.remove('avec-reglages');
    app.petitBoite.remove(); app.mesures.el.classList.remove('cache'); app.mesures.montrer(null);
    app.surCase = null; app.lecteur.quandFini = null;
  };
  /** Montre une grille avec ses mesures */
  app.montrer = (g, decor = {}, mesure = true) => {
    app.etabli.montrer(g, decor);
    app.mesures.montrer(mesure ? mesurer(g) : null);
  };
  return app;
}

/** Une page « réparation » n° k (1 à 4) */
function pageReparation(k, titre, texte, actions = {}) {
  const reparer = (app, livre) => {
    const r = app.reparations().resultats[k - 1];
    app.etabli.titre(`Étape ${k} : ${titre.replace(/^\d\) /, '')}`);
    app.lecteur.quandFini = () => livre.signaler(`repare${k}`);
    app.lecteur.charger(r.images, (im) => app.montrer(im.grille, { cases: im.cases, familles: im.familles, chemin: im.chemin, portes: k === 4 || !!im.chemin }));
  };
  return {
    chapitre: 'Réparer', titre, texte,
    entree(app) {
      app.vider(`Avant l'étape ${k}`);
      const r = app.reparations();
      app.montrer(r.etapes[k - 1], { portes: k === 4 });
      app.etabli.info(app.maGrille ? 'Ton labyrinthe' : 'Le labyrinthe de l\'exemple');
      app.etabli.barre.append(app.lecteur.el);
      app.lecteur.charger([{ grille: r.etapes[k - 1] }], (im) => app.montrer(im.grille, { portes: k === 4 }));
    },
    actions: {
      reparer,
      // les actions en plus reçoivent de quoi lancer la réparation : f(app, livre, reparer)
      ...Object.fromEntries(Object.entries(actions).map(([nom, f]) => [nom, (app, livre) => f(app, livre, () => reparer(app, livre))])),
    },
  };
}

export default {
  titre: 'Le labyrinthe qui pousse tout seul',
  sousTitre: 'un automate cellulaire… et aucune garantie',
  monter,
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Un labyrinthe qui pousse',
      texte: `<p>Et si un labyrinthe <b>poussait tout seul</b>, comme une plante ? Sans personne pour décider où mettre les murs ?</p>
        <p>On prend une grande grille. Chaque case est soit un <b>mur</b> (noir), soit du <b>sol</b> (blanc). On pose quelques murs au hasard au milieu. Puis, à chaque <span class="mot" data-def="Un « tour » : toutes les cases changent en même temps.">génération</span>, chaque case regarde ses <b>8 voisines</b> et suit une règle toute simple.</p>
        <button class="montre" data-action="pousser">Montre-moi le labyrinthe pousser</button>
        <div data-quand="pousse" class="cache"><p>Les murs <b>jaunes</b> viennent de naître. Le labyrinthe grandit tout seul vers les bords, avec de longs couloirs droits.</p></div>
        <p>Ce genre de règle s'appelle un <span class="mot" data-def="Une grille de cases qui changent toutes en même temps, chacune en ne regardant que ses voisines.">automate cellulaire</span>. Celle-ci s'appelle <b>Mazectric</b>.</p>`,
      entree(app) { app.vider('Mazectric'); const e = app.exemple(); app.montrer(e.images[0].grille, {}, false); app.etabli.info('Génération 0'); },
      actions: {
        pousser(app, livre) {
          const e = app.exemple(); let k = 0;
          if (app.minuteur) clearInterval(app.minuteur);
          app.minuteur = setInterval(() => {
            const im = e.images[k];
            app.montrer(im.grille, { nes: im.nes }, false); app.etabli.info(`Génération ${im.gen}`);
            if (++k >= e.images.length) { clearInterval(app.minuteur); app.minuteur = null; }
          }, 110);
          livre.signaler('pousse');
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Deux sortes de grilles',
      texte: `<p>Attention, cette grille n'est <b>pas</b> comme celle des autres livres !</p>
        <ul>
          <li>Dans les autres livres, les <b>murs sont entre les cases</b> : des traits fins qu'on casse.</li>
          <li>Ici, <b>chaque case est un mur ou du sol</b>. Un mur est une case entière, toute noire.</li>
        </ul>
        <div data-hypothese="cellules"></div>
        <div data-quand="hypothese-cellules" class="cache"><button class="montre" data-action="deux">Remontre-moi le même labyrinthe dans les deux grilles</button></div>
        <div data-quand="deux" class="cache"><p>Le petit labyrinthe 4 × 4 (à droite) devient une grille de 9 × 9 cellules : chaque case devient une cellule de sol, chaque mur une cellule de mur, et il faut un mur aux coins entre les murs. 4 cases → 2 × 4 + 1 = 9 cellules.</p>
        <p>Les mesures marchent pareil : on regarde les cellules de sol, et deux cellules de sol <b>côte à côte</b> sont reliées.</p></div>
        <div class="encadre">Dans une grille de cellules, une petite <b>place</b> de 2 × 2 cellules de sol est une boucle : on peut en faire le tour !</div>`,
      entree(app, livre) {
        app.vider('Une grille de cellules'); app.montrer(app.exemple().images[app.exemple().images.length - 1].grille, {}, false);
        placerHypothese(livre, {
          id: 'cellules',
          question: 'Un petit labyrinthe de <b>4 × 4</b> cases (murs entre les cases) devient une grille de cellules. Combien de cellules de côté ?',
          rappel: ['Chaque <b>case</b> devient une cellule de sol.', 'Chaque <b>mur</b> (même ceux du bord) devient une cellule, debout ou cassée.'],
          nombre: { min: 4, max: 16, pas: 1, depart: 8, unite: 'cellules' },
          tolerance: 0,
          pourquoi: [
            { v: 'double', t: 'Deux fois plus : 4 cases et 4 murs', retour: 'Presque : sur une ligne de 4 cases, il y a 5 murs (les deux bords compris), pas 4.' },
            { v: 'plus-un', t: '4 cases + 5 murs sur une ligne', juste: true },
          ],
          reponse: 9,
          expliquer: () => 'Sur une ligne : mur, case, mur, case, mur, case, mur, case, mur. 4 cases + 5 murs = <b>2 × 4 + 1 = 9</b>.',
          reveler: () => automateDeux(app, livre),
        });
      },
      actions: {
        deux(app, livre) { automateDeux(app, livre); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La règle B3/S1234',
      texte: `<p>À chaque génération, toutes les cases comptent en même temps leurs <b>voisines qui sont des murs</b> (parmi les 8 autour, diagonales comprises).</p>
        <ul>
          <li><b>B3</b> (B comme <i>birth</i>, naissance) : une case de sol avec <b>exactement 3</b> voisines murs devient un mur.</li>
          <li><b>S1234</b> (S comme <i>survie</i>) : un mur avec <b>1, 2, 3 ou 4</b> voisines murs reste un mur. Avec 0 (trop seul) ou 5 et plus (trop serré), il s'écroule.</li>
        </ul>
        <div data-hypothese="case"></div>
        <div data-quand="hypothese-case" class="cache"><p><b>Touche une case</b> de la grille : je compte ses voisines et je te dis ce qu'elle deviendra.</p></div>
        <div class="encadre">Le célèbre <b>jeu de la vie</b> est un automate du même genre : B3/S23. Tu pourras l'essayer dans « À toi de jouer ».</div>`,
      entree(app, livre) {
        app.vider('Touche une case');
        const e = app.exemple(); const g = e.images[Math.min(14, e.images.length - 1)].grille;
        const montrerCase = (i) => {
          app.montrer(g, { cible: true, voisins: { centre: i, liste: g.voisins8(i) } }, false);
          livre.dire(expliquer(g, i, REGLES.mazectric));
        };
        const c = caseAPredire(g);
        const v = g.murs8(c);
        app.montrer(g, { voisins: { centre: c, liste: g.voisins8(c) } }, false);
        app.etabli.info('La case entourée et ses voisines (en orange)');
        placerHypothese(livre, {
          id: 'case',
          question: `La case entourée est un <b>mur</b>. Compte ses voisines murs (en orange) : <b>${v}</b>. À la génération suivante, que devient-elle ?`,
          rappel: ['B3 : du sol avec exactement 3 voisines murs devient un mur.', 'S1234 : un mur avec 1, 2, 3 ou 4 voisines murs reste un mur ; sinon il s\'écroule.'],
          choix: [{ v: 'mur', t: 'Elle reste un mur', icone: '⬛' }, { v: 'sol', t: 'Elle s\'écroule : du sol', icone: '⬜' }],
          pourquoi: [
            { v: 'serre', t: `${v} voisines, ce n'est pas dans S = {1, 2, 3, 4}`, juste: !REGLES.mazectric.survie.includes(v) },
            { v: 'entoure', t: 'Un mur entouré de murs est bien solide', retour: 'Dans cette règle, c\'est le contraire : un mur trop serré (5 voisines murs ou plus) s\'écroule.' },
          ],
          reponse: REGLES.mazectric.survie.includes(v) ? 'mur' : 'sol',
          reveler: () => {
            montrerCase(c);
            app.surCase = montrerCase;
          },
        });
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Génération par génération',
      texte: `<p>À droite, la graine de départ : quelques murs au hasard au milieu. Chaque case ne regarde que ses 8 voisines, à chaque génération. Avant de la faire pousser :</p>
        <div data-hypothese="verdict"></div>
        <div data-quand="hypothese-verdict" class="cache">
        <p>Appuie sur <b>Suivant ▶</b> pour passer d'une génération à la suivante, et lis la bulle.</p>
        <ul>
          <li>Les murs <b>jaunes</b> viennent de naître (règle B3).</li>
          <li>Le panneau <b>Les mesures</b> pose les mêmes questions que pour tous les labyrinthes du rayon : tout est relié ? des boucles ?</li>
        </ul>
        <p>Regarde bien les mesures à la fin…</p></div>`,
      entree(app, livre) {
        app.vider('Mazectric, B3/S1234');
        const e = app.exemple();
        const images = e.images.map((im, k) => ({
          ...im,
          texte: k === 0 ? 'Génération 0 : quelques murs posés au hasard au milieu.'
            : `Génération ${im.gen} : ${im.nes.length} mur${im.nes.length > 1 ? 's' : ''} ${im.nes.length > 1 ? 'naissent' : 'naît'} (en jaune), ${im.morts.length} s'écroule${im.morts.length > 1 ? 'nt' : ''}.${k === e.images.length - 1 ? ` ${phraseFin(e)}` : ''}`,
        }));
        app.montrer(e.images[0].grille, {}, false); app.etabli.info('Génération 0');
        const fin = mesurer(e.images[e.images.length - 1].grille);
        // Hypothèse d'abord : le lecteur (et ses mesures) n'apparaît qu'après le verrou
        placerHypothese(livre, variante({
          id: 'verdict',
          question: 'Quand il aura fini de pousser, ce labyrinthe sera-t-il parfait ?',
          rappel: ['Les méthodes des autres livres tiennent une <b>promesse à chaque geste</b> (un mur cassé seulement entre deux familles différentes).', 'Ici, chaque case ne regarde que ses <b>8 voisines</b>, personne ne regarde le labyrinthe en entier.'],
          reponse: issue(fin),
          pourquoi: [
            { v: 'local', t: 'Personne ne vérifie le labyrinthe en entier', juste: issue(fin) !== 'parfait' },
            { v: 'regle', t: 'La même règle partout, donc tout se passe bien', retour: 'Une règle locale peut fermer le seul passage vers un morceau, ou refermer une boucle à l\'autre bout, sans le savoir.' },
          ],
          expliquer: () => `À la fin : ${fin.morceaux} morceaux séparés et ${fin.nbBoucles} boucles. Appuie sur <b>Suivant ▶</b> sous la grille pour le voir pousser.`,
          reveler: () => {
            app.etabli.barre.append(app.lecteur.el);
            app.lecteur.charger(images, (im) => { app.montrer(im.grille, { nes: im.nes }); app.etabli.info(`Génération ${im.gen}`); }, 0);
          },
        }));
      },
    },
    {
      chapitre: 'Regarder', titre: 'Le verdict : aucune garantie',
      texte: `<p>Le labyrinthe a fini de pousser. Est-il <b>parfait</b> ? Posons les mêmes questions qu'aux autres :</p>
        <button class="montre" data-action="morceaux">Tout est relié ?</button>
        <div data-quand="morceaux" class="cache"><p>Non ! Chaque couleur est un <b>morceau</b> de couloirs séparé des autres. Certains sont de toutes petites <b>poches fermées</b> : une ou deux cases de sol enfermées dans les murs, où personne ne peut entrer.</p></div>
        <button class="montre" data-action="boucles">Pas de boucle ?</button>
        <div data-quand="boucles" class="cache"><p>Raté aussi : les cases rouges sont sur des <b>boucles</b>.</p></div>
        <button class="montre" data-action="coupees">Et depuis le plus grand morceau ?</button>
        <div data-quand="coupees" class="cache"><p>Les cases violettes ne peuvent pas être atteintes depuis le plus grand morceau. Et il n'y a même pas d'<b>entrée</b> ni de <b>sortie</b> !</p></div>
        <div class="encadre retiens">L'automate ne garantit <b>rien</b> : ni que tout est relié, ni qu'il n'y a pas de boucle, ni même qu'il existe un chemin. Il faut le <b>réparer</b>.</div>`,
      entree(app) { app.vider('Après la dernière génération'); app.montrer(app.exemple().images[app.exemple().images.length - 1].grille); },
      actions: {
        morceaux(app, livre) { const g = app.exemple().images[app.exemple().images.length - 1].grille; app.montrer(g, { familles: true }); const m = mesurer(g); app.etabli.info(`${m.morceaux} morceaux`); livre.signaler('morceaux'); },
        boucles(app, livre) { const g = app.exemple().images[app.exemple().images.length - 1].grille; const m = mesurer(g); app.montrer(g, { cases: casesMesure(m, ['boucle']) }); app.etabli.info(`${m.nbBoucles} boucles`); livre.signaler('boucles'); },
        coupees(app, livre) { const g = app.exemple().images[app.exemple().images.length - 1].grille; const m = mesurer(g); app.montrer(g, { cases: casesMesure(m, ['loin']) }); app.etabli.info(`${m.nonAtteintes.length} cases coupées`); livre.signaler('coupees'); },
      },
    },
    // ---------------- À toi ----------------
    {
      chapitre: 'À toi de jouer', titre: 'Change la règle',
      texte: `<p>À toi de jouer avec l'automate !</p>
        <ul>
          <li><b>Naissance</b> et <b>Survie</b> : touche les nombres pour changer la règle (en foncé = choisi).</li>
          <li>Choisis une <b>graine</b> : un carré au hasard, une croix, des points partout… ou <b>touche des cases</b> pour dessiner tes murs.</li>
          <li><b>Génération ▶</b> fait un tour, <b>⏵ Pousser</b> enchaîne les tours.</li>
          <li><b>📏 Mesurer</b> pose les questions : relié ? boucles ? cases coupées ? Mais d'abord, <b>parie</b> ici sur ce que la mesure va dire :</li>
        </ul>
        <div data-hypothese="mesure"></div>
        <p>Le labyrinthe que tu fais pousser ici sera celui qu'on <b>répare</b> dans les pages suivantes.</p>
        <div class="encadre defi">Trouve une règle qui fait un labyrinthe <b>tout relié</b> sans réparation. Avant chaque mesure, parie : tu verras si tu arrives à <b>prévoir</b> ce que fait ta règle. Est-ce que ça marche aussi avec une autre graine ?</div>`,
      entree(app, livre) { pageJouer(app, livre); },
    },
    // ---------------- Réparer ----------------
    pageReparation(1, '1) Le cadre',
      `<p>Le labyrinthe déborde de partout : on peut en sortir par n'importe quel côté. Première réparation : un <b>cadre</b>.</p>
        <p>Toutes les cellules du bord deviennent des murs.</p>
        <button class="montre" data-action="reparer">Montre-moi, étape par étape</button>
        <p>Appuie ensuite sur <b>Suivant ▶</b> sous la grille.</p>
        <div data-quand="repare1" class="cache"><p>C'était facile. Mais regarde les mesures : toujours plusieurs morceaux, et toujours pas de chemin.</p></div>`),
    pageReparation(2, '2) Relier les couloirs',
      `<p>Le labyrinthe est coupé en plein de <b>morceaux</b> (une couleur chacun). Pour les relier :</p>
        <ol class="etapes-algo">
          <li>On part du <b>plus grand</b> morceau.</li>
          <li>On cherche le <b>plus court passage</b> à travers les murs jusqu'à un autre morceau, et on le creuse.</li>
          <li>On recommence tant qu'il reste plus d'un morceau.</li>
        </ol>
        <button class="montre" data-action="reparer">Montre-moi, étape par étape</button>
        <div data-quand="repare2" class="cache"><p>Un seul morceau ! C'est comme les <b>familles</b> du livre <a href="livre.html?l=labyrinthes/secret">Le secret</a> : chaque passage creusé fusionne deux familles. Sauf qu'ici, on a dû <b>vérifier tout le labyrinthe</b> après coup pour trouver les morceaux.</p></div>`),
    pageReparation(3, '3) La tresse',
      `<p>Il reste plein de <b>culs-de-sac</b> (et peut-être quelques boucles). Il faut <b>choisir</b> :</p>
        <ul>
          <li><b>La tresse</b> (le choix habituel pour Mazectric) : on ouvre le mur au bout de chaque cul-de-sac, quand il y a un couloir juste derrière. Presque plus de culs-de-sac, mais plein de boucles. Comme le <a href="livre.html?l=labyrinthes/tresse">labyrinthe tressé</a>.</li>
          <li><b>Couper les boucles</b> : on remplit de mur les cases des boucles, une par une, sans jamais couper un couloir en deux. On se rapproche d'un labyrinthe <b>parfait</b>… mais les culs-de-sac restent.</li>
        </ul>
        <p><button class="montre" data-action="choixTresse">Montre-moi la tresse</button> <button class="montre" data-action="choixCouper">Montre-moi « couper les boucles »</button></p>
        <p>Puis <b>Suivant ▶</b> sous la grille. L'étape 4 utilisera ton dernier choix (la tresse si tu n'as rien choisi).</p>
        <div data-quand="repare3" class="cache"><p>Les deux choix gardent <b>tout relié</b> : ouvrir un mur ne coupe jamais rien, et on ne remplit une case que si ses voisines restent reliées sans elle.</p></div>`,
      {
        choixTresse(app, livre, reparer) { app.choix = 'tresse'; reparer(); },
        choixCouper(app, livre, reparer) { app.choix = 'couper'; reparer(); },
      }),
    { etatGarde: 'l\'étape 4 répare avec le choix fait à l\'étape 3 (tresse ou couper les boucles)', ...pageReparation(4, '4) Le chemin',
      `<p>Dernière réparation : une <b>entrée</b> en haut, une <b>sortie</b> en bas, et l'assurance qu'il existe un chemin entre les deux.</p>
        <ol class="etapes-algo">
          <li>On ouvre une case du cadre en haut (l'entrée) et une en bas (la sortie).</li>
          <li>Si elles donnent sur un mur, on creuse jusqu'au couloir le plus proche.</li>
          <li>Comme tout est relié (étape 2), il existe forcément un chemin. On le montre.</li>
        </ol>
        <button class="montre" data-action="reparer">Montre-moi, étape par étape</button>
        <div data-quand="repare4" class="cache"><p>Enfin un vrai labyrinthe : un cadre, une entrée, une sortie, un chemin, tout relié. Mais il a fallu <b>4 réparations</b>, et chacune a dû regarder <b>tout</b> le labyrinthe.</p></div>`) },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça ne marche pas ?', titre: 'Personne ne regarde tout le labyrinthe',
      texte: `<p>Pourquoi l'automate ne garantit-il rien ?</p>
        <p>Parce que chaque case ne regarde que ses <b>8 voisines</b>. Personne ne regarde le labyrinthe <b>en entier</b>. Une case ne peut pas savoir qu'en devenant un mur, elle ferme le seul passage vers tout un morceau, ou qu'elle referme une boucle à l'autre bout de la grille.</p>
        <div data-hypothese="vingt"></div>
        <div data-quand="hypothese-vingt" class="cache"><button class="montre" data-action="stats">Réessaie les 20 graines</button></div>
        <div data-quand="stats" class="cache"><p>Tu vois : ce n'est pas un manque de chance. Presque jamais l'automate ne fabrique un labyrinthe parfait tout seul.</p></div>`,
      entree(app, livre) {
        app.vider('Mazectric'); app.montrer(app.exemple().images[app.exemple().images.length - 1].grille, { familles: true });
        placerHypothese(livre, {
          id: 'vingt',
          question: 'On fait pousser l\'automate avec <b>20 graines</b> différentes. Combien de labyrinthes <b>parfaits</b> (tout relié, sans boucle) sur 20 ?',
          rappel: ['Le labyrinthe de l\'exemple : plusieurs morceaux et des boucles.', 'Chaque case ne regarde que ses 8 voisines.'],
          nombre: { min: 0, max: 20, pas: 1, depart: 10, unite: 'parfaits' },
          tolerance: 1,
          pourquoi: [
            { v: 'malchance', t: 'L\'exemple n\'avait pas de chance : les autres iront mieux', retour: 'Si c\'était de la malchance, d\'autres graines feraient mieux. Regarde le nombre de morceaux à chaque fois.' },
            { v: 'jamais', t: 'Rien ne garantit le résultat : presque jamais', juste: true },
          ],
          reponse: (pari, r) => r,
          reveler: () => automateStats(app, livre),
        });
      },
      actions: {
        stats(app, livre) { automateStats(app, livre); },
      },
    },
    {
      chapitre: 'Pourquoi ça ne marche pas ?', titre: 'Pourquoi les autres méthodes n\'ont pas besoin de réparations',
      texte: `<p>Les méthodes des autres livres (le fil d'Ariane, l'arbre binaire…) font <b>toujours</b> un labyrinthe parfait. Elles ne sont pas plus malignes que l'automate : elles respectent <b>une promesse à chaque geste</b>.</p>
        <ul>
          <li>Elles ne cassent un mur qu'entre <b>deux familles différentes</b> (une case visitée et une pas encore visitée, par exemple) : jamais de boucle.</li>
          <li>Elles ne s'arrêtent que quand il ne reste <b>qu'une famille</b> : tout est relié.</li>
        </ul>
        <p>Comme la promesse est tenue <b>à chaque geste</b>, elle est encore vraie à la fin : il n'y a rien à réparer. L'automate, lui, ne promet rien pendant qu'il pousse : on doit tout vérifier et tout réparer <b>après</b>.</p>
        <button class="montre" data-action="parfait">Montre-moi un fil d'Ariane, mesuré pareil</button>
        <div class="encadre retiens">Une méthode <b>garantie</b> tient sa promesse à chaque étape. Une méthode sans garantie, comme l'automate, peut faire de jolies choses… mais il faut vérifier et réparer à la fin.</div>
        <div class="encadre defi">Invente ta règle d'automate dans « À toi de jouer ». Peux-tu imaginer une <b>réparation</b> plus maligne ? Ou une règle qui tient une promesse ?</div>`,
      entree(app) { app.vider('Mazectric réparé'); app.montrer(app.reparations().etapes[4], { portes: true }); },
      actions: {
        parfait(app) {
          const g = versCellules(labyrintheParfait(15, 15, 4));
          g.mur[g.index(1, 0)] = 0; g.mur[g.index(g.colonnes - 2, g.lignes - 1)] = 0;
          app.etabli.titre('Fil d\'Ariane 15 × 15, en cellules');
          app.montrer(g, { portes: true, familles: true });
          app.etabli.info('1 morceau, 0 boucle : parfait du premier coup');
        },
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// « À toi de jouer » : la règle, la graine, les générations, les mesures
// ---------------------------------------------------------------------------
function pageJouer(app, livre) {
  app.vider('Ton automate');
  if (!app.jeu) app.jeu = { depart: semer(TAILLE, TAILLE, app.graine, app.forme), gen: 0, vus: new Map() };
  const j = app.jeu;
  if (!j.grille) j.grille = j.depart.copie();
  let decor = {};
  const majInfo = (txt = '') => app.etabli.info(`Génération ${j.gen} · ${nomRegle(app.regle)}${txt ? ` · ${txt}` : ''}`);
  const montrer = (nes = []) => { app.etabli.montrer(j.grille, { cible: true, nes, ...decor }); app.mesures.montrer(null); majInfo(); };
  const garder = () => { app.maGrille = j.grille.copie(); };
  const oublier = () => { j.vus = new Map(); decor = {}; };

  // la règle : deux rangées de nombres
  const rangee = (nom, cle) => el('div', { class: 'regle-ligne' }, el('span', { class: 'regle-nom' }, nom),
    ...Array.from({ length: 9 }, (_, v) => el('button', {
      class: 'petit', 'aria-pressed': String(app.regle[cle].includes(v)), 'data-regle': `${cle}-${v}`,
      onclick: (e) => {
        const t = new Set(app.regle[cle]); if (t.has(v)) t.delete(v); else t.add(v);
        app.regle = { ...app.regle, [cle]: [...t].sort() }; e.currentTarget.setAttribute('aria-pressed', String(t.has(v))); oublier(); majInfo();
      },
    }, String(v))));
  const modeles = el('div', { class: 'rangee' }, el('span', { class: 'regle-nom' }, 'Règles connues :'),
    ...Object.values(REGLES).map((r) => el('button', { class: 'petit', onclick: () => { app.regle = { ...r }; pageJouer(app, livre); } }, `${r.nom} (${nomRegle(r)})`)));
  const nouvelle = (forme) => { app.forme = forme; app.graine = Math.floor(Math.random() * 9999) + 1; j.depart = semer(TAILLE, TAILLE, app.graine, forme); j.grille = j.depart.copie(); j.gen = 0; oublier(); garder(); montrer(); };
  const graines = el('div', { class: 'rangee' }, el('span', { class: 'regle-nom' }, 'Graine :'),
    el('button', { class: 'petit', onclick: () => nouvelle('carre') }, '🎲 Carré'),
    el('button', { class: 'petit', onclick: () => nouvelle('croix') }, '✚ Croix'),
    el('button', { class: 'petit', onclick: () => nouvelle('points') }, '∴ Points'),
    el('button', { class: 'petit', onclick: () => { j.depart = new Cellules(TAILLE, TAILLE); j.grille = j.depart.copie(); j.gen = 0; oublier(); garder(); montrer(); } }, '🧹 Vide'));
  app.etabli.dessous.append(rangee('Naissance B', 'naissance'), rangee('Survie S', 'survie'), modeles, graines);
  app.etabli.el.classList.add('avec-reglages');

  const tour = () => {
    const r = generation(j.grille, app.regle);
    const fige = r.grille.memeQue(j.grille);
    j.grille = r.grille; if (!fige) j.gen++;
    decor = {}; garder();
    const e = j.grille.empreinte();
    let fin = '';
    if (fige) fin = 'figé';
    else if (j.vus.has(e)) fin = `tourne en rond (toutes les ${j.gen - j.vus.get(e)} générations)`;
    j.vus.set(e, j.gen);
    montrer(r.nes);
    if (fin) majInfo(fin);
    return fin;
  };
  const btnPousser = el('button', { onclick: () => {
    if (app.minuteur) { clearInterval(app.minuteur); app.minuteur = null; btnPousser.textContent = '⏵ Pousser'; return; }
    btnPousser.textContent = '⏸ Pause';
    app.minuteur = setInterval(() => { if (tour() || j.gen > 400) { clearInterval(app.minuteur); app.minuteur = null; btnPousser.textContent = '⏵ Pousser'; } }, 120);
  } }, '⏵ Pousser');
  app.etabli.barre.append(
    el('button', { class: 'principal', onclick: () => tour() }, 'Génération ▶'),
    btnPousser,
    el('button', { onclick: () => { j.grille = j.depart.copie(); j.gen = 0; oublier(); garder(); montrer(); } }, '↺ Génération 0'),
    el('button', { class: 'vert valider', onclick: () => {
      // Hypothèse d'abord : la mesure se fait en verrouillant le pari (à gauche)
      if (app.hMesure && app.hMesure.etat !== 'question') app.hMesure.recommencer();
      livre.dire('📏 Avant de mesurer, <b>parie</b> dans « Mon hypothèse » : que va dire la mesure ? Ton pari lance la mesure.', 'attention');
    } }, '📏 Mesurer'),
  );
  app.surCase = (i) => { j.grille.mur[i] = j.grille.mur[i] ? 0 : 1; if (j.gen === 0) j.depart = j.grille.copie(); oublier(); garder(); montrer(); };
  montrer();
  const mesurerTout = () => {
    const m = mesurer(j.grille);
    decor = { cases: casesMesure(m, ['loin', 'boucle']) };
    montrer(); app.mesures.montrer(m);
    const ok = m.relie && m.nbBoucles === 0 && m.sol > 0;
    livre.dire(`${m.relie ? '✅ Tout est relié' : `❌ ${m.morceaux} morceaux : ${m.nonAtteintes.length > 1 ? `${m.nonAtteintes.length} cases (en violet) coupées` : '1 case (en violet) coupée'} du plus grand`}.<br>${m.nbBoucles ? `❌ ${m.nbBoucles} boucle${m.nbBoucles > 1 ? 's' : ''} (en rouge)` : '✅ Aucune boucle'}.<br>🔢 ${m.culsDeSac.length} cul${m.culsDeSac.length > 1 ? 's' : ''}-de-sac.${ok ? '<br><b>Parfait ! Mais essaie une autre graine : est-ce garanti ?</b>' : ''}`, ok ? 'bon' : 'attention');
    livre.signaler('mesure', m);
    return issue(m);
  };
  const o = variante({
    id: 'mesure', compact: true, memoire: false, rejouer: '📏 Un nouveau pari, une nouvelle mesure',
    question: 'Ton labyrinthe, tel qu\'il est à droite maintenant : que va dire la mesure ?',
    rappel: '', pourquoi: false, // une ligne de questionnaire : toucher une carte verrouille et mesure
    reponse: (pari, r) => r,
    reveler: () => mesurerTout(),
  });
  app.hMesure = placerHypothese(livre, o);
}
