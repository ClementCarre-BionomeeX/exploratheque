// SPDX-License-Identifier: LGPL-3.0-or-later
// Jouer un niveau de l'arbre (dans un livre ou dans l'atelier) : la consigne, le plan de travail avec les broches de la
// future boîte, les indices (un à la fois, jamais le montage), « ✅ Vérifier » (table de vérité ou chronogramme),
// et la boîte rangée dans la bibliothèque du joueur quand c'est réussi.
//
//   monterNiveau(zone, niveau, { livre, etat, apres, hauteur }) → { plan, verifier(), indice(), detruire() }
//   reserveDe(etat, niveau)        ce qu'on peut poser dans ce niveau
//   ouvrirBoite(piece, boites)     la fenêtre « 🔍 dedans » (une boîte → son montage ; une porte → ses transistors)
//   tableHTML(niveau, lignes)      la table de vérité (attendue + ton circuit)
import { el } from '../../../commun/outils.js';
import { creerPlan } from './plan.js';
import { creerChrono, etiquettesHorloge } from './chrono.js';
import { verifierNiveau, attenduDe } from './verifier.js';
import { schemaDepart, casDe, MAX_TOUS, NIVEAUX } from './niveaux.js';
import { portes as portesDebloquees, reussirDans, sauver, reussi } from './bibliotheque.js';
import { PORTES } from './moteur.js';
import { dessinTransistors } from './transistor.js';
import { symbolePorte } from './dessins.js';
import { PROGRAMMES, PROGRAMMES_SOURIS, executer as executerReference } from './emulateur.js';
import { FIXES } from './labyrinthe5.js';
import { PROGRAMMES2, executer2, optionsDe2 } from './emulateur2.js';
import { predictionJuge } from './prediction.js';

export function reserveDe(etat, nv, { toutesPortes = false } = {}) {
  if (nv.seulement) return nv.seulement.slice();
  const r = toutesPortes ? ['non', 'et', 'ou', 'nonet', 'nonou'] : portesDebloquees(etat);
  const larges = [...(nv.entrees || []), ...(nv.sorties || [])].map((x) => x.largeur || 1);
  // pas la boîte de ce niveau, ni celles des niveaux d'après (en mode libre elles sont là, mais l'UAL dans l'UAL…)
  const ici = NIVEAUX.findIndex((x) => x.id === nv.id);
  const apres = new Set(ici < 0 ? [] : NIVEAUX.slice(ici).map((x) => x.id));
  // (un périphérique d'usine, le LABYRINTHE, ne sert qu'à l'étage du processeur labyrinthe)
  // (et le DÉ, le LABYRINTHE-2 : seulement à l'étage du processeur v2)
  const boites = Object.entries(etat.boites).filter(([nom, d]) => !(nv.donne && nv.donne.boite === nom) && d.niveau !== nv.id && !apres.has(d.niveau) && (!d.peripherique || nv.etage === (d.etage || 'souris')));
  for (const [, d] of boites) for (const w of Object.values(d.largeurs || {})) larges.push(w);
  for (const w of [2, 4, 6, 8]) if (larges.includes(w)) r.push(`separer${w}`, `regrouper${w}`);
  for (const [nom] of boites) r.push(`boite:${nom}`);
  return r;
}

/** Les signaux d'un niveau pour le chronogramme : entrées, horloge, sorties */
const signauxDe = (nv) => [...(nv.entrees || []).map((e) => ({ nom: e.nom, largeur: e.largeur })), ...(nv.horloge ? [{ nom: 'H' }] : []), ...(nv.sorties || []).map((s) => ({ nom: s.nom, largeur: s.largeur }))];

