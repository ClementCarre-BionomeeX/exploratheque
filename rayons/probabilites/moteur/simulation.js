// =====================================================================
//  Widget de simulation : « le résultat exact » contre « les vrais lancers »
// =====================================================================
//   - le contour pointillé de chaque colonne = la chance EXACTE (calculée) ;
//   - la barre pleine = ce qui est vraiment sorti dans nos lancers ;
//   - boutons ×1, ×10, ×100, ×10 000, compteur, remise à zéro ;
//   - un écart en mots (très loin / loin / proche / presque collé) ;
//   - un pari avant de lancer (toucher une colonne) ;
//   - 1 ou 4 « courses » en parallèle (4 séries de lancers indépendantes) ;
//   - en option, la moyenne des lancers et sa courbe.
//
//   const sim = creerSimulation(zone, {
//     source,          // { valeurs, proba(v), tirer(hasard) → {valeurs, valeur}, des?, ranger?(valeur) → colonne,
//                      //   etiquette?(v), afficherTirage?(tirage) → Node }
//     titre, unite: ['lancer', 'lancers', 'Premier lancer'], courses: 1 | 4, pari: true | false | 'texte de la question',
//     boutons: [1, 10, 100, 10000], surligner: (v) => bool,
//     moyenne: nombre exact | null,  courbe: bool,  bilan(sim) → html,
//     surLancer(info), surPari(v),
//   });
//   sim.lancer(n) → Promise   sim.ajouter(tirage)   sim.remettre()   sim.changerSource(source)   sim.mettreCourses(1 | 4)
//   sim.parier(v)   sim.surligner(fn)   sim.etat()
// =====================================================================
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { dessinDe } from './ui.js';

/** L'écart en mots, à partir de la moitié de la somme des écarts de chaque colonne (entre 0 et 1). */
export function ecartEnMots(ecart, lancers) {
  if (!lancers) return { mot: 'pas encore de lancer', classe: 'rien' };
  if (ecart > 0.3) return { mot: 'très loin', classe: 'tres-loin' };
  if (ecart > 0.15) return { mot: 'loin', classe: 'loin' };
  if (ecart > 0.06) return { mot: 'proche', classe: 'proche' };
  return { mot: 'presque collé', classe: 'colle' };
}

const COULEURS_COURSES = ['var(--accent)', 'var(--rose)', 'var(--bon)', 'var(--violet)'];
const NOMS_COURSES = ['Course bleue', 'Course rose', 'Course verte', 'Course violette'];

