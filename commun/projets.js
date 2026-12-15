// SPDX-License-Identifier: LGPL-3.0-or-later
// « 💾 Mes projets » : des emplacements de sauvegarde dans les ateliers, comme dans Scratch (en nombre illimité).
// Rien ne passe par les fichiers de l'appareil : tout est dans le localStorage du joueur actif (commun/profils.js
// ajoute tout seul le préfixe du joueur), et voyage avec la synchronisation de la famille (commun/synchro.js fusionne
// ces clés projet par projet avec reunirProjets).
//
// Une clé par atelier : « exploratheque.projets.<atelier> » =
//   { v: 1, courant: id, projets: { id: { id, nom, cree, maj, verrou, donnees } }, tombes: { id: date }, migre: { empreinte } }
//
//   const P = creerProjets({ atelier, titre, livre, lire, ouvrir, vide, vignette, sauverMaintenant })
//     lire()             → les données de l'atelier maintenant (pour « Enregistrer sous », « Dupliquer »…)
//     ouvrir(donnees)    → met les données dans l'atelier SANS les enregistrer ; renvoie false si impossible (l'atelier
//                          a alors mis son programme de départ : il deviendra un nouveau projet, l'ancien ne bouge pas)
//     vide()             → les données d'un projet tout neuf
//     vignette(donnees)  → (facultatif) un petit dessin SVG (texte), calculé seulement quand la galerie s'ouvre
//     sauverMaintenant() → l'atelier envoie tout de suite son enregistrement en attente (avant de changer de projet)
//   P.migrer(ancien)        une seule fois par joueur et par atelier : « Mon projet » + « Mon projet — copie de sécurité » 🔒
//   P.demarrer()            → données du projet courant (ou null : l'atelier met son programme de départ, P.exemple(…))
//   P.enregistrer(donnees)  l'enregistrement automatique de l'atelier : toujours dans le projet COURANT
//                           (exemple ou projet verrouillé changé → un NOUVEAU projet, jamais par-dessus un autre)
//   P.exemple(nom)          ce qu'on va charger est un exemple : il ne remplace aucun projet ; il devient le projet
//                           « Exemple : nom » dès qu'on le change ({ brut: true } : le nom tel quel)
//   P.galerie()             la fenêtre « 💾 Mes projets »
//   boutonProjets(livre, () => P)   le gros bouton 💾 à côté de « 📚 Bibliothèque »
import { el } from './outils.js';

const PREFIXE = 'exploratheque.projets.';
const OUBLI_TOMBES_JOURS = 120;
const NOM_MAX = 40;
const NOM_DEPART = 'Mon projet';
const COPIE_SECURITE = ' — copie de sécurité';

const json = (v) => JSON.stringify(v);
const objet = (v) => v && typeof v === 'object' && !Array.isArray(v);
const nouvelId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
/** Une petite empreinte d'un texte (pour reconnaître un ancien programme déjà rangé) */
function empreinte(texte) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `${texte.length}:${(h >>> 0).toString(36)}`;
}

// ---------- Fusion (synchronisation entre appareils) ----------
/** Deux copies de la clé d'un atelier : projet par projet, le plus récent (maj) gagne ; un projet effacé (tombe) reste
 *  effacé sauf s'il a été changé ailleurs APRÈS l'effacement. Rien d'autre ne se perd. */
export function reunirProjets(a, b, aFrais) {
  if (!objet(a) || !objet(b)) return aFrais ? a : b;
  const vieux = Date.now() - OUBLI_TOMBES_JOURS * 864e5;
  const tombes = {};
  for (const t of [a.tombes, b.tombes]) for (const [id, d] of Object.entries(t || {})) if (d > vieux && !(tombes[id] >= d)) tombes[id] = d;
  const projets = {};
  const pa = a.projets || {}, pb = b.projets || {};
  for (const id of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
    const x = pa[id], y = pb[id];
    const choisi = !x ? y : !y ? x : (x.maj || 0) !== (y.maj || 0) ? ((x.maj || 0) > (y.maj || 0) ? x : y) : aFrais ? x : y;
    if (!objet(choisi)) continue;
    if (tombes[id] && tombes[id] >= (choisi.maj || 0)) continue;
    projets[id] = choisi;
  }
  const [f, v] = aFrais ? [a, b] : [b, a];
  const courant = [f.courant, v.courant].find((id) => id && projets[id]) || null;
  const migre = f.migre || v.migre || null;
  return { ...v, ...f, v: 1, courant, projets, tombes, migre };
}

