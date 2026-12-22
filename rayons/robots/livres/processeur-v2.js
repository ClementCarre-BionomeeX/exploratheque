// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le processeur labyrinthe v2 » (étape B de la suite « processeur labyrinthe », demande de Clément du 15/12) :
// un processeur plus grand, capable de FABRIQUER des labyrinthes. Chaque ajout est un niveau de l'arbre (puis une
// boîte) : instructions de deux octets et 256 cases (CP-8), le registre X et l'adresse « a + X » (ADRESSE), la retenue
// (ACU-2), le dé (périphérique d'usine), la pile (PILE), le grand bus (BUS-8), le labyrinthe qu'on casse (périphérique
// LABYRINTHE-2), le décodeur et l'unité de contrôle v2, le PROCESSEUR-2 ; puis tic par tic, et la vitesse.
// La programmation en blocs (le petit compilateur, les défis de génération) est dans « Mon processeur fabrique des
// labyrinthes » (processeur-generateur).
import { el } from '../../../commun/outils.js';
import { appli, LIENS, niveauDansLivre, modele, planBoite, boitesCompletes, mot } from '../logique/outils.js';
import { INSTRUCTIONS2, FAMILLES2, nom2, assembler2, DIRECTIONS } from '../logique/instructions2.js';
import { programme2, signauxDe2, SIGNAUX2, executer2 } from '../logique/emulateur2.js';
import { creerVueCPU2, choisirProcesseur2 } from '../logique/vue-cpu2.js';
import { creerVueLabyrinthe2 } from '../logique/vue-labyrinthe2.js';
import { creerOrdinateur2 } from '../logique/ordinateur2.js';
import { poserPlan2 } from '../logique/peripheriques2.js';
import { planVide, nomCase } from '../logique/souris.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

const LAB = (id, titre) => `<a href="livre.html?l=labyrinthes/${id}">« ${titre} »</a>`;
const binaire8 = (x) => (x >>> 0).toString(2).padStart(8, '0');

/** Le tableau des 26 instructions (la couleur de la bordure : la famille) */
export function tableInstructions2() {
  const arg = { case: 'a = une case', casex: 'a = une case (+ X)', nombre: 'n = un nombre', saut: 'a = une case où aller' };
  const lignes = INSTRUCTIONS2.map((i) => `<tr class="f-${i.famille}"><td>${i.code}</td><td><b>${i.nom}</b>${i.arg ? ` <small>(${arg[i.arg]})</small>` : ''}</td><td>${i.phrase(i.arg === 'nombre' ? 'n' : 'a')}</td></tr>`).join('');
  const familles = Object.entries(FAMILLES2).map(([k, v]) => `<span class="legende-f f-${k}">${v}</span>`).join(' ');
  return `<div class="defile-table"><table class="table-verite instr2-table"><tr><th class="entree-table">code</th><th class="attendu-table">instruction</th><th>ce qu'elle fait</th></tr>${lignes}</table></div><p class="petit-texte">Familles : ${familles}</p>`;
}

/** La table de commande de l'UC-2 : pour chaque instruction, les signaux allumés pendant T2 */
export function tableCommande2() {
  const lignes = INSTRUCTIONS2.map((i) => {
    const a = signauxDe2(i.code, 0, 0, 0, 0, 1), b = signauxDe2(i.code, 1, 1, 0, 0, 1);
    const noms = SIGNAUX2.filter((x) => !['P', 'OP', 'LQ'].includes(x.nom)).filter((x) => a[x.nom] || b[x.nom]).map((x) => (a[x.nom] !== b[x.nom] ? `${x.nom} <small>(si ${i.code === 6 ? 'Z' : 'Rs'})</small>` : x.nom));
    if (a.EA) noms.push(a.P ? 'P' : `OP ${a.OP}`);
    if (a.PL) noms.push(`LQ ${a.LQ}`);
    return `<tr><td><b>${i.nom}</b></td><td>${noms.join(', ') || '—'}</td></tr>`;
  }).join('');
  return `<div class="defile-table"><table class="table-verite"><tr><th class="entree-table">instruction</th><th class="attendu-table">signaux allumés pendant T2</th></tr>${lignes}</table></div>`;
}

/** Le petit programme « pour chaque case : marquer, casser le mur de l'est » écrit à la main, en instructions */
export const COULOIRS = assembler2([['CHARGER LE NOMBRE', 0], ['ACC → X'], ['CHARGER LE NOMBRE', 1], ['MARQUER'], ['CASSER'], ['X → ACC'], ['AJOUTER LE NOMBRE', 1], ['ACC → X'],
  ['ENLEVER LE NOMBRE', 25], ['SAUTER SI ZÉRO', 22], ['SAUTER', 4], ['STOP']]);

