// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « C'est quoi, l'énergie ? » : ce qui permet de changer les choses (bouger, chauffer, éclairer, faire pousser),
// puis ses formes une par une : mouvement, hauteur, chaleur, lumière, chimique, électrique, nucléaire.
import { el } from '../../../commun/outils.js';
import { noterHypothese } from '../../../commun/hypothese.js';
import { appli, avantDeVoir, mot, s, grands, nb } from '../commun.js';
import { agitation } from '../particules.js';
import { F, src } from '../faits.js';
import { FORMES } from '../formes.js';
import * as C from '../calculs.js';


// ---------- Page 1 : ce qui change ----------
const SCENES = [
  { v: 'balle', icone: '⚽', t: 'Une balle qui roule de plus en plus vite', change: 'sa vitesse change' },
  { v: 'the', icone: '🍵', t: 'Un thé chaud qui refroidit', change: 'sa température change' },
  { v: 'caillou', icone: '🪨', t: 'Un caillou posé par terre, qui ne bouge pas', change: 'rien ne change' },
  { v: 'plante', icone: '🌱', t: 'Une graine qui devient une plante', change: 'elle grandit, elle fabrique de la matière' },
];
function pageScenes(app) {
  app.vider(); app.titre('Qu\'est-ce qui change ?');
  const cartes = SCENES.map((x) => el('div', { class: 'carte-en', 'data-scene': x.v }, el('span', { class: 'icone-en' }, x.icone), el('b', {}, x.t), el('span', { class: 'note-en reponse-scene cache' }, x.change)));
  app.corps.append(el('div', { class: 'cartes-en' }, ...cartes), el('p', { class: 'note-en' }, 'Quatre petites scènes. Dans trois d\'entre elles, quelque chose change : il faut de l\'énergie pour ça.'));
  app.scenes = { montrer() { for (const c of app.corps.querySelectorAll('.reponse-scene')) c.classList.remove('cache'); for (const c of cartes) c.classList.toggle('choisie', c.dataset.scene === 'caillou'); } };
}

// ---------- Page 2 : les formes ----------
function pageFormes(app, livre) {
  app.vider(); app.titre('Les formes de l\'énergie');
  const detail = el('div', { class: 'defi-en' }, 'Touche une forme pour la découvrir.');
  const cartes = FORMES.map((f) => el('button', { class: 'carte-en', 'data-forme': f.id, onclick: () => choisir(f.id) }, el('span', { class: 'icone-en' }, f.icone), el('b', {}, f.nom)));
  function choisir(id) {
    const f = FORMES.find((x) => x.id === id);
    cartes.forEach((c) => c.classList.toggle('choisie', c.dataset.forme === id));
    detail.innerHTML = `<b>${f.icone} ${f.nom}</b><br>${f.quoi}<br><span class="note-en">Exemples : ${f.exemples}</span>`;
    livre.signaler('forme', { id });
  }
  app.corps.append(el('div', { class: 'cartes-en' }, ...cartes), detail);
  app.formes = { choisir };
}

