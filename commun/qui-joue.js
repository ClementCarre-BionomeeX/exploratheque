// SPDX-License-Identifier: LGPL-3.0-or-later
// Écran « Qui joue ? » de l'étagère : choisir, ajouter, renommer, supprimer, exporter et importer un joueur.
// S'appuie sur window.Profils (commun/profils.js, chargé avant). Tout reste sur l'appareil, sauf si un parent a branché
// l'appareil sur le dossier de la famille (« Réglages de la famille », commun/famille.js et commun/synchro.js).
//   ouvrirQuiJoue({ retour })  affiche l'écran ; après le choix, on va à « retour » (même site) ou on recharge l'étagère.
//   exporterProfil(id) → objet JSON ; importerProfil(objet, { remplacer: id }) → profil ; supprimerProfil(id)
import { el } from './outils.js';
import { avantChangement, branche } from './synchro.js';
import { reglagesFamille } from './famille.js';

const Pr = () => window.Profils;
const FORMAT = 'exploratheque-profil';
const BASES_CONNUES = ['exploratheque-bd', 'exploratheque-parties']; // pour les navigateurs sans indexedDB.databases()

/** Portrait dessiné par le joueur dans un jeu (Le Double D, le Cadavre exquis), sinon son animal. */
const visage = (p) => {
  const t = Pr().brut.get(`${Pr().prefixe(p.id)}exploratheque.portrait`) || '';
  return /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(t) ? el('img', { class: 'joueur-portrait', src: t, alt: '' }) : p.avatar;
};

// ---------- Données d'un joueur ----------
function clesDu(id) {
  const P = Pr().prefixe(id);
  return Pr().brut.cles().filter((k) => k.startsWith(P));
}

export async function nomsBases(profil) {
  const P = Pr().prefixe(profil.id);
  let noms = null;
  try { if (indexedDB.databases) noms = (await indexedDB.databases()).map((d) => d.name); } catch { /* ancien navigateur */ }
  if (!noms) noms = BASES_CONNUES.map((n) => Pr().nomBase(profil, n));
  if (profil.anciennesBases) return noms.filter((n) => BASES_CONNUES.includes(n));
  return noms.filter((n) => n && n.startsWith(P));
}
const nomCourt = (profil, nom) => (profil.anciennesBases ? nom : nom.slice(Pr().prefixe(profil.id).length));

export const req = (r) => new Promise((ok, ko) => { r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
export const ouvrirBrut = (nom, version, creation) => new Promise((ok, ko) => {
  const r = version ? Pr().idb.open.call(indexedDB, nom, version) : Pr().idb.open.call(indexedDB, nom);
  r.onupgradeneeded = () => creation && creation(r.result);
  r.onsuccess = () => ok(r.result);
  r.onerror = () => ko(r.error);
  r.onblocked = () => ko(new Error('base occupée'));
});
const supprimerBase = (nom) => new Promise((ok) => {
  const r = Pr().idb.supprimer.call(indexedDB, nom);
  r.onsuccess = r.onerror = r.onblocked = () => ok();
});

// Les Blob (images) deviennent des data: URL dans le fichier, et inversement
const versTexte = (b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); });
export async function emballer(v) {
  if (v instanceof Blob) return { $blob: await versTexte(v) };
  if (Array.isArray(v)) return Promise.all(v.map(emballer));
  if (v && typeof v === 'object' && v.constructor === Object) {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = await emballer(x);
    return o;
  }
  return v;
}
export async function deballer(v) {
  if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.$blob === 'string' && Object.keys(v).length === 1) return (await fetch(v.$blob)).blob();
  if (Array.isArray(v)) return Promise.all(v.map(deballer));
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = await deballer(x);
    return o;
  }
  return v;
}

