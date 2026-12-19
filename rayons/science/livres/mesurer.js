// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Mesurer, c'est se tromper un peu » : mesurer plusieurs fois, l'étalement, la moyenne, la mesure bizarre,
// le temps de réaction (jeu du feu vert), l'erreur des chronomètres à la main, combien de chiffres écrire, la barre d'erreur.
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { appli, histoJetons, graphe, s, fixe, virgule, pari } from '../modeles/dessins.js';
import { F, V, src } from '../modeles/faits.js';
import * as C from '../modeles/calculs.js';
import { noterHypothese } from '../../../commun/hypothese.js';

const T = C.dureeChute(); // la vraie durée de chute depuis 2 m
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;
const MOYENNE = mot('moyenne', 'On additionne toutes les mesures, puis on divise par leur nombre. C\'est le « milieu » des mesures, comme si on les partageait équitablement.');
const ECART = mot('écart typique', 'De combien une mesure s\'éloigne de la moyenne, en général. Petit = mesures serrées ; grand = mesures étalées. Les savants disent « écart-type ».');
const BARRE = mot('barre d\'erreur', 'Un petit trait autour d\'un résultat : il montre jusqu\'où le vrai nombre pourrait être. Plus la barre est courte, plus la mesure est précise.');
const REACTION = mot('temps de réaction', 'Le temps entre le moment où tu vois quelque chose et le moment où ton doigt appuie. Ton œil voit, ton cerveau décide, ton bras bouge : tout ça prend un peu de temps.');

// ---------- Les mesures de l'enfant (gardées dans la petite mémoire du livre) ----------
const reactions = (livre) => livre.lire('reactions', []);
const chutes = (livre) => livre.lire('chutes', []);

// ---------- Page 1 : la règle et le crayon ----------
function crayon(app, livre) {
  app.vider(); app.titre('Cinq enfants mesurent le même crayon');
  const lectures = [];
  const h = hasardGraine(7);
  const S = s('svg', { class: 'dessin-sci graphe-sci', viewBox: '0 0 560 150', role: 'img', 'aria-label': 'un crayon posé sur une règle graduée en centimètres' });
  const echelle = 34; // pixels par centimètre
  S.append(s('rect', { x: 10, y: 70, width: 540, height: 46, rx: 4, class: 'regle-sci' }));
  for (let mm = 0; mm <= 155; mm++) {
    const x = 20 + (mm / 10) * echelle;
    S.append(s('line', { x1: x, x2: x, y1: 70, y2: 70 + (mm % 10 ? (mm % 5 ? 8 : 13) : 20), class: 'trait-regle' }));
    if (mm % 10 === 0) S.append(s('text', { x, y: 104, 'text-anchor': 'middle', class: 'grad', texte: mm / 10 }));
  }
  S.append(s('text', { x: 540, y: 90, 'text-anchor': 'end', class: 'grad', texte: 'cm' }));
  const xc = (cm) => 20 + cm * echelle;
  S.append(s('polygon', { points: `${xc(0)},48 ${xc(1.4)},40 ${xc(C.CRAYON_VRAI - 0.4)},40 ${xc(C.CRAYON_VRAI - 0.4)},62 ${xc(1.4)},62`, class: 'crayon-sci' }),
    s('polygon', { points: `${xc(0)},51 ${xc(1.4)},40 ${xc(1.4)},62`, class: 'mine-sci' }),
    s('rect', { x: xc(C.CRAYON_VRAI - 0.4), y: 40, width: 0.4 * echelle, height: 22, class: 'gomme-sci' }));
  const liste = el('div', { class: 'lectures-sci' });
  const bouton = el('button', { class: 'principal', onclick: () => ajouter() }, '📏 Un enfant mesure');
  function ajouter() {
    if (lectures.length >= 5) return;
    const v = C.lecturesCrayon(1, h)[0];
    lectures.push(v);
    liste.append(el('div', { class: 'lecture-sci' }, `Enfant ${lectures.length} : `, el('b', {}, `${fixe(v, 1)} cm`)));
    if (lectures.length === 5) { bouton.disabled = true; livre.signaler('cinq', { lectures }); }
  }
  app.corps.append(el('div', { class: 'carte-appli' }, S, el('p', { class: 'etiquette' }, 'Le bout du crayon tombe entre deux traits : chacun lit un peu à sa façon.')), el('div', { class: 'rangee' }, bouton), liste);
  app.crayon = { ajouter, lectures };
}

