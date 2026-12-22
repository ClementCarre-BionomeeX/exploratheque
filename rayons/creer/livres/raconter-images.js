// SPDX-License-Identifier: LGPL-3.0-or-later
// « Raconter en images » : le pont entre les livres « Raconter une histoire » / « Créer un personnage » et l'atelier BD.
// D'une histoire écrite à des cases : choisir les moments clés (un par case), le plan de chaque case (large, moyen,
// gros), montrer l'émotion, bulle / récitatif / onomatopée, l'ordre de lecture, le temps dans la gouttière, une grande
// case pour le grand moment ; puis « 📖 → 🎨 » envoie le découpage dans l'atelier BD (#bd=…, rayons/creer/bd/format.js).
import { hypothese, noterHypothese } from '../../../commun/hypothese.js';
import { el, melanger, echapper } from '../../../commun/outils.js';
import { dessinerPlanche, adresseDocument } from '../bd/format.js';
import { DECORS } from '../bd/decors.js';
import { JAMAIS_OBLIGE, avecLisMoi, rangeeChoix, lireFiches, ficheVersPersoBD } from '../histoire/commun.js';
import { etapesDuPlan } from './histoire-libre.js';
import { ETAPES } from '../histoire/frise.js';
import { sourceHTML } from '../images/faits.js';
import {
  HISTOIRES, HISTOIRE, PLANS, PLAN, EXPRESSIONS, NOM_EXPRESSION, TYPES_TEXTE, QUI, MAX_CASES,
  phrase, caseDepuisPhrase, decoupageHistoire, decoupageDepuisPlan, caseVide, quiDans, mettreQui, verifierChoix,
  bdDuDecoupage, bande, miseEnPage, elementsCase, LOU, TOM,
} from '../images/histoires.js';

const CLE_PLAN_HISTOIRE = 'exploratheque.creer.histoire.plan'; // le plan du livre « Toutes les histoires sont permises »
const DECORS_LISTE = Object.entries(DECORS).map(([v, d]) => [v, `${d.icone} ${d.nom}`]);
const NOM_ETAPE = Object.fromEntries(ETAPES.map((e) => [e.id, e]));
const etiquetteEtape = (id) => (NOM_ETAPE[id] ? `<span class="ri-etape" style="--c:${NOM_ETAPE[id].couleur}">${NOM_ETAPE[id].nom}</span>` : '');

// ------------------------------------------------------------------ Données des petits jeux
export const UNE_CASE = [
  { q: '« Lou court derrière son ballon. »', bon: 1, montre: ['b6'], dit: 'Une seule action, à un seul moment : une case suffit.' },
  { q: '« Le vent emporte le ballon, puis le chien de Tom attrape la ficelle. »', bon: 2, montre: ['b3', 'b8'], dit: 'Deux moments différents (et même deux endroits) : il faut deux cases. Le « puis » est un bon indice !' },
  { q: '« Moustache ronronne sur les genoux de Tom. »', bon: 1, montre: ['c8'], dit: 'Un seul instant, tout calme : une case.' },
  { q: '« Tom entend miaou dans l\'arbre, et Lou apporte une échelle. »', bon: 2, montre: ['c6', 'c7'], dit: 'D\'abord il entend, ensuite Lou arrive : deux instants, deux cases.' },
];

// Bulle, récitatif, bruit… ou rien du tout ? (cas = phrase dont on dessine la case)
export const TEXTES = [
  { cas: 'b1', texte: 'Un matin, au parc…', bon: 'recitatif', dit: 'C\'est le narrateur qui dit <b>quand</b> et <b>où</b> : un récitatif.' },
  { cas: 'b3', texte: 'FFFOUU', bon: 'onomatopee', dit: 'C\'est le bruit du vent : une onomatopée, écrite en grand dans le dessin.' },
  { cas: 'b3', texte: 'Mon ballon !', bon: 'bulle', forme: 'cri', dit: 'C\'est Lou qui crie : une bulle (de cri, avec des pointes).' },
  { cas: 'b6', texte: 'Lou court.', bon: 'rien', dit: 'Le dessin montre déjà Lou qui court : l\'écrire ne servirait à rien !' },
  { cas: 'b8', texte: 'OUAF !', bon: 'onomatopee', dit: 'Le chien aboie : une onomatopée.' },
  { cas: 'b5', texte: 'Lou a très peur.', bon: 'rien', dit: 'En gros plan, son visage le montre déjà. Montrer plutôt que dire !' },
  { cas: 'b9', texte: 'Merci, Tom !', bon: 'bulle', forme: 'parole', dit: 'Lou parle à Tom : une bulle de parole, avec la pointe vers Lou.' },
];
const CHOIX_TEXTE = [['recitatif', '📜 Récitatif'], ['bulle', '💬 Bulle'], ['onomatopee', '💥 Onomatopée'], ['rien', '🚫 Rien, le dessin suffit']];

// Ce qui se passe dans la gouttière (les passages de Scott McCloud)
export const PASSAGES = [
  { id: 'moment', nom: '⏱️ Un tout petit instant', fait: 'transitionMoment' },
  { id: 'action', nom: '🏃 L\'action suivante', fait: 'transitionAction' },
  { id: 'sujet', nom: '👀 On regarde quelqu\'un d\'autre', fait: 'transitionSujet' },
  { id: 'scene', nom: '🚪 On change de lieu ou de moment', fait: 'transitionScene' },
];
const avec = (id, modif) => { const c = caseDepuisPhrase(phrase(id), { plan: 'conseil' }); modif(c); return c; };
export const GOUTTIERES = [
  { bon: 'moment', cases: () => [
    avec('b1', (c) => { c.plan = 'moyen'; c.textes = []; c.objets = [{ nom: 'ballon', x: 0.68, y: 0.42, t: 0.26 }]; }),
    avec('b1', (c) => { c.plan = 'moyen'; c.textes = []; c.acteurs[0].expression = 'surpris'; c.objets = [{ nom: 'ballon', x: 0.72, y: 0.3, t: 0.26 }, { nom: 'exclamation', x: 0.2, y: 0.2, t: 0.14 }]; })],
    dit: 'Presque rien n\'a changé : le ballon a juste un peu glissé. Un tout petit instant, comme au ralenti.' },
  { bon: 'action', cases: () => [avec('b8', () => {}), avec('b9', () => {})],
    dit: 'Le chien attrape le ballon… et juste après, Lou le serre dans ses bras. On a sauté directement à l\'action suivante.' },
  { bon: 'sujet', cases: () => [avec('b6', (c) => { c.plan = 'moyen'; }), avec('b8', (c) => { c.plan = 'moyen'; c.textes = []; c.objets = [{ nom: 'chien', x: 0.66, y: 0.7, t: 0.3 }]; c.acteurs[0].expression = 'surpris'; })],
    dit: 'Même moment, même ville : mais la « caméra » quitte Lou pour regarder Tom et son chien.' },
  { bon: 'scene', cases: () => [avec('c3', (c) => { c.plan = 'moyen'; c.textes = [c.textes[1]]; }), avec('c6', () => {})],
    dit: 'On quitte la maison pour le jardin, et le récitatif « Dans le jardin… » le dit. On a changé de lieu.' },
];

