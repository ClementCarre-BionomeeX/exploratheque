// SPDX-License-Identifier: LGPL-3.0-or-later
// Les « briques » d'appli du rayon cartes, partagées par les 7 livres :
//   grilleCartes  — le paquet en 4 × 13 (choisir, griser, surligner, petites pastilles)
//   afficheFraction — la fraction qui se simplifie toute seule + le pourcentage
//   pari          — « parie d'abord » : avec { livre, id… } c'est le composant « 🔬 Mon hypothèse » (commun/hypothese.js) :
//                   « parce que », verrou, résultat montré par l'appli, comparaison sans juger
//   predireSimulation — « combien sur 1 000 tirages ? » verrouillé AVANT que les boutons du simulateur s'ouvrent
//   simulateur    — ×1 ×10 ×100 ×10 000, simulé contre calculé, l'écart en mots
//   arbre         — l'arbre des chances qui pousse étape par étape
//   panneau, carteMini — petits morceaux d'affichage

import { el, nombre, pourcent, simplifier } from '../../commun/outils.js';
import { hypothese, placerHypothese } from '../../commun/hypothese.js';
import { aideLecture, phraseLecture } from '../graphiques/lecture.js';
import { PAQUET, FAMILLES, VALEURS, carteParId, brute, simple, phraseChance, ecartEnMots } from './jeu.js';

/** Un encadré d'appli avec un titre */
export function panneau(titre, ...contenu) {
  return el('div', { class: 'carte-appli panneau-cartes' }, titre ? el('div', { class: 'titre-appli' }, titre) : null, ...contenu);
}

/** Petite carte dessinée (pour les tirages, l'arbre, les simulations) */
export function carteMini(carte, { dos = false, classe = '' } = {}) {
  if (dos || !carte) return el('span', { class: `carte-mini dos ${classe}` });
  return el('span', { class: `carte-mini ${carte.rouge ? 'rouge' : 'noire'} ${classe}`, title: carte.nom },
    el('b', {}, carte.court), el('i', {}, carte.famille.sym));
}

function versTest(quoi) {
  if (!quoi) return () => false;
  if (typeof quoi === 'function') return quoi;
  const s = quoi instanceof Set ? quoi : new Set(quoi);
  return (c) => s.has(c.id);
}

