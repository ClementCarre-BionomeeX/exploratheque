// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le processeur » (planche « Comment pense un ordinateur », vague 4) : une seule mémoire pour le programme et
// les nombres (l'idée de von Neumann, dite simplement), le défi d'assembler le processeur (niveau processeur), puis le
// processeur qui tourne tic par tic : le bus animé (qui parle, qui écoute), le temps en cours, le chronogramme des
// signaux de commande, la mémoire ; une addition, puis une boucle (compte à rebours).
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot, boitesCompletes } from '../logique/outils.js';
import { programme, executer } from '../logique/emulateur.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { binaire } from '../logique/instructions.js';
import { creerVueCPU, mnemonique } from '../logique/vue-cpu.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;

/** Le programme et ses nombres, dans la même mémoire : un tableau coloré (instructions / nombres) */
function uneMemoire(app, livre) {
  app.vider(); app.titre('Une seule mémoire');
  const p = programme('addition');
  const sortes = p.octets.map((x, k) => (k < 4 ? 'instruction' : k >= 14 ? 'nombre' : 'vide'));
  let montrer = false;
  const table = el('table', { class: 'table-verite table-memoire-cpu' });
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  function dessiner() {
    table.replaceChildren(el('tr', {}, el('th', {}, 'case'), el('th', {}, 'octet'), el('th', {}, 'c\'est…'), el('th', {}, 'lu comme une instruction')),
      ...p.octets.map((x, k) => el('tr', { 'data-case': k, class: montrer && sortes[k] === 'nombre' ? 'adressee' : '', onclick: () => lire(k) }, el('td', {}, String(k)), el('td', { html: octetHTML(x) }),
        el('td', {}, sortes[k] === 'instruction' ? '📜 une instruction' : sortes[k] === 'nombre' ? `🔢 le nombre ${x}` : '(vide : 0)'), el('td', {}, mnemonique(x)))));
  }
  function lire(k) {
    const x = p.octets[k];
    phrase.innerHTML = sortes[k] === 'nombre' ? `Case ${k} : ${octetHTML(x)}. Pour le programme, c'est le nombre <b>${x}</b>. Mais si CP tombait dessus, le processeur le lirait comme l'instruction <b>${mnemonique(x)}</b> : il ne sait pas faire la différence !`
      : sortes[k] === 'instruction' ? `Case ${k} : ${octetHTML(x)} = <b>${mnemonique(x)}</b>. C'est aussi le nombre ${x} : pour la mémoire, ce n'est qu'un octet.`
        : `Case ${k} : 0, c'est-à-dire STOP. Une mémoire vide arrête tout.`;
    livre.signaler('case', { k });
  }
  app.corps.append(el('p', { class: 'petit-texte' }, 'Touche une case pour la lire.'), table, phrase);
  dessiner();
  app.memoire = { montrer() { montrer = true; dessiner(); lire(14); }, lire };
}

/** Le processeur qui tourne : la vue tic par tic, avec un programme de référence */
function ticParTic(app, livre, id, { chrono = true } = {}) {
  app.vider(); app.titre(`Tic par tic : ${programme(id).titre.toLowerCase()}`);
  const boites = boitesCompletes(app.etat);
  app.cpu = creerVueCPU(app.corps, { boites, octets: programme(id).octets, chrono, quand: (ev, e) => {
    if (ev === 'tic') { livre.signaler(`temps${e.phase}`, e); if (e.instructions >= 1) livre.reussir(`tic-${id}`); }
    if (ev === 'arret') livre.signaler('arret', e);
  } });
  return app.cpu;
}

