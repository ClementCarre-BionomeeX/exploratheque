// SPDX-License-Identifier: LGPL-3.0-or-later
// La vue « tic par tic » du processeur (vague 4) : le dessin du processeur autour de son bus (qui parle, qui écoute,
// animé), le temps en cours (chercher, décoder, exécuter) dit en phrase, l'écran, le chronogramme des signaux de
// commande, et le tableau de la mémoire (16 cases, en binaire ou en décimal, avec la « mnémonique » de chaque octet :
// CHARGER 14…) qu'on peut modifier. Boutons : ⏯ jouer / pause, ⏭️ un tic, ⏩ une instruction, la vitesse, ↺ recommencer.
//
// creerVueCPU(zone, { boites, octets, edition, chrono, memoire, memoireDabord, quand }) → vue
//   boites   la bibliothèque (le PROCESSEUR de l'enfant, sinon celui de l'usine : choisirProcesseur)
//   octets   le programme rangé au départ (16 octets) ; edition : on peut changer les cases (vrai par défaut)
//   memoire: false   sans le tableau de la mémoire (l'atelier « Programmer mon processeur » a le sien)
//   quand(ev, d)  'tic' (d = état), 'arret' (d = état), 'case' ({ k, v }) quand une case est changée à la main
//   vue.charger(octets) / vue.recommencer() / vue.tic() / vue.instruction() / vue.jouer(oui) / vue.vitesse(k)
//   vue.ordi (logique/ordinateur.js) ; vue.octets (le programme, modifié par le tableau) ; vue.detruire()
//   souris: true   le processeur labyrinthe (PROCESSEUR-SOURIS de l'enfant, sinon celui de l'usine) avec son
//                  périphérique dessiné (vue-labyrinthe.js) dans zoneLabyrinthe (sinon sous le dessin du processeur) ;
//                  plan : le labyrinthe de départ ; vue.plan(p) en change (la souris revient au départ)
import { el } from '../../../commun/outils.js';
import { creerOrdinateur, rolesDe } from './ordinateur.js';
import { SIGNAUX, SIGNAUX_PERIPH, PHASES } from './emulateur.js';
import { decoder, coder, binaire, jeu, COTES_REGARD } from './instructions.js';
import { creerVueLabyrinthe } from './vue-labyrinthe.js';
import { FIXES } from './labyrinthe5.js';
import { reponse } from './souris.js';
import { creerChrono, AIDE_CHRONO } from './chrono.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { boiteUsine } from './solutions.js';

const NS = 'http://www.w3.org/2000/svg';
/** Les vitesses : tics par seconde (Infinity = à fond : autant que l'ordinateur peut, en gardant l'écran vivant) */
export const VITESSES = [{ nom: '🐢 1 tic/s', tps: 1 }, { nom: '🚶 3 tics/s', tps: 3 }, { nom: '🐇 12 tics/s', tps: 12 }, { nom: '🚀 à fond', tps: Infinity }];
const lignesChrono = (souris) => [{ nom: 'T0' }, { nom: 'T1' }, { nom: 'T2' }, ...[...SIGNAUX, ...(souris ? SIGNAUX_PERIPH : [])].filter((s) => s.nom !== 'P' && s.nom !== 'OP').map((s) => ({ nom: s.nom })), { nom: 'BUS', largeur: 8 }, { nom: 'CP', largeur: 4 }];

/** La mnémonique d'un octet lu comme une instruction : « CHARGER 14 », « AFFICHER », « (code libre) » ; souris : le processeur labyrinthe */
export function mnemonique(x, souris = false) {
  const { adr, instr } = decoder(x, souris);
  if (!instr) return '(code libre)';
  if (instr.code === 11) return `REGARDER ${adr}${adr < 4 ? ` (${COTES_REGARD[adr]})` : ''}`;
  return instr.adresse ? `${instr.nom} ${adr}` : instr.nom;
}
const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;

/**
 * Le processeur à faire tourner : celui de l'enfant (s'il l'a fabriqué, et qu'on y reconnaît toutes les pièces),
 * sinon celui de l'usine. → { schema, boites, usine }
 */
