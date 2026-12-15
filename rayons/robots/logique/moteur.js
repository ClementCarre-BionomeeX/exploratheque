// SPDX-License-Identifier: LGPL-3.0-or-later
// Le moteur du labo de logique : des 0 et des 1 qui passent de porte en porte, pas à pas dans le temps.
// Module pur (aucun document) : on peut l'importer dans Node pour les tests.
//
// UN SCHÉMA : { pieces: [{ id, type, x, y, nom?, v?, largeur?, boite? }], fils: [{ de: [id, broche], vers: [id, broche] }] }
//   types de pièces :
//     'interrupteur' : une entrée qu'on règle à la main ; nom = 'A', 'B'… (devient une entrée de la boîte) ;
//                      largeur = nombre de fils (1 par défaut ; 4 ou 8 = un BUS), v = le nombre porté (0 … 2^largeur − 1)
//     'horloge'      : une entrée qui change toute seule à chaque tic (tic : monte à 1, tac : redescend à 0)
//     'lampe'        : une sortie qu'on regarde ; nom = 'S', 'Q'… (devient une sortie de la boîte) ; largeur comme ci-dessus
//     'non', 'et', 'ou', 'nonet', 'nonou', 'oux' : les portes de base (PORTES ci-dessous), un fil par broche
//     'regrouper'    : largeur fils (broches '0', '1'… : '0' = le chiffre des unités) → un bus 'S'
//     'separer'      : un bus 'A' → largeur fils ('0', '1'…)
//     'boite'        : une boîte construite avant (boite = son nom dans la bibliothèque)
//   broches : les entrées d'une porte s'appellent 'A', 'B' ; sa sortie 'S'. Une boîte a les noms de ses interrupteurs
//   (entrées) et de ses lampes (sorties). Interrupteurs et horloge ont une sortie 'S' ; une lampe a une entrée 'A'.
//   Une entrée ne reçoit qu'un fil ; une sortie peut en envoyer plusieurs. Une entrée sans fil vaut 0.
//   Un fil relie deux broches de même largeur (un bus de 4 sur une entrée de 4).
//
// UNE BOÎTE (définition) : { nom, entrees: ['A', 'B'], sorties: ['S'], largeurs: {A: 1, …}, schema }
//   entrees / sorties : les noms des interrupteurs / lampes de son schéma, de haut en bas.
//   Une boîte peut contenir d'autres boîtes (registre fait de bascules, compteur fait de bascules et de portes…).
//
// LE TEMPS (choix C-L1, voir rayons/robots/QUESTIONS.md) :
//   - un PAS = chaque porte regarde ses entrées et calcule sa sortie, toutes en même temps (« un temps de porte ») ;
//   - STABILISER = refaire des pas jusqu'à ce que plus rien ne bouge (au plus `max` pas) ; si ça bouge encore,
//     le circuit « oscille » (exemple : une porte NON branchée sur elle-même) et on le dit ;
//   - les valeurs restent d'un instant à l'autre : un circuit qui se reboucle sur lui-même SE SOUVIENT (la mémoire).
//   Un « instant » du chronogramme = on règle les entrées (et l'horloge), puis on stabilise.
//
// LA VITESSE (choix C-L2) :
//   - tout se déplie UNE fois à la compilation en portes de base ; la simulation ne recalcule que les portes dont une
//     entrée vient de changer (« par événements ») : le résultat est le même que tout recalculer, en bien plus rapide ;
//   - une boîte SANS boucle (sans mémoire) et d'au plus 8 fils d'entrée, une fois testée, devient une « boîte rapide » :
//     sa table de vérité est calculée une fois, et elle répond en UN temps de porte (option `rapide` de compiler).
//     C'est un modèle utile (le livre le dit) : elle répond pareil, juste plus vite.
//   - une boîte SANS boucle de plus de 8 fils d'entrée (additionneur de 8 bits : 17 fils, UAL : 18, sélecteur : 34)
//     devient un « bloc » (vague 2, choix C-L14) : ses portes sont rangées une fois dans l'ordre (chacune après celles
//     qui la nourrissent) et calculées d'une traite, en UN temps de porte vu de dehors. Les boîtes rapides qu'elle
//     contient restent des tables : un ADD-8 fait de deux ADD-4, c'est deux blocs de quatre tables.
//
//   - une boîte À MÉMOIRE dont le niveau a réussi le juge et qui porte un « modèle » (vague 3, choix C-L30 : la case
//     de mémoire, les RAM de 4, 16, 64 et 256 cases) devient une « mémoire rapide » : un tableau de cases et une
//     fonction qui écrit au tic (horloge qui monte, si E vaut 1) et lit la case AD, en UN temps de porte vu de
//     dehors, au lieu de milliers de bascules. modele = { type: 'memoire', ad: bits d'adresse, parle: entrée L ? }.
//     Une boîte qui contient une boîte à mémoire a elle aussi de la mémoire : elle ne devient jamais une table.
//   - un PÉRIPHÉRIQUE (étape A du processeur labyrinthe, choix C-L62) : une boîte d'usine scellée dont l'intérieur
//     n'est pas fait de portes mais d'un petit modèle (modele = { type: 'labyrinthe' } : logique/souris.js). Comme une
//     mémoire rapide : ses ordres (AV, TG, TD) agissent quand l'horloge monte, sa réponse S suit la question Q.
//     sim.peripherique(id) : son état (la souris), pour le dessiner ou lui donner un autre labyrinthe.
//     Le processeur v2 (étape B) a deux périphériques de plus, faits pareil (logique/peripheriques2.js) :
//     le DÉ (modele = { type: 'de' } : N, T → S) et le LABYRINTHE-2 (modele = { type: 'labyrinthe2' } : C, A, Q, CA, MQ → S).
//
// API :
//   PORTES, broches(piece, boites), definirBoite(nom, schema), copier(x)
//   compiler(schema, boites, { rapide, tables, memoires })  → Simulation (tables : boîtes rapides déjà calculées ;
//     memoires : sans rapide, tout est déplié porte par porte SAUF les mémoires rapides : le processeur « en portes »)
//   sim.regler(id, v) / sim.horloge(v) / sim.reglerNoms({A: 1, H: 0})
//   sim.pas() → nombre de nœuds changés ; sim.stabiliser(max) → { stable, pas }
//   sim.lire(id, broche) (nombre) ; sim.lampe(id) ; sim.lampes() → {S: 1, Q: 9} ; sim.valeursFils()
//   sim.memoire(id) : les cases (Uint8Array) d'une boîte à mémoire rapide posée sur le plan (sinon null) ;
//   sim.remplirMemoire(id, valeurs) : les remplit (puis stabiliser) ; sim.peripherique(id) : l'état d'un périphérique
//   tableVerite(def, boites) ; derouler(def, boites, suite) ; compterPortes(def, boites) ; premiereErreur(lignes, f)
//   lignesVerite(def, boites, cas, options) : comme tableVerite, mais seulement pour la liste de cas donnée
//   evaluateur(def, boites) : pour une boîte sans boucle, une fonction (entrees) → sorties calculée d'une traite
//   sansBoucle(def, boites) : vrai si la boîte n'a pas de mémoire (aucune boucle)