export async function exporterProfil(id) {
  const profil = Pr().liste().find((p) => p.id === id);
  if (!profil) throw new Error('joueur inconnu');
  const P = Pr().prefixe(id);
  const stockage = {};
  for (const k of clesDu(id)) stockage[k.slice(P.length)] = Pr().brut.get(k);
  let dates = {};
  try { dates = JSON.parse(stockage['@dates'] || '{}') || {}; } catch { /* rien */ }
  delete stockage['@dates'];
  const bases = {};
  for (const nom of await nomsBases(profil)) {
    let db;
    try { db = await ouvrirBrut(nom); } catch { continue; }
    const magasins = {};
    for (const m of db.objectStoreNames) {
      const s = db.transaction(m, 'readonly').objectStore(m);
      const cles = await req(s.getAllKeys());
      const valeurs = await req(db.transaction(m, 'readonly').objectStore(m).getAll());
      magasins[m] = { keyPath: s.keyPath, autoIncrement: s.autoIncrement, entrees: await emballer(cles.map((c, i) => [c, valeurs[i]])) };
    }
    bases[nomCourt(profil, nom)] = { version: db.version, magasins };
    db.close();
  }
  return { format: FORMAT, version: 1, date: new Date().toISOString(), profil: { nom: profil.nom, avatar: profil.avatar, couleur: profil.couleur }, stockage, dates, bases };
}

async function effacerDonnees(profil) {
  for (const k of clesDu(profil.id)) Pr().brut.remove(k);
  for (const nom of await nomsBases(profil)) await supprimerBase(nom);
}

export function validerExport(o) {
  return !!(o && o.format === FORMAT && o.profil && typeof o.stockage === 'object' && o.stockage && typeof (o.bases || {}) === 'object');
}

/** Importe un joueur exporté : nouveau joueur, ou remplace les données d'un joueur existant (options.remplacer = id). */
export async function importerProfil(o, { remplacer } = {}) {
  if (!validerExport(o)) throw new Error('fichier non reconnu');
  let profil;
  if (remplacer) {
    profil = Pr().liste().find((p) => p.id === remplacer);
    if (!profil) throw new Error('joueur inconnu');
    await effacerDonnees(profil);
  } else {
    const noms = new Set(Pr().liste().map((p) => p.nom));
    let nom = String(o.profil.nom || 'Joueur').slice(0, 30);
    for (let i = 2; noms.has(nom); i++) nom = `${String(o.profil.nom || 'Joueur').slice(0, 26)} (${i})`;
    profil = Pr().creer({ nom, avatar: o.profil.avatar, couleur: o.profil.couleur });
  }
  const P = Pr().prefixe(profil.id);
  for (const [k, v] of Object.entries(o.stockage)) if (typeof v === 'string' && !k.startsWith('exploratheque.profil') && k !== '@dates') Pr().brut.set(P + k, v);
  if (o.dates && typeof o.dates === 'object') Pr().brut.set(`${P}@dates`, JSON.stringify(o.dates));
  for (const [nom, b] of Object.entries(o.bases || {})) {
    const magasins = b.magasins || {};
    const db = await ouvrirBrut(Pr().nomBase(profil, nom), b.version || 1, (d) => {
      for (const [m, def] of Object.entries(magasins)) {
        if (!d.objectStoreNames.contains(m)) d.createObjectStore(m, def.keyPath != null ? { keyPath: def.keyPath, autoIncrement: !!def.autoIncrement } : { autoIncrement: !!def.autoIncrement });
      }
    });
    for (const [m, def] of Object.entries(magasins)) {
      const entrees = await deballer(def.entrees || []);
      await new Promise((ok, ko) => {
        const t = db.transaction(m, 'readwrite');
        const s = t.objectStore(m);
        for (const [c, v] of entrees) { if (s.keyPath != null) s.put(v); else s.put(v, c); }
        t.oncomplete = ok;
        t.onerror = () => ko(t.error);
      });
    }
    db.close();
  }
  return profil;
}

