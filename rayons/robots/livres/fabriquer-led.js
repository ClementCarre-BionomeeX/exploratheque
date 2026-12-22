// SPDX-License-Identifier: LGPL-3.0-or-later
// Fiche à fabriquer « Allumer une LED » : le matériel, le banc d'essai (piles, couleur, résistance, sens),
// le calcul de la résistance, la fiche de montage à cocher et à imprimer.
// La LED suit un modèle à seuil (dit dans le livre) : sous sa tension, rien ; au-dessus, elle « prend » sa tension
// et la résistance fixe le courant. Les tensions des LED sont prises dans les fourchettes sourcées.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, schema, securite, grands, s, mot, fixe, etapes, boutonImprimer, symbolePile, piece, avantDeVoir } from '../moteurs/dessins.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { F, V, src } from '../moteurs/faits.js';
import * as C from '../moteurs/calculs.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const LED = mot('LED', 'Diode électroluminescente : une toute petite lampe qui ne laisse passer le courant que dans un sens, et qui s\'allume quand il passe.');
const RESISTANCE = mot('résistance', 'Un petit composant qui freine le courant, comme un tuyau étroit freine l\'eau. Sa valeur se mesure en ohms (Ω).');
const SEUIL = mot('seuil', 'La tension minimum pour que la LED s\'allume. En dessous, rien ne passe.');
const MA = mot('mA', 'Milliampère : un millième d\'ampère. L\'ampère mesure combien de courant passe.');
// tension « prise » par chaque LED dans le modèle : une valeur dans la fourchette de la source
export const COULEURS = {
  rouge: { tension: 2.0, min: F.ledRouge.v[0], max: F.ledRouge.v[1], fill: '#e53b2f', src: 'ledRouge' },
  bleue: { tension: 3.0, min: F.ledBleue.v[0], max: F.ledBleue.v[1], fill: '#3d7be0', src: 'ledBleue' },
};
const COURANT_DOUX = 10; // mA : on vise ce courant, bien sous le maximum courant de 20 mA