// ------------------------------------------------------------------ L'appli de droite
let generation = 0;
function vider(app) { app.consigne.innerHTML = ''; app.choix.replaceChildren(); app.outils.replaceChildren(); app.scene.replaceChildren(); app.livre.taire(); app.gen = ++generation; }
const plusTard = (app, f, ms) => { const g = app.gen; setTimeout(() => { if (app.gen === g) f(); }, ms); };
let n = 0;
function dessiner(cible, doc, opts = {}) { return dessinerPlanche(cible, doc, { prefixe: `ri${n++}`, ...opts }); }
/** Rond numéroté sur une case */
function numero(svg, c, k, couleur = '#2f6db5') {
  const t = Math.max(7, Math.min(c.w, c.h) * 0.2);
  svg.insertAdjacentHTML('beforeend', `<g class="ri-numero" pointer-events="none"><circle cx="${c.x + t * 0.7}" cy="${c.y + c.h - t * 0.7}" r="${t * 0.55}" fill="${couleur}" stroke="#fff" stroke-width="${t * 0.08}"/><text x="${c.x + t * 0.7}" y="${c.y + c.h - t * 0.48}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="${t * 0.62}" fill="#fff">${k}</text></g>`);
}
/** Zones à toucher posées sur les cases */
function zonesCases(svg, cases, surTouche) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  for (const c of cases) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for (const [k, v] of Object.entries({ x: c.x, y: c.y, width: c.w, height: c.h, fill: 'transparent', class: 'ri-case-jeu', 'data-case': c.id })) r.setAttribute(k, v);
    r.addEventListener('click', () => surTouche(c, r));
    g.append(r);
  }
  svg.append(g);
}
function cadreAutour(svg, c, couleur = '#e8536a') {
  svg.querySelectorAll('.ri-selection').forEach((x) => x.remove());
  if (c) svg.insertAdjacentHTML('beforeend', `<rect class="ri-selection" pointer-events="none" x="${c.x - 1.5}" y="${c.y - 1.5}" width="${c.w + 3}" height="${c.h + 3}" fill="none" stroke="${couleur}" stroke-width="2.2" stroke-dasharray="5 3"/>`);
}

function monter(zone, livre) {
  zone.classList.add('appli-ri');
  const scene = el('div', { class: 'ri-scene' });
  const outils = el('div', { class: 'ri-outils' });
  const consigne = el('p', { class: 'ri-consigne', 'aria-live': 'polite' });
  const choix = el('div', { class: 'ri-choix' });
  zone.append(el('div', { class: 'ri' }, outils, scene, consigne, choix));
  const app = { scene, outils, consigne, choix, livre, gen: 0 };
  const garde = livre.lire('decoupage', null);
  app.dec = garde && Array.isArray(garde.cases) && garde.cases.length ? garde : decoupageHistoire('ballon');
  app.garder = () => livre.garder('decoupage', app.dec);
  return app;
}

const net = (t) => { const x = String(t || '').replace(/^(Oui|Non|Exactement)\s*[!:,.…]*\s*/, ''); return x.charAt(0).toUpperCase() + x.slice(1); };
/**
 * Une question « hypothèse d'abord » (règle de Clément du 19/12) ; options = [{ v, texte, bon, dit }].
 * On touche UNE réponse : elle est verrouillée, surChoix(o) montre ce qu'elle donnerait, puis la comparaison explique
 * (sans « essaie encore »). suite(bonne, { juste }) vient après, que l'hypothèse tienne ou non.
 */
function question(app, texte, options, { suite, surChoix, id } = {}) {
  app.consigne.innerHTML = texte;
  const bonne = options.find((o) => o.bon);
  const h = hypothese({
    livre: app.livre, id: id || `ri-${[...texte].reduce((x, c) => (x * 31 + c.charCodeAt(0)) | 0, 7).toString(36).replace('-', 'm')}`, compact: true, memoire: false, question: '',
    choix: options.map((o) => ({ v: String(o.v), t: o.texte })),
    reponse: String(bonne.v),
    reveler: (pari) => { if (surChoix) surChoix(options.find((o) => String(o.v) === pari)); },
    comparer: (pari) => {
      const o = options.find((x) => String(x.v) === pari);
      return o.bon ? `👍 Ton hypothèse tient. ${net(o.dit)}` : `🤔 Ton hypothèse : <b>${o.texte}</b>. ${net(o.dit)} Ce qui marche le mieux ici : <b>${bonne.texte}</b>. ${net(bonne.dit)}`;
    },
    apres: (b) => { if (suite) suite(bonne, { juste: b.proche }); },
  });
  h.el.classList.add('ri-reponses');
  app.choix.replaceChildren(h.el);
  return h;
}
function boutonSuivant(app, texte, f) {
  if (app.choix.querySelector('[data-role=suivant-jeu]')) return;
  app.choix.append(el('button', { type: 'button', class: 'principal', 'data-role': 'suivant-jeu', onclick: f }, texte));
}

// ---------- Page 1 : de l'histoire aux cases ----------
function jouerIntro(app) {
  const dec = decoupageHistoire('ballon', null, { plan: 'conseil' });
  dec.cases.find((c) => c.id === 'b8').grande = true;
  const texte = el('ol', { class: 'ri-histoire' }, ...HISTOIRE.ballon.phrases.map((p) => el('li', { 'data-phrase': p.id, class: p.role === 'cle' ? 'cle' : '' }, p.texte)));
  const planche = el('div', { class: 'ri-planche' });
  app.scene.replaceChildren(el('div', { class: 'ri-deux' }, el('div', { class: 'ri-carte-texte' }, el('div', { class: 'hs-etiquette' }, '📖 L\'histoire écrite'), texte), el('div', {}, el('div', { class: 'hs-etiquette' }, '🎨 La même histoire en BD'), planche)));
  const svg = dessiner(planche, bdDuDecoupage(dec));
  app.intro = { dec, texte, svg };
}
function relierIntro(app) {
  const { dec, texte, svg } = app.intro || {};
  if (!svg) return;
  const cases = bdDuDecoupage(dec).pages[0].cases;
  dec.cases.forEach((c, k) => {
    numero(svg, cases[k], k + 1, '#e8536a');
    const li = texte.querySelector(`[data-phrase=${c.id}]`);
    if (li) { li.classList.add('relie'); li.dataset.n = k + 1; }
  });
  app.livre.dire('Chaque case porte le numéro de sa phrase. Les phrases sans numéro n\'ont pas eu de case : le dessin les montre déjà, ou elles ne changent rien à l\'histoire.', 'bon');
  app.livre.reussir('relier');
}

