// SPDX-License-Identifier: LGPL-3.0-or-later
// La vue « tic par tic » du PROCESSEUR V2 (étape B du processeur labyrinthe) : le dessin du processeur autour de son
// grand bus (qui parle, qui écoute), le temps en cours dit en phrase, la mémoire de 256 cases (une grille de 16 × 16 :
// le programme, la case montrée par la RAM, la pile en haut), le programme relu en instructions (l'instruction en
// cours allumée), le labyrinthe-2 avec la souris sur la case X, et les boutons ⏯ ⏭️ ⏩ vitesse ↺.
//
// creerVueCPU2(zone, { boites, octets, plan, graine, quand, memoire, listing, zoneLabyrinthe, longueur }) → vue
//   boites   la bibliothèque (le PROCESSEUR-2 de l'enfant s'il est complet, sinon celui de l'usine : choisirProcesseur2)
//   octets   le programme (256 octets au plus) ; plan / graine : le labyrinthe de départ et la graine du dé
//   quand(ev, e)  'tic' (e = état), 'arret'
//   vue.charger(octets, { plan, graine, longueur }) / vue.recommencer() / vue.tic() / vue.instruction() / vue.jouer(oui)
//   vue.vitesse(k) / vue.plan(p) / vue.ordi / vue.etat / vue.chemin(cases) (un chemin à surligner) / vue.detruire()
import { el } from '../../../commun/outils.js';
import { creerOrdinateur2, rolesDe2 } from './ordinateur2.js';
import { SIGNAUX2, PHASES2 } from './emulateur2.js';
import { decoder2, nom2, DIRECTIONS } from './instructions2.js';
import { creerVueLabyrinthe2 } from './vue-labyrinthe2.js';
import { nomCase } from './souris.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { boiteUsine } from './solutions.js';

const NS = 'http://www.w3.org/2000/svg';
export const VITESSES2 = [{ nom: '🐢 1 tic/s', tps: 1 }, { nom: '🚶 3 tics/s', tps: 3 }, { nom: '🐇 15 tics/s', tps: 15 }, { nom: '🚀 à fond', tps: Infinity }];

/** Le processeur v2 à faire tourner : celui de l'enfant (complet), sinon celui de l'usine */
export function choisirProcesseur2(boites) {
  const d = boites['PROCESSEUR-2'];
  const complet = (sch) => { const r = rolesDe2(sch); return ['ram', 'cp', 'acu', 'bus', 'uc', 'seq', 'pile', 'adr', 'de', 'lab', 'ri', 'ra', 'x'].every((k) => r[k]); };
  if (d && !d.scellee && complet(d.schema)) return { schema: d.schema, usine: false };
  const u = d && d.scellee ? d : boiteUsine('processeur2');
  return { schema: u.schema, usine: true };
}