// ---------- Page 2 : chronométrer la chute, pour de vrai ----------
function chrono(app, livre) {
  app.vider(); app.titre('Chronomètre la balle qui tombe de 2 mètres');
  const H = 300, haut = 24, bas = 280;
  const S = s('svg', { class: 'dessin-sci graphe-sci chute-sci', viewBox: `0 0 220 ${H}`, role: 'img', 'aria-label': 'une balle lâchée en haut tombe jusqu\'au sol' });
  S.append(s('line', { x1: 20, x2: 200, y1: bas + 10, y2: bas + 10, class: 'sol-sci' }),
    s('line', { x1: 30, x2: 30, y1: haut, y2: bas + 10, class: 'mesure-sci' }), s('text', { x: 36, y: (haut + bas) / 2, class: 'grad', texte: '2 m' }),
    s('rect', { x: 120, y: haut - 18, width: 60, height: 8, class: 'main-sci' }));
  const balle = s('circle', { cx: 150, cy: haut, r: 10, class: 'balle-sci' });
  S.append(balle);
  const ecran = el('div', { class: 'ecran-chrono' }, '0,00 s');
  const info = el('div', { class: 'q-sci' }, 'Touche « Prêt » : la balle partira toute seule, quand elle voudra.');
  const liste = el('div', { class: 'lectures-sci' });
  const etat = { phase: 'repos', t0: 0, depart: 0 };
  const top = el('button', { class: 'gros-top', disabled: true, onclick: () => taper() }, '⏱ Top !');
  const pret = el('button', { class: 'principal', onclick: () => lancer() }, '▶ Prêt');
  const montrer = () => { liste.replaceChildren(...chutes(livre).slice(-12).map((v, i, t) => el('span', { class: 'jeton-liste' }, `${fixe(v, 2)} s`))); };
  function lancer() {
    clearTimeout(app.attente); cancelAnimationFrame(app.anim);
    etat.phase = 'attente'; balle.setAttribute('cy', haut); ecran.textContent = '0,00 s';
    pret.disabled = true; top.disabled = false;
    info.textContent = 'Regarde la balle. Touche « Top ! » quand elle part, puis encore quand elle touche le sol.';
    app.attente = setTimeout(() => { etat.phase = 'chute'; etat.t0 = performance.now(); animer(); }, 1200 + Math.random() * 2200);
  }
  function animer() {
    const t = (performance.now() - etat.t0) / 1000;
    const y = haut + (bas - haut) * Math.min(1, (0.5 * V.g * t * t) / C.HAUTEUR);
    balle.setAttribute('cy', y);
    if (etat.depart) ecran.textContent = `${fixe((performance.now() - etat.depart) / 1000, 2)} s`;
    if (t < T) app.anim = requestAnimationFrame(animer);
    else { etat.phase = 'posee'; if (etat.depart) app.anim = requestAnimationFrame(tourne); app.attente = setTimeout(() => { if (etat.phase === 'posee') finir(null); }, 3000); }
  }
  function tourne() { if (etat.depart && etat.phase === 'posee') { ecran.textContent = `${fixe((performance.now() - etat.depart) / 1000, 2)} s`; app.anim = requestAnimationFrame(tourne); } }
  function taper() {
    if (etat.phase === 'attente') { finir('Trop tôt ! La balle n\'était pas encore partie : tu as deviné au lieu de voir. On recommence.'); return; }
    if (!etat.depart) { etat.depart = performance.now(); return; }
    const v = (performance.now() - etat.depart) / 1000;
    const t = chutes(livre); t.push(v); livre.garder('chutes', t.slice(-60));
    ecran.textContent = `${fixe(v, 2)} s`;
    finir(`Tu as mesuré <b>${fixe(v, 2)} s</b>. Recommence : trouveras-tu pareil ?`);
    livre.signaler('chute', { v });
  }
  function finir(msg) {
    cancelAnimationFrame(app.anim); clearTimeout(app.attente);
    etat.phase = 'repos'; etat.depart = 0; pret.disabled = false; top.disabled = true;
    info.innerHTML = msg || 'Tu n\'as pas appuyé deux fois. Touche « Prêt » pour recommencer.';
    montrer();
  }
  app.corps.append(el('div', { class: 'chrono-sci' }, S, el('div', { class: 'chrono-commandes' }, ecran, info, el('div', { class: 'rangee' }, pret, top), el('div', { class: 'etiquette' }, 'Tes dernières mesures :'), liste)));
  montrer();
  app.chrono = { lancer, taper, etat, simuler() { // une mesure faite « par un enfant simulé » (bouton Montre-moi)
    const v = C.mesureChute(Math.random, { siens: reactions(livre) }).valeur;
    const t = chutes(livre); t.push(v); livre.garder('chutes', t.slice(-60)); ecran.textContent = `${fixe(v, 2)} s`; montrer(); livre.signaler('chute', { v });
  } };
}

// ---------- Page 3 : les mesures s'étalent ----------
const AIDE_HISTO = [
  'Chaque <b>rond</b> est une mesure.',
  'En bas, la durée mesurée, en secondes. Chaque <b>colonne</b> est une petite case de durées (par exemple de 0,600 à 0,625 s).',
  'Une mesure tombe dans la colonne de sa durée et s\'empile sur les autres : plus la pile est haute, plus cette durée est sortie souvent.',
  'À gauche, on compte les ronds d\'une pile.',
  'Le trait <b>bleu</b> est la moyenne ; le trait <b>vert</b> (quand il est là) est la vraie durée.',
  'Touche une colonne : une phrase dit combien de mesures elle contient.',
];
function etalement(app, livre, { avecVrai = false } = {}) {
  app.vider(); app.titre('Beaucoup de mesures de la même chute');
  const hj = histoJetons({ min: 0.2, max: 1.2, pas: 0.025, titreX: 'durée mesurée (secondes)', unite: 's', format: (v) => virgule(v, 2), aide: AIDE_HISTO });
  const chiffres = el('div', { class: 'grands-sci' });
  const a = hasardGraine(21);
  const maj = () => {
    const m = C.moyenne(hj.valeurs), e = C.ecartType(hj.valeurs);
    hj.marquer([...(hj.valeurs.length ? [{ v: m, texte: `moyenne ${fixe(m, 2)} s`, classe: 'bleu' }] : []), ...(avecVrai ? [{ v: T, texte: `vraie ${fixe(T, 2)} s`, classe: 'vert', ligne: 1 }] : [])]);
    chiffres.innerHTML = hj.valeurs.length ? `<div>mesures<b>${hj.valeurs.length}</b></div><div>plus petite<b>${fixe(Math.min(...hj.valeurs), 2)} s</b></div><div>plus grande<b>${fixe(Math.max(...hj.valeurs), 2)} s</b></div><div>moyenne<b>${fixe(m, 2)} s</b></div><div>écart typique<b>${fixe(e, 2)} s</b></div>` : '';
  };
  const ajouter = (k) => { for (let i = 0; i < k; i++) hj.ajouter(C.mesureChute(a, { siens: reactions(livre) }).valeur); maj(); livre.signaler('mesures', { n: hj.valeurs.length }); };
  const miennes = chutes(livre);
  app.corps.append(el('div', { class: 'rangee' },
    el('button', { class: 'principal', onclick: () => ajouter(1) }, '+1 mesure'),
    el('button', { onclick: () => ajouter(20) }, '+20 mesures'),
    miennes.length ? el('button', { onclick: () => { for (const v of miennes) hj.ajouter(v); maj(); } }, `+ mes ${miennes.length} mesures`) : null,
    el('button', { class: 'petit', onclick: () => { hj.vider(); maj(); } }, 'Effacer')), hj.boite, chiffres);
  app.histo = { hj, ajouter, maj };
  maj();
}

