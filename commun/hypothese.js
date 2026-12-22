// SPDX-License-Identifier: LGPL-3.0-or-later
// « 🔬 Mon hypothèse » : la démarche scientifique en quatre temps, réutilisable par tous les livres
// (règle de Clément du 19/12 : « hypothèse d'abord, réponse ensuite », voir ECRIRE-UN-LIVRE.md).
//
//   1. Ce qu'on sait      — un rappel des règles ou indices déjà vus (court, avec liens éventuels) ;
//   2. Mon hypothèse      — l'enfant donne un nombre (curseur, − / +, ou il le tape) ou choisit une carte,
//                           et peut dire « parce que… » (une raison proposée par le livre, ou la sienne) ;
//                           il VERROUILLE : une seule réponse par manche, plus moyen de changer ;
//   3. Le résultat        — le livre le montre (animation, simulation, calcul…) grâce à son rappel `reveler` ;
//   4. La comparaison     — l'écart entre l'hypothèse et le résultat, expliqué sans juger
//                           (« tu étais proche », « 10 fois plus que ce que tu pensais »,
//                           « la règle des gros atomes t'aurait aidé »). Jamais « faux, réessaie ».
// Chaque hypothèse est gardée (livre.garder('hypotheses', …)) : « 📒 Tes hypothèses » les montre.
//
// ---------------------------------------------------------------------------------------------------------
// Utilisation
//
//   import { hypothese } from '../../../commun/hypothese.js';
//
//   const h = hypothese({
//     livre,                                  // obligatoire (historique, signaux)
//     id: 'cheveu',                           // unique dans le livre : clé de l'historique et du signal
//     question: 'Un cheveu fait combien d\'atomes de large ?',
//     rappel: ['Un atome : environ 100 picomètres.', 'Un cheveu : environ 0,1 mm.'],   // ou une chaîne HTML
//
//     // --- soit un NOMBRE ---
//     nombre: { min: 10, max: 1e12, echelle: 'log',      // 'log' (ordres de grandeur) ou 'lin' (défaut)
//               pas: 1, depart: 1000, unite: 'atomes', // pluriel (accordé : « 1 atome ») ou ['cheval', 'chevaux']
//               reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }],  // raccourcis (facultatif)
//               format: (v) => '…' },                    // (facultatif) écriture du nombre
//     // --- soit des CHOIX (cartes) ---
//     choix: [{ v: 'flotte', t: 'Il flotte', icone: '🛟' }, { v: 'coule', t: 'Il coule', icone: '⚓' }],
//
//     pourquoi: [{ v: 'densite', t: 'Il est plus léger que l\'eau', juste: true, retour: 'html…' }, …],
//               // facultatif ; `juste` marque la règle qui aide ; `retour` s'affiche si l'enfant l'a choisie
//     pourquoiLibre: true,                    // (facultatif) « J'ai une autre raison : … » en texte libre
//
//     reponse: 1e6,                           // la vraie valeur (ou un `v` de choix), ou une fonction (pari) => valeur
//     reveler: async (pari, { raison, restaure }) => { … },   // (facultatif) le livre MONTRE le résultat ;
//                                             // peut renvoyer la réponse (si elle sort d'une simulation)
//     comparer: (pari, reponse, { raison, proche }) => 'html…', // (facultatif) remplace la comparaison par défaut
//     motResultat: 'Ce qui se passe',        // (facultatif) choix : comment annoncer la réponse dans la comparaison
//     tolerance: 2,                           // nombre : « proche » si l'écart est d'au plus ce facteur (défaut 2 ;
//                                             //   en 'lin' : différence maximale, défaut 10 % de l'étendue)
//     pret: () => true | 'message',           // (facultatif) avant le verrou : true, ou ce qu'il manque (« lance d'abord… »)
//     apres: (bilan) => { … },                // (facultatif) après la comparaison : { pari, raison, reponse, proche }
//     rejouer: 'Une autre manche',            // (facultatif) texte du bouton qui relance une manche (défaut « ↺ Refaire »)
//     memoire: true,                          // (défaut) en revenant sur la page, la dernière manche est remontrée
//     dansTexte: false,                       // (facultatif) mise en page étroite pour la page de gauche
//     compact: false,                         // (facultatif) une ligne de questionnaire : cartes + comparaison, sans étapes ;
//                                             //   sans « parce que », toucher une carte verrouille aussitôt (une seule réponse)
//   });
//   zone.append(h.el);                        // à mettre où l'on veut (page de gauche ou appli)
//
// Aussi :
//   h.parier(valeur, raison)    — répond et verrouille (pour les tests ou un geste de l'appli)
//   h.etat                      — 'question' | 'verrouille' | 'revele'
//   h.recommencer()             — nouvelle manche (le livre peut d'abord changer question/réponse via h.options)
//   livre.signaler('hypothese', bilan) et livre.signaler('hypothese-<id>', bilan) sont envoyés après la comparaison :
//   les <div data-quand="hypothese-<id>" class="cache"> du texte apparaissent (la réponse écrite, à lire après).
//
// Dans le texte d'une page, le plus simple :
//   texte: `<p>…</p><div data-hypothese="cheveu"></div>`,
//   entree(app, livre) { placerHypothese(livre, { id: 'cheveu', … }); }
//
// Outils : ecartNombre(pari, vrai, options) écrit l'écart sans juger ; historique(livre) ; boutonHistorique(livre) ;
//   noterHypothese(livre, { id, question, pari, reponse, proche }) pour une démarche « tout proposer puis vérifier » maison.
// ---------------------------------------------------------------------------------------------------------

