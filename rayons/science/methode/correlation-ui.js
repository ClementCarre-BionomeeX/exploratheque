// SPDX-License-Identifier: LGPL-3.0-or-later
// L'appli de « Ensemble ne veut pas dire "à cause de" » : trois scènes (glaces et coups de soleil, pieds et lecture, pur hasard).
import { el, nombre, pourcent } from '../../../commun/outils.js';
import { titreAxe, aideLecture, phraseLecture } from '../../graphiques/lecture.js';
import { nuageSVG, barresSVG, bornes } from './graphes.js';
import { ville, fermerGlacier, enfants, courbes, meilleurePaire, memeSens, lien, paires, CHAUD, TRANCHE, ENFANTS, CARTABLES, MOIS, ANNEES } from './correlation.js';

const AGES_COULEURS = ['#7d4fb3', '#2f6db5', '#2e8b57', '#c9a000', '#d07a00', '#c0392b'];
const CARTABLE_COULEURS = { rouge: '#d2463b', bleu: '#2f6db5', vert: '#2e8b57' };
const NEUTRE = '#5f6f8f';
const ENTRE = (a, b, t) => Math.round(a + (b - a) * t);
/** Couleur d'une température : bleu (froid) → jaune → rouge (chaud) */
export function couleurTemp(t, max = 22) {
  const x = Math.max(0, Math.min(1, t / max));
  const [c1, c2] = x < 0.5 ? [[47, 109, 181], [230, 180, 0]] : [[230, 180, 0], [210, 70, 59]];
  const k = x < 0.5 ? x * 2 : (x - 0.5) * 2;
  return `rgb(${ENTRE(c1[0], c2[0], k)},${ENTRE(c1[1], c2[1], k)},${ENTRE(c1[2], c2[2], k)})`;
}
const couleurMois = (m) => `hsl(${(m - 1) * 30}, 65%, 45%)`;
export const forcePct = (r) => `${r < 0 ? '−' : ''}${nombre(Math.round(Math.abs(r) * 100))} %`;

