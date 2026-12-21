// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le Système international : les unités du monde » : pourquoi des mesures communes (avant 1790, le mètre de la
// Révolution, la Convention du Mètre), les 7 unités de base et leurs constantes depuis 2019, les préfixes (la grande
// règle des tailles, l'escalier des conversions, ronna et quetta), le Lego d'unités et le détective des formules,
// bien écrire les unités, les unités qui résistent et Mars Climate Orbiter.
// Il suit « Mesurer, c'est se tromper un peu » (même planche) ; l'énergie (joules, watts…) a son propre rayon.
// Faits sourcés : rayons/science/unites/faits.js ; calculs : unites/calculs.js ; vérifié par tests/science-unites-si-check.mjs.
import { appli } from '../modeles/dessins.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { F, src } from '../unites/faits.js';
import * as C from '../unites/calculs.js';
import * as A from '../unites/applis.js';

const fr = C.nombreFr;
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const ETALON = mot('étalon', 'Un objet modèle, gardé avec soin, auquel on compare tous les autres. Le mètre-étalon : LA règle d\'un mètre de référence.');
const CONSTANTE = mot('constante de la nature', 'Un nombre qui est le même partout et toujours : ici, à Paris, sur Mars ou dans une autre galaxie. Comme la vitesse de la lumière.');
const PREFIXE = mot('préfixe', 'Un petit morceau qu\'on colle devant un mot. « kilo » devant « mètre » donne « kilomètre » : 1 000 mètres.');
const ORDRE = mot('ordre de grandeur', 'Le nombre de zéros, en gros : 1, 10, 100, 1 000… Deux choses du même ordre de grandeur ne sont pas 10 fois plus grandes l\'une que l\'autre.');
const DIMENSION = mot('analyse des unités', 'Les savants disent « analyse dimensionnelle » : on remplace chaque grandeur par son unité pour voir ce que la formule fabrique.');
const R = C.R;

