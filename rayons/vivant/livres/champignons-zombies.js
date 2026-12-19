// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les champignons zombies » : Ophiocordyceps unilateralis et les fourmis charpentières, la « morsure de la mort »
// à une hauteur et une heure précises (raconté sans détails effrayants), les autres champignons d'insectes, l'équilibre naturel.
import { el } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, svg, vig, vigRangee } from '../champignons/champignons.js';
import { commentLire } from '../../../commun/lire-graphique.js';
import { placerHypothese, noterHypothese } from '../../../commun/hypothese.js';

// Ce qu'ont observé les scientifiques (voir donnees/chiffres.js : ophio_hauteur, ophio_midi)
const OBSERVE = { hauteur: 26, cote: 'nord', heure: 12 };

const ETAPES = [
  ['🌬️', 'Une spore tombe', 'Une spore du champignon tombe sur une fourmi charpentière qui passe sur le sol. Elle se colle à sa carapace et la traverse.'],
  ['🌀', 'Le champignon grandit', 'Le champignon pousse à l\'intérieur, en petites cellules. Il change peu à peu le comportement de la fourmi.'],
  ['⬇️', 'La fourmi quitte la cime', 'Elle quitte les hautes branches où vit sa colonie et descend vers le sol, plus humide.'],
  ['🌿', 'La morsure', 'Elle grimpe sur une petite plante, à environ 26 cm, et mord très fort une nervure sous une feuille. Elle ne lâche plus.'],
  ['🍄', 'Le champignon sort', 'La fourmi meurt. Une tige de champignon pousse derrière sa tête. Tout cela prend 4 à 10 jours.'],
  ['🌧️', 'Une pluie de spores', 'Le champignon lâche ses spores juste au-dessus des chemins des fourmis… et le cycle recommence.'],
];

/** Scène vue de côté : sol, une plante graduée en cm, la fourmi à la hauteur choisie, le soleil à l'heure choisie */
function scene({ hauteur, cote, heure, montrerObserve }) {
  const s = svg('svg', { viewBox: '0 0 560 360', class: 'ch-toile', role: 'img', 'aria-label': 'Schéma : une plante du sous-bois, une règle en centimètres et une fourmi' });
  const sol = 320; const cmPx = 4.6; // 60 cm sur la hauteur
  // ciel du sous-bois et soleil (heure : 6 h à l'est à gauche, midi en haut, 18 h à droite)
  s.append(svg('rect', { x: 0, y: 0, width: 560, height: sol, fill: '#d9ecd0' }));
  const a = Math.PI * (1 - (heure - 6) / 12);
  if (heure >= 6 && heure <= 18) s.append(svg('circle', { cx: 280 + Math.cos(a) * 240, cy: 300 - Math.sin(a) * 270, r: 18, fill: '#f4c430', opacity: 0.9 }));
  else s.append(svg('text', { x: 470, y: 40, 'font-size': 26 }, '🌙'));
  s.append(svg('rect', { x: 0, y: sol, width: 560, height: 40, fill: '#6b4a2e' }));
  // règle
  s.append(svg('rect', { x: 40, y: sol - 60 * cmPx, width: 30, height: 60 * cmPx, fill: '#fff8ea', stroke: '#8a6142' }));
  for (let cm = 0; cm <= 60; cm += 5) {
    const y = sol - cm * cmPx;
    s.append(svg('line', { x1: 40, y1: y, x2: cm % 10 ? 52 : 60, y2: y, stroke: '#5e3a1f', 'stroke-width': 1.5 }));
    if (cm % 10 === 0) s.append(svg('text', { x: 76, y: y + 5, 'font-size': 13, fill: '#5e3a1f' }, `${cm} cm`));
  }
  // plante : tige et feuilles
  s.append(svg('path', { d: `M300 ${sol} C 298 250, 304 160, 300 40`, stroke: '#3d7a2a', 'stroke-width': 6, fill: 'none' }));
  for (let k = 0; k < 6; k++) {
    const y = sol - (10 + k * 9) * cmPx; const gauche = k % 2 === 0;
    s.append(svg('path', { d: gauche ? `M300 ${y} Q240 ${y - 30} 190 ${y - 6} Q240 ${y + 12} 300 ${y}` : `M300 ${y} Q360 ${y - 30} 410 ${y - 6} Q360 ${y + 12} 300 ${y}`, fill: '#5c9a3c', stroke: '#2f6a22' }));
  }
  s.append(svg('text', { x: 150, y: 30, 'font-size': 13, fill: '#2b2620' }, `← ${cote === 'nord' ? 'côté nord (ici)' : 'côté nord'}`), svg('text', { x: 330, y: 30, 'font-size': 13, fill: '#2b2620' }, `${cote === 'sud' ? 'côté sud (ici)' : 'côté sud'} →`));
  // la fourmi (dessin simple) sous une feuille, à la hauteur choisie
  const yF = sol - hauteur * cmPx; const xF = cote === 'nord' ? 268 : 332;
  s.append(svg('line', { x1: xF - 22, y1: yF - 8, x2: xF + 22, y2: yF - 8, stroke: '#2f6a22', 'stroke-width': 4 }));
  s.append(svg('text', { x: xF, y: yF + 12, 'text-anchor': 'middle', 'font-size': 24 }, '🐜'));
  if (montrerObserve) {
    const yO = sol - OBSERVE.hauteur * cmPx;
    s.append(svg('line', { x1: 70, y1: yO, x2: 520, y2: yO, stroke: '#c0392b', 'stroke-width': 2.5, 'stroke-dasharray': '8 5' }),
      svg('text', { x: 430, y: yO - 8, 'font-size': 14, fill: '#c0392b', 'font-weight': 700 }, `observé : ${OBSERVE.hauteur} cm`));
  }
  s.append(svg('text', { x: 400, y: sol + 26, 'font-size': 13, fill: '#fff' }, 'schéma (sous-bois tropical)'));
  return s;
}

