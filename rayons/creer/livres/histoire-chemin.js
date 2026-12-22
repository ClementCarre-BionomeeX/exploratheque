// SPDX-License-Identifier: LGPL-3.0-or-later
// « Le chemin d'une histoire » : le schéma narratif en cinq étapes (frise à cartes), l'ordre qui change l'histoire,
// le point culminant, les temps des verbes, le narrateur et le point de vue, et les dés à histoires.
import { el, melanger, echapper } from '../../../commun/outils.js';
import { creerFrise, ETAPES, HISTOIRE_TOM, PERIPETIES_EN_PLUS, texteCarte } from '../histoire/frise.js';
import { FACES, ORDRE_DES, lancerDes, amorce } from '../histoire/des.js';
import { JAMAIS_OBLIGE, avecLisMoi } from '../histoire/commun.js';
import { sourceHTML } from '../histoire/faits.js';
import { noterHypothese } from '../../../commun/hypothese.js';

const ORDRE_JUSTE = HISTOIRE_TOM.map((c) => c.id);
const CLE_DES = 'exploratheque.creer.histoire.des';

export const POINTS_DE_VUE = [
  { id: 'interne', titre: '👁️ Par les yeux de Tom', mot: 'point de vue interne, récit à la première personne', texte: 'Je monte les marches une à une. Mon cœur cogne. Encore dix marches… cinq… Là-haut, une porte. Je tire la poignée : fermée ! Et mon cerf-volant qui claque dans le vent, juste derrière.' },
  { id: 'externe', titre: '🎥 Comme une caméra', mot: 'point de vue externe', texte: 'Un garçon monte l\'escalier du phare. Il s\'arrête devant une porte. Il tire la poignée. La porte ne bouge pas. Le garçon reste un moment immobile, puis regarde par la lucarne.' },
  { id: 'omni', titre: '🌍 Le narrateur sait tout', mot: 'point de vue omniscient', texte: 'Tom monte l\'escalier en se demandant s\'il osera aller jusqu\'en haut. Il ne sait pas que la clé est cachée sous le paillasson. Au port, le gardien du phare y pense justement, en souriant dans sa barbe.' },
];

