// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Voir une ligne noire » : ce que mesure un capteur infrarouge, le seuil noir/blanc, suivre le bord avec un
// seul capteur, les quatre cas avec deux capteurs, régler vitesse et virage, pourquoi un robot trop rapide sort.
import { el, nombre } from '../../../commun/outils.js';
import { appli, photo, pari, mot, fixe, s, enAttente, question } from '../cerveau/dessin.js';
import { creerLabo } from '../cerveau/labo.js';
import { src } from '../cerveau/faits.js';
import * as R from '../cerveau/robot.js';
import * as C from '../cerveau/cerveaux.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const REFLET = { blanc: 90, gris: 45, noir: 8 }; // part de la lumière qui revient (sur 100) : réglages du modèle
const TACHE = 10;  // mm : la tache de lumière du capteur sur le sol (réglage)
const SEUIL_DEPART = 50;
const BANDE = { gris: [70, 100], noir: [130, 155] }; // mm le long de la bande de test
const LONG_BANDE = 200;
export const VALEURS = { REFLET, TACHE, SEUIL_DEPART, avance: (v) => v * C.PERIODE_LIGNE };

const SEUIL = mot('seuil', 'Une limite choisie : au-dessus, on dit « blanc » ; en dessous, on dit « noir ».');
const REFLECHIR = mot('se réfléchit', 'Rebondit sur une surface et repart, comme une balle sur un mur.');

/** Ce qui revient au capteur placé en x (mm) : la moyenne des reflets sous sa tache */
export function reflet(x) {
  let somme = 0; const n = 40;
  for (let k = 0; k < n; k++) {
    const p = x - TACHE / 2 + (TACHE * (k + 0.5)) / n;
    somme += p >= BANDE.noir[0] && p <= BANDE.noir[1] ? REFLET.noir : p >= BANDE.gris[0] && p <= BANDE.gris[1] ? REFLET.gris : REFLET.blanc;
  }
  return somme / n;
}

function bande(app, livre, { avecSeuil = false } = {}) {
  app.vider(); app.titre(avecSeuil ? 'Choisir le seuil' : 'Ce que mesure le capteur');
  const etat = { x: 30, seuil: SEUIL_DEPART };
  const S = s('svg', { class: 'bande-rob', viewBox: `0 0 ${LONG_BANDE} 70`, role: 'img', 'aria-label': 'une bande de papier : blanc, ruban gris, blanc, ruban noir, blanc ; le capteur glisse au-dessus' });
  const info = el('div', { class: 'tableau-rob' });
  const curseur = el('input', { type: 'range', min: 5, max: LONG_BANDE - 5, step: 1, value: etat.x, 'aria-label': 'Position du capteur', oninput: (e) => { etat.x = Number(e.target.value); dessiner(); } });
  const curseurSeuil = el('input', { type: 'range', min: 5, max: 95, step: 1, value: etat.seuil, 'aria-label': 'Seuil', oninput: (e) => { etat.seuil = Number(e.target.value); dessiner(); } });
  function dessiner() {
    const v = reflet(etat.x), noir = v < etat.seuil;
    S.replaceChildren(
      s('rect', { x: 0, y: 30, width: LONG_BANDE, height: 34, class: 'papier-blanc' }),
      s('rect', { x: BANDE.gris[0], y: 30, width: BANDE.gris[1] - BANDE.gris[0], height: 34, class: 'papier-gris' }),
      s('rect', { x: BANDE.noir[0], y: 30, width: BANDE.noir[1] - BANDE.noir[0], height: 34, class: 'papier-noir' }),
      s('path', { d: `M${etat.x - 6},4 h12 v10 h-12 z`, class: 'boitier-ir' }),
      s('path', { d: `M${etat.x - 3},14 L${etat.x - TACHE / 2},47 M${etat.x + 3},14 L${etat.x + TACHE / 2},47`, class: 'faisceau-ir' }),
      s('ellipse', { cx: etat.x, cy: 47, rx: TACHE / 2, ry: 2.5, class: 'tache-ir' }),
      s('text', { x: 2, y: 25, class: 'grad-rob', texte: 'schéma : le capteur vu de côté, au-dessus du papier' }));
    const cases = [el('div', { class: 'capteur-rob' }, '↩️ lumière qui revient', el('b', {}, `${nombre(v, 0)} sur 100`))];
    if (avecSeuil) cases.push(el('div', { class: `capteur-rob${noir ? ' allume' : ''}` }, `le cerveau décide (seuil ${etat.seuil})`, el('b', {}, noir ? 'NOIR' : 'BLANC')));
    info.replaceChildren(...cases);
    livre.signaler('mesure', { v, noir });
    if (avecSeuil && etat.x > BANDE.gris[0] + TACHE / 2 && etat.x < BANDE.gris[1] - TACHE / 2) livre.signaler(noir ? 'gris-noir' : 'gris-blanc', {});
  }
  const boite = el('div', { class: 'bande-boite-rob' }, S, el('label', { class: 'reglage-rob' }, 'Position du capteur ', curseur));
  if (avecSeuil) boite.append(el('label', { class: 'reglage-rob' }, 'Seuil ', curseurSeuil));
  boite.append(info);
  app.corps.append(boite);
  dessiner();
  app.bande = { el: boite, aller(x) { etat.x = x; curseur.value = x; dessiner(); }, seuil(v) { etat.seuil = v; curseurSeuil.value = v; dessiner(); } };
}

