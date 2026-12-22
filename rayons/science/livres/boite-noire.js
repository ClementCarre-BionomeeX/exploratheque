// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : « La machine mystère » — la tâche 2-4-6 de Peter Wason (1960) et d'autres machines à règle cachée.
import { monterMachine } from '../methode/machine-ui.js';
import { NIVEAUX, REGLES } from '../methode/machines.js';
import { FAITS, source } from '../methode/faits.js';

const F = (k) => FAITS[k].v;
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;

/** Ce que le texte dit de tes paris après quelques tests */
function remarquePari(b, livre) {
  if (b.n < 3) return;
  if (b.chercheNon === 0) livre.dire(`Tu as fait ${b.n} tests, et à chaque fois tu pariais <b>OUI</b>. Question : un test où tu es sûr d'avoir OUI… peut-il te montrer que ton idée est fausse ?`, 'attention');
  else livre.dire(`${b.n} tests, dont <b>${b.chercheNon}</b> où tu pariais NON 🎯. Tu cherches aussi là où ton idée dit NON : c'est exactement ce que font les scientifiques.`, 'bon');
}

/** Une page « machine » de la partie Essayer */
function pageMachine(i, titre, intro) {
  const niv = NIVEAUX[i];
  return {
    chapitre: 'Essayer',
    titre,
    texte: (livre) => {
      const m = livre.lire('niveaux', {})[niv.id];
      return `${intro}
        <div class="encadre defi">À toi : trouve la règle de la ${niv.nom.toLowerCase()} et <b>prouve-la</b> : quand tu l'annonces, toutes les autres idées de la liste doivent déjà être éliminées par tes tests (⭐⭐).</div>
        <p>Tu peux ouvrir « 📋 Voir les idées possibles » pour suivre les idées qui tombent… ou jouer sans, comme Wason.</p>
        ${m && m.trouve ? `<p class="mt-fait">${m.prouvee ? '⭐⭐ Trouvée et prouvée' : '⭐ Trouvée (mais pas encore prouvée)'} — ${m.tests} test${m.tests > 1 ? 's' : ''}, dont ${m.chercheNon} qui cherchai${m.chercheNon > 1 ? 'ent' : 't'} le NON.</p>` : ''}`;
    },
    // une nouvelle machine arrive liste d'idées fermée (« ou jouer sans ») : la page « Chercher le NON » l'avait ouverte
    entree(app) { if (app.niv.id !== niv.id) app.charger(niv.id, { voirIdees: false }); },
    quand: {
      test(d, livre) { remarquePari(d.bilan, livre); },
      regle(r, livre) { if (r.ok) livre.majTexte(); },
    },
  };
}

