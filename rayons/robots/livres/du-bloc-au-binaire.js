// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Du bloc au binaire » (planche « Comment pense un ordinateur », vague 5, la dernière) : ce que fait
// l'assembleur de l'atelier « Programmer mon processeur » (blocs → langage d'assemblage → langage machine), ses deux
// passages (compter les cases pour les étiquettes, puis écrire les octets), les vrais langages (un compilateur
// traduit une ligne en plusieurs instructions), et la page de fin du chantier : l'arbre complet, de la porte NON au
// programme.
import { el } from '../../../commun/outils.js';
import { progressionLivre } from '../../../commun/progression.js';
import { appli, MOTS, LIENS, modele, mot } from '../logique/outils.js';
import { assembler, BLOCS_LIGNES, ETIQUETTE, DONNEE, L } from '../logique/assembleur.js';
import { COULEURS, BLOCS } from '../logique/blocs-processeur.js';
import { binaire, INSTRUCTIONS } from '../logique/instructions.js';
import { ETAGES, NIVEAUX } from '../logique/niveaux.js';
import { charger as chargerBibliotheque, reussi } from '../logique/bibliotheque.js';
import { DEFIS } from '../logique/emulateur.js';
import { EXEMPLE } from '../logique/atelier-processeur.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { bloquerAvant } from '../logique/prediction.js';
import { PANNEAUX_ROBOTS, GALERIE_CPU } from '../logique/telephone-cpu.js';

const octetHTML = (x) => `<span class="code-instr">${binaire(x >> 4, 4)}</span> <span class="adr-instr">${binaire(x & 15, 4)}</span>`;
const COULEUR_BLOC = Object.fromEntries(BLOCS.map((b) => [b.type, b.colour]));
/** Un bloc dessiné comme dans l'atelier (une étiquette colorée) */
function blocHTML(l) {
  const d = BLOCS_LIGNES[l.type];
  const t = l.type === ETIQUETTE ? `📍 étiquette ${l.ETIQ}` : l.type === DONNEE ? `🔢 donnée ${l.VALEUR} → case ${l.CASE}` : d.champ === 'CASE' ? `${d.texte} ${l.CASE}` : d.champ === 'ETIQ' ? `${d.texte} ${l.ETIQ}` : d.texte;
  return `<span class="bloc-dessine" style="background:${COULEUR_BLOC[l.type] || COULEURS.debut}">${t}</span>`;
}