function unCapteur(app) {
  app.vider(); app.titre('Un seul capteur : suivre le bord');
  const L = creerLabo(app, { monde: C.PISTE, depart: { x: 100, y: 18, cap: 0, periode: C.PERIODE_LIGNE }, voir: { ligne: true }, tableau: ['ligne', 'temps'], duree: 60, cerveau: C.cerveauUnCapteur({ vitesse: 16 }),
    fin: () => app.livre.signaler('un-capteur', {}) });
  app.corps.append(L.el);
  app.labo = L;
}

const CAS = [
  ['blanc', 'blanc', '⬆️ tout droit', 'la ligne est entre les deux'],
  ['noir', 'blanc', '↰ tourner à gauche', 'la ligne part vers la gauche'],
  ['blanc', 'noir', '↱ tourner à droite', 'la ligne part vers la droite'],
  ['noir', 'noir', '⬆️ tout droit', 'un carrefour (ou un ruban large)'],
];
function deuxCapteurs(app, livre) {
  app.vider(); app.titre('Deux capteurs : quatre cas');
  const lignes = CAS.map(([g, d, faire, pourquoi]) => el('tr', {}, el('td', {}, el('i', { class: `pastille ${g}` })), el('td', {}, el('i', { class: `pastille ${d}` })), el('td', {}, el('b', {}, faire), el('small', {}, pourquoi))));
  const table = el('table', { class: 'cas-rob' }, el('thead', {}, el('tr', {}, el('th', {}, 'gauche'), el('th', {}, 'droite'), el('th', {}, 'le cerveau fait'))), el('tbody', {}, ...lignes));
  const L = creerLabo(app, { monde: C.PISTE, depart: C.DEPART_PISTE, voir: { ligne: true }, tableau: [], duree: 60, cerveau: C.cerveauLigne({ vitesse: 12, virage: 1 }),
    apres: (r, l) => { const c = l.derniers.ligne; CAS.forEach(([g, d], i) => lignes[i].classList.toggle('actif', c.gauche === g && c.droite === d)); } });
  // le tableau des quatre cas donne la réponse : flouté avec le terrain jusqu'au verrou
  const bas = el('div', { class: 'deux-capteurs-rob' }, L.el, table);
  const ouvrir = enAttente(bas);
  const boite = pari('Le capteur de GAUCHE voit noir, celui de droite voit blanc. Le robot doit…', [{ v: 'gauche', t: 'tourner à gauche', icone: '↰' }, { v: 'droit', t: 'aller tout droit', icone: '⬆️' }, { v: 'droite', t: 'tourner à droite', icone: '↱' }], () => { ouvrir(); L.lancer(); },
    { livre, id: 'deux-capteurs', reponse: 'gauche',
      rappel: 'Le ruban passe entre les deux capteurs. Tant que les deux voient blanc, le robot va tout droit.',
      pourquoi: [
        { v: 'suivre', t: 'Le noir est passé à gauche : la ligne part vers la gauche', juste: true },
        { v: 'fuir', t: 'Il faut s\'éloigner du noir', retour: 'Le noir, c\'est la ligne qu\'on veut suivre ! En tournant à droite, il s\'en éloignerait encore plus.' },
      ],
      expliquer: () => 'On tourne du côté du capteur qui voit noir : c\'est par là que la ligne est partie. Regarde le tableau s\'allumer pendant que le robot roule.' });
  app.corps.append(boite, bas);
  app.pari = boite.hypothese;
  app.labo = L;
}

