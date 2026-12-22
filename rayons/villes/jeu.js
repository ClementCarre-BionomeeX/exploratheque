// SPDX-License-Identifier: LGPL-3.0-or-later
// Les outils communs aux livres du rayon Villes : relier au doigt, analyser un réseau,
// et les films des méthodes (Kruskal, Prim, Dijkstra, plus proche voisin, saboteur).
import { el } from '../../commun/outils.js';
import {
  km, nomVille, cle, total, longueur, familles, nbMorceaux, filsDansBoucle, kruskal, prim, dijkstra, cheminDijkstra,
  plusProcheVoisin, longueurTour, filsIndispensables, villesFragiles, reseauSolideSimple,
} from './geo.js';

export const pastille = (texte, ton = '') => `<span class="pastille-info ${ton}">${texte}</span>`;
export const N = (i, V) => nomVille(i, V);
export const nomFil = (f, V) => `${N(f.a, V)}–${N(f.b, V)}`;
export const pluriel = (n, mot, mots = `${mot}s`) => `${n} ${n > 1 ? mots : mot}`;

/** « Hypothèse d'abord » (commun/hypothese.js) : tant que l'hypothèse n'est pas verrouillée, la carte attend */
export const ATTENDS = pastille('🔬 D\'abord ton hypothèse, sur la page de gauche : ensuite, à toi de jouer ici', 'attention');

/**
 * Le résultat d'une hypothèse qui sort d'un essai de l'enfant dans l'appli (relier, tracer, construire) :
 * reveler renvoie essai.attendre() ; l'appli appelle essai.finir(valeur) quand l'essai donne son résultat.
 */
export function essaiAttendu() {
  let ok = null;
  return {
    attendre() { return new Promise((r) => { ok = r; }); },
    finir(v) { if (ok) { const f = ok; ok = null; f(v); } },
    get enCours() { return ok !== null; },
  };
}

/** Ce qu'on sait d'un réseau : nombre de morceaux, fils en boucle */
export function analyser(villes, fils) {
  const n = villes.length;
  const morceaux = nbMorceaux(n, fils);
  const boucle = filsDansBoucle(n, fils);
  return { n, morceaux, relie: morceaux === 1, boucle, nbFils: fils.length, total: total(villes, fils) };
}

/** Une scène « réseau » : familles en couleur si demandé, fils en boucle en rouge si demandé */
export function sceneReseau(villes, fils, { couleurs = true, boucles = false, longueurs = true, choisie = null, extra = {} } = {}) {
  const F = familles(villes.length, fils).couleurs();
  const rang = [...new Set(F)];
  const enBoucle = boucles ? new Set(filsDansBoucle(villes.length, fils)) : new Set();
  return {
    villes, longueurs, choisie,
    couleurs: couleurs ? Object.fromEntries(F.map((c, i) => [i, rang.indexOf(c)])) : undefined,
    fils: fils.map((f, k) => ({ ...f, ton: enBoucle.has(k) ? 'erreur' : f.ton || '' })),
    ...extra,
  };
}

/**
 * Relier au doigt : on touche une ville, puis une autre → un fil (ou on l'enlève s'il y était).
 * Toucher un fil l'enlève. etat.fils est modifié ; apres() est appelé à chaque changement ; dessiner(choisie) redessine.
 */
export function modeRelier(app, etat, { apres, dessiner }) {
  let choisie = null;
  app.gestes.ville = (i) => {
    if (choisie === null) { choisie = i; dessiner(choisie); return; }
    if (choisie === i) { choisie = null; dessiner(null); return; }
    const k = etat.fils.findIndex((f) => cle(f.a, f.b) === cle(choisie, i));
    if (k >= 0) etat.fils.splice(k, 1); else etat.fils.push({ a: Math.min(choisie, i), b: Math.max(choisie, i) });
    choisie = null;
    apres(); dessiner(null);
  };
  app.gestes.fil = (k) => { etat.fils.splice(k, 1); choisie = null; apres(); dessiner(null); };
  return { oublier() { choisie = null; } };
}

// ---------------------------------------------------------------- Films
const listeFils = (liste, V, statut, ici) => {
  const ul = el('ul', { class: 'liste-fils' });
  liste.forEach((f, k) => ul.append(el('li', { class: `${statut[k] || ''}${k === ici ? ' ici' : ''}` }, el('span', {}, nomFil(f, V)), el('b', {}, km(f.l)))));
  return el('div', {}, el('h4', {}, 'Tous les fils, du plus court au plus long'), ul);
};