// ---------- Page 4 : la moyenne de 10 mesures tremble moins ----------
function paquets(app, livre) {
  app.vider(); app.titre('Une mesure seule, ou la moyenne de 10 ?');
  const aide = ['Même lecture qu\'avant : un rond = un résultat, empilé dans sa colonne.', 'En haut : des mesures <b>seules</b>. En bas : des <b>moyennes de 10 mesures</b>.', 'Compare la largeur des deux tas : lequel est le plus serré autour de la vraie durée (trait vert) ?'];
  const opts = { min: 0.4, max: 0.9, pas: 0.01, unite: 's', format: (v) => virgule(v, 2), hauteur: 200 };
  const seules = histoJetons({ ...opts, titreX: 'une mesure seule (secondes)', aide });
  const moy = histoJetons({ ...opts, titreX: 'moyenne de 10 mesures (secondes)', nom: 'moyenne', noms: 'moyennes' });
  for (const h of [seules, moy]) h.marquer([{ v: T, texte: `vraie ${fixe(T, 2)} s`, classe: 'vert' }]);
  const chiffres = el('div', { class: 'grands-sci' });
  const a = hasardGraine(33);
  const ajouter = (k) => {
    for (let i = 0; i < k; i++) {
      const dix = Array.from({ length: 10 }, () => C.mesureChute(a).valeur);
      seules.ajouter(dix[0]); moy.ajouter(C.moyenne(dix));
    }
    chiffres.innerHTML = `<div>écart typique d'une mesure<b>${fixe(C.ecartType(seules.valeurs), 3)} s</b></div><div>écart typique d'une moyenne de 10<b>${fixe(C.ecartType(moy.valeurs), 3)} s</b></div>`;
    livre.signaler('paquets', { n: seules.valeurs.length });
  };
  app.corps.append(el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => ajouter(1) }, '+1 paquet de 10'), el('button', { onclick: () => ajouter(50) }, '+50 paquets')), seules.boite, moy.boite, chiffres);
  app.paquets = { ajouter, seules, moy };
}

// ---------- Page 5 : la mesure bizarre ----------
function bizarre(app, livre) {
  app.vider(); app.titre('Douze mesures… et une bizarre ?');
  // une série fixe : la graine 204 donne une seule étourderie, bien visible (vérifié par le test)
  const serie = C.serieChute(12, SERIE_BIZARRE.graine, { distraction: SERIE_BIZARRE.distraction });
  const zone = el('div', { class: 'mesures-sci' });
  const info = el('div', { class: 'q-sci' }, 'Une de ces mesures ne ressemble pas aux autres. Compare-les, puis touche celle que tu soupçonnes : une seule fois !');
  serie.forEach((m, i) => zone.append(el('button', { class: 'mesure-btn', 'data-i': i, onclick: (e) => choisir(i, e.currentTarget) }, `${fixe(m.valeur, 2)} s`)));
  let fait = false;
  function choisir(i, b, montre = false) {
    if (fait) return;
    fait = true;
    for (const x of zone.children) x.disabled = true;
    const k = serie.findIndex((m) => m.etourderie);
    if (!montre) noterHypothese(livre, { id: 'bizarre', question: 'Quelle mesure est bizarre ?', pari: `${fixe(serie[i].valeur, 2)} s`, reponse: `${fixe(serie[k].valeur, 2)} s`, proche: i === k });
    if (serie[i].etourderie) {
      b.classList.add('barree');
      const autres = serie.filter((m) => !m.etourderie).map((m) => m.valeur);
      info.innerHTML = `Bien vu ! <b>${fixe(serie[i].valeur, 2)} s</b>, c'est beaucoup plus que les autres (de ${fixe(Math.min(...autres), 2)} à ${fixe(Math.max(...autres), 2)} s). Ici on sait pourquoi : <b>on avait cligné des yeux</b>. On peut la barrer, <b>en écrivant pourquoi</b>. Moyenne avec elle : ${fixe(C.moyenne(serie.map((m) => m.valeur)), 2)} s ; sans elle : ${fixe(C.moyenne(autres), 2)} s.`;
      if (!montre) livre.reussir('bizarre');
      livre.signaler('trouve', {});
    } else {
      b.classList.add('pas-celle'); zone.children[k].classList.add('barree');
      const autres = serie.filter((m) => !m.etourderie).map((m) => m.valeur);
      info.innerHTML = `Ton soupçon : <b>${fixe(serie[i].valeur, 2)} s</b>. Elle est dans le tas des autres (de ${fixe(Math.min(...autres), 2)} à ${fixe(Math.max(...autres), 2)} s). La bizarre était <b>${fixe(serie[k].valeur, 2)} s</b> : la plus loin de toutes. L'astuce : chercher la plus grande et la plus petite, et regarder laquelle est loin du tas. Ici, on avait cligné des yeux.`;
      livre.signaler('trouve', {});
    }
  }
  app.corps.append(zone, info);
  app.bizarre = { serie, choisir: (i, montre = true) => choisir(i, zone.children[i], montre) };
}
export const SERIE_BIZARRE = { graine: 204, distraction: 0.1 };

