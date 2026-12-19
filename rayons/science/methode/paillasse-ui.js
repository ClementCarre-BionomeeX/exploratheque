// SPDX-License-Identifier: LGPL-3.0-or-later
// Le mode « 🥼 Labo » de l'atelier des machines mystères (Clément, 19/12) : la science comme dans un vrai laboratoire,
// le même chemin que le plan d'expérience mais SANS AUCUNE AIDE. La machine ne demande pas l'idée, ne prend pas de
// prédictions, n'analyse rien. L'enfant écrit ce qu'il veut dans son carnet (son idée, ses prédictions), prépare une série
// de tests, la lance d'un coup : l'écran ne montre QUE les réponses (ni ✔ / ✘, ni verdict). Puis il écrit sa conclusion.
// Plusieurs séries possibles. Seulement APRÈS la conclusion : « 🔍 Relecture » (ce que l'analyse du plan aurait dit, pour
// une idée choisie à ce moment-là) et, si on le demande, la règle de la machine. Aucune fonction nouvelle du moteur.
// Mémoire du livre « paillasse » = { encours: { id, series }, anciennes: [...] } (dans 💾 Mes projets).
//   monterPaillasse(zone, livre, { nommer }) → pa { charger(machine), reprendre(), ajouter(t), enlever(i), noter(texte),
//     lancer(), conclure(texte), nouvelleSerie(), relire(idee), voirRegle(), machine, series }
import { el, echapper } from '../../../commun/outils.js';
import { monterEntree, ecrire, ouiNon } from './machine-ui.js';
import { MONDES } from './briques.js';
import { PLAN, repondre, valable, analyserPlan, chargerUnivers } from './machines.js';
import { machineParId, memeEssai } from './labo.js';

const pluriel = (n, mot) => `${n.toLocaleString('fr-FR')} ${mot}${n > 1 ? 's' : ''}`;
const autres = (n, mot) => `${pluriel(n, 'autre')} ${mot}${n > 1 ? 's' : ''}`;
const ANCIENNES_MAX = 20;
const NOTE_MAX = 600;
const jour = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const serieVide = () => ({ notes: '', essais: [], reponses: null, conclusion: '', conclue: false, relecture: null, quand: jour() });

