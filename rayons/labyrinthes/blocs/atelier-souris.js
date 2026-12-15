// SPDX-License-Identifier: LGPL-3.0-or-later
// Le mode « 🐭 Sortir » de l'atelier à blocs : un labyrinthe tout fait, la souris à l'entrée 🏠, le fromage 🧀
// à la sortie, et un programme (en blocs de la souris) qui doit la faire sortir.
//
//   const s = await creerAtelierSouris({ livre });
//   zone.append(s.el);  s.demarrerEspace();      // (Blockly a besoin d'être dans la page)
//   s.charger(json, reglages?)  s.lire()  s.lecture()  s.pas()  s.pause()  s.recommencer()  s.vitesse(k)
//   s.regler({ sorte, fabrique, taille, depart, graine })   s.toutVoir(bool)   s.jusquAuBout() → verdict
//   s.scene, s.souris, s.etat, s.verdict ({ fin, pas, virages, vues })
// Brouillard : la souris ne voit que les cases où elle est passée (et les murs autour) ; « 👁 Tout voir » l'enlève.
// Vue d'en haut : quand la souris a regardé la carte (bloc 🗺️), plus de brouillard pour elle, et le plus court chemin
// qu'il lui reste est dessiné en flèches.
// À la fin : livre.signaler('souris-finie', { fin, pas, virages, vues }).

import { el } from '../../../commun/outils.js';
import { Plateau, nomCase } from '../boite/modele.js';
import { creerEtabli } from '../boite/etabli.js';
import { svgSouris } from '../boite/dessin.js';
import { FABRIQUES } from '../chemins/labyrinthes.js';
import { brouillard } from '../chemins/vue.js';
import { chargerBlockly, creerEspace, lireEspace, chargerEspace, allumer, ajuster, RESERVE_SOURIS } from './espace.js';
import { chapeaux } from './interprete.js';
import { executerSouris, sceneSouris, nouvelleSouris, verdictSouris, MAX_ETAPES_SOURIS, ORDRE } from './interprete-souris.js';

const DELAIS = [900, 500, 240, 100, 30, 0];
const NOMS_VITESSE = ['très lent', 'lent', 'moyen', 'rapide', 'très rapide', 'fusée'];
const TAILLES = [5, 7, 10, 12];
const T = 40; // taille d'une case dans dessin.js

export const REGLAGES_DEPART = { sorte: 'parfait', fabrique: 'backtracker', taille: 7, depart: 'coin', graine: 1 };

