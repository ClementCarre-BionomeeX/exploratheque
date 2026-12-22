// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Avant de bricoler : la sécurité » : les règles d'or, la prise du mur contre la pile, le court-circuit,
// les batteries au lithium, les aimants forts, le fil qui chauffe, et un jeu « d'accord / pas d'accord ».
// Ton calme et factuel : on explique pourquoi, sans faire peur.
import { el, nombre, melanger } from '../../../commun/outils.js';
import { appli, schema, grands, graphe, s, mot, fixe, symbolePile, avantDeVoir } from '../moteurs/dessins.js';
import { F, V, src } from '../moteurs/faits.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const COURT = mot('court-circuit', 'Quand le + et le − d\'une pile sont reliés directement par un fil, sans rien au milieu (ni lampe, ni moteur).');
const LITHIUM = mot('batterie au lithium', 'La batterie rechargeable des téléphones, des tablettes, des trottinettes. Très puissante pour sa taille.');
const NEODYME = mot('néodyme', 'Un métal rare qui sert à fabriquer les aimants les plus forts. Les petits aimants argentés très puissants sont en néodyme.');

const REGLES = [
  ['🧑‍🔧', 'Avec un adulte', 'On bricole toujours avec un adulte à côté, qui a lu la fiche lui aussi.'],
  ['🔋', 'Seulement des piles', `Des piles AA (${fixe(V.pile, 1)} V) ou une petite boîte de piles. Jamais la prise du mur.`],
  ['🚫', 'Pas de court-circuit', 'Toujours quelque chose (LED et sa résistance, moteur, bobine) entre le + et le −.'],
  ['🔥', 'Si ça chauffe, on lâche', 'On débranche tout de suite et on laisse refroidir. Une bobine ne reste branchée que quelques secondes.'],
  ['🧲', 'Aimants forts : doucement', 'On les approche lentement, loin des écrans, des cartes et des appareils médicaux.'],
  ['📵', 'Pas les batteries des appareils', 'On n\'ouvre pas et on ne branche pas les batteries des téléphones et tablettes.'],
];

function regles(app) {
  app.vider(); app.titre('Les six règles d\'or');
  app.corps.append(el('div', { class: 'cartes-rob' }, ...REGLES.map(([i, t, d]) => el('div', { class: 'carte-rob' }, el('div', { class: 'icone-rob' }, i), el('b', {}, t), el('p', {}, d)))));
}

// ====================================================================
//  La pile contre la prise : un graphique en barres
// ====================================================================
function barres(app) {
  app.vider(); app.titre('Une pile, une prise');
  const v = [['1 pile AA', V.pile], ['4 piles', 4 * V.pile], ['la prise du mur', V.secteur]];
  const G = graphe({ largeur: 560, hauteur: 300, x: { min: 0, max: 3, titre: 'trois sources d\'électricité', format: () => '', cibles: 1 }, y: { min: 0, max: 250, titre: 'tension (volts)', format: (x) => nombre(x, 0) },
    aide: ['Chaque barre est une source d\'électricité. Plus la barre est haute, plus la tension est grande.', 'L\'échelle de gauche monte de 0 à 250 volts.', `La barre de la pile est si petite qu'on la voit à peine : ${fixe(V.pile, 1)} volt, tout en bas.`, 'Touche une barre pour lire sa valeur.'] });
  v.forEach(([nom, x], i) => {
    const lire = () => G.lire(`<b>${nom}</b> : ${nombre(x, 1)} V${i === 2 ? `, soit environ ${nombre(V.secteur / V.pile, 0)} fois une pile AA` : ''}.`);
    G.couche.append(s('rect', { x: G.X(i + 0.2), y: G.Y(x), width: G.X(0.6) - G.X(0), height: Math.max(2, G.Y(0) - G.Y(x)), class: i === 2 ? 'barre-danger' : 'barre-pile', onclick: lire }),
      s('rect', { x: G.X(i), y: G.Y(250), width: G.X(1) - G.X(0), height: G.Y(0) - G.Y(250), class: 'zone-toucher-rob', onclick: lire }),
      s('text', { x: G.X(i + 0.5), y: G.Y(0) + 18, 'text-anchor': 'middle', class: 'etiq-rob', texte: nom }),
      s('text', { x: G.X(i + 0.5), y: G.Y(x) - 6, 'text-anchor': 'middle', class: 'etiq-rob', texte: `${nombre(x, 1)} V` }));
  });
  app.corps.append(G.boite);
  app.barres = { lire: () => G.couche.querySelectorAll('.zone-toucher-rob')[2].dispatchEvent(new Event('click')), boite: G.boite };
}