// `garde: false` (la page 1 et le défi imposent leurs réglages) : le banc ne remplace pas les réglages gardés de l'enfant
function banc(app, livre, { avecDefi = false, garde = !avecDefi } = {}) {
  app.vider(); app.titre(avecDefi ? 'Défi : la bonne résistance' : 'Le banc d\'essai de la LED');
  const etat = livre.lire('banc', { piles: 2, couleur: 'rouge', ohms: 220, retournee: false });
  const W = 500, H = 250;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un boîtier de piles, une résistance et une LED reliés en boucle' }), W, H);
  const zone = s('g'); S.append(zone);
  const sortie = el('div'); const info = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  // le défi (hypothèse d'abord) : la résistance se choisit par le calcul, le courant reste caché jusqu'à la vérification
  const defiEtat = { fait: false };
  const cache = () => avecDefi && !defiEtat.fait;
  function courant() {
    if (etat.retournee) return 0;
    return C.courantLED(etat.piles * V.pile, COULEURS[etat.couleur].tension, etat.ohms);
  }
  function dessiner() {
    const c = COULEURS[etat.couleur], i = courant(), u = etat.piles * V.pile;
    const trop = i > V.ledCourantMax;
    const cl = `fil-rob${i > 0 ? ' courant' : ''}`;
    const xs = Array.from({ length: etat.piles }, (_, k) => 130 + k * 44);
    zone.replaceChildren(
      s('path', { d: `M${xs[0] - 4} 200 H60 V60 H180`, class: cl }), s('path', { d: 'M260 60 H380 V100', class: cl }), s('path', { d: `M380 146 V200 H${xs[xs.length - 1] + 4}`, class: cl }),
      ...xs.slice(1).map((x) => s('path', { d: `M${x - 40} 200 H${x - 4}`, class: cl })),
      // la résistance (rectangle à bandes)
      piece(s('g', {}, s('rect', { x: 180, y: 50, width: 80, height: 20, rx: 8, fill: '#e8d3a6', stroke: '#8a6a3a', 'stroke-width': 2 }),
        ...[200, 214, 228].map((x) => s('rect', { x, y: 50, width: 6, height: 20, fill: '#7a4a2a' }))), 'résistance', '180,60 260,60', i > 0), s('text', { x: 220, y: 40, 'text-anchor': 'middle', class: 'etiq-rob', texte: `résistance ${nombre(etat.ohms, 0)} Ω` }),
      // la LED
      s('circle', { cx: 380, cy: 130, r: 34, fill: c.fill, opacity: i > 0 ? Math.min(0.85, 0.15 + i / 30) : 0, class: 'halo-led' }),
      piece(s('path', { d: 'M366 118 Q366 100 380 100 Q394 100 394 118 V146 H366 Z', fill: c.fill, stroke: '#333', 'stroke-width': 1.5, opacity: i > 0 ? 1 : 0.55 }), 'LED', '380,100 380,146', i > 0),
      s('text', { x: 340, y: 120, 'text-anchor': 'end', class: 'etiq-rob', texte: etat.retournee ? 'LED (à l\'envers)' : 'LED' }),
      s('text', { x: 340, y: 136, 'text-anchor': 'end', class: 'etiq-rob petit', texte: etat.retournee ? 'patte longue vers le −' : 'patte longue vers le +' }),
      ...Array.from({ length: etat.piles }, (_, k) => symbolePile(130 + k * 44, 200, { courant: i > 0, etiquette: k === 0 ? `${etat.piles} pile${etat.piles > 1 ? 's' : ''} : ${fixe(u, 1)} V` : '' })));
    sortie.replaceChildren(grands([['piles', `${fixe(u, 1)} V`], ['LED', `${etat.couleur} (${fixe(c.tension, 1)} V)`], ['résistance', `${nombre(etat.ohms, 0)} Ω`], ['courant', cache() ? '? mA' : `${nombre(i, 1)} mA`]]));
    info.innerHTML = cache() ? 'Le courant reste caché : calcule la résistance, choisis-la, puis vérifie.' : etat.retournee ? 'La LED est à l\'envers : elle ne laisse rien passer. Rien ne s\'allume, mais rien ne casse (avec des piles, la tension reste petite).'
      : i === 0 ? `La pile ne pousse pas assez : il faut plus que le ${SEUIL} de la LED (${fixe(c.tension, 1)} V ici).`
      : trop ? `🔥 ${nombre(i, 0)} mA, c'est trop pour une petite LED (souvent au plus ${V.ledCourantMax} mA). Elle chaufferait et grillerait : prends une résistance plus grande.`
      : `💡 La LED brille avec ${nombre(i, 1)} mA. ${i < 3 ? 'Un peu faible.' : 'Parfait.'}`;
    if (garde) livre.garder('banc', etat);
    livre.signaler('banc', { i, ...etat });
  }
  const choix = (cle, valeurs, nom) => el('div', { class: 'choix-dents' }, el('b', {}, nom), el('div', { class: 'rangee' }, ...valeurs.map(([v, t]) => el('button', { class: 'petit', 'aria-pressed': String(etat[cle] === v), onclick: (e) => { etat[cle] = v; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); dessiner(); } }, t))));
  const zoneDefi = el('p', { class: 'q-rob' });
  const DEFIS = [{ piles: 2, couleur: 'rouge' }, { piles: 3, couleur: 'bleue' }, { piles: 3, couleur: 'rouge' }];
  let kDefi = livre.lire('kDefiLED', 0) % DEFIS.length;
  const choixOhms = choix('ohms', C.E12.filter((x) => x >= 47 && x <= 1000).map((x) => [x, `${x} Ω`]), 'Résistance :');
  const verif = el('button', { class: 'principal', onclick: () => verifierDefi() }, '🔒 Je vérifie ma résistance');
  const suivant = el('button', { hidden: true, onclick: () => { kDefi = (kDefi + 1) % DEFIS.length; livre.garder('kDefiLED', kDefi); poserDefi(); } }, 'Défi suivant ▶');
  const verdict = el('div', { 'aria-live': 'polite' });
  const poserDefi = () => {
    const d = DEFIS[kDefi];
    Object.assign(etat, { piles: d.piles, couleur: d.couleur, retournee: false });
    defiEtat.fait = false; verif.disabled = false; suivant.hidden = true; verdict.replaceChildren();
    for (const b of choixOhms.querySelectorAll('button')) b.disabled = false;
    zoneDefi.innerHTML = `🎯 Avec <b>${d.piles} piles</b> et une LED <b>${d.couleur}</b>, quelle est la plus petite résistance de la boîte qui donne au plus <b>${COURANT_DOUX} mA</b> ? Calcule, choisis, puis vérifie : une seule fois !`;
    dessiner();
  };
  function verifierDefi(montre = false) {
    if (defiEtat.fait) return false;
    const d = DEFIS[kDefi], u = d.piles * V.pile, t = COULEURS[d.couleur].tension;
    const bonne = C.resistanceBoite(u, t, COURANT_DOUX), exacte = C.resistanceLED(u, t, COURANT_DOUX);
    if (montre) etat.ohms = bonne;
    defiEtat.fait = true; verif.disabled = true; suivant.hidden = false;
    for (const b of choixOhms.querySelectorAll('button')) { b.disabled = true; b.setAttribute('aria-pressed', String(+b.textContent.split(' ')[0] === etat.ohms)); }
    dessiner();
    const ok = etat.ohms === bonne, i = C.courantLED(u, t, etat.ohms);
    const calcul = `Le calcul : (${fixe(u, 1)} − ${fixe(t, 1)}) ÷ ${nombre(COURANT_DOUX / 1000, 2)} = ${nombre(exacte, 0)} Ω${bonne !== exacte ? `, et la boîte n'a pas cette valeur : on prend celle juste au-dessus, <b>${bonne} Ω</b>` : ` : la boîte l'a, <b>${bonne} Ω</b>`}.`;
    const html = montre ? `👀 ${calcul}`
      : ok ? `Ton choix : <b>${etat.ohms} Ω</b>, ${nombre(i, 1)} mA. C'est exactement la bonne ! ${calcul}`
        : etat.ohms < bonne ? `Ton choix : <b>${etat.ohms} Ω</b> laisse passer ${nombre(i, 1)} mA, plus que les ${COURANT_DOUX} mA voulus${i > V.ledCourantMax ? ' (et même trop pour la LED)' : ''}. ${calcul}`
          : `Ton choix : <b>${etat.ohms} Ω</b> donne ${nombre(i, 1)} mA : sans risque, la LED brille un peu moins. Mais une plus petite marchait aussi. ${calcul}`;
    verdict.replaceChildren(el('p', { class: `verdict-rob${ok ? ' proche' : ''}`, html }));
    if (!montre) noterHypothese(livre, { id: `led-${kDefi}`, question: `Résistance pour ${d.piles} piles et une LED ${d.couleur}`, pari: `${etat.ohms} Ω`, reponse: `${bonne} Ω`, proche: ok });
    if (ok && !montre) livre.reussir(`led-${kDefi}`);
    livre.signaler('defiLED', { ok });
    return ok;
  }
  app.corps.append(S, sortie, info, ...(avecDefi ? [zoneDefi, choixOhms, el('div', { class: 'rangee' }, verif, suivant), verdict] : [
    choix('piles', [[1, '1 pile'], [2, '2 piles'], [3, '3 piles']], 'Piles :'),
    choix('couleur', [['rouge', 'rouge'], ['bleue', 'bleue']], 'LED :'),
    choixOhms,
    el('div', { class: 'rangee' }, el('button', { onclick: () => { etat.retournee = !etat.retournee; dessiner(); } }, '🔄 Retourner la LED'))]),
    el('p', { class: 'etiquette' }, `Modèle simple « à seuil » : une LED ${etat.couleur === 'rouge' ? 'rouge' : 'bleue'} prend toujours la même tension (rouge ${fixe(COULEURS.rouge.tension, 1)} V, bleue ${fixe(COULEURS.bleue.tension, 1)} V : des valeurs typiques dans les fourchettes de Wikipédia). Une vraie LED est un peu plus compliquée, et les piles un peu moins régulières.`));
  app.banc = {
    regler(e) { Object.assign(etat, e); dessiner(); },
    resoudre: () => verifierDefi(true),
    verifier: () => verifierDefi(),
    boutons: () => [...app.corps.querySelectorAll('button')],
  };
  if (avecDefi) poserDefi();
  else dessiner();
}

