// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Des couleurs sans peinture » : couleurs structurelles (couche mince, empilement, angle) et lumière polarisée circulaire.
import { el, nombre } from '../../../commun/outils.js';
import { F, v, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { reflexion, couleurSpectre, css, pic } from '../insectes/optique.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer } from '../insectes/hypotheses-ins.js';

const N_EAU = v('indiceEau')[0] / v('indiceEau')[1]; // « à peu près 4 sur 3 »

function curseur(texte, min, max, pas, val, unite, quand) {
  const b = el('b'); const r = el('input', { type: 'range', min, max, step: pas, value: val });
  const maj = () => { b.textContent = `${nombre(Number(r.value))} ${unite}`; quand(Number(r.value)); };
  r.addEventListener('input', maj);
  return { noeud: el('div', { class: 'reglage-ins' }, el('label', {}, texte, ' ', b), r), r, maj };
}

/** Le labo de la couche mince : épaisseur, angle, nombre de couches → spectre + couleur */
function labo(app, livre, o = {}) {
  const etat = { d: o.d ?? 300, theta: o.theta ?? 0, couches: o.couches ?? 1 };
  app.vider(); app.titre(o.titre || 'Le labo de la couche mince <span class="schema-ins">simulation</span>');
  const pastille = el('div', { style: { height: '90px', borderRadius: '12px', border: '2px solid var(--trait)' } });
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 200' });
  const bulle = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 120' });
  const texte = el('div', { class: 'etiquette' });
  const dessiner = () => {
    const f = (l) => reflexion(l, etat.d, N_EAU, etat.theta, etat.couches);
    const c = couleurSpectre(f);
    pastille.style.background = css(c);
    S.replaceChildren();
    for (let l = 380; l <= 720; l += 4) { // arc-en-ciel sous la courbe
      const h = f(l) * 140;
      S.append(svg('rect', { x: 20 + (l - 380) * 1.65, y: 160 - h, width: 6.8, height: h, fill: css(couleurSpectre((x) => (Math.abs(x - l) < 6 ? 1 : 0))) }));
    }
    S.append(svg('line', { x1: 20, x2: 585, y1: 160, y2: 160, stroke: '#555' }));
    for (let l = 400; l <= 700; l += 100) S.append(svg('text', { x: 20 + (l - 380) * 1.65, y: 178, 'text-anchor': 'middle', texte: `${l} nm` }));
    S.append(svg('text', { x: 20, y: 14, texte: '↑ part de chaque couleur de la lumière renvoyée' }));
    S.append(svg('text', { x: 300, y: 196, 'text-anchor': 'middle', style: 'font-weight: 800', texte: 'couleur de la lumière → (longueur d\'onde, en nm)' }));
    // la bulle : l'épaisseur augmente de gauche à droite autour de la valeur choisie
    bulle.replaceChildren();
    for (let i = 0; i < 120; i++) {
      const d = Math.max(20, etat.d * (0.4 + i / 100));
      bulle.append(svg('rect', { x: i * 5, y: 0, width: 5.2, height: 120, fill: css(couleurSpectre((l) => reflexion(l, d, N_EAU, etat.theta, etat.couches))) }));
    }
    bulle.append(svg('line', { x1: 300, x2: 300, y1: 0, y2: 120, stroke: '#000', 'stroke-dasharray': '4 3' }));
    texte.innerHTML = `Couche de ${nombre(etat.d)} nm${etat.couches > 1 ? ` × ${etat.couches} couches` : ''}, vue sous ${nombre(etat.theta)}° — couleur la plus renvoyée vers ${pic(f)} nm. En dessous : la même chose quand l'épaisseur change (le trait = ton réglage).`;
    livre.signaler('couleur', { ...etat });
  };
  const cD = curseur('Épaisseur :', 50, 700, 5, etat.d, 'nm', (x) => { etat.d = x; dessiner(); });
  const cA = curseur('Angle de vue :', 0, 75, 1, etat.theta, '°', (x) => { etat.theta = x; dessiner(); });
  const cN = curseur('Couches empilées :', 1, 12, 1, etat.couches, '', (x) => { etat.couches = x; dessiner(); });
  app.corps.append(pastille, cD.noeud, cA.noeud, ...(o.couchesVisibles ? [cN.noeud] : []), S,
    el('div', { class: 'etiquette', html: '<b>Comment lire :</b> en bas, les couleurs de l\'arc-en-ciel, du violet (à gauche) au rouge (à droite). Plus une colonne est haute, plus la couche renvoie cette couleur : la couche prend la couleur des colonnes les plus hautes (le grand rectangle en haut).' }),
    bulle, texte);
  app.labo = { etat, cD, cA, cN, regler(k, x) { const c = { d: cD, theta: cA, couches: cN }[k]; masquer(c.noeud, false); c.r.value = x; c.maj(); } };
  dessiner();
  // hypothèse d'abord : le curseur qui donnerait la réponse reste flou jusqu'au verrou (o.masque = 'theta' ou 'couches')
  if (o.masque) masquer({ theta: cA, couches: cN }[o.masque].noeud, true);
  app.info(`Indice de la couche : ${nombre(N_EAU, 2)} (l'eau : « à peu près 4 sur 3 » ${src('indiceEau')}). 1 nm = 1 millionième de millimètre.`);
}

/** Les lunettes 3D devant le scarabée : un œil voit le scarabée brillant, l'autre sombre (simulation) */
function lunettes(app, livre, oeil = null, { masque = false } = {}) {
  app.vider(); app.titre('À travers des lunettes de cinéma 3D <span class="schema-ins">simulation</span>');
  const vue = (nomPhoto, filtre) => { const p = photo(nomPhoto, '', { classe: 'petite' }); p.querySelector('img').style.filter = filtre; return p; };
  const zone = el('div', { class: 'galerie-ins' });
  const montrer = (o) => {
    zone.replaceChildren(
      el('div', {}, el('p', { html: '<b>À l\'œil nu</b>' }), vue('cetoine', 'none')),
      el('div', {}, el('p', { html: `<b>Verre ${o === 'g' ? 'qui laisse passer' : 'qui bloque'}</b> la lumière tournant à gauche` }), vue('cetoine', o === 'g' ? 'none' : 'grayscale(1) brightness(.35)')));
    livre.signaler('oeil', o);
  };
  const boutons = el('div', { class: 'rangee' },
    el('button', { onclick: () => montrer('g') }, '👓 Un œil'), el('button', { onclick: () => montrer('d') }, '👓 L\'autre œil'));
  app.corps.append(boutons, zone,
    el('p', { class: 'etiquette', html: 'Les photos ne gardent pas la polarisation : ici, l\'effet est imité en assombrissant la photo. Pour le voir en vrai, il faut un vrai scarabée.' }));
  montrer(oeil || 'g');
  masquer(boutons, masque); // hypothèse d'abord : « l'autre œil » attend le verrou
}

export default {
  titre: 'Des couleurs sans peinture',
  sousTitre: 'bulles de savon, cétoines et lumière qui tourne',
  monter(zone) { return appliSimple(zone); },
  pages: [
    {
      chapitre: 'Couleurs', titre: 'Deux façons d\'être coloré',
      texte: `<p>Une coccinelle est rouge grâce à des <b><span class="mot" data-def="Une substance colorée, comme dans la peinture ou les feutres. Elle absorbe certaines couleurs de la lumière et renvoie les autres.">pigments</span></b>, comme de la peinture dans sa carapace.</p>
        <p>Mais la <b>cétoine dorée</b> n'a pas de peinture verte ! Son vert métallique vient de la <b>forme</b> de sa carapace, faite de couches très fines ${src('cetoineStructure')}. On parle de <b><span class="mot" data-def="Une couleur produite par la forme minuscule d'une surface (des couches, des creux, des spirales), pas par un pigment.">couleur structurelle</span></b>.</p>
        <p>Beaucoup d'élytres de coléoptères, d'ailes de papillons et de plumes d'oiseaux brillent ainsi ${src('elytresStructure')}.</p>
        <p>Pour comprendre, commençons par une chose que tu connais : la <b>bulle de savon</b>.</p>`,
      entree(app) { app.vider(); app.titre('Pigment ou structure ?'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('coccinelle', 'Rouge : des pigments'), photo('cetoine', 'Vert métallique : une structure'), photo('chrysina-gloriosa', '<i>Chrysina gloriosa</i> : vert et argent'))); },
    },
    {
      chapitre: 'Couleurs', titre: 'La bulle de savon',
      texte: `<p>Une bulle de savon est une couche d'eau savonneuse <b>très fine</b> : quelques centaines de <span class="mot" data-def="Un nanomètre (nm) = un millionième de millimètre.">nanomètres</span>.</p>
        <p>La lumière se reflète <b>deux fois</b> : une fois sur le dessus de la couche, une fois sur le dessous. Les deux reflets se superposent ${src('bulleSavon')}.</p>
        <ul><li>Pour certaines couleurs, les deux reflets sont « en rythme » : ils s'<b>additionnent</b>, cette couleur brille.</li>
        <li>Pour d'autres, ils sont « à contretemps » : ils s'<b>annulent</b>, cette couleur disparaît.</li></ul>
        <p>Quelles couleurs brillent ? Ça dépend de l'<b>épaisseur</b>. Bouge le curseur !</p>
        <button class="montre" data-action="fine">Montre-moi une couche de 250 nm</button> <button class="montre" data-action="epaisse">Montre-moi 450 nm</button>
        <p class="etiquette">Le calcul : le reflet du dessus fait un demi-tour ${src('conditionBulle')} ; une couleur brille quand le trajet en plus dans la couche vaut un nombre et demi de fois sa longueur d'onde.</p>`,
      entree(app, livre) { labo(app, livre, { d: 300 }); },
      actions: { fine(app) { app.labo.regler('d', 250); }, epaisse(app) { app.labo.regler('d', 450); } },
    },
    {
      chapitre: 'Couleurs', titre: 'La couleur change avec l\'angle',
      texte: `<p>Penche la tête en regardant une bulle ou une cétoine : la couleur <b>change</b> !</p>
        ${vignettes([['cetoine', 'Une cétoine dorée']])}
        <p>Quand on regarde de biais, le trajet de la lumière dans la couche n'est plus le même, donc ce ne sont plus les mêmes couleurs qui s'additionnent ${src('couleurAngle')}.</p>
        <p>Ce changement de couleur avec l'angle s'appelle l'<b><span class="mot" data-def="Du grec « iris », l'arc-en-ciel : une surface dont la couleur change selon l'angle d'où on la regarde.">irisation</span></b>. Il a été expliqué par Thomas Young en ${F.young1803.v} ${src('young1803')}.</p>
        <div data-hypothese="biais"></div>
        <div data-quand="hypothese-biais" class="cache"><p>De biais, la couleur se décale vers le <b>bleu</b> : le trajet dans la couche devient plus court. Bouge le curseur de l'angle pour le voir glisser.</p>
        <button class="montre" data-action="biais">Montre-moi vu de biais (60°)</button></div>`,
      entree(app, livre) {
        labo(app, livre, { d: 330, masque: 'theta' });
        placerHypothese(livre, {
          id: 'biais', question: 'Couche de 330 nm, vue de face puis vue de biais (60°). De biais, la couleur renvoyée se décale vers…',
          rappel: ['Une couleur brille quand le trajet en plus dans la couche « tombe en rythme » avec sa longueur d\'onde.', 'Le bleu a une petite longueur d\'onde, le rouge une grande.'],
          choix: [{ v: 'bleu', t: 'le bleu', icone: '🔵' }, { v: 'rouge', t: 'le rouge', icone: '🔴' }, { v: 'pareil', t: 'elle ne change pas', icone: '⚪' }],
          pourquoi: [
            { v: 'court', t: 'De biais, le trajet en plus dans la couche est plus court', juste: true },
            { v: 'long', t: 'De biais, la lumière traverse plus de couche', retour: 'On le croit souvent : la lumière fait un plus long chemin en biais… mais le décalage entre les deux reflets, lui, raccourcit.' },
          ],
          reponse: 'bleu', motResultat: 'La simulation montre',
          reveler: () => app.labo.regler('theta', 60),
        });
      },
      actions: { biais(app) { app.labo.regler('theta', 60); } },
    },
    {
      chapitre: 'Couleurs', titre: 'Le secret de la cétoine : l\'empilement',
      texte: `<p>Une seule couche donne des couleurs pâles et « mélangées ». Pour une couleur <b>pure et brillante</b>, la nature <b>empile</b> beaucoup de couches identiques ${src('empilement')}.</p>
        ${vignettes([['cetoine', 'La cétoine dorée : des couches empilées']])}
        <p>Chaque couche renvoie un peu de lumière. Pour la bonne couleur, tous les reflets sont en rythme et s'additionnent ; pour les autres, ils se mélangent et s'annulent.</p>
        <div data-hypothese="empile"></div>
        <div data-quand="hypothese-empile" class="cache"><p>Avec plus de couches, la bosse de la courbe devient <b>étroite</b> : une seule couleur domine, la couleur devient pure. Essaie avec le curseur des couches.</p>
        <button class="montre" data-action="dix">Montre-moi 10 couches</button></div>`,
      entree(app, livre) {
        labo(app, livre, { d: 400, couches: 1, couchesVisibles: true, masque: 'couches', titre: 'L\'empilement de couches <span class="schema-ins">simulation</span>' });
        placerHypothese(livre, {
          id: 'empile', question: 'On passe de 1 couche à 10 couches identiques. La bosse de la courbe (les couleurs renvoyées) devient…',
          rappel: ['Une seule couche : une bosse large, une couleur pâle et « mélangée ».', 'Avec plusieurs couches, la bonne couleur reçoit des reflets en rythme ; les autres reflets se mélangent.'],
          choix: [{ v: 'etroite', t: 'plus étroite', icone: '🔺' }, { v: 'large', t: 'plus large', icone: '⛰️' }, { v: 'pareil', t: 'pareille, juste plus haute', icone: '📏' }],
          pourquoi: [
            { v: 'rythme', t: 'Seule la couleur « en rythme » s\'additionne à chaque couche', juste: true },
            { v: 'plus', t: 'Plus de couches, plus de couleurs renvoyées', retour: 'Chaque couche renvoie un peu de lumière, mais seuls les reflets de la bonne couleur s\'additionnent : les autres s\'annulent de plus en plus.' },
          ],
          reponse: 'etroite', motResultat: 'La simulation montre',
          reveler: () => app.labo.regler('couches', 10),
        });
      },
      actions: { dix(app) { app.labo.regler('couches', 10); } },
    },
    {
      chapitre: 'Lumière qui tourne', titre: 'Une lumière qui tourne',
      texte: `<p>La lumière est une onde qui vibre. D'habitude, elle vibre dans tous les sens à la fois. Mais elle peut aussi vibrer en <b>tournant</b>, comme un tire-bouchon : on dit qu'elle est <span class="mot" data-def="Une lumière dont la vibration tourne comme une hélice en avançant, soit vers la gauche, soit vers la droite.">polarisée circulairement</span>.</p>
        <p>Dans la nature, c'est très rare. Les carapaces de certains scarabées sont une des rares sources de cette lumière ${src('bradyRare')} !</p>
        <p>Dans les élytres de <i>Chrysina gloriosa</i>, les fibres de <span class="mot" data-def="La matière dure de la carapace des insectes (et des parois des champignons).">chitine</span> sont rangées en <b>spirales</b>, comme un escalier en colimaçon (un « cristal liquide » ${src('chrysinaCristal')}). Beaucoup de scarabées ont de telles spirales ${src('spiraleScarabees')}.</p>
        <p>La lumière renvoyée par la cétoine dorée tourne vers la <b>gauche</b> ${src('cetoineStructure')}.</p>`,
      entree(app) { app.vider(); app.titre('Les scarabées-bijoux'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('chrysina-gloriosa', '<i>Chrysina gloriosa</i>'), photo('chrysina-resplendens', '<i>Chrysina resplendens</i>'), photo('cetoine', 'Cétoine dorée'))); },
    },
    {
      chapitre: 'Lumière qui tourne', titre: 'L\'expérience des lunettes 3D',
      texte: `<p>Au cinéma 3D, on te prête des lunettes grises. Chaque verre ne laisse passer que la lumière qui tourne dans <b>un</b> sens : l'un bloque la lumière qui tourne à gauche, l'autre celle qui tourne à droite ${src('lunettes3Dbloque')}. Le film envoie deux images, une pour chaque œil ${src('lunettes3D')}.</p>
        <p>Regarde une cétoine à travers ces lunettes. Avec le verre qui laisse passer la lumière tournant à gauche, elle brille. Et avec l'autre verre ?</p>
        <div data-hypothese="lunettes"></div>
        <div data-quand="hypothese-lunettes" class="cache"><p>Avec l'autre verre, elle paraît <b>sans couleur</b> ${src('cetoinePolarisee')}. Une petite vidéo montre exactement ça ${src('cetoineLunettes3D')}. Pour <i>Chrysina gloriosa</i>, avec le mauvais filtre, elle devient presque <b>noire</b> ${src('bradyNoir')}.</p>
        <button class="montre" data-action="oeil1">Montre-moi avec un œil</button> <button class="montre" data-action="oeil2">Montre-moi avec l'autre œil</button></div>
        ${vignettes([['cetoine', 'Une cétoine dorée'], ['chrysina-gloriosa', '<i>Chrysina gloriosa</i>']])}
        <div class="encadre attention"><b>À faire avec un adulte.</b> Garde une paire de lunettes du cinéma 3D. On trouve des cétoines sur les roses par les journées chaudes et ensoleillées, de mai à juin ou juillet ${src('cetoineSaison')}. Regarde-en une de près, en fermant un œil puis l'autre. Ne l'attrape pas : regarde-la là où elle est. Ça ne marche pas sur une photo ou un écran, seulement sur le vrai scarabée.</div>`,
      entree(app, livre) {
        lunettes(app, livre, 'g', { masque: true });
        placerHypothese(livre, {
          id: 'lunettes', question: 'À travers le verre qui <b>bloque</b> la lumière tournant à gauche, la cétoine paraît…',
          rappel: ['La lumière renvoyée par la cétoine dorée tourne vers la <b>gauche</b>.', 'Chaque verre des lunettes ne laisse passer que la lumière qui tourne dans un seul sens.'],
          choix: [{ v: 'pareil', t: 'aussi brillante', icone: '✨' }, { v: 'sombre', t: 'sombre, sans couleur', icone: '🌑' }, { v: 'autre', t: 'd\'une autre couleur', icone: '🌈' }],
          pourquoi: [
            { v: 'bloque', t: 'Sa lumière colorée tourne à gauche, et ce verre la bloque', juste: true },
            { v: 'verre', t: 'Un verre gris ne change pas grand-chose', retour: 'Pour une lumière ordinaire, c\'est vrai. Mais la lumière de la cétoine tourne toute dans le même sens : le bon verre la bloque presque entièrement.' },
          ],
          reponse: 'sombre', motResultat: 'Ce que voient les chercheurs',
          reveler: () => lunettes(app, livre, 'd'),
        });
      },
      actions: { oeil1(app, livre) { lunettes(app, livre, 'g'); }, oeil2(app, livre) { lunettes(app, livre, 'd'); } },
    },
    {
      chapitre: 'Lumière qui tourne', titre: 'À quoi ça sert ?',
      texte: `${vignettes([['chrysina-gloriosa', '<i>Chrysina gloriosa</i>'], ['chrysina-resplendens', '<i>Chrysina resplendens</i>']])}<p>Des chercheurs ont montré que <i>Chrysina gloriosa</i> <b>réagit</b> à la lumière qui tourne : elle ne vole pas de la même façon vers une lumière qui tourne et vers une lumière ordinaire ${src('bradyVoient')}.</p>
        <p>Pour nos yeux, ce scarabée est bien caché dans les feuilles des genévriers ${src('bradyCamouflage')}. Une idée des chercheurs : les <i>Chrysina</i> pourraient se reconnaître entre eux grâce à cette lumière, sans être vus par leurs prédateurs ${src('bradyCommunication')}. Comme un message secret !</p>
        <p>Ce n'est encore qu'une hypothèse : les scientifiques continuent de chercher.</p>`,
      entree(app, livre) { lunettes(app, livre, 'd'); },
    },
  ],
};