// ====================================================================
//  Le court-circuit (en dessin, sans danger)
// ====================================================================
function courtCircuit(app, livre) {
  app.vider(); app.titre('Le court-circuit, en dessin');
  const W = 480, H = 240;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'une pile et un fil' }), W, H);
  const fil = s('path', { d: 'M236 160 H80 V60 H400 V160 H244', class: 'fil-rob' }); // de la borne + de la pile à sa borne −
  const lampe = s('g', {}, s('circle', { cx: 240, cy: 60, r: 18, fill: '#fff8c0', stroke: '#8a6a10', 'stroke-width': 2 }), s('text', { x: 240, y: 30, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'LED + résistance' }));
  const chaleur = s('rect', { x: 205, y: 130, width: 70, height: 60, rx: 8, fill: '#ff5a2a', opacity: 0 });
  S.append(chaleur, fil, lampe, symbolePile(240, 160, { etiquette: 'pile', courant: true }));
  const etat = { court: false, t: 0 };
  const jauge = el('div', { class: 'jauge-rob' }, el('div', { class: 'aiguille-jauge' }));
  const info = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  const tic = () => {
    etat.t = Math.max(0, Math.min(1, etat.t + (etat.court ? 0.01 : -0.02)));
    chaleur.setAttribute('opacity', etat.t * 0.8);
    jauge.lastChild.style.left = `${etat.t * 100}%`;
    app.anim = requestAnimationFrame(tic);
  };
  function poser(court) {
    etat.court = court;
    lampe.style.display = court ? 'none' : '';
    fil.classList.toggle('courant', true); fil.classList.toggle('danger-rob', court);
    info.innerHTML = court ? 'Plus rien entre le + et le − : le courant est énorme, il ne fait <b>rien d\'utile</b>, et la pile <b>chauffe</b>. Dans la vraie vie : on débranche tout de suite.' : 'Avec une LED et sa résistance au milieu : un petit courant, la LED brille, rien ne chauffe.';
    livre.signaler(court ? 'court' : 'normal');
  }
  app.corps.append(S, el('p', { class: 'etiquette' }, 'Chaleur de la pile (dessin) :'), jauge, el('div', { class: 'rangee' }, el('button', { onclick: () => poser(false) }, '💡 Avec la LED'), el('button', { onclick: () => poser(true) }, '✂️ Enlever la LED (court-circuit)')), info);
  app.court = { poser };
  poser(false); tic();
}

