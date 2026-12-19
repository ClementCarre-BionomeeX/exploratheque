// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le carrefour qui raccourcit » (Steiner) : un point en plus, qui n'est pas une ville, raccourcit le réseau.
import { placerHypothese } from '../../../commun/hypothese.js';
import { creerAppli } from '../carte.js';
import { TRIANGLE, CARRE, PLAT } from '../donnees.js';
import { km, total, kruskal, fermat, angles, steiner, dist, deuxCarrefours } from '../geo.js';
import { pastille, ATTENDS } from '../jeu.js';

const J = (x, y) => ({ x, y, carrefour: true, nom: '✚' });
const minVilles = (V) => total(V, kruskal(V).fils);

/**
 * Une page où l'enfant fait glisser un ou deux carrefours.
 * reseau(V, carrefours) → fils ; le total est comparé au meilleur réseau sans carrefour et au meilleur avec.
 */
function pageCarrefours(app, livre, V, depart, { reseau, signalMeilleur = 'meilleur', aimant = false, fige = false }) {
  const carrefours = depart.map((p) => J(p.x, p.y));
  const sansCarrefour = minVilles(V);
  const best = steiner(V).total;
  let deja = false;
  let bouge = !fige; // avant l'hypothèse, les carrefours ne bougent pas
  const dessiner = () => {
    const tous = [...V, ...carrefours];
    const fils = reseau(V.length);
    const t = total(tous, fils);
    app.carte.dessiner({
      villes: tous, fils: fils.map((f) => ({ ...f, ton: 'choix' })), deplacables: bouge ? carrefours.map((_, k) => V.length + k) : [],
      angles: carrefours.map((_, k) => ({ centre: V.length + k, vers: fils.filter((f) => f.a === V.length + k || f.b === V.length + k).map((f) => (f.a === V.length + k ? f.b : f.a)) })),
    });
    if (!bouge) { app.info(ATTENDS); return t; }
    app.info(pastille(`avec carrefour : ${km(t)} km`, t < sansCarrefour - 1e-9 ? 'bon' : 'attention') + pastille(`sans carrefour : ${km(sansCarrefour)} km`));
    if (!deja && t <= best + 0.05) { deja = true; livre.signaler(signalMeilleur, t); }
    return t;
  };
  app.gestes.deplacer = (i, x, y) => {
    const k = i - V.length;
    let p = { x: Math.round(x * 20) / 20, y: Math.round(y * 20) / 20 };
    if (aimant) for (const v of V) if (dist(v, p) < 0.25) p = { x: v.x, y: v.y };
    carrefours[k].x = p.x; carrefours[k].y = p.y;
    dessiner();
  };
  dessiner();
  return { carrefours, dessiner, liberer() { bouge = true; dessiner(); } };
}

const reseau3 = (n) => [{ a: 0, b: n }, { a: 1, b: n }, { a: 2, b: n }];
const reseau4 = () => [{ a: 0, b: 4 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 1, b: 5 }, { a: 2, b: 5 }];

/** Fait glisser doucement les carrefours jusqu'aux positions données */
function glisserVers(app, page, cibles) {
  const departs = page.carrefours.map((c) => ({ x: c.x, y: c.y }));
  let k = 0;
  const pas = () => {
    k++;
    const t = Math.min(1, k / 20);
    page.carrefours.forEach((c, i) => { c.x = departs[i].x + (cibles[i].x - departs[i].x) * t; c.y = departs[i].y + (cibles[i].y - departs[i].y) * t; });
    page.dessiner();
    if (t < 1) app.plus(40, pas);
  };
  pas();
}

