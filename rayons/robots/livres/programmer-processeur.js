// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre « Programmer mon processeur » (planche « Comment pense un ordinateur », vague 5) : l'atelier à blocs
// du processeur (logique/atelier-processeur.js). Un bloc-ligne = une instruction = un octet, traduit en direct dans
// la mémoire ; le programme tourne sur le processeur que l'enfant a construit (sinon celui de l'usine), avec des LED,
// un afficheur 7 segments et un petit écran. Cinq défis jugés (compter, la somme, une liste, multiplier, le compte à
// rebours) et un mode libre. Les indices ne donnent jamais le programme.
import { creerAtelierProcesseur, EXEMPLE, EXEMPLE_LIBRE } from '../logique/atelier-processeur.js';
import { DEFIS, executer } from '../logique/emulateur.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant, compte } from '../logique/prediction.js';
import { LIENS, MOTS, modele } from '../logique/outils.js';

/** Une page de défi */
const defi = (id, texte, bravo) => ({
  chapitre: 'Défis', titre: `Défi : ${DEFIS[id].titre.toLowerCase()}`,
  texte: `${texte}
<p>Touche <b>✅ Vérifier</b> : le juge fait tourner ton programme avec plusieurs nombres de départ. Bloqué ? <b>💡 Un indice</b> (il ne te donnera pas le programme).</p>
<p data-quand="reussi" class="cache">🎉 ${bravo}</p>`,
  entree(app) { app.choisir(id); },
});