// =====================================================================
// La grille 4 × 13
// =====================================================================
export function grilleCartes({ choisir = true, quandChange } = {}) {
  const cases = new Map();
  const racine = el('div', { class: 'grille-cartes', role: 'grid' });
  const g = {
    element: racine,
    selection: new Set(),
    grises: new Set(),
    actif: choisir,
    quandChange,
    quandClic: null, // (carte) => true pour empêcher le choix normal
  };

  const changer = () => { racine.classList.toggle('inactive', !g.actif); if (g.quandChange) g.quandChange(g); };

  const basculer = (id, oui) => {
    const b = cases.get(id);
    if (g.grises.has(id)) return;
    const v = oui === undefined ? !g.selection.has(id) : oui;
    if (v) g.selection.add(id); else g.selection.delete(id);
    b.classList.toggle('choisie', v);
    b.setAttribute('aria-pressed', v ? 'true' : 'false');
  };

  const basculerGroupe = (cartes) => {
    if (!g.actif) return;
    const libres = cartes.filter((c) => !g.grises.has(c.id));
    const toutes = libres.every((c) => g.selection.has(c.id));
    for (const c of libres) basculer(c.id, !toutes);
    changer();
  };

  racine.append(el('span', { class: 'coin' }));
  for (const val of VALEURS) {
    racine.append(el('button', {
      class: 'entete col', title: `Toute la colonne : ${val.nom}`,
      onclick: () => basculerGroupe(PAQUET.filter((c) => c.v === val.v)),
    }, val.court));
  }
  FAMILLES.forEach((fam, f) => {
    racine.append(el('button', {
      class: `entete ligne ${fam.rouge ? 'rouge' : 'noire'}`, title: `Toute la ligne : les ${fam.pluriel}`,
      onclick: () => basculerGroupe(PAQUET.filter((c) => c.f === f)),
    }, fam.sym));
    for (const c of PAQUET.filter((x) => x.f === f)) {
      const b = el('button', {
        class: `carte ${c.rouge ? 'rouge' : 'noire'}${c.figure ? ' figure' : ''}`, 'data-id': c.id,
        'aria-pressed': 'false', 'aria-label': c.nom,
        onclick: () => {
          if (g.quandClic && g.quandClic(c)) return;
          if (!g.actif) return;
          basculer(c.id); changer();
        },
      }, el('b', {}, c.court), el('i', {}, c.famille.sym), el('span', { class: 'pastille cache' }));
      cases.set(c.id, b);
      racine.append(b);
    }
  });

  /** Choisit les cartes qui vérifient le test (ou la liste d'ids) */
  g.choisir = (quoi, { ajouter = false } = {}) => {
    const t = versTest(quoi);
    for (const c of PAQUET) basculer(c.id, (ajouter && g.selection.has(c.id)) || (t(c) && !g.grises.has(c.id)));
    changer();
  };
  g.vider = () => { for (const c of PAQUET) basculer(c.id, false); changer(); };
  /** Grise (rend impossibles) les cartes qui vérifient le test ; null = plus rien de grisé */
  g.griser = (quoi) => {
    const t = versTest(quoi);
    g.grises.clear();
    for (const c of PAQUET) {
      const v = t(c);
      if (v) { basculer(c.id, false); g.grises.add(c.id); }
      cases.get(c.id).classList.toggle('grisee', v);
    }
    changer();
  };
  /** Ajoute la classe de surlignage aux cartes qui vérifient le test (et l'enlève aux autres) */
  g.marquer = (quoi, classe = 'marque-a') => {
    const t = versTest(quoi);
    for (const c of PAQUET) cases.get(c.id).classList.toggle(classe, !!t(c));
  };
  g.effacerMarques = () => {
    for (const b of cases.values()) b.classList.remove('marque-a', 'marque-b', 'eclair', 'tiree');
  };
  /** Petite pastille dans le coin d'une carte (« ×2 », « +3 »…) ; texte vide = pas de pastille */
  g.pastille = (id, texte, classe = '') => {
    const p = cases.get(id).querySelector('.pastille');
    p.textContent = texte || '';
    p.className = `pastille ${classe}${texte ? '' : ' cache'}`;
  };
  g.effacerPastilles = () => { for (const c of PAQUET) g.pastille(c.id, ''); };
  g.caseDe = (id) => cases.get(id);
  g.nbChoisies = () => g.selection.size;
  g.nbPossibles = () => 52 - g.grises.size;
  g.cartesChoisies = () => PAQUET.filter((c) => g.selection.has(c.id));
  /** La sélection est-elle exactement l'ensemble voulu ? */
  g.estExactement = (quoi) => {
    const t = versTest(quoi);
    return PAQUET.every((c) => g.grises.has(c.id) || t(c) === g.selection.has(c.id));
  };
  g.toutRemettre = () => { g.griser(null); g.effacerMarques(); g.effacerPastilles(); g.vider(); g.actif = choisir; changer(); };
  changer();
  return g;
}

// =====================================================================
// La fraction qui se simplifie toute seule
// =====================================================================
export function afficheFraction({ gagne = 'carte qui gagne', gagnent = 'cartes qui gagnent', total = 'cartes possibles' } = {}) {
  const racine = el('div', { class: 'fraction-vivante', 'aria-live': 'polite' });
  let ancien = '';
  const f = {
    element: racine,
    maj(n, d, mots = {}) {
      const g1 = mots.gagne || gagne, gN = mots.gagnent || gagnent, tot = mots.total || total;
      const cle = `${n}/${d}`;
      if (d === 0) { racine.innerHTML = '<div class="compte">Aucune carte possible.</div>'; return; }
      const s = simplifier(n, d);
      const diviseur = d / s.d;
      let calculHTML;
      if (n === 0) calculHTML = `${brute(0, d)} <span class="egal">=</span> <b class="pc">0 %</b>`;
      else if (diviseur > 1) {
        calculHTML = `${brute(n, d)}<span class="fleche"><small>÷ ${diviseur}</small>→</span><span class="simplifiee">${simple(n, d)}</span>`
          + ` <span class="egal">=</span> <b class="pc">${pourcent(n / d)}</b>`;
      } else {
        calculHTML = `${brute(n, d)} <span class="egal">=</span> <b class="pc">${pourcent(n / d)}</b>`
          + (d > 1 && n < d ? ' <small class="deja">(déjà simplifiée)</small>' : '');
      }
      racine.innerHTML = `<div class="compte"><b>${nombre(n)}</b> ${n > 1 ? gN : g1} sur <b>${nombre(d)}</b> ${tot}</div>`
        + `<div class="calcul">${calculHTML}</div>`
        + `<div class="phrase">${phraseChance(n, d)}</div>`;
      if (cle !== ancien) { racine.classList.remove('nouveau'); void racine.offsetWidth; racine.classList.add('nouveau'); }
      ancien = cle;
    },
  };
  return f;
}