// ---------- Page 3 : hauteur et mouvement ----------
function pageChute(app, livre) {
  app.vider(); app.titre('Une balle qui tombe');
  const m = 0.1; // kg : une petite pomme ou une balle de tennis… à peu près
  const H = 300, W = 420, haut = 2; // la balle part de 2 m
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Une balle qui tombe et deux barres : énergie de hauteur, énergie de mouvement' });
  const yDe = (h) => H - 20 - (h / haut) * (H - 60);
  S.append(s('line', { x1: 20, y1: H - 12, x2: 200, y2: H - 12, stroke: '#6b5a3a', 'stroke-width': 4 }),
    s('text', { x: 24, y: yDe(haut) - 16, class: 'etiq-en petit', texte: `départ : ${haut} m` }));
  const balle = s('circle', { cx: 110, cy: yDe(haut), r: 12, fill: '#e2a23a', stroke: '#7a4a10', 'stroke-width': 2 });
  const bH = s('rect', { x: 260, width: 50, fill: '#6a8fd0' }), bM = s('rect', { x: 340, width: 50, fill: '#e0702a' });
  S.append(balle, bH, bM, s('text', { x: 285, y: H - 2, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'hauteur' }), s('text', { x: 365, y: H - 2, 'text-anchor': 'middle', class: 'etiq-en petit', texte: 'mouvement' }));
  const E0 = C.hauteur(m, haut);
  const sortie = el('div');
  function dessiner(h) {
    const eh = C.hauteur(m, h), em = E0 - eh;
    balle.setAttribute('cy', yDe(h));
    const hh = (eh / E0) * (H - 60), hm = (em / E0) * (H - 60);
    bH.setAttribute('y', H - 20 - hh); bH.setAttribute('height', hh); bM.setAttribute('y', H - 20 - hm); bM.setAttribute('height', hm);
    sortie.replaceChildren(grands([['hauteur', `${nb(h, 2)} m`], ['énergie de hauteur', `${nb(eh, 2)} J`], ['énergie de mouvement', `${nb(em, 2)} J`], ['total', `${nb(E0, 2)} J`]]));
  }
  let t0 = null;
  const tomber = () => {
    cancelAnimationFrame(app.anim); t0 = performance.now();
    const pas = (t) => { const tt = (t - t0) / 1000; const h = Math.max(0, haut - 0.5 * C.G * tt * tt); dessiner(h); if (h > 0) app.anim = requestAnimationFrame(pas); else livre.signaler('tombee'); };
    app.anim = requestAnimationFrame(pas);
  };
  const bouton = el('button', { class: 'principal', onclick: tomber }, '⬇️ Lâcher la balle');
  app.corps.append(S, sortie, el('div', { class: 'rangee-en' }, bouton, el('button', { onclick: () => { cancelAnimationFrame(app.anim); dessiner(haut); } }, '↺ Remonter')),
    el('p', { class: 'note-en' }, `Une balle de ${nb(m * 1000)} g lâchée de ${haut} m. On oublie l'air qui freine un tout petit peu.`));
  dessiner(haut);
  app.chute = { tomber, bouton };
}

// ---------- Page 4 : chaleur = agitation ----------
function pageChaleur(app) {
  app.vider(); app.titre('Chaud ou froid : des atomes qui s\'agitent');
  // En vrai, de 5 °C à 80 °C, la vitesse ne gagne qu'un huitième (elle suit √T en kelvins) : à l'œil, ça ne se voit pas.
  // Le dessin exagère donc l'écart (et le dit dans la note) : l'eau chaude va deux fois plus vite que la froide.
  const exagere = (k) => 9 * Math.sqrt(C.kelvin(5)) * (1 + (k - C.kelvin(5)) / (C.kelvin(80) - C.kelvin(5)));
  const froid = agitation(app, { n: 18, temperature: C.kelvin(5), etiquette: 'eau à 5 °C', couleur: '#4a86c8', W: 300, H: 170, vitesse: exagere });
  const chaud = agitation(app, { n: 18, temperature: C.kelvin(80), etiquette: 'eau à 80 °C', couleur: '#d0502a', W: 300, H: 170, vitesse: exagere });
  const deux = el('div', { class: 'deux-en' }, froid.el, chaud.el);
  app.corps.append(deux, el('p', { class: 'note-en' }, 'Dessin : chaque bille représente un petit groupe de molécules d\'eau. En vrai, elles sont bien trop petites pour être vues, et bien plus nombreuses. Le dessin exagère aussi l\'écart pour que tu le voies : en vrai, les molécules de l\'eau à 80 °C vont seulement un huitième plus vite, à peu près.'));
  app.chaleur = { deux };
}