export default {
  titre: 'Le processeur',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'un vrai petit ordinateur, tic par tic',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Une mémoire', titre: 'Le programme ET les nombres',
      texte: `<p>Dans notre ordinateur, il n'y a qu'<b>une seule mémoire</b> : la RAM de 16 cases. Elle garde à la fois le <b>programme</b> (les instructions) et les <b>nombres</b> avec lesquels il calcule.</p>
<p>Ici, les cases 0 à 3 sont le programme « additionner deux nombres », les cases 14 et 15 les deux nombres. Pour la mémoire, tout ça n'est que des ${MOTS.octet}s : c'est CP qui décide ce qui sera lu comme une instruction.</p>
<p>Cette idée géniale (une mémoire pour tout) date des années 1940 ; on l'appelle « l'architecture de ${mot('von Neumann', 'John von Neumann, un mathématicien qui a décrit en 1945 un ordinateur gardant son programme dans la même mémoire que ses nombres. Presque tous les ordinateurs marchent encore comme ça.')} ». Grâce à elle, changer de programme, c'est juste écrire d'autres octets : pas besoin de recâbler la machine !</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="case" class="cache">🔢 Un octet peut être un nombre ou une instruction : tout dépend de qui le lit.</p>`,
      entree(app, livre) { uneMemoire(app, livre); },
      actions: { montrer(app) { app.memoire.montrer(); } },
    },
    {
      chapitre: 'Assembler', titre: 'Défi : le processeur',
      texte: `<p>Le grand assemblage ! Tout se branche autour du <b>bus</b> :</p>
<ul><li>parlent sur le bus : la <b>RAM</b> (quand PR) et <b>ACC</b> (quand PA) ;</li><li>écoutent le bus : <b>RI</b>, <b>ACC</b>, la <b>RAM</b> et l'<b>écran</b> (un REGISTRE-8) ;</li><li>l'adresse de la RAM : <b>CP</b> pendant « chercher », sinon l'<b>ADR</b> de l'instruction (un aiguilleur) ;</li><li>le <b>séquenceur</b> et l'<b>UC</b> commandent tout.</li></ul>
<p>Le juge range 6 programmes d'essai dans ta RAM-16 et regarde ce qu'ils affichent (déplie « Les programmes d'essai du juge »).</p>
${modele('Ton processeur a plus de 900 portes de base (sans compter la RAM) ; un processeur de téléphone, des milliards de transistors. Mais l\'idée est la même : chercher, décoder, exécuter.')}
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte PROCESSEUR est prête : tu as fabriqué un ordinateur, en partant du transistor !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'processeur', { hauteur: 'min(62vh, 600px)' }); },
    },
    {
      chapitre: 'Tic par tic', titre: 'Une addition, tic par tic',
      texte: `<p>Voici ton processeur au travail (le tien si tu l'as fabriqué, sinon celui de l'usine 🔒), avec le programme « 25 + 17 ».</p>
<ul><li>sur le dessin, la pièce qui <b>parle</b> est verte, celles qui <b>écoutent</b> sont orange, et le nombre <b>coule</b> sur le bus ;</li><li>à droite, l'UC montre le temps en cours et les signaux allumés ;</li><li>sous le dessin : la mémoire, puis le ${MOTS.chronogramme} des signaux.</li></ul>
<p>Touche « ⏭️ Un tic » et lis la phrase jaune à chaque fois.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="temps1" class="cache">🔍 Décoder : RI a rangé l'instruction, CP a déjà avancé.</p>
<p data-quand="temps2" class="cache">⚙️ Exécuter : regarde qui parle et qui écoute sur le bus.</p>
<div data-hypothese="tics-addition"></div>
<p data-quand="arret" class="cache">🎉 42 sur l'écran ! 4 instructions, 12 tics.</p>`,
      entree(app, livre) {
        ticParTic(app, livre, 'addition');
        const debloquer = bloquerAvant(...app.corps.children);
        const ref = executer(programme('addition').octets, 300);
        placerHypothese(livre, {
          id: 'tics-addition', question: 'Le programme : CHARGER 14, AJOUTER 15, AFFICHER, STOP. Combien de <b>tics</b> d\'horloge avant que le processeur s\'arrête ?',
          rappel: ['Chaque instruction se fait en trois temps : chercher, décoder, exécuter (« Le chef d\'orchestre »).', 'Un temps = un tic d\'horloge.'],
          nombre: { min: 1, max: 30, pas: 1, depart: 4, ...compte('tics') }, tolerance: 0,
          pourquoi: [{ v: 'trois', t: '3 tics par instruction, STOP compris', juste: true }, { v: 'un', t: 'Un tic par instruction', retour: 'Un tic ne suffit pas : il faut d\'abord chercher l\'instruction dans la mémoire, puis la décoder, puis l\'exécuter.' }],
          reponse: ref.tics,
          comparer: (pari, vrai, { defaut }) => `${defaut} 4 instructions × 3 temps = <b>${vrai}</b> tics : même STOP doit être cherché et décodé avant d'arrêter l'horloge.`,
          reveler: () => { debloquer(); },
        });
      },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.tic(); app.cpu.tic(); } },
    },
    {
      chapitre: 'Une boucle', titre: 'Compter à rebours',
      texte: `<p>Un programme qui revient en arrière : le compte à rebours.</p>
<ul><li>case 1 : AFFICHER ; case 2 : SOUSTRAIRE 14 (enlève 1) ;</li><li>case 3 : SAUTER SI ZÉRO 5 : si ACC vaut 0, on sort de la boucle ;</li><li>case 4 : SAUTER 1 : sinon, on recommence à la case 1.</li></ul>
<p>Choisis une vitesse et touche « ⏯ Jouer ». Regarde CP dans le chronogramme : il avance, puis <b>retombe</b> à 1 à chaque tour de boucle.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
${modele('Les boucles sont ce qui rend les ordinateurs puissants : quelques instructions, répétées des milliers de fois. Change le 3 de la case 13 (touche la ligne) pour compter à rebours depuis un autre nombre.')}
<div data-hypothese="rebours-affiches"></div>
<p data-quand="arret" class="cache">⏹️ 3, 2, 1, 0 : la boucle a tourné, puis SAUTER SI ZÉRO l'a fait sortir.</p>`,
      entree(app, livre) {
        ticParTic(app, livre, 'rebours');
        const debloquer = bloquerAvant(...app.corps.children);
        const ref = executer(programme('rebours').octets, 300);
        placerHypothese(livre, {
          id: 'rebours-affiches', question: 'ACC commence à 3 (case 0 : CHARGER 13, et la case 13 vaut 3). Combien de nombres l\'écran va-t-il afficher avant l\'arrêt ?',
          rappel: ['La boucle (cases 1 à 4) : AFFICHER, enlever 1, « si ACC vaut 0, sauter en case 5 », sinon revenir en case 1.', 'La case 5 : AFFICHER, puis la case 6 : STOP.'],
          nombre: { min: 0, max: 10, pas: 1, depart: 3, ...compte('nombres') }, tolerance: 0,
          pourquoi: [{ v: 'suivre', t: 'J\'ai suivi la boucle tour par tour : 3, puis 2…', juste: true }, { v: 'trois', t: 'On part de 3, donc 3 nombres', retour: 'Le piège du « un de plus » : quand ACC tombe à 0, on saute en case 5… qui affiche encore une fois, le 0.' }],
          reponse: ref.affiches.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} L'écran montre ${ref.affiches.join(', ')} : la boucle affiche 3, 2, 1, puis la case 5 affiche le 0.`,
          reveler: () => { debloquer(); },
        });
      },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.vitesse(2); app.cpu.jouer(true); } },
    },
    {
      chapitre: 'Et après ?', titre: 'À toi de programmer',
      texte: `<p>Ton ordinateur sait faire ce que fait n'importe quel ordinateur : lire des instructions dans sa mémoire, une par une, et les exécuter. Seulement, il est tout petit (16 cases) et lent (quelques milliers d'instructions par seconde dans le navigateur, quand un vrai en fait des milliards).</p>
<p>Prochaine étape : <b>écrire tes propres programmes</b>, octet par octet, dans ${LIENS.livre('programmer-octets', 'Programmer en octets')}. Et bientôt, avec des blocs à emboîter, comme dans les ateliers à blocs.</p>
<p>Ta boîte PROCESSEUR est aussi dans la réserve de ${LIENS.atelier} : une boîte qui contient tout un ordinateur !</p>`,
      entree(app) {
        app.vider(); app.titre('Ton ordinateur');
        app.corps.append(el('div', { class: 'mes-boites', html: [['sequenceur', '🥁 Le séquenceur'], ['decodeur-instr', '🔍 Le décodeur d\'instructions'], ['uc', '🎼 L\'unité de contrôle'], ['processeur', '💻 Le processeur']].map(([id, t]) => `<div>${app.etat.reussis[id] ? '✔️' : '⬜'} <b>${t}</b></div>`).join('') }),
          aideLecture(['✔️ = niveau réussi dans l\'arbre de l\'atelier ; ⬜ = pas encore.', 'Chaque niveau donne une boîte qui sert au suivant : le processeur utilise toutes les autres.'], { titre: 'Comment lire cette liste' }));
      },
    },
  ],
};
