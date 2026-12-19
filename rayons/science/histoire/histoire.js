// SPDX-License-Identifier: LGPL-3.0-or-later
// Outils partagés de la planche Histoire (rayon « Faire de la science ») :
// les faits sourcés (donnees/faits.json), les photos (donnees/photos.json), une photo créditée, une source cliquable,
// une petite appli à cases (titre, corps, message), des cartes à trier, une frise.
// Les textes des livres n'écrivent jamais un nombre historique à la main : ils passent par n(), an() ou v().
import { el, nombre, echapper } from '../../../commun/outils.js';
import { noterHypothese } from '../../../commun/hypothese.js';

async function charger(nom) {
  const r = await fetch(new URL(`./donnees/${nom}`, import.meta.url));
  if (!r.ok) throw new Error(`Données introuvables : ${nom}`);
  return r.json();
}

/** Les faits : { cle: { v, cite, src, url, court } } — chaque valeur vient d'une citation d'un fichier de donnees/brut/ */
export const F = await charger('faits.json');
/** Les photos : { nom: { fichier, auteur, licence, url, sujet } } */
export const PHOTOS = await charger('photos.json');

/** Valeur d'un fait (nombre, ou une liste de nombres : k = rang dans la liste) */
export function v(cle, k) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return k === undefined ? f.v : f.v[k];
}
/** Nombre d'un fait écrit à la française : « 3 000 », « 2,5 » */
export function n(cle, k, decimales = 2) { return nombre(v(cle, k), decimales); }
/** Une année : jamais d'espace (« 1803 », pas « 1 803 ») */
export function an(cle, k) { return String(v(cle, k)); }

/** Petit lien vers la source d'un fait (la citation exacte s'affiche au survol, la page de la révision s'ouvre au toucher) */
export function src(cle) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return `<a class="hi-source" href="${f.url}" target="_blank" rel="noopener" title="${echapper(f.cite)}">[${echapper(f.court)}]</a>`;
}

function adresseImage(p) { return new URL(`./images/${p.fichier}`, import.meta.url).href; }

/** Une photo (portrait…) avec son crédit visible dessous (le zoom de commun/zoom-image.js reprend ce crédit) */
export function photoHTML(nom, legende = '', classe = '') {
  const p = PHOTOS[nom];
  if (!p) throw new Error(`Photo inconnue : ${nom}`);
  return `<figure class="hi-photo ${classe}"><img src="${adresseImage(p)}" alt="${echapper((legende || p.sujet).replace(/<[^>]+>/g, ''))}" loading="lazy">`
    + `<figcaption>${legende ? `<span>${legende}</span>` : ''}<small>Image : <a href="${p.url}" target="_blank" rel="noopener">${echapper(p.auteur || 'Wikimedia Commons')}</a> (${echapper(p.licence)}), Wikimedia Commons</small></figcaption></figure>`;
}
export function photo(nom, legende = '', classe = '') {
  const d = el('div', { html: photoHTML(nom, legende, classe) });
  return d.firstElementChild;
}

/** Appli simple : un titre, un corps qu'on vide à chaque scène, une ligne de message */
export function appliSimple(zone, classe = '') {
  zone.classList.add('hi-appli');
  if (classe) zone.classList.add(classe);
  const titre = el('h3', { class: 'hi-titre' });
  const corps = el('div', { class: 'hi-corps' });
  const info = el('div', { class: 'hi-info', 'aria-live': 'polite' });
  zone.append(titre, corps, info);
  return {
    zone, corps,
    titre(t) { titre.innerHTML = t; },
    info(t, ton = '') { info.innerHTML = t; info.className = `hi-info ${ton}`; },
    vider() { corps.replaceChildren(); info.innerHTML = ''; info.className = 'hi-info'; },
  };
}

/** Élément SVG */
export function svg(balise, attributs = {}, ...enfants) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', balise);
  for (const [k, x] of Object.entries(attributs)) {
    if (x === undefined || x === null) continue;
    if (k === 'texte') n.textContent = x;
    else if (k.startsWith('on') && typeof x === 'function') n.addEventListener(k.slice(2), x);
    else n.setAttribute(k, x);
  }
  for (const e of enfants.flat()) if (e) n.append(e);
  return n;
}