export function tableHTML(nv, lignes) {
  const ent = nv.entrees.map((e) => e.nom), sor = nv.sorties.map((s) => s.nom);
  const combis = casDe(nv);
  const tete = `<tr>${ent.map((x) => `<th class="entree-table">${x}</th>`).join('')}${sor.map((x) => `<th class="attendu-table">${x} attendu</th>`).join('')}${lignes ? sor.map((x) => `<th>${x} de ton circuit</th>`).join('') : ''}</tr>`;
  // une sortie absente de la ligne attendue : « peu importe » (·), le juge ne la regarde pas
  const bonne = (k) => { const l = lignes && lignes[k]; if (!l) return null; const a = nv.verif.table(combis[k]); return l.stable && sor.every((x) => a[x] === undefined || l.sorties[x] === a[x]); };
  // on montre 32 lignes ; si une ligne fausse est plus loin, on la montre en premier
  const montrees = combis.slice(0, 32).map((_, k) => k);
  if (lignes) { const k = lignes.findIndex((_, i) => !bonne(i)); if (k >= 32) montrees.unshift(k); }
  const corps = montrees.map((k) => {
    const e = combis[k];
    const a = nv.verif.table(e), l = lignes && lignes[k];
    const bon = bonne(k);
    return `<tr class="${l ? (bon ? 'bon' : 'faux') : ''}">${ent.map((x) => `<td>${e[x]}</td>`).join('')}${sor.map((x) => `<td>${a[x] ?? '·'}</td>`).join('')}${l ? sor.map((x) => `<td>${l.stable ? l.sorties[x] : '〰️'} ${bon ? '✔️' : '✘'}</td>`).join('') : ''}</tr>`;
  }).join('');
  const bits = nv.entrees.reduce((s, e) => s + (e.largeur || 1), 0);
  const milliers = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const reste = bits > MAX_TOUS
    ? `<p class="petit-texte">(${milliers(2 ** bits)} lignes en tout : trop pour les essayer toutes ici. Le juge en essaie ${milliers(combis.length)}, dont les plus piégeuses ; on en montre 32.)</p>`
    : combis.length > 32 ? `<p class="petit-texte">(${milliers(combis.length)} lignes en tout : on n'en montre que 32, le juge les vérifie toutes.)</p>` : '';
  const peuImporte = combis.some((e) => sor.some((x) => nv.verif.table(e)[x] === undefined)) ? '<p class="petit-texte">· = peu importe : cette sortie ne sert à rien dans ce cas, le juge ne la regarde pas.</p>' : '';
  return `<div class="defile-table"><table class="table-verite">${tete}${corps}</table></div>${reste}${peuImporte}`;
}

/** Les programmes d'essai du processeur : ce qu'ils doivent afficher, et ce qu'a affiché le montage (s'il a été jugé) */
export function programmesHTML(nv, essais) {
  const liste = (t) => (t.length ? t.join(', ') : 'rien');
  const ids = nv.verif.programmes || nv.verif.programmes2;
  const lignes = [...PROGRAMMES, ...PROGRAMMES_SOURIS, ...PROGRAMMES2].filter((p) => ids.includes(p.id)).map((p) => {
    const e = essais && essais.find((x) => x.programme.id === p.id);
    const ref = nv.verif.programmes2 ? executer2(p.octets, 3000, optionsDe2(p)) : executerReference(p.octets, 300, nv.souris ? { souris: FIXES[p.plan || 'couloir']() } : {});
    const fait = e ? `<td>${liste(e.obtenu.affiches.slice(0, 8))}${e.obtenu.arret ? ' ⏹️' : ' (pas d\'arrêt)'} ${e.ok ? '✔️' : '✘'}</td>` : essais ? '<td>pas encore essayé</td>' : '';
    return `<tr class="${e ? (e.ok ? 'bon' : 'faux') : ''}"><td><b>${p.titre}</b><br><small>${p.phrase}</small></td><td>${liste(ref.affiches)} ⏹️</td>${fait}</tr>`;
  }).join('');
  return `<div class="defile-table"><table class="table-verite table-programmes"><tr><th>programme</th><th class="attendu-table">doit afficher</th>${essais ? '<th>ton processeur</th>' : ''}</tr>${lignes}</table></div><p class="petit-texte">⏹️ = puis s'arrête. Le juge range chaque programme dans ta RAM-16, touche R, fait battre l'horloge, et compare aussi les 16 cases de la mémoire à la fin.</p>`;
}