export default {
  titre: 'Programmer mon processeur',
  sousTitre: 'des blocs, traduits en octets, sur ton propre processeur',
  appliLarge: true,
  // Sur téléphone (commun/telephone.js) : un panneau à la fois ; la réserve est dans le tiroir « ➕ Blocs »
  telephonePanneaux: [
    { nom: '🧩 Programme', el: '.ap-titre, .ap-gauche > .ap-blocs, .ap-verdict, .ap-indices', remplir: '.ap-blocs' },
    { nom: '💾 Mémoire', el: '.ap-memoire' },
    { nom: '⚙️ Processeur', el: '.ap-vue, .ap-gauche > .ap-lien' },
    { nom: '📺 Sorties', el: '.ap-sous-titre, .ap-proc, .atelier-proc > div:has(> .sorties-cpu)' },
  ],
  // 💾 Mes projets (commun/projets.js) : un projet = le programme de chaque défi et du mode libre
  projets: { atelier: 'robots-processeur', titre: '💻 Programmer mon processeur', icone: '💻', cles: /^prog-.+$/ },
  async monter(zone, livre) { return creerAtelierProcesseur(zone, livre); },
  pages: [
    {
      chapitre: 'Écrire', titre: 'Des blocs aux octets',
      texte: `<p>Écrire un programme octet par octet, c'est long (${LIENS.livre('programmer-octets', 'Programmer en octets')}). Ici, tu écris avec des <b>blocs</b> : <b>un bloc = une instruction = un ${MOTS.octet}</b> de la mémoire.</p>
<ul><li>les blocs accrochés sous 🏁 prennent les cases <b>0, 1, 2…</b>, dans l'ordre ;</li><li>une <b>📍 étiquette</b> ne prend pas de case : elle donne un nom à la case qui la suit, pour que « ↪️ aller à » sache où sauter ;</li><li>une <b>🔢 donnée</b> range un nombre dans la case que tu choisis (plutôt en bas de la mémoire).</li></ul>
<p>À droite, la mémoire se remplit <b>en direct</b>. Touche un bloc : sa case s'allume. Touche une case : son bloc s'allume. Le compteur dit combien de cases il te reste.</p>
<div data-hypothese="exemple-saut"></div>
<div data-quand="hypothese-exemple-saut" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
${modele('C\'est le travail d\'un « assembleur » : traduire des instructions écrites avec des mots en octets. Le livre « Du bloc au binaire » raconte comment.')}
<p data-quand="arret" class="cache">⏹️ Le programme s'est arrêté sur STOP. Les blocs « ajouter » et le deuxième « afficher » ont-ils servi ?</p>`,
      entree(app, livre) {
        app.choisir('exemple');
        // « Hypothèse d'abord » (19/12) : prédire ce qu'affichera l'exemple avant de pouvoir le faire tourner
        app.debloquer = bloquerAvant(app.el.querySelector('.ap-vue'), app.el.querySelector('.ap-proc'));
        const sortie = executer(app.traduction.octets, 400).affiches;
        placerHypothese(livre, {
          id: 'exemple-saut', question: 'Le programme d\'exemple (à droite) : CHARGER 14, AFFICHER, « ↪️ aller à fin », AJOUTER 14, AFFICHER, 📍 fin : STOP. Combien de nombres va-t-il <b>afficher</b> ?',
          rappel: ['Le processeur fait les instructions dans l\'ordre des cases… sauf un saut : « aller à fin » le fait continuer à la case de l\'étiquette fin.', 'Les blocs sautés ne sont jamais faits.'],
          nombre: { min: 0, max: 4, pas: 1, depart: 2, ...compte('nombres') }, tolerance: 0,
          pourquoi: [{ v: 'saut', t: 'Le saut passe par-dessus le 2e AFFICHER', juste: true }, { v: 'deux', t: 'Il y a deux blocs AFFICHER, donc deux nombres', retour: 'Compter les blocs ne suffit pas : il faut suivre le chemin du processeur. Le saut évite le deuxième AFFICHER.' }],
          reponse: sortie.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} L'écran montre seulement ${sortie.join(', ')} : le saut évite AJOUTER et le 2e AFFICHER. Touche ⏯ Jouer, en bas, pour le voir.`,
          reveler: () => { if (app.debloquer) app.debloquer(); },
        });
      },
      sortie(app) { if (app.debloquer) { app.debloquer(); app.debloquer = null; } },
      actions: {
        montrer(app, livre) {
          if (livre.projets) livre.projets.exemple('Des blocs aux octets');
          app.charger(EXEMPLE);
          app.lier(2, true);
          livre.dire('Le bloc <b>↪️ aller à fin</b> est dans la case 2 : 0101 0101 = SAUTER 5, car l\'étiquette 📍 fin nomme la case 5 (le STOP). Touche maintenant ⏯ Jouer, en bas.', '');
        },
      },
    },
    defi('compter', `<p>Écris un programme qui compte : il affiche <b>1, 2, 3, 4, 5</b>, puis s'arrête. Le 5 est rangé dans la case 15 : avec 3 à la place, il doit afficher 1, 2, 3.</p>
<p>Notre processeur ne sait pas « compter » tout seul : il sait seulement charger, ajouter, ranger… et sauter. À toi de les combiner en une <b>boucle</b>.</p>`, 'Ton processeur compte ! Une boucle, un compteur rangé en mémoire, et une sortie.'),
    defi('somme', `<p>Les cases 14 et 15 contiennent deux nombres. Écris un programme qui <b>affiche leur somme</b>, puis s'arrête.</p>
<p>Regarde l'afficheur 7 segments : c'est le même nombre que sur les 8 LED, mais écrit en chiffres pour nous.</p>`, 'Quatre blocs, quatre octets : un vrai calcul fait par ton processeur.'),
    defi('liste', `<p>Une <b>liste</b> de trois nombres est rangée dans les cases 13, 14 et 15. Affiche leur somme, puis arrête-toi.</p>
<p>Le juge essaie aussi 100 + 100 + 100 : que fait un processeur de 8 fils quand on dépasse 255 ?</p>`, 'Une liste additionnée. Avec une boucle et plus de cases, on pourrait additionner une liste bien plus longue !'),
    defi('multiplier', `<p>Notre processeur n'a pas d'instruction « multiplier ». Pourtant 6 × 4 = 6 + 6 + 6 + 6. Écris un programme qui affiche <b>le nombre de la case 14 multiplié par celui de la case 15</b>, rien qu'avec des additions.</p>
<p>Le juge essaie aussi 3 × 0 et 0 × 5. Il te faudra presque toute la mémoire : surveille le compteur de cases !</p>
${modele('Les premiers processeurs (et ceux des calculatrices) multipliaient vraiment comme ça, par des additions en boucle ; les plus malins utilisaient aussi le décalage (× 2), comme dans « ET, OU et décalage ».')}`, 'Tu as appris une multiplication à une machine qui ne savait qu\'additionner.'),
    defi('rebours', `<p>Le grand classique : un <b>compte à rebours</b> sur l'afficheur 7 segments. Affiche le nombre de la case 15, puis chaque nombre en descendant jusqu'à <b>0</b> (5, 4, 3, 2, 1, 0), puis arrête-toi.</p>
<p>Avec 0 dans la case 15, ton programme doit afficher juste 0. Puis mets la vitesse 🐇 et regarde l'afficheur décompter.</p>`, 'Décollage ! Une boucle qui sait s\'arrêter : le cœur de presque tous les programmes.'),
    {
      chapitre: 'Mode libre', titre: 'Ton programme à toi',
      texte: `<p>Plus de juge : 16 cases et 8 instructions, à toi d'inventer. Quelques idées :</p>
<ul><li>afficher les nombres pairs, ou les multiples de 3 ;</li><li>compter de 10 en 10, ou à rebours de 2 en 2 (attention à bien tomber sur 0 !) ;</li><li>un programme qui se modifie lui-même : RANGER dans une case… d'instruction ! (Dans notre processeur, le programme et les nombres sont dans la même mémoire.)</li></ul>
<button class="montre" data-action="montrer">Montre-moi</button>
<p>Pour revoir tout le chemin parcouru, du transistor à ce programme : ${LIENS.livre('du-bloc-au-binaire', 'Du bloc au binaire')}.</p>`,
      entree(app) { app.choisir('libre'); },
      actions: { montrer(app, livre) { if (livre.projets) livre.projets.exemple('Doubler 21'); app.charger(EXEMPLE_LIBRE); livre.dire('Un exemple : doubler 21 (en l\'ajoutant à lui-même), le ranger dans la case 14, puis le relire et l\'afficher. Touche ⏯ Jouer.', ''); } },
    },
  ],
};