import { el, nombre, echapper } from './outils.js';

const CLE = 'hypotheses';

const INVARIABLES = new Set(['fois', 'mois', 'pas', 'nm', 'cm', 'mm', 'km', 'kg', 'g', 's', 'pm', 'gaz', 'prix', 'choix', 'cas', 'ms', 'N·s', 'intrus']);
/**
 * L'unité accordée au nombre : 1 ligne, 0,5 ligne, 2 lignes. `unite` est un mot au pluriel (« lignes », « fois sur 100 »)
 * ou une paire [singulier, pluriel] pour les cas irréguliers. Sous 2, le premier mot perd son « s » (sauf « fois », « cm »…).
 */
export function accorder(unite, v) {
  if (!unite) return '';
  if (Array.isArray(unite)) return Math.abs(v) < 2 ? unite[0] : unite[1];
  if (v === undefined || Math.abs(v) >= 2) return unite;
  return unite.replace(/^(\S+)/, (mot) => (INVARIABLES.has(mot) || !/[^s]s$/.test(mot) ? mot : mot.slice(0, -1)));
}

/** « 1 million » + « atomes » → « 1 million d'atomes » ; « 2 000 » + « atomes » → « 2 000 atomes » ; « 1 » + « lignes » → « 1 ligne » */
export function avecUnite(texte, unite, v) {
  if (!unite) return texte;
  if (Array.isArray(unite)) unite = unite[1];
  if (v !== undefined && !/(mille|millions?|milliards?)$/.test(texte)) unite = accorder(unite, v);
  if (/(mille|millions?|milliards?)$/.test(texte) && !/^mille$/.test(texte)) return `${texte} ${/^[aeiouyéèêh]/i.test(unite) ? 'd\'' : 'de '}${unite}`.replace("d' ", "d'");
  return `${texte} ${unite}`;
}
const minuscule = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
/** « parce que » devant une raison, avec l'élision : « parce qu'il y a… », « parce que les… » */
const parceQue = (t) => { const r = minuscule(t) || ''; return /^(?!oui\b)[aeiouyàâéèêëîïôûh]/i.test(r) ? ['parce qu\'', r] : ['parce que ', r]; };
const MAX_HISTORIQUE = 200;
const enCours = new Map(); // manche en cours (pari choisi mais pas encore vu), par livre + id : survit à un retour de page
const CLE_EN_COURS = 'hypotheses-en-cours'; // la même, gardée dans le livre : survit aussi à un rechargement ou à une sortie du livre
const lireEnCours = (livre) => { const t = livre.lire(CLE_EN_COURS, {}); return t && typeof t === 'object' ? t : {}; };
/** Garde (ou efface, sans `manche`) le pari verrouillé dont le résultat n'est pas encore sorti */
function garderEnCours(livre, id, manche) {
  const t = { ...lireEnCours(livre) };
  if (!manche && !(id in t)) return;
  if (manche) t[id] = manche; else delete t[id];
  livre.garder(CLE_EN_COURS, t);
}

/** L'historique des hypothèses du joueur dans ce livre (plus récente à la fin) */
export function historique(livre) { const h = livre.lire(CLE, []); return Array.isArray(h) ? h : []; }

/** Ajoute une entrée à « 📒 Tes hypothèses » pour une démarche faite sans le composant (ex. ranger dans l'ordre, relier
 * des paires) : { id, question, pari: 'texte', reponse: 'texte', proche: bool } */