/** Les trois langues d'un même programme : blocs, langage d'assemblage, langage machine (une ligne touchée s'allume partout) */
function troisLangues(app, livre) {
  app.vider(); app.titre('Un programme, trois langues');
  const r = assembler(EXEMPLE);
  const ligneDe = (k) => r.cases[k].ligne;
  let ici = -1;
  const zone = el('div', { class: 'traduction-pas' });
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  function dessiner() {
    const blocs = EXEMPLE.map((l, i) => `<span class="ligne-trad${ici >= 0 && i === ligneDe(ici) ? ' ici' : ''}" data-ligne="${i}">${blocHTML(l)}</span>`).join('');
    const asm = EXEMPLE.map((l, i) => {
      const k = r.cases.findIndex((c) => c.ligne === i && c.sorte !== 'vide');
      const t = l.type === ETIQUETTE ? `${l.ETIQ} :` : l.type === DONNEE ? `case ${l.CASE} = ${l.VALEUR}` : `   ${r.cases[k].nom}`;
      return `<span class="ligne-trad${ici >= 0 && i === ligneDe(ici) ? ' ici' : ''}">${t}</span>`;
    }).join('');
    const mach = r.octets.map((x, k) => `<span class="ligne-trad${k === ici ? ' ici' : ''}${r.cases[k].sorte === 'vide' ? ' pas-faite' : ''}" data-case="${k}">${String(k).padStart(2)} │ ${octetHTML(x)}</span>`).join('');
    zone.innerHTML = `<div><h5>🧩 Les blocs</h5>${blocs}</div><div><h5>📝 Langage d'assemblage</h5><pre>${asm}</pre></div><div><h5>0️⃣1️⃣ Langage machine</h5><pre>${mach}</pre></div>`;
    zone.querySelectorAll('[data-case]').forEach((x) => { x.onclick = () => choisir(+x.dataset.case); });
    zone.querySelectorAll('[data-ligne]').forEach((x) => { x.onclick = () => { const k = r.cases.findIndex((c) => c.ligne === +x.dataset.ligne); if (k >= 0) choisir(k); else phrase.innerHTML = '📍 Une étiquette n\'a pas d\'octet : c\'est juste un nom pour la case suivante.'; }; });
  }
  function choisir(k) {
    ici = k;
    const c = r.cases[k], x = r.octets[k];
    phrase.innerHTML = c.sorte === 'vide' ? `Case ${k} : rien n'y a été écrit, elle vaut ${octetHTML(0)} = STOP.`
      : c.sorte === 'donnee' ? `Case ${k} : le bloc ${blocHTML(EXEMPLE[c.ligne])} devient le nombre ${x} = ${octetHTML(x)}.`
        : `Case ${k} : le bloc ${blocHTML(EXEMPLE[c.ligne])} s'écrit <b>${c.nom}</b>, puis ${octetHTML(x)} (code ${x >> 4} = ${INSTRUCTIONS[x >> 4].nom}, adresse ${x & 15}).`;
    dessiner();
    livre.signaler('ligne', { k });
  }
  app.corps.append(el('p', { class: 'petit-texte' }, 'Touche une ligne (dans n\'importe quelle colonne) : elle s\'allume dans les trois.'), zone, phrase);
  dessiner();
  app.trois = { choisir };
}

