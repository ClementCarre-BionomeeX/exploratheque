// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : « Une expérience honnête » — témoin, une seule chose qui change, tirage au sort, assez de plantes, aveugle, placebo.
import { monterJardin, cm } from '../methode/jardin-ui.js';
import { ENGRAIS, EFFETS, ASSEZ, repeter, tremblement, REGLAGES_HONNETES } from '../methode/jardin.js';
import { FAITS, source } from '../methode/faits.js';
import { placerHypothese } from '../../../commun/hypothese.js';

const F = (k) => FAITS[k].v;
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const H = REGLAGES_HONNETES;

/** Combien de fois sur 100 un engrais inutile « a l'air de marcher » avec ces réglages (même calcul que le bouton 🔁) */
export function fauxSucces(r, graine = 77) {
  const reg = { ...H, ...r };
  const lim = tremblement(reg.n);
  return repeter(reg, 100, graine, { effet: 0 }).filter((e) => e > lim).length;
}

/** Page de mission : concevoir, lancer, conclure */
function mission(engrais, titre, intro) {
  return {
    chapitre: 'Essayer',
    titre,
    texte: (livre) => `${intro}
      <div class="encadre defi">À toi : règle une expérience <b>honnête</b> (le juge sous le graphique doit dire ✔), lance-la, puis conclus :</div>
      <div data-hypothese="mission-${engrais}"></div>`,
    entree(app, livre) {
      app.reglerTout({ engrais, temoin: false, n: 6, repartition: 'fenetre', aveugle: false });
      const CONCLUSIONS = ['oui', 'rien', 'savoir'];
      placerHypothese(livre, {
        id: `mission-${engrais}`, memoire: false, rejouer: '↺ Nouvelle expérience',
        question: 'Ta conclusion (une seule) :',
        rappel: 'Regarde le juge sous le graphique (✔ = expérience honnête), puis compare l\'écart au « tremblement du hasard ».',
        choix: [{ v: 'oui', t: `${ENGRAIS[engrais].nom} fait pousser plus` }, { v: 'rien', t: 'On ne voit pas de différence' }, { v: 'savoir', t: 'Je ne peux pas savoir' }],
        pourquoi: [
          { v: 'depasse', t: 'L\'écart dépasse le tremblement du hasard' },
          { v: 'dedans', t: 'L\'écart reste dans le tremblement du hasard' },
          { v: 'defaut', t: 'Mon expérience a un défaut (le juge le dit)' },
        ],
        pret: () => (app.resultat ? true : 'Lance d\'abord ton expérience : on conclut sur un résultat, pas avant !'),
        reponse: () => CONCLUSIONS.find((x) => app.conclure(x).ok) || (app.conclure('savoir').bonneIdee ? 'savoir' : null),
        motResultat: 'La conclusion qui colle aux mesures',
        comparer: (v) => app.conclure(v).texte,
        apres: (b) => { if (app.conclure(b.pari).ok) livre.reussir(`mission-${engrais}`); },
      });
    },
  };
}