// =====================================================================
// Parie d'abord
// =====================================================================
// Sans `livre` : l'ancien pari (boutons verrouillés au premier clic, reveler(bonId) dévoile).
// Avec `livre` : « 🔬 Mon hypothèse ». Chaque page pose sa question par
//   p.definir(question, choix, { id, reponse, rappel, pourquoi, comparer, expliquer, reveler })
// (choix : [{ id, texte }]) ; au verrou, `reveler(v)` de la page MONTRE le résultat dans l'appli (grille, arbre…),
// puis vient la comparaison. livre.signaler('pari', v) est envoyé au verrou, 'hypothese-<id>' après la comparaison.
export function pari({ question, choix, quandPari, livre = null }) {
  const racine = el('div', { class: 'pari' });
  if (livre) {
    const p = { element: racine, choisi: null, h: null, quandPari };
    p.definir = (question2, choix2, hyp = {}) => {
      const { reveler, ...reste } = hyp;
      p.choisi = null;
      p.h = hypothese({
        livre, memoire: true, rejouer: false, ...reste, question: question2,
        choix: choix2.map((c) => ({ v: c.id, t: c.texte, icone: c.icone })),
        reveler: async (v, x) => {
          p.choisi = v;
          if (p.quandPari) p.quandPari(v);
          return reveler ? reveler(v, x) : undefined;
        },
      });
      racine.replaceChildren(p.h.el);
    };
    p.reinit = () => {};
    p.reveler = () => false;
    if (question) p.definir(question, choix || []);
    return p;
  }
  const q = el('div', { class: 'question' });
  const boutons = el('div', { class: 'rangee choix' });
  const etat = el('div', { class: 'etat' });
  racine.append(q, boutons, etat);
  const p = {
    element: racine, choisi: null,
    definir(question2, choix2) {
      q.innerHTML = question2;
      p.choisi = null; etat.textContent = '';
      boutons.replaceChildren(...choix2.map((c) => el('button', {
        'data-id': c.id, html: c.texte,
        onclick: (e) => {
          if (p.choisi) return;
          p.choisi = c.id;
          for (const b of boutons.children) { b.disabled = b !== e.currentTarget; }
          e.currentTarget.classList.add('pari-fait');
          etat.innerHTML = 'Pari noté ! Maintenant, on vérifie en comptant… puis en simulant.';
          if (p.quandPari) p.quandPari(c.id);
        },
      })));
    },
    /** Dévoile la bonne réponse ; renvoie vrai si le pari était bon */
    reveler(bonId) {
      for (const b of boutons.children) {
        b.disabled = true;
        b.classList.toggle('pari-bon', b.dataset.id === bonId);
        b.classList.toggle('pari-faux', b.dataset.id === p.choisi && b.dataset.id !== bonId);
      }
      const ok = p.choisi === bonId;
      etat.innerHTML = !p.choisi ? 'Tu n\'avais pas parié : la bonne réponse est en vert.'
        : ok ? '✔ Ton pari était juste !' : 'Ton pari n\'était pas le résultat… et c\'est très bien : c\'est comme ça qu\'on apprend à se méfier de son intuition.';
      return ok;
    },
    reinit() { p.definir(q.innerHTML, choix); },
    quandPari,
  };
  p.definir(question, choix);
  return p;
}

/** Une hypothèse compacte (une ligne de questionnaire) dans la page de gauche : <div data-hypothese="id"></div> */
export function questionCompacte(livre, options) {
  return placerHypothese(livre, { compact: true, rejouer: false, ...options });
}

/**
 * « Avant de lancer » : l'enfant prédit ce que la simulation va donner (un nombre de réussites, un bilan…),
 * en s'appuyant sur le calcul ; les boutons du simulateur restent bloqués jusqu'au verrou. Au verrou, la simulation
 * fait `essais` tirages, puis la comparaison ; ensuite le simulateur est libre. Place : <div data-hypothese="id"></div>.
 * options : { id, question, rappel, essais = 1000, mesure: (sim) => nombre, nombre: { min, max, pas, unite }, tolerance,
 *             pourquoi, expliquer, comparer }
 */
