// La course des chercheurs : tous les chercheurs sur le même labyrinthe, côte à côte, avec leurs compteurs.
// Et des statistiques : « Lancer 200 fois », et selon la méthode de fabrication.
//
//   const c = creerCourse({ livre });  zone.append(c.el);
//   c.montrerPartie('course' | 'stats' | 'fabriques')

import { el } from '../../../commun/outils.js';
import { creerDessin } from '../boite/dessin.js';
import { CHERCHEURS, cheminPar } from './chercheurs.js';
import { scene, FABRIQUES } from './labyrinthes.js';
import { plateauEtDecor } from './vue.js';

const TAILLES = [6, 10, 14];

/** Les résultats de tous les chercheurs sur une scène (sans film) */
export function resultats(S) {
  const court = cheminPar(S.lab, S.depart, S.sortie).length - 1;
  return CHERCHEURS.map((ch) => {
    const r = ch.f(S.lab, S.depart, S.sortie, { film: false });
    return { id: ch.id, trouve: r.trouve, explorees: r.explorees, pas: r.pas, longueur: r.trouve ? r.chemin.length - 1 : null, court: r.trouve && r.chemin.length - 1 === court };
  });
}

/** Statistiques sur N labyrinthes (graines 1000+1 … 1000+N), calculées par petits paquets pour ne pas figer la page */
export async function statistiques({ sorte = 'parfait', fabrique = 'backtracker', taille = 10, n = 200, progres } = {}) {
  const somme = Object.fromEntries(CHERCHEURS.map((c) => [c.id, { explorees: 0, pas: 0, trouve: 0, court: 0 }]));
  for (let k = 1; k <= n; k++) {
    const S = scene(sorte, taille, taille, 1000 + k, fabrique);
    for (const r of resultats(S)) {
      const s = somme[r.id]; s.explorees += r.explorees; s.pas += r.pas || 0; s.trouve += r.trouve ? 1 : 0; s.court += r.court ? 1 : 0;
    }
    if (k % 10 === 0 && progres) { progres(k, n); await new Promise((ok) => setTimeout(ok, 0)); }
  }
  return CHERCHEURS.map((c) => ({ ...c, moyenne: somme[c.id].explorees / n, moyennePas: c.vue === 'souris' ? somme[c.id].pas / n : null, trouve: somme[c.id].trouve, court: somme[c.id].court, n }));
}

const arrondi = (x) => (Math.round(x * 10) / 10).toLocaleString('fr-FR');