/** Kruskal : les familles fusionnent, en prenant toujours le fil le plus court qui reste */
export function filmKruskal(V) {
  const { etapes, liste } = kruskal(V);
  const n = V.length;
  const statut = [];
  const pris = [];
  const images = [{
    scene: { villes: V, fils: [], couleurs: Object.fromEntries(V.map((_, i) => [i, i])) },
    texte: `Au départ, aucun fil. Chaque ville est <b>seule dans sa famille</b> : ${n} villes, ${n} familles. À droite, la liste de tous les fils possibles, <b>rangés du plus court au plus long</b>.`,
    info: pastille(`${n} familles`) + pastille('0 km'), etape: 0, cote: listeFils(liste, V, statut, -1),
  }];
  etapes.forEach((e, k) => {
    statut[k] = e.pris ? 'pris' : 'saute';
    if (e.pris) pris.push(e.fil);
    const coul = [...new Set(e.couleurs)];
    const nbF = coul.length;
    images.push({
      scene: {
        villes: V, couleurs: Object.fromEntries(e.couleurs.map((c, i) => [i, coul.indexOf(c)])),
        fils: [...pris.map((f) => ({ ...f, ton: f === e.fil ? 'bon' : '' })), ...(e.pris ? [] : [{ ...e.fil, ton: 'erreur', tirets: true }])],
        tons: { [e.fil.a]: e.pris ? 'bon' : 'erreur', [e.fil.b]: e.pris ? 'bon' : 'erreur' },
      },
      texte: e.pris
        ? `Le plus court qui reste : <b>${nomFil(e.fil, V)}</b> (${km(e.fil.l)} km). ${N(e.fil.a, V)} et ${N(e.fil.b, V)} sont de familles <b>différentes</b> : on le prend, les deux familles fusionnent. Plus que ${pluriel(nbF, 'famille')}.`
        : `Le plus court qui reste : <b>${nomFil(e.fil, V)}</b> (${km(e.fil.l)} km). Mais ${N(e.fil.a, V)} et ${N(e.fil.b, V)} sont déjà de la <b>même famille</b> : ce fil ferait une boucle. On le saute.`,
      ton: e.pris ? '' : 'attention',
      info: pastille(pluriel(nbF, 'famille')) + pastille(`${km(total(V, pris))} km`) + pastille(pluriel(pris.length, 'fil')),
      etape: e.pris ? 1 : 2, cote: listeFils(liste, V, statut, k),
    });
  });
  const t = total(V, pris);
  images.push({
    scene: { villes: V, fils: pris.map((f) => ({ ...f, ton: 'bon' })), couleurs: Object.fromEntries(V.map((_, i) => [i, 0])) },
    texte: `Une seule famille : tout est relié, avec ${n - 1} fils (villes − 1). Total : <b>${km(t)} km</b>. C'est le réseau le plus court possible.`,
    ton: 'bon', info: pastille('1 famille', 'bon') + pastille(`${km(t)} km`, 'bon'), etape: 3, cote: listeFils(liste, V, statut, -1),
  });
  return { images, total: t, fils: pris };
}

