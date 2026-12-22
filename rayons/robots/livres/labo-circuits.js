// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le labo des circuits » : un grand plan de travail avec toutes les pièces, le multimètre, et des défis.
import { el } from '../../../commun/outils.js';
import { appli, securite, modele, phrase, MOTS, LIENS, SECURITE_BASE, hypothese, attendre } from '../circuits/outils-livres.js';
import { F, src } from '../circuits/faits.js';
import { creerBac } from '../circuits/bac.js';

const TOUS = ['fil', 'pile', 'lampe', 'led', 'resistance', 'interrupteur', 'poussoir', 'inverseur', 'diode', 'moteur', 'buzzer', 'photoresistance', 'potentiometre'];
/** La taille du grand plan de travail, et la clé où le livre garde le circuit construit en accès libre. */
export const GRAND = { colonnes: 14, lignes: 10 };
const CLE_PLAN = 'plan';
const de = (d, type) => d.pieces.filter((p) => p.type === type);
const allumees = (d, type) => de(d, type).filter((p) => p.allume > 0.05);

/**
 * Les défis. verifier(d, memo, ev) reçoit le bilan du circuit (d), une petite mémoire du défi (memo)
 * et l'événement ('change', 'mesure'…) ; il renvoie true quand c'est réussi.
 */
export const DEFIS = [
  { id: 'lampe', titre: 'Allume une lampe', aide: 'Une pile, une lampe, et des fils pour faire le tour.', outils: ['fil', 'pile', 'lampe'],
    verifier: (d) => !d.courtCircuit && allumees(d, 'lampe').length >= 1 },
  { id: 'led', titre: 'Allume une LED sans la griller', aide: 'Une LED toute seule sur une pile de 9 V grille. Que faut-il ajouter ? Attention au sens !', outils: ['fil', 'pile', 'led', 'resistance'],
    verifier: (d) => !d.courtCircuit && allumees(d, 'led').length >= 1 && !de(d, 'led').some((p) => p.grillee) },
  { id: 'deux-fort', titre: 'Deux lampes qui brillent fort', aide: 'Chacune doit briller presque autant qu\'une lampe seule sur une pile plate.', outils: ['fil', 'pile', 'lampe'],
    verifier: (d) => !d.courtCircuit && de(d, 'lampe').filter((p) => p.allume > 0.8).length >= 2 },
  { id: 'un-pour-deux', titre: 'Un interrupteur pour deux lampes', aide: 'Deux lampes allumées quand l\'interrupteur est fermé, toutes les deux éteintes quand il est ouvert. Essaie les deux positions.', outils: ['fil', 'pile', 'lampe', 'interrupteur'],
    verifier: (d, m) => {
      const i = de(d, 'interrupteur')[0];
      if (!i || de(d, 'lampe').length < 2 || d.courtCircuit) return false;
      const toutes = allumees(d, 'lampe').length === de(d, 'lampe').length, aucune = allumees(d, 'lampe').length === 0;
      if (i.ferme && toutes) m.ferme = true;
      if (!i.ferme && aucune) m.ouvert = true;
      return !!(m.ferme && m.ouvert);
    } },
  { id: 'escalier', titre: 'Le va-et-vient, toi-même', aide: 'Une lampe, deux inverseurs (touche un POINT pour en poser un). Chacun des deux doit pouvoir allumer et éteindre.', outils: ['fil', 'pile', 'lampe', 'inverseur'],
    verifier: (d, m, ev, p) => {
      if (d.courtCircuit || de(d, 'inverseur').length < 2) return false;
      const on = allumees(d, 'lampe').length > 0;
      if (m.avant === undefined) m.avant = on;
      if (ev === 'touche' && p && p.type === 'inverseur') { if (on !== m.avant) m[p.id] = (m[p.id] || 0) + 1; m.avant = on; }
      return de(d, 'inverseur').filter((x) => (m[x.id] || 0) >= 1).length >= 2 && Object.keys(m).filter((k) => k !== 'avant').reduce((s, k) => s + m[k], 0) >= 3;
    } },
  { id: 'moteur', titre: 'Le moteur dans les deux sens', aide: 'Fais tourner le moteur, puis fais-le tourner à l\'envers (🔄 sur la pile… ou sur le moteur ?).', outils: ['fil', 'pile', 'moteur'],
    verifier: (d, m) => {
      for (const x of de(d, 'moteur')) if (x.allume > 0.3 && !d.courtCircuit) m[x.U > 0 ? 'plus' : 'moins'] = true;
      return !!(m.plus && m.moins);
    } },
  { id: 'feu', titre: 'Une LED rouge et une verte ensemble', aide: 'Les deux allumées en même temps, aucune grillée.', outils: ['fil', 'pile', 'led', 'resistance'],
    verifier: (d) => !d.courtCircuit && allumees(d, 'led').some((p) => p.couleur === 'rouge') && allumees(d, 'led').some((p) => p.couleur === 'verte') && !de(d, 'led').some((p) => p.grillee) },
  { id: 'trois-volts', titre: 'Mesure 3 V', aide: 'Avec des piles rondes de 1,5 V et le multimètre (📏 Tension).', outils: ['fil', 'pile'],
    verifier: (d, m, ev, p) => ev === 'mesure' && p && p.type === 'V' && Math.abs(Math.abs(p.U) - 2 * F.pileAA.v) < 0.05 },
  { id: 'sonnette', titre: 'La sonnette', aide: 'Un buzzer qui sonne seulement pendant qu\'on appuie sur le bouton-poussoir.', outils: ['fil', 'pile', 'buzzer', 'poussoir'],
    verifier: (d, m) => {
      const b = de(d, 'buzzer')[0], pp = de(d, 'poussoir')[0];
      if (!b || !pp || d.courtCircuit) return false;
      if (pp.ferme && b.allume > 0) m.sonne = true;
      if (!pp.ferme && b.allume === 0) m.silence = true;
      return !!(m.sonne && m.silence);
    } },
];

