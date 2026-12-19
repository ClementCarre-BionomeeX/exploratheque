// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli du livre « Fractions et pourcentages » : six vues, une seule visible à la fois.
//   des       les faces d'un dé à toucher (qui gagnent ?) + la même chance en tablette, en fraction, en %
//   decoupe   une tablette ou une pizza à découper et colorier ; recouper / regrouper (fractions égales)
//   comparer  deux paris côte à côte sur la même règle de 0 % à 100 %
//   grille    100 cases à colorier au doigt (ou une valeur montrée), + la règle fraction / virgule / %
//   associer  relier une fraction, un dessin et un pourcentage
//   histoire  une frise : qui a écrit les fractions et le signe %
import { el, simplifier, fractionHTML, nombre, chancesSur, melanger } from '../../../commun/outils.js';
import { comparer, memeBas, pourcentTexte, decimalTexte, decompte, surCent } from './calculs.js';
import { aideLecture } from '../../graphiques/lecture.js';

const NS = 'http://www.w3.org/2000/svg';
function svg(nom, attrs = {}, ...enfants) {
  const n = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) n.setAttribute(k, v);
  for (const e of enfants) if (e) n.append(e);
  return n;
}
/** Fraction empilée SANS simplifier (pour montrer 2/12 tel quel) */
export const brute = (n, d) => fractionHTML(n, d, { simplifiee: false });
/** « 2/12 = 1/6 » si ça se simplifie, sinon « 1/6 » */
export function fractionEtSimple(n, d) {
  const s = simplifier(n, d);
  return s.d === d ? brute(n, d) : `${brute(n, d)} = ${fractionHTML(n, d)}`;
}
/** « 1/4 = 25 % » ou « 1/6 ≈ 16,7 % » */
export const fractionPourcent = (n, d) => `${fractionHTML(n, d)} ${pourcentTexte(n, d).startsWith('≈') ? '' : '= '}${pourcentTexte(n, d)}`;

// =====================================================================
//  Une forme découpée en parts : tablette (barre) ou pizza
// =====================================================================
/** Dessin SVG d'une forme coupée en d parts ; pris = ensemble des parts colorées.
 *  surPart(i) : rend les parts touchables. groupes : trait épais tous les `groupes` parts (montre un regroupement). */
export function dessinForme({ forme = 'barre', d, pris = new Set(), surPart = null, groupes = 1, largeur = 300, classe = '' }) {
  const parts = [];
  let s;
  if (forme === 'pizza') {
    const R = 70, c = 76;
    s = svg('svg', { viewBox: '0 0 152 152', class: `frac-forme pizza ${classe}`, role: 'img', 'aria-label': `pizza coupée en ${d} parts, ${pris.size} colorées` });
    s.append(svg('circle', { cx: c, cy: c, r: R + 4, class: 'croute' }));
    for (let i = 0; i < d; i++) {
      let p;
      if (d === 1) p = svg('circle', { cx: c, cy: c, r: R });
      else {
        const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
        const x0 = c + R * Math.cos(a0), y0 = c + R * Math.sin(a0), x1 = c + R * Math.cos(a1), y1 = c + R * Math.sin(a1);
        p = svg('path', { d: `M${c},${c} L${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 ${d === 2 ? 0 : (a1 - a0 > Math.PI ? 1 : 0)} 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z` });
        const am = (a0 + a1) / 2; // un point bien dans la part (pour viser au doigt, et pour les tests)
        p.dataset.cx = (c + 0.62 * R * Math.cos(am)).toFixed(1); p.dataset.cy = (c + 0.62 * R * Math.sin(am)).toFixed(1);
      }
      if (d === 1) { p.dataset.cx = c; p.dataset.cy = c; }
      parts.push(p);
    }
    for (const [i, p] of parts.entries()) { p.setAttribute('class', `part${pris.has(i) ? ' pris' : ''}`); p.dataset.i = i; s.append(p); }
    if (groupes > 1 && d > 1) for (let g = 0; g < d; g += groupes) {
      const a = (g / d) * 2 * Math.PI - Math.PI / 2;
      s.append(svg('line', { x1: c, y1: c, x2: (c + R * Math.cos(a)).toFixed(2), y2: (c + R * Math.sin(a)).toFixed(2), class: 'groupe' }));
    }
  } else {
    const H = 90, L = largeur;
    s = svg('svg', { viewBox: `0 0 ${L + 8} ${H + 8}`, class: `frac-forme barre ${classe}`, role: 'img', 'aria-label': `tablette coupée en ${d} parts, ${pris.size} colorées` });
    for (let i = 0; i < d; i++) {
      const p = svg('rect', { x: (4 + (i * L) / d).toFixed(2), y: 4, width: (L / d).toFixed(2), height: H, rx: d > 16 ? 1 : 4 });
      p.dataset.cx = (4 + ((i + 0.5) * L) / d).toFixed(1); p.dataset.cy = 4 + H / 2;
      p.setAttribute('class', `part${pris.has(i) ? ' pris' : ''}`); p.dataset.i = i;
      parts.push(p); s.append(p);
    }
    if (groupes > 1) for (let g = 0; g <= d; g += groupes) { const x = 4 + (g * L) / d; s.append(svg('line', { x1: x, x2: x, y1: 2, y2: H + 6, class: 'groupe' })); }
  }
  if (surPart) {
    s.classList.add('touchable');
    for (const p of parts) p.addEventListener('click', () => surPart(Number(p.dataset.i)));
  }
  return s;
}