// ---------- Page 6 : le jeu du feu vert ----------
const AIDE_REACTION = ['Un rond = un de tes essais.', 'En bas : ton temps de réaction, en secondes (0,20 s = 200 millisecondes).', 'Une colonne = une petite case de temps (25 millisecondes de large). Les essais s\'empilent dans la colonne de leur temps.', 'Le trait bleu : ta moyenne. Le trait orange : la valeur des livres de science, environ 0,2 s.', 'Touche une colonne pour lire combien d\'essais elle contient.'];
function feuVert(app, livre) {
  app.vider(); app.titre('Le jeu du feu vert');
  const feu = el('button', { class: 'feu-sci rouge', onclick: () => toucher() }, 'Touche pour commencer');
  const info = el('div', { class: 'q-sci' }, 'Quand le grand bouton devient VERT, touche-le le plus vite possible. S\'il est rouge, attends !');
  const hj = histoJetons({ min: 0.1, max: 0.6, pas: 0.025, titreX: 'ton temps de réaction (secondes)', unite: 's', format: (v) => virgule(v, 2), nom: 'essai', noms: 'essais', aide: AIDE_REACTION, hauteur: 230 });
  const chiffres = el('div', { class: 'grands-sci' });
  const etat = { phase: 'repos', t0: 0 };
  const maj = () => {
    const t = reactions(livre);
    hj.marquer([...(t.length ? [{ v: C.moyenne(t), texte: `ta moyenne ${fixe(C.moyenne(t), 2)} s`, classe: 'bleu' }] : []), { v: V.reaction, texte: 'livres : environ 0,2 s', classe: 'orange', ligne: 1 }]);
    chiffres.innerHTML = t.length ? `<div>essais<b>${t.length}</b></div><div>le plus rapide<b>${fixe(Math.min(...t), 2)} s</b></div><div>ta moyenne<b>${fixe(C.moyenne(t), 2)} s</b></div><div>écart typique<b>${fixe(C.ecartType(t), 2)} s</b></div>` : '';
  };
  hj.tout(reactions(livre)); maj();
  function toucher() {
    if (etat.phase === 'repos') {
      etat.phase = 'rouge'; feu.className = 'feu-sci rouge'; feu.textContent = 'Attends…';
      app.attente = setTimeout(() => { etat.phase = 'vert'; feu.className = 'feu-sci vert'; feu.textContent = 'VITE !'; etat.t0 = performance.now(); }, 1500 + Math.random() * 2500);
    } else if (etat.phase === 'rouge') {
      clearTimeout(app.attente); etat.phase = 'repos'; feu.className = 'feu-sci orange'; feu.textContent = 'Trop tôt ! Touche pour rejouer';
      info.innerHTML = 'Faux départ : tu as appuyé <b>avant</b> le vert. Ce n\'est pas une mesure de ton temps de réaction : on ne la compte pas (et on sait pourquoi).';
    } else if (etat.phase === 'vert') noter((performance.now() - etat.t0) / 1000);
  }
  function noter(v) {
    etat.phase = 'repos'; feu.className = 'feu-sci attente'; feu.textContent = `${fixe(v, 3)} s — touche pour rejouer`;
    const t = reactions(livre); t.push(v); livre.garder('reactions', t.slice(-80));
    hj.ajouter(v); maj();
    info.innerHTML = `${Math.round(v * 1000)} millisecondes. ${t.length < 10 ? `Encore ${10 - t.length} essai${10 - t.length > 1 ? 's' : ''} pour avoir un bon tas.` : 'Regarde la forme du tas : il penche d\'un côté ?'}`;
    if (t.length >= 10) livre.reussir('feu-vert');
    livre.signaler('reaction', { v, n: t.length });
  }
  app.corps.append(feu, info, hj.boite, chiffres, el('button', { class: 'petit', onclick: () => { livre.garder('reactions', []); hj.vider(); maj(); } }, 'Effacer mes essais'));
  app.feu = { toucher, noter, etat };
}