export default {
  titre: 'Le carrefour qui raccourcit',
  sousTitre: 'un point en plus pour moins de fil',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Trois villes',
      texte: () => `<p>Trois villes, A, B et C. Le réseau le plus court qui les relie <b>en n'utilisant que les villes</b> fait <b>${km(minVilles(TRIANGLE))} km</b> : ce sont les deux fils les plus courts (livre <a href="livre.html?l=villes/moins-de-fil">Le moins de fil possible</a>).</p>
        <p>Mais qui a dit que les fils devaient aller d'une ville à une ville ? On peut construire un <b>carrefour</b> au milieu des champs : un point où trois fils se rejoignent.</p>
        <p>Les mathématiciens l'appellent un <b><span class="mot" data-def="Un point qu'on ajoute au réseau, qui n'est pas une ville, pour que les fils s'y rejoignent. Du nom du mathématicien suisse Jakob Steiner.">point de Steiner</span></b>.</p>
        <p>Page suivante : à toi de placer le carrefour !</p>`,
      entree(app) { app.reinit(); app.titre('Sans carrefour'); app.carte.dessiner({ villes: TRIANGLE, fils: kruskal(TRIANGLE).fils.map(({ a, b }) => ({ a, b, ton: 'bon' })) }); app.info(pastille(`${km(minVilles(TRIANGLE))} km`, 'bon')); },
    },
    // ---------------- Essayer ----------------
    {
      chapitre: 'Essayer', titre: 'Fais glisser le carrefour',
      texte: `<p><b>Fais glisser le carrefour</b> (le losange rose) avec ton doigt. Les trois fils le suivent, et le total change.</p>
        <div data-hypothese="plus-court"></div>
        <div data-quand="hypothese-plus-court" class="cache"><p>À toi : trouve l'endroit où le total est <b>le plus petit</b>. Regarde aussi les <b>angles</b> autour du carrefour (en degrés).</p></div>
        <div data-quand="meilleur" class="cache encadre retiens">Tu l'as trouvé ! Regarde les trois angles autour du carrefour : que remarques-tu ? (Page suivante, une hypothèse sur ces angles.)</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Où mettre le carrefour ?');
        const page = pageCarrefours(app, livre, TRIANGLE, [{ x: 6.5, y: 2.5 }], { reseau: reseau3, fige: true });
        placerHypothese(livre, {
          id: 'plus-court', question: `Sans carrefour, le meilleur réseau fait ${km(minVilles(TRIANGLE))} km. Avec un carrefour <b>bien placé</b>, le réseau sera…`,
          rappel: ['Un fil en travers est plus court que largeur + hauteur.', 'Avec le carrefour, on a trois fils au lieu de deux.'],
          choix: [{ v: 'court', t: 'Plus court', icone: '⬇️' }, { v: 'pareil', t: 'Pareil', icone: '🟰' }, { v: 'long', t: 'Plus long', icone: '⬆️' }],
          pourquoi: [
            { v: 'travers', t: 'Les fils partent du milieu tout droit vers chaque ville, sans détour par une autre ville', juste: true },
            { v: 'trois', t: 'Trois fils, c\'est plus que deux' },
          ],
          reponse: 'court', motResultat: 'Au meilleur endroit',
          comparer: (pari, vrai, { defaut }) => `${defaut} Au meilleur endroit : <b>${km(fermat(...TRIANGLE).total)} km</b> au lieu de ${km(minVilles(TRIANGLE))} km. Trois fils, mais plus courts ensemble ! À toi de trouver cet endroit en faisant glisser le carrefour.`,
          reveler: () => page.liberer(),
        });
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Le meilleur carrefour',
      texte: () => {
        const F = fermat(...TRIANGLE); const an = angles(F, TRIANGLE);
        return `<div data-hypothese="angles"></div>
        <div data-quand="hypothese-angles" class="cache"><button class="montre" data-action="meilleur">Remontre-moi le meilleur carrefour</button>
        <p>Au meilleur endroit, les trois fils font trois angles <b>égaux</b> : ${an.map((a) => `${Math.round(a)}°`).join(', ')}. Un tour complet fait 360°, et 360 ÷ 3 = <b>120</b>.</p>
        <p>Total : <b>${km(F.total)} km</b>, contre ${km(minVilles(TRIANGLE))} km sans carrefour. On gagne ${km(minVilles(TRIANGLE) - F.total)} km de fil !</p>
        <div class="encadre retiens">Le meilleur carrefour est l'endroit où les trois fils se séparent avec <b>trois angles de 120°</b>.</div></div>`;
      },
      entree(app, livre) {
        app.reinit(); app.titre('Le meilleur carrefour'); app.page = pageCarrefours(app, livre, TRIANGLE, [{ x: 2, y: 2 }], { reseau: reseau3, fige: true });
        placerHypothese(livre, {
          id: 'angles', question: 'Au <b>meilleur</b> endroit, quels angles font les trois fils autour du carrefour ?',
          rappel: ['Les angles autour d\'un point font 360° en tout (un tour complet).', 'Un coin carré fait 90°.'],
          choix: [{ v: '120', t: 'Trois angles égaux, de 120°', icone: '✳️' }, { v: '90', t: 'Un coin carré (90°) et deux autres', icone: '📐' }, { v: 'depend', t: 'Ça dépend du triangle, pas de règle', icone: '🤷' }],
          pourquoi: [
            { v: 'equilibre', t: 'Trois fils pareils qui tirent : ils s\'équilibrent s\'ils sont bien répartis', juste: true },
            { v: 'carre', t: 'Le plus court, c\'est toujours à angle droit' },
          ],
          reponse: '120', motResultat: 'Au meilleur endroit',
          reveler: (pari, { restaure }) => { app.page.liberer(); if (!restaure) this.actions.meilleur(app); },
        });
      },
      actions: { meilleur(app) { const F = fermat(...TRIANGLE); glisserVers(app, app.page, [F]); } },
    },
    {
      chapitre: 'Pourquoi ?', titre: 'Pourquoi 120° ?',
      texte: `<p>Imagine que chaque fil est un <b>élastique</b> attaché à une ville, et que les trois élastiques sont noués au carrefour. Chaque élastique tire le nœud vers sa ville, <b>avec la même force</b>.</p>
        <p>Le nœud bouge tant qu'une traction l'emporte, et chaque fois qu'il bouge, les élastiques <b>raccourcissent</b> ensemble. Il s'arrête quand les trois tractions s'équilibrent… c'est-à-dire là où le total est le plus court !</p>
        <ul>
          <li>Trois forces égales s'équilibrent seulement si elles sont réparties de façon <b>parfaitement régulière</b>, comme les trois branches d'un « Y » de logo Mercedes.</li>
          <li>Trois directions régulières font trois angles égaux : 360° ÷ 3 = <b>120°</b>.</li>
          <li>Si un angle est plus petit que 120°, deux élastiques tirent un peu du même côté : ils gagnent, et le nœud glisse par là. Le total diminue encore. Ce n'était donc pas le meilleur endroit.</li>
        </ul>
        <div class="encadre">Les <b>bulles de savon</b> connaissent ce secret : un film de savon tendu entre trois clous se rejoint au milieu avec des angles de 120°, car le savon cherche toujours à être le plus petit possible.</div>`,
      entree(app, livre) { app.reinit(); app.titre('Les élastiques'); const F = fermat(...TRIANGLE); pageCarrefours(app, livre, TRIANGLE, [F], { reseau: reseau3 }); },
    },
    // ---------------- Défi ----------------
    {
      chapitre: 'Défi', titre: 'Défi : quatre villes en carré',
      texte: () => `<p>Quatre villes aux coins d'un carré de 6 km de côté. Sans carrefour, le meilleur réseau fait <b>${km(minVilles(CARRE))} km</b> (trois côtés du carré).</p>
        <p>Avec <b>un seul</b> carrefour au centre, on fait une <b>croix</b> : 4 demi-diagonales, ${km(4 * dist(CARRE[0], { x: 5, y: 4 }))} km. Et avec <b>deux carrefours</b> ?</p>
        <div data-hypothese="croix"></div>
        <div data-quand="hypothese-croix" class="cache"><p>À toi : fais glisser les deux carrefours.</p>
        <button class="montre" data-action="meilleur">Montre-moi le meilleur</button></div>
        <div data-quand="carre" class="cache encadre retiens">Bravo ! Les deux carrefours font des angles de 120°, et le réseau ressemble à un « H » couché aux pattes écartées.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Deux carrefours'); app.page = pageCarrefours(app, livre, CARRE, [{ x: 4, y: 2 }, { x: 6, y: 6 }], { reseau: reseau4, signalMeilleur: 'carre', fige: true });
        const croix = 4 * dist(CARRE[0], { x: 5, y: 4 });
        placerHypothese(livre, {
          id: 'croix', question: `Avec deux carrefours bien placés, le meilleur réseau sera…`,
          rappel: [`Sans carrefour : ${km(minVilles(CARRE))} km. La croix (un carrefour au centre) : ${km(croix)} km.`, 'Au meilleur carrefour, les fils font trois angles de 120°.'],
          choix: [{ v: 'mieux', t: `Plus court que la croix`, icone: '⬇️' }, { v: 'pareil', t: 'Pareil que la croix', icone: '🟰' }, { v: 'moins', t: 'Plus long que la croix', icone: '⬆️' }],
          pourquoi: [
            { v: '120', t: 'La croix a des angles de 90°, pas de 120° : on peut faire mieux', juste: true },
            { v: 'centre', t: 'Le centre est le meilleur endroit, c\'est le plus juste' },
          ],
          reponse: 'mieux', motResultat: 'Avec deux carrefours',
          comparer: (pari, vrai, { defaut }) => `${defaut} Le meilleur : <b>${km(deuxCarrefours(CARRE, [[0, 3], [1, 2]]).total)} km</b>, contre ${km(croix)} km pour la croix. À toi de le retrouver en faisant glisser les deux carrefours.`,
          reveler: () => app.page.liberer(),
        });
      },
      actions: { meilleur(app) { glisserVers(app, app.page, deuxCarrefours(CARRE, [[0, 3], [1, 2]]).carrefours); } },
    },
    {
      chapitre: 'Défi', titre: 'Quand le carrefour ne sert à rien',
      texte: () => {
        const an = angles(PLAT[2], [PLAT[0], PLAT[1]]).filter((a) => a <= 180);
        return `<p>Ces trois villes forment un triangle très aplati : l'angle en C fait <b>${Math.round(an[0])}°</b>, plus que 120°.</p>
        <div data-hypothese="plat"></div>
        <div data-quand="hypothese-plat" class="cache"><p>Vérifie : fais glisser le carrefour. Où est-il le mieux ?</p></div>
        <div data-quand="meilleur" class="cache"><p>Le meilleur endroit, c'est… <b>sur la ville C</b> ! Le carrefour ne sert à rien : les deux fils CA et CB suffisent.</p></div>
        <div data-quand="hypothese-plat" class="cache encadre retiens">Si un angle du triangle fait <b>120° ou plus</b>, le meilleur « carrefour » est la ville de cet angle. Sinon, c'est le point à trois angles de 120°.</div>`;
      },
      entree(app, livre) {
        app.reinit(); app.titre('Un triangle aplati');
        const page = pageCarrefours(app, livre, PLAT, [{ x: 5, y: 5.5 }], { reseau: reseau3, aimant: true, fige: true });
        placerHypothese(livre, {
          id: 'plat', question: 'Où sera le meilleur carrefour pour ce triangle aplati ?',
          rappel: ['Au meilleur carrefour, les trois fils font trois angles de 120°.', 'Ici, l\'angle en C est déjà plus grand que 120°.'],
          choix: [{ v: 'milieu', t: 'Au milieu du triangle', icone: '⏺️' }, { v: 'C', t: 'Sur la ville C', icone: '📍' }, { v: 'dehors', t: 'En dehors du triangle', icone: '↗️' }],
          pourquoi: [
            { v: 'trop', t: 'Impossible de faire trois angles de 120° à l\'intérieur : l\'angle en C est déjà trop grand', juste: true },
            { v: 'toujours', t: 'Le meilleur carrefour est toujours au milieu' },
          ],
          reponse: 'C', motResultat: 'Le meilleur endroit',
          comparer: (pari, vrai, { defaut }) => `${defaut} Le carrefour se colle sur C : les deux fils CA et CB suffisent, le carrefour ne sert à rien.`,
          reveler: () => page.liberer(),
        });
      },
    },
    {
      chapitre: 'Pourquoi ?', titre: 'Bonus : et avec beaucoup de villes ?',
      texte: `<p>Avec 3 villes, on sait trouver le meilleur carrefour. Avec 4, on essaie les différentes façons de faire des paires.</p>
        <p>Avec beaucoup de villes, il faut décider <b>combien</b> de carrefours mettre, et <b>quelles villes</b> brancher sur chacun. Il y a énormément de possibilités… et, comme pour <a href="livre.html?l=villes/grand-tour">le grand tour</a>, personne ne connaît de méthode rapide qui trouve toujours le meilleur réseau.</p>
        <p>Une chose est sûre, prouvée par les mathématiciens : dans le meilleur réseau, chaque carrefour a <b>exactement trois fils</b>, avec trois angles de 120°.</p>
        <div class="encadre">Les ingénieurs utilisent ces idées pour poser les câbles électriques, les tuyaux, et même pour dessiner les fils minuscules à l'intérieur des puces d'ordinateur.</div>`,
      entree(app) { app.reinit(); app.titre('Le meilleur réseau du carré'); const s = steiner(CARRE); const tous = [...CARRE, ...s.carrefours.map((c) => J(c.x, c.y))]; app.carte.dessiner({ villes: tous, fils: s.fils.map((f) => ({ ...f, ton: 'bon' })), angles: s.carrefours.map((_, k) => ({ centre: 4 + k, vers: s.fils.filter((f) => f.a === 4 + k || f.b === 4 + k).map((f) => (f.a === 4 + k ? f.b : f.a)) })) }); app.info(pastille(`${km(s.total)} km`, 'bon')); },
    },
  ],
};
