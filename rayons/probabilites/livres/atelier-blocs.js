// Livre : l'atelier à blocs des dés.
// À droite : des blocs (Blockly) pour fabriquer une règle de dés, et tout ce que le moteur exact en dit
// (lecture en français, petite ligne de code, tableau des cas, chances exactes, simulation, comparaison).
// À gauche : on apprend les blocs un par un, puis des défis vérifiés automatiquement.
// Adresse : livre.html?l=probabilites/atelier-blocs&recette=3d6  ouvre un classique en blocs.
import { el, nombre, echapper, fractionHTML } from '../../../commun/outils.js';
import { enNombre, faces, nomDe } from '../moteur/des.js';
import { RECETTES } from '../moteur/classiques.js';
import { creerSimulation } from '../moteur/simulation.js';
import { creerGrille } from '../moteur/grille.js';
import { creerComparateur, COULEURS_SERIES } from '../moteur/comparateur.js';
import { texteChance, couleurValeur } from '../moteur/ui.js';
import { preparer, lire, ligne, duel, utiliseNombre, recetteVersProgramme, ErreurProgramme, MAX_RELANCES } from '../moteur/programme-des.js';
import { chargerBlockly, creerEspace, lireEspace, chargerProgramme, etatEspace, chargerEtat, signalerBloc, sansId } from '../moteur/atelier-blockly.js';

// ---------- Petits programmes prêts à charger ----------
const T = { t: 'tous' };
const nb = (v) => ({ t: 'nombre', v });
const red = (f, l = T) => ({ t: 'reduire', f, l });
const opr = (op, a, b) => ({ t: 'op', op, a, b });
const deN = (k) => ({ t: 'numero', k, l: T });
const prog = (des, resultat, relances = []) => ({ des: des.map(([n, faces]) => ({ n, faces })), relances, resultat });

const P = {
  deuxD6: prog([[2, 6]], red('somme')),
  melange: prog([[1, 4], [1, 6], [1, 8]], red('somme')),
  avantage: prog([[2, 20]], red('grand')),
  desavantage: prog([[2, 20]], red('petit')),
  pgm: prog([[3, 6]], opr('−', opr('+', red('petit'), red('grand')), red('milieu'))),
  troisD6: prog([[3, 6]], red('somme')),
  quatreD6: prog([[4, 6]], red('somme', { t: 'garder', k: 3, sens: 'grands', l: T })),
  six: prog([[5, 6]], { t: 'compter', op: '=', v: 6, l: T }),
  double: prog([[2, 6]], { t: 'si', c: { t: 'motif', m: 'double', l: T }, a: opr('×', red('somme'), nb(2)), b: red('somme') }),
  critique: prog([[1, 20]], { t: 'si', c: { t: 'cmp', op: '=', a: deN(1), b: nb(20) }, a: nb(30), b: deN(1) }),
  ecart: prog([[2, 6]], { t: 'ecart', a: deN(1), b: deN(2) }),
  relanceUn: prog([[3, 6]], red('somme'), [{ t: 'chaque', op: '=', v: 1, fois: 1 }]),
  relanceTout: prog([[1, 6]], red('somme'), [{ t: 'tout', c: { t: 'cmp', op: '<', a: { t: 'resultat' }, b: nb(6) }, fois: 3 }]),
  vide: prog([[1, 6]], null),
};

// Nombres exacts pour le texte (calculés par le moteur, jamais écrits à la main)
const R = Object.fromEntries(Object.entries(P).filter(([k]) => k !== 'vide').map(([k, p]) => [k, preparer(p).calculer()]));
const tc = (f) => texteChance(f);
const moy = (k) => nombre(enNombre(R[k].moyenne()), 2);
const DUEL_3D6_4D6 = duel(R.troisD6, R.quatreD6);
const UN_D6_RELANCE = (k) => preparer(prog([[1, 6]], red('somme'), [{ t: 'tout', c: { t: 'cmp', op: '<', a: { t: 'resultat' }, b: nb(6) }, fois: k }])).calculer().chance(6);
const plusGrandQue = (f, g) => BigInt(f.n) * BigInt(g.d) > BigInt(g.n) * BigInt(f.d);