import { creerSouris, reponse as reponseSouris, agir as agirSouris } from './souris.js';
import { creerDe, valeurDe, tirer, creerLab2, reponse2, agir2 } from './peripheriques2.js';

export const PORTES = {
  non: { nom: 'NON', entrees: ['A'], f: (a) => 1 - a },
  et: { nom: 'ET', entrees: ['A', 'B'], f: (a, b) => a & b },
  ou: { nom: 'OU', entrees: ['A', 'B'], f: (a, b) => a | b },
  nonet: { nom: 'NON-ET', entrees: ['A', 'B'], f: (a, b) => 1 - (a & b) },
  nonou: { nom: 'NON-OU', entrees: ['A', 'B'], f: (a, b) => 1 - (a | b) },
  oux: { nom: 'OU exclusif', entrees: ['A', 'B'], f: (a, b) => a ^ b },
};

const largeurDe = (p) => Math.max(1, Math.min(8, p.largeur || 1));
const chiffres = (n) => Array.from({ length: n }, (_, k) => String(k));

/** Les broches d'une pièce : { entrees: [...], sorties: [...], largeurs: { broche: nombre de fils } } */
export function broches(piece, boites = {}) {
  const w = largeurDe(piece);
  if (PORTES[piece.type]) return { entrees: PORTES[piece.type].entrees, sorties: ['S'], largeurs: {} };
  if (piece.type === 'interrupteur') return { entrees: [], sorties: ['S'], largeurs: { S: w } };
  if (piece.type === 'horloge') return { entrees: [], sorties: ['S'], largeurs: {} };
  if (piece.type === 'lampe') return { entrees: ['A'], sorties: [], largeurs: { A: w } };
  if (piece.type === 'regrouper') return { entrees: chiffres(w), sorties: ['S'], largeurs: { S: w } };
  if (piece.type === 'separer') return { entrees: ['A'], sorties: chiffres(w), largeurs: { A: w } };
  if (piece.type === 'boite') {
    const d = boites[piece.boite];
    return d ? { entrees: d.entrees, sorties: d.sorties, largeurs: d.largeurs || {} } : { entrees: [], sorties: [], largeurs: {} };
  }
  return { entrees: [], sorties: [], largeurs: {} };
}
/** Nombre de fils d'une broche */
export const largeurBroche = (piece, br, boites) => broches(piece, boites).largeurs[br] || 1;

/** Trie les pièces de haut en bas (puis de gauche à droite) : l'ordre des broches d'une boîte */
const deHautEnBas = (a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0);

