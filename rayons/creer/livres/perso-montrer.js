// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le montrer plutôt que le dire » : au lieu d'écrire « elle est triste », montrer son visage, sa posture,
// sa façon de parler, ce qu'elle fait. Appli : dire / montrer côte à côte, visage, posture, « D'accord » dit de
// sept façons, devinettes des sentiments, et une scène à composer (visage + posture + réplique).
import { el, melanger } from '../../../commun/outils.js';
import { rangeeChoix, JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { quiz } from '../mythes/commun.js';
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
      quiz(DACCORD, SENTIMENTS, { livre, surFin: (bons) => { if (bons >= 4) livre.reussir('daccord'); livre.signaler('daccord-fini', bons); } })));
  };

  app.devine = () => {
    app.mode = 'devine';
    const liste = melanger([...PAIRES]);
    let i = 0, bons = 0;
    const zoneJeu = el('div', { class: 'hs-panneau' });
    const dessiner = () => {
      if (i >= liste.length) {
        zoneJeu.replaceChildren(el('p', { class: 'hs-phrase grande' }, `Fini ! ${bons} sur ${liste.length} devinés, sans jamais lire le nom du sentiment.`),
          el('button', { type: 'button', 'data-role': 'rejouer', onclick: () => app.devine() }, '↺ Rejouer'));
        if (bons >= 5) livre.reussir('devine');
        livre.signaler('devine-fini', bons);
        return;
      }
      const p = liste[i];
      const dit = el('p', { class: 'hs-dit' });
      const suivant = el('button', { type: 'button', class: 'principal cache', 'data-role': 'suivante', onclick: () => { i++; dessiner(); } }, 'Suivant ▶');
      const boutons = el('div', { class: 'hs-choix' }, ...SENTIMENTS.map(([v, t]) => el('button', { type: 'button', 'data-v': v, onclick: () => {
        if (boutons.dataset.repondu) return;
        boutons.dataset.repondu = '1';
        const ok = v === p.s; if (ok) bons++;
        for (const b of boutons.children) { if (b.dataset.v === p.s) b.classList.add('bon'); else if (b.dataset.v === v) b.classList.add('faux'); }
        dit.textContent = ok ? `✔ Oui : ${NOM_SENTIMENT[p.s]}. Le texte n'a jamais dit le mot !` : `✘ C'était plutôt : ${NOM_SENTIMENT[p.s]}. On le disait autrement : « ${p.dire} »`;
        suivant.classList.remove('cache');
      } }, t)));
      zoneJeu.replaceChildren(el('div', { class: 'hs-etiquette' }, `Devinette ${i + 1} sur ${liste.length}`),
        el('div', { class: 'cp-devinette' }, pose({ expression: p.expression, posture: p.posture }), el('p', { class: 'cp-citation' }, p.montrer)),
        boutons, dit, suivant);
    };
    scene.replaceChildren(zoneJeu);
    dessiner();
  };

  app.composer = (init = {}) => {
    app.mode = 'scene';
    const etat = { cible: livre.lire('cible', 'joie'), expression: 'neutre', posture: 'droit', parole: -1, ...init };
    app.etatScene = etat;
    const vue = el('div', { class: 'cp-scene-vue' });
    const avis = el('p', { class: 'hs-dit', 'aria-live': 'polite' });
    const dessiner = () => {
      vue.replaceChildren(pose({ expression: etat.expression, posture: etat.posture }), etat.parole >= 0 ? el('div', { class: 'cp-bulle' }, PAROLES[etat.parole].t) : el('div', { class: 'cp-bulle vide' }, '…'));
      avis.textContent = '';
    };
    const verifier = () => {
      const c = etat.cible;
      const pts = [SENS_EXPRESSION[etat.expression] === c, SENS_POSTURE[etat.posture].includes(c), etat.parole >= 0 && PAROLES[etat.parole].s.includes(c)];
      const n = pts.filter(Boolean).length;
      const manque = ['le visage', 'la posture', 'la réplique'].filter((_, k) => !pts[k]);
      avis.textContent = n === 3 ? `✔ Parfait : le visage, le corps et la voix montrent tous la ${NOM_SENTIMENT[c]}. Pas besoin de l'écrire !` : `${n} sur 3. Regarde encore : ${manque.join(', ')}.`;
      if (n === 3) livre.reussir('scene');
      livre.signaler('verifie', n);
      return n;
    };
    const cible = rangeeChoix(SENTIMENTS, etat.cible, (v) => { etat.cible = v; livre.garder('cible', v); dessiner(); });
    scene.replaceChildren(el('div', { class: 'cp-atelier' },
      el('div', { class: 'cp-gauche' }, el('div', { class: 'hs-etiquette' }, '🎯 Le sentiment à MONTRER :'), cible, vue, el('button', { type: 'button', class: 'principal grand', 'data-role': 'verifier', onclick: verifier }, '🔍 Est-ce que ça se voit ?'), avis),
      el('div', { class: 'cp-reglages' },
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '1. Le visage'), rangeeChoix(EXPRESSIONS, etat.expression, (v) => { etat.expression = v; dessiner(); }, { classe: 'cp-visages' })),
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '2. La posture'), rangeeChoix(POSTURES, etat.posture, (v) => { etat.posture = v; dessiner(); }, { classe: 'cp-postures' })),
        el('div', { class: 'hs-morceau' }, el('div', { class: 'hs-etiquette' }, '3. Ce qu\'il dit'), rangeeChoix(PAROLES.map((p, k) => [String(k), p.t]), String(etat.parole), (v) => { etat.parole = Number(v); dessiner(); }, { classe: 'cp-paroles' })))));
    app.verifier = verifier;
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
        <p>Appuie sur <b>🔍 Est-ce que ça se voit ?</b> pour vérifier.</p>
        <button class="montre" data-action="exemple">Montre-moi une scène réussie</button>
        ${JAMAIS_OBLIGE}
        <div class="encadre retiens">Parfois, dire est très bien : « Il était tard. » Pas besoin de tout montrer ! On montre surtout les moments <b>importants</b>.</div>`,
      entree(app) { app.composer(); },
      actions: { exemple(app, livre) { livre.garder('cible', 'fierte'); app.composer({ cible: 'fierte', expression: 'fier', posture: 'fier', parole: 5 }); app.verifier(); livre.dire('Visage, corps et voix disent tous la même chose : la fierté.', 'bon'); } },
    },
  ],
});