export function choisirProcesseur(boites, souris = false) {
  const d = boites[souris ? 'PROCESSEUR-SOURIS' : 'PROCESSEUR'];
  const complet = (sch) => { const r = rolesDe(sch); return ['ram', 'cp', 'ri', 'acu', 'bus', 'uc', 'seq', ...(souris ? ['lab'] : [])].every((k) => r[k]) && (!souris || r.ucSouris); };
  if (d && !d.scellee && complet(d.schema)) return { schema: d.schema, usine: false };
  const u = d && d.scellee ? d : boiteUsine(souris ? 'processeur-souris' : 'processeur');
  return { schema: u.schema, usine: true };
}

/** Ce qui se passe pendant le temps en cours, en mots */
export function phraseTemps(e) {
  if (e.arret) return '⏹️ <b>Arrêté</b> : le programme a rencontré STOP. Touche ↺ pour recommencer.';
  const souris = !!e.souris;
  const instr = jeu(souris)[e.code];
  const nom = mnemonique(e.ri, souris);
  if (e.phase === 0) return `<b>T0 · chercher</b> : CP vaut ${e.cp}, donc la RAM montre la case ${e.cp} (${octetHTML(e.mem[e.cp])}) et la dit sur le bus. Au tic, RI la range, et CP avance à ${(e.cp + 1) % 16}.`;
  if (e.phase === 1) {
    if (!instr) return `<b>T1 · décoder</b> : RI contient ${octetHTML(e.ri)}, un code libre (${e.code}) : aucune ligne du décodeur ne s'allume, il n'y aura rien à faire.`;
    if (instr.souris) return `<b>T1 · décoder</b> : RI contient ${octetHTML(e.ri)} = <b>${nom}</b>. Le décodeur de la souris allume sa ligne ${instr.nom}. Au tic, rien n'est rangé.`;
    return `<b>T1 · décoder</b> : RI contient ${octetHTML(e.ri)} = <b>${nom}</b>. Le décodeur allume la ligne ${instr.nom}${instr.adresse ? ` ; l'adresse de la RAM vient maintenant de l'instruction : la case ${e.adr} (elle contient ${e.mem[e.adr]})` : ''}. Au tic, rien n'est rangé.`;
  }
  const v = e.mem[e.adr];
  const debut = `<b>T2 · exécuter ${nom}</b> : `;
  switch (e.code) {
    case 0: return `${debut}au tic, ARRÊT s'allume : le processeur s'arrête.`;
    case 1: return `${debut}la RAM dit ${v} sur le bus ; au tic, ACC le prend.`;
    case 2: return `${debut}ACC dit ${e.acc} sur le bus ; au tic, la RAM le range dans la case ${e.adr}.`;
    case 3: return `${debut}la RAM dit ${v} sur le bus ; l'UAL calcule ${e.acc} + ${v} = ${(e.acc + v) & 255}${e.acc + v > 255 ? ' (on a dépassé 255 : on repart de 0)' : ''} ; au tic, ACC le prend.`;
    case 4: return `${debut}la RAM dit ${v} sur le bus ; l'UAL calcule ${e.acc} − ${v} = ${(e.acc - v) & 255}${e.acc < v ? ' (sous 0 : on repart de 255)' : ''} ; au tic, ACC le prend.`;
    case 5: return `${debut}au tic, CP prend ${e.adr} : la prochaine instruction sera celle de la case ${e.adr}.`;
    case 6: return e.z ? `${debut}ACC vaut 0 (Z allumé) : au tic, CP prend ${e.adr}, on saute.` : `${debut}ACC vaut ${e.acc}, pas 0 (Z éteint) : on ne saute pas, CP reste à ${e.cp}.`;
    case 7: return `${debut}ACC dit ${e.acc} sur le bus ; au tic, l'écran le prend et l'affiche.`;
    case 8: if (souris) return `${debut}MAV s'allume : au tic, la souris avance d'une case${e.souris.devant ? ' … mais il y a un mur devant elle : bonk ! Elle ne bougera pas' : ''}.`; break;
    case 9: if (souris) return `${debut}MTG s'allume : au tic, la souris tourne d'un quart de tour vers la gauche.`; break;
    case 10: if (souris) return `${debut}MTD s'allume : au tic, la souris tourne d'un quart de tour vers la droite.`; break;
    case 11: if (souris) return `${debut}la question ${e.adr} (${COTES_REGARD[e.adr & 3] || 'rien'}) arrive au labyrinthe, qui répond <b>${e.souris.reponse}</b> sur le bus (${e.adr === 3 ? (e.souris.reponse ? 'pas encore le fromage' : 'je suis sur le fromage !') : e.adr < 3 ? (e.souris.reponse ? 'un mur' : 'un passage') : 'question inconnue'}) ; au tic, ACC le prend.`; break;
    default: break;
  }
  return `${debut}code libre : rien à faire.`;
}