/**
 * « Hypothèse d'abord » : avant de construire, l'enfant choisit son PLAN (une question par défi, une seule réponse) ;
 * le plan de travail s'ouvre après le verrou, et la réponse explique la règle à utiliser. On construit ensuite
 * d'après ce plan raisonné, plus au hasard.
 */
export const PLANS_DEFIS = {
  lampe: { q: 'Pour que la lampe s\'allume, il faut…', choix: [['boucle', 'une boucle fermée : de la pile à la lampe, et retour à la pile', '🔁'], ['un', 'un seul fil de la pile à la lampe', '➖']], r: 'boucle', e: 'Le courant doit faire tout le tour : sortir par le + et revenir par le −.' },
  led: { q: 'Sur une pile de 9 V, que faut-il mettre avec la LED ?', choix: [['resistance', 'une résistance, à la file avec elle', '▭'], ['rien', 'rien : la retourner suffit', '🔄'], ['deux', 'une deuxième LED', '💡']], r: 'resistance', e: 'Sans résistance, rien ne limite le courant : la LED grille. Et la patte longue vers le + !' },
  'deux-fort': { q: 'Pour que deux lampes brillent fort, on les branche…', choix: [['serie', 'à la file (en série)', '➡️'], ['parallele', 'chacune sur son chemin (en parallèle)', '🔀']], r: 'parallele', e: 'En parallèle, chacune reçoit toute la poussée de la pile ; en série, elles se la partagent.' },
  'un-pour-deux': { q: 'Où mettre l\'interrupteur pour qu\'il commande les deux lampes ?', choix: [['commun', 'sur le chemin commun, près de la pile', '🚪'], ['une', 'sur le chemin d\'une seule lampe', '💡']], r: 'commun', e: 'Tout le courant passe par le chemin commun : le couper éteint tout.' },
  escalier: { q: 'Combien de fils faut-il entre les deux inverseurs ?', choix: [['1', 'un', '1️⃣'], ['2', 'deux', '2️⃣'], ['3', 'trois', '3️⃣']], r: '2', e: 'Deux fils : chaque lame peut choisir l\'un ou l\'autre. La lampe s\'allume quand les deux lames choisissent le même fil.' },
  moteur: { q: 'Pour faire tourner le moteur à l\'envers, on retourne…', choix: [['un', 'la pile, ou bien le moteur', '🔄'], ['deux', 'la pile et le moteur, tous les deux', '🔄🔄'], ['fil', 'un fil', '〰️']], r: 'un', e: 'Retourner l\'un des deux change le sens du courant dans le moteur. Retourner les deux, c\'est revenir au sens du début.' },
  feu: { q: 'Chaque LED doit être sur un chemin qui contient aussi…', choix: [['resistance', 'une résistance', '▭'], ['interrupteur', 'un interrupteur', '🚪'], ['rien', 'rien de plus', '🚫']], r: 'resistance', e: 'Une résistance par chemin de LED (ou une seule si les deux LED sont à la file).' },
  'trois-volts': { q: 'Combien de piles rondes de 1,5 V à la file pour mesurer 3 V ?', choix: [['1', 'une', '1️⃣'], ['2', 'deux', '2️⃣'], ['3', 'trois', '3️⃣']], r: '2', e: '1,5 + 1,5 = 3 V : à la file, les poussées s\'ajoutent.' },
  sonnette: { q: 'Pour que ça sonne seulement pendant qu\'on appuie, on prend…', choix: [['poussoir', 'un bouton-poussoir', '🔘'], ['interrupteur', 'un interrupteur', '🚪']], r: 'poussoir', e: 'Le poussoir ne reste fermé que tant qu\'on appuie ; l\'interrupteur reste où on le laisse.' },
};