// ---------- Page 2 : les moments clés ----------
function jouerMoments(app, hid = app.histoireMoments || 'ballon') {
  app.histoireMoments = hid;
  const h = HISTOIRE[hid];
  const choisies = new Set();
  const apercu = el('div', { class: 'ri-bande' });
  const compte = el('span', { class: 'ri-compte' });
  let verifie = false; // « tout proposer puis vérifier » : une vérification par découpage, puis « ↺ Refaire »
  const cartes = el('div', { class: 'ri-phrases' }, ...h.phrases.map((p) => el('button', { type: 'button', class: 'ri-phrase', 'data-phrase': p.id, 'aria-pressed': 'false', onclick: (ev) => {
    if (verifie) return;
    const b = ev.currentTarget;
    if (choisies.has(p.id)) choisies.delete(p.id); else choisies.add(p.id);
    b.classList.toggle('choisie', choisies.has(p.id)); b.setAttribute('aria-pressed', String(choisies.has(p.id)));
    b.classList.remove('bon', 'faux');
    maj();
  } }, p.texte)));
  const maj = () => {
    const ids = h.phrases.filter((p) => choisies.has(p.id)).map((p) => p.id);
    compte.textContent = `${ids.length} case${ids.length > 1 ? 's' : ''} sur ${MAX_CASES} au plus`;
    if (ids.length) {
      const b = bande(ids.map((id) => caseDepuisPhrase(phrase(id), { plan: 'conseil' })), { hauteur: 70 });
      dessiner(apercu, b.doc, { cadre: b.cadre });
    } else apercu.innerHTML = '<p class="ri-vide">Touche les phrases qui méritent une case : elles apparaissent ici.</p>';
  };
  app.outils.replaceChildren(rangeeChoix(HISTOIRES.map((x) => [x.id, `${x.icone} ${x.titre}`]), hid, (v) => { vider(app); jouerMoments(app, v); }));
  app.scene.replaceChildren(cartes, apercu);
  app.choix.replaceChildren(compte,
    el('button', { type: 'button', class: 'principal', 'data-role': 'verifier', onclick: () => verifier() }, '🔒 Je vérifie mon découpage'),
    el('button', { type: 'button', 'data-role': 'garder-quand-meme', onclick: () => garder('Ton découpage est gardé tel quel : c\'est toi l\'auteur !') }, '💾 Garder mon découpage'));
  app.consigne.innerHTML = `« ${h.titre} » : quelles phrases auront leur case ?`;
  const garder = (msg) => {
    const ids = h.phrases.filter((p) => choisies.has(p.id)).map((p) => p.id);
    if (!ids.length) { app.livre.dire('Choisis d\'abord au moins une phrase.', 'attention'); return; }
    if (ids.length > MAX_CASES) { app.livre.dire(`Pas plus de ${MAX_CASES} cases pour une page : enlève une phrase.`, 'attention'); return; }
    app.dec = decoupageHistoire(hid, ids);
    app.garder();
    app.livre.dire(`${msg} Il te suit dans les pages suivantes (et jusqu'à l'atelier).`, 'bon');
    app.livre.signaler('decoupe', ids.length);
  };
  const refaire = () => {
    verifie = false;
    for (const b of cartes.children) b.classList.remove('bon', 'faux', 'manque');
    const bv = app.choix.querySelector('[data-role=verifier]'); if (bv) bv.disabled = false;
    app.choix.querySelector('[data-role=refaire]')?.remove();
    app.livre.taire();
  };
  const verifier = ({ montre = false } = {}) => {
    if (verifie) return;
    if (!choisies.size) { app.livre.dire('Choisis d\'abord les phrases qui auront leur case : c\'est ton hypothèse.', 'attention'); return; }
    const v = verifierChoix(hid, [...choisies]);
    verifie = true;
    for (const b of cartes.children) {
      const p = phrase(b.dataset.phrase);
      b.classList.toggle('bon', choisies.has(p.id) && p.role === 'cle');
      b.classList.toggle('faux', choisies.has(p.id) && p.role === 'detail');
      b.classList.toggle('manque', !choisies.has(p.id) && p.role === 'cle');
    }
    const bv = app.choix.querySelector('[data-role=verifier]'); if (bv) bv.disabled = true;
    app.choix.append(el('button', { type: 'button', 'data-role': 'refaire', onclick: refaire }, '↺ Refaire mon découpage'));
    if (!montre) noterHypothese(app.livre, { id: `moments-${hid}`, question: `« ${h.titre} » : quelles phrases auront leur case ?`, pari: `${choisies.size} phrase${choisies.size > 1 ? 's' : ''} choisie${choisies.size > 1 ? 's' : ''}`, reponse: `${h.phrases.filter((p) => p.role === 'cle').length} moments où l'histoire change`, proche: v.ok });
    if (v.ok) {
      app.livre.reussir(`moments-${hid}`);
      garder(`Bravo ! Chaque case est un moment où l'histoire change.`);
      app.livre.signaler('moments-ok', hid);
      return;
    }
    const msgs = [];
    if (v.details.length) msgs.push(`« ${echapper(v.details[0].texte)} » : ${v.details[0].dit}`);
    if (v.manquent.length) msgs.push(`Il manque un moment où l'histoire change : « ${echapper(v.manquent[0].texte)} » ${etiquetteEtape(v.manquent[0].etape)}`);
    if (v.trop) msgs.push(`Plus de ${MAX_CASES} cases : la page serait très chargée.`);
    app.livre.dire(`🤔 ${msgs.join('<br>')}<br><small>En pointillés : les moments où l'histoire change. Tu peux aussi garder ton idée (💾), ou refaire ton découpage (↺).</small>`, '');
  };
  maj();
  app.montrerMoments = () => {
    refaire();
    for (const b of cartes.children) { const p = phrase(b.dataset.phrase); if ((p.role === 'cle') !== choisies.has(p.id)) b.click(); }
    verifier({ montre: true }); // « Montre-moi » : la réponse est montrée, rien n'est noté
  };
}

// ---------- Page 3 : une case, un instant ----------
function jouerUneCase(app, i = 0) {
  const q = UNE_CASE[i];
  const zoneDessin = el('div', { class: 'ri-bande' });
  app.scene.replaceChildren(el('p', { class: 'ri-phrase-grande' }, q.q), zoneDessin);
  zoneDessin.innerHTML = '<p class="ri-vide">Combien de cases pour cette phrase ?</p>';
  question(app, `Phrase ${i + 1} sur ${UNE_CASE.length} : une case ou deux ?`, [1, 2].map((k) => ({ v: k, texte: k === 1 ? '▢ 1 case' : '▢▢ 2 cases', bon: k === q.bon, dit: k === q.bon ? q.dit : (k === 1 ? 'Une case ne montre qu\'un instant… et ici il se passe deux choses l\'une après l\'autre.' : 'Il ne se passe qu\'une chose : deux cases montreraient deux fois la même image.') })), {
    suite: () => {
      const b = bande(q.montre.map((id) => caseDepuisPhrase(phrase(id), { plan: 'conseil' })), { hauteur: 90, largeur: q.montre.length === 1 ? 150 : 277 });
      dessiner(zoneDessin, b.doc, { cadre: b.cadre });
      if (i + 1 < UNE_CASE.length) boutonSuivant(app, 'Phrase suivante ▶', () => { vider(app); jouerUneCase(app, i + 1); });
      else { app.livre.reussir('une-case'); boutonSuivant(app, '↺ Recommencer', () => { vider(app); jouerUneCase(app, 0); }); }
    },
  });
}

