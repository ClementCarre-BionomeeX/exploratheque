// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : « Ensemble ne veut pas dire "à cause de" » — corrélation, cause cachée, expérience, coïncidences.
import { monterCorrelation, forcePct } from '../methode/correlation-ui.js';
import { ville, enfants, fermerGlacier, lien, paires, UNE_SUR, ANNEES, TRANCHE } from '../methode/correlation.js';
import { fractionHTML, pourcent, nombre } from '../../../commun/outils.js';
import { source } from '../methode/faits.js';
import { placerHypothese } from '../../../commun/hypothese.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
// Les nombres écrits dans le texte sont recalculés à partir des données (mêmes fonctions que l'appli)
const V = ville();
const rGlaces = lien(V.map((w) => w.glaces), V.map((w) => w.soleil));
const VT = V.filter((w) => w.temp >= TRANCHE[0] && w.temp <= TRANCHE[1]);
const rTranche = lien(VT.map((w) => w.glaces), VT.map((w) => w.soleil));
const E = enfants();
const rPieds = lien(E.map((e) => e.pied), E.map((e) => e.lecture));
const E8 = E.filter((e) => e.age === 8);
const rPieds8 = lien(E8.map((e) => e.pied), E8.map((e) => e.lecture));
const XP = fermerGlacier();
const attendus = (n) => paires(n) / UNE_SUR;

export const CHIFFRES = { rGlaces, rTranche, nTranche: VT.length, rPieds, rPieds8, XP, attendus };