/** Une jauge de 0 % à 100 %, coupée en d parts dont n colorées (pour comparer deux chances) */
function jauge(n, d, { montrerParts = true } = {}) {
  const L = 300;
  const s = svg('svg', { viewBox: `0 0 ${L + 8} 38`, class: 'frac-jauge', role: 'img', 'aria-label': `${n} parts sur ${d}` });
  s.append(svg('rect', { x: 4, y: 4, width: L, height: 30, class: 'fond' }));
  s.append(svg('rect', { x: 4, y: 4, width: ((L * n) / d).toFixed(2), height: 30, class: 'plein' }));
  if (montrerParts && d <= 60) for (let i = 1; i < d; i++) { const x = 4 + (i * L) / d; s.append(svg('line', { x1: x, x2: x, y1: 4, y2: 34, class: 'coupe' })); }
  s.append(svg('rect', { x: 4, y: 4, width: L, height: 30, class: 'bord' }));
  return s;
}
/** La règle sous les jauges : 0 %, 25 %, 50 %, 75 %, 100 % */
function regleJauge() {
  const L = 300;
  const s = svg('svg', { viewBox: `0 0 ${L + 8} 22`, class: 'frac-regle-jauge', 'aria-hidden': 'true' });
  s.append(svg('line', { x1: 4, x2: L + 4, y1: 3, y2: 3, class: 'axe' }));
  [0, 25, 50, 75, 100].forEach((p) => {
    const x = 4 + (L * p) / 100;
    s.append(svg('line', { x1: x, x2: x, y1: 0, y2: 7, class: 'axe' }));
    s.append(svg('text', { x, y: 19, 'text-anchor': p === 0 ? 'start' : p === 100 ? 'end' : 'middle' }, document.createTextNode(`${p} %`)));
  });
  return s;
}

// =====================================================================
//  Les faces d'un dé
// =====================================================================
const POINTS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
function faceDe(v, faces) {
  if (faces === 6) {
    const s = svg('svg', { viewBox: '0 0 60 60', class: 'frac-points', 'aria-hidden': 'true' });
    for (const [x, y] of POINTS[v]) s.append(svg('circle', { cx: 14 + x * 16, cy: 14 + y * 16, r: 5.5 }));
    return s;
  }
  return el('b', {}, String(v));
}