/**
 * Trier des cartes dans des bacs : on touche une carte, puis un bac (tout au doigt, pas de glisser obligatoire).
 * cartes = [{ id, t, bac, pourquoi }], bacs = [{ id, t }]. quandFini(nbJustes, total) est appelé quand toutes sont rangées.
 */
export function trier(zone, { cartes, bacs, quandFini, quandRange }) {
  let choisie = null;
  const place = {};
  const tas = el('div', { class: 'hi-tas' });
  const lesBacs = el('div', { class: 'hi-bacs' });
  const boutons = new Map();
  const explication = el('div', { class: 'hi-pourquoi', 'aria-live': 'polite' });
  const choisir = (c, b) => {
    choisie = c;
    for (const x of boutons.values()) x.classList.toggle('choisie', x === b);
    explication.innerHTML = '👉 Maintenant, touche le bac où tu la ranges.';
  };
  for (const c of cartes) {
    const b = el('button', { class: 'hi-carte', 'data-carte': c.id, onclick: () => { if (!(c.id in place)) choisir(c, b); } }, c.t);
    boutons.set(c.id, b);
    tas.append(b);
  }
  for (const bac of bacs) {
    const contenu = el('div', { class: 'hi-bac-contenu' });
    const boite = el('button', { class: 'hi-bac', 'data-bac': bac.id, onclick: () => {
      if (!choisie) { explication.innerHTML = 'Touche d\'abord une carte.'; return; }
      const c = choisie; choisie = null;
      place[c.id] = bac.id;
      const juste = c.bac === bac.id || (Array.isArray(c.bac) && c.bac.includes(bac.id));
      const b = boutons.get(c.id);
      b.classList.remove('choisie');
      b.classList.add(juste ? 'juste' : 'fausse');
      b.disabled = true;
      contenu.append(el('div', { class: `hi-rangee ${juste ? 'juste' : 'fausse'}` }, juste ? '✓ ' : '💡 ', c.t));
      explication.innerHTML = `${juste ? '👍 Ton classement tient.' : `🤔 Surprise : elle va plutôt dans « ${bacs.find((x) => x.id === (Array.isArray(c.bac) ? c.bac[0] : c.bac)).t} ».`} ${c.pourquoi || ''}`;
      if (quandRange) quandRange(c, juste);
      if (Object.keys(place).length === cartes.length && quandFini) {
        const justes = cartes.filter((x) => x.bac === place[x.id] || (Array.isArray(x.bac) && x.bac.includes(place[x.id]))).length;
        quandFini(justes, cartes.length);
      }
    } }, el('b', {}, bac.t), contenu);
    lesBacs.append(boite);
  }
  zone.append(tas, lesBacs, explication);
  return { place };
}

/** Petite frise : [[année, texte], …] dessinée de gauche à droite (les années sont espacées selon leur écart réel) */
export function frise(evenements, { titre = '' } = {}) {
  const ans = evenements.map((e) => e[0]);
  const min = Math.min(...ans), max = Math.max(...ans);
  const boite = el('div', { class: 'hi-frise' });
  if (titre) boite.append(el('div', { class: 'hi-frise-titre' }, titre));
  const ligne = el('ol', { class: 'hi-frise-liste' });
  for (const [a, t] of evenements) {
    ligne.append(el('li', { style: { '--pos': max === min ? '0' : String((a - min) / (max - min)) } },
      el('b', {}, String(a)), el('span', { html: t })));
  }
  boite.append(ligne);
  return boite;
}

/**
 * Une question à choix, « hypothèse d'abord » (règle de Clément du 19/12) : UNE seule réponse, verrouillée.
 * options = [{ id, t, juste, pourquoi }] (juste : true / false, ou absent pour un pari sans bonne réponse ici).
 * raisons = [{ id, t }] (facultatif) : « parce que… » ; on choisit alors une option, une raison, puis on verrouille.
 * deja = { id, raison } : réponse déjà donnée (on la remontre verrouillée, sans rappeler quand).
 * livre + idHyp : la réponse va dans « 📒 Tes hypothèses » (commun/hypothese.js).
 * quand(option, raison) est appelé au verrou. Renvoie la boîte, avec boite.repondre(id, raison) (pour « Montre-moi »).
 */