/** Prim : la tache qui pousse en prenant le fil le plus court qui sort de la tache */
export function filmPrim(V, depart = 0) {
  const { etapes, fils } = prim(V, depart);
  const images = [];
  const pris = [];
  etapes.forEach((e) => {
    const tache = new Set(e.tache);
    const tons = Object.fromEntries(e.tache.map((i) => [i, 'tache']));
    const candidats = e.candidats.slice(0, 12);
    images.push({
      scene: {
        villes: V, tons: { ...tons, [e.choisi.b]: 'choix' },
        fils: [...candidats.filter((c) => c !== e.choisi).map((c) => ({ ...c, ton: 'tache', longueur: e.candidats.length <= 8 })),
          ...pris.map((f) => ({ ...f, ton: 'bon' })), { ...e.choisi, ton: 'choix' }],
      },
      texte: `La tache contient ${pluriel(tache.size, 'ville')}. Les fils en tirets <b>sortent</b> de la tache. Le plus court est <b>${nomFil(e.choisi, V)}</b> (${km(e.choisi.l)} km) : la tache pousse jusqu'à <b>${N(e.choisi.b, V)}</b>.`,
      info: pastille(`tache : ${pluriel(tache.size, 'ville')}`) + pastille(`${km(total(V, pris))} km`),
      etape: 1,
    });
    pris.push(e.choisi);
  });
  const t = total(V, fils);
  images.unshift({
    scene: { villes: V, fils: [], tons: { [depart]: 'tache' } },
    texte: `La tache part de <b>${N(depart, V)}</b>. Elle va grandir ville par ville.`, info: pastille('tache : 1 ville') + pastille('0 km'), etape: 0,
  });
  images.push({
    scene: { villes: V, fils: fils.map((f) => ({ ...f, ton: 'bon' })), tons: Object.fromEntries(V.map((_, i) => [i, 'tache'])) },
    texte: `La tache a recouvert toutes les villes, avec ${V.length - 1} fils. Total : <b>${km(t)} km</b>.`, ton: 'bon',
    info: pastille('toutes les villes', 'bon') + pastille(`${km(t)} km`, 'bon'), etape: 2,
  });
  return { images, total: t, fils };
}

/** Dijkstra : l'onde d'encre qui part de la ville de départ */
export function filmDijkstra(V, routes, depart, arrivee = null) {
  const res = dijkstra(V, routes, depart);
  const sceneDe = (e, ici, maj) => {
    const badges = {}; const badgeTons = {}; const tons = {};
    e.dist.forEach((d, i) => {
      if (d === Infinity) return;
      badges[i] = km(d); badgeTons[i] = e.fini[i] ? 'encre' : 'crayon';
      if (e.fini[i]) tons[i] = 'encre';
    });
    if (ici !== null) tons[ici] = 'attention';
    for (const w of maj || []) if (!e.fini[w]) tons[w] = 'choix';
    const filsEncre = new Set(e.prec.filter((p, i) => p && e.fini[i]).map((p) => p.route));
    return {
      villes: V, badges, badgeTons, tons,
      fils: routes.map((r, k) => ({ ...r, ton: filsEncre.has(k) ? 'encre' : 'route' })),
    };
  };
  const debut = { dist: V.map((_, i) => (i === depart ? 0 : Infinity)), fini: V.map(() => false), prec: V.map(() => null) };
  const images = [{
    scene: sceneDe(debut, depart, []), etape: 0,
    texte: `On part de <b>${N(depart, V)}</b>. On écrit <b>0</b> au crayon à côté d'elle : c'est sa distance au départ. Les autres villes n'ont encore rien.`,
    info: pastille('0 ville à l\'encre'),
  }];
  res.etapes.forEach((e, k) => {
    const v = e.ville;
    const voisins = e.maj.map((w) => `${N(w, V)} (${km(e.dist[w])})`);
    images.push({
      scene: sceneDe(e, v, e.maj), etape: 1,
      texte: `Parmi les villes au crayon, la plus proche du départ est <b>${N(v, V)}</b> (${km(e.dist[v])} km) : on repasse son nombre <b>à l'encre</b>, il ne changera plus.`
        + (voisins.length ? ` Depuis ${N(v, V)}, on écrit au crayon un nombre plus petit pour : ${voisins.join(', ')}.` : ' Depuis elle, aucun voisin ne devient plus proche.'),
      info: pastille(`${pluriel(k + 1, 'ville')} à l'encre`) + pastille(`${N(v, V)} : ${km(e.dist[v])} km`, 'bon'),
    });
  });
  const der = res.etapes[res.etapes.length - 1];
  if (arrivee !== null && res.dist[arrivee] < Infinity) {
    const ch = cheminDijkstra(res.prec, arrivee);
    const sc = sceneDe(der, null, []);
    sc.fils = routes.map((r, k) => ({ ...r, ton: ch.routes.includes(k) ? 'bon' : 'route' }));
    sc.tons = Object.fromEntries(ch.villes.map((i) => [i, 'bon']));
    images.push({
      scene: sc, etape: 2, ton: 'bon',
      texte: `Toutes les villes sont à l'encre. Pour aller de ${N(depart, V)} à <b>${N(arrivee, V)}</b> : <b>${km(res.dist[arrivee])} km</b>, par ${ch.villes.map((i) => N(i, V)).join(' → ')}. On retrouve le chemin en remontant d'où vient chaque nombre.`,
      info: pastille(`${N(depart, V)} → ${N(arrivee, V)} : ${km(res.dist[arrivee])} km`, 'bon'),
    });
  }
  return { images, ...res };
}