export async function supprimerProfil(id) {
  const liste = Pr().liste();
  const profil = liste.find((p) => p.id === id);
  if (!profil || liste.length < 2) return false;
  await effacerDonnees(profil);
  Pr().ecrireListe(liste.filter((p) => p.id !== id));
  // Tombe : la suppression voyage avec la synchronisation (le joueur ne revient pas d'un autre appareil)
  let tombes = {};
  try { tombes = JSON.parse(Pr().brut.get(Pr().CLES.tombes)) || {}; } catch { /* rien */ }
  tombes[`profil/${id}`] = Date.now();
  Pr().brut.set(Pr().CLES.tombes, JSON.stringify(tombes));
  if (Pr().brut.get(Pr().CLES.actif) === id) Pr().brut.set(Pr().CLES.actif, Pr().liste()[0].id);
  if (Pr().brut.session(Pr().CLES.actif) === id) Pr().brut.session(Pr().CLES.actif, Pr().liste()[0].id);
  return true;
}

// ---------- L'écran ----------
function retourSur(retour) {
  // Seulement une adresse du même site (chemin absolu), jamais une adresse extérieure
  return typeof retour === 'string' && /^\/(?!\/)/.test(retour) && !/^\/\\/.test(retour) ? retour : null;
}

export function ouvrirQuiJoue({ retour = null } = {}) {
  document.querySelector('.qui-joue')?.remove();
  const ecran = el('div', { class: 'qui-joue', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Qui joue ?' });
  const cadre = el('div', { class: 'qui-joue-cadre' });
  ecran.append(cadre);
  document.body.append(ecran);
  document.body.classList.add('qui-joue-ouvert');
  let gerer = false, surListe = true;
  const redessiner = () => { if (!ecran.isConnected) window.removeEventListener('exploratheque-synchro', redessiner); else if (surListe) dessiner(); };
  window.addEventListener('exploratheque-synchro', redessiner);
  const fermer = () => { ecran.remove(); document.body.classList.remove('qui-joue-ouvert'); window.removeEventListener('exploratheque-synchro', redessiner); };

  const jouer = async (p) => {
    const avant = Pr().actif().id;
    if (avant !== p.id) await avantChangement();
    Pr().choisir(p.id);
    const ici = retourSur(retour);
    if (ici) location.href = ici;
    // recharger pour de vrai : location.replace() vers la même adresse avec un « #ancre » ne recharge pas la page (bug du 19/12)
    else if (avant !== p.id) location.reload();
    else fermer();
  };

  function dessiner() {
    surListe = true;
    const liste = Pr().liste();
    const actif = Pr().actif().id;
    cadre.replaceChildren(
      el('h2', {}, 'Qui joue ?'),
      el('p', { class: 'qui-joue-aide' }, gerer ? 'Touche ce que tu veux changer.' : 'Touche ton nom. Chaque joueur a ses étoiles, ses BD et ses carnets à lui.'),
      el('div', { class: 'qui-joue-liste' },
        ...liste.map((p) => el('div', { class: `joueur${p.id === actif ? ' actif' : ''}`, 'data-id': p.id },
          el('button', { class: 'joueur-choisir', style: { '--c': p.couleur }, onclick: () => (gerer ? editer(p) : jouer(p)), 'aria-label': gerer ? `Modifier ${p.nom}` : `Jouer : ${p.nom}` },
            el('span', { class: 'joueur-avatar' }, visage(p)), el('span', { class: 'joueur-nom' }, p.nom)),
          gerer ? el('div', { class: 'joueur-outils' },
            el('button', { class: 'petit', 'data-outil': 'renommer', onclick: () => editer(p) }, '✏️ Changer'),
            el('button', { class: 'petit', 'data-outil': 'exporter', onclick: () => telecharger(p) }, '💾 Sauver'),
            liste.length > 1 ? el('button', { class: 'petit', 'data-outil': 'supprimer', onclick: () => confirmerSuppression(p) }, '🗑️ Supprimer') : null) : null)),
        gerer ? null : el('button', { class: 'joueur-ajouter', onclick: () => editer(null) }, el('span', { class: 'joueur-avatar' }, '＋'), el('span', { class: 'joueur-nom' }, 'Nouveau joueur'))),
      el('div', { class: 'qui-joue-bas' },
        el('button', { class: 'petit', 'data-outil': 'gerer', onclick: () => { gerer = !gerer; dessiner(); } }, gerer ? '✔ Fini' : '⚙️ Gérer les joueurs'),
        gerer ? el('button', { class: 'petit', 'data-outil': 'importer', onclick: () => choisirFichier() }, '📥 Ouvrir un joueur sauvé') : null,
        el('button', { class: 'petit', 'data-outil': 'famille', onclick: () => { surListe = false; reglagesFamille(cadre, dessiner); } }, '👪 Réglages de la famille')),
      el('p', { class: 'qui-joue-note' }, branche()
        ? 'Cet appareil est branché sur le dossier privé de la famille : les joueurs se retrouvent sur chaque appareil branché.'
        : 'Les joueurs sont gardés sur cet appareil. Pour les retrouver aussi sur la tablette ou un autre ordinateur, un parent peut brancher la synchronisation dans « 👪 Réglages de la famille ».'));
  }

  function editer(p) {
    surListe = false;
    let avatar = p ? p.avatar : Pr().AVATARS[Pr().liste().length % Pr().AVATARS.length];
    let couleur = p ? p.couleur : Pr().COULEURS[Pr().liste().length % Pr().COULEURS.length];
    const champ = el('input', { type: 'text', maxlength: '30', value: p ? p.nom : '', placeholder: 'Prénom ou surnom', 'aria-label': 'Nom ou surnom', autocomplete: 'off' });
    const apercu = el('span', { class: 'joueur-avatar' }, p ? visage(p) : avatar);
    const majApercu = () => { if (!apercu.querySelector('img')) apercu.textContent = avatar; apercu.parentElement.style.setProperty('--c', couleur); };
    const grille = (choix, actuel, mettre, rendu) => el('div', { class: 'qui-joue-grille' }, ...choix.map((c) => {
      const b = el('button', { class: `choix${c === actuel() ? ' oui' : ''}`, onclick: () => { mettre(c); for (const x of b.parentElement.children) x.classList.toggle('oui', x === b); majApercu(); } });
      rendu(b, c);
      return b;
    }));
    const valider = () => {
      const nom = champ.value.trim() || (p ? p.nom : `Joueur ${Pr().liste().length + 1}`);
      if (p) Pr().modifier(p.id, { nom, avatar, couleur });
      else Pr().creer({ nom, avatar, couleur });
      if (p && p.id === Pr().actif().id) document.querySelectorAll('.profil-bouton').forEach((b) => b.replaceWith(Pr().bouton('./')));
      dessiner();
    };
    cadre.replaceChildren(
      el('h2', {}, p ? 'Changer le joueur' : 'Nouveau joueur'),
      el('div', { class: 'joueur-apercu', style: { '--c': couleur } }, apercu),
      champ,
      // (le compte suit l'enfant partout : ce portrait et cette couleur sont aussi ceux des jeux de dessin, 01/01)
      p ? el('button', { class: 'principal', 'data-outil': 'portrait', onclick: () => {
        const nom = champ.value.trim() || p.nom;
        Pr().modifier(p.id, { nom, avatar, couleur });
        location.href = `${new URL('../gros-livres/joueurs/', import.meta.url).href}#portrait=${encodeURIComponent(p.id)}&revenir=${encodeURIComponent(`${location.pathname}?joueur`)}`;
      } }, '🎨 Dessiner mon portrait, toutes les couleurs') : el('p', { class: 'qui-joue-note' }, 'Après avoir créé ce joueur, touche-le dans « ⚙️ Gérer les joueurs » pour dessiner son portrait.'),
      el('h3', {}, p ? 'Ou un animal' : 'Ton animal'),
      grille(Pr().AVATARS, () => avatar, (c) => { avatar = c; }, (b, c) => { b.textContent = c; b.setAttribute('aria-label', `Avatar ${c}`); }),
      el('h3', {}, 'Ta couleur'),
      grille(Pr().COULEURS, () => couleur, (c) => { couleur = c; }, (b, c) => { b.style.background = c; b.setAttribute('aria-label', 'Couleur'); b.classList.add('couleur'); }),
      el('div', { class: 'qui-joue-bas' },
        el('button', { class: 'petit', onclick: dessiner }, 'Annuler'),
        el('button', { class: 'principal', 'data-outil': 'valider', onclick: valider }, p ? '✔ Garder' : '✔ Créer')));
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(); });
    champ.focus();
  }

  function demander(titre, texte, oui, faire) {
    surListe = false;
    cadre.replaceChildren(el('h2', {}, titre), el('p', {}, texte),
      el('div', { class: 'qui-joue-bas' },
        el('button', { class: 'petit', 'data-outil': 'non', onclick: dessiner }, 'Non, annuler'),
        el('button', { class: 'principal danger', 'data-outil': 'oui', onclick: async () => { await faire(); dessiner(); } }, oui)));
  }

  function confirmerSuppression(p) {
    demander(`Supprimer ${p.avatar} ${p.nom} ?`, 'Ses étoiles, ses livres commencés, ses BD et ses carnets seront effacés de cet appareil. On ne pourra pas les retrouver (sauf si tu as « Sauvé » ce joueur dans un fichier).',
      '🗑️ Oui, supprimer', async () => {
        const etaitActif = p.id === Pr().actif().id;
        await supprimerProfil(p.id);
        if (etaitActif) { location.replace(`${location.pathname}?joueur`); }
      });
  }

  async function telecharger(p) {
    const donnees = await exporterProfil(p.id);
    const url = URL.createObjectURL(new Blob([JSON.stringify(donnees)], { type: 'application/json' }));
    const a = el('a', { href: url, download: `exploratheque-joueur-${p.nom.replace(/[^\p{L}\p{N}_-]+/gu, '_')}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function choisirFichier() {
    const entree = el('input', { type: 'file', accept: '.json,application/json', class: 'cache' });
    entree.addEventListener('change', async () => {
      const f = entree.files[0];
      entree.remove();
      if (!f) return;
      let o = null;
      try { o = JSON.parse(await f.text()); } catch { /* pas du JSON */ }
      if (!validerExport(o)) { demanderErreur(); return; }
      proposerImport(o);
    });
    document.body.append(entree);
    entree.click();
  }
  function demanderErreur() {
    surListe = false;
    cadre.replaceChildren(el('h2', {}, 'Fichier non reconnu'), el('p', {}, 'Ce fichier n\'est pas un joueur sauvé par L\'Exploratheque.'),
      el('div', { class: 'qui-joue-bas' }, el('button', { class: 'principal', onclick: dessiner }, 'D\'accord')));
  }
  function proposerImport(o) {
    surListe = false;
    cadre.replaceChildren(
      el('h2', {}, `Ouvrir ${o.profil.avatar || ''} ${o.profil.nom || 'Joueur'}`),
      el('p', {}, 'En faire un nouveau joueur, ou mettre ces données à la place d\'un joueur de cet appareil ?'),
      el('div', { class: 'qui-joue-bas' },
        el('button', { class: 'principal', 'data-outil': 'import-nouveau', onclick: async () => { await importerProfil(o); dessiner(); } }, '＋ Nouveau joueur')),
      el('p', {}, 'Ou remplacer :'),
      el('div', { class: 'qui-joue-bas' }, ...Pr().liste().map((p) => el('button', { class: 'petit', 'data-remplacer': p.id, onclick: () =>
        demander(`Remplacer ${p.avatar} ${p.nom} ?`, `Tout ce que ${p.nom} a fait sur cet appareil sera remplacé par le fichier.`, '✔ Oui, remplacer', async () => {
          await importerProfil(o, { remplacer: p.id });
          if (p.id === Pr().actif().id) location.replace(`${location.pathname}?joueur`);
        }) }, `${p.avatar} ${p.nom}`))),
      el('div', { class: 'qui-joue-bas' }, el('button', { class: 'petit', onclick: dessiner }, 'Annuler')));
  }

  ecran.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !Pr().doitDemander()) fermer(); });
  dessiner();
  return ecran;
}