/** Une boîte à partir d'un schéma : ses interrupteurs deviennent ses entrées, ses lampes ses sorties. */
export function definirBoite(nom, schema, extra = {}) {
  const ent = schema.pieces.filter((p) => p.type === 'interrupteur').sort(deHautEnBas);
  const sor = schema.pieces.filter((p) => p.type === 'lampe').sort(deHautEnBas);
  const largeurs = {};
  for (const p of [...ent, ...sor]) if (largeurDe(p) > 1) largeurs[p.nom] = largeurDe(p);
  // l'état (v) des interrupteurs ne fait pas partie de la boîte
  const sch = copier(schema);
  for (const p of sch.pieces) delete p.v;
  return { ...extra, nom, entrees: ent.map((p) => p.nom), sorties: sor.map((p) => p.nom), largeurs, schema: sch };
}

export const copier = (x) => JSON.parse(JSON.stringify(x));

/**
 * Déplie un schéma en portes de base.
 * Chaque fil (un seul bit) du circuit déplié est un « nœud » ; deux nœuds qui sont le même fil (l'entrée d'une boîte
 * et ce qui la nourrit, par exemple) sont fusionnés (union-find). Le nœud 0 vaut toujours 0 (les entrées sans fil).
 */
export function compiler(schema, boites = {}, { rapide = false, tables: dejaCalculees = null, memoires: seulementMemoires = false } = {}) {
  let n = 1;
  const parent = [0];
  const nouveau = () => { parent.push(n); return n++; };
  const trouver = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const unir = (a, b) => { a = trouver(a); b = trouver(b); if (a === b) return; if (a === 0) parent[b] = 0; else parent[a] = b; };
  const unirTout = (as, bs) => as.forEach((a, k) => unir(a, bs[k] ?? 0));
  const portes = []; // { f | table, ent: [nœuds], sor: [nœuds] }
  const sources = {}; // id (du haut) → [nœuds]
  const horloges = [];
  const haut = { sorties: {}, entrees: {} };
  const memoires = [], memoiresHaut = {}; // les mémoires rapides : nombre de cases de chacune ; id du haut → numéro
  // memoires (sans rapide) : tout porte par porte, SAUF les mémoires rapides (pour remplir la RAM d'un processeur déplié)
  const tables = dejaCalculees || (rapide ? tablesRapides(boites) : seulementMemoires ? tablesMemoires(boites) : {});

  function deplier(sch, liens, pile) {
    const sorties = {}; // id → { broche: [nœuds] }
    for (const p of sch.pieces) {
      const b = broches(p, boites);
      sorties[p.id] = {};
      for (const s of b.sorties) sorties[p.id][s] = Array.from({ length: b.largeurs[s] || 1 }, nouveau);
      if (p.type === 'interrupteur') {
        if (liens) unirTout(sorties[p.id].S, liens[p.nom] || []);
        else sources[p.id] = sorties[p.id].S;
      }
      if (p.type === 'horloge') { horloges.push(sorties[p.id].S[0]); if (!liens) sources[p.id] = sorties[p.id].S; }
    }
    const index = {};
    for (const f of sch.fils) index[`${f.vers[0]}|${f.vers[1]}`] = f;
    const entree = (id, br, w) => {
      const f = index[`${id}|${br}`];
      const src = f && sorties[f.de[0]] && sorties[f.de[0]][f.de[1]];
      return Array.from({ length: w }, (_, k) => (src && src[k] !== undefined ? src[k] : 0));
    };
    const sortiesBoite = {};
    for (const p of sch.pieces) {
      const b = broches(p, boites);
      const ent = b.entrees.map((br) => entree(p.id, br, b.largeurs[br] || 1));
      if (PORTES[p.type]) portes.push({ f: PORTES[p.type].f, ent: ent.map((e) => e[0]), sor: [sorties[p.id].S[0]] });
      else if (p.type === 'lampe') sortiesBoite[p.nom] = ent[0];
      else if (p.type === 'regrouper') unirTout(sorties[p.id].S, ent.map((e) => e[0]));
      else if (p.type === 'separer') b.sorties.forEach((s, k) => unir(sorties[p.id][s][0], ent[0][k] ?? 0));
      else if (p.type === 'boite') {
        const d = boites[p.boite];
        if (!d || pile.includes(p.boite)) continue; // boîte inconnue, ou boîte qui se contient elle-même : ignorée
        const t = tables[p.boite];
        if (t && t.modele) {
          // une mémoire rapide : ses entrées, puis l'horloge (comme celles cachées dans les bascules)
          const h = nouveau(); horloges.push(h);
          const g = { mem: { ...t.modele, k: memoires.length }, ent: [...ent.flat(), h], sor: d.sorties.flatMap((s) => sorties[p.id][s]) };
          memoires.push(t.modele.type === 'memoire' ? t.modele.n : { peripherique: t.modele.type });
          if (!liens) memoiresHaut[p.id] = g.mem.k;
          portes.push(g);
        } else if (t && t.bloc) {
          portes.push({ bloc: t.bloc, ent: ent.flat(), sor: d.sorties.flatMap((s) => sorties[p.id][s]) });
        } else if (t) {
          portes.push({ table: t, ent: ent.flat(), sor: d.sorties.flatMap((s) => sorties[p.id][s]) });
        } else {
          const l = {};
          d.entrees.forEach((br, k) => { l[br] = ent[k]; });
          const dedans = deplier(d.schema, l, [...pile, p.boite]);
          for (const s of d.sorties) unirTout(sorties[p.id][s], dedans[s] || []);
        }
      }
      if (!liens) {
        haut.sorties[p.id] = sorties[p.id];
        haut.entrees[p.id] = Object.fromEntries(b.entrees.map((br, k) => [br, ent[k]]));
      }
    }
    if (!liens) haut.fils = sch.fils.map((f) => (sorties[f.de[0]] && sorties[f.de[0]][f.de[1]]) || [0]);
    return sortiesBoite;
  }
  deplier(schema, null, []);
  const T = trouver;
  const carte = (o) => Object.fromEntries(Object.entries(o).map(([id, br]) => [id, Object.fromEntries(Object.entries(br).map(([b, v]) => [b, v.map(T)]))]));
  const net = {
    portes: portes.map((g) => ({ ...g, ent: g.ent.map(T), sor: g.sor.map(T) })),
    sources: Object.fromEntries(Object.entries(sources).map(([k, v]) => [k, v.map(T)])),
    horloges: [...new Set(horloges.map(T))],
    sorties: carte(haut.sorties),
    entrees: carte(haut.entrees),
    fils: (haut.fils || []).map((v) => v.map(T)),
    taille: n,
    memoires,
    memoiresHaut,
  };
  net.lecteurs = Array.from({ length: n }, () => []);
  net.portes.forEach((g, i) => { for (const k of new Set(g.ent)) net.lecteurs[k].push(i); });
  return new Simulation(net, schema);
}