// ---------- Stockage ----------
const etatVide = () => ({ v: 1, courant: null, projets: {}, tombes: {}, migre: null });
function lireEtat(cle) {
  try {
    const e = JSON.parse(localStorage.getItem(cle));
    if (objet(e) && objet(e.projets)) return { ...etatVide(), ...e, tombes: e.tombes || {} };
  } catch { /* abîmé ou absent */ }
  return null;
}
/** Écrit ; renvoie false si l'appareil n'a plus de place (on ne casse rien : l'ancien état reste) */
function ecrireEtat(cle, e) {
  try { localStorage.setItem(cle, json(e)); return true; } catch (x) { console.warn('Projets : pas pu enregistrer', x); return false; }
}
const tries = (e) => Object.values(e.projets).sort((x, y) => (y.maj || 0) - (x.maj || 0));
function nomLibre(e, base = NOM_DEPART) {
  const pris = new Set(Object.values(e.projets).map((p) => p.nom));
  if (!pris.has(base)) return base;
  for (let k = 2; ; k++) if (!pris.has(`${base} ${k}`)) return `${base} ${k}`;
}
const propre = (nom, defaut) => (String(nom || '').replace(/\s+/g, ' ').trim().slice(0, NOM_MAX) || defaut);
const quand = (t) => {
  if (!t) return '';
  const d = new Date(t), auj = new Date();
  const heure = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === auj.toDateString()) return `aujourd'hui à ${heure}`;
  return `le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à ${heure}`;
};

