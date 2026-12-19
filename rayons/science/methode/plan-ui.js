// SPDX-License-Identifier: LGPL-3.0-or-later
// Le mode « 🧪 Plan d'expérience » de l'atelier des machines mystères (idée de Clément, 19/12) : les enfants testaient
// un essai à la fois et changeaient d'idée à chaque réponse. Ici, on prépare TOUT avant de lancer :
//   1. Mon idée : la règle supposée, écrite avec les blocs (ou une idée toute prête de la liste) ;
//   2. Mon plan : 5 à 10 essais, et pour chacun ce que la machine devrait répondre si l'idée marche (pré-rempli
//      d'après l'idée, mais chaque ligne doit être validée par l'enfant) ;
//   3. Avant de lancer, la machine juge le PLAN (analyserPlan, sans regarder la machine) : idées rivales que le plan ne
//      sépare pas (montrées en blocs), tests qui ne servent pas, tests que les autres font déjà ; « cherche le NON » 🎯.
//      Jamais de test proposé à la place de l'enfant ;
//   4. On lance tout d'un coup : tableau prédiction / réponse, ✔ / ✘, puis une conclusion. Pas d'essai isolé ici.
//   5. L'histoire des plans (idée → tests → conclusion), dans la mémoire du livre « plans » (donc dans 💾 Mes projets).
//   monterPlan(zone, livre, { nommer, versScientifique }) → plan { charger(machine), reprendre(), choisirIdee(id),
//     ideeEnBlocs(), ajouter(t), parier(i, pari), enlever(i), analyse(), lancer(), nouveauPlan(), changerIdee(), editeur, etat }
import { el, echapper } from '../../../commun/outils.js';
import { monterEntree, ecrire, ouiNon } from './machine-ui.js';
import { monterBriques } from './briques-ui.js';
import { MONDES, compiler, texteRegle } from './briques.js';
import { PLAN, evaluerPlan, analyserPlan, nbNonPredits, valable, chargerUnivers } from './machines.js';
import { machineParId, memeEssai } from './labo.js';