/** Valeur (nombre) d'une liste de nœuds : le nœud 0 de la liste est le chiffre des unités */
const nombreDe = (v, noeuds) => noeuds.reduce((s, k, i) => s + (v[k] << i), 0);

/**
 * Ce que calcule une porte (à partir des valeurs v) : un 0/1 (porte de base), un nombre dont les bits sont les sorties
 * (table), ou un tableau de 0/1 (bloc). bitDe(g, r, j) : le j-ième fil de sortie.
 */
function calculer(g, v, mems) {
  if (g.f) return g.ent.length === 1 ? g.f(v[g.ent[0]]) : g.f(v[g.ent[0]], v[g.ent[1]]);
  if (g.table) return g.table[nombreDe(v, g.ent)];
  if (g.mem) {
    const t = g.mem.type;
    return t === 'memoire' ? calculerMemoire(g, v, mems[g.mem.k]) : t === 'labyrinthe' ? calculerSouris(g, v, mems[g.mem.k])
      : t === 'de' ? calculerDe(g, v, mems[g.mem.k]) : calculerLab2(g, v, mems[g.mem.k]);
  }
  return calculerBloc(g.bloc, v, g.ent);
}
const bitDe = (g, r, j) => (g.f ? r : g.table || g.mem ? (r >> j) & 1 : r[j]);

/** Les bits d'entrée [de, de + w) d'une porte, lus comme un nombre */
const bitsEntree = (v, ent, de, w) => { let x = 0; for (let i = 0; i < w; i++) x |= v[ent[de + i]] << i; return x; };

/**
 * Une mémoire rapide (choix C-L30) : au moment où l'horloge MONTE (le tic), si E vaut 1, la case AD prend D ;
 * la sortie S montre toujours la case AD (ou 0 si la mémoire a une entrée L, « parler », qui vaut 0).
 * etat = { cases: Uint8Array, h: dernière valeur vue de l'horloge }.
 */
function calculerMemoire(g, v, etat) {
  const m = g.mem, e = g.ent;
  const ad = m.ad ? bitsEntree(v, e, m.oAD, m.ad) : 0;
  const h = v[e[e.length - 1]];
  if (h && !etat.h && v[e[m.oE]]) etat.cases[ad] = bitsEntree(v, e, m.oD, 8);
  etat.h = h;
  return m.oL >= 0 && !v[e[m.oL]] ? 0 : etat.cases[ad];
}

/**
 * Le périphérique labyrinthe (souris.js) : au tic (l'horloge monte), les ordres AV, TG, TD ; la sortie S est toujours
 * la réponse du capteur à la question Q. etat = { souris, h }.
 */
function calculerSouris(g, v, etat) {
  const m = g.mem, e = g.ent;
  const h = v[e[e.length - 1]];
  if (h && !etat.h) agirSouris(etat.souris, { AV: v[e[m.oAV]], TG: v[e[m.oTG]], TD: v[e[m.oTD]] });
  etat.h = h;
  return reponseSouris(etat.souris, bitsEntree(v, e, m.oQ, 4));
}

