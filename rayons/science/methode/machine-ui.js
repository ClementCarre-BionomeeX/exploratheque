// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli des machines mystères : la machine, les essais, les paris, la liste des idées, le juge.
// - monterPanneau : le panneau de jeu, partagé par « La machine mystère » et « L'atelier des machines mystères »
//   (mondes : nombres, formes du livre ; et ceux de l'atelier : tuiles, mots, cartes, dés) ;
// - monterMachine : l'appli du livre « La machine mystère » (ses 5 machines + le panneau).
import { el, echapper } from '../../../commun/outils.js';
import { NIVEAUX, REGLES, FORMES, COULEURS, niveau, repondre, valable, ideesVivantes, eliminees, bilan, contreExemple, ecrireNombres, reglesDe } from './machines.js';
import { MONDES, T_FORMES, T_COULEURS, T_TAILLES, T_NOMBRES, tuile, CARTES_IDS } from './briques.js';
import { carteParId } from '../../cartes/jeu.js';

const NOM_FORME = { rond: 'rond', carre: 'carré', triangle: 'triangle' };
const NOM_COULEUR = { rouge: 'rouge', bleu: 'bleu', jaune: 'jaune' };
const TEINTE = { rouge: '#d2463b', bleu: '#2f6db5', jaune: '#e6b400' };

/** Le dessin d'une forme dans un carré de côté s (SVG, sans la balise svg) */
function formeSVG(f, x, y, s) {
  const m = s / 2;
  return f === 'rond' ? `<circle cx="${x + m}" cy="${y + m}" r="${m - 2}"/>`
    : f === 'carre' ? `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="2"/>`
      : `<polygon points="${x + m},${y + 2} ${x + s - 2},${y + s - 3} ${x + 2},${y + s - 3}"/>`;
}

/** Dessin d'une pièce du livre (une forme, une couleur) */
export function dessinPiece(p, taille = 34) {
  const [f, c] = p.split('-');
  return `<svg class="mt-piece" viewBox="0 0 ${taille} ${taille}" width="${taille}" height="${taille}" role="img" aria-label="${NOM_FORME[f]} ${NOM_COULEUR[c]}"><g fill="${TEINTE[c]}" stroke="#2b2620" stroke-width="1.5">${formeSVG(f, 0, 0, taille)}</g></svg>`;
}
export const nomPiece = (p) => { const [f, c] = p.split('-'); return `${NOM_FORME[f]} ${NOM_COULEUR[c]}`; };

/** Dessin d'une tuile de l'atelier : 1 à 3 formes sur une tuile grande ou petite */
export const nomTuile = (id) => { const x = tuile(id); return `tuile ${x.taille === 'grand' ? 'grande' : 'petite'}, ${x.n} ${NOM_FORME[x.forme]}${x.n > 1 ? 's' : ''} ${NOM_COULEUR[x.couleur]}${x.n > 1 ? 's' : ''}`; };
export function dessinTuile(id, h = 40) {
  const x = tuile(id);
  const k = x.taille === 'grand' ? 1 : 0.68;
  // la tuile s'allonge avec le nombre de dessins : 3 dessins restent aussi gros qu'un seul (retour du 11/12)
  const H = Math.round(h * k), W = Math.round(h * k * (0.75 + 0.62 * x.n)), s = Math.min(H - 6, (W - 6) / x.n);
  const y = (H - s) / 2;
  const x0 = (W - x.n * s) / 2;
  const formes = Array.from({ length: x.n }, (_, i) => formeSVG(x.forme, x0 + i * s, y, s)).join('');
  return `<svg class="mt-tuile" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${nomTuile(id)}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="5" fill="#fffaf0" stroke="#8a7a62" stroke-width="1.5"/><g fill="${TEINTE[x.couleur]}" stroke="#2b2620" stroke-width="1.2">${formes}</g></svg>`;
}
/** Dessin d'un dé */
const POINTS_DE = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
export function dessinDe(v, s = 34) {
  const p = POINTS_DE[v].map(([i, j]) => `<circle cx="${s * (0.25 + 0.25 * i)}" cy="${s * (0.25 + 0.25 * j)}" r="${s * 0.09}"/>`).join('');
  return `<svg class="mt-de" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" role="img" aria-label="dé ${v}"><rect x="1" y="1" width="${s - 2}" height="${s - 2}" rx="${s * 0.18}" fill="#fff" stroke="#2b2620" stroke-width="1.5"/><g fill="#2b2620">${p}</g></svg>`;
}
/** Dessin d'une carte à jouer (même allure que le rayon cartes) */
export function dessinCarte(id, grande = false) {
  const c = carteParId.get(id);
  return `<span class="carte-mini mt-carte ${c.rouge ? 'rouge' : 'noire'}${grande ? ' grande' : ''}" title="${c.nom}" role="img" aria-label="${c.nom}"><b>${c.court}</b><i>${c.famille.sym}</i></span>`;
}