// ---------- la fenêtre « dedans » ----------
const pileFenetres = [];
export function ouvrirBoite(p, boites) {
  const fermer = el('button', { class: 'petit principal', onclick: () => fen.fermer() }, '✖ Fermer');
  const contenu = el('div', { class: 'contenu-fenetre' });
  const titre = el('h3', {});
  const cadre = el('div', { class: 'fenetre-logique', role: 'dialog', 'aria-modal': 'true' }, el('div', { class: 'tete-fenetre' }, titre, fermer), contenu);
  const voile = el('div', { class: 'voile-logique' }, cadre);
  document.body.append(voile);
  let plan = null;
  const fen = { voile, fermer() { if (plan) plan.detruire(); voile.remove(); pileFenetres.splice(pileFenetres.indexOf(fen), 1); } };
  pileFenetres.push(fen);
  voile.addEventListener('click', (e) => { if (e.target === voile) fen.fermer(); });
  if (PORTES[p.type]) {
    titre.textContent = `🔍 Dans une porte ${PORTES[p.type].nom}`;
    const m = { non: 'non', nonet: 'nonet', nonou: 'nonou', et: 'nonet', ou: 'nonou', oux: null }[p.type];
    contenu.append(el('div', { class: 'symbole-geant', html: symbolePorte(p.type, { taille: 170 }) }));
    if (m) {
      contenu.append(el('p', { html: `Dedans, il y a ${m === 'non' ? 'un transistor' : 'deux transistors'}${p.type === 'et' || p.type === 'ou' ? ', puis une porte NON (encore un transistor) qui retourne tout' : ''} : ce sont des interrupteurs commandés par l'électricité. Touche A${m === 'non' ? '' : ' et B'} pour essayer.` }));
      const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgEl.setAttribute('viewBox', '0 0 430 330'); svgEl.setAttribute('class', 'dessin-transistors');
      const v = { A: 0, B: 0 };
      const dess = () => { svgEl.innerHTML = dessinTransistors(m, v.A, v.B).svg; };
      svgEl.addEventListener('click', (e) => { const c = e.target.closest('[data-entree]'); if (c) { v[c.getAttribute('data-entree')] ^= 1; dess(); } });
      dess();
      contenu.append(svgEl);
    } else contenu.append(el('p', { html: 'Le OU exclusif est une boîte faite de portes : ouvre la tienne dans l\'atelier.' }));
    return fen;
  }
  const d = boites[p.boite];
  titre.textContent = `🔍 Dans la boîte ${p.boite}`;
  if (!d) { contenu.append(el('p', {}, 'Cette boîte n\'est plus dans ta bibliothèque.')); return fen; }
  if (d.peripherique && d.etage === 'souris2') {
    contenu.append(el('p', { html: d.nom === 'DÉ' ? '🔒 <b>Un périphérique d\'usine : le dé.</b> Ses broches : <b>N</b> (8 fils : le plus grand nombre voulu) et <b>T</b> (tirer, au tic) → <b>S</b> (8 fils) : un nombre au hasard de 0 à N. Dedans, un registre qui mélange ses bits à chaque tirage. Il s\'essaie dans <a href="livre.html?l=robots/processeur-v2">« Le processeur labyrinthe v2 »</a>.'
      : '🔒 <b>Un périphérique d\'usine : le labyrinthe-2.</b> Une grille de 5 × 5 cases dont on peut casser les murs, et une marque par case. Ses broches : <b>C</b> (la case), <b>A</b> (la direction ou la marque), <b>Q</b> (la question : 0 voisin, 1 mur, 2 marque), <b>CA</b> (casser, au tic), <b>MQ</b> (marquer, au tic) → <b>S</b> (la réponse). Il s\'essaie dans <a href="livre.html?l=robots/processeur-v2">« Le processeur labyrinthe v2 »</a>.' }));
    return fen;
  }
  if (d.peripherique) {
    contenu.append(el('p', { html: `🔒 <b>Un périphérique d'usine.</b> Comme l'afficheur 7 segments ou un vrai écran : on l'achète tout fait et on le branche. Dedans, un petit labyrinthe de 5 × 5 cases et une souris. Ses broches : <b>AV</b>, <b>TG</b>, <b>TD</b> (avancer, tourner à gauche, à droite : au tic), <b>Q</b> (la question : 0 devant, 1 à droite, 2 à gauche, 3 le fromage) et <b>S</b> (la réponse, tout de suite : 1 = un mur, 0 = un passage ; pour le fromage, 0 = « j'y suis »). Il s'essaie dans <a href="livre.html?l=robots/souris-processeur">« Ma souris a un processeur »</a>.` }));
    return fen;
  }
  if (d.scellee) {
    contenu.append(el('p', { html: '🔒 <b>Boîte d\'usine, scellée.</b> Elle vient du mode libre : elle marche, mais on ne peut pas regarder dedans (ce serait donner la solution du niveau !). Fabrique la tienne dans l\'arbre de l\'atelier, et tu pourras l\'ouvrir.' }));
    return fen;
  }
  contenu.append(el('p', { html: `Le montage qui est caché dans la boîte. Tu peux toucher ses interrupteurs pour l'essayer, et ouvrir les boîtes qu'il contient (🔍) : on peut descendre comme ça jusqu'aux transistors.` }));
  plan = creerPlan(contenu, { schema: d.schema, boites, lectureSeule: true, hauteur: 'min(60vh, 520px)', quand: (ev, q) => { if (ev === 'ouvrir') ouvrirBoite(q, boites); } });
  return fen;
}
export const fermerFenetres = () => { while (pileFenetres.length) pileFenetres[pileFenetres.length - 1].fermer(); };