/** Le plus proche voisin, ville après ville */
export function filmVoisin(V, depart = 0) {
  const res = plusProcheVoisin(V, depart);
  const images = [{
    scene: { villes: V, fils: [], tons: { [depart]: 'attention' } }, etape: 0,
    texte: `On part de <b>${N(depart, V)}</b>.`, info: pastille('0 km'),
  }];
  const faits = [];
  res.etapes.forEach((e) => {
    faits.push({ a: e.de, b: e.vers });
    const vus = new Set(faits.flatMap((f) => [f.a, f.b]));
    images.push({
      scene: { villes: V, fils: faits.map((f, k) => ({ ...f, ton: k === faits.length - 1 ? 'choix' : 'bon', fleche: true })), tons: { ...Object.fromEntries([...vus].map((i) => [i, 'bon'])), [e.vers]: 'attention' } },
      texte: `Depuis ${N(e.de, V)}, la ville pas encore visitée la plus proche est <b>${N(e.vers, V)}</b> (${km(e.l)} km). On y va.`,
      info: pastille(`${km(total(V, faits))} km`), etape: 1,
    });
  });
  const der = res.ordre[res.ordre.length - 1];
  faits.push({ a: der, b: depart });
  images.push({
    scene: { villes: V, fils: faits.map((f, k) => ({ ...f, ton: k === faits.length - 1 ? 'attention' : 'bon', fleche: true })), tons: Object.fromEntries(V.map((_, i) => [i, 'bon'])) },
    texte: `Toutes les villes sont visitées : on rentre à ${N(depart, V)} (${km(longueur(V, { a: der, b: depart }))} km). Tour complet : <b>${km(res.longueur)} km</b>.`,
    info: pastille(`tour : ${km(res.longueur)} km`, 'bon'), etape: 2,
  });
  return { images, ...res };
}

/** Une scène de tour (ordre des villes), flèches */
export function sceneTour(V, ordre, ton = 'bon', ferme = true) {
  const fils = [];
  for (let i = 0; i + 1 < ordre.length; i++) fils.push({ a: ordre[i], b: ordre[i + 1], ton, fleche: true });
  if (ferme && ordre.length === V.length && ordre.length > 2) fils.push({ a: ordre[ordre.length - 1], b: ordre[0], ton, fleche: true });
  return { villes: V, fils, tons: Object.fromEntries(ordre.map((i) => [i, ton])) };
}
export { longueurTour };

// ---------------------------------------------------------------- Le saboteur
/**
 * Les villes que LA PANNE coupe : on ne regarde que le morceau du réseau où elle a lieu. Une ville qui n'avait déjà
 * aucun lien avec ce morceau (carte pas toute reliée, à l'atelier) n'est pas comptée : la panne ne lui change rien.
 * Sur un réseau tout relié, c'est exactement villesCoupees (geo.js).
 */
function coupeesParLaPanne(n, fils, { fil = null, ville = null }) {
  const depart = ville ?? (fils[fil] ? fils[fil].a : null);
  if (depart === null) return [];
  const avant = familles(n, fils);
  const apres = familles(n, fils.filter((f, k) => k !== fil && f.a !== ville && f.b !== ville));
  const morceau = [...Array(n).keys()].filter((i) => i !== ville && avant.meme(i, depart));
  // dans ce morceau, le plus gros bout garde le courant, les autres villes sont coupées
  const tailles = new Map();
  for (const i of morceau) tailles.set(apres.chef(i), (tailles.get(apres.chef(i)) || 0) + 1);
  let gros = null; for (const [c, t] of tailles) if (gros === null || t > tailles.get(gros)) gros = c;
  return morceau.filter((i) => apres.chef(i) !== gros);
}

/**
 * Le saboteur : toucher un fil le coupe (ou toucher une ville la met en panne si villes=true).
 * Les villes qui perdent le contact deviennent grises. etat = { villes, fils }.
 */
