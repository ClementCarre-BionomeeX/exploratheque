// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La mémoire vive » (planche « Comment pense un ordinateur », vague 3) : une case de mémoire (registre +
// écrire + lire sur le bus), des cases numérotées (l'adresse et le décodeur), la RAM de 16 cases et son tableau,
// puis le même plan en 4 fois plus grand jusqu'à 256 cases (mémoires rapides, choix C-L30).
// Niveaux case, ram4, ram, ram64, ram256 ; deux pages pour essayer la RAM de 16 et celle de 256 cases.
import { el, nombre } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot, boitesCompletes, planAvecChrono } from '../logique/outils.js';
import { compiler, compterPortes } from '../logique/moteur.js';
import { binaire } from '../logique/instructions.js';
import { niveau } from '../logique/niveaux.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { PANNEAUX_CPU, GALERIE_CPU } from '../logique/telephone-cpu.js';

const ADRESSE = mot('adresse', 'Le numéro d\'une case de la mémoire, comme le numéro d\'une maison dans une rue. On l\'écrit en binaire sur des fils.');

/** Essayer une RAM-16 : le plan (AD, D, E, horloge → S), son chronogramme, et le tableau des 16 cases */
function essaiRam16(app, livre) {
  app.vider(); app.titre('Essaie la RAM de 16 cases');
  const boites = boitesCompletes(app.etat);
  const d = boites['RAM-16'];
  const pieces = [{ id: 'e-AD', type: 'interrupteur', nom: 'AD', largeur: 4, x: 20, y: 30, fixe: true }, { id: 'e-D', type: 'interrupteur', nom: 'D', largeur: 8, x: 20, y: 120, fixe: true },
    { id: 'e-E', type: 'interrupteur', nom: 'E', x: 20, y: 210, fixe: true }, { id: 'h', type: 'horloge', nom: 'H', x: 20, y: 290, fixe: true },
    { id: 'b', type: 'boite', boite: 'RAM-16', x: 300, y: 60, fixe: true }, { id: 's-S', type: 'lampe', nom: 'S', largeur: 8, x: 520, y: 150, fixe: true }];
  const fils = [...d.entrees.map((e) => ({ de: [`e-${e}`, 'S'], vers: ['b', e] })), { de: ['b', 'S'], vers: ['s-S', 'A'] }];
  const grille = el('div', { class: 'grille-ram', role: 'group', 'aria-label': 'les 16 cases de la mémoire' });
  const phrase = phraseLecture();
  const boutons = el('div', { class: 'rangee' });
  const ombre = new Uint8Array(16); // si la RAM n'est pas une mémoire rapide, on retient ce qu'on a écrit
  let derniere = -1, ecrite = -1;
  const v = (id) => (app.plan.schema.pieces.find((p) => p.id === id).v || 0);
  const cases = () => (app.plan && app.plan.sim.memoire('b')) || ombre;
  function majGrille() {
    if (!app.plan) return;
    const c = cases(), ad = v('e-AD');
    grille.replaceChildren(...Array.from({ length: 16 }, (_, k) => el('button', { class: `case-ram${k === ad ? ' choisie' : ''}${k === ecrite ? ' ecrite' : ''}`, 'data-case': k, onclick: () => choisir(k) },
      el('small', {}, `case ${k} · ${binaire(k, 4)}`), el('b', {}, String(c[k])))));
    ecrite = -1;
    phrase.innerHTML = `AD = ${ad} (${binaire(ad, 4)}) : la case ${ad} contient <b>${c[ad]}</b>, et S le montre : S = ${app.plan.sim.lampe('s-S')}.`;
  }
  /** Choisir une case (AD) ; relire une case écrite en venant d'une autre, c'est vérifier que la mémoire se souvient */
  function choisir(k) {
    const avant = v('e-AD');
    app.plan.basculer('e-AD', k);
    if (derniere >= 0 && k !== avant && cases()[k]) { livre.signaler('lu', { k }); livre.reussir('ram-lire'); }
  }
  /** Écrire D dans la case AD : E = 1, un tic (l'horloge monte : la case prend sa photo), puis E = 0 */
  function ecrire(ad, n) {
    if (ad !== undefined) app.plan.basculer('e-AD', ad);
    if (n !== undefined) app.plan.basculer('e-D', n);
    app.plan.horloge(0);
    app.plan.basculer('e-E', 1);
    app.plan.horloge(1);
    ombre[v('e-AD')] = v('e-D');
    derniere = ecrite = v('e-AD');
    app.plan.basculer('e-E', 0);
    app.plan.horloge(0);
    livre.signaler('ecrit', { ad: derniere });
    majGrille();
  }
  planAvecChrono(app, { pieces, fils }, { signaux: [{ nom: 'AD', largeur: 4 }, { nom: 'D', largeur: 8 }, { nom: 'E' }, { nom: 'H' }, { nom: 'S', largeur: 8 }], lectureSeule: true, boites, hauteur: 'min(34vh, 300px)',
    quand: (ev, x) => {
      if (ev === 'tic' && x.H && v('e-E')) { ombre[v('e-AD')] = v('e-D'); derniere = ecrite = v('e-AD'); }
      if (ev === 'valeurs' || ev === 'tic' || ev === 'bascule') majGrille();
    } });
  // on montre le tableau des cases juste après le plan (avant le chronogramme)
  const zonePlan = app.plan.boite.parentElement;
  boutons.append(el('button', { class: 'principal', 'data-ecrire': '1', onclick: () => ecrire() }, '✍️ Écrire D dans la case AD'));
  zonePlan.after(boutons, grille, phrase, aideLecture([
    'Chaque carré est une <b>case</b> de la mémoire. En petit : son numéro (son adresse), en décimal puis en binaire sur 4 fils.',
    'En gros : le nombre rangé dans la case (au départ, 0).',
    'La case entourée en bleu est celle que choisit AD : c\'est elle que S montre.',
    'Touche une case pour la choisir (ça règle AD). Pour écrire : règle D (ses chiffres), puis « ✍️ Écrire » (E = 1 et un tic).',
    'Le chronogramme dessous garde la trace de chaque geste : AD, D, E, l\'horloge H et S.',
  ], { titre: 'Comment lire le tableau des cases' }));
  app.plan.toutVoir();
  majGrille();
  app.ram = { ecrire, choisir, cases: () => Array.from(cases()), lire: () => app.plan.sim.lampe('s-S') };
}

