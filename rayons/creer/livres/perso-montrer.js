// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le montrer plutôt que le dire » : au lieu d'écrire « elle est triste », montrer son visage, sa posture,
// sa façon de parler, ce qu'elle fait. Appli : dire / montrer côte à côte, visage, posture, « D'accord » dit de
// sept façons, devinettes des sentiments, et une scène à composer (visage + posture + réplique).
import { el, melanger } from '../../../commun/outils.js';
import { rangeeChoix, JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { quiz } from '../mythes/commun.js';
import { hypothese } from '../../../commun/hypothese.js';
import { dessinerPose, EXPRESSIONS, POSTURES } from '../personnage/commun.js';

export const SENTIMENTS = [['joie', '😊 Joie'], ['tristesse', '😢 Tristesse'], ['colere', '😠 Colère'], ['peur', '😨 Peur'], ['surprise', '😮 Surprise'], ['fierte', '😌 Fierté'], ['gene', '😳 Gêne']];
const NOM_SENTIMENT = Object.fromEntries(SENTIMENTS.map(([v, t]) => [v, t.slice(t.indexOf(' ') + 1).toLowerCase()]));
export const PAIRES = [
  { s: 'tristesse', dire: 'Lila est triste.', montrer: 'Lila pousse ses petits pois du bout de sa fourchette, sans un mot. Elle n\'a même pas regardé le dessert.', expression: 'triste', posture: 'abattu' },
  { s: 'joie', dire: 'Tom est content.', montrer: 'Tom dévale l\'escalier quatre à quatre en chantonnant, et serre le chien dans ses bras.', expression: 'content', posture: 'bondit' },
  { s: 'colere', dire: 'Sam est fâché.', montrer: 'Sam croise les bras et fixe le mur. « Je ne joue plus », dit-il entre ses dents.', expression: 'fache', posture: 'croise' },
  { s: 'peur', dire: 'Nina a peur.', montrer: 'Nina se fait toute petite derrière la porte. Elle retient son souffle en écoutant les craquements du grenier.', expression: 'peur', posture: 'recroqueville' },
  { s: 'fierte', dire: 'Léo est fier.', montrer: 'Léo pose les mains sur les hanches et fait visiter sa cabane à tout le monde, trois fois de suite.', expression: 'fier', posture: 'fier' },
  { s: 'gene', dire: 'Maé est gênée.', montrer: 'Maé regarde ses chaussures, les joues toutes roses, les mains cachées dans le dos.', expression: 'gene', posture: 'timide' },
  { s: 'surprise', dire: 'Ali est surpris.', montrer: 'Ali en lâche son cornet de glace : « Quoi ?! Un chameau dans le jardin ? »', expression: 'surpris', posture: 'droit' },
];
const SENS_EXPRESSION = { content: 'joie', triste: 'tristesse', fache: 'colere', peur: 'peur', surpris: 'surprise', fier: 'fierte', gene: 'gene', neutre: '' };
const SENS_POSTURE = { droit: [], bondit: ['joie', 'surprise'], abattu: ['tristesse'], croise: ['colere'], fier: ['fierte', 'colere'], timide: ['gene'], recroqueville: ['peur'] };
export const PAROLES = [
  { t: 'Youpi ! On y va tout de suite !', s: ['joie'] }, { t: '… Bon. Si tu veux.', s: ['tristesse'] }, { t: 'C\'est PAS juste !', s: ['colere'] },
  { t: 'Tu… tu as entendu ce bruit ?', s: ['peur'] }, { t: 'Quoi ?! Pas possible !', s: ['surprise'] }, { t: 'Regardez tous : c\'est moi qui l\'ai fait !', s: ['fierte'] },
  { t: 'Euh… je… non, rien…', s: ['gene'] },
];
const DACCORD = [
  { q: '« D\'accord !!! Trop bien ! »', bonne: 'joie', explication: 'Les points d\'exclamation et « trop bien » sautent de joie.' },
  { q: '« D\'ACCORD. » (et il claque la porte)', bonne: 'colere', explication: 'Les majuscules crient, et la porte claquée en dit long.' },
  { q: '« D\'ac… d\'accord… » (tout bas, en reculant)', bonne: 'peur', explication: 'Les mots qui hésitent et le pas en arrière montrent la peur.' },
  { q: '« Mouais… d\'accord. » (sans lever les yeux)', bonne: 'tristesse', explication: 'Une voix sans élan, un regard baissé : la tristesse.' },
  { q: '« D\'accord ? D\'accord ?! Vraiment ? »', bonne: 'surprise', explication: 'Elle répète, elle n\'en revient pas : c\'est la surprise.' },
  { q: '« D\'accord… » (en rougissant jusqu\'aux oreilles)', bonne: 'gene', explication: 'Rougir et parler tout bas : la gêne.' },
];

const pose = (o) => el('div', { class: 'cp-pose-cadre', html: dessinerPose(o) });

function monter(zone, livre) {
  const app = { paire: 0 };
  const scene = el('div', { class: 'cp-scene' });
  zone.append(scene);

  app.direMontrer = (i = app.paire) => {
    app.mode = 'dire'; app.paire = (i + PAIRES.length) % PAIRES.length;
    const p = PAIRES[app.paire];
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, el('div', { class: 'hs-deux' },
      el('div', { class: 'hs-version cp-dire' }, el('div', { class: 'hs-etiquette' }, '🗣️ On le DIT'), el('p', { class: 'cp-citation' }, p.dire)),
      el('div', { class: 'hs-version cp-montrer' }, el('div', { class: 'hs-etiquette' }, '🎬 On le MONTRE'), el('p', { class: 'cp-citation' }, p.montrer))),
    el('div', { class: 'cp-centre' }, pose({ expression: p.expression, posture: p.posture }))));
  };

  app.visage = (expression = 'content') => {
    app.mode = 'visage';
    const vue = el('div', { class: 'cp-centre' });
    const dessiner = (e) => { app.expression = e; vue.replaceChildren(pose({ expression: e, posture: 'droit' })); livre.signaler('visage', e); };
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, vue, el('div', { class: 'hs-etiquette' }, 'Change seulement le visage :'), rangeeChoix(EXPRESSIONS, expression, dessiner)));
    dessiner(expression);
  };

  app.posture = (posture = 'abattu') => {
    app.mode = 'posture';
    const vue = el('div', { class: 'cp-centre' });
    const dessiner = (q) => { app.pose = q; vue.replaceChildren(pose({ expression: 'neutre', posture: q })); livre.signaler('posture', q); };
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, vue, el('div', { class: 'hs-etiquette' }, 'Le visage reste calme. Change seulement le corps :'), rangeeChoix(POSTURES, posture, dessiner)));
    dessiner(posture);
  };

  app.daccord = () => {
    app.mode = 'daccord';
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, el('p', { class: 'hs-question' }, 'Le même mot, « d\'accord », dit de six façons. Quel sentiment ?'),
      quiz(DACCORD, SENTIMENTS, { livre, id: 'daccord', rappel: 'Les indices : la ponctuation (!!! ou …), les majuscules qui crient, les mots qui hésitent, et ce que fait le corps.', surFin: (bons) => { if (bons >= 4) livre.reussir('daccord'); livre.signaler('daccord-fini', bons); } })));
  };

  // Devinettes : chaque sentiment est une hypothèse (une seule réponse), puis la comparaison cite la phrase qui le DISAIT
  app.devine = () => {
    app.mode = 'devine';
    const liste = melanger([...PAIRES]);
    const questions = liste.map((p) => ({ q: '', bonne: p.s, explication: `Le texte n'a jamais écrit le mot. Pour le dire, on aurait écrit : « ${p.dire} »`, p }));
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, quiz(questions, SENTIMENTS, {
      livre, id: 'devine', rappel: 'Regarde le visage, la posture, et ce que fait le personnage : ce sont tes indices.',
      avant: (q) => el('div', { class: 'cp-devinette' }, pose({ expression: q.p.expression, posture: q.p.posture }), el('p', { class: 'cp-citation' }, q.p.montrer)),
      surFin: (bons) => { if (bons >= 5) livre.reussir('devine'); livre.signaler('devine-fini', bons); },
    })));
  };

  app.composer = (init = {}) => {
    app.mode = 'scene';
    const etat = { cible: livre.lire('cible', 'joie'), expression: 'neutre', posture: 'droit', parole: -1, ...init };
    app.etatScene = etat;
    const vue = el('div', { class: 'cp-scene-vue' });
    const avis = el('p', { class: 'hs-dit', 'aria-live': 'polite' });
    // Hypothèse d'abord : avant de vérifier, l'enfant prévoit combien de ses 3 indices montrent le sentiment
    const prediction = el('div', { class: 'cp-prediction' });
    let h = null;
    const nouvellePrediction = () => {
      h = hypothese({
        livre, id: 'scene-indices', compact: true, memoire: false,
        question: `🔬 Avant de vérifier : combien de tes 3 indices (visage, posture, réplique) montrent la <b>${NOM_SENTIMENT[etat.cible]}</b> ?`,
        choix: [0, 1, 2, 3].map((k) => ({ v: k, t: `${k} sur 3` })),
        reponse: () => indices().filter(Boolean).length,
        reveler: () => { verifier(); },
        comparer: (pari, vrai) => (pari === vrai ? `👍 Bien prévu : ${vrai} sur 3.`
          : `🤔 Tu prévoyais ${pari} sur 3, le livre en compte ${vrai}. ${vrai > pari ? 'Tes indices en disent plus que tu ne le pensais.' : 'Un indice raconte autre chose que ce que tu voulais montrer : relis le tableau des sentiments.'}`),
      });
      prediction.replaceChildren(h.el);
    };
    const dessiner = () => {
      vue.replaceChildren(pose({ expression: etat.expression, posture: etat.posture }), etat.parole >= 0 ? el('div', { class: 'cp-bulle' }, PAROLES[etat.parole].t) : el('div', { class: 'cp-bulle vide' }, '…'));
      avis.textContent = '';
      if (!h || h.etat !== 'question') nouvellePrediction();
    };
    const indices = () => { const c = etat.cible; return [SENS_EXPRESSION[etat.expression] === c, SENS_POSTURE[etat.posture].includes(c), etat.parole >= 0 && PAROLES[etat.parole].s.includes(c)]; };
    const verifier = () => {
      const c = etat.cible;
      const pts = indices();
      const n = pts.filter(Boolean).length;
      const manque = ['le visage', 'la posture', 'la réplique'].filter((_, k) => !pts[k]);
      avis.textContent = n === 3 ? `✔ Parfait : le visage, le corps et la voix montrent tous la ${NOM_SENTIMENT[c]}. Pas besoin de l'écrire !` : `${n} sur 3. Regarde encore : ${manque.join(', ')}.`;
      if (n === 3) livre.reussir('scene');
      livre.signaler('verifie', n);
      return n;
    };
    const cible = rangeeChoix(SENTIMENTS, etat.cible, (v) => { etat.cible = v; livre.garder('cible', v); h = null; dessiner(); });
    scene.replaceChildren(el('div', { class: 'cp-atelier' },
      el('div', { class: 'cp-gauche' }, el('div', { class: 'hs-etiquette' }, '🎯 Le sentiment à MONTRER :'), cible, vue, prediction, avis),
      el('div', { class: 'cp-reglages' },
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '1. Le visage'), rangeeChoix(EXPRESSIONS, etat.expression, (v) => { etat.expression = v; dessiner(); }, { classe: 'cp-visages' })),
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '2. La posture'), rangeeChoix(POSTURES, etat.posture, (v) => { etat.posture = v; dessiner(); }, { classe: 'cp-postures' })),
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '3. Ce qu\'il dit'), rangeeChoix(PAROLES.map((p, k) => [String(k), p.t]), String(etat.parole), (v) => { etat.parole = Number(v); dessiner(); }, { classe: 'cp-paroles' })))));
    // « Montre-moi » : la réponse est montrée (rien n'est noté), puis la vérification
    app.verifier = () => { if (h && h.etat === 'question') h.montrer(); return verifier(); };
    dessiner();
  };

  app.direMontrer(0);
  return app;
}