export function creerCourse({ livre }) {
  let taille = 10; let sorte = 'parfait'; let fabrique = 'backtracker'; let graine = 1; let aveugle = false;
  let S = null; let films = []; let k = 0; let minuteur = null;

  const cartes = CHERCHEURS.map((ch) => {
    const dessin = creerDessin();
    const etat = el('div', { class: 'cc-etat' });
    const compte = el('div', { class: 'cc-compte' });
    const carte = el('div', { class: `cc-carte vue-${ch.vue}`, 'data-chercheur': ch.id },
      el('div', { class: 'cc-nom' }, el('span', {}, `${ch.icone} ${ch.nom}`), el('small', { title: ch.vue === 'souris' ? 'marche à l\'aveugle' : 'a besoin de la carte' }, ch.vue === 'souris' ? '🐭' : '🗺️')),
      dessin.el, compte, etat);
    return { ch, dessin, etat, compte, carte };
  });

  const btnTaille = TAILLES.map((t) => el('button', { class: 'petit', onclick: () => { taille = t; nouveau(false); } }, `${t} × ${t}`));
  const choix = el('select', { class: 'cc-choix', 'aria-label': 'Sorte de labyrinthe', onchange: () => { [sorte, fabrique] = choix.value.split(':'); nouveau(false); } },
    ...FABRIQUES.map((f) => el('option', { value: `parfait:${f.id}` }, `Parfait : ${f.nom}`)),
    el('option', { value: 'tresse:backtracker' }, 'Tressé (des boucles)'),
    el('option', { value: 'salle:backtracker' }, 'Salle avec un mur en U'));
  const btnAveugle = el('button', { class: 'petit', 'aria-pressed': 'false', onclick: () => { aveugle = !aveugle; btnAveugle.setAttribute('aria-pressed', String(aveugle)); dessiner(); } }, '🐭 À l\'aveugle');
  const btnDepart = el('button', { class: 'principal', onclick: () => partir() }, '▶ Départ !');
  const btnAutre = el('button', { onclick: () => { graine = Math.floor(Math.random() * 9999) + 1; nouveau(false); } }, '🎲 Un autre');
  const info = el('div', { class: 'cc-info' });
  const partieCourse = el('div', { class: 'cc-partie' },
    el('div', { class: 'cc-reglages rangee' }, ...btnTaille, choix, btnAveugle),
    el('div', { class: 'cc-reglages rangee' }, btnDepart, btnAutre, info),
    el('div', { class: 'cc-grille' }, ...cartes.map((c) => c.carte)));

  // ---- Lancer 200 fois ----
  const tableStats = el('div', { class: 'cc-stats' });
  const btnStats = el('button', { class: 'principal', onclick: () => lancerStats() }, '🎲 Lancer 200 fois');
  const infoStats = el('div', { class: 'cc-info' });
  const partieStats = el('div', { class: 'cc-partie cache' },
    el('div', { class: 'cc-reglages rangee' }, btnStats, infoStats), tableStats);

  // ---- Selon la fabrication ----
  const tableFab = el('div', { class: 'cc-stats cc-fab' });
  const btnFab = el('button', { class: 'principal', onclick: () => lancerFabriques() }, '🏭 Comparer les fabrications');
  const infoFab = el('div', { class: 'cc-info' });
  const partieFab = el('div', { class: 'cc-partie cache' },
    el('div', { class: 'cc-reglages rangee' }, btnFab, infoFab), tableFab);

  const racine = el('div', { class: 'course' }, partieCourse, partieStats, partieFab);

  function nomSorte() {
    if (sorte === 'tresse') return 'tressés';
    if (sorte === 'salle') return 'salles';
    return `parfaits (${FABRIQUES.find((f) => f.id === fabrique).nom})`;
  }

  function nouveau(lancer) {
    arreter();
    S = scene(sorte, taille, taille, graine, fabrique);
    for (const b of btnTaille) b.setAttribute('aria-pressed', String(b.textContent.startsWith(`${taille} `)));
    films = cartes.map(({ ch }) => ch.f(S.lab, S.depart, S.sortie).images);
    k = 0;
    dessiner();
    info.textContent = `Labyrinthe ${taille} × ${taille}, ${sorte === 'parfait' ? 'parfait' : sorte === 'tresse' ? 'tressé' : 'salle'}`;
    if (lancer) partir();
  }

  function arreter() { clearInterval(minuteur); minuteur = null; btnDepart.textContent = '▶ Départ !'; }

  function partir() {
    if (minuteur) { arreter(); return; }
    if (k >= Math.max(...films.map((f) => f.length)) - 1) k = 0;
    btnDepart.textContent = '⏸ Pause';
    minuteur = setInterval(() => {
      k++;
      dessiner();
      if (k >= Math.max(...films.map((f) => f.length)) - 1) { arreter(); finir(); }
    }, taille >= 14 ? 40 : taille >= 10 ? 70 : 140);
  }

  function dessiner() {
    cartes.forEach((c, i) => {
      const f = films[i]; const im = f[Math.min(k, f.length - 1)]; const fini = k >= f.length - 1;
      const bloque = aveugle && c.ch.vue === 'carte';
      c.carte.classList.toggle('bloque', bloque);
      const { p, decor } = plateauEtDecor(S, bloque ? { courante: null } : im, { fil: c.ch.vue === 'souris', souris: aveugle && !bloque });
      decor.axes = false;
      if (bloque) decor.voile = Array.from({ length: S.lab.n }, (_, x) => x);
      c.dessin.dessiner(p, decor);
      if (bloque) { c.compte.textContent = ''; c.etat.innerHTML = '🗺️ Il lui faut la carte !'; return; }
      const vus = im.bouchees ? S.lab.n : (im.vus || []).length;
      c.compte.innerHTML = `<b>${vus}</b> case${vus > 1 ? 's' : ''} regardée${vus > 1 ? 's' : ''}${im.pas !== undefined && im.pas !== null ? ` · <b>${im.pas}</b> pas` : ''}`;
      const der = f[f.length - 1];
      c.etat.innerHTML = !fini ? '' : der.chemin ? `🧀 Chemin : ${der.chemin.length - 1} pas` : '❌ Pas trouvé';
      c.carte.classList.toggle('arrive', fini && !!der.chemin);
      c.carte.classList.toggle('rate', fini && !der.chemin);
    });
  }

  function finir() {
    const res = resultats(S).filter((r) => r.trouve && !(aveugle && CHERCHEURS.find((c) => c.id === r.id).vue === 'carte'));
    if (!res.length) return;
    const min = Math.min(...res.map((r) => r.explorees));
    const gagnants = res.filter((r) => r.explorees === min).map((r) => CHERCHEURS.find((c) => c.id === r.id));
    for (const c of cartes) c.carte.classList.toggle('gagnant', gagnants.includes(c.ch));
    if (livre) livre.dire(`🏁 Arrivée ! Le moins de cases regardées : ${gagnants.map((g) => `<b>${g.icone} ${g.nom}</b>`).join(', ')} (${min}).${aveugle ? ' À l\'aveugle, seules les souris ont pu courir.' : ''}`, 'bon');
    if (livre) livre.signaler('arrivee');
  }

  function barres(lignes, max) {
    return lignes.map((l) => el('div', { class: `cc-ligne vue-${l.vue}` },
      el('span', { class: 'cc-qui' }, `${l.icone} ${l.nom}`),
      el('span', { class: 'cc-barre' }, el('i', { style: `width:${Math.max(2, (100 * l.moyenne) / max)}%` })),
      el('b', {}, arrondi(l.moyenne)),
      el('small', {}, l.court === l.n ? 'toujours le plus court' : `${l.trouve < l.n ? `trouve ${l.trouve}/${l.n}, ` : ''}plus court ${l.court}/${l.n}`)));
  }

  async function lancerStats() {
    if (btnStats.disabled) return;
    btnStats.disabled = true;
    const n = 200;
    const st = await statistiques({ sorte, fabrique, taille, n, progres: (a, b) => { infoStats.textContent = `${a} / ${b}…`; } });
    const max = Math.max(...st.map((x) => x.moyenne));
    tableStats.replaceChildren(el('div', { class: 'cc-titre' }, `Moyenne des cases regardées, sur ${n} labyrinthes ${nomSorte()} ${taille} × ${taille}`), ...barres(st, max));
    infoStats.textContent = `${n} labyrinthes`;
    btnStats.disabled = false;
    const meilleur = st.slice().sort((a, b) => a.moyenne - b.moyenne)[0];
    if (livre) livre.dire(`Sur ${n} labyrinthes ${nomSorte()}, le moins de cases regardées en moyenne : <b>${meilleur.icone} ${meilleur.nom}</b> (${arrondi(meilleur.moyenne)} sur ${taille * taille}).`, 'bon');
    if (livre) livre.signaler('stats');
    racine.dataset.stats = JSON.stringify(st.map((x) => [x.id, x.moyenne, x.court]));
  }

  async function lancerFabriques() {
    if (btnFab.disabled) return;
    btnFab.disabled = true;
    const n = 40; const t = 10; const lignes = [];
    for (const f of FABRIQUES) {
      infoFab.textContent = `${f.nom}…`;
      const st = await statistiques({ sorte: 'parfait', fabrique: f.id, taille: t, n });
      lignes.push({ f, st });
    }
    const tete = el('tr', {}, el('th', {}, 'Fabriqué par'), ...CHERCHEURS.map((c) => el('th', { title: c.nom }, c.icone)));
    const corps = lignes.map(({ f, st }) => {
      const min = Math.min(...st.map((x) => x.moyenne));
      return el('tr', {}, el('th', {}, el('a', { href: `livre.html?l=labyrinthes/${f.id}` }, f.nom)),
        ...st.map((x) => el('td', { class: x.moyenne === min ? 'meilleur' : '' }, String(Math.round(x.moyenne)))));
    });
    tableFab.replaceChildren(
      el('div', { class: 'cc-titre' }, `Cases regardées en moyenne (${n} labyrinthes ${t} × ${t} par fabrication, sur ${t * t} cases)`),
      el('div', { class: 'cc-defile' }, el('table', {}, el('thead', {}, tete), el('tbody', {}, ...corps))),
      el('div', { class: 'cc-legende' }, CHERCHEURS.map((c) => `${c.icone} ${c.nom}`).join(' · ')));
    infoFab.textContent = `${n * FABRIQUES.length} labyrinthes`;
    btnFab.disabled = false;
    if (livre) livre.signaler('fabriques');
    racine.dataset.fabriques = JSON.stringify(lignes.map(({ f, st }) => [f.id, st.map((x) => [x.id, x.moyenne])]));
  }

  nouveau(false);
  return {
    el: racine,
    arreter,
    montrerPartie(nom) {
      partieCourse.classList.toggle('cache', nom !== 'course');
      partieStats.classList.toggle('cache', nom !== 'stats');
      partieFab.classList.toggle('cache', nom !== 'fabriques');
    },
    regler(o) { if (o.taille) taille = o.taille; if (o.sorte) sorte = o.sorte; if (o.fabrique) fabrique = o.fabrique; choix.value = `${sorte}:${fabrique}`; if ('aveugle' in o) { aveugle = o.aveugle; btnAveugle.setAttribute('aria-pressed', String(aveugle)); } nouveau(false); },
    partir: () => { if (!minuteur) partir(); },
    lancerStats, lancerFabriques,
  };
}