/** Une page « tic par tic » : la vue du processeur v2 avec un programme */
function ticParTic(app, livre, titre, octets, options = {}) {
  app.vider(); app.titre(titre);
  app.cpu = creerVueCPU2(app.corps, { boites: boitesCompletes(app.etat), octets, ...options, quand: (ev, e) => { if (ev === 'arret') livre.signaler('arret', e); } });
  return app.cpu;
}

/** Le registre X : une bande de cases 210 à 214, et « CHARGER 210 +X » */
function bandeX(app) {
  app.vider(); app.titre('La case 210 + X');
  const valeurs = [10, 20, 30, 40, 50];
  let x = 0;
  const bande = el('div', { class: 'bande-x' });
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const boutons = el('div', { class: 'boutons-x' }, el('b', {}, 'X = '), ...[0, 1, 2, 3, 4].map((k) => el('button', { class: 'petit', 'data-x': k, onclick: () => choisir(k) }, String(k))));
  function choisir(k) {
    x = k;
    bande.replaceChildren(...valeurs.map((v, i) => el('div', { class: `case-x${i === x ? ' visee' : ''}`, 'data-case': 210 + i }, el('small', {}, `case ${210 + i}`), String(v))));
    boutons.querySelectorAll('button').forEach((b) => b.classList.toggle('choisi', +b.dataset.x === x));
    phrase.innerHTML = `<b>CHARGER 210 +X</b> avec X = ${x} : l'adresse est 210 + ${x} = <b>${210 + x}</b>, donc ACC prend <b>${valeurs[x]}</b>. La même instruction, une autre case !`;
    app.corps.dataset.x = String(x);
  }
  app.corps.append(el('p', {}, 'Le programme contient UNE instruction : CHARGER 210 +X. Change X :'), boutons, bande, phrase);
  choisir(0);
  app.bandeX = { choisir };
}

/** Le dé tout seul : N, T, l'horloge, et la liste des tirages */
function essaiDe(app, livre) {
  app.vider(); app.titre('Le dé');
  const tirages = [];
  let precedent = 0, occupe = false;
  const liste = el('div', { class: 'affiches-cpu', 'aria-live': 'polite' });
  const montrer = () => { precedent = app.plan.sim.lire('b', 'S'); liste.innerHTML = `🎲 Le dé montre <b>${app.plan.sim.lire('b', 'S')}</b>. Tirages au tic : ${tirages.length ? tirages.map((x) => `<b>${x}</b>`).join(', ') : '(aucun encore)'}`; };
  planBoite(app, 'DÉ', { boites: boitesCompletes(app.etat), horloge: true, hauteur: 'min(40vh, 360px)', quand: (ev, d) => {
    if (ev === 'tic' && d && d.H && !occupe && app.plan.sim.lire('e-T', 'S')) { tirages.push(precedent); livre.signaler('tire', {}); }
    if (ev === 'tic' || ev === 'bascule') setTimeout(montrer, 0);
  } });
  app.corps.append(liste);
  montrer();
  app.essai = {
    regler(n) { app.plan.basculer('e-N', n); montrer(); },
    tirer() { occupe = true; const avant = app.plan.sim.lire('b', 'S'); app.plan.basculer('e-T', 1); app.plan.tic(); app.plan.tic(); app.plan.basculer('e-T', 0); occupe = false; tirages.push(avant); montrer(); return avant; },
  };
}

/** Le labyrinthe-2 tout seul : ses broches à la main, et son dessin */
function essaiLab2(app, livre) {
  app.vider(); app.titre('Le labyrinthe qu\'on peut casser');
  const zoneLab = el('div', { class: 'sorties-cpu' });
  const reponse = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  let vue = null;
  const lab = () => app.plan && app.plan.sim.peripherique('b');
  const maj = () => {
    const l = lab(); if (!l || !vue) return;
    const c = app.plan.sim.lire('e-C', 'S'), a = app.plan.sim.lire('e-A', 'S'), q = app.plan.sim.lire('e-Q', 'S'), s = app.plan.sim.lire('b', 'S');
    vue.montrer(l, { x: c });
    const quoi = c >= 25 ? 'C n\'est pas une case de la grille (0 à 24)' : q === 0 ? `la voisine de ${nomCase(c)} vers ${DIRECTIONS[a & 3]} : ${s === 255 ? '255, le bord' : `la case ${s} (${nomCase(s)})`}` : q === 1 ? `un mur entre ${nomCase(c)} et sa voisine vers ${DIRECTIONS[a & 3]} ? ${s ? '1 : oui' : '0 : non, un passage'}` : q === 2 ? `la marque de ${nomCase(c)} : ${s}` : 'Q = 3 : pas de question (0)';
    reponse.innerHTML = `C = ${c}, A = ${a}, Q = ${q} → S = <b>${s}</b> : ${quoi}.`;
  };
  planBoite(app, 'LABYRINTHE-2', { boites: boitesCompletes(app.etat), horloge: true, hauteur: 'min(44vh, 420px)', quand: (ev) => { if (ev === 'tic' || ev === 'bascule' || ev === 'valeurs') { setTimeout(maj, 0); if (ev === 'tic') livre.signaler('tic', {}); } } });
  app.corps.append(zoneLab, reponse);
  poserPlan2(lab(), planVide('tout fermé'));
  vue = creerVueLabyrinthe2(zoneLab);
  maj();
  app.essai = {
    regler(v) { for (const [k, x] of Object.entries(v)) app.plan.basculer(`e-${k}`, x); maj(); },
    ordre(nom) { app.plan.basculer(`e-${nom}`, 1); app.plan.tic(); app.plan.tic(); app.plan.basculer(`e-${nom}`, 0); maj(); },
  };
}

