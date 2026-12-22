// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Conducteurs, isolants… et entre les deux » (planche 🔬 Dans la puce) : le silicium, ses 4 électrons du dehors,
// le cristal où chacun partage ses 4 électrons, et pourquoi le silicium pur conduit un peu quand on le chauffe ou l'éclaire.
import { el } from '../../../commun/outils.js';
import { appli, modele, phrase, pari, hypothesePage, apresHypothese, MOTS, LIENS, photo, changerPhoto, cheminPhoto, s, dessinCouches, couches, reglette, compteurs, miniTableau } from '../puce/dessins.js';
import { F, src } from '../puce/faits.js';
import { creerCristal } from '../puce/cristal.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const SI = couches(14), C = couches(6);

/** Le cristal avec ses compteurs (et la pile, la chaleur si demandées) */
function pageCristal(app, livre, titre, { pile = false, chaleur = 0, reglageChaleur = false } = {}) {
  app.vider(); app.titre(titre);
  const cpt = compteurs({ electrons: 'électrons libres', trous: 'trous', courant: 'courant (charges passées)' });
  app.cristal = creerCristal(app.corps, { colonnes: 8, lignes: 5, pile, chaleur, quand: (ev, d) => { if (ev === 'image') { cpt.maj(d); if (d.electrons >= 3) livre.signaler('libres'); if (pile && d.courant >= 3) livre.signaler('courant'); } } });
  app.corps.append(cpt.boite);
  if (reglageChaleur) {
    app.chaleur = reglette('🔥 Chaleur ou ☀️ lumière :', { min: 0, max: 1, pas: 0.05, valeur: chaleur, format: (v) => (v === 0 ? 'très froid' : v < 0.4 ? 'un peu' : v < 0.8 ? 'beaucoup' : 'énormément'), change: (v) => app.cristal.chaleur(v) });
    app.corps.append(app.chaleur.boite);
  }
  app.corps.append(phrase(pile ? 'La pile : <b style="color:#d0312d">+</b> à gauche, <b>−</b> à droite. Les points jaunes sont les électrons libres ; un rond rouge en pointillés est une place vide (un « trou »).' : 'Dessin : chaque atome de silicium (Si) est relié à ses 4 voisins par une paire de petits points bleus, deux électrons partagés.', 'etiquette'));
}

// Chaque carte a sa photo (Commons, voir puce/images/CREDITS.md), recadrée en vignette sur la carte (cadre = background-position ;
// la vignette est un décor : la même photo, avec son crédit, s'affiche en grand dès que la carte est choisie),
// et son petit dessin : combien d'électrons libres filent dans la matière (beaucoup, quelques-uns, aucun).
const CARTES = [
  { id: 'cuivre', nom: 'le cuivre', quoi: 'un conducteur', dit: 'Plein d\'électrons libres : le courant passe très bien. C\'est le métal des fils.',
    photo: 'cuivre-fil', cadre: '45% 62%', legende: 'Un fil électrique dénudé : sous la gaine en plastique (un isolant), les brins de cuivre qui portent le courant.',
    libres: 14, couleur: '#c87533', dessin: 'Beaucoup d\'électrons libres (points jaunes) filent dans le cuivre : le courant passe très bien.' },
  { id: 'silicium', nom: 'le silicium', quoi: 'un semi-conducteur', dit: 'Entre les deux : il conduit un peu… et surtout, on peut RÉGLER combien il conduit.',
    photo: 'silicium', cadre: '45% 40%', legende: 'Un morceau de silicium très pur : gris, brillant comme un métal… mais ce n\'en est pas un.',
    libres: 2, couleur: '#8d96a3', dessin: 'Seulement quelques électrons libres dans le silicium : un petit courant passe.' },
  { id: 'verre', nom: 'le verre', quoi: 'un isolant', dit: 'Ses électrons sont tous bien tenus : le courant ne passe presque pas.',
    photo: 'verre-isolateurs', cadre: '50% 50%', legende: 'Des isolateurs en verre sur une ligne électrique : ils tiennent les câbles sans laisser le courant filer dans le pylône.',
    libres: 0, couleur: '#b9e2e4', dessin: 'Aucun électron libre dans le verre : chacun reste près de son atome, le courant ne passe pas.' },
];