export function predireSimulation(livre, sim, { essais = 1000, mesure = (s) => s.series[0].ok, ...options }) {
  sim.bloquer(true);
  const h = placerHypothese(livre, {
    memoire: false, rejouer: '↺ Une autre prédiction', ...options,
    reveler: () => {
      sim.bloquer(false);
      sim.reinit();
      sim.lancer(essais);
      return mesure(sim);
    },
    recommencer: () => { sim.reinit(); sim.bloquer(true); },
  });
  return h;
}

// =====================================================================
// Le simulateur
// =====================================================================
// series : [{ nom, essai: () => résultat, exact, exactHTML }]
//   mode 'chance' : le résultat est vrai / faux (ou null = tirage jeté, il ne compte pas)
//   mode 'gain'   : le résultat est un nombre de jetons gagnés (négatif = perdu)
//   Le résultat peut aussi être { r, dessin: [cartes] | élément } pour montrer le dernier tirage.
//   Tirage commun : si le simulateur reçoit tirer() et que les séries ont test(tirage), chaque essai tire UNE seule fois
//   et toutes les séries regardent le MÊME tirage (ex. la même carte : est-ce un cœur ? est-ce une figure ?).
export function simulateur({ titre = 'Simulation', series = [], mode = 'chance', jetes = 'tirages jetés', quandLot, unite = 'jeton', tirer = null } = {}) {
  const racine = el('div', { class: `simulateur mode-${mode}` });
  const lignes = el('div', { class: 'series' });
  const dessin = el('div', { class: 'dernier-tirage' });
  const s = { element: racine, series: [], total: 0, mode, quandLot, tirer };
  // Pour lire la jauge : légende dans le cadre, règle 0 % → 100 %, aide « Comment lire », phrase quand on touche une jauge
  const lecture = phraseLecture();
  let lue = null;
  const legende = mode === 'chance' ? el('div', { class: 'legende-jauge', html: '<span><i class="simu"></i> violet = nos essais (la simulation)</span> <span><i class="exact"></i> trait vert = le calcul</span>' }) : null;
  const aide = mode === 'chance' ? aideLecture([
    'Chaque ligne a une <b>jauge</b>, comme une règle couchée : tout à gauche <b>0 %</b> (jamais), tout à droite <b>100 %</b> (à chaque fois), au milieu <b>50 %</b> (une fois sur deux).',
    'La partie <b style="color:var(--violet)">violette</b> grandit avec les essais réussis (✔) : elle montre <b>quelle part</b> de nos essais a réussi.',
    'Le <b style="color:var(--bon)">trait vert</b> ne bouge pas : c\'est la chance <b>calculée</b> en comptant les cartes. C\'est là que le violet devrait arriver si le hasard était parfaitement juste.',
    'Avec <b>× 1</b> ou <b>× 10</b>, le violet saute partout. Avec <b>× 10 000</b>, il s\'arrête presque pile sur le trait vert.',
    '<b>Touche une jauge</b> : une phrase te dit ses nombres.',
  ]) : null;

  const boutons = el('div', { class: 'rangee boutons-sim' },
    ...[1, 10, 100, 10000].map((n) => el('button', { class: n === 1 ? 'principal' : '', onclick: () => s.lancer(n) }, `× ${nombre(n)}`)),
    el('button', { class: 'petit', onclick: () => s.reinit() }, '↺ Recommencer'));
  const loupe = el('div', { class: 'loupe-jauge cache' });
  const verrou = el('div', { class: 'sim-verrou cache' }, '🔒 Fais d\'abord ta prédiction (dans le texte) : la simulation s\'ouvre ensuite.');
  racine.append(el('div', { class: 'titre-sim' }, titre), legende, loupe, verrou, boutons, lignes, dessin, lecture, aide);
  /** Bloque les boutons tant que la prédiction n'est pas verrouillée */
  s.bloquer = (oui) => {
    for (const b of boutons.querySelectorAll('button')) b.disabled = !!oui;
    verrou.classList.toggle('cache', !oui);
    racine.classList.toggle('bloque', !!oui);
  };
  // Échelle de la jauge : 100 % d'habitude ; une « loupe » (0 à 2 %, 0 à 5 %…) quand tout est minuscule
  s.echelle = 1;
  function choisirEchelle() {
    const m = Math.max(0, ...s.series.map((o) => o.exact || 0));
    s.echelle = mode !== 'chance' || m >= 0.1 || m <= 0 ? 1 : [0.01, 0.02, 0.05, 0.1, 0.2].find((e) => e >= 2 * m) || 1;
    loupe.classList.toggle('cache', s.echelle === 1);
    loupe.innerHTML = `🔍 <b>Loupe</b> : ici, la jauge va seulement de 0 à <b>${pourcent(s.echelle, 0)}</b> (et pas jusqu'à 100 %). Les chances sont si petites que, sur une jauge entière, on ne verrait presque rien.`;
  }
  const sansBalises = (h) => String(h).replace(/<[^>]*>/g, '');
  function phrase(o) {
    const nom = `« ${sansBalises(o.nom)} »`;
    const calc = o.exactHTML || pourcent(o.exact, 2);
    if (!o.essais) return `${nom} : pas encore d'essai, la jauge est vide. Le trait vert est à ${pourcent(o.exact, 2)} : c'est la chance calculée (${calc}).`;
    const attendu = o.exact * o.essais;
    return `${nom} : <b>${nombre(o.ok)}</b> réussite${o.ok > 1 ? 's' : ''} sur ${nombre(o.essais)} essai${o.essais > 1 ? 's' : ''}, soit <b>${pourcent(o.ok / o.essais, 2)}</b> (le bout du violet). `
      + `Le calcul dit ${calc} : on en attendait environ <b>${nombre(attendu, attendu < 10 ? 1 : 0)}</b> (le trait vert).`;
  }
  function relire() { lecture.innerHTML = lue && s.series.includes(lue) ? phrase(lue) : ''; }

  function ligneSerie(serie) {
    const o = { ...serie, essais: 0, ok: 0, somme: 0, jetes: 0, derniers: [] };
    o.el = el('div', { class: 'serie' });
    if (mode === 'chance') o.el.addEventListener('click', () => { lue = o; relire(); });
    return o;
  }

  function dessinerSerie(o) {
    const sim = o.essais ? (mode === 'chance' ? o.ok / o.essais : o.somme / o.essais) : 0;
    let ecart;
    if (mode === 'chance') ecart = ecartEnMots(sim, o.exact, o.essais);
    else {
      // écart comparé à la dispersion des gains (calculée sur la série)
      const e = Math.abs(sim - o.exact) / (o.dispersion || 1);
      ecart = !o.essais ? { mot: 'pas encore de partie', classe: '' }
        : e <= 0.012 ? { mot: 'presque collé', classe: 'colle' } : e <= 0.06 ? { mot: 'proche', classe: 'proche' } : { mot: 'très loin', classe: 'loin' };
    }
    const petits = o.derniers.map((r) => mode === 'chance'
      ? `<i class="${r === null ? 'jete' : r ? 'oui' : 'non'}">${r === null ? '–' : r ? '✔' : '✘'}</i>`
      : `<i class="${r > 0 ? 'oui' : r < 0 ? 'non' : ''}">${r > 0 ? '+' : ''}${nombre(r, 2)}</i>`).join('');
    if (mode === 'chance') {
      o.el.innerHTML = `<div class="nom-serie">${o.nom}</div>`
        + `<div class="barre-sim" role="img" aria-label="simulé ${pourcent(sim)}, calculé ${pourcent(o.exact)}">`
        + `<span class="rempli${sim > s.echelle ? ' deborde' : ''}" style="width:${(Math.min(1, sim / s.echelle) * 100).toFixed(2)}%"></span><span class="repere" style="left:${(Math.min(1, o.exact / s.echelle) * 100).toFixed(2)}%"></span></div>`
        + `<div class="regle-jauge" aria-hidden="true">${[0, 0.25, 0.5, 0.75, 1].map((k) => `<span style="left:${k * 100}%">${nombre(k * s.echelle * 100, 2)} %</span>`).join('')}</div>`
        + `<div class="chiffres"><span><b>${nombre(o.ok)}</b> réussite${o.ok > 1 ? 's' : ''} sur <b>${nombre(o.essais)}</b> essai${o.essais > 1 ? 's' : ''}`
        + `${o.jetes ? ` <small>(+ ${nombre(o.jetes)} ${jetes})</small>` : ''}</span>`
        + `<span>simulé : <b>${o.essais ? pourcent(sim, 2) : '—'}</b></span><span>calculé : <b>${o.exactHTML || pourcent(o.exact, 2)}</b></span>`
        + `<span class="ecart ${ecart.classe}">${ecart.mot}</span></div>`
        + `<div class="derniers">${petits}</div>`;
    } else {
      o.el.innerHTML = `<div class="nom-serie">${o.nom}</div>`
        + `<div class="chiffres"><span><b>${nombre(o.essais)}</b> partie${o.essais > 1 ? 's' : ''}</span>`
        + `<span class="cagnotte ${o.somme > 0 ? 'plus' : o.somme < 0 ? 'moins' : ''}">bilan : <b>${o.somme > 0 ? '+' : ''}${nombre(o.somme)}</b> ${unite}${Math.abs(o.somme) > 1 ? 's' : ''}</span></div>`
        + `<div class="chiffres"><span>par partie, simulé : <b>${o.essais ? (sim > 0 ? '+' : '') + nombre(sim, 3) : '—'}</b></span>`
        + `<span>calculé : <b>${o.exactHTML || nombre(o.exact, 3)}</b></span><span class="ecart ${ecart.classe}">${ecart.mot}</span></div>`
        + `<div class="derniers">${petits}</div>`;
    }
  }

  s.definir = (nouvelles) => {
    lue = null;
    s.bloquer(false);
    s.series = nouvelles.map(ligneSerie);
    choisirEchelle();
    lignes.replaceChildren(...s.series.map((o) => o.el));
    s.reinit();
  };
  s.reinit = () => {
    for (const o of s.series) { o.essais = 0; o.ok = 0; o.somme = 0; o.carres = 0; o.jetes = 0; o.derniers = []; dessinerSerie(o); }
    s.total = 0;
    dessin.replaceChildren();
    relire();
  };
  function noter(o, r) {
    if (r === null || r === undefined) { o.jetes++; o.derniers.push(null); return false; }
    if (mode === 'chance') { o.essais++; if (r) o.ok++; o.derniers.push(!!r); }
    else { o.essais++; o.somme += r; o.carres += r * r; o.derniers.push(r); }
    return true;
  }
  // Tirage commun : un seul tirage par essai, regardé par toutes les séries.
  function lancerCommun(n) {
    let dernier = null, garde = 0, fait = 0;
    while (garde < n && fait < n * 200) {
      fait++;
      const t = s.tirer();
      const verdicts = s.series.map((o) => o.test(t));
      s.series.forEach((o, i) => noter(o, verdicts[i]));
      if (verdicts[0] !== null && verdicts[0] !== undefined) garde++;
      dernier = { t, verdicts };
    }
    for (const o of s.series) { o.derniers = o.derniers.slice(-10); dessinerSerie(o); }
    relire();
    s.total += n;
    if (dernier && n <= 10) {
      const d = Array.isArray(dernier.t) ? dernier.t : [dernier.t];
      dessin.replaceChildren(el('span', { class: 'etiquette' }, 'Dernier tirage : '), el('span', { class: 'rangee-mini' }, ...d.map((c) => carteMini(c))),
        ...s.series.map((o, i) => {
          const r = dernier.verdicts[i];
          return el('span', { class: `verdict ${r === null || r === undefined ? 'jete' : r ? 'oui' : 'non'}`, title: o.nom },
            ` ${r === null || r === undefined ? '–' : r ? '✔' : '✘'} ${s.series.length > 1 ? o.nom.replace(/<[^>]*>/g, '') : ''}`);
        }));
    } else if (n > 10) dessin.replaceChildren(el('span', { class: 'etiquette' }, `${nombre(n)} tirages d'un coup : trop vite pour les montrer !`));
    if (s.quandLot) s.quandLot(s, n);
  }
  s.lancer = (n) => {
    if (s.tirer && s.series.length && s.series.every((o) => o.test)) return lancerCommun(n);
    let dernierDessin = null;
    for (const o of s.series) {
      let fait = 0, garde = 0;
      // en mode « chance », on continue jusqu'à avoir n essais qui comptent (avec une limite de sûreté)
      while (garde < n && fait < n * 200) {
        fait++;
        let r = o.essai();
        let d = null;
        if (r && typeof r === 'object') { d = r.dessin; r = r.r; }
        if (d && o === s.series[0]) dernierDessin = { d, r, nom: o.nom };
        if (r === null || r === undefined) { o.jetes++; o.derniers.push(null); }
        else if (mode === 'chance') { o.essais++; garde++; if (r) o.ok++; o.derniers.push(!!r); }
        else { o.essais++; garde++; o.somme += r; o.carres += r * r; o.derniers.push(r); }
      }
      if (mode === 'gain' && o.essais > 1) {
        const m = o.somme / o.essais;
        o.dispersion = Math.sqrt(Math.max(o.carres / o.essais - m * m, 0)) || 1;
      }
      o.derniers = o.derniers.slice(-10);
      dessinerSerie(o);
    }
    relire();
    s.total += n;
    if (dernierDessin && n <= 10) {
      const { d, r } = dernierDessin;
      const contenu = d instanceof Node ? d : el('span', { class: 'rangee-mini' }, ...d.map((c) => carteMini(c)));
      dessin.replaceChildren(el('span', { class: 'etiquette' }, s.series.length > 1 ? `Dernier tirage (${dernierDessin.nom.replace(/<[^>]*>/g, '')}) : ` : 'Dernier tirage : '), contenu,
        el('span', { class: `verdict ${r === null ? 'jete' : (mode === 'chance' ? r : r > 0) ? 'oui' : 'non'}` },
          r === null ? ' jeté' : mode === 'chance' ? (r ? ' ✔' : ' ✘') : ` ${r > 0 ? '+' : ''}${nombre(r)}`));
    } else if (n > 10) dessin.replaceChildren(el('span', { class: 'etiquette' }, `${nombre(n)} tirages d'un coup : trop vite pour les montrer !`));
    if (s.quandLot) s.quandLot(s, n);
  };
  s.aide = aide;
  s.definir(series);
  return s;
}