const nb = (n) => n.toLocaleString('fr-FR');
const pluriel = (n, mot) => `${nb(n)} ${mot}${n > 1 ? 's' : ''}`;
const autres = (n, mot) => `${pluriel(n, 'autre')} ${mot}${n > 1 ? 's' : ''}`;
const RIVALES_MONTREES = 3;
const HISTOIRE_MAX = 40;
const jour = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Une règle « en blocs » (la même allure que les blocs de l'atelier, en lecture seule) */
const enBlocs = (texte) => `<span class="pl-regle"><span class="pl-machine">🤖</span><span class="at-exemple-bloc">${echapper(texte)}</span></span>`;

export const LIENS_PLAN = `📚 Pour aller plus loin : <a href="livre.html?l=science/vrai-ou-utile">Vrai ou utile ?</a> (une idée qui résiste n'est pas « vraie », elle est utile pour l'instant)
  et <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a>.`;

export function monterPlan(zone, livre, { nommer = (m) => m.nom || 'Machine mystère', versScientifique = null } = {}) {
  const P = { univers: null, machine: null, idee: null, lignes: [], resultat: null, brouillon: null, choix: 'blocs', confirmeSansNon: false, editeur: null };
  const racine = el('div', { class: 'pl-plan' });
  zone.append(racine);

  const titre = el('div', { class: 'titre-appli' });
  const exemple = el('div', { class: 'mt-exemple' });
  const carteIdee = el('div', { class: 'carte-appli pl-idee' });
  const cartePlan = el('div', { class: 'carte-appli pl-etape-plan' });
  const carteAnalyse = el('div', { class: 'carte-appli pl-analyse', 'aria-live': 'polite' });
  const carteResultat = el('div', { class: 'carte-appli pl-resultat cache', 'aria-live': 'polite' });
  const carteHistoire = el('div', { class: 'carte-appli pl-histoire' });
  racine.append(
    el('div', { class: 'carte-appli mt-machine' }, titre,
      el('div', { class: 'mt-sous-titre' }, 'Plan d\'expérience : d\'abord ton idée, puis TOUS tes tests et tes prédictions, et seulement ensuite la machine répond.'), exemple),
    carteIdee, cartePlan, carteAnalyse, carteResultat, carteHistoire,
    el('div', { class: 'encadre pl-liens', html: LIENS_PLAN }));

  const m = () => P.machine;
  const html = (t) => ecrire(m(), t);
  const R = () => m().regles;
  const fIdee = () => (!P.idee ? null : P.idee.type === 'liste' ? R()[P.idee.id].f : compiler(P.idee.regle));
  const argIdee = () => (P.idee.type === 'liste' ? P.idee.id : P.idee.regle); // (une règle en briques : sa taille en blocs compte)
  const lance = () => !!P.resultat;
  const plan = () => P.lignes.map((l) => ({ t: l.t, pari: l.pari }));

  // ---------- mémoire (clé « plans » : { encours, historique }) ----------
  const memoire = () => livre.lire('plans', { encours: null, historique: [] });
  function sauver() {
    if (!m()) return;
    const x = memoire();
    x.encours = { id: m().id, idee: P.idee, lignes: P.lignes, resultat: P.resultat, brouillon: P.brouillon };
    livre.garder('plans', x);
  }

  // ---------- 1. Mon idée ----------
  function dessinerIdee() {
    carteIdee.replaceChildren(el('div', { class: 'titre-appli' }, '1. Mon idée'));
    if (P.idee) {
      carteIdee.append(el('p', { class: 'pl-mon-idee', html: `Mon idée : la machine dit OUI quand… ${enBlocs(P.idee.texte)}` }),
        lance() ? '' : el('div', { class: 'rangee' }, el('button', { class: 'petit pl-changer-idee', onclick: () => P.changerIdee() }, '✏ Changer mon idée')));
      P.editeur = null;
      return;
    }
    const aListe = m().idees.length > 0;
    carteIdee.append(el('p', {}, 'Quelle règle la machine cache-t-elle, d\'après toi ? Écris-la avant de préparer tes tests.'),
      el('div', { class: 'rangee pl-choix-idee' },
        el('button', { class: `petit${P.choix === 'blocs' ? ' actif' : ''}`, 'data-choix': 'blocs', onclick: () => { P.choix = 'blocs'; dessinerIdee(); } }, '🧩 Je l\'écris avec les blocs'),
        aListe ? el('button', { class: `petit${P.choix === 'liste' ? ' actif' : ''}`, 'data-choix': 'liste', onclick: () => { P.choix = 'liste'; dessinerIdee(); } }, '📋 Je choisis une idée toute prête') : ''));
    const msg = el('div', { class: 'mt-verdict pl-msg-idee', 'aria-live': 'polite' });
    if (P.choix === 'liste' && aListe) {
      P.editeur = null;
      carteIdee.append(el('div', { class: 'pl-idees' }, ...m().idees.map((id) => el('button', { class: 'mt-idee pl-idee-prete', 'data-idee': id, onclick: () => P.choisirIdee(id) }, R()[id].texte))), msg);
      return;
    }
    const zb = el('div', { class: 'pl-editeur' });
    carteIdee.append(zb);
    P.editeur = monterBriques(zb, m().monde, {
      titre: 'Pose des blocs dans la machine 🤖 : c\'est ton idée.', dire: (t) => livre.dire(t), eviter: m().f,
      regle: P.brouillon || { m: m().monde, a: { t: 'et', e: [] } },
      quandChange: (r) => { P.brouillon = r; sauver(); },
    });
    carteIdee.append(el('div', { class: 'rangee' }, el('button', { class: 'vert pl-valider-idee', onclick: () => P.ideeEnBlocs(msg) }, '✔ C\'est mon idée')), msg);
  }
  const refuserIdee = (msg, texte) => { if (msg) { msg.className = 'mt-verdict attention pl-msg-idee'; msg.innerHTML = texte; } livre.dire(texte, 'attention'); return null; };
  P.ideeEnBlocs = (msg = carteIdee.querySelector('.pl-msg-idee')) => {
    if (!P.editeur || !P.editeur.valide()) return refuserIdee(msg, 'La machine 🤖 est vide : pose au moins une condition dedans (touche un bloc de la réserve).');
    const regle = P.editeur.regle();
    if (!compiler(regle)(m().exemple)) return refuserIdee(msg, `Ton idée dit ${ouiNon(false)} à l'exemple de départ ${html(m().exemple)}, alors que la machine a dit ${ouiNon(true)} : elle est déjà contredite. Change-la.`);
    return fixerIdee({ type: 'blocs', regle, texte: texteRegle(regle) });
  };
  P.choisirIdee = (id) => fixerIdee({ type: 'liste', id, texte: R()[id].texte });
  function fixerIdee(idee) {
    P.idee = idee;
    livre.taire();
    // les prédictions déjà validées restent ; celles qui étaient seulement proposées suivent la nouvelle idée
    tout();
    livre.signaler('plan-idee', { idee });
    return idee;
  }
  P.changerIdee = () => {
    if (P.idee && P.idee.type === 'blocs') P.brouillon = P.idee.regle;
    P.choix = P.idee ? P.idee.type : P.choix;
    P.idee = null; P.resultat = null; P.confirmeSansNon = false;
    tout();
  };

  // ---------- 2. Mon plan ----------
  let saisie = null;
  let couvert = () => -1;
  const msgAjout = el('div', { class: 'at-verdict-ex pl-msg-ajout', 'aria-live': 'polite' });
  function dessinerPlan() {
    cartePlan.classList.toggle('cache', !P.idee);
    if (!P.idee) return;
    const f = fIdee();
    const nNon = nbNonPredits(P.lignes.filter((l) => l.pari !== null));
    const aValider = P.lignes.filter((l) => l.pari === null).length;
    const an = P.lignes.length ? analyserPlan(m(), argIdee(), P.lignes.map((l) => ({ t: l.t }))) : null;
    const enfants = [el('div', { class: 'titre-appli' }, `2. Mon plan : ${pluriel(P.lignes.length, 'test')} (de ${PLAN.min} à ${PLAN.max})`)];
    if (!lance()) {
      const zoneE = el('div', { class: 'mt-entree' });
      enfants.push(el('p', {}, `Prépare tous tes tests AVANT d'en lancer un seul. Pour chacun, dis ce que la machine répondra si ton idée marche.`),
        el('div', { class: 'etiquette' }, `Un test (${MONDES[m().monde].explication}) :`), zoneE,
        el('div', { class: 'rangee' }, el('button', { class: 'principal pl-ajouter', disabled: P.lignes.length >= PLAN.max, onclick: () => P.ajouter() }, '➕ Ajouter ce test à mon plan')), msgAjout);
      const depart = saisie ? saisie.lire() : (Array.isArray(m().exemple) ? m().exemple : []);
      saisie = monterEntree(zoneE, m().monde, Array.isArray(m().exemple) ? m().exemple : [], () => P.ajouter());
      if (Array.isArray(depart) && depart.length === 3 && valable(m(), depart)) saisie.poser(depart);
    }
    // ♻ une ligne « doublon » (l'enlever ne change rien) dont un AUTRE test élimine déjà toutes les idées qu'elle élimine
    couvert = (i) => (!an || !an.lignes[i].doublon ? -1 : an.lignes.findIndex((b, j) => j !== i && !b.inutile && an.lignes[i].separe.every((id) => b.separe.includes(id))));
    enfants.push(el('ol', { class: 'pl-lignes' }, ...P.lignes.map((l, i) => ligne(l, i, f, an && an.lignes[i]))));
    enfants.push(el('div', { class: 'pl-compteurs' }, `🎯 Tests où ton idée dit NON : ${nNon}`, aValider ? ` · ✋ prédictions à valider : ${aValider}` : ''));
    cartePlan.replaceChildren(...enfants);
  }
  function ligne(l, i, f, a) {
    const idee = f(l.t);
    const li = el('li', { class: `pl-ligne${l.pari === null ? ' a-valider' : ''}${l.pari === false ? ' cherche-non' : ''}`, 'data-ligne': i });
    const choix = (v) => el('button', {
      class: `petit pl-pari-${v ? 'oui' : 'non'}${l.pari === v ? ' actif' : ''}${l.pari === null && idee === v ? ' propose' : ''}`,
      'aria-pressed': l.pari === v ? 'true' : 'false', disabled: lance(), onclick: () => P.parier(i, v),
    }, v ? 'OUI ✔' : 'NON ✘');
    li.append(el('div', { class: 'pl-ligne-haut' },
      el('span', { class: 'pl-essai', html: `<span class="lb-num">n° ${i + 1}</span> ${html(l.t)}` }),
      el('span', { class: 'pl-pari' }, el('span', { class: 'etiquette' }, 'Si mon idée marche :'), choix(true), choix(false)),
      lance() ? '' : el('button', { class: 'petit pl-enlever', title: 'Enlever ce test du plan', 'aria-label': `enlever le test n° ${i + 1}`, onclick: () => P.enlever(i) }, '🗑')));
    const notes = [];
    if (l.pari === null) notes.push(`✋ Ton idée dit ${idee ? 'OUI' : 'NON'} ici : touche ${idee ? 'OUI' : 'NON'} pour le confirmer (ou l'autre si tu n'es pas d'accord).`);
    else if (l.pari !== idee) notes.push(`⚠ Tes blocs disent ${idee ? 'OUI' : 'NON'} ici, et toi ${l.pari ? 'OUI' : 'NON'} : relis ton idée !`);
    if (a && !lance()) {
      if (a.inutile) notes.push(`💤 Ce test ne sert pas : toutes les idées disent ${a.pari ? 'OUI' : 'NON'} ici.`);
      else if (couvert(i) >= 0) notes.push(`♻ Les autres tests font déjà ce travail : le n° ${couvert(i) + 1} élimine déjà ${a.separe.length > 1 ? 'les mêmes idées' : 'la même idée'}.`);
      else notes.push(`✂ Si ta prédiction se vérifie, il élimine : ${a.separe.map((id) => `« ${echapper(R()[id].texte)} »`).join(', ')}.`);
    }
    if (notes.length) li.append(el('div', { class: `pl-aide${a && (a.inutile || a.doublon) ? ' faible' : ''}`, html: notes.join('<br>') }));
    return li;
  }
  P.ajouter = (t = saisie.lire()) => {
    if (lance() || !P.idee) return null;
    const dire = (txt) => { msgAjout.className = 'at-verdict-ex erreur pl-msg-ajout'; msgAjout.innerHTML = txt; return null; };
    if (P.lignes.length >= PLAN.max) return dire(`Ton plan a déjà ${PLAN.max} tests : c'est le maximum.`);
    if (!valable(m(), t)) return dire('Ce test n\'est pas valable : regarde ce qui est demandé au-dessus des cases.');
    if (m().monde === 'mots') t = t.trim().toLowerCase();
    if (memeEssai(t, m().exemple)) return dire('C\'est l\'exemple de départ : tu sais déjà que la machine dit OUI.');
    if (P.lignes.some((l) => memeEssai(l.t, t))) return dire('Ce test est déjà dans ton plan.');
    msgAjout.className = 'at-verdict-ex pl-msg-ajout'; msgAjout.textContent = '';
    P.lignes.push({ t, pari: null });
    P.confirmeSansNon = false;
    tout();
    livre.signaler('plan-ligne', { n: P.lignes.length });
    return P.lignes[P.lignes.length - 1];
  };
  P.parier = (i, v) => { if (lance() || !P.lignes[i]) return; P.lignes[i].pari = v; P.confirmeSansNon = false; tout(); };
  P.enlever = (i) => { if (lance()) return; P.lignes.splice(i, 1); tout(); };

  // ---------- 3. Le plan à la loupe (avant de lancer, sans regarder la machine) ----------
  // (machines à trois nombres : avec l'inventaire des règles, methode/univers.js, dès qu'il est chargé)
  P.analyse = () => (P.idee && P.lignes.length ? analyserPlan(m(), argIdee(), P.lignes.map((l) => ({ t: l.t })), P.univers) : null);
  const btnLancer = el('button', { class: 'vert pl-lancer', onclick: () => P.lancer() }, '🚀 Lancer tout le plan');
  const msgLancer = el('div', { class: 'mt-verdict pl-msg-lancer' });
  function dessinerAnalyse() {
    carteAnalyse.classList.toggle('cache', !P.idee || lance());
    if (!P.idee || lance()) return;
    const a = P.analyse();
    const enfants = [el('div', { class: 'titre-appli' }, '3. Avant de lancer : la machine regarde ton PLAN')];
    if (!a) enfants.push(el('p', {}, `Ajoute des tests à ton plan (au moins ${PLAN.min}).`));
    else {
      enfants.push(el('div', { class: 'etiquette' }, 'Si tout se passe comme ton idée le prédit, est-ce que ça la départagera des autres idées ?'));
      if (a.inventaire) enfants.push(...analyseInventaire(a));
      else if (a.concluant) enfants.push(el('div', { class: 'encadre retiens pl-concluant' }, '✅ Oui : ce plan suffit à départager toutes les idées de cette machine.'));
      else {
        const montrees = a.rivales.slice(0, RIVALES_MONTREES);
        enfants.push(el('div', { class: 'encadre attention pl-rivales', html: `🔍 Non : ton plan ne sépare pas ton idée de ${a.rivales.length > 1 ? 'ces idées' : 'cette idée'} :`
          + `<div class="pl-liste-rivales">${montrees.map((id) => enBlocs(R()[id].texte)).join('')}</div>`
          + (a.rivales.length > montrees.length ? `<small>… et ${autres(a.rivales.length - montrees.length, 'idée')}.</small><br>` : '')
          + `Si la machine répond comme tu le prédis, ${a.rivales.length > 1 ? 'elles auraient' : 'elle aurait'} donné les mêmes réponses que ton idée. Cherche un test qui les sépare : un test où ton idée et ${a.rivales.length > 1 ? 'elles' : 'elle'} ne disent pas la même chose.` }));
      }
      const nNon = nbNonPredits(plan().filter((l) => l.pari !== null));
      enfants.push(el('div', { class: `pl-non ${nNon ? 'bon' : 'attention'}` }, nNon
        ? `🎯 ${pluriel(nNon, 'test')} où ton idée dit NON : tu essaies vraiment de la piéger. Bravo !`
        : '🎯 Aucun test où ton idée dit NON : tu essaies seulement de la confirmer. Un vrai scientifique essaie de PIÉGER son idée : ajoute au moins un test où elle dit NON.'));
      enfants.push(el('div', { class: 'encadre pl-limite' }, a.inventaire
        ? `ℹ Mon inventaire compte ${nb(a.inventaire)} règles : toutes celles d'un bloc, et les paires de blocs les plus simples. Une règle encore plus compliquée, ou à laquelle personne n'a pensé, pourrait coller aussi !`
        : 'ℹ La machine ne connaît que les idées de sa liste. Une idée à laquelle personne n\'a pensé pourrait encore donner les mêmes réponses que la tienne !'));
    }
    msgLancer.className = 'mt-verdict pl-msg-lancer'; msgLancer.innerHTML = '';
    btnLancer.textContent = P.confirmeSansNon ? '🚀 Lancer quand même' : '🚀 Lancer tout le plan';
    enfants.push(el('div', { class: 'rangee' }, btnLancer), msgLancer);
    carteAnalyse.replaceChildren(...enfants);
  }

  /** L'analyse avec l'inventaire des règles : on juge par la simplicité (en blocs) */
  function analyseInventaire(a) {
    const b = pluriel(a.tailleIdee, 'bloc');
    const out = [];
    if (a.concluant) out.push(el('div', { class: 'encadre retiens pl-concluant', html: `✅ Oui : aucune règle aussi simple que ton idée (${b}) ne donnerait les mêmes réponses. Ce plan départage ton idée de toutes les règles aussi simples de mon inventaire.` }));
    else {
      const n = a.nbRivalesSimples;
      out.push(el('div', { class: 'encadre attention pl-rivales', html: `🔍 Non : ton plan ne sépare pas ton idée de ${n > 1 ? 'ces règles, qui sont' : 'cette règle, qui est'} aussi simple${n > 1 ? 's' : ''} (${n > 1 ? 'au plus ' : ''}${b}) :`
        + `<div class="pl-liste-rivales">${a.rivalesSimples.map((x) => enBlocs(x.texte)).join('')}</div>`
        + (n > a.rivalesSimples.length ? `<small>${nb(a.collent)} règles de mon inventaire collent encore, voici les plus simples (et ${pluriel(n - a.rivalesSimples.length, 'autre')} aussi simple${n - a.rivalesSimples.length > 1 ? 's' : ''}).</small><br>` : '')
        + `Si la machine répond comme tu le prédis, ${n > 1 ? 'elles auraient' : 'elle aurait'} donné les mêmes réponses que ton idée. Cherche un test qui les sépare : un test où ton idée et ${n > 1 ? 'elles' : 'elle'} ne disent pas la même chose.` }));
    }
    const c = a.rivalesCompliquees;
    if (c.n) out.push(el('div', { class: 'encadre pl-compliquees', html: `🧩 Des règles plus compliquées collent aussi (${nb(c.n)}), par exemple :<div class="pl-liste-rivales">${c.exemples.map((x) => enBlocs(x.texte)).join('')}</div>C'est toujours le cas ! Les scientifiques gardent la plus simple qui marche.` }));
    return out;
  }

  // ---------- 4. Lancer tout d'un coup ----------
  P.lancer = () => {
    if (lance()) return P.resultat;
    const refus = (t) => { msgLancer.className = 'mt-verdict attention pl-msg-lancer'; msgLancer.innerHTML = t; return null; };
    if (!P.idee) return refus('Écris d\'abord ton idée (étape 1).');
    if (P.lignes.length < PLAN.min) return refus(`Ton plan a ${pluriel(P.lignes.length, 'test')} : il en faut au moins ${PLAN.min}. Prépare tout avant de lancer !`);
    const k = P.lignes.findIndex((l) => l.pari === null);
    if (k >= 0) return refus(`Valide d'abord ta prédiction du test n° ${k + 1} : OUI ou NON ?`);
    if (!nbNonPredits(plan()) && !P.confirmeSansNon) {
      P.confirmeSansNon = true;
      btnLancer.textContent = '🚀 Lancer quand même';
      return refus('🎯 Aucun de tes tests ne peut piéger ton idée (elle dit OUI partout). Tu es sûr ? Ajoute un test où elle dit NON, ou lance quand même.');
    }
    const r = evaluerPlan(m(), plan());
    const a = P.analyse();
    const rivales = !a ? [] : a.inventaire ? a.rivalesSimples.map((x) => x.texte) : a.rivales.map((id) => R()[id].texte);
    P.resultat = { ...r, rivales, nbRivales: !a ? 0 : a.inventaire ? a.nbRivalesSimples : a.rivales.length, quand: jour() };
    const x = memoire();
    x.historique = [{ id: m().id, monde: m().monde, nom: nommer(m()), quand: P.resultat.quand, idee: P.idee.texte, lignes: r.lignes, refutee: r.refutee, rivales: P.resultat.nbRivales },
      ...(x.historique || [])].slice(0, HISTOIRE_MAX);
    livre.garder('plans', x);
    tout();
    carteResultat.scrollIntoView({ block: 'nearest' });
    livre.signaler('plan-lance', { resultat: P.resultat });
    return P.resultat;
  };
  function dessinerResultat() {
    carteResultat.classList.toggle('cache', !lance());
    if (!lance()) return;
    const r = P.resultat;
    const nOk = r.lignes.filter((l) => l.ok).length;
    carteResultat.replaceChildren(el('div', { class: 'titre-appli' }, '4. Les réponses de la machine'),
      el('div', { class: 'pl-tableau-boite' }, el('table', { class: 'pl-tableau' },
        el('thead', {}, el('tr', {}, el('th', {}, 'n°'), el('th', {}, 'Test'), el('th', {}, 'Mon idée prédit'), el('th', {}, 'La machine'), el('th', {}, ''))),
        el('tbody', {}, ...r.lignes.map((l, i) => el('tr', { class: l.ok ? 'ok' : 'rate', 'data-ligne': i },
          el('td', {}, String(i + 1)), el('td', { html: html(l.t) }), el('td', { html: ouiNon(l.pari) }), el('td', { html: ouiNon(l.oui) }),
          el('td', { class: 'pl-marque' }, l.ok ? '✔' : '✘')))))),
      el('p', {}, `${nOk} prédiction${nOk > 1 ? 's' : ''} sur ${r.lignes.length} se ${nOk > 1 ? 'sont' : 'est'} vérifiée${nOk > 1 ? 's' : ''}.`),
      r.refutee
        ? el('div', { class: 'encadre attention pl-conclusion', html: `✘ <b>Ces tests contredisent ton idée : laquelle changer ?</b> Regarde ${r.refutantes.length > 1 ? 'les lignes' : 'la ligne'} ✘ (n° ${r.refutantes.map((i) => i + 1).join(', ')}) : la machine n'a pas répondu ce que ton idée prédisait. Ce n'est pas un échec, c'est une découverte ! Change ton idée pour qu'elle prédise aussi ${r.refutantes.length > 1 ? 'ces tests' : 'ce test'}, puis prépare un nouveau plan.` })
        : el('div', { class: 'encadre retiens pl-conclusion', html: `✔ <b>Ton idée a résisté à tous tes tests</b> (ça ne prouve pas qu'elle est vraie, ça la rend utile pour l'instant).${r.nbRivales ? ` Attention : ton plan ne la séparait pas de ${autres(r.nbRivales, 'règle')} aussi simple${r.nbRivales > 1 ? 's' : ''}. Un nouveau plan peut essayer de les départager.` : ''}` }),
      el('div', { class: 'rangee' },
        r.refutee ? el('button', { class: 'principal pl-changer-apres', onclick: () => P.changerIdee() }, '✏ Changer mon idée') : '',
        el('button', { class: `${r.refutee ? 'petit' : 'principal'} pl-nouveau`, onclick: () => P.nouveauPlan() }, '🧪 Un nouveau plan avec cette idée'),
        versScientifique ? el('button', { class: 'petit pl-vers-labo', onclick: () => versScientifique(m()) }, '🔬 Cette machine en mode scientifique') : ''));
  }
  P.nouveauPlan = () => { P.lignes = []; P.resultat = null; P.confirmeSansNon = false; tout(); };

  // ---------- 5. L'histoire des plans ----------
  function dessinerHistoire() {
    const h = memoire().historique || [];
    const ici = h.filter((x) => x.id === m().id);
    carteHistoire.replaceChildren(el('div', { class: 'titre-appli' }, `📜 Mes plans d'expérience (${h.length})`),
      !h.length ? el('p', {}, 'Pas encore de plan lancé.') : el('p', {}, `${pluriel(ici.length, 'plan')} pour cette machine, ${h.length} en tout (les plus récents en haut).`),
      el('ol', { class: 'pl-liste-histoire' }, ...h.slice(0, 12).map((x) => el('li', { class: x.refutee ? 'rate' : 'ok', html:
        `<b>${echapper(x.nom)}</b> <small>(${x.quand})</small><br>💡 Idée : « ${echapper(x.idee)} »<br>🧪 ${x.lignes.map((l) => `${ecrire({ monde: x.monde || machineMonde(x) }, l.t)} ${l.ok ? '✔' : '✘'}`).join(' · ')}<br>`
        + (x.refutee ? '➜ Contredite : il fallait changer d\'idée.' : `➜ A résisté : utile pour l'instant${x.rivales ? ` (${pluriel(x.rivales, 'règle')} aussi simple${x.rivales > 1 ? 's' : ''} pas encore départagée${x.rivales > 1 ? 's' : ''})` : ''}.`) }))));
  }
  const machineMonde = (x) => (machineParId(x.id) || m()).monde;

  function tout() { dessinerIdee(); dessinerPlan(); dessinerAnalyse(); dessinerResultat(); dessinerHistoire(); sauver(); }

  /** Charge une machine ; e = un plan gardé */
  P.charger = (machine, e = null) => {
    P.machine = machine;
    P.idee = e ? e.idee : null; P.lignes = e ? e.lignes || [] : []; P.resultat = e ? e.resultat || null : null; P.brouillon = e ? e.brouillon || null : null;
    P.choix = 'blocs'; P.confirmeSansNon = false; saisie = null;
    titre.textContent = `🧪 ${nommer(machine)}`;
    if ((machine.monde || machine.genre) === 'nombres' && !P.univers) chargerUnivers().then((U) => { P.univers = U; if (P.machine && !lance()) dessinerAnalyse(); }).catch(() => {});
    exemple.innerHTML = `Exemple donné au départ : ${html(machine.exemple)} → ${ouiNon(true)}`;
    tout();
    livre.signaler('plan', { machine });
    return machine;
  };
  /** Reprend le plan gardé ; null s'il n'y en a pas */
  /** Oublie la machine en cours (après un « Montre-moi ») : le prochain passage dans le mode reprend la mémoire, comme un chargement neuf */
  P.oublier = () => { P.machine = null; P.idee = null; P.lignes = []; P.resultat = null; P.brouillon = null; P.editeur = null; saisie = null; };
  P.reprendre = () => {
    const e = memoire().encours;
    const x = e && machineParId(e.id);
    return x && x.idees.length ? P.charger(x, e) : null;
  };
  Object.defineProperty(P, 'etat', { get: () => ({ idee: P.idee, lignes: P.lignes, resultat: P.resultat }) });
  return P;
}
