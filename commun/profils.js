// SPDX-License-Identifier: LGPL-3.0-or-later
// Profils de joueurs, gardés sur l'appareil seulement (rien n'est envoyé sur Internet, pas de mot de passe).
// Script classique (pas un module) à charger EN PREMIER dans chaque page, avant tout code qui lit le stockage.
// Ce fichier est recopié tel quel en tête de l'Atelier de chimie (dépôt atelier-chimie) : garder les deux identiques
// (tests/profils.cjs le vérifie).
//
// Comment ça marche : le code des livres appelle localStorage.getItem('cle') comme avant ; ici on ajoute
// en douce le préfixe du joueur actif (« joueur:<id>:cle »). Les bases IndexedDB sont préfixées de même.
// Clés communes à tous les joueurs (jamais préfixées) : celles qui commencent par « exploratheque.profil ».
//   exploratheque.profils      liste des joueurs [{ id, nom, avatar, couleur, anciennesBases? }]
//   exploratheque.profil.actif dernier joueur choisi sur l'appareil
//   exploratheque.profil.vu    « 1 » une fois l'écran « Qui joue ? » passé
//   exploratheque.profil.tombes        { "profil/<id>": date } joueurs supprimés (pour la synchronisation)
//   exploratheque.profil.synchro       clé GitHub et dossier de la famille (commun/synchro.js), sur CET appareil seulement
//   exploratheque.profil.synchro.etat  { ok, quand, erreur } dernière synchronisation (✓ / ⚠ sur le bouton joueur)
// Pour chaque joueur, « joueur:<id>:@dates » = { cle: date de dernière modification (ms) }.
// Dans l'onglet (sessionStorage) : exploratheque.profil.actif = joueur choisi pour cette visite.
//
// window.Profils : liste(), actif(), choisir(id), doitDemander(), creer(infos), modifier(id, infos),
//   prefixe(id), nomBase(profil, nom), bouton(adresseEtagere), marqueSynchro(bouton), brut (accès sans préfixe), CLES.
// Chaque joueur de la liste porte « maj » (date de création ou de dernier changement de nom, avatar ou couleur).
(function () {
  'use strict';
  if (window.Profils) return;
  const CLES = {
    liste: 'exploratheque.profils', actif: 'exploratheque.profil.actif', vu: 'exploratheque.profil.vu',
    tombes: 'exploratheque.profil.tombes', synchro: 'exploratheque.profil.synchro', etatSynchro: 'exploratheque.profil.synchro.etat',
  };
  const globale = (k) => String(k).startsWith('exploratheque.profil');
  // Clés d'avant les profils, rangées dans « Joueur 1 » la première fois (on ne touche pas aux autres sites du même domaine).
  const ANCIENNES = [/^exploratheque\./, /^lire-graphique-/, /^vivant-/, /^lego-atomes$/, /^mol-builder$/, /^jeux-chimie$/, /^cours-/, /^tuto-/];
  const AVATARS = ['🦊', '🐼', '🐸', '🐙', '🦉', '🐢', '🦄', '🐝', '🐳', '🦁', '🐧', '🐞', '🦖', '🐨', '🐬', '🌵'];
  const COULEURS = ['#e07a2f', '#2f8fd8', '#3aa655', '#c2477e', '#8a5cc7', '#d4a514', '#1f9e95', '#b5523b'];

  let ls = null, ss = null;
  try { ls = window.localStorage; } catch (e) { /* stockage bloqué */ }
  try { ss = window.sessionStorage; } catch (e) { /* stockage bloqué */ }
  const S = Storage.prototype;
  const orig = { get: S.getItem, set: S.setItem, remove: S.removeItem, clear: S.clear, key: S.key };
  const brut = {
    get(k) { try { return ls ? orig.get.call(ls, k) : null; } catch (e) { return null; } },
    set(k, v) { try { if (ls) orig.set.call(ls, k, v); return true; } catch (e) { return false; } },
    remove(k) { try { if (ls) orig.remove.call(ls, k); } catch (e) { /* rien */ } },
    cles() { const t = []; try { for (let i = 0; i < ls.length; i++) t.push(orig.key.call(ls, i)); } catch (e) { /* rien */ } return t; },
    session(k, v) {
      try { if (!ss) return null; if (v === undefined) return orig.get.call(ss, k); orig.set.call(ss, k, v); } catch (e) { /* rien */ }
      return null;
    },
  };
  const lireListe = () => { try { const l = JSON.parse(brut.get(CLES.liste)); return Array.isArray(l) ? l.filter((p) => p && p.id) : []; } catch (e) { return []; } };
  const ecrireListe = (l) => brut.set(CLES.liste, JSON.stringify(l));
  const nouvelId = () => 'j' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
  const prefixe = (id) => `joueur:${id}:`;

  // ---------- Migration (une seule fois, quelle que soit l'appli ouverte en premier) ----------
  let liste = lireListe();
  if (ls && !liste.length) {
    const p = { id: nouvelId(), nom: 'Joueur 1', avatar: AVATARS[0], couleur: COULEURS[0], anciennesBases: true };
    for (const k of brut.cles()) {
      if (globale(k) || k.startsWith('joueur:') || !ANCIENNES.some((r) => r.test(k))) continue;
      const v = brut.get(k);
      if (v !== null && brut.set(prefixe(p.id) + k, v)) brut.remove(k);
    }
    liste = [p];
    ecrireListe(liste);
    brut.set(CLES.actif, p.id);
  }

  const existe = (id) => id && liste.some((p) => p.id === id);
  let idActif = [brut.session(CLES.actif), brut.get(CLES.actif)].find(existe) || (liste[0] && liste[0].id) || 'aucun';
  const P = prefixe(idActif);
  const actif = () => lireListe().find((p) => p.id === idActif) || liste.find((p) => p.id === idActif) || { id: idActif, nom: 'Joueur', avatar: '🙂', couleur: '#888' };

  // ---------- Préfixe automatique sur localStorage ----------
  // Date de dernière modification de chaque clé du joueur (« joueur:<id>:@dates »), pour fusionner plus tard
  // deux copies d'un même joueur (synchronisation) : la plus récente gagne, clé par clé.
  const DATES = '@dates';
  function dater(s, k) {
    if (s !== ls || globale(k)) return;
    let d = {};
    try { d = JSON.parse(brut.get(P + DATES)) || {}; } catch (e) { /* rien */ }
    d[k] = Date.now();
    brut.set(P + DATES, JSON.stringify(d));
  }
  const cle = (s, k) => (s === ls && !globale(k) ? P + k : k);
  if (ls) {
    S.getItem = function (k) { return orig.get.call(this, cle(this, k)); };
    S.setItem = function (k, v) { const r = orig.set.call(this, cle(this, k), v); dater(this, k); return r; };
    S.removeItem = function (k) { const r = orig.remove.call(this, cle(this, k)); dater(this, k); return r; };
    S.clear = function () {
      if (this !== ls) return orig.clear.call(this);
      for (const k of brut.cles()) if (k.startsWith(P)) brut.remove(k);
    };
    // Les évènements « storage » (autre onglet) rendent la clé sans le préfixe du joueur actif
    const d = Object.getOwnPropertyDescriptor(StorageEvent.prototype, 'key');
    if (d && d.get) {
      Object.defineProperty(StorageEvent.prototype, 'key', {
        configurable: true,
        get() { const k = d.get.call(this); return k && this.storageArea === ls && k.startsWith(P) ? k.slice(P.length) : k; },
      });
    }
  }

  // ---------- Préfixe sur les noms de bases IndexedDB ----------
  const nomBase = (profil, nom) => (profil && profil.anciennesBases ? nom : prefixe(profil ? profil.id : idActif) + nom);
  const idb = window.IDBFactory && IDBFactory.prototype;
  const origIdb = idb ? { open: idb.open, supprimer: idb.deleteDatabase } : null;
  if (idb) {
    idb.open = function (nom, ...reste) { return origIdb.open.call(this, nomBase(actif(), nom), ...reste); };
    idb.deleteDatabase = function (nom) { return origIdb.supprimer.call(this, nomBase(actif(), nom)); };
  }

  // ---------- Bouton « changer de joueur » ----------
  function bouton(adresseEtagere) {
    const p = actif();
    const a = document.createElement('a');
    a.className = 'profil-bouton';
    a.title = `Joueur : ${p.nom}. Changer de joueur`;
    a.setAttribute('aria-label', `Changer de joueur (joueur actuel : ${p.nom})`);
    const rond = document.createElement('span');
    rond.className = 'profil-avatar';
    // (le portrait dessiné du compte, s'il y en a un ; sinon l'animal)
    const portrait = brut.get(`${prefixe(p.id)}exploratheque.portrait`) || '';
    if (/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(portrait)) {
      const img = document.createElement('img');
      img.src = portrait; img.alt = '';
      img.style.cssText = 'width:88%;height:88%;border-radius:50%;background:#fff';
      rond.append(img);
    } else rond.textContent = p.avatar;
    rond.style.cssText = `display:inline-flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;background:${p.couleur};font-size:1.05em;line-height:1`;
    const nom = document.createElement('span');
    nom.className = 'profil-nom';
    nom.textContent = p.nom;
    a.append(rond, nom);
    marqueSynchro(a);
    const viser = () => { a.href = `${adresseEtagere}?joueur&retour=${encodeURIComponent(location.pathname + location.search + location.hash)}`; };
    viser();
    a.addEventListener('pointerdown', viser);
    a.addEventListener('focus', viser);
    a.addEventListener('click', viser);
    return a;
  }

  // ✓ / ⚠ discret sur le bouton quand l'appareil est branché sur le dossier de la famille (rien sinon)
  function marqueSynchro(a) {
    a.querySelector('.profil-synchro')?.remove();
    if (!brut.get(CLES.synchro)) return;
    let e = null;
    try { e = JSON.parse(brut.get(CLES.etatSynchro)); } catch (x) { /* rien */ }
    const m = document.createElement('span');
    m.className = 'profil-synchro';
    const ok = !e || e.ok;
    m.textContent = ok ? '✓' : '⚠';
    m.title = !e ? 'Branché sur le dossier de la famille' : e.ok ? `Synchronisé (${new Date(e.quand).toLocaleString('fr-FR')})` : `Pas synchronisé : ${e.erreur}`;
    m.setAttribute('aria-label', m.title);
    m.style.cssText = `font-size:.8em;font-weight:900;margin-left:.1em;color:${ok ? '#2e8b57' : '#d07a00'}`;
    a.append(m);
  }

  window.Profils = {
    CLES, AVATARS, COULEURS, brut, prefixe, nomBase, bouton, marqueSynchro,
    idb: origIdb,
    liste: lireListe,
    ecrireListe,
    actif,
    choisir(id) { brut.session(CLES.actif, id); brut.set(CLES.actif, id); brut.set(CLES.vu, '1'); },
    /** Faut-il montrer « Qui joue ? » ? Au premier lancement, puis à chaque visite s'il y a plusieurs joueurs. */
    doitDemander() { return !brut.session(CLES.actif) && (lireListe().length > 1 || !brut.get(CLES.vu)); },
    creer(infos) {
      const p = { id: nouvelId(), nom: String(infos.nom || 'Joueur').slice(0, 30), avatar: infos.avatar || AVATARS[0], couleur: infos.couleur || COULEURS[0], maj: Date.now() };
      ecrireListe([...lireListe(), p]);
      return p;
    },
    modifier(id, infos) {
      ecrireListe(lireListe().map((p) => (p.id === id ? { ...p, ...infos, id, maj: Date.now() } : p)));
    },
  };
})();
