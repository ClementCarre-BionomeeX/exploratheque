// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre : la forme des dés. Pourquoi un dé est juste, les cinq solides de Platon (et pourquoi seulement cinq),
// les dés aux faces toutes pareilles mais pas régulières (doubles pyramides, D10, D30),
// puis les dés aux faces différentes : les dés longs, dont ceux imprimés en 3D à la maison.
import { calculer } from '../moteur/des.js';
import { texteChance } from '../moteur/ui.js';
import { monterFormes } from '../formes/appli.js';
import { source } from '../formes/faits.js';
import CREDITS from '../formes/images/credits.js';
import { H_CUBE } from '../formes/polyedres.js';
import { hypotheseDes, pagesAvecVoiles } from '../moteur/hypothese-des.js';

const IMG = 'rayons/probabilites/formes/images/';
const montre = (action, texte = 'Montre-moi', extra = '') => `<button class="montre" data-action="${action}" ${extra}>${texte}</button>`;
/** Un « Montre-moi » bloqué jusqu'au verrou de l'hypothèse `id` */
const apres = (id, action, texte) => montre(action, texte, `data-apres="${id}"`);
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
/** Une photo avec sa légende et son crédit (auteur, licence, lien Commons) */
function photo(id, legende) {
  const c = CREDITS[id];
  const credit = c.page ? `<a href="${c.page}" target="_blank" rel="noopener">${c.auteur}</a>, ${c.licence}` : c.auteur;
  return `<figure class="formes-photo"><img src="${IMG}${c.fichier}" alt="${legende.replace(/<[^>]+>/g, '')}" loading="lazy">
    <figcaption>${legende}<small class="credit">${credit}</small></figcaption></figure>`;
}
const chance = (n) => texteChance(calculer([n]).chance(1));