const ETAPES = [
  'Un adulte vérifie le matériel : 2 piles AA dans un boîtier à fils, une LED rouge, une résistance de 100 Ω (ou un peu plus), et si possible une plaque d\'essai et des fils.',
  'Repère les deux pattes de la LED : la plus <b>longue</b> est le + (en général). Le côté plat du bord de la LED montre le −.',
  'Relie le fil rouge (+) du boîtier à un bout de la résistance.',
  'Relie l\'autre bout de la résistance à la patte longue de la LED.',
  'Relie la patte courte de la LED au fil noir (−) du boîtier.',
  'La LED s\'allume ? Bravo ! Sinon, retourne la LED : elle ne marche que dans un sens.',
  'Essaie une résistance plus grande (220 Ω, 470 Ω) : la LED brille moins. Note ce que tu vois dans ton carnet.',
  'Quand tu as fini, débranche les piles.',
];

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Allumer une LED',
  sousTitre: 'fiche à fabriquer : piles, résistance, LED',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Une petite lampe très économe',
      texte: `<p>La ${LED} est partout : voyants des appareils, lampes de poche, écrans. Les premières LED pratiques datent de ${F.led1962.v} ${src('led1962')}.</p>
        <p>Pour l'allumer, il faut deux choses :</p>
        <ul><li>assez de tension : chaque LED a un ${SEUIL}. Une LED rouge demande entre ${fixe(F.ledRouge.v[0], 2)} et ${fixe(F.ledRouge.v[1], 2)} V ${src('ledRouge')}, une bleue entre ${fixe(F.ledBleue.v[0], 2)} et ${fixe(F.ledBleue.v[1], 1)} V ${src('ledBleue')} ;</li>
        <li>pas trop de courant : une ${RESISTANCE} en file avec elle sert à freiner ${src('ledResistance')}. Une petite LED supporte souvent jusqu'à environ ${V.ledCourantMax} ${MA} ${src('ledCourant')}.</li></ul>
        <p>Au banc d'essai, deux piles et une résistance de 220 Ω allument la LED rouge. Une hypothèse : une seule pile suffit-elle ?</p>
        <div data-hypothese="une-pile"></div>
        <div data-quand="hypothese-une-pile" class="cache"><button class="montre" data-action="une">1 pile</button> <button class="montre" data-action="deux">2 piles + 220 Ω</button></div>`,
      entree: (app, livre) => {
        banc(app, livre, { garde: false });
        app.banc.regler({ piles: 2, couleur: 'rouge', ohms: 220, retournee: false });
        avantDeVoir(livre, {
          id: 'une-pile', question: `Avec <b>une seule pile</b> (${fixe(V.pile, 1)} V), la LED rouge…`,
          rappel: [`Une LED rouge demande entre ${fixe(F.ledRouge.v[0], 2)} et ${fixe(F.ledRouge.v[1], 2)} V : c'est son seuil.`, `Une pile AA : ${fixe(V.pile, 1)} V.`],
          choix: [{ v: 'oui', t: 's\'allume', icone: '💡' }, { v: 'non', t: 'ne s\'allume pas', icone: '⚫' }, { v: 'grille', t: 'grille', icone: '🔥' }],
          pourquoi: [
            { v: 'seuil', t: `${fixe(V.pile, 1)} V, c'est moins que son seuil`, juste: true },
            { v: 'peu', t: 'Une petite LED n\'a besoin que d\'un tout petit peu d\'électricité', retour: 'Elle a besoin de peu de courant, oui… mais d\'une tension minimum : son seuil.' },
          ],
          reponse: 'non', reveler: () => app.banc.regler({ piles: 1, couleur: 'rouge', retournee: false }),
          expliquer: () => 'La pile ne pousse pas assez fort : en dessous du seuil, rien ne passe. Avec deux piles (3 V), on dépasse le seuil.',
        }, { bloques: app.banc.boutons() });
      },
      actions: { une: (app) => app.banc.regler({ piles: 1, couleur: 'rouge', retournee: false }), deux: (app) => app.banc.regler({ piles: 2, couleur: 'rouge', ohms: 220, retournee: false }) },
    },
    {
      titre: 'Une LED a un sens',
      texte: `<p>Une LED est une <b>diode</b> : elle ne laisse passer le courant que dans un sens. Branchée à l'envers, rien ne passe et rien ne s'allume ${src('ledSens')}.</p>
        <p>Pour la reconnaître : la patte la plus longue va (en général) vers le +.</p>
        <button class="montre" data-action="retourner">Retourne la LED</button>
        <p>Pas de panique si tu te trompes : avec deux piles, une LED à l'envers ne risque rien. Il suffit de la retourner.</p>`,
      entree: (app, livre) => banc(app, livre),
      actions: { retourner: (app) => app.banc.regler({ retournee: true }) },
    },
    {
      titre: 'Calculer la résistance',
      texte: `<p>La pile pousse avec ${fixe(2 * V.pile, 1)} V (deux piles). La LED rouge en prend environ ${fixe(COULEURS.rouge.tension, 1)} V. Il reste ${fixe(2 * V.pile - COULEURS.rouge.tension, 1)} V pour la résistance.</p>
        <p>La règle des électriciens (la <b>loi d'Ohm</b>) : <b>résistance = tension ÷ courant</b>. Pour ${COURANT_DOUX} mA, c'est-à-dire ${nombre(COURANT_DOUX / 1000, 2)} A :</p>
        <p class="q-rob">${fixe(2 * V.pile - COULEURS.rouge.tension, 1)} ÷ ${nombre(COURANT_DOUX / 1000, 2)} = <b>${nombre(C.resistanceLED(2 * V.pile, COULEURS.rouge.tension, COURANT_DOUX), 0)} Ω</b></p>
        <p>Si la boîte n'a pas la valeur exacte, on prend la valeur juste <b>au-dessus</b> : un peu moins de lumière, mais aucun risque.</p>
        <p>À droite, les défis : la boîte de résistances, et le courant caché jusqu'à ce que tu vérifies. Une seule vérification par défi !</p>
        <button class="montre" data-action="aide">Montre-moi la réponse du défi</button>`,
      entree: (app, livre) => banc(app, livre, { avecDefi: true }),
      actions: { aide: (app) => app.banc.resoudre() },
    },
    {
      chapitre: 'Fabriquer',
      titre: 'La fiche de montage',
      texte: `<p><b>Matériel :</b> 2 piles AA et un boîtier à fils, 1 LED rouge, 1 résistance de 100 Ω (ou 150, 220 Ω), une plaque d'essai et des fils (ou des pinces crocodile).</p>
        <ol>${ETAPES.map((e) => `<li>${e}</li>`).join('')}</ol>
        ${securite(`Jamais la prise du mur. On ne relie jamais directement le + et le − du boîtier : il y a toujours la LED et sa résistance au milieu. Lis <a href="livre.html?l=robots/securite">la sécurité</a> avec l'adulte.`)}`,
      entree: (app, livre) => {
        app.vider(); app.titre('À cocher pendant le montage');
        app.corps.append(etapes(ETAPES, livre, 'etapes', () => { livre.reussir('montage'); livre.signaler('fini'); }), el('div', { class: 'rangee' }, boutonImprimer()), figure('led', 'Une LED rouge de 5 mm : la patte la plus longue est le +.'));
      },
    },
    {
      titre: 'Et après ?',
      texte: `<p>Tu sais allumer une LED. Pour la faire <b>clignoter</b> toute seule, il faut un petit cerveau électronique : voir <a href="livre.html?l=robots/aller-plus-loin">Pour aller plus loin</a>.</p>
        <p>Les livres de la planche « L'électricité » expliquent tout ce qui se passe dans ta boucle : <a href="livre.html?l=robots/circuit">Le circuit qui fait le tour</a>, <a href="livre.html?l=robots/tension-courant">Pousser et couler</a>, <a href="livre.html?l=robots/composants">La boîte des composants</a>, et tu peux essayer ton montage dans <a href="livre.html?l=robots/labo-circuits">Le labo des circuits</a>.</p>
        <p>Idée d'expérience pour ton carnet : avec 2 piles, essaie 100 Ω, 220 Ω et 470 Ω. Le modèle prédit ${nombre(C.courantLED(2 * V.pile, COULEURS.rouge.tension, 100), 0)} mA, ${nombre(C.courantLED(2 * V.pile, COULEURS.rouge.tension, 220), 1)} mA et ${nombre(C.courantLED(2 * V.pile, COULEURS.rouge.tension, 470), 1)} mA. Est-ce que la LED brille moins à chaque fois ?</p>`,
      entree: (app, livre) => banc(app, livre),
    },
  ],
};
