// SPDX-License-Identifier: LGPL-3.0-or-later
// Synchronisation des joueurs de la famille entre appareils, par un dossier PRIVÉ sur GitHub (même principe que l'objet
// Sync du livre-hero de Clément). Pas de serveur : la page parle à l'API GitHub depuis le navigateur, avec une clé
// fine-grained limitée à ce seul dossier. La clé reste dans le localStorage de l'appareil (clé commune
// « exploratheque.profil.synchro », jamais dans le code). Sans clé : rien ne part sur Internet, aucun appel réseau.
//
// Le dossier est celui de l'app des livres dont tu es le héros (« livre-hero-sauvegardes », demande de Clément, 01/01/2027) :
// elle y écrit sauvegarde.json, L'Exploratheque y écrit SON fichier, exploratheque.json (jamais celui des livres). Les deux
// sites sont à la même adresse : un appareil branché pour les livres l'est donc tout seul ici (reprendreCle()), sauf si on l'a
// débranché exprès. L'ancien dossier (exploratheque-donnees, fichier sauvegarde.json) marche encore pour un appareil qui n'a que lui ;
// dès que la clé des livres est là, on vide l'ancien dans l'appareil une dernière fois, puis on change de dossier.
//
// Un seul fichier à la racine du dossier :
//   { format: 'exploratheque-sauvegarde', version: 1, exporte, profils: [<export d'un joueur> + { id, maj }], tombes }
// (un joueur = exactement le fichier de « Sauver un joueur » de qui-joue.js, plus son id et sa date « maj »).
// Fusion clé par clé (dates tenues par commun/profils.js dans « @dates ») : la plus fraîche gagne ; la progression
// (pages vues, livre fini, réussites, étoiles, records, découvertes de l'Atelier de chimie) se réunit : rien ne se perd.
// Projets des ateliers (« exploratheque.projets.<atelier> ») : réunis projet par projet (le plus récent), tombes pour les jetés.
// BD (IndexedDB) : entrée par entrée (la plus fraîche par « modifie ») ; les entrées trop lourdes restent sur l'appareil.
// Joueurs supprimés : tombes { "profil/<id>": date } ; entrées de BD effacées : tombes « idb/<id>/<base>/<magasin>/<clé> ».
//
//   demarrer()            à l'ouverture d'une page (étagère, livre) : lien #sync=…, puis déclencheurs
//   branche()             l'appareil a-t-il une clé ?   connecter(jeton) / debrancher() / lancer() / lien() / qr()
//   avantChangement()     synchroniser (au plus quelques secondes) avant de changer de joueur
import { nomsBases, ouvrirBrut, emballer, deballer, req } from './qui-joue.js';
import { reunirProjets } from './projets.js';

const Pr = () => window.Profils;
export const DEPOT = 'livre-hero-sauvegardes';
const FICHIER = 'exploratheque.json';
const ANCIEN_FICHIER = 'sauvegarde.json';                  // dans exploratheque-donnees (configurations sans « fichier »)
const CLE_LIVRES = 'livre-heros:sync';                     // réglage de l'app des livres (livre-hero), sur ce même appareil
const CLE_NON = 'exploratheque.profil.synchro.non';        // « 1 » : débranché exprès, ne pas reprendre la clé des livres
const FORMAT = 'exploratheque-sauvegarde';
const PROPRIO = 'ClementCarre-BionomeeX';
// Adresse de l'API : GitHub ; un faux serveur seulement pour les tests, et seulement sur la machine (127.0.0.1)
const API = (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && window.EXPLORATHEQUE_API_ESSAI) || 'https://api.github.com';
const TOUTES_LES_MS = 5 * 60 * 1000;     // pendant qu'une page est ouverte : envoyer ce qui a changé au plus toutes les 5 min
const PAS_AVANT_MS = 60 * 1000;          // à l'ouverture d'une page : pas de nouvelle synchro si la dernière a moins d'1 min (sauf changement)
const OUBLI_TOMBES_JOURS = 120;
const ENTREE_MAX = 1e6;                  // une image de BD de plus de 1 Mo reste sur l'appareil
const BASES_MAX = 8e6;                   // et au-delà de 8 Mo d'images en tout
const ESSAIS = 3;
const CLE_CONNUS = 'exploratheque.profil.synchro.connus'; // entrées de BD déjà échangées (pour reconnaître un effacement)