/** Le dessin du processeur (SVG, refait à chaque tic) */
function dessinCPU(e, { usine }) {
  const s = e.signaux;
  const parle = (x) => (x ? ' actif' : '');
  const boite = (x, y, w, h, titre, contenu, classe = '') => `<g class="bloc-cpu${classe}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text x="${x + 10}" y="${y + 22}" class="titre-bloc-cpu">${titre}</text>${contenu}</g>`;
  const t = (x, y, txt, cl = 'valeur-cpu', ancre = 'middle') => `<text x="${x}" y="${y}" class="${cl}" text-anchor="${ancre}">${txt}</text>`;
  const bits = (x, y, v, n, cl = '') => Array.from({ length: n }, (_, k) => { const b = (v >> (n - 1 - k)) & 1; return `<circle cx="${x + k * 16}" cy="${y}" r="6" class="led-cpu${b ? ' un' : ''}${cl}"/>`; }).join('');
  let g = '';
  // le bus de données, au milieu
  const actifBus = s.PR || s.PA;
  g += `<rect x="20" y="184" width="510" height="30" rx="8" class="bus-cpu${actifBus ? ' actif' : ''}"/>${t(275, 205, `🚌 BUS = ${e.bus}${e.conflit ? ' ⚡ conflit' : ''}`, 'texte-bus-cpu')}`;
  // les pattes : un chemin dans le sens où va le nombre (de qui parle vers le bus, du bus vers qui écoute)
  const patte = (d, actif, cl = '') => `<path d="${d}" class="patte-cpu${cl}"/>${actif ? `<path d="${d}" class="flux-cpu"/>` : ''}`;
  g += patte('M265,140 V184', s.PR) + patte('M285,184 V140', s.ER, ' ecoute');
  g += patte('M445,184 V120', s.EI, ' ecoute');
  g += patte('M265,262 V214', s.PA) + patte('M285,214 V262', s.EA, ' ecoute');
  g += patte('M445,214 V262', s.EE, ' ecoute');
  // l'adresse de la RAM : de CP pendant « chercher », de RI ensuite
  g += `<path d="M140,60 H190" class="adresse-cpu${e.phase === 0 ? ' actif' : ''}"/><path d="M370,98 C 355,98 355,110 340,110" class="adresse-cpu${e.phase > 0 ? ' actif' : ''}"/>`;
  // le saut : ADR → CP
  g += `<path d="M380,112 C 300,160 120,150 90,100" class="saut-cpu${s.SA ? ' actif' : ''}"/>`;
  g += boite(20, 20, 120, 80, '👉 CP', t(80, 64, e.cp, 'grand-cpu') + t(80, 88, binaire(e.cp, 4), 'petit-cpu'), s.AV || s.SA ? ' ecoute' : '');
  g += boite(190, 20, 150, 120, '🗂️ RAM', t(265, 56, `case ${e.adresse}`, 'petit-cpu') + t(265, 86, e.mem[e.adresse], 'grand-cpu') + t(265, 110, octetHTMLsvg(e.mem[e.adresse]), 'petit-cpu') + t(265, 130, e.phase === 0 ? 'adresse : CP' : 'adresse : ADR', 'mini-cpu'), s.PR ? ' parle' : s.ER ? ' ecoute' : '');
  g += boite(370, 20, 150, 100, '📜 RI', t(445, 58, octetHTMLsvg(e.ri), 'petit-cpu') + t(445, 84, mnemonique(e.ri), 'moyen-cpu') + t(445, 106, `CODE ${e.code} · ADR ${e.adr}`, 'mini-cpu'), s.EI ? ' ecoute' : '');
  g += boite(190, 262, 150, 118, '🏺 ACC', t(265, 306, e.acc, 'grand-cpu') + t(265, 330, binaire(e.acc, 8), 'petit-cpu') + t(265, 352, s.EA ? (s.P ? 'prend le bus' : `UAL : ACC ${s.OP ? '−' : '+'} bus`) : 'garde', 'mini-cpu')
    + `<circle cx="318" cy="285" r="9" class="led-cpu${e.z ? ' un' : ''}"/>${t(318, 372, 'Z', 'mini-cpu')}`, s.PA ? ' parle' : s.EA ? ' ecoute' : '');
  g += boite(370, 262, 150, 118, '📺 ÉCRAN', bits(389, 300, e.ecran, 8) + t(445, 340, e.ecran, 'grand-cpu'), s.EE ? ' ecoute' : '');
  // l'unité de contrôle : les trois temps et les signaux allumés
  const temps = PHASES.map((nom, k) => `<rect x="560" y="${48 + k * 30}" width="130" height="24" rx="12" class="temps-cpu${e.phase === k ? ' actif' : ''}"/>${t(625, 65 + k * 30, `T${k} ${nom}`, 'mini-cpu')}`).join('');
  const sig = SIGNAUX.map((x, k) => {
    const v = s[x.nom];
    return `<circle cx="572" cy="${152 + k * 21}" r="6" class="led-cpu${v ? ' un' : ''}"/>${t(584, 157 + k * 21, `${x.nom}${x.nom === 'OP' ? ` ${v ? '−' : '+'}` : ''}`, `mini-cpu${v ? ' allume' : ''}`, 'start')}`;
  }).join('');
  g += boite(550, 20, 150, 360, '🎼 UC', temps + sig + (e.arret ? t(625, 378, '⏹️ ARRÊT', 'moyen-cpu arret-cpu') : ''));
  if (e.souris) {
    // le périphérique labyrinthe, sur la 3e place du bus : il parle quand PL ; ses ordres MAV, MTG, MTD
    const m = e.souris;
    g += patte('M95,262 V214', s.PL);
    const ordres = ['MAV', 'MTG', 'MTD', 'PL'].map((nm, k) => `<circle cx="${41 + k * 36}" cy="350" r="6" class="led-cpu${s[nm] ? ' un' : ''}"/>${t(41 + k * 36, 371, nm, `mini-cpu${s[nm] ? ' allume' : ''}`)}`).join('');
    g += boite(20, 262, 150, 118, '🐭 LABYRINTHE', t(95, 304, `Q = ${m.q}${m.q < 4 ? ` (${COTES_REGARD[m.q]})` : ''}`, 'mini-cpu') + t(95, 330, `S = ${m.reponse}`, 'moyen-cpu') + ordres, s.PL ? ' parle' : s.MAV || s.MTG || s.MTD ? ' ecoute' : '');
  }
  g += t(20, 396, usine ? `processeur${e.souris ? ' labyrinthe' : ''} de l'usine 🔒` : `ton processeur${e.souris ? ' labyrinthe' : ''} 💻`, 'mini-cpu', 'start');
  return g;
}
/** Un mur devant la souris ? (pour annoncer le bonk avant le tic) */
const murDevant = (m) => (m ? reponse(m, 0) : 0);
/** Un octet en deux couleurs, dans un texte SVG */
const octetHTMLsvg = (x) => `<tspan class="code-cpu">${binaire(x >> 4, 4)}</tspan> <tspan class="adr-cpu">${binaire(x & 15, 4)}</tspan>`;