export default {
  titre: 'Le Système international',
  sousTitre: 'les unités du monde',
  monter(zone) { return appli(zone); },
  pages: [
    // ------------------------------------------------------------ Avant
    {
      chapitre: 'Avant', titre: 'Chaque ville ses mesures',
      texte: `<p>Avant 1790, en France, on mesurait en <b>pieds</b>, en <b>livres</b>, en <b>aunes</b> (pour le tissu), en <b>lieues</b>… Mais une même unité n'avait pas la même taille d'une ville à l'autre, ni même d'un métier à l'autre ${src('villeAVille')}.</p>
        <p>« Chaque ville, chaque village eut ses poids et ses mesures particuliers », raconte un vieux livre ${src('chaqueVille')}. On estime qu'il y avait un quart de million d'unités différentes en France ${src('quartMillion')} ! La lieue, par exemple, allait de 3,268 km dans la Beauce à 5,849 km en Provence ${src('lieue')}.</p>
        <p>À droite : la livre de quatre villes du Sud. Lis le graphique, puis fais ton hypothèse.</p>
        <div data-hypothese="livres"></div>
        <div data-quand="hypothese-livres" class="cache"><p>Dix livres de Toulon pèsent 10 × 465,5 = 4 655 g ; dix livres de Marseille, 10 × 399,6 = 3 996 g. Il reste <b>${fr(R.livres)} g</b> : plus d'une demi-livre « en cadeau »… ou en tricherie. Beaucoup de marchands avaient leurs propres outils de mesure : ça facilitait les fraudes et gênait le commerce ${src('fraude')}.</p>
        <div class="encadre retiens">Une mesure ne sert que si tout le monde parle de <b>la même</b> unité.</div></div>`,
      entree(app, livre) {
        A.livresVilles(app, livre);
        placerHypothese(livre, {
          id: 'livres', question: 'Un marchand achète 10 livres de farine à Toulon, puis les vend comme « 10 livres » à Marseille. Combien de grammes de farine lui restent ?',
          rappel: ['Une livre de Toulon : 465,5 g.', 'Une livre de Marseille : 399,6 g.'],
          nombre: { min: 0, max: 2000, pas: 1, depart: 100, unite: 'grammes' }, tolerance: 60,
          pourquoi: [
            { v: 'difference', t: 'On fait la différence pour une livre, puis on multiplie par 10', juste: true },
            { v: 'rien', t: 'Une livre est une livre : il ne reste rien' },
            { v: 'peu', t: 'Les livres sont presque pareilles : quelques grammes' },
          ],
          reponse: R.livres,
        });
      },
    },
    {
      chapitre: 'Avant', titre: 'Le mètre de la Révolution',
      texte: `<p>En 1790, pendant la Révolution, les savants de l'Académie des sciences reçoivent une mission : inventer des mesures <b>pour tout le monde</b> ${src('academie1790')}.</p>
        <p>Talleyrand, un député, voulait un modèle « pris dans la nature afin que toutes les nations puissent y recourir », même si les ${ETALON}s venaient à se perdre ${src('talleyrandNature')}. Les savants choisissent la Terre elle-même : le <b>mètre</b> sera <b>un dix-millionième</b> du chemin du pôle Nord à l'équateur ${src('dixMillionieme')}.</p>
        <p>Deux astronomes, Delambre et Méchain, mesurent pas à pas la ligne de Dunkerque à Barcelone : il leur faut six années ${src('sixAnnees')} ; c'est fini en 1799 ${src('meridienne1799')}. Un mètre en platine est alors rangé aux Archives, à Paris ${src('metreArchives')}, avec un kilogramme ${src('prototypes1799')} : la masse d'un litre d'eau, à peu près ${src('litreEau')}.</p>
        <div data-hypothese="quart"></div>
        <div data-quand="hypothese-quart" class="cache"><p>10 000 000 mètres = <b>10 000 kilomètres</b> (on divise par 1 000). Un tour complet, c'est 4 quarts : environ <b>40 000 km</b>. C'est bien le tour de la Terre mesuré aujourd'hui ${src('tourTerre')} !</p></div>`,
      entree(app, livre) {
        A.meridien(app, livre);
        placerHypothese(livre, {
          id: 'quart', question: 'Alors, combien de kilomètres du pôle Nord à l\'équateur ?',
          rappel: ['1 mètre = un dix-millionième du chemin : il y a donc 10 000 000 mètres.', '1 kilomètre = 1 000 mètres.'],
          nombre: { min: 10, max: 1e8, echelle: 'log', depart: 1e6, unite: 'kilomètres', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e4, t: 'dix mille' }, { v: 1e6, t: 'un million' }] },
          pourquoi: [
            { v: 'diviser', t: 'Je divise 10 000 000 m par 1 000 pour avoir des km', juste: true },
            { v: 'grand', t: 'La Terre est énorme : des millions de km' },
          ],
          reponse: R.quart, reveler: () => app.meridien.reveler(),
        });
      },
    },
    {
      chapitre: 'Avant', titre: '1875 : le monde se met d\'accord',
      texte: `<p>Le mètre plaît : d'autres pays l'adoptent. Mais qui garde le « vrai » mètre ? Le 20 mai 1875, à Paris, <b>17 pays</b> signent la <b>Convention du Mètre</b> ${src('convention')}. Ils créent un bureau commun, le <b>BIPM</b> (Bureau international des poids et mesures), près de Paris.</p>
        <p>En 1889, un nouveau mètre en platine et iridium (un métal très dur) devient le mètre du monde ${src('metre1889')}, et 29 copies sont envoyées aux pays ${src('metreBarres')}. Même chose pour le kilogramme, avec le « Grand K » ${src('grandK1889')}.</p>
        <p>En 1960, tout ce système reçoit son nom : le <b>Système international d'unités</b>, « SI », un nom français utilisé dans le monde entier ${src('si1960')}.</p>
        <p>Touche les dates de la frise.</p>
        <button class="montre" data-action="d1875">Montre-moi 1875</button>`,
      entree(app, livre) { A.frise(app, livre); },
      actions: { d1875(app) { app.frise.choisir(1875); } },
    },
    // ------------------------------------------------------------ Les 7 briques
    {
      chapitre: 'Les 7 briques', titre: 'Sept unités pour tout mesurer',
      texte: `<p>Le SI part de <b>7 unités de base</b> ${src('septUnites')}. Avec elles, on fabrique toutes les autres.</p>
        <ul><li>⏱️ la <b>seconde</b> (s) pour le temps ;</li><li>📏 le <b>mètre</b> (m) pour la longueur ;</li><li>⚖️ le <b>kilogramme</b> (kg) pour la masse ;</li>
        <li>⚡ l'<b>ampère</b> (A) pour le courant électrique ;</li><li>🌡️ le <b>kelvin</b> (K) pour la température ;</li>
        <li>🧂 la <b>mole</b> (mol) pour compter des grains (atomes, molécules) par paquets géants ;</li><li>🕯️ la <b>candela</b> (cd) pour la force d'une lumière.</li></ul>
        <p>Touche les briques à droite. Pour commencer, une petite hypothèse sur la seconde :</p>
        <div data-hypothese="jour"></div>
        <div data-quand="hypothese-jour" class="cache"><p>24 × 60 × 60 = <b>${fr(R.jour)} secondes</b> dans une journée ${src('jour')}.</p></div>
        <button class="montre" data-action="mole">Montre-moi la mole</button>`,
      entree(app, livre) {
        A.septBriques(app, livre, { ressentir: false });
        placerHypothese(livre, {
          id: 'jour', question: 'Combien de secondes dans une journée ?',
          rappel: ['1 journée = 24 heures ; 1 heure = 60 minutes ; 1 minute = 60 secondes.'],
          nombre: { min: 100, max: 1e7, echelle: 'log', depart: 1e4, unite: 'secondes' },
          pourquoi: [{ v: 'multiplier', t: 'Je multiplie 24 × 60 × 60', juste: true }, { v: 'additionner', t: 'J\'additionne 24 + 60 + 60' }],
          reponse: R.jour,
        });
      },
      actions: { mole(app) { app.briques.choisir('mol'); } },
    },
    {
      chapitre: 'Les 7 briques', titre: 'Sentir chaque unité',
      texte: `<p>Une unité, c'est plus facile à retenir avec un objet de tous les jours.</p>
        <p>À droite, sept objets. Pour chacun, choisis l'unité qui le mesure, en te demandant : <b>qu'est-ce qu'on mesure ici ?</b> Un temps ? Une masse ? Un nombre de grains ? Puis vérifie, une seule fois.</p>
        <button class="montre" data-action="montrer">Montre-moi les réponses</button>
        <div data-quand="relie" class="cache"><div class="encadre retiens">Un litre d'eau ≈ 1 kg ; une journée = 86 400 s ; une LED ≈ 0,02 A ; la glace qui fond = 273,15 K ; une bougie ≈ 1 cd ; une mole = environ 602 mille milliards de milliards de grains.</div></div>`,
      entree(app, livre) { A.relier(app, livre); },
      actions: { montrer(app) { app.relier.montrer(); } },
    },
    {
      chapitre: 'Les 7 briques', titre: 'Le Grand K à la retraite',
      texte: `<p>Jusqu'en 2019, le kilogramme, c'était <b>un objet</b> : le « Grand K », un petit cylindre de platine et d'iridium, à peu près gros comme une balle de golf ${src('grandKGolf')}. Il dort sous deux cloches de verre, dans un coffre qu'on ouvre avec <b>trois clés</b> ${src('troisCles')}.</p>
        <p>Le problème ? En le comparant à ses copies, on a vu que les masses <b>s'écartaient</b> lentement les unes des autres ${src('derivent')}. Le Grand K a peut-être perdu 50 microgrammes (µg) en un siècle par rapport à ses copies ${src('derive50')}. Et comme il était le kilogramme, impossible de savoir qui avait bougé !</p>
        <div data-hypothese="grandK"></div>
        <div data-quand="hypothese-grandK" class="cache"><p>1 kg = 1 000 g = 1 000 000 000 µg. Et 1 000 000 000 ÷ 50 = <b>20 millions</b>. Minuscule… mais les savants mesurent encore plus finement que ça, alors c'était gênant.</p></div>`,
      entree(app, livre) {
        A.grandK(app, livre);
        placerHypothese(livre, {
          id: 'grandK', question: '50 microgrammes, c\'est combien de fois plus petit qu\'un kilogramme ?',
          rappel: ['1 kg = 1 000 g.', '1 g = 1 000 000 µg (micro = un millionième).'],
          nombre: { min: 10, max: 1e12, echelle: 'log', depart: 1e4, unite: 'fois', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }] },
          pourquoi: [{ v: 'convertir', t: 'Je mets tout en µg, puis je divise par 50', juste: true }, { v: 'mille', t: 'Micro, c\'est un millième' }],
          reponse: R.grandK,
        });
      },
    },
    {
      chapitre: 'Les 7 briques', titre: '2019 : une règle que tout l\'univers peut refaire',
      texte: `<p>En novembre 2018, les pays du BIPM votent un grand changement ${src('vote2018')}, qui s'applique le 20 mai 2019, 144 ans jour pour jour après la Convention du Mètre ${src('redef2019')}. Le Grand K part à la retraite ${src('retraite')}.</p>
        <p>Désormais, chaque unité est fixée par une ${CONSTANTE} : la vitesse de la lumière, la vibration des atomes de césium, la charge d'un électron… On a écrit leurs valeurs une fois pour toutes. <b>Plus besoin d'un objet en métal gardé dans un coffre</b> : un laboratoire peut, en principe, refaire le kilogramme n'importe où ${src('partout')}. C'est le rêve de Talleyrand en 1790 : un modèle pris dans la nature !</p>
        <div data-hypothese="besoinKg"></div>
        <div data-quand="hypothese-besoinKg" class="cache"><p>La constante de Planck s'écrit en <b>J s</b>, c'est-à-dire en kg·m²/s : pour en tirer le kilogramme, il faut déjà savoir ce que sont <b>le mètre et la seconde</b>. Touche les unités à droite pour voir de qui chacune a besoin.</p></div>`,
      entree(app, livre) {
        A.constantes(app, livre);
        placerHypothese(livre, {
          id: 'besoinKg', question: 'Pour refaire le kilogramme avec la constante de Planck, de quelles autres unités a-t-on besoin ?',
          rappel: ['La constante de Planck vaut 6,626 070 15 × 10⁻³⁴ J s.', 'Le joule seconde (J s), c\'est des kg·m²/s.'],
          choix: [{ v: 'aucune', t: 'D\'aucune' }, { v: 'ms', t: 'Du mètre et de la seconde' }, { v: 'A', t: 'De l\'ampère' }, { v: 'tout', t: 'Des six autres' }],
          pourquoi: [{ v: 'unite', t: 'Je regarde les unités cachées dans J s', juste: true }, { v: 'seul', t: 'Une constante suffit toujours' }],
          reponse: 'ms', reveler: () => app.constantes.choisir('kg'),
        });
      },
    },
    {
      chapitre: 'Les 7 briques', titre: 'La seconde et le mètre, par la lumière',
      texte: `<p>Depuis 1967, la <b>seconde</b> se compte avec des atomes de césium ${src('seconde1967')} : une seconde, c'est 9 192 631 770 vibrations de leur lumière ${src('secondeDef')}. Une horloge atomique les compte.</p>
        <p>Et le <b>mètre</b> ? C'est le chemin de la lumière, dans le vide, pendant 1/299 792 458 de seconde ${src('metreLumiere')}. La vitesse de la lumière vaut donc exactement 299 792 458 m/s ${src('lumiere')}.</p>
        <div data-hypothese="lumiere"></div>
        <div data-quand="hypothese-lumiere" class="cache"><p>299 792 458 m ÷ 1 000 = environ <b>300 000 km</b> en une seconde : sept fois et demie le tour de la Terre ! Envoie un éclair vers la Lune, à droite.</p></div>`,
      entree(app, livre) {
        A.lumiereLune(app, livre);
        placerHypothese(livre, {
          id: 'lumiere', question: 'En une seconde, la lumière parcourt combien de kilomètres ?',
          rappel: ['La lumière : 299 792 458 mètres par seconde.', '1 km = 1 000 m.'],
          nombre: { min: 1, max: 1e9, echelle: 'log', depart: 1000, unite: 'kilomètres', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }] },
          pourquoi: [{ v: 'diviser', t: 'Je divise les mètres par 1 000', juste: true }, { v: 'infini', t: 'La lumière va presque infiniment vite' }],
          reponse: R.lumiereKm, tolerance: 1.5,
        });
      },
      actions: { eclair(app) { app.lune.lancer(); } },
    },
    // ------------------------------------------------------------ Préfixes
    {
      chapitre: 'Préfixes', titre: 'Kilo, milli et toute la famille',
      texte: `<p>Un seul mètre, c'est pratique pour une table. Pour une route ou un cheveu, on colle un ${PREFIXE} devant : <b>kilo</b>mètre (1 000 m), <b>milli</b>mètre (un millième de mètre)…</p>
        <p>Les préfixes marchent avec <b>toutes</b> les unités : kilogramme, milliseconde, mégawatt, nanomètre… Les grands ont une majuscule (M, G, T…), les petits une minuscule (m, µ, n…), sauf da, h et k ${src('prefixesBipm')}.</p>
        <p>Remarque : le kilogramme est la seule unité de base qui a déjà un préfixe dans son nom ${src('kilogrammePrefixe')} : on dit « 1 000 grammes », pas « 1 000 kilogrammes » pour un mégagramme !</p>
        <button class="montre" data-action="micro">Montre-moi micro</button>`,
      entree(app, livre) { A.echellePrefixes(app, livre); },
      actions: { micro(app) { app.prefixes.choisir(-6); } },
    },
    {
      chapitre: 'Préfixes', titre: 'La grande règle des tailles',
      texte: `<p>La règle à droite est spéciale : à chaque grand trait, les tailles sont <b>1 000 fois</b> plus grandes. On y loge l'atome <b>et</b> la Lune !</p>
        <p>Pour chaque objet : choisis-le, puis touche la règle là où tu penses qu'il va. Ton pari est verrouillé, puis la vraie place apparaît. Ce qui compte ici, c'est l'${ORDRE}.</p>
        <p>L'atome, tu le connais : environ 100 picomètres ${src('atome')}. Dans le livre de l'atome, on a compté <a href="livre.html?l=atomes/atome#p4">combien d'atomes tiennent côte à côte dans un cheveu</a>.</p>
        <button class="montre" data-action="zoom">Montre-moi le zoom, de 1 000 en 1 000</button>
        <div data-quand="taille" class="cache"><p>Astuce : un pari qui tombe sur le bon petit trait a le bon ordre de grandeur, même s'il n'est pas pile.</p></div>`,
      entree(app, livre) { A.regleTailles(app, livre); },
      actions: { zoom(app) { app.regle.zoom(); } },
    },
    {
      chapitre: 'Préfixes', titre: 'Convertir : hypothèse d\'abord',
      texte: (livre) => {
        const k = livre.lire('conversion', 0) % C.CONVERSIONS.length;
        return `<p>Convertir, c'est changer d'unité sans changer la chose. Le truc : compter les <b>marches de 1 000</b> de l'escalier à droite.</p>
        <p>Conversion ${k + 1} sur ${C.CONVERSIONS.length}. Fais ton hypothèse, puis passe à la suivante.</p>
        <div data-hypothese="conversion-${k}"></div>`;
      },
      entree(app, livre) {
        A.escalier(app, livre);
        const k = livre.lire('conversion', 0) % C.CONVERSIONS.length;
        const c = C.CONVERSIONS[k];
        placerHypothese(livre, {
          id: `conversion-${k}`, question: c.question, rappel: c.rappel,
          nombre: { min: 0.001, max: 1e12, echelle: 'log', depart: c.reponse > 1e4 ? 1000 : 10, unite: c.unite, reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }] },
          reponse: c.reponse, tolerance: 1.2,
          reveler: () => app.escalier.montrer(c),
          rejouer: 'Conversion suivante ▶',
          recommencer: () => { livre.garder('conversion', k + 1); livre.allerA(livre.page); },
          apres: (b, { restaure }) => { if (restaure) app.escalier.montrer(c); },
        });
      },
    },
    {
      chapitre: 'Préfixes', titre: 'Ronna et quetta, les petits nouveaux',
      texte: `<p>En 2022, quatre préfixes ont été ajoutés ${src('prefixes2022')} : <b>ronna</b> (R, 10²⁷) et <b>quetta</b> (Q, 10³⁰) pour l'immense, <b>ronto</b> et <b>quecto</b> pour le minuscule. Il en fallait pour les énormes quantités de données des ordinateurs ${src('prefixesDonnees')}.</p>
        <p>Jupiter pèse environ <b>2 quettagrammes</b> ${src('jupiterQuetta')}. Et la Terre ?</p>
        <div data-hypothese="ronna"></div>
        <div data-quand="hypothese-ronna" class="cache"><p>6 × 10²⁴ kg = 6 × 10²⁷ g = <b>6 ronnagrammes</b> ${src('terreRonna')}. Le kilo fait gagner trois zéros : 10²⁴ × 10³ = 10²⁷.</p></div>`,
      entree(app, livre) {
        A.echellePrefixes(app, livre, { haut: true });
        placerHypothese(livre, {
          id: 'ronna', question: 'La Terre pèse environ 6 × 10²⁴ kg. Combien de ronnagrammes (Rg) ?',
          rappel: ['1 kg = 1 000 g = 10³ g.', 'ronna = 10²⁷ : 1 Rg = 10²⁷ g.'],
          nombre: { min: 0.001, max: 1e6, echelle: 'log', depart: 1, unite: 'ronnagrammes' },
          pourquoi: [{ v: 'grammes', t: 'Je passe d\'abord en grammes (trois zéros de plus)', juste: true }, { v: 'direct', t: 'Je compare 10²⁴ à 10²⁷ directement' }],
          reponse: R.terreRonna,
          reveler: () => { app.corps.querySelector('.si-reponse-terre')?.classList.remove('cache'); app.prefixes.choisir(27); },
          apres: (b, { restaure }) => { if (restaure) app.corps.querySelector('.si-reponse-terre')?.classList.remove('cache'); },
        });
      },
    },
    // ------------------------------------------------------------ Lego d'unités
    {
      chapitre: 'Lego d\'unités', titre: 'Fabriquer une unité',
      texte: `<p>Les 7 unités de base sont des <b>briques</b>. En les multipliant et en les divisant, on fabrique les autres, comme avec des Lego.</p>
        <p>Exemple : une vitesse, c'est des mètres <b>divisés</b> par des secondes : m/s. Un mètre carré, c'est m × m = m².</p>
        <p>À droite, fabrique le newton, le joule, le watt, le pascal et le hertz avec m, kg et s. Lis la recette, règle les puissances, puis vérifie (une fois par unité).</p>
        <button class="montre" data-action="newton">Montre-moi le newton</button>
        <div data-quand="lego" class="cache"><p>Les savants ont donné un nom à ces assemblages, sinon on dirait « kilogramme mètre carré par seconde au cube » au lieu de « watt » !</p></div>`,
      entree(app, livre) { A.lego(app, livre); },
      actions: { newton(app) { app.lego.montrer('newton'); } },
    },
    {
      chapitre: 'Lego d\'unités', titre: 'À quoi servent ces unités ?',
      texte: `<p>À droite, huit unités fabriquées et des exemples. Plusieurs sont expliquées ailleurs dans la bibliothèque :</p>
        <ul><li>les <b>volts</b>, <b>ampères</b> et <b>ohms</b> dans <a href="livre.html?l=robots/tension-courant">Pousser et couler : tension et courant</a> ;</li>
        <li>les <b>nanomètres</b> de la lumière dans <a href="livre.html?l=atomes/lumiere-couleurs#p3">La lumière et les couleurs</a> ;</li>
        <li>les <b>joules</b> et les <b>watts</b> dans <a href="./#energie">le rayon ⚡ L'énergie</a>.</li></ul>
        <p>Le kelvin et le degré Celsius ont le même « pas » : seul le zéro change.</p>
        <div data-hypothese="kelvin"></div>
        <div data-quand="hypothese-kelvin" class="cache"><p>20 + 273,15 = <b>293,15 K</b> ${src('kelvinCelsius')}. Une pièce tiède est déjà à presque 300 kelvins au-dessus du plus froid possible.</p></div>
        <button class="montre" data-action="pascal">Montre-moi le pascal</button>`,
      entree(app, livre) {
        A.derivees(app, livre);
        placerHypothese(livre, {
          id: 'kelvin', question: 'Il fait 20 °C dans ta chambre. Combien de kelvins ?',
          rappel: ['0 K = −273,15 °C, le plus froid possible.', 'Un kelvin de plus = un degré Celsius de plus.'],
          nombre: { min: 0, max: 600, pas: 0.05, depart: 100, unite: 'kelvins', format: (v) => C.nombreFr(Math.round(v * 100) / 100) }, tolerance: 3,
          pourquoi: [{ v: 'ajouter', t: 'J\'ajoute 273,15', juste: true }, { v: 'pareil', t: 'C\'est le même nombre' }, { v: 'enlever', t: 'J\'enlève 273,15' }],
          reponse: R.kelvin20,
        });
      },
      actions: { pascal(app) { app.derivees.ouvrir('pascal'); } },
    },
    {
      chapitre: 'Lego d\'unités', titre: 'Cette formule donne-t-elle des mètres ?',
      texte: (livre) => {
        const k = livre.lire('formule', 0) % C.FORMULES.length;
        return `<p>Les unités sont aussi un <b>détecteur d'erreurs</b>. Un ami t'écrit une formule pour calculer une longueur. Avant de calculer, fais l'${DIMENSION} : remplace chaque grandeur par son unité, et regarde ce qui sort.</p>
        <p>Formule ${k + 1} sur ${C.FORMULES.length}.</p>
        <div data-hypothese="formule-${k}"></div>
        <p><small>La chute (½ × g × durée²) vient du livre <a href="livre.html?l=science/mesurer">Mesurer, c'est se tromper un peu</a>, le pendule de <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a></small></p>`;
      },
      entree(app, livre) {
        A.tableauFormule(app, livre);
        const k = livre.lire('formule', 0) % C.FORMULES.length;
        const f = C.FORMULES[k];
        app.formule.montrer(f, false);
        placerHypothese(livre, {
          id: `formule-${k}`, question: `« ${f.formule} » : est-ce que ça donne des <b>mètres</b> ?`,
          rappel: ['vitesse : m/s ; durée : s ; g (la chute) : m/s² ; longueur : m.', 'm/s × s = m (les s se simplifient).'],
          choix: [{ v: 'oui', t: 'Oui, des mètres', icone: '📏' }, { v: 'non', t: 'Non, autre chose', icone: '🚫' }],
          pourquoi: [{ v: 'unites', t: 'J\'ai remplacé chaque grandeur par son unité', juste: true }, { v: 'air', t: 'Elle a l\'air juste' }],
          reponse: C.donneDesMetres(f) ? 'oui' : 'non',
          reveler: () => app.formule.montrer(f, true),
          apres: (b, { restaure }) => { if (restaure) app.formule.montrer(f, true); },
          rejouer: 'Formule suivante ▶',
          recommencer: () => { livre.garder('formule', k + 1); livre.allerA(livre.page); },
        });
      },
    },
    // ------------------------------------------------------------ Écrire et convertir
    {
      chapitre: 'Écrire et convertir', titre: 'Écrire les unités comme les savants',
      texte: `<p>Les symboles des unités ne sont pas des abréviations : ce sont des signes, comme + ou =. Alors ils suivent des règles précises ${src('reglePluriel')} :</p>
        <ul><li>une <b>espace</b> entre le nombre et l'unité : 12 m, 30 °C ${src('regleEspace')} ;</li>
        <li><b>pas de « s »</b> au pluriel et pas de point : 3 km, pas « 3 kms » ni « 3 km. » ;</li>
        <li><b>minuscule</b>, sauf si l'unité vient du nom d'une personne : m, s, kg… mais N (Newton), W (Watt), Pa (Pascal) ${src('regleMinuscule')} ;</li>
        <li>« par » s'écrit avec une barre : 90 km/h ${src('regleKmh')} ;</li>
        <li>pas d'abréviation inventée : s et pas « sec » ${src('regleAbreviations')}.</li></ul>
        <p>À droite : dans chaque ligne, une écriture est interdite. Trouve l'intrus.</p>
        <button class="montre" data-action="tout">Montre-moi les réponses</button>`,
      entree(app, livre) { A.intrus(app, livre); },
      actions: { tout(app) { app.intrus.toutMontrer(); } },
    },
    {
      chapitre: 'Écrire et convertir', titre: 'Les unités qui résistent',
      texte: `<p>Le SI n'a pas tout remplacé. On croise encore :</p>
        <ul><li>le <b>pouce</b> pour la diagonale des écrans ${src('ecranPouces')} : 1 pouce = 25,4 mm exactement ${src('pouce')} ;</li>
        <li>le <b>mile</b> et la <b>livre</b> anglaise aux États-Unis ;</li><li>le <b>nœud</b> pour les bateaux, le <b>cheval-vapeur</b> pour les moteurs ;</li>
        <li>la <b>calorie</b> sur les aliments, le <b>kilowattheure</b> sur les factures d'électricité ;</li><li>l'<b>année-lumière</b> pour les étoiles.</li></ul>
        <p>Mais aujourd'hui, toutes sont définies <b>à partir du SI</b> : un pouce, c'est 25,4 mm, point final.</p>
        <div data-hypothese="ecran"></div>
        <div data-quand="hypothese-ecran" class="cache"><p>10 × 25,4 mm = 254 mm = <b>25,4 cm</b> de diagonale. Essaie le convertisseur avec d'autres unités !</p></div>`,
      entree(app, livre) {
        A.convertisseur(app, livre);
        placerHypothese(livre, {
          id: 'ecran', question: 'Une tablette a un écran de « 10 pouces ». Combien de centimètres de diagonale ?',
          rappel: ['1 pouce = 25,4 mm.', '1 cm = 10 mm.'],
          nombre: { min: 0, max: 100, pas: 0.1, depart: 10, unite: 'cm' }, tolerance: 2,
          pourquoi: [{ v: 'multiplier', t: 'Je multiplie 10 par 25,4 mm, puis je passe en cm', juste: true }, { v: 'pareil', t: 'Un pouce, c\'est à peu près un centimètre' }],
          reponse: R.ecran10,
          reveler: () => app.convertir.choisir('pouce', 10),
        });
      },
    },
    {
      chapitre: 'Écrire et convertir', titre: 'Mars Climate Orbiter',
      texte: `<p>En 1999, la sonde <b>Mars Climate Orbiter</b> arrive près de Mars. Le 23 septembre, au moment de se placer autour de la planète, la NASA perd le contact pour toujours ${src('mco1999')}.</p>
        <p>L'enquête trouve la cause : une histoire d'unités ${src('mcoUnites')}. Un logiciel, au sol, donnait la poussée des petits moteurs en <b>livres-force·secondes</b> ${src('mcoLivreForce')} ; un autre logiciel lisait ces nombres comme des <b>newtons·secondes</b> : un facteur 4,45 d'écart ${src('mcoFacteur')}. La sonde n'était pas là où on le croyait.</p>
        <div data-hypothese="mco"></div>
        <div data-quand="hypothese-mco" class="cache"><p>10 livres-force·secondes = 10 × 4,45 = <b>44,5 newtons·secondes</b>. Le logiciel croyait que les moteurs avaient poussé 4,45 fois moins qu'en vrai.</p>
        <div class="encadre retiens">Un nombre sans son unité ne veut rien dire. Écris toujours l'unité, et vérifie que tout le monde parle de la même !</div></div>`,
      entree(app, livre) {
        A.orbiter(app, livre);
        placerHypothese(livre, {
          id: 'mco', question: 'Le logiciel annonce « 10 » en livres-force·secondes. En vrai, combien de newtons·secondes ?',
          rappel: ['1 livre-force·seconde ≈ 4,45 newtons·secondes.'],
          nombre: { min: 0, max: 100, pas: 0.5, depart: 10, unite: 'N·s' }, tolerance: 3,
          pourquoi: [{ v: 'multiplier', t: 'Je multiplie 10 par 4,45', juste: true }, { v: 'pareil', t: 'C\'est le même nombre' }, { v: 'diviser', t: 'Je divise 10 par 4,45' }],
          reponse: 10 * R.mco,
          reveler: () => app.orbiter.reveler(),
          apres: (b, { restaure }) => { if (restaure) app.orbiter.reveler(); },
        });
      },
    },
    // ------------------------------------------------------------ À retenir
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>Avant 1790, chaque ville avait ses mesures. La Révolution invente le mètre (tiré de la Terre) et le kilogramme ; en 1875, 17 pays signent la Convention du Mètre.</li>
        <li>Le SI a <b>7 unités de base</b> : s, m, kg, A, K, mol, cd. Depuis 2019, elles sont fixées par des constantes de la nature, plus par des objets.</li>
        <li>Les <b>préfixes</b> (kilo, milli, micro, giga…) font des marches de 1 000 : on convertit en comptant les marches.</li>
        <li>Les autres unités se <b>fabriquent</b> avec les briques (N = kg·m/s², J = kg·m²/s²) ; les unités servent aussi à détecter une formule fausse.</li>
        <li>On écrit 3 km, 30 °C, 90 km/h : une espace, pas de « s », la bonne majuscule.</li></ul></div>
        <p>Avant ce livre, il y avait <a href="livre.html?l=science/mesurer">Mesurer, c'est se tromper un peu</a> : une mesure a toujours une petite erreur. Le SI, lui, dit <b>dans quelle unité</b> on l'écrit.</p>`,
      entree(app, livre) { A.septBriques(app, livre); },
    },
  ],
};