/** Le dé (peripheriques2.js) : au tic, si T vaut 1, il roule ; S = un nombre de 0 à N. etat = { de, h } */
function calculerDe(g, v, etat) {
  const m = g.mem, e = g.ent;
  const h = v[e[e.length - 1]];
  const n = bitsEntree(v, e, m.oN, 8);
  if (h && !etat.h && v[e[m.oT]]) tirer(etat.de);
  etat.h = h;
  return valeurDe(etat.de, n);
}
/** Le labyrinthe-2 (peripheriques2.js) : au tic, CA casse, MQ marque ; S répond à la question Q. etat = { lab, h } */
function calculerLab2(g, v, etat) {
  const m = g.mem, e = g.ent;
  const h = v[e[e.length - 1]];
  const c = bitsEntree(v, e, m.oC, 8), a = bitsEntree(v, e, m.oA, 8);
  if (h && !etat.h) agir2(etat.lab, { c, a, CA: v[e[m.oCA]], MQ: v[e[m.oMQ]] });
  etat.h = h;
  etat.lab.c = c;
  return reponse2(etat.lab, c, a, bitsEntree(v, e, m.oQ, 2));
}

/** Le modèle d'une boîte à mémoire : où sont ses entrées AD, D, E, L (en nombre de fils depuis le début) */
function modeleDe(d) {
  const m = d.modele;
  if (!m) return null;
  const lg = d.largeurs || {};
  const off = {}; let x = 0;
  for (const nm of d.entrees) { off[nm] = x; x += lg[nm] || 1; }
  if (m.type === 'labyrinthe') {
    if (!['AV', 'TG', 'TD', 'Q'].every((nm) => nm in off) || (lg.Q || 1) !== 4 || d.sorties.join() !== 'S' || (lg.S || 1) !== 8) return null;
    return { type: 'labyrinthe', oAV: off.AV, oTG: off.TG, oTD: off.TD, oQ: off.Q };
  }
  const sortie8 = d.sorties.join() === 'S' && (lg.S || 1) === 8;
  if (m.type === 'de') {
    if (!sortie8 || (lg.N || 1) !== 8 || !('T' in off) || !('N' in off)) return null;
    return { type: 'de', oN: off.N, oT: off.T };
  }
  if (m.type === 'labyrinthe2') {
    if (!sortie8 || !['C', 'A', 'Q', 'CA', 'MQ'].every((nm) => nm in off) || (lg.C || 1) !== 8 || (lg.A || 1) !== 8 || (lg.Q || 1) !== 2) return null;
    return { type: 'labyrinthe2', oC: off.C, oA: off.A, oQ: off.Q, oCA: off.CA, oMQ: off.MQ };
  }
  if (m.type !== 'memoire') return null;
  const ad = m.ad || 0;
  // la boîte doit avoir les bonnes broches (sinon on la calcule porte par porte, comme les autres)
  if (!('D' in off) || (lg.D || 1) !== 8 || !('E' in off) || d.sorties.join() !== 'S' || (lg.S || 1) !== 8) return null;
  if (ad && (!('AD' in off) || (lg.AD || 1) !== ad)) return null;
  if (m.parle && !('L' in off)) return null;
  return { type: 'memoire', ad, n: 2 ** ad, oAD: ad ? off.AD : -1, oD: off.D, oE: off.E, oL: m.parle ? off.L : -1 };
}

/** Un bloc : on recopie ses entrées, on calcule ses portes dans l'ordre, on lit ses sorties (une copie). */
function calculerBloc(b, v, ent) {
  const w = b.v;
  for (let i = 0; i < ent.length; i++) w[b.entrees[i]] = v[ent[i]];
  for (const g of b.ordre) {
    const r = calculer(g, w);
    for (let j = 0; j < g.sor.length; j++) { const s = g.sor[j]; if (s !== 0) w[s] = bitDe(g, r, j); }
  }
  const out = new Uint8Array(b.sorties.length);
  for (let i = 0; i < out.length; i++) out[i] = w[b.sorties[i]];
  return out;
}

/** Les portes d'un circuit sans boucle, rangées pour que chacune vienne après celles qui la nourrissent */
function ordreTopologique(net) {
  const { portes, lecteurs } = net;
  const ecrivain = new Map();
  portes.forEach((g, i) => { for (const s of g.sor) if (s !== 0) ecrivain.set(s, i); });
  const attend = portes.map((g) => new Set(g.ent.filter((k) => ecrivain.has(k)).map((k) => ecrivain.get(k))).size);
  const pret = [], ordre = [];
  attend.forEach((x, i) => { if (!x) pret.push(i); });
  while (pret.length) {
    const i = pret.pop();
    ordre.push(i);
    const vus = new Set();
    for (const s of portes[i].sor) for (const j of lecteurs[s] || []) if (!vus.has(j)) { vus.add(j); if (--attend[j] === 0) pret.push(j); }
  }
  return ordre.length === portes.length ? ordre.map((i) => portes[i]) : null;
}

/** Le bloc d'une boîte sans boucle (tables : les boîtes rapides de dedans, déjà calculées) ; null si impossible */
function blocDe(d, boites, tables) {
  const sim = compiler(d.schema, boites, { tables });
  const net = sim.net;
  if (net.horloges.length) return null;
  const ordre = ordreTopologique(net);
  if (!ordre) return null;
  const parNom = {};
  for (const p of d.schema.pieces) parNom[`${p.type}:${p.nom}`] = p.id;
  const entrees = d.entrees.flatMap((nm) => net.sources[parNom[`interrupteur:${nm}`]] || []);
  const sorties = d.sorties.flatMap((nm) => (net.entrees[parNom[`lampe:${nm}`]] || {}).A || []);
  return { v: new Uint8Array(net.taille), ordre, entrees, sorties };
}