// ---------- un niveau ----------
export function monterNiveau(zone, nv, { livre = null, etat, apres = () => {}, hauteur, toutesPortes = false } = {}) {
  let nIndice = 0;
  const duArbre = NIVEAUX.some((x) => x.id === nv.id); // un petit défi de livre (hors de l'arbre) ne touche pas la bibliothèque
  const consigne = el('div', { class: 'q-sci consigne-logique', html: `<b>${nv.icone} ${nv.titre}</b> — ${nv.consigne}${nv.seulement ? ` <i>(seulement des ${nv.seulement.map((t) => PORTES[t].nom).join(', ')})</i>` : ''}${reussi(etat, nv.id) ? ' <span class="deja">✔️ déjà réussi</span>' : ''}` });
  const zoneIndices = el('div', { class: 'indices-logique' });
  const resultat = el('div', { class: 'resultat-logique', 'aria-live': 'polite' });
  // « Hypothèse d'abord » (19/12) : ✅ Vérifier ouvre d'abord la prédiction ; le juge passe quand elle est verrouillée
  const bVerifier = el('button', { class: 'principal', 'data-verifier': '1', onclick: () => (livre ? prediction.ouvrir() : verifier()) }, '✅ Vérifier');
  const bIndice = el('button', { class: 'petit', onclick: () => indice() }, '💡 Un indice');
  const bRecommencer = el('button', { class: 'petit', onclick: () => { plan.charger(schemaDepart(nv)); resultat.replaceChildren(); } }, '↺ Recommencer');
  const zonePlan = el('div');
  const zoneChrono = el('div');
  const zonePrediction = el('div');
  zone.append(consigne, el('div', { class: 'rangee' }, bVerifier, nv.indices && nv.indices.length ? bIndice : null, bRecommencer), zonePrediction, zoneIndices, zonePlan, resultat, zoneChrono);
  const prediction = livre ? predictionJuge({ livre, id: `juge-${nv.id}`, zone: zonePrediction, quoi: nv.verif.programmes || nv.verif.programmes2 ? 'processeur' : 'montage', mesure: () => mesureJuge(nv), juger: () => compterJuge(nv, verifier()) }) : null;
  const depart = duArbre && etat.montages && etat.montages[nv.id] && etat.montages[nv.id].pieces ? etat.montages[nv.id] : schemaDepart(nv);
  let chrono = null;
  const plan = creerPlan(zonePlan, {
    schema: depart, boites: etat.boites, reserve: reserveDe(etat, nv, { toutesPortes }), hauteur, agrandir: livre ? () => livre.agrandir(true) : undefined, pleinEcran: zone.closest('.appli') || undefined,
    quand: (ev, d) => {
      if (ev === 'change' && duArbre) { etat.montages = etat.montages || {}; etat.montages[nv.id] = d.schema; sauver(etat); }
      if (ev === 'ouvrir') ouvrirBoite(d, etat.boites);
      if (chrono && (ev === 'tic' || ev === 'bascule')) chrono.ajouter(instantDe(), ev === 'tic' ? (d.H ? '⏫' : '⏬') : '');
      if (livre && ev === 'relie') livre.signaler('relie', d);
    },
  });
  function instantDe() {
    const v = {};
    for (const p of plan.schema.pieces) {
      if (p.type === 'interrupteur' || p.type === 'horloge') v[p.type === 'horloge' ? 'H' : p.nom] = p.v || 0;
      if (p.type === 'lampe') v[p.nom] = plan.sim.lampe(p.id);
    }
    return v;
  }
  if (nv.verif.table) resultat.innerHTML = `<details class="aide-lire"><summary>📋 La table de vérité attendue</summary>${tableHTML(nv, null)}</details>`;
  if (nv.verif.programmes || nv.verif.programmes2) resultat.innerHTML = `<details class="aide-lire"><summary>📋 Les programmes d'essai du juge</summary>${programmesHTML(nv, null)}</details>`;
  if (nv.verif.suite) {
    chrono = creerChrono(zoneChrono, { signaux: signauxDe(nv), titre: 'Ton chronogramme (chaque tic ⏭️ ou chaque interrupteur ajoute un instant)' });
    chrono.ajouter(instantDe());
  }

  function indice() {
    if (nIndice >= nv.indices.length) { zoneIndices.append(el('p', { class: 'indice' }, 'Plus d\'indice : à toi de chercher ! (tu peux toujours essayer, le juge te dira quelle ligne cloche)')); bIndice.disabled = true; return; }
    zoneIndices.append(el('p', { class: 'indice' }, `💡 ${nv.indices[nIndice++]}`));
  }
  function verifier() {
    const r = verifierNiveau(nv, plan.schema, etat.boites);
    resultat.replaceChildren();
    if (nv.verif.table) resultat.innerHTML = tableHTML(nv, r.lignes);
    if (nv.verif.programmes || nv.verif.programmes2) resultat.innerHTML = programmesHTML(nv, r.essais);
    if (nv.verif.suite && r.instants) {
      const liste = r.instants.map((x, k) => ({ ...nv.verif.suite[k], ...x.sorties }));
      chrono.remplir(liste, etiquettesHorloge(nv.verif.suite));
      chrono.attendre(attenduDe(nv.verif, r.instants));
    }
    resultat.prepend(el('div', { class: `bulle-logique ${r.ok ? 'bon' : 'erreur'}`, html: `${r.ok ? '🎉 ' : '🤔 '}${r.phrase}` }));
    if (r.ok) {
      const nouveau = !reussi(etat, nv.id);
      if (duArbre) { reussirDans(etat, nv, plan.schema); sauver(etat); }
      if (livre) livre.reussir(nv.id);
      const cadeau = nv.donne && nv.donne.boite ? `🎁 <b>Ta boîte ${nv.donne.boite} est prête</b> : elle t'attend dans la réserve de l'atelier (et des niveaux suivants). Touche-la puis 🔍 pour revoir dedans.` : '🏅 Niveau réussi !';
      resultat.append(el('div', { class: 'bulle-logique bon', html: cadeau }));
      apres({ niveau: nv, nouveau });
      if (livre) livre.signaler('reussi', { id: nv.id });
    } else if (livre) livre.signaler('essai', { id: nv.id });
    return r;
  }
  // verifier() : le juge seul (pour l'atelier sans livre et les tests du juge) ; parier(v) : la manche complète
  return { plan, verifier, indice, prediction, parier: (v, r) => prediction.parier(v, r), get chrono() { return chrono; }, detruire() { plan.detruire(); } };
}