export function monterPaillasse(zone, livre, { nommer = (m) => m.nom || 'Machine mystère' } = {}) {
  const pa = { machine: null, series: [], univers: null, regleVue: false };
  const racine = el('div', { class: 'pa-paillasse' });
  zone.append(racine);
  const titre = el('div', { class: 'titre-appli' });
  const exemple = el('div', { class: 'mt-exemple' });
  const carnet = el('div', { class: 'carte-appli pa-carnet' });
  racine.append(el('div', { class: 'carte-appli mt-machine' }, titre,
    el('div', { class: 'mt-sous-titre' }, 'Labo : pas d\'aide. Ton carnet, tes séries de tests, les réponses de la machine. À toi de conclure.'), exemple), carnet);

  const m = () => pa.machine;
  const html = (t) => ecrire(m(), t);
  const courante = () => pa.series[pa.series.length - 1];

  // ---------- mémoire ----------
  const memoire = () => livre.lire('paillasse', { encours: null, anciennes: [] });
  function sauver() {
    if (!m()) return;
    const x = memoire();
    x.encours = { id: m().id, series: pa.series, regleVue: pa.regleVue };
    livre.garder('paillasse', x);
  }

  // ---------- le carnet ----------
  let saisie = null;
  const msg = el('div', { class: 'at-verdict-ex pa-msg', 'aria-live': 'polite' });
  function dessiner() {
    const enfants = [el('div', { class: 'titre-appli' }, `📓 Mon carnet de labo — ${nommer(m())}`)];
    pa.series.forEach((s, n) => enfants.push(dessinerSerie(s, n)));
    carnet.replaceChildren(...enfants);
  }
  function dessinerSerie(s, n) {
    const derniere = n === pa.series.length - 1;
    const boite = el('section', { class: `pa-serie${derniere ? ' courante' : ''}`, 'data-serie': n });
    boite.append(el('h3', { class: 'pa-titre-serie' }, `Série ${n + 1}`));
    const lancee = !!s.reponses;
    // avant : mes notes (libres)
    if (!lancee) {
      const champ = el('textarea', { class: 'pa-notes', maxlength: NOTE_MAX, rows: 4, 'aria-label': `série ${n + 1} : mon idée et mes prédictions`, placeholder: 'Avant de lancer : écris ton idée, et ce que tu crois que la machine va répondre à chaque test.' });
      champ.value = s.notes;
      champ.addEventListener('input', () => { s.notes = champ.value; sauver(); });
      boite.append(el('div', { class: 'etiquette' }, '✏ Avant de lancer (mon idée, mes prédictions) :'), champ);
    } else boite.append(el('div', { class: 'pa-texte' }, el('b', {}, '✏ Avant : '), s.notes ? s.notes : el('i', {}, '(rien d\'écrit)')));
    // les tests
    if (!lancee) {
      const zoneE = el('div', { class: 'mt-entree' });
      boite.append(el('div', { class: 'etiquette' }, `Un test (${MONDES[m().monde].explication}) :`), zoneE,
        el('div', { class: 'rangee' }, el('button', { class: 'principal pa-ajouter', disabled: s.essais.length >= PLAN.max, onclick: () => pa.ajouter() }, '➕ Ajouter ce test à la série')), msg);
      saisie = monterEntree(zoneE, m().monde, Array.isArray(m().exemple) ? m().exemple : [], () => pa.ajouter());
      boite.append(el('ol', { class: 'pa-essais' }, ...s.essais.map((t, i) => el('li', { 'data-essai': i }, el('span', { html: html(t) }),
        el('button', { class: 'petit pa-enlever', 'aria-label': `enlever le test n° ${i + 1}`, onclick: () => pa.enlever(i) }, '🗑')))),
      el('div', { class: 'rangee' }, el('button', { class: 'vert pa-lancer', disabled: !s.essais.length, onclick: () => pa.lancer() }, `🚀 Lancer la série (${pluriel(s.essais.length, 'test')})`)));
      return boite;
    }
    // après : SEULEMENT les réponses
    boite.append(el('ol', { class: 'pa-reponses' }, ...s.essais.map((t, i) => el('li', { 'data-essai': i, html: `${html(t)} → ${ouiNon(s.reponses[i])}` }))));
    if (!s.conclue) {
      const champ = el('textarea', { class: 'pa-conclusion', maxlength: NOTE_MAX, rows: 3, 'aria-label': `série ${n + 1} : ma conclusion`, placeholder: 'Qu\'est-ce que ces réponses t\'apprennent ? Ton idée tient-elle ? Faut-il la changer ?' });
      champ.value = s.conclusion;
      champ.addEventListener('input', () => { s.conclusion = champ.value; sauver(); });
      boite.append(el('div', { class: 'etiquette' }, '✏ Ma conclusion :'), champ,
        el('div', { class: 'rangee' }, el('button', { class: 'vert pa-conclure', onclick: () => pa.conclure() }, '✔ J\'ai écrit ma conclusion')), msg);
      return boite;
    }
    boite.append(el('div', { class: 'pa-texte' }, el('b', {}, '✏ Ma conclusion : '), s.conclusion));
    if (s.relecture) boite.append(dessinerRelecture(s));
    if (derniere) {
      boite.append(el('div', { class: 'rangee pa-suite' },
        el('button', { class: 'principal pa-nouvelle', onclick: () => pa.nouvelleSerie() }, '🧪 Une nouvelle série'),
        m().idees.length ? el('button', { class: 'petit pa-relire', onclick: () => ouvrirRelecture(boite, s) }, '🔍 Relecture (facultatif)') : '',
        el('button', { class: 'petit pa-voir-regle', onclick: () => pa.voirRegle() }, '🏳 Voir la règle de la machine')));
      if (pa.regleVue) boite.append(el('div', { class: 'encadre attention pa-regle', html: `🏳 La règle de la machine : <b>« ${echapper(m().texte)} »</b>.` }));
    }
    return boite;
  }

  // ---------- la relecture : seulement après la conclusion ----------
  function ouvrirRelecture(boite, s) {
    const R = m().regles;
    const choix = el('div', { class: 'pa-choix-relecture' }, el('p', {}, 'Relecture : quelle idée avais-tu ? Choisis-la, et regarde ce que l\'analyse du plan d\'expérience t\'aurait dit de cette série.'),
      el('div', { class: 'pl-idees' }, ...m().idees.map((id) => el('button', { class: 'mt-idee pa-idee', 'data-idee': id, onclick: () => pa.relire(id, s) }, R[id].texte))));
    boite.querySelector('.pa-suite').after(choix);
  }
  pa.relire = (id, s = courante()) => {
    if (!s || !s.conclue) return null;
    const a = analyserPlan(m(), id, s.essais.map((t) => ({ t })), pa.univers);
    s.relecture = { id, texte: m().regles[id].texte, a: {
      concluant: a.concluant, rivales: a.inventaire ? a.rivalesSimples.map((x) => x.texte) : a.rivales.map((r) => m().regles[r].texte),
      nbRivales: a.inventaire ? a.nbRivalesSimples : a.rivales.length, compliquees: a.inventaire ? a.rivalesCompliquees.n : null,
      lignes: a.lignes.map((l) => ({ pari: l.pari, inutile: l.inutile })) } };
    sauver(); dessiner();
    return s.relecture;
  };
  function dessinerRelecture(s) {
    const r = s.relecture;
    const a = r.a;
    const inutiles = a.lignes.map((l, i) => (l.inutile ? i + 1 : 0)).filter(Boolean);
    const nonPredits = a.lignes.filter((l) => l.pari === false).length;
    return el('div', { class: 'encadre pa-relecture', html: `🔍 <b>Relecture</b> avec l'idée « ${echapper(r.texte)} » :<ul>`
      + `<li>Ton idée aurait prédit : ${a.lignes.map((l, i) => `n° ${i + 1} ${l.pari ? 'OUI' : 'NON'}`).join(', ')}. Compare avec les réponses de la machine au-dessus.</li>`
      + `<li>${nonPredits ? `🎯 ${pluriel(nonPredits, 'test')} où ton idée disait NON.` : '🎯 Aucun test où ton idée disait NON : la série ne pouvait pas vraiment la piéger.'}</li>`
      + (inutiles.length ? `<li>💤 ${inutiles.length > 1 ? 'Les tests' : 'Le test'} n° ${inutiles.join(', ')} ne ${inutiles.length > 1 ? 'servaient' : 'servait'} pas : toutes les idées y disaient la même chose.</li>` : '')
      + `<li>${a.concluant ? '✅ La série départageait ton idée de toutes les règles aussi simples.' : `🔍 La série ne séparait pas ton idée de ${autres(a.nbRivales, 'règle')} aussi simple${a.nbRivales > 1 ? 's' : ''}${a.rivales.length ? `, par exemple « ${a.rivales.map(echapper).join(' », « ')} »` : ''}.`}</li>`
      + (a.compliquees ? `<li>🧩 Et ${pluriel(a.compliquees, 'règle')} plus compliquée${a.compliquees > 1 ? 's' : ''} collai${a.compliquees > 1 ? 'ent' : 't'} aussi (c'est toujours le cas).</li>` : '')
      + '</ul>' });
  }

  // ---------- les gestes ----------
  const dire = (t, ton = 'erreur') => { msg.className = `at-verdict-ex ${ton} pa-msg`; msg.innerHTML = t; return null; };
  pa.ajouter = (t = saisie && saisie.lire()) => {
    const s = courante();
    if (!s || s.reponses) return null;
    if (s.essais.length >= PLAN.max) return dire(`Une série a ${PLAN.max} tests au plus : lance-la, puis fais-en une autre.`);
    if (!valable(m(), t)) return dire('Ce test n\'est pas valable : regarde ce qui est demandé au-dessus des cases.');
    if (m().monde === 'mots') t = t.trim().toLowerCase();
    if (s.essais.some((x) => memeEssai(x, t))) return dire('Ce test est déjà dans la série.');
    s.essais.push(t);
    msg.textContent = ''; msg.className = 'at-verdict-ex pa-msg';
    sauver(); dessiner();
    return t;
  };
  pa.enlever = (i) => { const s = courante(); if (s && !s.reponses) { s.essais.splice(i, 1); sauver(); dessiner(); } };
  pa.noter = (texte) => { const s = courante(); if (s && !s.reponses) { s.notes = String(texte).slice(0, NOTE_MAX); sauver(); dessiner(); } };
  pa.lancer = () => {
    const s = courante();
    if (!s || s.reponses || !s.essais.length) return null;
    s.reponses = s.essais.map((t) => repondre(m(), t));
    sauver(); dessiner();
    livre.signaler('paillasse-lance', { serie: s });
    return s.reponses;
  };
  pa.conclure = (texte) => {
    const s = courante();
    if (!s || !s.reponses || s.conclue) return null;
    if (texte !== undefined) s.conclusion = String(texte).slice(0, NOTE_MAX);
    if (!s.conclusion.trim()) return dire('Écris d\'abord ta conclusion : qu\'est-ce que ces réponses t\'apprennent ?', 'attention');
    s.conclue = true;
    sauver(); dessiner();
    livre.signaler('paillasse-conclue', { serie: s, n: pa.series.length });
    return s;
  };
  pa.nouvelleSerie = () => { const s = courante(); if (s && !s.conclue) return null; pa.series.push(serieVide()); sauver(); dessiner(); return courante(); };
  pa.voirRegle = () => { const s = courante(); if (!s || !s.conclue) return null; pa.regleVue = true; sauver(); dessiner(); return m().texte; };

  /** Charge une machine ; e = une séance gardée */
  pa.charger = (machine, e = null) => {
    if (m() && machine.id !== m().id && pa.series.some((s) => s.reponses)) {
      const x = memoire();
      x.anciennes = [{ id: m().id, nom: nommer(m()), series: pa.series }, ...(x.anciennes || [])].slice(0, ANCIENNES_MAX);
      livre.garder('paillasse', x);
    }
    pa.machine = machine;
    pa.series = e && e.series && e.series.length ? e.series : [serieVide()];
    pa.regleVue = !!(e && e.regleVue);
    titre.textContent = `🥼 ${nommer(machine)}`;
    exemple.innerHTML = `Exemple donné au départ : ${html(machine.exemple)} → ${ouiNon(true)}`;
    if ((machine.monde || machine.genre) === 'nombres' && !pa.univers) chargerUnivers().then((U) => { pa.univers = U; }).catch(() => {});
    sauver(); dessiner();
    return machine;
  };
  /** Oublie la machine en cours (après un « Montre-moi ») : le prochain passage dans le mode reprend la mémoire */
  pa.oublier = () => { pa.machine = null; pa.series = []; pa.regleVue = false; saisie = null; };
  pa.reprendre = () => {
    const e = memoire().encours;
    const x = e && machineParId(e.id);
    return x ? pa.charger(x, e) : null;
  };
  return pa;
}