export default avecLisMoi({
  titre: 'Le montrer plutôt que le dire',
  sousTitre: 'le visage, le corps, la voix',
  monter,
  pages: [
    {
      chapitre: 'Montrer', titre: 'Dire ou montrer ?',
      texte: `<p>On peut écrire « Lila est triste. » C'est clair… mais on ne ressent pas grand-chose.</p>
        <p>On peut aussi <b>montrer</b> ce qu'elle fait : elle pousse ses petits pois sans un mot, elle ne regarde même pas le dessert. Le lecteur <b>devine</b> tout seul qu'elle est triste… et il le ressent.</p>
        <p>Les écrivains se le répètent souvent : « <b>Montre, ne dis pas.</b> »</p>
        <button class="montre" data-action="autre">Montre-moi un autre exemple</button>`,
      entree(app) { app.direMontrer(app.paire); },
      actions: { autre(app) { app.direMontrer(app.paire + 1); } },
    },
    {
      chapitre: 'Montrer', titre: 'Le visage',
      texte: `<p>Sur un visage, trois choses suffisent presque : les <b>sourcils</b>, les <b>yeux</b> et la <b>bouche</b>.</p>
        <ul><li>sourcils froncés vers le nez : colère ;</li><li>sourcils relevés, bouche ronde : surprise ;</li><li>grands yeux tout blancs, bouche qui tremble : peur ;</li><li>joues roses, regard de côté : gêne.</li></ul>
        <p>Dans une BD, c'est souvent le visage qui parle en premier.</p>
        <button class="montre" data-action="fache">Montre-moi la colère</button>
        <button class="montre" data-action="surpris">Montre-moi la surprise</button>`,
      entree(app) { app.visage(app.expression || 'content'); },
      actions: { fache(app) { app.visage('fache'); }, surpris(app) { app.visage('surpris'); } },
    },
    {
      chapitre: 'Montrer', titre: 'La posture',
      texte: `<p>Le corps aussi parle ! Les grands appellent ça la <span class="mot" data-def="La façon de tenir son corps : debout bien droit, épaules tombantes, bras croisés, recroquevillé…">posture</span>.</p>
        <p>Avec <b>le même visage calme</b>, regarde : des épaules qui tombent font penser à la tristesse ; des bras croisés, à la bouderie ; des bras en l'air, à la joie ; se faire tout petit, à la peur.</p>
        <button class="montre" data-action="bondit">Bras en l'air</button>
        <button class="montre" data-action="croise">Bras croisés</button>`,
      entree(app) { app.posture(app.pose || 'abattu'); },
      actions: { bondit(app) { app.posture('bondit'); }, croise(app) { app.posture('croise'); } },
    },
    {
      chapitre: 'Montrer', titre: 'La façon de parler',
      texte: `<p>Un même mot change de sens selon la <b>façon</b> de le dire : fort ou tout bas, vite ou en hésitant, avec des points d'exclamation ou des points de suspension…</p>
        <p>Et ce qu'on fait en parlant compte aussi : claquer une porte, reculer, rougir.</p>
        <p>Écoute « d'accord » dit de six façons, et devine le sentiment.</p>
        <button class="montre" data-action="daccord">Recommencer</button>`,
      entree(app) { app.daccord(); },
      actions: { daccord(app) { app.daccord(); } },
    },
    {
      chapitre: 'Deviner', titre: 'Jeu : devine le sentiment',
      texte: `<p>Chaque phrase <b>montre</b> un sentiment sans jamais le nommer.</p>
        <p>Lis-la, regarde le personnage, et choisis : joie, tristesse, colère, peur, surprise, fierté ou gêne ?</p>
        <button class="montre" data-action="devine">Nouvelle partie</button>
        <div data-quand="devine-fini" class="cache encadre retiens">Le lecteur aime deviner : en <b>montrant</b>, on lui laisse ce plaisir.</div>`,
      entree(app) { app.devine(); },
      actions: { devine(app) { app.devine(); } },
    },
    {
      chapitre: 'À toi', titre: 'À toi : compose la scène',
      texte: `<p>Choisis un sentiment à <b>montrer</b>. Puis donne au personnage un visage, une posture et une réplique qui le montrent… sans jamais écrire le mot.</p>
        <p>Avant de vérifier, <b>prévois</b> : combien de tes 3 indices (visage, posture, réplique) montrent vraiment ce sentiment ? Le livre compte ensuite avec toi.</p>
        <button class="montre" data-action="exemple">Montre-moi une scène réussie</button>
        ${JAMAIS_OBLIGE}
        <div class="encadre retiens">Parfois, dire est très bien : « Il était tard. » Pas besoin de tout montrer ! On montre surtout les moments <b>importants</b>.</div>`,
      entree(app) { app.composer(); },
      actions: { exemple(app, livre) { livre.garder('cible', 'fierte'); app.composer({ cible: 'fierte', expression: 'fier', posture: 'fier', parole: 5 }); app.verifier(); livre.dire('Visage, corps et voix disent tous la même chose : la fierté.', 'bon'); } },
    },
  ],
});