export class Simulation {
  constructor(net, schema) {
    this.net = net;
    this.schema = schema;
    this.v = new Uint8Array(net.taille);
    this.temps = 0; // nombre de pas joués
    this.aFaire = null; // null = toutes les portes au premier pas
    const neuf = { labyrinthe: () => ({ souris: creerSouris(), h: 0 }), de: () => ({ de: creerDe(), h: 0 }), labyrinthe2: () => ({ lab: creerLab2(), h: 0 }) };
    this.mems = (net.memoires || []).map((n) => (typeof n === 'number' ? { cases: new Uint8Array(n), h: 0 } : neuf[n.peripherique]()));
    for (const p of schema.pieces) if ((p.type === 'interrupteur' || p.type === 'horloge') && p.v) this.regler(p.id, p.v);
  }
  poser(k, b) {
    if (k === 0 || this.v[k] === b) return;
    this.v[k] = b;
    if (this.aFaire !== null) for (const j of this.net.lecteurs[k]) this.aFaire.add(j);
  }
  /** Règle une entrée du haut (interrupteur ou horloge) : un nombre (un bus de 4 fils reçoit 0 à 15) */
  regler(id, val) {
    const ks = this.net.sources[id];
    if (ks) ks.forEach((k, i) => this.poser(k, (val >> i) & 1));
  }
  /** Toutes les horloges à la fois (y compris celles cachées dans des boîtes) */
  horloge(val) { for (const k of this.net.horloges) this.poser(k, val ? 1 : 0); }
  /**
   * Un temps de porte : toutes les portes calculent en même temps, à partir des valeurs d'avant.
   * On ne recalcule que les portes dont une entrée a changé (par événements) : même résultat, bien plus rapide.
   */
  pas() {
    const { portes, lecteurs } = this.net;
    const v = this.v;
    const liste = this.aFaire === null ? portes.map((_, i) => i) : [...this.aFaire];
    const sorties = [];
    for (const i of liste) sorties.push(calculer(portes[i], v, this.mems));
    const suivant = new Set();
    let changes = 0;
    liste.forEach((i, k) => {
      const g = portes[i], r = sorties[k];
      for (let j = 0; j < g.sor.length; j++) {
        const s = g.sor[j], b = bitDe(g, r, j);
        if (s !== 0 && v[s] !== b) { v[s] = b; changes++; for (const x of lecteurs[s]) suivant.add(x); }
      }
    });
    this.aFaire = suivant;
    this.temps++;
    return changes;
  }
  /**
   * Refait des pas jusqu'au calme. max : au-delà, on dit que ça oscille.
   * Si ça bouge encore, on essaie de « départager » : les portes répondent l'une après l'autre (dans la réalité, deux
   * portes ne sont jamais EXACTEMENT aussi rapides). Une bascule RS lâchée des deux côtés à la fois finit ainsi d'un
   * côté ou de l'autre (comme une vraie) ; une NON rebouclée, elle, oscille toujours. Choix C-L1 (QUESTIONS.md).
   */
  stabiliser(max = 2 * this.net.portes.length + 16) {
    for (let k = 0; k < max; k++) if (this.pas() === 0) return { stable: true, pas: k };
    const { portes } = this.net, v = this.v;
    for (let tour = 0; tour < 8; tour++) {
      let changes = 0;
      for (const g of portes) {
        const r = calculer(g, v, this.mems);
        for (let j = 0; j < g.sor.length; j++) {
          const s = g.sor[j], b = bitDe(g, r, j);
          if (s !== 0 && v[s] !== b) { v[s] = b; changes++; }
        }
      }
      if (changes === 0) {
        this.aFaire = new Set();
        return { stable: true, pas: max, departage: true };
      }
    }
    // encore instable : la prochaine fois on recalcule tout
    this.aFaire = null;
    return { stable: false, pas: max };
  }
  /** Valeur (un nombre) sur une broche : sortie d'une pièce, ou entrée (ex. lampe : 'A') */
  lire(id, broche = 'S') {
    const s = this.net.sorties[id];
    if (s && broche in s) return nombreDe(this.v, s[broche]);
    const e = this.net.entrees[id];
    if (e && broche in e) return nombreDe(this.v, e[broche]);
    return 0;
  }
  lampe(id) { return this.lire(id, 'A'); }
  /** Les cases d'une boîte à mémoire rapide posée sur le plan (id de la pièce) ; null si elle n'est pas rapide */
  memoire(id) { const k = (this.net.memoiresHaut || {})[id]; return k === undefined ? null : this.mems[k].cases || null; }
  /** L'état d'un périphérique posé sur le plan (la souris du labyrinthe) ; null sinon. Après un changement : aFaire = null */
  peripherique(id) { const k = (this.net.memoiresHaut || {})[id]; if (k === undefined) return null; const m = this.mems[k]; return m.souris || m.de || m.lab || null; }
  /** Remplit les cases d'une mémoire rapide (un programme tout prêt…) ; au prochain pas, tout est recalculé */
  remplirMemoire(id, valeurs) { const c = this.memoire(id); if (!c) return false; c.set(valeurs.slice(0, c.length)); this.aFaire = null; return true; }
  /** Pour dessiner : la valeur (nombre) portée par chaque fil, dans l'ordre de schema.fils */
  valeursFils() { return this.net.fils.map((ks) => nombreDe(this.v, ks)); }
  /** Les lampes du haut, par nom : { S: 1, Q: 9 } */
  lampes() {
    const r = {};
    for (const p of this.schema.pieces) if (p.type === 'lampe') r[p.nom] = this.lampe(p.id);
    return r;
  }
  /** Règle les interrupteurs par nom ({A: 1, D: 9}) ; la clé H règle les horloges */
  reglerNoms(valeurs) {
    for (const p of this.schema.pieces) if (p.type === 'interrupteur' && p.nom in valeurs) this.regler(p.id, valeurs[p.nom]);
    if (valeurs.H !== undefined) this.horloge(valeurs.H);
  }
}