// ====================================================================
//  Le jeu : d'accord ou pas d'accord ?
// ====================================================================
const SITUATIONS = [
  ['Je branche mon moteur sur deux piles AA, avec un adulte.', true, 'Parfait : petites piles, un adulte, un moteur entre le + et le −.'],
  ['Je mets deux fils dans la prise du mur pour voir.', false, `Jamais ! La prise donne ${V.secteur} V : c'est dangereux pour le corps.`],
  ['Je relie le + et le − d\'une pile avec un trombone.', false, 'C\'est un court-circuit : la pile et le trombone chauffent.'],
  ['Mon électroaimant chauffe : je le débranche et j\'attends.', true, 'Exactement le bon réflexe.'],
  ['Je pose un gros aimant sur la tablette pour voir s\'il colle.', false, 'Les aimants forts peuvent abîmer les écrans et effacer les cartes à bande.'],
  ['Je démonte la batterie d\'un vieux téléphone.', false, 'Les batteries au lithium ne s\'ouvrent pas : elles peuvent chauffer très fort.'],
  ['Je mets une résistance avec ma LED.', true, 'Oui : elle limite le courant, la LED ne grille pas.'],
  ['Je fais claquer deux aimants en néodyme l\'un contre l\'autre.', false, 'Ils peuvent pincer les doigts et se casser en éclats. On les approche doucement.'],
];
function jeu(app, livre) {
  app.vider(); app.titre('D\'accord ou pas d\'accord ?');
  const etat = { ordre: melanger(SITUATIONS.map((_, i) => i)), k: 0, bons: 0 };
  const zone = el('div');
  function poser() {
    if (etat.k >= SITUATIONS.length) {
      zone.replaceChildren(el('p', { class: 'q-rob bon-rob' }, `${etat.bons} sur ${SITUATIONS.length} ! ${etat.bons === SITUATIONS.length ? 'Tu es prêt pour l\'atelier.' : 'Relis les règles et réessaie.'}`), el('button', { onclick: () => { etat.ordre = melanger(etat.ordre); etat.k = 0; etat.bons = 0; poser(); } }, 'Recommencer'));
      if (etat.bons === SITUATIONS.length) { livre.reussir('pret'); livre.signaler('pret'); }
      return;
    }
    const [t, ok, pourquoi] = SITUATIONS[etat.ordre[etat.k]];
    const msg = el('p', { 'aria-live': 'polite' });
    const rep = (v) => (e) => {
      const juste = v === ok; if (juste) etat.bons++;
      for (const b of zone.querySelectorAll('button')) b.disabled = true;
      e.currentTarget.setAttribute('aria-pressed', 'true');
      msg.innerHTML = `${juste ? '✅' : `Tu as dit « ${v ? 'd\'accord' : 'pas d\'accord'} ». Plutôt ${ok ? 'd\'accord' : 'pas d\'accord'} :`} ${pourquoi}`;
      etat.k++; app.attente = setTimeout(poser, 2400);
    };
    app.jeu.montrer = () => { // « Montre-moi » : la réponse montrée, pas comptée
      for (const b of zone.querySelectorAll('button')) b.disabled = true;
      msg.innerHTML = `👀 ${ok ? '👍 D\'accord' : '✋ Pas d\'accord'} : ${pourquoi}`;
      etat.k++; app.attente = setTimeout(poser, 2400);
    };
    zone.replaceChildren(el('p', { class: 'q-rob' }, `${etat.k + 1}/${SITUATIONS.length} — ${t}`), el('div', { class: 'rangee' }, el('button', { class: 'vert', 'data-rep': 'oui', onclick: rep(true) }, '👍 D\'accord'), el('button', { 'data-rep': 'non', onclick: rep(false) }, '✋ Pas d\'accord')), msg);
  }
  app.corps.append(zone);
  app.jeu = { montrer() {}, bien() { if (etat.k >= SITUATIONS.length) return; zone.querySelector(`[data-rep=${SITUATIONS[etat.ordre[etat.k]][1] ? 'oui' : 'non'}]`).click(); }, etat };
  poser();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Avant de bricoler : la sécurité',
  sousTitre: 'six règles pour bricoler tranquille',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Les règles',
      titre: 'Bricoler, c\'est génial',
      texte: `<p>Fabriquer un électroaimant, allumer une LED, faire tourner un moteur : c'est un des plus grands plaisirs de l'électricité !</p>
        <p>Comme en cuisine, il y a quelques règles. Elles ne sont pas là pour faire peur : elles expliquent <b>pourquoi</b>, et avec elles on bricole tranquille.</p>
        <p>La première : <b>toujours avec un adulte</b>, qui lit la fiche avec toi.</p>
        <p class="etiquette">Pour comprendre ce qu'est l'électricité avant de bricoler : <a href="livre.html?l=robots/electricite">C'est quoi, l'électricité ?</a></p>`,
      entree: (app) => regles(app),
    },
    {
      titre: 'Une pile, pas la prise',
      texte: `<p>Une pile AA donne ${fixe(F.pileAA.v[0], 1)} à ${fixe(F.pileAA.v[1], 1)} volts ${src('pileAA')}. On peut la toucher sans rien sentir.</p>
        <p>La prise du mur donne environ <b>${F.secteur230.v[0]} volts</b> dans une grande partie du monde ${src('secteur230')}.</p>
        <div data-hypothese="prise"></div>
        <div data-quand="hypothese-prise" class="cache"><p>À peu près ${nombre(V.secteur / V.pile, 0)} fois plus qu'une pile. Assez pour faire passer du courant à travers le corps, ce qui est dangereux.</p></div>
        <p>Alors la règle est simple : <b>on ne bricole jamais avec la prise du mur</b>, ni avec un chargeur ouvert. Seulement des piles.</p>
        <div data-quand="hypothese-prise" class="cache"><button class="montre" data-action="lire">Lis-moi la barre de la prise</button></div>`,
      entree: (app, livre) => {
        barres(app);
        avantDeVoir(livre, {
          id: 'prise', question: 'La prise du mur pousse combien de fois plus fort qu\'une pile AA ?',
          rappel: [`Une pile AA : ${fixe(V.pile, 1)} V.`, `La prise du mur : environ ${V.secteur} V.`],
          nombre: { min: 1, max: 10000, echelle: 'log', depart: 10, unite: 'fois' },
          pourquoi: [
            { v: 'diviser', t: `Je divise ${V.secteur} par ${fixe(V.pile, 1)}`, juste: true },
            { v: 'peu', t: 'Un peu plus, ce sont deux sortes d\'électricité pareilles' },
          ],
          reponse: Math.round(V.secteur / V.pile), reveler: () => app.barres.lire(),
          expliquer: () => `${V.secteur} ÷ ${fixe(V.pile, 1)} ≈ ${nombre(V.secteur / V.pile, 0)}. Sur le graphique, la barre de la pile est si petite qu'on la voit à peine.`,
        }, { flous: [app.barres.boite] });
      },
      actions: { lire: (app) => app.barres.lire() },
    },
    {
      titre: 'Pas de court-circuit',
      texte: `<p>Un ${COURT}, c'est relier le + et le − d'une pile par un simple fil ${src('courtCircuitPile')}.</p>
        <p>Le courant devient très fort, et la pile <b>chauffe vite</b> ${src('courtCircuitChaud')}. Le fil aussi.</p>
        <p>Une ${LITHIUM} en court-circuit peut surchauffer et même prendre feu ${src('lithiumCourt')}. C'est pour ça que ces batteries ont un petit circuit de protection ${src('lithiumSecurite')}, et qu'on ne les ouvre jamais.</p>
        <button class="montre" data-action="court">Montre-moi (en dessin)</button>`,
      entree: (app, livre) => courtCircuit(app, livre),
      actions: { court: (app) => app.court.poser(true) },
    },
    {
      chapitre: 'Aimants et chaleur',
      titre: 'Les aimants très forts',
      texte: `<p>Les petits aimants argentés en ${NEODYME} sont les plus forts qu'on puisse acheter ${src('neodymeFort')}. Pour le moteur le plus simple du monde, on en utilise un.</p>
        <ul><li>Deux gros aimants peuvent <b>pincer les doigts</b> en se collant ${src('neodymePince')}.</li>
        <li>S'ils claquent l'un contre l'autre, ils peuvent se <b>casser en éclats</b> ${src('neodymeEclats')}.</li>
        <li>Ils peuvent <b>effacer les cartes</b> à bande magnétique ${src('neodymeCartes')}. On les garde loin des écrans, des téléphones et des appareils médicaux (comme le stimulateur cardiaque, ou « pacemaker »).</li>
        <li>On ne les met jamais à la bouche, et on les range hors de portée des petits frères et sœurs.</li></ul>`,
      entree: (app) => regles(app),
    },
    {
      titre: 'Le fil qui chauffe',
      texte: `<p>Une bobine branchée sur une pile, ou le fil du moteur homopolaire, c'est presque un court-circuit : il n'y a qu'un fil entre le + et le −. Le fil et la pile <b>chauffent</b> si on laisse branché ${src('homopolaireChaud')}.</p>
        <p>Les bons réflexes :</p>
        <ul><li>on ne branche que <b>quelques secondes</b>, le temps de l'expérience ;</li>
        <li>on tient la pile par le milieu, pas par les bouts ;</li>
        <li>si c'est chaud, on lâche et on laisse refroidir ;</li>
        <li>on utilise une seule pile AA, pas une grosse batterie.</li></ul>
        <p>Couper ou dénuder le fil, souder, percer : c'est le travail de l'adulte.</p>`,
      entree: (app, livre) => courtCircuit(app, livre),
    },
    {
      chapitre: 'Le jeu',
      titre: 'D\'accord ou pas d\'accord ?',
      texte: `<p>Voyons si tu es prêt pour l'atelier. Pour chaque situation : d'accord, ou pas d'accord ?</p>
        <button class="montre" data-action="aide">Montre-moi une réponse</button>
        <div data-quand="pret" class="cache"><p>🎉 Bravo ! Tu peux passer aux fiches : <a href="livre.html?l=robots/fabriquer-led">Allumer une LED</a>, <a href="livre.html?l=robots/fabriquer-electroaimant">Fabriquer un électroaimant</a>, <a href="livre.html?l=robots/moteur-simple">Le moteur le plus simple du monde</a>.</p></div>`,
      entree: (app, livre) => jeu(app, livre),
      actions: { aide: (app) => app.jeu.montrer() },
    },
  ],
};