const VITESSES = [10, 15, 20, 25, 30];
const VIRAGES = [[0.5, 'doux'], [1, 'moyen'], [2, 'très fort']];
function reglages(app, livre) {
  app.vider(); app.titre('Régler le robot');
  const etat = { vitesse: 15, virage: 1 };
  const resultat = el('div', { class: 'q-rob' }, 'Choisis, puis ▶ Lancer.');
  let L;
  const choix = (liste, cle, nom) => el('div', { class: 'rangee choix-rob', 'data-cle': cle }, el('span', { class: 'etiquette' }, nom),
    ...liste.map(([v, t]) => el('button', { class: `petit${etat[cle] === v ? ' actif' : ''}`, 'data-v': v, onclick: (e) => {
      etat[cle] = v; for (const b of e.target.parentNode.querySelectorAll('button')) b.classList.toggle('actif', b === e.target);
      L.cerveau = C.cerveauLigne(etat); L.recommencer(); resultat.textContent = 'Choisis, puis ▶ Lancer.';
    } }, t)));
  L = creerLabo(app, { monde: C.PISTE, depart: C.DEPART_PISTE, voir: { ligne: true }, tableau: ['temps'], duree: 60, cerveau: C.cerveauLigne(etat), vitesse: 2,
    arret: (r) => { const j = C.jugerPiste(r, L.monde); return j.perdu || j.tours >= 1; }, fin: (r) => juger(r, true) });
  function juger(r, fini) {
    const j = C.jugerPiste(r, L.monde);
    if (j.perdu) { resultat.innerHTML = '😵 <b>Perdu !</b> Le robot est sorti de la ligne : le virage est trop doux pour ce coin.'; livre.signaler('perdu', {}); return; }
    if (j.tours >= 1 && !L.tourFait) {
      L.tourFait = true;
      resultat.innerHTML = `🏁 <b>Un tour en ${fixe(r.temps, 1)} s</b> (vitesse ${etat.vitesse} cm/s, virage ${VIRAGES.find((v) => v[0] === etat.virage)[1]}).`;
      if (r.temps < 40) { livre.reussir('tour'); livre.signaler('tour-rapide', { t: r.temps }); }
      livre.signaler('tour', { t: r.temps });
    }
    if (fini && j.tours < 1) { resultat.innerHTML = r.cogne || j.tours < 0.3 ? '🌀 Le robot <b>tremble sur place</b> : il tourne si fort qu\'il dépasse la ligne d\'un côté, puis de l\'autre…' : 'Pas encore un tour : trop lent ?'; livre.signaler('tremble', {}); }
  }
  const avant = L.recommencer;
  L.recommencer = (...a) => { L.tourFait = false; avant(...a); };
  const reglage = el('div', { class: 'reglages-rob' }, choix(VITESSES.map((v) => [v, `${v} cm/s`]), 'vitesse', 'Vitesse :'), choix(VIRAGES, 'virage', 'Virage :'), L.el, resultat);
  const essais = el('div', { class: 'carte-appli cache essais-virage-rob' });
  app.corps.append(essais, reglage);
  app.labo = L;
  // hypothèse d'abord : quel virage ? Puis les trois virages essayés (à 15 cm/s), puis les réglages libres et le défi
  app.h = question(livre, { id: 'virage', question: 'À 15 cm/s, quel virage fait un tour de piste sans sortir de la ligne ?',
    rappel: 'Virage = de combien on freine la roue du côté où l\'on tourne. Très fort : la roue intérieure recule.',
    choix: VIRAGES.map(([v, t]) => ({ v: String(v), t })),
    pourquoi: [
      { v: 'fort', t: 'Plus on tourne fort, plus on reste sur la ligne', retour: 'Trop fort, le robot dépasse la ligne d\'un côté, puis de l\'autre… et tremble sur place.' },
      { v: 'doux', t: 'En douceur, on ne sort jamais', retour: 'Dans le coin serré, un virage trop doux ne tourne pas assez : le robot file tout droit et sort.' },
      { v: 'milieu', t: 'Ni trop doux (il sortirait), ni trop fort (il tremblerait)', juste: true },
    ],
    reponse: '1', motResultat: 'Le virage qui fait le tour',
    reveler: () => {
      const ligne = ([v, t]) => {
        const j = C.essaiPiste({ vitesse: 15, virage: v }, 60);
        return el('li', {}, el('b', {}, `${t} : `), j.perdu ? '😵 sort de la ligne dans le coin' : j.tours >= 1 ? '🏁 fait le tour' : '🌀 tremble sur place');
      };
      essais.replaceChildren(el('b', {}, 'Les trois virages, essayés à 15 cm/s :'), el('ul', {}, ...VIRAGES.map(ligne)));
      essais.classList.remove('cache');
    } }, { bloquer: reglage });
  app.regler = (v, k) => { etat.vitesse = v; etat.virage = k; for (const b of app.corps.querySelectorAll('.choix-rob button')) b.classList.toggle('actif', Number(b.dataset.v) === etat[b.parentNode.dataset.cle]); L.cerveau = C.cerveauLigne(etat); L.recommencer(); L.lancer(); };
}