/** Le schéma d'une définition : on accepte une boîte ({schema}) ou un schéma directement */
const schemaDe = (def) => (def.schema ? def.schema : def);
const entreesDe = (sch) => sch.pieces.filter((p) => p.type === 'interrupteur').sort(deHautEnBas);

/** La table de vérité : chaque ligne part d'un circuit tout neuf (tout à 0), on règle les entrées, on stabilise. */
export function tableVerite(def, boites = {}, options = {}) {
  const sch = schemaDe(def);
  const ent = entreesDe(sch);
  const bits = ent.reduce((s, p) => s + largeurDe(p), 0);
  const sim0 = compiler(sch, boites, options);
  const lignes = [];
  for (let k = 0; k < 2 ** bits; k++) {
    const vals = [];
    let reste = k;
    for (let i = ent.length - 1; i >= 0; i--) { const w = largeurDe(ent[i]); vals[i] = reste & ((1 << w) - 1); reste >>= w; }
    const entrees = {};
    ent.forEach((p, i) => { entrees[p.nom] = vals[i]; });
    const sim = new Simulation(sim0.net, sch); // même circuit déplié, valeurs toutes neuves
    sim.reglerNoms(entrees);
    const r = sim.stabiliser();
    lignes.push({ entrees, sorties: sim.lampes(), stable: r.stable });
  }
  return lignes;
}

/**
 * Comme tableVerite, mais seulement pour une liste de cas ([{A: 3, B: 200}, …]) : pour les gros niveaux (un
 * additionneur de 8 bits a 131 072 lignes), le juge du navigateur en essaie un bon paquet, le test les essaie toutes.
 * Un circuit sans boucle est compilé une fois et on ne fait que changer ses entrées (même résultat, bien plus vite).
 */
export function lignesVerite(def, boites = {}, cas = [], options = {}) {
  const sch = schemaDe(def);
  const sim0 = compiler(sch, boites, options);
  const reutiliser = !!ordreTopologique(sim0.net) && !sim0.net.horloges.length;
  return cas.map((entrees) => {
    const sim = reutiliser ? sim0 : new Simulation(sim0.net, sch);
    sim.reglerNoms(entrees);
    const r = sim.stabiliser();
    return { entrees, sorties: sim.lampes(), stable: r.stable };
  });
}

/**
 * Une boîte sans boucle → une fonction (entrees) → sorties, calculée d'une traite (portes dans l'ordre).
 * Sert au test (vérifier les 131 072 lignes d'un additionneur de 8 bits) ; null si la boîte a une boucle.
 */
export function evaluateur(def, boites = {}, { rapide = true } = {}) {
  const d = def.schema ? def : definirBoite('?', def);
  const b = blocDe(d, boites, rapide ? tablesRapides(boites) : {});
  if (!b) return null;
  const lg = d.largeurs || {};
  return (entrees) => {
    const bits = [];
    for (const nm of d.entrees) for (let k = 0; k < (lg[nm] || 1); k++) bits.push(((entrees[nm] || 0) >> k) & 1);
    const r = calculerBloc(b, bits, bits.map((_, i) => i));
    const out = {}; let i = 0;
    for (const nm of d.sorties) { let x = 0; for (let k = 0; k < (lg[nm] || 1); k++) x += r[i++] << k; out[nm] = x; }
    return out;
  };
}

/** Joue une suite d'instants en gardant la mémoire → [{ sorties, stable }] */
export function derouler(def, boites, suite, options = {}) {
  const sim = compiler(schemaDe(def), boites, options);
  sim.stabiliser();
  return suite.map((instant) => {
    sim.reglerNoms(instant);
    const r = sim.stabiliser();
    return { sorties: sim.lampes(), stable: r.stable };
  });
}

/**
 * Combien de portes de base une fois tout déplié. On compte boîte par boîte (chaque boîte une seule fois) au lieu de
 * tout déplier : une RAM de 256 cases a plus de 30 000 portes.
 */