// ---------- Page 5 : ranger des exemples ----------
const OBJETS = [
  { id: 'biscuit', icone: '🍪', t: 'un biscuit', forme: 'chimique' },
  { id: 'essence', icone: '⛽', t: 'l\'essence d\'une voiture', forme: 'chimique' },
  { id: 'fil', icone: '🔌', t: 'le courant dans le fil d\'une lampe', forme: 'electrique' },
  { id: 'barrage', icone: '🏞️', t: 'l\'eau tout en haut d\'un barrage', forme: 'hauteur' },
  { id: 'coureur', icone: '🏃', t: 'un coureur lancé', forme: 'mouvement' },
  { id: 'rayon', icone: '☀️', t: 'un rayon de soleil', forme: 'lumiere' },
  { id: 'radiateur', icone: '♨️', t: 'un radiateur chaud', forme: 'chaleur' },
  { id: 'uranium', icone: '⚛️', t: 'le cœur d\'un atome d\'uranium', forme: 'nucleaire' },
];
function pageRanger(app, livre) {
  app.vider(); app.titre('Range chaque exemple');
  const choix = livre.lire('ranger', {});
  let verifie = false;
  const lignes = el('div', { class: 'ranger-en' });
  const bilan = el('div');
  function dessiner() {
    lignes.replaceChildren(...OBJETS.map((o) => el('div', { class: 'ligne-ranger-en' }, el('span', { class: 'icone-en' }, o.icone), el('b', {}, o.t),
      el('div', { class: 'rangee-en' }, ...FORMES.map((f) => {
        const b = el('button', { class: 'petit', 'data-objet': o.id, 'data-forme': f.id, 'aria-pressed': String(choix[o.id] === f.id), title: f.nom, disabled: verifie, onclick: () => { choix[o.id] = f.id; livre.garder('ranger', choix); dessiner(); } }, f.icone);
        if (verifie && f.id === o.forme) b.classList.add('bonne-en');
        return b;
      })))));
    verrou.disabled = verifie || Object.keys(choix).length < OBJETS.length;
  }
  const verrou = el('button', { class: 'principal', onclick: verifier }, '🔒 Je vérifie');
  function verifier() {
    verifie = true;
    const bons = OBJETS.filter((o) => choix[o.id] === o.forme).length;
    const rates = OBJETS.filter((o) => choix[o.id] !== o.forme);
    noterHypothese(livre, { id: 'ranger', question: 'Ranger 8 exemples dans les formes d\'énergie', pari: `${bons} sur ${OBJETS.length}`, reponse: 'les bonnes formes (surlignées)', proche: bons >= 6 });
    bilan.replaceChildren(el('div', { class: 'bilan-en', html: `Tu en as rangé <b>${bons} sur ${OBJETS.length}</b> comme les physiciens. ${rates.length ? `Les autres : ${rates.map((o) => `${o.icone} ${o.t} → ${FORMES.find((f) => f.id === o.forme).nom}`).join(' ; ')}.` : 'Tous !'} La bonne forme est entourée en vert.` }));
    dessiner();
    livre.signaler('range', { bons });
  }
  app.corps.append(el('p', { class: 'note-en' }, `Pour chaque exemple, touche la forme d'énergie qu'il contient surtout : ${FORMES.map((f) => `${f.icone} ${f.nom}`).join(', ')}.`), lignes, verrou, bilan);
  dessiner();
  app.ranger = { verifier, choix };
}

// ---------- Page 6 : le nucléaire ----------
function pageNucleaire(app) {
  app.vider(); app.titre('Le cœur des atomes');
  const W = 420, H = 210;
  const S = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Deux petits noyaux qui se collent en un plus gros, et un gros noyau qui se casse en deux' });
  const noyau = (x, y, n, c) => { const g = s('g'); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 5 * Math.sqrt(i); g.append(s('circle', { cx: x + r * Math.cos(a), cy: y + r * Math.sin(a), r: 6, fill: i % 2 ? '#c84a3a' : '#7a8aa0', stroke: '#333', 'stroke-width': 0.8 })); } return g; };
  S.append(s('text', { x: 10, y: 20, class: 'etiq-en', texte: '☀️ Dans le Soleil : des petits noyaux se collent (fusion)' }),
    noyau(50, 60, 2, ''), s('text', { x: 75, y: 66, class: 'etiq-en grand', texte: '+' }), noyau(105, 60, 2, ''), s('text', { x: 135, y: 66, class: 'etiq-en grand', texte: '→' }), noyau(190, 60, 4, ''), s('text', { x: 225, y: 66, class: 'etiq-en', texte: '+ ✨ énergie' }),
    s('text', { x: 10, y: 120, class: 'etiq-en', texte: '🏭 Dans une centrale : un gros noyau se casse (fission)' }),
    noyau(70, 170, 30, ''), s('text', { x: 115, y: 176, class: 'etiq-en grand', texte: '→' }), noyau(170, 165, 14, ''), noyau(230, 175, 14, ''), s('text', { x: 265, y: 176, class: 'etiq-en', texte: '+ ✨ énergie' }));
  app.corps.append(S, el('p', { class: 'note-en' }, 'Dessin très simplifié : un noyau d\'atome est des milliers de fois plus petit que l\'atome entier.'));
}