function monter(zone, livre) {
  const app = { frise: null };
  const scene = el('div', { class: 'hs-scene' });
  zone.append(scene);

  const lecture = el('div', { class: 'hs-lecture' });
  function majLecture(ordre) {
    const t = ordre.filter(Boolean).map((id) => texteCarte([...HISTOIRE_TOM, ...PERIPETIES_EN_PLUS].find((c) => c.id === id).texte));
    lecture.innerHTML = t.length ? `<div class="hs-etiquette">📖 L'histoire, dans cet ordre :</div><p>${t.map(echapper).join(' ')}</p>` : '';
  }

  app.frise = (options = {}) => {
    const { melange = false, verbes = false, tension = false, plus = 0, verifier = false } = options;
    const cartes = [...HISTOIRE_TOM, ...PERIPETIES_EN_PLUS.slice(0, plus)];
    const cases = ['si', 'ep', 'pe', ...PERIPETIES_EN_PLUS.slice(0, plus).map(() => 'pe'), 'er', 'sf'];
    const placees = melange ? null : ['si', 'ep', 'pe', ...PERIPETIES_EN_PLUS.slice(0, plus).map((c) => c.id), 'er', 'sf'];
    const f = creerFrise({ cartes: melange ? melanger(cartes) : cartes, cases, placees, verbes, tension, surChange: (o) => { majLecture(o); livre.signaler('ordre', o); } });
    app.f = f; app.options = options;
    const legende = verbes ? el('div', { class: 'hs-legende' }, el('span', { class: 'hs-v-imp' }, 'imparfait'), el('span', { class: 'hs-v-ps' }, 'passé simple'), el('span', { class: 'hs-v-pr' }, 'présent')) : '';
    const outils = el('div', { class: 'rangee' },
      melange || options.libre ? el('button', { type: 'button', 'data-role': 'melanger', onclick: () => app.frise({ ...options, melange: true }) }, '🔀 Mélanger') : '',
      tension ? el('button', { type: 'button', class: 'vert', 'data-role': 'plus', disabled: plus >= PERIPETIES_EN_PLUS.length, onclick: () => app.frise({ ...options, plus: plus + 1 }) }, '➕ Une péripétie de plus') : '',
      tension && plus ? el('button', { type: 'button', onclick: () => app.frise({ ...options, plus: 0 }) }, '↺ Revenir à une seule') : '',
      verifier ? el('button', { type: 'button', class: 'principal', 'data-role': 'verifier-frise', onclick: (ev) => app.verifierOrdre(ev.currentTarget) }, '🔒 Je vérifie mon ordre') : '');
    scene.replaceChildren(el('div', { class: 'hs-panneau large' }, legende, f.racine, outils, lecture));
    majLecture(f.ordre());
    return f;
  };

  // « Tout ranger puis vérifier » : aucune remarque pendant qu'on range, puis UNE vérification (règle du 19/12)
  app.verifierOrdre = (bouton) => {
    const o = app.f.ordre();
    if (!o.every(Boolean)) { livre.dire('Pose d\'abord les cinq cartes : ton ordre complet, c\'est ton hypothèse. Ensuite, une seule vérification.', 'attention'); return; }
    if (bouton) bouton.disabled = true;
    const bien = o.filter((id, k) => id === ORDRE_JUSTE[k]).length;
    noterHypothese(livre, { id: 'ordre-tom', question: 'Remettre l\'histoire de Tom dans l\'ordre', pari: `${bien} carte${bien > 1 ? 's' : ''} sur 5 à la bonne place`, reponse: '5 sur 5', proche: bien === 5 });
    if (bien === 5) { livre.dire('👍 Ton ordre tient : les petits mots (« Il était une fois », « Tout à coup », « Alors », « Heureusement », « Finalement ») mènent à la bonne case.', 'bon'); livre.reussir('ordre'); return; }
    const noms = Object.fromEntries(HISTOIRE_TOM.map((c) => [c.id, c]));
    livre.dire(`🤔 Ton ordre : ${bien} carte${bien > 1 ? 's' : ''} sur 5 à la bonne place. L'ordre de l'histoire : ${ORDRE_JUSTE.map((id, k) => `${k + 1}. <i>${echapper(texteCarte(noms[id].texte).split(/[,.]/)[0])}…</i>`).join(' ')} Les petits mots du début de chaque carte étaient les indices. (↺ Mélanger pour une autre manche.)`);
  };
  app.pdv = () => {
    const texte = el('div', { class: 'hs-phrase grande hs-pdv-texte' });
    const nom = el('p', { class: 'hs-dit' });
    const choix = el('div', { class: 'hs-choix' }, ...POINTS_DE_VUE.map((p) => el('button', { type: 'button', 'data-pdv': p.id, onclick: () => montrer(p.id) }, p.titre)));
    const montrer = (id) => {
      const p = POINTS_DE_VUE.find((x) => x.id === id);
      texte.textContent = p.texte; nom.textContent = `Les grands disent : ${p.mot}.`;
      for (const b of choix.children) b.classList.toggle('actif', b.dataset.pdv === id);
      livre.signaler('pdv', id);
    };
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, el('p', { class: 'hs-question' }, 'La même scène : Tom arrive en haut du phare.'), choix, texte, nom));
    montrer('externe');
    app.montrerPdv = montrer;
  };

  app.des = () => {
    let tirage = null;
    try { tirage = JSON.parse(localStorage.getItem(CLE_DES) || 'null'); } catch { /* rien */ }
    const bloques = {};
    const grille = el('div', { class: 'hs-des' });
    const histoire = el('div', { class: 'hs-phrase grande' });
    const dessiner = (anime) => {
      grille.replaceChildren(...ORDRE_DES.map((d) => el('div', { class: `hs-de${anime && !bloques[d] ? ' roule' : ''}${bloques[d] ? ' bloque' : ''}`, 'data-de': d },
        el('div', { class: 'hs-etiquette' }, FACES[d].titre), el('div', { class: 'hs-de-face' }, tirage ? tirage[d] : '?'),
        el('button', { type: 'button', class: 'petit', 'aria-pressed': bloques[d] ? 'true' : 'false', onclick: () => { bloques[d] = !bloques[d]; dessiner(false); } }, bloques[d] ? '🔒 Gardé' : '🔓 Garder'))));
      histoire.textContent = tirage ? amorce(tirage) : 'Lance les dés pour inventer le début d\'une histoire.';
    };
    app.lancer = (hasard) => {
      tirage = lancerDes(tirage || {}, bloques, hasard);
      try { localStorage.setItem(CLE_DES, JSON.stringify(tirage)); } catch { /* rien */ }
      dessiner(true); livre.signaler('des', tirage); livre.reussir('des');
      return tirage;
    };
    scene.replaceChildren(el('div', { class: 'hs-panneau' }, grille,
      el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'principal grand', 'data-role': 'lancer', onclick: () => app.lancer() }, '🎲 Lancer les dés'),
        el('a', { class: 'bouton', href: 'livre.html?l=creer/histoire-libre#p5' }, '📝 En faire un plan d\'histoire')), histoire));
    dessiner(false);
  };
  return app;
}