/** La pile en assiettes : EMPILER / DÉPILER, les cases du haut de la mémoire */
function assiettes(app) {
  app.vider(); app.titre('La pile d\'assiettes');
  const mem = new Array(256).fill(0);
  let sp = 0, acc = 1;
  const pile = el('div', { class: 'pile-assiettes', 'aria-live': 'polite' });
  const etat = el('div', { class: 'phrase-cpu' });
  const bEmp = el('button', { class: 'principal', 'data-empiler': '1', onclick: () => empiler() }, '⬇️ EMPILER ACC');
  const bDep = el('button', { class: 'principal', 'data-depiler': '1', onclick: () => depiler() }, '⬆️ DÉPILER');
  const dessiner = (phrase) => {
    const n = (256 - sp) & 255;
    pile.replaceChildren(...Array.from({ length: n }, (_, k) => { const a = 255 - k; return el('div', { class: `assiette${a === sp ? ' haut' : ''}` }, `case ${a} : ${mem[a]}`); }));
    if (!n) pile.append(el('div', { class: 'petit-texte' }, '(la pile est vide)'));
    etat.innerHTML = `${phrase ? `${phrase}<br>` : ''}ACC = <b>${acc}</b> · HAUT = ${sp}${n ? ` (case ${sp})` : ' (0 : pile vide)'} · LIBRE = ${(sp - 1) & 255} · ${n} nombre${n > 1 ? 's' : ''} sur la pile`;
    app.corps.dataset.pile = String(n);
  };
  function empiler() { sp = (sp - 1) & 255; mem[sp] = acc; const p = `EMPILER : ${acc} va dans la case LIBRE ${sp}, qui devient le HAUT.`; acc++; dessiner(p); }
  function depiler() { if (!sp) { dessiner('La pile est vide : rien à enlever ! (le processeur, lui, lirait quand même la case 0…)'); return; } acc = mem[sp]; sp = (sp + 1) & 255; dessiner(`DÉPILER : ACC prend ${acc}, le HAUT remonte.`); }
  app.corps.append(el('div', { class: 'rangee' }, bEmp, bDep), pile, etat);
  dessiner('');
  app.pile = { empiler, depiler };
}

/** Mesurer la vitesse : le processeur en boîtes (celui de l'enfant ou de l'usine) et l'ordinateur de référence */
function mesure(app) {
  app.vider(); app.titre('Combien d\'instructions par seconde ?');
  const res = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' }, 'Touche ⏱️ Mesurer.');
  const b = el('button', { class: 'principal', 'data-mesurer': '1', onclick: () => mesurer() }, '⏱️ Mesurer');
  app.corps.append(b, res);
  function mesurer() {
    const boites = boitesCompletes(app.etat);
    const proc = choisirProcesseur2(boites);
    const ordi = creerOrdinateur2(proc.schema, boites);
    const p = programme2('v2-x').octets;
    let n = 0; const t0 = performance.now();
    while (performance.now() - t0 < 700) { ordi.charger(p).executer(); n += ordi.instructions; }
    const portes = Math.round(n / ((performance.now() - t0) / 1000));
    let m = 0; const t1 = performance.now();
    while (performance.now() - t1 < 200) m += executer2(p).instructions;
    const js = Math.round(m / ((performance.now() - t1) / 1000));
    const fmt = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, ' ');
    res.innerHTML = `${proc.usine ? 'Le processeur v2 de l\'usine 🔒' : 'TON processeur v2 🧭'}, simulé porte après porte (${fmt(ordi.sim.net.portes.length)} portes et boîtes à calculer) : environ <b>${fmt(portes)} instructions par seconde</b> (${fmt(portes * 3)} tics).<br>L'ordinateur de référence, écrit directement en JavaScript : environ <b>${fmt(js)}</b> instructions par seconde, ${Math.round(js / Math.max(1, portes))} fois plus vite.<br>Un vrai processeur de téléphone : plusieurs <b>milliards</b> d'instructions par seconde.`;
    app.corps.dataset.mesure = String(portes);
    return portes;
  }
  app.mesurer = mesurer;
}