export default {
  titre: 'La machine mystère',
  // Sur téléphone (commun/telephone.js) : la machine, ta règle, les niveaux, chacun dans son panneau
  telephonePanneaux: [
    { nom: '🤖 Machine', el: '.mt-app > .mt-machine, .mt-app > .carte-appli:has(.mt-entree)' },
    { nom: '🎯 Ta règle', el: '.mt-app > .carte-appli:has(.mt-choix), .mt-app > .carte-appli:has(.mt-historique)' },
    { nom: '🗺️ Niveaux', el: '.mt-app > .carte-appli:has(.mt-niveaux), .mt-app > .mt-vers-atelier' },
  ],
  sousTitre: 'trouver une règle cachée… en cherchant à se tromper',

  monter(zone, livre) { return monterMachine(zone, livre); },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Une machine qui cache une règle',
      texte: `
        <p>Dans l'appli, il y a une <b>machine mystère</b>. Elle connaît une <b>règle secrète</b>. Tu lui donnes <b>trois nombres</b>, et elle répond <b class="mt-oui">OUI</b> s'ils suivent sa règle, <b class="mt-non">NON</b> sinon.</p>
        <p>Pour t'aider, elle te donne un exemple qui marche : <b>2 – 4 – 6 → OUI</b>.</p>
        <button class="montre" data-action="depart">Montre-moi la machine n° 1</button>
        <p>Avant de toucher à quoi que ce soit : <b>quelle règle imagines-tu ?</b> Garde ton idée dans ta tête (ou écris-la sur un papier). Une idée qu'on veut vérifier, les scientifiques l'appellent une ${mot('hypothèse', 'Une idée qu\'on propose pour expliquer quelque chose, et qu\'on va vérifier. Elle peut être vraie ou fausse : on ne sait pas encore.')}.</p>
        <p>Ensuite, écris trois nombres dans les cases et teste-les. Fais au moins trois tests.</p>
        <div data-quand="test" class="cache encadre">Bien ! La machine t'a répondu. Continue un peu, puis passe à la page suivante : on va regarder <b>comment</b> tu as choisi tes tests.</div>`,
      entree(app) { if (app.niv.id !== 'wason') app.charger('wason', { voirIdees: false }); app.montrerIdees(false); },
      actions: { depart(app) { app.charger('wason', { voirIdees: false }); } },
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    {
      titre: 'Parier avant de tester',
      texte: `
        <p>Tu as remarqué : il y a <b>deux boutons</b> pour tester. Avant chaque test, tu <b>paries</b> ce que la machine va répondre, d'après ton idée.</p>
        <ul>
          <li>« je parie <b>OUI</b> » : d'après ton idée, ces nombres suivent la règle ;</li>
          <li>« je parie <b>NON</b> » 🎯 : d'après ton idée, ces nombres ne la suivent pas.</li>
        </ul>
        <p>Parier avant de regarder, c'est faire une ${mot('prédiction', 'Ce qu\'on annonce AVANT l\'expérience, d\'après son idée. Si le résultat est différent, l\'idée a un problème.')}. Si la machine répond autre chose que ton pari, c'est une <b>surprise</b> 😮… et une surprise t'apprend toujours quelque chose : ton idée n'est pas tout à fait la bonne !</p>
        <p>Regarde en bas de l'appli la liste de tes tests et les compteurs : combien de tes tests <b>cherchaient le NON</b> ?</p>
        <div class="encadre">Pense à une question : si ton idée est « on ajoute 2 », et que tu testes 10 – 12 – 14 en pariant OUI… La machine dit OUI. Est-ce que tu as appris quelque chose de <b>nouveau</b> ?</div>`,
      quand: { test(d, livre) { remarquePari(d.bilan, livre); } },
    },
    {
      titre: 'Annoncer la règle',
      texte: `
        <p>Quand tu penses avoir trouvé, touche <b>« 💡 Je connais la règle ! »</b> et choisis-la dans la liste.</p>
        <p>Si tu te trompes, ce n'est pas grave du tout : la machine te montre <b>un test</b> qui prouve que l'idée est fausse. Une idée fausse éliminée, c'est un pas en avant. Les scientifiques passent leur vie à ça !</p>
        <div data-quand="regle" class="cache encadre">Lis bien ce qu'a dit la machine sous les idées. Si tu t'es trompé, regarde le test qui t'a corrigé : est-ce un test que tu aurais pensé à faire ?</div>`,
      quand: { regle(r, livre) { livre.dire(r.ok ? 'Bravo ! Page suivante : tu vas voir ce qu\'ont fait les gens à qui on a posé cette énigme, il y a longtemps.' : 'Pas encore ! Teste encore, en cherchant des nombres pour lesquels ton idée dit NON.', r.ok ? 'bon' : 'attention'); } },
    },
    {
      titre: `${F('wasonAnnee')} : l'expérience de Peter Wason`,
      texte: `
        <p>Cette machine n'est pas une invention de ce livre. En <b>${F('wasonAnnee')}</b>, un chercheur anglais, <b>Peter Wason</b> (${F('wasonVie')[0]}-${F('wasonVie')[1]}), a publié cette expérience. Il disait à des gens : « 2 – 4 – 6 suit ma règle ». Ils proposaient des triplets, et il répondait oui ou non ${source('wasonFr')}.</p>
        <p>Sa règle était toute simple : <b>${REGLES.monte.texte}</b>. Mais les gens avaient beaucoup de mal à la trouver ! Ils annonçaient des règles bien plus compliquées, comme « le nombre du milieu est juste entre les deux autres » ${source('wasonRegle')}.</p>
        <p>Pourquoi ? Parce qu'ils ne testaient que des exemples qui <b>allaient dans le sens</b> de leur idée. Quelqu'un qui pensait « on ajoute 2 » testait ${F('wasonPositifs').slice(0, 3).join(' – ')}… et pas ${F('wasonPositifs')[0]} – ${F('wasonPositifs')[3]} – ${F('wasonPositifs')[4]} ${source('wasonPositifs')}.</p>
        <button class="montre" data-action="rejouer">Montre-moi ces deux tests</button>
        <div data-quand="rejoue" class="cache encadre">Avec ${F('wasonPositifs').slice(0, 3).join(' – ')}, la machine dit OUI : l'idée « on ajoute 2 » survit… mais on n'a rien appris de nouveau. Avec ${F('wasonPositifs')[0]} – ${F('wasonPositifs')[3]} – ${F('wasonPositifs')[4]}, l'idée « on ajoute 2 » parie NON… et la machine dit OUI ! En <b>un seul</b> test, l'idée tombe.</div>
        <p>Wason a appelé ça le ${mot('biais de confirmation', 'Une pente naturelle de notre cerveau : on cherche ce qui donne raison à son idée, et on oublie de chercher ce qui pourrait lui donner tort.')} : on cherche à <b>confirmer</b> son idée (lui donner raison), au lieu de chercher à la <b>mettre à l'épreuve</b>.</p>`,
      entree(app) { if (app.niv.id !== 'wason') app.charger('wason'); },
      actions: {
        rejouer(app, livre) {
          app.charger('wason');
          app.poser([11, 13, 15]); app.tester(true, [11, 13, 15]);
          app.poser([11, 12, 19]); app.tester(false, [11, 12, 19]);
          livre.signaler('rejoue');
        },
      },
    },
    {
      titre: 'Chercher le NON',
      texte: `
        <p>Imagine une liste de toutes les idées possibles. Chaque test peut en <b>éliminer</b> : une idée qui se trompe sur un test est morte ✂.</p>
        <button class="montre" data-action="idees">Montre-moi la liste des idées</button>
        <p>Au départ, avec 2 – 4 – 6, <b>toutes</b> les idées de la liste marchent. Maintenant, teste <b>6 – 4 – 2</b> en pariant ce que dit ton idée :</p>
        <button class="montre" data-action="test642">Montre-moi 6 – 4 – 2</button>
        <p>Regarde quelles idées sont tombées d'un coup. Un test qui ne peut que dire « oui, tu as raison » n'élimine presque rien. Un test où ton idée dit <b>NON</b>, lui, est <b>dangereux</b> pour ton idée : si la machine dit OUI, ton idée tombe. Et si la machine dit NON, ton idée a survécu à un vrai danger : tu peux lui faire un peu plus confiance.</p>
        <div class="encadre retiens">Un bon scientifique ne cherche pas à avoir raison : il cherche les tests qui pourraient lui montrer qu'il a <b>tort</b>. Si son idée résiste à tous, alors elle est solide.</div>`,
      entree(app) { app.charger('wason', { voirIdees: true }); },
      actions: {
        idees(app) { app.charger('wason', { voirIdees: true }); },
        test642(app, livre) { app.poser([6, 4, 2]); const t = app.tester(false, [6, 4, 2]); livre.dire(`6 – 4 – 2 → NON. Idées éliminées d'un coup : ${t.elimine.length} (${t.elimine.map((id) => `« ${REGLES[id].texte} »`).join(', ')}).`, 'bon'); },
      },
    },
    pageMachine(1, 'Machine n° 2', `<p>Nouvelle machine, nouvelle règle secrète. L'exemple de départ : <b>10 – 20 – 30 → OUI</b>.</p>
      <p>Commence par écrire ton idée dans ta tête, puis teste. N'oublie pas : cherche aussi les nombres où ton idée dit <b>NON</b> 🎯.</p>`),
    pageMachine(2, 'Machine n° 3 : attention au piège', `<p>Celle-ci donne <b>le même exemple</b> que la machine n° 1 : <b>2 – 4 – 6 → OUI</b>. Mais sa règle est <b>différente</b> !</p>
      <p>Le piège : croire qu'on sait déjà. Si tu testes seulement ce qui marchait avec la machine n° 1, tu risques de ne jamais voir la différence.</p>`),
    pageMachine(3, 'Machine n° 4', `<p>L'exemple de départ : <b>1 – 9 – 4 → OUI</b>. Qu'est-ce qui peut bien être spécial dans ces trois nombres ?</p>
      <p>Il y a beaucoup d'idées possibles ici. Teste-les une par une, en cherchant le test qui pourrait tuer chacune.</p>`),
    pageMachine(4, 'La machine à formes', `<p>Cette machine ne parle pas de nombres mais de <b>formes</b> : un rond, un carré ou un triangle, en rouge, bleu ou jaune. L'exemple de départ : <b>rond rouge, rond bleu, rond rouge → OUI</b>.</p>
      <p>Sous chaque pièce, « forme ⟳ » et « couleur ⟳ » la changent. Puis parie et teste, comme avec les nombres.</p>`),
    {
      chapitre: 'À retenir',
      titre: 'Ce que la machine nous apprend',
      etatGarde: 'le bilan laisse sous les yeux la dernière machine jouée, avec tes tests',
      texte: (livre) => {
        const m = livre.lire('niveaux', {});
        const faits = NIVEAUX.filter((n) => m[n.id] && m[n.id].trouve);
        const prouves = faits.filter((n) => m[n.id].prouvee);
        return `
        <div class="encadre retiens">
          <ul>
            <li>Une <b>hypothèse</b>, c'est une idée qu'on va mettre à l'épreuve.</li>
            <li>Avant un test, on fait une <b>prédiction</b> : « d'après mon idée, ça va donner… ».</li>
            <li>Notre cerveau aime les tests qui lui donnent raison (le <b>biais de confirmation</b>). Ces tests-là n'apprennent presque rien.</li>
            <li>Les meilleurs tests sont ceux qui <b>pourraient montrer qu'on a tort</b>. Une surprise 😮 n'est pas un échec : c'est une découverte.</li>
          </ul>
        </div>
        <p>Ton tableau : ${faits.length} machine${faits.length > 1 ? 's' : ''} sur ${NIVEAUX.length} trouvée${faits.length > 1 ? 's' : ''}, dont ${prouves.length} prouvée${prouves.length > 1 ? 's' : ''} (⭐⭐).</p>
        <div class="encadre">🧪 Tu en veux d'autres ? <a href="livre.html?l=science/atelier-machines">L'atelier des machines mystères</a> en a cent, dans cinq mondes (nombres, formes, mots, cartes, dés), et tu pourras y fabriquer tes propres machines pour piéger quelqu'un !</div>
        <div class="encadre">🔬 Envie d'être un vrai chercheur ? Le <a href="livre.html?l=science/atelier-machines#sci=wason">mode scientifique</a> te redonne la machine 2 – 4 – 6, sans liste d'idées ni indice : tu écris ton modèle avec des blocs, et la machine regarde s'il sait prédire des questions nouvelles.</div>
        <p>Dans le livre <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a>, tu vas fabriquer de vraies expériences avec des plantes… et découvrir d'autres façons de se tromper sans le vouloir.</p>
        <p class="sci-sources">Sources : ${source('wasonAnnee')} « Confirmation bias » ; ${source('wasonFr')} « Biais de confirmation » ; ${source('wasonVie')} « Peter Cathcart Wason ».</p>`;
      },
    },
  ],
};