/** Le tableau de la mémoire : une ligne par case ; toucher une ligne ouvre l'éditeur de la case (si edition) */
function tableMemoire(zone, { lire, ecrire, edition, souris = false }) {
  let enBinaire = true, choisie = -1;
  const table = el('table', { class: 'table-verite table-memoire-cpu' });
  const bBase = el('button', { class: 'petit', 'data-base': '1', onclick: () => { enBinaire = !enBinaire; bBase.textContent = enBinaire ? '🔟 Voir en décimal' : '0️⃣1️⃣ Voir en binaire'; dessiner(); } }, '🔟 Voir en décimal');
  const editeur = el('div', { class: 'editeur-case', 'aria-live': 'polite' });
  zone.append(el('div', { class: 'rangee' }, bBase, edition ? el('span', { class: 'petit-texte' }, 'Touche une case pour la changer.') : null), table, editeur);
  function dessiner(e) {
    const st = e || lire();
    const m = st.mem;
    table.replaceChildren(el('tr', {}, el('th', {}, 'case'), el('th', {}, enBinaire ? 'octet (binaire)' : 'octet (décimal)'), el('th', {}, 'lu comme une instruction')),
      ...m.map((x, k) => el('tr', { 'data-case': k, class: `${k === st.adresse && !st.arret ? 'adressee' : ''}${k === choisie ? ' choisie' : ''}`, onclick: edition ? () => choisir(k) : null },
        el('td', {}, `${k === st.cp && !st.arret ? '👉 ' : ''}${k}`), el('td', { html: enBinaire ? octetHTML(x) : String(x) }), el('td', {}, mnemonique(x, souris)))));
  }
  function choisir(k) {
    choisie = k;
    const m = lire().mem;
    const x = m[k];
    const d = decoder(x, souris);
    const instrs = jeu(souris);
    const selInstr = el('select', { 'aria-label': 'instruction', 'data-instr': '1' }, ...instrs.map((i) => el('option', { value: i.code, selected: d.code === i.code || null }, i.nom)),
      el('option', { value: 'n', selected: d.code >= instrs.length || null }, '(un nombre)'));
    const selAdr = el('select', { 'aria-label': 'adresse', 'data-adr': '1' }, ...Array.from({ length: 16 }, (_, a) => el('option', { value: a, selected: d.adr === a || null }, `case ${a}`)));
    const nombre = el('input', { type: 'number', min: 0, max: 255, value: x, 'aria-label': 'le nombre de la case', 'data-nombre': '1', class: 'nombre-case' });
    const fils = el('div', { class: 'octet-instr' });
    // (refaire l'éditeur enlève le champ du nombre, qui envoie alors un « change » : on ne le refait pas deux fois)
    let fait = false;
    const poser = (v) => { if (fait) return; fait = true; ecrire(k, v & 255); choisir(k); };
    for (let b = 7; b >= 0; b--) {
      if (b === 3) fils.append(el('span', { class: 'milieu' }));
      fils.append(el('button', { class: `${b >= 4 ? 'code' : 'adr'}${(x >> b) & 1 ? ' un' : ''}`, 'data-bit': b, 'aria-label': `fil ${2 ** b}`, onclick: () => poser(x ^ (1 << b)) }, String((x >> b) & 1)));
    }
    selInstr.onchange = () => { if (selInstr.value !== 'n') poser(coder(+selInstr.value, +selAdr.value)); };
    selAdr.onchange = () => { if (selInstr.value !== 'n') poser(coder(+selInstr.value, +selAdr.value)); };
    nombre.onchange = () => { const v = Math.max(0, Math.min(255, Math.round(+nombre.value || 0))); poser(v); };
    editeur.replaceChildren(el('div', { class: 'q-sci' }, el('b', {}, `Case ${k} : `), selInstr, ' ', selAdr, el('span', { class: 'petit-texte' }, ' ou le nombre '), nombre,
      el('button', { class: 'petit', 'data-fermer-case': '1', onclick: () => { choisie = -1; editeur.replaceChildren(); dessiner(); } }, '✔ Fini')), fils,
    el('p', { class: 'petit-texte', html: `= ${octetHTML(x)} = ${x} → lu comme une instruction : <b>${mnemonique(x, souris)}</b>` }));
    dessiner();
  }
  dessiner();
  return { dessiner, choisir, get binaire() { return enBinaire; } };
}