/** Un essai en HTML (nombres, pièces, tuiles, cartes, dés ou mot) */
export function ecrire(niv, t) {
  const g = niv.monde || niv.genre;
  if (g === 'formes') return `<span class="mt-trio">${t.map((p) => dessinPiece(p, 22)).join('')}</span>`;
  if (g === 'tuiles') return `<span class="mt-trio">${t.map((p) => dessinTuile(p, 38)).join('')}</span>`;
  if (g === 'cartes') return `<span class="mt-trio">${t.map((p) => dessinCarte(p)).join('')}</span>`;
  if (g === 'des') return `<span class="mt-trio">${t.map((v) => dessinDe(v, 24)).join('')}</span>`;
  if (g === 'mots') return `<b class="mt-mot">« ${echapper(t)} »</b>`;
  return `<b class="mt-nb">${ecrireNombres(t)}</b>`;
}
export const ouiNon = (v) => (v ? '<b class="mt-oui">OUI</b>' : '<b class="mt-non">NON</b>');
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// =====================================================================
// Les entrées : trois nombres, trois pièces, trois tuiles, trois cartes, trois dés ou un mot
// =====================================================================
const ETIQUETTE_ENTREE = {
  nombres: 'Ton essai : trois nombres de ton choix (nombres entiers)',
  formes: 'Ton essai : trois pièces (touche « forme » et « couleur » pour les changer)',
  tuiles: 'Ton essai : trois tuiles (touche les boutons sous chaque tuile pour la changer)',
  cartes: 'Ton essai : trois cartes différentes (◀ ▶ change la valeur, « famille » la famille)',
  des: 'Ton essai : trois dés (touche un dé, ou − et +, pour changer sa face)',
  mots: 'Ton essai : un mot (des lettres seulement)',
};
const MESSAGE_INVALIDE = {
  nombres: 'Écris trois nombres entiers (entre −999 et 999) dans les trois cases.',
  cartes: 'Il faut trois cartes différentes : un paquet n\'a qu\'un seul exemplaire de chaque carte.',
  mots: 'Écris un mot de 1 à 12 lettres, sans espace, sans chiffre ni signe.',
};
const tourne = (liste, x, pas = 1) => liste[(liste.indexOf(x) + pas + liste.length) % liste.length];