export const NOUVEAU_DEPOT = `https://github.com/new?name=${DEPOT}&visibility=private&description=${encodeURIComponent('Sauvegardes de la famille : livres dont tu es le héros et joueurs de L\'Exploratheque')}`;
export const NOUVELLE_CLE = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent('Livre-jeu sauvegardes')}`
  + `&description=${encodeURIComponent(`Lit et écrit les sauvegardes des livres et de L'Exploratheque dans ${DEPOT}.`)}&target_name=${PROPRIO}&expires_in=none&contents=write`;

// ---------- Petit état ----------
const lireJ = (k, d) => { try { return JSON.parse(Pr().brut.get(k)) ?? d; } catch { return d; } };
const ecrireJ = (k, v) => Pr().brut.set(k, JSON.stringify(v));
export const config = () => lireJ(Pr().CLES.synchro, null);
export const branche = () => { const c = config(); return !!(c && c.token && c.owner && c.repo && typeof fetch === 'function'); };
export const etat = () => lireJ(Pr().CLES.etatSynchro, null);
export const enCours = () => occupe;
let occupe = false, encore = false, modifIdb = false, exclues = 0, partant = false;
// Une synchro coupée parce qu'on quitte la page (lien vers un livre…) n'est pas une panne : pas de ⚠ pour ça
addEventListener('beforeunload', () => { partant = true; });
addEventListener('pagehide', () => { partant = true; });
addEventListener('pageshow', () => { partant = false; });
export const imagesExclues = () => exclues;

function noterEtat(e) {
  ecrireJ(Pr().CLES.etatSynchro, e);
  document.querySelectorAll('.profil-bouton').forEach((b) => Pr().marqueSynchro(b));
  window.dispatchEvent(new CustomEvent('exploratheque-synchro-etat', { detail: e }));
}

// ---------- GitHub ----------
function api(c, methode, chemin, corps, accept) {
  return fetch(API + chemin, {
    method: methode, cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(corps ? { 'Content-Type': 'application/json' } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
  });
}
function b64(texte) { const o = new TextEncoder().encode(texte); let s = ''; for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode.apply(null, o.subarray(i, i + 0x8000)); return btoa(s); }
function deb64(s) { const bin = atob(s.replace(/\s/g, '')); const o = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return new TextDecoder().decode(o); }
function pourquoi(r) {
  if (r.status === 401) return 'la clé n\'est plus valable (expirée ou supprimée sur GitHub) : refais « Réglages de la famille »';
  if (r.status === 403) return 'la clé n\'a pas le droit d\'écrire dans le dossier (il faut « Contents : Read and write »)';
  if (r.status === 404) return `le dossier ${DEPOT} est introuvable pour cette clé`;
  return `GitHub a répondu ${r.status}`;
}
const reseau = (m) => /Failed to fetch|NetworkError|Load failed|network/i.test(m);

/** Trouve le dossier privé que la clé ouvre, le vérifie (privé, droit d'écrire) et le garde sur l'appareil. */
export async function connecter(jeton) {
  const c = { token: String(jeton || '').trim() };
  if (!/^(github_pat_|ghp_)[A-Za-z0-9_]+$/.test(c.token)) throw new Error('ce n\'est pas une clé GitHub (elle commence par github_pat_)');
  let depots;
  try {
    const r = await api(c, 'GET', '/user/repos?per_page=100&sort=updated');
    if (r.status === 401) throw new Error('GitHub ne reconnaît pas cette clé : vérifie qu\'elle est copiée en entier');
    depots = r.ok ? await r.json() : [];
    if (!depots.length) {
      const ru = await api(c, 'GET', '/user');
      if (!ru.ok) throw new Error(pourquoi(ru));
      const u = await ru.json();
      const rd = await api(c, 'GET', `/repos/${u.login}/${DEPOT}`);
      depots = rd.ok ? [await rd.json()] : [];
    }
  } catch (e) { throw new Error(reseau(String(e.message)) ? 'pas de réseau : réessaie quand l\'appareil est connecté' : e.message); }
  const depot = depots.find((d) => d.name === DEPOT) || (depots.length === 1 ? depots[0] : null);
  if (!depot) throw new Error(depots.length ? `cette clé ouvre plusieurs dossiers et aucun ne s'appelle ${DEPOT}. Refais la clé en choisissant seulement ce dossier` : `cette clé n'ouvre aucun dossier. À l'étape 2, choisis « Only select repositories » puis ${DEPOT}`);
  if (!depot.private) throw new Error(`le dossier ${depot.full_name} est public : les données des enfants n'y vont pas. Rends-le privé (Settings → Danger zone → Change visibility)`);
  if (!depot.permissions || !depot.permissions.push) throw new Error(`la clé ne peut que lire ${depot.full_name} : donne-lui « Contents : Read and write »`);
  Object.assign(c, { owner: depot.owner.login, repo: depot.name, since: Date.now() });
  if (c.repo === DEPOT) c.fichier = FICHIER;
  ecrireJ(Pr().CLES.synchro, c);
  Pr().brut.remove(CLE_NON);
  Pr().brut.remove(CLE_CONNUS);
  await lancer();
  return c;
}

