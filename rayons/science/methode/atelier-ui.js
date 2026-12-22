// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli de « L'atelier des machines mystères » : neuf façons de jouer autour du même panneau de jeu.
//   🎲 au hasard · 🗺 parcours · ⏱ défi en peu d'essais · 📅 machine du jour · 🛠 fabrique · 👥 à deux
//   🔬 scientifique (labo-ui.js : sans liste ni indice, le modèle en blocs mis à l'épreuve par de nouvelles questions)
//   🧪 plan d'expérience (plan-ui.js : l'idée, puis tous les tests et leurs prédictions, jugés AVANT de lancer)
//   🥼 labo (paillasse-ui.js : le même chemin SANS AUCUNE AIDE, un carnet libre, seulement les réponses)
// Mémoire du livre (livre.garder) : etoiles (bibliothèque), jour (machines du jour), records (défi), machines (fabriquées),
// labo et laboRecords (mode scientifique), plans (plans d'expérience : en cours + histoire), paillasse (🥼 labo : séries et carnet).
import { el, echapper } from '../../../commun/outils.js';
import { monterPanneau, monterEntree, ecrire, ouiNon } from './machine-ui.js';
import { monterBriques, partOui, regleDeDepart } from './briques-ui.js';
import { MONDES, ORDRE_MONDES, NIVEAUX_ATELIER, texteRegle, compiler, coder, decoder, aidesRegle } from './briques.js';
import { BIBLIOTHEQUE, machineDeBibliotheque, machineInventee, machineDuJour, versMachine, parMonde, entree, scoreDefi, planDuJour } from './atelier-regles.js';
import { bilan } from './machines.js';
import { monterLabo } from './labo-ui.js';
import { monterPlan } from './plan-ui.js';
import { monterPaillasse } from './paillasse-ui.js';
import { machineParId, machineWason } from './labo.js';