export function creerSimulation(zone, options) {
  const o = { courses: 1, pari: true, boutons: [1, 10, 100, 10000], courbe: false, moyenne: null, unite: ['lancer', 'lancers', 'Premier lancer'], ...options };
  let source = o.source;
  let surligner = o.surligner || null;
  let pari = null;
  let courses = [];
  let occupe = false;

  const racine = el('div', { class: 'simulation' });
  const entete = el('div', { class: 'sim-entete' });
  const zoneBoutons = el('div', { class: 'rangee sim-boutons' });
  const btnRemettre = el('button', { class: 'petit', onclick: () => remettre() }, '↺ Zéro');
  const btnCourses = el('button', { class: 'petit', onclick: () => mettreCourses(courses.length === 4 ? 1 : 4) });
  const zoneQuestion = el('div', { class: 'sim-question' });
  const zoneCourses = el('div', { class: 'sim-courses' });
  const zoneMessage = el('div', { class: 'sim-message', 'aria-live': 'polite' });
  const zoneMoyenne = el('div', { class: 'sim-moyenne' });
  const zoneCourbe = el('div', { class: 'sim-courbe' });
  const zoneBilan = el('div', { class: 'sim-bilan' });
  racine.append(entete, zoneQuestion, zoneBoutons, zoneCourses, zoneMessage, zoneMoyenne, zoneCourbe, zoneBilan);
  zone.append(racine);

  for (const n of o.boutons) {
    zoneBoutons.append(el('button', { class: 'principal sim-lancer', 'data-n': n, onclick: () => lancer(n) }, `🎲 ×${nombre(n)}`));
  }
  zoneBoutons.append(btnRemettre, btnCourses);

  const colonneDe = (valeur) => (source.ranger ? source.ranger(valeur) : valeur);
  const etiquette = (v) => (source.etiquette ? source.etiquette(v) : String(v));

  function nouvelleCourse(i) {
    return { i, comptes: new Map(), lancers: 0, somme: 0, dernier: null, points: [], noeuds: null };
  }

  function construire() {
    titre();
    zoneQuestion.innerHTML = '';
    if (o.pari) {
      zoneQuestion.append(el('span', {}, '🎯 ', typeof o.pari === 'string' ? o.pari : 'Ton pari : quelle colonne sortira le plus souvent ?', ' '),
        el('b', { class: 'sim-pari' }, pari === null ? 'touche une colonne' : etiquette(pari)));
    }
    zoneQuestion.classList.toggle('cache', !o.pari);
    btnCourses.textContent = courses.length === 4 ? '1 seule course' : '4 courses';
    zoneCourses.className = `sim-courses n${courses.length}`;
    racine.classList.toggle('quatre', courses.length > 1);
    zoneCourses.replaceChildren(...courses.map(construireCourse));
    dessiner();
  }

  function titre() {
    entete.replaceChildren(
      o.titre ? el('div', { class: 'titre-appli' }, o.titre) : '',
      el('div', { class: 'sim-legende' },
        el('span', { class: 'leg-exact' }, 'contour = chance exacte'),
        el('span', { class: 'leg-obs' }, 'barre = nos lancers')));
  }

  function construireCourse(c) {
    const colonnes = new Map();
    const nb = source.valeurs.length;
    const graphe = el('div', { class: `sim-graphe${nb > 40 ? ' dense' : ''}` });
    const pasEtiquette = nb > 60 ? 10 : nb > 30 ? 5 : nb > 14 ? 2 : 1;
    source.valeurs.forEach((v, k) => {
      const exact = el('div', { class: 'sim-exact' });
      const obs = el('div', { class: 'sim-obs' });
      const montre = k === nb - 1 || (k % pasEtiquette === 0 && nb - 1 - k >= pasEtiquette) ? etiquette(v) : '';
      const col = el('div', { class: 'sim-col', 'data-v': String(v), title: etiquette(v), onclick: () => o.pari && parier(v) },
        el('div', { class: 'sim-barres' }, exact, obs), el('div', { class: 'sim-etiq' }, montre));
      colonnes.set(v, { col, exact, obs });
      graphe.append(col);
    });
    const compteur = el('div', { class: 'sim-compteur' });
    const ecart = el('div', { class: 'sim-ecart' });
    const tirage = el('div', { class: 'sim-tirage' });
    c.noeuds = { colonnes, compteur, ecart, tirage };
    return el('div', { class: 'sim-course', style: { '--couleur-course': COULEURS_COURSES[c.i] } },
      courses.length > 1 ? el('div', { class: 'sim-nom-course' }, NOMS_COURSES[c.i]) : null,
      el('div', { class: 'rangee sim-infos' }, compteur, ecart),
      graphe, tirage);
  }

  function ecartDe(c) {
    if (!c.lancers) return 0;
    let s = 0;
    for (const v of source.valeurs) s += Math.abs((c.comptes.get(v) || 0) / c.lancers - source.proba(v));
    return s / 2;
  }
  function enTete(c) {
    if (!c.lancers) return [];
    const m = Math.max(...c.comptes.values());
    return source.valeurs.filter((v) => c.comptes.get(v) === m);
  }

  function dessiner() {
    const maxExact = Math.max(...source.valeurs.map((v) => source.proba(v)));
    for (const c of courses) {
      const n = c.noeuds;
      let maxObs = 0;
      for (const v of source.valeurs) if (c.lancers) maxObs = Math.max(maxObs, (c.comptes.get(v) || 0) / c.lancers);
      const echelle = Math.max(maxExact * 1.15, maxObs);
      const tete = new Set(enTete(c));
      for (const v of source.valeurs) {
        const { col, exact, obs } = n.colonnes.get(v);
        exact.style.height = `${(source.proba(v) / echelle) * 100}%`;
        obs.style.height = c.lancers ? `${((c.comptes.get(v) || 0) / c.lancers / echelle) * 100}%` : '0';
        col.classList.toggle('surligne', !!(surligner && surligner(v)));
        col.classList.toggle('pari', pari === v);
        col.classList.toggle('dernier', c.dernier !== null && colonneDe(c.dernier.valeur) === v);
        col.classList.toggle('en-tete', c.lancers >= 10 && tete.has(v));
      }
      n.compteur.innerHTML = `<b>${nombre(c.lancers)}</b> ${c.lancers > 1 ? o.unite[1] : o.unite[0]}`;
      const e = ecartEnMots(ecartDe(c), c.lancers);
      n.ecart.className = `sim-ecart ${e.classe}`;
      n.ecart.textContent = c.lancers ? `écart : ${e.mot}` : `pas encore de ${o.unite[0]}`;
      n.tirage.replaceChildren(...(c.dernier ? dessinTirage(c.dernier) : []));
    }
    dessinerMoyenne();
    if (o.bilan) zoneBilan.innerHTML = o.bilan(api) || '';
    const q = zoneQuestion.querySelector('.sim-pari');
    if (q) q.textContent = pari === null ? 'touche une colonne' : etiquette(pari);
  }

  function dessinTirage(t) {
    if (source.afficherTirage) return [source.afficherTirage(t)];
    const des = source.des || [];
    const morceaux = t.valeurs.slice(0, 40).map((x, i) => dessinDe(x, des[i] ?? des[0] ?? 6));
    return [el('span', { class: 'sim-des' }, ...morceaux), el('span', { class: 'sim-egal' }, '→ ', el('b', {}, etiquette(colonneDe(t.valeur))))];
  }

  function dessinerMoyenne() {
    if (o.moyenne === null || o.moyenne === undefined) { zoneMoyenne.innerHTML = ''; zoneCourbe.innerHTML = ''; return; }
    zoneMoyenne.innerHTML = courses.map((c, i) => {
      const m = c.lancers ? nombre(c.somme / c.lancers, 2) : '—';
      return `<span class="sim-moy" style="--couleur-course:${COULEURS_COURSES[i]}">Moyenne${courses.length > 1 ? '' : ` de nos ${o.unite[1]}`} : <b>${m}</b></span>`;
    }).join(' ') + ` <span class="sim-moy-exacte">moyenne exacte : <b>${nombre(o.moyenne, 2)}</b></span>`;
    if (o.courbe) zoneCourbe.innerHTML = courbe();
  }

  // Courbe de la moyenne en fonction du nombre de lancers (échelle « 1, 10, 100, 1000, 10 000 »)
  function courbe() {
    const L = 600, H = 130, g = 34, d = 8, h = 10, b = 22;
    const maxN = Math.max(10, ...courses.map((c) => c.lancers));
    const lmax = Math.log10(maxN);
    const toutes = courses.flatMap((c) => c.points.map((p) => p[1]));
    const ecartMax = Math.max(o.moyenne * 0.5, ...toutes.map((y) => Math.abs(y - o.moyenne))) || 1;
    const X = (n) => g + (Math.log10(n) / lmax) * (L - g - d);
    const Y = (y) => h + (H - h - b) * (0.5 - (y - o.moyenne) / (2 * ecartMax));
    let s = `<svg viewBox="0 0 ${L} ${H}" class="courbe-svg" role="img" aria-label="La moyenne des lancers au fil des lancers">`;
    s += `<line x1="${g}" x2="${L - d}" y1="${Y(o.moyenne)}" y2="${Y(o.moyenne)}" class="courbe-exacte"/>`;
    s += `<text x="${g - 4}" y="${Y(o.moyenne) + 4}" text-anchor="end" class="courbe-txt">${nombre(o.moyenne, 1)}</text>`;
    for (let k = 0; k <= lmax + 1e-9; k++) {
      s += `<text x="${X(10 ** k)}" y="${H - 6}" text-anchor="middle" class="courbe-txt">${nombre(10 ** k)}</text>`;
    }
    courses.forEach((c, i) => {
      if (c.points.length < 1) return;
      const pts = c.points.map(([n, y]) => `${X(n).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="${COULEURS_COURSES[i]}" stroke-width="2.5"/>`;
    });
    return `${s}</svg><div class="etiquette">La moyenne au fil du temps (à droite : beaucoup de ${o.unite[1]}). Le trait pointillé est la moyenne exacte.</div>`;
  }

  function unLancer(c) {
    const t = source.tirer(Math.random);
    const v = colonneDe(t.valeur);
    c.comptes.set(v, (c.comptes.get(v) || 0) + 1);
    c.lancers++;
    c.somme += t.valeur;
    c.dernier = t;
    if (o.courbe) {
      const der = c.points.length ? c.points[c.points.length - 1][0] : 0;
      if (c.lancers <= 20 || c.lancers >= der * 1.04) c.points.push([c.lancers, c.somme / c.lancers]);
    }
    return t;
  }

  /** Lance n fois dans chaque course (avec une petite animation) */
  async function lancer(n) {
    if (occupe) return;
    occupe = true;
    racine.classList.add('occupe');
    const etapes = n === 1 ? 1 : n <= 10 ? n : n <= 100 ? 10 : 20;
    const parEtape = Math.ceil(n / etapes);
    let faits = 0;
    while (faits < n) {
      const k = Math.min(parEtape, n - faits);
      for (const c of courses) for (let j = 0; j < k; j++) unLancer(c);
      faits += k;
      dessiner();
      if (faits < n) await new Promise((r) => setTimeout(r, n <= 10 ? 70 : 35));
    }
    for (const c of courses) {
      const t = c.noeuds.tirage.firstChild;
      if (t) { t.classList.remove('secoue'); void t.offsetWidth; t.classList.add('secoue'); }
    }
    message(n);
    occupe = false;
    racine.classList.remove('occupe');
    o.surLancer && o.surLancer(info(n));
  }

  function info(n) {
    const c0 = courses[0];
    return {
      n, lancers: c0.lancers, dernier: c0.dernier, colonne: c0.dernier ? colonneDe(c0.dernier.valeur) : null,
      pari, enTete: courses.map(enTete), ecarts: courses.map((c) => ecartEnMots(ecartDe(c), c.lancers)),
      ecart: ecartDe(c0), courses: courses.map((c) => ({ lancers: c.lancers, comptes: c.comptes, moyenne: c.lancers ? c.somme / c.lancers : null })),
    };
  }

  function message(n) {
    const c0 = courses[0];
    let html = '';
    if (n === 1 && c0.lancers === 1) {
      const v = colonneDe(c0.dernier.valeur);
      html = `${o.unite[2]} : <b>${etiquette(v)}</b>.`;
      if (pari !== null) html += pari === v ? ' Ton pari tombe pile !' : ' Pas ton pari… mais un seul lancer, c\'est imprévisible.';
    } else if (courses.length === 1) {
      const t = enTete(c0);
      html = `Après ${nombre(c0.lancers)} ${o.unite[1]}, en tête : <b>${t.map(etiquette).join(', ')}</b>.`;
      if (pari !== null) html += t.includes(pari) ? ' ✔ C\'est ton pari !' : ` Ton pari (${etiquette(pari)}) n'est pas en tête.`;
    } else {
      html = `En tête : ${courses.map((c, i) => `<span class="pastille-course" style="--couleur-course:${COULEURS_COURSES[i]}">${enTete(c).map(etiquette).join(', ')}</span>`).join(' ')}`;
      const pareil = courses.every((c) => enTete(c).join() === enTete(c0).join());
      html += pareil ? ' — les 4 courses sont d\'accord.' : ' — les courses ne sont pas d\'accord.';
    }
    zoneMessage.innerHTML = html;
  }

  function remettre() {
    courses = Array.from({ length: courses.length || o.courses }, (_, i) => nouvelleCourse(i));
    zoneMessage.innerHTML = '';
    construire();
  }
  function mettreCourses(k) { courses = Array.from({ length: k }, (_, i) => nouvelleCourse(i)); zoneMessage.innerHTML = ''; construire(); }
  function changerSource(s, autres = {}) { source = s; Object.assign(o, autres); if (pari !== null && !s.valeurs.includes(pari)) pari = null; remettre(); }
  function parier(v) {
    pari = v;
    dessiner();
    o.surPari && o.surPari(v);
  }

  /** Ajoute un tirage fait ailleurs (ex. une partie jouée lancer par lancer) dans la première course */
  function ajouter(t) {
    const c = courses[0];
    const v = colonneDe(t.valeur);
    c.comptes.set(v, (c.comptes.get(v) || 0) + 1);
    c.lancers++; c.somme += t.valeur; c.dernier = t;
    if (o.courbe) c.points.push([c.lancers, c.somme / c.lancers]);
    dessiner();
    message(1);
    o.surLancer && o.surLancer(info(1));
  }

  const api = {
    racine, lancer, ajouter, remettre, changerSource, mettreCourses, parier,
    surligner(fn) { surligner = fn; dessiner(); },
    reglerMoyenne(m) { o.moyenne = m; dessiner(); },
    etat: () => info(0),
    get source() { return source; },
    get pari() { return pari; },
    courses: () => courses,
    dessiner,
  };
  courses = Array.from({ length: o.courses }, (_, i) => nouvelleCourse(i));
  construire();
  return api;
}

/** Pourcentage observé d'une course pour un test (utile aux bilans) */
export function partObservee(course, test) {
  if (!course.lancers) return null;
  let n = 0;
  for (const [v, c] of course.comptes) if (test(v)) n += c;
  return n / course.lancers;
}
export { pourcent };
