// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli de « Une expérience honnête » : les réglages, l'étagère de pots, les résultats, « refaire 100 fois », le juge.
import { el, nombre } from '../../../commun/outils.js';
import { poserAxe, titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { ENGRAIS, NOMBRES, REPARTITIONS, REGLAGES_HONNETES, ASSEZ, experience, repeter, tremblement, defauts, conclusion, pots as fairePots } from './jardin.js';

export const cm = (x) => `${nombre(x, 1)} cm`;
const ECHELLE = 3; // unités du dessin par cm

/** Une rangée de boutons à choix unique */
function choix(etiquette, options, surChoix) {
  const boutons = options.map(([v, t]) => el('button', { class: 'petit', 'data-v': String(v), onclick: () => surChoix(v) }, t));
  const n = el('div', { class: 'rangee je-choix' }, el('span', { class: 'etiquette' }, etiquette), ...boutons);
  n.choisir = (v) => boutons.forEach((b) => b.classList.toggle('actif', b.dataset.v === String(v)));
  n.activer = (oui) => boutons.forEach((b) => { b.disabled = !oui; });
  return n;
}

export function monterJardin(zone, livre) {
  const app = { r: { ...REGLAGES_HONNETES, engrais: 'superpousse' }, choixMoi: [], graine: 1, resultat: null, couleurSoleil: false };
  const racine = el('div', { class: 'je-app' });
  zone.append(racine);

  // ---------- réglages ----------
  const cEngrais = choix('On teste :', Object.entries(ENGRAIS).map(([k, e]) => [k, e.nom]), (v) => app.regler({ engrais: v }));
  const cTemoin = choix('Témoin :', [[true, 'oui, la moitié sans engrais'], [false, 'non, toutes ont l\'engrais']], (v) => app.regler({ temoin: v }));
  const cN = choix('Combien de plantes :', NOMBRES.map((n) => [n, String(n)]), (v) => app.regler({ n: v }));
  const cRep = choix('Qui reçoit l\'engrais :', Object.entries(REPARTITIONS), (v) => app.regler({ repartition: v }));
  const cEau = choix('Arrosage :', [[false, 'le même pour toutes'], [true, 'plus d\'eau pour celles avec engrais']], (v) => app.regler({ eauEnPlus: v }));
  const cAveugle = choix('Celui qui mesure :', [[true, '🙈 ne sait pas (pots numérotés, faux engrais au témoin)'], [false, '👀 sait lesquelles ont l\'engrais']], (v) => app.regler({ aveugle: v }));
  const pub = el('div', { class: 'je-pub' });

  // ---------- l'étagère ----------
  const etagere = el('div', { class: 'je-etagere' });
  const lectureEtagere = phraseLecture();
  const aideMoi = el('div', { class: 'etiquette cache' }, '👆 Touche les pots pour choisir ceux qui reçoivent l\'engrais (il en faut la moitié).');
  const btnLancer = el('button', { class: 'principal', onclick: () => app.lancer() }, '▶ Lancer l\'expérience (4 semaines)');
  const btnSoleil = el('button', { class: 'petit', onclick: () => app.montrerSoleil(!app.couleurSoleil) }, '');

  // ---------- résultats ----------
  const titreRes = el('div', { class: 'etiquette' }, 'Résultats : combien chaque plante a grandi');
  const nuage = el('div', { class: 'je-nuage' });
  const lectureNuage = phraseLecture();
  const aideNuage = aideLecture([
    '<b>Un point = une plante.</b> Les plantes avec engrais sont dans la colonne de gauche, les autres (le témoin) dans celle de droite.',
    '<b>La hauteur du point</b> se lit sur la règle de gauche : de combien de centimètres la plante a grandi en 4 semaines.',
    'Les points d\'une colonne sont un peu écartés sur les côtés pour ne pas se cacher les uns les autres : la position gauche-droite dans la colonne ne veut rien dire.',
    '<b>Le trait épais</b> d\'une colonne, c\'est la <b>moyenne</b> du groupe : si on partageait toute la croissance du groupe en parts égales, chaque plante aurait ça.',
    'Avec « ☀ Colorier selon le soleil », les points des pots près de la fenêtre deviennent orange, les autres bleus.',
    '<b>Touche un point</b> pour lire sa phrase.',
  ], { titre: 'Comment lire ce graphique' });
  const bilanRes = el('div', { class: 'je-bilan' });
  const juge = el('div', { class: 'je-juge' });

  // ---------- refaire 100 fois ----------
  const histo = el('div', { class: 'je-histo' });
  const lectureHisto = phraseLecture();
  const bilanHisto = el('div', { class: 'je-bilan' });
  const aideHisto = aideLecture([
    'On a refait <b>100 fois</b> ta même expérience, avec d\'autres plantes à chaque fois (le hasard change : plantes, tirage au sort, petites différences).',
    'Chaque expérience donne <b>un écart</b> : la moyenne du groupe engrais moins la moyenne du témoin. Un écart de 0 veut dire « aucune différence ».',
    '<b>Une colonne = une tranche d\'écarts</b> d\'un centimètre, écrite dessous (« 2 » veut dire : de 1,5 à 2,5 cm).',
    '<b>La hauteur</b> se lit à gauche : combien d\'expériences, sur les 100, sont tombées dans cette tranche.',
    'Les deux traits pointillés violets : le <b>tremblement du hasard</b>. Avec une expérience honnête et un engrais qui ne fait rien, 95 écarts sur 100 restent entre eux.',
    '<b>Touche une colonne</b> pour lire sa phrase.',
  ], { titre: 'Comment lire ce graphique' });
  const btnCent = el('button', { onclick: () => app.refaire100() }, '🔁 Refaire 100 fois la même expérience');

  const carteNuage = el('div', { class: 'carte-appli' }, titreRes, titreAxe('a grandi de… (en cm, en 4 semaines)', 'y'), nuage, el('div', { class: 'je-cols' }), lectureNuage, aideNuage, bilanRes, juge);
  const carteHisto = el('div', { class: 'carte-appli' }, el('div', { class: 'rangee' }, btnCent), titreAxe('combien d\'expériences (sur 100)', 'y'), histo, titreAxe('écart : engrais moins témoin (en cm)', 'x'), lectureHisto, aideHisto, bilanHisto);
  /** Faire défiler l'appli jusqu'au graphique des résultats ('nuage') ou des 100 expériences ('histo') */
  app.voir = (quoi) => { (quoi === 'histo' ? carteHisto : carteNuage).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  racine.append(
    el('div', { class: 'carte-appli je-reglages' }, el('div', { class: 'titre-appli' }, '🌱 Ton expérience'), cEngrais, pub, cTemoin, cN, cRep, cEau, cAveugle),
    el('div', { class: 'carte-appli' },
      el('div', { class: 'etiquette' }, 'L\'étagère : la fenêtre est à gauche. Les pots du haut sont au soleil, ceux du bas à l\'ombre.'),
      aideMoi, etagere, lectureEtagere, el('div', { class: 'rangee' }, btnLancer, btnSoleil)),
    carteNuage, carteHisto);

  // ---------- dessin de l'étagère ----------
  function dessinerEtagere(res) {
    const n = app.r.n, parRangee = n / 2;
    const liste = res ? res.pots : fairePots(n, app.graine);
    const traites = res ? null : app.traitesPrevus(liste);
    const L = 720, gauche = 70, largeurPot = (L - gauche - 10) / parRangee, H = 300, rang = 140;
    let s = `<svg viewBox="0 0 ${L} ${H}" class="je-svg" role="img" aria-label="L'étagère de pots, la fenêtre à gauche">`;
    s += `<rect x="0" y="0" width="58" height="${rang}" class="je-fenetre"/><text x="29" y="${rang / 2 + 4}" text-anchor="middle" class="je-soleil-txt">☀</text>`;
    s += `<text x="29" y="${rang / 2 + 30}" text-anchor="middle" class="je-mini">fenêtre</text>`;
    s += `<rect x="0" y="${rang}" width="58" height="${rang}" class="je-mur"/><text x="29" y="${rang + rang / 2 + 4}" text-anchor="middle" class="je-mini">ombre</text>`;
    for (let r = 0; r < 2; r++) s += `<rect x="${gauche - 6}" y="${(r + 1) * rang - 8}" width="${L - gauche}" height="8" class="je-planche"/>`;
    s += '</svg>';
    etagere.innerHTML = s;
    const svg = etagere.firstChild;
    const NS = 'http://www.w3.org/2000/svg';
    for (const p of liste) {
      const traite = res ? p.traite : traites.has(p.i);
      const x = gauche + p.place * largeurPot + largeurPot / 2, sol = (p.rangee + 1) * rang - 8;
      const hauteur = (p.taille0 + (res ? p.vraie : 0)) * ECHELLE;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `je-pot${traite ? ' traite' : ''}${app.r.repartition === 'moi' && app.r.temoin && !res ? ' touchable' : ''}`);
      g.setAttribute('data-i', p.i);
      const lp = Math.min(34, largeurPot - 6);
      g.innerHTML = `<line x1="${x}" x2="${x}" y1="${sol - 22}" y2="${sol - 22 - hauteur}" class="je-tige"/>`
        + `<ellipse cx="${x - 6}" cy="${sol - 22 - hauteur * 0.6}" rx="7" ry="3.5" class="je-feuille"/><ellipse cx="${x + 6}" cy="${sol - 22 - hauteur * 0.85}" rx="7" ry="3.5" class="je-feuille"/>`
        + `<circle cx="${x}" cy="${sol - 22 - hauteur}" r="4" class="je-feuille"/>`
        + `<path d="M${x - lp / 2},${sol - 24} L${x + lp / 2},${sol - 24} L${x + lp / 2 - 4},${sol} L${x - lp / 2 + 4},${sol} Z" class="je-terre"/>`
        + `<text x="${x}" y="${sol - 9}" text-anchor="middle" class="je-num">${p.i + 1}</text>`
        + (traite ? `<text x="${x}" y="${sol - 30 - hauteur}" text-anchor="middle" class="je-marque">${app.r.aveugle ? '•' : 'E'}</text>` : '');
      g.addEventListener('click', () => {
        if (!res && app.r.repartition === 'moi' && app.r.temoin) { app.basculer(p.i); return; }
        lectureEtagere.innerHTML = phrasePot(p, traite, res);
      });
      svg.append(g);
    }
    if (!res) lectureEtagere.innerHTML = app.r.temoin && app.r.repartition === 'hasard'
      ? `${n / 2} pot${n > 2 ? 's' : ''} sur ${n} recevr${n > 2 ? 'ont' : 'a'} l'engrais : on ${n > 2 ? 'les' : 'le'} tirera au sort quand tu lanceras l'expérience. Touche un pot pour lire sa fiche.`
      : app.r.temoin
      ? `${traites.size} pot${traites.size > 1 ? 's' : ''} sur ${n} recevr${traites.size > 1 ? 'ont' : 'a'} l'engrais (marqué${traites.size > 1 ? 's' : ''} ${app.r.aveugle ? '•' : 'E'} et en bleu). Touche un pot pour lire sa fiche.`
      : `Les ${n} pots recevront tous l'engrais.`;
  }
  function phrasePot(p, traite, res) {
    const ou = p.fenetre ? 'près de la fenêtre (soleil)' : 'loin de la fenêtre (ombre)';
    const debut = `Pot n° ${p.i + 1} : ${ou}, plante ${p.grande ? 'déjà grande' : 'petite'} au départ (${cm(p.taille0)}), ${traite ? 'avec engrais' : 'sans engrais'}`;
    return res ? `${debut}. Elle a grandi de <b>${cm(p.mesure)}</b> d'après la mesure.` : `${debut}.`;
  }

  app.traitesPrevus = (liste) => {
    if (!app.r.temoin) return new Set(liste.map((p) => p.i));
    if (app.r.repartition === 'moi') return new Set(app.choixMoi.filter((i) => i < app.r.n));
    if (app.r.repartition === 'hasard') return new Set(); // le tirage se fait au lancement
    // fenêtre et grandes : on peut les montrer à l'avance
    return new Set(experience(app.r, app.graine, { choixMoi: app.choixMoi }).pots.filter((p) => p.traite).map((p) => p.i));
  };
  app.basculer = (i) => {
    const k = app.choixMoi.indexOf(i);
    if (k >= 0) app.choixMoi.splice(k, 1);
    else if (app.choixMoi.filter((x) => x < app.r.n).length < app.r.n / 2) app.choixMoi.push(i);
    dessinerEtagere(null);
  };

  // ---------- résultats ----------
  function dessinerNuage(res) {
    nuage.replaceChildren();
    nuage.nextElementSibling.replaceChildren();
    if (!res) {
      // pas de résultat : ni axe, ni juge d'une expérience d'avant (sinon il restait affiché sur la page suivante)
      nuage.classList.remove('avec-axe'); juge.className = 'je-juge'; juge.innerHTML = '';
      bilanRes.innerHTML = 'Lance l\'expérience pour voir les résultats.'; lectureNuage.innerHTML = ''; return;
    }
    const groupes = app.r.temoin ? [['avec engrais', true], ['sans engrais (témoin)', false]] : [['avec engrais (toutes)', true]];
    const max = Math.max(16, ...res.pots.map((p) => p.mesure));
    poserAxe(nuage, { max, format: (x) => `${nombre(x)} cm` });
    groupes.forEach(([nom, traite], k) => {
      const membres = res.pots.filter((p) => p.traite === traite);
      const gauche = (100 / groupes.length) * k, largeur = 100 / groupes.length;
      const moy = membres.reduce((a, p) => a + p.mesure, 0) / (membres.length || 1);
      if (membres.length) nuage.append(el('div', { class: 'je-moy', style: { left: `${gauche + largeur * 0.15}%`, width: `${largeur * 0.7}%`, bottom: `${(moy / max) * 100}%` }, title: `moyenne ${cm(moy)}` }));
      membres.forEach((p, j) => {
        const dx = membres.length > 1 ? (j / (membres.length - 1) - 0.5) * largeur * 0.6 : 0;
        const point = el('button', { class: `je-point${app.couleurSoleil ? (p.fenetre ? ' soleil' : ' ombre') : ''}`, 'aria-label': `pot ${p.i + 1}`, style: { left: `${gauche + largeur / 2 + dx}%`, bottom: `${(p.mesure / max) * 100}%` },
          onclick: () => { lectureNuage.innerHTML = `${phrasePot(p, p.traite, res)}`; } });
        nuage.append(point);
      });
      nuage.nextElementSibling.append(el('div', { style: { width: `${largeur}%` } }, `${nom} : ${membres.length} plante${membres.length > 1 ? 's' : ''}, moyenne ${cm(moy)}`));
    });
    lectureNuage.innerHTML = '👆 Touche un point pour lire sa phrase.';
    bilanRes.innerHTML = app.r.temoin
      ? `Moyenne avec engrais : <b>${cm(res.moyAvec)}</b> · témoin : <b>${cm(res.moySans)}</b> → écart <b>${res.ecart >= 0 ? '+' : ''}${cm(res.ecart)}</b>`
      : `Les plantes ont grandi en moyenne de <b>${cm(res.moyAvec)}</b>. Mais combien auraient-elles grandi <b>sans</b> engrais ? Aucun moyen de le savoir.`;
    const d = defauts(app.r);
    juge.className = `je-juge ${d.length ? 'attention' : 'bon'}`;
    juge.innerHTML = d.length
      ? `<b>⚖ Le juge des expériences : ${d.length} problème${d.length > 1 ? 's' : ''}</b><ul>${d.map((x) => `<li>${x.texte}</li>`).join('')}</ul>`
      : `<b>⚖ Le juge des expériences : expérience honnête ✔</b> témoin, tirage au sort, une seule chose qui change, mesure en aveugle, ${app.r.n} plantes. Le tremblement du hasard, pour ${app.r.n} plantes, va jusqu'à environ ±${cm(tremblement(app.r.n))} : ton écart (${cm(res.ecart)}) est ${conclusion(res.ecart, app.r.n) === 'rien' ? '<b>dedans</b> : il peut venir du hasard seul' : '<b>plus grand</b> : le hasard seul ne fait presque jamais ça'}.`;
  }

  // ---------- histogramme des 100 expériences ----------
  function dessinerHisto(ecarts) {
    histo.replaceChildren();
    if (!ecarts) { histo.classList.remove('avec-axe'); bilanHisto.innerHTML = app.r.temoin ? 'Touche « Refaire 100 fois » : on verra si le résultat change d\'une fois sur l\'autre.' : 'Sans témoin, il n\'y a pas d\'écart à calculer.'; lectureHisto.innerHTML = ''; return; }
    const lo = Math.min(-6, Math.floor(Math.min(...ecarts))), hi = Math.max(8, Math.ceil(Math.max(...ecarts)));
    const compte = {};
    for (const e of ecarts) { const b = Math.round(e); compte[b] = (compte[b] || 0) + 1; }
    const max = Math.max(...Object.values(compte));
    const lim = tremblement(app.r.n);
    const largeur = 100 / (hi - lo + 1);
    poserAxe(histo, { max });
    for (let b = lo; b <= hi; b++) {
      const c = compte[b] || 0;
      const col = el('div', { class: `je-col${b === 0 ? ' zero' : ''}`, 'data-b': String(b), style: { left: `${(b - lo) * largeur}%`, width: `${largeur}%` },
        onclick: () => { lectureHisto.innerHTML = `Écart autour de ${b >= 0 ? '+' : ''}${b} cm (de ${nombre(b - 0.5, 1)} à ${nombre(b + 0.5, 1)}) : <b>${c}</b> expérience${c > 1 ? 's' : ''} sur 100. ${b === 0 ? '0 = aucune différence entre les deux groupes.' : b > 0 ? 'Le groupe engrais a l\'air meilleur.' : 'Le témoin a l\'air meilleur !'}`; } },
        el('i', { style: { height: `${(c / max) * 100}%` } }),
        el('span', {}, (hi - lo > 16 && b % 2) ? '' : String(b)));
      histo.append(col);
    }
    for (const s of [-1, 1]) histo.append(el('div', { class: 'je-limite', style: { left: `${((s * lim - lo + 0.5) / (hi - lo + 1)) * 100}%` }, title: 'tremblement du hasard' }));
    const loin = ecarts.filter((e) => e > lim).length;
    lectureHisto.innerHTML = '👆 Touche une colonne pour lire sa phrase.';
    bilanHisto.innerHTML = `Sur 100 expériences pareilles, l'engrais a eu l'air de marcher (écart plus grand que le tremblement du hasard, +${cm(lim)}) <b>${loin} fois</b>. Écarts du plus petit au plus grand : de ${cm(Math.min(...ecarts))} à ${cm(Math.max(...ecarts))}.`;
    return loin;
  }

  // ---------- actions ----------
  app.regler = (nouv, { garderResultat = false } = {}) => {
    const avant = JSON.stringify(app.r);
    Object.assign(app.r, nouv);
    cEngrais.choisir(app.r.engrais); cTemoin.choisir(app.r.temoin); cN.choisir(app.r.n); cRep.choisir(app.r.repartition); cEau.choisir(app.r.eauEnPlus); cAveugle.choisir(app.r.aveugle);
    cRep.activer(app.r.temoin); cEau.activer(app.r.temoin);
    pub.innerHTML = `Publicité : ${ENGRAIS[app.r.engrais].pub}`;
    aideMoi.classList.toggle('cache', !(app.r.repartition === 'moi' && app.r.temoin));
    btnSoleil.textContent = app.couleurSoleil ? '☀ Ne plus colorier selon le soleil' : '☀ Colorier selon le soleil';
    if (JSON.stringify(app.r) !== avant && !garderResultat) { app.resultat = null; app.ecarts = null; }
    dessinerEtagere(app.resultat);
    dessinerNuage(app.resultat);
    dessinerHisto(app.ecarts);
  };
  app.lancer = (graine) => {
    if (app.r.temoin && app.r.repartition === 'moi' && app.choixMoi.filter((i) => i < app.r.n).length !== app.r.n / 2) {
      livre.dire(`Choisis d'abord ${app.r.n / 2} pots qui recevront l'engrais (touche-les sur l'étagère).`, 'attention');
      return null;
    }
    app.graine = graine || app.graine + 1;
    app.resultat = experience(app.r, app.graine, { effet: ENGRAIS[app.r.engrais].effet, choixMoi: app.choixMoi });
    etagere.classList.remove('pousse'); void etagere.offsetWidth; etagere.classList.add('pousse');
    dessinerEtagere(app.resultat);
    dessinerNuage(app.resultat);
    livre.signaler('experience', { res: app.resultat, r: { ...app.r }, defauts: defauts(app.r) });
    return app.resultat;
  };
  app.refaire100 = (graine = 77) => {
    if (!app.r.temoin) { dessinerHisto(null); return null; }
    app.ecarts = repeter(app.r, 100, graine, { effet: ENGRAIS[app.r.engrais].effet, choixMoi: app.choixMoi });
    const loin = dessinerHisto(app.ecarts);
    livre.signaler('cent', { ecarts: app.ecarts, loin, r: { ...app.r } });
    return { ecarts: app.ecarts, loin };
  };
  app.montrerSoleil = (v) => { app.couleurSoleil = v; app.regler({}, { garderResultat: true }); };
  /** Le juge de la conclusion : reponse = 'oui' | 'rien' | 'savoir' */
  /** Le bouton « Refaire 100 fois » attend une prédiction (défi du tricheur) */
  app.bloquerCent = (oui) => { btnCent.disabled = !!oui; btnCent.title = oui ? 'Fais d\'abord ta prédiction (à gauche)' : ''; };
  app.conclure = (reponse) => {
    const res = app.resultat;
    if (!res) return { ok: false, texte: 'Lance d\'abord ton expérience !' };
    const d = defauts(app.r);
    const e = ENGRAIS[app.r.engrais];
    if (d.length) {
      return reponse === 'savoir'
        ? { ok: false, bonneIdee: true, texte: `Exact : avec ${d.length > 1 ? 'ces défauts' : 'ce défaut'}, ton expérience ne peut pas le dire. Répare-la (regarde le juge sous le graphique), puis relance !` }
        : { ok: false, texte: `Attention : ton expérience a ${d.length} problème${d.length > 1 ? 's' : ''} (regarde le juge sous le graphique). Elle ne peut pas te donner la réponse, même si l'écart a l'air clair.` };
    }
    const c = conclusion(res.ecart, app.r.n);
    const verite = e.effet ? `Le secret de la simulation : ${e.nom} fait vraiment grandir de ${cm(e.effet)} en plus.` : `Le secret de la simulation : ${e.nom} ne fait <b>rien du tout</b> (c'est de l'eau colorée !).`;
    if (c === 'oui' && reponse === 'oui') return { ok: true, texte: `✔ Oui : l'écart (${cm(res.ecart)}) est plus grand que le tremblement du hasard. ${verite}` };
    if (c === 'rien' && reponse !== 'oui') return { ok: true, texte: `✔ C'est la bonne façon de conclure : l'écart (${cm(res.ecart)}) est dans le tremblement du hasard. On ne voit pas d'effet : soit l'engrais ne fait rien, soit son effet est trop petit pour ${app.r.n} plantes. ${verite}` };
    if (c === 'oui') return { ok: false, texte: `Regarde mieux : l'écart (${cm(res.ecart)}) dépasse le tremblement du hasard (±${cm(tremblement(app.r.n))}). Le hasard seul ne fait presque jamais ça.` };
    if (c === 'moins') return { ok: false, texte: 'Le témoin a mieux poussé que le groupe engrais, et de beaucoup : l\'engrais ne fait certainement pas « pousser plus ».' };
    return { ok: false, texte: `Pas si vite : l'écart (${cm(res.ecart)}) reste dans le tremblement du hasard (±${cm(tremblement(app.r.n))}). Le hasard seul peut faire ça.` };
  };
  app.reglerTout = (r, { choixMoi = [], couleurSoleil = false } = {}) => {
    app.bloquerCent(false);
    app.choixMoi = choixMoi; app.couleurSoleil = couleurSoleil;
    app.resultat = null; app.ecarts = null;
    etagere.classList.remove('pousse');
    app.regler({ ...REGLAGES_HONNETES, engrais: 'superpousse', ...r });
  };
  app.ASSEZ = ASSEZ;
  app.regler({});
  return app;
}