/** La clé de l'app des livres est sur cet appareil : s'en servir. Vrai si le dossier de L'Exploratheque a changé. */
async function reprendreCle() {
  const l = lireJ(CLE_LIVRES, null), c = config();
  if (!l || !l.token || !l.owner || !l.repo || Pr().brut.get(CLE_NON) || typeof fetch !== 'function') return false;
  if (c && c.fichier === FICHIER && c.owner === l.owner && c.repo === l.repo) {
    if (c.token !== l.token && c.livres) { ecrireJ(Pr().CLES.synchro, { ...c, token: l.token }); } // clé refaite dans l'app des livres
    return false;
  }
  if (c && c.fichier === FICHIER) return false; // branché autrement, exprès
  try {
    const r = await api(l, 'GET', `/repos/${l.owner}/${l.repo}`);
    const d = r.ok ? await r.json() : null;
    if (!d || !d.private || (d.permissions && !d.permissions.push)) return false;
  } catch { return false; } // pas de réseau : à la prochaine ouverture
  if (c && c.token) { await lancer(); const e = etat(); if (!e || !e.ok) return false; } // d'abord tout reprendre de l'ancien dossier
  ecrireJ(Pr().CLES.synchro, { token: l.token, owner: l.owner, repo: l.repo, fichier: FICHIER, livres: true, since: Date.now() });
  Pr().brut.remove(CLE_CONNUS);
  return true;
}

/** Débrancher : la clé et l'état quittent l'appareil ; les joueurs restent ici et dans le dossier. */
export function debrancher() {
  Pr().brut.set(CLE_NON, '1');
  for (const k of [Pr().CLES.synchro, Pr().CLES.etatSynchro, CLE_CONNUS]) Pr().brut.remove(k);
  document.querySelectorAll('.profil-bouton').forEach((b) => Pr().marqueSynchro(b));
}