/** L'assembleur au travail : deux passages, pas à pas */
function pasAPas(app, livre) {
  app.vider(); app.titre('L\'assembleur au travail');
  const prog = EXEMPLE;
  const r = assembler(prog);
  // les étapes : 1er passage (compter les cases, noter les étiquettes), puis 2e passage (écrire les octets)
  const etapes = [];
  let k = 0;
  prog.forEach((l, i) => {
    if (l.type === ETIQUETTE) etapes.push({ passe: 1, i, dit: `📍 étiquette ${l.ETIQ} : je note « ${l.ETIQ} = case ${k} » (la case de l'instruction qui suit). Pas d'octet.`, etiq: l.ETIQ });
    else if (BLOCS_LIGNES[l.type]) { etapes.push({ passe: 1, i, dit: `une instruction : elle prendra la case ${k}.` }); k++; }
    else etapes.push({ passe: 1, i, dit: 'une donnée : elle va dans sa case à elle, je m\'en occupe au 2e passage.' });
  });
  prog.forEach((l, i) => {
    const c = r.cases.findIndex((x) => x.ligne === i && x.sorte !== 'vide');
    if (c < 0) return;
    const x = r.octets[c];
    const d = BLOCS_LIGNES[l.type];
    const dit = l.type === DONNEE ? `le nombre ${x} s'écrit ${octetHTML(x)} : je le range dans la case ${c}.`
      : `${INSTRUCTIONS[d.code].nom} = code ${d.code} = <span class="code-instr">${binaire(d.code, 4)}</span> ; ${d.champ === 'ETIQ' ? `${l.ETIQ} = case ${x & 15} (je l'ai noté)` : d.champ === 'CASE' ? `case ${x & 15}` : 'pas d\'adresse'} = <span class="adr-instr">${binaire(x & 15, 4)}</span> → ${octetHTML(x)} dans la case ${c}.`;
    etapes.push({ passe: 2, i, c, dit });
  });
  let n = 0;
  const zone = el('div', { class: 'traduction-pas' });
  const phrase = el('div', { class: 'phrase-cpu', 'aria-live': 'polite' });
  const bSuivant = el('button', { class: 'principal', 'data-pas': '1', onclick: () => app.pas.suivant() }, '➡️ Étape suivante');
  const bDebut = el('button', { class: 'petit', 'data-debut-pas': '1', onclick: () => { n = 0; dessiner(); } }, '↺ Au début');
  function dessiner() {
    const e = etapes[n - 1];
    const faites = etapes.slice(0, n);
    const notees = faites.filter((x) => x.etiq).map((x) => `${x.etiq} = case ${r.etiquettes[x.etiq]}`);
    const ecrites = new Set(faites.filter((x) => x.passe === 2).map((x) => x.c));
    const blocs = prog.map((l, i) => `<span class="ligne-trad${e && e.i === i ? ' ici' : ''}">${blocHTML(l)}</span>`).join('');
    const mem = r.octets.map((x, c) => `<span class="ligne-trad${e && e.c === c ? ' ici' : ''}${ecrites.has(c) ? ' faite' : ' pas-faite'}">${String(c).padStart(2)} │ ${ecrites.has(c) ? octetHTML(x) : '········'}</span>`).join('');
    zone.innerHTML = `<div><h5>🧩 Le programme</h5>${blocs}</div><div><h5>📒 Le carnet des étiquettes</h5><pre>${notees.length ? notees.join('\n') : '(vide)'}</pre></div><div><h5>🗂️ La mémoire</h5><pre>${mem}</pre></div>`;
    phrase.innerHTML = !e ? 'Touche « ➡️ Étape suivante ». L\'assembleur lit le programme <b>deux fois</b>.'
      : `<b>${e.passe === 1 ? '1er passage (compter)' : '2e passage (écrire)'}</b> : ${e.dit}${n === etapes.length ? ' <b>Fini !</b> Le programme est en mémoire, prêt pour le processeur.' : ''}`;
    bSuivant.disabled = n >= etapes.length;
    if (n === etapes.length) livre.signaler('fini');
  }
  app.corps.append(el('div', { class: 'rangee' }, bSuivant, bDebut), phrase, zone);
  app.pas = { suivant() { if (n < etapes.length) { n++; dessiner(); } }, get n() { return n; }, total: etapes.length };
  dessiner();
}

/** Les vrais langages : une ligne → plusieurs instructions */
const LANGAGE = [
  { ligne: 'x = a + b', asm: [L.charger(13), L.ajouter(14), L.ranger(15)], cases: 'a = case 13, b = case 14, x = case 15' },
  { ligne: 'x = a + b − c', asm: [L.charger(12), L.ajouter(13), L.enlever(14), L.ranger(15)], cases: 'a = case 12, b = case 13, c = case 14, x = case 15' },
  { ligne: 'afficher(a + a)', asm: [L.charger(14), L.ajouter(14), L.afficher()], cases: 'a = case 14' },
  { ligne: 'tant que a ≠ 0 : a = a − 1', asm: [L.etiquette('boucle'), L.charger(14), L.siZero('fin'), L.enlever(15), L.ranger(14), L.aller('boucle'), L.etiquette('fin')], cases: 'a = case 14, et un 1 dans la case 15' },
];
function compilateur(app, livre) {
  app.vider(); app.titre('Un compilateur, en tout petit');
  const sortie = el('div');
  const boutons = el('div', { class: 'rangee' }, ...LANGAGE.map((x, k) => el('button', { class: 'petit', 'data-langage': k, onclick: () => montrer(k) }, x.ligne)));
  function montrer(k) {
    const x = LANGAGE[k];
    const r = assembler(x.asm);
    boutons.querySelectorAll('button').forEach((b) => b.classList.toggle('actif', +b.dataset.langage === k));
    sortie.replaceChildren(el('div', { class: 'traduction-pas', html: `<div><h5>✍️ Une ligne de « vrai » langage</h5><pre>${x.ligne}</pre><p class="petit-texte">${x.cases}</p></div>
<div><h5>🧩 Les blocs (instructions)</h5>${x.asm.map((l) => `<span class="ligne-trad">${blocHTML(l)}</span>`).join('')}</div>
<div><h5>0️⃣1️⃣ Les octets</h5><pre>${r.cases.map((c, i) => (c.sorte === 'instruction' ? `${String(i).padStart(2)} │ ${octetHTML(r.octets[i])}` : null)).filter(Boolean).join('\n')}</pre></div>` }),
    el('p', { class: 'petit-texte', html: `1 ligne → <b>${r.instructions} instructions</b>, donc ${r.instructions} octets.` }));
    livre.signaler('compile', { k });
  }
  app.corps.append(el('p', { class: 'petit-texte' }, 'Choisis une ligne :'), boutons, sortie);
  app.compil = { montrer };
  montrer(0);
}

/** Le grand voyage : l'arbre de l'atelier, complet, du transistor au programme */
const RECIT = {
  portes: 'Un transistor fait une porte NON ; avec NON-ET, on fabrique toutes les autres.',
  aiguillages: 'Des aiguilleurs choisissent un chemin : multiplexeur, décodeur.',
  memoire: 'Des portes qui se tiennent la main se souviennent : bascules, registres, compteur.',
  calcul: 'Des additionneurs, la soustraction, puis l\'UAL et l\'accumulateur : le calcul.',
  'memoire-vive': 'Un bus pour parler chacun son tour, des cases pour ranger : la mémoire vive.',
  programme: 'Le compteur de programme et le registre d\'instruction suivent un programme.',
  ordinateur: 'Le séquenceur et l\'unité de contrôle : chercher, décoder, exécuter. Le processeur !',
  blocs: 'Et tes programmes en blocs, traduits en octets, tournent dessus.',
};
const DEFIS_BLOCS = ['compter', 'somme', 'liste', 'multiplier', 'rebours'];
function grandVoyage(app, livre) {
  app.vider(); app.titre('De la porte NON au programme');
  const etat = chargerBibliotheque();
  const reussites = progressionLivre('robots/programmer-processeur').reussites;
  // (l'étage du processeur labyrinthe est une suite : le voyage s'arrête au programme)
  const suites = new Set(ETAGES.filter((x) => x.suite).map((x) => x.id));
  const nv = NIVEAUX.filter((x) => !x.bientot && !suites.has(x.etage));
  const r = nv.filter((x) => reussi(etat, x.id)).length;
  const d = DEFIS_BLOCS.filter((id) => `defi-${id}` in reussites).length;
  const tout = r === nv.length && d === DEFIS_BLOCS.length;
  const arbre = el('div', { class: 'arbre-logique arbre-fin' });
  const noeud = (ok, txt) => el('span', { class: `noeud-logique ${ok ? 'reussi' : 'ouvert'}` }, `${ok ? '✔️' : '◻️'} ${txt}`);
  for (const et of ETAGES.filter((x) => !x.suite)) {
    const liste = nv.filter((x) => x.etage === et.id);
    const fini = liste.every((x) => reussi(etat, x.id));
    arbre.append(el('div', { class: `etage-logique${fini ? ' couronne' : ''}`, 'data-etage': et.id }, el('h4', {}, `${et.icone} ${et.titre}`), el('p', { class: 'petit-texte' }, RECIT[et.id] || ''),
      el('div', { class: 'noeuds-logique' }, ...liste.map((x) => noeud(reussi(etat, x.id), `${x.icone} ${x.titre}`)))));
  }
  arbre.append(el('div', { class: `etage-logique${d === DEFIS_BLOCS.length ? ' couronne' : ''}`, 'data-etage': 'blocs' }, el('h4', {}, '🧩 Programmer en blocs'), el('p', { class: 'petit-texte' }, RECIT.blocs),
    el('div', { class: 'noeuds-logique' }, ...DEFIS_BLOCS.map((id) => noeud(`defi-${id}` in reussites, `🎯 ${DEFIS[id].titre}`)))));
  app.corps.append(el('div', { class: `bulle-logique${tout ? ' bon' : ''}`, 'data-bilan': '1', html: tout
    ? `🏆 <b>Tout l'arbre est vert !</b> ${r} niveaux et ${d} programmes : tu as construit un ordinateur, du transistor au programme.`
    : `🌳 ${r} niveau${r > 1 ? 'x' : ''} sur ${nv.length} et ${d} défi${d > 1 ? 's' : ''} de programmation sur ${DEFIS_BLOCS.length}. L'arbre est complet : chaque case vide t'attend dans ${LIENS.atelier} ou dans ${LIENS.livre('programmer-processeur', 'Programmer mon processeur')}.` }), arbre);
  let anim = 0;
  app.voyage = {
    monter() {
      clearTimeout(anim);
      const etages = [...arbre.querySelectorAll('.etage-logique')];
      let k = 0;
      const pas = () => {
        etages.forEach((x, j) => x.classList.toggle('monte', j === k));
        const id = etages[k] && etages[k].dataset.etage;
        if (id) livre.dire(`${k + 1}. ${RECIT[id]}`, k === etages.length - 1 ? 'bon' : '');
        if (etages[k]) etages[k].scrollIntoView({ block: 'nearest' });
        if (++k < etages.length) anim = setTimeout(pas, 1400); else livre.signaler('voyage');
      };
      pas();
    },
  };
  const viderAvant = app.vider;
  app.vider = function vider() { clearTimeout(anim); app.vider = viderAvant; viderAvant.call(this); };
}

