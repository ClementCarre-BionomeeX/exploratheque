// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le dopage : N et P » (planche 🔬 Dans la puce) : le phosphore (5 électrons dehors) donne un électron libre,
// le bore (3) laisse un trou ; le cristal animé où l'on pose soi-même les atomes, la pile, combien d'intrus (sourcé),
// et pourquoi les électrons vont plus vite que les trous.
import { el, nombre } from '../../../commun/outils.js';
import { joliNombre } from '../../../commun/hypothese.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { appli, modele, phrase, pari, hypothesePage, apresHypothese, MOTS, LIENS, dessinCouches, couches, compteurs, miniTableau, s } from '../puce/dessins.js';
import { F, src } from '../puce/faits.js';
import { creerCristal } from '../puce/cristal.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const P = couches(15), B = couches(5);
const dehors = (c) => c[c.length - 1];
/** Atomes dans 1 cm³ de silicium dopé « léger » (1 sur 100 millions) : 5 × 10^22 ÷ 10^8 = 5 × 10^14 */
export const DOPANTS_CM3_LEGER = 5e22 / (F.dopageLeger.v * 1e6);
export const RAPPORT_VITESSES = F.mobiliteElectrons.v / F.mobiliteTrous.v; // ≈ 2,2

const OUTILS = [
  { id: 'P', t: '🟠 Phosphore (P)' },
  { id: 'B', t: '🟢 Bore (B)' },
  { id: 'Si', t: '⚪ Remettre du silicium' },
];

/** Le cristal avec la boîte à outils, la pile et les compteurs */
function atelierCristal(app, livre, titre, { outils = ['P', 'B', 'Si'], pile = false, boutonPile = false } = {}) {
  app.vider(); app.titre(titre);
  const cpt = compteurs({ electrons: 'électrons libres', trous: 'trous', courant: 'courant (charges passées)' });
  const barre = el('div', { class: 'outils-puce' });
  app.cristal = creerCristal(app.corps, { colonnes: 8, lignes: 5, pile, outils, quand: (ev, d) => {
    if (ev === 'image') { cpt.maj(d); if (pile && d.courant >= 4) livre.signaler('courant'); }
    if (ev === 'dope') { livre.signaler(`dope-${d.type}`, d); livre.signaler('dope', d); }
  } });
  const boutons = OUTILS.filter((o) => outils.includes(o.id)).map((o) => el('button', { 'data-outil': o.id, 'aria-pressed': String(o.id === outils[0]), onclick: () => { app.cristal.outil(o.id); for (const b of boutons) b.setAttribute('aria-pressed', String(b.dataset.outil === o.id)); } }, o.t));
  barre.append(...boutons);
  if (boutonPile) {
    const bp = el('button', { 'data-pile': '1', 'aria-pressed': String(pile), onclick: () => { const oui = bp.getAttribute('aria-pressed') !== 'true'; bp.setAttribute('aria-pressed', String(oui)); app.cristal.pile(oui); livre.signaler(oui ? 'pile' : 'sans-pile'); } }, '🔋 La pile');
    barre.append(bp);
  }
  app.corps.prepend(barre);
  app.corps.append(cpt.boite, phrase('Touche un atome pour le changer. Orange : phosphore (P). Vert : bore (B). Points jaunes : électrons libres. Ronds rouges en pointillés : trous.', 'etiquette'));
}
/** Pose des atomes d'un coup (Montre-moi) */
const poser = (app, type, liste) => { for (const [c, l] of liste) app.cristal.doper(c, l, type); };
const QUATRE = [[1, 1], [5, 1], [2, 3], [6, 3]];

