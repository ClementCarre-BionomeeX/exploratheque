// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 4 : deux cartes de suite, avec ou sans remise, et l'arbre des chances.
import { el } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, calcul, brute, simple, tirer, carteParId } from '../jeu.js';
import { grilleCartes, afficheFraction, pari, simulateur, panneau, vues, arbre, carteMini } from '../widgets.js';

const EVENEMENTS = ['as', 'coeur', 'rouge', 'figure', 'roi'];
const REMISE = mot('remise', 'On remet la carte dans le paquet et on remélange avant de tirer la suivante.');

/** L'arbre de deux tirages pour un événement (as, cœur…) */
function arbreDeux(evt, avecRemise, gagne = (a, b) => a && b) {
  const k = PAQUET.filter(C[evt].test).length;
  const nom = C[evt].court;
  const d2 = avecRemise ? 52 : 51;
  const deuxieme = (premierOui) => {
    const reste = avecRemise ? k : k - (premierOui ? 1 : 0);
    return [
      { n: reste, d: d2, texte: nom, oui: true, gagne: gagne(premierOui, true) },
      { n: d2 - reste, d: d2, texte: `pas ${nom}`, oui: false, gagne: gagne(premierOui, false) },
    ];
  };
  return {
    texte: 'Départ',
    enfants: [
      { n: k, d: 52, texte: nom, oui: true, enfants: deuxieme(true) },
      { n: 52 - k, d: 52, texte: `pas ${nom}`, oui: false, enfants: deuxieme(false) },
    ],
  };
}