// =====================================================================
//  L'appli
// =====================================================================
export function monterAppli(zone, livre) {
  const app = { livre };
  const racine = el('div', { class: 'frac-app' });
  zone.append(racine);
  const vues = {};
  app.montrer = (nom) => { for (const [k, v] of Object.entries(vues)) v.classList.toggle('cache', k !== nom); app.vue = nom; };

  // ---------- Consigne commune aux défis ----------
  // Hypothèse d'abord (19/12) : on fait tout, puis « 🔒 Je vérifie » UNE fois ; pas de « bravo / pas encore » en direct.
  const consigne = () => {
    const texte = el('div', { class: 'consigne frac-consigne' });
    const verif = el('button', { class: 'principal frac-verif cache', onclick: () => verif.quand && verif.quand() }, '🔒 Je vérifie');
    const suite = el('button', { class: 'vert cache', onclick: () => suite.quand && suite.quand() }, 'Défi suivant ▶');
    return { boite: el('div', { class: 'rangee frac-defi cache' }, texte, verif, suite), texte, suite, verif };
  };

  // ======================= Vue « dés » =======================
  {
    const d = app.des = { faces: 6, gagne: new Set() };
    const choix = el('div', { class: 'rangee choix-boutons' }, el('span', { class: 'etiquette' }, 'Le dé :'),
      ...[4, 6, 8, 12, 20].map((f) => el('button', { class: 'petit', 'data-faces': f, onclick: () => app.desRegler(f) }, `D${f}`)));
    const faces = el('div', { class: 'frac-faces' });
    const image = el('div', { class: 'frac-image-des' });
    const lecture = el('div', { class: 'frac-lecture' });
    vues.des = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'Les faces du dé : lesquelles gagnent ?'),
      choix,
      el('p', { class: 'frac-note' }, 'Touche une face pour dire qu\'elle gagne (elle devient orange). Touche-la encore pour l\'enlever.'),
      faces,
      el('p', { class: 'frac-note' }, 'La même chose en tablette : une part par face, les parts orange sont les faces qui gagnent.'),
      image, lecture);
    app.desRegler = (f, gagnantes = []) => {
      d.faces = f; d.gagne = new Set(gagnantes);
      for (const b of choix.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.faces) === f));
      app.desDessiner();
    };
    app.desDessiner = () => {
      faces.replaceChildren(...Array.from({ length: d.faces }, (_, i) => {
        const v = i + 1;
        return el('button', { class: `frac-face d${d.faces}${d.gagne.has(v) ? ' gagne' : ''}`, 'data-v': v, 'aria-pressed': String(d.gagne.has(v)), title: `face ${v}`,
          onclick: () => { if (d.gagne.has(v)) d.gagne.delete(v); else d.gagne.add(v); app.desDessiner(); livre.signaler('faces', { n: d.gagne.size, d: d.faces }); } },
        faceDe(v, d.faces));
      }));
      image.replaceChildren(dessinForme({ forme: 'barre', d: d.faces, pris: new Set([...d.gagne].map((v) => v - 1)) }));
      const n = d.gagne.size;
      lecture.innerHTML = n === 0
        ? `Aucune face ne gagne : <b>0 chance sur ${d.faces}</b>, c'est impossible (0 %).`
        : `<span class="frac-gros">${fractionEtSimple(n, d.faces)}</span> <span>${n} face${n > 1 ? 's' : ''} qui gagne${n > 1 ? 'nt' : ''} sur ${d.faces} faces : <b>${chancesSur(n, d.faces)}</b>, soit ${pourcentTexte(n, d.faces)}.</span>`;
    };
    app.desRegler(6);
  }

  // ======================= Vue « découpe » =======================
  {
    const c = app.dec = { forme: 'barre', d: 4, pris: new Set(), modele: null };
    const formes = el('div', { class: 'rangee choix-boutons' }, el('span', { class: 'etiquette' }, 'Forme :'),
      el('button', { class: 'petit', 'data-forme': 'barre', onclick: () => { c.forme = 'barre'; app.decDessiner(); } }, '🍫 Tablette'),
      el('button', { class: 'petit', 'data-forme': 'pizza', onclick: () => { c.forme = 'pizza'; app.decDessiner(); } }, '🍕 Pizza'));
    const nb = el('b', { class: 'frac-nb-parts' });
    const moins = el('button', { class: 'petit', 'aria-label': 'une part de moins', onclick: () => app.decParts(c.d - 1) }, '−');
    const plus = el('button', { class: 'petit', 'aria-label': 'une part de plus', onclick: () => app.decParts(c.d + 1) }, '+');
    const parts = el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, 'Parts :'), moins, nb, plus);
    const btnRecouper2 = el('button', { class: 'petit', onclick: () => app.recouper(2) }, '✂ Recouper chaque part en 2');
    const btnRecouper3 = el('button', { class: 'petit', onclick: () => app.recouper(3) }, '✂ en 3');
    const btnRegrouper = el('button', { class: 'petit', onclick: () => app.regrouper() }, '🧲 Regrouper');
    const btnVider = el('button', { class: 'petit', onclick: () => { c.pris.clear(); app.decDessiner(); app.decChange(); } }, 'Tout effacer');
    const outils = el('div', { class: 'rangee frac-outils' }, btnRecouper2, btnRecouper3, btnRegrouper, btnVider);
    const modele = el('div', { class: 'frac-modele cache' });
    const forme = el('div', { class: 'frac-forme-boite' });
    const lecture = el('div', { class: 'frac-lecture' });
    const def = consigne();
    app.decDefi = def;
    vues.decoupe = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'Découpe et colorie'),
      def.boite, modele,
      el('div', { class: 'frac-reglages' }, formes, parts),
      el('p', { class: 'frac-note' }, 'Touche une part pour la colorier (orange = les parts qu\'on prend).'),
      forme, outils, lecture);
    app.decLecture = lecture;
    /** Fige la découpe (après « 🔒 Je vérifie ») : plus de parts à toucher, plus de − / + */
    app.decFiger = (oui) => { c.fige = oui; app.decDessiner(); };
    app.decParts = (k) => {
      if (c.fige) return;
      k = Math.max(1, Math.min(12, k));
      c.d = k; c.pris = new Set([...c.pris].filter((i) => i < k)); c.groupes = 1;
      app.decDessiner(); app.decChange();
    };
    app.decRegler = ({ forme: f = c.forme, d: dd = c.d, pris = [], modele: m = null, outils: o = true } = {}) => {
      c.forme = f; c.d = dd; c.pris = new Set(pris); c.modele = m; c.groupes = 1;
      outils.classList.toggle('cache', !o);
      app.decDessiner();
    };
    app.recouper = (k) => {
      if (c.d * k > 36) { livre.dire('Les parts deviendraient trop petites pour les toucher : 36 parts au plus.', 'attention'); return; }
      const avant = { n: c.pris.size, d: c.d };
      const p = new Set();
      for (const i of c.pris) for (let j = 0; j < k; j++) p.add(i * k + j);
      c.d *= k; c.pris = p; c.groupes = k;
      app.decDessiner();
      livre.signaler('recoupe', { avant, apres: { n: c.pris.size, d: c.d }, k });
    };
    /** Regroupe les parts par le plus petit nombre qui divise le haut ET le bas. Les parts colorées sont d'abord rangées au début. */
    app.regrouper = () => {
      const n = c.pris.size;
      let k = 0;
      for (let q = 2; q <= c.d; q++) if (c.d % q === 0 && n % q === 0) { k = q; break; }
      if (!k) { livre.dire(`On ne peut plus regrouper : aucun nombre (à part 1) ne divise à la fois ${n} et ${c.d}. La fraction est déjà la plus simple possible.`, 'attention'); livre.signaler('regroupe', null); return; }
      const avant = { n, d: c.d };
      c.d /= k; c.pris = new Set(Array.from({ length: n / k }, (_, i) => i)); c.groupes = 1;
      app.decDessiner();
      livre.signaler('regroupe', { avant, apres: { n: c.pris.size, d: c.d }, k });
    };
    app.decDessiner = () => {
      for (const b of formes.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.forme === c.forme));
      nb.textContent = String(c.d);
      moins.disabled = c.fige || c.d <= 1; plus.disabled = c.fige || c.d >= 12;
      forme.replaceChildren(dessinForme({ forme: c.forme, d: c.d, pris: c.pris, groupes: c.groupes || 1,
        surPart: c.fige ? null : (i) => { if (c.pris.has(i)) c.pris.delete(i); else c.pris.add(i); c.groupes = 1; app.decDessiner(); app.decChange(); } }));
      if (c.modele) {
        modele.classList.remove('cache');
        modele.replaceChildren(el('div', { class: 'frac-note' }, 'Le modèle :'), dessinForme({ forme: c.forme, d: c.modele.d, pris: new Set(Array.from({ length: c.modele.n }, (_, i) => i)), classe: 'petite' }),
          el('span', { class: 'frac-gros', html: brute(c.modele.n, c.modele.d) }));
      } else modele.classList.add('cache');
      const n = c.pris.size;
      lecture.innerHTML = `<span class="frac-gros">${fractionEtSimple(n, c.d)}</span> <span><b>${n}</b> part${n > 1 ? 's' : ''} colorée${n > 1 ? 's' : ''} sur <b>${c.d}</b> part${c.d > 1 ? 's' : ''}. Le nombre du bas compte toutes les parts, celui du haut les parts prises. En pourcentage : ${pourcentTexte(n, c.d)}.</span>`;
      btnRegrouper.disabled = c.d === 1;
    };
    app.decChange = () => livre.signaler('decoupe', { n: c.pris.size, d: c.d, forme: c.forme });
    app.decRegler({ forme: 'barre', d: 4, pris: [0, 1, 2] });
  }

  // ======================= Vue « comparer » =======================
  {
    const c = app.cmp = { a: null, b: null, bonnes: 0, jouees: 0, revele: false };
    const ligne = (cote) => {
      const titre = el('div', { class: 'frac-pari-titre' });
      const detail = el('div', { class: 'frac-pari-detail' });
      const g = el('div', { class: 'frac-pari-jauge' });
      return { boite: el('div', { class: `frac-pari frac-pari-${cote}` }, el('span', { class: 'frac-lettre' }, cote.toUpperCase()), el('div', { class: 'frac-pari-corps' }, titre, g, detail)), titre, detail, g };
    };
    const A = ligne('a'), B = ligne('b');
    const regle = el('div', { class: 'frac-pari-regle' }, el('span', { class: 'frac-lettre vide' }), el('div', { class: 'frac-pari-corps' }, regleJauge()));
    const reponses = el('div', { class: 'rangee frac-reponses' },
      el('button', { 'data-choix': 'a', onclick: () => app.cmpRepondre('a') }, 'A est meilleur'),
      el('button', { 'data-choix': '=', onclick: () => app.cmpRepondre('=') }, 'Pareil'),
      el('button', { 'data-choix': 'b', onclick: () => app.cmpRepondre('b') }, 'B est meilleur'));
    const explication = el('div', { class: 'frac-lecture' });
    const score = el('div', { class: 'frac-score' });
    const suite = el('button', { class: 'vert cache', onclick: () => c.suite && c.suite() }, 'Pari suivant ▶');
    const aide = aideLecture([
      'Chaque barre est une <b>règle couchée</b> : tout à gauche <b>0 %</b> (jamais), tout à droite <b>100 %</b> (à chaque fois). La règle est dessinée sous les barres.',
      'Les deux barres ont <b>la même longueur</b> : c\'est le « tout ».',
      'Chaque barre est coupée en autant de parts qu\'il y a de cas (6 faces, 52 cartes…). Les parts <b>orange</b> sont les cas qui gagnent.',
      'Plus l\'orange va loin vers la droite, meilleure est la chance. Compare le bout des deux oranges !',
    ], { titre: 'Comment lire les barres' });
    vues.comparer = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'Quel pari est meilleur ?'),
      el('div', { class: 'frac-paris' }, A.boite, B.boite, regle),
      aide, reponses, explication, el('div', { class: 'rangee' }, score, suite));
    const remplir = (L, p, montrer) => {
      L.titre.innerHTML = p.icone ? `${p.icone} ${p.texte}` : `<span class="frac-gros">${brute(p.n, p.d)}</span>`;
      L.g.replaceChildren(montrer ? jauge(p.n, p.d) : jauge(0, 1, { montrerParts: false }));
      L.g.classList.toggle('mystere', !montrer);
      L.detail.innerHTML = montrer ? `${p.quoi ? `${decompte(p)} : ` : ''}${fractionEtSimple(p.n, p.d)} ${pourcentTexte(p.n, p.d).startsWith('≈') ? '' : '='} ${pourcentTexte(p.n, p.d)}` : '';
    };
    /** Pose deux chances. opts.cacher : jauges vides tant qu'on n'a pas répondu ; opts.jeu : on compte les points */
    app.cmpPoser = (a, b, { cacher = false, jeu = false, suiteTexte = 'Pari suivant ▶' } = {}) => {
      Object.assign(c, { a, b, revele: !cacher, jeu });
      remplir(A, a, !cacher); remplir(B, b, !cacher);
      reponses.classList.toggle('cache', !cacher);
      for (const bt of reponses.querySelectorAll('button')) { bt.disabled = false; bt.classList.remove('bon', 'faux'); }
      explication.innerHTML = cacher ? 'Choisis d\'abord, sans calculer si tu veux. Les barres se dévoilent après.' : app.cmpExplication();
      suite.classList.add('cache'); suite.textContent = suiteTexte;
      score.classList.toggle('cache', !jeu);
    };
    app.cmpExplication = () => {
      const { a, b } = c;
      const r = comparer(a, b);
      const [x, y] = memeBas(a, b);
      const verdict = r === 0 ? 'C\'est <b>pareil</b> !' : `<b>${r > 0 ? 'A' : 'B'}</b> est meilleur.`;
      const sa = simplifier(a.n, a.d), sb = simplifier(b.n, b.d);
      let comment;
      if (sa.d === sb.d) comment = `Même nombre en bas (${sa.d}) : on compare juste le haut, ${sa.n} et ${sb.n}.`;
      else if (sa.n === sb.n) comment = `Même nombre en haut (${sa.n}) : celle qui a le plus <b>petit</b> nombre en bas a les plus <b>grosses</b> parts.`;
      else comment = `On réécrit les deux avec le même nombre en bas : ${fractionHTML(sa.n, sa.d)} = ${brute(x.n, x.d)} et ${fractionHTML(sb.n, sb.d)} = ${brute(y.n, y.d)}. On compare ${x.n} et ${y.n}.`;
      return `${verdict} ${comment} En pourcentage : ${pourcentTexte(a.n, a.d)} contre ${pourcentTexte(b.n, b.d)}.`;
    };
    app.cmpRepondre = (choix) => {
      if (c.revele) return;
      c.revele = true;
      const r = comparer(c.a, c.b);
      const juste = (r > 0 && choix === 'a') || (r < 0 && choix === 'b') || (r === 0 && choix === '=');
      remplir(A, c.a, true); remplir(B, c.b, true);
      for (const bt of reponses.querySelectorAll('button')) {
        bt.disabled = true;
        const bon = (r > 0 && bt.dataset.choix === 'a') || (r < 0 && bt.dataset.choix === 'b') || (r === 0 && bt.dataset.choix === '=');
        if (bon) bt.classList.add('bon'); else if (bt.dataset.choix === choix) bt.classList.add('choisi');
      }
      if (c.jeu) { c.jouees++; if (juste) c.bonnes++; }
      score.textContent = `Paris tombés juste : ${c.bonnes} sur ${c.jouees}`;
      const nom = { a: 'A est meilleur', b: 'B est meilleur', '=': 'pareil' }[choix];
      explication.innerHTML = `Ton pari : <b>${nom}</b>. ${juste ? 'C\'est bien ça. ' : 'Une surprise : '}${app.cmpExplication()}`;
      suite.classList.remove('cache');
      livre.signaler('pari', { juste, bonnes: c.bonnes, jouees: c.jouees, choix: nom, reponse: { a: 'A est meilleur', b: 'B est meilleur', '=': 'pareil' }[r > 0 ? 'a' : r < 0 ? 'b' : '='] });
    };
    app.cmpSuite = (f) => { c.suite = f; };
    app.cmpRemettreScore = () => { c.bonnes = 0; c.jouees = 0; score.textContent = ''; };
  }

  // ======================= Vue « grille de 100 » =======================
  {
    const g = app.gr = { valeur: 0, partiel: 0, actif: false, total: 100 };
    const grilles = el('div', { class: 'frac-grilles' });
    const regle = el('div', { class: 'frac-regle' });
    const lecture = el('div', { class: 'frac-lecture' });
    const effacer = el('button', { class: 'petit', onclick: () => { app.grRegler({ valeur: 0, actif: true }); app.grChange(); } }, 'Tout effacer');
    const def = consigne();
    app.grDefi = def;
    const aide = aideLecture([
      'La grande grille est <b>le tout</b> : 10 lignes de 10 cases = <b>100 cases</b>.',
      'Chaque case est donc <b>1 sur 100</b>, c\'est-à-dire <b>1 %</b>. Une ligne entière : 10 cases = 10 %.',
      'Compte les cases orange : leur nombre, c\'est le pourcentage. 25 cases orange = 25 %.',
      'Une case <b>à moitié</b> orange compte pour une demi-case : quand le compte ne tombe pas juste, on colorie un morceau de case.',
      'Sous la grille, <b>la règle</b> va de « rien » (à gauche) à « tout » (à droite). Elle donne la même place en trois écritures : en fraction, en nombre à virgule et en %. Le triangle ▼ montre où on en est.',
    ], { titre: 'Comment lire la grille et la règle' });
    vues.grille = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'La grille de 100 cases'),
      def.boite,
      el('p', { class: 'frac-note frac-note-actif' }, 'Touche des cases pour les colorier, ou glisse le doigt dessus. ', effacer),
      grilles, lecture, regle, aide);
    const cases = [];
    let peindre = null;
    const nouvelleGrille = () => {
      const G = el('div', { class: 'frac-grille', role: 'group', 'aria-label': 'grille de 100 cases' });
      for (let i = 0; i < 100; i++) { const k = cases.length; const c = el('div', { class: 'frac-case', 'data-k': k }, el('i')); cases.push(c); G.append(c); }
      G.addEventListener('pointerdown', (e) => {
        if (!g.actif) return;
        const c = e.target.closest('.frac-case'); if (!c) return;
        e.preventDefault();
        peindre = !c.classList.contains('pleine');
        try { G.setPointerCapture(e.pointerId); } catch { /* rien */ }
        app.grPeindre(c);
      });
      G.addEventListener('pointermove', (e) => {
        if (peindre === null) return;
        const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('.frac-case');
        if (c) app.grPeindre(c);
      });
      const fin = () => { if (peindre !== null) { peindre = null; app.grChange(); } };
      G.addEventListener('pointerup', fin); G.addEventListener('pointercancel', fin);
      return G;
    };
    grilles.append(nouvelleGrille());
    app.grPeindre = (c) => {
      if (c.classList.contains('pleine') === peindre) return;
      c.classList.toggle('pleine', peindre);
      app.grLire();
    };
    app.grLecture = lecture; app.grRegleBoite = regle;
    /** Fige la grille (après « 🔒 Je vérifie ») : les cases ne se colorient plus */
    app.grFiger = (oui) => { g.actif = !oui; vues.grille.classList.toggle('peinture', !oui); };
    app.grCompte = () => cases.filter((c) => c.classList.contains('pleine')).length;
    /** valeur en cases (peut être décimale : 16,67 → 16 cases pleines et 2/3 de case) ; jusqu'à 200 (deux grilles) */
    app.grRegler = ({ valeur = 0, actif = false, n = null, d = null } = {}) => {
      const deux = valeur > 100;
      while (deux && cases.length < 200) grilles.append(nouvelleGrille());
      [...grilles.children].forEach((G, i) => G.classList.toggle('cache', i > 0 && !deux));
      g.actif = actif; g.fraction = n !== null ? { n, d } : null;
      vues.grille.classList.toggle('peinture', actif);
      cases.forEach((c, k) => {
        const plein = Math.min(1, Math.max(0, valeur - k));
        c.classList.toggle('pleine', plein >= 1 - 1e-9);
        c.firstChild.style.width = plein > 1e-9 && plein < 1 - 1e-9 ? `${(plein * 100).toFixed(1)}%` : '';
      });
      g.valeur = valeur;
      app.grLire();
    };
    app.grLire = () => {
      const v = g.actif ? app.grCompte() : g.valeur;
      const n = g.fraction ? g.fraction.n : v, d = g.fraction ? g.fraction.d : 100;
      const entier = Math.abs(v - Math.round(v)) < 1e-9;
      if (g.fraction) {
        const sc = surCent(n, d);
        lecture.innerHTML = `<span class="frac-gros">${fractionHTML(n, d)}</span> <span>${sc !== null
          ? `= ${brute(sc, 100)} : <b>${nombre(sc)} cases sur 100</b>, donc <b>${nombre(sc)} %</b>. En nombre à virgule : ${decimalTexte(n, d)}.`
          : `ne tombe pas juste sur 100 : ${n} ÷ ${d} ${decimalTexte(n, d, 4)}… donc ${nombre(Math.floor(v))} cases pleines et un morceau de case : <b>${pourcentTexte(n, d)}</b>.`}</span>`;
      } else {
        lecture.innerHTML = `<span class="frac-gros">${entier ? brute(Math.round(v), 100) : ''}</span> <span><b>${nombre(v, 2)} case${v > 1 ? 's' : ''} sur 100</b> = <b>${nombre(v, 2)} %</b>${entier && v > 0 && v <= 100 && simplifier(v, 100).d !== 100 ? ` = ${fractionHTML(v, 100)} en plus simple` : ''}. En nombre à virgule : ${nombre(v / 100, 4)}.</span>`;
      }
      app.grRegle(v / 100);
    };
    app.grChange = () => livre.signaler('grille', { cases: app.grCompte() });
    // La règle : 0 → 1, avec trois écritures
    app.grRegle = (x) => {
      const L = 300, g0 = 78, max = x > 1 ? 2 : 1;
      const X = (t) => g0 + (t / max) * L;
      const s = svg('svg', { viewBox: `0 0 ${g0 + L + 26} 92`, class: 'frac-regle-svg', role: 'img', 'aria-label': `règle de 0 à ${max} : la valeur est ${nombre(x * 100, 1)} %` });
      s.append(svg('rect', { x: g0, y: 30, width: (L * Math.min(x, max)) / max, height: 12, class: 'plein' }));
      s.append(svg('line', { x1: g0, x2: g0 + L, y1: 42, y2: 42, class: 'axe' }));
      const reperes = max === 1 ? [[0, '0', '0', '0 %'], [0.25, '1/4', '0,25', '25 %'], [0.5, '1/2', '0,5', '50 %'], [0.75, '3/4', '0,75', '75 %'], [1, '1', '1', '100 %']]
        : [[0, '0', '0', '0 %'], [0.5, '1/2', '0,5', '50 %'], [1, '1', '1', '100 %'], [1.5, '3/2', '1,5', '150 %'], [2, '2', '2', '200 %']];
      [['en fraction', 'r-frac', 60], ['à virgule', 'r-dec', 74], ['en %', 'r-pc', 88]].forEach(([t, c, y]) => s.append(svg('text', { x: g0 - 24, y, class: `${c} r-nom`, 'text-anchor': 'end' }, document.createTextNode(t))));
      for (const [t, fr, dec, pc] of reperes) {
        s.append(svg('line', { x1: X(t), x2: X(t), y1: 36, y2: 48, class: 'axe' }));
        s.append(svg('text', { x: X(t), y: 60, class: 'r-frac', 'text-anchor': 'middle' }, document.createTextNode(fr)));
        s.append(svg('text', { x: X(t), y: 74, class: 'r-dec', 'text-anchor': 'middle' }, document.createTextNode(dec)));
        s.append(svg('text', { x: X(t), y: 88, class: 'r-pc', 'text-anchor': 'middle' }, document.createTextNode(pc)));
      }
      const xm = X(Math.min(x, max));
      s.append(svg('path', { d: `M${xm - 7},10 L${xm + 7},10 L${xm},24 Z`, class: 'marque' }));
      s.append(svg('text', { x: xm, y: 8, class: 'r-val', 'text-anchor': 'middle' }, document.createTextNode(`${nombre(x * 100, 1)} %`)));
      regle.replaceChildren(s);
    };
    app.grRegler({ valeur: 25 });
  }

  // ======================= Vue « associer » =======================
  {
    const a = app.as = { manche: 0, choix: {}, trouves: 0 };
    const colonnes = { f: el('div', { class: 'frac-col' }), i: el('div', { class: 'frac-col' }), p: el('div', { class: 'frac-col' }) };
    const lecture = el('div', { class: 'frac-lecture' });
    const suite = el('button', { class: 'vert cache', onclick: () => a.suite && a.suite() }, 'Manche suivante ▶');
    const verif = el('button', { class: 'principal frac-verif cache', onclick: () => app.asVerifier() }, '🔒 Je vérifie');
    vues.associer = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'Trouve les trios'),
      el('p', { class: 'frac-note' }, 'Touche une fraction, puis le dessin et le pourcentage qui valent la même chose. Pose les 4 trios, puis vérifie.'),
      el('div', { class: 'frac-associer' },
        el('div', { class: 'frac-col-titre' }, 'Fraction'), el('div', { class: 'frac-col-titre' }, 'Dessin'), el('div', { class: 'frac-col-titre' }, 'Pourcentage'),
        colonnes.f, colonnes.i, colonnes.p),
      lecture, el('div', { class: 'rangee' }, verif, suite));
    app.asManche = (lignes) => {
      a.lignes = lignes; a.choix = {}; a.trios = []; a.verifie = false;
      suite.classList.add('cache'); verif.classList.add('cache'); lecture.textContent = 'Touche une fraction, un dessin et un pourcentage : ils forment un trio (numéroté).';
      const valeur = (x) => x.n / x.d;
      colonnes.f.replaceChildren(...melanger(lignes.map((x, k) => ({ x, k }))).map(({ x, k }) => el('button', { class: 'frac-tuile', 'data-col': 'f', 'data-k': k, html: brute(x.n, x.d), onclick: (e) => app.asChoisir('f', k, e.currentTarget) })));
      colonnes.i.replaceChildren(...melanger(lignes.map((x, k) => ({ x, k }))).map(({ x, k }) => {
        const s = simplifier(x.n, x.d);
        const b = el('button', { class: 'frac-tuile', 'data-col': 'i', 'data-k': k, 'aria-label': `dessin : ${s.n} parts colorées sur ${s.d}`, onclick: (e) => app.asChoisir('i', k, e.currentTarget) });
        b.append(dessinForme({ forme: k % 2 ? 'barre' : 'pizza', d: s.d, pris: new Set(Array.from({ length: s.n }, (_, i) => i)), largeur: 160, classe: 'mini' }));
        return b;
      }));
      colonnes.p.replaceChildren(...melanger(lignes.map((x, k) => ({ x, k }))).map(({ x, k }) => el('button', { class: 'frac-tuile', 'data-col': 'p', 'data-k': k, onclick: (e) => app.asChoisir('p', k, e.currentTarget) }, pourcentTexte(x.n, x.d))));
      a.valeur = valeur;
    };
    // Hypothèse d'abord (19/12) : un trio complet est PROPOSÉ (numéroté), pas jugé tout de suite.
    // Toucher une tuile proposée défait son trio. Quand les 4 trios sont posés : « 🔒 Je vérifie », une seule fois.
    app.asChoisir = (col, k, bouton) => {
      if (a.verifie || bouton.classList.contains('trouve')) return;
      if (bouton.classList.contains('propose')) { app.asDefaire(Number(bouton.dataset.groupe)); return; }
      for (const b of colonnes[col].querySelectorAll('.choisi')) b.classList.remove('choisi');
      bouton.classList.add('choisi');
      a.choix[col] = { k, bouton };
      if (a.choix.f && a.choix.i && a.choix.p) {
        const g = [1, 2, 3, 4, 5, 6].find((x) => !a.trios.some((t) => t.g === x));
        const trio = { g, f: a.choix.f, i: a.choix.i, p: a.choix.p };
        for (const c of ['f', 'i', 'p']) { const b = trio[c].bouton; b.classList.remove('choisi'); b.classList.add('propose'); b.dataset.groupe = String(g); }
        a.trios.push(trio);
        a.choix = {};
        majVerif();
        livre.signaler('trio', { propose: a.trios.length });
      }
    };
    app.asDefaire = (g) => {
      const t = a.trios.find((x) => x.g === g);
      if (!t || a.verifie) return;
      for (const c of ['f', 'i', 'p']) { const b = t[c].bouton; b.classList.remove('propose'); delete b.dataset.groupe; }
      a.trios = a.trios.filter((x) => x !== t);
      majVerif();
    };
    function majVerif() {
      verif.classList.toggle('cache', a.trios.length !== a.lignes.length || a.verifie);
      lecture.innerHTML = a.verifie ? lecture.innerHTML : `${a.trios.length} trio${a.trios.length > 1 ? 's' : ''} proposé${a.trios.length > 1 ? 's' : ''} sur ${a.lignes.length}. ${a.trios.length === a.lignes.length ? 'Tu es sûr ? Touche « 🔒 Je vérifie ».' : 'Touche une tuile numérotée pour défaire son trio.'}`;
    }
    app.asVerifier = () => {
      if (a.verifie || a.trios.length !== a.lignes.length) return;
      a.verifie = true;
      verif.classList.add('cache');
      const val = (x) => a.lignes[x.k].n / a.lignes[x.k].d;
      const phrases = [];
      let bonnes = 0;
      for (const t of a.trios) {
        const ok = Math.abs(val(t.f) - val(t.i)) < 1e-12 && Math.abs(val(t.f) - val(t.p)) < 1e-12;
        if (ok) bonnes++;
        for (const c of ['f', 'i', 'p']) { const b = t[c].bouton; b.disabled = true; b.classList.add(ok ? 'trouve' : 'faux-trio'); }
        if (!ok) {
          const lf = a.lignes[t.f.k], li = a.lignes[t.i.k], lp = a.lignes[t.p.k];
          const si = simplifier(li.n, li.d);
          phrases.push(`Trio ${t.g} : ${brute(lf.n, lf.d)} ${pourcentTexte(lf.n, lf.d).startsWith('≈') ? '' : '='} ${pourcentTexte(lf.n, lf.d)}, le dessin montre ${si.n} part${si.n > 1 ? 's' : ''} sur ${si.d} (${pourcentTexte(li.n, li.d)}), et la tuile dit ${pourcentTexte(lp.n, lp.d)}.`);
        }
      }
      lecture.innerHTML = `${bonnes} trio${bonnes > 1 ? 's' : ''} sur ${a.lignes.length} valent bien la même chose.${phrases.length ? ` ${phrases.join(' ')} Une fraction pas simplifiée (comme ${brute(2, 8)}) vaut autant que sa fraction simplifiée (${brute(1, 4)}).` : ''}`;
      suite.classList.remove('cache');
      livre.signaler('trio-manche', { manche: a.manche, bonnes, total: a.lignes.length });
    };
    app.asSuite = (f) => { a.suite = f; };
  }

  // ======================= Vue « histoire » =======================
  {
    const etapes = [
      { quand: 'vers 1650 av. J.-C.', ou: 'Égypte', quoi: 'Le papyrus Rhind : presque toutes les fractions s\'écrivent avec des « 1 sur … » mis bout à bout.', ecrit: `${brute(2, 5)} = ${brute(1, 3)} + ${brute(1, 15)}` },
      { quand: 'vers l\'an 400', ou: 'Inde', quoi: 'Le manuscrit de Bakhshali : le nombre du haut au-dessus de celui du bas, mais sans trait.', ecrit: '<span class="frac-sans-trait"><span>3</span><span>5</span></span>' },
      { quand: 'vers l\'an 1200', ou: 'Fès (Maroc)', quoi: 'Al-Hassār : la première barre de fraction connue.', ecrit: brute(3, 5) },
      { quand: 'vers 1425', ou: 'Italie', quoi: '« per cento » (pour cent) devient « p.oo » dans un manuscrit, puis les deux o deviennent le signe %.', ecrit: '<span class="frac-cento">per cento → p.<sup>o</sup><sub>o</sub> → %</span>' },
    ];
    vues.histoire = el('section', { class: 'carte-appli frac-vue' },
      el('h3', { class: 'titre-appli' }, 'Une très vieille idée'),
      el('p', { class: 'frac-note' }, 'Une frise du temps : on la lit de haut en bas, du plus ancien au plus récent.'),
      el('ol', { class: 'frac-frise' }, ...etapes.map((e) => el('li', {},
        el('div', { class: 'frac-quand' }, el('b', {}, e.quand), el('span', {}, e.ou)),
        el('div', { class: 'frac-ecrit', html: e.ecrit }),
        el('p', {}, e.quoi)))));
  }

  racine.append(vues.des, vues.decoupe, vues.comparer, vues.grille, vues.associer, vues.histoire);
  app.montrer('des');
  return app;
}