export function noterHypothese(livre, entree) { noter(livre, { quand: Date.now(), page: livre.page, ...entree }); }

function noter(livre, entree) {
  const h = historique(livre).filter((x) => !(x.id === entree.id && x.quand === entree.quand));
  h.push(entree);
  livre.garder(CLE, h.slice(-MAX_HISTORIQUE));
}

const EXPOSANTS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** « 3,8 × 10⁻¹¹ », « 1,01 × 10²⁹ » : pour les nombres trop petits ou trop grands pour s'écrire avec des mots */
function puissanceDeDix(v) {
  let e = Math.floor(Math.log10(Math.abs(v)));
  let m = v / Math.pow(10, e);
  if (Math.abs(Number(m.toFixed(2))) >= 10) { m /= 10; e += 1; }
  return `${nombre(m, 2)} × 10${String(e).split('').map((c) => EXPOSANTS[c]).join('')}`;
}

/** Un nombre lisible par un enfant : 1 000, 1 million, 2,5 milliards ; 0,0025 ; 3,8 × 10⁻¹¹ (jamais « 0 » pour un nombre qui n'est pas zéro) */
export function joliNombre(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '?';
  const a = Math.abs(v);
  if (a >= 1e15 || (a > 0 && a < 1e-4)) return puissanceDeDix(v);
  if (a > 0 && a < 0.01) return Number(v).toLocaleString('fr-FR', { maximumSignificantDigits: 2 });
  const mots = [[1e12, 'mille milliards'], [1e9, 'milliard'], [1e6, 'million']];
  for (const [seuil, mot] of mots) {
    if (a >= seuil) {
      const x = v / seuil;
      if (seuil === 1e12) return `${nombre(x, 1)} ${mot}`;
      return `${nombre(x, x < 10 ? 1 : 0)} ${mot}${x >= 2 ? 's' : ''}`;
    }
  }
  return nombre(v, a < 10 ? 2 : a < 100 ? 1 : 0);
}

function facteurLisible(r) {
  if (r < 3) return nombre(r, 1);
  if (r < 20) return nombre(Math.round(r));
  const p = Math.pow(10, Math.floor(Math.log10(r)));
  return joliNombre(Math.round(r / p) * p);
}

/**
 * Compare un nombre parié à la vraie valeur, sans juger.
 * options : { echelle: 'log'|'lin', tolerance, unite, format }
 * renvoie { html, proche, rapport, difference }
 */
export function ecartNombre(pari, vrai, { echelle = 'log', tolerance, unite = '', format = joliNombre, formatEcart = format } = {}) {
  const u = (x) => (unite ? ` ${accorder(unite, x)}` : '');
  const dit = `Ton hypothèse : <b>${avecUnite(format(pari), unite, pari)}</b>. Le résultat : <b>${avecUnite(format(vrai), unite, vrai)}</b>.`;
  if (echelle === 'lin' || vrai === 0 || pari === 0 || Math.sign(pari) !== Math.sign(vrai)) {
    const d = pari - vrai;
    const tol = tolerance ?? Math.max(Math.abs(vrai) * 0.1, 1e-9);
    const pile = d === 0 || format(pari) === format(vrai); // même nombre à l'écran : c'est pile
    const proche = pile || Math.abs(d) <= tol;
    const mot = pile ? 'Pile la bonne valeur !'
      : proche ? `Tu étais proche : seulement ${formatEcart(Math.abs(d))}${u(Math.abs(d))} d'écart.`
        : `Il y a ${formatEcart(Math.abs(d))}${u(Math.abs(d))} d'écart : le résultat est ${d < 0 ? 'plus grand' : 'plus petit'} que ce que tu pensais.`;
    return { html: `${dit} ${mot}`, proche, difference: d, rapport: vrai ? pari / vrai : null };
  }
  const r = pari / vrai;
  const f = r >= 1 ? r : 1 / r;
  const tol = tolerance ?? 2;
  const proche = f <= tol;
  let mot;
  if (f <= 1.1 && format(pari) === format(vrai)) mot = 'Pile la bonne valeur !'; // même nombre à l'écran : c'est pile
  else if (f <= 1.1) mot = 'Presque pile !';
  else if (f <= 1.5) mot = 'Tu étais très proche.';
  else if (f <= tol) mot = 'Tu étais proche : moins de ' + nombre(tol) + ' fois d\'écart.';
  else mot = `Le résultat est <b>${facteurLisible(f)} fois ${r < 1 ? 'plus grand' : 'plus petit'}</b> que ce que tu pensais.`;
  if (!proche && f >= 10) mot += ` Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a ${Math.round(Math.log10(f))} de ${r < 1 ? 'plus' : 'moins'}.`;
  return { html: `${dit} ${mot}`, proche, rapport: r, difference: pari - vrai };
}