export default {
  titre: 'Deux cartes de suite',
  sousTitre: 'avec ou sans remise, et l\'arbre des chances',

  monter(zone, livre) {
    const app = { evt: 'as', avecRemise: false, question: 'deux' };
    // --- la table : deux places et la grille ---
    app.places = [el('span'), el('span')];
    app.modeTable = el('div', { class: 'choix-conditions' }, el('span', { class: 'etiquette' }, 'Mode :'),
      el('button', { 'data-mode': 'sans', onclick: () => app.changerMode(false) }, 'sans remise'),
      el('button', { 'data-mode': 'avec', onclick: () => app.changerMode(true) }, 'avec remise'));
    app.consigne = el('div', { class: 'consigne' });
    app.grille = grilleCartes({ choisir: false });
    app.fraction = afficheFraction({ gagne: 'as', gagnent: 'as', total: 'cartes dans le paquet' });
    app.table = el('div', { class: 'table-tirage' },
      el('div', { class: 'place' }, '1re carte', app.places[0]), el('div', { class: 'place' }, '2e carte', app.places[1]),
      el('button', { class: 'principal', 'data-essai': '', onclick: () => app.tirerDeux() }, 'Tirer deux cartes'));
    // --- l'arbre ---
    app.arbre = arbre({ quandFeuille: (f) => livre.signaler('feuille', f) });
    app.choixEvt = el('div', { class: 'choix-conditions a' }, el('span', { class: 'etiquette' }, 'On veut :'),
      ...EVENEMENTS.map((id) => el('button', { 'data-evt': id, 'data-essai': '', onclick: () => { app.evt = id; app.majArbre(); livre.signaler('arbre', app); } }, `2 × ${C[id].court}`)));
    app.modeArbre = el('div', { class: 'choix-conditions' }, el('span', { class: 'etiquette' }, 'Mode :'),
      el('button', { 'data-mode': 'sans', onclick: () => { app.avecRemise = false; app.majArbre(); livre.signaler('arbre', app); } }, 'sans remise'),
      el('button', { 'data-mode': 'avec', onclick: () => { app.avecRemise = true; app.majArbre(); livre.signaler('arbre', app); } }, 'avec remise'));
    app.etapes = el('div', { class: 'rangee' },
      el('button', { class: 'petit', onclick: () => app.arbre.etape(Math.max(0, app.arbre.etapeVisible - 1)) }, '◀ Étape'),
      el('button', { class: 'principal', 'data-essai': '', onclick: () => app.arbre.etape(Math.min(3, app.arbre.etapeVisible + 1)) }, 'Étape suivante ▶'),
      el('span', { class: 'etiquette' }, 'Touche un résultat (à droite de l\'arbre) pour voir le calcul.'));

    app.pari = pari({ question: '', choix: [], quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On tire deux cartes, encore et encore' });
    app.vue = vues(zone, {
      table: panneau('Deux cartes sur la table', app.modeTable, app.table, app.consigne, app.grille.element, app.fraction.element),
      arbre: panneau('L\'arbre des chances', app.choixEvt, app.modeArbre, app.etapes, app.arbre.element),
      pari: panneau('Parie d\'abord', app.pari.element),
      sim: panneau(null, app.sim.element),
    });

    app.dire = (t) => { app.consigne.innerHTML = t; };
    app.majBoutons = () => {
      for (const b of app.vue.panneaux.table.querySelectorAll('[data-mode]')) b.classList.toggle('actif', (b.dataset.mode === 'avec') === app.avecRemise);
      for (const b of app.modeArbre.querySelectorAll('[data-mode]')) b.classList.toggle('actif', (b.dataset.mode === 'avec') === app.avecRemise);
      for (const b of app.choixEvt.querySelectorAll('[data-evt]')) b.classList.toggle('actif', b.dataset.evt === app.evt);
    };
    app.majArbre = (etape) => {
      const q = app.question === 'un' ? (a, b) => a !== b : (a, b) => a && b;
      app.arbre.definir(arbreDeux(app.evt, app.avecRemise, q));
      if (etape !== undefined) app.arbre.etape(etape);
      app.arbre.calcul('');
      app.majBoutons();
    };
    app.changerMode = (avec) => { app.avecRemise = avec; app.majBoutons(); app.montrerPremiere(app.premiere || null); };

    /** Montre la 1re carte posée et l'état du paquet pour la 2e */
    app.montrerPremiere = (carte) => {
      app.premiere = carte;
      app.grille.effacerMarques();
      app.grille.marquer(C.as.test, 'marque-a');
      app.grille.griser(carte && !app.avecRemise ? [carte.id] : null);
      app.places[0].replaceChildren(carteMini(carte, { dos: !carte }));
      app.places[1].replaceChildren(carteMini(null, { dos: true }));
      const restants = PAQUET.filter((c) => c.as && !app.grille.grises.has(c.id)).length;
      app.fraction.maj(restants, app.grille.nbPossibles(), { total: carte ? 'cartes pour la 2e carte' : 'cartes dans le paquet' });
      if (carte) {
        app.grille.caseDe(carte.id).classList.add('tiree');
        app.dire(app.avecRemise ? `${carte.nom} est remis dans le paquet : il y a toujours 52 cartes.` : `${carte.nom} reste sur la table : il ne reste que 51 cartes.`);
      } else app.dire('Les as ont un cadre bleu.');
      app.majBoutons();
    };
    app.tirerDeux = () => {
      const [a, b] = tirer(2, app.avecRemise);
      app.montrerPremiere(a);
      app.places[1].replaceChildren(carteMini(b));
      app.grille.caseDe(b.id).classList.add('eclair');
      livre.signaler('tirage', [a, b]);
      if (a.as && b.as) livre.dire('Deux as ! C\'est rare, profites-en.', 'bon');
    };
    app.remettre = () => {
      app.question = 'deux'; app.evt = 'as'; app.avecRemise = false;
      app.vue.montrer('table');
      app.montrerPremiere(null);
      app.majArbre(0);
    };
    app.remettre();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Deux cartes l\'une après l\'autre',
      texte: `<p>Nouveau jeu : on tire <b>deux cartes</b>, l'une après l'autre. On gagne si ce sont <b>deux as</b>.</p>
<p>Mais attention, il y a deux façons de faire :</p>
<ul><li><b>avec ${REMISE}</b> : on regarde la 1re carte, on la remet dans le paquet, on remélange, puis on tire la 2e ;</li>
<li><b>sans remise</b> : on garde la 1re carte sur la table, et on tire la 2e dans ce qui reste.</li></ul>
<button class="montre" data-action="tirer">Montre-moi deux cartes</button>
<p>Les as ont un cadre bleu dans la grille. Tire plusieurs fois : deux as, c'est vraiment rare !</p>`,
      entree(app) { app.remettre(); },
      actions: { tirer(app) { app.tirerDeux(); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Avec remise',
      texte: `<p>Avec remise, tout est simple.</p>
<p><b>1re carte</b> : 4 as sur 52 cartes, donc ${brute(4, 52)} = ${simple(4, 52)}.</p>
<p>Imaginons qu'on ait eu un as. On le <b>remet</b> dans le paquet et on remélange.</p>
<button class="montre" data-action="asRemis">Montre-moi</button>
<p><b>2e carte</b> : le paquet est redevenu complet ! Toujours 4 as sur 52 : ${brute(4, 52)} = ${simple(4, 52)}.</p>
<p>Avec remise, le 2e tirage <b>ne se souvient pas</b> du premier : c'est comme recommencer à zéro.</p>`,
      entree(app) { app.remettre(); app.changerMode(true); },
      actions: { asRemis(app) { app.avecRemise = true; app.montrerPremiere(carteParId.get('A♠')); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Sans remise',
      texte: `<p>Sans remise, c'est différent.</p>
<p><b>1re carte</b> : toujours ${brute(4, 52)} = ${simple(4, 52)}.</p>
<p>Imaginons qu'on ait eu l'as de pique. On le <b>garde</b> sur la table.</p>
<button class="montre" data-action="asGarde">Montre-moi</button>
<p><b>2e carte</b> : il ne reste que <b>51 cartes</b> dans le paquet, et seulement <b>3 as</b>. La chance devient :</p>
<p style="text-align:center">${calcul(3, 51)}</p>
<p>C'est un peu moins que ${simple(4, 52)} : la 1re carte a « mangé » un as. Le 2e tirage <b>dépend</b> du premier.</p>
<p data-quand="pasAs" class="cache">Et si la 1re carte n'est <b>pas</b> un as ? Alors les 4 as sont encore là, parmi 51 cartes : ${brute(4, 51)}. Un tout petit peu plus que ${simple(4, 52)} !</p>
<button class="montre" data-action="pasAs">Et si la 1re n'est pas un as ?</button>`,
      entree(app) { app.remettre(); },
      actions: {
        asGarde(app) { app.changerMode(false); app.montrerPremiere(carteParId.get('A♠')); },
        pasAs(app, livre) { app.changerMode(false); app.montrerPremiere(carteParId.get('7♥')); livre.signaler('pasAs'); },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'L\'arbre des chances',
      texte: `<p>Pour ne pas se perdre, on dessine un ${mot('arbre', 'Un dessin où chaque tirage fait pousser des branches : une branche par résultat possible, avec sa chance écrite dessus.')}. Il pousse étape par étape.</p>
<button class="montre" data-action="e1">Étape 1 : la 1re carte</button>
<p>Deux branches : « as » (${brute(4, 52)}) ou « pas as » (${brute(48, 52)}).</p>
<button class="montre" data-action="e2">Étape 2 : la 2e carte</button>
<p>Au bout de chaque branche, deux nouvelles branches. Regarde les chances : elles <b>dépendent</b> de la 1re carte (sans remise). Après un as : ${brute(3, 51)}. Après un « pas as » : ${brute(4, 51)}.</p>
<button class="montre" data-action="e3">Étape 3 : les résultats</button>
<p>À droite, chaque chemin donne un résultat. Le chemin « as puis as » est en vert : c'est celui qui gagne.</p>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(0); },
      actions: { e1(app) { app.arbre.etape(1); }, e2(app) { app.arbre.etape(2); }, e3(app) { app.arbre.etape(3); } },
    },
    {
      chapitre: 'Comprendre', titre: 'On multiplie le long des branches',
      texte: `<p>Pour trouver la chance d'un chemin, on <b>multiplie</b> les chances écrites sur ses branches :</p>
<p style="text-align:center">${brute(4, 52)} × ${brute(3, 51)} = ${brute(12, 2652)} = ${simple(12, 2652)}</p>
<button class="montre" data-action="chemin">Montre-moi le chemin</button>
<p><b>Pourquoi multiplier ?</b> Comptons toutes les façons de tirer deux cartes dans l'ordre :</p>
<ul><li>pour la 1re carte, 52 possibilités ;</li><li>pour chacune, 51 possibilités pour la 2e ;</li><li>en tout : 52 × 51 = <b>2 652</b> façons, toutes aussi probables.</li></ul>
<p>Les façons d'avoir deux as : 4 as possibles en premier, puis 3 en second : 4 × 3 = <b>12</b> façons.</p>
<p style="text-align:center">${calcul(12, 2652, 2)}</p>
<p>Multiplier les fractions, c'est exactement compter ces façons ! Deux as sans remise : <b>1 chance sur 221</b>.</p>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(3); },
      actions: {
        chemin(app) {
          app.arbre.eclairer((f) => f.gagne);
          const f = app.arbre.feuilles.find((x) => x.gagne);
          app.arbre.calcul(app.arbre.calculHTML(f));
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Avec remise, l\'arbre change',
      texte: `<p>Refaisons l'arbre <b>avec remise</b>. Cette fois, la 2e carte a toujours ses 52 cartes.</p>
<button class="montre" data-action="avec">Montre-moi l'arbre avec remise</button>
<p>Le chemin « as puis as » donne :</p>
<p style="text-align:center">${brute(4, 52)} × ${brute(4, 52)} = ${brute(16, 2704)} = ${simple(16, 2704)} ≈ 0,59 %</p>
<p>Comparons :</p>
<ul><li>sans remise : ${simple(1, 221)} ≈ 0,45 % ;</li><li>avec remise : ${simple(1, 169)} ≈ 0,59 %.</li></ul>
<p>Avec remise, deux as sont <b>un peu plus fréquents</b> : le premier as retourne dans le paquet, il peut ressortir (on peut même tirer deux fois l'as de pique !).</p>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(3); },
      actions: {
        avec(app) {
          app.avecRemise = true; app.majArbre(3);
          app.arbre.eclairer((f) => f.gagne);
          app.arbre.calcul(app.arbre.calculHTML(app.arbre.feuilles.find((x) => x.gagne)));
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Toutes les feuilles ensemble',
      texte: `<p>Les 4 résultats au bout de l'arbre s'appellent les ${mot('feuilles', 'Les bouts de l\'arbre : chacun est une façon complète de tirer les deux cartes.')}.</p>
<p>Il arrive forcément <b>un</b> de ces 4 chemins. Donc si on additionne leurs chances, on doit trouver <b>1</b> (100 %).</p>
<p>Vérifions, sans remise, en comptant les façons sur 2 652 :</p>
<ul><li>as puis as : 4 × 3 = 12</li><li>as puis pas as : 4 × 48 = 192</li><li>pas as puis as : 48 × 4 = 192</li><li>pas as puis pas as : 48 × 47 = 2 256</li></ul>
<p>12 + 192 + 192 + 2 256 = <b>2 652</b>. Donc ${brute(2652, 2652)} = 1. Ouf, aucune façon n'a été oubliée !</p>
<button class="montre" data-action="toutes">Montre-moi</button>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(3); },
      actions: {
        toutes(app) {
          app.arbre.eclairer(() => true);
          const s = app.arbre.somme(() => true);
          app.arbre.calcul(`${app.arbre.feuilles.map((f) => { const p = app.arbre.produit(f); return simple(p.n, p.d); }).join(' + ')} = <b>${s.n === s.d ? 1 : simple(s.n, s.d)}</b>`);
        },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Fais pousser ton arbre',
      texte: `<p>À toi ! Choisis ce que tu veux deux fois (2 × as, 2 × cœur…), et le mode (avec ou sans remise).</p>
<p>Fais pousser l'arbre avec « Étape suivante », puis touche le résultat vert pour voir le calcul.</p>
<div class="encadre defi"><ol>
<li>Deux cœurs sans remise : trouve ${simple(1, 17)}.</li>
<li>Deux cartes rouges sans remise : la chance est-elle plus ou moins de 1 sur 4 ?</li>
<li>Pour deux rois, quel mode donne le plus de chances ?</li></ol></div>
<p data-quand="defi1" class="cache">✔ Deux cœurs : ${brute(13, 52)} × ${brute(12, 51)} = ${brute(156, 2652)} = ${simple(156, 2652)}.</p>
<p data-quand="defi2" class="cache">✔ Deux rouges : ${brute(26, 52)} × ${brute(25, 51)} = ${simple(650, 2652)} ≈ 24,5 % : un peu <b>moins</b> que 1 sur 4 (25 %), car le 2e tirage n'a plus que 25 rouges sur 51.</p>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(0); },
      quand: {
        feuille(f, livre, app) {
          if (!f.gagne) return;
          if (app.evt === 'coeur' && !app.avecRemise) { livre.signaler('defi1'); livre.reussir('arbre'); }
          if (app.evt === 'rouge' && !app.avecRemise) livre.signaler('defi2');
          if (app.evt === 'roi') livre.dire(app.avecRemise ? 'Avec remise : 1 chance sur 169. Compare avec sans remise !' : 'Sans remise : 1 chance sur 221. Compare avec avec remise !');
        },
      },
    },
    {
      chapitre: 'Essayer', titre: 'Exactement un as',
      texte: `<p>Nouvelle question : quelle est la chance d'avoir <b>exactement un as</b> (pas zéro, pas deux) ?</p>
<p>Cette fois, <b>deux chemins</b> gagnent : « as puis pas as » et « pas as puis as ».</p>
<button class="montre" data-action="un">Montre-moi les deux chemins</button>
<p>Quand plusieurs chemins gagnent, on <b>additionne</b> leurs chances (ils ne peuvent pas arriver en même temps) :</p>
<p style="text-align:center">${brute(192, 2652)} + ${brute(192, 2652)} = ${brute(384, 2652)} = ${simple(384, 2652)} ≈ 14,5 %</p>
<div class="encadre">Le long d'un chemin, on <b>multiplie</b>. Entre plusieurs chemins, on <b>additionne</b>.</div>`,
      entree(app) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(3); },
      actions: {
        un(app) {
          app.question = 'un'; app.evt = 'as'; app.avecRemise = false; app.majArbre(3);
          app.arbre.eclairer((f) => f.gagne);
          const s = app.arbre.somme((f) => f.gagne);
          app.arbre.calcul(`${s.feuilles.map((f) => { const p = app.arbre.produit(f); return brute(p.n, p.d); }).join(' + ')} = ${simple(s.n, s.d)} ≈ 14,5 %`);
        },
      },
      sortie(app) { app.question = 'deux'; },
    },
    {
      chapitre: 'Parier', titre: 'Parie : avec ou sans remise ?',
      texte: `<p>Deux joueurs veulent tirer deux as.</p>
<ul><li>Léa tire <b>sans remise</b>.</li><li>Tom tire <b>avec remise</b>.</li></ul>
<p>Qui aura deux as le plus souvent ? Parie à droite.</p>
<div data-quand="pari" class="cache"><p>Les arbres l'ont calculé :</p>
<ul><li>Léa : ${brute(4, 52)} × ${brute(3, 51)} = ${simple(1, 221)} ≈ 0,45 %</li><li>Tom : ${brute(4, 52)} × ${brute(4, 52)} = ${simple(1, 169)} ≈ 0,59 %</li></ul>
<button class="montre" data-action="reveler">Dévoile la réponse</button></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'table');
        app.pari.definir('Qui a le plus souvent deux as ?', [
          { id: 'sans', texte: 'Léa, sans remise' }, { id: 'avec', texte: 'Tom, avec remise' }, { id: 'pareil', texte: 'Autant l\'un que l\'autre' }]);
      },
      actions: {
        reveler(app, livre) {
          app.pari.reveler('avec');
          livre.dire('Tom, avec remise : 1 chance sur 169, contre 1 sur 221 pour Léa. La différence est petite… la simulation va devoir travailler dur !', 'bon');
        },
      },
    },
    {
      chapitre: 'Simuler', titre: 'Simuler un événement rare',
      texte: `<p>Deux as, c'est <b>rare</b> : moins de 1 fois sur 100. Avec 100 tirages, on en voit 0, 1, peut-être 2… La simulation est alors souvent <b>très loin</b>.</p>
<p>Pour les événements rares, il faut <b>beaucoup</b> d'essais. Appuie plusieurs fois sur <b>× 10 000</b> : les essais s'ajoutent.</p>
<p>Le calcul : sans remise ${simple(1, 221)} ≈ 0,45 %, avec remise ${simple(1, 169)} ≈ 0,59 %.</p><p class="rappel-jauge">Rappel : chaque ligne a une <b>jauge</b> de 0 % (à gauche) à 100 % (à droite). Le <b style="color:var(--violet)">violet</b> = la part de nos essais réussis, le <b style="color:var(--bon)">trait vert</b> = le calcul. Touche une jauge pour lire ses nombres.</p>
<p>🔍 Ces chances sont si petites que l'appli met une <b>loupe</b> : les jauges vont seulement de 0 à 2 %. Regarde les nombres écrits sous la jauge.</p>
<p data-quand="beaucoup" class="cache">Avec plus de 50 000 essais, les deux lignes se rapprochent de leur calcul, et on voit que Tom (avec remise) gagne bien plus souvent que Léa.</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const essai = (avec) => () => { const t = tirer(2, avec); return { r: t[0].as && t[1].as, dessin: t }; };
        app.sim.definir([
          { nom: 'Léa : deux as sans remise', exact: 1 / 221, exactHTML: `${simple(1, 221)} ≈ 0,45 %`, essai: essai(false) },
          { nom: 'Tom : deux as avec remise', exact: 1 / 169, exactHTML: `${simple(1, 169)} ≈ 0,59 %`, essai: essai(true) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 50000) livre.signaler('beaucoup'); };
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li><b>Avec remise</b> : le 2e tirage ne se souvient pas du premier.</li>
<li><b>Sans remise</b> : le 2e tirage dépend du premier (le paquet a changé).</li>
<li>L'<b>arbre</b> montre tous les chemins possibles, avec une chance sur chaque branche.</li>
<li>Le long d'un chemin, on <b>multiplie</b> : deux as sans remise = ${brute(4, 52)} × ${brute(3, 51)} = ${simple(1, 221)}.</li>
<li>Entre plusieurs chemins qui gagnent, on <b>additionne</b>.</li>
<li>Toutes les feuilles ensemble font 1 (100 %).</li>
<li>Un événement rare demande <b>beaucoup</b> d'essais pour être bien simulé.</li></ul></div>
<p>Livre suivant : de combien de façons peut-on ranger un paquet ? (Prépare-toi à un nombre gigantesque.)</p>`,
      entree(app, livre) { app.remettre(); app.vue.montrer('arbre'); app.majArbre(3); livre.reussir('lu'); },
    },
  ],
};
