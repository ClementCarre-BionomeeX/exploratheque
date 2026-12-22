// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le chef d'orchestre » (planche « Comment pense un ordinateur », vague 4) : le cycle en trois temps
// (chercher, décoder, exécuter), le séquenceur qui compte les temps, le décodeur d'instructions, la table de commande
// (qui parle, qui écoute, pour chaque instruction : l'enfant la remplit) et l'unité de contrôle construite avec des
// portes d'après cette table (choix C-L39). Niveaux sequenceur, decodeur-instr, uc.
import { el } from '../../../commun/outils.js';
import { appli, MOTS, LIENS, niveauDansLivre, modele, mot } from '../logique/outils.js';
import { SIGNAUX, PHASES, ucAttendu, creerReference, tic, programme } from '../logique/emulateur.js';
import { INSTRUCTIONS } from '../logique/instructions.js';
import { phraseTemps, mnemonique } from '../logique/vue-cpu.js';
import { aideLecture } from '../../graphiques/lecture.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const SIGNAUX_MOT = mot('signaux de commande', 'Des fils que le chef d\'orchestre allume pour dire à une pièce : « parle sur le bus », « écoute le bus », « avance »…');

/** L'état de l'ordinateur de référence, sous la forme que lit phraseTemps */
const etatDe = (o) => ({ phase: o.phase, cp: o.cp, ri: o.ri, code: o.ri >> 4, adr: o.ri & 15, acc: o.acc, z: +(o.acc === 0), mem: o.mem, arret: o.phase < 0 });

/** Les trois temps, joués sur l'ordinateur de référence (pas encore de montage) : un tic à la fois */
function troisTemps(app, livre) {
  app.vider(); app.titre('Chercher, décoder, exécuter');
  const p = programme('rebours');
  let o = creerReference(p.octets);
  const temps = el('div', { class: 'temps-trois' });
  const ri = el('div', { class: 'q-sci' });
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const affiche = el('div', { class: 'affiches-cpu' });
  function dessiner() {
    const e = etatDe(o);
    temps.replaceChildren(...PHASES.map((nom, k) => el('div', { class: e.phase === k ? 'actif' : '', 'data-temps': k, html: `<b>T${k}</b> · ${['🔎', '🔍', '⚙️'][k]} ${nom}<br><small>${['RI prend l\'instruction, CP avance', 'on lit le CODE', 'on fait ce qu\'il dit'][k]}</small>` })));
    ri.innerHTML = `👉 CP = <b>${e.cp}</b> · 📜 RI = <b>${mnemonique(e.ri)}</b> · 🏺 ACC = <b>${e.acc}</b> · ${o.tics} tic${o.tics > 1 ? 's' : ''}`;
    phrase.innerHTML = phraseTemps(e);
    affiche.innerHTML = `📺 Affichés : ${o.affiches.length ? o.affiches.join(', ') : '(rien encore)'}`;
  }
  const unTic = () => {
    if (o.phase < 0) return;
    tic(o); dessiner();
    livre.signaler('tic', { tics: o.tics });
    if (o.tics >= 3) livre.reussir('trois-temps');
    if (o.phase < 0) livre.signaler('arret');
  };
  app.corps.append(el('div', { class: 'rangee' }, el('button', { class: 'principal', 'data-tic': '1', onclick: unTic }, '⏭️ Un tic'),
    el('button', { class: 'petit', 'data-debut': '1', onclick: () => { o = creerReference(p.octets); dessiner(); } }, '↺ Au début')), temps, ri, phrase, affiche,
  aideLecture(['Les trois cases sont les trois temps d\'une instruction. La case jaune est le temps en cours.', 'Chaque tic d\'horloge fait passer au temps suivant : après « exécuter », on revient à « chercher », pour l\'instruction suivante.', 'La phrase dit ce qui se passe PENDANT ce temps, et ce que le prochain tic va ranger.'], { titre: 'Comment lire les trois temps' }));
  dessiner();
  app.temps = { tic: unTic, get tics() { return o.tics; } };
}

/** Les lignes de la table de commande : T0 (déjà rempli), puis T2 pour chaque instruction (SAUTER SI ZÉRO deux fois) */
const LIGNES_TABLE = [
  { id: 't0', nom: 'T0 · chercher (toutes)', e: { CODE: 0, Z: 0, T0: 1, T2: 0 }, fixe: true },
  ...INSTRUCTIONS.flatMap((i) => (i.code === 6 ? [0, 1] : [null]).map((z) => ({ id: `c${i.code}${z === null ? '' : `z${z}`}`, nom: `T2 · ${i.nom}${z === null ? '' : ` (Z = ${z})`}`, e: { CODE: i.code, Z: z ?? 0, T0: 0, T2: 1 } }))),
];
const COLONNES = SIGNAUX.map((s) => s.nom);