/** Comparaison par défaut pour des choix */
function ecartChoix(pari, vrai, choix, mot = 'Ce qui se passe') {
  const t = (v) => { const c = choix.find((x) => x.v === v); return c ? c.t : String(v); };
  if (pari === vrai) return { html: `Ton hypothèse : <b>${echapper(t(pari))}</b>. C'est bien ce qui se passe !`, proche: true };
  return { html: `Ton hypothèse : <b>${echapper(t(pari))}</b>. ${mot} : <b>${echapper(t(vrai))}</b>. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau.`, proche: false };
}

function texteRaison(o, raison) {
  if (!raison) return '';
  if (raison.libre) return raison.libre;
  const r = (o.pourquoi || []).find((x) => x.v === raison.v);
  return r ? r.t : '';
}

/** La phrase sur la raison choisie : son retour, ou la règle qui aidait */
function phraseRaison(o, raison) {
  const liste = o.pourquoi || [];
  if (!liste.length) return '';
  const choisie = raison && !raison.libre ? liste.find((x) => x.v === raison.v) : null;
  const juste = liste.find((x) => x.juste);
  if (choisie && choisie.retour) return choisie.retour;
  if (choisie && choisie.juste) return `Ta raison était la bonne règle : « ${echapper(choisie.t)} ».`;
  if (juste) return `La règle qui aide ici : « ${echapper(juste.t)} ».${raison && raison.libre ? ` (Ta raison : « ${echapper(raison.libre)} ».)` : ''}`;
  return '';
}

/** Valeur du curseur (0…1000) → nombre, et l'inverse */
function versValeur(n, t) {
  const { min, max, echelle } = n;
  if (echelle === 'log') return Math.pow(10, Math.log10(min) + (Math.log10(max) - Math.log10(min)) * t / 1000);
  return min + (max - min) * t / 1000;
}
function versCurseur(n, v) {
  const { min, max, echelle } = n;
  if (echelle === 'log') return Math.round(1000 * (Math.log10(v) - Math.log10(min)) / (Math.log10(max) - Math.log10(min)));
  return Math.round(1000 * (v - min) / (max - min));
}
/** Arrondit à quelque chose de lisible : un pas en linéaire, 2 chiffres significatifs en log */
function arrondir(n, v) {
  v = Math.min(n.max, Math.max(n.min, v));
  if (n.echelle === 'log') {
    const p = Math.pow(10, Math.floor(Math.log10(v)) - 1);
    return Math.round(v / p) * p;
  }
  const pas = n.pas || 1;
  return Math.round(v / pas) * pas;
}
/** Le nombre dans le champ « ou écris-le » : 4 décimales, et tous ses chiffres s'il est minuscule (jamais « 0 » pour 0,000000001) */
const pourChamp = (v) => (v !== 0 && Math.abs(v) < 0.001 ? Number(v).toLocaleString('fr-FR', { maximumSignificantDigits: 3, maximumFractionDigits: 20 }) : nombre(v, 4));
/** « 1 000 000 », « 1 million », « 2,5 » → nombre */
function lireNombre(t) {
  const s = String(t).toLowerCase().replace(/\s| | /g, '').replace(',', '.');
  const m = /^(-?\d*\.?\d+)(mille|millions?|milliards?)?$/.exec(s);
  if (!m) return NaN;
  const mult = { mille: 1e3, million: 1e6, millions: 1e6, milliard: 1e9, milliards: 1e9 }[m[2]] || 1;
  return Number(m[1]) * mult;
}