export function modeSaboteur(app, etat, { villes: pannesVilles = false, apres } = {}) {
  let coupe = null; // { fil } ou { ville }
  const montrer = () => {
    const V = etat.villes; const n = V.length;
    const ind = new Set(filsIndispensables(n, etat.fils));
    const fragiles = new Set(villesFragiles(n, etat.fils));
    const perdues = coupe ? new Set(coupeesParLaPanne(n, etat.fils, coupe)) : new Set();
    const tons = {};
    for (const i of perdues) tons[i] = 'pale';
    if (coupe && coupe.ville !== undefined && coupe.ville !== null) tons[coupe.ville] = 'erreur';
    app.carte.dessiner({
      villes: V, tons,
      fils: etat.fils.map((f, k) => ({ ...f, ton: coupe && (coupe.fil === k || f.a === coupe.ville || f.b === coupe.ville) ? 'coupe' : perdues.has(f.a) || perdues.has(f.b) ? 'pale' : '' })),
    });
    let msg;
    if (!coupe) msg = pastille(`${pluriel(ind.size, 'fil indispensable', 'fils indispensables')}`, ind.size ? 'attention' : 'bon') + (pannesVilles ? pastille(`${pluriel(fragiles.size, 'ville fragile', 'villes fragiles')}`, fragiles.size ? 'attention' : 'bon') : '');
    else msg = perdues.size ? pastille(`${pluriel(perdues.size, 'ville coupée', 'villes coupées')} !`, 'erreur') : pastille('Tout le monde a encore le courant', 'bon');
    app.info(msg);
    apres?.({ coupe, perdues: [...perdues] });
  };
  app.gestes.fil = (k) => { coupe = coupe && coupe.fil === k ? null : { fil: k }; montrer(); };
  app.gestes.ville = (i) => { if (!pannesVilles) return; coupe = coupe && coupe.ville === i ? null : { ville: i }; montrer(); };
  app.gestes.point = () => { coupe = null; montrer(); };
  montrer();
  return { reparer() { coupe = null; montrer(); }, montrer };
}

/** La scène qui montre les points faibles : fils indispensables en orange, villes fragiles en orange */
export function scenePointsFaibles(V, fils, { villes = true } = {}) {
  const n = V.length;
  const ind = new Set(filsIndispensables(n, fils));
  const fragiles = villes ? villesFragiles(n, fils) : [];
  return {
    villes: V, tons: Object.fromEntries(fragiles.map((i) => [i, 'attention'])),
    fils: fils.map((f, k) => ({ ...f, ton: ind.has(k) ? 'attention' : 'bon' })),
    legende: `<span><i class="trait-legende attention"></i> fil <b>indispensable</b> : coupé, il casse le pays en deux</span> <span><i class="trait-legende bon"></i> fil <b>remplaçable</b> : coupé, le message fait le tour par une boucle</span>${villes ? ' <span><i class="pastille-legende fragile"></i> ville <b>fragile</b> : en panne, elle coupe des villes</span>' : ''}`,
    ind: [...ind], fragiles,
  };
}

/** Film de la méthode simple pour un réseau solide */
export function filmSolide(V) {
  const res = reseauSolideSimple(V);
  const images = res.etapes.map((e, k) => {
    const sc = scenePointsFaibles(V, e.fils, { villes: false });
    const t = total(V, e.fils);
    if (k === 0) {
      return { scene: sc, etape: 0, info: pastille(`${km(t)} km`) + pastille(`${pluriel(sc.ind.length, 'fil indispensable', 'fils indispensables')}`, 'attention'),
        texte: `On commence par le réseau <b>le plus court</b> (${km(t)} km). Sans boucle, <b>tous</b> ses fils sont indispensables (en orange).` };
    }
    const f = e.ajoute; const kf = e.fils.length - 1;
    sc.fils[kf].ton = 'choix';
    return { scene: sc, etape: 1, info: pastille(`${km(t)} km`) + pastille(`${pluriel(sc.ind.length, 'fil indispensable', 'fils indispensables')}`, sc.ind.length ? 'attention' : 'bon'),
      texte: `On ajoute le fil le moins cher qui fait une boucle autour d'un fil orange : <b>${nomFil(f, V)}</b> (${km(longueur(V, f))} km). Tous les fils de cette boucle deviennent <b>remplaçables</b> (en vert).`
        + (sc.ind.length ? '' : ' Plus aucun fil orange : le réseau résiste à n\'importe quelle coupure !') };
  });
  return { images, ...res };
}