// =====================================================================
// L'arbre des chances
// =====================================================================
// racine : { texte, enfants: [{ n, d, texte, gagne, enfants: [...] }] }
export function arbre({ quandFeuille } = {}) {
  const racine = el('div', { class: 'arbre-proba' });
  const dessin = el('div', { class: 'arbre-dessin' });
  const calc = el('div', { class: 'arbre-calcul', 'aria-live': 'polite' });
  racine.append(dessin, calc);
  const a = { element: racine, etapeVisible: 0, racine: null, feuilles: [], quandFeuille };
  const ESP = 58; // hauteur par feuille (px)

  function preparer(noeud, profondeur, chemin) {
    noeud.profondeur = profondeur;
    noeud.chemin = chemin;
    if (!noeud.enfants || !noeud.enfants.length) { noeud.y = a.feuilles.length * ESP + ESP / 2; a.feuilles.push(noeud); return; }
    for (const e of noeud.enfants) preparer(e, profondeur + 1, [...chemin, e]);
    noeud.y = noeud.enfants.reduce((t, e) => t + e.y, 0) / noeud.enfants.length;
  }

  a.definir = (r) => {
    a.racine = r; a.feuilles = [];
    preparer(r, 0, []);
    a.profondeurMax = Math.max(...a.feuilles.map((f) => f.profondeur));
    a.etape(a.etapeVisible);
  };

  /** Produit le long d'un chemin : {n, d} non simplifiés */
  a.produit = (feuille) => feuille.chemin.reduce((p, b) => ({ n: p.n * b.n, d: p.d * b.d }), { n: 1, d: 1 });
  a.calculHTML = (feuille) => {
    const p = a.produit(feuille);
    const morceaux = feuille.chemin.map((b) => brute(b.n, b.d)).join(' <span class="egal">×</span> ');
    const s = simplifier(p.n, p.d);
    return `${morceaux} <span class="egal">=</span> ${feuille.chemin.length > 1 ? `${brute(p.n, p.d)} <span class="egal">=</span> ` : ''}`
      + `${s.d !== p.d ? `${simple(p.n, p.d)} <span class="egal">=</span> ` : ''}<b>${pourcent(p.n / p.d, 2)}</b>`;
  };

  /** etape k : on voit les branches jusqu'à la profondeur k ; au-delà de la dernière, les produits aux feuilles */
  a.etape = (k) => {
    a.etapeVisible = k;
    if (!a.racine) return;
    const H = a.feuilles.length * ESP;
    const P = a.profondeurMax;
    const x = (p) => 1 + p * (P >= 2 ? 33 : 45); // en % de la largeur
    const LARG = 13; // largeur approximative d'une étiquette de nœud (en %)
    const lignes = [];
    const etiquettes = [];
    const parcourir = (n) => {
      etiquettes.push(el('div', {
        class: `noeud${n.profondeur === 0 ? ' depart' : ''}${n.gagne ? ' gagne' : ''}${n.eclaire ? ' eclaire' : ''}`,
        style: { left: `${x(n.profondeur)}%`, top: `${n.y}px` }, html: n.texte,
      }));
      if (!n.enfants || n.profondeur >= k) return;
      for (const e of n.enfants) {
        lignes.push(`<line x1="${x(n.profondeur) + 2}" y1="${n.y}" x2="${x(e.profondeur) - 1}" y2="${e.y}" class="${e.eclaire ? 'eclaire' : ''}" vector-effect="non-scaling-stroke"/>`);
        etiquettes.push(el('div', {
          class: `chance-branche${e.eclaire ? ' eclaire' : ''}`,
          // l'étiquette se place aux 3/5 de la branche, côté enfant : les deux fractions d'un même nœud s'écartent
          style: { left: `${x(n.profondeur) + LARG + 0.6 * (x(e.profondeur) - x(n.profondeur) - LARG)}%`, top: `${n.y + 0.6 * (e.y - n.y)}px` }, html: brute(e.n, e.d),
        }));
        parcourir(e);
      }
    };
    parcourir(a.racine);
    if (k > P) {
      for (const f of a.feuilles) {
        const p = a.produit(f);
        etiquettes.push(el('button', {
          class: `produit${f.gagne ? ' gagne' : ''}${f.eclaire ? ' eclaire' : ''}`, style: { top: `${f.y}px` },
          html: simple(p.n, p.d), title: 'Voir le calcul',
          onclick: () => { calc.innerHTML = a.calculHTML(f); if (a.quandFeuille) a.quandFeuille(f); },
        }));
      }
    }
    const svg = `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" width="100%" height="${H}" aria-hidden="true">${lignes.join('')}</svg>`;
    dessin.style.height = `${H}px`;
    dessin.innerHTML = svg;
    dessin.append(...etiquettes);
  };
  a.calcul = (html) => { calc.innerHTML = html || ''; };
  /** Éclaire les feuilles (et leurs chemins) qui vérifient le test */
  a.eclairer = (test) => {
    const toutes = [];
    const tout = (n) => { toutes.push(n); (n.enfants || []).forEach(tout); };
    if (!a.racine) return;
    tout(a.racine);
    for (const n of toutes) n.eclaire = false;
    for (const f of a.feuilles) if (test && test(f)) { f.eclaire = true; for (const b of f.chemin) b.eclaire = true; }
    a.etape(a.etapeVisible);
  };
  a.somme = (test) => {
    const choisies = a.feuilles.filter(test);
    let n = 0, d = 1;
    for (const f of choisies) { const p = a.produit(f); n = n * p.d + p.n * d; d *= p.d; const s = simplifier(n, d); n = s.n; d = s.d; }
    return { n, d, feuilles: choisies };
  };
  return a;
}

