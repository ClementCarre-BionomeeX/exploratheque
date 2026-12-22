// SPDX-License-Identifier: LGPL-3.0-or-later
// Où l'atelier garde les BD : dans l'appareil (IndexedDB), rien n'est envoyé sur Internet.
//   docs   : les documents BD (clé = id)
//   images : les images importées, en data: URL (clé = texte), pour que l'export PNG et l'impression marchent
//   persos : les personnages fabriqués, réutilisables dans toutes les BD (clé = id)
//   patrons : les patrons « ⭐ Garder comme patron » du joueur (clé = id ; voir patrons.js), depuis la version 2 de la base
// Si IndexedDB est refusé (navigation privée…), tout marche quand même, en mémoire seulement.

const NOM = 'exploratheque-bd';
const MAGASINS = ['docs', 'images', 'persos', 'patrons'];
const VERSION_BASE = 2; // 1 : docs, images, persos ; 2 : + patrons (les magasins d'avant ne bougent pas)
let base = null;
const memoire = Object.fromEntries(MAGASINS.map((m) => [m, new Map()]));

function ouvrir() {
  if (base) return base;
  base = new Promise((ok) => {
    try {
      const r = indexedDB.open(NOM, VERSION_BASE);
      r.onupgradeneeded = () => { for (const m of MAGASINS) if (!r.result.objectStoreNames.contains(m)) r.result.createObjectStore(m); };
      r.onsuccess = () => {
        const db = r.result;
        // un autre onglet passe la base à une version plus neuve : on la lâche (on la rouvrira au prochain accès)
        db.onversionchange = () => { db.close(); base = null; };
        ok(db);
      };
      r.onerror = () => ok(null);
      // bloqué par un vieil onglet ouvert : on attend qu'il lâche la base (onsuccess suivra), sans passer en mémoire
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
/** Les patrons du joueur, le plus récent en premier */
export async function listePatrons() { return ((await tout('patrons')) || []).sort((a, b) => (b.modifie || 0) - (a.modifie || 0)); }
export const garderPatron = (p) => ecrire('patrons', p.id, { ...p, modifie: Date.now() });
