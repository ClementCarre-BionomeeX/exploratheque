// SPDX-License-Identifier: LGPL-3.0-or-later
// La course des chercheurs : tous les chercheurs sur le même labyrinthe, côte à côte, avec leurs compteurs.
// Et des statistiques : « Lancer 200 fois », et selon la méthode de fabrication.
//
//   const c = creerCourse({ livre });  zone.append(c.el);
//   c.montrerPartie('course' | 'stats' | 'fabriques')
//   c.bloquer(partie, oui) : hypothèse d'abord — « ▶ Départ ! », « 🎲 Lancer 200 fois » ou « 🏭 Comparer » éteint jusqu'au verrou
//   c.gagnants() : les chercheurs qui regardent le moins de cases sur le labyrinthe affiché (sans film)
//   c.lancerStats() → les moyennes ; c.lancerFabriques() → [{ f, st }]

import { el } from '../../../commun/outils.js';
import { creerDessin } from '../boite/dessin.js';
import { CHERCHEURS, cheminPar } from './chercheurs.js';
import { scene, FABRIQUES } from './labyrinthes.js';
import { plateauEtDecor } from './vue.js';
import { aideLecture, phraseLecture } from '../../graphiques/lecture.js';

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
  const verrous = { course: false, stats: false, fabriques: false };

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
  const lectureStats = phraseLecture();
  const aideStats = aideLecture([
    '<b>Une ligne par chercheur</b> (son icône et son nom à gauche).',
    'La <b>barre</b> montre combien de cases il a <b>regardées</b>, en moyenne, sur les 200 labyrinthes. La barre entière (jusqu\'au bout) = <b>toutes</b> les cases du labyrinthe ; la règle en dessous compte les cases.',
    '<b>Plus la barre est courte, mieux c\'est</b> : le chercheur a trouvé le fromage en fouillant moins.',
    'Le nombre en gras = cette moyenne. Une moyenne peut avoir une virgule (par exemple 37,5) : c\'est normal, on a partagé le total des 200 courses en 200.',
    'Dessous, en petit : combien de fois sur 200 il a trouvé <b>le plus court</b> chemin (et s\'il n\'a pas toujours trouvé la sortie).',
    'Barres <b style="color:var(--accent)">bleues</b> : chercheurs qui ont la carte 🗺️. Barres <b style="color:var(--rose)">roses</b> : souris qui marchent à l\'aveugle 🐭.',
    '<b>Touche une ligne</b> : une phrase la lit pour toi.',
  ], { titre: 'Comment lire ces barres' });
  const partieStats = el('div', { class: 'cc-partie cache' },
    el('div', { class: 'cc-reglages rangee' }, btnStats, infoStats), tableStats, lectureStats, aideStats);

  // ---- Selon la fabrication ----
  const tableFab = el('div', { class: 'cc-stats cc-fab' });
  const btnFab = el('button', { class: 'principal', onclick: () => lancerFabriques() }, '🏭 Comparer les fabrications');
  const infoFab = el('div', { class: 'cc-info' });
  const aideFab = aideLecture([
    '<b>Une ligne par fabrication</b> (la méthode qui a construit les labyrinthes, à gauche).',
    '<b>Une colonne par chercheur</b> : son icône est en haut (les noms sont écrits sous le tableau).',
    'Dans chaque case : combien de cases ce chercheur a regardées, <b>en moyenne</b>, sur 40 labyrinthes de cette fabrication (sur 100 cases en tout).',
    'Petit nombre = bon. La case <b style="color:var(--bon)">verte</b> est le meilleur chercheur de la ligne.',
    'Lis une <b>colonne</b> de haut en bas pour voir si un chercheur est à l\'aise partout, ou seulement avec certaines fabrications.',
  ], { titre: 'Comment lire ce tableau' });
  const partieFab = el('div', { class: 'cc-partie cache' },
    el('div', { class: 'cc-reglages rangee' }, btnFab, infoFab), tableFab, aideFab);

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
    if (verrous.course) return;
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

  /** Les gagnants de la course affichée : le moins de cases regardées (à l'aveugle, seulement les souris) */
  function gagnantsCourse() {
    const res = resultats(S).filter((r) => r.trouve && !(aveugle && CHERCHEURS.find((c) => c.id === r.id).vue === 'carte'));
    if (!res.length) return { min: null, gagnants: [] };
    const min = Math.min(...res.map((r) => r.explorees));
    return { min, gagnants: res.filter((r) => r.explorees === min).map((r) => CHERCHEURS.find((c) => c.id === r.id)) };
  }

  function finir() {
    const { min, gagnants } = gagnantsCourse();
    if (!gagnants.length) return;
    for (const c of cartes) c.carte.classList.toggle('gagnant', gagnants.includes(c.ch));
    if (livre) livre.dire(`🏁 Arrivée ! Le moins de cases regardées : ${gagnants.map((g) => `<b>${g.icone} ${g.nom}</b>`).join(', ')} (${min}).${aveugle ? ' À l\'aveugle, seules les souris ont pu courir.' : ''}`, 'bon');
    if (livre) livre.signaler('arrivee');
  }

  // Barres à l'échelle de TOUT le labyrinthe (barre entière = toutes les cases), avec une règle en cases dessous
  function barres(lignes, totalCases) {
    const phrase = (l) => `${l.icone} <b>${l.nom}</b> a regardé en moyenne <b>${arrondi(l.moyenne)}</b> cases sur ${totalCases} (${Math.round((100 * l.moyenne) / totalCases)} % du labyrinthe)`
      + `${l.moyennePas !== null && l.moyennePas !== undefined ? `, en faisant ${arrondi(l.moyennePas)} pas` : ''}. `
      + `Il a trouvé le plus court chemin ${l.court === l.n ? '<b>à chaque fois</b>' : `<b>${l.court}</b> fois sur ${l.n}`}${l.trouve < l.n ? `, et la sortie seulement ${l.trouve} fois sur ${l.n}` : ''}.`;
    const pas = totalCases <= 40 ? 10 : totalCases <= 120 ? 25 : 50;
    const traits = [];
    for (let v = 0; v <= totalCases; v += pas) traits.push(v);
    if (traits[traits.length - 1] !== totalCases) traits.push(totalCases);
    const regle = el('div', { class: 'cc-ligne cc-regle', 'aria-hidden': 'true' }, el('span'),
      el('span', { class: 'cc-graduations' }, ...traits.map((v) => el('span', { style: { left: `${(100 * v) / totalCases}%` } }, String(v)))),
      el('span', {}, ''), el('small', {}, `cases regardées (sur ${totalCases})`));
    return [...lignes.map((l) => el('div', { class: `cc-ligne vue-${l.vue}`, title: 'Touche pour lire', onclick: () => { lectureStats.innerHTML = phrase(l); } },
      el('span', { class: 'cc-qui' }, `${l.icone} ${l.nom}`),
      el('span', { class: 'cc-barre' }, el('i', { style: `width:${Math.max(1, (100 * l.moyenne) / totalCases)}%` })),
      el('b', {}, arrondi(l.moyenne)),
      el('small', {}, l.court === l.n ? 'toujours le plus court' : `${l.trouve < l.n ? `trouve ${l.trouve}/${l.n}, ` : ''}plus court ${l.court}/${l.n}`))), regle];
  }

  let occupeStats = false; let occupeFab = false;
  async function lancerStats() {
    if (occupeStats || verrous.stats) return null;
    occupeStats = true; btnStats.disabled = true;
    const n = 200;
    const st = await statistiques({ sorte, fabrique, taille, n, progres: (a, b) => { infoStats.textContent = `${a} / ${b}…`; } });
    lectureStats.innerHTML = '';
    tableStats.replaceChildren(el('div', { class: 'cc-titre' }, `Moyenne des cases regardées, sur ${n} labyrinthes ${nomSorte()} ${taille} × ${taille}`), ...barres(st, taille * taille));
    infoStats.textContent = `${n} labyrinthes`;
    occupeStats = false; btnStats.disabled = verrous.stats;
    const meilleur = st.slice().sort((a, b) => a.moyenne - b.moyenne)[0];
    if (livre) livre.dire(`Sur ${n} labyrinthes ${nomSorte()}, le moins de cases regardées en moyenne : <b>${meilleur.icone} ${meilleur.nom}</b> (${arrondi(meilleur.moyenne)} sur ${taille * taille}).`, 'bon');
    if (livre) livre.signaler('stats');
    racine.dataset.stats = JSON.stringify(st.map((x) => [x.id, x.moyenne, x.court]));
    return st;
  }

  async function lancerFabriques() {
    if (occupeFab || verrous.fabriques) return null;
    occupeFab = true; btnFab.disabled = true;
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
    occupeFab = false; btnFab.disabled = verrous.fabriques;
    if (livre) livre.signaler('fabriques');
    racine.dataset.fabriques = JSON.stringify(lignes.map(({ f, st }) => [f.id, st.map((x) => [x.id, x.moyenne])]));
    return lignes;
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
    gagnants: () => gagnantsCourse().gagnants.map((c) => c.id),
    bloquer(partie, oui) {
      verrous[partie] = !!oui;
      if (partie === 'course') { if (oui) arreter(); btnDepart.disabled = !!oui; btnDepart.title = oui ? 'D\'abord ton hypothèse, à gauche' : ''; }
      if (partie === 'stats') btnStats.disabled = !!oui || occupeStats;
      if (partie === 'fabriques') btnFab.disabled = !!oui || occupeFab;
    },
    get aveugle() { return aveugle; },
  };
}