/** La table de commande : l'enfant coche, pour chaque instruction, les signaux que le chef allume pendant « exécuter » */
function tableCommande(app, livre) {
  app.vider(); app.titre('La table de commande');
  const garde = livre.lire('table-commande', {});
  const coche = {};
  for (const l of LIGNES_TABLE) coche[l.id] = l.fixe ? { ...ucAttendu(l.e) } : { ...(garde[l.id] || {}) };
  const table = el('table', { class: 'table-verite table-commande' });
  const resultat = el('div', { 'aria-live': 'polite' });
  let fautes = new Set();
  const valeur = (l, c) => (c === 'OP' ? (coche[l.id].OP ? 1 : 0) : coche[l.id][c] ? 1 : 0);
  function dessiner() {
    table.replaceChildren(el('tr', {}, el('th', {}, 'temps · instruction'), ...COLONNES.map((c) => el('th', { title: SIGNAUX.find((s) => s.nom === c).phrase }, c === 'OP' ? 'OP −' : c))),
      ...LIGNES_TABLE.map((l) => el('tr', { 'data-ligne': l.id }, el('td', { class: 'nom-ligne' }, l.nom), ...COLONNES.map((c) => {
        const v = valeur(l, c);
        return el('td', { class: `${l.fixe ? '' : 'clic'}${v ? ' un' : ''}${fautes.has(`${l.id}|${c}`) ? ' faux' : ''}`, 'data-cellule': `${l.id}|${c}`, onclick: l.fixe ? null : () => basculer(l, c) }, v ? '✔' : '');
      }))));
  }
  // « Hypothèse d'abord » (19/12) : on propose toute la table, puis 🔒 Je vérifie UNE fois ; la table est alors figée,
  // les cases fausses en rouge et la bonne table montrée ; « ↺ Une nouvelle table » repart de zéro (une autre manche).
  let verifiee = false;
  function basculer(l, c) {
    if (verifiee) return;
    coche[l.id][c] = valeur(l, c) ? 0 : 1;
    fautes.delete(`${l.id}|${c}`);
    const g = {}; for (const x of LIGNES_TABLE) if (!x.fixe) g[x.id] = coche[x.id];
    livre.garder('table-commande', g);
    dessiner();
  }
  function verifier() {
    if (verifiee) return fautes.size;
    fautes = new Set();
    let total = 0;
    for (const l of LIGNES_TABLE) {
      if (l.fixe) continue;
      const a = ucAttendu(l.e);
      for (const c of COLONNES) if (a[c] !== undefined) { total++; if (valeur(l, c) !== a[c]) fautes.add(`${l.id}|${c}`); }
    }
    verifiee = true;
    bVerif.disabled = true;
    table.classList.add('verrouillee');
    dessiner();
    noterHypothese(livre, { id: 'table-commande', question: 'La table de commande de l\'unité de contrôle', pari: `${total - fautes.size} cases justes sur ${total}`, reponse: `${total} cases`, proche: !fautes.size });
    if (!fautes.size) {
      resultat.innerHTML = '<div class="bulle-logique bon">🎉 Ta table de commande est juste du premier coup ! C\'est exactement ce que fera ton unité de contrôle. (Les cases P et OP ne comptent que quand ACC écoute.)</div>';
      livre.reussir('table-commande'); livre.signaler('table-juste');
    } else {
      const lignes = [...new Set([...fautes].map((f) => LIGNES_TABLE.find((l) => l.id === f.split('|')[0]).nom))];
      resultat.innerHTML = `<div class="bulle-logique">${total - fautes.size} cases justes sur ${total}. ${fautes.size} case${fautes.size > 1 ? 's ne collent' : ' ne colle'} pas (en rouge), dans : ${lignes.join(' ; ')}. Pour chacune, demande-toi : qui doit PARLER sur le bus ? qui doit ÉCOUTER ? Puis compare avec la bonne table.</div>`;
      resultat.append(el('button', { class: 'petit', 'data-bonne-table': '1', onclick: (e) => { e.currentTarget.remove(); for (const l of LIGNES_TABLE) coche[l.id] = { ...ucAttendu(l.e) }; fautes = new Set(); dessiner(); livre.signaler('table-montree'); } }, '👀 Montre-moi la bonne table'));
    }
    resultat.append(el('button', { class: 'petit', 'data-nouvelle-table': '1', onclick: () => {
      verifiee = false; bVerif.disabled = false; table.classList.remove('verrouillee'); fautes = new Set();
      for (const l of LIGNES_TABLE) if (!l.fixe) coche[l.id] = {};
      livre.garder('table-commande', {}); resultat.replaceChildren(); dessiner();
    } }, '↺ Une nouvelle table'));
    return fautes.size;
  }
  const bVerif = el('button', { class: 'principal', 'data-verifier-commande': '1', onclick: verifier }, '🔒 Je vérifie ma table');
  app.corps.append(el('p', { class: 'petit-texte' }, 'Touche une case pour la cocher ✔. La ligne T0 est déjà remplie : c\'est la même pour toutes les instructions.'),
    el('div', { class: 'defile-table' }, table), el('div', { class: 'rangee' }, bVerif), resultat,
    aideLecture([
      'Une <b>ligne</b> = un temps et une instruction. Une <b>colonne</b> = un signal de commande, un fil que le chef peut allumer.',
      ...SIGNAUX.map((s) => `<b>${s.nom}</b> : ${s.phrase}.`),
      '✔ = le chef allume ce fil pendant ce temps-là. Case vide = il le laisse éteint.',
    ], { titre: 'Comment lire la table de commande' }));
  dessiner();
  app.table = {
    verifier, basculer: (id, c) => basculer(LIGNES_TABLE.find((l) => l.id === id), c),
    remplirLigne(id) { if (verifiee) return; const l = LIGNES_TABLE.find((x) => x.id === id); coche[l.id] = { ...ucAttendu(l.e) }; dessiner(); },
    get lignes() { return LIGNES_TABLE; }, get colonnes() { return COLONNES; },
  };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Le chef d\'orchestre',
  sousTitre: 'le séquenceur et l\'unité de contrôle',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Trois temps', titre: 'Chercher, décoder, exécuter',
      texte: `<p>Tu as toutes les pièces d'un ordinateur : la mémoire, le compteur de programme, le registre d'instruction, l'accumulateur, le bus. Mais qui leur dit <b>quoi faire, et quand</b> ? Le chef d'orchestre : l'<b>unité de contrôle</b>.</p>
<p>Pour chaque instruction, il bat <b>trois temps</b>, un par tic de l'${MOTS.horloge} :</p>
<ol><li><b>chercher</b> : la RAM donne l'instruction de la case CP ; RI la range, CP avance ;</li><li><b>décoder</b> : on lit son CODE pour savoir ce qu'elle demande ;</li><li><b>exécuter</b> : on le fait (calculer, ranger, sauter, afficher…).</li></ol>
<p>Puis on recommence avec l'instruction suivante. Touche « ⏭️ Un tic » et suis le petit compte à rebours.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="tic" class="cache">⏭️ Un tic = un temps. Trois tics = une instruction entière.</p>
<p data-quand="arret" class="cache">⏹️ STOP : le programme a affiché 3, 2, 1, 0, puis s'est arrêté.</p>`,
      entree(app, livre) { troisTemps(app, livre); },
      actions: { montrer(app) { for (let k = 0; k < 3; k++) app.temps.tic(); } },
    },
    {
      chapitre: 'Le séquenceur', titre: 'Défi : un, deux, trois',
      texte: `<p>D'abord, il faut <b>compter les temps</b> : trois lampes T0, T1, T2, une seule allumée à la fois, qui avance à chaque tic. C'est le <b>séquenceur</b>, le métronome du chef.</p>
<ul><li><b>R</b> (Remettre) : au tic, on repart à T0 (au début d'une instruction) ;</li><li><b>STOP</b> : au tic, ARRÊT s'allume, et plus aucun temps ne s'allume (l'orchestre se tait) jusqu'au prochain R.</li></ul>
<p>Astuce : il n'y a que trois temps, mais il suffit de <b>deux</b> bascules pour T1 et T2. T0 ? C'est « personne d'autre n'est allumé ».</p>
${modele('À l\'allumage, une bascule peut valoir 0 ou 1 : c\'est pour ça que le juge commence par un R. Un vrai processeur aussi a un bouton « remise à zéro », appuyé tout seul à l\'allumage.')}
<p data-quand="reussi" class="cache">🎁 Ta boîte SÉQUENCEUR est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'sequenceur', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'Décoder', titre: 'Défi : le décodeur d\'instructions',
      texte: `<p>Pendant « décoder », il faut savoir <b>quelle</b> instruction est dans RI. Le décodeur d'instructions reçoit le CODE (4 fils) et allume <b>une lampe par instruction</b> : STOP, CHARGER, RANGER, ADD, SOUS, SAUT, SAUTZ (sauter si zéro), AFF (afficher).</p>
<p>Les codes 8 à 15 sont libres : aucune lampe. Ton petit décodeur (2 fils → 4 lignes) t'aidera : il en faut deux, et une grille de portes ET.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte DÉCODEUR-CODE est prête.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'decodeur-instr', { hauteur: 'min(58vh, 540px)' }); },
    },
    {
      chapitre: 'La table', titre: 'Qui parle, qui écoute ?',
      texte: `<p>Le chef d'orchestre n'a qu'un moyen d'agir : allumer des ${SIGNAUX_MOT}. Sur le ${MOTS.bus}, <b>un seul parle</b> à la fois, et ceux qui doivent prendre le nombre <b>écoutent</b> (au tic).</p>
<p>Exemple, CHARGER 14 pendant « exécuter » : la RAM <b>parle</b> (PR : elle dit le nombre de la case 14) et ACC <b>écoute</b> (EA) en le prenant tel quel (P).</p>
<p>À toi : remplis la <b>table de commande</b>, une ligne par instruction. Pense à SAUTER SI ZÉRO : il ne saute (SA) que si Z est allumé. Quand toute ta table est prête, <b>🔒 Je vérifie ma table</b> : une seule vérification, alors réfléchis bien à chaque ligne.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
${modele('Certains processeurs gardent vraiment une table comme celle-ci dans une petite mémoire (on l\'appelle le « microcode »). Le nôtre la fabriquera avec des portes : c\'est le défi suivant.')}
<p data-quand="table-juste" class="cache">✅ Cette table, c'est le plan de ton unité de contrôle : chaque colonne deviendra une porte ou deux.</p>`,
      entree(app, livre) { tableCommande(app, livre); },
      actions: { montrer(app) { app.table.remplirLigne('c1'); } },
    },
    {
      chapitre: 'Le chef', titre: 'Défi : l\'unité de contrôle',
      texte: `<p>Construis le chef d'orchestre d'après ta table : il reçoit le CODE de l'instruction, le drapeau Z (ACC vaut 0) et le temps (T0 ou T2), et allume les signaux.</p>
<p>Chaque colonne de ta table devient un fil de sortie. Par exemple, la RAM écoute (ER) seulement « pendant T2 <b>ET</b> si c'est RANGER ».</p>
<p>Ce qui ne compte pas (P et OP quand ACC n'écoute pas) est noté « · » dans la table du juge : peu importe ce que tu en fais.</p>
<p data-quand="reussi" class="cache">🎁 Ta boîte UC est prête : le chef d'orchestre ! Il ne reste qu'à tout assembler.</p>`,
      entree(app, livre) { niveauDansLivre(app, livre, 'uc', { hauteur: 'min(60vh, 560px)' }); },
    },
    {
      chapitre: 'Et après ?', titre: 'Tout assembler',
      texte: `<p>Le séquenceur bat les temps, le décodeur lit le CODE, l'unité de contrôle allume les bons fils. Il ne manque que l'assemblage : c'est ${LIENS.livre('processeur', 'Le processeur')}, où tu verras ton ordinateur tourner tic par tic.</p>
<p>Les livres d'avant : ${LIENS.livre('suivre-programme', 'Suivre un programme')} (CP et RI), ${LIENS.livre('bus', 'Le bus')}, ${LIENS.livre('memoire-vive', 'La mémoire vive')}, ${LIENS.livre('ual', 'L\'UAL et l\'accumulateur')}.</p>`,
      entree(app) {
        app.vider(); app.titre('Ton étage « l\'ordinateur »');
        app.corps.append(el('div', { class: 'mes-boites', html: [['sequenceur', '🥁 Le séquenceur'], ['decodeur-instr', '🔍 Le décodeur d\'instructions'], ['uc', '🎼 L\'unité de contrôle'], ['processeur', '💻 Le processeur']].map(([id, t]) => `<div>${app.etat.reussis[id] ? '✔️' : '⬜'} <b>${t}</b></div>`).join('') }));
      },
    },
  ],
};
