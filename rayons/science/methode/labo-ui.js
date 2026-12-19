// SPDX-License-Identifier: LGPL-3.0-or-later
// Le LABO : l'appli du « mode scientifique » de l'atelier des machines mystères (logique dans labo.js).
//   monterLabo(zone, livre, { nommer, versGuide }) → labo { charger(machine), reprendre(), tester(t), soumettre(),
//     repondre(pari), questionsBonus(), recommencer(), abandonner(), poser(t), editeur, etat }
// Pas de liste d'idées, pas d'aide de vocabulaire, pas de pari obligatoire : un carnet de laboratoire, un modèle en blocs,
// et la machine qui pose de nouvelles questions. Vocabulaire (règle de Clément, 13/12) : un modèle n'est jamais « vrai »,
// « juste » ni « prouvé » ; il est plus ou moins UTILE (prédit plus de cas, plus simple). Au mieux : « modèle utile pour l'instant ».
// Mémoire du livre : labo (la séance en cours, reprise au retour) et laboRecords (par machine).
import { el, echapper, hasardGraine } from '../../../commun/outils.js';
import { monterEntree, ecrire, ouiNon } from './machine-ui.js';
import { monterBriques } from './briques-ui.js';
import { MONDES, compiler, texteRegle } from './briques.js';
import { NB_QUESTIONS, tailleModele, tailleReference, contreditCarnet, poserQuestions, casDifficiles, bilanLabo, memeModele, carnetComplet, machineParId } from './labo.js';

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const blocs = (n) => pluriel(n, 'bloc');
const TRIS = [
  { id: 'ordre', nom: 'dans l\'ordre' },
  { id: 'oui', nom: 'OUI d\'abord' },
  { id: 'non', nom: 'NON d\'abord' },
  { id: 'surprise', nom: '😮 d\'abord' },
];
const ISSUES = {
  carnet: (v) => `✘ n'a pas su prédire ${v.contre.i === 0 ? 'l\'exemple de départ' : `ton essai n° ${v.contre.i}`}`,
  question: (v) => `✘ n'a pas su prédire la question ${v.contre.q} (${v.contre.html})`,
  solide: (v) => `✅ utile pour l'instant : a prédit toutes les nouvelles questions${v.simple ? ' · 🏅 le plus simple' : ''}`,
  interrompu: () => '⏸ mise à l\'épreuve interrompue',
};
export const LIVRES_LIES = `📚 Pour aller plus loin, dans le rayon : <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a> (à quoi sert un modèle),
  <a href="livre.html?l=science/remise-en-question">Les savants qui avaient tort</a> (changer d'avis devant les faits)
  , <a href="livre.html?l=science/vrai-ou-utile">Vrai ou utile ?</a> (un modèle est toujours un peu faux, mais il peut être très utile)
  et <a href="livre.html?l=science/etre-sur">Comment être sûr ?</a>`;