/** Ce que le juge va essayer, pour la question de la prédiction */
export function mesureJuge(nv) {
  const v = nv.verif;
  if (v.programmes || v.programmes2) {
    const n = (v.programmes || v.programmes2).length;
    return { ouiNon: true, question: `Avant le juge : ton processeur va-t-il faire tourner <b>les ${n} programmes d'essai</b> exactement comme l'ordinateur de référence ?`,
      rappel: ['Le juge range chaque programme dans ta mémoire, touche R, fait battre l\'horloge et compare : affichages, arrêt, nombre de tics (3 par instruction), cases de la mémoire.', 'Tu peux suivre un programme toi-même : quel fil de commande doit s\'allumer à chaque temps ?'] };
  }
  if (v.table) {
    const total = casDe(nv).length;
    const bits = (nv.entrees || []).reduce((s, e) => s + (e.largeur || 1), 0);
    return { total, unite: 'lignes',
      question: `Avant le juge : sur les <b>${total}</b> ${bits > MAX_TOUS ? 'cas qu\'il va essayer' : 'lignes de la table de vérité'}, combien ton montage va-t-il en réussir ?`,
      rappel: [`Le juge règle les entrées pour chaque ligne, puis compare tes lampes à la table attendue (📋, sous le plan).`, bits > MAX_TOUS ? `${String(2 ** bits).replace(/\B(?=(\d{3})+$)/g, '\u00a0')} lignes en tout : trop pour toutes les essayer ; il prend les plus piégeuses.` : 'Tu peux faire pareil avant lui : règle les interrupteurs ligne par ligne et regarde tes lampes.'] };
  }
  const total = attenduDe(v, null).filter(Boolean).length;
  return { total, unite: 'instants',
    question: `Avant le juge : sur les <b>${total}</b> instants du chronogramme qu'il regarde, combien ton montage va-t-il en suivre exactement ?`,
    rappel: ['Le juge joue la suite des interrupteurs et des tics ⏫, instant par instant, et compare tes lampes à la courbe en pointillés.', 'Tu peux jouer la même suite avant lui, avec les interrupteurs et ⏭️ Un tic, et regarder ton chronogramme.'] };
}

/** Ce que le juge a trouvé, compté comme la prédiction : lignes justes, instants suivis, ou tout/pas tout */
export function compterJuge(nv, r) {
  const v = nv.verif;
  if (v.programmes || v.programmes2) return { ok: r.ok };
  if (v.table) {
    if (!r.lignes) return { justes: 0, ok: false };
    const combis = casDe(nv), sor = nv.sorties.map((s) => s.nom);
    const justes = r.lignes.filter((l, k) => { const a = v.table(combis[k]); return l.stable && sor.every((x) => a[x] === undefined || l.sorties[x] === a[x]); }).length;
    return { justes, ok: r.ok };
  }
  if (!r.instants) return { justes: 0, ok: false };
  const att = attenduDe(v, r.instants);
  const justes = att.filter((a, k) => a && r.instants[k].stable && Object.entries(a).every(([nm, x]) => r.instants[k].sorties[nm] === x)).length;
  return { justes, ok: r.ok };
}
