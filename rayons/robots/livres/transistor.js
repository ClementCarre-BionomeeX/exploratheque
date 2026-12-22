// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le transistor, un robinet à électrons » (planche 🔬 Dans la puce) : le NPN (deux jonctions et une base fine),
// le robinet de base, l'amplification (× β), l'interrupteur, la base trop épaisse, le MOSFET des puces, des milliards.
import { el, nombre } from '../../../commun/outils.js';
import { appli, modele, phrase, pari, hypothesePage, apresHypothese, MOTS, LIENS, reglette, photo } from '../puce/dessins.js';
import { F, src } from '../puce/faits.js';
import { creerNPN, creerMOSFET, IB_MAX, micro, milli, TRANSISTOR_LIVRE } from '../puce/transistor.js';
import { analyser, courantCollecteur, BETA, PILE_TRANSISTOR, R_CHARGE } from '../puce/composant.js';
import { graphe } from '../../science/modeles/dessins.js';
import { s } from '../puce/dessins.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Combien d'années pour compter 184 milliards à un par seconde (année de 365,25 jours) */
export const ANNEES_COMPTER = Math.round((F.transistorsM3.v[1] * 1e9) / (365.25 * 24 * 3600));
export const PLAFOND = courantCollecteur(TRANSISTOR_LIVRE, 1); // le courant le plus fort que permet le circuit (pile + LED)

function banc(app, livre, titre, { robinet = true, transistor = TRANSISTOR_LIVRE } = {}) {
  app.vider(); app.titre(titre);
  const info = phrase('');
  const T = creerNPN(app.corps, { transistor, quand: (ev, d) => {
    info.innerHTML = `Courant de base : <b>${micro(d.Ib)}</b> → courant du collecteur : <b>${milli(d.Ic)}</b>${d.Ib > 0 && d.Ic > 0 ? (d.Ic < PLAFOND - 1e-9 ? ` (${nombre(d.Ic / d.Ib, 0)} fois plus)` : ' (le maximum : le robinet est grand ouvert, c\'est la pile et la LED qui limitent)') : ''}. ${d.allume ? '💡 La LED est allumée.' : 'La LED est éteinte.'}`;
    if (d.Ib === 0) livre.signaler('ferme'); else if (d.allume) livre.signaler('ouvert', d);
    if (app.graphe) app.graphe.point(d.Ib, d.Ic);
  } });
  app.arreter = () => T.detruire();
  app.npn = T;
  if (robinet) {
    app.robinet = reglette('🚰 Robinet de base :', { min: 0, max: IB_MAX * 1e6, pas: 5, valeur: 0, format: (x) => `${x} µA`, change: (x) => T.base(x * 1e-6) });
    app.corps.append(app.robinet.boite);
  }
  app.corps.append(info);
  T.base(0);
}