export function monterLabo(zone, livre, { nommer = (m) => m.nom || 'Machine mystère', versGuide = null, versPlan = null } = {}) {
  const labo = { machine: null, essais: [], versions: [], brouillon: null, ronde: null, tri: 'ordre', editeur: null };
  const racine = el('div', { class: 'lb-labo' });
  zone.append(racine);

  // ---------- les cartes ----------
  const titre = el('div', { class: 'titre-appli' });
  const sousTitre = el('div', { class: 'mt-sous-titre' });
  const exemple = el('div', { class: 'mt-exemple' });
  const ecran = el('div', { class: 'mt-ecran attend', 'aria-live': 'polite' });
  const etiquetteEntree = el('div', { class: 'etiquette' });
  const entree = el('div', { class: 'mt-entree' });
  const btnTester = el('button', { class: 'principal lb-tester', onclick: () => labo.tester() }, '🔬 Faire l\'essai');
  const score = el('div', { class: 'lb-score' });
  const carnet = el('div', { class: 'carte-appli lb-carnet' });
  const titreModele = el('div', { class: 'titre-appli' });
  const zoneModele = el('div', { class: 'lb-editeur' });
  const btnSoumettre = el('button', { class: 'vert lb-soumettre', onclick: () => labo.soumettre() }, '📤 Soumettre mon modèle à la machine');
  const btnAbandon = el('button', { class: 'petit lb-abandon', onclick: () => labo.abandonner() }, '🏳 Voir la règle de la machine');
  const verdict = el('div', { class: 'mt-verdict lb-verdict', 'aria-live': 'polite' });
  const questions = el('div', { class: 'carte-appli lb-questions cache', 'aria-live': 'polite' });
  const defis = el('div', { class: 'carte-appli lb-defis cache' });
  const versions = el('div', { class: 'carte-appli lb-versions' });
  const btnGuide = versGuide ? el('button', { class: 'petit lb-vers-guide', onclick: () => versGuide(labo.machine) }, '🧭 Cette machine en mode guidé') : null;
  // (plan d'expérience : seulement pour une machine qui a une liste d'idées, que l'analyse du plan utilise)
  const btnPlan = versPlan ? el('button', { class: 'petit lb-vers-plan', onclick: () => versPlan(labo.machine) }, '🧪 Cette machine en plan d\'expérience') : null;

  racine.append(
    el('div', { class: 'carte-appli mt-machine' }, titre, sousTitre, exemple, ecran),
    el('div', { class: 'carte-appli' }, etiquetteEntree, entree, el('div', { class: 'rangee' }, btnTester), score),
    carnet,
    el('div', { class: 'carte-appli lb-modele' }, titreModele,
      el('p', { class: 'lb-consigne' }, 'Écris ta règle avec les blocs : c\'est ton modèle. La machine va le mettre à l\'épreuve avec des questions nouvelles.'),
      zoneModele, el('div', { class: 'rangee' }, btnSoumettre, btnAbandon, btnGuide, btnPlan), verdict),
    questions, defis, versions,
    el('div', { class: 'encadre lb-liens', html: LIVRES_LIES }));

  let saisie = null;
  const monde = () => labo.machine.monde;
  const html = (t) => ecrire(labo.machine, t);
  const records = () => livre.lire('laboRecords', {});
  const etat = () => ({ essais: labo.essais, versions: labo.versions });

  // ---------- mémoire ----------
  function sauver() {
    if (!labo.machine) return;
    livre.garder('labo', {
      id: labo.machine.id, essais: labo.essais, brouillon: labo.brouillon, tri: labo.tri,
      versions: labo.versions.map((v) => ({ ...v, issue: v.issue === 'en cours' ? 'interrompu' : v.issue })),
    });
  }
  function majRecord(f) {
    const r = { ...records() };
    r[labo.machine.id] = f(r[labo.machine.id] || {});
    livre.garder('laboRecords', r);
    return r[labo.machine.id];
  }

  // ---------- un essai ----------
  labo.poser = (t) => saisie.poser(t);
  labo.tester = (t = saisie.lire()) => {
    if (labo.ronde && !labo.ronde.fini) { livre.dire('Réponds d\'abord aux questions de la machine (plus bas) : prédis, puis regarde.', 'attention'); return null; }
    if (!MONDES[monde()].valable(t)) {
      ecran.className = 'mt-ecran attend';
      ecran.textContent = 'Cet essai n\'est pas valable : regarde ce qui est demandé au-dessus des cases.';
      return null;
    }
    if (monde() === 'mots') t = t.trim().toLowerCase();
    const essai = { t, oui: labo.machine.f(t) };
    labo.essais.push(essai);
    ecran.className = `mt-ecran ${essai.oui ? 'oui' : 'non'}`;
    ecran.innerHTML = `${html(t)} → ${ouiNon(essai.oui)}`;
    ecran.classList.remove('clignote'); void ecran.offsetWidth; ecran.classList.add('clignote');
    sauver(); dessinerCarnet(); dessinerScore();
    livre.signaler('essai', { essai, n: labo.essais.length });
    return essai;
  };

  // ---------- le carnet de laboratoire ----------
  function dessinerCarnet() {
    const tous = carnetComplet(labo.machine, labo.essais).map((e, i) => ({ e, i }));
    const ordre = { ordre: () => 0, oui: (a, b) => b.e.oui - a.e.oui, non: (a, b) => a.e.oui - b.e.oui, surprise: (a, b) => !!b.e.surprise - !!a.e.surprise }[labo.tri];
    const liste = tous.slice(1).sort((a, b) => ordre(a, b) || a.i - b.i);
    carnet.replaceChildren(
      el('div', { class: 'titre-appli' }, `📓 Carnet de laboratoire (${pluriel(labo.essais.length, 'essai')})`),
      el('div', { class: 'rangee lb-tris' }, el('span', { class: 'etiquette' }, 'Ranger :'),
        ...TRIS.map((x) => el('button', { class: `petit${labo.tri === x.id ? ' actif' : ''}`, 'data-tri': x.id, onclick: () => { labo.tri = x.id; sauver(); dessinerCarnet(); } }, x.nom))),
      el('ol', { class: 'lb-essais' },
        el('li', { class: 'lb-depart', html: `<span class="lb-num">départ</span> ${html(labo.machine.exemple)} → ${ouiNon(true)}` }),
        ...liste.map(({ e, i }) => ligneCarnet(e, i))));
  }
  function ligneCarnet(e, i) {
    const li = el('li', { class: `${e.surprise ? 'surprise' : ''}${e.q ? ' question' : ''}${labo.contreI === i ? ' lb-contre' : ''}`, 'data-essai': i });
    const corps = el('span', { class: 'lb-essai', html: `<span class="lb-num">n° ${i}</span> ${html(e.t)} → ${ouiNon(e.oui)}${e.q ? ' <small>❓ question de la machine</small>' : ''}` });
    const note = el('div', { class: 'lb-note' }, e.note ? `✏ ${e.note}` : '');
    const btnSurprise = el('button', { class: `petit lb-btn-surprise${e.surprise ? ' actif' : ''}`, 'aria-pressed': e.surprise ? 'true' : 'false', title: 'Marquer cet essai comme surprenant',
      onclick: () => { e.surprise = !e.surprise; sauver(); dessinerCarnet(); } }, '😮');
    const btnNote = el('button', { class: 'petit lb-btn-note', title: 'Écrire une note sur cet essai', onclick: () => {
      const champ = el('input', { type: 'text', maxlength: 80, value: e.note || '', class: 'lb-champ-note', 'aria-label': `note de l'essai n° ${i}`, placeholder: 'ta note' });
      const ok = () => { e.note = champ.value.trim(); sauver(); dessinerCarnet(); };
      champ.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); ok(); } });
      note.replaceChildren(champ, el('button', { class: 'petit lb-ok-note', onclick: ok }, '✔'));
      champ.focus();
    } }, '✏');
    li.append(corps, el('span', { class: 'lb-actions' }, btnSurprise, btnNote), note);
    return li;
  }
  labo.noter = (i, texte) => { const e = labo.essais[i - 1]; if (e) { e.note = texte; sauver(); dessinerCarnet(); } };
  labo.marquer = (i, v = true) => { const e = labo.essais[i - 1]; if (e) { e.surprise = v; sauver(); dessinerCarnet(); } };

  // ---------- le bilan (pas une note) ----------
  function dessinerScore() {
    const b = bilanLabo(etat());
    const rec = records()[labo.machine.id];
    score.innerHTML = `📊 Essais : <b>${b.essais}</b>${b.questions ? ` (+ ${pluriel(b.questions, 'question')} de la machine)` : ''} · Versions du modèle : <b>${b.versions}</b>${b.versions ? ` · Dernier modèle : <b>${blocs(b.taille)}</b>` : ''}`
      + (rec && rec.solide ? `<br><small>Ton record sur cette machine : modèle utile après ${pluriel(rec.essaisMin, 'essai')}, le plus petit en ${blocs(rec.tailleMin)}.</small>` : '');
  }

  // ---------- le modèle ----------
  function monterEditeur() {
    zoneModele.replaceChildren();
    const derniere = labo.versions[labo.versions.length - 1];
    labo.editeur = monterBriques(zoneModele, monde(), {
      titre: '', dire: (t) => livre.dire(t), eviter: labo.machine.f, // réserve neutre : ni la règle, ni des idées toutes faites
      regle: labo.brouillon || (derniere && derniere.regle) || { m: monde(), a: { t: 'et', e: [] } }, // machine vide au départ : rien de soufflé
      quandChange: (r) => { labo.brouillon = r; sauver(); },
    });
  }
  const dessinerTitreModele = () => { titreModele.textContent = `🧩 Mon modèle — version ${labo.versions.length + 1}`; };

  labo.soumettre = () => {
    if (labo.ronde && !labo.ronde.fini) { livre.dire('Une mise à l\'épreuve est en cours : réponds aux questions de la machine.', 'attention'); return null; }
    if (!labo.editeur || !labo.editeur.valide()) { livre.dire('La machine 🤖 est vide : pose au moins une condition dedans (touche un bloc de la réserve).', 'attention'); return null; }
    const regle = labo.editeur.regle();
    const prec = labo.versions[labo.versions.length - 1];
    if (prec && memeModele(prec.regle, regle)) {
      verdict.className = 'mt-verdict attention lb-verdict';
      verdict.innerHTML = prec.issue === 'solide'
        ? `C'est le même modèle que ta version ${prec.n}, déjà utile pour toutes les questions. Pour aller plus loin, regarde les défis plus bas.`
        : `C'est le même modèle que ta version ${prec.n}, et il n'a pas su prédire un cas. Change-le d'abord : il doit aussi prédire ce contre-exemple.`;
      return null;
    }
    const f = compiler(regle);
    const v = { n: labo.versions.length + 1, regle, texte: texteRegle(regle), taille: tailleModele(regle), issue: 'en cours' };
    labo.versions.push(v);
    labo.brouillon = null;
    labo.contreI = null;
    const c = contreditCarnet(labo.machine, f, labo.essais);
    if (c) {
      v.issue = 'carnet'; v.contre = { i: c.i, html: html(c.t) }; labo.contreI = c.i;
      verdict.className = 'mt-verdict erreur lb-verdict';
      verdict.innerHTML = `✘ Ton modèle n'a pas su prédire ${c.i === 0 ? 'l\'exemple de départ' : `ton essai n° ${c.i}`} : ${html(c.t)} → la machine a dit ${ouiNon(c.oui)}, ton modèle dit ${ouiNon(c.modele)}. <br>Un seul contre-exemple suffit : ce modèle doit changer pour devenir plus utile. Regarde ton carnet, et fais-en une version ${v.n + 1}.`;
      finVersion(v, false);
      return v;
    }
    labo.ronde = { v, f, qs: poserQuestions(labo.machine, f, carnetComplet(labo.machine, labo.essais).map((e) => e.t), hasardGraine(Date.now() % 1e9 + v.n)), i: 0, bonus: false, fini: false, justes: 0 };
    verdict.className = 'mt-verdict lb-verdict';
    verdict.innerHTML = `Ton modèle (version ${v.n}, ${blocs(v.taille)}) est d'accord avec tout ton carnet. Maintenant, la machine le met à l'épreuve : ${NB_QUESTIONS} questions <b>nouvelles</b>. Pour chacune, prédis sa réponse avant de la voir.`;
    dessinerQuestion();
    dessinerVersions(); dessinerTitreModele(); dessinerScore();
    livre.signaler('soumis', { version: v });
    return v;
  };

  // ---------- les questions de la machine ----------
  function dessinerQuestion(avant = '') {
    const r = labo.ronde;
    questions.classList.remove('cache');
    const tete = el('div', { class: 'titre-appli' }, r.bonus ? `❓ Nouvelles questions — prédis toi-même` : `❓ La machine met ton modèle (version ${r.v.n}) à l'épreuve`);
    const retour = avant ? el('div', { class: 'lb-retour', html: avant }) : '';
    if (r.fini) { questions.replaceChildren(tete, retour); return; }
    const q = r.qs[r.i];
    questions.replaceChildren(tete, retour,
      el('div', { class: 'lb-question', html: `Question ${r.i + 1} sur ${r.qs.length} : ${html(q.t)} → <b>?</b>` }),
      el('div', { class: 'etiquette' }, 'Que va répondre la machine ?'),
      el('div', { class: 'rangee' },
        el('button', { class: 'vert lb-predit-oui', onclick: () => labo.repondre(true) }, 'Je prédis OUI ✔'),
        el('button', { class: 'principal lb-predit-non', onclick: () => labo.repondre(false) }, 'Je prédis NON ✘')));
  }
  labo.questionEnCours = () => (labo.ronde && !labo.ronde.fini ? labo.ronde.qs[labo.ronde.i] : null);
  labo.repondre = (pari) => {
    const r = labo.ronde;
    if (!r || r.fini) return null;
    const q = r.qs[r.i];
    q.pari = pari;
    labo.essais.push({ t: q.t, oui: q.oui, q: true, pari });
    if (pari === q.oui) r.justes++;
    const n = labo.essais.length;
    let retour = `Question ${r.i + 1} : ${html(q.t)} → la machine dit ${ouiNon(q.oui)}. Tu avais prédit ${ouiNon(pari)} ${pari === q.oui ? '✔' : '😮'}`
      + (r.bonus ? '' : `, ton modèle prédisait ${ouiNon(q.modele)} ${q.modele === q.oui ? '✔' : '✘'}`) + `. <small>(noté dans ton carnet, n° ${n})</small>`;
    r.i++;
    if (!r.bonus && q.modele !== q.oui) {
      r.fini = true;
      r.v.issue = 'question'; r.v.contre = { q: r.i, html: html(q.t) }; labo.contreI = n;
      verdict.className = 'mt-verdict erreur lb-verdict';
      verdict.innerHTML = `✘ Ton modèle a prédit ${ouiNon(q.modele)}, la machine a dit ${ouiNon(q.oui)}. Ton modèle n'a pas su prédire ce cas : c'est un <b>contre-exemple</b>. Ce n'est pas un échec, c'est une découverte ! Améliore-le (ce sera ta version ${r.v.n + 1}) : il doit aussi prédire ce nouvel essai.`;
      finVersion(r.v, false);
    } else if (r.i >= r.qs.length) {
      r.fini = true;
      if (r.bonus) {
        retour += `<br><b>Tu as bien prédit ${r.justes} fois sur ${r.qs.length}.</b> ${r.justes === r.qs.length ? 'Tu connais ton modèle par cœur 👏' : 'Ton modèle, lui, a tout prédit : relis-le pour comprendre tes 😮.'}`;
        majRecord((a) => ({ ...a, questionsBonus: (a.questionsBonus || 0) + r.qs.length }));
      } else solide(r.v);
    }
    sauver(); dessinerCarnet(); dessinerScore(); dessinerQuestion(retour);
    livre.signaler('reponse', { q, fini: r.fini, bonus: r.bonus });
    return q;
  };

  function solide(v) {
    v.issue = 'solide';
    const ref = tailleReference(labo.machine);
    v.simple = v.taille <= ref;
    const b = bilanLabo(etat());
    const rec = majRecord((a) => ({
      solide: true, simple: !!(a.simple || v.simple),
      essaisMin: a.essaisMin ? Math.min(a.essaisMin, b.essais) : b.essais,
      tailleMin: a.tailleMin ? Math.min(a.tailleMin, v.taille) : v.taille,
      versions: (a.versions || 0) + b.versions, nom: nommer(labo.machine),
    }));
    verdict.className = 'mt-verdict bon lb-verdict';
    verdict.innerHTML = `✅ Ton modèle est <b>utile</b> : il a prédit toutes les nouvelles questions. <b>Modèle utile pour l'instant</b> : un modèle n'est jamais « vrai » pour toujours, une question nouvelle pourrait encore le mettre en défaut… mais aujourd'hui, il prédit tout ce qu'on lui a demandé.`
      + (v.simple
        ? `<br>🏅 <b>Modèle le plus simple</b> : ${blocs(v.taille)}${v.taille < ref ? ', encore plus simple que celui que nous connaissions' : ''}. Bravo !`
        : `<br>✂ Ton modèle est utile. Les scientifiques préfèrent le modèle le plus simple : <b>un modèle avec moins de blocs existe</b> (le tien en a ${v.taille}), qui prédit les mêmes cas. Sauras-tu le trouver ? <small>C'est le « rasoir d'Ockham » : entre deux explications qui prédisent aussi bien, on garde la plus simple.</small>`);
    finVersion(v, true);
    livre.signaler('solide', { version: v, simple: v.simple, record: rec });
  }
  function finVersion(v, ok) {
    dessinerVersions(); dessinerTitreModele(); dessinerScore(); dessinerDefis();
    if (!ok) livre.signaler('tombe', { version: v });
    sauver();
  }

  // ---------- l'historique des modèles ----------
  function dessinerVersions() {
    versions.classList.toggle('cache', !labo.versions.length);
    versions.replaceChildren(el('div', { class: 'titre-appli' }, '📜 L\'histoire de ton modèle'),
      el('ol', { class: 'lb-liste-versions' }, ...labo.versions.map((v) => el('li', { class: `lb-v-${v.issue}`, 'data-version': v.n, html:
        `<b>Version ${v.n}</b> — « ${echapper(v.texte)} » <small>(${blocs(v.taille)})</small><br>${ISSUES[v.issue] ? ISSUES[v.issue](v) : '⏳ à l\'épreuve…'}` }))),
      labo.versions.length > 1 ? el('p', { class: 'lb-morale' }, 'Chaque version corrige la précédente grâce à un fait nouveau : c\'est ainsi que les modèles des scientifiques s\'améliorent.') : '');
  }

  // ---------- les défis, une fois le modèle utile ----------
  function dessinerDefis() {
    const b = bilanLabo(etat());
    defis.classList.toggle('cache', !b.solide);
    if (!b.solide) return;
    const rec = records()[labo.machine.id] || {};
    const derniere = labo.versions.filter((v) => v.issue === 'solide').pop();
    defis.replaceChildren(el('div', { class: 'titre-appli' }, '🏅 Et maintenant ? La science continue'),
      el('ul', { class: 'lb-liste-defis' },
        el('li', {}, el('b', {}, '❓ De nouvelles questions. '), `Prédis toi-même la réponse de la machine à ${NB_QUESTIONS} essais jamais faits. `,
          el('button', { class: 'petit lb-bonus', onclick: () => labo.questionsBonus() }, '❓ 5 nouvelles questions')),
        el('li', {}, el('b', {}, '✂ Rends ton modèle plus simple. '), derniere && derniere.simple ? `C'est fait : 🏅 ${blocs(derniere.taille)}, le plus simple connu.` : 'Un modèle avec moins de blocs existe : modifie le tien, puis soumets-le de nouveau.'),
        el('li', {}, el('b', {}, '🔁 Combien d\'essais minimum ? '), `Ton modèle est devenu utile après ${pluriel(b.essais, 'essai')} (ton record : ${rec.essaisMin || b.essais}). Recommence cette machine avec un carnet vide et essaie d'en faire moins. `,
          el('button', { class: 'petit lb-recommencer', onclick: () => labo.recommencer() }, '🔁 Recommencer avec un carnet vide'))));
  }
  labo.questionsBonus = () => {
    if (labo.ronde && !labo.ronde.fini) return null;
    const deja = carnetComplet(labo.machine, labo.essais).map((e) => e.t);
    const qs = casDifficiles(labo.machine, deja, NB_QUESTIONS, hasardGraine(Date.now() % 1e9 + 7)).map((t) => ({ t, oui: labo.machine.f(t) }));
    labo.ronde = { v: null, qs, i: 0, bonus: true, fini: false, justes: 0 };
    dessinerQuestion();
    questions.scrollIntoView({ block: 'nearest' });
    return qs;
  };

  // ---------- abandonner, recommencer ----------
  labo.abandonner = () => {
    verdict.className = 'mt-verdict attention lb-verdict';
    verdict.innerHTML = `🏳 La machine utilisait ce modèle : <b>« ${echapper(labo.machine.texte)} »</b> (${blocs(tailleReference(labo.machine))}). Compare-le avec le tien et relis ton carnet : quel essai aurait pu te mettre sur la piste ?`;
    majRecord((a) => ({ ...a, abandon: true }));
    livre.signaler('abandon-labo', { machine: labo.machine });
  };
  labo.recommencer = () => { if (labo.machine) labo.charger(labo.machine, { neuf: true }); };

  /** Charge une machine ; etat = une séance gardée (essais, versions, brouillon) */
  labo.charger = (machine, { etat: e = null } = {}) => {
    labo.machine = machine;
    labo.essais = e ? e.essais : [];
    labo.versions = e ? e.versions : [];
    labo.brouillon = e ? e.brouillon : null;
    labo.tri = (e && e.tri) || 'ordre';
    labo.ronde = null;
    titre.textContent = `🔬 ${nommer(machine)}`;
    if (btnPlan) btnPlan.classList.toggle('cache', !(machine.idees && machine.idees.length));
    sousTitre.textContent = 'Mode scientifique : pas de liste d\'idées, pas d\'indice. À toi de jouer, chercheur !';
    exemple.innerHTML = `Exemple donné au départ : ${html(machine.exemple)} → ${ouiNon(true)}`;
    ecran.className = 'mt-ecran attend'; ecran.textContent = 'La machine attend ton essai…';
    etiquetteEntree.textContent = `Ton essai (${MONDES[machine.monde].explication}) :`;
    saisie = monterEntree(entree, machine.monde, Array.isArray(machine.exemple) ? machine.exemple : [], () => labo.tester());
    verdict.className = 'mt-verdict lb-verdict'; verdict.innerHTML = '';
    questions.classList.add('cache'); questions.replaceChildren();
    monterEditeur();
    dessinerTitreModele(); dessinerCarnet(); dessinerScore(); dessinerVersions(); dessinerDefis();
    sauver();
    livre.signaler('labo', { machine });
    return machine;
  };
  /** Reprend la séance gardée ; null s'il n'y en a pas (ou si sa machine n'existe plus) */
  labo.reprendre = () => {
    const s = livre.lire('labo', null);
    const m = s && machineParId(s.id);
    return m ? labo.charger(m, { etat: s }) : null;
  };
  labo.bilan = () => bilanLabo(etat());
  return labo;
}