// ---------- Page 4 : le plan de chaque case ----------
function casesDecoupage(app) {
  if (!app.dec.cases.length) app.dec = decoupageHistoire('ballon');
  return app.dec.cases;
}
function jouerPlans(app, k = app.casePlan || 0) {
  const cases = casesDecoupage(app);
  k = Math.max(0, Math.min(cases.length - 1, k));
  app.casePlan = k;
  const cas = cases[k];
  const grand = el('div', { class: 'ri-case-seule' });
  const b = bande([cas], { hauteur: 120, largeur: 180 });
  dessiner(grand, b.doc, { cadre: b.cadre });
  const pastilles = el('div', { class: 'ri-pastilles' }, ...cases.map((c, j) => el('button', { type: 'button', class: `${j === k ? 'actif' : ''} ${c.plan ? 'fait' : ''}`, 'data-case': j, title: c.texte, onclick: () => { vider(app); jouerPlans(app, j); } },
    `${j + 1} ${c.plan ? PLAN[c.plan].icone : '❔'}`)));
  app.outils.replaceChildren(el('span', { class: 'etiquette' }, 'Case :'), pastilles);
  app.scene.replaceChildren(el('p', { class: 'ri-phrase-grande' }, `${k + 1}. ${cas.texte}`), grand);
  const choix = rangeeChoix(PLANS.map((p) => [p.id, `${p.icone} ${p.nom}`]), cas.plan, (v) => {
    cas.plan = v; app.garder();
    const nb = bande([cas], { hauteur: 120, largeur: 180 });
    dessiner(grand, nb.doc, { cadre: nb.cadre });
    pastilles.children[k].textContent = `${k + 1} ${PLAN[v].icone}`; pastilles.children[k].classList.add('fait');
    const c = cas.conseil;
    let dit = `<b>${PLAN[v].nom}</b> : ${PLAN[v].dit}`;
    if (c && c.plan === v) dit += `<br>✔ ${c.pourquoi}`;
    else if (c) dit += `<br>Ça marche aussi ! Beaucoup d'auteurs choisiraient ici le <b>${PLAN[c.plan].nom.toLowerCase()}</b> : ${c.pourquoi.charAt(0).toLowerCase()}${c.pourquoi.slice(1)}`;
    app.livre.dire(dit, c && c.plan !== v ? '' : 'bon');
    if (cases.every((x) => x.plan)) { app.livre.reussir('plans'); app.livre.signaler('plans-ok'); }
  });
  choix.classList.add('ri-plans');
  app.consigne.innerHTML = 'Choisis la « caméra » pour ce moment :';
  app.choix.replaceChildren(choix, el('div', { class: 'ri-nav' },
    el('button', { type: 'button', disabled: k === 0, onclick: () => { vider(app); jouerPlans(app, k - 1); } }, '◀ Case d\'avant'),
    el('button', { type: 'button', 'data-role': 'case-suivante', disabled: k === cases.length - 1, onclick: () => { vider(app); jouerPlans(app, k + 1); } }, 'Case suivante ▶')));
}