function vraie(app) {
  app.vider(); app.titre('De vrais suiveurs de ligne');
  app.corps.append(el('div', { class: 'photos-rob', html: photo('suiveur', 'Un petit robot à deux roues fait maison, avec sa roulette folle.') + photo('suiveur-dessous', 'Vu de dessous : les capteurs de ligne sont à l\'avant, entre les roues.') }));
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Voir une ligne noire',
  sousTitre: 'le robot qui suit un ruban',
  monter(zone, livre) { const app = appli(zone); app.livre = livre; return app; },
  pages: [
    {
      chapitre: 'Le capteur', titre: 'Une petite lampe et un petit œil',
      texte: `<p>Sous le robot, un capteur infrarouge a deux parties : une petite lampe qui éclaire le sol (avec une lumière invisible pour nous ${src('infrarouge')}) et un petit œil qui mesure combien de lumière revient.</p>
<p>Le blanc renvoie presque toute la lumière : elle ${REFLECHIR}. Le noir en avale presque tout.</p>
<p>👉 Fais glisser le capteur au-dessus de la bande de papier, à droite. Regarde le nombre.</p>
<button class="montre" data-action="noir">Montre-moi</button>
<div class="encadre-rob modele">Les nombres (${REFLET.blanc} sur le blanc, ${REFLET.noir} sur le noir) sont des réglages de notre <a href="livre.html?l=science/modeles">modèle</a>. Un vrai capteur donne d'autres nombres selon le papier, la lumière de la pièce, la hauteur…</div>`,
      entree: (app, livre) => bande(app, livre),
      actions: { noir: (app) => app.bande.aller((BANDE.noir[0] + BANDE.noir[1]) / 2) },
    },
    {
      chapitre: 'Le capteur', titre: 'Noir ou blanc ? Le seuil',
      texte: `<p>Le capteur donne un <b>nombre</b>. Mais pour décider, le cerveau veut savoir : « noir » ou « blanc » ? Il compare le nombre à un ${SEUIL} : en dessous, c'est noir.</p>
<p>Au bord du ruban, la tache de lumière est à moitié sur le noir : le nombre est entre les deux. Le seuil coupe la poire en deux.</p>
<div data-hypothese="gris"></div>
<p>Puis va voir avec le capteur, et change le seuil.</p>
<div data-quand="gris-noir" class="cache"><p>Avec ce seuil, le gris compte comme du <b>noir</b>. Monte ou baisse le seuil : tu peux le faire compter comme du blanc. C'est <b>toi</b> qui décides où est la limite. Les ingénieurs règlent le seuil pour chaque piste.</p></div>
<div data-quand="gris-blanc" class="cache"><p>Avec ce seuil, le gris compte comme du <b>blanc</b> !</p></div>`,
      entree: (app, livre) => {
        bande(app, livre, { avecSeuil: true });
        app.h = question(livre, { id: 'gris', question: `🤔 <b>Le ruban gris</b> : avec un seuil de ${SEUIL_DEPART}, le cerveau dira…`,
          rappel: `Page d'avant : le blanc renvoie ${REFLET.blanc} sur 100, le noir ${REFLET.noir} sur 100. Le gris est entre les deux.`,
          choix: [{ v: 'noir', t: '« noir »', icone: '⚫' }, { v: 'blanc', t: '« blanc »', icone: '⚪' }],
          pourquoi: [
            { v: 'moitie', t: 'Le gris renvoie moins de la moitié de la lumière', juste: true },
            { v: 'clair', t: 'Le gris, c\'est presque du blanc', retour: `Pour nos yeux, peut-être ; pour le capteur, le gris renvoie ${REFLET.gris} sur 100 : moins que le seuil.` },
          ],
          reponse: 'noir', expliquer: () => `Le gris renvoie ${REFLET.gris} sur 100 : en dessous du seuil de ${SEUIL_DEPART}, donc « noir ».`,
          reveler: (v, { restaure }) => { if (!restaure) app.bande.aller((BANDE.gris[0] + BANDE.gris[1]) / 2); } }, { bloquer: app.bande.el });
      },
    },
    {
      chapitre: 'Suivre', titre: 'Avec un seul capteur',
      texte: `<p>Une idée simple, avec <b>un seul</b> capteur : on suit le <b>bord</b> du ruban.</p>
<ul><li>je vois <b>noir</b> : je suis trop sur le ruban, je tourne à droite ;</li><li>je vois <b>blanc</b> : je suis trop à côté, je tourne à gauche.</li></ul>
<div data-hypothese="un-capteur"></div>
<button class="montre" data-action="lancer">Montre-moi</button>
<div data-quand="hypothese-un-capteur" class="cache"><p>Ça marche… mais regarde le trait rose : le robot <b>zigzague</b> sans arrêt. Il ne va jamais tout droit, car il doit toujours tourner d'un côté ou de l'autre. Il ne peut pas aller vite.</p></div>`,
      entree: (app, livre) => {
        unCapteur(app);
        app.h = question(livre, { id: 'un-capteur', question: 'Avec ces deux règles, comment va rouler le robot ?',
          choix: [{ v: 'droit', t: 'Bien droit, le long du bord', icone: '➡️' }, { v: 'zigzag', t: 'En zigzag', icone: '〰️' }, { v: 'perd', t: 'Il perd la ligne tout de suite', icone: '😵' }],
          pourquoi: [
            { v: 'toujours', t: 'Il tourne toujours, d\'un côté ou de l\'autre : aucune règle ne dit « tout droit »', juste: true },
            { v: 'bord', t: 'Le bord du ruban est droit, donc il va droit', retour: 'Le bord est droit… mais aucune des deux règles ne dit « va tout droit » : il corrige sans arrêt.' },
          ],
          reponse: 'zigzag', reveler: (v, { restaure }) => { if (!restaure) app.labo.lancer(); } }, { bloquer: app.labo.el });
      },
      actions: { lancer: (app) => { app.h.montrerTout(); app.labo.lancer(); } },
    },
    {
      chapitre: 'Suivre', titre: 'Avec deux capteurs',
      texte: `<p>Avec <b>deux</b> capteurs, on se place à cheval sur le ruban : le ruban passe entre les deux. Tant que les deux voient blanc, on va tout droit.</p>
<p>Quand la ligne tourne, un des deux capteurs passe sur le noir. Fais ton pari, à droite.</p>
<div class="encadre-rob">Le tableau sous le terrain s'allume pendant que le robot roule : c'est tout son « cerveau », quatre lignes.</div>`,
      entree: (app, livre) => deuxCapteurs(app, livre),
      actions: { lancer: (app) => app.labo.lancer() },
    },
    {
      chapitre: 'Régler', titre: 'Vite ou bien ?',
      texte: `<p>Deux réglages : la <b>vitesse</b>, et la force du <b>virage</b> (de combien on freine la roue du côté où l'on tourne).</p>
<div data-hypothese="virage"></div>
<div data-quand="hypothese-virage" class="cache"><p>À toi maintenant : essaie les réglages toi-même.</p></div>
<button class="montre" data-action="exemple">Montre-moi</button>
<p><b>Défi :</b> un tour complet en moins de 40 secondes de robot.</p>
<div data-quand="perdu" class="cache"><p>😵 Virage trop doux : dans le coin serré, le robot ne tourne pas assez, il sort.</p></div>
<div data-quand="tremble" class="cache"><p>🌀 Virage très fort : la roue intérieure recule, le robot tourne sur place, dépasse la ligne, repart dans l'autre sens…</p></div>
<div data-quand="tour-rapide" class="cache"><p>🎉 Bravo ! Un robot rapide qui reste sur la ligne : c'est exactement ce que cherchent les équipes des concours de suiveurs de ligne.</p></div>`,
      entree: (app, livre) => reglages(app, livre),
      actions: { exemple: (app) => { app.h.montrerTout(); app.regler(25, 1); } },
    },
    {
      chapitre: 'Régler', titre: 'Pourquoi un robot trop rapide sort',
      texte: `<p>Notre petit cerveau lit ses capteurs ${nombre(1 / C.PERIODE_LIGNE, 0)} fois par seconde. Entre deux lectures, il ne sait rien : les moteurs gardent leur réglage.</p>
<p>À ${VITESSES[0]} cm/s, il avance de ${fixe(VALEURS.avance(VITESSES[0]), 0)} cm entre deux lectures. À ${VITESSES[4]} cm/s, de ${fixe(VALEURS.avance(VITESSES[4]), 0)} cm : le ruban peut avoir tourné entre-temps.</p>
<p>Les solutions des ingénieurs : lire les capteurs plus souvent, mettre plus de capteurs (5 ou 8 en rangée : on voit <b>de combien</b> on est décalé), ralentir avant les virages.</p>
<div class="encadre-rob">Tu peux programmer ton propre suiveur de ligne avec des blocs dans <a href="livre.html?l=robots/atelier-robot">l'atelier du robot</a>.</div>`,
      entree: (app) => vraie(app),
    },
  ],
};