const dir = (a) => `${DIRECTIONS[a & 3]}${a > 3 ? ` (${a} : on ne garde que ${a & 3})` : ''}`;
/** Ce qui se passe pendant le temps en cours, en mots */
export function phraseTemps2(e) {
  if (e.arret) return '⏹️ <b>Arrêté</b> : le programme a rencontré STOP. Touche ↺ pour recommencer.';
  const c = e.ri, a = e.ra, i = decoder2(c);
  if (e.phase === 0) return `<b>T0 · chercher le code</b> : CP vaut ${e.cp}, la RAM montre la case ${e.cp} (${e.mem[e.cp]}) et la dit sur le bus. Au tic, RI la range et CP avance à ${(e.cp + 1) & 255}.`;
  if (e.phase === 1) return `<b>T1 · chercher le 2e octet</b> : RI vaut ${c}${i ? ` = <b>${i.nom}</b>` : ' (un code libre)'}. La RAM montre la case ${e.cp} (${e.mem[e.cp]}) ; au tic, RA la range et CP avance à ${(e.cp + 1) & 255}.`;
  const debut = `<b>T2 · exécuter ${nom2(c, a)}</b> : `;
  const v = e.mem[e.adresse];
  switch (i ? c : -1) {
    case 0: return `${debut}au tic, ARRÊT s'allume.`;
    case 1: return `${debut}la RAM dit ${v} (case ${e.adresse}) sur le bus ; au tic, ACC le prend.`;
    case 2: return `${debut}ACC dit ${e.acc} sur le bus ; au tic, la RAM le range dans la case ${e.adresse}.`;
    case 3: case 9: { const b = c === 3 ? v : a; return `${debut}l'UAL calcule ${e.acc} + ${b} = ${(e.acc + b) & 255}${e.acc + b > 255 ? ' : on a dépassé 255, la retenue s\'allumera' : ' : pas de retenue'}.`; }
    case 4: case 10: { const b = c === 4 ? v : a; return `${debut}l'UAL calcule ${e.acc} − ${b} = ${(e.acc - b) & 255}${e.acc >= b ? ` : ${e.acc} ≥ ${b}, la retenue s'allumera` : ' : sous 0 (on repart de 255), pas de retenue'}.`; }
    case 5: return `${debut}au tic, CP prend ${a} : la suite du programme est à la case ${a}.`;
    case 6: return e.z ? `${debut}ACC vaut 0 (Z allumé) : au tic, CP prend ${a}.` : `${debut}ACC vaut ${e.acc}, pas 0 : on ne saute pas.`;
    case 7: return `${debut}ACC dit ${e.acc} sur le bus ; au tic, l'écran l'affiche.`;
    case 8: return `${debut}RA dit ${a} sur le bus ; au tic, ACC le prend.`;
    case 11: return e.rs ? `${debut}la retenue est allumée : au tic, CP prend ${a}.` : `${debut}la retenue est éteinte : on ne saute pas.`;
    case 12: return `${debut}l'adresse est ${a} + X = ${a} + ${e.x} = ${e.adresse} ; la RAM dit ${v} ; au tic, ACC le prend.`;
    case 13: return `${debut}l'adresse est ${a} + X = ${a} + ${e.x} = ${e.adresse} ; au tic, la RAM y range ${e.acc}.`;
    case 14: return `${debut}ACC dit ${e.acc} sur le bus ; au tic, X le prend.`;
    case 15: return `${debut}X dit ${e.x} sur le bus ; au tic, ACC le prend.`;
    case 16: return `${debut}le dé montre ${e.de} (un nombre de 0 à ${a}) ; au tic, ACC le prend et le dé roule.`;
    case 17: return `${debut}la pile descend : ACC (${e.acc}) va dans la case LIBRE ${e.adresse}, qui devient le haut de la pile.`;
    case 18: return `${debut}le haut de la pile (case ${e.adresse} : ${v}) va dans ACC ; la pile remonte.`;
    case 19: return `${debut}CP (${e.cp}, l'instruction d'après) va sur la pile, case ${e.adresse} ; au tic, CP saute à ${a}.`;
    case 20: return `${debut}le haut de la pile (case ${e.adresse} : ${v}) va dans CP : on revient juste après l'APPELER.`;
    case 21: return `${debut}la case X = ${e.x}${e.x < 25 ? ` (${nomCase(e.x)})` : ''}, la direction ACC = ${dir(e.acc)} : le labyrinthe répond ${e.reponseLab}${e.reponseLab === 255 ? ' (le bord : pas de voisin)' : e.x < 25 ? ` (la case ${nomCase(e.reponseLab)})` : ''}.`;
    case 22: return `${debut}la case X = ${e.x}, vers ${dir(e.acc)} : le labyrinthe répond ${e.reponseLab} (${e.reponseLab ? 'un mur' : 'un passage'}).`;
    case 23: return `${debut}au tic, le labyrinthe casse le mur de la case X = ${e.x}${e.x < 25 ? ` (${nomCase(e.x)})` : ''} vers ${dir(e.acc)}.`;
    case 24: return `${debut}au tic, la case X = ${e.x}${e.x < 25 ? ` (${nomCase(e.x)})` : ''} reçoit la marque ${e.acc}.`;
    case 25: return `${debut}la marque de la case X = ${e.x} est ${e.reponseLab} ; au tic, ACC la prend.`;
    default: return `${debut}code libre : rien à faire.`;
  }
}

/** Le dessin du processeur v2 (SVG, refait à chaque tic) */
function dessinCPU2(e, { usine }) {
  const s = e.signaux;
  const t = (x, y, txt, cl = 'valeur-cpu', ancre = 'middle') => `<text x="${x}" y="${y}" class="${cl}" text-anchor="${ancre}">${txt}</text>`;
  const boite = (x, y, w, h, titre, contenu, classe = '') => `<g class="bloc-cpu${classe}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text x="${x + 8}" y="${y + 19}" class="titre-bloc-cpu">${titre}</text>${contenu}</g>`;
  const patte = (x, y1, y2, actif, ecoute = false) => { const d = `M${x},${y1} V${y2}`; return `<path d="${d}" class="patte-cpu${ecoute ? ' ecoute' : ''}"/>${actif ? `<path d="${d}" class="flux-cpu"/>` : ''}`; };
  const cl = (parle, ecoute) => (parle ? ' parle' : ecoute ? ' ecoute' : '');
  let g = '';
  const actif = s.PR || s.PA || s.PV || s.PX || s.PC || s.PL || s.PD;
  g += `<rect x="20" y="160" width="605" height="30" rx="8" class="bus-cpu${actif ? ' actif' : ''}"/>${t(322, 181, `🚌 BUS = ${e.bus}${e.conflit ? ' ⚡ conflit' : ''}`, 'texte-bus-cpu')}`;
  // les pattes (de qui parle vers le bus, du bus vers qui écoute)
  g += patte(60, 120, 160, s.PC) + patte(80, 160, 120, s.SA && s.SB, true);
  g += patte(195, 130, 160, s.PR) + patte(215, 160, 130, s.ER, true);
  g += patte(365, 160, 120, s.EI, true);
  g += patte(490, 160, 120, s.EV, true) + patte(510, 120, 160, s.PV);
  g += patte(52, 220, 190, s.PX) + patte(72, 190, 220, s.EX, true);
  g += patte(170, 220, 190, s.PA) + patte(190, 190, 220, s.EA, true);
  g += patte(407, 190, 220, s.EE, true);
  g += patte(500, 220, 190, s.PD) + patte(585, 220, 190, s.PL);
  // le saut : RA (ou le bus) → CP
  g += `<path d="M500,20 C 420,2 150,2 70,20" class="saut-cpu${s.SA ? ' actif' : ''}"/>`;
  const sourceAdr = e.phase < 2 ? 'CP' : s.AP ? (s.AH ? 'pile : HAUT' : 'pile : LIBRE') : s.AX ? 'RA + X' : 'RA';
  g += boite(20, 20, 100, 100, '👉 CP', t(70, 66, e.cp, 'grand-cpu') + t(70, 92, 'compteur', 'mini-cpu'), cl(s.PC, s.AV || s.SA));
  g += boite(135, 20, 150, 110, '🗂️ RAM-256', t(210, 60, `case ${e.adresse}`, 'petit-cpu') + t(210, 90, e.mem[e.adresse], 'grand-cpu') + t(210, 108, `adresse : ${sourceAdr}`, 'mini-cpu'), cl(s.PR, s.ER));
  g += boite(300, 20, 130, 100, '📜 RI (code)', t(365, 62, e.ri, 'grand-cpu') + t(365, 90, decoder2(e.ri) ? decoder2(e.ri).nom : 'code libre', 'mini-cpu'), cl(0, s.EI));
  g += boite(445, 20, 110, 100, '🔢 RA', t(500, 62, e.ra, 'grand-cpu') + t(500, 90, '2e octet', 'mini-cpu'), cl(s.PV, s.EV));
  g += boite(20, 220, 85, 110, '✖️ X', t(62, 268, e.x, 'grand-cpu') + t(62, 296, e.x < 25 ? `🐭 ${nomCase(e.x)}` : 'case ?', 'mini-cpu'), cl(s.PX, s.EX));
  g += boite(115, 220, 130, 110, '🏺 ACC', t(180, 268, e.acc, 'grand-cpu')
    + `<circle cx="150" cy="296" r="7" class="led-cpu${e.z ? ' un' : ''}"/>${t(150, 318, 'Z', 'mini-cpu')}<circle cx="210" cy="296" r="7" class="led-cpu${e.rs ? ' un' : ''}"/>${t(210, 318, 'retenue', 'mini-cpu')}`, cl(s.PA, s.EA));
  const nPile = (256 - e.sp) & 255;
  g += boite(255, 220, 95, 110, '📚 PILE', t(302, 262, nPile, 'grand-cpu') + t(302, 284, `nombre${nPile > 1 ? 's' : ''}`, 'mini-cpu') + t(302, 304, nPile ? `haut : ${e.sp}` : 'vide', 'mini-cpu'), s.SM || s.SD ? ' ecoute' : '');
  g += boite(360, 220, 95, 110, '📺 ÉCRAN', t(407, 274, e.ecran, 'grand-cpu'), cl(0, s.EE));
  g += boite(465, 220, 70, 110, '🎲 DÉ', t(500, 266, e.de, 'grand-cpu') + t(500, 294, `0 à ${e.ra}`, 'mini-cpu'), cl(s.PD, s.DT));
  g += boite(545, 220, 80, 110, '🧭 LAB.', t(585, 262, `S = ${e.reponseLab}`, 'mini-cpu') + t(585, 282, ['VOISIN', 'MUR ?', 'MARQUE', '—'][s.LQ & 3], 'mini-cpu') + t(585, 304, s.LC ? '🔨 casse' : s.LM ? '✏️ marque' : '', 'mini-cpu'), cl(s.PL, s.LC || s.LM));
  // l'unité de contrôle
  const temps = PHASES2.map((nom, k) => `<rect x="648" y="${44 + k * 28}" width="152" height="22" rx="11" class="temps-cpu${e.phase === k ? ' actif' : ''}"/>${t(724, 60 + k * 28, `T${k} ${nom}`, 'mini-cpu')}`).join('');
  const leds = SIGNAUX2.map((x, k) => {
    const v = s[x.nom];
    const cx = 656 + (k % 2) * 76, cy = 134 + Math.floor(k / 2) * 17;
    return `<circle cx="${cx}" cy="${cy}" r="5.5" class="led-cpu${v ? ' un' : ''}"/>${t(cx + 10, cy + 4, `${x.nom}${x.largeur ? ` ${v}` : ''}`, `mini-cpu${v ? ' allume' : ''}`, 'start')}`;
  }).join('');
  g += boite(640, 20, 168, 390, '🎼 UC-2', temps + leds + (e.arret ? t(724, 404, '⏹️ ARRÊT', 'moyen-cpu arret-cpu') : ''));
  g += t(20, 360, usine ? 'processeur v2 de l\'usine 🔒' : 'ton processeur v2 🧭', 'mini-cpu', 'start');
  g += t(20, 380, `${e.instructions} instruction${e.instructions > 1 ? 's' : ''} · ${e.tics} tic${e.tics > 1 ? 's' : ''}`, 'mini-cpu', 'start');
  return g;
}

/** La grille de la mémoire : 16 × 16 cases, en décimal */
function grilleMemoire(zone) {
  const table = el('table', { class: 'grille-mem2', 'aria-label': 'la mémoire de 256 cases' });
  zone.append(table);
  return {
    dessiner(e, longueur) {
      const instr = e.phase === 0 ? e.cp : (e.cp - e.phase) & 255; // le début de l'instruction en cours
      const lignes = [el('tr', {}, el('th', {}, ''), ...Array.from({ length: 16 }, (_, k) => el('th', {}, `+${k}`)))];
      for (let r = 0; r < 16; r++) {
        const cases = [el('th', {}, String(r * 16))];
        for (let k = 0; k < 16; k++) {
          const a = r * 16 + k;
          const cls = [a < longueur ? (a % 2 ? 'arg' : 'code') : '', e.sp && a >= e.sp ? 'pile' : '', a === e.adresse && !e.arret ? 'adressee' : '', !e.arret && (a === instr || a === instr + 1) ? 'cp' : ''].filter(Boolean).join(' ');
          cases.push(el('td', { class: cls, 'data-case': a, title: `case ${a} = ${e.mem[a]}` }, String(e.mem[a])));
        }
        lignes.push(el('tr', {}, ...cases));
      }
      table.replaceChildren(...lignes);
    },
  };
}

/** Le programme relu en instructions (2 octets chacune), l'instruction en cours allumée */
function listing(zone) {
  const ol = el('ol', { class: 'listing2', start: 0 });
  zone.append(ol);
  return {
    dessiner(e, longueur) {
      const instr = e.phase === 0 ? e.cp : (e.cp - e.phase) & 255;
      const lignes = [];
      for (let a = 0; a < longueur; a += 2) {
        lignes.push(el('li', { class: !e.arret && a === instr ? 'en-cours' : '', 'data-adresse': a, value: a },
          el('span', { class: 'adr-listing' }, `${a}`), el('span', { class: 'octets-listing' }, `${e.mem[a]} ${e.mem[a + 1]}`), el('span', {}, nom2(e.mem[a], e.mem[a + 1]))));
      }
      ol.replaceChildren(...lignes);
      const cur = ol.querySelector('.en-cours');
      if (cur && ol.scrollHeight > ol.clientHeight) ol.scrollTop = Math.max(0, cur.offsetTop - ol.clientHeight / 2);
    },
  };
}

/** La longueur du programme : jusqu'à la dernière case non nulle avant la case 200 (arrondie à une instruction entière) */
const longueurDe = (oct) => { let k = Math.min(200, oct.length) - 1; while (k >= 0 && !oct[k]) k--; return Math.min(200, (k + 2) & ~1); };

export function creerVueCPU2(zone, { boites, octets = [], plan = null, graine = 1, quand = () => {}, memoire = true, listing: avecListing = true, zoneLabyrinthe = null, longueur = null, lab: avecLab = true } = {}) {
  const proc = choisirProcesseur2(boites);
  const ordi = creerOrdinateur2(proc.schema, boites);
  const vue = { ordi, usine: proc.usine, octets: octets.slice(0, 256), lePlan: plan, graine, longueur: longueur ?? longueurDe(octets), cheminMontre: [], fromage: null };
  let joue = false, vitesse = 1, anim = 0, dernier = 0, reserve = 0;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 820 420'); svg.setAttribute('class', 'dessin-cpu dessin-cpu2'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'le processeur v2 et son grand bus');
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const affiches = el('div', { class: 'affiches-cpu' });
  const bJouer = el('button', { class: 'principal', 'data-jouer': '1', onclick: () => vue.jouer(!joue) }, '⏯ Jouer');
  const bTic = el('button', { class: 'petit', 'data-tic': '1', onclick: () => { vue.jouer(false); vue.tic(); } }, '⏭️ Un tic');
  const bInstr = el('button', { class: 'petit', 'data-instruction': '1', onclick: () => { vue.jouer(false); vue.instruction(); } }, '⏩ Une instruction');
  const selVitesse = el('select', { 'aria-label': 'vitesse', 'data-vitesse': '1', onchange: () => vue.vitesse(+selVitesse.value) }, ...VITESSES2.map((v, k) => el('option', { value: k, selected: k === vitesse || null }, v.nom)));
  const bDebut = el('button', { class: 'petit', 'data-recommencer-cpu': '1', onclick: () => vue.recommencer() }, '↺ Au début');
  const commandes = el('div', { class: 'rangee commandes-cpu' }, bJouer, bTic, bInstr, selVitesse, bDebut);
  const zoneMem = el('div', { class: 'memoire-cpu2' });
  const zoneListing = el('div', { class: 'listing-cpu2' });
  const bas = el('div', { class: 'bas-cpu2' }, avecListing ? el('div', {}, el('h4', {}, '📜 Le programme, relu en instructions'), zoneListing) : null, memoire ? el('div', {}, el('h4', {}, '🗂️ La mémoire : 256 cases'), zoneMem) : null);
  zone.append(commandes, svg, phrase, affiches);
  let labVue = null;
  if (avecLab) {
    const zl = zoneLabyrinthe || el('div', { class: 'sorties-cpu' });
    if (!zoneLabyrinthe) zone.append(zl);
    labVue = creerVueLabyrinthe2(zl);
    vue.labyrinthe = labVue;
  }
  zone.append(bas);
  const grille = memoire ? grilleMemoire(zoneMem) : null;
  if (memoire) zoneMem.append(aideLecture([
    'Une case par nombre : la ligne dit les dizaines… en seizaines (0, 16, 32…), la colonne ce qu\'on ajoute. La case 37 est sur la ligne 32, colonne +5.',
    'En bleu : les codes des instructions ; en violet clair : leur 2e octet. En vert : la pile, tout en haut, qui descend.',
    'En jaune : la case que la RAM montre en ce moment. Encadrées : les deux octets de l\'instruction en cours.',
  ], { titre: 'Comment lire la grille de la mémoire' }));
  const lst = avecListing ? listing(zoneListing) : null;
  function rendre() {
    const e = ordi.etat();
    svg.innerHTML = dessinCPU2(e, proc);
    phrase.innerHTML = phraseTemps2(e);
    affiches.innerHTML = `📺 Affichés : ${ordi.affiches.length ? ordi.affiches.slice(-16).map((x) => `<b>${x}</b>`).join(', ') : '(rien encore)'}${ordi.affiches.length > 16 ? ' …' : ''}`;
    if (grille) grille.dessiner(e, vue.longueur);
    if (lst) lst.dessiner(e, vue.longueur);
    if (labVue && ordi.lab) labVue.montrer(ordi.lab, { x: e.x, chemin: vue.cheminMontre, fromage: vue.fromage });
    vue.etat = e;
    return e;
  }
  vue.charger = (oct, { plan: p, graine: g, longueur: n } = {}) => {
    vue.octets = oct.slice(0, 256);
    if (p !== undefined) vue.lePlan = p;
    if (g !== undefined) vue.graine = g;
    vue.longueur = n ?? longueurDe(vue.octets);
    return vue.recommencer();
  };
  vue.recommencer = () => { vue.jouer(false); ordi.charger(vue.octets, { plan: vue.lePlan, graine: vue.graine }); vue.cheminMontre = []; return rendre(); };
  vue.plan = (p) => { vue.lePlan = p; return vue.recommencer(); };
  vue.chemin = (cases, fromage = null) => { vue.cheminMontre = cases || []; vue.fromage = fromage; rendre(); };
  function unTic(muet) {
    if (ordi.arrete) return false;
    ordi.tic();
    if (!muet) { const e = rendre(); quand('tic', e); if (e.arret) quand('arret', e); }
    return true;
  }
  vue.tic = () => { unTic(false); return vue.etat; };
  vue.instruction = () => { let k = 0; do { unTic(true); k++; } while (ordi.phase > 0 && k < 6); const e = rendre(); quand('tic', e); if (e.arret) quand('arret', e); return e; };
  vue.vitesse = (k) => { vitesse = Math.max(0, Math.min(VITESSES2.length - 1, k)); selVitesse.value = vitesse; };
  vue.jouer = (oui) => {
    joue = !!oui && !ordi.arrete;
    bJouer.textContent = joue ? '⏸ Pause' : '⏯ Jouer';
    cancelAnimationFrame(anim);
    if (joue) { dernier = performance.now(); reserve = 1; anim = requestAnimationFrame(boucle); }
  };
  function boucle(tps0) {
    if (!joue) return;
    const tps = VITESSES2[vitesse].tps;
    let n = 0;
    if (tps === Infinity) { const fin = performance.now() + 14; while (performance.now() < fin && unTic(true)) n++; } else {
      reserve += ((tps0 - dernier) / 1000) * tps; dernier = tps0;
      while (reserve >= 1 && unTic(true)) { reserve -= 1; n++; }
    }
    if (n) { const e = rendre(); quand('tic', e); if (e.arret) quand('arret', e); }
    if (ordi.arrete) { vue.jouer(false); return; }
    anim = requestAnimationFrame(boucle);
  }
  vue.detruire = () => { joue = false; cancelAnimationFrame(anim); };
  vue.rendre = rendre;
  vue.recommencer();
  return vue;
}