/** Un cœur de 16 × 16 cases (pour remplir la grande mémoire d'un dessin) */
function coeur(k) {
  const x = ((k & 15) - 7.5) / 6.2, y = (7 - (k >> 4)) / 6.2;
  const f = (x * x + y * y - 1) ** 3 - x * x * y * y * y;
  return f <= 0 ? 255 : 24;
}

/** La grande mémoire : une RAM-256 (rapide) et le tableau de ses 256 cases, rangées par 16 */
function grandeMemoire(app, livre) {
  app.vider(); app.titre('La mémoire de 256 cases');
  const boites = boitesCompletes(app.etat);
  const sch = { pieces: [{ id: 'ad', type: 'interrupteur', nom: 'AD', largeur: 8 }, { id: 'd', type: 'interrupteur', nom: 'D', largeur: 8 }, { id: 'e', type: 'interrupteur', nom: 'E' }, { id: 'h', type: 'horloge', nom: 'H' },
    { id: 'r', type: 'boite', boite: 'RAM-256' }, { id: 's', type: 'lampe', nom: 'S', largeur: 8 }],
  fils: [{ de: ['ad', 'S'], vers: ['r', 'AD'] }, { de: ['d', 'S'], vers: ['r', 'D'] }, { de: ['e', 'S'], vers: ['r', 'E'] }, { de: ['r', 'S'], vers: ['s', 'A'] }] };
  const sim = compiler(sch, boites, { rapide: true });
  sim.stabiliser();
  const ombre = new Uint8Array(256);
  const cases = () => sim.memoire('r') || ombre;
  let choisie = 0, tics = 0;
  function ecrire(ad, n) {
    sim.reglerNoms({ AD: ad, D: n, E: 1, H: 0 }); sim.stabiliser();
    sim.horloge(1); sim.stabiliser();
    sim.reglerNoms({ E: 0, H: 0 }); sim.stabiliser();
    ombre[ad] = n; tics += 2;
  }
  function lire(ad) { sim.reglerNoms({ AD: ad }); sim.stabiliser(); return sim.lampe('s'); }
  const table = el('table', { class: 'grande-ram', 'aria-label': 'les 256 cases, rangées par 16' });
  const phrase = phraseLecture();
  const mesure = el('p', { class: 'temps-porte', 'aria-live': 'polite' });
  const champ = el('input', { type: 'number', min: 0, max: 255, value: 42, 'aria-label': 'le nombre à écrire', class: 'nombre-ram', style: { width: '5em', minHeight: '40px', fontSize: '1em' } });
  function dessiner() {
    const c = cases();
    const tete = el('tr', {}, el('th', {}, ''), ...Array.from({ length: 16 }, (_, k) => el('th', {}, String(k))));
    const lignes = Array.from({ length: 16 }, (_, r) => el('tr', {}, el('th', {}, String(16 * r)), ...Array.from({ length: 16 }, (_, k) => {
      const a = 16 * r + k, x = c[a];
      return el('td', { class: a === choisie ? 'choisie' : '', 'data-case': a, style: { background: `hsl(42, 95%, ${Math.round(97 - (x / 255) * 47)}%)` } }, String(x));
    })));
    table.replaceChildren(tete, ...lignes);
    const lu = lire(choisie);
    phrase.innerHTML = `Case ${choisie} (ligne ${16 * (choisie >> 4)}, colonne ${choisie & 15} : ${16 * (choisie >> 4)} + ${choisie & 15} = ${choisie}), adresse ${binaire(choisie, 8)} : elle contient <b>${lu}</b> (${binaire(lu, 8)}).`;
  }
  table.addEventListener('click', (e) => { const td = e.target.closest('[data-case]'); if (td) { choisie = +td.getAttribute('data-case'); dessiner(); livre.signaler('case', { k: choisie }); } });
  function remplir(f, nom) {
    const t0 = performance.now(), t0tics = tics;
    for (let k = 0; k < 256; k++) ecrire(k, f(k));
    const ms = performance.now() - t0;
    mesure.textContent = `${nom} : 256 écritures, ${tics - t0tics} changements d'horloge en ${nombre(ms, 1)} ms.`;
    dessiner();
    livre.signaler('rempli', { ms }); livre.reussir('ram256-remplie');
  }
  const ecrireIci = () => { const n = Math.max(0, Math.min(255, Math.round(+champ.value || 0))); ecrire(choisie, n); dessiner(); livre.signaler('ecrit', { k: choisie }); };
  app.corps.append(el('div', { class: 'rangee' }, el('button', { class: 'principal', 'data-remplir': '1', onclick: () => remplir(coeur, 'Un dessin') }, '🚀 Remplir d\'un dessin'),
    el('button', { class: 'petit', 'data-compter': '1', onclick: () => remplir((k) => k, 'Chaque case reçoit son numéro') }, '🔢 Son numéro dans chaque case'),
    el('button', { class: 'petit', 'data-effacer': '1', onclick: () => remplir(() => 0, 'Tout à 0') }, '🧽 Tout à 0')),
  el('div', { class: 'rangee' }, champ, el('button', { class: 'petit', 'data-ecrire': '1', onclick: ecrireIci }, '✍️ Écrire dans la case choisie')),
  mesure, table, phrase, aideLecture([
    'Le tableau montre les 256 cases, <b>rangées par 16</b> : une ligne = 16 cases qui se suivent.',
    'Le numéro d\'une case = le nombre au début de sa ligne + le nombre en haut de sa colonne. Exemple : ligne 32, colonne 5 → case 37.',
    'Dans chaque carré : le nombre rangé dans la case (de 0 à 255). Plus le nombre est grand, plus le carré est foncé.',
    'Touche un carré pour lire cette case : la phrase dessous donne son adresse (8 fils) et ce qu\'elle contient.',
  ], { titre: 'Comment lire le tableau des 256 cases' }));
  dessiner();
  app.grande = { remplir: () => remplir(coeur, 'Un dessin'), lire, ecrire: (a, n) => { ecrire(a, n); dessiner(); }, choisir: (k) => { choisie = k; dessiner(); } };
}