export default {
  titre: 'Le processeur labyrinthe v2',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'un processeur plus grand, qui sait fabriquer des labyrinthes',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Pourquoi', titre: 'Un processeur trop petit',
      texte: `<p>Ton processeur labyrinthe sait <b>sortir</b> d'un labyrinthe avec la main sur le mur. Mais pour en <b>fabriquer</b> un (comme dans ${LAB('atelier-blocs', 'l\'atelier à blocs')}), il lui manque beaucoup de choses :</p>
<ul><li>📏 <b>de la place</b> : 16 cases, c'est trop peu → <b>256 cases</b>, et des instructions de <b>deux octets</b> ;</li>
<li>✖️ <b>lire « la case numéro X »</b> : pour faire « pour chaque case » → un <b>registre X</b> ;</li>
<li>⚖️ <b>comparer</b> : « X est-il plus grand que 24 ? » → la <b>retenue</b> ;</li>
<li>🎲 <b>le hasard</b> : la pièce qui dit pile ou face → un <b>dé</b> ;</li>
<li>📚 <b>une pile</b>, comme le fil d'Ariane de ${LAB('backtracker', 'Le fil d\'Ariane')} → une <b>pile</b>, et des sous-programmes ;</li>
<li>🔨 <b>un labyrinthe dont on casse les murs</b>, avec une marque par case → un nouveau périphérique.</li></ul>
<p>Chaque ajout est un <b>niveau</b> de l'arbre du labo (étage 🧭) : tu le construis, il devient une boîte, et à la fin tu assembles le <b>processeur v2</b>.</p>
${modele('Ton premier processeur ne change pas : ses livres et ses programmes marchent toujours. Le v2 est une machine de plus, à côté.')}`,
      entree(app) {
        app.vider(); app.titre('Les 26 instructions du processeur v2');
        app.corps.append(el('div', { html: tableInstructions2() }));
      },
    },
    {
      chapitre: 'Deux octets', titre: 'Une instruction, deux octets',
      texte: `<p>Avec un seul octet, il n'y avait que 4 fils pour l'adresse : 16 cases. Maintenant, chaque instruction prend <b>deux cases</b> de la mémoire :</p>
<ul><li>le <b>1er octet</b> : le <b>CODE</b> (8 fils : jusqu'à 256 instructions possibles ; 26 servent) ;</li>
<li>le <b>2e octet</b> : l'<b>ADRESSE</b> (une case de 0 à 255) ou un <b>NOMBRE</b> (0 à 255), selon l'instruction.</li></ul>
<p>Le processeur range le code dans <b>RI</b> et le 2e octet dans un nouveau registre, <b>RA</b>. Une instruction prend toujours 3 tics : <b>T0</b> chercher le code, <b>T1</b> chercher le 2e octet, <b>T2</b> exécuter.</p>
<p>Exemple : <code>00000001 11001000</code> = code 1, adresse 200 = <b>CHARGER 200</b> : ACC prend ce qu'il y a dans la case 200.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="decode" class="cache">📖 Le premier octet dit QUOI faire, le deuxième dit AVEC QUOI. Certaines instructions (STOP, AFFICHER, EMPILER…) n'ont pas besoin du deuxième : il est là quand même, ignoré, pour que toutes les instructions aient la même taille.</p>`,
      entree(app) {
        app.vider(); app.titre('Lire un programme de deux octets');
        const p = programme2('v2-nombres').octets;
        const lignes = [];
        for (let a = 0; a < 22; a += 2) lignes.push(`<tr data-adresse="${a}"><td>${a}, ${a + 1}</td><td><code>${binaire8(p[a])} ${binaire8(p[a + 1])}</code></td><td>${p[a]} ${p[a + 1]}</td><td><b>${nom2(p[a], p[a + 1])}</b></td></tr>`);
        app.corps.append(el('div', { class: 'defile-table', html: `<table class="table-verite"><tr><th class="entree-table">cases</th><th>octets</th><th>en décimal</th><th class="attendu-table">instruction</th></tr>${lignes.join('')}</table>` }),
          aideLecture(['Chaque ligne = une instruction = deux cases de la mémoire.', 'Le 1er nombre est le code (8 = CHARGER LE NOMBRE, 9 = AJOUTER LE NOMBRE…), le 2e son argument.', 'Les sauts disent une case paire : le début d\'une instruction.'], { titre: 'Comment lire ce tableau' }));
      },
      actions: { montrer(app, livre) { const tr = app.corps.querySelector('tr[data-adresse="0"]'); if (tr) tr.classList.add('bon'); livre.dire('Cases 0 et 1 : 8 et 200 = <b>CHARGER LE NOMBRE 200</b> : ACC prend 200. Cases 2 et 3 : 9 et 100 = AJOUTER LE NOMBRE 100 : 300 dépasse 255, ACC vaut 44 et la retenue s\'allume.', ''); livre.signaler('decode', {}); } },
    },
    {
      chapitre: 'Deux octets', titre: 'Défi : le compteur de programme de 8 fils',
      texte: `<p>Pour aller jusqu'à la case 255, CP a besoin de <b>8 fils</b>. Même plan que ton CP, en plus large : R remet à 0, S saute à N, A avance de 1.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte CP-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'cp8'); },
    },
    {
      chapitre: 'Le registre X', titre: 'La case a + X',
      texte: `<p>Notre premier processeur ne savait lire que la case écrite DANS l'instruction. Pour faire « pour chaque case », il faudrait une instruction par case !</p>
<p>Le <b>registre X</b> règle ça. L'instruction <b>CHARGER 210 +X</b> lit la case <b>210 + X</b> : on change X, et la même instruction lit une autre case. C'est l'${mot('adressage indexé', 'Une adresse calculée : l\'adresse écrite dans l\'instruction, plus un nombre gardé dans un registre (X). Comme « la 3e maison après la boulangerie ».')}.</p>
<p>Pour le labyrinthe, X sera <b>la case courante</b> (le pion) : X va de 0 (A1) à 24 (E5).</p>
<div data-hypothese="case-x"></div>
<div data-quand="hypothese-case-x" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
<p data-quand="x-fini" class="cache">🔁 Une boucle qui fait X + 1 à chaque tour lit les cases l'une après l'autre : c'est comme ça qu'un ordinateur parcourt une liste.</p>`,
      entree(app, livre) {
        bandeX(app);
        const debloquer = bloquerAvant(app.corps.querySelector('.boutons-x'), app.corps.querySelector('.phrase-cpu'));
        placerHypothese(livre, {
          id: 'case-x', question: 'X vaut 3. Le processeur fait CHARGER 210 +X. Quel nombre arrive dans ACC ? (regarde les cases dans l\'appli)',
          rappel: ['CHARGER 210 +X lit la case 210 + X.', 'Les cases 210 à 214 contiennent 10, 20, 30, 40, 50.'],
          nombre: { min: 0, max: 60, pas: 10, depart: 30 }, tolerance: 0,
          pourquoi: [{ v: 'adresse', t: 'Je calcule l\'adresse (210 + 3), puis je lis cette case', juste: true }, { v: 'troisieme', t: 'X = 3, donc la 3e case', retour: 'On compte à partir de X = 0 : la case 210 + 0 est la première. X = 3, c\'est la 4e case.' }],
          reponse: 40,
          comparer: (pari, vrai, { defaut }) => `${defaut} 210 + 3 = 213, et la case 213 contient <b>40</b>.`,
          reveler: () => { debloquer(); app.bandeX.choisir(3); },
        });
      },
      actions: {
        montrer(app, livre) {
          let k = 0;
          clearInterval(app.minuteur);
          app.minuteur = setInterval(() => { app.bandeX.choisir(k); if (++k > 4) { clearInterval(app.minuteur); livre.signaler('x-fini', {}); } }, 700);
        },
      },
    },
    {
      chapitre: 'Le registre X', titre: 'Défi : le calculateur d\'adresse',
      texte: `<p>Quelle case la RAM doit-elle montrer ? Ça dépend du moment :</p>