export function question(zone, { intitule, options, quand, raisons, deja, livre, idHyp }) {
  const boite = el('div', { class: 'hi-question' });
  boite.append(el('div', { class: 'hi-intitule', html: intitule }));
  const rangee = el('div', { class: 'hi-options' });
  const raisonsBoite = el('div', { class: 'hi-raisons-pari' });
  const btn = el('button', { class: 'principal hi-verrou', disabled: true }, '🔒 Je verrouille ma réponse');
  const retour = el('div', { class: 'hi-pourquoi', 'aria-live': 'polite' });
  let choisie = null, raison = null, verrou = false;
  const bonne = options.find((o) => o.juste === true);
  const boutons = options.map((o) => el('button', { class: 'hi-option', 'data-option': o.id, onclick: () => {
    if (verrou) return;
    choisie = o;
    for (const b of boutons) b.classList.toggle('choisie', b.dataset.option === o.id);
    if (raisons) btn.disabled = false; else verrouiller();
  } }, el('span', { html: o.t })));
  const puces = (raisons || []).map((r) => el('button', { class: 'petit hi-raison-pari', 'data-raison': r.id, onclick: () => {
    if (verrou) return;
    raison = raison && raison.id === r.id ? null : r;
    for (const b of puces) b.classList.toggle('choisie', !!raison && b.dataset.raison === raison.id);
  } }, r.t));
  function verrouiller(restaure = false) {
    if (verrou || !choisie) return;
    verrou = true;
    for (const b of [...boutons, ...puces]) b.disabled = !b.classList.contains('choisie');
    btn.remove();
    const o = choisie;
    if (o.juste !== undefined) {
      boutons.find((b) => b.dataset.option === o.id).classList.add(o.juste ? 'juste' : 'fausse');
      if (!o.juste && bonne) { const b = boutons.find((x) => x.dataset.option === bonne.id); b.classList.add('juste', 'montree'); }
    }
    const tienne = raison ? ` <i>(parce que : ${raison.t})</i>` : '';
    retour.innerHTML = o.juste === undefined ? `🔒 Ta réponse : « ${o.t} »${tienne}.`
      : o.juste ? `👍 Ton hypothèse tient${tienne}. ${o.pourquoi || ''}`
        : `🤔 Ta réponse : « ${o.t} »${tienne}. ${o.pourquoi || ''}${bonne && bonne.pourquoi ? `<br>💡 « ${bonne.t} » : ${bonne.pourquoi}` : ''}`;
    if (!restaure) {
      if (livre && idHyp && bonne) {
        noterHypothese(livre, { id: idHyp, question: intitule, pari: o.t, reponse: bonne.t, proche: !!o.juste, raison: raison ? raison.t : '' });
      }
      if (quand) quand(o, raison);
    }
  }
  btn.addEventListener('click', () => verrouiller());
  rangee.append(...boutons);
  boite.append(rangee);
  if (raisons) boite.append(el('div', { class: 'hi-sous' }, '🧠 Parce que… ', el('small', {}, '(facultatif)')), raisonsBoite, btn);
  raisonsBoite.append(...puces);
  boite.append(retour);
  zone.append(boite);
  boite.repondre = (id, idRaison) => { if (verrou) return; choisie = options.find((o) => o.id === id); raison = (raisons || []).find((r) => r.id === idRaison) || null; verrouiller(); };
  if (deja && deja.id) {
    choisie = options.find((o) => o.id === deja.id) || null;
    raison = (raisons || []).find((r) => r.id === deja.raison) || null;
    if (choisie) { boutons.find((b) => b.dataset.option === choisie.id).classList.add('choisie'); if (raison) puces.find((b) => b.dataset.raison === raison.id)?.classList.add('choisie'); verrouiller(true); }
  }
  return boite;
}