export default {
  titre: 'C\'est quoi, l\'énergie ?',
  sousTitre: 'ce qui permet de changer les choses',
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Changer',
      titre: 'Ce qui fait changer les choses',
      texte: `<p>Le mot « énergie » vient du grec ancien et veut dire « activité » ${src('motGrec')}.</p>
        <p>Les physiciens disent : l'énergie, c'est <b>ce qui permet de changer</b> quelque chose ${src('definition')}. Faire bouger, chauffer, éclairer, faire pousser… à chaque fois, il faut de l'énergie.</p>
        <p>Regarde les quatre scènes à droite.</p>
        <div data-hypothese="scenes"></div>
        <div data-quand="hypothese-scenes" class="cache"><p>Le caillou posé ne change pas : rien ne bouge, rien ne chauffe, rien ne grandit. Les trois autres changent : la balle prend de la vitesse, le thé perd de la chaleur, la graine fabrique une plante.</p>
        <p>Remarque le thé : il <b>perd</b> de l'énergie, qui part dans l'air de la pièce. Changer, c'est souvent de l'énergie qui passe d'un endroit à un autre.</p></div>`,
      entree(app, livre) {
        pageScenes(app);
        avantDeVoir(livre, {
          id: 'scenes', question: 'Dans laquelle de ces scènes n\'y a-t-il <b>aucun changement</b>, donc pas besoin d\'énergie ?',
          rappel: 'L\'énergie, c\'est ce qui permet de changer quelque chose.',
          choix: SCENES.map((x) => ({ v: x.v, t: x.t, icone: x.icone })),
          pourquoi: [
            { v: 'rien', t: 'Là, rien ne change', juste: true },
            { v: 'petit', t: 'C\'est la plus petite chose', retour: 'La taille ne compte pas : une fourmi qui marche change de place, elle a besoin d\'énergie. Ce qui compte, c\'est si quelque chose change.' },
          ],
          reponse: 'caillou', reveler: () => app.scenes.montrer(),
        });
      },
    },
    {
      titre: 'Les formes de l\'énergie',
      texte: `<p>L'énergie se cache sous plusieurs <b>formes</b> ${src('formes')}. On en compte sept, pour commencer :</p>
        <ul><li>🏃 le <b>mouvement</b> : tout ce qui bouge ;</li><li>🏔️ la <b>hauteur</b> : ce qui est en haut peut tomber ;</li><li>🔥 la <b>chaleur</b> ;</li><li>💡 la <b>lumière</b> ;</li>
        <li>🍪 l'énergie <b>chimique</b> : cachée dans la nourriture, l'essence, les piles ;</li><li>⚡ l'énergie <b>électrique</b> ;</li><li>⚛️ l'énergie <b>nucléaire</b>, au cœur des atomes.</li></ul>
        <p>Touche chaque forme à droite pour la découvrir.</p>
        <button class="montre" data-action="chimique">Montre-moi l'énergie chimique</button>`,
      entree(app, livre) { pageFormes(app, livre); },
      actions: { chimique: (app) => app.formes.choisir('chimique') },
    },
    {
      chapitre: 'Les formes',
      titre: 'Hauteur et mouvement',
      texte: `<p>Une balle tenue en l'air a de l'énergie de <b>hauteur</b> : si on la lâche, elle peut tomber, casser quelque chose, faire tourner une roue… Les physiciens l'appellent énergie <i>potentielle</i>.</p>
        <p>Une balle qui file a de l'énergie de <b>mouvement</b> (énergie <i>cinétique</i>). Plus elle va vite, plus elle en a, et ça monte très vite : deux fois plus vite, c'est <b>quatre</b> fois plus d'énergie ${src('cinetique')}.</p>
        <div data-hypothese="chute"></div>
        <div data-quand="hypothese-chute" class="cache"><p>En tombant, l'énergie de hauteur <b>devient</b> de l'énergie de mouvement. Juste avant de toucher le sol, presque tout est devenu mouvement, et le total ne change pas.</p></div>`,
      entree(app, livre) {
        pageChute(app, livre);
        avantDeVoir(livre, {
          id: 'chute', question: 'Pendant que la balle tombe, que devient son énergie de hauteur ?',
          rappel: 'En haut, la balle a de l\'énergie de hauteur. En bas, elle n\'a plus de hauteur… mais elle va vite.',
          choix: [{ v: 'disparait', t: 'Elle disparaît', icone: '💨' }, { v: 'mouvement', t: 'Elle devient du mouvement', icone: '🏃' }, { v: 'reste', t: 'Elle reste là-haut', icone: '🏔️' }],
          pourquoi: [{ v: 'vite', t: 'Plus elle descend, plus elle va vite', juste: true }, { v: 'perdu', t: 'Ce qui n\'est plus là est perdu', retour: 'C\'est l\'idée du livre suivant : l\'énergie ne se perd pas, elle change de forme.' }],
          reponse: 'mouvement', reveler: () => app.chute.tomber(),
        }, { bloques: [app.chute.bouton] });
      },
    },
    {
      titre: 'La chaleur et la lumière',
      texte: `<p>La <b>chaleur</b>, c'est du mouvement caché : les atomes et les molécules d'un objet s'agitent sans arrêt. Plus c'est chaud, plus ils s'agitent vite.</p>
        <p>La <b>lumière</b> transporte aussi de l'énergie, par tout petits grains appelés photons. Un photon bleu en porte plus qu'un photon rouge : tu l'as vu dans le livre <a href="livre.html?l=atomes/lumiere-couleurs">La lumière et les couleurs</a>.</p>
        <div data-hypothese="agite"></div>
        <div data-quand="hypothese-agite" class="cache"><p>À droite, l'eau à 80 °C : ses billes filent plus vite. C'est pour ça qu'un thé chaud réchauffe tes mains : ses molécules agitées cognent celles de ta peau et leur donnent un peu de leur mouvement.</p></div>`,
      entree(app, livre) {
        pageChaleur(app);
        avantDeVoir(livre, {
          id: 'agite', question: 'Une tasse d\'eau à 5 °C, une autre à 80 °C. Dans laquelle les molécules bougent-elles le plus vite ?',
          choix: [{ v: 'froid', t: 'L\'eau froide', icone: '🧊' }, { v: 'chaud', t: 'L\'eau chaude', icone: '♨️' }, { v: 'pareil', t: 'Pareil', icone: '🟰' }],
          pourquoi: [{ v: 'agitation', t: 'La chaleur, c\'est de l\'agitation', juste: true }, { v: 'glace', t: 'Le froid fait trembler', retour: 'Toi, tu trembles quand tu as froid, pour te réchauffer ! Mais les molécules, elles, ralentissent dans le froid.' }],
          reponse: 'chaud',
        }, { flous: [app.chaleur.deux] });
      },
    },
    {
      titre: 'Chimique, électrique',
      texte: `<p>L'énergie <b>chimique</b> est cachée dans la façon dont les atomes se tiennent la main. Quand on les fait changer de partenaire (on digère un biscuit, on brûle de l'essence, une pile marche), elle se libère.</p>
        <p>L'énergie <b>électrique</b>, c'est celle que transporte le courant. Attention, la lampe ne « mange » pas les électrons : ils ressortent tous, c'est leur <b>énergie</b> qu'elle prend (livre <a href="livre.html?l=robots/tension-courant">Pousser et couler</a>).</p>
        <p>À toi : range les huit exemples à droite, puis vérifie <b>une seule fois</b>.</p>
        <div data-quand="range" class="cache"><p>Un piège : la pile contient de l'énergie <b>chimique</b>, qui devient électrique seulement quand on la branche. Et la nourriture aussi est chimique : c'est l'énergie que tu manges !</p></div>`,
      entree(app, livre) { pageRanger(app, livre); },
    },
    {
      titre: 'Le cœur des atomes',
      texte: `<p>La dernière forme est cachée dans le <b>noyau</b> des atomes : l'énergie <b>nucléaire</b> (« noyau » se dit <i>nucleus</i> en latin).</p>
        <p>Le Soleil brille et chauffe sans s'arrêter, jour après jour. Mais d'où vient toute cette énergie ?</p>
        <div data-hypothese="soleil"></div>
        <div data-quand="hypothese-soleil" class="cache"><p>Au centre du Soleil, des petits noyaux d'hydrogène se collent pour en faire de plus gros : c'est la <b>fusion</b>. Elle libère tant d'énergie que le Soleil transforme ${nb(F.soleilFusion.v, 2)} milliards de kilos de matière en énergie <b>chaque seconde</b> ${src('soleilFusion')}.</p>
        <p>Le Soleil ne brûle pas comme un feu de bois : pour brûler, il faudrait de l'oxygène et du bois ou du gaz.</p>
        <p>Dans une centrale nucléaire, c'est l'inverse : de gros noyaux d'uranium se <b>cassent</b> en deux, c'est la <b>fission</b> ${src('nucleaireFission')}. La chaleur produite fait bouillir de l'eau qui fait tourner une turbine.</p></div>`,
      entree(app, livre) {
        pageNucleaire(app);
        avantDeVoir(livre, {
          id: 'soleil', question: 'D\'où vient l\'énergie de la lumière du Soleil ?',
          choix: [{ v: 'feu', t: 'Il brûle comme un énorme feu de bois', icone: '🔥' }, { v: 'fusion', t: 'Des noyaux d\'atomes qui se collent', icone: '⚛️' }, { v: 'elec', t: 'De l\'électricité', icone: '⚡' }],
          rappel: 'L\'énergie nucléaire est cachée dans le noyau des atomes, et le Soleil est fait surtout d\'hydrogène.',
          pourquoi: [{ v: 'noyau', t: 'Il faut une énergie énorme, plus que celle d\'un feu : celle des noyaux', juste: true }, { v: 'chaud', t: 'Tout ce qui est très chaud brûle', retour: 'Pour brûler, il faut de l\'oxygène et du bois ou du gaz : le Soleil n\'en a pas. Il chauffe autrement.' }],
          reponse: 'fusion',
        }, { flous: [app.corps.querySelector('svg')] });
      },
    },
    {
      chapitre: 'Partout',
      titre: 'L\'énergie était déjà partout',
      texte: `<p>Tu avais déjà croisé l'énergie dans d'autres livres, sans qu'on te la présente :</p>
        <ul><li>💡 les photons et leurs électronvolts dans <a href="livre.html?l=atomes/lumiere-couleurs">La lumière et les couleurs</a> ;</li>
        <li>🔋 la pile, « source d'énergie », dans <a href="livre.html?l=robots/composants">La boîte des composants</a> ;</li>
        <li>🌿 « l'énergie vient de la nourriture, ou de la lumière pour les plantes », dans les <a href="livre.html?l=vivant/fiches-especes">fiches des espèces</a> ;</li>
        <li>🌋 des bactéries qui tirent leur énergie d'un gaz, dans <a href="livre.html?l=vivant/sources-chaudes">La vie sans soleil</a>.</li></ul>
        <p>Dans le livre suivant, la grande règle : l'énergie change de forme… mais ne disparaît <b>jamais</b>.</p>
        <button class="montre" data-action="toutes">Montre-moi les sept formes</button>`,
      entree(app, livre) { pageFormes(app, livre); },
      actions: { toutes: (app) => { for (const b of app.corps.querySelectorAll('[data-forme]')) b.classList.add('choisie'); } },
    },
  ],
};