/** Le graphique « courant du collecteur selon le courant de base » */
function grapheTransistor(app) {
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: IB_MAX * 1e6, titre: 'courant de base (microampères)', format: (v) => nombre(v, 0) }, y: { min: 0, max: 15, titre: 'courant du collecteur (mA)', format: (v) => nombre(v, 0) }, aide: [
    'En bas : combien on ouvre le robinet, c\'est-à-dire le petit courant qui entre par la base, en microampères (millionièmes d\'ampère).',
    'En hauteur : le gros courant qui passe dans la LED, du collecteur à l\'émetteur, en milliampères (millièmes d\'ampère : mille fois plus gros qu\'un microampère).',
    `La ligne bleue monte d'abord tout droit : chaque microampère de base laisse passer ${BETA} microampères de plus au collecteur. C'est l'amplification.`,
    'Puis elle devient plate : le robinet est grand ouvert, c\'est maintenant la pile et la LED qui limitent le courant. Le transistor est un interrupteur fermé.',
    'Le point rouge, c\'est ton réglage. Touche le graphique : une phrase te dit ce qu\'il raconte à cet endroit.',
  ] });
  const pts = [];
  for (let k = 0; k <= 150; k++) { const Ib = (k / 150) * IB_MAX; pts.push(`${G.X(Ib * 1e6).toFixed(1)},${G.Y(courantCollecteur(TRANSISTOR_LIVRE, Ib) * 1000).toFixed(1)}`); }
  const point = s('circle', { r: 8, fill: '#d0312d', stroke: '#fff', 'stroke-width': 2.5 });
  G.couche.append(s('path', { d: `M${pts.join(' L')}`, fill: 'none', stroke: '#2f6db5', 'stroke-width': 3.5 }), point);
  const phraseDe = (Ib) => { const Ic = courantCollecteur(TRANSISTOR_LIVRE, Ib); return `Avec ${micro(Ib)} dans la base, il passe ${milli(Ic)} dans la LED${Ic >= PLAFOND - 1e-9 && Ib > 0 ? ' : c\'est le maximum, le robinet est grand ouvert' : ''}.`; };
  G.S.addEventListener('click', (ev) => {
    const p = G.S.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(G.S.getScreenCTM().inverse());
    let a = 0, b = IB_MAX * 1e6;
    for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (G.X(m) < q.x) a = m; else b = m; }
    G.lire(`👆 ${phraseDe(Math.round(a / 5) * 5e-6)}`);
  });
  app.graphe = { point(Ib, Ic) { point.setAttribute('cx', G.X(Ib * 1e6)); point.setAttribute('cy', G.Y(Ic * 1000)); G.lire(phraseDe(Ib)); } };
  app.corps.append(G.boite);
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le transistor, un robinet à électrons',
  sousTitre: 'un petit courant qui en commande un gros',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le NPN', titre: 'Deux jonctions dos à dos',
      texte: `<p>Empilons trois zones : <b>N</b>, puis une zone <b>P très fine</b>, puis encore <b>N</b>. C'est un ${MOTS.transistor} <b>NPN</b> ${src('npnMince')}.</p>
<p>Ses trois pattes ont des noms :</p>
<ul><li>l'<b>émetteur</b> (N, en bas) : il envoie les électrons ;</li>
<li>la <b>base</b> (P, la tranche fine du milieu) : le robinet ;</li>
<li>le <b>collecteur</b> (N, en haut) : il récolte les électrons.</li></ul>
<p>Le premier transistor a été inventé en ${F.transistor1947.v[0]} par trois chercheurs, John Bardeen, Walter Brattain et William Shockley, qui ont reçu le prix Nobel de physique en ${F.transistor1947.v[1]} ${src('transistor1947')}.</p>`,
      entree(app) { app.vider(); app.titre('Le tout premier transistor'); app.corps.append(photo('premier-transistor', 'Une copie du premier transistor (1947) : un morceau de germanium touché par deux pointes d\'or.')); },
    },
    {
      chapitre: 'Le NPN', titre: 'Robinet fermé',
      texte: `<p>Voici notre transistor dans un circuit : une pile de 4,5 V et une LED, branchées entre le collecteur et l'émetteur.</p>
<p>Le robinet de base est <b>fermé</b> : aucun courant n'entre par la base.</p>
<div class="cache" data-quand="pari"><p>La LED reste éteinte. Entre le collecteur et l'émetteur, il y a deux jonctions dos à dos (N-P et P-N). Dans quel sens qu'on pousse, l'une des deux est <b>à l'envers</b> : sa zone vide bloque tout. Tu l'as vu dans ${LIENS.livre('jonction-pn', 'La jonction PN')}.</p></div>`,
      entree(app, livre) {
        banc(app, livre, 'Transistor NPN, robinet fermé', { robinet: false });
        app.corps.prepend(pari(app, livre, 'La LED s\'allume-t-elle ?', [{ v: 'oui', t: 'Oui' }, { v: 'non', t: 'Non' }], () => { livre.signaler('pari'); },
          { id: 'robinet-ferme', reponse: 'non',
            rappel: 'Du collecteur à l\'émetteur : N, P, N. Deux jonctions dos à dos. Une jonction ne laisse passer que dans un sens.',
            pourquoi: [
              { v: 'envers', t: 'Dans quel sens qu\'on pousse, une des deux jonctions est à l\'envers', juste: true },
              { v: 'pile', t: 'La pile de 4,5 V pousse assez fort', retour: 'Assez fort pour une jonction dans le bon sens… mais l\'autre est à l\'envers, et elle bloque tout.' },
            ] }));
      },
    },
    {
      chapitre: 'Le NPN', titre: 'Ouvre le robinet',
      texte: `<p>Ouvre un peu le robinet : un tout petit courant entre par la base.</p>
<p>Il pousse des électrons de l'émetteur dans la base. Mais la base est si <b>fine</b> que presque tous la traversent sans trouver de trou, et filent dans le collecteur : un gros courant passe dans la LED !</p>
<p>Le courant du collecteur est environ β fois le courant de base ${src('betaFois')}. Ce β (la lettre grecque « bêta ») vaut souvent ${F.beta100.v} ou plus ${src('beta100')} : dans notre transistor, β = ${BETA}.</p>
<div data-hypothese="beta"></div>
<div class="cache" data-quand="hypothese-beta"><p>Seulement 1 électron sur ${BETA} environ sort par la base ; les autres vont au collecteur. (Sur le dessin, on en montre un peu plus sortir par la base, sinon tu ne le verrais jamais.)</p></div>
<button class="montre" data-action="ouvrir">Montre-moi</button>`,
      entree(app, livre) {
        banc(app, livre, 'Ouvre le robinet de base');
        hypothesePage(app, livre, {
          id: 'beta', question: 'Avec <b>50 µA</b> dans la base, combien de milliampères passeront dans la LED ?',
          rappel: [`Courant du collecteur ≈ β × courant de base, et ici β = ${BETA}.`, '1 mA = 1 000 µA.'],
          nombre: { min: 0, max: 20, pas: 0.05, depart: 0.5, unite: 'mA', format: (x) => nombre(x, 2) }, tolerance: 0.5,
          pourquoi: [
            { v: 'fois', t: `${BETA} × 50 µA, puis en mA`, juste: true },
            { v: 'pareil', t: 'Ce qui entre par la base ressort par la LED : 0,05 mA', retour: `Le courant de base ne fait qu'ouvrir le robinet : c'est la pile qui fournit le gros courant, ${BETA} fois plus.` },
          ],
          reponse: courantCollecteur(TRANSISTOR_LIVRE, 50e-6) * 1000,
          reveler: (v, { restaure }) => { if (!restaure) app.robinet.mettre(50); },
        }, [app.robinet.entree]);
      },
      actions: { ouvrir(app, livre) { apresHypothese(app, livre, () => app.robinet.mettre(50)); } },
    },
    {
      chapitre: 'À quoi ça sert', titre: 'Amplifier',
      texte: `<p>Le graphique montre le courant du collecteur pour chaque réglage du robinet.</p>
<p>Au début, la ligne monte tout droit : <b>50</b> µA dans la base donnent <b>${milli(courantCollecteur(TRANSISTOR_LIVRE, 50e-6))}</b> dans la LED, ${BETA} fois plus. Un signal faible devient un signal fort : c'est <b>amplifier</b> ${src('ampli100')}.</p>
<p>C'est ce qui se passe dans un haut-parleur : le petit signal du téléphone, amplifié, fait bouger la membrane.</p>
<div data-hypothese="plafond"></div>
<div class="cache" data-quand="hypothese-plafond"><p>Puis la ligne devient plate, à ${milli(PLAFOND)} : même grand ouvert, le transistor ne peut pas laisser passer plus que ce que permettent la pile et la LED.</p></div>
<button class="montre" data-action="cinquante">Montre-moi 50 µA</button>`,
      entree(app, livre) {
        banc(app, livre, 'Amplifier : × ' + BETA); grapheTransistor(app); app.npn.base(0);
        const graphique = app.corps.lastElementChild;
        graphique.classList.add('hyp-flou-puce');
        hypothesePage(app, livre, {
          id: 'plafond', question: 'Et avec <b>150 µA</b> dans la base (le robinet grand ouvert), combien de milliampères dans la LED ?',
          rappel: [`${BETA} × 150 µA, ça ferait 15 mA.`, 'Mais le courant traverse aussi la LED et sa résistance, poussé par une pile de 4,5 V.'],
          nombre: { min: 0, max: 20, pas: 0.5, depart: 0.5, unite: 'mA', format: (x) => nombre(x, 1) }, tolerance: 1,
          pourquoi: [
            { v: 'beta', t: `Toujours ${BETA} fois plus : 15 mA`, retour: 'C\'est ce que dirait le robinet tout seul… mais le circuit ne peut pas en donner autant : la ligne devient plate.' },
            { v: 'plafond', t: 'La pile et la LED limitent le courant : un peu moins', juste: true },
          ],
          reponse: PLAFOND * 1000,
          reveler: (v, { restaure }) => { graphique.classList.remove('hyp-flou-puce'); if (!restaure) app.robinet.mettre(150); },
        }, [app.robinet.entree, graphique]);
      },
      actions: { cinquante(app, livre) { apresHypothese(app, livre, () => app.robinet.mettre(50)); } },
    },
    {
      chapitre: 'À quoi ça sert', titre: 'Un interrupteur sans doigt',
      texte: `<p>Un transistor sert à <b>amplifier</b> ou à <b>commuter</b>, c'est-à-dire allumer et éteindre ${src('transistorRole')}.</p>
<p>Robinet fermé : rien ne passe (interrupteur ouvert). Robinet grand ouvert : tout ce que permet le circuit passe (interrupteur fermé).</p>
<p>🤖 Dans un robot, c'est indispensable : le petit cerveau électronique ne donne qu'un courant minuscule, bien trop faible pour faire tourner un moteur. Il ouvre le robinet d'un transistor, et c'est le transistor qui laisse passer le gros courant de la pile vers le moteur. Voir ${LIENS.livre('vitesse-sens', 'Plus vite, moins vite, à l\'envers')}.</p>
<button class="montre" data-action="clignoter">Montre-moi un clignotant</button>`,
      entree(app, livre) { banc(app, livre, 'Fermé, ouvert, fermé, ouvert…'); },
      actions: {
        clignoter(app) {
          let k = 0;
          clearInterval(app.clignote);
          app.clignote = setInterval(() => { k++; app.robinet.mettre(k % 2 ? IB_MAX * 1e6 : 0); if (k >= 6) clearInterval(app.clignote); }, 500);
          const avant = app.arreter; app.arreter = () => { clearInterval(app.clignote); avant(); };
        },
      },
    },
    {
      chapitre: 'À quoi ça sert', titre: 'Si la base est trop épaisse',
      texte: `<p>Et si la tranche P du milieu était <b>épaisse</b> ? Les électrons de l'émetteur se perdraient en route : ils tomberaient dans les trous de la base avant d'arriver au collecteur.</p>
<p>Ce qui fait un transistor, et pas juste deux diodes collées, c'est justement cette base <b>fine</b> ${src('pasDeuxDiodes')}.</p>
<p>Ici, la base fait 3 cases au lieu d'une.</p>
<div data-hypothese="base-epaisse"></div>
<div class="cache" data-quand="hypothese-base-epaisse"><p>Ouvre le robinet : le courant de base ressort… par la base, et la LED reste éteinte.</p></div>
<p>Tu pourras l'essayer toi-même dans ${LIENS.livre('atelier-puce', 'Construis tes composants')}.</p>
<button class="montre" data-action="ouvrir">Montre-moi</button>`,
      entree(app, livre) {
        banc(app, livre, 'Une base trop épaisse', { transistor: analyser('nnnpppnnnn'.split('')) });
        hypothesePage(app, livre, {
          id: 'base-epaisse', question: 'Base épaisse, robinet grand ouvert : la LED s\'allume-t-elle ?',
          choix: [{ v: 'allume', t: 'Elle s\'allume', icone: '💡' }, { v: 'eteinte', t: 'Elle reste éteinte', icone: '⚫' }],
          pourquoi: [
            { v: 'perdus', t: 'Les électrons tombent dans les trous de la base avant d\'arriver', juste: true },
            { v: 'robinet', t: 'Le robinet est ouvert, donc ça passe', retour: 'Le robinet pousse bien des électrons dans la base… mais elle est trop épaisse : ils s\'y perdent avant d\'atteindre le collecteur.' },
          ],
          reponse: 'eteinte',
          reveler: (v, { restaure }) => { if (!restaure) app.robinet.mettre(IB_MAX * 1e6); },
        }, [app.robinet.entree]);
      },
      actions: { ouvrir(app, livre) { apresHypothese(app, livre, () => app.robinet.mettre(IB_MAX * 1e6)); } },
    },
    {
      chapitre: 'Dans les puces', titre: 'Le MOSFET : une grille',
      texte: `<p>Dans les puces des ordinateurs, on utilise surtout un autre transistor : le <b>MOSFET</b> ${src('mosfetCommun')}.</p>
<p>Deux zones N dans du silicium P. Au-dessus, une <b>grille</b> en métal, séparée du silicium par une couche <b>isolante</b> très fine ${src('mosfetIsolant')}.</p>
<p>Quand on met une tension sur la grille, elle attire des électrons juste sous l'isolant : un <b>canal</b> N apparaît et relie les deux zones N ${src('mosfetCanal')}. Le courant passe !</p>
<p>Ici, le robinet n'est pas un courant mais une <b>tension</b> ${src('mosfetGrille')} : la grille étant isolée, il n'y entre (presque) pas de courant. Et en les associant par paires, on fabrique des circuits qui consomment très peu d'énergie ${src('cmos')} : une des raisons pour lesquelles on peut en mettre autant sur une puce.</p>
<button class="montre" data-action="grille">Montre-moi</button>`,
      entree(app, livre) {
        app.vider(); app.titre('Un MOSFET à canal N');
        const M = creerMOSFET(app.corps, { quand: (ev, d) => { if (d.oui) livre.signaler('canal'); } });
        app.arreter = () => M.detruire(); app.mosfet = M;
        const b = el('button', { 'data-grille': '1', 'aria-pressed': 'false', onclick: () => { const oui = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(oui)); M.grille(oui); } }, '⚡ Tension sur la grille');
        app.corps.append(el('div', { class: 'outils-puce' }, b), phrase('Schéma en coupe : on voit le transistor de côté, comme une part de gâteau.', 'etiquette'));
      },
      actions: { grille(app) { const b = app.corps.querySelector('[data-grille]'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); } },
    },
    {
      chapitre: 'Dans les puces', titre: 'Des milliards',
      texte: `<p>Une puce d'ordinateur de ${F.transistorsM3.v[0]} contient <b>${F.transistorsM3.v[1]} milliards</b> de transistors ${src('transistorsM3')}. Et en ${F.transistorsRecord.v[0]}, le record pour une puce de calcul est de <b>${F.transistorsRecord.v[1]} milliards</b> ${src('transistorsRecord')}.</p>
<p>Pour te faire une idée : si tu comptais les ${F.transistorsM3.v[1]} milliards de transistors à raison d'un par seconde, jour et nuit, il te faudrait environ <b>${nombre(ANNEES_COMPTER)} ans</b>.</p>
<p>Chacun est un minuscule robinet qui s'ouvre et se ferme. En les reliant, on fabrique des circuits qui <b>calculent</b> : un « non », un « et », un « ou »… et finalement, un ordinateur entier.</p>
<p>Comment fabrique-t-on autant de transistors sur un si petit carré ? ${LIENS.livre('fabriquer-puce', 'Comment on fabrique une puce')}. Et pour en construire un toi-même : ${LIENS.livre('atelier-puce', 'Construis tes composants')}.</p>
${modele(`Notre transistor suit une règle simple : courant du collecteur = ${BETA} × courant de base, plafonné par le circuit (une pile de ${String(PILE_TRANSISTOR).replace('.', ',')} V et une LED rouge avec ${R_CHARGE} Ω). Les grands utilisent un modèle plus précis (le β change avec le courant et la chaleur) ; le nôtre est simple mais utile. ${LIENS.vraiUtile}`)}`,
      entree(app) { app.vider(); app.titre('Une puce vue par sa fenêtre'); app.corps.append(photo('puce-fenetre', 'Une puce de mémoire, vue à travers sa petite fenêtre : le carré du milieu est plein de transistors, reliés à l\'extérieur par des fils très fins.')); },
    },
  ],
};