<ul><li>pendant T0 et T1 : <b>CP</b> (on cherche l'instruction) ;</li><li>pour la pile : <b>HAUT</b> ou <b>LIBRE</b> (on verra plus loin) ;</li><li>sinon : <b>RA</b>, l'adresse écrite dans l'instruction… <b>+ X</b> si c'est une instruction « +X ».</li></ul>
<p>Ta boîte ADRESSE fait ce choix.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte ADRESSE est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'adresse', { hauteur: 'min(56vh, 520px)' }); },
    },
    {
      chapitre: 'La retenue', titre: 'Défi : l\'accumulateur qui garde la retenue',
      texte: `<p>Comment savoir si X a atteint 25 ? On calcule <b>X − 25</b> : si ça tombe juste sur 0, SAUTER SI ZÉRO suffit. Mais pour « plus grand ou égal » ?</p>
<p>L'UAL donne déjà une <b>retenue</b> : en soustrayant, elle vaut 1 quand ACC était <b>plus grand ou égal</b> (« ça passe sans emprunter »). En additionnant, quand on <b>dépasse 255</b>. Il suffit de la <b>garder</b> dans une bascule, et d'ajouter <b>SAUTER SI RETENUE</b>.</p>
<p>Exemple : « ENLEVER LE NOMBRE 5, SAUTER SI RETENUE grand » saute quand ACC était au moins 5.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte ACU-2 est prête : ton processeur sait comparer !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'acu2'); },
    },
    {
      chapitre: 'Le dé', titre: 'Un dé électronique',
      texte: `<p>Les méthodes du rayon Labyrinthes lancent souvent une pièce ou un dé. Le processeur v2 a un <b>périphérique d'usine 🔒 : le DÉ</b>.</p>
<ul><li><b>N</b> (8 fils) : le plus grand nombre voulu ; <b>S</b> montre un nombre au hasard de <b>0 à N</b> ;</li><li><b>T</b> : au tic, le dé <b>roule</b> (le prochain nombre sera un autre).</li></ul>
<p>L'instruction <b>HASARD n</b> met dans ACC un nombre de 0 à n, puis fait rouler le dé. HASARD 1, c'est la pièce : 0 ou 1.</p>
${modele('Un ordinateur ne sait pas vraiment tirer au hasard : dedans, un registre mélange ses bits à chaque tirage, d\'une façon si embrouillée qu\'on ne voit pas la règle. On dit « pseudo-hasard ». Il part d\'une GRAINE : la même graine donne les mêmes tirages, c\'est pratique pour rejouer un labyrinthe ou vérifier un programme.')}
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="tire" class="cache">🎲 À chaque tic avec T allumé, un nouveau nombre. Sans T, le dé ne bouge pas.</p>`,
      entree(app, livre) { essaiDe(app, livre); },
      actions: { montrer(app, livre) { app.essai.regler(5); for (let k = 0; k < 6; k++) app.essai.tirer(); livre.dire('N = 5 : six tirages, chacun entre 0 et 5, comme un vrai dé à six faces (numérotées de 0 à 5).', ''); livre.signaler('tire', {}); } },
    },
    {
      chapitre: 'La pile', titre: 'Une pile d\'assiettes',
      texte: `<p>Dans ${LAB('backtracker', 'Le fil d\'Ariane')}, on pose chaque case sur une <b>pile</b> et on recule en enlevant le haut. Une pile, c'est comme des assiettes : on pose sur le dessus, on reprend sur le dessus.</p>
<ul><li><b>EMPILER</b> : ACC va sur la pile ;</li><li><b>DÉPILER</b> : le haut de la pile revient dans ACC.</li></ul>
<p>La pile est rangée <b>tout en haut de la mémoire</b> (case 255, puis 254…) et <b>descend</b>. Le <b>pointeur de pile</b> se souvient du <b>HAUT</b> ; la prochaine assiette ira dans la case <b>LIBRE</b> = HAUT − 1.</p>
<p>Et un bonus : <b>APPELER a</b> pose l'adresse de retour (CP) sur la pile puis saute en a ; <b>RETOUR</b> la reprend. Un morceau de programme qu'on peut appeler de partout : un <b>sous-programme</b>.</p>
<div data-hypothese="pile-depiler"></div>
<div data-quand="hypothese-pile-depiler" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
<p data-quand="pile" class="cache">📚 Dernier posé, premier repris : 3, 2, 1.</p>`,
      entree(app, livre) {
        assiettes(app);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'pile-depiler', question: 'On EMPILE 1, puis 2, puis 3. Puis on DÉPILE une fois. Quel nombre revient dans ACC ?',
          rappel: ['On pose sur le dessus de la pile, on reprend sur le dessus (comme des assiettes).'],
          choix: [{ v: 1, t: '1, le premier posé' }, { v: 2, t: '2, celui du milieu' }, { v: 3, t: '3, le dernier posé' }],
          pourquoi: [{ v: 'dessus', t: 'On reprend toujours l\'assiette du dessus', juste: true }, { v: 'file', t: 'Premier arrivé, premier servi', retour: 'Ça, c\'est une file d\'attente (comme à la boulangerie). Une pile, c\'est l\'inverse : le dernier posé repart en premier.' }],
          reponse: 3, motResultat: 'Ce qui revient',
          reveler: () => { debloquer(); app.pile.empiler(); app.pile.empiler(); app.pile.empiler(); app.pile.depiler(); livre.signaler('pile', {}); },
        });
      },
      actions: { montrer(app, livre) { app.pile.empiler(); app.pile.empiler(); app.pile.empiler(); app.pile.depiler(); livre.dire('Trois EMPILER (1, 2, 3 dans les cases 255, 254, 253), puis un DÉPILER : c\'est le 3, le dernier posé, qui revient.', ''); livre.signaler('pile', {}); } },
    },
    {
      chapitre: 'La pile', titre: 'Défi : le pointeur de pile',
      texte: `<p>Construis le pointeur de pile : un registre de 8 fils, <b>HAUT</b>, qui monte de 1 (M), descend de 1 (D) ou revient à 0 (R) ; et <b>LIBRE</b> = HAUT − 1.</p>
<p>Astuce de 8 fils : enlever 1, c'est <b>ajouter 255</b> (on dépasse, la retenue tombe, il reste HAUT − 1).</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte PILE est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'pile'); },
    },
    {
      chapitre: 'Le grand bus', titre: 'Défi : le grand bus',
      texte: `<p>Sept pièces veulent parler sur le bus du processeur v2 : la RAM, ACC, RA (le nombre écrit dans l'instruction), X, CP (pour APPELER), le labyrinthe et le dé. Ton BUS n'a que trois places : il en faut <b>huit</b>.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte BUS-8 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'grand-bus', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'Le labyrinthe', titre: 'Un labyrinthe qu\'on peut casser',
      texte: `<p>Le nouveau périphérique d'usine 🔒, le <b>LABYRINTHE-2</b> : une grille 5 × 5 où <b>tous les murs sont fermés</b> au départ (40 murs intérieurs), et une <b>marque</b> (un nombre) par case. La case, c'est <b>X</b> ; la direction, c'est <b>ACC</b> (0 nord, 1 est, 2 sud, 3 ouest). Cinq instructions :</p>
<ul><li><b>VOISIN</b> : ACC ← le numéro de la case voisine (255 : le bord) ;</li><li><b>MUR ?</b> : ACC ← 1 s'il y a un mur (le bord compte), 0 sinon ;</li><li><b>CASSER</b> : casse le mur (des deux côtés) ;</li><li><b>MARQUER</b> : la marque de la case X ← ACC ; <b>LIRE MARQUE</b> : ACC ← la marque.</li></ul>
<p>Essaie : C = 12 (la case C3), A = 1 (l'est), et fais battre l'horloge avec CA allumé.</p>
${modele('Choix de l\'atelier : de vraies instructions plutôt que des « adresses réservées ». On aurait pu dire « la case 200 + c de la mémoire, c\'est la marque de la case c » : beaucoup de vrais ordinateurs font comme ça. Mais pour casser un mur ou trouver un voisin, il aurait fallu jongler avec des bits et des divisions par 5 : trois fois plus d\'instructions, et un programme bien plus dur à lire.')}
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="tic" class="cache">🔨 Les ordres CA et MQ comptent au tic (l'horloge qui monte) ; la réponse S, elle, est là tout de suite.</p>`,
      entree(app, livre) { essaiLab2(app, livre); },
      actions: { montrer(app, livre) { app.essai.regler({ C: 12, A: 1, Q: 1 }); app.essai.ordre('CA'); app.essai.regler({ A: 0, Q: 0 }); livre.dire('C3 → est : le mur est cassé (MUR ? répondait 1, maintenant 0). Puis Q = 0 (VOISIN) vers le nord : la case 7, C2.', ''); } },
    },
    {
      chapitre: 'Le chef d\'orchestre', titre: 'Défi : le décodeur v2',
      texte: `<p>26 instructions, un code de 8 fils : une lampe par instruction, et aucune pour les codes 26 à 255.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte DÉCODEUR-2 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'decodeur2', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'Le chef d\'orchestre', titre: 'Défi : l\'unité de contrôle v2',
      texte: (livre) => `<p>Le grand chef d'orchestre : 29 signaux. T0 et T1 cherchent les deux octets (AF, PR, AV, et EI puis EV) ; T2 exécute.</p>
<details class="aide-lire"><summary>📋 La table de commande (les signaux de T2)</summary>${tableCommande2()}</details>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte UC-2 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'uc2', { hauteur: 'min(62vh, 580px)' }); },
    },
    {
      chapitre: 'Le processeur v2', titre: 'Défi : le processeur labyrinthe v2',
      texte: `<p>Tout assembler autour du grand bus : SÉQUENCEUR, UC-2, CP-8, RAM-256, ADRESSE, ACU-2, PILE, quatre REGISTRE-8 (RI, RA, X, l'écran), un AIGUILLEUR-8 pour les sauts, le DÉ et le LABYRINTHE-2.</p>
<p>Le juge joue 7 programmes (les instructions d'avant, les nombres et la retenue, X, la pile, le dé, le labyrinthe, les codes libres) et compare TOUT avec l'ordinateur de référence, tic par tic.</p>
<p data-quand="reussi" class="cache">🎉🎁 Ta boîte PROCESSEUR-2 est prête : un processeur de 256 cases, avec pile et périphériques, construit de tes mains !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'processeur2', { hauteur: 'min(66vh, 640px)' }); },
    },
    {
      chapitre: 'Tic par tic', titre: 'La pile au travail',
      texte: `<p>Le programme d'essai « la pile » : il empile 1, 2, 3, les dépile (3, 2, 1), puis <b>appelle deux fois</b> un sous-programme qui affiche 7.</p>
<p>Regarde la grille de la mémoire : la pile apparaît en vert <b>tout en haut</b> (cases 253 à 255). Pendant APPELER, c'est CP qui parle sur le bus : l'adresse de retour part sur la pile.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">⏹️ 3, 2, 1, 7, 7 : la pile rend les nombres à l'envers, et RETOUR revient chaque fois juste après son APPELER.</p>`,
      entree(app, livre) { ticParTic(app, livre, 'Tic par tic : la pile', programme2('v2-pile').octets, { lab: false }); },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.vitesse(2); app.cpu.jouer(true); } },
    },
    {
      chapitre: 'Tic par tic', titre: 'Pour chaque case : casser le mur de l\'est',
      texte: `<p>Un premier programme de labyrinthe, écrit à la main en instructions : <b>pour chaque case</b> (X de 0 à 24), la marquer, puis <b>casser le mur de l'est</b>.</p>
<ul><li>X ← 0 ; puis à chaque tour : ACC ← 1 (l'est, et la marque 1), MARQUER, CASSER ;</li><li>X + 1 (trois instructions : X → ACC, AJOUTER 1, ACC → X) ;</li><li>X − 25 = 0 ? Alors c'est fini ; sinon, on recommence.</li></ul>
<p>Que va-t-il fabriquer ? Pas un labyrinthe parfait : cinq couloirs qui ne se touchent pas. Il manque le hasard… c'est le travail du livre suivant.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="arret" class="cache">🔨 5 couloirs : 20 murs cassés (au bord est, il n'y a rien à casser). Les cases ne sont pas toutes reliées : ce n'est pas un labyrinthe parfait.</p>`,
      entree(app, livre) { ticParTic(app, livre, 'Tic par tic : des couloirs', COULOIRS); },
      actions: { montrer(app) { app.cpu.recommencer(); app.cpu.vitesse(3); app.cpu.jouer(true); } },
    },
    {
      chapitre: 'La vitesse', titre: 'Combien de temps ?',
      texte: `<p>Ton processeur v2 est simulé <b>porte après porte</b> (avec des boîtes rapides) : chaque tic, les signaux traversent des centaines de portes. Combien d'instructions par seconde ?</p>
<div data-hypothese="vitesse-v2"></div>
<div data-quand="hypothese-vitesse-v2" class="cache"><button class="montre" data-action="montrer">Mesurer encore</button>
<p>C'est des milliers de fois plus lent qu'un vrai processeur… mais assez pour fabriquer un labyrinthe 5 × 5 en moins d'une seconde !</p></div>
${modele('Un vrai processeur fait la même chose que le tien — chercher, décoder, exécuter — mais avec des milliards de transistors minuscules, un tic d\'horloge des milliards de fois par seconde, et plusieurs instructions à la fois.')}`,
      entree(app, livre) {
        mesure(app);
        const debloquer = bloquerAvant(...app.corps.children);
        placerHypothese(livre, {
          id: 'vitesse-v2', question: 'Ton ordinateur (la tablette ou le PC) simule ton processeur v2 porte après porte. Combien d\'<b>instructions par seconde</b> ?',
          rappel: ['Un vrai processeur fait des <b>milliards</b> d\'instructions par seconde.', 'Pour UNE instruction de ton processeur, l\'ordinateur calcule des centaines de portes, et plusieurs tics (chercher, décoder, exécuter).'],
          nombre: { min: 1, max: 1e9, echelle: 'log', depart: 1e6, unite: 'instructions', reperes: [{ v: 100, t: 'cent' }, { v: 1e4, t: 'dix mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }] }, tolerance: 10,
          pourquoi: [{ v: 'lent', t: 'Simuler des centaines de portes pour une instruction, ça ralentit beaucoup', juste: true }, { v: 'rapide', t: 'Un ordinateur va vite : des milliards', retour: 'Pour un vrai processeur, oui. Mais ici, chaque instruction coûte des milliers de petits calculs à l\'ordinateur qui simule.' }],
          reveler: () => { debloquer(); return app.mesurer(); },
        });
      },
      actions: { montrer(app) { app.corps.querySelector('[data-mesurer]').click(); } },
    },
    {
      chapitre: 'Et maintenant', titre: 'Fabriquer des labyrinthes',
      texte: `<p>Ton processeur v2 a tout ce qu'il faut : 256 cases, X, la retenue, le dé, la pile, et un labyrinthe à casser.</p>
<p>Écrire tout en instructions, c'est long (le programme des couloirs fait déjà 12 instructions). Dans ${LIENS.livre('processeur-generateur', 'Mon processeur fabrique des labyrinthes')}, tu écriras avec les <b>mêmes blocs</b> que l'atelier des labyrinthes (« pour chaque case », « casser le mur… », « si la pièce dit pile »…), et un <b>petit compilateur</b> les traduira en instructions. Arbre binaire, serpentin, promenade au hasard, fil d'Ariane… et même chercher la sortie avec la craie de Trémaux !</p>`,
      entree(app) {
        app.vider(); app.titre('La suite');
        const o = executer2(COULOIRS);
        app.corps.append(el('p', { html: `Le programme des couloirs : <b>12 instructions</b> (24 octets), ${o.instructions} instructions exécutées, ${o.tics} tics.` }));
      },
    },
  ],
};
