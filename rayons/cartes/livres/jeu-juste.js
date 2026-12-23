// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 6 : est-ce un jeu juste ? (on compte « la partie parfaite » : chaque carte sort une fois)
import { el, nombre, simplifier } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, brute, simple, tirerUne } from '../jeu.js';
import { joliNombre } from '../../../commun/hypothese.js';
import { grilleCartes, pari, simulateur, panneau, vues, questionCompacte, predireSimulation, PANNEAUX_CARTES } from '../widgets.js';

/** Un nombre de jetons, avec le vrai signe moins (« −13 », comme dans les textes du livre) */
const jetons = (v) => joliNombre(v).replace('-', '−');
const MOYENNE = mot('en moyenne', 'Si on partage le total entre toutes les parties, chaque partie en reçoit autant : c\'est la moyenne.');
const JUSTE = mot('juste', 'Un jeu est juste quand, si on joue très longtemps, personne ne gagne ni ne perd en moyenne : ni le joueur, ni l\'organisateur.');

const JEUX = {
  coeur3: { titre: 'Cœur → 3 jetons', regle: 'Tu paies 1 jeton. Si tu tires un <b>cœur</b>, tu reçois <b>3 jetons</b>.', recu: (c) => (C.coeur.test(c) ? 3 : 0) },
  coeur4: { titre: 'Cœur → 4 jetons', regle: 'Tu paies 1 jeton. Si tu tires un <b>cœur</b>, tu reçois <b>4 jetons</b>.', recu: (c) => (C.coeur.test(c) ? 4 : 0) },
  deuxPrix: { titre: 'As → 10, figure → 2', regle: 'Tu paies 1 jeton. Un <b>as</b> rapporte <b>10 jetons</b>, une <b>figure</b> rapporte <b>2 jetons</b>.', recu: (c) => (c.as ? 10 : c.figure ? 2 : 0) },
  forain: { titre: 'As → 12 jetons', regle: 'Tu paies 1 jeton. Si tu tires un <b>as</b>, le forain te donne <b>12 jetons</b>.', recu: (c) => (c.as ? 12 : 0) },
  asJuste: { titre: 'As → 13 jetons', regle: 'Tu paies 1 jeton. Si tu tires un <b>as</b>, tu reçois <b>13 jetons</b>.', recu: (c) => (c.as ? 13 : 0) },
};

/** Bilan de la partie parfaite (52 parties, chaque carte une fois) */
export function bilan(recu) {
  const total = PAQUET.reduce((t, c) => t + recu(c), 0);
  return { paye: 52, recu: total, net: total - 52 };
}
function parPartieHTML(net) {
  if (net === 0) return '<b>0</b> : personne ne gagne, le jeu est juste';
  const s = simplifier(Math.abs(net), 52);
  const f = s.d === 1 ? `${s.n}` : brute(s.n, s.d);
  return net > 0 ? `<b class="plus">+ ${f}</b> jeton pour toi` : `<b class="moins">− ${f}</b> jeton (tu perds)`;
}