// ---------- Page 7 : pourquoi les chronos à la main se trompent ----------
function biais(app, livre) {
  app.vider(); app.titre('Deux façons de chronométrer');
  const opts = { min: 0.2, max: 1.2, pas: 0.025, unite: 's', format: (v) => virgule(v, 2), hauteur: 190 };
  const main = histoJetons({ ...opts, titreX: 'à la main au départ ET à l\'arrivée (secondes)', aide: ['Un rond = une mesure. Le trait vert : la vraie durée de chute.', 'En haut, on appuie deux fois à la main. En bas, la machine démarre toute seule, on appuie seulement à l\'arrivée.', 'Regarde où est le tas par rapport au trait vert.'] });
  const machine = histoJetons({ ...opts, titreX: 'la machine démarre, ta main arrête (secondes)' });
  const chiffres = el('div', { class: 'grands-sci' });
  const a = hasardGraine(44);
  const ajouter = (k) => {
    for (let i = 0; i < k; i++) { main.ajouter(C.mesureChute(a, { siens: reactions(livre) }).valeur); machine.ajouter(C.mesureChute(a, { mode: 'machine', siens: reactions(livre) }).valeur); }
    for (const h of [main, machine]) h.marquer([{ v: T, texte: `vraie ${fixe(T, 2)} s`, classe: 'vert' }, { v: C.moyenne(h.valeurs), texte: `moyenne ${fixe(C.moyenne(h.valeurs), 2)} s`, classe: 'bleu', ligne: 1 }]);
    chiffres.innerHTML = `<div>moyenne « deux mains »<b>${fixe(C.moyenne(main.valeurs), 2)} s</b></div><div>moyenne « machine + main »<b>${fixe(C.moyenne(machine.valeurs), 2)} s</b></div><div>vraie durée<b>${fixe(T, 2)} s</b></div>`;
    livre.signaler('biais', { n: main.valeurs.length });
  };
  app.corps.append(el('div', { class: 'rangee' }, el('button', { class: 'principal', onclick: () => ajouter(20) }, '+20 mesures de chaque')), main.boite, machine.boite, chiffres,
    el('p', { class: 'etiquette' }, reactions(livre).length >= 5 ? 'Les retards de la main sont tirés parmi TES temps du jeu du feu vert.' : 'Les retards de la main sont simulés (joue au feu vert pour utiliser les tiens).'));
  app.biais = { ajouter, main, machine };
}

// ---------- Page 8 : combien de chiffres ----------
const CHOIX_CHIFFRES = [{ v: 4, t: '0,6342 s' }, { v: 3, t: '0,634 s' }, { v: 2, t: '0,63 s' }, { v: 1, t: '0,6 s' }];
function chiffres(app, livre) {
  app.vider(); app.titre('Le chronomètre affiche 0,6342 s');
  const ecart = C.ecartType(C.serieChute(400, 8).map((m) => m.valeur));
  const info = el('div', { class: 'q-sci' });
  const boite = pari('Tes mesures à la main s\'étalent d\'environ ' + fixe(ecart, 2) + ' s. Qu\'écris-tu dans ton carnet ?', CHOIX_CHIFFRES, (d) => juger(d),
    { livre, id: 'chiffres', reponse: C.decimalesUtiles(ecart), motResultat: 'Ce qu\'un scientifique écrit',
      rappel: `Ta main se trompe d'environ ${fixe(ecart, 2)} s d'une mesure à l'autre.`,
      pourquoi: [
        { v: 'tout', t: 'Le chronomètre affiche tous ces chiffres, donc ils sont justes', retour: 'Le chronomètre affiche ce qu\'il veut : c\'est ta main qui décide de la précision.' },
        { v: 'tremble', t: 'On garde le premier chiffre qui tremble, pas ceux d\'après', juste: true },
        { v: 'prudent', t: 'Moins de chiffres, c\'est plus prudent' },
      ] });
  function juger(d) {
    const bon = C.decimalesUtiles(ecart);
    if (d === bon) { info.innerHTML = `Oui ! Les mesures tremblent dès les <b>centièmes</b> (le 2<sup>e</sup> chiffre après la virgule). On garde ce chiffre qui tremble, et on jette ceux d'après : ils ne veulent rien dire.`; livre.reussir('chiffres'); }
    else if (d < bon) info.innerHTML = 'Pas faux, c\'est prudent ! Mais on perd un renseignement : le chiffre des centièmes tremble un peu, il dit quand même quelque chose. On peut le garder.';
    else info.innerHTML = `Trop de chiffres ! Ta main se trompe d'environ ${fixe(ecart, 2)} s : les millièmes et les dix-millièmes, c'est du hasard. Les écrire fait croire qu'on sait des choses qu'on ne sait pas.`;
    livre.signaler('chiffres', { d });
  }
  app.corps.append(el('div', { class: 'ecran-chrono grand' }, '0,6342 s'), boite, info);
  app.chiffres = { juger, ecart };
}