export async function creerAtelierSouris({ livre, sauvegarde = 'programme-souris', enregistrer = null } = {}) {
  await chargerBlockly();
  let reglages = { ...REGLAGES_DEPART };
  let S = sceneSouris({ ...reglages, colonnes: reglages.taille, lignes: reglages.taille });
  let m = nouvelleSouris(S);
  let ws = null; let gen = null; let etat = 'pret'; let etapes = 0;
  let minuteur = null; let image = null; let dernier = null;
  let vitesse = Number(livre?.lire('vitesse', 3)) || 3;
  let voirTout = false; let charge = false;

  const etabli = creerEtabli({ titre: '' });
  etabli.el.classList.add('ab-etabli', 'as-etabli');
  const corpsCompteurs = el('div', { class: 'compteur-corps' });
  const compteurs = el('div', { class: 'panneau as-compteurs' }, el('div', { class: 'panneau-titre' }, 'Compteurs'), corpsCompteurs);
  etabli.cote.append(compteurs);

  const btnLecture = el('button', { class: 'vert ab-lecture', onclick: () => (etat === 'lecture' ? a.pause() : a.lecture()) }, '▶ Lecture');
  const btnPas = el('button', { class: 'principal ab-pas', onclick: () => a.pas() }, '⏭ Pas à pas');
  const btnZero = el('button', { class: 'ab-zero', title: 'Remettre la souris à l\'entrée', onclick: () => a.recommencer() }, '⏹ Recommencer');
  const curseur = el('input', { type: 'range', min: 1, max: 6, step: 1, value: vitesse, 'aria-label': 'Vitesse', class: 'ab-vitesse', oninput: (e) => a.vitesse(Number(e.target.value)) });
  const nomVitesse = el('span', { class: 'etiquette ab-nom-vitesse' });
  const choixLab = el('select', { class: 'as-sorte', 'aria-label': 'Sorte de labyrinthe', onchange: () => { const [sorte, fabrique] = choixLab.value.split(':'); a.regler({ sorte, fabrique }); } },
    ...FABRIQUES.map((f) => el('option', { value: `parfait:${f.id}` }, `Parfait : ${f.nom}`)),
    el('option', { value: 'tresse:backtracker' }, 'Tressé (des boucles)'));
  const choixTaille = el('select', { class: 'as-taille', 'aria-label': 'Taille du labyrinthe', onchange: () => a.regler({ taille: Number(choixTaille.value) }) },
    ...TAILLES.map((t) => el('option', { value: String(t) }, `${t} × ${t}`)));
  const choixDepart = el('select', { class: 'as-depart', 'aria-label': 'Où part la souris', onchange: () => a.regler({ depart: choixDepart.value }) },
    el('option', { value: 'coin' }, '🏠 dans le coin'), el('option', { value: 'milieu' }, '🏠 au milieu'));
  const btnAutre = el('button', { class: 'petit as-autre', title: 'Un autre labyrinthe de la même sorte', onclick: () => a.regler({ graine: Math.floor(Math.random() * 9999) + 1 }) }, '🎲 Autre');
  const btnVoir = el('button', { class: 'petit as-voir', 'aria-pressed': 'false', title: 'Enlever le brouillard : voir tout le labyrinthe', onclick: () => a.toutVoir(!voirTout) }, '👁 Tout voir');
  const commandes = el('div', { class: 'ab-commandes' },
    el('div', { class: 'rangee' }, btnLecture, btnPas, btnZero, btnVoir),
    el('label', { class: 'ab-reglage' }, '🐢', curseur, '🚀', nomVitesse),
    el('div', { class: 'rangee as-reglages' }, choixLab, choixTaille, choixDepart, btnAutre));
  const zoneBlocs = el('div', { class: 'ab-blocs' });
  const racine = el('div', { class: 'atelier-blocs atelier-souris', 'data-etat': 'pret', 'data-mode': 'sortir' },
    commandes, el('div', { class: 'ab-corps' }, zoneBlocs, el('div', { class: 'ab-plateau' }, etabli.el)));

  function majBoutons() {
    racine.dataset.etat = etat;
    btnLecture.textContent = etat === 'lecture' ? '⏸ Pause' : etat === 'pause' ? '▶ Continuer' : '▶ Lecture';
    btnPas.disabled = etat === 'lecture';
    nomVitesse.textContent = NOMS_VITESSE[vitesse - 1];
    choixLab.value = `${reglages.sorte}:${reglages.sorte === 'tresse' ? 'backtracker' : reglages.fabrique}`;
    choixTaille.value = String(reglages.taille);
    choixDepart.value = reglages.depart;
    btnVoir.setAttribute('aria-pressed', String(voirTout));
  }

  /** Dessine le labyrinthe, la souris (avec son regard), la craie et le brouillard */
  function dessiner(scene = S, souris = m, extra = {}) {
    const p = new Plateau(scene.lab.colonnes, scene.lab.lignes); p.lab = scene.lab;
    p.courante = souris.c; p.visitees = new Set(souris.vues);
    const decor = { pion: false, cible: null, etiquettes: { [scene.depart]: '🏠', [scene.sortie]: '🧀' }, cases: {}, ...extra };
    decor.traits = Object.entries(souris.traits).map(([k, n]) => { const [x, y] = k.split('-').map(Number); return { a: x, b: y, n: Math.min(n, 2) }; });
    const ac = dernier && dernier.action;
    if (ac && ac.type === 'bosse') decor.cases[souris.c] = 'erreur';
    // le plus court chemin trouvé avec la carte : des flèches de la case de la souris jusqu'au fromage
    if (souris.chemin) {
      const k = Math.max(0, souris.chemin.indexOf(souris.c));
      const reste = souris.chemin.slice(k);
      decor.fleches = reste.slice(1).map((c, i) => [reste[i], c]);
      for (const c of souris.chemin) if (!decor.cases[c]) decor.cases[c] = 'bon';
    }
    if (!voirTout && !extra.sansVoile && !souris.chemin) decor.voile = brouillard(scene.lab, { vus: [...souris.vues], courante: souris.c });
    etabli.montrer(p, decor);
    // la souris (dessin commun de boite/dessin.js) : son museau montre où elle regarde
    const svg = etabli.dessin.el.querySelector('svg');
    if (svg) {
      const cx = (scene.lab.x(souris.c) + 0.5) * T; const cy = (scene.lab.y(souris.c) + 0.5) * T;
      svg.insertAdjacentHTML('beforeend', `<g class="as-souris" data-regard="${ORDRE[souris.r]}">${svgSouris(cx, cy, T, ORDRE[souris.r])}</g>`);
    }
    corpsCompteurs.innerHTML = [
      ['Cases visitées', `${souris.vues.size} / ${scene.lab.n}`, 'as-vues'], ['Pas', souris.pas, 'as-pas'], ['Virages', souris.virages, 'as-virages'],
      ['Compteur', souris.compteur, 'as-compteur'],
      ...(souris.chemin ? [['Plus court chemin (A*)', `${souris.chemin.length - 1} pas`, 'as-chemin']] : []),
    ].map(([n, v, c]) => `<div class="compteur-ligne ${c}"><span>${n}</span><b>${v}</b></div>`).join('');
  }

  function afficher(parler = true) {
    dessiner();
    etabli.info(`Étape ${etapes} · la souris est en <b>${nomCase(S.lab, m.c)}</b>`);
    if (ws) allumer(ws, dernier ? dernier.id : null);
    if (parler && livre && dernier) livre.dire(`<b>Étape ${etapes}</b> : ${dernier.texte}`);
  }

  function nouvelleScene() {
    S = sceneSouris({ ...reglages, colonnes: reglages.taille, lignes: reglages.taille });
  }
  function remettre() { m = nouvelleSouris(S); gen = null; etapes = 0; dernier = null; a.verdict = null; racine.dataset.verdict = ''; }

  function demarrer() {
    const json = a.lire();
    if (!chapeaux(json).length) {
      if (livre) livre.dire('Il manque le bloc <b>🏁 Quand je lance le programme</b> (famille <b>🔁 Contrôle</b>) : c\'est là que ton programme commence.', 'attention');
      return false;
    }
    remettre();
    gen = executerSouris(json, S, m);
    etat = 'pause';
    return true;
  }

  function unPas() {
    if (!gen) return false;
    let r;
    try { r = gen.next(); } catch (e) { console.error(e); finir('fini'); return false; }
    if (r.done) { finir(m.c === S.sortie ? 'sortie' : 'fini'); return false; }
    etapes++;
    dernier = r.value;
    if (dernier.fin) { finir(dernier.fin); return false; }
    if (etapes > MAX_ETAPES_SOURIS) { finir('trop-long'); return false; }
    return true;
  }

  function finir(fin) {
    stopper();
    gen = null; etat = 'fini';
    const r = { fin, pas: m.pas, virages: m.virages, vues: m.vues.size, souris: m, etapes };
    a.verdict = { fin, pas: m.pas, virages: m.virages, vues: m.vues.size };
    racine.dataset.verdict = fin;
    dessiner();
    etabli.info(`Fini en ${etapes} étapes`);
    if (ws) allumer(ws, fin === 'rond' && dernier ? dernier.id : null);
    const v = verdictSouris(r, S);
    if (livre) { livre.dire(v.texte, v.ton); livre.signaler('souris-finie', { ...a.verdict }); }
    majBoutons();
  }

  function stopper() {
    clearTimeout(minuteur); minuteur = null;
    if (image) cancelAnimationFrame(image); image = null;
    if (etat === 'lecture') etat = 'pause';
  }
  function boucleLecture() {
    if (etat !== 'lecture') return;
    const delai = DELAIS[vitesse - 1];
    if (delai > 0) { if (unPas()) { afficher(); minuteur = setTimeout(boucleLecture, delai); } return; }
    const t0 = performance.now(); let encore = true;
    while (encore && performance.now() - t0 < 14) encore = unPas();
    if (encore) { afficher(); image = requestAnimationFrame(boucleLecture); }
  }
  // Enregistrement automatique (400 ms après le dernier changement) : dans le projet courant (enregistrer, commun/projets.js)
  // ou, sans gestionnaire de projets, dans la mémoire du livre (clé « sauvegarde », comme avant les projets)
  const garder = () => { sauver.t = null; const d = { v: 1, json: a.lire(), reglages }; if (enregistrer) enregistrer(d); else if (livre) livre.garder(sauvegarde, d); };
  function sauver() {
    if ((!livre && !enregistrer) || !ws) return;
    clearTimeout(sauver.t);
    sauver.t = setTimeout(garder, 400);
  }

  const a = {
    el: racine, etabli, verdict: null,
    get espace() { return ws; },
    get scene() { return S; },
    get souris() { return m; },
    get etat() { return etat; },
    get etapes() { return etapes; },
    get reglages() { return { ...reglages }; },
    demarrerEspace() {
      if (ws) return;
      ws = creerEspace(zoneBlocs, {
        reserve: RESERVE_SOURIS,
        dire: (html) => { if (livre) livre.dire(html, 'attention'); },
        surChangement: () => {
          if (charge) return;
          if (gen || etat === 'fini') {
            stopper(); remettre(); etat = 'pret'; afficher(false); majBoutons();
            if (livre) livre.dire('Tu as changé le programme : la souris retourne à l\'entrée 🏠. Appuie sur <b>▶ Lecture</b> pour l\'essayer.');
          }
          sauver();
        },
      });
    },
    lire() { return ws ? lireEspace(ws) : { blocks: { languageVersion: 0, blocks: [] } }; },
    // sauver: false : ouvrir un projet ou un exemple, sans l'enregistrer (rien n'a encore changé)
    charger(json, r = null, { sauver: aSauver = true } = {}) {
      charge = true;
      try { chargerEspace(ws, json); } finally { charge = false; }
      requestAnimationFrame(() => a.ajuster());
      if (r) { reglages = { ...reglages, ...r }; nouvelleScene(); }
      a.recommencer(false);
      if (aSauver) sauver(); else { clearTimeout(sauver.t); sauver.t = null; }
    },
    /** L'enregistrement en attente, tout de suite (avant de changer de projet, en quittant la page) */
    sauverMaintenant() { if (sauver.t) { clearTimeout(sauver.t); garder(); } },
    /** Le travail de l'atelier, comme il est enregistré */
    donnees() { return { v: 1, json: a.lire(), reglages }; },
    lecture() {
      if (etat === 'fini' || etat === 'pret' || !gen) { if (!demarrer()) return; afficher(); }
      etat = 'lecture'; majBoutons(); boucleLecture();
    },
    pause() { stopper(); majBoutons(); afficher(); },
    pas() {
      if (etat === 'lecture') return;
      if (etat === 'fini' || !gen) { if (!demarrer()) return; }
      if (unPas()) afficher();
      majBoutons();
    },
    jusquAuBout() {
      if (!gen || etat === 'fini') { if (!demarrer()) return null; }
      while (unPas()) { /* on avance */ }
      return a.verdict;
    },
    recommencer(parler = true) {
      stopper(); remettre(); etat = 'pret'; afficher(false); majBoutons();
      if (parler && livre) livre.dire('La souris est revenue à l\'entrée 🏠.');
    },
    vitesse(k) {
      vitesse = Math.max(1, Math.min(6, k)); curseur.value = vitesse;
      if (livre) livre.garder('vitesse', vitesse);
      majBoutons();
      if (etat === 'lecture') { stopper(); etat = 'lecture'; boucleLecture(); }
    },
    /** Change le labyrinthe : { sorte: 'parfait' | 'tresse', fabrique, taille, depart: 'coin' | 'milieu', graine } */
    regler(r) {
      reglages = { ...reglages, ...r };
      nouvelleScene(); a.recommencer(false); sauver();
    },
    toutVoir(oui) { voirTout = !!oui; majBoutons(); dessiner(); },
    /** Montre une souris arrêtée dans une scène (les défis : l'essai raté) */
    montrer(scene, souris, info = '') {
      stopper(); gen = null; etat = 'fini'; S = scene; m = souris; dernier = null;
      dessiner(scene, souris, { sansVoile: true }); etabli.info(info); if (ws) allumer(ws, null); majBoutons();
    },
    quitter() { if (etat === 'lecture') a.pause(); },
    ajuster() { if (ws) { window.Blockly.svgResize(ws); ajuster(ws); } },
  };
  window.addEventListener('pagehide', () => a.sauverMaintenant());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') a.sauverMaintenant(); });
  majBoutons();
  afficher(false);
  return a;
}
