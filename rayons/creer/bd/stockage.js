// SPDX-License-Identifier: LGPL-3.0-or-later
// Où l'atelier garde les BD : dans l'appareil (IndexedDB), rien n'est envoyé sur Internet.
//   docs   : les documents BD (clé = id)
//   images : les images importées, en data: URL (clé = texte), pour que l'export PNG et l'impression marchent
//   persos : les personnages fabriqués, réutilisables dans toutes les BD (clé = id)
// Si IndexedDB est refusé (navigation privée…), tout marche quand même, en mémoire seulement.

const NOM = 'exploratheque-bd';
const MAGASINS = ['docs', 'images', 'persos'];
let base = null;
const memoire = Object.fromEntries(MAGASINS.map((m) => [m, new Map()]));

function ouvrir() {
  if (base) return base;
  base = new Promise((ok) => {
    try {
      const r = indexedDB.open(NOM, 1);
      r.onupgradeneeded = () => { for (const m of MAGASINS) if (!r.result.objectStoreNames.contains(m)) r.result.createObjectStore(m); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
      r.onblocked = () => ok(null);
    } catch { ok(null); }
  });
  return base;
}

async function operation(magasin, mode, faire) {
  const db = await ouvrir();
  if (!db) return faire(null, memoire[magasin]);
  return new Promise((ok) => {
    try {
      const t = db.transaction(magasin, mode);
      const req = faire(t.objectStore(magasin), null);
      t.oncomplete = () => ok(req && 'result' in req ? req.result : undefined);
      t.onerror = () => ok(undefined);
      t.onabort = () => ok(undefined);
    } catch { ok(faire(null, memoire[magasin])); }
  });
}

export const lire = (magasin, cle) => operation(magasin, 'readonly', (s, m) => (s ? s.get(cle) : m.get(cle)));
// « exploratheque-modif » : prévient la synchronisation (commun/synchro.js) qu'une BD a changé
const prevenir = (r) => { window.dispatchEvent(new Event('exploratheque-modif')); return r; };
export const ecrire = (magasin, cle, valeur) => operation(magasin, 'readwrite', (s, m) => (s ? s.put(valeur, cle) : m.set(cle, valeur))).then(prevenir);
export const effacer = (magasin, cle) => operation(magasin, 'readwrite', (s, m) => (s ? s.delete(cle) : m.delete(cle))).then(prevenir);
export const tout = (magasin) => operation(magasin, 'readonly', (s, m) => (s ? s.getAll() : [...m.values()]));

/** Les BD, la plus récemment modifiée en premier */
export async function listeDocs() { return ((await tout('docs')) || []).sort((a, b) => (b.modifie || 0) - (a.modifie || 0)); }
export const garderDoc = (doc) => ecrire('docs', doc.id, { ...doc, modifie: Date.now() });
