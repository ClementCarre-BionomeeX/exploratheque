// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre 6 : est-ce un jeu juste ? (on compte « la partie parfaite » : chaque carte sort une fois)
import { el, nombre, simplifier } from '../../../commun/outils.js';
import { PAQUET, CONDITIONS as C, MOTS, mot, brute, simple, tirerUne } from '../jeu.js';
import { grilleCartes, pari, simulateur, panneau, vues } from '../widgets.js';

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
  sousTitre: 'qui gagne quand on joue longtemps',

  monter(zone, livre) {
    const app = { jeu: JEUX.coeur3, timer: null, prix: 3 };
    app.regle = el('div', { class: 'consigne' });
    app.grille = grilleCartes({ choisir: false, quandChange: () => { if (app.edition) app.majEdition(); } });
    app.compteur = el('div', { class: 'bilan', 'aria-live': 'polite' });
    app.curseur = el('input', { type: 'range', min: 1, max: 52, value: 3, 'aria-label': 'jetons reçus', oninput: () => app.majEdition() });
    app.edition = false;
    app.zoneEdition = el('div', { class: 'cache' }, el('div', { class: 'consigne' }, 'Touche les cartes qui gagnent, puis règle le prix :'), app.curseur);
    app.pari = pari({ question: '', choix: [], quandPari: (id) => livre.signaler('pari', id) });
    app.sim = simulateur({ titre: 'On joue, encore et encore', mode: 'gain' });
    app.vue = vues(zone, {
      jeu: panneau('Le jeu', app.regle, app.zoneEdition, app.grille.element, app.compteur),
      pari: panneau('Parie d\'abord', app.pari.element),
      sim: panneau(null, app.sim.element),
    });

    app.arreter = () => { if (app.timer) clearInterval(app.timer); app.timer = null; };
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
        + `<div>Bilan : <span class="gros ${b.net > 0 ? 'plus' : b.net < 0 ? 'moins' : ''}">${b.net > 0 ? '+' : ''}${b.net}</span> jeton${Math.abs(b.net) > 1 ? 's' : ''}`
        + ` &nbsp; Par partie, ${MOYENNE} : ${parPartieHTML(b.net)}</div>`;
      return b;
    };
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
        if (i >= 52) { app.arreter(); const b = app.ecrireBilan(app.jeu); if (fin) fin(b); }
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
<p>Gagner 3 jetons pour 1 payé, ça a l'air intéressant… Mais tu ne gagnes pas à chaque fois !</p>`,
      entree(app) { app.remettre(); },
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
<button class="montre" data-action="parfaite">Montre-moi les 52 parties</button>
<ul><li>Tu paies 1 jeton par partie : <b>52 jetons</b>.</li>
<li>Les 13 cœurs te rapportent 3 jetons chacun : 13 × 3 = <b>39 jetons</b>.</li></ul>
<p>Bilan : 39 − 52 = <b>−13</b>. Tu as perdu 13 jetons en 52 parties.</p>
<p>Par partie : ${brute(13, 52)} = ${simple(13, 52)} de jeton perdu, ${MOYENNE}. Le jeu n'est <b>pas juste</b> : il avantage le forain.</p>`,
      entree(app) { app.remettre(); },
      actions: { parfaite(app) { app.poser(JEUX.coeur3); app.partieParfaite(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Rendre le jeu juste',
      texte: `<p>Que faudrait-il pour que le jeu soit juste ? Il faudrait recevoir autant qu'on paie : <b>52 jetons</b> sur la partie parfaite.</p>
<p>Avec 13 cœurs : 13 × <b>?</b> = 52. Le prix doit être <b>4 jetons</b>.</p>
<button class="montre" data-action="quatre">Montre-moi avec 4 jetons</button>
<p>Remarque : un cœur sort 1 fois sur 4… et le prix est 4 fois la mise. Ce n'est pas un hasard !</p>
<div class="encadre">Un jeu est juste quand <b>ce qu'on reçoit sur la partie parfaite</b> est égal à <b>ce qu'on paie</b>.</div>`,
      entree(app) { app.remettre(); app.poser(JEUX.coeur4); },
      actions: { quatre(app) { app.poser(JEUX.coeur4); app.partieParfaite(); } },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Comprendre', titre: 'Plusieurs prix',
      texte: `<p>Un autre stand est plus généreux :</p>
<div class="encadre">Tu paies 1 jeton. Un <b>as</b> rapporte 10 jetons. Une <b>figure</b> rapporte 2 jetons.</div>
<p>Partie parfaite :</p>
<ul><li>4 as × 10 = <b>40</b> jetons ;</li><li>12 figures × 2 = <b>24</b> jetons ;</li><li>en tout : 40 + 24 = <b>64</b> jetons reçus, pour 52 payés.</li></ul>
<p>Bilan : 64 − 52 = <b>+12</b>. Par partie : ${brute(12, 52)} = ${simple(12, 52)} de jeton gagné ${MOYENNE}.</p>
<p>Ce stand perd de l'argent : il avantage <b>le joueur</b> ! (Les vrais forains ne font jamais ça…)</p>
<button class="montre" data-action="deux">Montre-moi</button>`,
      entree(app) { app.remettre(); app.poser(JEUX.deuxPrix); },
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
<p data-quand="juste4" class="cache">✔ 4 cartes : prix 13 (4 × 13 = 52).</p>
<p data-quand="juste26" class="cache">✔ 26 cartes : prix 2 (26 × 2 = 52).</p>
<p data-quand="juste1" class="cache">✔ 1 carte : prix 52 ! Une chance sur 52 de gagner 52 jetons.</p>
<p>As-tu remarqué ? Moins il y a de cartes gagnantes, plus le prix doit être gros.</p>`,
      entree(app) {
        app.remettre();
        app.edition = true;
        app.zoneEdition.classList.remove('cache');
        app.grille.actif = true;
        app.grille.effacerMarques();
        app.curseur.value = 3;
        app.majEdition();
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
<p>Qui est avantagé si on joue longtemps ? Parie à droite.</p>
<div data-quand="pari" class="cache"><p>Calculons la partie parfaite :</p>
<button class="montre" data-action="parfaite">Montre-moi</button>
<p>4 as × 12 = <b>48</b> jetons reçus, pour 52 payés. Bilan : <b>−4</b>. Par partie : ${brute(4, 52)} = ${simple(4, 52)} de jeton perdu.</p>
<button class="montre" data-action="reveler">Dévoile la réponse</button></div>`,
      entree(app) {
        app.remettre();
        app.vue.montrer('pari', 'jeu');
        app.poser(JEUX.forain);
        app.pari.definir('Avec « as → 12 jetons », qui est avantagé ?', [
          { id: 'joueur', texte: 'Le joueur' }, { id: 'juste', texte: 'Personne : c\'est juste' }, { id: 'forain', texte: 'Le forain' }]);
      },
      actions: {
        parfaite(app) { app.poser(JEUX.forain); app.partieParfaite(); },
        reveler(app, livre) {
          app.pari.reveler('forain');
          livre.dire('Le forain ! Pour que ce soit juste, un as devrait rapporter 13 jetons (1 chance sur 13 → 13 fois la mise). Avec 12, il garde un petit bout à chaque partie.', 'bon');
        },
      },
      sortie(app) { app.arreter(); },
    },
    {
      chapitre: 'Simuler', titre: 'Mille parties au stand',
      texte: `<p>Vérifions par la simulation. Deux stands :</p>
<ul><li>celui du forain : as → 12 jetons. Le calcul dit : ${simple(4, 52)} de jeton perdu par partie, environ −0,077 ;</li>
<li>un stand honnête : as → 13 jetons. Le calcul dit : 0.</li></ul>
<p>Joue quelques parties d'abord : avec un peu de chance, tu peux être gagnant chez le forain ! Puis lance <b>× 10 000</b>.</p>
<p data-quand="beaucoup" class="cache">Sur des milliers de parties, le forain gagne <b>à coup sûr</b> : chaque partie lui rapporte en moyenne un petit bout de jeton, et ces petits bouts s'additionnent. C'est comme ça que gagnent les casinos !</p>`,
      entree(app, livre) {
        app.vue.montrer('sim');
        const essai = (jeu) => () => { const c = tirerUne(); return { r: jeu.recu(c) - 1, dessin: [c] }; };
        app.sim.definir([
          { nom: 'Stand du forain : as → 12 jetons', exact: -4 / 52, exactHTML: `− ${brute(1, 13)} ≈ −0,077`, essai: essai(JEUX.forain) },
          { nom: 'Stand honnête : as → 13 jetons', exact: 0, exactHTML: '0', essai: essai(JEUX.asJuste) },
        ]);
        app.sim.quandLot = (s) => { if (s.series[0].essais >= 10000) livre.signaler('beaucoup'); };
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