/** Construit le composant « Mon hypothèse ». Voir l'en-tête du fichier. */
export function hypothese(options) {
  const o = { memoire: true, ...options };
  if (!o.livre || !o.id) throw new Error('hypothese : livre et id sont obligatoires');
  const livre = o.livre;
  const cle = `${livre.cle}|${o.id}`;
  const racine = el('section', { class: `hypothese${o.dansTexte ? ' hyp-etroite' : ''}${o.compact ? ' hyp-compacte' : ''}`, 'data-hypothese-id': o.id, 'aria-label': 'Mon hypothèse' });
  const h = { el: racine, options: o, etat: 'question' };
  let choisi = null; // valeur choisie (pas encore verrouillée)
  let raison = null; // { v } ou { libre }

  const fmt = (v) => (o.nombre && o.nombre.format ? o.nombre.format(v) : joliNombre(v));

  const texteChoix = (v) => { const c = (o.choix || []).find((x) => x.v === v); return c ? `${c.icone ? `${c.icone} ` : ''}${c.t}` : String(v); };
  const ecrire = (v) => (o.nombre ? avecUnite(fmt(v), o.nombre.unite, v) : texteChoix(v));

  function etape(n, titre, ...contenu) {
    return el('div', { class: `hyp-etape hyp-etape-${n}` }, el('div', { class: 'hyp-num', 'aria-hidden': 'true' }, String(n)),
      el('div', { class: 'hyp-corps' }, el('div', { class: 'hyp-titre' }, titre), ...contenu));
  }

  function blocRappel() {
    if (!o.rappel) return null;
    const contenu = Array.isArray(o.rappel)
      ? el('ul', { class: 'hyp-rappel' }, ...o.rappel.map((t) => el('li', { html: t })))
      : el('div', { class: 'hyp-rappel', html: o.rappel });
    return etape(1, '📚 Ce qu\'on sait', contenu);
  }

  // ---------- 2. l'hypothèse ----------
  function saisieNombre(verrou) {
    const n = { echelle: 'lin', ...o.nombre };
    if (choisi === null) choisi = arrondir(n, n.depart ?? (n.echelle === 'log' ? Math.sqrt(n.min * n.max) : (n.min + n.max) / 2));
    const affiche = el('output', { class: 'hyp-valeur', 'aria-live': 'polite' }, ecrire(choisi));
    const champ = el('input', { class: 'hyp-champ', type: 'text', inputmode: 'decimal', 'aria-label': 'Écris ton nombre', value: pourChamp(choisi), disabled: verrou });
    const curseur = el('input', { class: 'hyp-curseur', type: 'range', min: 0, max: 1000, step: 1, value: versCurseur(n, choisi), 'aria-label': o.question, disabled: verrou });
    const poser = (v, depuis) => {
      if (!Number.isFinite(v)) { champ.value = pourChamp(choisi); return; } // pas un nombre : le champ redit l'hypothèse
      // un nombre ÉCRIT est gardé tel quel sur l'échelle des ordres de grandeur (273 reste 273) ; le curseur, lui, arrondit
      choisi = depuis === 'champ' && n.echelle === 'log' ? Math.min(n.max, Math.max(n.min, v)) : arrondir(n, v);
      affiche.textContent = ecrire(choisi);
      if (depuis !== 'curseur') curseur.value = versCurseur(n, choisi);
      champ.value = pourChamp(choisi);
      majBouton();
    };
    curseur.addEventListener('input', () => poser(versValeur(n, Number(curseur.value)), 'curseur'));
    champ.addEventListener('change', () => poser(lireNombre(champ.value), 'champ'));
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') poser(lireNombre(champ.value), 'champ'); });
    const fois = n.echelle === 'log';
    const pas = n.pas || 1;
    const moins = el('button', { type: 'button', class: 'hyp-pm', disabled: verrou, 'aria-label': fois ? 'Diviser par 10' : 'Moins', onclick: () => poser(fois ? choisi / 10 : choisi - pas) }, fois ? '÷10' : '−');
    const plus = el('button', { type: 'button', class: 'hyp-pm', disabled: verrou, 'aria-label': fois ? 'Multiplier par 10' : 'Plus', onclick: () => poser(fois ? choisi * 10 : choisi + pas) }, fois ? '×10' : '+');
    const reperes = n.reperes ? el('div', { class: 'hyp-reperes' }, ...n.reperes.map((r) => el('button', { type: 'button', class: 'petit', disabled: verrou, onclick: () => poser(r.v) }, r.t))) : null;
    return el('div', { class: 'hyp-nombre' }, affiche, el('div', { class: 'hyp-reglage' }, moins, curseur, plus), el('div', { class: 'hyp-ligne-champ' }, el('label', {}, 'ou écris-le : ', champ)), reperes);
  }

  function saisieChoix(verrou) {
    const cartes = o.choix.map((c) => el('button', {
      type: 'button', class: `hyp-carte${choisi === c.v ? ' choisie' : ''}${h.bilan && h.bilan.reponse === c.v ? ' juste' : ''}`, 'data-v': c.v, 'aria-pressed': String(choisi === c.v), disabled: verrou && choisi !== c.v,
      onclick: verrou ? null : () => { choisi = c.v; for (const b of cartes) { const oui = b === cartes[o.choix.indexOf(c)]; b.classList.toggle('choisie', oui); b.setAttribute('aria-pressed', String(oui)); } majBouton(); },
    }, c.icone ? el('span', { class: 'hyp-icone', 'aria-hidden': 'true' }, c.icone) : null, el('span', { html: c.t })));
    return el('div', { class: 'hyp-cartes' }, ...cartes);
  }

  function saisieRaison(verrou) {
    if (!o.pourquoi && !o.pourquoiLibre) return null;
    if (verrou) return null; // une fois verrouillée, la raison choisie est rappelée dans la ligne « 🔒 »
    const puces = (o.pourquoi || []).map((r) => el('button', {
      type: 'button', class: `hyp-raison${raison && raison.v === r.v ? ' choisie' : ''}`, 'aria-pressed': String(!!(raison && raison.v === r.v)), disabled: verrou,
      onclick: () => { raison = raison && raison.v === r.v ? null : { v: r.v }; dessiner(); },
    }, r.t));
    const libre = o.pourquoiLibre ? el('input', {
      class: 'hyp-libre', type: 'text', maxlength: 140, placeholder: 'ou ma raison à moi…', disabled: verrou, value: raison && raison.libre ? raison.libre : '',
      onchange: (e) => { const t = e.target.value.trim(); raison = t ? { libre: t } : null; for (const b of puces) { b.classList.remove('choisie'); b.setAttribute('aria-pressed', 'false'); } },
    }) : null;
    return el('div', { class: 'hyp-pourquoi' }, el('div', { class: 'hyp-sous' }, '🧠 Parce que… ', el('small', {}, '(facultatif)')), el('div', { class: 'hyp-raisons' }, ...puces, libre));
  }

  let bouton = null;
  function majBouton() { if (bouton) bouton.disabled = choisi === null; }

  // ---------- 3 et 4 : résultat et comparaison ----------
  async function verrouiller(restaure = null) {
    if (h.etat !== 'question') return;
    if (choisi === null) return;
    if (o.pret && !restaure) { const m = o.pret(); if (m !== true) { livre.dire(m, 'attention'); return; } }
    h.etat = 'verrouille';
    enCours.set(cle, { choisi, raison });
    if (!restaure) garderEnCours(livre, o.id, { choisi, raison, question: o.question });
    dessiner();
    let reponse;
    try {
      const r = o.reveler ? await o.reveler(choisi, { raison, restaure: !!restaure }) : undefined;
      reponse = restaure ? restaure.reponse : (typeof o.reponse === 'function' ? o.reponse(choisi, r) : (o.reponse !== undefined ? o.reponse : r));
    } catch (e) { console.error(e); }
    let bilan;
    if (o.nombre) {
      const n = { echelle: 'lin', ...o.nombre };
      const e = ecartNombre(choisi, reponse, { echelle: n.echelle, tolerance: o.tolerance, unite: n.unite, format: fmt, formatEcart: n.formatEcart || (n.format ? joliNombre : fmt) });
      bilan = { pari: choisi, raison, reponse, proche: e.proche, html: e.html };
    } else {
      const e = ecartChoix(choisi, reponse, o.choix, o.motResultat);
      bilan = { pari: choisi, raison, reponse, proche: e.proche, html: e.html };
    }
    if (o.expliquer) bilan.html += ` ${o.expliquer(reponse)}`;
    if (o.comparer) {
      const t = o.comparer(choisi, reponse, { raison, proche: bilan.proche, defaut: bilan.html });
      if (t) bilan.html = t;
    }
    const pr = phraseRaison(o, raison);
    bilan.htmlRaison = pr;
    h.etat = 'revele';
    h.bilan = bilan;
    enCours.delete(cle);
    garderEnCours(livre, o.id, null);
    if (!restaure) noter(livre, { id: o.id, question: o.question, pari: ecrire(choisi), raison: texteRaison(o, raison), reponse: ecrire(reponse), proche: bilan.proche, quand: Date.now(), page: livre.page, v: choisi, r: raison, vrai: reponse });
    dessiner();
    livre.signaler('hypothese', { id: o.id, ...bilan });
    livre.signaler(`hypothese-${o.id}`, bilan);
    if (o.apres) o.apres(bilan, { restaure: !!restaure });
  }

  // Version compacte (une ligne d'un questionnaire) : les cartes, la comparaison dessous, sans étapes numérotées.
  // Sans « parce que », toucher une carte verrouille tout de suite (une seule réponse).
  function dessinerCompact() {
    const verrou = h.etat !== 'question';
    const direct = !o.pourquoi && !o.pourquoiLibre && !o.nombre;
    const saisie = o.nombre ? saisieNombre(verrou) : saisieChoix(verrou);
    if (direct && !verrou) for (const b of saisie.querySelectorAll('.hyp-carte')) b.addEventListener('click', () => verrouiller());
    bouton = !direct && h.etat === 'question' ? el('button', { type: 'button', class: 'principal hyp-verrou', disabled: choisi === null, onclick: () => verrouiller() }, '🔒 Je verrouille') : null;
    racine.replaceChildren(...[
      o.rappel ? el('div', { class: 'hyp-rappel', html: Array.isArray(o.rappel) ? o.rappel.join(' ') : o.rappel }) : null,
      o.question ? el('div', { class: 'hyp-question', html: o.question }) : null,
      saisie, saisieRaison(verrou), bouton,
      h.etat === 'verrouille' ? el('div', { class: 'hyp-attente' }, '🔒 On regarde…') : null,
      h.bilan && h.etat !== 'verrouille' ? el('div', { class: `hyp-comparaison${h.bilan.proche ? ' proche' : ''}${h.etat === 'montre' ? ' montree' : ''}`, html: h.bilan.html }) : null,
      h.etat === 'revele' && h.bilan.htmlRaison ? el('div', { class: 'hyp-regle', html: `💡 ${h.bilan.htmlRaison}` }) : null,
      h.etat === 'revele' && o.rejouer ? el('button', { type: 'button', class: 'petit hyp-refaire', onclick: () => h.recommencer() }, o.rejouer) : null].filter(Boolean));
    // « 📒 Tes hypothèses » : un seul bouton pour toutes les petites boîtes de la page, sous la dernière qui a répondu
    if (h.etat === 'revele') {
      for (const b of document.querySelectorAll('.hyp-compacte .hyp-historique-bouton')) b.remove();
      racine.append(boutonHistorique(livre));
    }
  }

  function dessiner() {
    if (o.compact) return dessinerCompact();
    const verrou = h.etat !== 'question';
    const saisie = o.nombre ? saisieNombre(verrou) : saisieChoix(verrou);
    bouton = h.etat === 'question'
      ? el('button', { type: 'button', class: 'principal hyp-verrou', disabled: choisi === null, onclick: () => verrouiller() }, '🔒 Je verrouille mon hypothèse')
      : null;
    const verrouillee = verrou && choisi !== null ? el('div', { class: 'hyp-verrouillee' }, '🔒 Hypothèse verrouillée : ', el('b', {}, ecrire(choisi)), raison ? el('span', {}, ` — ${parceQue(texteRaison(o, raison))[0]}`, el('i', {}, parceQue(texteRaison(o, raison))[1])) : null) : null;
    const etape2 = etape(o.rappel ? 2 : 1, '🤔 Mon hypothèse', el('div', { class: 'hyp-question', html: o.question }), saisie, saisieRaison(verrou), bouton, verrouillee);
    const k = o.rappel ? 3 : 2;
    const etape3 = h.etat === 'question' ? null
      : h.etat === 'verrouille' ? etape(k, '👀 Le résultat', el('div', { class: 'hyp-attente' }, 'On regarde…'))
        : etape(k, h.etat === 'montre' ? '👀 La réponse' : '👀 Le résultat et ⚖️ la comparaison',
          el('div', { class: `hyp-comparaison${h.bilan.proche ? ' proche' : ''}`, html: h.bilan.html }),
          h.bilan.htmlRaison ? el('div', { class: 'hyp-regle', html: `💡 ${h.bilan.htmlRaison}` }) : null,
          el('div', { class: 'rangee hyp-bas' },
            o.rejouer !== false ? el('button', { type: 'button', class: 'petit hyp-refaire', onclick: () => h.recommencer() }, o.rejouer || '↺ Refaire') : null,
            boutonHistorique(livre)));
    racine.replaceChildren(...[el('div', { class: 'hyp-entete' }, '🔬 Mon hypothèse'), blocRappel(), etape2, etape3].filter(Boolean));
  }

  /** « Montre-moi la réponse » sans hypothèse : la réponse et son explication, rien n'est noté */
  h.montrer = () => {
    if (h.etat !== 'question') return;
    const reponse = typeof o.reponse === 'function' ? o.reponse(null) : o.reponse;
    choisi = null;
    h.etat = 'montre';
    h.bilan = { pari: null, reponse, proche: false, montre: true, html: `👀 La réponse : <b>${echapper(ecrire(reponse))}</b>.${o.expliquer ? ` ${o.expliquer(reponse)}` : ''}`, htmlRaison: '' };
    dessiner();
    livre.signaler(`hypothese-${o.id}`, h.bilan); // la réponse écrite (data-quand) apparaît aussi
  };
  h.parier = (v, r = null) => { if (h.etat !== 'question') return Promise.resolve(false); choisi = v; raison = r; return verrouiller().then(() => true); };
  h.recommencer = () => { h.etat = 'question'; choisi = null; raison = null; h.bilan = null; enCours.delete(cle); garderEnCours(livre, o.id, null); if (o.recommencer) o.recommencer(); dessiner(); };

  // Revenir sur la page : une manche en cours reste verrouillée (même après un rechargement ou une sortie du livre :
  // elle est relue dans le livre, si la question est restée la même) ; une manche finie est remontrée (memoire)
  const gardee = lireEnCours(livre)[o.id];
  const attente = enCours.get(cle) || (gardee && gardee.question === o.question ? gardee : null);
  const dernier = historique(livre).filter((x) => x.id === o.id).pop();
  if (attente) { choisi = attente.choisi; raison = attente.raison; dessiner(); verrouiller(); }
  else if (o.memoire && dernier && 'v' in dernier) { choisi = dernier.v; raison = dernier.r || null; dessiner(); verrouiller({ reponse: dernier.vrai }); }
  else dessiner();
  return h;
}

