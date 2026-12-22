// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « L'horloge et le chronogramme » : le fil qui bat tout seul, comment lire un chronogramme (avec un petit jeu),
// une porte ET qui laisse passer l'horloge, et le défi du clignotant (niveau clignotant).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, planAvecChrono } from '../logique/outils.js';
import { creerChrono, AIDE_CHRONO } from '../logique/chrono.js';
import { placerHypothese, noterHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

// Un chronogramme d'exemple, pour apprendre à lire : l'horloge H, un interrupteur A, une lampe S = H ET A
const EXEMPLE = [
  { H: 0, A: 0, S: 0 }, { H: 1, A: 0, S: 0 }, { H: 0, A: 0, S: 0 }, { H: 1, A: 1, S: 1 }, { H: 0, A: 1, S: 0 },
  { H: 1, A: 1, S: 1 }, { H: 0, A: 1, S: 0 }, { H: 1, A: 0, S: 0 }, { H: 0, A: 0, S: 0 }, { H: 1, A: 0, S: 0 },
];
const QUESTIONS = [
  { q: 'Touche l\'instant où <b>A s\'allume</b> (passe de 0 à 1).', bon: (k) => EXEMPLE[k].A === 1 && (k === 0 || EXEMPLE[k - 1].A === 0) },
  { q: 'Touche un instant où la <b>lampe S est allumée</b>.', bon: (k) => EXEMPLE[k].S === 1 },
  { q: 'Touche un instant où l\'horloge est en haut (H = 1) mais où S reste <b>éteinte</b>.', bon: (k) => EXEMPLE[k].H === 1 && EXEMPLE[k].S === 0 },
];

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'L\'horloge et le chronogramme',
  sousTitre: 'le chef d\'orchestre, et le dessin du temps',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'L\'horloge', titre: 'Le chef d\'orchestre',
      texte: `<p>Jusqu'ici, rien ne bougeait tout seul : c'est toi qui touchais les interrupteurs. Un ordinateur, lui, a un ${MOTS.horloge} : un fil qui passe de 0 à 1, puis de 1 à 0, encore et encore, très régulièrement.</p>
<p>Chaque fois que l'horloge <b>monte</b> (de 0 à 1), c'est un <b>tic</b> ⏫. Quand elle redescend, c'est un <b>tac</b> ⏬. À chaque tic, toutes les pièces qui écoutent l'horloge font un pas <b>en même temps</b>, comme des musiciens qui suivent le bâton du chef d'orchestre.</p>
<p>Dans l'appli : touche <b>⏭️ Un tic</b> pour avancer d'un coup, ou <b>▶ Marche</b> pour que l'horloge batte toute seule (🐢 lentement ou 🐇 vite).</p>
<button class="montre" data-action="marche">Montre-moi</button>
<p>Dans un téléphone ou un ordinateur, l'horloge bat des <b>milliards</b> de fois par seconde. Ici, on la ralentit énormément pour voir ce qui se passe.</p>`,
      entree(app) {
        app.vider(); app.titre('Une horloge et une lampe');
        planAvecChrono(app, { pieces: [{ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 40, fixe: true }, { id: 'l', type: 'lampe', nom: 'L', x: 260, y: 40, fixe: true }], fils: [{ de: ['h', 'S'], vers: ['l', 'A'] }] },
          { signaux: [{ nom: 'H' }, { nom: 'L' }], lectureSeule: true, hauteur: 'min(26vh, 220px)' });
      },
      actions: { marche(app) { for (let k = 0; k < 4; k++) app.plan.tic(); } },
    },
    {
      chapitre: 'Le chronogramme', titre: 'Comment lire un chronogramme',
      texte: `<p>Ce qui change avec le temps, on le dessine dans un ${MOTS.chronogramme}. Il se lit comme ça :</p>
<ol>${AIDE_CHRONO.slice(0, 5).map((x) => `<li>${x}</li>`).join('')}</ol>
<p>Dans l'exemple de l'appli, il y a trois fils : l'horloge <b>H</b>, un interrupteur <b>A</b>, et une lampe <b>S</b> branchée sur une porte ET (S = H ET A).</p>
<p>Réponds aux questions en <b>touchant la bonne colonne</b> du chronogramme. Une seule réponse par question : regarde bien avant de toucher !</p>
<p data-quand="lu" class="cache">🏅 Les trois questions sont faites. Remarque : S ne s'allume que quand H <b>et</b> A sont en haut en même temps. C'est la porte ET… dessinée dans le temps.</p>`,
      entree(app, livre) {
        app.vider(); app.titre('Lire un chronogramme');
        // « Hypothèse d'abord » (19/12) : une seule colonne touchée par question (plus de « touche jusqu'à trouver ») ;
        // la réponse est expliquée avec les valeurs de la colonne choisie, puis on passe à la question suivante.
        let n = 0, justes = 0;
        const question = el('div', { class: 'q-sci', 'aria-live': 'polite' });
        const reponse = el('div', { 'aria-live': 'polite' });
        const majQ = () => { question.innerHTML = n < QUESTIONS.length ? `Question ${n + 1} sur ${QUESTIONS.length} : ${QUESTIONS[n].q}` : `Fini : ${justes} réponse${justes > 1 ? 's' : ''} juste${justes > 1 ? 's' : ''} sur ${QUESTIONS.length}.`; };
        const valeurs = (k) => `H = ${EXEMPLE[k].H}, A = ${EXEMPLE[k].A}, S = ${EXEMPLE[k].S}`;
        app.corps.append(question);
        const c = creerChrono(app.corps, { signaux: [{ nom: 'H' }, { nom: 'A' }, { nom: 'S' }], ouvert: true, surToucher: (k) => {
          if (n >= QUESTIONS.length) return;
          const Q = QUESTIONS[n], bon = Q.bon(k);
          const juste = EXEMPLE.findIndex((x, i) => Q.bon(i));
          if (bon) justes++;
          noterHypothese(livre, { id: `lire-chrono-${n + 1}`, question: Q.q.replace(/<[^>]+>/g, ''), pari: `l'instant ${k + 1}`, reponse: bon ? `l'instant ${k + 1}` : `par exemple l'instant ${juste + 1}`, proche: bon });
          reponse.innerHTML = bon ? `✅ Oui, l'instant ${k + 1} (${valeurs(k)}).`
            : `🤔 À l'instant ${k + 1}, on lit ${valeurs(k)}. Un instant qui va : le ${juste + 1} (${valeurs(juste)}). Pour lire, on cherche la ligne par son nom (à gauche), puis on regarde si elle est en haut (1) ou en bas (0).`;
          n++; majQ();
          if (n === QUESTIONS.length) { livre.reussir('lire-chrono'); livre.signaler('lu', { justes }); }
        } });
        c.remplir(EXEMPLE, EXEMPLE.map((x, k) => (x.H && (!k || !EXEMPLE[k - 1].H) ? '⏫' : '')));
        app.corps.append(reponse);
        majQ();
        app.lecture = { repondre: (k) => c.boite.querySelector(`[data-instant="${k}"]`).dispatchEvent(new MouseEvent('click')) };
      },
    },
    {
      chapitre: 'Le chronogramme', titre: 'Une porte qui laisse passer le temps',
      texte: `<p>Voici le montage de l'exemple, en vrai : l'horloge et l'interrupteur A entrent dans une porte ET.</p>
<p>Fais battre l'horloge (▶ Marche), puis allume et éteins A pendant qu'elle bat. Regarde le chronogramme se dessiner en dessous, instant après instant.</p>
<div data-hypothese="h-et-a"></div>
<div data-quand="hypothese-h-et-a" class="cache"><p>Quand A vaut 0, la porte ET bloque : S reste éteinte. Quand A vaut 1, S <b>clignote avec l'horloge</b>. A est comme un robinet qui laisse passer (ou pas) les tics.</p>
<button class="montre" data-action="essai">Montre-moi</button></div>`,
      entree(app, livre) {
        app.vider(); app.titre('H ET A');
        planAvecChrono(app, {
          pieces: [{ id: 'h', type: 'horloge', nom: 'H', x: 20, y: 30, fixe: true }, { id: 'a', type: 'interrupteur', nom: 'A', x: 20, y: 140, fixe: true }, { id: 'g', type: 'et', x: 200, y: 80 }, { id: 's', type: 'lampe', nom: 'S', x: 360, y: 80, fixe: true }],
          fils: [{ de: ['h', 'S'], vers: ['g', 'A'] }, { de: ['a', 'S'], vers: ['g', 'B'] }, { de: ['g', 'S'], vers: ['s', 'A'] }],
        }, { signaux: [{ nom: 'H' }, { nom: 'A' }, { nom: 'S' }], lectureSeule: true });
        const debloquer = bloquerAvant(app.plan.boite, app.chrono.boite);
        placerHypothese(livre, {
          id: 'h-et-a', question: 'On allume A, et l\'horloge bat (tic, tac, tic, tac…). Que fait la lampe S ?',
          rappel: ['La porte ET donne 1 seulement si ses deux entrées valent 1.', 'Ici, ses deux entrées sont l\'horloge H (qui monte et descend sans arrêt) et l\'interrupteur A.'],
          choix: [{ v: 'eteinte', t: 'Elle reste éteinte', icone: '⚫' }, { v: 'allumee', t: 'Elle reste allumée', icone: '💡' }, { v: 'clignote', t: 'Elle clignote avec l\'horloge', icone: '✨' }],
          pourquoi: [{ v: 'suit', t: 'A vaut 1, donc S suit H', juste: true }, { v: 'a', t: 'A est allumé, donc S aussi', retour: 'A seul ne suffit pas : c\'est un ET, il faut aussi H = 1. Quand l\'horloge redescend, S s\'éteint.' }],
          reponse: 'clignote', motResultat: 'Ce qui se passe',
          reveler: () => { debloquer(); app.plan.basculer('a', 1); for (let k = 0; k < 4; k++) app.plan.tic(); },
        });
      },
      actions: { essai(app) { app.plan.tic(); app.plan.tic(); app.plan.basculer('a', 1); for (let k = 0; k < 4; k++) app.plan.tic(); app.plan.basculer('a', 0); app.plan.tic(); app.plan.tic(); } },
    },
    {
      chapitre: 'Défi', titre: 'Le clignotant',
      texte: `<p>Les voitures ont deux clignotants qui… non, ici on veut deux lampes qui clignotent <b>chacune leur tour</b>, comme les feux d'un passage à niveau.</p>
<p>Quand l'horloge est à 0, G est allumée et D éteinte ; quand l'horloge est à 1, c'est l'inverse.</p>
<p>Construis-le, essaie-le avec ⏭️ Un tic, puis ✅ Vérifier : le juge joue l'horloge et compare ton chronogramme à celui qu'on attend (en <b>pointillés violets</b>).</p>
<p data-quand="reussi" class="cache">🎉 Bien joué. Tu as remarqué ? Le juge ne regarde pas tes fils : il regarde seulement si ton chronogramme suit le chronogramme attendu. C'est comme ça qu'on vérifie les vraies puces.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'clignotant'); },
    },
    {
      chapitre: 'Défi', titre: 'Et la mémoire ?',
      texte: `<p>L'horloge donne le rythme. Mais pour qu'un ordinateur fasse quelque chose d'un tic au suivant (compter, calculer étape par étape), il faut qu'il <b>se souvienne</b> de ce qu'il y avait avant.</p>
<p>Or une porte n'a <b>aucune mémoire</b> : sa sortie ne dépend que de ce qui arrive sur ses entrées, maintenant. Si A s'éteint, tout s'éteint derrière.</p>
<p>Comment fabriquer un souvenir avec des portes qui oublient tout ? Avec une astuce surprenante : des portes qui <b>se tiennent la main</b>. C'est le livre ${LIENS.livre('memoire', 'La mémoire : des portes qui se tiennent la main')}.</p>`,
      entree(app) {
        app.vider(); app.titre('Rappel : comment lire');
        creerChrono(app.corps, { signaux: [{ nom: 'H' }, { nom: 'A' }, { nom: 'S' }], ouvert: true }).remplir(EXEMPLE);
      },
    },
  ],
};
