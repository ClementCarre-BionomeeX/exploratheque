// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le cristal qui bouge quand on l'allume » : l'effet piézoélectrique inverse. Le cristal qui s'allonge ou
// raccourcit selon le sens de la tension, le buzzer (va-et-vient, son aigu ou grave), le quartz de montre à 32 768
// vibrations par seconde et ses 15 « diviser par 2 », la précision d'une montre, l'échographie.
import { el, nombre } from '../../../commun/outils.js';
import { appli, figure, photoPiezo, schema, grands, s, mot, avantDeVoir, essai } from '../moteurs/dessins.js';
import { F, src } from '../moteurs/faits.js';
import * as P from '../moteurs/piezo.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const TENSION = mot('tension', 'La « poussée » qui fait avancer l\'électricité dans un fil. On la mesure en volts (V).');
const VIBRER = mot('vibrer', 'Bouger en va-et-vient très vite, comme une corde de guitare qu\'on pince.');
const FREQUENCE = mot('fréquence', 'Combien de va-et-vient par seconde. On la compte en hertz (Hz) : 1 000 Hz = 1 000 va-et-vient par seconde = 1 kilohertz (kHz).');
const DIAPASON = mot('diapason', 'Une petite fourche en métal (ou en quartz) qui vibre toujours à la même vitesse quand on la frappe. Les musiciens s\'en servent pour s\'accorder.');
const BASCULE = mot('bascule', 'Un petit circuit qui change d\'état une fois sur deux : il reçoit 2 tops, il en renvoie 1. Il divise par 2.');
const LIVRE_CRISTAL = 'livre.html?l=robots/piezo-cristal';
const LIVRE_MOTEURS = 'livre.html?l=robots/piezo-moteurs';
const LIVRE_BINAIRE = 'livre.html?l=robots/binaire';
const LIVRE_REGISTRES = 'livre.html?l=robots/registres';
const LIVRE_ECHOS = 'livre.html?l=robots/ultrason';
const LIVRE_PAS = 'livre.html?l=robots/actionneurs';
const HZ = F.quartz32768.v;
const NB_DIVISIONS = P.diviseurs(HZ).length - 1;
const DERIVE_AN = (F.quartzDerive.v[0] * 365) / F.quartzDerive.v[1]; // secondes par an, au pire