// ---------- Page 9 : la barre d'erreur ----------
function barre(app, livre) {
  app.vider(); app.titre('La barre d\'erreur');
  const a = hasardGraine(55);
  const etat = { mesures: [], demi: 0.1, revele: false };
  const G = graphe({ largeur: 560, hauteur: 210, x: { min: 0.4, max: 0.9, titre: 'durée (secondes)', format: (v) => virgule(v, 2) }, y: { min: 0, max: 3, titre: ' ', format: () => '', cibles: 1 },
    aide: ['Les petits ronds gris : tes mesures, posées sur une ligne selon leur durée.', 'Le rond bleu : leur moyenne.', 'Le trait bleu épais autour : la barre d\'erreur. Tu choisis sa longueur avec le curseur.', 'Le trait vert n\'apparaît qu\'à la fin : c\'est la vraie durée.'], titreAide: 'Comment lire ce dessin' });
  const curseur = el('input', { type: 'range', min: 0.005, max: 0.15, step: 0.005, value: etat.demi, oninput: (e) => { etat.demi = +e.target.value; dessiner(); } });
  const info = el('div', { class: 'q-sci' });
  function dessiner() {
    G.effacer();
    const m = C.moyenne(etat.mesures);
    etat.mesures.forEach((v, i) => G.couche.append(s('circle', { cx: G.X(v), cy: G.Y(0.5 + (i % 4) * 0.22), r: 5, class: 'point-gris' })));
    if (etat.mesures.length) {
      G.couche.append(s('line', { x1: G.X(m - etat.demi), x2: G.X(m + etat.demi), y1: G.Y(2), y2: G.Y(2), class: 'barre-sci' }),
        s('line', { x1: G.X(m - etat.demi), x2: G.X(m - etat.demi), y1: G.Y(2) - 10, y2: G.Y(2) + 10, class: 'barre-sci' }),
        s('line', { x1: G.X(m + etat.demi), x2: G.X(m + etat.demi), y1: G.Y(2) - 10, y2: G.Y(2) + 10, class: 'barre-sci' }),
        s('circle', { cx: G.X(m), cy: G.Y(2), r: 7, class: 'point-bleu' }));
      G.lire(`${etat.mesures.length} mesures. Moyenne : <b>${fixe(m, 2)} s</b>. Ta barre : de ${fixe(m - etat.demi, 3)} à ${fixe(m + etat.demi, 3)} s (« ${fixe(m, 2)} ± ${fixe(etat.demi, 3)} s »).`);
    }
    if (etat.revele) G.couche.append(s('line', { x1: G.X(T), x2: G.X(T), y1: G.Y(3), y2: G.Y(0), class: 'vrai-sci' }));
  }
  const mesurer = (k) => { for (let i = 0; i < k; i++) etat.mesures.push(C.mesureChute(a).valeur); etat.revele = false; info.textContent = ''; dessiner(); };
  function verifier() {
    if (!etat.mesures.length) { info.textContent = 'Fais d\'abord des mesures.'; return; }
    etat.revele = true; dessiner();
    const m = C.moyenne(etat.mesures), dedans = Math.abs(T - m) <= etat.demi;
    if (dedans && etat.demi <= 0.03) { info.innerHTML = `🎉 Réussi ! La vraie durée (${fixe(T, 3)} s) est dans ta barre, et ta barre est étroite (± ${fixe(etat.demi, 3)} s).`; livre.reussir('barre'); }
    else if (dedans) info.innerHTML = `La vraie durée (${fixe(T, 3)} s) est dans ta barre… mais elle est large (± ${fixe(etat.demi, 3)} s) : ça, c'est facile ! Défi : ± 0,03 s au plus.`;
    else info.innerHTML = `Raté : la vraie durée (${fixe(T, 3)} s) est hors de ta barre. Barre trop courte pour si peu de mesures : mesure plus, ou allonge la barre.`;
    livre.signaler('verifie', { dedans });
  }
  app.corps.append(el('div', { class: 'rangee' }, el('button', { onclick: () => mesurer(1) }, '+1 mesure'), el('button', { onclick: () => mesurer(10) }, '+10 mesures'), el('button', { class: 'petit', onclick: () => { etat.mesures = []; etat.revele = false; dessiner(); G.lire(''); } }, 'Effacer')),
    G.boite, el('label', { class: 'rangee' }, 'Longueur de la barre (de chaque côté) :', curseur), el('div', { class: 'rangee' }, el('button', { class: 'vert', onclick: verifier }, '🔍 Révéler la vraie durée')), info);
  app.barre = { mesurer, verifier, etat, regler(d) { etat.demi = d; curseur.value = d; dessiner(); } };
}

// ---------- Le livre ----------
const ecartUne = C.ecartType(C.serieChute(400, 8).map((m) => m.valeur));
const ecartDix = C.ecartType(C.moyennesDePaquets(10, 400, 9));