export default {
  titre: 'Une expérience honnête',
  // Sur téléphone (commun/telephone.js) : un panneau à la fois — les réglages en deux, la pousse, le nuage, le jugement, l'histogramme
  telephonePanneaux: [
    { nom: '⚙️ Groupes', el: '.je-reglages > :nth-child(-n+4)' },
    { nom: '🧪 Choix', el: '.je-reglages > :nth-child(n+5)' },
    { nom: '🌱 Pousse', el: '.je-app > .carte-appli:has(.je-etagere)' },
    { nom: '☁️ Nuage', el: '.carte-appli:has(> .je-nuage) > :is(.etiquette, .axe-titre, .je-nuage, .je-cols, .lecture-phrase)' },
    { nom: '⚖️ Juger', el: '.carte-appli:has(> .je-nuage) > :is(details, .je-bilan, .je-juge)' },
    { nom: '📶 Barres', el: '.je-app > .carte-appli:has(.je-histo)' },
  ],
  sousTitre: 'comment savoir si un engrais marche vraiment',

  monter(zone, livre) { return monterJardin(zone, livre); },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Est-ce que ça marche vraiment ?',
      texte: `
        <p>Un vendeur te propose un engrais, <b>SuperPousse</b>. Sur la boîte : ${ENGRAIS.superpousse.pub}</p>
        <p>Comment savoir si c'est vrai ? Tu as des pots de plantes, une étagère près d'une fenêtre, une règle. Tu vas faire une <b>expérience</b>… mais une expérience peut mentir, sans que personne ne triche exprès. Ce livre t'apprend à fabriquer une expérience <b>honnête</b>.</p>
        <p>Première idée : on met SuperPousse dans 6 pots, on attend 4 semaines, on mesure.</p>
        <button class="montre" data-action="toutes">Montre-moi</button>
        <div data-quand="experience" class="cache encadre">Les plantes ont grandi ! Alors, SuperPousse marche ? <b>Réfléchis avant de lire la suite.</b> Est-ce que des plantes <b>sans</b> engrais auraient grandi, elles aussi ?</div>
        <p>Dans l'appli, l'étagère montre les pots ; en dessous, un graphique montre combien chaque plante a grandi : <b>un point = une plante</b>, et sa hauteur se lit sur la règle de gauche, en centimètres. Ouvre « ❓ Comment lire ce graphique » sous les points pour les détails.</p>`,
      entree(app) { app.reglerTout({ temoin: false, n: 6, repartition: 'fenetre', aveugle: false }); },
      actions: { toutes(app) { app.reglerTout({ temoin: false, n: 6, repartition: 'fenetre', aveugle: false }); app.lancer(3); app.voir('nuage'); } },
    },
    {
      titre: 'Le témoin',
      texte: `
        <p>Les plantes poussent toutes seules ! Pour savoir ce que fait l'engrais, il faut <b>comparer</b> avec des plantes qui n'en ont pas. Ce groupe de comparaison s'appelle le ${mot('groupe témoin', 'Le groupe qui ne reçoit pas ce qu\'on teste. Il « témoigne » de ce qui se passe sans : on compare avec lui.')} ${source('temoin')}.</p>
        <p>Essayons : la moitié des pots reçoit SuperPousse, l'autre moitié non. Pour aller vite, on met l'engrais dans les pots… <b>près de la fenêtre</b>.</p>
        <button class="montre" data-action="fenetre">Montre-moi</button>
        <div data-quand="experience" class="cache encadre">Regarde les deux moyennes (les traits épais) : le groupe SuperPousse a grandi bien plus ! C'est prouvé, alors ? Regarde le juge sous le graphique… et tourne la page.</div>`,
      entree(app) { app.reglerTout({ n: 24, repartition: 'fenetre', aveugle: false }); },
      actions: { fenetre(app) { app.reglerTout({ n: 24, repartition: 'fenetre', aveugle: false }); app.lancer(5); app.voir('nuage'); } },
    },
    {
      titre: 'Le soleil, caché derrière',
      texte: `
        <p>Les pots près de la fenêtre ont <b>plus de soleil</b>. Et le soleil, ça fait pousser. Alors qui a fait grandir ces plantes : SuperPousse, ou le soleil ?</p>
        <button class="montre" data-action="soleil">Montre-moi le soleil dans le graphique</button>
        <p>Tous les points orange (soleil) sont dans le groupe engrais ! Les deux groupes ne diffèrent pas d'<b>une</b> chose, mais de <b>deux</b> : l'engrais et le soleil. Impossible de savoir laquelle a agi.</p>
        <div class="encadre retiens">Dans une bonne expérience, les deux groupes doivent être pareils en tout, <b>sauf une seule chose</b> : celle qu'on teste.</div>
        <p>Même piège si on donne <b>aussi plus d'eau</b> aux plantes avec engrais (« pour les aider ») : deux choses changent. Essaie de mettre « plus d'eau » dans les réglages et relance.</p>`,
      entree(app) { app.reglerTout({ n: 24, repartition: 'fenetre', aveugle: false }, { couleurSoleil: true }); app.lancer(5); },
      actions: { soleil(app) { app.montrerSoleil(true); app.voir('nuage'); } },
    },
    {
      titre: 'Tirer au sort',
      texte: `
        <p>Alors, comment choisir les plantes qui auront l'engrais ? Les plus grandes ? Non : elles poussent déjà plus vite. Toi, en les choisissant une par une ? Même sans le vouloir, on prend souvent les plus belles.</p>
        <p>La meilleure solution est étonnante : <b>tirer au sort</b>. Le hasard ne connaît ni le soleil, ni la taille des plantes, ni les choses auxquelles on n'a même pas pensé. Il mélange tout : dans chaque groupe, il y aura à peu près autant de pots au soleil et de grandes plantes.</p>
        <button class="montre" data-action="hasard">Montre-moi le tirage au sort</button>
        <p>Regarde les points orange et bleus : maintenant ils sont <b>dans les deux colonnes</b>. Le tirage n'est jamais parfait (un groupe peut avoir un pot au soleil de plus), mais avec beaucoup de plantes, ça s'équilibre : c'est la même idée que les <a href="livre.html?l=probabilites/somme-deux-des">dés</a> (un lancer est imprévisible, beaucoup de lancers sont prévisibles).</p>
        <p>Tirer au sort, ça s'appelle une répartition ${mot('aléatoire', 'Faite par le hasard (tirage au sort, dé, pièce), pas par quelqu\'un qui choisit.')}. Elle est arrivée dans les expériences sur… les plantes des champs, au début du XX<sup>e</sup> siècle ${source('fisherAgriculture')}. Le statisticien anglais <b>Ronald Fisher</b> a écrit un livre célèbre sur la façon de fabriquer les expériences, <i>The Design of Experiments</i>, en ${F('fisherLivre')} ${source('fisherLivre')}.</p>`,
      entree(app) { app.reglerTout({ n: 24 }, { couleurSoleil: true }); },
      actions: { hasard(app) { app.reglerTout({ n: 24 }, { couleurSoleil: true }); app.lancer(8); app.voir('nuage'); } },
    },
    {
      titre: 'Combien de plantes ?',
      texte: () => `
        <p>Une expérience avec <b>2 plantes</b> seulement (une avec engrais, une sans), tirées au sort. Si celle avec engrais pousse plus, c'est prouvé ?</p>
        <p>Pour le savoir, faisons une chose impossible dans la vraie vie mais facile dans une simulation : <b>refaire 100 fois</b> la même expérience, avec d'autres plantes.</p>
        <button class="montre" data-action="deux">Montre-moi avec 2 plantes</button>
        <p>Le nouveau graphique, en bas de l'appli, montre les 100 résultats : <b>une colonne = une tranche d'écarts</b> (écrite dessous, en cm), et sa hauteur dit <b>combien d'expériences</b> sur 100 sont tombées dedans (règle de gauche). Ouvre son « ❓ Comment lire ».</p>
        <p>Avec 2 plantes, les écarts s'étalent de partout : parfois SuperPousse a l'air d'un engrais miracle, parfois d'un poison ! Le hasard d'<b>une</b> plante plus forte suffit.</p>
        <button class="montre" data-action="vingtquatre">Montre-moi avec 24 plantes</button>
        <p>Avec 24 plantes, les écarts se serrent autour de 0 : les petits hasards de chaque plante se compensent. Les deux traits pointillés montrent le <b>tremblement du hasard</b> : pour ${H.n} plantes, environ ±${cm(tremblement(H.n))}, contre ±${cm(tremblement(2))} pour 2 plantes.</p>
        <div class="encadre retiens">Petit groupe = grand tremblement : on peut « voir » un effet qui n'existe pas. Il faut <b>assez</b> de plantes (dans ce livre, au moins ${ASSEZ}).</div>`,
      entree(app) { app.reglerTout({ n: 2 }); },
      actions: {
        deux(app) { app.reglerTout({ n: 2 }); app.lancer(11); app.refaire100(); app.voir('histo'); },
        vingtquatre(app) { app.reglerTout({ n: 24 }); app.lancer(11); app.refaire100(); app.voir('histo'); },
      },
    },
    {
      titre: 'En aveugle : le cheval qui savait compter',
      texte: `
        <figure class="sci-photo"><img src="rayons/science/methode/images/hans-le-malin.jpg" alt="Un cheval entouré d'une foule en chapeaux, dans une cour" loading="lazy">
          <figcaption>Hans le Malin devant le public, en ${F('hansPhoto')}. <span class="credit">Photo : Karl Krall, domaine public, <a href="https://commons.wikimedia.org/wiki/File:CleverHans.jpg" target="_blank" rel="noopener">Wikimedia Commons</a></span></figcaption></figure>
        <p>Au début du XX<sup>e</sup> siècle, à Berlin, un cheval appelé <b>Hans le Malin</b> semblait savoir compter : on lui posait une addition, il tapait la réponse avec son sabot. Des foules venaient le voir.</p>
        <p>Un psychologue, Oskar Pfungst, a fait des tests. Hans se trompait… <b>quand celui qui posait la question ne connaissait pas lui-même la réponse</b> ${source('hansEchec')}. Hans ne savait pas compter : il lisait sur le visage et le corps de la personne les tout petits signes qu'elle faisait sans le savoir, au bon moment ${source('hansSecret')}. Pfungst a publié tout ça en ${F('hansLivre')} ${source('hansLivre')}.</p>
        <p>Personne ne trichait : même le maître de Hans y croyait. C'est ça le danger. Avec nos plantes, c'est pareil : si celui qui mesure <b>sait</b> lesquelles ont l'engrais, il peut, sans le vouloir, lire la règle un tout petit peu plus haut pour elles.</p>
        <button class="montre" data-action="voit">Montre-moi un mesureur qui sait</button>
        <p>La parade : travailler ${mot('en aveugle', 'Celui qui mesure (ou qui pose la question) ne sait pas dans quel groupe est chaque plante. Il ne peut donc pas influencer le résultat, même sans le vouloir.')}. Quelqu'un d'autre met l'engrais, les pots n'ont qu'un numéro, et celui qui mesure ne sait pas qui est qui ${source('aveugle')}.</p>`,
      entree(app) { app.reglerTout({ aveugle: false }); },
      actions: { voit(app) { app.reglerTout({ aveugle: false }); app.lancer(12); app.refaire100(); app.voir('histo'); } },
      quand: { cent(d, livre) { if (!d.r.aveugle) livre.dire(`Avec un engrais qui ne fait rien, honnête en tout sauf la mesure : SuperPousse a l'air de marcher <b>${d.loin} fois sur 100</b>. Les écarts sont poussés vers la droite par le mesureur.`, 'attention'); } },
    },
    {
      titre: 'Le placebo',
      texte: `
        <p>Un dernier piège, qui touche surtout… les humains. Connais-tu les <b>boutons placebo</b> ? Ce sont des boutons qui ont l'air de faire quelque chose, mais qui ne font rien ${source('boutonPlacebo')}. Beaucoup de boutons « fermer la porte » des ascenseurs en sont ${source('boutonAscenseur')} ! On appuie, la porte finit par se fermer… et on est sûr que c'est grâce au bouton.</p>
        <p>Imagine qu'on veuille tester une boisson qui « fait courir plus vite ». Si un groupe la boit et l'autre ne boit rien, le premier groupe sait qu'il a la boisson magique : peut-être qu'il va courir plus vite juste parce qu'il y croit !</p>
        <p>Alors on donne au groupe témoin une boisson qui a <b>exactement l'air</b> de la vraie, mais sans rien dedans. C'est un ${mot('placebo', 'Une fausse version de ce qu\'on teste : elle a l\'air pareille, mais il n\'y a rien d\'actif dedans. Le mot vient du latin et veut dire « je plairai ».')}. Au départ, un placebo, c'était un <b>faux cachet en sucre</b> : il ressemble à un vrai cachet, mais il n'y a que du sucre dedans ${source('placeboSucre')}. Le mot vient du latin et veut dire « je plairai » ${source('placeboMot')}. Personne ne sait s'il a la vraie ou la fausse. Comme ça, la seule différence entre les groupes, c'est ce qu'il y a dans la boisson.</p>
        <p>Pour nos plantes, le placebo est de l'<b>eau colorée</b> versée dans les pots du témoin : elle a l'air d'engrais, et celui qui mesure ne peut pas deviner. C'est le réglage « 🙈 ne sait pas ».</p>`,
      entree(app) { app.reglerTout({}); },
    },
    {
      chapitre: 'Essayer',
      titre: 'Le défi du tricheur',
      texte: (livre) => `
        <p>Maintenant que tu connais les pièges, joue le rôle d'un <b>vendeur malhonnête</b> : SuperPousse ne fait rien, mais tu veux qu'il ait l'air de marcher.</p>
        <div class="encadre defi">À toi : règle l'expérience pour que SuperPousse ait l'air de marcher <b>au moins 90 fois sur 100</b>.</div>
        <p>Tu verras ainsi comment une expérience mal faite peut « prouver » n'importe quoi. Quand tu entends « c'est prouvé par une expérience ! », tu pourras demander : <b>y avait-il un témoin ? un tirage au sort ? combien ? en aveugle ?</b></p>
        <p>Règle ton expérience truquée, puis <b>prédis</b> combien de fois sur 100 elle fera « marcher » SuperPousse : la prédiction lance les 100 expériences.</p>
        <div data-hypothese="tricheur"></div>
        ${livre.reussites().tricheur ? '<p class="mt-fait">✔ Défi réussi : tu sais maintenant repérer ces pièges.</p>' : ''}`,
      entree(app, livre) {
        app.reglerTout({});
        app.bloquerCent(true);
        let dernier = null;
        app.surCent = (loin) => { dernier = loin; };
        placerHypothese(livre, {
          id: 'tricheur', memoire: false, rejouer: '↺ Un autre réglage',
          question: 'Avec ton réglage, combien de fois sur 100 SuperPousse aura-t-il l\'air de marcher ?',
          rappel: 'Les pièges : pas de témoin, les plantes avec engrais au soleil, très peu de plantes, un mesureur qui sait.',
          nombre: { min: 0, max: 100, pas: 5, depart: 50, unite: 'fois sur 100' }, tolerance: 15,
          pourquoi: [
            { v: 'soleil', t: 'J\'ai mis les plantes avec engrais au soleil' },
            { v: 'mesureur', t: 'Le mesureur sait lesquelles ont l\'engrais' },
            { v: 'peu', t: 'Avec très peu de plantes, le hasard décide' },
            { v: 'honnete', t: 'Mon expérience est honnête' },
          ],
          pret: () => (app.r.engrais === 'superpousse' ? true : 'Pour ce défi, teste SuperPousse (premier réglage).'),
          reveler: () => { app.refaire100(); return dernier; },
          comparer: (pari, vrai, { defaut }) => `${defaut} ${vrai >= 90 ? 'Ton expérience truquée « prouve » qu\'un engrais qui ne fait rien marche !' : 'Quel réglage pourrait donner un avantage caché aux plantes avec engrais ?'} Le juge sous le graphique dit ce qui cloche.`,
          recommencer: () => app.bloquerCent(true),
        });
      },
      sortie(app) { app.bloquerCent(false); app.surCent = null; },
      quand: {
        cent(d, livre, app) {
          if (app.surCent) app.surCent(d.loin);
          if (d.r.engrais !== 'superpousse') return;
          if (d.loin >= 90) livre.reussir('tricheur');
        },
      },
    },
    mission('superpousse', 'Mission 1 : SuperPousse', `<p>Fini de tricher ! Le vendeur jure que SuperPousse marche. Tu es le scientifique : <b>découvre la vérité</b>.</p>
      <p>Au départ, les réglages sont mauvais exprès. Répare-les un par un.</p>`),
    mission('mystere', 'Mission 2 : l\'engrais mystère', `<p>Un jardinier t'apporte un engrais sans nom, sans publicité. Marche-t-il ? Personne ne le sait, même pas lui.</p>
      <p>Même méthode : une expérience honnête, puis une conclusion. Essaie aussi avec 6 plantes seulement, même tirées au sort : que peut-on conclure ?</p>`),
    {
      chapitre: 'À retenir',
      titre: 'La recette de l\'expérience honnête',
      texte: () => `
        <div class="encadre retiens">
          <ol>
            <li>Un <b>groupe témoin</b> : on compare toujours avec ce qui se passe <b>sans</b>.</li>
            <li><b>Une seule chose</b> change entre les groupes : celle qu'on teste.</li>
            <li>On répartit <b>au hasard</b> (tirage au sort) : le hasard ne favorise personne.</li>
            <li><b>Assez</b> de plantes (ou de personnes) : sinon le hasard peut tout faire croire.</li>
            <li><b>En aveugle</b>, avec un <b>placebo</b> si besoin : celui qui mesure ne doit pas savoir qui est qui.</li>
          </ol>
        </div>
        <p>Rappel de ce que tu as vu (SuperPousse ne fait rien, 100 expériences à chaque fois) : engrais près de la fenêtre → il a l'air de marcher <b>${fauxSucces({ repartition: 'fenetre' })} fois sur 100</b> ; aux plus grandes plantes → <b>${fauxSucces({ repartition: 'grandes' })}</b> ; mesureur qui sait → <b>${fauxSucces({ aveugle: false })}</b> ; expérience honnête → <b>${fauxSucces({})}</b>.</p>
        <p>Les nombres de la simulation (soleil +${EFFETS.soleil} cm, plante déjà grande +${EFFETS.grande} cm…) sont inventés pour le jeu ; les pièges, eux, sont bien réels.</p>
        <p>Suite : <a href="livre.html?l=science/cause-ou-hasard">Ensemble ne veut pas dire « à cause de »</a>, et ton propre <a href="livre.html?l=science/carnet">carnet d'expériences</a>.</p>`,
      // l'appli montre les réglages de la recette honnête (pas les mauvais réglages de départ de la mission 2)
      entree(app) { app.reglerTout({}); },
    },
  ],
};