export const MODES = [
  { id: 'hasard', icone: '🎲', nom: 'Au hasard' },
  { id: 'parcours', icone: '🗺', nom: 'Parcours' },
  { id: 'defi', icone: '⏱', nom: 'Défi' },
  { id: 'jour', icone: '📅', nom: 'Du jour' },
  { id: 'fabrique', icone: '🛠', nom: 'Fabrique' },
  { id: 'deux', icone: '👥', nom: 'À deux' },
  { id: 'science', icone: '🔬', nom: 'Scientifique' },
  { id: 'plan', icone: '🧪', nom: 'Plan d\'expérience' },
  { id: 'paillasse', icone: '🥼', nom: 'Labo' },
];
/** Les trois modes « comme un chercheur », du plus aidé au moins aidé (Clément, 19/12) */
export const PROGRESSION = ['science', 'plan', 'paillasse'];
const NIV = (n) => NIVEAUX_ATELIER[n - 1];
const etiquetteNiveau = (n) => `${NIV(n).icone} ${NIV(n).nom}`;
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const etoiles = (m) => (m && m.trouve ? (m.prouvee ? '⭐⭐' : '⭐') : '');
const numeroDans = (e) => parMonde(e.m).indexOf(e) + 1;
const nomBibliotheque = (e) => `${MONDES[e.m].icone} ${MONDES[e.m].nom} n° ${numeroDans(e)}`;
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export function monterAtelier(zone, livre) {
  const app = { mode: null, monde: 'nombres', niveau: 1, machine: null, source: null, debut: 0, propositions: {} };
  const racine = el('div', { class: 'mt-app at-app' });
  zone.append(racine);

  // ---------- les onglets des modes ----------
  const onglets = el('nav', { class: 'at-onglets', 'aria-label': 'Façons de jouer' });
  const zoneMode = el('div', { class: 'at-mode' });
  const zonePanneau = el('div', { class: 'at-panneau' });
  const zoneApres = el('div', { class: 'at-apres' });
  const zoneLabo = el('div', { class: 'at-labo cache' });
  const zonePlan = el('div', { class: 'at-plan cache' });
  const zonePaillasse = el('div', { class: 'at-paillasse cache' });
  racine.append(onglets, zoneMode, zonePanneau, zoneLabo, zonePlan, zonePaillasse, zoneApres);
  const dessinerOnglets = () => onglets.replaceChildren(...MODES.map((m) => el('button', {
    class: `petit${app.mode === m.id ? ' actif' : ''}`, 'data-mode': m.id, onclick: () => app.choisirMode(m.id),
  }, `${m.icone} ${m.nom}`)));

  // ---------- le panneau de jeu ----------
  const versLabo = el('div', { class: 'rangee lb-bascule' }, el('button', { class: 'petit lb-vers-labo', onclick: () => app.versScientifique() }, '🔬 Cette machine en mode scientifique (sans liste ni indice)'));
  const panneau = monterPanneau(zonePanneau, livre, {
    avant: [versLabo],
    abandon: true,
    briques: (p, zoneChoix, verifier) => {
      // la dernière règle construite pour cette machine revient (on corrige au lieu de tout refaire)
      const ed = monterBriques(zoneChoix, p.niv.monde, { titre: 'Construis la règle que tu proposes : pose des blocs dans la machine 🤖', dire: (t) => livre.dire(t),
        regle: app.propositions[p.niv.id] || null, quandChange: (r) => { app.propositions[p.niv.id] = r; } });
      zoneChoix.append(el('div', { class: 'rangee' }, el('button', { class: 'principal at-verifier', onclick: () => {
        if (!ed.valide()) { livre.dire('La machine 🤖 est vide : pose au moins une condition dedans (touche un bloc de la réserve).', 'attention'); return; }
        verifier({ f: ed.f(), texte: ed.texte() });
      } }, '🔎 Comparer avec la machine, sur tous les cas')));
      app.editeurNommer = ed;
      ed.pret.then(() => { if (ed.element.isConnected) ed.element.scrollIntoView({ block: 'nearest' }); });
    },
    quandTrouve: (niv, r, b) => app.trouve(niv, r, b),
    quandAbandon: (niv, b) => app.abandon(niv, b),
    quandTest: () => app.majChrono(),
  });
  app.panneau = panneau;
  panneau.voirIdees = true; // dans l'atelier, la liste des idées est ouverte d'office (on peut la cacher)

  // ---------- mémoire ----------
  const lire = (cle, d) => livre.lire(cle, d);
  const garder = (cle, v) => livre.garder(cle, v);
  const majMemoire = (cle, id, f) => { const m = { ...lire(cle, {}) }; m[id] = f(m[id]); garder(cle, m); return m; };

  /** Joue une machine dans le panneau */
  app.jouer = (machine, { source = app.mode, sousTitre = '', voirIdees } = {}) => {
    app.machine = machine; app.source = source; app.debut = Date.now();
    machine.sousTitre = sousTitre;
    zonePanneau.classList.remove('cache');
    panneau.charger(machine, { voirIdees: voirIdees === undefined ? panneau.voirIdees : voirIdees });
    app.majChrono();
    livre.signaler('machine', { machine, source });
    return machine;
  };
  app.chargerBibliotheque = (id, o = {}) => {
    const e = entree(id);
    const m = machineDeBibliotheque(e);
    app.monde = e.m; app.niveau = e.niv; // les boutons « monde » et « niveau » suivent la machine jouée
    m.nom = nomBibliotheque(e);
    return app.jouer(m, { sousTitre: `${etiquetteNiveau(e.niv)}${e.vicieuse ? ' · vicieuse mais juste 😈' : ''}`, ...o });
  };

  // ---------- après une machine trouvée / abandonnée ----------
  app.trouve = (niv, r, b) => {
    const resume = { trouve: true, prouvee: r.prouvee, tests: b.n, chercheNon: b.chercheNon };
    if (entree(niv.id)) {
      majMemoire('etoiles', niv.id, (a) => ({ ...resume, prouvee: r.prouvee || !!(a && a.prouvee), tests: a && a.trouve ? Math.min(a.tests, b.n) : b.n }));
      livre.reussir(`etoile-${niv.id}`);
    }
    if (niv.id.startsWith('jour-')) majMemoire('jour', niv.id.slice(5), (a) => ({ ...resume, prouvee: r.prouvee || !!(a && a.prouvee) }));
    if (app.source === 'defi') app.finDefi(niv, r, b);
    if (app.source === 'deux') app.revele(niv, b, true);
    if (app.mode === 'parcours') app.dessinerMode();
    if (app.mode === 'hasard' || app.mode === 'jour') app.dessinerMode();
    livre.signaler('trouve', { niv, r, bilan: b, source: app.source });
  };
  app.abandon = (niv, b) => {
    if (entree(niv.id)) majMemoire('etoiles', niv.id, (a) => ({ ...(a || {}), abandon: true }));
    if (app.source === 'defi') app.finDefi(niv, { ok: false }, b, true);
    if (app.source === 'deux') app.revele(niv, b, false);
    if (app.mode === 'parcours') app.dessinerMode();
  };

  // =====================================================================
  // Les modes
  // =====================================================================
  const choixMonde = (quand) => el('div', { class: 'rangee at-mondes' }, el('span', { class: 'etiquette' }, 'Monde :'),
    ...ORDRE_MONDES.map((m) => el('button', { class: `petit${app.monde === m ? ' actif' : ''}`, 'data-monde': m, onclick: () => { app.monde = m; quand(); } }, `${MONDES[m].icone} ${MONDES[m].nom}`)));
  const choixNiveau = (quand) => el('div', { class: 'rangee at-niveaux' }, el('span', { class: 'etiquette' }, 'Niveau :'),
    ...NIVEAUX_ATELIER.map((n) => el('button', { class: `petit${app.niveau === n.n ? ' actif' : ''}`, 'data-niveau': n.n, onclick: () => { app.niveau = n.n; quand(); } }, `${n.icone} ${n.nom}`)));

  const MODE = {};

  // ----- 🎲 au hasard -----
  MODE.hasard = {
    dessiner() {
      const choix = BIBLIOTHEQUE.filter((e) => e.m === app.monde && e.niv === app.niveau);
      const ets = lire('etoiles', {});
      const faites = choix.filter((e) => ets[e.id] && ets[e.id].trouve).length;
      zoneMode.replaceChildren(el('div', { class: 'carte-appli' },
        el('div', { class: 'titre-appli' }, '🎲 Une machine au hasard'),
        choixMonde(() => app.dessinerMode()), choixNiveau(() => app.dessinerMode()),
        el('div', { class: 'rangee' },
          el('button', { class: 'principal at-hasard-biblio', onclick: () => app.hasardBibliotheque() }, `🎲 Une machine de la bibliothèque (${faites}/${choix.length} trouvées)`),
          el('button', { class: 'at-hasard-gen', onclick: () => app.hasardInventee() }, '∞ Une machine inventée par l\'ordinateur'))));
    },
    entrer() { if (!app.machine || app.source !== 'hasard') app.hasardBibliotheque(); },
  };
  app.hasardBibliotheque = () => {
    const choix = BIBLIOTHEQUE.filter((e) => e.m === app.monde && e.niv === app.niveau);
    const ets = lire('etoiles', {});
    const pasFaites = choix.filter((e) => !(ets[e.id] && ets[e.id].trouve) && (!app.machine || e.id !== app.machine.id));
    const parmi = pasFaites.length ? pasFaites : choix.filter((e) => !app.machine || e.id !== app.machine.id);
    const e = parmi[Math.floor(Math.random() * parmi.length)] || choix[0];
    app.chargerBibliotheque(e.id, { source: 'hasard' });
  };
  app.hasardInventee = (graine = 1 + Math.floor(Math.random() * 1e9)) => {
    const m = machineInventee(app.monde, app.niveau, graine);
    m.nom = `${MONDES[app.monde].icone} Machine inventée`;
    return app.jouer(m, { source: 'hasard', sousTitre: `${etiquetteNiveau(app.niveau)} · inventée par l'ordinateur (n° ${graine})` });
  };

  // ----- 🗺 parcours -----
  MODE.parcours = {
    dessiner() {
      const ets = lire('etoiles', {});
      const liste = parMonde(app.monde);
      const ouverte = (i) => i === 0 || !!(ets[liste[i - 1].id] && (ets[liste[i - 1].id].trouve || ets[liste[i - 1].id].abandon));
      const total = liste.filter((e) => ets[e.id] && ets[e.id].trouve).length;
      zoneMode.replaceChildren(el('div', { class: 'carte-appli' },
        el('div', { class: 'titre-appli' }, `🗺 Le parcours — ${total} machine${total > 1 ? 's' : ''} trouvée${total > 1 ? 's' : ''} sur ${liste.length}`),
        choixMonde(() => app.dessinerMode()),
        el('div', { class: 'at-cases' }, ...liste.map((e, i) => el('button', {
          class: `at-case${app.machine && app.machine.id === e.id ? ' actif' : ''}${ets[e.id] && ets[e.id].trouve ? ' faite' : ''}`,
          'data-id': e.id, disabled: !ouverte(i), title: ouverte(i) ? nomBibliotheque(e) : 'Trouve (ou abandonne) la machine d\'avant pour ouvrir celle-ci',
          onclick: () => app.chargerBibliotheque(e.id, { source: 'parcours' }),
        }, el('b', {}, String(i + 1)), el('span', {}, NIV(e.niv).icone), el('small', {}, ouverte(i) ? (etoiles(ets[e.id]) || (ets[e.id] && ets[e.id].abandon ? '🏳' : '·')) : '🔒'))))));
    },
    entrer() {
      if (app.machine && app.source === 'parcours') return;
      const ets = lire('etoiles', {});
      const e = parMonde(app.monde).find((x) => !(ets[x.id] && (ets[x.id].trouve || ets[x.id].abandon))) || parMonde(app.monde)[0];
      app.chargerBibliotheque(e.id, { source: 'parcours' });
    },
  };

  // ----- ⏱ défi en peu d'essais -----
  const chrono = el('span', { class: 'at-chrono' });
  let minuteur = null;
  app.majChrono = () => {
    if (app.source !== 'defi' || !app.machine) return;
    const s = Math.round((Date.now() - app.debut) / 1000);
    const b = bilan(panneau.tests);
    chrono.textContent = `⏱ ${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s · ${pluriel(b.n, 'test')} · 🎯 ${b.chercheNon} · score si tu prouves maintenant : ${scoreDefi({ tests: b.n, chercheNon: b.chercheNon, prouvee: true })}`;
  };
  MODE.defi = {
    dessiner() {
      const recs = lire('records', {});
      const cle = `${app.monde}-${app.niveau}`;
      const rec = recs[cle];
      zoneMode.replaceChildren(el('div', { class: 'carte-appli' },
        el('div', { class: 'titre-appli' }, '⏱ Défi : trouver en peu d\'essais'),
        el('p', { class: 'at-regle-score' }, 'Score : 100 points au départ, −8 par test, +5 par test où tu pariais NON 🎯, +30 si tu prouves la règle (⭐⭐). Le chrono est là pour le plaisir : il ne compte pas.'),
        choixMonde(() => app.dessinerMode()), choixNiveau(() => app.dessinerMode()),
        el('div', { class: 'rangee' }, el('button', { class: 'principal at-defi-go', onclick: () => app.lancerDefi() }, '⏱ Nouveau défi'), chrono),
        el('div', { class: 'at-record' }, rec ? `🏆 Ton record en ${MONDES[app.monde].nom} ${etiquetteNiveau(app.niveau)} : ${rec.score} points (${pluriel(rec.tests, 'test')}, ${rec.chercheNon} 🎯).` : `Pas encore de record en ${MONDES[app.monde].nom} ${etiquetteNiveau(app.niveau)}.`)));
      app.majChrono();
    },
    entrer() { if (!app.machine || app.source !== 'defi') app.lancerDefi(); minuteur = setInterval(app.majChrono, 1000); },
    sortir() { clearInterval(minuteur); },
  };
  app.lancerDefi = (graine = 1 + Math.floor(Math.random() * 1e9)) => {
    const m = machineInventee(app.monde, app.niveau, graine);
    m.nom = `⏱ Défi ${MONDES[app.monde].icone}`;
    app.jouer(m, { source: 'defi', sousTitre: `${etiquetteNiveau(app.niveau)} · machine inventée n° ${graine}` });
    app.dessinerMode();
  };
  app.finDefi = (niv, r, b, abandon = false) => {
    const score = abandon ? 0 : scoreDefi({ tests: b.n, chercheNon: b.chercheNon, prouvee: r.prouvee });
    const s = Math.round((Date.now() - app.debut) / 1000);
    const cle = `${niv.monde}-${niv.niveau}`;
    const avant = lire('records', {})[cle];
    const record = !abandon && (!avant || score > avant.score);
    if (record) majMemoire('records', cle, () => ({ score, tests: b.n, chercheNon: b.chercheNon, secondes: s, date: aujourdhui() }));
    app.resultatDefi = { score, record, secondes: s };
    livre.signaler('defi', app.resultatDefi);
    livre.dire(abandon ? 'Défi abandonné : 0 point cette fois. Regarde la règle et tes tests, puis relance un défi !'
      : `⏱ Score : <b>${score}</b> points (${pluriel(b.n, 'test')}, ${b.chercheNon} 🎯${r.prouvee ? ', règle prouvée ⭐⭐' : ''}, en ${Math.floor(s / 60)} min ${s % 60} s).${record ? ' 🏆 Nouveau record pour ce monde et ce niveau !' : ''}`, abandon ? 'attention' : 'bon');
    if (record) livre.reussir('record');
    app.dessinerMode();
  };

  // ----- 📅 la machine du jour -----
  MODE.jour = {
    dessiner() {
      const d = aujourdhui(); const p = planDuJour(d);
      const fait = lire('jour', {})[d];
      const jours = Object.values(lire('jour', {})).filter((x) => x.trouve).length;
      zoneMode.replaceChildren(el('div', { class: 'carte-appli' },
        el('div', { class: 'titre-appli' }, `📅 La machine du ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}`),
        el('p', {}, `Aujourd'hui : ${MONDES[p.monde].icone} ${MONDES[p.monde].nom}, ${etiquetteNiveau(p.niveau)}. Tout le monde a la même machine aujourd'hui : demande à papa de la chercher aussi, et comparez vos nombres de tests ! Demain, une autre.`),
        el('div', { class: 'at-record' }, fait && fait.trouve ? `${etoiles(fait)} Trouvée aujourd'hui en ${pluriel(fait.tests, 'test')}.` : 'Pas encore trouvée aujourd\'hui.', ` (${pluriel(jours, 'machine du jour')} trouvée${jours > 1 ? 's' : ''} en tout)`)));
    },
    entrer() { if (!app.machine || app.source !== 'jour') app.chargerJour(); },
  };
  app.chargerJour = (d = aujourdhui()) => {
    const m = machineDuJour(d);
    m.nom = '📅 Machine du jour';
    return app.jouer(m, { source: 'jour', sousTitre: `${MONDES[m.monde].nom} · ${etiquetteNiveau(m.niveau)}` });
  };

  // ----- 🛠 la fabrique -----
  const fab = { monde: 'nombres', regle: null, exemple: null, nom: '', editeur: null, saisie: null, index: -1 };
  MODE.fabrique = {
    dessiner() {
      zonePanneau.classList.add('cache');
      const carte = el('div', { class: 'carte-appli at-fabrique' }, el('div', { class: 'titre-appli' }, '🛠 Fabrique ta machine'));
      carte.append(el('div', { class: 'rangee at-mondes' }, el('span', { class: 'etiquette' }, '1. Monde :'),
        ...ORDRE_MONDES.map((m) => el('button', { class: `petit${fab.monde === m ? ' actif' : ''}`, 'data-monde': m, onclick: () => { fab.monde = m; fab.regle = null; fab.exemple = null; fab.index = -1; app.dessinerMode(); } }, `${MONDES[m].icone} ${MONDES[m].nom}`))));
      const zoneBriques = el('div', { class: 'at-etape' }, el('div', { class: 'etiquette' }, '2. La règle secrète : pose des blocs dans la machine 🤖'));
      carte.append(zoneBriques);
      const qualite = el('div', { class: 'at-qualite', 'aria-live': 'polite' });
      fab.editeur = monterBriques(zoneBriques, fab.monde, { regle: fab.regle, titre: '', dire: (t) => livre.dire(t), quandChange: (r) => { fab.regle = r; jugerExemple(); juger(); } });
      fab.regle = fab.editeur.regle();
      zoneBriques.append(qualite);
      // l'exemple
      const zoneEx = el('div', { class: 'mt-entree' });
      const verdictEx = el('div', { class: 'at-verdict-ex', 'aria-live': 'polite' });
      const defaut = fab.exemple || MONDES[fab.monde].auHasard(Math.random);
      fab.saisie = monterEntree(zoneEx, fab.monde, Array.isArray(defaut) ? defaut : [], () => jugerExemple());
      fab.saisie.poser(defaut);
      carte.append(el('div', { class: 'at-etape' }, el('div', { class: 'etiquette' }, '3. L\'exemple de départ (il doit dire OUI) :'), zoneEx,
        el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => jugerExemple() }, '✔ Vérifier mon exemple'), el('button', { class: 'petit at-exemple-hasard', onclick: () => exempleAuHasard() }, '🎲 Trouve-moi un exemple qui dit OUI')), verdictEx));
      const champNom = el('input', { type: 'text', maxlength: 30, value: fab.nom, placeholder: 'ex. : la machine piège', class: 'at-nom', 'aria-label': 'nom de la machine' });
      champNom.addEventListener('input', () => { fab.nom = champNom.value; });
      carte.append(el('div', { class: 'at-etape' }, el('div', { class: 'etiquette' }, '4. Un nom (si tu veux) :'), champNom));
      const zonePartage = el('div', { class: 'at-partage' });
      carte.append(el('div', { class: 'rangee at-etape' },
        el('button', { class: 'vert at-garder', onclick: () => app.garderMachine() }, '💾 Garder cette machine'),
        el('button', { class: 'principal at-faire-deviner', onclick: () => app.faireDeviner() }, '👥 Faire deviner (passer la tablette)'),
        el('button', { class: 'at-partager', onclick: () => app.partager(zonePartage) }, '🔗 Code à partager')), zonePartage);
      zoneMode.replaceChildren(carte, app.listeMachines());

      function exempleAuHasard() {
        const f = compiler(fab.regle);
        for (let k = 0; k < 5000; k++) { const t = MONDES[fab.monde].auHasard(Math.random); if (f(t)) { fab.saisie.poser(t); jugerExemple(); return; } }
        verdictEx.innerHTML = '😕 Je n\'ai pas trouvé d\'exemple qui dit OUI : ta machine dit peut-être toujours NON !';
      }
      function jugerExemple() {
        const t = fab.saisie.lire();
        const m = MONDES[fab.monde];
        if (!m.valable(t)) { fab.exemple = null; verdictEx.className = 'at-verdict-ex erreur'; verdictEx.textContent = 'Cet exemple n\'est pas un essai valable.'; return false; }
        const oui = compiler(fab.regle)(t);
        fab.exemple = oui ? (fab.monde === 'mots' ? t.trim().toLowerCase() : t) : null;
        verdictEx.className = `at-verdict-ex ${oui ? 'bon' : 'erreur'}`;
        verdictEx.innerHTML = oui ? `${ecrire({ monde: fab.monde }, t)} → ${ouiNon(true)} : bon exemple de départ.` : `${ecrire({ monde: fab.monde }, t)} → ${ouiNon(false)} avec ta règle : il faut un exemple qui dit OUI.`;
        return oui;
      }
      function juger() {
        const p = partOui(fab.regle);
        const pc = Math.round(p * 100);
        qualite.className = `at-qualite ${p === 0 || p === 1 ? 'erreur' : p < 0.03 || p > 0.97 ? 'attention' : 'bon'}`;
        qualite.textContent = p === 0 ? '😕 Ta machine dirait toujours NON : impossible à trouver, et même sans exemple !'
          : p === 1 ? '😕 Ta machine dirait toujours OUI : pas de mystère du tout.'
            : p < 0.03 ? `🤏 Ta machine dit OUI très rarement (environ ${pc < 1 ? 'moins de 1' : pc} essai${pc > 1 ? 's' : ''} sur 100 au hasard) : très dur à trouver !`
              : p > 0.97 ? `😮 Ta machine dit presque toujours OUI (environ ${pc} essais sur 100 au hasard) : il faudra chercher le NON !`
                : `👍 Ta machine dit OUI à environ ${pc} essais sur 100 tirés au hasard.`;
      }
      jugerExemple(); juger();
    },
    entrer() {},
  };
  /** La machine en cours de fabrication, prête à être jouée */
  const machineFabriquee = (m = { regle: fab.regle, exemple: fab.exemple, nom: fab.nom }) => {
    const machine = versMachine({ id: `fab-${coder(m)}`, m: m.regle.m, regle: m.regle, exemple: m.exemple, idees: [], nom: m.nom });
    machine.nom = m.nom ? `👥 ${m.nom}` : '👥 Machine fabriquée';
    machine.code = coder(m);
    return machine;
  };
  const exempleOk = () => {
    if (!fab.editeur || !fab.editeur.valide()) { livre.dire('La machine 🤖 est vide : pose au moins une condition dedans (étape 2).', 'attention'); return false; }
    if (!fab.exemple) { livre.dire('Il manque un exemple de départ qui dit OUI (étape 3).', 'attention'); return false; }
    const p = partOui(fab.regle);
    if (p === 1) { livre.dire('Ta machine dirait OUI à tout : change la règle pour qu\'elle dise parfois NON.', 'attention'); return false; }
    return true;
  };
  app.garderMachine = () => {
    if (!exempleOk()) return null;
    const liste = [...lire('machines', [])];
    const m = { regle: fab.regle, exemple: fab.exemple, nom: fab.nom.trim(), quand: aujourdhui() };
    if (fab.index >= 0 && fab.index < liste.length) liste[fab.index] = m; else { liste.push(m); fab.index = liste.length - 1; }
    garder('machines', liste);
    livre.dire(`💾 Machine gardée (${liste.length} dans ta collection). Tu peux la faire deviner ou partager son code.`, 'bon');
    livre.reussir('fabrique');
    app.dessinerMode();
    return m;
  };
  app.lienPartage = (code) => `${location.origin}${location.pathname}?l=science/atelier-machines#m=${code}`;
  app.partager = (zoneP) => {
    if (!exempleOk()) return null;
    const code = coder({ regle: fab.regle, exemple: fab.exemple, nom: fab.nom.trim() });
    const lien = app.lienPartage(code);
    const champ = el('input', { type: 'text', readonly: true, value: lien, class: 'at-lien', 'aria-label': 'lien à partager' });
    zoneP.replaceChildren(el('div', { class: 'etiquette' }, 'Envoie ce lien (ou le code) : il ouvre ta machine, règle cachée, sur un autre appareil.'), champ,
      el('div', { class: 'rangee' }, el('button', { class: 'petit', onclick: () => { champ.select(); try { navigator.clipboard.writeText(lien); livre.dire('Lien copié !', 'bon'); } catch (e) { /* on laisse le champ sélectionné */ } } }, '📋 Copier le lien'),
        el('span', { class: 'at-code' }, 'Code : ', el('b', {}, code))));
    return code;
  };
  app.faireDeviner = (m) => {
    if (!m && !exempleOk()) return null;
    const machine = machineFabriquee(m);
    app.choisirMode('deux', { machine });
    return machine;
  };
  app.listeMachines = () => {
    const liste = lire('machines', []);
    const carte = el('div', { class: 'carte-appli at-collection' }, el('div', { class: 'titre-appli' }, `📦 Mes machines (${liste.length})`));
    if (!liste.length) carte.append(el('p', {}, 'Aucune machine gardée pour l\'instant.'));
    carte.append(el('ul', { class: 'at-liste-machines' }, ...liste.map((m, i) => el('li', {},
      el('span', {}, `${MONDES[m.regle.m].icone} ${m.nom || `Machine ${i + 1}`}`, ' ', el('small', {}, `(exemple : `, el('span', { html: ecrire({ monde: m.regle.m }, m.exemple) }), ')')),
      el('span', { class: 'rangee' },
        el('button', { class: 'petit', onclick: () => app.faireDeviner(m) }, '👥 Faire deviner'),
        el('button', { class: 'petit', onclick: () => { Object.assign(fab, { monde: m.regle.m, regle: m.regle, exemple: m.exemple, nom: m.nom, index: i }); app.choisirMode('fabrique', { garder: true }); } }, '✏ Modifier'),
        el('button', { class: 'petit', onclick: () => { const l = [...lire('machines', [])]; l.splice(i, 1); garder('machines', l); if (fab.index === i) fab.index = -1; app.dessinerMode(); } }, '🗑 Supprimer'))))));
    return carte;
  };

  // ----- 👥 à deux -----
  MODE.deux = {
    dessiner() {
      const champ = el('input', { type: 'text', class: 'at-champ-code', placeholder: 'colle ici le code ou le lien', 'aria-label': 'code de machine' });
      const msg = el('div', { class: 'at-verdict-ex', 'aria-live': 'polite' });
      const ouvrir = () => { const m = app.ouvrirCode(champ.value); if (!m) { msg.className = 'at-verdict-ex erreur'; msg.textContent = 'Ce code ne marche pas : vérifie qu\'il est complet.'; } };
      champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') ouvrir(); });
      const enJeu = app.machine && app.source === 'deux';
      zoneMode.replaceChildren(el('div', { class: 'carte-appli at-deux' },
        el('div', { class: 'titre-appli' }, '👥 À deux : une machine fabriquée par quelqu\'un d\'autre'),
        el('p', {}, enJeu ? `La règle de « ${app.machine.nom.replace('👥 ', '')} » est cachée. Celui qui l'a fabriquée ne dit rien ! Teste, parie, puis construis la règle avec les blocs. « 🏳 J'abandonne » montre la règle et tous les tests.`
          : 'Fabrique une machine (onglet 🛠), puis touche « Faire deviner » et passe la tablette. Ou ouvre une machine reçue avec son code :'),
        el('div', { class: 'rangee' }, champ, el('button', { class: 'petit at-ouvrir-code', onclick: ouvrir }, '🔓 Ouvrir'), msg)));
      if (!enJeu) zonePanneau.classList.add('cache');
    },
    entrer(o = {}) { if (o.machine) app.jouer(o.machine, { source: 'deux', sousTitre: 'règle cachée : à toi de la trouver !' }); },
  };
  app.ouvrirCode = (texte) => {
    const code = String(texte).trim().replace(/^.*#m=/, '');
    const d = decoder(code);
    if (!d) return null;
    const machine = machineFabriquee(d);
    if (app.mode !== 'deux') app.choisirMode('deux', { machine }); else { app.jouer(machine, { source: 'deux', sousTitre: 'règle cachée : à toi de la trouver !' }); app.dessinerMode(); }
    return machine;
  };
  app.revele = (niv, b, trouve) => {
    zoneApres.replaceChildren(el('div', { class: 'carte-appli at-revele' },
      el('div', { class: 'titre-appli' }, trouve ? '🎉 Machine trouvée !' : '🏳 La règle dévoilée'),
      el('p', { html: `La règle de « ${echapper(niv.nom.replace('👥 ', ''))} » : <b>« ${echapper(niv.texte)} »</b>. Exemple de départ : ${ecrire(niv, niv.exemple)}.` }),
      el('div', { class: 'etiquette' }, `Tous les tests (${b.n}), dans l'ordre :`),
      el('ol', { class: 'at-histoire' }, ...panneau.tests.map((e) => el('li', { html: `${ecrire(niv, e.t)} → ${ouiNon(e.oui)} <small>(${e.pari === undefined ? 'essai montré par la machine' : `pari ${e.pari ? 'OUI' : 'NON'}${e.pari === false ? ' 🎯' : ''}${e.pari !== e.oui ? ', 😮 surprise' : ''}`})</small>` }))),
      el('p', {}, b.n ? `${b.chercheNon} test${b.chercheNon > 1 ? 's' : ''} sur ${b.n} cherchai${b.chercheNon > 1 ? 'ent' : 't'} le NON. À votre tour d'échanger les rôles : celui qui cherchait fabrique une machine !` : '')));
  };

  // ----- 🔬 le mode scientifique -----
  /** Le nom d'une machine, d'après son identifiant */
  const nomMachine = (m) => {
    if (m.id === 'wason') return 'La machine 2 – 4 – 6 (Wason)';
    const e = entree(m.id);
    if (e) return nomBibliotheque(e);
    if (m.id.startsWith('jour-')) return '📅 Machine du jour';
    if (m.id.startsWith('fab-')) return m.nom ? m.nom.replace(/^👥 /, '') : 'Machine fabriquée';
    return `${MONDES[m.monde].icone} Machine inventée`;
  };
  const labo = monterLabo(zoneLabo, livre, { nommer: nomMachine, versGuide: (m) => app.versGuide(m), versPlan: (m) => app.versPlan(m) });
  app.labo = labo;
  MODE.science = {
    dessiner() {
      zonePanneau.classList.add('cache');
      zoneMode.replaceChildren(el('div', { class: 'carte-appli at-science' },
        el('div', { class: 'titre-appli' }, '🔬 Mode scientifique'), progression('science'),
        el('p', {}, 'Pas de liste d\'idées, pas d\'indice : tu fais des expériences, tu écris ton modèle avec les blocs, et la machine le met à l\'épreuve avec des questions nouvelles.'),
        choixMonde(() => app.dessinerMode()), choixNiveau(() => app.dessinerMode()),
        el('div', { class: 'rangee' },
          el('button', { class: 'principal at-labo-biblio', onclick: () => app.laboBibliotheque() }, '🎲 Une machine de la bibliothèque'),
          el('button', { class: 'at-labo-gen', onclick: () => app.laboInventee() }, '∞ Une machine inventée'),
          el('button', { class: 'petit at-labo-wason', onclick: () => labo.charger(machineWason()) }, '🔍 La machine 2 – 4 – 6'))));
    },
    entrer(o = {}) {
      zoneLabo.classList.remove('cache');
      if (o.machine) labo.charger(o.machine);
      else if (!labo.machine && !labo.reprendre()) app.laboBibliotheque();
    },
    sortir() { zoneLabo.classList.add('cache'); },
  };
  app.laboBibliotheque = () => {
    const choix = BIBLIOTHEQUE.filter((e) => e.m === app.monde && e.niv === app.niveau);
    const parmi = choix.filter((e) => !labo.machine || e.id !== labo.machine.id);
    const e = parmi[Math.floor(Math.random() * parmi.length)] || choix[0];
    return labo.charger(machineDeBibliotheque(e));
  };
  app.laboInventee = (graine = 1 + Math.floor(Math.random() * 1e9)) => labo.charger(machineInventee(app.monde, app.niveau, graine));
  /** Du mode guidé au mode scientifique, avec la même machine (carnet vide) */
  app.versScientifique = () => { if (app.machine) app.choisirMode('science', { machine: machineParId(app.machine.id) || app.machine }); };
  /** Du mode scientifique au mode guidé, avec la même machine */
  app.versGuide = (m) => {
    if (!m) return;
    const machine = machineParId(m.id) || m;
    if (m.id.startsWith('fab-')) { machine.nom = `👥 ${nomMachine(m)}`; app.choisirMode('deux', { machine }); return; }
    machine.nom = nomMachine(m);
    app.choisirMode('hasard');
    app.jouer(machine, { source: 'hasard', sousTitre: 'la même machine, en mode guidé' });
    app.dessinerMode();
  };

  // ----- 🧪 le plan d'expérience -----
  const plan = monterPlan(zonePlan, livre, { nommer: nomMachine, versScientifique: (m) => app.choisirMode('science', { machine: machineParId(m.id) || m }) });
  app.plan = plan;
  MODE.plan = {
    dessiner() {
      zonePanneau.classList.add('cache');
      zoneMode.replaceChildren(el('div', { class: 'carte-appli at-plan-choix' },
        el('div', { class: 'titre-appli' }, '🧪 Plan d\'expérience'), progression('plan'),
        el('p', {}, 'Écris ton idée, prépare TOUS tes tests et tes prédictions, regarde si ton plan peut piéger ton idée… et seulement ensuite, lance tout d\'un coup.'),
        choixMonde(() => app.dessinerMode()), choixNiveau(() => app.dessinerMode()),
        el('div', { class: 'rangee' },
          el('button', { class: 'principal at-plan-biblio', onclick: () => app.planBibliotheque() }, '🎲 Une machine de la bibliothèque'),
          el('button', { class: 'at-plan-gen', onclick: () => app.planInventee() }, '∞ Une machine inventée'),
          el('button', { class: 'petit at-plan-wason', onclick: () => plan.charger(machineWason()) }, '🔍 La machine 2 – 4 – 6'))));
    },
    entrer(o = {}) {
      zonePlan.classList.remove('cache');
      // (la même machine qu'en cours : on garde le plan préparé)
      if (o.machine && !(plan.machine && plan.machine.id === o.machine.id && !o.neuf)) plan.charger(o.machine);
      else if (!plan.machine && !plan.reprendre()) plan.charger(machineWason());
    },
    sortir() { zonePlan.classList.add('cache'); },
  };
  app.planBibliotheque = () => {
    const choix = BIBLIOTHEQUE.filter((e) => e.m === app.monde && e.niv === app.niveau);
    const parmi = choix.filter((e) => !plan.machine || e.id !== plan.machine.id);
    return plan.charger(machineDeBibliotheque(parmi[Math.floor(Math.random() * parmi.length)] || choix[0]));
  };
  app.planInventee = (graine = 1 + Math.floor(Math.random() * 1e9)) => plan.charger(machineInventee(app.monde, app.niveau, graine));
  /** Du mode scientifique (ou d'ailleurs) au plan d'expérience, avec la même machine */
  app.versPlan = (m) => { const x = m && (machineParId(m.id) || m); if (x && x.idees.length) app.choisirMode('plan', { machine: x }); };

  // ----- 🥼 le labo (sans aucune aide) -----
  const paillasse = monterPaillasse(zonePaillasse, livre, { nommer: nomMachine });
  app.paillasse = paillasse;
  MODE.paillasse = {
    dessiner() {
      zonePanneau.classList.add('cache');
      zoneMode.replaceChildren(el('div', { class: 'carte-appli at-paillasse-choix' },
        el('div', { class: 'titre-appli' }, '🥼 Labo : comme dans un vrai laboratoire'), progression('paillasse'),
        el('p', {}, 'Aucune aide : écris ton idée et tes prédictions dans ton carnet, prépare une série de tests, lance-la. La machine ne montre que ses réponses. À toi de conclure.'),
        choixMonde(() => app.dessinerMode()), choixNiveau(() => app.dessinerMode()),
        el('div', { class: 'rangee' },
          el('button', { class: 'principal at-paillasse-biblio', onclick: () => app.paillasseBibliotheque() }, '🎲 Une machine de la bibliothèque'),
          el('button', { class: 'at-paillasse-gen', onclick: () => paillasse.charger(machineInventee(app.monde, app.niveau, 1 + Math.floor(Math.random() * 1e9))) }, '∞ Une machine inventée'),
          el('button', { class: 'petit at-paillasse-wason', onclick: () => paillasse.charger(machineWason()) }, '🔍 La machine 2 – 4 – 6'))));
    },
    entrer(o = {}) {
      zonePaillasse.classList.remove('cache');
      if (o.machine && !(paillasse.machine && paillasse.machine.id === o.machine.id)) paillasse.charger(o.machine);
      else if (!paillasse.machine && !paillasse.reprendre()) paillasse.charger(machineWason());
    },
    sortir() { zonePaillasse.classList.add('cache'); },
  };
  app.paillasseBibliotheque = () => {
    const choix = BIBLIOTHEQUE.filter((e) => e.m === app.monde && e.niv === app.niveau);
    const parmi = choix.filter((e) => !paillasse.machine || e.id !== paillasse.machine.id);
    return paillasse.charger(machineDeBibliotheque(parmi[Math.floor(Math.random() * parmi.length)] || choix[0]));
  };
  /** 🔬 → 🧪 → 🥼 : du plus aidé au moins aidé ; on passe d'un mode à l'autre avec la même machine (si elle a une liste d'idées) */
  function progression(actuel) {
    const machineDe = { science: () => labo.machine, plan: () => plan.machine, paillasse: () => paillasse.machine };
    return el('div', { class: 'rangee at-progression', 'aria-label': 'Du plus aidé au moins aidé' }, ...PROGRESSION.flatMap((id, i) => {
      const md = MODES.find((x) => x.id === id);
      const b = el('button', { class: `petit${id === actuel ? ' actif' : ''}`, 'data-vers': id, disabled: id === actuel, onclick: () => {
        const x = machineDe[actuel]();
        const meme = x && (machineParId(x.id) || x);
        app.choisirMode(id, meme && (id === 'science' || meme.idees.length) ? { machine: meme } : {});
      } }, `${md.icone} ${md.nom}`);
      return i ? [el('span', { class: 'at-fleche', 'aria-hidden': 'true' }, '→'), b] : [b];
    }), el('small', { class: 'at-progression-aide' }, 'du plus aidé au moins aidé'));
  }

  // =====================================================================
  app.dessinerMode = () => { dessinerOnglets(); MODE[app.mode].dessiner(); };
  app.choisirMode = (id, o = {}) => {
    if (app.mode && MODE[app.mode].sortir) MODE[app.mode].sortir();
    app.mode = id;
    zoneApres.replaceChildren();
    zonePanneau.classList.remove('cache');
    livre.taire();
    MODE[id].entrer(o);
    app.dessinerMode();
    livre.signaler('mode', { mode: id });
  };
  /** Retour à l'atelier d'un chargement neuf : une machine 🌱 des nombres au hasard, liste d'idées ouverte (après un « Montre-moi ») */
  // Avant le 1er « Montre-moi » d'une page : la mémoire du plan d'expérience et du labo telle que l'enfant l'a laissée
  // (ce qu'il a fait lui-même). remettre() la remet, et les deux modes la relisent comme à un chargement neuf.
  // (Les projets de 💾 Mes projets ne bougent pas : un exemple n'y est rangé que si l'enfant le change.)
  const MEMOIRES_MODES = { plans: { encours: null, historique: [] }, paillasse: { encours: null, anciennes: [] } };
  app.instantane = () => Object.fromEntries(Object.keys(MEMOIRES_MODES).map((k) => [k, livre.lire(k, null)]));
  app.remettre = () => {
    if (app.avantMontreMoi) {
      for (const [k, vide] of Object.entries(MEMOIRES_MODES)) livre.garder(k, app.avantMontreMoi[k] || vide);
      app.avantMontreMoi = null;
    }
    plan.oublier(); paillasse.oublier();
    app.monde = 'nombres'; app.niveau = 1; app.machine = null;
    panneau.montrerIdees(true); // ouverte d'office dans l'atelier
    app.choisirMode('hasard');
  };
  app.fab = fab;
  Object.defineProperty(app, 'editeurFabrique', { get: () => fab.editeur }); // (pour les tests et les « Montre-moi »)
  Object.defineProperty(app, 'editeurLabo', { get: () => labo.editeur });
  Object.defineProperty(app, 'editeurPlan', { get: () => plan.editeur });
  app.choisirMode('hasard');
  return app;
}

export { BIBLIOTHEQUE, parMonde, entree, NIVEAUX_ATELIER, ORDRE_MONDES, MONDES, aidesRegle, texteRegle, regleDeDepart };