export default {
  titre: 'Mesurer, c\'est se tromper un peu',
  sousTitre: 'pourquoi on mesure plusieurs fois',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Comprendre', titre: 'Cinq enfants, un crayon',
      texte: `<p>Cinq enfants mesurent <b>le même crayon</b> avec <b>la même règle</b>.</p>
        <p>🤔 Avant de regarder : vont-ils tous trouver le même nombre ?</p>
        <button class="montre" data-action="cinq">Montre-moi les cinq mesures</button>
        <div data-quand="cinq" class="cache"><p>Les nombres sont <b>presque</b> pareils, mais pas tout à fait. Personne n'a triché ! Le bout du crayon tombe entre deux petits traits, on pose le crayon un tout petit peu de travers, on regarde un peu de côté…</p>
        <div class="encadre retiens">Aucune mesure n'est parfaite. Mesurer, c'est toujours se tromper <b>un peu</b>. Le travail du savant, c'est de savoir <b>de combien</b>.</div></div>`,
      entree(app, livre) { crayon(app, livre); },
      actions: { cinq(app) { for (let i = 0; i < 5; i++) app.crayon.ajouter(); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Chronomètre une balle',
      texte: `<p>Plus difficile : mesurer une <b>durée</b>. Une balle tombe de 2 mètres. Combien de temps met-elle pour toucher le sol ?</p>
        <p>À droite, c'est <b>toi</b> le chronomètre : touche « Top ! » quand la balle part, et « Top ! » quand elle touche le sol.</p>
        <p>Fais-le plusieurs fois. Trouves-tu toujours la même chose ?</p>
        <button class="montre" data-action="simuler">Montre-moi une mesure faite par un enfant imaginaire</button>
        <div data-quand="chute" class="cache"><p>Tu vois : les nombres changent d'une fois à l'autre, même si la balle tombe toujours pareil. Ce n'est pas la balle qui change : c'est <b>la mesure</b>. Ton doigt n'appuie jamais exactement au bon moment.</p>
        <p>Remarque : la balle part <b>quand elle veut</b>, tu ne peux pas le deviner. Mais l'arrivée, tu la vois venir : ton doigt peut s'y préparer.</p></div>`,
      entree(app, livre) { chrono(app, livre); },
      actions: { simuler(app) { app.chrono.simuler(); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Les mesures s\'étalent',
      texte: () => `<p>Faisons beaucoup de mesures (des enfants imaginaires, qui appuient avec un petit retard au hasard, comme toi). On va les ranger dans un <b>histogramme</b>.</p>
        <p><b>Comment lire :</b> chaque mesure est un rond. On le pose dans la colonne de sa durée, sur les autres. Les colonnes hautes, ce sont les durées qui sortent souvent.</p>
        <button class="montre" data-action="vingt">Montre-moi 20 mesures</button>
        <div data-quand="mesures" class="cache"><p>Les ronds forment un <b>tas</b> : beaucoup au milieu, peu sur les bords. Le milieu du tas, c'est à peu près la ${MOYENNE}.</p>
        <p>La largeur du tas dit si on mesure bien : on l'appelle l'${ECART}. Avec beaucoup de mesures, nos enfants imaginaires s'étalent d'environ ${fixe(ecartUne, 2)} s.</p></div>`,
      entree(app, livre) { etalement(app, livre); },
      actions: { vingt(app) { app.histo.ajouter(20); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Pourquoi la moyenne est meilleure',
      texte: `<p>Une mesure seule peut tomber un peu loin, trop haut ou trop bas. Mais si on fait la <b>moyenne de 10 mesures</b>, les « trop haut » et les « trop bas » se compensent.</p>
        <p>🤔 Pari : le tas des moyennes sera-t-il plus large, pareil, ou plus serré que le tas des mesures seules ?</p>
        <button class="montre" data-action="cinquante">Montre-moi 50 paquets de 10</button>
        <div data-quand="paquets" class="cache"><p>Le tas des moyennes est bien plus serré, et il est centré sur la vraie durée (trait vert). Avec nos enfants imaginaires : une mesure seule s'étale d'environ ${fixe(ecartUne, 3)} s, une moyenne de 10 d'environ ${fixe(ecartDix, 3)} s, à peu près 3 fois moins.</p>
        <p>C'est comme les dés : <a href="livre.html?l=probabilites/somme-deux-des#p6">un lancer est imprévisible, beaucoup de lancers sont prévisibles</a>. Les savants l'appellent la ${mot('loi des grands nombres', 'Quand on répète beaucoup de fois une expérience au hasard, la moyenne se rapproche de plus en plus de la vraie valeur.')}.</p>
        <div class="encadre retiens">Pour mieux mesurer : mesurer plusieurs fois et faire la moyenne. Mais attention : pour un tas <b>deux fois</b> plus serré, il faut <b>quatre fois</b> plus de mesures.</div></div>`,
      entree(app, livre) { paquets(app, livre); },
      actions: { cinquante(app) { app.paquets.ajouter(50); } },
    },
    {
      chapitre: 'Comprendre', titre: 'Une mesure bizarre',
      texte: `<p>Parfois, une mesure est très loin des autres. Que faire ?</p>
        <ul><li>Si on <b>sait pourquoi</b> (on a cligné des yeux, on a appuyé deux fois…), c'est une <b>erreur</b> : on peut la barrer, <b>en écrivant pourquoi</b>. On ne l'efface jamais en cachette.</li>
        <li>Si on <b>ne sait pas pourquoi</b>, c'est peut-être une <b>vraie surprise</b> ! On recommence pour voir si elle revient.</li></ul>
        <p>Une vraie surprise célèbre : en ${F.bessel.v}, l'astronome Friedrich Bessel remarque que les astronomes ne notent pas le passage d'une étoile au même moment : leurs chiffres diffèrent ${src('besselEcarts')}. Ce n'était pas des étourderies : chacun avait son propre ${REACTION} ! La surprise venait… des savants eux-mêmes ${src('bessel')}.</p>
        <p>À droite : trouve la mesure bizarre.</p>
        <button class="montre" data-action="trouver">Montre-moi laquelle</button>
        <div data-quand="trouve" class="cache"><div class="encadre retiens">Une mesure bizarre n'est pas une honte : c'est une question. Erreur connue → on la barre en le disant. Surprise → on recommence.</div></div>`,
      entree(app, livre) { bizarre(app, livre); },
      actions: { trouver(app) { app.bizarre.choisir(app.bizarre.serie.findIndex((m) => m.etourderie)); } },
    },
    {
      chapitre: 'Essayer', titre: 'Le jeu du feu vert',
      texte: `<p>Mesurons <b>ton</b> ${REACTION}.</p>
        <p>Le grand bouton est rouge. Il devient vert quand il veut. Touche-le dès que tu vois le vert ! L'appli mesure le temps entre le vert et ton doigt.</p>
        <p>Fais au moins 10 essais. Chaque essai tombe dans l'histogramme, comme les mesures de la balle.</p>
        <div class="encadre defi">À toi : fais 10 essais (sans faux départ) et regarde la forme de ton tas.</div>
        <button class="montre" data-action="essai">Montre-moi un essai (le bouton joue tout seul)</button>
        <div data-quand="reaction" class="cache"><p>Les livres de science disent qu'un humain met en général <b>environ 200 millisecondes</b> (0,2 s) à réagir à un signal simple ${src('reaction')}, et presque jamais moins de 100 à 200 millisecondes ${src('reactionMin')}.</p>
        <p>Ton tas <b>penche</b> souvent d'un côté : quelques essais très lents (tu étais distrait), mais jamais de très rapides (on ne peut pas réagir plus vite que son corps). Les savants l'ont remarqué aussi ${src('reactionPenche')}.</p></div>`,
      entree(app, livre) { feuVert(app, livre); },
      actions: { essai(app) { app.feu.noter(C.reactionSimulee(Math.random)); } },
    },
    {
      chapitre: 'Essayer', titre: 'Les chronos à la main se trompent',
      texte: `<p>Au départ d'une course, le chronométreur voit le signal… et appuie <b>un peu après</b>, à cause de son ${REACTION}.</p>
        <p>À droite, deux façons de chronométrer la balle :</p>
        <ul><li>en haut, on appuie à la main au départ <b>et</b> à l'arrivée : deux retards, qui se compensent à peu près ;</li>
        <li>en bas, une machine démarre toute seule, on appuie seulement à l'arrivée : <b>un seul retard</b>, toujours dans le même sens.</li></ul>
        <button class="montre" data-action="vingt">Montre-moi 20 mesures de chaque</button>
        <div data-quand="biais" class="cache"><p>En bas, tout le tas est <b>décalé</b> d'environ 0,2 s : la moyenne ne corrige rien ! Faire plus de mesures resserre le tas, mais ne le remet pas au bon endroit.</p>
        <p>C'est une ${mot('erreur toujours dans le même sens', 'Les savants disent un « biais » : une erreur qui pousse toutes les mesures du même côté. La moyenne ne la corrige pas : il faut la trouver et l\'enlever.')}. En athlétisme, beaucoup de statisticiens ajoutent ${nombre(V.chronoMain, 2)} s aux temps pris à la main sur 100 m, pour les comparer aux temps électriques ${src('chronoMain')}.</p></div>`,
      entree(app, livre) { biais(app, livre); },
      actions: { vingt(app) { app.biais.ajouter(20); } },
    },
    {
      chapitre: 'Essayer', titre: 'Combien de chiffres écrire ?',
      texte: `<p>Un chronomètre affiche plein de chiffres : <b>0,6342 s</b>. Faut-il tous les écrire ?</p>
        <p>Non ! Ta main se trompe de quelques centièmes. Les chiffres après ne veulent rien dire : c'est du hasard. On garde jusqu'au <b>premier chiffre qui tremble</b>, pas plus.</p>
        <p>Écrire « 12,3456 s » pour une mesure à la main, c'est comme dire « j'habite à 3,14159 km de l'école » : ça a l'air précis, mais c'est faux de faire croire ça.</p>
        <div class="encadre defi">À toi : choisis à droite ce que tu écris dans ton carnet.</div>
        <div data-quand="chiffres" class="cache"><p>D'ailleurs, en athlétisme, un temps pris à la main ne compte qu'au <b>dixième</b> de seconde ${src('chronoDixieme')}. Les savants appellent ces chiffres utiles les ${mot('chiffres significatifs', 'Les chiffres d\'un nombre qui veulent vraiment dire quelque chose : ceux qu\'on a vraiment mesurés.')}.</p></div>`,
      entree(app, livre) { chiffres(app, livre); },
      actions: {},
    },
    {
      chapitre: 'Essayer', titre: 'La barre d\'erreur',
      texte: `<p>Comment écrire un résultat <b>honnêtement</b> ? On donne la moyenne, et on dit de combien on peut se tromper.</p>
        <p>On écrit par exemple : <b>0,64 ± 0,02 s</b> (« plus ou moins 0,02 »). Ça veut dire : « la vraie durée est sans doute entre 0,62 et 0,66 s ».</p>
        <p>Sur un dessin, on trace une petite ${BARRE} autour du résultat.</p>
        <div class="encadre defi">À toi : fais des mesures, règle la longueur de ta barre, puis révèle la vraie durée. Réussi si la vraie durée est dans ta barre, et ta barre ne dépasse pas ± 0,03 s.</div>
        <p>Astuce : avec beaucoup de mesures, la moyenne tremble moins, alors la barre peut être plus courte.</p>
        <button class="montre" data-action="exemple">Montre-moi un exemple</button>`,
      entree(app, livre) { barre(app, livre); },
      actions: { exemple(app) { app.barre.mesurer(40); app.barre.regler(0.03); app.barre.verifier(); } },
    },
    {
      chapitre: 'À retenir', titre: 'Ce qu\'on a appris',
      texte: `<div class="encadre retiens"><ul>
        <li>Toute mesure se trompe un peu : on mesure plusieurs fois.</li>
        <li>La moyenne de beaucoup de mesures est meilleure qu'une seule (comme beaucoup de lancers de dés).</li>
        <li>Une erreur toujours dans le même sens (comme ton temps de réaction) ne se corrige pas avec la moyenne.</li>
        <li>Une mesure bizarre : erreur connue → on la barre en le disant ; sinon → on recommence.</li>
        <li>On n'écrit pas plus de chiffres qu'on n'en sait, et on dessine une barre d'erreur.</li></ul></div>
        <p>Suite : avec des mesures, on peut fabriquer des <b>modèles</b>, des recettes qui prédisent. C'est le livre <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a></p>`,
      entree(app, livre) { etalement(app, livre, { avecVrai: true }); app.histo.ajouter(60); },
    },
  ],
};