export { carteParId };

/** Range des panneaux dans la zone et permet de n'en montrer que certains : vue.montrer('grille', 'sim') */
export function vues(zone, panneaux) {
  for (const [nom, p] of Object.entries(panneaux)) { p.dataset.vue = nom; zone.append(p); } // (data-vue : les panneaux du téléphone)
  return {
    panneaux,
    montrer(...noms) { for (const [nom, p] of Object.entries(panneaux)) p.classList.toggle('cache', !noms.includes(nom)); },
  };
}

/** Sur téléphone (commun/telephone.js, def.telephonePanneaux) : chaque vue du rayon a son onglet nommé, s'il le faut
 *  (une page où tout tient garde ses vues l'une sous l'autre) ; une vue cachée par la page n'a pas d'onglet */
const VUES_TELEPHONE = [
  ['pari', '🔬 Mon pari'], ['grille', '🃏 Le paquet'], ['choix', '✋ Choisir'], ['indices', '🔎 Indices'], ['jeu', '🎮 Le jeu'],
  ['table', '📋 Tableau'], ['arbre', '🌳 Arbre'], ['ranger', '🗂️ Ranger'], ['machine', '⚙️ Machine'], ['paires', '👫 Paires'],
  ['rv', '🔄 Recto-verso'], ['gl', '💰 Gros lot'], ['an', '🎂 Anniversaires'], ['sim', '🎲 Simulation'],
];
export const PANNEAUX_CARTES = VUES_TELEPHONE.map(([vue, nom]) => ({ nom, el: `.appli > [data-vue="${vue}"]` }));