/** Place le composant dans <div data-hypothese="id"> du texte de la page (à appeler dans entree) */
export function placerHypothese(livre, options) {
  const place = livre.zoneTexte && livre.zoneTexte.querySelector(`[data-hypothese="${options.id}"]`);
  const h = hypothese({ dansTexte: true, ...options, livre });
  if (place) place.replaceChildren(h.el);
  // livre.majTexte() redessine le texte : livre.js remet ces boîtes à leur place (même page, même id)
  if (!livre.hypothesesPlacees || livre.hypothesesPlacees.page !== livre.page) livre.hypothesesPlacees = { page: livre.page, boites: new Map() };
  livre.hypothesesPlacees.boites.set(options.id, h.el);
  return h;
}

/** Bouton « 📒 Tes hypothèses » : la liste de toutes les hypothèses du joueur dans ce livre */
export function boutonHistorique(livre) {
  return el('button', { type: 'button', class: 'petit hyp-historique-bouton', onclick: (e) => montrerHistorique(livre, e.currentTarget) }, '📒 Tes hypothèses');
}

function montrerHistorique(livre, bouton) {
  const vieux = document.querySelector('.hyp-historique');
  if (vieux) { vieux.remove(); return; }
  const h = historique(livre).slice().reverse();
  const proches = h.filter((x) => x.proche).length;
  const liste = h.length
    ? el('ol', {}, ...h.map((x) => el('li', { class: x.proche ? 'proche' : '' },
      x.question ? el('div', { class: 'hyp-h-q', html: x.question }) : null,
      el('div', {}, '🤔 ', el('b', {}, x.pari), x.raison ? el('i', {}, ` (${parceQue(x.raison).join('')})`) : null, ' → 👀 ', el('b', {}, x.reponse), x.proche ? ' ✔️' : ' 💡'))))
    : el('p', {}, 'Pas encore d\'hypothèse dans ce livre.');
  const boite = el('div', { class: 'hyp-historique', role: 'dialog', 'aria-label': 'Tes hypothèses' },
    el('div', { class: 'hyp-h-tete' }, el('b', {}, '📒 Tes hypothèses'), el('button', { type: 'button', class: 'petit', onclick: () => boite.remove() }, '✖ Fermer')),
    h.length ? el('p', { class: 'hyp-h-bilan' }, `${h.length} hypothèse${h.length > 1 ? 's' : ''}, dont ${proches} proche${proches > 1 ? 's' : ''} du résultat. ✔️ = proche, 💡 = une surprise (on y apprend le plus).`) : null,
    liste);
  (bouton.closest('.hypothese') || bouton.parentElement).append(boite);
}