/** Construit l'entrée d'un monde dans « zone » ; renvoie { lire(), poser(t) } */
export function monterEntree(zone, genre, depart, auValider = () => {}) {
  if (genre === 'nombres') {
    const champs = [0, 1, 2].map((i) => el('input', { type: 'number', inputmode: 'numeric', step: 1, min: -999, max: 999, value: '', class: 'mt-champ', 'aria-label': `nombre ${i + 1}` }));
    champs.forEach((c, i) => c.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (champs[i + 1]) champs[i + 1].focus(); else auValider(); } }));
    zone.replaceChildren(...champs.flatMap((c, i) => (i ? [el('span', { class: 'mt-tiret' }, '–'), c] : [c])));
    return { lire: () => champs.map((c) => (c.value.trim() === '' ? NaN : Number(c.value))), poser: (t) => t.forEach((x, i) => { champs[i].value = String(x); }) };
  }
  if (genre === 'mots') {
    const champ = el('input', { type: 'text', class: 'mt-champ-mot', maxlength: 12, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'ton mot', placeholder: 'un mot' });
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); auValider(); } });
    zone.replaceChildren(champ);
    return { lire: () => champ.value.trim().toLowerCase(), poser: (m) => { champ.value = m; } };
  }
  // les mondes à trois objets qu'on fait tourner avec des boutons
  const valeurs = [...depart];
  const vues = [];
  const DEF = {
    formes: { dessin: (p) => dessinPiece(p, 44), boutons: [['forme ⟳', (p) => { const [f, c] = p.split('-'); return `${tourne(FORMES, f)}-${c}`; }], ['couleur ⟳', (p) => { const [f, c] = p.split('-'); return `${f}-${tourne(COULEURS, c)}`; }]] },
    tuiles: { dessin: (p) => dessinTuile(p, 44), boutons: [
      ['forme ⟳', (p) => { const x = tuile(p); return `${tourne(T_FORMES, x.forme)}-${x.couleur}-${x.taille}-${x.n}`; }],
      ['couleur ⟳', (p) => { const x = tuile(p); return `${x.forme}-${tourne(T_COULEURS, x.couleur)}-${x.taille}-${x.n}`; }],
      ['taille ⟳', (p) => { const x = tuile(p); return `${x.forme}-${x.couleur}-${tourne(T_TAILLES, x.taille)}-${x.n}`; }],
      ['dessins ⟳', (p) => { const x = tuile(p); return `${x.forme}-${x.couleur}-${x.taille}-${tourne(T_NOMBRES, x.n)}`; }]] },
    cartes: { dessin: (p) => dessinCarte(p, true), boutons: [
      ['◀', (p) => { const i = CARTES_IDS.indexOf(p); return CARTES_IDS[Math.floor(i / 13) * 13 + (i % 13 + 12) % 13]; }, 'valeur plus petite'],
      ['▶', (p) => { const i = CARTES_IDS.indexOf(p); return CARTES_IDS[Math.floor(i / 13) * 13 + (i % 13 + 1) % 13]; }, 'valeur plus grande'],
      ['famille ⟳', (p) => CARTES_IDS[(CARTES_IDS.indexOf(p) + 13) % 52]]] },
    des: { dessin: (v) => dessinDe(v, 44), toucher: (v) => (v % 6) + 1, boutons: [['−', (v) => ((v + 4) % 6) + 1, 'une face de moins'], ['+', (v) => (v % 6) + 1, 'une face de plus']] },
  }[genre];
  const nomObjet = { formes: 'pièce', tuiles: 'tuile', cartes: 'carte', des: 'dé' }[genre];
  zone.replaceChildren(...valeurs.map((_, i) => {
    const vue = el('div', { class: 'mt-case-piece', html: DEF.dessin(valeurs[i]) });
    vues.push(vue);
    const changer = (f) => { valeurs[i] = f(valeurs[i]); vue.innerHTML = DEF.dessin(valeurs[i]); };
    if (DEF.toucher) { vue.classList.add('touchable'); vue.addEventListener('click', () => changer(DEF.toucher)); }
    return el('div', { class: `mt-slot mt-slot-${genre}` }, el('span', { class: 'etiquette' }, `${nomObjet} ${i + 1}`), vue,
      el('div', { class: 'mt-slot-boutons' }, ...DEF.boutons.map(([txt, f, aide]) => el('button', { class: 'petit', onclick: () => changer(f), 'aria-label': `${aide || `changer : ${txt.replace(' ⟳', '')}`} (${nomObjet} ${i + 1})` }, txt))));
  }));
  return {
    lire: () => [...valeurs],
    poser: (t) => t.forEach((x, i) => { valeurs[i] = x; vues[i].innerHTML = DEF.dessin(x); }),
  };
}

