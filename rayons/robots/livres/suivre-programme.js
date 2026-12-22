// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Suivre un programme » (planche « Comment pense un ordinateur », vague 3) : le compteur de programme (CP,
// le doigt qui suit les lignes de la recette), le format des instructions (un octet = CODE de 4 fils + ADRESSE de
// 4 fils, choix C-L32, logique/instructions.js), le registre d'instruction (RI), et le cycle « chercher » : CP, la
// RAM et RI branchés ensemble lisent un programme case après case. Niveaux cp, ri.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot, boitesCompletes, planAvecChrono } from '../logique/outils.js';
import { INSTRUCTIONS, decoder, coder, binaire, lire, PROGRAMME_EXEMPLE } from '../logique/instructions.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

/** Un octet coupé en deux, avec des couleurs : CODE (violet) et ADRESSE (bleu) */
const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;

/** La table des 8 instructions */
const tableInstructions = () => `<table class="table-verite table-instructions"><tr><th class="entree-table">CODE</th><th class="attendu-table">instruction</th><th>ce qu'elle fait (a = l'adresse)</th></tr>${INSTRUCTIONS.map((x) => `<tr><td><span class="code-instr">${binaire(x.code, 4)}</span> (${x.code})</td><td><b>${x.nom}</b></td><td>${x.phrase('a')}</td></tr>`).join('')}</table>`;

/** Un octet à régler fil par fil ; on lit tout de suite l'instruction qu'il code */
function lireOctet(app, livre) {
  app.vider(); app.titre('Une instruction = un octet');
  let x = 0;
  const fils = el('div', { class: 'octet-instr', role: 'group', 'aria-label': 'les 8 fils de l\'octet' });
  const phrase = phraseLecture();
  const lecture = el('div', { class: 'q-sci', 'aria-live': 'polite' });
  function dessiner() {
    fils.replaceChildren();
    for (let k = 7; k >= 0; k--) {
      if (k === 3) fils.append(el('span', { class: 'milieu' }));
      const b = (x >> k) & 1;
      fils.append(el('button', { class: `${k >= 4 ? 'code' : 'adr'}${b ? ' un' : ''}`, 'data-fil': k, 'aria-label': `fil ${2 ** k} : ${b}`, onclick: () => { x ^= 1 << k; dessiner(); } }, String(b)));
    }
    const d = decoder(x);
    lecture.innerHTML = `Octet ${octetHTML(x)} (= ${x}) → CODE <span class="code-instr">${d.code}</span>, ADRESSE <span class="adr-instr">${d.adr}</span>`;
    phrase.innerHTML = `<b>${lire(x)}</b>`;
    livre.signaler('octet', { x });
    if (x === coder(1, 14)) { livre.signaler('charger14'); livre.reussir('lire-instruction'); }
  }
  app.corps.append(el('p', { class: 'petit-texte', html: 'Touche les chiffres : les 4 de gauche (violets) font le <span class="code-instr">CODE</span>, les 4 de droite (bleus) l\'<span class="adr-instr">ADRESSE</span>.' }),
    fils, lecture, phrase, el('div', { html: tableInstructions() }), aideLecture([
      'Les 8 carrés sont les 8 fils d\'un octet, le plus grand à gauche (128), le plus petit à droite (1), comme quand on écrit un nombre.',
      'Les 4 carrés <b>violets</b> (128, 64, 32, 16) forment le CODE : un numéro de 0 à 15 qui dit QUOI faire.',
      'Les 4 carrés <b>bleus</b> (8, 4, 2, 1) forment l\'ADRESSE : un numéro de 0 à 15 qui dit SUR QUELLE CASE.',
      'Le tableau donne l\'instruction de chaque CODE. Les codes de 8 à 15 sont libres (pas encore d\'instruction).',
    ], { titre: 'Comment lire un octet d\'instruction' }));
  dessiner();
  app.octet = { regler(n) { x = n; dessiner(); }, get x() { return x; } };
}

/**
 * Le cycle « chercher » : CP → adresse de la RAM-16 → RI. À chaque tic, RI prend l'instruction de la case CP, et CP
 * avance. Le programme d'exemple (un compte à rebours) est rangé dans la RAM au départ.
 */