// ---------- Le gestionnaire d'un atelier ----------
export function creerProjets({ atelier, titre = 'Mes projets', livre = null, lire, ouvrir, vide, vignette = null, sauverMaintenant = null, avantDeChanger = null, icone = '💾' }) {
  if (!/^[a-z0-9-]+$/.test(atelier)) throw new Error(`nom d'atelier invalide : ${atelier}`);
  const CLE = PREFIXE + atelier;
  let idCourant = null;
  let attente = null; // { nom, avant } : on regarde un exemple (ou le programme de départ), pas encore un projet
  const vignettes = new Map(); // id → { maj, svg }
  const abonnes = new Set();
  const prevenir = () => abonnes.forEach((f) => { try { f(); } catch (x) { console.error(x); } });
  const etat = () => lireEtat(CLE) || etatVide();
  const dire = (html, ton = '') => { if (livre && livre.dire) livre.dire(html, ton); };
  const plein = () => dire('⚠ <b>Plus de place sur cet appareil</b> pour enregistrer : ouvre <b>💾 Mes projets</b> et jette des projets dont tu n\'as plus besoin.', 'erreur');

  function ecrire(e) {
    e.courant = idCourant && e.projets[idCourant] ? idCourant : e.courant;
    const ok = ecrireEtat(CLE, e);
    if (!ok) plein();
    prevenir();
    return ok;
  }
  function creer(e, nom, donnees, { verrou = false, quand: t = Date.now() } = {}) {
    const p = { id: nouvelId(), nom: propre(nom, NOM_DEPART), cree: t, maj: t, verrou, donnees };
    e.projets[p.id] = p;
    return p;
  }

  /** Met un projet dans l'atelier ; s'il ne peut pas s'ouvrir, l'atelier a son programme de départ, en attente */
  function charger(p) {
    if (ouvrir(JSON.parse(json(p.donnees))) !== false) return true;
    idCourant = null;
    attente = { nom: nomLibre(etat()), avant: null };
    prevenir();
    dire(`Je n'ai pas su ouvrir « ${p.nom} » dans l'atelier : il est toujours dans 💾 Mes projets, sans changement.`, 'attention');
    return false;
  }

  const P = {
    atelier, titre, cle: CLE, icone,
    /** (galerie) à attendre avant d'ouvrir un autre projet : laisser l'atelier finir d'enregistrer */
    avantDeChanger: avantDeChanger || (async () => {}),
    get idCourant() { return idCourant; },
    get enAttente() { return attente ? { ...attente } : null; },
    /** Le projet courant (copie), ou null quand on regarde un exemple */
    courant() { const e = etat(); return idCourant && e.projets[idCourant] ? e.projets[idCourant] : null; },
    liste() { return tries(etat()); },
    /** Nom affiché sur le bouton 💾 */
    nomAffiche() { const c = P.courant(); return c ? c.nom : attente ? attente.nom : NOM_DEPART; },
    abonner(f) { abonnes.add(f); return () => abonnes.delete(f); },

    /**
     * Migration (une seule fois par joueur et par atelier) : le travail gardé AVANT les projets (ancien) devient
     * « Mon projet » (courant) + « Mon projet — copie de sécurité » 🔒, identiques. L'ancienne clé n'est jamais touchée.
     * Plus tard, si l'ancienne clé a changé (une page d'avant restée en cache), le programme est retrouvé dans un nouveau projet.
     */
    migrer(ancien, { retrouver = true } = {}) {
      const existant = lireEtat(CLE);
      const e = existant || etatVide();
      const emp = ancien ? empreinte(json(ancien)) : null;
      if (existant && e.migre && !retrouver) return 'deja';
      if (existant && e.migre) {
        if (emp && emp !== e.migre.empreinte && !Object.values(e.projets).some((p) => json(p.donnees) === json(ancien))) {
          creer(e, nomLibre(e, 'Programme retrouvé'), ancien);
          e.migre = { ...e.migre, empreinte: emp };
          ecrireEtat(CLE, e);
          return 'retrouve';
        }
        if (emp && emp !== e.migre.empreinte) { e.migre = { ...e.migre, empreinte: emp }; ecrireEtat(CLE, e); }
        return 'deja';
      }
      if (ancien) {
        const t = Date.now();
        const p = creer(e, NOM_DEPART, ancien, { quand: t });
        creer(e, NOM_DEPART + COPIE_SECURITE, JSON.parse(json(ancien)), { verrou: true, quand: t - 1 });
        e.courant = p.id;
      }
      e.migre = { quand: Date.now(), empreinte: emp };
      if (!ecrireEtat(CLE, e)) { plein(); return 'plein'; }
      return ancien ? 'migre' : 'rien';
    },

    /** À l'ouverture de l'atelier : les données du projet courant, ou null */
    demarrer() {
      const e = etat();
      const p = (e.courant && e.projets[e.courant]) || null;
      if (p && p.verrou) {
        // un projet verrouillé ne s'ouvre qu'en copie
        attente = { nom: nomLibre(e, `${p.nom.replace(COPIE_SECURITE, '')} (copie)`), avant: null };
        idCourant = null;
        prevenir();
        return p.donnees;
      }
      idCourant = p ? p.id : null;
      attente = p ? null : { nom: nomLibre(e), avant: null };
      prevenir();
      return p ? p.donnees : null;
    },

    /** Ce qu'on va mettre dans l'atelier est un exemple : aucun projet n'est remplacé */
    exemple(nom, { brut = false } = {}) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      // avantLu : le travail tel que l'atelier le relit, pour reconnaître « ↩ Programme d'avant » même si Blockly l'écrit autrement
      let avantLu = null;
      if (idCourant) { try { avantLu = json(lire()); } catch { /* atelier pas prêt */ } }
      attente = idCourant || !attente
        ? { nom: nomLibre(e, propre(brut ? nom : `Exemple : ${nom}`, 'Exemple')), avant: idCourant, avantLu }
        : { ...attente, nom: nomLibre(e, propre(brut ? nom : `Exemple : ${nom}`, 'Exemple')) };
      idCourant = null;
      prevenir();
    },

    /** Enregistrement automatique : dans le projet courant, ou dans un nouveau projet (jamais par-dessus un autre) */
    enregistrer(donnees) {
      const e = etat();
      const p = idCourant && e.projets[idCourant];
      if (p && !p.verrou) {
        if (json(p.donnees) === json(donnees)) return p;
        p.donnees = donnees; p.maj = Date.now();
        ecrire(e);
        return p;
      }
      // Revenu exactement au projet qu'on avait quitté (« ↩ Programme d'avant » après un exemple) : on le reprend
      const avant = attente && attente.avant && e.projets[attente.avant];
      if (!p && avant && !avant.verrou && (json(avant.donnees) === json(donnees) || attente.avantLu === json(donnees))) {
        idCourant = avant.id; attente = null;
        ecrire(e);
        return avant;
      }
      const nom = p ? nomLibre(e, `${p.nom} (copie)`) : attente ? nomLibre(e, attente.nom) : nomLibre(e);
      const quitte = avant ? avant.nom : null;
      const n = creer(e, nom, donnees);
      idCourant = n.id; attente = null;
      if (ecrire(e)) {
        if (p) dire(`🔒 « ${p.nom} » est verrouillé : tes changements sont dans un nouveau projet, <b>« ${n.nom} »</b>.`);
        else if (quitte) dire(`💾 Tu as changé l'exemple : il est rangé dans un nouveau projet, <b>« ${n.nom} »</b>. Ton projet « ${quitte} » n'a pas bougé (il est dans <b>💾 Mes projets</b>).`);
      }
      return n;
    },

    // ----- Les gestes de la galerie -----
    nouveau(nom) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const d = vide();
      const p = creer(e, propre(nom, nomLibre(e, 'Nouveau projet')), d);
      idCourant = p.id; attente = null;
      if (!ecrire(e)) return null;
      ouvrir(JSON.parse(json(d)));
      return p;
    },
    /** Ouvrir un projet : le projet qu'on quitte est enregistré d'abord ; un projet verrouillé s'ouvre en COPIE */
    ouvrirProjet(id) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const p = e.projets[id];
      if (!p) return null;
      let cible = p;
      if (p.verrou) cible = creer(e, nomLibre(e, `${p.nom.replace(COPIE_SECURITE, '')} (copie)`), JSON.parse(json(p.donnees)));
      idCourant = cible.id; attente = null;
      if (!ecrire(e)) return null;
      charger(cible);
      return cible;
    },
    /** « Enregistrer » : tout de suite (sinon c'est fait tout seul) ; un exemple devient un vrai projet */
    enregistrerMaintenant() {
      if (sauverMaintenant) sauverMaintenant();
      if (!P.courant()) return P.enregistrer(lire());
      return P.courant();
    },
    /** « Enregistrer sous » : le travail de l'atelier dans un NOUVEAU projet, qui devient le projet courant */
    enregistrerSous(nom) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const p = creer(e, propre(nom, nomLibre(e)), lire());
      idCourant = p.id; attente = null;
      return ecrire(e) ? p : null;
    },
    renommer(id, nom) {
      const e = etat();
      const p = e.projets[id];
      if (!p) return null;
      p.nom = propre(nom, p.nom); p.maj = Date.now();
      ecrire(e);
      return p;
    },
    /** Dupliquer : une copie à côté ; on reste sur le projet ouvert */
    dupliquer(id) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const p = e.projets[id];
      if (!p) return null;
      const c = creer(e, nomLibre(e, `${p.nom.replace(COPIE_SECURITE, '')} (copie)`), JSON.parse(json(p.donnees)));
      return ecrire(e) ? c : null;
    },
    verrouiller(id, oui) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const p = e.projets[id];
      if (!p) return null;
      p.verrou = !!oui; p.maj = Date.now();
      ecrire(e);
      return p;
    },
    /** Supprimer (un projet verrouillé ne se supprime pas : il faut d'abord le déverrouiller) */
    supprimer(id) {
      if (sauverMaintenant) sauverMaintenant();
      const e = etat();
      const p = e.projets[id];
      if (!p || p.verrou) return false;
      delete e.projets[id];
      e.tombes[id] = Date.now();
      vignettes.delete(id);
      if (id === idCourant) {
        const suivant = tries(e).find((x) => !x.verrou);
        if (suivant) {
          idCourant = suivant.id; attente = null;
          e.courant = suivant.id;
          ecrire(e);
          charger(suivant);
        } else {
          idCourant = null; e.courant = null;
          attente = { nom: nomLibre(e), avant: null };
          ecrire(e);
          ouvrir(vide());
        }
      } else ecrire(e);
      return true;
    },

    vignetteDe(p) {
      if (!vignette) return null;
      const c = vignettes.get(p.id);
      if (c && c.maj === p.maj) return c.svg;
      let svg = null;
      try { svg = vignette(JSON.parse(json(p.donnees))); } catch (x) { console.warn('vignette', x); }
      vignettes.set(p.id, { maj: p.maj, svg });
      return svg;
    },

    galerie: () => ouvrirGalerie(P),
  };
  return P;
}