function labo(app, livre, { avecDefis }) {
  app.vider(); app.titre(avecDefis ? 'Les défis du labo' : 'Le grand plan de travail');
  const reussis = new Set(Object.keys(livre.reussites()));
  let defi = null, memo = {};
  const consigne = phrase(avecDefis ? 'Choisis un défi.' : 'Toutes les pièces sont là. Construis ce que tu veux !');
  const liste = el('div', { class: 'defis-elec' });
  const zoneBac = el('div');
  function majListe() {
    liste.replaceChildren(...DEFIS.map((x, k) => el('button', { class: `petit${reussis.has(x.id) ? ' reussi' : ''}`, 'data-defi': x.id, 'aria-pressed': String(defi === x), onclick: () => choisir(x) }, `${k + 1}. ${x.titre}`)));
  }
  function monter(outils) {
    if (app.bac) { app.bac.detruire(); app.bac = null; }
    zoneBac.replaceChildren();
    // le grand plan : 14 × 10 points (l'ancien faisait 7 × 5 : quatre fois plus de place) ; on s'y promène et on zoome
    app.bac = creerBac(zoneBac, { colonnes: GRAND.colonnes, lignes: GRAND.lignes, grand: true, outils, electrons: false,
      pleinEcran: zoneBac.closest('.appli') || undefined, agrandir: () => livre.agrandir(true),
      circuit: avecDefis ? [] : livre.lire(CLE_PLAN, []), quand: (ev, d) => {
      if (ev === 'grille') livre.dire('💥 Une pièce a grillé (trop de courant). Touche-la avec ✋ pour la changer.', 'erreur');
      if (!avecDefis && ev === 'change' && app.bac) livre.garder(CLE_PLAN, app.bac.plan());
      if (!defi) return;
      const bil = ev === 'change' ? d : app.bac.bilan();
      if (defi.verifier(bil, memo, ev, d) && !memo.fait) {
        memo.fait = true; reussis.add(defi.id); livre.reussir(defi.id); majListe();
        consigne.innerHTML = `🎉 <b>Défi réussi : ${defi.titre} !</b> ${reussis.size >= DEFIS.length ? 'Tu as réussi tous les défis du labo : bravo, électronicien !' : 'Choisis le suivant.'}`;
        livre.signaler('reussi', { id: defi.id, n: reussis.size });
      }
    } });
    app.bac.etat.reglages.pile = 'plate';
  }
  const zonePlan = el('div', { class: 'plan-defi-elec' });
  function choisir(x) {
    defi = x; memo = {};
    consigne.innerHTML = `<b>${x.titre}</b> — ${x.aide}${reussis.has(x.id) ? ' (déjà réussi ✔️ : tu peux le refaire)' : ''}`;
    monter(x.outils); majListe();
    // le plan d'abord : une hypothèse par défi (gardée : en revenant, elle est remontrée verrouillée)
    const P = PLANS_DEFIS[x.id];
    zonePlan.replaceChildren();
    if (!P) return;
    const liberer = attendre(zoneBac, { message: '🔬 Choisis d\'abord ton plan (juste au-dessus), puis le plan de travail s\'ouvre.' });
    const h = hypothese({ livre, id: `plan-${x.id}`, compact: true, question: `🧭 Ton plan : ${P.q}`,
      choix: P.choix.map(([v, t, icone]) => ({ v, t, icone })), reponse: P.r, motResultat: 'Le bon plan',
      expliquer: () => P.e, reveler: () => liberer() });
    zonePlan.append(h.el);
    app.plan = h;
  }
  app.corps.append(avecDefis ? liste : '', consigne, zonePlan, zoneBac);
  if (avecDefis) majListe();
  monter(TOUS);
  app.labo = { choisir: (id) => choisir(DEFIS.find((x) => x.id === id)) };
}