// ====================================================================
//  Le cristal entre deux plaques : on choisit la tension
// ====================================================================
function cristalTension(app, livre) {
  app.vider(); app.titre('On donne une tension au cristal');
  const W = 520, H = 260, CX = 200;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un cristal entre deux plaques reliées à une pile qu\'on peut retourner' }), W, H);
  const zone = s('g'); S.append(zone);
  const etat = { v: 0 }; // -1, 0, +1
  const info = el('p', { class: 'q-rob', 'aria-live': 'polite' });
  function dessiner() {
    zone.replaceChildren();
    const h = 110 * (1 + 0.25 * etat.v); // dessin TRÈS exagéré
    const haut = 140 - h / 2, bas = 140 + h / 2;
    zone.append(s('rect', { x: CX - 70, y: 132 - 55 * 1.25 - 26, width: 140, height: 6, fill: 'none', stroke: '#bbb', 'stroke-dasharray': '4 4' }),
      s('rect', { x: CX - 60, y: haut, width: 120, height: h, rx: 6, fill: '#cfe9f5', stroke: '#2a6f8a', 'stroke-width': 3 }),
      s('rect', { x: CX - 75, y: haut - 12, width: 150, height: 12, rx: 3, class: 'fer-rob' }), s('rect', { x: CX - 75, y: bas, width: 150, height: 12, rx: 3, class: 'fer-rob' }),
      s('text', { x: CX, y: 145, 'text-anchor': 'middle', class: 'etiq-rob', texte: 'cristal' }));
    if (etat.v) {
      zone.append(s('path', { d: `M${CX + 75} ${haut - 6} H400 V105`, fill: 'none', stroke: '#c27a2e', 'stroke-width': 2.5, class: 'fil-rob courant' }),
        s('path', { d: `M${CX + 75} ${bas + 6} H400 V175`, fill: 'none', stroke: '#c27a2e', 'stroke-width': 2.5, class: 'fil-rob courant' }),
        s('rect', { x: 380, y: 105, width: 40, height: 70, rx: 5, fill: '#e2b13c', stroke: '#8a6a10', 'stroke-width': 2 }),
        s('text', { x: 400, y: 125, 'text-anchor': 'middle', class: 'etiq-rob', texte: etat.v > 0 ? '+' : '−' }), s('text', { x: 400, y: 168, 'text-anchor': 'middle', class: 'etiq-rob', texte: etat.v > 0 ? '−' : '+' }),
        s('text', { x: 400, y: 200, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'pile' }),
        s('text', { x: 40, y: 140, 'text-anchor': 'middle', class: 'etiq-rob', texte: etat.v > 0 ? '⬆ plus long ⬇' : '⬇ plus court ⬆' }));
    } else zone.append(s('text', { x: 400, y: 140, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'pas de pile' }));
    info.innerHTML = etat.v === 0 ? 'Sans tension, le cristal garde sa taille.'
      : etat.v > 0 ? 'Avec la tension dans ce sens, le cristal <b>s\'allonge</b>. (Le dessin est très exagéré : en vrai, c\'est bien trop petit pour être vu à l\'œil.)'
        : 'Pile retournée : le cristal <b>raccourcit</b>.';
    livre.signaler('tension', { v: etat.v });
  }
  const mettre = (v) => { etat.v = v; dessiner(); };
  const bPile = el('button', { class: 'principal', onclick: () => mettre(1) }, '🔋 Brancher la pile');
  const bRetourner = el('button', { onclick: () => mettre(etat.v === 0 ? -1 : -etat.v) }, '🔄 Retourner la pile');
  const bOter = el('button', { onclick: () => mettre(0) }, '⭘ Débrancher');
  app.corps.append(S, el('div', { class: 'rangee' }, bPile, bRetourner, bOter), info);
  app.cristal = { mettre, etat, bRetourner };
  dessiner();
}