// ---------- La fenêtre « 💾 Mes projets » ----------
let ouverte = null;
/** La fenêtre « 💾 Mes projets ». P : un gestionnaire (creerProjets) ou tout objet qui a les mêmes gestes, même
 *  asynchrones (ex. les BD, gardées dans IndexedDB) ; P.entete() (facultatif) : un élément mis au-dessus des cartes. */
export function ouvrirGalerie(P) {
  if (ouverte) ouverte.fermer();
  const zoneQuestion = el('div', { class: 'projets-question', hidden: true });
  const zoneCourant = el('p', { class: 'projets-courant', 'aria-live': 'polite' });
  const cartes = el('div', { class: 'projets-cartes' });
  const btnFermer = el('button', { type: 'button', class: 'projets-fermer', onclick: () => fermer() }, '✖ Fermer');
  const boite = el('div', { class: 'projets-boite' },
    el('div', { class: 'projets-tete' }, el('h2', {}, '💾 Mes projets'), el('span', { class: 'projets-sous-titre' }, P.titre), btnFermer),
    zoneCourant,
    el('div', { class: 'projets-actions' },
      el('button', { type: 'button', class: 'vert projets-nouveau', onclick: () => geste('nouveau') }, '✨ Nouveau'),
      el('button', { type: 'button', class: 'principal projets-enregistrer', onclick: () => geste('enregistrer') }, '💾 Enregistrer'),
      el('button', { type: 'button', class: 'projets-enregistrer-sous', onclick: () => geste('sous') }, '📄 Enregistrer sous…')),
    zoneQuestion, cartes,
    el('p', { class: 'projets-aide' }, 'Tout est enregistré tout seul, dans le projet ouvert. Les projets restent sur cet appareil, dans ton joueur (et voyagent avec le dossier de la famille s\'il est branché). 🔒 = verrouillé : il s\'ouvre en copie et ne change jamais.'));
  const fenetre = el('div', { class: 'projets-fenetre', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Mes projets' }, boite);
  fenetre.addEventListener('pointerdown', (e) => { if (e.target === fenetre) fermer(); });
  const clavier = (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (!zoneQuestion.hidden) poser(null); else fermer(); } };
  document.addEventListener('keydown', clavier, true);
  let suiteVignettes = null;
  function fermer() {
    clearTimeout(suiteVignettes);
    document.removeEventListener('keydown', clavier, true);
    fenetre.remove();
    ouverte = null;
  }
  ouverte = { fermer, el: fenetre };

  // Petite question dans la fenêtre (nom, confirmation) : jamais de fenêtre du navigateur
  let reponse = null;
  function poser(valeur) { zoneQuestion.hidden = true; zoneQuestion.replaceChildren(); const r = reponse; reponse = null; if (r) r(valeur); }
  function demander({ texte, champ = null, oui = 'OK', non = 'Annuler', danger = false }) {
    if (reponse) poser(null);
    return new Promise((ok) => {
      reponse = ok;
      const entree = champ !== null ? el('input', { type: 'text', class: 'projets-champ', value: champ, maxlength: NOM_MAX, 'aria-label': texte }) : null;
      const valider = () => poser(entree ? entree.value : true);
      if (entree) entree.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
      zoneQuestion.replaceChildren(el('form', { class: 'projets-form', onsubmit: (e) => { e.preventDefault(); valider(); } },
        el('label', {}, el('span', { html: texte }), entree),
        el('div', { class: 'projets-form-boutons' },
          el('button', { type: 'submit', class: `${danger ? 'danger' : 'principal'} projets-oui` }, oui),
          el('button', { type: 'button', class: 'projets-non', onclick: () => poser(null) }, non))));
      zoneQuestion.hidden = false;
      zoneQuestion.scrollIntoView({ block: 'nearest' });
      if (entree) { entree.focus(); entree.select(); } else zoneQuestion.querySelector('.projets-oui').focus();
    });
  }

  async function geste(quoi, p = null) {
    if (quoi === 'nouveau') {
      const nom = await demander({ texte: 'Le nom du nouveau projet :', champ: '', oui: '✨ Créer' });
      if (nom === null) return;
      await P.avantDeChanger();
      if (await P.nouveau(nom)) fermer();
    } else if (quoi === 'enregistrer') {
      const c = await P.enregistrerMaintenant();
      if (c) { await dessiner(); zoneCourant.append(el('b', { class: 'projets-ok' }, ' ✓ Enregistré !')); }
    } else if (quoi === 'sous') {
      const nom = await demander({ texte: 'Enregistrer ce que tu as dans l\'atelier dans un <b>nouveau</b> projet, qui s\'appelle :', champ: `${(await P.nomAffiche()).replace(COPIE_SECURITE, '')} 2`.slice(0, NOM_MAX), oui: '📄 Enregistrer' });
      if (nom === null) return;
      if (await P.enregistrerSous(nom)) await dessiner();
    } else if (quoi === 'ouvrir') {
      if (p.id === P.idCourant) { fermer(); return; }
      await P.avantDeChanger();
      if (await P.ouvrirProjet(p.id)) fermer();
    } else if (quoi === 'renommer') {
      const nom = await demander({ texte: `Nouveau nom pour « ${esc(p.nom)} » :`, champ: p.nom, oui: '✏️ Renommer' });
      if (nom === null) return;
      await P.renommer(p.id, nom); await dessiner();
    } else if (quoi === 'dupliquer') {
      await P.dupliquer(p.id); await dessiner();
    } else if (quoi === 'verrouiller') {
      await P.verrouiller(p.id, true); await dessiner();
    } else if (quoi === 'deverrouiller') {
      const oui = await demander({ texte: `Déverrouiller « ${esc(p.nom)} » ? Ensuite, il pourra changer ou être jeté.`, oui: '🔓 Déverrouiller' });
      if (!oui) return;
      await P.verrouiller(p.id, false); await dessiner();
    } else if (quoi === 'supprimer') {
      const oui = await demander({ texte: `Jeter le projet « ${esc(p.nom)} » ? On ne pourra pas le retrouver.`, oui: '🗑 Oui, le jeter', non: 'Non, le garder', danger: true });
      if (!oui) return;
      if (p.id === P.idCourant) await P.avantDeChanger();
      await P.supprimer(p.id); await dessiner();
    }
  }

  function carte(p) {
    const courant = p.id === P.idCourant;
    const vignette = el('div', { class: 'projet-vignette', 'aria-hidden': 'true' });
    const b = (cls, texte, titre, f, extra = {}) => el('button', { type: 'button', class: cls, title: titre, onclick: f, ...extra }, texte);
    return el('div', { class: `projet-carte${courant ? ' courant' : ''}${p.verrou ? ' verrou' : ''}`, 'data-id': p.id },
      vignette,
      el('strong', { class: 'projet-nom' }, p.verrou ? '🔒 ' : '', p.nom),
      el('small', { class: 'projet-date' }, courant ? '✏️ ouvert en ce moment · ' : '', `changé ${quand(p.maj)}`),
      el('div', { class: 'projet-boutons' },
        b(`principal projet-ouvrir${courant ? ' deja' : ''}`, courant ? '✔ Ouvert' : p.verrou ? '📂 Ouvrir une copie' : '📂 Ouvrir',
          p.verrou ? 'Un projet verrouillé s\'ouvre en copie : lui ne change pas' : 'Ouvrir ce projet', () => geste('ouvrir', p)),
        b('projet-renommer', '✏️ Nom', 'Changer le nom', () => geste('renommer', p)),
        b('projet-dupliquer', '⧉ Copie', 'Faire une copie à côté', () => geste('dupliquer', p)),
        p.verrou
          ? b('projet-deverrouiller', '🔓 Ouvrir le cadenas', 'Déverrouiller', () => geste('deverrouiller', p))
          : b('projet-verrouiller', '🔒 Verrouiller', 'Verrouiller : il ne changera plus', () => geste('verrouiller', p)),
        b('projet-supprimer', '🗑 Jeter', p.verrou ? 'Déverrouille-le d\'abord' : 'Jeter ce projet', () => geste('supprimer', p), { disabled: p.verrou })));
  }

  async function dessiner() {
    const c = await P.courant();
    zoneCourant.innerHTML = c
      ? `Tu travailles sur <b>« ${esc(c.nom)} »</b>. Il s'enregistre tout seul.`
      : `Tu regardes <b>${esc(await P.nomAffiche())}</b> : ce n'est pas encore un projet. Dès que tu le changes (ou avec <b>💾 Enregistrer</b>), il devient un nouveau projet. Tes autres projets ne bougent pas.`;
    const liste = await P.liste();
    cartes.replaceChildren(...(liste.length ? liste.map(carte) : [el('p', { class: 'projets-vide' }, 'Pas encore de projet ici.')]));
    // Les petits dessins, un par un, sans bloquer la fenêtre
    clearTimeout(suiteVignettes);
    const reste = liste.slice();
    const suivante = async () => {
      const p = reste.shift();
      if (!p || !fenetre.isConnected) return;
      const v = cartes.querySelector(`.projet-carte[data-id="${p.id}"] .projet-vignette`);
      const svg = await P.vignetteDe(p);
      if (v && svg) v.innerHTML = svg;
      else if (v && !v.firstChild) v.append(el('span', { class: 'projet-icone' }, P.icone));
      suiteVignettes = setTimeout(suivante, 0);
    };
    suiteVignettes = setTimeout(suivante, 30);
  }
  if (P.entete) boite.insertBefore(P.entete(), cartes);
  ouverte.pret = dessiner();
  document.body.append(fenetre);
  btnFermer.focus();
  return ouverte;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Le gros bouton « 💾 Mes projets » dans la barre du livre, juste après « 📚 Bibliothèque ». choisir() → le gestionnaire actif. */
export function boutonProjets(livre, choisir) {
  const nom = el('small', { class: 'projets-bouton-nom' });
  const b = el('button', { type: 'button', class: 'projets-bouton', title: 'Mes projets : ouvrir, enregistrer, copier…', onclick: () => choisir().galerie() },
    el('span', { class: 'projets-bouton-titre' }, '💾 Mes projets'), nom);
  const maj = () => { const P = choisir(); if (P) { nom.textContent = P.nomAffiche(); b.title = `Mes projets (ouvert : ${P.nomAffiche()})`; } };
  const barre = livre && livre.barre;
  const retour = barre && barre.querySelector('.retour');
  if (retour) retour.after(b); else if (barre) barre.prepend(b);
  maj();
  return { el: b, maj };
}

// ---------- Brancher un atelier « par ses clés » (phase 2 : tous les autres ateliers) ----------
// Le projet = les valeurs des clés de mémoire du livre (livre.lire / livre.garder) et, au besoin, de clés du localStorage
// (brutes). L'atelier ne change presque pas : ses lectures et écritures de ces clés vont au TRAVAIL du projet courant.
// Ouvrir un autre projet recharge la page (l'atelier relit tout, comme au premier jour).
//   def.projets = { atelier, titre, icone, cles: [..] | RegExp | (cle) => bool, brutes: [..], miroir, utile(ancien), vignette(donnees), recharger }
//     miroir : les clés brutes continuent d'être écrites aussi à leur ancienne place (d'autres livres les lisent)
//     brutes: [{ cle, champs: [..] }] : seulement ces champs d'une clé brute JSON vont au projet ; le reste de la clé
//       (ex. la bibliothèque de boîtes du labo de logique) reste au joueur, à sa place, partagé par tous les projets
//   livre.projets.exemple(nom)   à appeler juste avant de mettre un exemple dans l'atelier (Montre-moi, adresse…)
// Règle : un exemple ne devient un projet que si l'enfant touche l'atelier ensuite ; rien n'écrase jamais un autre projet.
export function brancherProjets(livre, cfg, { lireOrig, garderOrig, toutesCles }) {
  const estCle = Array.isArray(cfg.cles) ? (k) => cfg.cles.includes(k)
    : cfg.cles instanceof RegExp ? (k) => cfg.cles.test(k)
      : typeof cfg.cles === 'function' ? cfg.cles : () => false;
  const brutes = (cfg.brutes || []).filter((b) => typeof b === 'string');
  const parChamps = Object.fromEntries((cfg.brutes || []).filter((b) => b && b.cle).map((b) => [b.cle, b.champs]));
  const lireJ = (t) => { try { const o = JSON.parse(t); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
  const garderChamps = (o, champs) => Object.fromEntries(champs.filter((c) => c in o).map((c) => [c, o[c]]));
  const sansChamps = (o, champs) => Object.fromEntries(Object.entries(o).filter(([c]) => !champs.includes(c)));
  const copie = (v) => (v === undefined ? undefined : JSON.parse(json(v)));
  // L'ancien état (avant les projets)
  const lireBrut = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const S = Storage.prototype;
  const vrai = { get: S.getItem, set: S.setItem, rem: S.removeItem }; // (déjà avec le préfixe du joueur)
  const ancien = { livre: {}, brut: {} };
  for (const k of toutesCles()) if (estCle(k)) { const v = lireOrig(k, undefined); if (v !== undefined && v !== null) ancien.livre[k] = v; }
  for (const k of brutes) { const v = lireBrut(k); if (v !== null) ancien.brut[k] = v; }
  for (const [k, champs] of Object.entries(parChamps)) {
    const o = garderChamps(lireJ(lireBrut(k)), champs);
    if (Object.keys(o).length) ancien.brut[k] = json(o);
  }
  const vide = () => ({ livre: {}, brut: {} });
  const aQuelqueChose = Object.keys(ancien.livre).length + Object.keys(ancien.brut).length > 0 && (!cfg.utile || cfg.utile(ancien));
  let travail = vide();
  let gel = false;      // on change de projet : plus rien n'est écrit
  let touche = true;    // l'enfant a touché l'atelier depuis le dernier exemple
  let depuisExemple = false;

  const P = creerProjets({
    atelier: cfg.atelier, titre: cfg.titre || 'Mes projets', icone: cfg.icone || '💾', livre,
    lire: () => copie(travail),
    vide,
    vignette: cfg.vignette || null,
    ouvrir: (d) => {
      gel = true; travail = d;
      // miroir : l'ancienne place reçoit tout de suite le projet qu'on ouvre (sinon il serait pris pour un changement venu d'ailleurs)
      if (cfg.miroir) for (const k of brutes) { if (d.brut && k in d.brut) vrai.set.call(localStorage, k, d.brut[k]); else vrai.rem.call(localStorage, k); }
      (cfg.recharger || recharger)();
      return true;
    },
    avantDeChanger: () => new Promise((ok) => setTimeout(ok, 500)), // les enregistrements différés de l'atelier arrivent encore dans le projet quitté
  });
  P.migrer(aQuelqueChose ? ancien : null, { retrouver: !cfg.miroir });
  const d = P.demarrer();
  travail = d ? copie(d) : vide();
  if (!travail.livre) travail.livre = {};
  if (!travail.brut) travail.brut = {};

  function enregistrer() {
    if (gel) return;
    if (!P.courant() && depuisExemple && !touche) return; // un exemple qu'on n'a pas encore changé
    depuisExemple = false;
    P.enregistrer(copie(travail));
  }

  // ----- Les clés du livre
  livre.lire = (cle, defaut) => (estCle(cle) ? (cle in travail.livre ? copie(travail.livre[cle]) : defaut) : lireOrig(cle, defaut));
  livre.garder = (cle, valeur) => {
    if (!estCle(cle)) return garderOrig(cle, valeur);
    if (gel) return;
    travail.livre[cle] = copie(valeur);
    enregistrer();
  };
  // ----- Les clés brutes du localStorage (déjà préfixées par joueur par commun/profils.js)
  if (Object.keys(parChamps).length) {
    // clés partagées champ par champ : les champs du projet viennent du travail, le reste reste à sa place
    const get = S.getItem, set = S.setItem;
    const ici = (st, k) => st === window.localStorage && k in parChamps;
    S.getItem = function (k) {
      if (!ici(this, k)) return get.call(this, k);
      const vrai = get.call(this, k);
      if (vrai === null && !(k in travail.brut)) return null;
      return json({ ...sansChamps(lireJ(vrai), parChamps[k]), ...lireJ(travail.brut[k] || '{}') });
    };
    S.setItem = function (k, v) {
      if (!ici(this, k)) return set.call(this, k, v);
      const o = lireJ(v), champs = parChamps[k];
      // le reste de la clé à sa place ; les champs du projet, là-bas, ne changent pas (copie de secours d'avant les projets)
      set.call(this, k, json({ ...sansChamps(o, champs), ...garderChamps(lireJ(get.call(this, k)), champs) }));
      if (gel) return undefined;
      travail.brut[k] = json(garderChamps(o, champs));
      enregistrer();
      return undefined;
    };
  }
  if (brutes.length) {
    const get = S.getItem, set = S.setItem, rem = S.removeItem;
    const ici = (st, k) => st === window.localStorage && brutes.includes(k);
    S.getItem = function (k) { return ici(this, k) ? (k in travail.brut ? travail.brut[k] : null) : get.call(this, k); };
    S.setItem = function (k, v) {
      if (!ici(this, k)) return set.call(this, k, v);
      if (cfg.miroir && !gel) set.call(this, k, v);
      if (gel) return undefined;
      travail.brut[k] = String(v);
      enregistrer();
      return undefined;
    };
    S.removeItem = function (k) {
      if (!ici(this, k)) return rem.call(this, k);
      if (cfg.miroir && !gel) rem.call(this, k);
      if (gel) return undefined;
      delete travail.brut[k];
      enregistrer();
      return undefined;
    };
    // miroir : l'ancienne place porte le projet ouvert (les autres livres la lisent ET l'écrivent : une fiche faite dans
    // un autre livre y arrive). Ce qu'un autre livre y a changé depuis est repris dans le projet ouvert ; sinon on l'y met.
    if (cfg.miroir) {
      let change = false;
      for (const k of brutes) {
        const ailleurs = get.call(localStorage, k);
        if (ailleurs !== null && ailleurs !== (k in travail.brut ? travail.brut[k] : null)) { travail.brut[k] = ailleurs; change = true; }
        else if (ailleurs === null && k in travail.brut) set.call(localStorage, k, travail.brut[k]);
      }
      if (change) enregistrer();
    }
  }
  // Un geste de l'enfant dans le livre (pas la barre, pas la navigation, pas la galerie)
  const geste = (e) => {
    const t = e.target;
    if (!t || !t.closest || t.closest('.projets-fenetre, .barre-livre, .nav-pages, .chapitres')) return;
    if (t.closest('.double-page, .blocklyWidgetDiv, .blocklyDropDownDiv')) touche = true;
  };
  for (const ev of ['pointerdown', 'keydown', 'input', 'change']) document.addEventListener(ev, geste, true);

  P.exemple = ((exemple) => (nom, opts) => {
    const n = nom || (livre.dernierMontre ? livre.dernierMontre.replace(/^\s*(👉\s*)?(Montre-moi|Montre)\s*/i, '').trim() : '') || 'exemple';
    exemple(n.charAt(0).toUpperCase() + n.slice(1), opts);
    touche = false; depuisExemple = true;
  })(P.exemple);
  P.travail = () => copie(travail);
  return P;
}

/** Recharger le livre sur le projet courant (sans les demandes d'exemple de l'adresse) */
function recharger() {
  const p = new URLSearchParams(location.search);
  const garde = new URLSearchParams();
  for (const k of ['l', 'cle']) if (p.get(k)) garde.set(k, p.get(k));
  // (même adresse avec un #… : replace() ne recharge pas ; on nettoie l'adresse puis on recharge)
  history.replaceState(null, '', `${location.pathname}?${garde}${location.hash}`);
  location.reload();
}