export default {
  titre: 'La mémoire vive',
  telephonePanneaux: PANNEAUX_CPU, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux (logique/telephone-cpu.js)
  sousTitre: 'des cases numérotées pour ranger des nombres',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Une case', titre: 'Défi : une case de mémoire',
      texte: `<p>Un ordinateur range beaucoup de nombres : le programme, les résultats, les scores… dans sa <b>mémoire vive</b> (on dit aussi ${mot('RAM', 'Random Access Memory, en anglais : une mémoire où l\'on peut lire ou écrire n\'importe quelle case, directement, sans lire les autres avant.')}). Elle est faite de <b>cases</b> ; chaque case garde un ${MOTS.octet}.</p>
<p>Une case, c'est ton registre de 8 bits, avec deux leviers :</p>
<ul><li><b>E</b> (Écrire) : au tic, la case range le nombre D (sinon elle garde le sien) ;</li><li><b>L</b> (Lire) : la case parle sur sa sortie S. Sinon, elle se tait (S = 0), comme sur un ${MOTS.bus}.</li></ul>
<p>Le juge écrit et lit plusieurs nombres, et compare ton ${MOTS.chronogramme} au sien. Au début, la case contient n'importe quoi : là où les pointillés manquent, le juge ne regarde pas.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte CASE est prête. Elle est passée au juge : l'atelier peut maintenant la calculer comme une « mémoire rapide » (voir la page 3).</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'case', { hauteur: 'min(50vh, 460px)' }); },
    },
    {
      chapitre: 'L\'adresse', titre: 'Défi : quatre cases et une adresse',
      texte: `<p>Une mémoire a beaucoup de cases, numérotées 0, 1, 2, 3… Le numéro d'une case, c'est son ${ADRESSE}, comme le numéro d'une maison dans une rue.</p>
<p>Avec 2 fils, on écrit 4 adresses (00, 01, 10, 11). Ton <b>décodeur</b> sait déjà transformer ces 2 fils en « une seule lampe allumée parmi 4 » : il désigne la case choisie.</p>
<ul><li>pour <b>écrire</b> : seule la case choisie écrit (E de la mémoire ET « c'est moi ») ;</li><li>pour <b>lire</b> : seule la case choisie parle, les autres se taisent : on réunit les 4 sorties avec des OU, comme le bus.</li></ul>
<p data-quand="reussi" class="cache">🎁 Ta boîte RAM-4 est prête : 4 octets !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ram4', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'L\'adresse', titre: 'Défi : seize cases',
      texte: `<p>Pour 16 cases, il faut 4 fils d'adresse (0000 à 1111). Pas besoin de tout refaire : prends <b>quatre RAM-4</b>.</p>
<ul><li>les 2 <b>petits</b> fils de l'adresse choisissent la case <b>dans</b> chaque RAM-4 ;</li><li>les 2 <b>grands</b> fils choisissent <b>quelle</b> RAM-4 : ton décodeur pour écrire, ton sélecteur à 4 voies pour lire.</li></ul>
<p>Exemple : l'adresse 9 s'écrit 10 01. « 10 » = la RAM-4 numéro 2 (cases 8 à 11), « 01 » = sa case 1. Et 8 + 1 = 9 !</p>
${modele('Une boîte à mémoire qui a réussi son juge devient une <b>mémoire rapide</b> : au lieu de calculer ses centaines de portes, l\'atelier garde un tableau de cases qui répond pareil, en un seul temps de porte. C\'est le même « modèle utile » que les boîtes rapides des portes, mais pour la mémoire.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte RAM-16 est prête. Page suivante : essaie-la !</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ram', { hauteur: 'min(62vh, 580px)' }); },
    },
    {
      chapitre: 'Essayer', titre: 'Essaie la RAM de 16 cases',
      texte: `<p>Voici une RAM de 16 cases (la tienne si tu l'as fabriquée, sinon celle de l'usine 🔒), avec le tableau de ses cases.</p>
<ol><li>Règle D (touche ses chiffres) ;</li><li>touche une case du tableau pour choisir l'adresse ;</li><li>« ✍️ Écrire » : E passe à 1, l'horloge fait un tic, la case prend D.</li></ol>
<p>Puis choisis une autre case, et reviens : le nombre est resté !</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="ecrit" class="cache">✍️ Écrit : regarde le chronogramme, au tic (⏫) avec E = 1.</p>
<p data-quand="lu" class="cache">✅ Tu relis une case : son nombre ressort sur S. La mémoire se souvient tant qu'elle a du courant (c'est pour ça qu'on dit « vive » : si on éteint, tout s'efface).</p>`,
      entree(app, livre) { essaiRam16(app, livre); },
      actions: {
        montrer(app) {
          app.ram.ecrire(3, 42); app.ram.ecrire(12, 200); app.ram.ecrire(7, 99);
          app.ram.choisir(3);
        },
      },
    },
    {
      chapitre: 'Plus grand', titre: 'Défi : 64 cases',
      texte: `<p>Tu as compris le plan : quatre mémoires, un décodeur pour écrire, un sélecteur pour lire. Pour 64 cases, on recommence avec <b>quatre RAM-16</b>, et une adresse de 6 fils.</p>
<p>C'est comme ça qu'on construit les vraies mémoires : des blocs, faits de blocs, faits de blocs… jusqu'aux transistors.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte RAM-64 est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'ram64', { hauteur: 'min(62vh, 580px)' }); },
    },
    {
      chapitre: 'Plus grand', titre: 'Défi : 256 cases',
      texte: (livre, app) => {
        const b = app && app.etat ? boitesCompletes(app.etat) : null;
        const n = b && b['RAM-256'] ? compterPortes(b['RAM-256'], b) : 0;
        return `<p>Dernière fois : <b>quatre RAM-64</b>, une adresse de 8 fils (de 0 à 255). Une adresse tient dans un ${MOTS.octet}, comme les nombres rangés dans les cases.</p>
<p>Si on ouvrait toutes les boîtes, la RAM de 256 cases aurait ${n ? `<b>${nombre(n)}</b>` : 'plus de 30 000'} portes de base, et plus de 100 000 transistors. Grâce aux mémoires rapides, l'atelier la fait tourner sans souci.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte RAM-256 est prête. Page suivante : remplis-la !</p>`;
      },
      entree(app, livre) { niveauDansLivre(app, livre, 'ram256', { hauteur: 'min(62vh, 580px)' }); },
    },
    {
      chapitre: 'Plus grand', titre: 'La grande mémoire',
      texte: `<p>Voici une RAM de 256 cases (la tienne, ou celle de l'usine 🔒). Le tableau montre toutes ses cases, rangées par 16.</p>
<p>« 🚀 Remplir d'un dessin » écrit dans les 256 cases, une par une, avec un tic d'horloge pour chacune. Regarde combien de temps ça prend !</p>
<p>Une image sur un écran, c'est exactement ça : une mémoire où chaque case dit la couleur d'un point.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="rempli" class="cache">🚀 256 écritures en un clin d'œil : c'est le travail de la mémoire rapide. Un vrai ordinateur a des milliards de cases !</p>`,
      entree(app, livre) { grandeMemoire(app, livre); },
      actions: { montrer(app) { app.grande.remplir(); app.grande.choisir(118); } },
    },
    {
      chapitre: 'Et après ?', titre: 'L\'étage d\'au-dessus',
      texte: `<p>Tu as construit la <b>mémoire vive</b> : des cases numérotées où l'on écrit et lit des octets, de 4 cases jusqu'à 256.</p>
<p>Il reste à ranger dedans un <b>programme</b> : une liste d'instructions que l'ordinateur lit une par une. Pour ça, il faut savoir quelle case lire ensuite (le compteur de programme), et comprendre ce qu'on lit (le registre d'instruction) : c'est ${LIENS.livre('suivre-programme', 'Suivre un programme')}.</p>
<p>Ton arbre de progression est dans ${LIENS.atelier}.</p>`,
      entree(app) {
        app.vider(); app.titre('Ta mémoire vive');
        const ids = ['robinet', 'bus', 'case', 'ram4', 'ram', 'ram64', 'ram256'];
        app.corps.append(el('div', { class: 'mes-boites', html: ids.map((id) => { const n = niveau(id); return `<div>${app.etat.reussis[id] ? '✔️' : '⬜'} <b>${n.icone} ${n.titre}</b></div>`; }).join('') }));
      },
    },
  ],
};