// ====================================================================
//  Le buzzer : la tension va et vient, le disque vibre, l'air vibre
// ====================================================================
const FREQS = [500, 1000, 2000, 4000];
function buzzer(app, livre) {
  app.vider(); app.titre('Le buzzer');
  const W = 520, H = 220;
  const S = schema(s('svg', { class: 'dessin-rob', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'un disque de buzzer vu de côté, qui se bombe vers le haut puis vers le bas' }), W, H);
  const disque = s('path', { fill: 'none', stroke: '#8a6a10', 'stroke-width': 7, 'stroke-linecap': 'round' });
  const ceram = s('path', { fill: 'none', stroke: '#cfe9f5', 'stroke-width': 5, 'stroke-linecap': 'round' });
  const ondes = s('g');
  S.append(s('rect', { x: 80, y: 120, width: 20, height: 40, fill: '#4a4036' }), s('rect', { x: 420, y: 120, width: 20, height: 40, fill: '#4a4036' }), disque, ceram, ondes,
    s('text', { x: 260, y: 200, 'text-anchor': 'middle', class: 'etiq-rob petit', texte: 'disque de métal + cristal collé dessus, vu de côté (au ralenti)' }));
  const etat = { f: 1000, joue: false, t: 0 };
  const sortie = el('div');
  let ctx = null, osc = null, gain = null;
  function arreterSon() { if (osc) { try { osc.stop(); } catch (e) { /* déjà arrêté */ } osc = null; } }
  function son() {
    arreterSon();
    if (!etat.joue) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      osc = ctx.createOscillator(); gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = etat.f; gain.gain.value = 0.06; // doucement
      osc.connect(gain).connect(ctx.destination); osc.start();
      app.son = osc;
    } catch (e) { /* pas de son sur cet appareil : l'animation suffit */ }
  }
  function anim() {
    etat.t += etat.joue ? 0.04 * Math.sqrt(etat.f / 500) : 0;
    const b = etat.joue ? 18 * Math.sin(etat.t * 6) : 0;
    const d = `M90 120 Q260 ${120 - 2 * b} 430 120`;
    disque.setAttribute('d', d); ceram.setAttribute('d', `M170 ${120 - b * 0.9} Q260 ${120 - 2 * b - 6} 350 ${120 - b * 0.9}`);
    ondes.replaceChildren();
    if (etat.joue) for (let k = 0; k < 4; k++) {
      const r = ((etat.t * 40 + k * 22) % 88) + 20;
      ondes.append(s('path', { d: `M${260 - r} ${100 - r * 0.25} Q260 ${70 - r * 0.9} ${260 + r} ${100 - r * 0.25}`, fill: 'none', stroke: '#2a6f8a', 'stroke-width': 2, opacity: 1 - r / 110 }));
    }
    app.anim = requestAnimationFrame(anim);
  }
  const boutons = FREQS.map((f) => el('button', { 'aria-pressed': String(f === etat.f), onclick: () => choisir(f) }, `${nombre(f, 0)} Hz`));
  const bJouer = el('button', { class: 'principal', onclick: () => jouer() }, '🔊 Faire chanter');
  function majSortie() { sortie.replaceChildren(grands([['va-et-vient par seconde', `${nombre(etat.f, 0)} Hz`], ['son', etat.joue ? (etat.f >= 2000 ? 'aigu' : etat.f <= 500 ? 'grave' : 'moyen') : 'silence']])); }
  function choisir(f) { etat.f = f; boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(FREQS[i] === f))); majSortie(); son(); livre.signaler('freq', { f, joue: etat.joue }); }
  function jouer(v = !etat.joue) { etat.joue = v; bJouer.textContent = v ? '⏹ Silence' : '🔊 Faire chanter'; majSortie(); son(); livre.signaler('freq', { f: etat.f, joue: v }); }
  app.arret = () => { arreterSon(); if (ctx) { ctx.close().catch(() => {}); ctx = null; } };
  app.corps.append(S, sortie, el('div', { class: 'rangee' }, bJouer), el('div', { class: 'rangee' }, ...boutons),
    el('p', { class: 'etiquette' }, 'Le son est volontairement doux. Le dessin est ralenti : à 1 000 Hz, le disque fait 1 000 va-et-vient chaque seconde, bien trop vite pour l\'œil.'));
  app.buzzer = { choisir, jouer, etat, boutons };
  majSortie(); anim();
}

