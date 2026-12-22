// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « C'est quoi, un atome ? » : tout est fait d'atomes (le grand zoom du grain de sable au noyau),
// le noyau (protons, neutrons) et les électrons, le nombre de protons qui fait l'élément, les ions, les neutrons,
// les couches d'électrons (2, 8, 8…), les électrons du dehors et le jeu « qui se tient la main », puis l'honnêteté du modèle.
// Faits sourcés : rayons/atomes/atome/faits.js (vérifiés par tests/atomes-atome-check.mjs).
import { el, nombre } from '../../../commun/outils.js';
import { adresseFiche } from '../atomes.js';
import { F, src } from '../atome/faits.js';
import * as C from '../atome/calculs.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import * as T from '../atome/etageres.js';
import { placesAppli, immeubleAppli } from '../atome/etageres-applis.js';
import { appli, zoom, combien, photos, visite, balance, frise, constructeur, vallee, hypothese, couchesAppli, sodideAppli, cousinsAppli, mainsJeu, donner, modele, bilan, E } from '../atome/applis.js';

const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const fiche = (z, texte) => `<a href="${adresseFiche(z)}">${texte || E(z).nom}</a>`;
const TABLEAU = 'livre.html?l=atomes/tableau';
const COLONNES = `${TABLEAU}#p4`;
const LEGO = 'gros-livres/atelier-chimie/#atomes';
const MOLECULES = 'gros-livres/atelier-chimie/#molecules';
const MODELES = 'livre.html?l=science/modeles';
const VRAI_UTILE = 'livre.html?l=science/vrai-ou-utile';
const SEMI = 'livre.html?l=robots/semi-conducteurs#p3';
const SEMI_PARTAGE = 'livre.html?l=robots/semi-conducteurs#p4';
const DOPAGE = 'livre.html?l=robots/dopage';
const LED = 'livre.html?l=robots/jonction-pn#p5';
const FORMES = 'gros-livres/atelier-chimie/#formes';
const DEMOCRITE = 'livre.html?l=atomes/materiaux-anciens#p9';
const PM = mot('picomètres', 'Un picomètre, c\'est un milliardième de millimètre. Il en faut 1 000 milliards bout à bout pour faire un mètre.');
const MICRO = mot('micromètres', 'Un micromètre, c\'est un millième de millimètre. Il en faut mille pour faire un millimètre.');
const NANO = mot('nanomètres', 'Un nanomètre, c\'est un millionième de millimètre.');
const CHARGE = mot('charge électrique', 'Une sorte d\'« étiquette » + ou −. Le + et le − s\'attirent ; deux + (ou deux −) se repoussent, comme des aimants.');
const ION = mot('ion', 'Un atome qui a gagné ou perdu des électrons : il n\'est plus neutre, il a une charge + ou −.');
const ISOTOPE = mot('isotopes', 'Des atomes du même élément (même nombre de protons) mais avec un nombre de neutrons différent.');
const ETAGERE = mot('étagères', 'Les « sous-couches » : chaque couche est partagée en étagères s, p, d, f, qui ont 2, 6, 10 et 14 places.');
const ENERGIE = mot('énergie', 'Ici : la « hauteur » d\'une étagère. Plus une étagère est haute, plus il faut d\'énergie à un électron pour y être.');
const COUCHE = mot('couches', 'Un « étage » autour du noyau où les électrons se rangent. Chaque couche n\'a qu\'un nombre limité de places.');
const MOLECULE = mot('molécule', 'Des atomes accrochés ensemble, qui forment un tout. L\'eau, par exemple, c\'est un oxygène et deux hydrogènes.');
const COLLE = mot('force nucléaire', 'La « colle » du noyau : elle attire les protons et les neutrons les uns vers les autres, mais seulement quand ils se touchent presque.');
const RADIOACTIF = mot('radioactif', 'Un noyau radioactif n\'est pas stable : un jour, il se transforme tout seul en un autre noyau. Certains le font en une seconde, d\'autres en des milliards d\'années.');
const MODELE = mot('modèle', 'Une façon simplifiée de se représenter une chose, pour la comprendre et prédire ce qu\'elle va faire. Elle oublie volontairement des détails.');

/** La rangée Na … Ar : combien de pas (électrons à donner ou à prendre) jusqu'à une couche pleine */
export const PAS_LIGNE3 = [11, 12, 13, 14, 15, 16, 17, 18].map((z) => ({ z, pas: C.pasCouchePleine(z) }));
function rangeePas() {
  return `<div class="atm-pas" role="img" aria-label="Na 1, Mg 2, Al 3, Si 4, P 3, S 2, Cl 1, Ar 0 : le nombre de pas jusqu'à une couche pleine">${PAS_LIGNE3.map(({ z, pas }) => `<span class="atm-pas-case pas-${pas}"><b>${E(z).symbole}</b><span>${pas}</span><small>${z < 14 ? 'donne' : z === 14 ? '±' : pas ? 'prend' : 'plein'}</small></span>`).join('')}</div>
    <p class="etiquette atm-pas-legende">↑ 1 pas : réagit très fort · 2-3 pas : moins · 0 : presque rien</p>`;
}

// « Et après ? » : les pages des étagères
const NB_EXCEPTIONS = Object.keys(T.EXCEPTIONS).length;
export const PAGE_ETAGERES = 15; // numéro (à partir de 1) de la page « Et après ? Des étagères dans les couches »
const DEFI_19 = { depart: 18 };
export const PAGE_MILIEU = 20; // numéro (à partir de 1) de la page « Au milieu de la rangée : partager »
/** Les trois façons d'avoir une couche pleine, sur la rangée Na … Ar (frontières floues) */
function rangeeFacons() {
  return `<div class="atm-facons" role="img" aria-label="De gauche à droite : donner, partager, prendre ; les frontières sont floues">${rangeePas()}<div class="atm-facons-bande"></div><div class="atm-facons-mots"><span>← donner</span><span>partager</span><span>prendre →</span></div></div>`;
}

const NB = C.atomesSur(1e-3); // atomes sur 1 mm
const ZOOMS = C.zoomsEntre(C.CHOSES[0].dessin, C.CHOSES[4].dessin); // du grain à l'atome
const TERRAIN = C.noyauSiTerrain();
const SI = C.couches(14);

// défis du constructeur (page « Trois défis »)
export const DEFIS = [
  { id: 'helium', texte: 'Un atome d\'<b>hélium</b> neutre avec 2 neutrons.', ok: (a) => a.p === 2 && a.n === 2 && a.e === 2 },
  { id: 'oxygene', texte: 'Un atome d\'<b>oxygène</b> neutre avec 8 neutrons.', ok: (a) => a.p === 8 && a.n === 8 && a.e === 8 },
  { id: 'chlore', texte: 'Un <b>ion négatif de chlore</b> (−1) avec 18 neutrons.', ok: (a) => a.p === 17 && a.n === 18 && a.e === 18 },
];
function boiteDefis(livre) {
  const faits = new Set(livre.lire('defis', []));
  const boite = el('div', { class: 'encadre defi atm-defis' });
  const dessiner = () => boite.replaceChildren(el('ol', {}, ...DEFIS.map((d) => el('li', { class: faits.has(d.id) ? 'fait' : '', html: `${faits.has(d.id) ? '✔️ ' : ''}${d.texte}` }))));
  boite.verifier = (a) => {
    for (const d of DEFIS) if (d.ok(a) && !faits.has(d.id)) { faits.add(d.id); livre.garder('defis', [...faits]); livre.dire(`Bravo, défi réussi : ${d.texte}`, 'bon'); }
    if (faits.size === DEFIS.length) { livre.reussir('constructeur'); livre.signaler('defis'); }
    dessiner();
  };
  dessiner();
  return boite;
}