const livreFormes = {
  titre: 'La forme des dés',
  sousTitre: 'pourquoi 4, 6, 8, 12, 20… et comment faire un dé à 7 faces',

  monter(zone, livre) { return monterFormes(zone, livre); },

  pages: pagesAvecVoiles([
    // ================= Un dé juste =================
    {
      chapitre: 'Un dé juste',
      titre: 'Qu\'est-ce qu\'un dé juste ?',
      texte: `
        <p>Un dé est <b>juste</b> quand chaque face a <b>la même chance</b> de sortir. Un D6 juste donne chaque nombre ${chance(6)} du temps.</p>
        <p>Mais comment fabriquer un objet qui ne préfère aucune face ? Le secret : <b>toutes les faces doivent jouer le même rôle</b>.</p>
        <p>Regarde le cube à droite et fais-le tourner avec le doigt. Si on efface les nombres, on ne peut plus dire quelle face est laquelle : on peut tourner le cube pour mettre n'importe quelle face à la place de n'importe quelle autre, et il a exactement la même allure.</p>
        <div class="encadre">On appelle ça une ${mot('symétrie', 'un mouvement (tourner, ou voir dans un miroir) qui laisse l\'objet exactement pareil')}. Le dé ne peut pas « savoir » sur quelle face il tombe : elles sont toutes pareilles pour lui. ${source('justesSymetrie', 'Source')}</div>
        ${montre('cube', 'Montre-moi le cube')} ${montre('d20', 'Et un D20')}
        <p data-quand="tourne" class="cache">Tu l'as fait tourner ! Toutes les faces se ressemblent, quelle que soit celle qui est devant.</p>`,
      entree(app, livre) { app.galerie('cube'); app.vue.surTourner = (n) => { if (n === 8) livre.signaler('tourne'); }; },
      sortie(app) { app.vue.surTourner = null; },
      actions: {
        cube(app) { app.galerie('cube'); },
        d20(app) { app.galerie('icosaedre'); },
      },
    },
    {
      titre: 'Les dés qu\'on connaît',
      texte: `
        <p>Les dés des jeux de rôle ont 4, 6, 8, 10, 12 ou 20 faces. Touche les boutons à droite pour les voir tous, et même des dés plus rares.</p>
        ${photo('platoniciens', 'Un jeu de dés : D4, D6, D8, D12, D20.')}
        <p>Sous chaque dé, la fiche compte ses <b>faces</b>, ses <b>sommets</b> (les coins) et ses <b>arêtes</b> (les bords). Elle dit aussi si toutes les faces sont pareilles.</p>
        ${montre('d4', 'Le D4')} ${montre('d12', 'Le D12')} ${montre('d10', 'Le D10')}
        <p>Remarque : le D10 n'a pas des faces aux côtés tous égaux. Il est juste quand même. On verra pourquoi au chapitre « Faces pareilles ».</p>`,
      entree(app) { app.galerie('tetraedre'); },
      actions: {
        d4(app) { app.galerie('tetraedre'); },
        d12(app) { app.galerie('dodecaedre'); },
        d10(app) { app.galerie('d10'); },
      },
    },

    // ================= Les cinq solides =================
    {
      chapitre: 'Les cinq solides',
      titre: 'Les dés parfaits',
      texte: `
        <p>Le plus simple, pour que toutes les faces jouent le même rôle, c'est de prendre des faces <b>toutes pareilles et régulières</b>.</p>
        <p>Un ${mot('polygone régulier', 'une figure plate dont tous les côtés ont la même longueur et tous les coins le même angle')} : le triangle équilatéral, le carré, le pentagone régulier (5 côtés), l'hexagone (6 côtés)…</p>
        <p>Un solide dont <b>toutes les faces sont le même polygone régulier</b>, avec <b>le même nombre de faces à chaque coin</b>, s'appelle un <b>solide de Platon</b>. ${source('regulier')}</p>
        <div class="encadre">Il n'en existe que <b>cinq</b> : le tétraèdre (4 triangles), le cube (6 carrés), l'octaèdre (8 triangles), le dodécaèdre (12 pentagones) et l'icosaèdre (20 triangles). ${source('cinqSolides')}</div>
        <p>Ce sont nos D4, D6, D8, D12 et D20. Les solides de Platon servent souvent de dés justement parce qu'on peut les rendre justes. ${source('platonDes')}</p>
        ${montre('platon', 'Montre-moi les cinq')}
        <p>Mais <b>pourquoi seulement cinq</b> ? Pourquoi pas un dé parfait à 10 faces, ou à 16 ? Page suivante, on va essayer d'en fabriquer.</p>`,
      entree(app) { app.galerie('octaedre', { groupe: ['tetraedre', 'cube', 'octaedre', 'dodecaedre', 'icosaedre'] }); },
      actions: {
        async platon(app, livre) {
          const page = livre.page;
          for (const id of ['tetraedre', 'cube', 'octaedre', 'dodecaedre', 'icosaedre']) {
            if (livre.page !== page) return; // on a changé de page
            app.galerie(id, { groupe: ['tetraedre', 'cube', 'octaedre', 'dodecaedre', 'icosaedre'] });
            await new Promise((r) => setTimeout(r, 900));
          }
        },
      },
    },
    {
      titre: 'Plier autour d\'un coin',
      texte: `
        <p>Regarde un coin de cube : <b>3 carrés</b> s'y touchent. Pour fabriquer un coin, on pose des polygones à plat autour d'un point, en laissant un <b>trou</b>, puis on plie pour refermer le trou.</p>
        <p>Chaque coin d'un polygone a un angle : <b>60°</b> pour le triangle, <b>90°</b> pour le carré, <b>108°</b> pour le pentagone, <b>120°</b> pour l'hexagone. ${source('pentagones')}</p>
        <p>Il faut <b>au moins 3</b> faces à un coin : avec 2, ce ne serait qu'un pli. ${source('troisFaces')}</p>
        <div class="encadre defi">À droite, choisis un polygone et combien en mettre, puis touche <b>« Plier »</b>.</div>
        ${montre('t3', '3 triangles')} ${montre('t4', '4 triangles')} ${montre('t5', '5 triangles')} ${montre('c3', '3 carrés')} ${montre('p3', '3 pentagones')}
        <p data-quand="plie" class="cache">Tu as plié un coin ! Le rond à droite additionne les angles autour du coin.</p>`,
      entree(app) { app.sommet(4, 3); },
      actions: {
        t3(app) { app.sommet(3, 3); app.plier(); },
        t4(app) { app.sommet(3, 4); app.plier(); },
        t5(app) { app.sommet(3, 5); app.plier(); },
        c3(app) { app.sommet(4, 3); app.plier(); },
        p3(app) { app.sommet(5, 3); app.plier(); },
      },
    },
    {
      titre: 'Pourquoi pas un sixième ?',
      texte: `
        <p>À droite : <b>6 triangles</b> posés à plat autour d'un point.</p>
        <div data-hypothese="six-triangles"></div>
        <div data-quand="hypothese-six-triangles" class="cache">
        <p>Essaie aussi : ${apres('six-triangles', 't6', '6 triangles')} ${apres('six-triangles', 'c4', '4 carrés')} ${apres('six-triangles', 'h3', '3 hexagones')} ${apres('six-triangles', 'p4', '4 pentagones')}</p>
        <p><b>6 triangles</b> : 6 × 60° = 360°, c'est un tour complet. Ils remplissent tout le tour bien à plat, <b>sans trou</b> : rien à refermer, donc pas de coin. Pareil pour <b>4 carrés</b> (4 × 90°) et <b>3 hexagones</b> (3 × 120°). Avec plus, ils se chevauchent.</p>
        <div class="encadre">La règle : autour d'un coin, les angles doivent faire <b>moins de 360°</b>. ${source('moins360')}<br>
        Triangles : 3, 4 ou 5 (moins de 360°) ; carrés : 3 ; pentagones : 3. Hexagones et plus : leurs angles font 120° ou plus, déjà 3 font un tour. ${source('hexagones')}<br>
        Ça fait <b>5 façons</b>, donc <b>5 solides</b>, pas un de plus.</div>
        <p>Ce raisonnement a plus de 2 000 ans : le savant grec <b>Euclide</b> l'a écrit dans son livre <i>Les Éléments</i>, vers 300 avant notre ère. ${source('euclideDate')} ${source('euclide18', 'livre XIII, proposition 18')}</p>
        <p data-quand="plie" class="cache">Le bouton « Plier » ne peut rien faire : il n'y a pas de trou à refermer.</p></div>`,
      entree(app, livre) {
        app.sommet(3, 6);
        hypotheseDes(livre, app, {
          id: 'six-triangles', question: '6 triangles autour d\'un coin. Si on essaie de plier, que se passe-t-il ?',
          rappel: ['Un coin de triangle fait 60°. Un tour complet fait 360°.', 'Pour plier un coin, il faut un trou à refermer.'],
          choix: [{ v: 'coin', t: 'Ça fait un coin pointu, un 6e solide', icone: '🔺' }, { v: 'plat', t: 'Rien : ils restent à plat, sans trou', icone: '⬡' }, { v: 'chevauche', t: 'Ils se chevauchent', icone: '🔀' }],
          pourquoi: [
            { v: 'tour', t: 'J\'additionne les angles et je compare à 360°', juste: true },
            { v: 'plus', t: 'Plus de triangles, plus pointu', retour: 'De 3 à 5 triangles, le coin devient de moins en moins pointu… à 6, il n\'y a plus de trou du tout.' },
          ],
          reponse: 'plat', voile: [app.zoneFiche, app.zoneReglages],
          reveler: () => { app.sommet(3, 6); return app.plier(); },
          expliquer: () => '6 × 60° = 360° : un tour complet, aucun trou à refermer.',
        });
      },
      actions: {
        t6(app) { app.sommet(3, 6); app.plier(); },
        c4(app) { app.sommet(4, 4); app.plier(); },
        h3(app) { app.sommet(6, 3); app.plier(); },
        p4(app) { app.sommet(5, 4); app.plier(); },
      },
    },
    {
      titre: 'Le compte d\'Euler',
      texte: `
        <p>Un dernier secret des solides. Compte les <b>sommets</b> (S), enlève les <b>arêtes</b> (A), ajoute les <b>faces</b> (F) :</p>
        <div class="encadre">Cube : 8 − 12 + 6 = <b>2</b>. Icosaèdre (D20) : 12 − 30 + 20 = <b>2</b>.</div>
        <div data-hypothese="euler"></div>
        <div data-quand="hypothese-euler" class="cache">
        <div class="encadre">Ça fait toujours 2 ! C'est la formule d'<b>Euler</b> : S − A + F = 2. ${source('euler')}</div>
        <p>La fiche sous chaque dé fait le calcul. Essaie tous les dés de ce livre, même les plus bizarres : tu trouveras toujours 2.</p>
        ${apres('euler', 'd20', 'Le D20')} ${apres('euler', 'd30', 'Le D30')} ${apres('euler', 'long', 'Un dé long')}</div>`,
      entree(app, livre) {
        app.galerie('cube');
        hypotheseDes(livre, app, {
          id: 'euler', question: 'Et pour le <b>D30</b>, un dé bien plus compliqué (30 losanges) : combien fera S − A + F ?',
          rappel: ['Deux dés très différents, et deux fois le même résultat : 2.'],
          nombre: { min: -10, max: 40, pas: 1, depart: 30 }, tolerance: 0,
          pourquoi: [
            { v: 'regle', t: 'Si c\'est une règle, ça fera encore 2', juste: true },
            { v: 'faces', t: 'Ça dépend du nombre de faces', retour: 'On pourrait le croire : le D30 a 32 sommets, 60 arêtes et 30 faces… et 32 − 60 + 30 = 2 quand même.' },
          ],
          reponse: 2, voile: [app.zoneFiche],
          reveler: () => app.galerie('d30'),
          expliquer: () => 'Le D30 : 32 − 60 + 30 = 2.',
        });
      },
      actions: {
        d20(app) { app.galerie('icosaedre'); },
        d30(app) { app.galerie('d30'); },
        long(app) { app.galerie('long5'); },
      },
    },

    // ================= Faces pareilles, pas régulières =================
    {
      chapitre: 'Faces pareilles',
      titre: 'Les doubles pyramides',
      texte: `
        <p>Pour qu'un dé soit juste, les faces n'ont pas besoin d'être <b>régulières</b>. Il suffit qu'elles soient <b>toutes pareilles</b> et qu'on puisse tourner le dé pour mettre n'importe quelle face à la place d'une autre. ${source('isoedre')}</p>
        <p>Colle deux pyramides par leur base : c'est une <b>double pyramide</b>. Si la base a <i>n</i> côtés, il y a <i>n</i> triangles en haut et <i>n</i> en bas : <b>2 × <i>n</i> faces</b>, toutes pareilles. ${source('bipyramide2n')}</p>
        <div class="encadre defi">Bouge le curseur <b>n</b> à droite : 6, 8, 10, 12, 14… faces. Tous les nombres <b>pairs</b> à partir de 6 !</div>
        ${montre('octa', 'Une double pyramide célèbre')} ${montre('d14', 'Un D14')}
        <p data-quand="octa" class="cache">C'est l'<b>octaèdre</b>, notre D8 ! C'est la seule double pyramide qui soit un solide de Platon. ${source('octaedreBipyramide')}</p>`,
      entree(app) { app.famille('bipyramide', 4, 1.3); },
      actions: {
        octa(app, livre) { app.famille('bipyramide', 4, 1); livre.signaler('octa'); },
        d14(app) { app.famille('bipyramide', 7, 1.5); },
      },
    },
    {
      titre: 'Le D10, un trapézoèdre',
      texte: `
        <p>Le D10 n'est pas une double pyramide. Ses faces sont des ${mot('cerfs-volants', 'des losanges un peu étirés : deux côtés courts et deux côtés longs')}, et celles du haut sont décalées par rapport à celles du bas. Ce solide s'appelle un <b>trapézoèdre</b>. ${source('d10Courant')}</p>
        ${photo('d10', 'Un vrai D10 (trapézoèdre à 10 faces).')}
        <p>Lui aussi a <b>2 × <i>n</i> faces</b>, toutes pareilles : il est juste. ${source('d10Juste')}</p>
        ${montre('d10', 'Le D10')} ${montre('cube', 'Un trapézoèdre surprise')}
        <p data-quand="cube" class="cache">Avec <i>n</i> = 3 et la bonne hauteur, le trapézoèdre devient… un <b>cube</b> posé sur un coin ! ${source('cubeTrapezoedre')}</p>`,
      entree(app) { app.famille('trapezoedre', 5, 1.15); },
      actions: {
        d10(app) { app.famille('trapezoedre', 5, 1.15); },
        cube(app, livre) { app.famille('trapezoedre', 3, H_CUBE); livre.signaler('cube'); },
      },
    },
    {
      titre: 'Face en haut, ou pas ?',
      texte: `
        <p>Sur un D6, quand une face est posée sur la table, une autre face est bien à plat <b>en haut</b> : on la lit. Ce n'est pas toujours le cas !</p>
        <p>Regarde la ligne « en haut il y a… » de la fiche à droite, en changeant <b>n</b> :</p>
        <ul><li>double pyramide : une face en haut quand le nombre de faces est un multiple de 4 (8, 12, 16…) ${source('bipyramideHaut')} ;</li>
        <li>trapézoèdre : une face en haut pour 6, 10, 14… faces ${source('trapezoedreHaut')}.</li></ul>
        <p>Sinon, il y a une <b>arête</b> ou une <b>pointe</b> en haut. Le dé reste juste, mais il faut lire autrement : la face du dessous, ou un nombre écrit près de l'arête du haut. Le D4 fait comme ça : ses nombres sont écrits le long des arêtes. ${source('d4Lecture')}</p>
        ${montre('b6', 'Double pyramide à 6 faces')} ${montre('b8', 'à 8 faces')} ${montre('t8', 'Trapézoèdre à 8 faces')}`,
      entree(app) { app.famille('bipyramide', 3, 1.3); },
      actions: {
        b6(app) { app.famille('bipyramide', 3, 1.3); },
        b8(app) { app.famille('bipyramide', 4, 1.3); },
        t8(app) { app.famille('trapezoedre', 4, 1.15); },
      },
    },
    {
      titre: 'Juste en théorie, pas en pratique',
      texte: `
        <p>En théorie, on peut faire un dé juste avec <b>n'importe quel nombre pair</b> de faces. Mais tous ne roulent pas bien :</p>
        <ul><li><b>trop plat</b> : il tombe toujours sur une moitié, comme un palet ; un tout petit défaut de fabrication pourrait favoriser des faces ;</li>
        <li><b>trop de faces</b> : elles sont presque à plat les unes à côté des autres, le dé roule longtemps et on a du mal à lire la face du dessus. ${source('rouleMal')}</li></ul>
        ${montre('plat', 'Une double pyramide toute plate')} ${montre('beaucoup', '24 faces')}
        ${photo('d50', 'Un dé à 50 faces : les nombres de la ceinture sont presque sur le même plan.')}
        <p>Bouge le curseur « hauteur » à droite : la fiche te dit si la forme roule bien.</p>`,
      entree(app) { app.famille('bipyramide', 6, 1.3); },
      actions: {
        plat(app) { app.famille('bipyramide', 6, 0.3); },
        beaucoup(app) { app.famille('trapezoedre', 12, 1.15); },
      },
    },
    {
      titre: 'Le D30, et le D2',
      texte: `
        <p>Il existe d'autres dés aux faces toutes pareilles. Le plus connu : le <b>D30</b>, un ${mot('triacontaèdre', 'mot grec : solide à trente faces')} aux <b>30 losanges</b>. ${source('d30')} ${source('d30De', 'Il sert de dé')}</p>
        ${photo('d30', 'Un vrai D30.')}
        <div class="encadre">Un fait surprenant : un dé aux faces toutes pareilles (et qu'on peut échanger en le tournant) a <b>toujours un nombre pair</b> de faces. ${source('isoedrePair')}</div>
        <p>Et le <b>D2</b> ? Ce n'est pas un solide : c'est une <b>pièce de monnaie</b>, avec un 1 et un 2. ${source('d2Piece')}</p>
        ${photo('d2', 'Un « D2 » : une pièce avec un 1 et un 2.')}
        ${montre('d30', 'Le D30')}
        <p>Alors, impossible de faire un dé juste à <b>3, 5 ou 7</b> faces ? Si ! Chapitre suivant…</p>`,
      entree(app) { app.galerie('d30'); },
      actions: { d30(app) { app.galerie('d30'); } },
    },

    // ================= Faces différentes : les dés longs =================
    {
      chapitre: 'Dés longs',
      titre: 'Des faces qui ne comptent pas',
      texte: `
        <p>Nouvelle idée : on n'exige plus que <b>toutes</b> les faces soient pareilles. Seules les faces <b>qui comptent</b> doivent l'être. Les autres, on s'arrange pour que le dé <b>ne puisse pas rester dessus</b>.</p>
        <p>Un crayon bien taillé ne tient pas debout sur sa pointe : il tombe toujours. On dit que la pointe est un ${mot('équilibre instable', 'une position où l\'objet pourrait tenir en théorie, mais le moindre souffle le fait tomber')}.</p>
        <div class="encadre">Un <b>dé long</b> est un ${mot('prisme', 'un solide en forme de crayon : des faces rectangulaires tout autour, et deux bouts')} avec des <b>bouts en pointe</b>. Il ne s'arrête jamais sur un bout. Ses rectangles sont tous pareils : ils ont la même chance. ${source('boutsLongs')} ${source('facesLongs', 'Source')}</div>
        <p>Et ça marche avec <b>n'importe quel nombre</b> de faces, même impair ! ${source('desLongs')}</p>
        ${montre('d5', 'Un D5 long')} ${montre('d7', 'Un D7 long')}
        ${photo('daldos', 'Un dé long ancien, à 4 faces, pour le jeu du daldøs.')}`,
      entree(app) { app.galerie('long5', { groupe: ['long3', 'long5', 'long7'] }); },
      actions: {
        d5(app) { app.galerie('long5', { groupe: ['long3', 'long5', 'long7'] }); },
        d7(app) { app.galerie('long7', { groupe: ['long3', 'long5', 'long7'] }); },
      },
    },
    {
      titre: 'Les dés imprimés à la maison',
      texte: `
        <p>Voici des dés longs <b>imprimés en 3D à la maison</b>, de 3 à 10 faces. Chacun a deux pointes coupées tout au bout. Le petit bout plat est si petit que le dé n'y reste pas : en théorie il pourrait tenir debout dessus, mais il suffit de le pencher de quelques degrés pour qu'il tombe. C'est un équilibre instable, comme le crayon.</p>
        ${photo('des-longs', 'Les dés longs de 3 à 10 faces, imprimés en 3D à la maison (en haut : 3, 4, 5, 6 ; en bas : 7, 8, 9, 10).')}
        <p>À droite, choisis un dé et touche <b>« Lancer le dé long »</b>. Il roule autour de son axe et s'arrête sur une de ses faces rectangulaires.</p>
        ${montre('d4', 'Le D4 long')} ${montre('lancer', 'Lance-le')}
        <p data-quand="lancerLong" class="cache">Il s'est arrêté couché sur un rectangle : jamais sur une pointe !</p>`,
      entree(app) { app.long(4); },
      actions: {
        d4(app) { app.long(4); },
        lancer(app) { app.lancerLong(); },
      },
    },
    {
      titre: 'Pourquoi lire l\'arête du haut ?',
      texte: `
        <p>Pose un dé long <b>pair</b> (4, 6, 8 faces) : la face du dessus est bien à plat, on la lit. À droite, le D4 long.</p>
        <div data-hypothese="arete-haut"></div>
        <div data-quand="hypothese-arete-haut" class="cache">
        <p>Pose un dé long <b>impair</b> (3, 5, 7 faces) : en haut, il n'y a pas de face, mais une <b>arête</b> ! Un polygone à nombre impair de côtés a toujours un coin en face de chaque côté.</p>
        <div class="encadre">C'est pour ça que sur les dés impairs imprimés à la maison, les points sont gravés <b>le long de l'arête du haut</b> : l'arête opposée à chaque face porte le nombre de la face posée sur la table. ${source('areteImpaire', 'Source')}</div>
        ${apres('arete-haut', 'd3', 'Le D3 long')} ${apres('arete-haut', 'd5', 'Le D5 long')} ${apres('arete-haut', 'lancer', 'Lance-le')}
        <p data-quand="lancerLong" class="cache">L'arête orange, tout en haut, porte le résultat.</p></div>`,
      entree(app, livre) {
        app.long(4);
        hypotheseDes(livre, app, {
          id: 'arete-haut', question: 'Un dé long à <b>5 faces</b> est posé sur une de ses faces. En haut, il y a…',
          rappel: ['Vu par le bout, un dé long à 5 faces est un pentagone (5 côtés).', 'Un carré (D4 long) a un côté en face de chaque côté.'],
          choix: [{ v: 'face', t: 'Une face bien à plat' }, { v: 'arete', t: 'Une arête (un bord)' }, { v: 'pointe', t: 'Une pointe' }],
          pourquoi: [
            { v: 'dessin', t: 'Je dessine un pentagone posé sur un côté : en haut, c\'est un coin', juste: true },
            { v: 'comme4', t: 'Comme le D4 long : une face', retour: 'Avec 4 côtés, oui. Avec un nombre impair de côtés, il y a toujours un coin en face d\'un côté.' },
          ],
          reponse: 'arete', voile: [app.zoneFiche, app.zoneReglages],
          reveler: () => app.long(5),
        });
      },
      actions: {
        d3(app) { app.long(3); },
        d5(app) { app.long(5); },
        lancer(app) { app.lancerLong(); },
      },
    },
    {
      titre: 'Vérifier : chaque face 1 fois sur N',
      texte: `
        <p>Un dé long juste à <b>7</b> faces devrait donner chaque résultat ${chance(7)} du temps : c'est ce que calcule le moteur de dés des autres livres (les contours pointillés).</p>
        <div data-hypothese="d7-lancers"></div>
        <div data-quand="hypothese-d7-lancers" class="cache">
        <p>Lance encore beaucoup de fois avec les boutons du graphique : les barres se rapprochent des contours.</p>
        ${apres('d7-lancers', 'd7', 'D7 : 10 000 lancers')} ${apres('d7-lancers', 'd3', 'D3 : 10 000 lancers')}</div>
        <div class="encadre attention">Un dé long trop <b>court</b> pourrait tenir sur un bout. Le D5 ci-dessous est un prisme <b>court</b> : ses bouts (des triangles) comptent aussi. Alors ce n'est plus la symétrie qui le rend juste : il faut régler sa longueur avec soin, par essais. ${source('d5Prisme')} ${source('continuite')}</div>
        ${photo('d5', 'Un D5 en prisme triangulaire court : 2 triangles et 3 rectangles.')}`,
      entree(app, livre) {
        app.long(7);
        hypotheseDes(livre, app, {
          id: 'd7-lancers', question: 'On lance le D7 long <b>10 000 fois</b>. Combien de fois sortira le <b>3</b> ?',
          rappel: ['Un dé long juste : chaque face a la même chance.', 'Le D7 a 7 faces qui comptent.'],
          nombre: { min: 0, max: 10000, pas: 50, depart: 3000, unite: 'fois' }, tolerance: 150,
          pourquoi: [
            { v: 'septieme', t: '10 000 ÷ 7, à peu près', juste: true },
            { v: 'trois', t: '3 sur 7 des lancers', retour: 'Le 3 est une seule face sur 7 : c\'est 1 sur 7, pas 3 sur 7.' },
          ],
          voile: [[app.sim.racine, 'proba-voile-exact'], app.zoneReglages],
          reveler: async (v, { restaure }) => {
            app.long(7);
            if (restaure) return undefined;
            await app.sim.lancer(10000);
            return app.sim.courses()[0].comptes.get(3) || 0;
          },
          expliquer: () => '10 000 ÷ 7 ≈ 1 429 : le hasard tombe tout près.',
        });
      },
      actions: {
        d7(app) { app.long(7); app.sim.remettre(); app.sim.lancer(10000); },
        d3(app) { app.long(3); app.sim.lancer(10000); },
      },
    },

    // ================= À retenir =================
    {
      chapitre: 'À retenir',
      titre: 'À retenir',
      texte: `
        <div class="encadre retiens"><ul>
          <li>Un dé est <b>juste</b> quand <b>toutes ses faces jouent le même rôle</b> : on peut le tourner pour mettre n'importe quelle face à la place d'une autre.</li>
          <li>Faces toutes pareilles <b>et régulières</b> : seulement <b>5 solides</b> (D4, D6, D8, D12, D20), car autour d'un coin les angles doivent faire <b>moins de 360°</b>.</li>
          <li>Faces toutes pareilles mais <b>pas régulières</b> : doubles pyramides, trapézoèdres (le D10), le D30… <b>tous les nombres pairs</b>. Le D2 est une pièce.</li>
          <li>Faces <b>différentes</b> : si les faces qui ne comptent pas sont des pointes où le dé <b>ne peut pas tenir</b>, <b>tous les nombres</b> marchent, même 3, 5 ou 7 : ce sont les <b>dés longs</b>.</li>
          <li>Pour tous ces solides : sommets − arêtes + faces = <b>2</b>.</li>
        </ul></div>
        <p>Pour aller plus loin avec les dés :</p>
        <p class="rangee"><a class="bouton" href="livre.html?l=probabilites/somme-deux-des">🎲 La somme de deux dés</a>
          <a class="bouton" href="livre.html?l=probabilites/classiques">⭐ Le livre des classiques (D4 à D100)</a>
          <a class="bouton" href="livre.html?l=probabilites/attendre-le-6">Combien de lancers pour un 6 ?</a></p>
        <p class="formes-sources">Les faits viennent de Wikipédia (révisions exactes dans <code>rayons/probabilites/formes/donnees/SOURCES.md</code>) ; les liens « source » ouvrent la version lue. Photos : Wikimedia Commons (auteur et licence sous chaque photo).</p>`,
      entree(app) { app.galerie('long7'); },
    },
  ]),
};

// En changeant de page, la vue 3D revient comme au chargement : un dé tourné par un « Montre-moi »,
// un pliage ou un lancer en cours ne débordent pas sur la page suivante (ECRIRE-UN-LIVRE.md).
for (const page of livreFormes.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.remettre) app.remettre(); if (entreePage) entreePage(app, livre); };
}

export default livreFormes;