export default {
  titre: 'Ensemble ne veut pas dire « à cause de »',
  sousTitre: 'liens, causes cachées et coïncidences',

  monter(zone, livre) { return monterCorrelation(zone, livre); },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Les glaces et les coups de soleil',
      texte: `
        <p>Imagine une ville. Pendant un an, chaque semaine, on a compté deux choses : les <b>glaces vendues</b>, et les personnes venues à la pharmacie pour un <b>coup de soleil</b>. (Ces nombres sont inventés pour ce livre, mais ils ressemblent à ce qu'on verrait vraiment.)</p>
        <p>Dans l'appli, chaque semaine est un point. C'est un ${mot('nuage de points', 'Un graphique où chaque chose comptée (ici une semaine) est un point. Sa place de gauche à droite dit un premier nombre, sa place de bas en haut un deuxième.')}, un graphique que tu n'as peut-être jamais vu. Lisons-le :</p>
        <ol>
          <li>Touche un point <b>tout à gauche, en bas</b> : une semaine d'hiver, peu de glaces, aucun coup de soleil.</li>
          <li>Touche un point <b>en haut à droite</b> : beaucoup de glaces, beaucoup de coups de soleil.</li>
          <li>Regarde la forme de tout le nuage : une <b>bande qui monte</b> vers la droite.</li>
        </ol>
        <button class="montre" data-action="nuage">Montre-moi le nuage</button>
        <p>Les semaines où l'on vend beaucoup de glaces sont aussi celles où il y a beaucoup de coups de soleil. <b>Alors, à ton avis : les glaces donnent-elles des coups de soleil ?</b></p>
        <div data-hypothese="glaces"></div>`,
      entree(app, livre) {
        app.aller('glaces', { vue: 'nuage', couleurTemp: false, tranche: false, experience: null });
        const retours = {
          oui: 'C\'est ce que les points ont l\'air de dire… Mais méfie-toi : on va enquêter. Une glace à la vanille qui brûle la peau, ce serait étrange, non ?',
          non: 'Tu as sans doute raison… mais pourquoi, alors, vont-ils toujours ensemble ? C\'est ce qu\'on va découvrir.',
          sais: 'Réponse de scientifique : avec ce seul graphique, on ne peut pas encore savoir. Enquêtons !',
        };
        placerHypothese(livre, {
          id: 'glaces', question: 'Les glaces donnent-elles des coups de soleil ?',
          choix: [{ v: 'oui', t: 'Oui', icone: '🍦' }, { v: 'non', t: 'Non', icone: '🙅' }, { v: 'sais', t: 'On ne peut pas encore savoir', icone: '🤔' }],
          pourquoi: [
            { v: 'ensemble', t: 'Ils montent toujours ensemble' },
            { v: 'bizarre', t: 'Une glace ne peut pas brûler la peau' },
            { v: 'autre', t: 'Une autre chose fait peut-être bouger les deux', juste: true },
          ],
          reponse: () => 'sais', motResultat: 'Ce qu\'un scientifique dirait',
          comparer: (v) => `${retours[v]} Les pages suivantes vont chercher la cause cachée.`,
        });
      },
      actions: {
        nuage(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: false, tranche: false, experience: null }); },
      },
    },
    {
      titre: 'La force du lien',
      texte: `
        <p>Quand deux nombres montent et descendent <b>ensemble</b>, on dit qu'ils sont ${mot('liés', 'Quand l\'un est grand, l\'autre a tendance à être grand aussi (ou petit, si le lien est « à l\'envers »). Les scientifiques disent qu\'ils sont « corrélés ».')} (le mot savant est <b>corrélés</b>).</p>
        <p>Sous le graphique, l'appli calcule la <b>force du lien</b> :</p>
        <ul>
          <li><b>100 %</b> : tous les points sont sur une ligne droite qui monte ;</li>
          <li><b>0 %</b> : un nuage rond, sans direction : aucun lien ;</li>
          <li><b>−100 %</b> : une ligne qui descend (quand l'un grandit, l'autre diminue).</li>
        </ul>
        <p>Ici, entre glaces et coups de soleil, la force du lien est de <b>${forcePct(rGlaces)}</b> : un lien très fort.</p>
        <div class="encadre attention">Mais un lien, même très fort, ne dit <b>pas</b> qui cause quoi. Il dit seulement : « ces deux nombres vont ensemble ».</div>`,
      entree(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: false, tranche: false, experience: null }); },
    },
    {
      titre: 'La cause cachée',
      texte: `
        <p>Qu'est-ce qui fait vendre des glaces ? La <b>chaleur</b>. Qu'est-ce qui donne des coups de soleil ? Le <b>soleil</b> d'été, celui des jours chauds.</p>
        <button class="montre" data-action="couleur">Montre-moi les températures</button>
        <p>Chaque point prend la couleur de la température de sa semaine : les points rouges (chauds) sont tous en haut à droite, les bleus (froids) en bas à gauche !</p>
        <button class="montre" data-action="calendrier">Montre-moi le calendrier</button>
        <p>Dans le calendrier, les trois courbes montent ensemble en été et descendent ensemble en hiver. La température est une ${mot('cause cachée', 'Une troisième chose, qu\'on n\'avait pas regardée, qui fait changer les deux nombres en même temps. Les scientifiques disent aussi « facteur de confusion ».')} : une troisième chose qui fait bouger <b>les deux</b> en même temps ${source('causeCachee')}.</p>
        <div class="cc-schema" aria-label="La chaleur cause les glaces et les coups de soleil"><span>☀ chaleur</span><span>↙ ↘</span><span>🍦 glaces &nbsp;&nbsp;&nbsp; 🔥 coups de soleil</span></div>`,
      entree(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: false, tranche: false, experience: null }); },
      actions: {
        couleur(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: false, experience: null }); },
        calendrier(app) { app.aller('glaces', { vue: 'calendrier', couleurTemp: true, tranche: false, experience: null }); },
      },
    },
    {
      titre: 'À température égale',
      texte: `
        <p>Une astuce pour « débrancher » la cause cachée : comparer des semaines qui ont <b>à peu près la même température</b>. Si les glaces donnaient vraiment des coups de soleil, le lien devrait rester.</p>
        <button class="montre" data-action="tranche">Montre-moi les semaines de ${TRANCHE[0]} à ${TRANCHE[1]} °C</button>
        <p>Les autres semaines pâlissent. Parmi les ${VT.length} semaines qui restent, la force du lien tombe à <b>${forcePct(rTranche)}</b> : presque rien ! À température égale, vendre plus de glaces ne va plus avec plus de coups de soleil.</p>`,
      entree(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: false, experience: null }); },
      actions: { tranche(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: true, experience: null }); } },
    },
    {
      titre: 'Tester une cause : l\'expérience',
      texte: `
        <p>Le meilleur moyen de savoir si A cause B : <b>changer A</b> et regarder si B change. C'est une expérience, comme dans le livre <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a>.</p>
        <p>Imaginons qu'on <b>ferme le marchand de glaces</b> pendant la moitié des semaines chaudes, <b>tirées au sort</b> (pour que les semaines fermées ne soient pas toutes les plus chaudes).</p>
        <button class="montre" data-action="experience">Montre-moi l'expérience</button>
        <p>Résultat : ${XP.fermees.length} semaines sans glaces → <b>${nombre(XP.soleilFerme, 1)}</b> coups de soleil par semaine en moyenne ; avec glaces → <b>${nombre(XP.soleilOuvert, 1)}</b>. Les glaces ne changent rien aux coups de soleil. Le lien venait <b>seulement</b> de la chaleur.</p>
        <p>Dans la vraie vie, on ne peut pas toujours faire l'expérience (on ne va pas fermer tous les marchands de glaces pour la science !). Alors les scientifiques cherchent les causes cachées, comparent « à température égale »… et restent prudents.</p>`,
      entree(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: false, experience: null }); },
      actions: { experience(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: false, experience: fermerGlacier() }); } },
    },
    {
      chapitre: 'Essayer',
      titre: 'Grands pieds, bons lecteurs ?',
      texte: (livre) => `
        <p>Dans une école, on a mesuré le <b>pied</b> de 60 enfants et compté combien de <b>mots</b> chacun lit en une minute (données inventées).</p>
        <button class="montre" data-action="pieds">Montre-moi les enfants</button>
        <p>Surprise : les enfants qui ont les plus grands pieds lisent mieux ! Force du lien : <b>${forcePct(rPieds)}</b>. Faut-il acheter de grandes chaussures pour mieux lire ? 😄</p>
        <div class="encadre defi">À toi : trouve la <b>cause cachée</b>. Teste tes idées avec les boutons « Colorier par » dans l'appli (une cause cachée range les points en paquets de couleur), puis donne <b>une</b> réponse :</div>
        <div data-hypothese="cause"></div>
        <div data-quand="hypothese-cause" class="cache"><p class="mt-fait">L'âge : les enfants plus âgés ont de plus grands pieds <b>et</b> lisent mieux. Regarde seulement les 8 ans : force du lien ${forcePct(rPieds8)}.</p></div>`,
      entree(app, livre) {
        app.aller('pieds', { couleur: 'rien', age: null });
        placerHypothese(livre, {
          id: 'cause', question: 'Quelle est la cause cachée ?',
          choix: [{ v: 'age', t: 'l\'âge' }, { v: 'mois', t: 'le mois de naissance' }, { v: 'cartable', t: 'la couleur du cartable' }, { v: 'pieds', t: 'pas de cause cachée : les pieds aident à lire' }],
          pourquoi: [
            { v: 'paquets', t: 'Colorié par cette chose, le nuage se range en paquets', juste: true },
            { v: 'grandir', t: 'Cette chose fait grandir les pieds ET lire mieux' },
            { v: 'chaussure', t: 'De grands pieds aident vraiment à lire' },
          ],
          pourquoiLibre: true,
          reponse: 'age', motResultat: 'La cause cachée',
          reveler: () => app.aller('pieds', { couleur: 'age', age: null }),
          comparer: (v, vrai, { defaut }) => (v === 'age'
            ? `${defaut} Colorié par âge, le nuage se range en paquets : les 6 ans en bas à gauche, les 11 ans en haut à droite. Essaie « Montrer : 8 ans » : à âge égal, le lien disparaît presque.`
            : v === 'pieds' ? `${defaut} Une chaussure plus grande ne t'apprendrait pas à lire ! Colorié par âge, le nuage se range en paquets : c'est l'âge qui fait grandir les deux.`
              : `${defaut} Colorié par ${v === 'mois' ? 'mois de naissance' : 'couleur du cartable'}, les couleurs sont mélangées partout : cette chose ne range pas les points. Colorié par âge, ils se rangent en paquets.`),
          apres: (b) => { if (b.proche) livre.reussir('pieds'); },
        });
      },
      actions: {
        pieds(app) { app.aller('pieds', { couleur: 'rien', age: null }); },
      },
    },
    {
      titre: 'Rien que le hasard',
      texte: () => `
        <p>Parfois, il n'y a même pas de cause cachée : deux choses se ressemblent <b>par pur hasard</b>.</p>
        <p>L'appli fabrique des courbes au hasard (comme avec des dés), sur ${ANNEES} années, puis cherche les <b>deux qui se ressemblent le plus</b> : celles qui montent et descendent en même temps le plus souvent.</p>
        <button class="montre" data-action="deux">Montre-moi avec 2 courbes</button>
        <p>Avec 2 courbes, elles se ressemblent un peu, sans plus. Calculons : entre l'année 1 et l'année ${ANNEES}, il y a ${ANNEES - 1} changements. À chaque changement, deux courbes au hasard vont dans le même sens une fois sur deux. Pour qu'elles aillent dans le même sens <b>les ${ANNEES - 1} fois</b>, il faut ${ANNEES - 1} fois de la chance : ${fractionHTML(1, 2)} × ${fractionHTML(1, 2)} × … = ${fractionHTML(1, UNE_SUR)}, soit ${pourcent(1 / UNE_SUR)}. Très rare !</p>
        <button class="montre" data-action="beaucoup">Montre-moi avec 500 courbes</button>
        <p>Mais avec 500 courbes, il y a ${nombre(paires(500))} paires possibles ! On s'attend à trouver environ ${nombre(attendus(500))} paires qui vont dans le même sens les ${ANNEES - 1} années… par pur hasard. <b>Plus on cherche, plus on trouve</b> des ressemblances qui ne veulent rien dire.</p>
        <div class="encadre defi">À toi : trouve deux courbes qui vont dans le même sens <b>${ANNEES - 1} années sur ${ANNEES - 1}</b>. Combien de courbes faut-il fabriquer ?</div>
        <p>C'est le même piège que les anniversaires dans <a href="livre.html?l=cartes/pieges">Les pièges du hasard</a> : une coïncidence précise est rare, mais <b>une</b> coïncidence quelconque, parmi des milliers de possibles, est presque sûre.</p>`,
      entree(app) { app.aller('hasard', { n: 2, graine: 1 }); },
      actions: {
        deux(app) { app.aller('hasard', { n: 2, graine: 1 }); },
        beaucoup(app) { app.aller('hasard', { n: 500, graine: 1 }); },
      },
      quand: {
        dessin(d, livre) {
          if (d.scene !== 'hasard') return;
          if (d.s === ANNEES - 1) { livre.reussir('hasard'); livre.dire(`Trouvé, avec ${d.n} courbes : deux courbes qui n'ont <b>rien à voir</b> vont dans le même sens ${ANNEES - 1} années sur ${ANNEES - 1}. Avec ${nombre(paires(d.n))} paires, on en attendait environ ${nombre(attendus(d.n), 1)}.`, 'bon'); }
          else if (d.n > 2) livre.dire(`Avec ${d.n} courbes (${nombre(paires(d.n))} paires), la meilleure va dans le même sens ${d.s} années sur ${ANNEES - 1}. On attendait environ ${nombre(attendus(d.n), 1)} paire${attendus(d.n) >= 2 ? 's' : ''} parfaite${attendus(d.n) >= 2 ? 's' : ''}.`, '');
        },
      },
    },
    {
      chapitre: 'À retenir',
      titre: 'Ensemble, ce n\'est pas « à cause de »',
      texte: `
        <div class="encadre retiens">
          <ul>
            <li>Deux choses qui vont <b>ensemble</b> (un lien, une corrélation) ne prouvent <b>pas</b> que l'une cause l'autre.</li>
            <li>Souvent, une <b>cause cachée</b> fait bouger les deux : la chaleur (glaces et coups de soleil), l'âge (pieds et lecture).</li>
            <li>Pour la débusquer : <b>colorier</b> par la cause qu'on soupçonne, comparer « <b>à … égal</b> ».</li>
            <li>Pour prouver une cause : une <b>expérience</b> honnête, où l'on change une seule chose, tirée au sort.</li>
            <li>Et parfois, c'est juste le <b>hasard</b> : quand on cherche parmi beaucoup de choses, on trouve toujours des ressemblances.</li>
          </ul>
        </div>
        <p>La prochaine fois que tu entends « les gens qui font ceci ont plus souvent cela », demande : <b>y a-t-il une cause cachée ? Est-ce le hasard ? A-t-on fait une expérience ?</b></p>
        <p class="sci-sources">Toutes les données de ce livre sont inventées et fabriquées par l'ordinateur avec du hasard (toujours les mêmes, pour qu'on puisse les vérifier). L'idée de la cause cachée : ${source('causeCachee')} « Correlation does not imply causation ».</p>`,
      entree(app) { app.aller('glaces', { vue: 'nuage', couleurTemp: true, tranche: false, experience: null }); },
    },
  ],
};