export function compterPortes(def, boites = {}) {
  const memo = new Map();
  const compte = (sch, pile) => {
    let n = 0;
    for (const p of sch.pieces) {
      if (PORTES[p.type]) n++;
      else if (p.type === 'boite' && boites[p.boite] && !pile.includes(p.boite)) {
        if (!memo.has(p.boite)) memo.set(p.boite, compte(boites[p.boite].schema, [...pile, p.boite]));
        n += memo.get(p.boite);
      }
    }
    return n;
  };
  return compte(schemaDe(def), []);
}

/** Vrai si le circuit déplié n'a aucune boucle (donc aucune mémoire) */
export function sansBoucle(def, boites = {}) {
  const { portes, lecteurs } = compiler(schemaDe(def), boites).net;
  const etat = new Uint8Array(portes.length); // 0 jamais vu, 1 en cours, 2 fini
  const visiter = (i) => {
    if (etat[i] === 1) return false;
    if (etat[i] === 2) return true;
    etat[i] = 1;
    for (const s of portes[i].sor) for (const j of lecteurs[s]) if (!visiter(j)) return false;
    etat[i] = 2;
    return true;
  };
  for (let i = 0; i < portes.length; i++) if (!visiter(i)) return false;
  return true;
}

/**
 * Les boîtes qui peuvent devenir rapides : sans boucle ; au plus 8 fils d'entrée → une table calculée une fois ;
 * plus de 8 fils → un bloc (portes rangées dans l'ordre, calculées d'une traite). On commence par les boîtes du
 * dedans : le bloc d'un ADD-8 utilise les tables de ses ADD-1.
 */
const cacheTables = new WeakMap();
function tablesRapides(boites) {
  // la signature change dès qu'on ajoute, enlève ou refait une boîte
  const sig = Object.entries(boites).map(([k, d]) => `${k}:${d.schema.pieces.length}:${d.schema.fils.length}:${JSON.stringify(d.schema.fils).length}`).join('|');
  const deja = cacheTables.get(boites);
  if (deja && deja.sig === sig) return deja.t;
  const t = {}, fait = new Set(), enCours = new Set();
  const memoire = new Set(); // les boîtes qui ont de la mémoire (une boucle, ou une boîte à mémoire dedans)
  const faire = (nom) => {
    if (fait.has(nom) || enCours.has(nom)) return;
    const d = boites[nom];
    if (!d) { fait.add(nom); return; }
    enCours.add(nom);
    for (const p of d.schema.pieces) if (p.type === 'boite') faire(p.boite);
    enCours.delete(nom);
    fait.add(nom);
    const m = modeleDe(d);
    if (m) { t[nom] = { modele: m }; memoire.add(nom); return; }
    // une boîte qui contient une mémoire a de la mémoire : pas besoin de tout déplier pour le savoir
    if (d.schema.pieces.some((p) => p.type === 'boite' && memoire.has(p.boite))) { memoire.add(nom); return; }
    const r = rapideDe(d, boites, t);
    if (r === MEMOIRE) memoire.add(nom); else if (r) t[nom] = r;
  };
  for (const nom of Object.keys(boites)) faire(nom);
  cacheTables.set(boites, { sig, t });
  return t;
}
/** Seulement les mémoires rapides (CASE, RAM…) : le reste sera déplié porte par porte */
function tablesMemoires(boites) {
  const t = {};
  for (const [nom, d] of Object.entries(boites)) { const m = modeleDe(d); if (m) t[nom] = { modele: m }; }
  return t;
}
const MEMOIRE = 'mémoire';
function rapideDe(d, boites, t) {
  const lg = d.largeurs || {};
  const bitsE = d.entrees.reduce((s, e) => s + (lg[e] || 1), 0);
  if (!sansBoucle(d, boites)) return MEMOIRE;
  const bitsS = d.sorties.reduce((s, e) => s + (lg[e] || 1), 0);
  if (bitsE > 8 || bitsS > 31) { const b = blocDe(d, boites, t); return b ? { bloc: b } : null; }
  const lignes = tableVerite(d, boites);
  if (lignes.some((l) => !l.stable)) return null;
  // une ligne → un nombre dont les bits sont les fils de sortie, dans l'ordre des broches
  // (l'ordre des entrées : premier fil de la première entrée = bit 0, comme nombreDe)
  const tab = new Uint32Array(2 ** bitsE);
  for (const l of lignes) {
    let idx = 0, dec = 0;
    for (const e of d.entrees) { idx |= l.entrees[e] << dec; dec += lg[e] || 1; }
    let out = 0; dec = 0;
    for (const s of d.sorties) { out |= l.sorties[s] << dec; dec += lg[s] || 1; }
    tab[idx] = out;
  }
  return tab;
}

/** Compare une table de vérité à une fonction attendue f(entrees) → {S: …}. Renvoie la première ligne fausse, ou null. */
export function premiereErreur(lignes, attendu) {
  for (const l of lignes) {
    const a = attendu(l.entrees);
    if (!l.stable) return { ...l, attendu: a };
    for (const [nm, v] of Object.entries(a)) if (l.sorties[nm] !== v) return { ...l, attendu: a };
  }
  return null;
}