export function creerVueCPU(zone, { boites, octets = [], edition = true, chrono: avecChrono = true, memoire: avecMemoire = true, memoireDabord = false, quand = () => {},
  souris = false, plan = null, zoneLabyrinthe = null } = {}) {
  const proc = choisirProcesseur(boites, souris);
  const ordi = creerOrdinateur(proc.schema, boites);
  const vue = { ordi, octets: octets.slice(0, 16).concat(new Array(16).fill(0)).slice(0, 16), usine: proc.usine, souris: !!ordi.souris };
  let lePlan = plan || FIXES.couloir();
  let joue = false, vitesse = 1, anim = 0, dernier = 0, reserve = 0;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 720 402'); svg.setAttribute('class', 'dessin-cpu'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'le processeur et son bus');
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const affiches = el('div', { class: 'affiches-cpu' });
  const bJouer = el('button', { class: 'principal', 'data-jouer': '1', onclick: () => vue.jouer(!joue) }, '⏯ Jouer');
  const bTic = el('button', { class: 'petit', 'data-tic': '1', onclick: () => { vue.jouer(false); vue.tic(); } }, '⏭️ Un tic');
  const bInstr = el('button', { class: 'petit', 'data-instruction': '1', onclick: () => { vue.jouer(false); vue.instruction(); } }, '⏩ Une instruction');
  const selVitesse = el('select', { 'aria-label': 'vitesse', 'data-vitesse': '1', onchange: () => vue.vitesse(+selVitesse.value) }, ...VITESSES.map((v, k) => el('option', { value: k, selected: k === vitesse || null }, v.nom)));
  const bDebut = el('button', { class: 'petit', 'data-recommencer-cpu': '1', onclick: () => vue.recommencer() }, '↺ Au début');
  const compteur = el('span', { class: 'petit-texte compteur-cpu' });
  const zoneMem = el('div', { class: 'memoire-cpu' });
  const zoneChrono = el('div');
  const commandes = el('div', { class: 'rangee commandes-cpu' }, bJouer, bTic, bInstr, selVitesse, bDebut, compteur);
  // pour écrire un programme, la mémoire d'abord ; pour regarder tourner, le dessin d'abord
  if (memoireDabord) zone.append(zoneMem, commandes, affiches, svg, phrase, zoneChrono);
  else zone.append(commandes, svg, phrase, affiches, zoneMem, zoneChrono);
  let labVue = null;
  if (vue.souris) {
    const zl = zoneLabyrinthe || el('div', { class: 'sorties-cpu' });
    if (!zoneLabyrinthe) svg.after(zl);
    labVue = creerVueLabyrinthe(zl);
    vue.labyrinthe = labVue;
  }
  const memoire = avecMemoire ? tableMemoire(zoneMem, {
    lire: () => ordi.etat(), edition, souris: vue.souris,
    ecrire(k, v) { vue.octets[k] = v; const c = ordi.sim.memoire(ordi.roles.ram); if (c) { c[k] = v; ordi.sim.aFaire = null; ordi.sim.stabiliser(); } rendre(); quand('case', { k, v }); },
  }) : { dessiner() {}, choisir() {} };
  if (avecMemoire) zoneMem.append(aideLecture([
    'Le tableau est la mémoire : 16 cases, de 0 à 15. Le programme ET les nombres sont dedans, mélangés.',
    'Colonne « octet » : ce que garde la case, en <span class="code-instr">CODE</span> (violet) + <span class="adr-instr">ADRESSE</span> (bleu), ou en décimal.',
    'Colonne « lu comme une instruction » : ce que ferait cet octet si CP tombait dessus. Pour une case de nombres (25…), ça ne veut rien dire : c\'est juste un nombre.',
    'Le doigt 👉 montre CP (la prochaine instruction). La ligne jaune est la case que la RAM montre en ce moment (son adresse).',
  ], { titre: 'Comment lire le tableau de la mémoire' }));
  let chrono = null, instants = [];
  if (avecChrono) {
    chrono = creerChrono(zoneChrono, { signaux: lignesChrono(vue.souris), titre: 'Le chronogramme des signaux de commande (une colonne par tic)' });
    zoneChrono.append(aideLecture([
      ...AIDE_CHRONO.slice(0, 5),
      'T0, T1, T2 : les trois temps (chercher, décoder, exécuter). Un seul est allumé à la fois : regarde-les monter en escalier.',
      ...[...SIGNAUX, ...(vue.souris ? SIGNAUX_PERIPH : [])].filter((s) => s.nom !== 'P' && s.nom !== 'OP').map((s) => `<b>${s.nom}</b> : ${s.phrase}.`),
      'BUS : le nombre qui passe sur le bus pendant ce temps. CP : le numéro de la prochaine case à lire.',
      'Une colonne = l\'état PENDANT un temps : ce qui est allumé là sera pris par les pièces au tic suivant.',
    ], { titre: 'Comment lire le chronogramme du processeur' }));
  }
  const instant = (e) => ({ T0: +(e.phase === 0), T1: +(e.phase === 1), T2: +(e.phase === 2), ...e.signaux, BUS: e.bus, CP: e.cp });
  function rendre() {
    const e = ordi.etat();
    if (e.souris) { e.souris.devant = murDevant(ordi.souris); if (labVue) labVue.montrer(ordi.souris); }
    svg.innerHTML = dessinCPU(e, proc);
    phrase.innerHTML = phraseTemps(e);
    affiches.innerHTML = `📺 Affichés : ${ordi.affiches.length ? ordi.affiches.slice(-12).map((x) => `<b>${x}</b>`).join(', ') : '(rien encore)'}${ordi.affiches.length > 12 ? ' …' : ''}`;
    compteur.textContent = `${ordi.instructions} instruction${ordi.instructions > 1 ? 's' : ''} · ${ordi.tics} tic${ordi.tics > 1 ? 's' : ''}`;
    memoire.dessiner(e);
    if (chrono) chrono.remplir(instants.slice(-40));
    vue.etat = e;
    return e;
  }
  function noter() { if (chrono) { instants.push(instant(ordi.etat())); if (instants.length > 200) instants = instants.slice(-40); } }
  vue.charger = (oct) => { vue.octets = oct.slice(0, 16).concat(new Array(16).fill(0)).slice(0, 16); return vue.recommencer(); };
  vue.recommencer = () => { vue.jouer(false); ordi.charger(vue.octets, vue.souris ? lePlan : null); instants = []; noter(); return rendre(); };
  /** Un autre labyrinthe (processeur labyrinthe) : la souris revient au départ, le programme aussi */
  vue.plan = (p) => { if (p) lePlan = p; return vue.recommencer(); };
  /** Un tic (sans redessiner si `muet`) */
  function unTic(muet) {
    if (ordi.arrete) return false;
    ordi.tic(); noter();
    if (!muet) { const e = rendre(); quand('tic', e); if (e.arret) quand('arret', e); }
    return true;
  }
  vue.tic = () => { unTic(false); return vue.etat; };
  vue.instruction = () => { let k = 0; do { unTic(true); k++; } while (ordi.phase > 0 && k < 6); const e = rendre(); quand('tic', e); if (e.arret) { quand('arret', e); } return e; };
  vue.vitesse = (k) => { vitesse = Math.max(0, Math.min(VITESSES.length - 1, k)); selVitesse.value = vitesse; };
  vue.jouer = (oui) => {
    joue = !!oui && !ordi.arrete;
    bJouer.textContent = joue ? '⏸ Pause' : '⏯ Jouer';
    cancelAnimationFrame(anim);
    if (joue) { dernier = performance.now(); reserve = 1; anim = requestAnimationFrame(boucle); }
  };
  function boucle(t) {
    if (!joue) return;
    const tps = VITESSES[vitesse].tps;
    let n = 0;
    if (tps === Infinity) { const fin = performance.now() + 14; while (performance.now() < fin && unTic(true)) n++; } else {
      reserve += ((t - dernier) / 1000) * tps; dernier = t;
      while (reserve >= 1 && unTic(true)) { reserve -= 1; n++; }
    }
    if (n) { const e = rendre(); quand('tic', e); if (e.arret) quand('arret', e); }
    if (ordi.arrete) { vue.jouer(false); return; }
    anim = requestAnimationFrame(boucle);
  }
  vue.detruire = () => { joue = false; cancelAnimationFrame(anim); };
  vue.rendre = rendre;
  vue.memoire = memoire;
  vue.recommencer();
  return vue;
}