/** Lien qui branche un autre appareil (contient la clé : seulement pour ses propres appareils). */
export function lien() {
  const c = config();
  const code = b64(JSON.stringify({ t: c.token, o: c.owner, r: c.repo, ...(c.fichier ? { f: 1 } : {}) })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${new URL('./', new URL('../', import.meta.url)).href}#sync=${code}`;
}
export async function qr() {
  if (!window.qrcode) {
    await new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = new URL('../vendor/qrcode/qrcode.js', import.meta.url).href;
      s.onload = ok; s.onerror = ko;
      document.head.append(s);
    });
  }
  const q = window.qrcode(0, 'M');
  q.addData(lien());
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
}
/** #sync=… dans l'adresse : brancher l'appareil, puis effacer le code de la barre d'adresse. */
export function depuisLien() {
  const m = /^#sync=([A-Za-z0-9_-]+)/.exec(location.hash || '');
  if (!m) return false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; }
  try {
    const c = JSON.parse(deb64(m[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!c.t || !c.o || !c.r) return false;
    ecrireJ(Pr().CLES.synchro, { token: c.t, owner: c.o, repo: c.r, ...(c.f ? { fichier: FICHIER } : {}), since: Date.now() });
    Pr().brut.remove(CLE_CONNUS);
    Pr().brut.remove(CLE_NON);
    return true;
  } catch { return false; }
}

async function tirer(c) {
  const chemin = `/repos/${c.owner}/${c.repo}/contents/${c.fichier || ANCIEN_FICHIER}`;
  const r = await api(c, 'GET', chemin);
  if (r.status === 404) {
    // 404 aussi quand le dossier lui-même a disparu : le distinguer d'un dossier encore vide
    const rd = await api(c, 'GET', `/repos/${c.owner}/${c.repo}`);
    if (!rd.ok) throw new Error(pourquoi(rd));
    return { sha: null, donnees: null };
  }
  if (!r.ok) throw new Error(pourquoi(r));
  const meta = await r.json();
  if (meta.content && meta.encoding === 'base64') return { sha: meta.sha, donnees: JSON.parse(deb64(meta.content)) };
  // Au-delà de 1 Mo, l'API ne donne pas le contenu : le relire brut
  const r2 = await api(c, 'GET', chemin, null, 'application/vnd.github.raw+json');
  if (!r2.ok) throw new Error(pourquoi(r2));
  return { sha: meta.sha, donnees: JSON.parse(await r2.text()) };
}
async function pousser(c, sha, donnees) {
  const corps = { message: `Sauvegarde du ${new Date().toLocaleString('fr-FR')}`, content: b64(JSON.stringify(donnees)) };
  if (sha) corps.sha = sha;
  const r = await api(c, 'PUT', `/repos/${c.owner}/${c.repo}/contents/${c.fichier || ANCIEN_FICHIER}`, corps);
  if (r.status === 409 || r.status === 422) return 'conflit';
  if (!r.ok) throw new Error(pourquoi(r));
  return 'ok';
}

// ---------- Fusion ----------
const json = (v) => JSON.stringify(v);
const objet = (v) => v && typeof v === 'object' && !Array.isArray(v);
/** Réunion « rien ne se perd » : listes réunies, nombres au plus grand, vrai l'emporte, objets clé par clé. */
function reunir(a, b, aFrais) {
  if (Array.isArray(a) && Array.isArray(b)) {
    const vus = new Set(a.map(json));
    return [...a, ...b.filter((x) => !vus.has(json(x)) && vus.add(json(x)))];
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
  if (objet(a) && objet(b)) {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = !(k in a) ? b[k] : !(k in b) ? a[k] : reunir(a[k], b[k], aFrais);
    return o;
  }
  return aFrais ? a : b;
}
const RECORD = /^(record|best|meilleur)/i;
/** Progression des livres : pages vues réunies, « fini » si fini quelque part, réussites/étoiles réunies, records au meilleur. */
function reunirProgression(a, b, aFrais) {
  if (!objet(a) || !objet(b)) return aFrais ? a : b;
  const o = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[id], y = b[id];
    if (!objet(x) || !objet(y)) { o[id] = x === undefined ? y : x; continue; }
    const [f, v] = aFrais ? [x, y] : [y, x];
    const donnees = { ...(v.donnees || {}), ...(f.donnees || {}) };
    for (const k of Object.keys(donnees)) if (RECORD.test(k) && typeof (x.donnees || {})[k] === 'number' && typeof (y.donnees || {})[k] === 'number') donnees[k] = Math.max(x.donnees[k], y.donnees[k]);
    o[id] = {
      ...v, ...f,
      pagesVues: [...new Set([...(x.pagesVues || []), ...(y.pagesVues || [])])].sort((m, n) => m - n),
      termine: !!(x.termine || y.termine),
      reussites: reunir(x.reussites || {}, y.reussites || {}, aFrais),
      donnees,
    };
  }
  return o;
}
// Clés de progression (dans chaque joueur) : réunies au lieu d'écrasées
const PROGRESSION = {
  'exploratheque.progression.v1': reunirProgression,
  'lego-atomes': reunir, 'mol-builder': reunir, 'jeux-chimie': reunir, 'cours-quiz': reunir, 'cours-chimie': reunir,
};
// « 💾 Mes projets » des ateliers (commun/projets.js) : projet par projet, le plus récent gagne, tombes pour les projets jetés
const reunisseur = (k) => PROGRESSION[k] || (k.startsWith('exploratheque.projets.') ? reunirProjets : null);
function fusionnerCle(k, l, r) {
  // l, r : { v: texte ou null (effacée), d: date (0 si inconnue) }
  if (l.v !== null && r.v !== null && l.v !== r.v && reunisseur(k)) {
    try { return { v: json(reunisseur(k)(JSON.parse(l.v), JSON.parse(r.v), l.d >= r.d)), d: Math.max(l.d, r.d) }; } catch { /* pas du JSON : comme les autres */ }
  }
  if (l.d !== r.d) return l.d > r.d ? l : r;
  if (l.v === r.v) return l;
  // Même date, valeurs différentes (clés d'avant les dates) : choix identique sur tous les appareils
  if (l.v === null || r.v === null) return l.v === null ? r : l;
  return l.v > r.v ? l : r;
}
function fusionnerTombes(a, b) {
  const o = {}, vieux = Date.now() - OUBLI_TOMBES_JOURS * 864e5;
  for (const t of [a, b]) for (const [k, d] of Object.entries(t || {})) if (d > vieux && (!o[k] || o[k] < d)) o[k] = d;
  return o;
}
const fraicheurEntree = (v) => (v && typeof v.modifie === 'number' ? v.modifie : 0);

// ---------- Lire / écrire l'appareil ----------
function lireStockage(id) {
  const P = Pr().prefixe(id), stockage = {};
  for (const k of Pr().brut.cles()) if (k.startsWith(P)) stockage[k.slice(P.length)] = Pr().brut.get(k);
  const dates = (() => { try { return JSON.parse(stockage['@dates'] || '{}') || {}; } catch { return {}; } })();
  delete stockage['@dates'];
  return { stockage, dates };
}
const nomCourt = (profil, nom) => (profil.anciennesBases ? nom : nom.slice(Pr().prefixe(profil.id).length));
/** Bases IndexedDB d'un joueur : { base: { version, magasins: { m: { keyPath, autoIncrement, entrees: Map(cléJSON → [clé, valeurEmballée]) } } } } */
async function lireBases(profil) {
  const bases = {};
  for (const nom of await nomsBases(profil)) {
    let db;
    try { db = await ouvrirBrut(nom); } catch { continue; }
    const magasins = {};
    for (const m of db.objectStoreNames) {
      const s = db.transaction(m, 'readonly').objectStore(m);
      const cles = await req(s.getAllKeys());
      const valeurs = await req(db.transaction(m, 'readonly').objectStore(m).getAll());
      const entrees = new Map();
      for (let i = 0; i < cles.length; i++) entrees.set(json(cles[i]), [cles[i], await emballer(valeurs[i])]);
      magasins[m] = { keyPath: s.keyPath, autoIncrement: s.autoIncrement, entrees };
    }
    bases[nomCourt(profil, nom)] = { version: db.version, magasins };
    db.close();
  }
  return bases;
}
async function ecrireBase(profil, nom, def, ecritures, effacements) {
  if (!ecritures.length && !effacements.length) return;
  const nomComplet = Pr().nomBase(profil, nom);
  let base = await ouvrirBrut(nomComplet).catch(() => null);
  if (base && base.objectStoreNames.length === 0) {
    // base toute neuve (créée vide par l'ouverture) : la refaire à SA version (celle que l'appli ouvre) avec ses magasins
    base.close();
    await new Promise((ok) => { const r = Pr().idb.supprimer.call(indexedDB, nomComplet); r.onsuccess = r.onerror = r.onblocked = () => ok(); });
    base = await ouvrirBrut(nomComplet, def.version || 1, (d) => {
      for (const [m, md] of Object.entries(def.magasins || {})) if (!d.objectStoreNames.contains(m)) d.createObjectStore(m, md.keyPath != null ? { keyPath: md.keyPath, autoIncrement: !!md.autoIncrement } : { autoIncrement: !!md.autoIncrement });
    }).catch(() => null);
  }
  if (!base) return;
  for (const m of new Set([...ecritures, ...effacements].map((e) => e.m))) {
    if (!base.objectStoreNames.contains(m)) continue; // magasin inconnu ici : on ne change pas la version d'une base ouverte par l'appli
    const valeurs = await Promise.all(ecritures.filter((e) => e.m === m).map(async (e) => [e.cle, await deballer(e.v)]));
    await new Promise((ok) => {
      const t = base.transaction(m, 'readwrite');
      const s = t.objectStore(m);
      for (const [cle, v] of valeurs) { if (s.keyPath != null) s.put(v); else s.put(v, cle); }
      for (const e of effacements.filter((x) => x.m === m)) s.delete(e.cle);
      t.oncomplete = t.onerror = t.onabort = () => ok();
    });
  }
  base.close();
}

/** À la toute première synchro d'un appareil : un joueur d'ici du même nom qu'un joueur du dossier devient ce joueur
 *  (les deux « Joueur 1 » créés par la migration sur chaque appareil ne font qu'un ; leurs données se fusionnent). */
async function adopter(distants, tombes) {
  const liste = Pr().liste();
  const idsLocaux = new Set(liste.map((p) => p.id));
  const libres = distants.filter((d) => !idsLocaux.has(d.id) && !tombes[`profil/${d.id}`]);
  let fait = false;
  for (const p of liste) {
    if (distants.some((d) => d.id === p.id)) continue;
    const i = libres.findIndex((d) => d.profil && d.profil.nom === p.nom);
    if (i < 0) continue;
    const nouveau = libres.splice(i, 1)[0].id;
    const A = Pr().prefixe(p.id), B = Pr().prefixe(nouveau);
    for (const k of Pr().brut.cles()) if (k.startsWith(A)) { Pr().brut.set(B + k.slice(A.length), Pr().brut.get(k)); Pr().brut.remove(k); }
    if (!p.anciennesBases) {
      for (const nom of await nomsBases(p)) {
        const court = nom.slice(A.length);
        const contenu = (await lireBases(p))[court];
        if (!contenu) continue;
        const ecritures = [];
        for (const [m, md] of Object.entries(contenu.magasins)) for (const [cle, v] of md.entrees.values()) ecritures.push({ m, cle, v });
        await ecrireBase({ ...p, id: nouveau }, court, { version: contenu.version, magasins: contenu.magasins }, ecritures, []);
        await new Promise((ok) => { const r = Pr().idb.supprimer.call(indexedDB, nom); r.onsuccess = r.onerror = r.onblocked = () => ok(); });
      }
    }
    Pr().ecrireListe(Pr().liste().map((x) => (x.id === p.id ? { ...x, id: nouveau } : x)));
    if (Pr().brut.get(Pr().CLES.actif) === p.id) Pr().brut.set(Pr().CLES.actif, nouveau);
    if (Pr().brut.session(Pr().CLES.actif) === p.id) Pr().brut.session(Pr().CLES.actif, nouveau);
    fait = true;
  }
  return fait;
}

/** Une passe : lire le dossier, fusionner dans l'appareil, renvoyer le dossier s'il lui manque quelque chose. */
async function unePasse(c) {
  const distant = await tirer(c);
  const rd = distant.donnees && distant.donnees.format === FORMAT && Array.isArray(distant.donnees.profils) ? distant.donnees : null;
  const distants = rd ? rd.profils.filter((p) => p && p.id && p.profil) : [];
  let tombes = fusionnerTombes(lireJ(Pr().CLES.tombes, {}), rd && rd.tombes);
  let recharger = false;
  if (!c.last && distants.length) recharger = await adopter(distants, tombes);

  // BD des joueurs d'ici (asynchrone : avant la partie synchrone)
  const liste0 = Pr().liste();
  const basesLocales = {};
  for (const p of liste0) basesLocales[p.id] = await lireBases(p);
  // Entrées de BD effacées ici depuis la dernière fois → tombes
  const connus = lireJ(CLE_CONNUS, {});
  const maintenant = Date.now();
  for (const d of distants) {
    const bl = basesLocales[d.id];
    if (!bl) continue;
    for (const [nom, b] of Object.entries(d.bases || {})) for (const [m, md] of Object.entries(b.magasins || {})) for (const [cle] of md.entrees || []) {
      const id = `idb/${d.id}/${nom}/${m}/${json(cle)}`;
      if (connus[id] && !(bl[nom] && bl[nom].magasins[m] && bl[nom].magasins[m].entrees.has(json(cle))) && !tombes[id]) tombes[id] = maintenant;
    }
  }

  // ---- Partie synchrone : localStorage (rien ne peut écrire entre la lecture et l'écriture)
  const liste = Pr().liste();
  const parId = new Map(distants.map((d) => [d.id, d]));
  const ids = [...new Set([...liste.map((p) => p.id), ...distants.map((d) => d.id)])];
  let aPousser = !rd, changeIci = false, changeActif = false;
  const actif = Pr().actif().id;
  const sortie = [], nouvelleListe = [], aEffacer = [], travailBases = [];
  for (const id of ids) {
    const lp = liste.find((p) => p.id === id), dp = parId.get(id);
    const L = lp ? lireStockage(id) : { stockage: {}, dates: {} };
    const R = dp ? { stockage: dp.stockage || {}, dates: dp.dates || {} } : { stockage: {}, dates: {} };
    const fraiche = (p, s) => Math.max(p ? p.maj || 0 : 0, ...Object.values(s.dates).map(Number).filter(Number.isFinite), 0);
    const t = tombes[`profil/${id}`];
    if (t && t >= Math.max(fraiche(lp, L), fraiche(dp, R))) {
      if (lp) { aEffacer.push(lp); changeIci = true; if (id === actif) changeActif = true; }
      if (dp) aPousser = true;
      continue;
    }
    // Nom, avatar, couleur : le plus récent
    const ml = lp ? { nom: lp.nom, avatar: lp.avatar, couleur: lp.couleur, maj: lp.maj || 0 } : null;
    const md = dp ? { nom: dp.profil.nom, avatar: dp.profil.avatar, couleur: dp.profil.couleur, maj: dp.maj || 0 } : null;
    const meta = !ml ? md : !md ? ml : md.maj > ml.maj ? md : ml;
    if (!lp || json(meta) !== json(ml)) { changeIci = true; if (id === actif) changeActif = true; }
    if (!dp || json(meta) !== json(md)) aPousser = true;
    nouvelleListe.push({ ...(lp || {}), id, nom: String(meta.nom || 'Joueur').slice(0, 30), avatar: meta.avatar, couleur: meta.couleur, maj: meta.maj });
    // Clés, une par une
    const P = Pr().prefixe(id), stockage = {}, dates = {};
    let datesChangees = false;
    for (const k of new Set([...Object.keys(L.stockage), ...Object.keys(L.dates), ...Object.keys(R.stockage), ...Object.keys(R.dates)])) {
      if (k === '@dates' || k.startsWith('exploratheque.profil')) continue;
      const l = { v: typeof L.stockage[k] === 'string' ? L.stockage[k] : null, d: Number(L.dates[k]) || 0 };
      const r = { v: typeof R.stockage[k] === 'string' ? R.stockage[k] : null, d: Number(R.dates[k]) || 0 };
      const f = fusionnerCle(k, l, r);
      if (f.v !== null) stockage[k] = f.v;
      if (f.d) dates[k] = f.d;
      if (f.v !== l.v) {
        if (f.v === null) Pr().brut.remove(P + k); else Pr().brut.set(P + k, f.v);
        changeIci = true;
        if (id === actif) changeActif = true;
      }
      if (f.d !== l.d) datesChangees = true;
      if (f.v !== r.v || f.d !== r.d) aPousser = true;
    }
    if (datesChangees) Pr().brut.set(`${P}@dates`, json(dates));
    const entree = { format: 'exploratheque-profil', version: 1, date: new Date().toISOString(), profil: { nom: meta.nom, avatar: meta.avatar, couleur: meta.couleur }, stockage, dates, bases: {}, id, maj: meta.maj };
    sortie.push(entree);
    travailBases.push({ id, entree, profil: nouvelleListe.at(-1), bl: basesLocales[id] || {}, br: (dp && dp.bases) || {} });
  }
  // Liste des joueurs : l'ordre de l'appareil, puis les nouveaux venus
  Pr().ecrireListe(nouvelleListe);
  if (!nouvelleListe.some((p) => p.id === Pr().brut.get(Pr().CLES.actif)) && nouvelleListe.length) Pr().brut.set(Pr().CLES.actif, nouvelleListe[0].id);
  ecrireJ(Pr().CLES.tombes, tombes);
  if (rd && Object.keys(tombes).some((k) => !(rd.tombes || {})[k])) aPousser = true;

  // ---- BD (IndexedDB), entrée par entrée
  const nouveauxConnus = {};
  let total = 0;
  exclues = 0;
  for (const { id, entree, profil, bl, br } of travailBases) {
    for (const nom of new Set([...Object.keys(bl), ...Object.keys(br)])) {
      const bL = bl[nom], bR = br[nom];
      const def = { version: (bL || bR).version || 1, magasins: {} };
      const ecritures = [], effacements = [];
      for (const m of new Set([...Object.keys(bL ? bL.magasins : {}), ...Object.keys(bR ? bR.magasins || {} : {})])) {
        const mL = bL && bL.magasins[m], mR = bR && bR.magasins && bR.magasins[m];
        const r = new Map((mR ? mR.entrees || [] : []).map(([cle, v]) => [json(cle), [cle, v]]));
        const l = mL ? mL.entrees : new Map();
        const garde = [];
        for (const cj of new Set([...l.keys(), ...r.keys()])) {
          const tid = `idb/${id}/${nom}/${m}/${cj}`;
          const el = l.get(cj), er = r.get(cj);
          const fr = Math.max(el ? fraicheurEntree(el[1]) : 0, er ? fraicheurEntree(er[1]) : 0);
          if (tombes[tid] && tombes[tid] >= fr) {
            if (el) { effacements.push({ m, cle: el[0] }); changeIci = true; }
            if (er) aPousser = true;
            continue;
          }
          let choisi;
          if (!el) choisi = er;
          else if (!er) choisi = el;
          else {
            const fl = fraicheurEntree(el[1]), fd = fraicheurEntree(er[1]);
            choisi = fl !== fd ? (fl > fd ? el : er) : json(el[1]) >= json(er[1]) ? el : er;
          }
          if (choisi !== el && (!el || json(el[1]) !== json(choisi[1]))) { ecritures.push({ m, cle: choisi[0], v: choisi[1] }); changeIci = true; }
          if (choisi !== er && (!er || json(er[1]) !== json(choisi[1]))) {
            // Entrée d'ici que le dossier n'a pas (ou plus vieille) : la taille décide
            const taille = json(choisi).length;
            if (taille > ENTREE_MAX || total + taille > BASES_MAX) { exclues++; if (er) garde.push(er); continue; }
            aPousser = true;
          }
          total += json(choisi).length;
          garde.push(choisi);
          nouveauxConnus[tid] = 1;
        }
        def.magasins[m] = { keyPath: (mL || mR).keyPath ?? null, autoIncrement: !!(mL || mR).autoIncrement, entrees: garde };
      }
      entree.bases[nom] = def;
      await ecrireBase(profil, nom, def, ecritures, effacements);
    }
  }
  for (const p of aEffacer) {
    const P = Pr().prefixe(p.id);
    for (const k of Pr().brut.cles()) if (k.startsWith(P)) Pr().brut.remove(k);
    for (const nom of await nomsBases(p)) await new Promise((ok) => { const r = Pr().idb.supprimer.call(indexedDB, nom); r.onsuccess = r.onerror = r.onblocked = () => ok(); });
  }

  let resultat = { changeIci, changeActif, recharger };
  if (aPousser) {
    const donnees = { format: FORMAT, version: 1, exporte: new Date().toISOString(), profils: sortie, tombes };
    if (await pousser(c, distant.sha, donnees) === 'conflit') return { conflit: true, ...resultat };
    resultat.pousse = true;
  }
  ecrireJ(CLE_CONNUS, nouveauxConnus);
  return resultat;
}

/** Un cycle complet (un seul à la fois ; un conflit relance tout le cycle, 3 fois au plus). */
export async function lancer() {
  if (!branche()) return null;
  if (occupe) { encore = true; return null; }
  occupe = true;
  modifIdb = false;
  const c = config();
  window.dispatchEvent(new CustomEvent('exploratheque-synchro-etat', { detail: { enCours: true } }));
  let r = null;
  try {
    for (let i = 0; ; i++) {
      r = await unePasse(c);
      if (!r.conflit) break;
      if (i + 1 >= ESSAIS) throw new Error('un autre appareil écrivait en même temps ; ce sera pour la prochaine fois');
    }
    const c2 = config();
    if (c2 && c2.token === c.token) { c2.last = Date.now(); ecrireJ(Pr().CLES.synchro, c2); }
    noterEtat({ ok: true, quand: Date.now(), exclues });
  } catch (e) {
    let m = String((e && e.message) || e);
    if (reseau(m)) m = 'pas de réseau, ce sera pour la prochaine fois';
    if (branche() && !partant) noterEtat({ ok: false, quand: Date.now(), erreur: m });
  } finally {
    occupe = false;
  }
  if (r && (r.changeIci || r.recharger)) window.dispatchEvent(new CustomEvent('exploratheque-synchro', { detail: r }));
  if (encore) { encore = false; return lancer(); }
  return r;
}

/** Quelque chose a changé ici depuis la dernière synchro ? (dates des clés, joueurs, tombes, BD) */
export function sale() {
  const c = config();
  if (!c) return false;
  const dernier = c.last || 0;
  if (modifIdb || !c.last) return true;
  if (Object.values(lireJ(Pr().CLES.tombes, {})).some((d) => d > dernier)) return true;
  for (const p of Pr().liste()) {
    if ((p.maj || 0) > dernier) return true;
    const d = lireJ(`${Pr().prefixe(p.id)}@dates`, {});
    if (Object.values(d).some((x) => x > dernier)) return true;
  }
  return false;
}

/** Avant de changer de joueur : envoyer ce qui a changé (au plus quelques secondes, puis on y va quand même). */
export function avantChangement(ms = 4000) {
  if (!branche() || !sale()) return Promise.resolve();
  return Promise.race([lancer(), new Promise((ok) => setTimeout(ok, ms))]);
}

let demarre = false;
/** Page ouverte : lien #sync=…, puis synchro à l'ouverture, au retour sur la page, en partant, toutes les 5 min. */
export function demarrer() {
  const viaLien = depuisLien();
  if (demarre) return viaLien;
  if (viaLien) { suivre(true); return true; }
  reprendreCle().then((change) => suivre(change));
  return false;
}
function suivre(viaLien) {
  if (!branche() || demarre) return;
  demarre = true;
  const c = config();
  if (viaLien || sale() || !c.last || Date.now() - c.last > PAS_AVANT_MS) lancer();
  setInterval(() => { if (branche() && sale()) lancer(); }, TOUTES_LES_MS);
  document.addEventListener('visibilitychange', () => {
    if (!branche()) return;
    if (document.visibilityState === 'hidden') { if (sale()) lancer(); } else lancer();
  });
  window.addEventListener('exploratheque-modif', () => { modifIdb = true; });
}