/** 1 sur 10 000 : un carré de 100 × 100 petits points, dont UN orange */
function carreDixMille() {
  const S = s('svg', { class: 'cristal-puce', viewBox: '0 0 200 200', role: 'img', 'aria-label': '10 000 petits points gris, et un seul orange' });
  S.append(s('rect', { width: 200, height: 200, fill: '#cfd6e0' }));
  // les 10 000 points : un motif répété (plus léger qu'autant de ronds)
  const defs = s('defs'), motif = s('pattern', { id: 'points-dix-mille', width: 2, height: 2, patternUnits: 'userSpaceOnUse' });
  motif.append(s('circle', { cx: 1, cy: 1, r: 0.7, fill: '#5a6a80' }));
  defs.append(motif); S.append(defs, s('rect', { width: 200, height: 200, fill: 'url(#points-dix-mille)' }));
  S.append(s('circle', { cx: 137, cy: 63, r: 1.3, fill: '#e07b00', class: 'intrus' }), s('circle', { cx: 137, cy: 63, r: 9, fill: 'none', stroke: '#e07b00', 'stroke-width': 1.5, class: 'cercle-intrus' }));
  return S;
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le dopage : N et P',
  sousTitre: 'quelques intrus qui changent tout',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Les intrus', titre: 'Les voisins de colonne',
      texte: `<p>Le silicium pur conduit très peu. L'astuce des électroniciens : y glisser quelques atomes d'une autre sorte. Ça s'appelle le ${MOTS.dopage} ${src('dopageMot')}.</p>
<p>Les intrus préférés viennent des colonnes voisines, juste à gauche et juste à droite du silicium ${src('dopants')} ${src('dopageColonne')} :</p>
<ul><li>le <b>phosphore</b> (colonne 15) a <b>${dehors(P)}</b> électrons dehors : un de plus que le silicium ;</li>
<li>le <b>bore</b> (colonne 13) en a <b>${dehors(B)}</b> : un de moins.</li></ul>
<p>Leurs fiches : ${LIENS.phosphore}, ${LIENS.bore}.</p>
<button class="montre" data-action="voisins">Montre-moi les colonnes 13 et 15</button>`,
      entree(app) {
        app.vider(); app.titre('Bore, silicium, phosphore');
        app.tableau = miniTableau({ colonnes: [14] });
        app.corps.append(app.tableau, el('div', { class: 'atomes-puce' },
          el('div', {}, dessinCouches(5, 'B', { taille: 160 }), el('b', {}, 'bore : '), B.join(' + ')),
          el('div', {}, dessinCouches(14, 'Si', { taille: 160 }), el('b', {}, 'silicium : '), couches(14).join(' + ')),
          el('div', {}, dessinCouches(15, 'P', { taille: 160 }), el('b', {}, 'phosphore : '), P.join(' + '))),
          phrase('Schéma du modèle de Bohr : en jaune, les électrons de la couche du dehors.', 'etiquette'));
      },
      actions: { voisins(app, livre) { for (const d of app.tableau.querySelectorAll('[data-z]')) { const z = +d.dataset.z; d.classList.toggle('col13', [5, 13, 31].includes(z)); d.classList.toggle('col15', [7, 15, 33].includes(z)); } livre.dire(`Colonne 13 : ${dehors(B)} électrons dehors. Colonne 14 : ${dehors(couches(14))}. Colonne 15 : ${dehors(P)}.`, 'bon'); } },
    },
    {
      chapitre: 'N et P', titre: 'Le phosphore : un électron en trop',
      texte: `<p>Remplace quelques atomes de silicium par du <b>phosphore</b> : touche des atomes du cristal.</p>
<p>Le phosphore a ${dehors(P)} électrons dehors. Quatre servent à faire les 4 liaisons avec ses voisins… et le 5<sup>e</sup> n'a pas de place : il part se promener. C'est un <b>électron libre</b> (point jaune) ${src('dopants')}.</p>
<div data-hypothese="phosphore"></div>
<p>Le phosphore, qui a donné un électron, garde une petite charge <b>+</b>. Mais lui ne bouge pas : il est coincé dans le cristal.</p>
<p>Ce silicium plein d'électrons libres s'appelle du silicium <b>N</b>, comme <b>N</b>égatif : ce qui se promène, ce sont des électrons, chargés « moins » ${src('dopantN')}.</p>
<button class="montre" data-action="doper">Montre-moi</button>
<p class="cache" data-quand="dope-P">Chaque phosphore ajouté = un électron libre de plus. Compte-les !</p>`,
      entree(app, livre) {
        atelierCristal(app, livre, 'Ajoute du phosphore', { outils: ['P', 'Si'] });
        hypothesePage(app, livre, {
          id: 'phosphore', question: 'On remplace <b>4</b> atomes de silicium par 4 phosphores. Combien d\'électrons libres ?',
          nombre: { min: 0, max: 24, pas: 1, depart: 0, unite: 'électrons libres' }, tolerance: 0,
          pourquoi: [
            { v: 'un', t: 'Chaque phosphore a 1 électron de trop', juste: true },
            { v: 'cinq', t: 'Chaque phosphore apporte ses 5 électrons', retour: '4 des 5 restent pris dans les liaisons avec les voisins : seul le 5ᵉ est libre.' },
          ],
          reponse: QUATRE.length * (dehors(P) - 4),
          reveler: (v, { restaure }) => { if (!restaure) poser(app, 'P', QUATRE); },
        }, [app.cristal.svg]);
      },
      actions: { doper(app, livre) { apresHypothese(app, livre, () => poser(app, 'P', QUATRE)); } },
    },
    {
      chapitre: 'N et P', titre: 'Le bore : un trou',
      texte: `<p>Maintenant, le <b>bore</b>. Il n'a que ${dehors(B)} électrons dehors : il lui en manque un pour faire ses 4 liaisons.</p>
<p>Une des liaisons n'a donc qu'un électron au lieu de deux : il y a une <b>place vide</b>. C'est un ${MOTS.trou} ${src('trou')}.</p>
<div data-hypothese="bore"></div>
<p>Regarde bien : un électron d'une liaison voisine saute dans le trou… et c'est le trou qui a avancé ! Comme une place vide dans une file d'attente : chacun avance d'une place, et la place vide recule.</p>
<p>Un trou fait comme une charge <b>+</b> qui se promène ${src('trouPositif')}. Ce silicium s'appelle du silicium <b>P</b>, comme <b>P</b>ositif ${src('dopantP')}.</p>
<button class="montre" data-action="doper">Montre-moi</button>`,
      entree(app, livre) {
        atelierCristal(app, livre, 'Ajoute du bore', { outils: ['B', 'Si'] });
        hypothesePage(app, livre, {
          id: 'bore', question: 'On pose <b>4</b> bores dans le cristal froid. Qu\'est-ce qui apparaît ?',
          choix: [{ v: 'trous', t: '4 trous', icone: '⭕' }, { v: 'electrons', t: '4 électrons libres', icone: '🟡' }, { v: 'deux', t: '4 trous et 4 électrons libres', icone: '⭕🟡' }, { v: 'rien', t: 'Rien du tout', icone: '➖' }],
          pourquoi: [
            { v: 'manque', t: 'Il manque un électron à chaque bore : une place vide chacun', juste: true },
            { v: 'comme', t: 'Comme le phosphore : un électron libre chacun', retour: 'Le phosphore a un électron de trop ; le bore, un de moins. L\'un donne un électron libre, l\'autre laisse une place vide.' },
          ],
          reponse: 'trous',
          reveler: (v, { restaure }) => { if (!restaure) poser(app, 'B', QUATRE); },
        }, [app.cristal.svg]);
      },
      actions: { doper(app, livre) { apresHypothese(app, livre, () => poser(app, 'B', QUATRE)); } },
    },
    {
      chapitre: 'N et P', titre: 'Branchons la pile',
      texte: `<p>Pose du phosphore ou du bore, puis branche la pile (🔋) : <b style="color:#d0312d">+</b> à gauche, <b>−</b> à droite.</p>
<p>Les électrons libres, chargés « moins », sont attirés par le <b>+</b>. Et les trous ?</p>
<div class="cache" data-quand="pari"><p>Les trous vont vers le <b>−</b>, dans l'autre sens que les électrons. Normal : un trou fait comme une charge +.</p>
<p>Ce qui sort d'un côté rentre de l'autre, par le fil de la pile : un courant passe, bien plus fort qu'avec le silicium pur.</p></div>
<button class="montre" data-action="pile">Montre-moi</button>`,
      entree(app, livre) {
        atelierCristal(app, livre, 'Silicium dopé et pile', { outils: ['B', 'P', 'Si'], boutonPile: true });
        const bp = app.corps.querySelector('[data-pile]');
        app.corps.prepend(pari(app, livre, 'Avec la pile, les trous vont vers…', [{ v: 'plus', t: 'le +' }, { v: 'moins', t: 'le −' }, { v: 'rien', t: 'ils ne bougent pas' }], () => { livre.signaler('pari'); },
          { id: 'trous-pile', reponse: 'moins',
            rappel: 'Les électrons libres, chargés « moins », sont attirés par le +. Un trou, c\'est une place où il manque un électron.',
            pourquoi: [
              { v: 'charge', t: 'Un trou fait comme une charge + : il est attiré par le −', juste: true },
              { v: 'suivent', t: 'Les trous suivent les électrons', retour: 'Les électrons sautent bien vers le +… et à chaque saut, la place vide recule d\'une place : vers le −.' },
            ] }, [bp]));
      },
      actions: { pile(app, livre) { apresHypothese(app, livre, () => { poser(app, 'B', QUATRE); const bp = app.corps.querySelector('[data-pile]'); if (bp.getAttribute('aria-pressed') !== 'true') bp.click(); app.cristal.avancer(150); }); } },
    },
    {
      chapitre: 'Combien ?', titre: 'Combien d\'intrus ?',
      texte: `<p>Sur le dessin, on a mis beaucoup d'intrus pour bien les voir. En vrai, il en faut <b>très peu</b> :</p>
<ul><li>dopage <b>léger</b> : environ <b>1</b> atome ajouté pour <b>100 millions</b> d'atomes de silicium ${src('dopageLeger')} ;</li>
<li>dopage <b>fort</b> : environ <b>1</b> pour <b>10 000</b> ${src('dopageFort')}.</li></ul>
<p>Le carré de l'appli a 10 000 petits points : un seul est orange. C'est le dopage <b>fort</b> ! Pour le dopage léger, il faudrait trouver un seul point orange parmi <b>10 000 carrés comme celui-là</b>.</p>
<p>Et pourtant, il y a tellement d'atomes dans un morceau de silicium : environ 5 suivi de 22 zéros dans un cube de 1 cm de côté ${src('atomesCm3')}.</p>
<div data-hypothese="intrus"></div>
<div class="cache" data-quand="hypothese-intrus"><p>Même 1 sur 100 millions, ça fait ${nombre(DOPANTS_CM3_LEGER / 1e9)} milliards d'intrus par centimètre cube !</p></div>
<button class="montre" data-action="intrus">Montre-moi l'intrus</button>`,
      entree(app, livre) {
        app.vider(); app.titre('1 sur 10 000');
        app.corps.append(carreDixMille(), phrase('Dessin : 100 rangées de 100 points = 10 000 atomes. Un seul intrus (cerclé d\'orange). Zoome si tu ne le vois pas !', 'etiquette'));
        hypothesePage(app, livre, {
          id: 'intrus', question: 'Dopage léger (1 intrus pour 100 millions d\'atomes) : combien d\'intrus dans un cube de silicium de 1 cm de côté ?',
          nombre: { min: 10, max: 1e22, echelle: 'log', depart: 1000, unite: 'intrus',
            reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }, { v: 1e12, t: 'mille milliards' }] },
          tolerance: 10,
          pourquoi: [
            { v: 'diviser', t: 'On divise le nombre d\'atomes par 100 millions', juste: true },
            { v: 'rien', t: '1 sur 100 millions, c\'est presque rien', retour: 'Presque rien… d\'un nombre gigantesque : il en reste énormément.' },
          ],
          reponse: DOPANTS_CM3_LEGER,
          expliquer: () => `5 suivi de 22 zéros, divisé par 100 millions (8 zéros) : 5 suivi de 14 zéros, soit ${joliNombre(DOPANTS_CM3_LEGER)}.`,
        });
      },
      actions: { intrus(app, livre) { app.corps.querySelector('.cercle-intrus').animate([{ strokeWidth: 1.5 }, { strokeWidth: 5 }, { strokeWidth: 1.5 }], { duration: 800, iterations: 3 }); livre.dire('Le voilà, en haut à droite : 1 sur 10 000.', 'bon'); } },
    },
    {
      chapitre: 'Combien ?', titre: 'Électrons rapides, trous lents',
      texte: `<p>Les électrons libres et les trous avancent-ils aussi vite ? Pour qu'un trou avance, il faut qu'un électron saute d'une liaison à l'autre, pas à pas. L'électron libre, lui, file directement.</p>
<div data-hypothese="mobilite"></div>
<div class="cache" data-quand="hypothese-mobilite"><p>Dans le silicium, les électrons avancent environ <b>deux fois</b> plus facilement que les trous ${src('mobiliteElectrons')} ${src('mobiliteTrous')}.</p>
<p>Conséquence : à dopage égal, le silicium N conduit à peu près <b>deux fois mieux</b> que le silicium P. Tu pourras le vérifier dans l'atelier ${LIENS.livre('atelier-puce', 'Construis tes composants')}.</p>
<p>Le graphique compare les deux. Ouvre « Comment lire » si tu veux de l'aide.</p></div>`,
      entree(app, livre) {
        app.vider(); app.titre('Qui va le plus vite dans le silicium ?');
        const max = 1200, L = 520, g = 120;
        const X = (v) => g + (v / max) * (L - g - 20);
        const S = s('svg', { class: 'graphe-sci', viewBox: `0 0 ${L} 190`, role: 'img', 'aria-label': `graphique en barres : électrons ${F.mobiliteElectrons.v}, trous ${F.mobiliteTrous.v}` });
        for (const v of [0, 200, 400, 600, 800, 1000, 1200]) S.append(s('line', { x1: X(v), x2: X(v), y1: 20, y2: 130, class: 'grille', stroke: '#e6dcc6' }), s('text', { x: X(v), y: 148, 'text-anchor': 'middle', class: 'grad', texte: nombre(v) }));
        [[F.mobiliteElectrons.v, 'électrons', '#ffcf33'], [F.mobiliteTrous.v, 'trous', '#f3b0ae']].forEach(([v, nom, c], k) => {
          const y = 34 + k * 50;
          S.append(s('text', { x: g - 8, y: y + 22, 'text-anchor': 'end', class: 'titre-axe', texte: nom }), s('rect', { x: g, y, width: X(v) - g, height: 34, fill: c, stroke: '#5a4a2a', 'data-barre': nom, style: 'cursor:pointer', onclick: () => { lu.innerHTML = `La barre des <b>${nom}</b> s'arrête à <b>${nombre(v)}</b> : ${k ? 'les trous avancent moins facilement.' : 'les électrons libres avancent le plus facilement.'}`; } }), s('text', { x: X(v) + 6, y: y + 23, class: 'grad', texte: nombre(v) }));
        });
        S.append(s('text', { x: (g + L) / 2, y: 180, 'text-anchor': 'middle', class: 'titre-axe', texte: 'facilité à avancer (« mobilité », en cm² par volt et par seconde) →' }));
        const lu = phrase('Touche une barre pour la lire.');
        const graphique = el('div', { class: 'hyp-flou-puce' });
        app.corps.append(graphique);
        graphique.append(S, lu, aideLecture([
          'Chaque barre est un porteur de charge : en haut les électrons libres, en bas les trous.',
          'Plus la barre est <b>longue</b>, plus le porteur avance facilement quand la pile pousse.',
          'Les nombres sous les barres sont une règle : on lit où s\'arrête le bout de chaque barre.',
          `Les électrons arrivent vers ${nombre(F.mobiliteElectrons.v)}, les trous vers ${nombre(F.mobiliteTrous.v)} : ${nombre(F.mobiliteElectrons.v)} ÷ ${nombre(F.mobiliteTrous.v)} ≈ ${nombre(RAPPORT_VITESSES, 1)}, un peu plus du double.`,
          'L\'unité (cm² par volt et par seconde) est une unité de grands : retiens seulement que la barre des électrons est deux fois plus longue.',
        ]));
        hypothesePage(app, livre, {
          id: 'mobilite', question: 'Dans le silicium, qui avance le plus facilement quand la pile pousse ?',
          choix: [{ v: 'electrons', t: 'Les électrons libres', icone: '🟡' }, { v: 'trous', t: 'Les trous', icone: '⭕' }, { v: 'pareil', t: 'Pareil', icone: '⚖️' }],
          pourquoi: [
            { v: 'direct', t: 'L\'électron libre file directement, le trou avance pas à pas', juste: true },
            { v: 'memes', t: 'Ce sont toujours des électrons qui bougent : pareil', retour: 'Ce sont bien des électrons qui bougent dans les deux cas… mais pour le trou, ils sautent l\'un après l\'autre, et ça ralentit.' },
          ],
          reponse: 'electrons',
          expliquer: () => `Les électrons avancent environ ${nombre(RAPPORT_VITESSES, 1)} fois plus facilement : regarde les barres.`,
          reveler: () => { graphique.classList.remove('hyp-flou-puce'); },
        }, [graphique]);
      },
    },
    {
      chapitre: 'À retenir', titre: 'N, P… et la chimie',
      texte: `<ul><li><b>N</b> : on ajoute un atome à <b>5</b> électrons dehors (phosphore) → des <b>électrons libres</b>.</li>
<li><b>P</b> : on ajoute un atome à <b>3</b> électrons dehors (bore) → des <b>trous</b>.</li>
<li>Très peu d'intrus suffisent : entre 1 pour 10 000 et 1 pour 100 millions.</li></ul>
<p>🧪 <b>Le clin d'œil de la chimie :</b> et si on mélangeait moitié colonne 13 et moitié colonne 15 ? En moyenne, 4 électrons dehors, comme le silicium ! C'est l'arséniure de gallium : gallium (13) + arsenic (15). Ces matériaux « 13 + 15 » sont justement ceux des LED ${src('siIndirect')} ${src('gapDirectLED')}. Voir ${LIENS.gallium} et ${LIENS.arsenic}, et joue avec les électrons du dehors dans ${LIENS.chimie}.</p>
${modele('Notre animation simplifie : en vrai, il faut un tout petit peu de chaleur pour que le phosphore lâche son électron (à la température d\'une pièce, c\'est le cas presque toujours), et les trous ne sont pas des objets, juste des places vides qui se déplacent. Les grands utilisent un modèle plus précis ; celui-ci est faux dans les détails mais utile : il prévoit juste ce que fera la diode. ' + LIENS.vraiUtile)}
<p>Suite : que se passe-t-il quand une zone N touche une zone P ? ${LIENS.livre('jonction-pn', 'La jonction PN : la diode')}.</p>`,
      entree(app, livre) { atelierCristal(app, livre, 'Joue librement', { outils: ['P', 'B', 'Si'], boutonPile: true }); },
    },
  ],
};