export default {
  titre: 'C\'est quoi, un atome ?',
  // Sur téléphone (commun/telephone.js) : la frise et les étagères de l'atome en panneaux, (ailleurs, rien)
  telephonePanneaux: [
    { nom: '🔭 Frise', el: '.atm-corps:has(> .atm-carte-frise) > :not(.atm-carte-frise), .atm-carte-frise > :nth-child(1)' },
    { nom: '📜 Récit', el: '.atm-carte-frise > :is(:nth-child(2), :nth-child(3))' },
    { nom: '🧩 Modèle', el: '.atm-carte-frise > :nth-child(n+4)' },
    { nom: '🏢 Immeuble', el: '.etg-haut-rangee > .etg-immeuble-boite, .etg-vue > .etg-boutons' },
    { nom: 'ℹ️ Fiche', el: '.etg-haut-rangee > .etg-info, .etg-vue > .etg-label-curseur' },
    { nom: '📊 Tableau', el: '.etg-vue > :is(details, .etg-titre-tableau, .etg-tableau)' },
  ],
  sousTitre: 'le noyau, les électrons, et comment les atomes se tiennent la main',
  monter(zone) { return appli(zone); },
  pages: [
    // ------------------------------------------------------------------ Tout petit
    {
      chapitre: 'Tout petit', titre: 'Tout est fait d\'atomes',
      texte: `<p>Ton corps, l'air, l'eau, ce livre, les étoiles : tout est fait de grains minuscules, les <b>atomes</b>. Ce sont les briques de toute la matière ${src('briques')}.</p>
        <p>Le mot vient du grec <i>atomos</i> : « qu'on ne peut pas couper » ${src('atomos')}. Un savant grec, Démocrite, avait eu l'idée il y a très longtemps, sans pouvoir la prouver (lis <a href="${DEMOCRITE}">« Avant les atomes »</a>).</p>
        <p>Mais un atome, c'est petit comment ? Partons d'un grain de sable, et zoomons.</p>
        <button class="montre" data-action="plonger">Montre-moi : zoome jusqu'à l'atome</button>`,
      entree(app, livre) { zoom(app, livre); },
      actions: { plonger(app) { app.zoomAller(-10); } },
    },
    {
      chapitre: 'Tout petit', titre: 'Le grand zoom',
      texte: `<p>À chaque appui sur <b>🔍 Zoomer ×10</b>, la fenêtre devient <b>10 fois plus petite</b> : on voit 10 fois plus en détail.</p>
        <p>Un grain de sable mesure entre 0,0625 et 2 mm ${src('sable')}. Un cheveu, entre 0,017 et 0,18 mm ${src('cheveu')}. Une bactérie, de 0,5 à 5 ${MICRO} ${src('bacterie')}. Le fil d'ADN, environ 2,5 ${NANO} de large ${src('adn')}. Et un atome, environ 100 ${PM} ${src('taille')}.</p>
        <div data-hypothese="zooms"></div>
        <div data-quand="zoom-atome" class="cache encadre retiens">Du grain de sable à l'atome : <b>${ZOOMS} zooms ×10</b>. 1 mm, c'est 10 × 10 × 10 × 10 × 10 × 10 × 10 fois 100 picomètres.</div>`,
      entree(app, livre) {
        zoom(app, livre);
        app.zoomFermer(true);
        placerHypothese(livre, {
          id: 'zooms', question: 'Combien de zooms ×10 pour passer d\'une fenêtre grande comme un grain de sable de 1 mm à une fenêtre grande comme un atome ?',
          rappel: ['1 mm = 1 000 000 000 picomètres (un milliard). Un atome : environ 100 picomètres.', 'Chaque zoom ×10 enlève un zéro à la taille de la fenêtre.'],
          nombre: { min: 1, max: 20, pas: 1, depart: 3, unite: 'zooms' }, tolerance: 0,
          pourquoi: [
            { v: 'zeros', t: 'Je compte les zéros entre 1 mm et 100 picomètres', juste: true },
            { v: 'petit', t: 'Un atome est si petit qu\'il faut énormément de zooms' },
            { v: 'peu', t: 'Quelques zooms suffisent, ×10 c\'est beaucoup' },
          ],
          reponse: ZOOMS,
          reveler: () => new Promise((ok) => { app.zoomFermer(false); app.zoomAller(-3); setTimeout(() => { app.zoomAller(-10); ok(); }, 900); }),
          comparer: (pari, vrai, { defaut }) => `${defaut} 1 mm ÷ 100 picomètres = 10 000 000 : sept zéros, donc ${vrai} zooms ×10. Regarde la fenêtre rétrécir.`,
        });
      },
      actions: {
        pari(app) { app.zoomAller(-3); setTimeout(() => app.zoomAller(-10), 900); },
      },
      quand: { zoom(d, livre) { if (d.k <= -10) { livre.signaler('zoom-atome'); livre.reussir('zoom'); } } },
    },
    {
      chapitre: 'Tout petit', titre: 'Combien d\'atomes côte à côte ?',
      texte: `<div data-hypothese="cheveu"></div>
        <div data-quand="hypothese-cheveu" class="cache"><p>Un cheveu fait environ <b>un million</b> d'atomes de carbone de large ${src('cheveuAtomes')} !</p>
        <p>On peut le calculer : on <b>divise</b> la largeur par la taille d'un atome (100 picomètres). Un cheveu d'environ 0,1 mm : 0,1 mm ÷ 100 picomètres = <b>un million</b> d'atomes. Un grain de sable de 1 mm est 10 fois plus large : on y aligne ${nombre(NB)} atomes, <b>dix millions</b>.</p>
        <p>Touche les objets de l'appli pour faire le calcul.</p></div>`,
      entree(app, livre) {
        combien(app, livre);
        placerHypothese(livre, {
          id: 'cheveu', question: 'Un cheveu fait combien d\'atomes de large ?',
          rappel: ['Un cheveu : environ 0,1 mm de large.', 'Un atome : environ 100 picomètres. 1 mm = un milliard de picomètres.'],
          nombre: { min: 10, max: 1e12, echelle: 'log', depart: 1000, unite: 'atomes', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }] },
          pourquoi: [
            { v: 'diviser', t: 'On divise la largeur du cheveu par la taille d\'un atome', juste: true },
            { v: 'fin', t: 'Un cheveu est très fin : pas beaucoup d\'atomes' },
            { v: 'enorme', t: 'Les atomes sont si petits qu\'il en faut des milliards' },
          ],
          reponse: 1e6,
          reveler: () => livre.signaler('cheveu'),
        });
      },
    },
    {
      chapitre: 'Tout petit', titre: 'Peut-on voir un atome ?',
      texte: `<p>Pas avec un microscope ordinaire : un atome est des milliers de fois plus petit que les vagues de la lumière (400 à 700 ${NANO}) ${src('microscope')}. La lumière « passe à côté » sans le montrer.</p>
        <p>Mais un microscope spécial, le <b>microscope à effet tunnel</b>, promène une pointe très fine au ras d'une surface et « sent » les atomes un par un ${src('stm')}. Avec lui, on peut faire des images d'atomes : regarde la 3<sup>e</sup> photo.</p>
        <p>Touche une photo pour l'agrandir.</p>`,
      entree(app) { photos(app); },
    },
    // ------------------------------------------------------------------ Dedans
    {
      chapitre: 'Dedans', titre: 'Un noyau et des électrons',
      texte: `<p>Un atome n'est pas une bille pleine. Au centre, il y a un <b>noyau</b>, fait de <b>protons</b> et (presque toujours) de <b>neutrons</b>. Autour, un essaim d'<b>électrons</b> ${src('noyauElectrons')}.</p>
        <p>Les protons ont une ${CHARGE} <b>+</b>, les neutrons n'en ont pas : le noyau est donc + ${src('charges')}. Les électrons sont <b>−</b> : le + et le − s'attirent, c'est ce qui garde les électrons autour du noyau ${src('attire')}.</p>
        <p>Touche les billes du dessin : trouve un proton, un neutron et un électron.</p>
        <div data-quand="particules" class="cache encadre retiens">Proton : <b>+</b>, dans le noyau. Neutron : <b>pas de charge</b>, dans le noyau. Électron : <b>−</b>, autour.</div>`,
      entree(app, livre) { visite(app, livre); },
    },
    {
      chapitre: 'Dedans', titre: 'Un noyau minuscule… et lourd',
      texte: `<p>Le noyau est <b>entre ${nombre(F.noyauPetit.v[0])} et ${nombre(F.noyauPetit.v[1])} fois plus petit</b> que l'atome ${src('noyauPetit')}.</p>
        <p>Imagine un atome grand comme un terrain de foot (${C.TERRAIN} m) : son noyau mesurerait entre ${nombre(TERRAIN.min, 1)} et ${nombre(TERRAIN.max, 1)} mm, à peu près un gros grain de sable au milieu du terrain. Tout le reste : les électrons, et beaucoup de vide !</p>
        <p>Pourtant, plus de 99,94 % de la masse de l'atome est dans le noyau ${src('masseNoyau')}.</p>
        <div data-hypothese="balance"></div>
        <div data-quand="hypothese-balance" class="cache"><p>Réponse : un proton pèse environ <b>${nombre(F.masseProton.v)} fois</b> plus qu'un électron ${src('masseProton')}.</p>
        <p><b>Défi</b> : mets juste assez d'électrons sur la balance pour équilibrer un seul proton.</p></div>
        <button class="montre" data-action="presque">Montre-moi : presque</button>
        <div data-quand="balance" class="cache encadre retiens">${nombre(F.masseProton.v)} électrons pour un seul proton ! Les électrons sont très légers : presque tout le poids est dans le noyau.</div>`,
      entree(app, livre) {
        balance(app, livre);
        placerHypothese(livre, {
          id: 'balance', question: 'Combien d\'électrons faut-il pour peser autant qu\'un seul proton ?',
          rappel: 'Plus de 99,94 % de la masse de l\'atome est dans le noyau, et les électrons sont autour.',
          nombre: { min: 1, max: 1e7, echelle: 'log', depart: 100, unite: 'électrons', reperes: [{ v: 10, t: '10' }, { v: 100, t: '100' }, { v: 2000, t: '2 000' }, { v: 1e6, t: 'un million' }] },
          pourquoi: [
            { v: 'noyau', t: 'Presque toute la masse est dans le noyau : un électron pèse très peu', juste: true },
            { v: 'pareil', t: 'Un électron et un proton, ce sont deux billes de même taille' },
          ],
          reponse: F.masseProton.v,
          reveler: () => livre.signaler('pari-balance'),
        });
      },
      actions: {
        presque(app, livre) { app.balanceRegler(1800); livre.dire('1 800 électrons : presque ! Il en manque encore quelques-uns.', 'attention'); } },
    },
    {
      chapitre: 'Dedans', titre: 'Qui a trouvé quoi ?',
      texte: `<p>Il a fallu des expériences très astucieuses pour découvrir ce qu'il y a dans un atome qu'on ne voit pas.</p>
        <ul><li>${F.thomson1897.v} : l'<b>électron</b> ${src('thomson1897')}.</li>
        <li>${F.rutherford1911.v[0]} : le <b>noyau</b> ${src('rutherford1911')}.</li>
        <li>${F.proton1920.v} : le mot <b>proton</b> ${src('proton1920')}.</li>
        <li>${F.chadwick1932.v} : le <b>neutron</b> ${src('chadwick1932')}.</li></ul>
        <p>Touche chaque point de la frise : l'appli raconte <b>comment</b> la découverte a été faite, et <b>ce qu'elle a changé</b> dans le dessin de l'atome, avec la photo du savant.</p>
        <p>Pour essayer toi-même : lis les pages <a href="${MODELES}#p10">Thomson</a> et <a href="${MODELES}#p11">Rutherford</a> de « Tous les modèles sont faux… ».</p>`,
      entree(app, livre) { frise(app, livre); },
    },
    // ------------------------------------------------------------------ Construire
    {
      chapitre: 'Construire', titre: 'Le nombre de protons décide de tout',
      texte: `<p>C'est le <b>nombre de protons</b> qui dit de quel élément il s'agit ${src('numeroAtomique')}. Tout atome à 11 protons est du <b>sodium</b>, tout atome à 29 protons est du <b>cuivre</b> ${src('sodiumCuivre')}.</p>
        <p>C'est aussi le numéro de sa case dans <a href="${TABLEAU}#p2">le tableau des éléments</a>.</p>
        <p>Ajoute et enlève des protons avec les boutons + et −. L'appli te dit quel élément tu as fabriqué (jusqu'à 20 protons).</p>
        <button class="montre" data-action="sodium">Montre-moi le sodium</button>
        <p data-quand="carbone" class="cache encadre retiens">6 protons : du carbone, toujours, quel que soit le reste. Voir ${fiche(6, 'la fiche du carbone')}.</p>
        <p class="etiquette">Défi : fabrique du <b>carbone</b>.</p>`,
      entree(app, livre) { constructeur(app, livre); },
      actions: { sodium(app) { app.regler(11, 12, 11); } },
      quand: { atome(a, livre) { if (a.p === 6) livre.signaler('carbone'); } },
    },
    {
      chapitre: 'Construire', titre: 'Neutre ou ion ?',
      texte: `<p>Quand il y a <b>autant d'électrons que de protons</b>, les + et les − s'annulent : l'atome est <b>neutre</b> ${src('neutre')}. C'est le cas d'habitude.</p>
        <p>Un atome qui a une charge s'appelle un ${ION} ${src('ion')}. Plus d'électrons que de protons : <b>ion négatif</b> ${src('ionNegatif')}. Moins d'électrons : <b>ion positif</b> ${src('ionPositif')}. Le mot a été inventé par Michael Faraday en ${F.faraday.v} ${src('faraday')}.</p>
        <p><b>Défi</b> : fabrique un <b>ion positif de sodium</b> (+1).</p>
        <button class="montre" data-action="neutre">Montre-moi un sodium neutre</button>
        <div data-quand="ion" class="cache encadre retiens">11 protons, 10 électrons : il manque un électron, l'atome a une charge <b>+1</b>. C'est toujours du sodium !</div>`,
      entree(app, livre) { constructeur(app, livre, { titre: 'Neutre ou ion ?' }); },
      actions: { neutre(app) { app.regler(11, 12, 11); } },
      quand: { atome(a, livre) { if (a.p === 11 && a.e === 10) { livre.reussir('ion'); livre.signaler('ion'); } } },
    },
    {
      chapitre: 'Construire', titre: 'Combien de neutrons ?',
      texte: `<p>Y a-t-il une règle pour le nombre de neutrons ? Oui, à peu près ! Regarde les noyaux <b>stables</b>, ceux qui ne se défont jamais ${src('radioactif')}.</p>
        <ul><li><b>Petits atomes</b> : à peu près <b>autant de neutrons que de protons</b> ${src('egaux')}. Hélium 2 + 2 ${src('noyauHelium')}, carbone 6 + 6 ${src('noyauCarbone')}, oxygène 8 + 8 ${src('noyauOxygene')}, calcium 20 + 20 ${src('noyauCalcium')}. Jusqu'au calcium, beaucoup d'éléments ont un noyau stable comme ça ${src('jusquauCalcium')}.</li>
        <li><b>Gros atomes</b> : plus il y a de protons, plus il faut de neutrons <b>en plus</b> ${src('plusDeNeutrons')}. Fer : 26 protons, 30 neutrons ${src('noyauFer')}. Or : 79 et 118 ${src('noyauOr')}. Plomb : 82 et 126 ${src('noyauPlomb')}. Uranium : 92 et 146 ${src('noyauUranium')}. Pour les plus gros, c'est <b>environ 1,5 fois</b> plus de neutrons que de protons ${src('uraniumRatio')}.</li>
        <li><b>L'exception</b> : l'hydrogène ordinaire n'a <b>aucun neutron</b>, juste un proton ${src('hydrogeneSansNeutron')}.</li></ul>
        <p><b>Pourquoi ?</b> Les protons ont tous une charge + : ils se <b>repoussent</b> ${src('repoussent')}. Mais une « colle » très forte, la ${COLLE}, attache les protons et les neutrons quand ils se touchent presque ; de tout près, elle gagne contre la poussée ${src('colle')} ${src('colleTous')}. Les neutrons apportent de la colle <b>sans pousser</b>, puisqu'ils n'ont pas de charge. Plus il y a de protons qui se repoussent, plus il faut de neutrons pour tenir le noyau.</p>
        <p>Avec trop peu ou trop de neutrons, le noyau n'est pas stable : il finit par se transformer tout seul, on dit qu'il est ${RADIOACTIF} ${src('radioactif')}. Le carbone 14 est radioactif, le carbone 12 et le carbone 13 sont stables ${src('carbone14')}.</p>
        <p class="rangee"><button class="montre" data-action="noyau" data-z="6">Montre-moi le carbone</button> <button class="montre" data-action="noyau" data-z="26">Montre-moi le fer</button> <button class="montre" data-action="noyau" data-z="82">Montre-moi le plomb</button></p>`,
      entree(app, livre) { vallee(app, livre); },
      actions: { noyau(app, livre, d) { app.valleeMontrer(Number(d.z)); } },
    },
    {
      chapitre: 'Construire', titre: 'Ton hypothèse : combien de neutrons ?',
      texte: `<p>Un élément est tiré au sort. <b>Avant</b> de regarder la réponse, fais une <b>hypothèse</b>, comme un scientifique : avec les règles de la page d'avant, combien de neutrons a son noyau ?</p>
        <ol><li>Choisis la règle que tu utilises.</li><li>Écris ton nombre (tu peux calculer sur un papier).</li><li>Touche <b>🔎 Je vérifie</b> : une seule réponse par élément. Ensuite, on regarde ce que fait la nature.</li></ol>
        <p>Se tromper n'est pas grave : une hypothèse sert à être <b>vérifiée</b>. Si elle rate, on apprend quelle règle marche le mieux, et où.</p>
        <div data-quand="hypotheses" class="cache encadre retiens">Trois hypothèses vérifiées ! Petits atomes : autant de neutrons que de protons. Gros atomes : de plus en plus, jusqu'à environ 1,5 fois.</div>`,
      entree(app, livre) { hypothese(app, livre); },
    },
    {
      chapitre: 'Construire', titre: 'Les neutrons : même élément, autre poids',
      texte: `<p>Change le nombre de <b>neutrons</b> : l'élément ne change pas ! Ce sont des ${ISOTOPE} : même nombre de protons, mais pas le même nombre de neutrons ${src('isotopes')}.</p>
        <p>Par exemple, il existe du carbone 12, du carbone 13 et du carbone 14 ${src('carbones')} : 6 protons, avec 6, 7 ou 8 neutrons.</p>
        <p class="rangee"><button class="montre" data-action="carbone" data-n="6">Carbone 12</button> <button class="montre" data-action="carbone" data-n="7">Carbone 13</button> <button class="montre" data-action="carbone" data-n="8">Carbone 14</button></p>
        <p>Sous le dessin, l'appli te dit si ton noyau est <b>comme dans la nature</b> (stable), ou s'il a <b>un peu</b> ou <b>bien trop</b> (ou trop peu) de neutrons. Pour aller plus loin, essaie le <a href="${LEGO}">Lego d'atomes</a> de l'Atelier de chimie.</p>`,
      entree(app, livre) { constructeur(app, livre, { titre: 'Les neutrons' }); },
      actions: { carbone(app, livre, d) { app.regler(6, Number(d.n), 6); livre.dire(`Carbone ${6 + Number(d.n)} : 6 protons + ${d.n} neutrons = ${6 + Number(d.n)} billes dans le noyau.`, 'bon'); } },
    },
    {
      chapitre: 'Construire', titre: 'Trois défis',
      texte: `<p>À toi de construire ! Les défis sont dans l'appli, sous les boutons.</p>
        <p>Rappel : les <b>protons</b> choisissent l'élément, les <b>électrons</b> disent s'il est neutre ou ion, les <b>neutrons</b> changent seulement le poids.</p>
        <p>Pour trouver un élément, regarde son numéro dans <a href="${TABLEAU}">le tableau</a> : hélium 2, oxygène 8, chlore 17.</p>
        <div data-quand="defis" class="cache encadre retiens">Trois défis réussis : tu sais lire un atome comme un chimiste !</div>`,
      entree(app, livre) { const b = boiteDefis(livre); constructeur(app, livre, { titre: 'Trois défis', defi: b }); app.boiteDefis = b; },
      quand: { atome(a, livre, app) { app.boiteDefis?.verifier(a); } },
    },
    // ------------------------------------------------------------------ Les couches
    {
      chapitre: 'Les couches', titre: 'Les électrons se rangent en couches',
      texte: `<p>En ${F.bohr1913.v}, Niels Bohr propose que les électrons se rangent en ${COUCHE} autour du noyau ${src('bohr1913')}.</p>
        <p>La 1<sup>re</sup> couche n'a que <b>2</b> places, la 2<sup>e</sup> en a <b>8</b> ${src('couches')}. Dans ce livre, la 3<sup>e</sup> en prend 8 aussi, puis on passe à la 4<sup>e</sup> : c'est vrai jusqu'au calcium (n° 20) ${src('couchesTard')}. <a data-page="${PAGE_ETAGERES}" class="etg-lien-apres">Et après ? →</a></p>
        <button class="montre" data-action="remplir">Montre-moi le sodium, électron par électron</button>
        <div data-quand="rempli" class="cache"><p>Sodium : 2 + 8 + 1. Le 11<sup>e</sup> électron n'a plus de place dans les deux premières couches : il commence la 3<sup>e</sup>.</p></div>`,
      entree(app, livre) { couchesAppli(app, livre); },
      actions: { remplir(app) { app.choisirZ(11); app.animer(); } },
    },
    {
      chapitre: 'Les couches', titre: 'Et après ? Des étagères dans les couches',
      texte: `<p>Dans une couche, les électrons ne sont pas en vrac : ils se rangent sur des ${ETAGERE}. Il y en a quatre sortes, appelées <b>s</b>, <b>p</b>, <b>d</b> et <b>f</b> ${src('lettresSpdf')}.</p>
        <p>Une étagère <b>s</b> a <b>2</b> places, une <b>p</b> en a <b>6</b>, une <b>d</b> en a <b>10</b> ${src('etageresPlaces')}.</p>
        <p>La couche 1 n'a qu'une étagère : 1s. La couche 2 en a deux : 2s et 2p. La couche 3 en a trois : 3s, 3p et 3d. Chaque couche a <b>une étagère de plus</b> que celle d'avant. Regarde-les dans l'appli.</p>
        <div data-hypothese="couche4"></div>
        <div data-quand="hypothese-couche4" class="cache">
        <p>La 4<sup>e</sup> couche a une étagère <b>f</b> de 14 places ${src('etageresPlaces')} : 2 + 6 + 10 + 14 = <b>32</b> places.</p>
        <div class="encadre retiens">Regarde : 2 = 2 × 1 × 1, 8 = 2 × 2 × 2, 18 = 2 × 3 × 3, 32 = 2 × 4 × 4. La couche numéro n a <b>2 × n × n</b> places ${src('deuxNCarre')}.</div>
        <p>Mais alors, pourquoi la 3<sup>e</sup> couche semblait-elle n'en prendre que 8 ? <a data-page="${PAGE_ETAGERES + 1}">Page suivante →</a></p></div>`,
      entree(app, livre) {
        placesAppli(app, livre);
        placerHypothese(livre, {
          id: 'couche4', question: 'Combien de places dans la 4<sup>e</sup> couche ?',
          rappel: ['Couche 1 : 2 places. Couche 2 : 8 places. Couche 3 : 18 places.', 'Étagères : s 2 places, p 6, d 10. La couche 4 en a une de plus, la f.'],
          nombre: { min: 8, max: 60, pas: 1, depart: 26, unite: 'places' }, tolerance: 0,
          pourquoi: [
            { v: 'regle', t: 'Je cherche une règle qui donne 2, 8, 18 avec le numéro de la couche', juste: true },
            { v: 'etagere', t: 'Chaque nouvelle étagère a 4 places de plus (2, 6, 10…) : j\'ajoute la suivante', retour: 'Bien vu : 2, 6, 10, 14… chaque étagère a 4 places de plus, ça marche ! Et il y a une règle encore plus courte : 2 × n × n (regarde l\'encadré).' },
            { v: 'huit', t: 'Chaque couche a 8 places de plus que la précédente', retour: 'De 2 à 8, il y a 6 de plus ; de 8 à 18, il y a 10 de plus : l\'écart grandit à chaque couche, parce que chaque couche ajoute une étagère plus grande.' },
          ],
          reponse: T.placesCouche(4),
          reveler: () => app.reveler(),
        });
      },
    },
    {
      chapitre: 'Les couches', titre: 'Quelle étagère d\'abord ?',
      texte: `<p>Imagine un <b>immeuble</b> où chaque étagère est à une certaine <b>hauteur</b> (les savants disent : une ${ENERGIE}). Un électron se pose toujours sur l'étagère <b>la plus basse</b> qui a encore de la place ${src('plusBasse')}.</p>
        <p>L'argon (18 électrons) a rempli 1s, 2s, 2p, 3s et 3p. Il reste de la place sur 3d (couche 3) et sur 4s (couche 4). Où va le 19<sup>e</sup>, celui du potassium ?</p>
        <div data-hypothese="etagere19"></div>
        <div data-quand="hypothese-etagere19" class="cache">
        <p>Le 19<sup>e</sup> va sur <b>4s</b> ! Pour le potassium et le calcium, l'étagère 4s est <b>plus basse</b> que 3d ${src('calcium4s')}. Elle se remplit donc d'abord : potassium (19), calcium (20) ${src('quatreAvant')}. Ensuite seulement, on revient remplir 3d, du scandium (21) au zinc (30) ${src('couchesTard')}.</p>
        <p>Voilà pourquoi la 3<sup>e</sup> couche semblait n'avoir que 8 places : ses 10 autres places attendent leur tour !</p>
        <p><b>L'ordre complet</b> s'appelle la <b>règle de Klechkowski</b> (ou de Madelung) ${src('nomsRegle')} : ${T.ORDRE.join(', ')} ${src('ordreKlechkowski')}. Pour la retrouver sans l'apprendre par cœur, on lit un dessin en diagonales ${src('diagonales')}.</p>
        <p class="rangee"><button class="montre" data-action="diagonales">Montre-moi les diagonales</button></p>
        <p><b>Honnêtement, il y a des exceptions</b> : ${NB_EXCEPTIONS} éléments sur 118 ${src('regleMarche')}. Un électron (parfois deux) « saute » sur une étagère voisine, qui devient alors pleine ou à moitié pleine ${src('moitiePleine')}. Le plus léger est le chrome (24) ${src('chromeException')} ; le cuivre (29) aussi ${src('cuivreException')}. Ils sont marqués ⚠️ dans l'appli.</p>
        <p class="rangee"><button class="montre" data-action="voir" data-z="24">Montre-moi le chrome</button> <button class="montre" data-action="voir" data-z="29">Montre-moi le cuivre</button></p>
        <p>Regarde le tableau de l'appli : ses couleurs s, p, d, f forment des rectangles ${src('blocsRectangles')} de 2, 6, 10 et 14 colonnes. Voilà d'où vient <a href="${TABLEAU}#p5">la drôle de forme du tableau</a> ! Seul l'hélium est rangé à part ${src('heliumBloc')}.</p>
        <p class="etiquette">Au-delà de l'élément 108, personne n'a pu mesurer : ce sont des prévisions ${src('predits')}. Et cette règle est un modèle : elle marche très bien, mais pas toujours.</p></div>`,
      entree(app, livre) {
        immeubleAppli(app, livre, { defi: DEFI_19 });
        placerHypothese(livre, {
          id: 'etagere19', question: 'Le 19<sup>e</sup> électron (le potassium) : sur quelle étagère se pose-t-il ?',
          rappel: ['Un électron se pose sur l\'étagère la plus basse qui a encore de la place.', 'Après l\'argon, il reste de la place sur 3d (couche 3) et sur 4s (couche 4). Regarde leur hauteur dans l\'immeuble de l\'appli.'],
          choix: [{ v: '3d', t: 'Sur 3d, pour finir la couche 3', icone: '3️⃣' }, { v: '4s', t: 'Sur 4s, en commençant la couche 4', icone: '4️⃣' }],
          pourquoi: [
            { v: 'bas', t: 'Dans l\'immeuble, 4s est plus bas que 3d', juste: true },
            { v: 'couche', t: 'On finit une couche avant de commencer la suivante', retour: 'C\'est ce qu\'on croirait, et c\'est vrai jusqu\'à l\'argon ! Mais l\'ordre suit la <b>hauteur</b> des étagères, pas le numéro de la couche.' },
          ],
          reponse: T.etagereDuNieme(19), motResultat: 'Ce que dit l\'immeuble',
          reveler: (pari, { restaure }) => app.etageresDeverrouiller(!restaure),
        });
      },
      actions: {
        diagonales(app) { app.etageresVue('diagonales'); },
        voir(app, livre, d) { app.etageresChoisir(Number(d.z)); },
      },
    },
    {
      chapitre: 'Les couches', titre: 'Les électrons du dehors',
      texte: `<p>Les électrons les plus importants sont ceux de la <b>dernière couche</b>, celle du dehors : ce sont eux qui servent à s'accrocher aux autres atomes ${src('dehors')}. Ils sont en <span class="atm-jaune">jaune</span> sur le dessin.</p>
        <p>Regarde le petit tableau : dans une même colonne, tous ont <b>le même nombre d'électrons dehors</b>. Voilà pourquoi les éléments d'<a href="${COLONNES}">une colonne du tableau</a> se ressemblent !</p>
        <p><b>Défi</b> : trouve les 4 éléments qui n'ont qu'<b>un seul</b> électron dehors.</p>
        <div data-quand="un-dehors" class="cache encadre retiens"><p>Hydrogène, lithium, sodium, potassium : la 1<sup>re</sup> colonne, <b>un seul</b> électron dehors. L'hydrogène y est rangé pour cet électron unique, mais ce n'est pas un métal comme les autres ${src('hydrogenePasAlcalin')}.</p>
        <p>Le lithium, le sodium et le potassium sont des métaux qui réagissent très fort ${src('alcalinsReactifs')} : leur seul électron du dehors part <b>très facilement</b>, et dessous il reste une couche pleine, comme un gaz noble ${src('alcalinsGazNoble')}.</p>
        <p>En descendant une colonne, l'électron du dehors est <b>plus loin du noyau</b> : il part encore plus facilement ${src('ieColonne')}. Le potassium réagit plus fort que le sodium ${src('sodiumPotassium')}.</p>
        <p>Et avec 2 électrons dehors, est-ce 2 fois plus fort ? À toi de le prévoir, page suivante !</p></div>`,
      entree(app, livre) { couchesAppli(app, livre, { mode: 'dehors' }); },
    },
    {
      chapitre: 'Les couches', titre: 'Une couche pleine : tranquille',
      texte: `<p>Les atomes « aiment » avoir une couche du dehors <b>pleine</b> : <b>8</b> électrons ${src('octet')}, ou <b>2</b> pour ceux qui n'ont qu'une couche, comme l'hélium ${src('duet')}.</p>
        <p>L'hélium, le néon et l'argon ont déjà leur couche pleine. Ce sont les <b>gaz nobles</b> : ils ne réagissent presque avec rien ${src('gazNobles')}.</p>
        <p class="rangee"><button class="montre" data-action="voir" data-z="2">Hélium</button> <button class="montre" data-action="voir" data-z="10">Néon</button> <button class="montre" data-action="voir" data-z="18">Argon</button></p>
        <p>Et les autres ? Une expérience que font les chimistes : poser un petit morceau de métal dans de l'eau froide. Fais d'abord ton hypothèse.</p>
        <div data-hypothese="eau"></div>
        <div data-quand="hypothese-eau" class="cache">
        <p>Ce qu'on observe : le <b>sodium</b> réagit vivement avec l'eau ${src('sodiumEau')} ${src('alcalinsEau')}. Sur le <b>magnésium</b>, de petites bulles se forment lentement ${src('magnesiumEau')} : c'est bien plus calme ${src('magnesiumMoins')}. L'<b>aluminium</b> (3 électrons à donner ${src('aluminiumTrois')}) semble ne rien faire : une couche très fine, la rouille de l'aluminium, le protège en plus de l'eau ${src('aluminiumOxyde')}.</p>
        <p class="etiquette">⚠️ Ce sont des expériences de laboratoire, avec des lunettes et un adulte du métier : ne jamais les essayer à la maison.</p>
        <p><b>Pourquoi pas « 2 électrons, 2 fois plus fort » ?</b> Le noyau tire sur les électrons du dehors, mais les couches pleines de dessous lui font <b>écran</b> : leurs électrons repoussent ceux du dehors ${src('ecran')}. Disons que chacun de leurs − <b>cache</b> un + du noyau ; ce qui reste, c'est la charge <b>visible</b> ${src('chargeVisible')}.</p>
        <ul><li><b>Sodium</b> : 11 + dans le noyau, un écran de 10 électrons. Il reste environ <b>+1</b> visible pour tenir son électron du dehors : il est mal tenu, il part facilement ${src('ecranFacile')}.</li>
        <li><b>Magnésium</b> : 12 +, le même écran de 10. Il reste environ <b>+2</b> : chacun de ses électrons du dehors est tenu à peu près deux fois plus fort ${src('plusDeProtons')}… et il faut en arracher <b>deux</b>.</li>
        <li><b>Aluminium</b> : il reste environ <b>+3</b>.</li></ul>
        <p>Ce n'est donc pas « plus j'en ai, plus je pousse fort », mais « plus j'en ai, plus le noyau <b>tire fort sur chacun</b> » ${src('chargeLigne')}. Regarde le dessin et les mesures dans l'appli ${src('ieNa', 'valeurs')} : arracher le 1<sup>er</sup> électron demande 496 au sodium, 738 au magnésium. L'aluminium, 578, un peu moins que le magnésium : son 3<sup>e</sup> électron est sur une étagère plus haute, la p (lis <a data-page="${PAGE_ETAGERES}">« Et après ? »</a>). (Et une fois le 1<sup>er</sup> parti, le 2<sup>e</sup> est encore plus dur ${src('ieSuivante')}.)</p>
        <div class="encadre retiens"><p>Ce qui compte, ce n'est pas d'avoir beaucoup ou peu d'électrons : c'est d'être <b>à un pas d'une couche pleine</b>.</p>
        <p>Sous chaque atome de la 3<sup>e</sup> ligne : combien d'électrons il doit <b>donner</b> ou <b>prendre</b> pour avoir une couche pleine.</p>
        ${rangeePas()}
        <p>Aux <b>deux bords</b>, un seul pas : le sodium donne son électron ${src('alcalinsGazNoble')}, le chlore en attrape un ${src('halogenesUn')}. Ils réagissent très fort ; le fluor, au-dessus du chlore, est même l'élément qui réagit le plus de tous ${src('fluorPlus')}. À 2 ou 3 pas, c'est moins fort. À 0 pas, l'argon est déjà plein : il ne réagit presque pas ${src('gazNobles')}.</p>
        <p>Et au milieu, le silicium, à 4 pas des deux côtés ? <a data-page="${PAGE_MILIEU}">Au milieu : partager →</a></p></div>
        <p class="etiquette">C'est un modèle simplifié : on fait comme si l'écran était parfait (un − cache exactement un +), et d'autres choses comptent aussi (la taille de l'atome, la couche qui protège l'aluminium…). Faux dans les détails, mais utile : lis <a href="${VRAI_UTILE}">« Vrai ou utile ? »</a>.</p></div>
        <p>Les autres doivent se débrouiller pour <b>compléter</b> leur couche… en se tenant la main !</p>`,
      entree(app, livre) {
        couchesAppli(app, livre);
        placerHypothese(livre, {
          id: 'eau', question: 'Le magnésium a <b>2</b> électrons à donner, le sodium <b>1</b>. Qui réagit le plus fort avec l\'eau froide ?',
          rappel: ['Sodium : 1 électron dehors. Magnésium : 2 (touche-les dans le petit tableau).', 'Pour avoir une couche pleine, un métal donne ses électrons du dehors.'],
          choix: [
            { v: 'magnesium', t: 'Le magnésium : 2 électrons à donner, donc 2 fois plus fort', icone: '2️⃣' },
            { v: 'pareil', t: 'Pareil : chacun donne ses électrons', icone: '🟰' },
            { v: 'sodium', t: 'Le sodium : un seul électron à donner', icone: '1️⃣' },
          ],
          pourquoiLibre: true,
          reponse: 'sodium', motResultat: 'Ce qu\'on observe',
          comparer: (pari, vrai, { defaut }) => (pari === 'magnesium' ? `${defaut} « 2 électrons, 2 fois plus fort » : c'est ce que pense presque tout le monde au début ! Le dessin de l'appli montre pourquoi c'est l'inverse.` : `${defaut} Le dessin de l'appli montre pourquoi.`),
          reveler: () => { app.choisirZ(11); app.montrerEcranEau(); },
        });
      },
      actions: { voir(app, livre, d) { app.choisirZ(Number(d.z)); } },
    },
    {
      chapitre: 'Les couches', titre: 'Et si on ajoutait un électron au sodium ?',
      texte: `<p>Un bon modèle sert à <b>prévoir</b> des choses qu'on n'a jamais vues. Essayons avec le modèle de l'écran : un atome de sodium (11 protons) avec <b>12</b> électrons au lieu de 11.</p>
        <div data-hypothese="sodide"></div>
        <div data-quand="hypothese-sodide" class="cache">
        <p>Il existe ! On l'appelle le <b>sodide</b>, Na<sup>−</sup> ${src('sodideNom')} ${src('sodide')}. Ses 2 électrons du dehors se partagent environ +1 visible, et ils se repoussent : ils sont <b>très mal tenus</b>. Arracher l'un d'eux coûte environ 53, contre 496 pour le seul électron du sodium ordinaire ${src('eaNa', 'valeurs')} : à peu près <b>10 fois moins</b>. Il donne ses électrons très, très facilement ${src('alcalidesFaciles')}.</p>
        <p>Les chimistes l'ont obtenu pour la première fois dans les années 1970 ${src('alcalides1970')} : en 1974, James Dye et son équipe en ont fait un cristal ${src('dyeAuteurs', 'article')} ${src('dye1974', '1974')}. Le truc : enfermer un autre sodium dans une molécule en forme de cage, pour que le sodide ne lui rende pas son électron ${src('sodideCage')}. Ces composés sont fragiles ${src('alcalidesFragiles')} : on ne les trouve que dans les laboratoires.</p>
        <div class="encadre retiens">Le modèle de l'écran a prévu quelque chose d'étonnant… et on a pu aller <b>vérifier</b>. C'est à ça que sert un bon modèle, même simplifié : lis <a href="${VRAI_UTILE}">« Vrai ou utile ? »</a>.</div></div>`,
      entree(app, livre) {
        sodideAppli(app, livre);
        placerHypothese(livre, {
          id: 'sodide', question: 'Un sodium avec 12 électrons au lieu de 11 : il donnerait un électron plus facilement, pareil, ou moins facilement que le sodium ordinaire ? Utilise le modèle de l\'écran.',
          rappel: ['Sodium : 11 + dans le noyau, un écran de 10 électrons : il reste environ +1 visible.', 'Deux électrons se repoussent : − et −.'],
          choix: [
            { v: 'plus', t: 'Plus facilement', icone: '⬆️' },
            { v: 'pareil', t: 'Pareil', icone: '🟰' },
            { v: 'moins', t: 'Moins facilement', icone: '⬇️' },
          ],
          pourquoi: [
            { v: 'partage', t: 'Deux électrons se partagent le même +1, et ils se repoussent', juste: true },
            { v: 'plein', t: 'Avec 12 électrons, il est plus « rempli », donc plus tranquille', retour: 'Bonne idée à tester ! Mais ses couches pleines sont toujours les mêmes (10 électrons) : le 12<sup>e</sup> électron arrive dehors, à côté du 11<sup>e</sup>, et il n\'y a pas plus de + pour les tenir.' },
          ],
          pourquoiLibre: true,
          reponse: 'plus', motResultat: 'Ce qu\'on mesure',
          reveler: () => app.montrerSodide(),
        });
      },
    },
    {
      chapitre: 'Les couches', titre: 'Au milieu de la rangée : partager',
      texte: `<p>Au milieu de la rangée, le <b>silicium</b> a 4 électrons dehors ${src('siliciumQuatre')}. Pour avoir une couche pleine, il devrait en <b>donner</b> 4… ou en <b>prendre</b> 4.</p>
        <div data-hypothese="milieu"></div>
        <div data-quand="hypothese-milieu" class="cache">
        <p>Il <b>partage</b> ! Donner 4 électrons ou en prendre 4 coûterait bien trop d'effort. Alors il met ses électrons en commun avec ses voisins : chaque liaison est une paire d'électrons partagée ${src('partage')}. Dans un cristal de silicium, chaque atome a <b>4 voisins</b> ${src('siliciumDiamant')}, comme dans le diamant ${src('diamantQuatre')}.</p>
        <p>Le <b>carbone</b>, juste au-dessus, fait pareil : jusqu'à 4 liaisons ${src('carboneQuatre')}. Il s'accroche même à d'autres carbones en très longues chaînes ${src('catenation')} : ce sont les squelettes du méthane CH₄ ${src('methaneQuatre')}, du diamant, et des molécules de tous les êtres vivants ${src('carboneVie')}.</p>
        <p>Le silicium de nos puces : lis <a href="${SEMI_PARTAGE}">« Chacun partage ses 4 »</a>. Si on glisse dans le cristal un atome à 5 électrons dehors (le phosphore), il y a un électron en trop ${src('dopageN')} ; à 3 (le bore), il manque un électron : un « trou » ${src('dopageP')}. C'est <a href="${DOPAGE}">le dopage</a>.</p>
        <div class="encadre retiens"><p>Trois façons d'avoir une couche pleine : <b>donner</b> (à gauche), <b>partager</b> (au milieu), <b>prendre</b> (à droite).</p>
        ${rangeeFacons()}
        <p>Les frontières sont <b>floues</b>. Le chlore aime prendre, mais deux chlores peuvent aussi partager : Cl₂ ${src('halogeneDiatomique')}. Plus on s'éloigne des bords, plus partager gagne.</p></div>
        <ul><li><b>Azote et phosphore</b> (5 dehors) partagent avec 3 liaisons : la triple liaison de l'azote de l'air, N≡N ${src('azoteTriple')}, ou l'ammoniac NH₃ ${src('ammoniac')}.</li>
        <li><b>Bore</b> (3 dehors) partage avec 3 liaisons ${src('boreTrois')}… et reste « affamé » : dans BF₃, il n'a que 6 électrons autour de lui, il lui en manque 2 ${src('bf3Affame')}.</li>
        <li><b>Aluminium</b> (3 dehors aussi) est plus bas dans la colonne : ses électrons du dehors sont plus loin du noyau, moins tenus ${src('ieColonne')} (578 pour arracher le 1<sup>er</sup>, contre 801 au bore ${src('ieB', 'valeurs')}). Il préfère donner, et reste un métal ${src('aluminiumMetal')}.</li></ul>
        <p class="etiquette">Toujours un modèle simplifié : il range bien les grandes familles, pas tous les détails. Lis <a href="${VRAI_UTILE}">« Vrai ou utile ? »</a>.</p></div>`,
      entree(app, livre) {
        couchesAppli(app, livre);
        placerHypothese(livre, {
          id: 'milieu', question: 'Le silicium, à 4 pas des deux côtés : il donne ses 4 électrons, il en prend 4, ou autre chose ?',
          rappel: ['Modèle de l\'écran : chaque électron arraché coûte plus que le précédent.', 'Prendre 4 électrons, c\'est en loger 4 de plus que ses protons : ils se repousseraient fort.'],
          choix: [
            { v: 'donne', t: 'Il donne ses 4 électrons', icone: '⬅️' },
            { v: 'prend', t: 'Il en prend 4', icone: '➡️' },
            { v: 'partage', t: 'Autre chose : il partage', icone: '🤝' },
          ],
          pourquoi: [
            { v: 'cher', t: 'Donner 4 ou prendre 4, ça coûte trop', juste: true },
            { v: 'gauche', t: 'Il est plus près des métaux : il donne', retour: 'Il est pile au milieu : 4 de chaque côté. Et donner 4 électrons demanderait 4 efforts de plus en plus durs.' },
          ],
          pourquoiLibre: true,
          reponse: 'partage', motResultat: 'Ce qu\'il fait',
          reveler: () => app.choisirZ(14),
        });
      },
    },
    {
      chapitre: 'Les couches', titre: 'Bore + azote = deux carbones ?',
      texte: `<p>Le <b>bore</b> a 3 électrons dehors ${src('boreTrois')}, l'<b>azote</b> 5. Ensemble : 3 + 5 = 8, autant que deux carbones (4 + 4).</p>
        <div data-hypothese="bn"></div>
        <div data-quand="hypothese-bn" class="cache">
        <p>Il ressemble au <b>carbone</b> ! Le <b>nitrure de bore</b> (BN) existe sous des formes rangées comme celles du carbone ${src('bnCousin')} : en feuillets comme le graphite ${src('bnFeuillets')}, au point qu'on l'appelle le « graphite blanc » ${src('bnBlanc')} ; et en cristal comme le diamant ${src('bnDiamant')}, si dur qu'il peut rayer certains diamants ${src('diamantRaye')}. Compare dans l'appli : dans un feuillet, chaque atome a 3 voisins ${src('graphiteTrois')} ; dans le cristal dur, 4.</p>
        <p>Même idée un peu plus bas dans le tableau : aluminium (3) + phosphore (5) = AlP, gallium (3) + arsenic (5) = GaAs. Ce sont des <b>semi-conducteurs</b>, comme le silicium, faits d'éléments des colonnes 13 et 15 ${src('troisCinq')} ${src('gaasIIIV')}. On en fait des LED ${src('alpLed')} et des lasers ${src('gaasLed')} : lis <a href="${LED}">« La LED »</a> et <a href="${SEMI}">« Conducteurs, isolants… et entre les deux »</a>.</p>
        <p>Pour assembler toi-même des atomes : le <a href="${MOLECULES}">Constructeur de molécules</a> et <a href="${FORMES}">« Formes et cristaux »</a> de l'Atelier de chimie.</p>
        <p class="etiquette">« 3 + 5 = deux 4 » est une façon simple de voir les choses : elle ne dit pas tout (le nitrure de bore n'est pas noir comme le graphite, par exemple). Lis <a href="${VRAI_UTILE}">« Vrai ou utile ? »</a>.</p></div>`,
      entree(app, livre) {
        cousinsAppli(app, livre);
        placerHypothese(livre, {
          id: 'bn', question: 'Des bores et des azotes accrochés en très grand nombre : à quoi ça ressemble ?',
          rappel: ['Bore : 3 électrons dehors. Azote : 5. Carbone : 4.', 'Le carbone fait des feuillets (graphite) ou un cristal très dur (diamant) : regarde l\'appli.'],
          choix: [
            { v: 'metal', t: 'À un métal', icone: '🔩' },
            { v: 'rien', t: 'À rien : ils ne s\'accrochent pas', icone: '💨' },
            { v: 'carbone', t: 'Au carbone : feuillets ou cristal dur', icone: '💎' },
          ],
          pourquoi: [
            { v: 'deux4', t: '3 + 5, c\'est comme 4 + 4 : de quoi partager comme le carbone', juste: true },
            { v: 'trop', t: 'Le bore a trop peu d\'électrons pour s\'accrocher', retour: 'Seul, le bore reste « affamé ». Mais à côté d\'un azote, qui en a 5, les deux ensemble ont de quoi partager comme deux carbones.' },
          ],
          reponse: 'carbone', motResultat: 'Ce qu\'on trouve',
          reveler: () => app.montrerBN(),
        });
      },
    },
    // ------------------------------------------------------------------ Se tenir la main
    {
      chapitre: 'La main', titre: 'Partager pour compléter',
      texte: `<p>Deux atomes peuvent <b>partager</b> des électrons : une paire d'électrons, un de chaque côté, appartient aux deux à la fois ${src('partage')}. Grâce à ce partage, chacun peut compléter sa couche du dehors ${src('coucheComplete')}.</p>
        <p>Gilbert Lewis l'a expliqué en ${F.lewis1916.v} ${src('lewis1916')}. Il dessinait les électrons du dehors comme des <b>points</b> autour du symbole ${src('points')}.</p>
        <p>Dans ce livre, on appelle <b>mains</b> les électrons qui manquent à un atome : l'hydrogène a 1 main, l'oxygène 2 (6 dehors, il lui en manque 2), l'azote 3, le carbone 4.</p>
        <p>Touche un hydrogène, puis l'autre : ils se donnent la main.</p>`,
      entree(app, livre) { mainsJeu(app, livre, { niveau: 0 }); },
    },
    {
      chapitre: 'La main', titre: 'Le jeu : qui se tient la main ?',
      texte: `<p>Des atomes qui se tiennent la main forment une ${MOLECULE}. Relie-les pour qu'<b>aucune main ne reste libre</b>. Chaque trait est une paire d'électrons partagée.</p>
        <p>Parfois, deux atomes partagent <b>deux ou trois paires</b> : ce sont des liaisons doubles ou triples ${src('doubles')}.</p>
        <p>Dans le méthane, le carbone partage ses 4 électrons du dehors avec 4 hydrogènes : il se retrouve entouré de 8 électrons ${src('methaneQuatre')}.</p>
        <p><b>Défi</b> : finis les ${C.NIVEAUX.length} niveaux sans le bouton 💡.</p>
        <div data-quand="tous" class="cache encadre retiens">Tous les niveaux ! Pour construire des molécules bien plus grosses, va dans le <a href="${MOLECULES}">Constructeur de molécules</a> de l'Atelier de chimie.</div>`,
      entree(app, livre) { mainsJeu(app, livre); },
      quand: {
        molecule(d, livre) {
          const n = C.NIVEAUX[C.NIVEAUX.findIndex((x) => x.id === d.id)];
          if (n.fait) livre.dire(`${n.formule} : ${n.dit} ${src(n.fait)}`, 'bon');
          const r = livre.reussites();
          if (C.NIVEAUX.every((x) => r[`mains-${x.id}`])) { livre.reussir('mains'); livre.signaler('tous'); }
        },
      },
    },
    {
      chapitre: 'La main', titre: 'Le silicium : 4 mains, comme le carbone',
      texte: `<p>Le ${fiche(14, 'silicium')} (n° 14) range ses électrons en ${SI.join(' + ')}. Il a donc <b>${SI[SI.length - 1]} électrons dehors</b>, et 4 mains, comme le ${fiche(6, 'carbone')} juste au-dessus de lui dans le tableau.</p>
        <p>Dans un morceau de silicium, chaque atome tient la main à 4 voisins. C'est avec ce silicium qu'on fabrique les puces des ordinateurs : lis <a href="${SEMI}">« Conducteurs, isolants… et entre les deux »</a> dans le rayon Robots.</p>
        <button class="montre" data-action="compare" data-z="6">Montre-moi le carbone</button> <button class="montre" data-action="compare" data-z="14">Montre-moi le silicium</button>`,
      entree(app, livre) { couchesAppli(app, livre); app.choisirZ(14); },
      actions: { compare(app, livre, d) { app.choisirZ(Number(d.z)); } },
    },
    {
      chapitre: 'La main', titre: 'Donner au lieu de partager',
      texte: `<p>Le sodium n'a qu'<b>1</b> électron dehors ; le chlore en a <b>7</b>. Au lieu de partager, le sodium <b>donne</b> son électron au chlore ${src('naDonne')}.</p>
        <p>Le sodium devient un ion <b>+</b>, le chlore un ion <b>−</b>. Le + et le − s'attirent : ensemble, ils forment le chlorure de sodium… le <b>sel de cuisine</b> ${src('selCuisine')} !</p>
        <p>Les savants disent que cette idée d'un électron donné est une <b>approximation utile</b> ${src('transfert')} : pas tout à fait exacte, mais pratique.</p>
        <button class="montre" data-action="donne">Montre-moi</button>`,
      entree(app, livre) { donner(app, livre); },
      actions: { donne(app) { app.donner(); } },
    },
    // ------------------------------------------------------------------ Un modèle
    {
      chapitre: 'Un modèle', titre: 'Un modèle utile',
      texte: `<p>Attention : les cercles et les billes de ce livre sont un ${MODELE}, pas une photo.</p>
        <p>En vrai, les électrons ne tournent pas sur des cercles. Chacun forme plutôt un <b>nuage</b> : on sait seulement où il a des chances de se trouver ${src('nuage')}. Et les couches simples 2, 8, 8 ne marchent bien que pour les 20 premiers éléments ${src('couchesTard')} (ensuite, il faut <a data-page="${PAGE_ETAGERES}">les étagères</a>). Même la règle des 8 électrons est une « règle du pouce » qui a des exceptions ${src('regleDuPouce')}.</p>
        <p>Alors, faux ? Non : <b>utile</b>. Ce modèle explique les colonnes du tableau, les mains, le sel, le silicium.</p>
        <p>Pour aller plus loin : <a href="${MODELES}#p12">le modèle de Bohr</a>, <a href="${MODELES}#p13">le nuage</a>, et <a href="${VRAI_UTILE}">« Vrai ou utile ? »</a>.</p>`,
      entree(app) { modele(app); },
    },
    {
      chapitre: 'Un modèle', titre: 'Ce qu\'on a appris',
      texte: `<ul>
        <li>Tout est fait d'<b>atomes</b>, d'environ 100 picomètres : dix millions côte à côte sur un grain de sable de 1 mm.</li>
        <li>Au centre, un <b>noyau</b> minuscule et lourd : des <b>protons</b> (+) et des <b>neutrons</b>. Autour, des <b>électrons</b> (−).</li>
        <li>Le <b>nombre de protons</b> décide de l'élément. Autant d'électrons que de protons : <b>neutre</b> ; sinon, c'est un <b>ion</b>.</li>
        <li>Les électrons se rangent en <b>couches</b> : 2, puis 8, puis 8… Chaque couche a des <b>étagères</b> s, p, d, f (2, 6, 10, 14 places) : 2 × n × n places en tout, et 4s se remplit avant 3d.</li>
        <li>Les électrons <b>du dehors</b> font tenir les atomes ensemble : ils se <b>partagent</b> ou se <b>donnent</b>.</li></ul>
        <p>La suite : <a href="${TABLEAU}">le tableau des 118 éléments</a>, le <a href="${LEGO}">Lego d'atomes</a>, et les <a href="${SEMI}">semi-conducteurs</a>.</p>`,
      entree(app, livre) { bilan(app, livre); },
    },
  ],
};