export default {
  titre: 'Est-ce un jeu juste ?',
  telephonePanneaux: PANNEAUX_CARTES, telephonePanneauxSiBesoin: true, // (téléphone : une vue par onglet, s'il le faut)
  sousTitre: 'qui gagne quand on joue longtemps',

  monter(zone, livre) {
    const app = { jeu: JEUX.coeur3, timer: null, prix: 3 };
    app.regle = el('div', { class: 'consigne' });
    app.grille = grilleCartes({ choisir: false, quandChange: () => { if (app.edition) app.majEdition(); } });
    app.compteur = el('div', { class: 'bilan', 'aria-live': 'polite' });
    app.curseur = el('input', { type: 'range', min: 1, max: 52, value: 3, 'aria-label': 'jetons reçus', oninput: () => app.majEdition() });
    app.edition = false;
    app.zoneEdition = el('div', { class: 'cache' }, el('div', { class: 'consigne' }, 'Touche les cartes qui gagnent, puis règle le prix :'), app.curseur);
    app.pari = pari({ question: '', choix: [], livre, quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On joue, encore et encore', mode: 'gain' });
    app.vue = vues(zone, {
      pari: panneau('Parie d\'abord', app.pari.element),
      jeu: panneau('Le jeu', app.regle, app.zoneEdition, app.grille.element, app.compteur),
      sim: panneau(null, app.sim.element),
    });

    app.arreter = () => { if (app.timer) clearInterval(app.timer); app.timer = null; if (app.finParfaite) { const f = app.finParfaite; app.finParfaite = null; f(); } };
    app.poser = (jeu) => {
      app.arreter();
      app.jeu = jeu;
      app.regle.innerHTML = jeu.regle;
      app.grille.effacerMarques();
      for (const c of PAQUET) { const r = jeu.recu(c); app.grille.pastille(c.id, r ? `+${r}` : '', 'gain'); }
      app.grille.marquer((c) => jeu.recu(c) > 0, 'marque-b');
      app.compteur.innerHTML = '';
    };
    app.ecrireBilan = (jeu) => {
      const b = bilan(jeu.recu);
      app.compteur.innerHTML = `<div>Sur 52 parties (chaque carte une fois) : tu paies <b>52</b> jetons, tu reçois <b>${b.recu}</b> jetons.</div>`
        + `<div>Bilan : <span class="gros ${b.net > 0 ? 'plus' : b.net < 0 ? 'moins' : ''}">${b.net > 0 ? '+' : ''}${jetons(b.net)}</span> jeton${Math.abs(b.net) > 1 ? 's' : ''}`
        + ` &nbsp; Par partie, ${MOYENNE} : ${parPartieHTML(b.net)}</div>`;
      return b;
    };
    /** La partie parfaite d'un jeu, en promesse (pour « Mon hypothèse ») : se tient quand le bilan est écrit */
    app.parfaitePuis = (jeu) => new Promise((ok) => { app.poser(jeu); app.partieParfaite(() => ok()); app.finParfaite = ok; });
    /** La partie parfaite, carte par carte */
    app.partieParfaite = (fin) => {
      app.arreter();
      let i = 0, recu = 0;
      app.grille.effacerMarques();
      app.timer = setInterval(() => {
        const c = PAQUET[i];
        recu += app.jeu.recu(c);
        app.grille.caseDe(c.id).classList.add('marque-a');
        i++;
        app.compteur.innerHTML = `<div>Partie ${i} sur 52 : ${c.nom}. Payé : <b>${i}</b> jeton${i > 1 ? 's' : ''}, reçu : <b>${recu}</b>.</div>`;
        if (i >= 52) { app.finParfaite = null; app.arreter(); const b = app.ecrireBilan(app.jeu); if (fin) fin(b); }
      }, 45);
    };
    app.majEdition = () => {
      const prix = Number(app.curseur.value);
      const choisies = new Set(app.grille.selection);
      const jeu = { regle: '', recu: (c) => (choisies.has(c.id) ? prix : 0) };
      app.jeu = jeu;
      for (const c of PAQUET) app.grille.pastille(c.id, choisies.has(c.id) ? `+${prix}` : '', 'gain');
      app.regle.innerHTML = `Tu paies 1 jeton. Si tu tires une des <b>${choisies.size}</b> cartes choisies, tu reçois <b>${prix} jeton${prix > 1 ? 's' : ''}</b>.`;
      const b = app.ecrireBilan(jeu);
      livre.signaler('edition', { n: choisies.size, prix, net: b.net });
    };
    app.remettre = () => {
      app.arreter(); app.edition = false;
      app.zoneEdition.classList.add('cache');
      app.zoneEdition.classList.remove('attend-hypothese');
      app.grille.toutRemettre(); app.grille.actif = false;
      app.vue.montrer('jeu');
      app.poser(JEUX.coeur3);
    };
    app.remettre();
    return app;
  },

  pages: [
    {
      chapitre: 'Comprendre', titre: 'Le stand du forain',
      texte: `<p>À la fête foraine, un stand propose un jeu de cartes :</p>
<div class="encadre">Tu paies <b>1 jeton</b> pour jouer. Tu tires une carte. Si c'est un <b>cœur</b>, tu reçois <b>3 jetons</b>.</div>
<p>À droite, les cartes qui rapportent ont un fond orange et une pastille « +3 ».</p>
<p>Est-ce un jeu ${JUSTE} ? Autrement dit : si tu joues très, très longtemps, est-ce que tu finis avec autant de jetons qu'au début ?</p>
<p>Gagner 3 jetons pour 1 payé, ça a l'air intéressant… Mais tu ne gagnes pas à chaque fois !</p>
<div data-hypothese="stand"></div>
<p data-quand="hypothese-stand" class="cache">Comment en être sûr ? Les pages suivantes le vérifient : d'abord quelques parties, puis la « partie parfaite ».</p>`,
      entree(app, livre) {
        app.remettre();
        questionCompacte(livre, {
          id: 'stand', question: 'Si tu joues très longtemps à ce stand, qui est avantagé ?',
          choix: [{ v: 'joueur', t: 'le joueur' }, { v: 'juste', t: 'personne : c\'est juste' }, { v: 'forain', t: 'le forain' }],
          pourquoi: [
            { v: 'trois', t: 'On reçoit 3 jetons pour 1 payé', retour: 'Oui, mais seulement quand on tire un cœur : 1 fois sur 4. Les 3 autres fois, on perd son jeton.' },
            { v: 'quart', t: 'On ne gagne que 1 fois sur 4, et on ne reçoit que 3 jetons', juste: true },
          ],
          reponse: 'forain', motResultat: 'Le calcul (page 3)',
          expliquer: () => 'Sur 52 parties où chaque carte sort une fois, tu paies 52 jetons et tu en reçois 13 × 3 = 39.',
        });
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Quelques parties',
      texte: `<p>Joue quelques parties à droite avec <b>× 1</b>, puis <b>× 10</b>.</p>
<ul><li>Quand tu tires un cœur : tu as payé 1, reçu 3. Tu gagnes <b>+2</b>.</li>
<li>Sinon : tu as payé 1, reçu 0. Tu perds <b>−1</b>.</li></ul>
<p>Avec quelques parties, ça dépend de la chance : parfois tu es gagnant, parfois perdant. On ne peut rien conclure.</p>
<p>Pour savoir si le jeu est juste, il faut penser à <b>beaucoup</b> de parties. Mais comment le calculer ? Tourne la page.</p>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('sim');
        app.sim.definir([{ nom: 'Cœur → 3 jetons', exact: -1 / 4, exactHTML: `− ${brute(1, 4)} = −0,25`, essai: () => { const c = tirerUne(); return { r: JEUX.coeur3.recu(c) - 1, dessin: [c] }; } }]);
      },
    },
    {
      chapitre: 'Comprendre', titre: 'La partie parfaite',
      texte: `<p>Voici l'astuce : imagine <b>52 parties</b> où chaque carte du paquet sort <b>exactement une fois</b>. C'est une « partie parfaite » : chaque carte a sa juste part.</p>
<ul><li>Tu paies 1 jeton par partie : combien en tout ?</li>
<li>Les 13 cœurs te rapportent 3 jetons chacun : combien en tout ?</li></ul>
<div data-hypothese="bilan-coeur3"></div>
<div data-quand="hypothese-bilan-coeur3" class="cache"><button class="montre" data-action="parfaite">Montre-moi encore les 52 parties</button>
<p>Tu paies <b>52 jetons</b> ; tu reçois 13 × 3 = <b>39 jetons</b>. Bilan : 39 − 52 = <b>−13</b>. Tu as perdu 13 jetons en 52 parties.</p>
<p>Par partie : ${brute(13, 52)} = ${simple(13, 52)} de jeton perdu, ${MOYENNE}. Le jeu n'est <b>pas juste</b> : il avantage le forain.</p></div>`,
      entree(app, livre) {
        app.remettre();
        questionCompacte(livre, {
          id: 'bilan-coeur3', question: 'Sur la partie parfaite (52 parties), quel est ton bilan ? (négatif = tu perds)',
          nombre: { min: -52, max: 104, pas: 1, depart: 0, unite: 'jetons', format: jetons }, tolerance: 3, reponse: -13,
          reveler: () => app.parfaitePuis(JEUX.coeur3),
          expliquer: () => '39 reçus − 52 payés = −13.',
        });
      },
      actions: { parfaite(app) { app.poser(JEUX.coeur3); app.partieParfaite(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Rendre le jeu juste',
      texte: `<p>Que faudrait-il pour que le jeu soit juste ? Il faudrait recevoir autant qu'on paie : <b>52 jetons</b> sur la partie parfaite.</p>
<p>Avec 13 cœurs : 13 × <b>?</b> = 52.</p>
<div data-hypothese="prix-juste"></div>
<div data-quand="hypothese-prix-juste" class="cache"><p>Le prix doit être <b>4 jetons</b> : 13 × 4 = 52.</p>
<button class="montre" data-action="quatre">Montre-moi encore avec 4 jetons</button>
<p>Remarque : un cœur sort 1 fois sur 4… et le prix est 4 fois la mise. Ce n'est pas un hasard !</p></div>
<div class="encadre">Un jeu est juste quand <b>ce qu'on reçoit sur la partie parfaite</b> est égal à <b>ce qu'on paie</b>.</div>`,
      entree(app, livre) {
        app.remettre(); app.poser(JEUX.coeur3);
        questionCompacte(livre, {
          id: 'prix-juste', question: 'Combien de jetons un cœur doit-il rapporter pour que le jeu soit juste ?',
          nombre: { min: 1, max: 20, pas: 1, depart: 3, unite: 'jetons', format: jetons }, tolerance: 0, reponse: 4,
          reveler: () => app.parfaitePuis(JEUX.coeur4),
          expliquer: () => '13 cœurs × 4 jetons = 52 jetons reçus, autant que les 52 payés : bilan 0.',
        });
      },
      actions: { quatre(app) { app.poser(JEUX.coeur4); app.partieParfaite(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Plusieurs prix',
      texte: `<p>Un autre stand est plus généreux :</p>
<div class="encadre">Tu paies 1 jeton. Un <b>as</b> rapporte 10 jetons. Une <b>figure</b> rapporte 2 jetons.</div>
<div data-hypothese="bilan-deux-prix"></div>
<div data-quand="hypothese-bilan-deux-prix" class="cache"><p>Partie parfaite :</p>
<ul><li>4 as × 10 = <b>40</b> jetons ;</li><li>12 figures × 2 = <b>24</b> jetons ;</li><li>en tout : 40 + 24 = <b>64</b> jetons reçus, pour 52 payés.</li></ul>
<p>Bilan : 64 − 52 = <b>+12</b>. Par partie : ${brute(12, 52)} = ${simple(12, 52)} de jeton gagné ${MOYENNE}.</p>
<p>Ce stand perd de l'argent : il avantage <b>le joueur</b> ! (Les vrais forains ne font jamais ça…)</p>
<button class="montre" data-action="deux">Montre-moi encore</button></div>`,
      entree(app, livre) {
        app.remettre(); app.poser(JEUX.deuxPrix);
        questionCompacte(livre, {
          id: 'bilan-deux-prix', question: 'Sur la partie parfaite (52 parties), quel est ton bilan à ce stand ?',
          nombre: { min: -52, max: 104, pas: 1, depart: 0, unite: 'jetons', format: jetons }, tolerance: 3, reponse: 12,
          pourquoi: [
            { v: 'compte', t: '4 as × 10, plus 12 figures × 2, moins les 52 payés', juste: true },
            { v: 'rare', t: 'On gagne rarement, donc on perd', retour: 'On gagne 16 fois sur 52, mais les prix sont gros : c\'est le total reçu qui compte.' },
          ],
          reveler: () => app.parfaitePuis(JEUX.deuxPrix),
          expliquer: () => '40 + 24 = 64 reçus − 52 payés = +12.',
        });
      },
      actions: { deux(app) { app.poser(JEUX.deuxPrix); app.partieParfaite(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Essayer', titre: 'Invente un jeu juste',
      texte: `<p>À toi d'être le forain… honnête ! Touche les cartes qui gagnent, puis règle le prix avec le curseur.</p>
<p>L'appli calcule la partie parfaite. Le jeu est juste quand le bilan fait <b>0</b>.</p>
<div class="encadre defi"><ol>
<li>Un jeu juste où <b>4 cartes</b> gagnent.</li>
<li>Un jeu juste où <b>26 cartes</b> gagnent.</li>
<li>Un jeu juste où <b>une seule carte</b> gagne.</li></ol></div>
<p>D'abord, <b>calcule</b> chaque prix (sur la partie parfaite, tu paies 52 jetons). Le labo s'ouvre ensuite pour vérifier.</p>
<div data-hypothese="juste-4"></div><div data-hypothese="juste-26"></div><div data-hypothese="juste-1"></div>
<p data-quand="juste4" class="cache">✔ 4 cartes : prix 13 (4 × 13 = 52).</p>
<p data-quand="juste26" class="cache">✔ 26 cartes : prix 2 (26 × 2 = 52).</p>
<p data-quand="juste1" class="cache">✔ 1 carte : prix 52 ! Une chance sur 52 de gagner 52 jetons.</p>
<p>As-tu remarqué ? Moins il y a de cartes gagnantes, plus le prix doit être gros.</p>`,
      entree(app, livre) {
        app.remettre();
        app.edition = true;
        app.zoneEdition.classList.remove('cache');
        app.grille.actif = true;
        app.grille.effacerMarques();
        app.curseur.value = 3;
        app.majEdition();
        const hs = [];
        const ouvrir = () => {
          const pret = hs.length === 3 && hs.every((h) => h.etat === 'revele');
          app.grille.actif = pret; app.grille.element.classList.toggle('inactive', !pret);
          app.zoneEdition.classList.toggle('attend-hypothese', !pret);
        };
        for (const [k, rep] of [[4, 13], [26, 2], [1, 52]]) {
          hs.push(questionCompacte(livre, {
            id: `juste-${k}`, question: `${k} carte${k > 1 ? 's gagnent' : ' gagne'} : quel prix rend le jeu juste ?`,
            nombre: { min: 1, max: 60, pas: 1, depart: 5, unite: 'jetons', format: jetons }, tolerance: 0, reponse: rep,
            expliquer: () => `${k} × ${rep} = 52 : on reçoit autant qu'on paie.`,
            apres: () => setTimeout(ouvrir),
          }));
        }
        ouvrir();
      },
      quand: {
        edition({ n, net }, livre) {
          if (net !== 0 || !n) return;
          livre.dire('Bilan 0 : ton jeu est juste !', 'bon');
          if (n === 4) livre.signaler('juste4');
          if (n === 26) livre.signaler('juste26');
          if (n === 1) { livre.signaler('juste1'); livre.reussir('forainHonnete'); }
        },
      },
      sortie(app) { app.edition = false; app.zoneEdition.classList.add('cache'); },
    },
    {
      chapitre: 'Parier', titre: 'Parie : la proposition du forain',
      texte: `<p>Le forain te fait une offre qui a l'air formidable :</p>
<div class="encadre">« Tu paies 1 jeton. Si tu tires un <b>as</b>, je te donne <b>12 jetons</b> ! Douze fois ta mise ! »</div>
<p>Qui est avantagé si on joue longtemps ? Parie à droite, et dis sur quoi tu t'appuies.</p>
<div data-quand="hypothese-forain" class="cache"><p>La partie parfaite :</p>
<button class="montre" data-action="parfaite">Montre-moi encore</button>
<p>4 as × 12 = <b>48</b> jetons reçus, pour 52 payés. Bilan : <b>−4</b>. Par partie : ${brute(4, 52)} = ${simple(4, 52)} de jeton perdu.</p></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'jeu');
        app.poser(JEUX.forain);
        app.pari.definir('Avec « as → 12 jetons », qui est avantagé ?', [
          { id: 'joueur', texte: 'Le joueur' }, { id: 'juste', texte: 'Personne : c\'est juste' }, { id: 'forain', texte: 'Le forain' }], {
          id: 'forain', reponse: 'forain', motResultat: 'La partie parfaite dit',
          rappel: 'Un as sort 4 fois sur 52, c\'est-à-dire 1 fois sur 13. Sur la partie parfaite, tu paies 52 jetons.',
          pourquoi: [
            { v: 'douze', t: '12 fois la mise, c\'est énorme', retour: '12 fois la mise… mais un as ne sort que 1 fois sur 13 : il faudrait 13 fois la mise pour que ce soit juste.' },
            { v: 'parfaite', t: '4 as × 12 = 48 jetons, moins que les 52 payés', juste: true },
          ],
          reveler: () => app.parfaitePuis(JEUX.forain),
          expliquer: () => 'Pour que ce soit juste, un as devrait rapporter 13 jetons (1 chance sur 13 → 13 fois la mise). Avec 12, le forain garde un petit bout à chaque partie.',
        });
      },
      actions: {
        parfaite(app) { app.poser(JEUX.forain); app.partieParfaite(); },
      },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Simuler', titre: 'Mille parties au stand',
      texte: `<p>Vérifions par la simulation. Deux stands :</p>
<ul><li>celui du forain : as → 12 jetons. Le calcul dit : ${simple(4, 52)} de jeton perdu par partie, environ −0,077 ;</li>
<li>un stand honnête : as → 13 jetons. Le calcul dit : 0.</li></ul>
<p>D'abord, prédis :</p>
<div data-hypothese="sim-forain"></div>
<p>Ensuite, joue quelques parties : avec un peu de chance, tu peux être gagnant chez le forain ! Puis lance <b>× 10 000</b>.</p>
<p data-quand="beaucoup" class="cache">Sur des milliers de parties, le forain gagne <b>à coup sûr</b> : chaque partie lui rapporte en moyenne un petit bout de jeton, et ces petits bouts s'additionnent. C'est comme ça que gagnent les casinos !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const essai = (jeu) => () => { const c = tirerUne(); return { r: jeu.recu(c) - 1, dessin: [c] }; };
        app.sim.definir([
          { nom: 'Stand du forain : as → 12 jetons', exact: -4 / 52, exactHTML: `− ${brute(1, 13)} ≈ −0,077`, essai: essai(JEUX.forain) },
          { nom: 'Stand honnête : as → 13 jetons', exact: 0, exactHTML: '0', essai: essai(JEUX.asJuste) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 10000) livre.signaler('beaucoup'); };
        predireSimulation(livre, app.sim, {
          id: 'sim-forain', essais: 10000, mesure: (s) => s.series[0].somme,
          question: 'Après <b>10 000</b> parties chez le forain, quel sera ton bilan ? (négatif = tu perds)',
          rappel: 'Chez le forain, tu perds en moyenne 1/13 de jeton par partie (environ 0,077).',
          nombre: { min: -3000, max: 1000, pas: 10, depart: 0, unite: 'jetons', format: jetons }, tolerance: 400,
          pourquoi: [
            { v: 'calcul', t: '10 000 parties × un petit bout perdu (1/13)', juste: true },
            { v: 'chance', t: 'Ça dépend de la chance, on ne peut rien prévoir', retour: 'Pour une partie, oui. Mais sur 10 000 parties, les petits bouts s\'additionnent : la chance ne compense presque plus.' },
          ],
          expliquer: () => 'Le calcul prévoyait environ <b>−770</b> (10 000 ÷ 13). Le hasard fait bouger de quelques centaines, mais le bilan reste négatif presque à chaque fois.',
        });
      },
      sortie(app) { app.sim.quandLot = null; },
    },
    {
      chapitre: 'À retenir', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li>Une partie ne dit rien : il faut penser à <b>beaucoup</b> de parties.</li>
<li>La <b>partie parfaite</b> : 52 parties, chaque carte sort une fois. On compte ce qu'on paie et ce qu'on reçoit.</li>
<li>Un jeu est <b>juste</b> quand les deux sont égaux : le bilan fait 0.</li>
<li>Bilan ÷ 52 = ce qu'on gagne ou perd par partie, ${MOYENNE}.</li>
<li>« As → 12 jetons » a l'air généreux, mais fait perdre ${simple(1, 13)} de jeton par partie.</li>
<li>Pour un jeu juste : 1 chance sur 13 → prix 13 fois la mise.</li></ul></div>
<p>Dernier livre : les pièges du hasard, où notre ${MOTS.intuition} se trompe complètement.</p>`,
      entree(app, livre) { app.remettre(); app.poser(JEUX.forain); app.ecrireBilan(JEUX.forain); livre.reussir('lu'); },
    },
  ],
};