function chercher(app, livre) {
  app.vider(); app.titre('Chercher les instructions');
  const boites = boitesCompletes(app.etat);
  const pieces = [
    { id: 'e-A', type: 'interrupteur', nom: 'A', x: 20, y: 30, v: 1, fixe: true }, { id: 'e-R', type: 'interrupteur', nom: 'R', x: 20, y: 110, fixe: true },
    { id: 'e-C', type: 'interrupteur', nom: 'C', x: 20, y: 190, v: 1, fixe: true }, { id: 'h', type: 'horloge', nom: 'H', x: 20, y: 270, fixe: true },
    { id: 'cp', type: 'boite', boite: 'CP', x: 170, y: 80, fixe: true }, { id: 'ram', type: 'boite', boite: 'RAM-16', x: 400, y: 80, fixe: true },
    { id: 'ri', type: 'boite', boite: 'RI', x: 630, y: 200, fixe: true },
    { id: 's-CP', type: 'lampe', nom: 'CP', largeur: 4, x: 400, y: 280, fixe: true }, { id: 's-CODE', type: 'lampe', nom: 'CODE', largeur: 4, x: 860, y: 190, fixe: true },
    { id: 's-ADR', type: 'lampe', nom: 'ADR', largeur: 4, x: 860, y: 290, fixe: true }];
  const fils = [['e-A', 'S', 'cp', 'A'], ['e-R', 'S', 'cp', 'R'], ['cp', 'CP', 'ram', 'AD'], ['cp', 'CP', 's-CP', 'A'], ['ram', 'S', 'ri', 'I'], ['e-C', 'S', 'ri', 'C'], ['ri', 'CODE', 's-CODE', 'A'], ['ri', 'ADR', 's-ADR', 'A']]
    .map(([a, b, c, d]) => ({ de: [a, b], vers: [c, d] }));
  const table = el('table', { class: 'table-verite table-programme' });
  const phrase = phraseLecture();
  let lue = -1; // la case que RI vient de prendre
  const cp = () => app.plan.sim.lire('cp', 'CP');
  const ri = () => coder(app.plan.sim.lire('ri', 'CODE'), app.plan.sim.lire('ri', 'ADR'));
  const memoire = () => app.plan.sim.memoire('ram') || PROGRAMME_EXEMPLE;
  function dessiner() {
    if (!app.plan) return;
    const m = memoire(), c = cp();
    table.replaceChildren(el('tr', {}, el('th', {}, 'case'), el('th', {}, 'octet'), el('th', {}, 'en mots')),
      ...Array.from({ length: 16 }, (_, k) => el('tr', { 'data-ligne': k }, el('td', { class: k === lue ? 'pointe' : '' }, `${k === c ? '👉 ' : ''}${k}`), el('td', { class: k === lue ? 'pointe' : '', html: octetHTML(m[k]) }),
        el('td', { class: k === lue ? 'pointe' : '' }, k >= 7 ? (m[k] ? `le nombre ${m[k]}` : '0') : lire(m[k])))));
    phrase.innerHTML = lue < 0 ? `CP = ${c} : la prochaine instruction sera lue dans la case ${c} (👉).`
      : `RI a pris l'octet de la case ${lue} : ${octetHTML(ri())} = <b>${lire(ri())}</b>. CP est passé à ${c} (👉) : c'est la prochaine case à lire.`;
  }
  /** Un tic : l'horloge monte (RI prend la case CP, CP avance), puis redescend */
  function suivante() {
    const avant = cp();
    app.plan.horloge(1);
    lue = avant;
    app.plan.horloge(0);
    dessiner();
    livre.signaler('cherche', { k: lue });
    if (lue >= 2) livre.reussir('chercher');
  }
  function auDebut() {
    app.plan.horloge(0);
    app.plan.basculer('e-R', 1); app.plan.basculer('e-C', 0);
    app.plan.horloge(1); app.plan.horloge(0);
    app.plan.basculer('e-R', 0); app.plan.basculer('e-C', 1);
    lue = -1; dessiner();
  }
  planAvecChrono(app, { pieces, fils }, { boites, lectureSeule: true, hauteur: 'min(34vh, 300px)', signaux: [{ nom: 'H' }, { nom: 'CP', largeur: 4 }, { nom: 'CODE', largeur: 4 }, { nom: 'ADR', largeur: 4 }],
    quand: (ev, d) => { if (ev === 'tic' && d.H && app.plan) { lue = (cp() + 15) % 16; } if (ev === 'valeurs' || ev === 'tic') dessiner(); } });
  app.plan.sim.remplirMemoire('ram', PROGRAMME_EXEMPLE);
  app.plan.rafraichir();
  app.plan.boite.parentElement.after(el('div', { class: 'rangee' }, el('button', { class: 'principal', 'data-suivante': '1', onclick: suivante }, '👉 Chercher l\'instruction suivante'),
    el('button', { class: 'petit', 'data-debut': '1', onclick: auDebut }, '↺ Revenir à la case 0')), phrase, table, aideLecture([
    'Le tableau est la mémoire : une ligne par case, de 0 à 15.',
    'Colonne « octet » : ce qui est rangé dans la case, coupé en deux : <span class="code-instr">CODE</span> (violet) et <span class="adr-instr">ADRESSE</span> (bleu).',
    'Colonne « en mots » : ce que veut dire cet octet. Les cases 0 à 6 sont le programme ; les cases 13 et 14 gardent des nombres (le départ, 3, et le pas, 1).',
    'Le doigt 👉 montre CP : la case qui sera lue au prochain tic. La ligne en jaune est celle que RI vient de prendre.',
  ], { titre: 'Comment lire le tableau du programme' }));
  auDebut();
  app.chercher = { suivante, auDebut, get cp() { return cp(); }, get ri() { return ri(); } };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Suivre un programme',
  sousTitre: 'le compteur de programme et le registre d\'instruction',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le compteur', titre: 'Défi : le compteur de programme',
      texte: `<p>Un <b>programme</b>, c'est une liste d'${mot('instructions', 'Des ordres très simples, un par ligne : « prends ce nombre », « ajoute celui-là », « affiche », « arrête-toi ».')}, rangées dans les cases de la mémoire : la case 0, puis la 1, puis la 2… L'ordinateur les lit une par une, comme on suit une recette ligne par ligne avec le doigt.</p>
<p>Ce doigt, c'est le <b>compteur de programme</b> (CP) : il garde le numéro de la case à lire. Au tic :</p>
<ul><li><b>A</b> (Avancer) : CP + 1, la ligne suivante ;</li><li><b>S</b> (Sauter) : CP prend le nombre N, pour aller lire ailleurs (revenir en arrière, sauter une partie) ;</li><li><b>R</b> (Remettre) : CP repart à 0, le début du programme.</li></ul>
<p>Si plusieurs leviers sont levés, R gagne, puis S, puis A. C'est ton compteur d'avant, mais qu'on peut commander : il te faut ton REGISTRE-4, ton ADD-4 et tes aiguilleurs de bus.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte CP est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'cp', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'Les instructions', titre: 'Une instruction = un octet',
      texte: `<p>Une instruction est rangée dans une case, donc c'est un ${MOTS.octet}. Notre ordinateur le coupe en deux moitiés de 4 fils :</p>
<ul><li>les 4 grands fils : le <span class="code-instr">CODE</span>, ce qu'il faut faire ;</li><li>les 4 petits fils : l'<span class="adr-instr">ADRESSE</span>, sur quelle case (de 0 à 15).</li></ul>
<p>Exemple : ${octetHTML(coder(1, 14))} = CODE 1 (CHARGER), ADRESSE 14 : « mets dans ACC le nombre de la case 14 ».</p>
<p>Notre processeur connaîtra 8 instructions (le tableau à droite). Avec 4 fils d'adresse, il a 16 cases : son programme et ses nombres doivent y tenir ensemble.</p>
<div data-hypothese="octet-30"></div>
<div data-quand="hypothese-octet-30" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
<p data-quand="charger14" class="cache">✅ 0001 1110 : CHARGER 14. Pour l'ordinateur, une instruction n'est qu'un nombre (ici 30) : c'est le registre d'instruction qui le coupe en deux et lui donne un sens.</p>`,
      entree(app, livre) {
        lireOctet(app, livre);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'octet-30', question: 'Pour la mémoire, CHARGER 14 = 0001 1110 n\'est qu\'un nombre. Lequel (de 0 à 255) ?',
          rappel: ['Les 8 fils valent 128, 64, 32, 16 (le CODE) puis 8, 4, 2, 1 (l\'ADRESSE).', 'On additionne les valeurs des fils allumés.'],
          nombre: { min: 0, max: 255, pas: 1, depart: 15 }, tolerance: 0,
          pourquoi: [{ v: 'valeurs', t: 'J\'additionne les fils allumés : 16, puis 8 + 4 + 2', juste: true }, { v: 'quinze', t: '1 + 14 = 15', retour: 'Le CODE est dans les 4 grands fils : son 1 est sur le fil 16, pas sur le fil 1. Un octet n\'est pas « code + adresse », c\'est « code × 16 + adresse ».' }],
          reponse: 30,
          comparer: (pari, vrai, { defaut }) => `${defaut} 0001 1110 = 16 + 8 + 4 + 2 = <b>30</b> : le CODE vaut 1 × 16, l'ADRESSE 14.`,
          reveler: () => { debloquer(); app.octet.regler(coder(1, 14)); },
        });
      },
      actions: { montrer(app) { app.octet.regler(coder(1, 14)); } },
    },
    {
      chapitre: 'Les instructions', titre: 'Défi : le registre d\'instruction',
      texte: `<p>Quand l'ordinateur lit une instruction dans la mémoire, il la range dans un registre à part, le <b>registre d'instruction</b> (RI), pour la garder pendant qu'il l'exécute.</p>
<p>Au tic, si C (Charger) vaut 1, RI range l'octet I. Ses deux sorties le coupent en deux : CODE (les 4 grands fils) et ADR (les 4 petits).</p>
<p>Pas besoin de porte : un registre, et des fils bien rangés !</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte RI est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ri', { hauteur: 'min(52vh, 480px)' }); },
    },
    {
      chapitre: 'Chercher', titre: 'Chercher les instructions',
      texte: `<p>Branchons ensemble ton CP, une RAM-16 et ton RI (les tiens si tu les as, sinon ceux de l'usine 🔒) :</p>
<ul><li>CP donne l'adresse à la RAM ;</li><li>la RAM sort l'octet de cette case, qui arrive sur RI ;</li><li>au tic, <b>en même temps</b>, RI prend l'octet et CP avance d'une case.</li></ul>
<p>Dans la mémoire, un petit programme : un compte à rebours. Touche « 👉 Chercher l'instruction suivante » plusieurs fois, et suis le doigt dans le tableau.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
${modele('Ici on ne fait que CHERCHER les instructions : personne ne les exécute encore. Pas de saut, donc : CP avance toujours d\'une case. Le chronogramme montre CP qui avance et RI qui prend l\'octet à chaque tic.')}
<p data-quand="cherche" class="cache">👉 Une instruction de plus rangée dans RI : son CODE dit quoi faire, son ADRESSE sur quelle case.</p>`,
      entree(app, livre) { chercher(app, livre); },
      actions: { montrer(app) { const c = app.chercher; c.auDebut(); c.suivante(); c.suivante(); c.suivante(); } },
    },
    {
      chapitre: 'Et après ?', titre: 'Le chef d\'orchestre',
      texte: `<p>Tout est prêt pour un vrai petit ordinateur :</p>
<ul><li>la <b>mémoire vive</b>, avec le programme et les nombres ;</li><li>le <b>compteur de programme</b>, qui sait où lire ;</li><li>le <b>registre d'instruction</b>, qui garde ce qu'on a lu ;</li><li>l'<b>accumulateur</b> et son UAL, qui calculent ;</li><li>le <b>bus</b>, où chacun parle à son tour.</li></ul>
<p>Il manque le chef d'orchestre : l'<b>unité de contrôle</b>. À chaque instruction, elle fait trois temps : <b>chercher</b> (ce que tu viens de voir), <b>décoder</b> (lire le CODE), <b>exécuter</b> (donner la parole aux bonnes pièces sur le bus, faire calculer, ranger, sauter…). C'est le livre suivant : ${LIENS.livre('unite-controle', 'Le chef d\'orchestre')}, puis ${LIENS.livre('processeur', 'Le processeur')} qui assemble tout.</p>
${tableInstructions()}`,
      entree(app) {
        app.vider(); app.titre('Ton étage « suivre un programme »');
        app.corps.append(el('div', { class: 'mes-boites', html: ['cp', 'ri'].map((id) => `<div>${app.etat.reussis[id] ? '✔️' : '⬜'} <b>${id === 'cp' ? '👉 Le compteur de programme' : '📜 Le registre d\'instruction'}</b></div>`).join('') }));
      },
    },
  ],
};