export default {
  telephonePanneaux: PANNEAUX_ROBOTS, telephonePanneauxSiBesoin: true, telephoneGalerie: GALERIE_CPU, // sur téléphone : en panneaux là où l'appli ne tient pas sans eux (logique/telephone-cpu.js)
  titre: 'Du bloc au binaire',
  sousTitre: 'l\'assembleur, et le grand voyage du transistor au programme',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Trois langues', titre: 'Un programme, trois langues',
      texte: `<p>Dans ${LIENS.livre('programmer-processeur', 'Programmer mon processeur')}, tu écris avec des blocs, et la mémoire se remplit toute seule. Que s'est-il passé ? Le même programme existe en <b>trois langues</b> :</p>
<ul><li>🧩 les <b>blocs</b> : pour toi, avec des mots et des couleurs ;</li><li>📝 le <b>${mot('langage d\'assemblage', 'Le programme écrit avec un mot court par instruction (CHARGER 14, AFFICHER…). On dit aussi « l\'assembleur », comme le programme qui le traduit.')}</b> : un mot par instruction (CHARGER 14…) ;</li><li>0️⃣1️⃣ le <b>langage machine</b> : les ${MOTS.octet}s, la seule langue que le processeur comprend.</li></ul>
<p>Un bloc donne une ligne d'assemblage, qui donne un octet : c'est une traduction <b>mot à mot</b>.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="ligne" class="cache">👀 Une étiquette n'a pas d'octet, et une case vide vaut 0, c'est-à-dire STOP.</p>`,
      entree(app, livre) { troisLangues(app, livre); },
      actions: { montrer(app) { app.trois.choisir(2); } },
    },
    {
      chapitre: 'L\'assembleur', titre: 'Deux passages',
      texte: `<p>Le programme qui fait cette traduction s'appelle un <b>assembleur</b>. Il a un petit problème : pour écrire « aller à fin », il doit savoir <b>dans quelle case</b> se trouve l'étiquette fin… qui est peut-être plus bas !</p>
<p>Sa ruse : il lit le programme <b>deux fois</b>.</p>
<ol><li>1er passage : il <b>compte les cases</b>, sans rien écrire, et note chaque étiquette dans son carnet ;</li><li>2e passage : il écrit chaque octet. Pour un saut, il regarde son carnet.</li></ol>
<div data-hypothese="carnet-fin"></div>
<div data-quand="hypothese-carnet-fin" class="cache"><button class="montre" data-action="montrer">Montre-moi</button></div>
${modele('Les premiers programmeurs faisaient ce travail à la main, sur papier, avec un tableau des codes. Le premier assembleur automatique date des années 1940-1950 : c\'était déjà un programme qui écrit des programmes !')}
<p data-quand="fini" class="cache">✔️ Toutes les cases sont écrites : le programme est prêt.</p>`,
      entree(app, livre) {
        pasAPas(app, livre);
        const boutons = app.corps.querySelector('[data-pas]').parentElement;
        const debloquer = bloquerAvant(boutons);
        const fin = assembler(EXEMPLE).etiquettes.fin;
        placerHypothese(livre, {
          id: 'carnet-fin', question: 'Fais le 1er passage toi-même, sur le programme à gauche : dans le carnet, « fin = case … » ?',
          rappel: ['Les instructions prennent les cases 0, 1, 2… dans l\'ordre.', 'Une étiquette 📍 ne prend pas de case : elle nomme la case de l\'instruction qui la suit.', 'Une donnée 🔢 va dans sa case à elle (en bas de la mémoire).'],
          nombre: { min: 0, max: 15, pas: 1, depart: 0, format: (v) => `case ${v}` }, tolerance: 0,
          pourquoi: [{ v: 'compte', t: 'J\'ai compté les instructions avant l\'étiquette', juste: true }, { v: 'lignes', t: 'J\'ai compté toutes les lignes, étiquette comprise', retour: 'Une étiquette n\'a pas de case : elle ne compte pas. Seules les instructions avant elle prennent des cases.' }],
          reponse: fin,
          comparer: (pari, vrai, { defaut }) => `${defaut} Cinq instructions avant l'étiquette (cases 0 à 4) : fin nomme la case ${vrai}, celle du STOP.`,
          reveler: () => { debloquer(); for (let k = 0; k < 7 && app.pas.n < app.pas.total; k++) app.pas.suivant(); },
        });
      },
      actions: { montrer(app) { for (let k = 0; k < 9; k++) app.pas.suivant(); } },
    },
    {
      chapitre: 'Les vrais langages', titre: 'Une ligne, plusieurs instructions',
      texte: `<p>Les langages qu'utilisent les vrais programmeurs (Python, Scratch, C…) ne traduisent plus mot à mot : <b>une ligne</b> devient <b>plusieurs instructions</b>. Le traducteur s'appelle alors un ${mot('compilateur', 'Un programme qui traduit un langage facile pour nous (une ligne comme « x = a + b ») en instructions du processeur, souvent beaucoup d\'instructions par ligne.')}.</p>
<p>Par exemple, « x = a + b » veut dire : prendre a, ajouter b, ranger le résultat dans x. Trois instructions !</p>
<p>Et Scratch ? Quand tu emboîtes « répéter 10 fois », il fabrique tout seul l'étiquette, le compteur, le « si zéro, aller à »… comme tu l'as fait à la main.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="compile" class="cache">🔁 Une boucle « tant que » devient des étiquettes et des sauts : il n'y a rien d'autre dans le processeur.</p>`,
      entree(app, livre) { compilateur(app, livre); },
      actions: { montrer(app) { app.compil.montrer(3); } },
    },
    {
      chapitre: 'Le grand voyage', titre: 'Tu as construit un ordinateur',
      texte: `<p><b>De la porte NON au programme.</b> Regarde le chemin, de bas en haut :</p>
<ol><li>un ${MOTS.transistor} qui s'ouvre et se ferme, et une <b>porte NON</b> (${LIENS.livre('porte-transistor', 'Une porte NON avec un transistor')}) ;</li><li>les portes, puis des montages qui <b>se souviennent</b> et qui <b>calculent</b> ;</li><li>un <b>bus</b>, une <b>mémoire</b> de 16 cases ;</li><li>un <b>chef d'orchestre</b> qui fait chercher, décoder, exécuter : le <b>processeur</b> ;</li><li>et tes <b>programmes</b>, des blocs traduits en octets, qui tournent dessus.</li></ol>
<p>Chaque étage est fait de boîtes de l'étage d'en dessous. Un vrai processeur, c'est la même idée, avec des milliards de transistors au lieu de quelques milliers… et des gens très patients.</p>
<button class="montre" data-action="montrer">Montre-moi</button>
<p data-quand="voyage" class="cache">🚀 Du transistor au programme : bravo, constructeur d'ordinateur !</p>`,
      entree(app, livre) { grandVoyage(app, livre); },
      actions: { montrer(app) { app.voyage.monter(); } },
    },
  ],
};
