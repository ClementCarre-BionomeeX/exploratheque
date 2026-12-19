// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Les ronds de sorcières » : le mycélium avance vers l'extérieur chaque année ; l'enfant mesure le rayon
// d'un rond sur un schéma à l'échelle et en estime l'âge (rayon ÷ vitesse de 5 à 40 cm par an) ; les records.
import { el, nombre, hasardGraine } from '../../../commun/outils.js';
import { preparer, photo, RAPPEL, bouton, svg, vig, vigRangee } from '../champignons/champignons.js';
import { ageRond } from '../champignons/modeles.js';
import { commentLire } from '../../../commun/lire-graphique.js';
import { placerHypothese, hypothese } from '../../../commun/hypothese.js';

const VITESSE_MIN = 5; // cm par an (source : Wikipédia fr, « Rond de sorcière »)
const VITESSE_MAX = 40;
const W = 600; const H = 400;

/** Un rond au hasard (reproductible) : rayon en mètres, et une échelle commode */
function rondAuHasard(graine) {
  const h = hasardGraine(graine * 7919 + 3);
  const rayon = Math.round((1.5 + h() * 23) * 10) / 10;
  const pxParM = (60 + h() * 100) / rayon; // le rond fait entre 60 et 160 px de rayon : il tient dans le dessin
  const barre = [0.5, 1, 2, 5, 10].find((b) => b * pxParM >= 70) || 10;
  return { rayon, pxParM, barre, cx: 300 + (h() - 0.5) * 80, cy: 200 + (h() - 0.5) * 40, graine };
}