export default {
  titre: 'Le labo des circuits',
  sousTitre: 'toutes les pièces, le multimètre et des défis',
  // Sur téléphone (commun/telephone.js) : le plan seul à l'écran (la palette dans le tiroir « 🧰 Outils »), le reste à un toucher
  telephonePanneaux: [
    { nom: '🔌 Plan', el: '.boite-bac > .tel-tiroir-barre, .boite-bac > .palette-bac, .boite-bac > .reglage-bac, .boite-bac > .cadre-bac, .boite-bac > .info-bac', remplir: '.cadre-bac > svg.bac-circuits' },
    { nom: '📏 Mesures', el: '.boite-bac > .rangee:not(.reglage-bac)' },
    { nom: '📋 Défi', el: '.q-sci, .plan-defi-elec, .defis-elec' },
  ],
  telephoneGalerie: { el: '.corps-elec:has(> .carte-exemple)' }, // (la page des exemples : des cartes qu'on feuillette)
  // 💾 Mes projets (commun/projets.js) : un projet = le circuit du grand plan de travail (les défis restent à part)
  projets: { atelier: 'robots-circuits', titre: '🔌 Le labo des circuits', icone: '🔌', cles: [CLE_PLAN] },
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Le labo', titre: 'Bienvenue au labo',
      texte: `<p>Ici, toutes les pièces de la boîte sont à toi. Le mode d'emploi :</p>
<ul><li>choisis une pièce en haut, puis touche un <b>trait</b> entre deux points pour la poser (l'inverseur, lui, se pose sur un <b>point</b>) ;</li>
<li><b>✋ Toucher</b> : ouvrir ou fermer un interrupteur, appuyer sur le poussoir, faire jour ou nuit sur la photorésistance, tourner le potentiomètre, changer une pièce grillée ;</li>
<li><b>🔄 Retourner</b> : mettre une pile, une LED ou une diode dans l'autre sens ;</li>
<li><b>📏 Tension</b> et <b>🌊 Courant</b> : le ${MOTS.multimetre} ;</li>
<li><b>📐 Voir le schéma</b> : passer du dessin au schéma, et <b>🔵 Montrer les électrons</b> ;</li>
<li><b>le plan est grand</b> : glisse le doigt pour te promener, écarte deux doigts (ou la molette) pour zoomer, <b>🔍 Tout voir</b> pour retrouver ton circuit, <b>⛶ Plein écran</b> pour avoir toute la place ;</li>
<li><b>⬚ Choisir et déplacer</b> : entoure plusieurs pièces en glissant, puis fais-les glisser ensemble (les fils suivent).</li></ul>
<p>Ton circuit est gardé : tu le retrouves en revenant.</p>
<p>Les petits points jaunes montrent le courant : plus ils vont vite, plus il y a de courant.</p>
${modele(`Le labo calcule les tensions et les courants avec la vraie méthode des logiciels d'électronique (les lois d'Ohm et de Kirchhoff). Mais certaines pièces sont des ${MOTS.modele}s simplifiés : la LED a un seuil net, la lampe et le moteur sont des résistances fixes, les piles ne s'usent jamais. Voir ${LIENS.modeles}.`)}
${SECURITE_BASE}`,
      entree(app, livre) { labo(app, livre, { avecDefis: false }); },
    },
    {
      chapitre: 'Les défis', titre: 'Les défis',
      texte: (livre) => {
        const r = livre.reussites();
        const n = DEFIS.filter((x) => r[x.id]).length;
        return `<p>${DEFIS.length} défis, du plus simple au plus malin. Choisis-en un dans l'appli. D'abord, <b>ton plan</b> : une question, une seule réponse (comment vas-tu t'y prendre ?). Puis un plan de travail vide s'ouvre, avec les pièces utiles.</p>
<p>Défis réussis : <b>${n} sur ${DEFIS.length}</b>.</p>
<p>Coups de pouce :</p>
<ul><li>une LED a besoin d'une résistance (souviens-toi du calcul de ${LIENS.livre('composants', 'La boîte des composants')}) ;</li>
<li>pour que deux lampes brillent fort, chacune doit avoir son propre chemin ;</li>
<li>pour le va-et-vient, relis ${LIENS.livre('circuit', 'Le circuit qui fait le tour')} ;</li>
<li>deux piles à la file : leurs tensions s'ajoutent.</li></ul>
<p data-quand="reussi" class="cache">🎉 Bravo ! Le défi suivant t'attend.</p>`;
      },
      entree(app, livre) { labo(app, livre, { avecDefis: true }); },
      quand: { reussi(d, livre) { livre.majTexte(); } },
    },
    {
      chapitre: 'Pour de vrai', titre: 'Et pour de vrai ?',
      texte: `<p>Tout ce que tu as construit ici, tu peux le construire pour de vrai, avec un adulte : une pile plate ou des piles rondes, des petites lampes ou des LED avec leurs résistances, des fils avec des pinces, ou une plaque d'essai.</p>
${securite(`<ul><li><b>Jamais</b> la prise du mur : elle pousse à 230 V ${src('secteur230')}.</li>
<li>Des <b>petites piles</b> seulement, pas de batteries au lithium (téléphones, tablettes) : abîmées ou court-circuitées, elles chauffent beaucoup.</li>
<li>Pas de court-circuit : un fil seul entre le + et le − fait chauffer la pile. Si ça chauffe, on débranche.</li>
<li>Une LED, toujours avec sa résistance.</li>
<li>On construit avec un adulte, sur une table dégagée.</li></ul>`)}
<p>Les fiches à fabriquer sont dans la planche 🛠️ À fabriquer pour de vrai (« Allumer une LED », « Fabriquer un électroaimant »…).</p>
<p>Le savais-tu ? Il existe un poisson électrique, l'anguille électrique, qui peut produire jusqu'à 860 volts ${src('anguille')} ! Lui sait ce qu'il fait ; nous, on garde nos petites piles.</p>`,
      entree(app) {
        app.vider(); app.titre('Ta boîte pour de vrai');
        app.corps.append(...[['🔋', 'Une pile plate de 4,5 V', 'ou des piles rondes de 1,5 V dans un boîtier.'], ['💡', 'Des LED et des résistances', 'par exemple 470 Ω pour une LED sur une pile de 9 V (calcul page « Calculer la résistance »).'], ['🔌', 'Des fils avec des pinces', 'ou une plaque d\'essai et des petits fils.'], ['🧑‍🔧', 'Un adulte', 'pour vérifier le circuit avant de brancher la pile.']].map(([i, t, d]) => el('div', { class: 'carte-appli carte-exemple' }, el('div', { class: 'icone-sci' }, i), el('div', {}, el('b', {}, t), el('p', {}, d)))));
      },
    },
  ],
};