// ---------- Défis : vérification automatique ----------
const DEFIS = {
  sept: (e) => {
    if (e.res.des.length !== 3) return { ok: false, msg: `Il faut exactement 3 dés (ta règle en lance ${e.res.des.length}).` };
    const t = e.res.plusFrequentes();
    if (t.length === 1 && t[0] === 7) return { ok: true, msg: `Bravo ! Avec ta règle, 7 sort le plus souvent : ${tc(e.res.chance(7))}.` };
    return { ok: false, msg: `Pour l'instant, le plus fréquent est ${t.join(', ')}${t.length > 1 ? ' (ex æquo)' : ''}. Il faut que 7 soit seul en tête.` };
  },
  quinze: (e) => {
    if (e.res.des.some((d) => d !== 6)) return { ok: false, msg: 'Seulement des D6 pour ce défi.' };
    if (utiliseNombre(e.prog)) return { ok: false, msg: 'Pas de bloc « nombre » dans le résultat : ce sont les dés qui doivent faire le travail.' };
    const min = e.res.valeurs[0], max = e.res.valeurs[e.res.valeurs.length - 1];
    if (min < 3 || max > 18) return { ok: false, msg: `Le résultat doit rester entre 3 et 18 (le tien va de ${min} à ${max}).` };
    const f = e.res.auMoins(15);
    if (plusGrandQue(f, R.troisD6.auMoins(15))) return { ok: true, msg: `Gagné ! Au moins 15 : ${tc(f)}, contre ${tc(R.troisD6.auMoins(15))} pour 3D6.` };
    return { ok: false, msg: `Au moins 15 : ${tc(f)}. Il faut battre ${tc(R.troisD6.auMoins(15))} (3D6).` };
  },
  douze: (e) => {
    if (e.res.des.length !== 2 || e.res.des.some((d) => d !== 6)) return { ok: false, msg: 'Il faut exactement deux D6.' };
    const v = e.res.valeurs;
    const bonnes = v.length === 12 && v.every((x, i) => x === i + 1);
    if (!bonnes) return { ok: false, msg: `Ta règle donne : ${v.join(', ')}. Il faut tous les nombres de 1 à 12, et rien d'autre.` };
    const c = [...e.res.comptes.values()];
    if (c.every((x) => x === c[0])) return { ok: true, msg: 'Parfait : chaque nombre de 1 à 12 a exactement 1 chance sur 12. Tu as fabriqué un D12 avec deux D6 !' };
    return { ok: false, msg: 'Tous les nombres de 1 à 12 sortent, mais pas avec la même chance. Regarde le tableau des cas.' };
  },
  duel: (e) => {
    if (e.res.des.length > 3 || e.res.des.some((d) => d !== 6)) return { ok: false, msg: 'Au plus 3 dés, et seulement des D6.' };
    const min = e.res.valeurs[0], max = e.res.valeurs[e.res.valeurs.length - 1];
    if (min < 3 || max > 18) return { ok: false, msg: `Le résultat doit rester entre 3 et 18 (le tien va de ${min} à ${max}).` };
    const d = duel(e.res, R.troisD6);
    if (plusGrandQue(d.a, { n: 1, d: 2 })) return { ok: true, msg: `Ta règle bat 3D6 ${tc(d.a)} du temps. Plus d'une fois sur deux !` };
    return { ok: false, msg: `Ta règle bat 3D6 ${tc(d.a)} du temps (égalité ${tc(d.egal)}). Il faut plus d'une fois sur deux.` };
  },
  six: (e) => {
    if (e.res.des.length !== 1 || e.res.des[0] !== 6) return { ok: false, msg: 'Un seul D6 pour ce défi.' };
    if (![1, 2, 3, 4, 5, 6].every((f) => e.prep.calcul([f]) === f)) return { ok: false, msg: 'Le résultat doit rester le dé lui-même (par exemple « la somme de tous les dés ») : seules les relances ont le droit d\'aider.' };
    const f = e.res.chance(6);
    if (!plusGrandQue({ n: 1, d: 2 }, f)) return { ok: true, msg: `Réussi : le 6 sort ${tc(f)} du temps.` };
    return { ok: false, msg: `Le 6 sort ${tc(f)} du temps. Il faut au moins 1 chance sur 2.` };
  },
};

function pageDefi({ cle, titre, enonce, indice }) {
  return {
    chapitre: 'Défis',
    titre,
    texte: (livre) => `
      <div class="encadre defi">${enonce}</div>
      ${livre.reussites()[cle] ? '<p class="atelier-reussi">✔ Défi déjà réussi !</p>' : ''}
      <p>Fabrique ta règle avec les blocs. Dès qu'elle marche, le livre te le dit.</p>
      <button class="montre" data-action="verifier">Vérifier ma règle</button>
      <details class="atelier-indice"><summary>Un indice ?</summary>${indice}</details>`,
    entree(app, livre) { livre.taire(); },
    actions: {
      verifier(app, livre) {
        const e = app.etat();
        if (!e) { livre.dire('Ta règle n\'est pas encore finie : regarde le message en rouge dans l\'appli.', 'attention'); return; }
        const r = DEFIS[cle](e);
        livre.dire(r.msg, r.ok ? 'bon' : 'attention');
        if (r.ok && !livre.reussites()[cle]) { livre.reussir(cle); }
      },
    },
    quand: {
      regle(e, livre) {
        const r = DEFIS[cle](e);
        if (r.ok) {
          const nouveau = !livre.reussites()[cle];
          livre.reussir(cle);
          livre.dire(`${nouveau ? '🏆 ' : ''}${r.msg}`, 'bon');
        }
      },
    },
  };
}