/** Dessin (schéma vu de dessus) d'un rond : herbe, anneau vert foncé, champignons au bord */
function dessinRond(r, { annees = null, vitesseCm = 20 } = {}) {
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ch-toile glissable', role: 'img', 'aria-label': 'Schéma vu de dessus : un rond de sorcières dans une prairie' });
  s.append(svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#8cbf5a' }));
  const h = hasardGraine(r.graine || 1);
  for (let i = 0; i < 160; i++) { const x = h() * W; const y = h() * H; s.append(svg('line', { x1: x, y1: y, x2: x + 2, y2: y - 7, stroke: '#7aae4a', 'stroke-width': 2 })); }
  const rayonPx = annees === null ? r.rayon * r.pxParM : (annees * vitesseCm / 100) * r.pxParM;
  if (rayonPx > 2) {
    s.append(svg('circle', { cx: r.cx, cy: r.cy, r: Math.max(0, rayonPx - 6), fill: annees === null || annees > 3 ? '#b7b36a' : '#8cbf5a', opacity: 0.55 }));
    s.append(svg('circle', { cx: r.cx, cy: r.cy, r: rayonPx + 6, fill: 'none', stroke: '#2f6a22', 'stroke-width': 12, opacity: 0.85 }));
    const n = Math.max(6, Math.min(60, Math.round(rayonPx / 4)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI + h() * 0.08; const d = rayonPx + (h() - 0.5) * 6;
      const x = r.cx + Math.cos(a) * d; const y = r.cy + Math.sin(a) * d;
      s.append(svg('circle', { cx: x, cy: y, r: 4.5, fill: '#efe2c4', stroke: '#9b7a4a', 'stroke-width': 1 }));
    }
  }
  // barre d'échelle
  s.append(svg('rect', { x: 14, y: H - 44, width: r.barre * r.pxParM + 16, height: 34, rx: 6, fill: 'rgba(255,255,255,.85)' }),
    svg('line', { x1: 22, y1: H - 18, x2: 22 + r.barre * r.pxParM, y2: H - 18, stroke: '#2b2620', 'stroke-width': 4 }),
    svg('line', { x1: 22, y1: H - 24, x2: 22, y2: H - 12, stroke: '#2b2620', 'stroke-width': 3 }),
    svg('line', { x1: 22 + r.barre * r.pxParM, y1: H - 24, x2: 22 + r.barre * r.pxParM, y2: H - 12, stroke: '#2b2620', 'stroke-width': 3 }),
    svg('text', { x: 24, y: H - 26, 'font-size': 14, fill: '#2b2620' }, `${nombre(r.barre, 1)} m`));
  s.append(svg('text', { x: 10, y: 20, 'font-size': 13, fill: '#1f3d12' }, 'schéma à l\'échelle, vu de dessus'));
  return s;
}

export default {
  titre: 'Les ronds de sorcières',
  sousTitre: 'mesurer un cercle de champignons pour deviner son âge',
  async monter(zone, livre) {
    const app = await preparer(zone);
    const M = app.mesure = { numero: livre.lire('rond', 1), centre: null, bord: null, mesure: null, reussis: livre.lire('reussis', 0) };

    app.montrerCroissance = (annees = 10, { bloque = false } = {}) => {
      app.vider(); app.titre('Un rond qui grandit (schéma)');
      const r = { rayon: 0, pxParM: 15, barre: 5, cx: 300, cy: 195, graine: 5 };
      const zoneDessin = el('div', {});
      const curseur = el('input', { type: 'range', min: 0, max: 50, step: 1, value: annees, 'aria-label': 'Années' });
      const etiquette = el('b', {});
      const vitesseCm = 20; // au milieu de la fourchette 5 à 40 cm par an
      const maj = () => {
        const a = Number(curseur.value);
        zoneDessin.replaceChildren(dessinRond(r, { annees: a, vitesseCm }));
        etiquette.textContent = `${a} an${a > 1 ? 's' : ''} → rayon ${nombre(a * vitesseCm / 100, 1)} m`;
        livre.signaler('annees', a);
      };
      curseur.addEventListener('input', maj);
      app.scene.append(commentLire('ronds-echelle', 'ce dessin à l\'échelle', [
        'C\'est une prairie <b>vue d\'en haut</b>, comme depuis un drone. Les petits ronds clairs sont les champignons ; l\'anneau vert foncé, l\'herbe plus verte au bord du mycélium.',
        'En bas à gauche, la <b>barre d\'échelle</b> noire : sa longueur sur le dessin correspond à la longueur écrite au-dessus (par exemple 5 m dans la vraie prairie).',
        'Pour mesurer, compte combien de fois la barre tient dans le rayon (du centre jusqu\'à l\'anneau), puis multiplie par sa longueur.',
        'Le curseur « Années » fait vieillir le rond : il grandit chaque année de la même longueur (une vitesse choisie pour le jeu, écrite dessous).']),
        zoneDessin, el('div', { class: 'ch-glissiere' }, el('span', {}, '⏳ Années :'), curseur, etiquette),
        el('small', {}, `Dans ce schéma, le bord avance de ${vitesseCm} cm par an (une vitesse choisie au milieu de la fourchette ${VITESSE_MIN} à ${VITESSE_MAX} cm par an).`));
      app.regler = (a) => { curseur.value = a; curseur.disabled = false; maj(); };
      curseur.disabled = bloque; // avant l'hypothèse, le curseur (qui écrit le rayon) est bloqué
      maj();
    };

    // Hypothèse d'abord : l'enfant estime le rayon avec la barre d'échelle ; la règle (toucher centre et bord) vient après
    app.montrerMesure = ({ bloque = false, autre = null } = {}) => {
      app.vider(); app.titre(`Rond n° ${M.numero} : ${bloque ? 'estime' : 'mesure'} son rayon`);
      app.mesureBloquee = bloque;
      const r = rondAuHasard(M.numero);
      const zoneDessin = el('div', {});
      const dessiner = () => {
        const s = dessinRond(r);
        if (M.centre) s.append(svg('circle', { cx: M.centre.x, cy: M.centre.y, r: 6, fill: '#c0392b', stroke: '#fff', 'stroke-width': 2 }));
        if (M.centre && M.bord) {
          s.append(svg('line', { x1: M.centre.x, y1: M.centre.y, x2: M.bord.x, y2: M.bord.y, stroke: '#c0392b', 'stroke-width': 4, 'stroke-dasharray': '10 5' }),
            svg('circle', { cx: M.bord.x, cy: M.bord.y, r: 6, fill: '#2f6db5', stroke: '#fff', 'stroke-width': 2 }));
        }
        s.addEventListener('pointerdown', (e) => {
          if (app.mesureBloquee) return;
          const b = s.getBoundingClientRect();
          const p = { x: (e.clientX - b.left) * (W / b.width), y: (e.clientY - b.top) * (H / b.height) };
          if (!M.centre || M.bord) { M.centre = p; M.bord = null; M.mesure = null; }
          else { M.bord = p; M.mesure = Math.hypot(p.x - M.centre.x, p.y - M.centre.y) / r.pxParM; }
          dessiner(); resultat();
        });
        zoneDessin.replaceChildren(s);
      };
      const resultat = () => {
        if (app.mesureBloquee) { app.info('🔒 D\'abord ton estimation, à l\'œil, avec la barre d\'échelle (page de gauche). Ensuite, tu pourras mesurer.'); return; }
        if (!M.centre) { app.info('① Touche le <b>centre</b> du rond.'); return; }
        if (!M.bord) { app.info('② Maintenant, touche le <b>bord</b> (l\'anneau de champignons).'); return; }
        const ecart = Math.abs(M.mesure - r.rayon) / r.rayon;
        const bon = ecart <= 0.12;
        app.info(`<span class="pastille">ta mesure : ${nombre(M.mesure, 1)} m</span> <span class="pastille ${bon ? 'bon' : ''}">${bon ? '✔ comme la vraie mesure' : `la vraie mesure : ${nombre(r.rayon, 1)} m — vise le centre puis le milieu de l'anneau`}</span>`);
        livre.signaler('mesure', { mesure: M.mesure, vrai: r.rayon, bon });
      };
      app.scene.append(zoneDessin);
      if (autre) app.outils.append(bouton('🔄 Un autre rond', autre));
      app.rondCourant = r;
      app.debloquerMesure = () => { app.mesureBloquee = false; resultat(); };
      app.montrerAide = () => { app.mesureBloquee = false; M.centre = { x: r.cx, y: r.cy }; M.bord = { x: r.cx + r.rayon * r.pxParM, y: r.cy }; M.mesure = r.rayon; dessiner(); resultat(); };
      dessiner(); resultat();
    };

    app.montrerAge = () => {
      app.vider(); app.titre(`Rond n° ${M.numero} : quel âge a-t-il ?`);
      const r = rondAuHasard(M.numero);
      const rayonCm = r.rayon * 100;
      const jeune = ageRond(rayonCm, VITESSE_MAX); const vieux = ageRond(rayonCm, VITESSE_MIN);
      const juste = `entre ${nombre(jeune)} et ${nombre(vieux)} ans`;
      const choix = [juste, `entre ${nombre(jeune * 10)} et ${nombre(vieux * 10)} ans`, `entre ${nombre(Math.max(0.1, jeune / 10), 1)} et ${nombre(vieux / 10, 1)} ans`];
      const ordre = [0, 1, 2].sort((a, b) => ((a * 7 + M.numero) % 3) - ((b * 7 + M.numero) % 3));
      app.scene.append(dessinRond(r), el('div', { class: 'ch-carte', html: `Son rayon mesure <b>${nombre(r.rayon, 1)} m</b>, soit <b>${nombre(rayonCm)} cm</b>. Le bord avance de <b>${VITESSE_MIN} à ${VITESSE_MAX} cm par an</b>.` }));
      // Une seule fourchette par rond (hypothèse compacte), puis le calcul expliqué ; « Un autre rond » = une autre manche
      const h = hypothese({
        livre, id: 'age-rond', compact: true, memoire: false,
        question: 'Quelle fourchette d\'âge ?',
        choix: ordre.map((k) => ({ v: k, t: choix[k] })),
        reponse: 0,
        comparer: (pari) => `${pari === 0 ? `Oui : <b>${juste}</b>.` : `Ton hypothèse : <b>${choix[pari]}</b>. Le calcul donne <b>${juste}</b> : ${pari === 1 ? 'dix fois moins' : 'dix fois plus'} que ce que tu pensais (un zéro de ${pari === 1 ? 'trop' : 'moins'}).`}
          ${nombre(rayonCm)} ÷ ${VITESSE_MAX} ≈ ${nombre(jeune)} ans s'il a poussé vite, et ${nombre(rayonCm)} ÷ ${VITESSE_MIN} ≈ ${nombre(vieux)} ans s'il a poussé lentement.`,
        apres: (b) => {
          if (b.proche) { M.reussis++; livre.garder('reussis', M.reussis); }
          app.info(`<span class="pastille bon">${M.reussis} âge(s) trouvé(s) du premier coup</span>`);
          livre.signaler('age', { reussis: M.reussis });
          if (M.reussis >= 3) livre.reussir('ages');
        },
      });
      app.scene.append(h.el);
      app.hAge = h;
      app.outils.append(bouton('🔄 Un autre rond', () => { M.numero++; livre.garder('rond', M.numero); app.montrerAge(); }));
    };

    app.montrerRecords = ({ cache = false } = {}) => {
      app.vider(); app.titre('Le rond de Belfort');
      const rayonCm = 30000;
      app.scene.append(cache ? el('div', { class: 'ch-carte', html: 'Rayon : environ <b>300 m</b>. 🔒 Le calcul de son âge apparaît quand ton hypothèse est verrouillée.' }) : el('div', { class: 'ch-carte', html: `Rayon : environ <b>300 m</b> = ${nombre(rayonCm)} cm.<br>
        S'il a poussé vite (${VITESSE_MAX} cm par an) : ${nombre(rayonCm)} ÷ ${VITESSE_MAX} = <b>${nombre(ageRond(rayonCm, VITESSE_MAX))} ans</b>.<br>
        S'il a poussé lentement (${VITESSE_MIN} cm par an) : ${nombre(rayonCm)} ÷ ${VITESSE_MIN} = <b>${nombre(ageRond(rayonCm, VITESSE_MIN))} ans</b>.<br>
        Les spécialistes disent « <b>plus de 700 ans</b> » : c'est bien ce que donne notre calcul, même avec la vitesse la plus rapide !` }),
      el('div', { class: 'ch-photos' }, photo('rond-sorciere', 'Un rond de sorcières sur une pelouse.'), photo('marasme', 'Le marasme des Oréades, le champignon des ronds le plus connu. Il ressemble à des espèces toxiques.')));
    };
    return app;
  },
  pages: [
    {
      chapitre: 'Le rond', titre: 'Un cercle de champignons',
      texte: `<p>Parfois, dans une prairie ou une pelouse, des champignons poussent en formant un <b>cercle</b> presque parfait. Autrefois, on croyait que des sorcières (ou des fées) y avaient dansé la nuit : on les appelle encore des <b>ronds de sorcières</b>.</p>
        <p>L'explication est plus belle encore : une spore a germé au centre, et son <a href="livre.html?l=vivant/mycelium">mycélium</a> a poussé <b>dans toutes les directions à la même vitesse</b>. Un front qui avance partout à la même vitesse… dessine un cercle !</p>
        <p>Environ <b>60 espèces</b> de champignons peuvent pousser en rond. Le plus connu est le <b>marasme des Oréades</b>.</p>
        ${RAPPEL}`,
      entree(app) { app.vider(); app.titre('Un rond de sorcières'); app.scene.append(photo('rond-sorciere', 'Un rond de sorcières sur une pelouse.')); },
    },
    {
      chapitre: 'Le rond', titre: 'Pourquoi un anneau, et pas un disque ?',
      texte: `${vig('catathelasma')}<p>Le mycélium mange ce qu'il trouve dans le sol. Il avance vers l'extérieur ; quand le <b>centre</b> est épuisé, il y meurt. Il ne reste qu'un <b>anneau</b> vivant, qui s'agrandit chaque année.</p>
        <ul><li>Au bord vivant, l'herbe est souvent <b>plus verte</b> : le mycélium y libère des éléments nutritifs.</li>
        <li>À l'intérieur, l'herbe peut <b>sécher</b>.</li></ul>
        <p>Le rayon grandit en moyenne de <b>5 à 40 cm par an</b>. Le record : <i>Catathelasma imperiale</i>, dont le rayon grandit d'<b>1 mètre</b> par an !</p>
        <div data-hypothese="trente"></div>
        <div data-quand="hypothese-trente" class="cache"><button class="montre" data-action="trente">Montre-moi encore le rond après 30 ans</button></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.montrerCroissance(10, { bloque: true });
        app.hTrente = placerHypothese(livre, {
          id: 'trente', question: 'Dans le schéma, le bord avance de 20 cm par an. Après 30 ans, quel sera le rayon du rond ?',
          rappel: ['Le bord avance chaque année de la même longueur : 20 cm par an dans le schéma.', '100 cm = 1 m.'],
          nombre: { min: 0, max: 20, pas: 0.5, depart: 2, unite: 'mètres', format: (v) => nombre(v, 1) }, tolerance: 0.5,
          pourquoi: [
            { v: 'multiplier', t: '30 ans × 20 cm par an', juste: true },
            { v: 'ajouter', t: '30 + 20 centimètres', retour: 'Le bord avance de 20 cm <b>chaque</b> année : on ajoute 20 cm trente fois, c\'est une multiplication.' },
          ],
          reponse: 6,
          expliquer: () => '30 × 20 cm = 600 cm = <b>6 m</b>. Bouge le curseur pour voir d\'autres années.',
          reveler: () => app.regler(30),
        });
      },
      actions: { trente(app) { app.regler(30); } },
    },
    {
      chapitre: 'Mesurer', titre: 'À toi de mesurer',
      texte: `<p>Voici un rond dessiné <b>à l'échelle</b>, vu d'en haut (comme depuis un drone). La barre noire en bas à gauche donne l'échelle.</p>
        <p>D'abord, <b>estime</b> le <span class="mot" data-def="La distance entre le centre d'un cercle et son bord.">rayon</span> à l'œil : combien de fois la barre tient-elle entre le centre et l'anneau ?</p>
        <div data-hypothese="rayon"></div>
        <div data-quand="hypothese-rayon" class="cache"><p>Maintenant, mesure pour de bon :</p>
        <ol><li>Touche le <b>centre</b> du rond.</li><li>Touche le <b>bord</b> (l'anneau de champignons).</li></ol>
        <p>L'appli mesure la ligne que tu as tracée avec l'échelle.</p>
        <button class="montre" data-action="aide">Montre-moi une mesure</button></div>
        ${RAPPEL}`,
      entree(app, livre) {
        const M = app.mesure;
        const autre = () => app.hRayon.recommencer();
        const tol = () => { app.hRayon.options.tolerance = Math.max(0.5, Math.round(app.rondCourant.rayon * 0.15 * 2) / 2); };
        const dessiner = (bloque) => app.montrerMesure({ bloque, autre: bloque ? null : autre });
        dessiner(true);
        app.hRayon = placerHypothese(livre, {
          id: 'rayon', memoire: false, rejouer: '🔄 Un autre rond',
          question: 'À l\'œil, avec la barre d\'échelle : combien mesure le rayon de ce rond ?',
          rappel: ['La barre noire en bas à gauche donne l\'échelle : sa longueur écrite (par exemple 5 m) correspond à sa longueur sur le dessin.', 'Le rayon va du centre jusqu\'à l\'anneau de champignons.'],
          nombre: { min: 0, max: 30, pas: 0.5, depart: 5, unite: 'mètres', format: (v) => nombre(v, 1) },
          tolerance: 1,
          pourquoi: [
            { v: 'barre', t: 'J\'ai compté combien de fois la barre tient dans le rayon', juste: true },
            { v: 'oeil', t: 'Il a l\'air grand (ou petit) sur l\'écran', retour: 'Sur un dessin, la taille ne dit rien sans l\'échelle : un même rond peut être dessiné petit ou grand. C\'est la barre qui compte.' },
          ],
          reponse: () => app.rondCourant.rayon,
          comparer: (pari, vrai, { defaut }) => `${defaut} La barre fait ${nombre(app.rondCourant.barre, 1)} m : elle tient environ ${nombre(vrai / app.rondCourant.barre, 1)} fois dans le rayon.`,
          reveler: () => { dessiner(false); app.montrerAide(); },
          recommencer: () => { M.numero++; livre.garder('rond', M.numero); M.centre = M.bord = M.mesure = null; dessiner(true); tol(); livre.signaler('nouveau'); },
        });
        tol();
      },
      actions: { aide(app) { if (app.hRayon && app.hRayon.etat !== 'question') app.montrerAide(); } },
    },
    {
      chapitre: 'Mesurer', titre: 'Deviner l\'âge',
      texte: `<p>Mesurer cette croissance permet d'<b>estimer l'âge</b> du mycélium. Si le bord avance chaque année d'une même longueur :</p>
        <div class="encadre retiens">âge (en années) = rayon (en cm) ÷ vitesse (en cm par an)</div>
        <p>Comme la vitesse est entre <b>5 et 40 cm par an</b>, on obtient une <b>fourchette</b> : un âge minimum (s'il a poussé vite) et un âge maximum (s'il a poussé lentement).</p>
        <p>Pour chaque rond, fais le calcul et choisis ta fourchette : <b>une seule réponse</b> par rond. Essaie de trouver <b>3 ronds</b> du premier coup.</p>
        <div data-quand="age" class="cache"><p>Les ronds d'une dizaine d'années sont les plus courants, mais ceux de plus d'un siècle ne sont pas rares.</p></div>
        ${RAPPEL}`,
      entree(app) { app.montrerAge(); },
    },
    {
      chapitre: 'Records', titre: 'Des ronds géants et très vieux',
      texte: `${vig('lapin')}<p>Près de <b>Belfort</b>, en France, on a repéré un rond d'environ <b>600 mètres</b> de diamètre (donc environ <b>300 mètres</b> de rayon) !</p>
        <div data-hypothese="belfort"></div>
        <div data-quand="hypothese-belfort" class="cache"><p>Les spécialistes disent qu'il aurait <b>plus de 700 ans</b>.</p></div>
        <p>Dans les immenses prairies d'Amérique du Nord, certains dépassent <b>1 kilomètre</b> de diamètre.</p>
        <p>Petit secret des lapins : vers <b>6 mètres</b> de diamètre, un second rond peut naître à l'intérieur du premier, car les crottes de lapins ont de nouveau enrichi le centre.</p>
        <div data-quand="hypothese-belfort" class="cache"><button class="montre" data-action="belfort">Montre-moi le calcul pour Belfort</button></div>
        ${RAPPEL}`,
      entree(app, livre) {
        app.montrerRecords({ cache: true });
        app.hBelfort = placerHypothese(livre, {
          id: 'belfort', question: 'Rayon : 300 m. Même s\'il a poussé vite (40 cm par an), il a au moins combien d\'années ?',
          rappel: ['âge = rayon (en cm) ÷ vitesse (en cm par an)', '300 m = 30 000 cm.'],
          nombre: { min: 1, max: 1e5, echelle: 'log', depart: 100, unite: 'ans', reperes: [{ v: 10, t: '10 ans' }, { v: 100, t: '100 ans' }, { v: 1000, t: '1 000 ans' }] },
          tolerance: 1.5, reponse: ageRond(30000, VITESSE_MAX),
          pourquoi: [
            { v: 'formule', t: '30 000 cm ÷ 40 cm par an', juste: true },
            { v: 'metres', t: '300 ÷ 40, sans changer les mètres en cm', retour: 'Attention aux unités : la vitesse est en <b>cm</b> par an, donc le rayon doit être en cm aussi (300 m = 30 000 cm). Sinon on trouve 100 fois moins.' },
          ],
          expliquer: () => `30 000 ÷ 40 = <b>${nombre(ageRond(30000, VITESSE_MAX))} ans</b> au moins, et jusqu'à 30 000 ÷ 5 = ${nombre(ageRond(30000, VITESSE_MIN))} ans s'il a poussé lentement.`,
          reveler: () => app.montrerRecords(),
        });
      },
      actions: { belfort(app) { app.montrerRecords(); } },
    },
  ],
};