export function monterCorrelation(zone, livre) {
  const app = { scene: 'glaces', g: { vue: 'nuage', couleurTemp: false, tranche: false, experience: null }, p: { couleur: 'rien', age: null }, h: { n: 40, graine: 1 } };
  const racine = el('div', { class: 'cc-app' });
  zone.append(racine);
  const onglets = el('div', { class: 'rangee' });
  const reglages = el('div', { class: 'rangee cc-reglages' });
  const titre = el('div', { class: 'titre-appli' });
  const sousTitre = el('div', { class: 'etiquette' });
  const graphe = el('div', { class: 'cc-graphe' });
  const legende = el('div', { class: 'cc-legende' });
  const force = el('div', { class: 'cc-force' });
  const lecture = phraseLecture();
  const aide = el('div');
  const extra = el('div');
  racine.append(el('div', { class: 'carte-appli' }, onglets),
    el('div', { class: 'carte-appli' }, titre, sousTitre, reglages, graphe, legende, lecture, force, aide, extra));

  const SCENES = { glaces: '🍦 Glaces et coups de soleil', pieds: '👣 Pieds et lecture', hasard: '🎲 Le pur hasard' };
  const bouton = (texte, actif, f, cle) => el('button', { class: `petit${actif ? ' actif' : ''}`, onclick: f, 'data-cle': cle || null }, texte);

  // ---------- 1. Glaces et coups de soleil ----------
  function glaces() {
    const s = app.g;
    const semaines = s.experience ? s.experience.semaines : ville();
    titre.textContent = '🍦 Une ville, une année (données inventées)';
    sousTitre.textContent = 'Chaque semaine : les glaces vendues, les personnes venues à la pharmacie pour un coup de soleil, la température.';
    reglages.replaceChildren(
      bouton('Nuage de points', s.vue === 'nuage', () => app.regler({ vue: 'nuage' }), 'nuage'),
      bouton('📅 Le calendrier de l\'année', s.vue === 'calendrier', () => app.regler({ vue: 'calendrier' }), 'calendrier'),
      bouton('🌡 Colorier par la température', s.couleurTemp, () => app.regler({ couleurTemp: !s.couleurTemp }), 'temp'),
      bouton(`Seulement les semaines de ${TRANCHE[0]} à ${TRANCHE[1]} °C`, s.tranche, () => app.regler({ tranche: !s.tranche }), 'tranche'),
      bouton('🔬 Expérience : fermer le marchand de glaces', !!s.experience, () => app.regler({ experience: s.experience ? null : fermerGlacier() }), 'experience'));
    const dans = (w) => w.temp >= TRANCHE[0] && w.temp <= TRANCHE[1];
    const phrase = (w) => `Semaine ${w.w + 1} (${w.mois}) : <b>${nombre(w.glaces)}</b> glaces vendues${w.ferme ? ' (marchand fermé pour l\'expérience)' : ''}, <b>${w.soleil}</b> coup${w.soleil > 1 ? 's' : ''} de soleil, <b>${nombre(w.temp, 1)} °C</b>.`;
    if (s.vue === 'nuage') {
      const pts = semaines.map((w) => ({ x: w.glaces, y: w.soleil, couleur: s.couleurTemp ? couleurTemp(w.temp) : NEUTRE, pale: s.tranche && !dans(w), forme: w.ferme ? 'carre' : 'rond', phrase: phrase(w) }));
      graphe.replaceChildren(titreAxe('coups de soleil dans la semaine', 'y'),
        nuageSVG({ points: pts, axeX: bornes(semaines.map((w) => w.glaces), { depuisZero: true }), axeY: bornes(semaines.map((w) => w.soleil), { depuisZero: true }), zone: lecture, etiquette: 'nuage de points : glaces vendues et coups de soleil' }),
        titreAxe('glaces vendues dans la semaine', 'x'));
      aide.replaceChildren(aideLecture([
        '<b>Un point = une semaine</b> de l\'année (il y a 52 points).',
        'Le point est placé <b>de gauche à droite</b> selon le nombre de glaces vendues cette semaine-là (règle du bas), et <b>de bas en haut</b> selon le nombre de coups de soleil (règle de gauche).',
        'Un point en haut à droite : beaucoup de glaces <b>et</b> beaucoup de coups de soleil. En bas à gauche : peu des deux.',
        'Si les points forment une bande qui <b>monte</b> vers la droite, les deux nombres grandissent ensemble.',
        'Avec « 🌡 Colorier », chaque point prend la couleur de la température de sa semaine : bleu = froid, jaune = doux, rouge = chaud.',
        '<b>Touche un point</b> pour lire sa semaine en phrase.',
      ], { titre: 'Comment lire un nuage de points' }));
    } else {
      const ligne = (cle, nom, coul, fmt) => {
        const pts = semaines.map((w) => ({ x: w.w + 1, y: w[cle], couleur: coul, rayon: 4, phrase: phrase(w) }));
        return el('div', { class: 'cc-mini' }, titreAxe(nom, 'y'), nuageSVG({ points: pts, relier: true, axeX: { min: 1, max: 52, format: (v) => nombre(v), traits: [1, 10, 20, 30, 40, 52] }, axeY: bornes(pts.map((p) => p.y), { depuisZero: true }), format: fmt, zone: lecture, hauteur: 170, etiquette: nom }));
      };
      graphe.replaceChildren(ligne('temp', 'température (°C)', '#d2463b'), ligne('glaces', 'glaces vendues', '#7d4fb3'), ligne('soleil', 'coups de soleil', '#d07a00'), titreAxe('semaine de l\'année (1 = début janvier, 52 = fin décembre)', 'x'));
      aide.replaceChildren(aideLecture([
        'Trois petits graphiques, un sous l\'autre, avec <b>la même règle du bas</b> : les 52 semaines de l\'année, de janvier (à gauche) à décembre (à droite).',
        'Chaque graphique a <b>sa propre règle à gauche</b> : des °C, des glaces, des coups de soleil.',
        'Un point = une semaine ; la ligne relie les semaines dans l\'ordre.',
        'Regarde <b>quand</b> chaque courbe monte et descend : au même moment ?',
        '<b>Touche un point</b> pour lire sa semaine.',
      ], { titre: 'Comment lire le calendrier' }));
    }
    legende.innerHTML = s.couleurTemp || s.vue === 'calendrier'
      ? (s.couleurTemp && s.vue === 'nuage' ? `<span class="cc-degrade"></span> <span>0 °C (froid) → 11 °C → 22 °C et plus (chaud)</span>` : '')
      : '';
    if (s.vue === 'nuage' && s.experience) legende.innerHTML += ' <span>■ carré = semaine où le marchand de glaces était fermé</span>';
    const vis = s.tranche ? semaines.filter(dans) : semaines;
    const r = lien(vis.map((w) => w.glaces), vis.map((w) => w.soleil));
    force.innerHTML = `Force du lien entre glaces et coups de soleil ${s.tranche ? `(seulement les ${vis.length} semaines de ${TRANCHE[0]} à ${TRANCHE[1]} °C)` : '(toute l\'année)'} : <b>${forcePct(r)}</b>`;
    if (s.experience) {
      const e = s.experience;
      extra.replaceChildren(el('div', { class: 'etiquette' }, `L'expérience : parmi les ${e.nbChaudes} semaines chaudes (au moins ${CHAUD} °C), ${e.fermees.length} tirées au sort ont le marchand fermé.`),
        titreAxe('coups de soleil par semaine (en moyenne)', 'y'),
        barresSVG({ barres: [
          { nom: 'marchand fermé', valeur: e.soleilFerme, couleur: '#7d4fb3', phrase: `Les ${e.fermees.length} semaines chaudes <b>sans glaces</b> : ${nombre(e.soleilFerme, 1)} coups de soleil par semaine en moyenne (température moyenne ${nombre(e.tempFerme, 1)} °C).` },
          { nom: 'marchand ouvert', valeur: e.soleilOuvert, couleur: '#d07a00', phrase: `Les ${e.nbChaudes - e.fermees.length} autres semaines chaudes, <b>avec glaces</b> : ${nombre(e.soleilOuvert, 1)} coups de soleil par semaine en moyenne (température moyenne ${nombre(e.tempOuvert, 1)} °C).` },
        ], axeY: { min: 0, max: Math.ceil(Math.max(e.soleilFerme, e.soleilOuvert) / 5) * 5 + 5 }, zone: lecture, hauteur: 200, etiquette: 'coups de soleil, marchand fermé ou ouvert' }),
        el('p', { html: `Sans glaces : <b>${nombre(e.soleilFerme, 1)}</b> coups de soleil par semaine ; avec glaces : <b>${nombre(e.soleilOuvert, 1)}</b>. Presque pareil !` }));
    } else extra.replaceChildren();
    return { r, n: vis.length };
  }

  // ---------- 2. Pieds et lecture ----------
  function pieds() {
    const s = app.p;
    const liste = enfants();
    titre.textContent = '👣 60 enfants d\'une école (données inventées)';
    sousTitre.textContent = 'Pour chaque enfant : la longueur de son pied et le nombre de mots qu\'il lit en une minute.';
    reglages.replaceChildren(el('span', { class: 'etiquette' }, 'Colorier par :'),
      ...[['rien', 'rien'], ['age', 'âge'], ['mois', 'mois de naissance'], ['cartable', 'couleur du cartable']].map(([k, t]) => bouton(t, s.couleur === k, () => app.regler({ couleur: k }), `c-${k}`)),
      el('span', { class: 'etiquette' }, 'Montrer :'),
      bouton('tous', s.age === null, () => app.regler({ age: null }), 'a-tous'),
      ...ENFANTS.ages.map((a) => bouton(`${a} ans`, s.age === a, () => app.regler({ age: a }), `a-${a}`)));
    const coul = (e) => (s.couleur === 'age' ? AGES_COULEURS[e.age - 6] : s.couleur === 'mois' ? couleurMois(e.mois) : s.couleur === 'cartable' ? CARTABLE_COULEURS[e.cartable] : NEUTRE);
    const pts = liste.map((e) => ({ x: e.pied, y: e.lecture, couleur: coul(e), pale: s.age !== null && e.age !== s.age,
      phrase: `Un enfant de <b>${e.age} ans</b> (né en ${MOIS[e.mois - 1]}, cartable ${e.cartable}) : pied de <b>${nombre(e.pied, 1)} cm</b>, <b>${e.lecture}</b> mots lus en une minute.` }));
    graphe.replaceChildren(titreAxe('mots lus en une minute', 'y'),
      nuageSVG({ points: pts, axeX: bornes(liste.map((e) => e.pied)), axeY: bornes(liste.map((e) => e.lecture), { depuisZero: true }), zone: lecture, etiquette: 'nuage de points : pied et lecture' }),
      titreAxe('longueur du pied (en cm)', 'x'));
    legende.innerHTML = s.couleur === 'age' ? ENFANTS.ages.map((a, i) => `<span><i style="background:${AGES_COULEURS[i]}"></i>${a} ans</span>`).join(' ')
      : s.couleur === 'mois' ? MOIS.map((m, i) => `<span><i style="background:${couleurMois(i + 1)}"></i>${m.slice(0, 4)}.</span>`).join(' ')
        : s.couleur === 'cartable' ? CARTABLES.map((c) => `<span><i style="background:${CARTABLE_COULEURS[c]}"></i>${c}</span>`).join(' ') : '';
    aide.replaceChildren(aideLecture([
      '<b>Un point = un enfant.</b>',
      'De gauche à droite : la <b>longueur de son pied</b> (règle du bas, en cm). De bas en haut : combien de <b>mots il lit en une minute</b> (règle de gauche).',
      'Une bande qui monte vers la droite : les grands pieds vont avec les bons lecteurs.',
      'Les couleurs (si tu en choisis) ne changent pas la place des points : elles disent juste quelque chose de plus sur chaque enfant (légende sous le graphique).',
      '« Montrer : 8 ans » pâlit les autres points : on ne regarde plus que les enfants de 8 ans.',
      '<b>Touche un point</b> pour lire sa phrase.',
    ], { titre: 'Comment lire ce nuage de points' }));
    const vis = s.age === null ? liste : liste.filter((e) => e.age === s.age);
    const r = lien(vis.map((e) => e.pied), vis.map((e) => e.lecture));
    force.innerHTML = `Force du lien entre pied et lecture (${s.age === null ? 'tous les enfants' : `seulement les ${vis.length} enfants de ${s.age} ans`}) : <b>${forcePct(r)}</b>`;
    extra.replaceChildren();
    return { r, n: vis.length };
  }

  // ---------- 3. Le pur hasard ----------
  function hasard() {
    const s = app.h;
    const liste = courbes(s.n, s.graine);
    const best = meilleurePaire(liste);
    app.paire = best;
    titre.textContent = '🎲 Des courbes tirées au hasard';
    sousTitre.textContent = 'Chaque courbe est inventée : chaque année, elle monte ou descend au hasard, comme avec un dé. Aucune ne dépend d\'une autre.';
    reglages.replaceChildren(el('span', { class: 'etiquette' }, 'Fabriquer :'),
      ...[2, 10, 40, 100, 500].map((n) => bouton(`${n} courbes`, s.n === n, () => app.regler({ n }), `n-${n}`)),
      bouton('🎲 D\'autres courbes', false, () => app.regler({ graine: s.graine + 1 }), 'graine'));
    const mini = (c, coul) => {
      const pts = c.valeurs.map((v, a) => ({ x: a + 1, y: v, couleur: coul, rayon: 5, phrase: `Courbe n° ${c.numero}, « ${c.nom} », année ${a + 1} : <b>${nombre(v, 1)}</b>.${a ? ` ${v > c.valeurs[a - 1] ? 'Elle monte ↗' : 'Elle descend ↘'} depuis l'année ${a}.` : ''}` }));
      return el('div', { class: 'cc-mini' }, titreAxe(`n° ${c.numero} : « ${c.nom} » (inventé)`, 'y'),
        nuageSVG({ points: pts, relier: true, axeX: { min: 1, max: ANNEES, format: (v) => nombre(v), traits: Array.from({ length: ANNEES }, (_, i) => i + 1) }, axeY: bornes(c.valeurs), zone: lecture, hauteur: 160, etiquette: c.nom }));
    };
    graphe.replaceChildren(mini(best.a, '#7d4fb3'), mini(best.b, '#2e8b57'), titreAxe('année', 'x'));
    legende.innerHTML = '';
    aide.replaceChildren(aideLecture([
      'Deux petits graphiques avec <b>la même règle du bas</b> : les années 1 à 10.',
      'Chacun a <b>sa propre règle à gauche</b> (ses nombres à lui). Regarde surtout si la ligne <b>monte ou descend</b> d\'une année à l\'autre.',
      'Entre l\'année 1 et l\'année 10, il y a <b>9 changements</b>. On compte ceux où les deux courbes vont dans le même sens.',
      '<b>Touche un point</b> pour lire sa phrase.',
    ], { titre: 'Comment lire ces deux courbes' }));
    force.innerHTML = `Parmi ${nombre(s.n)} courbes, il y a ${nombre(paires(s.n))} paire${paires(s.n) > 1 ? 's' : ''} possible${paires(s.n) > 1 ? 's' : ''}. La paire qui se ressemble le plus va dans <b>le même sens ${best.s} année${best.s > 1 ? 's' : ''} sur ${ANNEES - 1}</b> (force du lien : ${forcePct(best.r)}).`;
    extra.replaceChildren();
    return { s: best.s, r: best.r, n: s.n };
  }

  app.dessiner = () => {
    onglets.replaceChildren(el('span', { class: 'etiquette' }, 'Exemple :'), ...Object.entries(SCENES).map(([k, t]) => bouton(t, app.scene === k, () => app.aller(k), `s-${k}`)));
    lecture.innerHTML = '👆 Touche un point pour lire sa phrase.';
    const r = app.scene === 'glaces' ? glaces() : app.scene === 'pieds' ? pieds() : hasard();
    app.dernier = r;
    livre.signaler('dessin', { scene: app.scene, ...r, etat: { ...app[app.scene[0]] } });
    return r;
  };
  app.aller = (scene, etat = {}) => { app.scene = scene; Object.assign(app[scene[0]], etat); return app.dessiner(); };
  app.regler = (etat) => { Object.assign(app[app.scene[0]], etat); return app.dessiner(); };
  app.memeSens = memeSens;
  app.dessiner();
  return app;
}