/** Le petit dessin d'un morceau de matière : les atomes (ronds gris) et les électrons libres (jaunes) qui filent de gauche à droite. */
function dessinLibres(c) {
  const L = 300, H = 72;
  const S = s('svg', { class: 'libres-puce', viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': c.dessin, 'data-libres': c.libres });
  const bord = { x: 2, y: 4, width: L - 4, height: H - 8, rx: 14 };
  const idClip = `clip-libres-${c.id}`;
  S.append(s('defs', {}, s('clipPath', { id: idClip }, s('rect', bord))), s('rect', { ...bord, fill: c.couleur, class: 'matiere-puce' }));
  const filent = s('g', { 'clip-path': `url(#${idClip})` });
  for (let x = 24; x < L; x += 36) for (const y of [24, 48]) {
    S.append(s('circle', { cx: x, cy: y, r: 7, class: 'atome-libres-puce' }));
    if (!c.libres) S.append(s('circle', { cx: x + 9, cy: y - 5, r: 3, class: 'electron-tenu-puce' })); // le verre : chaque électron reste chez lui
  }
  const duree = c.libres > 4 ? 4 : 9; // le cuivre file, le silicium avance doucement
  for (let k = 0; k < c.libres; k++) {
    filent.append(s('circle', { cx: -8, cy: [13, 36, 59][k % 3], r: 4.5, class: 'electron-file-puce', style: `animation-duration:${duree}s;animation-delay:${(-duree * k / c.libres).toFixed(2)}s` }));
  }
  S.append(filent);
  return S;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Conducteurs, isolants… et entre les deux',
  sousTitre: 'le silicium, ses 4 électrons et son cristal',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Trois matières', titre: 'Conducteur, isolant… et le troisième',
      texte: `<p>Dans ${LIENS.livre('electricite', 'C\'est quoi, l\'électricité ?')}, tu as rangé les matières en deux familles : les <b>conducteurs</b> (le cuivre, les métaux) et les <b>isolants</b> (le plastique, le verre).</p>
<p>Il existe une troisième famille, entre les deux : les ${MOTS.semi}s ${src('semi')}.</p>
<p>Leur star, c'est le <b>silicium</b>. Toutes les puces de tes écrans, de tes consoles et des robots sont faites de silicium.</p>
<p>Ce qui le rend si précieux : on peut <b>régler</b> combien il conduit, en y ajoutant quelques atomes d'une autre sorte ${src('dopageMot')}. Ce sera le livre suivant !</p>
<button class="montre" data-action="silicium">Montre-moi le silicium</button>`,
      entree(app, livre) {
        app.vider(); app.titre('Trois familles');
        const zoneFiche = phrase('');
        const cartes = el('div', { class: 'cartes-elec' }, ...CARTES.map((c) => el('button', { class: 'carte-elec', 'data-carte': c.id, onclick: () => ouvrir(c.id, true) },
          el('span', { class: 'vignette-elec', 'aria-hidden': 'true', 'data-photo': c.photo, style: { backgroundImage: `url("${cheminPhoto(c.photo)}")`, backgroundPosition: c.cadre } }), el('b', {}, c.nom), el('small', {}, c.quoi))));
        const figure = photo(CARTES[0].photo, CARTES[0].legende);
        figure.classList.add('photo-choix');
        const schema = el('div', { class: 'schema-libres' });
        // La photo, sa légende, son crédit et le dessin suivent toujours la carte choisie ; au départ, la première (le cuivre).
        function ouvrir(id, parEnfant) {
          const c = CARTES.find((x) => x.id === id);
          for (const b of cartes.children) b.setAttribute('aria-pressed', String(b.dataset.carte === id));
          zoneFiche.innerHTML = `<b>${c.nom} : ${c.quoi}.</b> ${c.dit}`;
          changerPhoto(figure, c.photo, c.legende);
          schema.replaceChildren(dessinLibres(c), phrase(c.dessin, 'etiquette'));
          if (parEnfant) livre.signaler('carte', { id });
        }
        app.corps.append(cartes, zoneFiche, figure, schema);
        ouvrir(CARTES[0].id, false);
        app.ouvrir = ouvrir;
      },
      actions: { silicium(app) { app.ouvrir('silicium', true); } },
    },
    {
      chapitre: 'Le silicium', titre: 'Colonne 14 du tableau',
      texte: `<p>Le silicium est l'élément numéro 14. Dans ${LIENS.tableau}, il est dans la <b>colonne 14</b> : le carbone est juste au-dessus, le germanium juste en dessous ${src('siGroupe')}.</p>
<p>Tu te souviens ? Les éléments d'une même colonne se ressemblent, comme des frères et sœurs. Le germanium a d'ailleurs servi à fabriquer le tout premier transistor ${src('germaniumPremier')}.</p>
<p>Le silicium est partout autour de nous : c'est le 2<sup>e</sup> élément le plus courant de la croûte de la Terre, après l'oxygène (environ 28 % de son poids) ${src('siCroute')}. Le sable en contient beaucoup.</p>
<p>Pour tout savoir sur lui : ${LIENS.silicium}.</p>
<button class="montre" data-action="colonne">Montre-moi la colonne 14</button>`,
      entree(app) {
        app.vider(); app.titre('Un morceau du tableau des éléments');
        app.tableau = miniTableau({ colonnes: [] });
        app.corps.append(app.tableau, phrase('Les petits nombres sont les numéros des éléments (le nombre de protons au cœur de l\'atome).', 'etiquette'));
      },
      actions: { colonne(app, livre) { for (const d of app.tableau.querySelectorAll('[data-z]')) d.classList.toggle('col14', [6, 14, 32].includes(+d.dataset.z)); livre.dire('Carbone (6), silicium (14), germanium (32) : la même colonne, la même famille.', 'bon'); } },
    },
    {
      chapitre: 'Le silicium', titre: 'Quatre électrons dehors',
      texte: `<p>Un atome de silicium a ${SI.reduce((a, b) => a + b, 0)} électrons ${src('si14')}. Dans ${LIENS.bohr}, ils se rangent en ${MOTS.couche}s : ${SI.join(', ')}.</p>
<p>Ceux qui comptent pour s'accrocher aux voisins sont ceux de la couche du <b>dehors</b> : le silicium en a <b>${SI[SI.length - 1]}</b> ${src('siQuatre')} (en jaune sur le dessin).</p>
<p>Le <b>carbone</b> est juste au-dessus de lui, dans la même colonne.</p>
<div data-hypothese="carbone"></div>
<div class="cache" data-quand="hypothese-carbone"><p>Le carbone a ${C.reduce((a, b) => a + b, 0)} électrons : ${C.join(', ')}. Lui aussi en a <b>${C[C.length - 1]}</b> dehors !</p>
<p>Voilà le secret des colonnes : même nombre d'électrons dehors, même façon de s'accrocher.</p></div>
<button class="montre" data-action="compter">Montre-moi les électrons du dehors</button>`,
      entree(app, livre) {
        app.vider(); app.titre('Le silicium et le carbone, en couches');
        const carbone = el('div', { class: 'hyp-flou-puce' }, dessinCouches(6, 'C', { taille: 210 }), el('b', {}, 'carbone : '), C.join(' + '));
        app.corps.append(el('div', { class: 'atomes-puce' },
          el('div', {}, dessinCouches(14, 'Si', { taille: 210 }), el('b', {}, 'silicium : '), SI.join(' + ')), carbone),
          phrase('Schéma du modèle de Bohr : le rond rouge est le noyau, chaque cercle une couche, chaque point un électron.', 'etiquette'));
        hypothesePage(app, livre, {
          id: 'carbone', question: 'Combien d\'électrons <b>dehors</b> a le carbone ?',
          rappel: [`Le silicium (colonne 14) en a ${SI[SI.length - 1]} dehors.`, 'Les éléments d\'une même colonne se ressemblent, comme des frères et sœurs.'],
          nombre: { min: 1, max: 8, pas: 1, depart: 2, unite: 'électrons dehors' }, tolerance: 0,
          pourquoi: [
            { v: 'colonne', t: 'Même colonne, même nombre d\'électrons dehors', juste: true },
            { v: 'petit', t: 'Le carbone est plus petit : il en a moins', retour: `Il a bien moins d'électrons en tout (${C.reduce((a, b) => a + b, 0)} contre ${SI.reduce((a, b) => a + b, 0)})… mais pas dehors : c'est la colonne qui le dit, pas la taille.` },
          ],
          reponse: C[C.length - 1],
          reveler: () => { carbone.classList.remove('hyp-flou-puce'); },
        }, [carbone]);
      },
      actions: {
        compter(app, livre) { apresHypothese(app, livre, () => {
          for (const e of app.corps.querySelectorAll('.electron-puce.dehors')) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.8)' }, { transform: 'scale(1)' }], { duration: 700, iterations: 2 });
          livre.dire(`${SI[SI.length - 1]} électrons dehors pour le silicium, ${C[C.length - 1]} pour le carbone.`, 'bon');
        }); },
      },
    },
    {
      chapitre: 'Le cristal', titre: 'Chacun partage ses 4',
      texte: `<p>Dans un morceau de silicium, les atomes se rangent en ${MOTS.cristal}. Chaque atome tend ses 4 électrons du dehors à ses <b>4 voisins</b>.</p>
<p>Entre deux voisins, il y a donc une paire d'électrons partagés : une ${MOTS.liaison}.</p>
<div data-hypothese="octet"></div>
<div class="cache" data-quand="hypothese-octet"><p>Chaque atome se retrouve entouré de 4 paires, soit 8 électrons, le compte qui rend les atomes « contents » ${src('siOctet')}.</p></div>
<p>C'est exactement le rangement du <b>diamant</b> ${src('siDiamant')} : diamant (carbone), silicium et germanium, tous de la colonne 14, font le même cristal ${src('diamantGroupe14')}. Tu peux le faire tourner en 3D dans ${LIENS.cristaux}.</p>
<button class="montre" data-action="compter">Montre-moi les 4 liaisons d'un atome</button>
${modele('Le dessin est à plat, en quadrillage. Le vrai cristal est en 3D : chaque atome a ses 4 voisins aux coins d\'une petite pyramide (un tétraèdre). Le compte (4 voisins, 2 électrons par liaison) est le même.')}`,
      entree(app, livre) {
        pageCristal(app, livre, 'Le cristal de silicium (dessin à plat)');
        hypothesePage(app, livre, {
          id: 'octet', question: 'Dans le cristal, combien d\'électrons entourent chaque atome de silicium ?',
          rappel: ['Chaque atome a 4 électrons dehors et 4 voisins.', 'Une liaison = 2 électrons partagés, un de chaque voisin.'],
          nombre: { min: 1, max: 16, pas: 1, depart: 4, unite: 'électrons' }, tolerance: 0,
          pourquoi: [
            { v: 'paires', t: '4 liaisons de 2 électrons : 4 × 2', juste: true },
            { v: 'siens', t: 'Seulement ses 4 électrons à lui', retour: 'Il a ses 4… et il profite aussi des 4 que ses voisins lui tendent : chaque liaison compte pour les deux atomes.' },
          ],
          reponse: 8, // 4 liaisons × 2 électrons (vérifié par tests/robots-semi-check.mjs : 8 est expliqué)
          reveler: () => { app.cristal.svg.querySelector('[data-atome="3,2"] circle')?.animate([{ strokeWidth: 2 }, { strokeWidth: 8 }, { strokeWidth: 2 }], { duration: 900, iterations: 2 }); },
        });
      },
      actions: {
        compter(app, livre) { apresHypothese(app, livre, () => {
          const g = app.cristal.svg.querySelector('[data-atome="3,2"]');
          g.querySelector('circle').animate([{ strokeWidth: 2 }, { strokeWidth: 8 }, { strokeWidth: 2 }], { duration: 900, iterations: 2 });
          livre.dire('Regarde l\'atome du milieu : 4 traits vers ses 4 voisins, 2 points bleus sur chaque trait. 4 × 2 = 8 électrons autour de lui.', 'bon');
        }); },
      },
    },
    {
      chapitre: 'Le cristal', titre: 'Tous les électrons sont pris',
      texte: `<p>Dans ce cristal bien froid, <b>tous</b> les électrons du dehors sont occupés dans les liaisons. Aucun n'est libre de se promener.</p>
<p>On branche une pile : le <b>+</b> à gauche, le <b>−</b> à droite.</p>
<div class="cache" data-quand="pari"><p>Rien ne bouge : le courant ne passe pas. Le silicium pur et très froid se comporte comme un <b>isolant</b>.</p>
<p>Pour qu'un courant passe, il faut des porteurs libres : des électrons qui peuvent se promener, comme dans le cuivre.</p></div>`,
      entree(app, livre) {
        pageCristal(app, livre, 'Silicium pur, très froid, avec une pile', { pile: true });
        app.corps.prepend(pari(app, livre, 'Le courant va-t-il passer ?', [{ v: 'oui', t: 'Oui, beaucoup' }, { v: 'peu', t: 'Un peu' }, { v: 'non', t: 'Non, rien' }], () => { livre.signaler('pari'); },
          { id: 'courant-froid', reponse: 'non',
            rappel: 'Pour qu\'un courant passe, il faut des charges qui peuvent se promener, comme les électrons libres du cuivre.',
            pourquoi: [
              { v: 'pris', t: 'Tous les électrons sont pris dans les liaisons', juste: true },
              { v: 'pile', t: 'La pile pousse : ça doit passer', retour: 'La pile pousse… mais elle ne peut faire avancer que des charges libres. Ici, il n\'y en a aucune : regarde le compteur de courant, il reste à zéro.' },
            ] }));
      },
    },
    {
      chapitre: 'Le cristal', titre: 'Un peu de chaleur',
      texte: `<p>Froid, le silicium pur ne laisse rien passer : tous ses électrons sont pris. Et si on le <b>chauffe</b> ? La chaleur, c'est des atomes qui s'agitent de plus en plus fort.</p>
<div data-hypothese="chaleur"></div>
<div class="cache" data-quand="hypothese-chaleur"><p>De temps en temps, l'agitation <b>arrache</b> un électron de sa liaison : il devient libre (point jaune) ${src('siTrou')}.</p>
<p>À sa place, il laisse une place vide : un ${MOTS.trou} (rond rouge en pointillés). La lumière fait pareil ${src('chaleurLumiere')}.</p>
<p>Avec la pile, les électrons libres filent vers le +, et un courant passe… un petit peu. Plus c'est chaud, plus il passe de courant ${src('chaleur')}.</p>
<p>C'est l'inverse d'un métal : un fil de cuivre chaud conduit <b>moins</b> bien ${src('metalInverse')}. Joue avec la réglette de chaleur !</p></div>
<button class="montre" data-action="chauffer">Montre-moi</button>
<p class="cache" data-quand="libres">Regarde : quand un électron libre passe sur un trou, il le rebouche, et les deux disparaissent. Il y a sans cesse des électrons arrachés et des trous rebouchés.</p>`,
      entree(app, livre) {
        pageCristal(app, livre, 'Silicium pur : chauffe-le !', { pile: true, reglageChaleur: true });
        hypothesePage(app, livre, {
          id: 'chaleur', question: 'Si on chauffe le silicium pur (avec la pile branchée), le courant…',
          choix: [{ v: 'plus', t: 'passe mieux', icone: '⬆️' }, { v: 'moins', t: 'passe moins bien', icone: '⬇️' }, { v: 'pareil', t: 'ne change pas', icone: '➖' }],
          pourquoi: [
            { v: 'arrache', t: 'L\'agitation peut arracher des électrons de leurs liaisons', juste: true },
            { v: 'metal', t: 'Comme un fil de cuivre chaud : il conduit moins', retour: 'C\'est vrai pour le cuivre… mais le silicium fait l\'inverse : il a si peu d\'électrons libres que chaque électron arraché compte.' },
            { v: 'pris', t: 'Les électrons sont pris, la chaleur n\'y change rien' },
          ],
          reponse: 'plus', motResultat: 'Ce qui se passe',
          reveler: (v, { restaure }) => { if (!restaure) { app.chaleur.mettre(0.8); app.cristal.avancer(200); } },
        }, [app.chaleur.entree]);
      },
      actions: { chauffer(app, livre) { apresHypothese(app, livre, () => { app.chaleur.mettre(1); app.cristal.avancer(200); }); } },
    },
    {
      chapitre: 'À retenir', titre: 'Un modèle simple, mais utile',
      texte: `<p>Ce qu'on a vu :</p>
<ul><li>le silicium est dans la colonne 14 : il a <b>4 électrons dehors</b> ;</li>
<li>dans son cristal, chacun les <b>partage</b> avec 4 voisins : tous sont pris ;</li>
<li>la chaleur ou la lumière en libèrent quelques-uns, et laissent des <b>trous</b> : le silicium pur conduit un peu.</li></ul>
${modele(`Nos petites billes qui se promènent sont un ${MOTS.modele} simplifié. Les grands utilisent un modèle plus précis, avec des « bandes d'énergie ». Le nôtre est faux dans les détails, mais il prévoit juste ce qu'on va faire ensuite : c'est un modèle <b>utile</b>. Voir ${LIENS.vraiUtile} et ${LIENS.modeles}.`)}
<p>Pour s'amuser avec les électrons du dehors des autres atomes : ${LIENS.chimie}.</p>
<p>Et maintenant, comment <b>régler</b> combien le silicium conduit ? ${LIENS.livre('dopage', 'Le dopage : N et P')}.</p>`,
      entree(app) {
        app.vider(); app.titre('Le silicium pour de vrai');
        app.corps.append(photo('silicium-brut', 'Du silicium purifié, en morceaux, avant d\'en faire un grand cristal.'));
      },
    },
  ],
};