export default {
  titre: 'Atelier à blocs des dés',
  sousTitre: 'fabrique tes propres règles',

  async monter(zone, livre) {
    const app = { courante: 'A', comparer: false, progs: { A: null, B: null }, etats: { A: null, B: null }, resultats: { A: null, B: null }, choisie: null };
    const racine = el('div', { class: 'proba-app atelier' });
    zone.append(racine);

    // --- Barre : règle A / règle B, comparer ---
    const ongletA = el('button', { class: 'petit onglet-regle', 'data-regle': 'A', onclick: () => app.montrerRegle('A') }, 'Règle A');
    const ongletB = el('button', { class: 'petit onglet-regle', 'data-regle': 'B', onclick: () => app.montrerRegle('B') }, 'Règle B');
    const btnComparer = el('button', { class: 'petit', 'data-comparer': '', onclick: () => app.mettreComparaison(!app.comparer) }, '⚖ Comparer deux règles');
    const bandeau = el('div', { class: 'atelier-bandeau cache' });
    const codeLigne = el('code', { class: 'atelier-ligne', title: 'Ta règle écrite en une ligne' });
    const espace = el('div', { class: 'atelier-espace' });
    const lecture = el('div', { class: 'atelier-lecture' });
    const erreur = el('div', { class: 'atelier-erreur cache', 'aria-live': 'polite' });
    const resume = el('div', { class: 'atelier-resume' });
    const chances = el('div', { class: 'atelier-chances' });
    const zoneCas = el('div', { class: 'atelier-cas' });
    const zoneSim = el('div');
    const zoneCmp = el('div');
    const zoneDuel = el('div', { class: 'atelier-duel' });
    const carteCmp = el('div', { class: 'carte-appli cache atelier-comparaison' }, el('div', { class: 'titre-appli' }, 'Règle A contre règle B'), zoneCmp, zoneDuel);
    const carteRes = el('div', { class: 'carte-appli' }, el('div', { class: 'titre-appli' }, 'Les chances exactes'), resume, chances);
    const carteCas = el('div', { class: 'carte-appli' }, el('div', { class: 'titre-appli' }, 'Le tableau des cas'), zoneCas);
    racine.append(
      el('div', { class: 'rangee atelier-barre' }, ongletA, ongletB, btnComparer),
      bandeau,
      el('div', { class: 'carte-appli atelier-bloc' }, codeLigne, espace, erreur, lecture),
      carteCmp, carteRes, zoneSim, carteCas);

    try {
      await chargerBlockly();
    } catch (e) {
      console.error(e);
      espace.replaceWith(el('div', { class: 'atelier-erreur' }, 'Les blocs n\'ont pas pu se charger. Recharge la page.'));
      return app;
    }

    let attente = null;
    app.ws = creerEspace(espace, { surChangement: () => { clearTimeout(attente); attente = setTimeout(() => app.relire(), 120); } });

    app.sim = creerSimulation(zoneSim, {
      source: R.deuxD6.source(), titre: 'Simuler la règle', pari: 'Ton pari : quel résultat sortira le plus souvent ?',
      surLancer: (i) => livre.signaler('lancer', i),
    });
    app.cmp = creerComparateur(zoneCmp, { series: [], surClic: (v) => app.choisir(v) });

    // --- Calcul d'une règle ---
    function calculerProg(p) {
      if (!p) return { erreur: 'Il n\'y a plus de bloc « On lance ». Sors-en un de la boîte « Dés »… ou recharge la page.' };
      try {
        const prep = preparer(p);
        const res = prep.calculer();
        return { prog: p, prep, res };
      } catch (e) {
        if (e instanceof ErreurProgramme) return { prog: p, erreur: e.message, id: e.id };
        console.error(e);
        return { prog: p, erreur: 'Oups, le calcul n\'a pas marché avec cette règle.' };
      }
    }

    /** Relit les blocs de l'espace, recalcule, redessine */
    app.relire = () => {
      const p = lireEspace(app.ws);
      app.progs[app.courante] = p ? sansId(p) : null;
      app.etats[app.courante] = etatEspace(app.ws);
      livre.garder(`etat${app.courante}`, app.etats[app.courante]);
      const r = calculerProg(p);
      app.resultats[app.courante] = r;
      signalerBloc(app.ws, r.erreur ? r.id : null, r.erreur);
      dessiner();
      app.signalerEtat();
    };

    app.etat = () => {
      const r = app.resultats[app.courante];
      return r && !r.erreur ? { prog: r.prog, prep: r.prep, res: r.res, regle: app.courante } : null;
    };
    app.signalerEtat = () => { const e = app.etat(); if (e) livre.signaler('regle', e); };

    function dessiner() {
      const r = app.resultats[app.courante];
      codeLigne.textContent = r && r.prog ? ligne(r.prog) : '';
      lecture.innerHTML = r && r.prog ? lire(r.prog).map((t) => `<p>${echapper(t)}</p>`).join('') : '';
      erreur.textContent = r && r.erreur ? `⚠ ${r.erreur}` : '';
      erreur.classList.toggle('cache', !(r && r.erreur));
      for (const c of [carteRes, carteCas, zoneSim]) c.classList.toggle('grise', !!(r && r.erreur));
      if (r && !r.erreur) {
        dessinerResultat(r);
        dessinerCas(r);
        const trop = r.res.valeurs.length > 150;
        zoneSim.classList.toggle('cache', trop);
        if (!trop) {
          app.sim.changerSource(r.prep.source(r.res), { titre: `Simuler : ${ligne(r.prog)}`, moyenne: enNombre(r.res.moyenne()) });
        }
        app.choisir(r.res.valeurs.includes(app.choisie) ? app.choisie : null);
      }
      dessinerComparaison();
    }

    function dessinerResultat(r) {
      const res = r.res;
      const m = res.moyenne();
      const tete = res.plusFrequentes();
      resume.innerHTML = `
        <div><b>${nombre(res.total)}</b> cas en tout${r.prep.relances.chaque || r.prep.relances.tout ? ' (en comptant les relances)' : ''}. Résultats de <b>${res.valeurs[0]}</b> à <b>${res.valeurs[res.valeurs.length - 1]}</b>.</div>
        <div>Moyenne exacte : ${m.d === 1 ? `<b>${m.n}</b>` : `${fractionHTML(m.n, m.d)} ≈ <b>${nombre(enNombre(m), 2)}</b>`}.</div>
        <div>Le plus fréquent : <b>${tete.join(', ')}</b> (${tc(res.chance(tete[0]))} ${tete.length > 1 ? 'chacun' : ''}).</div>`;
      const montrer = res.valeurs.slice(0, 80);
      chances.replaceChildren(...montrer.map((v) => el('button', {
        class: `petit puce-chance${tete.includes(v) ? ' en-tete' : ''}`, 'data-v': String(v), onclick: () => app.choisir(v === app.choisie ? null : v),
      }, el('b', {}, String(v)), el('span', { html: tc(res.chance(v)) }))),
      res.valeurs.length > 80 ? el('div', { class: 'proba-note' }, `… et ${res.valeurs.length - 80} autres résultats.`) : '');
    }

    // --- Tableau des cas : grille pour 2 dés, petites grilles (une par face du 1er dé) pour 3 dés ---
    function dessinerCas(r) {
      app.grilles = [];
      const des = r.prep.des;
      const relT = r.prep.relances.tout ? r.prep.relanceTout : null;
      const code = (v) => 2 * r.prep.calcul(v) + (relT && relT(v) ? 1 : 0);
      const valeurDe = (c) => Math.floor(c / 2);
      const toutes = [];
      const notes = [];
      if (r.prep.relances.chaque) notes.push('Le tableau montre le premier lancer, avant les relances : les cases n\'ont donc plus toutes la même chance.');
      if (relT) notes.push('↻ = ce cas fait tout relancer (au plus ' + r.prep.relances.tout.fois + ' fois).');
      const etiq = (c) => `${valeurDe(c)}${c % 2 ? '↻' : ''}`;
      if (des.length === 1) {
        const f = faces(des[0]);
        const vals = f.map((x) => code([x]));
        const min = Math.min(...vals.map(valeurDe)), max = Math.max(...vals.map(valeurDe));
        zoneCas.replaceChildren(el('div', { class: 'etiquette' }, `${nomDe(des[0])} : chaque face est un cas.`),
          el('table', { class: 'grille-table tm cas-un-de' },
            el('tr', {}, el('th', {}, 'face'), ...f.map((x) => el('th', { class: 'face-b' }, String(x)))),
            el('tr', {}, el('th', {}, 'résultat'), ...vals.map((c) => el('td', { 'data-v': String(valeurDe(c)), style: { background: couleurValeur(valeurDe(c), min, max) } }, etiq(c))))),
          ...notes.map((n) => el('p', { class: 'proba-note' }, n)));
        return;
      }
      const petit = (d) => faces(d).length;
      let grilles = [];
      if (des.length === 2 && petit(des[0]) <= 20 && petit(des[1]) <= 20) {
        grilles = [{ titre: `${nomDe(des[0])} en lignes, ${nomDe(des[1])} en colonnes`, deA: des[0], deB: des[1], f: (v) => code(v) }];
      } else if (des.length === 3 && petit(des[0]) <= 12 && petit(des[1]) <= 10 && petit(des[2]) <= 10) {
        grilles = faces(des[0]).map((a) => ({ titre: `1er dé = ${a}`, deA: des[1], deB: des[2], f: (v) => code([a, ...v]) }));
      } else {
        zoneCas.replaceChildren(el('p', {}, `${des.length} dés, ${nombre(r.prep.des.reduce((p, d) => p * faces(d).length, 1))} cas : c'est trop pour les dessiner. Le moteur les compte quand même tous, un par un.`));
        return;
      }
      for (const g of grilles) for (const a of faces(g.deA)) for (const b of faces(g.deB)) toutes.push(valeurDe(g.f([a, b])));
      const min = Math.min(...toutes), max = Math.max(...toutes);
      const boite = el('div', { class: `cas-grilles${grilles.length > 1 ? ' plusieurs' : ''}` });
      zoneCas.replaceChildren(
        el('div', { class: 'etiquette' }, grilles.length > 1 ? 'Une petite grille pour chaque face du 1er dé ; dedans, 2e dé en lignes, 3e dé en colonnes.' : 'Une case = un cas.'),
        boite, ...notes.map((n) => el('p', { class: 'proba-note' }, n)));
      for (const g of grilles) {
        const z = el('div', { class: 'cas-grille' });
        boite.append(z);
        app.grilles.push(creerGrille(z, {
          deA: g.deA, deB: g.deB, regle: { calcul: g.f }, titre: g.titre, nomA: grilles.length > 1 ? '2e' : undefined, nomB: grilles.length > 1 ? '3e' : undefined,
          etiquette: etiq, couleur: (c) => couleurValeur(valeurDe(c), min, max),
          surClic: ({ valeur }) => app.choisir(valeurDe(valeur) === app.choisie ? null : valeurDe(valeur)),
        }));
      }
    }

    /** Met une valeur en avant partout (puces, grilles, simulation, comparaison) */
    app.choisir = (v) => {
      app.choisie = v;
      for (const b of chances.querySelectorAll('.puce-chance')) b.setAttribute('aria-pressed', String(b.dataset.v === String(v)));
      for (const g of app.grilles || []) g.surligner(v === null ? null : (c) => Math.floor(c / 2) === v);
      for (const td of zoneCas.querySelectorAll('.cas-un-de td')) td.classList.toggle('surligne', v !== null && td.dataset.v === String(v));
      app.sim.surligner(v === null ? null : (x) => x === v);
      if (app.comparer) dessinerComparaison();
    };

    // --- Comparaison A / B, duel ---
    function resultatDe(k) {
      if (!app.resultats[k]) app.resultats[k] = calculerProg(app.progs[k]);
      return app.resultats[k];
    }
    function dessinerComparaison() {
      carteCmp.classList.toggle('cache', !app.comparer);
      if (!app.comparer) return;
      const a = resultatDe('A'), b = resultatDe('B');
      if (a.erreur || b.erreur) {
        app.cmp.changer([]);
        zoneDuel.innerHTML = `<p class="proba-note">Les deux règles doivent être finies pour être comparées${a.erreur ? ' (la règle A ne l\'est pas)' : ''}${b.erreur ? ' (la règle B ne l\'est pas)' : ''}.</p>`;
        return;
      }
      const series = [{ nom: `A : ${ligne(a.prog)}`, res: a.res, couleur: COULEURS_SERIES[0] }, { nom: `B : ${ligne(b.prog)}`, res: b.res, couleur: COULEURS_SERIES[1] }];
      app.cmp.changer(series);
      const v = app.choisie;
      app.cmp.choisir(v);
      app.cmp.zone(v === null ? null : (x) => x >= v);
      const d = duel(a.res, b.res);
      zoneDuel.innerHTML = `
        <div class="titre-appli">Le duel : on lance les deux règles, la plus grande gagne</div>
        <ul class="duel-liste">
          <li><span class="pastille" style="background:${COULEURS_SERIES[0]}"></span> A gagne : ${tc(d.a)}</li>
          <li><span class="pastille" style="background:${COULEURS_SERIES[1]}"></span> B gagne : ${tc(d.b)}</li>
          <li>Égalité : ${tc(d.egal)}</li>
        </ul>
        ${app.cmp.tableau(v, v === null ? null : (x) => x >= v, v === null ? '' : `au moins ${v}`)}
        ${v === null ? '<p class="proba-note">Touche une colonne pour comparer « faire ce nombre » et « au moins ce nombre ».</p>' : ''}`;
    }

    app.mettreComparaison = (oui) => {
      app.comparer = oui;
      btnComparer.setAttribute('aria-pressed', String(oui));
      racine.classList.toggle('compare', oui);
      if (oui && !app.progs.B) { app.progs.B = P.troisD6; app.resultats.B = null; }
      if (!oui && app.courante === 'B') app.montrerRegle('A');
      dessinerComparaison();
      livre.signaler('comparer', oui);
    };

    /** Affiche la règle A ou B dans l'espace de blocs */
    app.montrerRegle = (k, programme = null) => {
      if (k !== app.courante) {
        app.etats[app.courante] = etatEspace(app.ws);
        app.courante = k;
      }
      ongletA.setAttribute('aria-pressed', String(k === 'A'));
      ongletB.setAttribute('aria-pressed', String(k === 'B'));
      if (programme) { app.progs[k] = programme; app.etats[k] = null; }
      try {
        if (app.etats[k]) chargerEtat(app.ws, app.etats[k]);
        else chargerProgramme(app.ws, app.progs[k] || P.deuxD6);
      } catch (e) {
        console.warn('Blocs illisibles, on repart de 2D6', e);
        chargerProgramme(app.ws, P.deuxD6);
      }
      clearTimeout(attente);
      app.relire();
    };

    /** Charge un programme (depuis un « Montre-moi ») dans la règle A (ou B) */
    app.charger = (programme, k = 'A') => {
      if (k === 'B' && !app.comparer) app.mettreComparaison(true);
      bandeau.classList.add('cache');
      app.montrerRegle(k, programme);
    };
    app.chargerRecette = (id) => {
      const r = RECETTES[id];
      if (!r) return false;
      app.charger(recetteVersProgramme(r));
      bandeau.innerHTML = `🧩 Classique ouvert : <b>${echapper(r.nom)}</b> — ${echapper(r.texte)}. Change les blocs pour l'essayer autrement !`;
      bandeau.classList.remove('cache');
      return true;
    };

    // --- Départ : un classique demandé dans l'adresse, sinon le travail gardé, sinon 2D6 ---
    app.etats.A = livre.lire('etatA', null);
    app.etats.B = livre.lire('etatB', null);
    if (app.etats.B) {
      try { chargerEtat(app.ws, app.etats.B); const p = lireEspace(app.ws); app.progs.B = p ? sansId(p) : null; } catch (e) { app.etats.B = null; }
    }
    const recette = livre.params.get('recette');
    if (!(recette && app.chargerRecette(recette))) app.montrerRegle('A');
    return app;
  },

  actions: {
    charger(app, livre, d) { if (app.charger) app.charger(P[d.prog], d.regle || 'A'); },
    recette(app, livre, d) { if (app.chargerRecette) app.chargerRecette(d.id); },
    lancer1000(app) { app.sim && app.sim.lancer(1000); },
  },

  pages: [
    {
      chapitre: 'Les blocs',
      titre: 'L\'atelier',
      texte: `
        <p>Ici, c'est <b>toi</b> qui inventes les règles de dés, avec des <b>blocs</b> qu'on emboîte, comme dans Scratch.</p>
        <p>Le gros bloc marron, c'est ton <b>programme</b>. Il a trois étages :</p>
        <ul><li>🎲 <b>On lance</b> : quels dés on lance ;</li><li>🔁 <b>Relances</b> : si on relance certains dés (on peut laisser vide) ;</li><li>🏁 <b>Résultat</b> : ce qu'on calcule avec les dés.</li></ul>
        <button class="montre" data-action="charger" data-prog="deuxD6">Montre-moi deux D6 additionnés</button>
        <p>Dans le cadre des blocs, la <b>colonne de gauche</b> est la réserve : elle montre <b>tous les blocs</b>, rangés par famille (🎲 Dés, ➕ Calculs, 📚 Groupes, ❓ Si…, 🔁 Relances). Fais-la défiler pour les voir tous. Pour en prendre un, <b>glisse-le vers la droite</b> et pose-le dans un trou du programme marron. Pour mettre un bloc rond dans un trou rond (par exemple « le plus grand » dans le premier nombre d'un bloc « + »), amène son <b>bout gauche</b> sur le trou : quand le trou s'allume, lâche, il s'emboîte tout seul. Pour jeter un bloc, glisse-le dans la poubelle. Touche un nombre pour le changer.</p>
        <p>Sous les blocs, l'appli <b>relit ta règle en français</b> et l'écrit aussi en <b>une ligne</b>, comme un petit langage : <code>2D6 : somme</code>.</p>`,
    },
    {
      titre: 'Les dés',
      texte: `
        <p>Le bloc rouge dit <b>combien</b> de dés et <b>combien de faces</b> : « 3 × D6 », c'est trois dés à 6 faces.</p>
        <p>On peut <b>empiler</b> plusieurs blocs de dés et mélanger les sortes :</p>
        <button class="montre" data-action="charger" data-prog="melange">Montre-moi un D4, un D6 et un D8</button>
        <p>Les dés sont numérotés dans l'ordre de la pile : le premier dé est n°1, le suivant n°2…</p>
        <p>Pour chaque règle, le moteur écrit <b>tous les cas</b> (chaque face de chaque dé) et compte. Avec D4, D6 et D8, il y a 4 × 6 × 8 = <b>${R.melange.total}</b> cas. Les chances sont donc des fractions <b>exactes</b>.</p>`,
    },
    {
      titre: 'Somme, plus grand, plus petit',
      texte: `
        <p>Le bloc bleu <b>« la somme de tous les dés »</b> a un petit menu : <b>la somme</b>, <b>le plus grand</b>, <b>le plus petit</b> ou <b>celui du milieu</b>.</p>
        <p>Deux D20 et on garde <b>le plus grand</b> : c'est l'« avantage » des jeux de rôle.</p>
        <button class="montre" data-action="charger" data-prog="avantage">Montre-moi l'avantage</button>
        <p>Moyenne ${moy('avantage')} au lieu de 10,5 pour un seul D20. Le 20 sort ${tc(R.avantage.chance(20))} du temps, presque deux fois plus qu'avec un D20 (1/20).</p>
        <button class="montre" data-action="charger" data-prog="desavantage">Et avec le plus petit ?</button>`,
    },
    {
      titre: 'Calculer : plus, moins, fois',
      texte: `
        <p>Le bloc <b>« … + … »</b> calcule avec deux nombres. Son menu change le signe : <b>+</b>, <b>−</b> ou <b>×</b>.</p>
        <p>Une règle bizarre avec trois D6 : le plus petit, <b>plus</b> le plus grand, <b>moins</b> celui du milieu. En petit langage : <code>3D6 : petit + grand − moyen</code>.</p>
        <button class="montre" data-action="charger" data-prog="pgm">Montre-moi</button>
        <p>Surprise : le résultat va seulement de 1 à 6, comme un D6… mais ce n'est <b>pas</b> un D6 ! Le 3 et le 4 ont chacun ${tc(R.pgm.chance(3))}, le 1 et le 6 seulement ${tc(R.pgm.chance(1))}.</p>
        <p>Il y a aussi <b>« l'écart entre … et … »</b> : la différence, toujours positive.</p>
        <button class="montre" data-action="charger" data-prog="ecart">Montre-moi l'écart entre deux D6</button>`,
    },
    {
      titre: 'Garder les meilleurs',
      texte: `
        <p>Les blocs violets sont des <b>groupes de dés</b> : « tous les dés », « les 3 plus grands de… », « … rangés du plus petit au plus grand ».</p>
        <p>Pour créer un héros, on lance <b>4 D6</b>, on garde <b>les 3 plus grands</b>, et on additionne :</p>
        <button class="montre" data-action="charger" data-prog="quatreD6">Montre-moi 4D6 sans le plus petit</button>
        <p>Il y a ${nombre(R.quatreD6.total)} cas. Moyenne exacte : ${tc(R.quatreD6.moyenne())}, au lieu de ${moy('troisD6')} avec 3D6.</p>
        <p>Le groupe « rangés » sert avec le bloc <b>« le dé n° … de … »</b> : le dé n°1 des dés rangés, c'est le plus petit.</p>`,
    },
    {
      titre: 'Compter les 6, les doubles',
      texte: `
        <p>« <b>Combien de dés font 6</b> » compte les dés. Avec 5 D6 :</p>
        <button class="montre" data-action="charger" data-prog="six">Montre-moi combien de 6 avec 5 D6</button>
        <p>Aucun 6 : ${tc(R.six.chance(0))}. Au moins un 6 : ${tc(R.six.auMoins(1))}. Cinq 6 : ${tc(R.six.chance(5))}.</p>
        <p>Le bloc orange « <b>il y a un double</b> » répond vrai si deux dés font pareil. Il sert dans les questions, page suivante.</p>`,
    },
    {
      titre: 'Si… alors… sinon',
      texte: `
        <p>Le bloc orange <b>« si … alors … sinon … »</b> choisit entre deux nombres selon une question.</p>
        <p>Le « coup critique » : on lance un D20 ; <b>si</b> le dé fait 20, <b>alors</b> ça vaut 30, <b>sinon</b> ça vaut le dé.</p>
        <button class="montre" data-action="charger" data-prog="critique">Montre-moi le coup critique</button>
        <p>Avec deux D6 : si on fait un double, la somme compte double.</p>
        <button class="montre" data-action="charger" data-prog="double">Montre-moi le double qui compte double</button>
        <p>Le double 6 vaut 12 × 2 = <b>24</b> : il arrive ${tc(R.double.chance(24))} du temps, et la moyenne passe de 7 à ${moy('double')}.</p>`,
    },
    {
      titre: 'Relancer',
      texte: `
        <p>Les blocs verts <b>relancent</b>. « <b>Relancer chaque dé qui fait 1</b> » : un dé qui tombe sur 1 est relancé.</p>
        <button class="montre" data-action="charger" data-prog="relanceUn">Montre-moi 3D6 en relançant les 1</button>
        <p>Moyenne : ${moy('relanceUn')} au lieu de 10,5.</p>
        <div class="encadre attention">Une règle « on relance <b>jusqu'à</b> ce que… » pourrait ne jamais s'arrêter ! Alors l'atelier coupe : on relance <b>au plus ${MAX_RELANCES} fois</b> (c'est écrit sur le bloc). Au bout, on <b>garde le dernier lancer</b>, même s'il ne plaît pas. Le calcul exact suit cette règle à la lettre, et la lecture en français le dit.</div>
        <p>« <b>Tout relancer si</b> … » relance tous les dés. Avec un D6 relancé tant qu'on n'a pas 6 :</p>
        <button class="montre" data-action="charger" data-prog="relanceTout">Montre-moi le 6 à force de relancer</button>
        <p>Le 6 sort : ${tc(UN_D6_RELANCE(1))} avec 1 relance, ${tc(UN_D6_RELANCE(2))} avec 2, ${tc(UN_D6_RELANCE(3))} avec 3. Change le nombre sur le bloc pour voir.</p>`,
    },
    {
      titre: 'Le tableau des cas',
      texte: `
        <p>Sous les chances, le <b>tableau des cas</b> montre ce que donne ta règle pour <b>chaque</b> lancer possible.</p>
        <ul><li>avec <b>2 dés</b> : une grille, le 1er dé en lignes, le 2e en colonnes ;</li>
        <li>avec <b>3 dés</b> : une petite grille pour chaque face du 1er dé ;</li>
        <li>avec plus de dés, il y a trop de cases à dessiner, mais le moteur les compte quand même toutes.</li></ul>
        <button class="montre" data-action="charger" data-prog="pgm">Montre-moi les petites grilles de 3D6</button>
        <p>Touche une case, ou un résultat dans « Les chances exactes » : toutes les cases qui donnent ce résultat s'allument. Compte-les : c'est le haut de la fraction !</p>
        <p>Et la simulation lance <b>vraiment</b> les dés au hasard. Plus on lance, plus les barres collent aux contours exacts.</p>
        <button class="montre" data-action="lancer1000">Lance 1 000 fois</button>`,
    },
    {
      chapitre: 'Comparer',
      titre: 'Deux règles face à face',
      texte: `
        <p>Le bouton <b>⚖ Comparer deux règles</b> ouvre une <b>règle B</b>. Les onglets « Règle A » et « Règle B » choisissent celle que tu modifies.</p>
        <button class="montre" data-action="comparer">Montre-moi 3D6 contre 4D6 sans le plus petit</button>
        <p>Le comparateur met les deux courbes côte à côte, et calcule le <b>duel</b> : on lance les deux règles, la plus grande gagne.</p>
        <ul><li>3D6 gagne : ${tc(DUEL_3D6_4D6.a)} ;</li><li>4D6 sans le plus petit gagne : ${tc(DUEL_3D6_4D6.b)} ;</li><li>égalité : ${tc(DUEL_3D6_4D6.egal)}.</li></ul>
        <p>Touche une colonne pour comparer « faire ce nombre » et « au moins ce nombre ».</p>`,
      actions: {
        comparer(app) { if (!app.charger) return; app.charger(P.troisD6, 'A'); app.charger(P.quatreD6, 'B'); },
      },
    },
    pageDefi({
      cle: 'sept', titre: 'Défi : le 7 avec trois dés',
      enonce: 'Fais une règle avec <b>3 dés</b> où le <b>7</b> sort <b>plus souvent que tout autre résultat</b> (tout seul en tête).',
      indice: 'Avec trois D6 additionnés, la bosse est au milieu de 3 et 18, vers 10 et 11. Il faut la faire glisser vers 7 : des dés plus petits ? Enlever un nombre ? Garder seulement deux dés ?',
    }),
    pageDefi({
      cle: 'quinze', titre: 'Défi : mieux que 3D6',
      enonce: `Avec 3D6, faire <b>au moins 15</b> a ${tc(R.troisD6.auMoins(15))}. Fais <b>mieux</b>, avec seulement des D6, <b>sans bloc « nombre »</b> dans le résultat, et un résultat qui reste <b>entre 3 et 18</b>.`,
      indice: 'Lance un dé de plus… mais il ne faut pas dépasser 18. Les blocs violets « les 3 plus grands » peuvent aider.',
    }),
    pageDefi({
      cle: 'douze', titre: 'Défi : un D12 avec deux D6',
      enonce: 'Avec exactement <b>deux D6</b>, fabrique un dé juste de <b>1 à 12</b> : chaque nombre doit avoir <b>la même chance</b>.',
      indice: 'La somme de deux D6 ne marche pas (le 7 sort trop). Et si le 2e dé servait seulement à choisir « petit » (1 à 6) ou « grand » (7 à 12) ? Essaie « si le dé n°2 ≥ 4 alors le dé n°1 + 6 sinon le dé n°1 ».',
    }),
    pageDefi({
      cle: 'duel', titre: 'Défi : battre 3D6 en duel',
      enonce: 'Fais une règle avec <b>au plus 3 D6</b>, un résultat <b>entre 3 et 18</b>, qui fait <b>plus que 3D6</b> plus d\'une fois sur deux.',
      indice: 'Les relances, ou garder le plus grand dé et le compter plusieurs fois… Le bouton ⚖ te montre le duel en détail.',
    }),
    pageDefi({
      cle: 'six', titre: 'Défi : le 6 une fois sur deux',
      enonce: 'Avec <b>un seul D6</b>, et un résultat qui reste le dé lui-même, fais que le <b>6</b> sorte <b>au moins une fois sur deux</b>.',
      indice: 'Seules les relances ont le droit d\'aider. Combien de relances faut-il au plus ?',
    }),
    {
      chapitre: 'Classiques',
      titre: 'Ouvrir un classique',
      texte: () => `
        <p>Tous les dés célèbres du <a href="livre.html?l=probabilites/classiques">livre des classiques</a> s'ouvrent ici, en blocs. Touche-en un, puis change-le !</p>
        <div class="atelier-recettes">${Object.values(RECETTES).map((r) => `<button class="montre" data-action="recette" data-id="${r.id}">${echapper(r.nom)}</button>`).join(' ')}</div>
        <p>Le D100 (deux D10, dizaines et unités) donne un programme étonnant : regarde comment le « 10 » devient 0, et comment « 0 et 0 » devient 100.</p>
        <p>10D10 a 10 milliards de cas : pour la somme, le moteur sait avancer dé par dé. Mais si tu changes la règle, il te dira gentiment que c'est trop de cas.</p>`,
    },
  ],
};