export default avecLisMoi({
  titre: 'Le chemin d\'une histoire',
  sousTitre: 'les cinq étapes, l\'ordre, le point de vue',
  monter,
  pages: [
    {
      chapitre: 'Les étapes', titre: 'Les cinq étapes',
      texte: `<p>Beaucoup d'histoires suivent le même chemin en <b>5 étapes</b>. Les grands l'appellent le <b>schéma narratif</b> :</p>
        <ol class="hs-etapes">${ETAPES.map((e) => `<li style="--c:${e.couleur}"><b>${e.nom}</b> <i>${e.debut}</i></li>`).join('')}</ol>
        <p>1. Tout est calme, on découvre le héros. 2. Quelque chose casse l'équilibre. 3. Le héros agit pour atteindre son but. 4. Ce qui règle le problème. 5. Le nouveau calme, à la fin.</p>
        <p><a class="bouton bd-lien-patron" href="livre.html?l=creer/atelier-bd&patron=cinq-etapes">🎨 Montre-moi ce patron dans l'atelier</a> : une page de BD en cinq cases, une par étape.</p>
        ${sourceHTML('schemaCinq', 'situationInitiale', 'perturbateur', 'peripeties', 'resolution', 'situationFinale')}`,
      entree(app) { app.frise(); },
    },
    {
      chapitre: 'Les étapes', titre: 'Remets l\'histoire dans l\'ordre',
      texte: `<p>Les cartes de l'histoire de Tom sont mélangées.</p>
        <p><b>Glisse</b> chaque carte dans la bonne case (ou touche une carte, puis une case).</p>
        <p>Le livre ne dit rien pendant que tu ranges : quand les cinq cartes sont posées, appuie sur <b>🔒 Je vérifie mon ordre</b>. Une seule vérification, alors relis bien avant !</p>
        <p>Aide-toi des petits mots du début : « Il était une fois », « Un jour » ou « Tout à coup », « Alors », « Heureusement », « Finalement ». Les grands les appellent des <span class="mot" data-def="Des mots qui disent quand les choses se passent : un jour, soudain, alors, ensuite, finalement…">connecteurs de temps</span>.</p>`,
      entree(app) { app.frise({ melange: true, verifier: true }); },
    },
    {
      chapitre: 'Les étapes', titre: 'L\'ordre change l\'histoire',
      texte: `<p>Maintenant, <b>échange</b> les cartes comme tu veux, et relis l'histoire en dessous.</p>
        <p>Si l'histoire commence par la fin, le lecteur se demande : « Comment en est-on arrivé là ? » Beaucoup de films et de livres font ça exprès !</p>
        <p>Raconter un morceau du passé au milieu de l'histoire, les grands appellent ça une <span class="mot" data-def="Un retour en arrière : on raconte quelque chose qui s'est passé avant.">analepse</span> (un retour en arrière).</p>
        ${JAMAIS_OBLIGE}${sourceHTML('analepse')}`,
      entree(app) { app.frise({ libre: true }); },
      quand: { ordre(o, livre) {
        if (o[0] === 'sf') livre.dire('Tu commences par la fin : on sait que tout ira bien… mais on veut savoir <b>comment</b> ! Pour que ça marche, il faudrait écrire « Tout avait commencé un matin… » au début de la carte suivante.');
        else if (o[0] === 'ep') livre.dire('Tu commences directement par le problème : ça démarre vite ! On découvrira Tom en chemin.');
        else if (o.join() !== ORDRE_JUSTE.join() && o.every(Boolean)) livre.dire('Ton ordre est différent. Relis : est-ce que ça se comprend ? Que faudrait-il changer dans les phrases ?');
      } },
    },
    {
      chapitre: 'Les étapes', titre: 'Monter jusqu\'au sommet',
      texte: `<p>Pendant les <b>péripéties</b>, les problèmes s'accumulent : le lecteur est de plus en plus inquiet pour le héros. Les grands appellent ça la <b>tension</b>.</p>
        <p>Juste avant que le problème soit réglé, c'est le moment le plus fort : le <span class="mot" data-def="Le plus haut point de l'histoire, juste avant le dénouement. On dit aussi « climax ».">point culminant</span>.</p>
        <p>Ajoute des péripéties et regarde la courbe monter. Une seule péripétie, c'est court ; plusieurs, c'est un long voyage.</p>
        ${sourceHTML('climax', 'peripetieMot')}`,
      entree(app) { app.frise({ tension: true }); },
    },
    {
      chapitre: 'Les étapes', titre: 'Le temps des verbes',
      texte: `<p>Regarde les couleurs des verbes dans les cartes.</p>
        <p>Au début, les verbes sont souvent à l'<b class="hs-v-imp">imparfait</b> (il <i>vivait</i>, il <i>faisait</i>) : ce sont des choses qui duraient, le calme de la situation initiale.</p>
        <p>Dès que l'action commence, on passe souvent au <b class="hs-v-ps">passé simple</b> (il <i>arracha</i>, il <i>grimpa</i>) : des actions rapides, l'une après l'autre.</p>
        ${sourceHTML('situationInitiale', 'peripeties')}`,
      entree(app) { app.frise({ verbes: true }); },
    },
    {
      chapitre: 'Qui raconte ?', titre: 'Le narrateur et le point de vue',
      texte: `<p>Celui qui raconte l'histoire, c'est le <b>narrateur</b>. Ce n'est pas forcément l'auteur ! Il peut être un personnage qui dit « je », ou rester en dehors et dire « il », « elle ».</p>
        <p>Le savant Gérard Genette a distingué trois <b>points de vue</b> :</p>
        <ul><li><b>interne</b> : on sait seulement ce que voit et ressent un personnage ;</li><li><b>externe</b> : comme une caméra, sans les pensées ;</li><li><b>omniscient</b> : le narrateur sait tout, même ce que les personnages ignorent.</li></ul>
        ${sourceHTML('narrateurDef', 'narrateurJe', 'focaGenette', 'focaInterne', 'focaExterne', 'focaOmni')}`,
      entree(app) { app.pdv(); },
      quand: { pdv(id, livre) { if (id === 'omni') livre.dire('Le narrateur omniscient peut dire des choses que Tom ne sait pas (la clé sous le paillasson). Ça crée du suspense : le lecteur en sait plus que le héros !'); } },
    },
    {
      chapitre: 'Inventer', titre: 'Les dés à histoires',
      texte: `<p>Pas d'idée ? Lance les dés : un héros, un lieu, un problème, un objet magique.</p>
        <p>Si un dé te plaît, appuie sur <b>🔓 Garder</b> avant de relancer les autres.</p>
        <p>Ensuite, à toi de trouver les péripéties, le point culminant, la fin… ou de tout changer !</p>
        ${JAMAIS_OBLIGE}
        <div class="encadre retiens">Situation initiale, élément perturbateur, péripéties, élément de résolution, situation finale : c'est un <b>outil pour comprendre</b> et pour s'aider, pas une règle.</div>`,
      entree(app) { app.des(); },
    },
  ],
});