// =====================================================================
// Le panneau de jeu
// =====================================================================
/**
 * options :
 *   avant      : éléments placés au-dessus de la machine (choix de machine…)
 *   apres      : éléments placés tout en bas
 *   briques    : fonction (app, zone, verifier) qui monte un éditeur de règle en briques (atelier) ; verifier({f, texte})
 *   abandon    : true pour un bouton « 🏳 J'abandonne » (montre la règle et tous les tests)
 *   sansListe  : true si la machine n'a pas de liste d'idées (machine fabriquée)
 *   quandTrouve(niv, r, bilan) : la bonne règle vient d'être annoncée
 *   quandTest(test, bilan)
 */
export function monterPanneau(racine, livre, options = {}) {
  const app = { niv: null, tests: [], voirIdees: false, fini: false };
  const titre = el('div', { class: 'titre-appli' });
  const sousTitre = el('div', { class: 'mt-sous-titre' });
  const ecran = el('div', { class: 'mt-ecran', 'aria-live': 'polite' });
  const exemple = el('div', { class: 'mt-exemple' });
  const etiquetteEntree = el('div', { class: 'etiquette' });
  const entree = el('div', { class: 'mt-entree' });
  const btnOui = el('button', { class: 'vert mt-tester', onclick: () => app.tester(true) }, 'Tester — je parie OUI ✔');
  const btnNon = el('button', { class: 'principal mt-tester', onclick: () => app.tester(false) }, 'Tester — je parie NON ✘');
  const compteurs = el('div', { class: 'mt-compteurs' });
  const historique = el('ol', { class: 'mt-historique', reversed: true });
  const idees = el('div', { class: 'carte-appli mt-idees cache' });
  const aides = el('div', { class: 'mt-aides' });
  const choixRegle = el('div', { class: 'mt-choix' });
  const verdict = el('div', { class: 'mt-verdict', 'aria-live': 'polite' });
  const btnRegle = el('button', { class: 'mt-btn-regle', onclick: () => app.ouvrirChoix() }, '💡 Je connais la règle !');
  const btnBriques = options.briques ? el('button', { class: 'mt-btn-briques', onclick: () => app.ouvrirBriques() }, '🧩 Je l\'écris avec les blocs') : null;
  const btnVoirIdees = el('button', { class: 'petit', onclick: () => app.montrerIdees(!app.voirIdees) }, '');
  const btnRecommencer = el('button', { class: 'petit', onclick: () => app.charger(app.niv) }, '↺ Recommencer cette machine');
  const btnAbandon = options.abandon ? el('button', { class: 'petit mt-abandon', onclick: () => app.abandonner() }, '🏳 J\'abandonne') : null;

  racine.append(
    ...(options.avant || []),
    el('div', { class: 'carte-appli mt-machine' }, titre, sousTitre, exemple, ecran),
    el('div', { class: 'carte-appli' }, etiquetteEntree, entree, el('div', { class: 'rangee' }, btnOui, btnNon), compteurs),
    idees,
    el('div', { class: 'carte-appli' }, el('div', { class: 'rangee' }, btnRegle, btnBriques, btnVoirIdees, btnRecommencer, btnAbandon), aides, choixRegle, verdict),
    el('div', { class: 'carte-appli' }, el('div', { class: 'etiquette' }, 'Tes tests (le plus récent en haut)'), historique),
    ...(options.apres || []));

  let saisie = null;
  const genre = () => app.niv.monde || app.niv.genre;
  const R = () => reglesDe(app.niv);
  app.poser = (t) => saisie.poser(t);

  // ----- un test -----
  app.tester = (pari, t = saisie.lire()) => {
    if (!valable(app.niv, t)) {
      ecran.className = 'mt-ecran attend';
      ecran.innerHTML = MESSAGE_INVALIDE[genre()] || MESSAGE_INVALIDE.nombres;
      return null;
    }
    if (genre() === 'mots') t = t.trim().toLowerCase();
    const avant = ideesVivantes(app.niv, app.tests);
    const test = { t, oui: repondre(app.niv, t), pari };
    app.tests.push(test);
    test.elimine = eliminees(app.niv, avant, test);
    ecran.className = `mt-ecran ${test.oui ? 'oui' : 'non'}`;
    ecran.innerHTML = `${ecrire(app.niv, t)} → ${ouiNon(test.oui)}${pari === undefined || pari === test.oui ? '' : ' <span class="mt-surprise">😮 surprise !</span>'}`;
    ecran.classList.remove('clignote'); void ecran.offsetWidth; ecran.classList.add('clignote');
    dessinerTests();
    const b = bilan(app.tests);
    if (options.quandTest) options.quandTest(test, b);
    livre.signaler('test', { test, bilan: b, niv: app.niv });
    return test;
  };

  function dessinerTests() {
    const b = bilan(app.tests);
    compteurs.innerHTML = `Tests : <b>${b.n}</b> · 🎯 tests qui cherchaient le NON : <b>${b.chercheNon}</b> · 😮 surprises : <b>${b.surprises}</b>`;
    historique.replaceChildren(...app.tests.map((e, i) => el('li', { class: e.pari === false ? 'cherche-non' : '', value: i + 1, html:
      `${ecrire(app.niv, e.t)} → ${ouiNon(e.oui)} <small>(${e.pari === undefined ? 'essai montré par la machine' : `tu pariais ${e.pari ? 'OUI' : 'NON'}${e.pari === false ? ' 🎯' : ''}${e.pari !== e.oui ? ' — 😮 surprise' : ''}`})</small>${app.voirIdees && e.elimine.length ? `<br><small>✂ élimine : ${e.elimine.map((id) => `« ${R()[id].texte} »`).join(', ')}</small>` : ''}` })).reverse());
    dessinerIdees();
  }

  function dessinerIdees() {
    const sansListe = !app.niv.idees.length;
    btnVoirIdees.classList.toggle('cache', sansListe);
    btnRegle.classList.toggle('cache', sansListe);
    btnVoirIdees.textContent = app.voirIdees ? '🙈 Cacher les idées possibles' : '📋 Voir les idées possibles';
    idees.classList.toggle('cache', !app.voirIdees || sansListe);
    if (!app.voirIdees || sansListe) return;
    const vivantes = ideesVivantes(app.niv, app.tests);
    const uneMorte = vivantes.length < app.niv.idees.length;
    idees.replaceChildren(
      el('div', { class: 'etiquette' }, `Les idées de la liste encore possibles : ${vivantes.length} sur ${app.niv.idees.length}`),
      ...(uneMorte ? [el('div', { class: 'mt-aide-idees' }, '✂ Une idée « meurt » dès qu\'elle se trompe sur un seul essai : elle avait prédit OUI et la machine a dit NON, ou l\'inverse.')] : []),
      el('ul', { class: 'mt-liste-idees' }, ...app.niv.idees.map((id) => {
        const vivante = vivantes.includes(id);
        const tueur = vivante ? null : [{ t: app.niv.exemple, oui: true }, ...app.tests].find((e) => R()[id].f(e.t) !== e.oui);
        return el('li', { class: vivante ? 'vivante' : 'morte', html: vivante ? `✅ ${R()[id].texte}` : `✂ <s>${R()[id].texte}</s> <small>(tuée par ${ecrire(app.niv, tueur.t)} : cette idée disait <b>${tueur.oui ? 'NON' : 'OUI'}</b>, la machine a dit <b>${tueur.oui ? 'OUI' : 'NON'}</b>)</small>` });
      })));
  }
  app.montrerIdees = (v) => { app.voirIdees = v; dessinerTests(); };

  // ----- annoncer la règle : dans la liste, ou écrite avec les briques -----
  app.ouvrirChoix = () => {
    verdict.innerHTML = ''; verdict.className = 'mt-verdict';
    choixRegle.replaceChildren(el('div', { class: 'etiquette' }, 'Quelle est la règle de la machine ?'),
      ...app.niv.idees.map((id) => el('button', { class: 'mt-idee', 'data-idee': id, onclick: () => app.annoncer(id) }, R()[id].texte)));
  };
  app.ouvrirBriques = () => {
    verdict.innerHTML = ''; verdict.className = 'mt-verdict';
    choixRegle.replaceChildren();
    options.briques(app, choixRegle, ({ f, texte }) => app.annoncer({ f, texte }));
  };
  /** id : une idée de la liste, ou { f, texte } : une règle écrite avec les briques */
  app.annoncer = (id) => {
    const ecrite = typeof id === 'object';
    const texte = ecrite ? id.texte : R()[id].texte;
    const ex = contreExemple(app.niv, ecrite ? id.f : id, app.tests);
    const vivantes = ideesVivantes(app.niv, app.tests);
    const b = bilan(app.tests);
    let r;
    if (!ex) {
      const prouvee = app.niv.idees.length ? vivantes.length === 1 : b.n > 0;
      r = { ok: true, prouvee, id: ecrite ? null : id, ecrite };
      verdict.className = 'mt-verdict bon';
      const meme = ecrite && texte !== app.niv.texte && app.niv.texte ? ` <br>La machine, elle, l'écrivait : « ${app.niv.texte} ». Deux phrases différentes, mais elles disent OUI et NON exactement aux mêmes essais : c'est la même règle !` : '';
      verdict.innerHTML = `🎉 <b>C'est la bonne règle : « ${texte} ».</b>${meme} ` + (!app.niv.idees.length
        ? `Tu as fait ${pluriel(b.n, 'test')}, dont <b>${b.chercheNon}</b> qui cherchai${b.chercheNon > 1 ? 'ent' : 't'} le NON.`
        : prouvee
          ? `Et tes tests le prouvaient : toutes les autres idées de la liste avaient été éliminées. Tu as fait ${pluriel(b.n, 'test')}, dont <b>${b.chercheNon}</b> qui cherchai${b.chercheNon > 1 ? 'ent' : 't'} le NON.`
          : `Mais attention : tes tests ne le prouvaient pas encore. Ces idées-là marchaient aussi avec tous tes tests : ${vivantes.filter((x) => x !== id && R()[x].texte !== texte).map((x) => `« ${R()[x].texte} »`).join(', ')}. Tu as eu raison… un peu par chance !`);
      app.fini = true;
      if (options.quandTrouve) options.quandTrouve(app.niv, r, b);
    } else {
      r = { ok: false, id: ecrite ? null : id, ex, ecrite };
      verdict.className = 'mt-verdict erreur';
      verdict.innerHTML = ex.deja
        ? `✘ Ce n'est pas ça. Regarde ton test ${ecrire(app.niv, ex.t)} : la machine a dit ${ouiNon(ex.machine)}, alors que l'idée « ${echapper(texte)} » dit ${ouiNon(ex.idee)}. Tes propres tests éliminaient déjà cette idée !`
        : `✘ Ce n'est pas ça. Essaie par exemple ${ecrire(app.niv, ex.t)} : l'idée « ${echapper(texte)} » dit ${ouiNon(ex.idee)}… et la machine dit ${ouiNon(ex.machine)}. <br>Un seul test bien choisi a suffi pour éliminer cette idée. Continue à tester !`;
      // l'essai montré par la machine entre dans la liste (il élimine l'idée), mais sans pari : l'enfant n'a rien parié
      if (!ex.deja) { app.poser(ex.t); app.tester(undefined, ex.t); }
    }
    livre.signaler('regle', r);
    return r;
  };

  // ----- abandonner : la règle et tous les tests -----
  app.abandonner = () => {
    const b = bilan(app.tests);
    choixRegle.replaceChildren();
    verdict.className = 'mt-verdict attention';
    verdict.innerHTML = `🏳 La règle était : <b>« ${echapper(app.niv.texte)} »</b>. <br>Relis tes ${pluriel(b.n, 'test')} ci-dessous avec la règle sous les yeux : lequel aurait pu te mettre sur la piste ? Ce n'est pas perdu : un scientifique apprend aussi de ce qu'il n'a pas trouvé.`;
    app.fini = true;
    if (options.quandAbandon) options.quandAbandon(app.niv, b);
    livre.signaler('abandon', { niv: app.niv, bilan: b });
  };

  app.charger = (niv, { voirIdees } = {}) => {
    app.niv = niv;
    app.tests = [];
    app.fini = false;
    if (voirIdees !== undefined) app.voirIdees = voirIdees;
    titre.textContent = `🔍 ${niv.nom || 'Machine mystère'}`;
    sousTitre.textContent = niv.sousTitre || '';
    exemple.innerHTML = `Exemple donné au départ : ${ecrire(niv, niv.exemple)} → ${ouiNon(true)}`;
    ecran.className = 'mt-ecran attend';
    ecran.innerHTML = 'La machine attend ton essai…';
    choixRegle.replaceChildren(); verdict.innerHTML = ''; verdict.className = 'mt-verdict';
    etiquetteEntree.textContent = ETIQUETTE_ENTREE[genre()];
    saisie = monterEntree(entree, genre(), Array.isArray(niv.exemple) ? niv.exemple : [], () => app.tester(true));
    aides.replaceChildren(...(niv.aides || []).map((a) => el('div', { class: 'mt-aide', html: `📖 ${a}` })));
    dessinerTests();
  };
  app.bilan = () => bilan(app.tests);
  return app;
}