export default {
  titre: 'Les champignons zombies',
  sousTitre: 'le champignon qui guide les fourmis',
  async monter(zone, livre) {
    const app = await preparer(zone);
    const J = app.jeu = { hauteur: 45, cote: 'sud', heure: 17, revele: false };

    // Hypothèse d'abord (19/12) : la hauteur, le côté et l'heure SONT l'hypothèse ; « 🔒 Je verrouille et je compare »
    // une seule fois, puis les réglages sont figés et l'écart est expliqué. `observe: true` (p. 4) : on montre les observations.
    app.montrerJeu = ({ observe = false } = {}) => {
      const garde = livre.lire('morsure', null);
      Object.assign(J, { hauteur: 45, cote: 'sud', heure: 17, revele: false, verrouille: false }); // chaque visite repart du réglage de départ
      if (garde) Object.assign(J, garde, { revele: true });
      if (observe) Object.assign(J, { hauteur: OBSERVE.hauteur, cote: OBSERVE.cote, heure: OBSERVE.heure, revele: true });
      const fige = () => !!garde || observe || J.verrouille;
      app.vider(); app.titre(observe ? 'Ce qu\'ont observé les scientifiques' : 'Où et quand la fourmi va-t-elle mordre ?');
      const zoneDessin = el('div', {});
      const rH = el('input', { type: 'range', min: 0, max: 60, step: 1, value: J.hauteur, 'aria-label': 'Hauteur en cm' });
      const rT = el('input', { type: 'range', min: 0, max: 23, step: 1, value: J.heure, 'aria-label': 'Heure de la journée' });
      const lH = el('b', {}); const lT = el('b', {});
      const bNord = bouton('⬅ côté nord', () => { J.cote = 'nord'; maj(); }); const bSud = bouton('côté sud ➡', () => { J.cote = 'sud'; maj(); });
      const maj = () => {
        J.hauteur = Number(rH.value); J.heure = Number(rT.value);
        lH.textContent = `${J.hauteur} cm`; lT.textContent = `${J.heure} h`;
        bNord.setAttribute('aria-pressed', String(J.cote === 'nord')); bSud.setAttribute('aria-pressed', String(J.cote === 'sud'));
        for (const x of [rH, rT, bNord, bSud]) x.disabled = fige();
        zoneDessin.replaceChildren(scene({ ...J, montrerObserve: J.revele }));
      };
      rH.addEventListener('input', maj); rT.addEventListener('input', maj);
      app.scene.append(commentLire('zombies-regle', 'ce schéma', [
        'C\'est un <b>schéma</b> du sous-bois vu de côté : le sol en bas, une petite plante au milieu, le soleil (ou la lune) selon l\'heure.',
        'La <b>règle blanche</b> à gauche est graduée en centimètres (cm) à partir du sol : un grand trait tous les 10 cm.',
        'La fourmi 🐜 est placée à la <b>hauteur</b> que tu choisis avec le curseur, du côté nord ou sud de la plante.',
        'Après la comparaison, un <b>trait rouge en pointillés</b> montre la hauteur moyenne observée par les scientifiques.']),
        zoneDessin,
        el('div', { class: 'ch-glissiere' }, el('span', {}, '📏 Hauteur :'), rH, lH),
        el('div', { class: 'ch-glissiere' }, el('span', {}, '🕒 Heure :'), rT, lT),
        el('div', { class: 'rangee' }, bNord, bSud));
      const bComparer = bouton('🔒 Je verrouille et je compare', () => app.comparer(), { classe: 'principal' });
      if (!observe) app.outils.append(bComparer);
      const expliquer = () => {
        const dH = J.hauteur - OBSERVE.hauteur; const dT = Math.min(Math.abs(J.heure - OBSERVE.heure), 24 - Math.abs(J.heure - OBSERVE.heure));
        const bons = (Math.abs(dH) <= 5) + (J.cote === OBSERVE.cote) + (dT <= 1);
        const phrases = [
          Math.abs(dH) <= 5 ? `📏 Hauteur : ${J.hauteur} cm, tout près des ${OBSERVE.hauteur} cm observés.` : `📏 Hauteur : ${J.hauteur} cm, ${Math.abs(dH)} cm ${dH > 0 ? 'plus haut' : 'plus bas'} que les ${OBSERVE.hauteur} cm observés. ${dH > 0 ? 'Plus haut, l\'air est plus sec : le champignon y pousse mal.' : 'Plus bas, les spores tomberaient moins bien sur les chemins des fourmis.'}`,
          J.cote === OBSERVE.cote ? '🧭 Côté nord, comme observé : l\'air y est le plus humide.' : '🧭 Côté sud ; les scientifiques ont observé le côté nord, où l\'air est plus humide.',
          dT <= 1 ? `🕒 ${J.heure} h : vers midi, comme les morsures observées en Thaïlande.` : `🕒 ${J.heure} h ; les morsures observées en Thaïlande ont lieu ensemble, vers midi au soleil.`,
        ];
        app.info(`<div class="ch-carte ch-comparaison"><b>${bons} sur 3</b> comme les observations.<br>${phrases.join('<br>')}</div>`);
        return bons;
      };
      app.comparer = () => {
        if (observe || garde || J.verrouille) return;
        J.revele = true; J.verrouille = true;
        bComparer.disabled = true; bComparer.textContent = '🔒 Hypothèse verrouillée';
        maj();
        const bons = expliquer();
        livre.garder('morsure', { hauteur: J.hauteur, cote: J.cote, heure: J.heure });
        noterHypothese(livre, { id: 'morsure', question: 'Où et quand la fourmi va-t-elle mordre ?', pari: `${J.hauteur} cm, côté ${J.cote}, ${J.heure} h`, reponse: `${OBSERVE.hauteur} cm, côté ${OBSERVE.cote}, vers ${OBSERVE.heure} h`, proche: bons === 3 });
        livre.signaler('compare', { bons });
        if (bons === 3) livre.reussir('morsure');
      };
      app.regler = (h, c, t) => { rH.value = h; rT.value = t; J.cote = c; maj(); };
      maj();
      if (garde || observe) { bComparer.disabled = true; bComparer.textContent = '🔒 Hypothèse verrouillée'; expliquer(); livre.signaler('compare', {}); }
    };

    app.montrerCycle = (i = 0) => {
      app.vider(); app.titre('Le cycle du champignon (raconté simplement)');
      const liste = el('ol', { class: 'ch-etapes' }, ...ETAPES.map(([e, t, d], k) => el('li', { class: k === i ? 'ici' : '', style: { opacity: k <= i ? 1 : 0.45 } }, el('b', {}, `${e} ${t}`), el('div', {}, d))));
      app.scene.append(liste);
      app.outils.append(bouton('◀', () => app.montrerCycle(Math.max(0, i - 1)), { titre: 'Étape précédente' }), bouton('Étape suivante ▶', () => { app.montrerCycle(Math.min(ETAPES.length - 1, i + 1)); if (i + 1 >= ETAPES.length - 1) livre.signaler('cycleFini'); }, { classe: 'principal' }));
    };
    return app;
  },
  pages: [
    {
      chapitre: 'L\'histoire', titre: 'Un champignon qui guide les fourmis',
      texte: `${vig('fourmi-charpentiere')}<p>Dans les forêts tropicales humides vit un champignon étonnant : <i>Ophiocordyceps unilateralis</i>. Il a été découvert par le naturaliste Alfred Russel Wallace en <b>1859</b>.</p>
        <p>C'est un <span class="mot" data-def="Un être vivant qui vit aux dépens d'un autre, en le mangeant de l'intérieur ou de l'extérieur.">parasite</span> : il vit aux dépens des <b>fourmis charpentières</b> (<i>Camponotus</i>), et chaque espèce de ce champignon vise une espèce de fourmi précise.</p>
        <p>On l'appelle parfois le « champignon des fourmis zombies ». Les scientifiques disent que ce mot est accrocheur… mais trompeur : la fourmi n'est pas un monstre de film, c'est le champignon qui change son comportement pour pouvoir se reproduire.</p>
        ${RAPPEL}`,
      entree(app) { app.vider(); app.titre('Une fourmi et son champignon'); app.scene.append(photo('fourmi-zombie', 'En haut : une fourmi accrochée sous une feuille, avec la tige du champignon. En bas : de plus près.')); },
    },
    {
      chapitre: 'L\'histoire', titre: 'Le cycle, étape par étape',
      texte: `<p>Suis le cycle dans l'appli, étape par étape.</p>
        <p>La partie la plus surprenante : la fourmi infectée <b>quitte</b> les hautes branches où vit sa colonie, descend vers le sol, plus humide, puis grimpe sur une petite plante et s'accroche à une <span class="mot" data-def="Les « veines » d'une feuille, plus dures que le reste.">nervure</span> par une morsure très forte, qu'on appelle la « <b>morsure de la mort</b> ».</p>
        <p>Tout le processus prend <b>4 à 10 jours</b>.</p>
        <button class="montre" data-action="morsure">Montre-moi l'étape de la morsure</button>
        ${RAPPEL}`,
      entree(app) { app.montrerCycle(0); },
      actions: { morsure(app) { app.montrerCycle(3); } },
    },
    {
      chapitre: 'La morsure', titre: 'À toi : où et quand ?',
      texte: `<p>Les scientifiques ont remarqué que les fourmis ne s'accrochent <b>pas n'importe où</b>, ni <b>n'importe quand</b>.</p>
        <p><b>Ce qu'on sait</b> : le champignon a besoin d'air <b>très humide et chaud</b> pour pousser, et ses spores doivent retomber sur les <b>chemins des fourmis</b>, au sol. Dans le sous-bois tropical, le côté nord des plantes est le plus humide.</p>
        <p>À ton avis : à quelle <b>hauteur</b>, de quel <b>côté</b> de la plante, et à quelle <b>heure</b> ? Règle les trois, puis touche « 🔒 Je verrouille et je compare » : <b>une seule fois</b>, comme un vrai pari scientifique.</p>
        <div data-quand="compare" class="cache"><p>Les fourmis s'accrochent à environ <b>26 cm</b> au-dessus du sol, du côté <b>nord</b> de la plante, là où l'air est très humide (<b>94 à 95 %</b> d'humidité) et à <b>20 à 30 °C</b>. Et en Thaïlande, on a vu que les morsures ont lieu ensemble, vers <b>midi</b> au soleil !</p></div>
        ${RAPPEL}`,
      entree(app) { app.montrerJeu(); },
    },
    {
      chapitre: 'La morsure', titre: 'Pourquoi si précis ?',
      texte: `<p>Environ <b>25 cm</b> au-dessus du sol, c'est sans doute la <b>meilleure hauteur</b> pour le champignon : assez humide et chaud pour qu'il pousse, et assez haut pour que ses spores tombent sur les chemins des fourmis.</p>
        <p>La preuve : si on déplace les fourmis mortes ailleurs, le champignon pousse <b>mal</b>.</p>
        <p>Dans les forêts tempérées (moins chaudes), ces fourmis s'accrochent plutôt sous des <b>brindilles</b>.</p>
        <p>Et c'est très ancien : on a trouvé des marques de morsure semblables sur une feuille fossile de <b>48 millions d'années</b> (à Messel).</p>
        <button class="montre" data-action="observe">Montre-moi les observations</button>
        ${RAPPEL}`,
      entree(app) { app.montrerJeu({ observe: true }); },
      actions: { observe(app) { app.montrerJeu({ observe: true }); } },
    },
    {
      chapitre: 'L\'équilibre', titre: 'Un équilibre naturel',
      texte: `<p>Est-ce que ce champignon va faire disparaître les fourmis ?</p>
        <div data-hypothese="equilibre"></div>
        <div data-quand="hypothese-equilibre" class="cache"><ul><li>on trouve parfois des « cimetières », jusqu'à <b>20 à 30</b> fourmis mortes par mètre carré… mais les colonies continuent de vivre ;</li>
        <li>le champignon zombie est lui-même attaqué par <b>d'autres champignons</b>, ce qui limite son effet sur les fourmis.</li></ul></div>
        <p>Il existe beaucoup d'autres champignons qui attaquent les insectes : ils touchent <b>19</b> des <b>30</b> grands groupes (ordres) d'insectes connus, et aident à garder les populations d'insectes en équilibre.</p>
        <p>L'un d'eux, <i>Beauveria bassiana</i>, découvert en <b>1835</b> par Agostino Bassi chez des vers à soie, sert aujourd'hui d'<b>insecticide naturel</b> contre des pucerons, des thrips, des termites…</p>
        <p>Pour découvrir les insectes eux-mêmes : <a href="livre.html?l=vivant/records-insectes">les records des insectes</a> et <a href="livre.html?l=vivant/cle-determination">qui es-tu, petite bête ?</a></p>
        ${vig('ver-a-soie', 'puceron', 'thrips', 'termite')}${RAPPEL}`,
      entree(app, livre) {
        app.vider(); app.titre('Des champignons d\'insectes'); app.scene.append(photo('beauveria', 'Des criquets recouverts de Beauveria bassiana, au laboratoire : ce champignon sert d\'insecticide naturel.'));
        placerHypothese(livre, {
          id: 'equilibre', question: 'Ce champignon va-t-il faire disparaître les fourmis charpentières ?',
          rappel: ['Le champignon a besoin des fourmis pour se reproduire.', 'Lui aussi a des ennemis : d\'autres champignons l\'attaquent.'],
          choix: [{ v: 'oui', t: 'Oui, peu à peu', icone: '📉' }, { v: 'non', t: 'Non : les deux continuent de vivre', icone: '⚖️' }],
          pourquoi: [
            { v: 'besoin', t: 'Sans fourmis, le champignon ne pourrait plus se reproduire', juste: true },
            { v: 'ennemis', t: 'D\'autres champignons l\'attaquent à son tour', juste: true, retour: 'Bien vu : ses propres ennemis limitent son effet sur les fourmis.' },
            { v: 'fort', t: 'Il est trop efficace pour que les fourmis résistent', retour: 'Il touche des fourmis… mais les colonies, très nombreuses, continuent de vivre.' },
          ],
          reponse: 'non',
          expliquer: () => 'C\'est un <b>équilibre</b> : le champignon et les fourmis vivent ensemble depuis des millions d\'années.',
        });
      },
    },
  ],
};