// ====================================================================
//  Le quartz de montre : 32 768 tops par seconde, divisés par 2, 15 fois
// ====================================================================
function montre(app, livre) {
  app.vider(); app.titre('Dans une montre à quartz');
  const chaine = P.diviseurs(HZ);
  const etat = { montres: 0 };
  const liste = el('div', { class: 'chaine-piezo' });
  function dessiner() {
    liste.replaceChildren(...chaine.map((f, k) => el('div', { class: `maillon-piezo${k < etat.montres + 1 ? '' : ' cache-piezo'}${k === chaine.length - 1 && etat.montres >= chaine.length - 1 ? ' fin-piezo' : ''}` },
      el('b', {}, nombre(f, 0)), el('small', {}, k === 0 ? 'tops par seconde (le quartz)' : `après ${k} bascule${k > 1 ? 's' : ''}`))));
  }
  const bUne = el('button', { onclick: () => { if (etat.montres < chaine.length - 1) { etat.montres++; dessiner(); livre.signaler('division', { k: etat.montres }); } } }, '➗ Une bascule de plus (÷ 2)');
  const bTout = el('button', { onclick: () => tout() }, 'Toutes les bascules');
  function tout() { etat.montres = chaine.length - 1; dessiner(); livre.signaler('division', { k: etat.montres }); }
  app.corps.append(el('p', { class: 'q-rob' }, `Le quartz vibre ${nombre(HZ, 0)} fois par seconde. Chaque bascule divise par 2.`), liste, el('div', { class: 'rangee' }, bUne, bTout),
    photoPiezo('quartz-diapason', 'Un quartz de montre ouvert : la petite fourche (le diapason) en quartz.'));
  app.montre = { tout, etat, commandes: [bUne, bTout] };
  dessiner();
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU,
  titre: 'Le cristal qui bouge quand on l\'allume',
  sousTitre: 'l\'effet inverse : buzzers, montres à quartz, échographies',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'L\'effet inverse',
      titre: 'Donner de l\'électricité au cristal',
      texte: `<p>Dans <a href="${LIVRE_CRISTAL}">le livre d'avant</a>, on écrasait un cristal et il fabriquait une ${TENSION}.</p>
        <p>Un savant, Gabriel Lippmann, fait un calcul et prédit l'inverse : si on <b>donne</b> une tension au cristal, il doit <b>changer de forme</b>. Les frères Curie le vérifient aussitôt ${src('lippmann')}. Le quartz se plie quand on met des charges sur ses faces ${src('quartzInverse')}.</p>
        <p>Branche la pile à droite : le cristal s'allonge. Puis une hypothèse :</p>
        <button class="montre" data-action="brancher">Montre-moi la pile branchée</button>
        <div data-hypothese="retourner"></div>
        <div data-quand="hypothese-retourner" class="cache"><p>Tension dans un sens : il s'allonge. Dans l'autre sens : il raccourcit. Et si on retourne la pile <b>très vite, sans arrêt</b> ? Il s'allonge, raccourcit, s'allonge… il <b>vibre</b>. C'est le secret de la page suivante.</p></div>`,
      entree: (app, livre) => {
        cristalTension(app, livre);
        avantDeVoir(livre, {
          id: 'retourner', question: 'La pile branchée, le cristal s\'allonge. Si on retourne la pile, le cristal…',
          rappel: ['Dans le livre d\'avant : écraser donnait une tension dans un sens, tirer donnait une tension dans l\'autre sens.', 'Ici, c\'est l\'inverse : on donne la tension, et on regarde la forme.'],
          choix: [{ v: 'court', t: 'raccourcit', icone: '⬇️' }, { v: 'long', t: 's\'allonge encore', icone: '⬆️' }, { v: 'rien', t: 'ne change pas', icone: '⏸️' }],
          pourquoi: [
            { v: 'miroir', t: 'Tension à l\'envers, déformation à l\'envers, comme écraser et tirer', juste: true },
            { v: 'energie', t: 'Une pile donne toujours de l\'énergie, donc il grandit', retour: 'La pile donne bien de l\'énergie, mais le sens de la tension décide du sens de la déformation.' },
          ],
          reponse: 'court', reveler: () => app.cristal.mettre(-1),
        }, { bloques: [app.cristal.bRetourner] });
      },
      actions: { brancher: (app) => app.cristal.mettre(1) },
    },
    {
      titre: 'Le buzzer qui chante',
      texte: `<p>Un <b>buzzer</b> piézo, c'est un disque de métal avec un cristal collé dessus. On lui envoie une tension qui change de sens très vite : le cristal s'allonge, raccourcit… et fait ${VIBRER} le disque. Le disque pousse l'air, l'air vibre, et ton oreille entend un son ${src('buzzerMontres')}.</p>
        <p>Le nombre de va-et-vient par seconde s'appelle la ${FREQUENCE}. Les buzzers marchent bien entre ${F.buzzerKHz.v[0]} et ${F.buzzerKHz.v[1]} kilohertz ${src('buzzerKHz')}.</p>
        <p>Fais chanter le buzzer à ${nombre(1000, 0)} Hz. Puis une hypothèse :</p>
        <div data-hypothese="aigu"></div>
        <div data-quand="hypothese-aigu" class="cache"><p>Plus de va-et-vient par seconde = un son plus <b>aigu</b>. Moins = plus <b>grave</b>. Essaie les quatre boutons.</p></div>
        ${essai('Tu trouves des buzzers piézo dans les réveils, les fours, les jouets qui bipent… et les montres qui sonnent.')}`,
      entree: (app, livre) => {
        buzzer(app, livre);
        avantDeVoir(livre, {
          id: 'aigu', question: `À ${nombre(4000, 0)} Hz (4 fois plus de va-et-vient qu'à ${nombre(1000, 0)} Hz), le son sera…`,
          rappel: ['Le disque pousse l\'air à chaque va-et-vient.', 'Une petite corde de guitare, tendue, vibre plus vite qu\'une grosse.'],
          choix: [{ v: 'aigu', t: 'plus aigu', icone: '🐦' }, { v: 'grave', t: 'plus grave', icone: '🐻' }, { v: 'fort', t: 'pareil, mais plus fort', icone: '📢' }],
          pourquoi: [
            { v: 'vite', t: 'Vibrer plus vite donne un son plus aigu', juste: true },
            { v: 'fort', t: 'Plus de va-et-vient, c\'est plus d\'énergie, donc plus fort', retour: 'Le volume dépend de la taille des va-et-vient (le disque se bombe plus ou moins), pas de leur nombre.' },
          ],
          reponse: 'aigu', reveler: () => { app.buzzer.jouer(true); app.buzzer.choisir(4000); },
        }, { bloques: [app.buzzer.boutons[3]] });
      },
    },
    {
      chapitre: 'La montre à quartz',
      titre: `${nombre(HZ, 0)} tops par seconde`,
      texte: `<p>Dans presque toutes les montres, il y a un minuscule quartz taillé en forme de ${DIAPASON} ${src('montreDiapason')}. Le circuit lui donne de petites poussées électriques, et il vibre <b>${nombre(HZ, 0)} fois par seconde</b>, toujours pareil ${src('quartz32768')}.</p>
        <p>Mais une aiguille des secondes doit avancer <b>une fois</b> par seconde. Comment passer de ${nombre(HZ, 0)} à 1 ? Avec des ${BASCULE}s : chacune divise par 2 (tu les as construites dans <a href="${LIVRE_REGISTRES}">Registres et compteur</a>).</p>
        <div data-hypothese="bascules"></div>
        <div data-quand="hypothese-bascules" class="cache"><p>Il faut <b>${NB_DIVISIONS} bascules</b>. ${nombre(HZ, 0)}, c'est 2 multiplié par lui-même ${NB_DIVISIONS} fois : une « puissance de 2 » ${src('quartzOreille')}. Ce n'est pas un hasard : les ingénieurs l'ont choisi pour que des bascules toutes simples tombent pile sur 1 par seconde. (En binaire, ${nombre(HZ, 0)} s'écrit 1 suivi de ${NB_DIVISIONS} zéros : voir <a href="${LIVRE_BINAIRE}">Compter en binaire</a>.)</p>
        <p>Le top de chaque seconde fait ensuite tourner un petit moteur pas à pas qui avance l'aiguille ${src('quartzLavet')} (<a href="${LIVRE_PAS}">les moteurs pas à pas</a>).</p></div>`,
      entree: (app, livre) => {
        montre(app, livre);
        avantDeVoir(livre, {
          id: 'bascules', question: `Combien de bascules (÷ 2) faut-il pour passer de ${nombre(HZ, 0)} tops à <b>1 top par seconde</b> ?`,
          rappel: ['Une bascule reçoit 2 tops et en renvoie 1 : elle divise par 2.', `Après 1 bascule : ${nombre(HZ / 2, 0)}. Après 2 : ${nombre(HZ / 4, 0)}.`],
          nombre: { min: 1, max: 40, pas: 1, depart: 10, unite: 'bascules' }, tolerance: 0,
          pourquoi: [
            { v: 'puissance', t: `On compte combien de fois on peut couper ${nombre(HZ, 0)} en deux`, juste: true },
            { v: 'grand', t: 'Il en faut des milliers, le nombre est énorme', retour: 'Diviser par 2 fait fondre un nombre très vite : chaque bascule le coupe en deux.' },
          ],
          reponse: NB_DIVISIONS, reveler: () => app.montre.tout(),
        }, { bloques: app.montre.commandes });
      },
    },
    {
      titre: 'Une montre très juste',
      texte: `<p>Pourquoi ${nombre(HZ, 0)} et pas moins ? C'est juste assez rapide pour être <b>au-dessus de ce que l'oreille humaine entend</b> ${src('quartzOreille')} : le quartz vibre sans qu'on l'entende siffler.</p>
        <p>Et c'est très régulier. Une montre à quartz ordinaire avance ou retarde d'au plus ${F.quartzDerive.v[0]} secondes en ${F.quartzDerive.v[1]} jours ${src('quartzDerive')}.</p>
        <div data-hypothese="derive"></div>
        <div data-quand="hypothese-derive" class="cache"><p>En un an (365 jours, c'est un peu plus de 12 fois 30 jours) : au plus <b>${nombre(DERIVE_AN, 0)} secondes</b>, à peine plus de 3 minutes. Une montre à quartz est au moins dix fois plus juste qu'une montre mécanique à ressort ${src('quartzPlusJuste')}.</p></div>`,
      entree: (app, livre) => {
        app.vider(); app.titre('Avance ou retard');
        const boite = grands([['écart au plus', `${F.quartzDerive.v[0]} s`], ['en', `${F.quartzDerive.v[1]} jours`], ['en un an', `${nombre(DERIVE_AN, 0)} s`]]);
        app.corps.append(boite);
        avantDeVoir(livre, {
          id: 'derive', question: 'Au pire, de combien de secondes la montre se trompe-t-elle en <b>un an</b> ?',
          rappel: [`Au plus ${F.quartzDerive.v[0]} secondes en ${F.quartzDerive.v[1]} jours.`, 'Un an, c\'est 365 jours.'],
          nombre: { min: 0, max: 1000, pas: 1, depart: 50, unite: 'secondes' }, tolerance: 10,
          pourquoi: [
            { v: 'regle', t: '365 jours, c\'est environ 12 fois 30 jours : environ 12 fois 15 secondes', juste: true },
            { v: 'pareil', t: 'L\'écart reste toujours de 15 secondes', retour: 'L\'écart s\'ajoute mois après mois : il grandit avec le temps.' },
          ],
          reponse: Math.round(DERIVE_AN),
        }, { flous: [boite] });
      },
    },
    {
      chapitre: 'Parler et écouter',
      titre: 'Le même cristal pour crier et pour écouter',
      texte: `<p>Un cristal sait faire les deux : <b>vibrer quand on lui donne une tension</b> (ce livre), et <b>donner une tension quand on le fait vibrer</b> (<a href="${LIVRE_CRISTAL}">le livre d'avant</a>).</p>
        <p>Les sondes d'<b>échographie</b> s'en servent ${src('echographie')} : le cristal vibre très vite et envoie des ultrasons (trop aigus pour nos oreilles). Puis il se tait et écoute : les échos qui reviennent le font vibrer à son tour, et il les transforme en tension. Un ordinateur en fait une image. C'est le même principe que le capteur à échos des robots (<a href="${LIVRE_ECHOS}">Voir avec des échos</a>).</p>
        <p>Un cristal qui bouge… mais si peu ! Comment en faire un vrai <b>moteur</b>, qui avance de plusieurs centimètres ? C'est le livre suivant : <a href="${LIVRE_MOTEURS}">Les moteurs à cristaux</a>.</p>`,
      entree: (app, livre) => cristalTension(app, livre),
    },
  ],
};