// =====================================================================
// L'appli du livre « La machine mystère »
// =====================================================================
export function monterMachine(zone, livre) {
  const racine = el('div', { class: 'mt-app' });
  zone.append(racine);
  const choixNiveau = el('div', { class: 'rangee mt-niveaux' });
  const versAtelier = el('div', { class: 'carte-appli mt-vers-atelier' },
    el('div', {}, '🧪 Tu veux d\'autres machines ? Des nombres, des formes, des mots, des cartes, des dés… et fabriquer les tiennes pour piéger quelqu\'un ?'),
    el('div', { class: 'rangee' },
      el('a', { class: 'bouton principal', href: 'livre.html?l=science/atelier-machines' }, '🧪 Ouvrir l\'atelier des machines mystères'),
      el('a', { class: 'bouton mt-vers-labo', href: 'livre.html?l=science/atelier-machines#sci=wason' }, '🔬 La machine 2 – 4 – 6 en mode scientifique (sans liste ni indice)')));
  let app;
  const dessinerNiveaux = () => {
    choixNiveau.replaceChildren(el('span', { class: 'etiquette' }, 'Machine :'), ...NIVEAUX.map((n) => {
      const m = app.memoire[n.id];
      return el('button', { class: `petit${n === app.niv ? ' actif' : ''}`, onclick: () => app.charger(n.id), title: n.nom },
        `${n.genre === 'formes' ? '🔷' : NIVEAUX.indexOf(n) + 1}${m && m.trouve ? (m.prouvee ? ' ⭐⭐' : ' ⭐') : ''}`);
    }));
  };
  app = monterPanneau(racine, livre, {
    avant: [el('div', { class: 'carte-appli' }, choixNiveau)],
    apres: [versAtelier],
    quandTrouve(niv, r, b) {
      const m = { ...livre.lire('niveaux', {}) };
      m[niv.id] = { trouve: true, prouvee: r.prouvee || !!(m[niv.id] && m[niv.id].prouvee), tests: b.n, chercheNon: b.chercheNon };
      livre.garder('niveaux', m);
      app.memoire = m;
      livre.reussir(niv.id);
      dessinerNiveaux();
    },
  });
  app.memoire = livre.lire('niveaux', {});
  const chargerPanneau = app.charger;
  app.charger = (id, o) => { chargerPanneau(typeof id === 'string' ? niveau(id) : id, o); dessinerNiveaux(); };
  app.charger('wason');
  return app;
}
export { REGLES };