// ---------- Page 5 : l'émotion sur le visage ----------
function jouerEmotions(app, tour = 0, liste = null) {
  liste = liste || melanger(['joyeux', 'triste', 'surpris', 'fache', 'peur']);
  if (tour >= liste.length) {
    app.scene.replaceChildren(el('p', { class: 'ri-phrase-grande' }, '✔ Tu as lu toutes les émotions sur le visage de Lou, sans un seul mot !'));
    app.livre.reussir('emotions');
    app.choix.replaceChildren(el('button', { type: 'button', onclick: () => { vider(app); jouerEmotions(app); } }, '↺ Rejouer'));
    return;
  }
  const ex = liste[tour];
  const cas = { ...caseVide(), decor: 'foret', acteurs: [{ qui: 'lou', expression: ex, x: 0.5 }], textes: [] };
  const deux = el('div', { class: 'ri-bande' });
  const b = bande([cas, cas], { plan: ['large', 'gros'], hauteur: 100, largeur: 220 });
  dessiner(deux, b.doc, { cadre: b.cadre });
  app.scene.replaceChildren(el('div', { class: 'ri-legendes' }, el('span', {}, '🏞️ Plan large'), el('span', {}, '🙂 Gros plan')), deux);
  question(app, `Émotion ${tour + 1} sur ${liste.length} : que ressent Lou ?`, EXPRESSIONS.filter(([v]) => v !== 'neutre').map(([v, t]) => ({ v, texte: t, bon: v === ex,
    dit: v === ex ? `Lou est ${NOM_EXPRESSION[ex]} : ses yeux, ses sourcils et sa bouche le montrent. En plan large, c'était presque impossible à voir !` : `Lou ${NOM_EXPRESSION[v] ? `aurait l'air ${NOM_EXPRESSION[v]}` : 'aurait un autre visage'} avec d'autres sourcils, d'autres yeux, une autre bouche.` })), {
    suite: () => boutonSuivant(app, 'Suivant ▶', () => { vider(app); jouerEmotions(app, tour + 1, liste); }),
  });
}

// ---------- Page 6 : bulle, récitatif, onomatopée… ou rien ----------
function jouerTextes(app, i = 0) {
  const t = TEXTES[i];
  const cas = caseDepuisPhrase(phrase(t.cas), { plan: 'conseil' });
  const zoneDessin = el('div', { class: 'ri-case-seule' });
  const montrer = (type) => {
    const textes = type === 'rien' || !type ? [] : [{ type: type === 'bulle' ? (t.forme || 'parole') : type, texte: t.texte, qui: 0 }];
    const b = bande([cas], { hauteur: 120, largeur: 180, textes: [textes] });
    dessiner(zoneDessin, b.doc, { cadre: b.cadre });
  };
  montrer(null);
  app.scene.replaceChildren(el('p', { class: 'ri-phrase-grande' }, `« ${t.texte} »`), zoneDessin);
  question(app, `Texte ${i + 1} sur ${TEXTES.length} : comment l'écrire dans cette case ?`, CHOIX_TEXTE.map(([v, texte]) => ({ v, texte, bon: v === t.bon,
    dit: v === t.bon ? t.dit : { recitatif: 'Le récitatif, c\'est la voix du narrateur (quand, où, ce qu\'on ne voit pas).', bulle: 'Une bulle, c\'est un personnage qui parle ou pense.', onomatopee: 'Une onomatopée imite un bruit.', rien: 'Sans texte, il faut que le dessin seul suffise à le dire.' }[v] })), {
    surChoix: (o) => montrer(o.v),
    suite: () => {
      if (i + 1 < TEXTES.length) boutonSuivant(app, 'Texte suivant ▶', () => { vider(app); jouerTextes(app, i + 1); });
      else { app.livre.reussir('textes'); boutonSuivant(app, '↺ Recommencer', () => { vider(app); jouerTextes(app, 0); }); }
    },
  });
}

// ---------- Page 7 : remettre les cases dans l'ordre ----------
export const ORDRE_IDS = ['c1', 'c3', 'c6', 'c7', 'c8'];
// Le mélange de départ est fixe : la page s'ouvre toujours sur le même désordre (à remettre dans l'ordre)
export const ORDRE_MELANGE = ['c6', 'c1', 'c8', 'c3', 'c7'];
function jouerOrdre(app) {
  let ordre = [...ORDRE_MELANGE];
  app.ordre = ordre;
  let choisie = -1;
  const planche = el('div', { class: 'ri-planche' });
  const redessiner = () => {
    const cases = miseEnPage(ordre.length);
    const elements = ordre.flatMap((id, k) => elementsCase(caseDepuisPhrase(phrase(id), { plan: 'conseil' }), cases[k], { prefixe: 'o' }));
    const svg = dessiner(planche, { format: 'exploratheque-bd', version: 1, personnages: [LOU, TOM], pages: [{ orientation: 'portrait', cases, elements }] });
    cases.forEach((c, k) => numero(svg, c, k + 1));
    zonesCases(svg, cases, (c) => {
      const k = cases.indexOf(c);
      if (choisie < 0) { choisie = k; cadreAutour(svg, c); app.consigne.innerHTML = `Case ${k + 1} choisie : touche la case avec laquelle l'échanger.`; return; }
      if (choisie !== k) [ordre[choisie], ordre[k]] = [ordre[k], ordre[choisie]];
      choisie = -1;
      app.consigne.innerHTML = 'Touche deux cases pour les échanger.';
      redessiner();
    });
    app.svgOrdre = svg;
  };
  app.scene.replaceChildren(planche);
  app.consigne.innerHTML = '« Le chat de Tom » est tout mélangé ! Touche deux cases pour les échanger.';
  // « Tout proposer puis vérifier » : on échange les cases autant qu'on veut, SANS retour, puis une seule vérification
  let verifie = false;
  app.choix.replaceChildren(el('button', { type: 'button', class: 'principal', 'data-role': 'verifier-ordre', onclick: (ev) => {
    if (verifie) return;
    verifie = true; ev.currentTarget.disabled = true; choisie = -1;
    const bien = ordre.filter((id, k) => id === ORDRE_IDS[k]).length;
    const cases = miseEnPage(ordre.length);
    // les cases mal placées : entourées, avec leur vraie place en rouge
    ordre.forEach((id, k) => { if (id !== ORDRE_IDS[k]) { app.svgOrdre.insertAdjacentHTML('beforeend', `<rect pointer-events="none" class="ri-mal-placee" x="${cases[k].x}" y="${cases[k].y}" width="${cases[k].w}" height="${cases[k].h}" fill="none" stroke="#e8536a" stroke-width="2" stroke-dasharray="5 3"/>`); numero(app.svgOrdre, { ...cases[k], x: cases[k].x + cases[k].w * 0.78 }, ORDRE_IDS.indexOf(id) + 1, '#e8536a'); } });
    app.svgOrdre.querySelectorAll('.ri-case-jeu').forEach((r) => r.remove());
    noterHypothese(app.livre, { id: 'ordre-chat', question: 'Remettre « Le chat de Tom » dans l\'ordre', pari: `${bien} case${bien > 1 ? 's' : ''} sur ${ORDRE_IDS.length} à la bonne place`, reponse: `${ORDRE_IDS.length} sur ${ORDRE_IDS.length}`, proche: bien === ORDRE_IDS.length });
    if (bien === ORDRE_IDS.length) { app.livre.dire('👍 Ton ordre tient : l\'histoire se lit de gauche à droite, puis la rangée du dessous. Les récitatifs « Un soir… », « Dans le jardin… », « Plus tard… » étaient de bons indices !', 'bon'); app.livre.reussir('ordre'); app.livre.signaler('ordre-ok'); }
    else app.livre.dire(`🤔 Ton ordre : ${bien} case${bien > 1 ? 's' : ''} sur ${ORDRE_IDS.length} à la bonne place. Le numéro rouge donne la vraie place des autres. Les indices : qui est là au début ? Que disent les récitatifs ? Où est Moustache ?`, '');
    app.choix.append(el('button', { type: 'button', 'data-role': 'recommencer-ordre', onclick: () => { vider(app); jouerOrdre(app); } }, '↺ Recommencer'));
  } }, '🔒 Je vérifie mon ordre'));
  app.remettreOrdre = () => { ordre = [...ORDRE_IDS]; app.ordre = ordre; choisie = -1; redessiner(); app.livre.dire('Voilà l\'ordre de l\'histoire, à lire comme un livre : 1 et 2 sur la première rangée, puis 3 et 4, puis 5.', 'bon'); };
  redessiner();
}

// ---------- Page 8 : la gouttière ----------
function jouerGouttieres(app, i = 0) {
  const g = GOUTTIERES[i];
  const zoneDessin = el('div', { class: 'ri-bande' });
  const b = bande(g.cases(), { hauteur: 100, largeur: 240 });
  const svg = dessiner(zoneDessin, b.doc, { cadre: b.cadre });
  const [a, c] = b.cases;
  const gx = (a.x + a.w + c.x) / 2;
  svg.insertAdjacentHTML('beforeend', `<g class="ri-fleche-gouttiere" pointer-events="none"><line x1="${gx}" y1="${a.y - 6}" x2="${gx}" y2="${a.y + a.h + 6}" stroke="#e8536a" stroke-width="1.4" stroke-dasharray="3 2"/><text x="${gx}" y="${a.y + a.h + 9}" text-anchor="middle" font-size="5" font-weight="700" fill="#e8536a">?</text></g>`);
  app.scene.replaceChildren(zoneDessin);
  question(app, `Exemple ${i + 1} sur ${GOUTTIERES.length} : que s'est-il passé dans la gouttière (la ligne rouge) ?`, PASSAGES.map((p) => ({ v: p.id, texte: p.nom, bon: p.id === g.bon,
    dit: p.id === g.bon ? g.dit : `« ${p.nom} » voudrait dire que ${({ moment: 'presque rien n\'a bougé', action: 'le personnage est passé à l\'action suivante', sujet: 'la caméra regarde quelqu\'un d\'autre', scene: 'on a changé de lieu ou de moment' })[p.id]}.` })), {
    suite: () => {
      if (i + 1 < GOUTTIERES.length) boutonSuivant(app, 'Exemple suivant ▶', () => { vider(app); jouerGouttieres(app, i + 1); });
      else { app.livre.reussir('gouttiere'); boutonSuivant(app, '↺ Recommencer', () => { vider(app); jouerGouttieres(app, 0); }); }
    },
  });
}

// ---------- Page 9 : une grande case pour le grand moment ----------
function jouerGrande(app) {
  const cases = casesDecoupage(app);
  const planche = el('div', { class: 'ri-planche' });
  const redessiner = () => dessiner(planche, bdDuDecoupage(app.dec));
  app.scene.replaceChildren(planche);
  redessiner();
  const raison = (c) => {
    if (c.etape === 'er' || c.etape === 'ep') return [`Oui ! C'est un moment où tout bascule (${NOM_ETAPE[c.etape].nom.toLowerCase()}) : la grande case dit au lecteur « regarde bien, c'est important ».`, 'bon'];
    if (c.etape === 'si') return ['Bonne idée aussi : beaucoup de BD commencent par une grande case pour bien montrer le décor.', 'bon'];
    if (c.etape === 'sf') return ['Possible : une grande case pour finir, comme un beau tableau. Mais le moment le plus fort est souvent juste avant.', ''];
    if (c.etape === 'pe') return ['Pourquoi pas ! Mais le moment le plus fort, le « point culminant », vient souvent juste avant la fin.', ''];
    return ['C\'est ton histoire : la grande case va au moment que TU trouves le plus fort.', 'bon'];
  };
  const r = el('div', { class: 'hs-choix ri-grandes' }, ...cases.map((c, k) => el('button', { type: 'button', 'data-case': k, class: c.grande ? 'actif' : '', onclick: (ev) => {
    const deja = c.grande;
    cases.forEach((x) => { x.grande = false; });
    c.grande = !deja;
    for (const b of r.children) b.classList.toggle('actif', b === ev.currentTarget && c.grande);
    app.garder(); redessiner();
    if (c.grande) { const [dit, ton] = raison(c); app.livre.dire(dit, ton); app.livre.reussir('grande'); app.livre.signaler('grande', k); } else app.livre.dire('Plus de grande case : toutes les cases ont la même taille, le rythme est régulier.');
  } }, `⭐ ${k + 1}. ${c.texte.length > 38 ? `${c.texte.slice(0, 36)}…` : c.texte}`)));
  app.consigne.innerHTML = 'Quel moment mérite la grande case ? (touche encore pour l\'enlever)';
  app.choix.replaceChildren(r);
}

// ---------- Page 10 : mon découpage → l'atelier ----------
function planHistoire() { try { return JSON.parse(localStorage.getItem(CLE_PLAN_HISTOIRE) || 'null'); } catch { return null; } }
function editeur(app) {
  const dec = app.dec;
  const apercu = el('div', { class: 'ri-planche ri-apercu' });
  const liste = el('div', { class: 'ri-cartes' });
  const dessinerApercu = () => { dessiner(apercu, bdDuDecoupage(dec)); app.garder(); };
  const titre = el('input', { type: 'text', maxlength: '60', value: dec.titre || '', placeholder: 'Le titre de ma BD', 'data-role': 'titre', oninput: () => { dec.titre = titre.value; dessinerApercu(); } });
  const plan = planHistoire();
  const aPlan = plan && plan.textes && Object.values(plan.textes).some((t) => t && t.trim());
  const depart = (v) => {
    if (v === 'mienne') app.dec = { histoire: 'mienne', titre: 'Mon histoire', cases: [caseVide(), caseVide(), caseVide(), caseVide()] };
    else if (v === 'plan') {
      const fiche = lireFiches().find((f) => f.id === plan.heros) || null;
      app.dec = decoupageDepuisPlan(etapesDuPlan(plan), { titre: plan.titre || 'Mon histoire', heros: fiche ? ficheVersPersoBD(fiche) : null, decor: plan.decor || 'foret' });
    } else app.dec = decoupageHistoire(v, null, { plan: 'conseil' });
    app.garder(); vider(app); editeur(app);
    app.livre.dire(v === 'mienne' ? 'Quatre cases vides : écris ce qui se passe dans chacune, puis choisis le plan, qui est là, le décor et le texte.' : 'Voilà le découpage : change ce que tu veux.', 'bon');
  };
  app.outils.replaceChildren(el('span', { class: 'etiquette' }, 'Partir de :'),
    ...HISTOIRES.map((h) => el('button', { type: 'button', 'data-depart': h.id, onclick: () => depart(h.id) }, `${h.icone} ${h.titre}`)),
    el('button', { type: 'button', 'data-depart': 'mienne', onclick: () => depart('mienne') }, '✏️ Mon histoire'),
    ...(aPlan ? [el('button', { type: 'button', 'data-depart': 'plan', onclick: () => depart('plan') }, '📥 Mon plan d\'histoire')] : []));

  const carte = (c, k) => {
    const changer = (f) => (v) => { f(v); dessinerApercu(); };
    const texte = el('textarea', { rows: '2', maxlength: '160', placeholder: 'Ce qui se passe dans cette case…', 'data-champ': 'texte', oninput: () => { c.texte = texte.value; dessinerApercu(); } });
    texte.value = c.texte || '';
    const qui = quiDans(c);
    const quis = dec.heros ? [['heros', `🧑‍🎨 ${dec.heros.nom || 'Mon héros'}`], ...QUI] : QUI;
    const decors = el('select', { 'data-champ': 'decor', onchange: () => { c.decor = decors.value; dessinerApercu(); } }, ...DECORS_LISTE.map(([v, t]) => el('option', { value: v, selected: v === c.decor }, t)));
    const textes = el('div', { class: 'ri-textes' });
    const dessinerTextes = () => {
      textes.replaceChildren(...c.textes.map((t, j) => {
        const type = el('select', { 'data-champ': 'type-texte', onchange: () => { t.type = type.value; dessinerApercu(); } }, ...TYPES_TEXTE.map((x) => el('option', { value: x.id, selected: x.id === t.type }, x.nom)));
        const champ = el('input', { type: 'text', maxlength: '80', value: t.texte, 'data-champ': 'texte-case', oninput: () => { t.texte = champ.value; dessinerApercu(); } });
        return el('div', { class: 'ri-ligne-texte' }, type, champ, el('button', { type: 'button', title: 'Enlever ce texte', onclick: () => { c.textes.splice(j, 1); dessinerTextes(); dessinerApercu(); } }, '✖'));
      }), ...(c.textes.length < 3 ? [el('button', { type: 'button', 'data-role': 'ajouter-texte', onclick: () => { c.textes.push({ type: c.acteurs.length ? 'parole' : 'recitatif', texte: '…', qui: 0 }); dessinerTextes(); dessinerApercu(); } }, '➕ Un texte')] : []));
    };
    dessinerTextes();
    const zoneExpr = el('div', {});
    const dessinerExpr = () => zoneExpr.replaceChildren(c.acteurs.length ? rangeeChoix(EXPRESSIONS, c.acteurs[0].expression, changer((v) => c.acteurs.forEach((a) => { a.expression = v; })), { classe: 'ri-petits' }) : '');
    dessinerExpr();
    const deplacer = (d) => { const j = k + d; if (j < 0 || j >= dec.cases.length) return; [dec.cases[k], dec.cases[j]] = [dec.cases[j], dec.cases[k]]; app.garder(); vider(app); editeur(app); };
    return el('div', { class: `ri-carte${c.grande ? ' grande' : ''}`, 'data-carte': k },
      el('div', { class: 'ri-carte-haut' }, el('b', {}, `Case ${k + 1}`), c.etape ? el('span', { html: etiquetteEtape(c.etape) }) : null,
        el('span', { class: 'ri-espace' }),
        el('button', { type: 'button', title: 'Grande case', class: c.grande ? 'actif' : '', 'data-role': 'grande', onclick: () => { const v = !c.grande; dec.cases.forEach((x) => { x.grande = false; }); c.grande = v; app.garder(); vider(app); editeur(app); } }, '⭐'),
        el('button', { type: 'button', title: 'Monter', disabled: k === 0, onclick: () => deplacer(-1) }, '▲'),
        el('button', { type: 'button', title: 'Descendre', disabled: k === dec.cases.length - 1, onclick: () => deplacer(1) }, '▼'),
        el('button', { type: 'button', title: 'Enlever la case', disabled: dec.cases.length <= 1, 'data-role': 'enlever', onclick: () => { dec.cases.splice(k, 1); app.garder(); vider(app); editeur(app); } }, '✖')),
      texte,
      rangeeChoix(PLANS.map((p) => [p.id, `${p.icone} ${p.court}`]), c.plan || 'moyen', changer((v) => { c.plan = v; }), { classe: 'ri-petits' }),
      rangeeChoix(quis, qui, changer((v) => { mettreQui(c, v, dec.heros); dessinerExpr(); }), { classe: 'ri-petits' }),
      zoneExpr,
      el('label', { class: 'ri-decor' }, 'Décor : ', decors),
      textes);
  };
  liste.replaceChildren(...dec.cases.map(carte),
    ...(dec.cases.length < MAX_CASES ? [el('button', { type: 'button', 'data-role': 'ajouter-case', onclick: () => { dec.cases.push(caseVide()); app.garder(); vider(app); editeur(app); } }, '➕ Ajouter une case')] : []));
  app.scene.replaceChildren(el('div', { class: 'ri-editeur' }, el('div', { class: 'ri-colonne-apercu' }, el('label', { class: 'ri-titre' }, 'Titre : ', titre), apercu), liste));
  app.consigne.innerHTML = '';
  app.choix.replaceChildren(el('button', { type: 'button', class: 'principal grand', 'data-role': 'vers-atelier', onclick: () => app.versAtelier() }, '📖 → 🎨 Envoyer dans l\'atelier BD'));
  dessinerApercu();
}

// ------------------------------------------------------------------ Le livre
const entree = (f) => (app) => { vider(app); f(app); };

export default avecLisMoi({
  titre: 'Raconter en images',
  // sur téléphone : les cases de la BD se feuillettent ◀ ▶, une ou deux à la fois (commun/telephone.js)
  telephoneGalerie: { el: '.ri-cartes' },
  sousTitre: 'de l\'histoire écrite aux cases de BD',
  appliLarge: true,
  monter(zone, livre) {
    const app = monter(zone, livre);
    app.adresse = async () => adresseDocument(bdDuDecoupage(app.dec));
    app.versAtelier = async () => { livre.reussir('atelier'); location.href = await app.adresse(); };
    return app;
  },
  actions: {
    versAtelier: (app) => app.versAtelier(),
  },
  pages: [
    // 1 -------------------------------------------------------------
    {
      chapitre: 'Découper', titre: 'D\'une histoire écrite à des cases',
      texte: `<p>Tu as une histoire dans la tête, ou écrite en phrases. Pour en faire une BD, il faut la <b>découper</b> en cases.</p>
<p>Les auteurs font souvent un brouillon dessiné, avec des petites cases toutes simples : le <span class="mot" data-def="Le brouillon dessiné d'une BD (ou d'un film) : des cases rapides pour préparer l'histoire avant de la dessiner au propre. En français : « scénarimage ».">storyboard</span>. Il sert à préparer l'histoire avant de la dessiner au propre.</p>
<p>À droite, la même histoire, écrite puis dessinée. Regarde : toutes les phrases n'ont pas eu leur case !</p>
<button class="montre" data-action="relier">Montre-moi quelle phrase va dans quelle case</button>
${sourceHTML('storyboardBD', 'storyboardPlanifier')}`,
      entree: entree(jouerIntro),
      actions: { relier: (app) => relierIntro(app) },
    },
    // 2 -------------------------------------------------------------
    {
      chapitre: 'Découper', titre: 'Un moment clé par case',
      texte: `<p>Une case montre <b>un seul moment</b>. Alors lesquels choisir ?</p>
<p>Ceux où <b>l'histoire change</b>. Tu les connais déjà : la situation initiale, l'élément perturbateur, les péripéties, l'élément de résolution, la situation finale (le livre <a href="livre.html?l=creer/histoire-chemin">« Le chemin d'une histoire »</a>).</p>
<p>Les petits <b>détails</b> (la couleur d'un habit, une odeur) n'ont pas besoin de leur propre case : on les glisse dans le dessin.</p>
<p>Touche les phrases qui méritent une case : c'est ton hypothèse. Puis vérifie, une seule fois (↺ pour refaire). Pas plus de ${MAX_CASES} pour une page.</p>
<button class="montre" data-action="montrerMoments">Montre-moi les moments clés</button>
${JAMAIS_OBLIGE}
${sourceHTML('caseMoment')}`,
      entree: entree((app) => jouerMoments(app)),
      actions: { montrerMoments: (app) => app.montrerMoments && app.montrerMoments() },
    },
    // 3 -------------------------------------------------------------
    {
      chapitre: 'Découper', titre: 'Une case, un instant',
      texte: `<p>Une case, c'est comme une <b>photo</b> : elle attrape un instant.</p>
<p>Si une phrase raconte deux choses l'une après l'autre (« il fait ceci, <b>puis</b> cela »), il faut souvent <b>deux cases</b>.</p>
<p>Les mots « puis », « ensuite », « et alors » sont de bons indices !</p>
<p>À droite : une case ou deux ?</p>
${sourceHTML('caseDef')}`,
      entree: entree((app) => jouerUneCase(app)),
    },
    // 4 -------------------------------------------------------------
    {
      chapitre: 'La caméra', titre: 'Choisir le plan de chaque case',
      texte: `<p>Pour chaque case, tu choisis où mettre la « caméra » : c'est le <span class="mot" data-def="La distance entre la « caméra » et ce qu'on montre.">plan</span>.</p>
<ul><li>🏞️ <b>Plan large</b> : tout le décor. Il montre <b>où</b> se passe l'action.</li>
<li>🧍 <b>Plan moyen</b> : les personnages en entier. On voit ce qu'ils <b>font</b>.</li>
<li>🙂 <b>Gros plan</b> : le visage. On lit ses <b>émotions</b>.</li></ul>
<p>Une astuce d'auteur : un plan large au début, pour installer le décor ; un gros plan quand le personnage ressent quelque chose de fort.</p>
<p>Choisis le plan de chaque case de ton découpage.</p>
${sourceHTML('planGeneral', 'planMoyen', 'grosPlan')}`,
      entree: entree((app) => jouerPlans(app, 0)),
    },
    // 5 -------------------------------------------------------------
    {
      chapitre: 'La caméra', titre: 'Montrer l\'émotion sur le visage',
      texte: `<p>Dans une BD, on n'écrit pas « Lou est triste » : on le <b>montre</b>. Les yeux, les sourcils, la bouche parlent pour elle (le livre <a href="livre.html?l=creer/perso-montrer">« Le montrer plutôt que le dire »</a>).</p>
<p>Mais il faut que le lecteur <b>voie</b> le visage ! En plan large, il est minuscule. Le gros plan, lui, le met en grand.</p>
<p>La posture aussi compte : bras croisés, épaules basses, saut de joie… Elle se voit mieux en plan moyen.</p>
<p>À droite : que ressent Lou ?</p>
${sourceHTML('grosPlan')}`,
      // la 1re émotion est toujours la même à l'arrivée (le reste est tiré au hasard) : la page s'ouvre toujours pareil
      entree: entree((app) => jouerEmotions(app, 0, ['joyeux', ...melanger(['triste', 'surpris', 'fache', 'peur'])])),
    },
    // 6 -------------------------------------------------------------
    {
      chapitre: 'Les mots', titre: 'Bulle, récitatif ou onomatopée ?',
      texte: `<p>Trois sortes de textes dans une case :</p>
<ul><li>💬 la <b>bulle</b> : ce qu'un personnage dit ou pense. Sa pointe va vers lui ;</li>
<li>📜 le <b>récitatif</b> : la voix du narrateur, dans un encadré. Il dit souvent <b>quand</b> et <b>où</b> (« Le lendemain… ») ;</li>
<li>💥 l'<b>onomatopée</b> : un bruit écrit en grand (BOUM, OUAF).</li></ul>
<p>Et parfois… <b>rien</b> ! Le récitatif dit ce que <b>ni le dessin ni les bulles</b> ne disent. Si le dessin le montre déjà, pas besoin de l'écrire.</p>
${sourceHTML('bulleParole', 'recitatifDef', 'recitatifTempsLieu', 'onomatopeeDef')}`,
      entree: entree((app) => jouerTextes(app)),
    },
    // 7 -------------------------------------------------------------
    {
      chapitre: 'Le temps', titre: 'L\'ordre de lecture',
      texte: `<p>En France, une planche se lit <b>comme un livre</b> : on part du coin en haut à gauche, on lit la rangée de gauche à droite, puis on descend à la rangée suivante, jusqu'en bas à droite.</p>
<p>Ton découpage doit donc ranger les moments dans cet ordre-là.</p>
<p>À droite, « Le chat de Tom » est tout mélangé. Touche deux cases pour les échanger (le livre ne dit rien), puis vérifie <b>une seule fois</b>.</p>
<button class="montre" data-action="remettre">Montre-moi le bon ordre</button>
${sourceHTML('caseLecture')}`,
      entree: entree(jouerOrdre),
      actions: { remettre: (app) => app.remettreOrdre && app.remettreOrdre() },
    },
    // 8 -------------------------------------------------------------
    {
      chapitre: 'Le temps', titre: 'Le temps passe dans la gouttière',
      texte: `<p>Entre deux cases, l'espace blanc s'appelle la <span class="mot" data-def="L'espace blanc entre deux cases.">gouttière</span>. On n'y dessine rien… mais c'est là que le temps passe ! Ta tête imagine ce qui manque.</p>
<p>Scott McCloud, un auteur américain, a expliqué la BD… dans une BD ! Il a rangé ces passages d'une case à l'autre. Les plus courants :</p>
<ul><li>⏱️ <b>de moment à moment</b> : un tout petit instant ;</li><li>🏃 <b>d'action à action</b> : l'action suivante ;</li>
<li>👀 <b>de sujet à sujet</b> : on regarde quelqu'un d'autre ;</li><li>🚪 <b>de scène à scène</b> : on change de lieu ou de moment (souvent avec un récitatif).</li></ul>
${sourceHTML('gouttiereTemps', 'transitionMoment', 'mccloudBD')}`,
      entree: entree((app) => jouerGouttieres(app)),
    },
    // 9 -------------------------------------------------------------
    {
      chapitre: 'Le rythme', titre: 'Une grande case pour le grand moment',
      texte: `<p>Toutes les cases n'ont pas la même taille. La suite des cases donne le <b>rythme</b> : l'espace devient du temps.</p>
<p>Une <b>grande case</b>, c'est comme un arrêt sur image : le lecteur ralentit et regarde. On la garde pour le moment le plus fort, celui où tout bascule.</p>
<p>Des petites cases, au contraire, font aller l'histoire plus vite.</p>
<p>Choisis le moment de ton découpage qui mérite la grande case.</p>
<p><a class="bouton bd-lien-patron" href="livre.html?l=creer/atelier-bd&patron=grande-case">🎨 Montre-moi ce patron dans l'atelier</a> : une page avec une grande case, prête à remplir.</p>
${JAMAIS_OBLIGE}
${sourceHTML('rythme')}`,
      entree: entree(jouerGrande),
    },
    // 10 ------------------------------------------------------------
    {
      chapitre: 'À toi', titre: 'Mon découpage, puis l\'atelier',
      texte: `<p>À toi ! Pars d'une histoire du livre, de <b>ta propre histoire</b>, ou du plan écrit dans <a href="livre.html?l=creer/histoire-libre">« Toutes les histoires sont permises »</a>.</p>
<p>Pour chaque case : ce qui s'y passe, le plan, qui est là, l'émotion, le décor et les textes. ▲▼ changent l'ordre, ⭐ fait la grande case.</p>
<p>Quand c'est prêt, <b>📖 → 🎨</b> envoie tout dans l'atelier BD : une nouvelle BD s'ouvre, à toi de dessiner, d'ajouter des détails et de signer.</p>
<p>Tout reste dans la tablette, rien n'est envoyé sur Internet.</p>
<button class="montre" data-action="versAtelier">📖 → 🎨 Envoyer dans l'atelier BD</button>
${JAMAIS_OBLIGE}`,
      entree: entree(editeur),
    },
  ],
});
