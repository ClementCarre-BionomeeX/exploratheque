// SPDX-License-Identifier: LGPL-3.0-or-later
// La vie sans soleil : les sources hydrothermales. Un thermomètre à promener près d'un fumeur noir,
// la « marmite sous pression » (pourquoi l'eau à 400 °C ne bout pas), et qui nourrit qui sans lumière.
import { el } from '../../../commun/outils.js';
import { F, ebullition, pressionBar, PRESSION_CRITIQUE_BAR, TEMPERATURE_CRITIQUE, nb } from '../abysses/abysses-calculs.js';
import { carteEspece, choix, photoLivre, photoEspece, sources, vig, voiler } from '../abysses/abysses-ui.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { commentLire } from '../../../commun/lire-graphique.js';

const ELEMENT = (z, nom) => `<a href="livre.html?l=atomes/element&z=${z}&cle=atomes/element-${z}">${nom}</a>`;
export const DISTANCE_MAX = 5; // m, largeur du schéma
/** Schéma : 400 °C à la bouche de la cheminée, puis on retombe vers 2-4 °C en quelques mètres (seuls ces deux bouts sont sourcés) */
export function temperatureSchema(d) {
  const chaud = F('fumeur_400'), froid = (F('fumeur_froid_min') + F('fumeur_froid_max')) / 2;
  return froid + (chaud - froid) * Math.exp(-d / 0.45);
}
/** Les habitants et les températures où ils vivent (sources : fiches des espèces / faits) */
export const HABITANTS = [
  { id: 'ver-de-pompei', nom: 'Ver de Pompéi', min: F('pompei_ideal_min'), max: F('pompei_ideal_max'), mortel: F('pompei_mortel') },
  { id: 'ver-geant-des-sources', nom: 'Ver géant', min: F('riftia_temp_min'), max: F('riftia_temp_max') },
  { id: 'escargot-a-pied-ecailleux', nom: 'Escargot à pied écailleux', min: F('escargot_temp_min'), max: F('escargot_temp_max') },
];
export const vitIci = (h, t) => t >= h.min && t <= h.max;
/** Distance à la fumée (m, au centième) où le schéma donne la température t */
export function distancePour(t) { let d = 0; while (d < DISTANCE_MAX && temperatureSchema(d) > t) d += 0.01; return Math.round(d * 100) / 100; }

function monter(zone, livre) {
  const etat = { onglet: 'thermo', d: 1.5, z: 2500 };
  const corps = el('div', {});
  const cOnglet = choix([{ v: 'thermo', texte: '🌡 Le thermomètre' }, { v: 'marmite', texte: '🍲 La marmite sous pression' }, { v: 'chaine', texte: '🦠 Qui nourrit qui ?' }], etat.onglet, (v) => app.onglet(v));
  zone.append(el('div', { class: 'titre-appli' }, 'Une source chaude au fond de la mer'), cOnglet, corps);
  const app = { etat };

  // ---------- Le thermomètre ----------
  function thermo() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 340'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Schéma d\'un fumeur noir et d\'un thermomètre');
    const xDe = (d) => 140 + Math.sqrt(d / DISTANCE_MAX) * 440; // racine : on voit mieux le premier mètre
    svg.innerHTML = `
      <defs><linearGradient id="fumee" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#222"/><stop offset="1" stop-color="#555" stop-opacity="0"/></linearGradient>
      <linearGradient id="chaleur" x1="0" x2="1"><stop offset="0" stop-color="#ff5a1a" stop-opacity=".55"/><stop offset=".25" stop-color="#ffb000" stop-opacity=".25"/><stop offset="1" stop-color="#1a4a8a" stop-opacity="0"/></linearGradient></defs>
      <rect x="0" y="0" width="600" height="340" fill="#04101e"/>
      <rect x="100" y="40" width="500" height="250" fill="url(#chaleur)"/>
      <path d="M60 300 L90 120 L130 120 L160 300 Z" fill="#3b2e26" stroke="#6b5040"/>
      <path d="M95 125 C 70 60, 140 40, 110 0 L 150 0 C 170 50, 120 70, 125 125 Z" fill="url(#fumee)"/>
      <rect x="0" y="300" width="600" height="40" fill="#2a1f18"/>
      <text x="8" y="330" fill="#fff8" font-size="13">schéma (pas à l'échelle)</text>
      ${[0, 0.25, 0.5, 1, 2, 3, 4, 5].map((d) => `<line x1="${xDe(d)}" y1="300" x2="${xDe(d)}" y2="308" stroke="#fff"/><text x="${xDe(d)}" y="322" fill="#fff" font-size="11" text-anchor="middle">${String(d).replace('.', ',')} m</text>`).join('')}
      <text x="590" y="336" fill="#fffc" font-size="11" text-anchor="end">distance à la fumée (mètres) →</text>`;
    // les habitants, placés là où la température du schéma leur convient
    HABITANTS.forEach((h, i) => {
      let d = 0; while (d < DISTANCE_MAX && temperatureSchema(d) > (h.min + h.max) / 2) d += 0.01;
      const g = document.createElementNS(NS, 'g');
      const yt = 205 + i * 22;
      g.innerHTML = `<line x1="${xDe(d)}" y1="${yt + 4}" x2="${xDe(d)}" y2="262" stroke="#7fe7ff66"/><circle cx="${xDe(d)}" cy="270" r="9" fill="#7fe7ff" opacity=".85"/><text x="${xDe(d) + 4}" y="${yt}" fill="#bff6ff" font-size="12">${h.nom}</text>`;
      svg.append(g);
    });
    const sonde = document.createElementNS(NS, 'g');
    svg.append(sonde);
    const lecture = el('div', { class: 'aby-thermo' });
    const qui = el('div', { class: 'aby-qui' });
    const cur = el('input', { type: 'range', min: 0, max: DISTANCE_MAX, step: 0.05, value: etat.d, oninput: () => poser(Number(cur.value)) });
    function poser(d) {
      etat.d = Math.max(0, Math.min(DISTANCE_MAX, d)); cur.value = etat.d;
      const t = temperatureSchema(etat.d), x = xDe(etat.d);
      sonde.innerHTML = `<line x1="${x}" y1="60" x2="${x}" y2="290" stroke="#ffe066" stroke-width="3"/><circle cx="${x}" cy="290" r="8" fill="#ff4a2a"/><rect x="${x - 34}" y="36" width="68" height="24" rx="6" fill="#ffe066"/><text x="${x}" y="53" text-anchor="middle" font-size="15" font-weight="700">${nb(t)} °C</text>`;
      lecture.textContent = `🌡 ${nb(t)} °C à ${nb(etat.d, 1)} m de la fumée`;
      qui.replaceChildren(...HABITANTS.map((h) => el('span', { class: vitIci(h, t) ? 'oui' : 'non' }, h.nom)));
      livre.signaler('temperature', { t, d: etat.d, ici: HABITANTS.filter((h) => vitIci(h, t)).map((h) => h.id) });
    }
    svg.addEventListener('pointerdown', (e) => {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 600;
      poser(Math.pow(Math.max(0, x - 140) / 440, 2) * DISTANCE_MAX);
    });
    app.poser = poser;
    corps.replaceChildren(commentLire('sources-thermo', 'le schéma du thermomètre', [
      'À gauche, la cheminée (le fumeur noir) crache de l\'eau très chaude. Vers la droite, on <b>s\'éloigne</b> de la fumée.',
      'Les graduations en bas donnent la <b>distance à la fumée, en mètres</b>. Attention : elles ne sont pas régulières ! Le premier mètre est étiré pour mieux voir, car c\'est là que la température change le plus vite.',
      'Le <b>trait jaune</b> est le thermomètre : l\'étiquette jaune dit la température à cet endroit, en degrés (°C). Touche le dessin ou glisse le curseur pour le déplacer.',
      'Les ronds bleus montrent où chaque animal trouverait sa température préférée sur ce schéma.',
      'Seuls les deux bouts sont mesurés (l\'eau qui sort, l\'eau froide autour) : la forme de la courbe entre les deux est dessinée « à peu près ».']),
      el('div', { class: 'aby-source' }, svg),
      el('label', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Distance à la fumée (touche le dessin ou glisse)'), cur),
      lecture, el('div', { class: 'etiquette' }, 'Qui peut vivre à cette température ?'), qui,
      el('p', { class: 'aby-note' }, `Schéma : on sait seulement que l'eau sort à ${F('fumeur_400')} °C et retombe à ${F('fumeur_froid_min')}-${F('fumeur_froid_max')} °C en quelques mètres. Entre les deux, la courbe est dessinée « à peu près ».`),
      sources('fumeur_400', 'fumeur_froid_min', 'pompei_ideal_min', 'pompei_mortel', 'riftia_temp_min', 'escargot_temp_min'));
    poser(etat.d);
  }

  // ---------- La marmite ----------
  function marmite() {
    const cur = el('input', { type: 'range', min: 0, max: 4000, step: 50, value: etat.z, oninput: () => poser(Number(cur.value)) });
    const sortie = el('div', {});
    function poser(z) {
      etat.z = z; cur.value = z;
      const p = pressionBar(z), t = ebullition(p);
      sortie.replaceChildren(
        el('p', {}, `À ${nb(z)} m, la pression est d'environ `, el('b', {}, `${nb(p)} bars`), ` (${nb(p / pressionBar(0))} fois celle de l'air).`),
        t !== null
          ? el('p', { class: 'aby-thermo' }, `L'eau pure y bout à ${nb(t)} °C.`)
          : el('p', { class: 'aby-thermo' }, 'L\'eau pure ne peut plus bouillir du tout !'),
        el('p', {}, t !== null
          ? (F('fumeur_400') > t ? `De l'eau à ${F('fumeur_400')} °C : plus chaude que ${nb(t)} °C… elle ferait des bulles de vapeur.` : `De l'eau à ${F('fumeur_400')} °C reste liquide.`)
          : `Au-delà de ${nb(PRESSION_CRITIQUE_BAR)} bars et ${nb(TEMPERATURE_CRITIQUE)} °C (le « point critique »), il n'y a plus de différence entre liquide et vapeur : l'eau très chaude devient un « fluide supercritique », ni liquide ni gaz.`));
      livre.signaler('marmite', { z, t });
    }
    app.poserZ = poser;
    corps.replaceChildren(
      el('label', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Profondeur de la source'), cur), sortie,
      el('p', { class: 'aby-note' }, `Températures d'ébullition : table de vapeur de l'eau pure (Dean et Lange). L'eau de mer, salée, a son point critique un peu plus haut : ${F('critique_mer_t')} °C et ${String(F('critique_mer_p')).replace('.', ',')} bars, atteints vers ${nb(F('critique_mer_profondeur'))} m.`),
      sources('eau_bout_1atm', 'critique_eau_t', 'critique_mer_t', 'pression_10m'));
    poser(etat.z);
  }

  // ---------- Qui nourrit qui ----------
  function chaine() {
    corps.replaceChildren(
      el('div', { class: 'aby-equation' }, '☀️ Photosynthèse (en haut) : lumière + gaz carbonique + eau → sucre + oxygène'),
      el('div', { class: 'aby-equation' }, '🌋 Chimiosynthèse (au fond) : sulfure d\'hydrogène + oxygène + gaz carbonique → sucre + eau + soufre'),
      el('div', { class: 'aby-chaine' }, el('b', {}, 'la cheminée crache du sulfure d\'hydrogène'), '→', el('b', {}, 'des bactéries en tirent de l\'énergie'), '→', el('b', {}, 'les animaux mangent ou hébergent les bactéries')),
      carteEspece('ver-geant-des-sources', { faits: 2 }), carteEspece('ver-de-pompei', { faits: 2 }),
      carteEspece('escargot-a-pied-ecailleux', { faits: 2 }), carteEspece('crabe-yeti', { faits: 1 }),
      sources('chimiosynthese', 'chimiosynthese_soufre', 'sources_1977'));
  }

  app.voiler = (oui = true) => voiler(corps, oui);
  app.onglet = (v) => { etat.onglet = v; cOnglet.poser(v); ({ thermo, marmite, chaine })[v](); livre.signaler('onglet', v); };
  app.onglet('thermo');
  return app;
}

const livreSources = {
  titre: 'La vie sans soleil',
  sousTitre: 'les sources chaudes du fond des mers',
  monter,
  actions: {
    onglet(app, livre, d) { app.onglet(d.o); },
    sonde(app, livre, d) { app.onglet('thermo'); app.poser(Number(d.d)); },
    profondeur(app, livre, d) { app.onglet('marmite'); app.poserZ(Number(d.z)); },
  },
  pages: [
    {
      chapitre: 'Découvrir', titre: '1977 : une oasis dans le noir',
      texte: () => `<p>En ${F('sources_1977')}, le petit sous-marin <b>Alvin</b> explore le fond du Pacifique, près des îles Galápagos. Les scientifiques y trouvent des <b>sources d'eau chaude</b>… et, autour, une foule d'animaux inconnus !</p>
        <p>Une surprise énorme : on croyait que toute la vie dépendait du Soleil. Là, dans le noir complet, il y a des vers géants, des crabes, des escargots, des moules…</p>
        <p class="aby-note">Mot savant : une <i>source hydrothermale</i> (« eau » + « chaleur »).</p>`,
      entree(app, livre) { app.onglet('thermo'); livre.zoneTexte.append(photoLivre('fumeur-noir', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'Découvrir', titre: 'Les fumeurs noirs',
      texte: () => `<p>De l'eau de mer s'enfonce dans les fissures du fond, près des volcans sous-marins, se réchauffe au contact du <span class="mot" data-def="La roche fondue, très chaude, sous la croûte de la Terre.">magma</span>, puis jaillit par des cheminées. Elle est chargée de minéraux qui forment une « fumée » noire : on appelle ces cheminées des <b>fumeurs noirs</b>.</p>
        <ul><li>L'eau peut y sortir à <b>${F('fumeur_400')} °C</b> (on a même mesuré ${F('fumeur_464')} °C pendant un court moment).</li>
        <li>On les trouve surtout entre ${nb(F('fumeurs_profondeur_min'))} et ${nb(F('fumeurs_profondeur_max'))} m de profondeur.</li>
        <li>Les cheminées grandissent vite : on a mesuré ${F('cheminee_croissance')} cm par jour ! Une cheminée, « Godzilla », a atteint ${F('godzilla')} m avant de s'écrouler.</li></ul>`,
    },
    {
      chapitre: 'La chaleur', titre: 'Promène le thermomètre',
      texte: () => `<p>Juste à côté de la fumée, ${F('fumeur_400')} °C. Mais l'eau du fond est glacée : à quelques mètres, on retombe à ${F('fumeur_froid_min')}-${F('fumeur_froid_max')} °C. Entre les deux, chaque animal choisit sa place.</p>
        <button class="montre" data-action="sonde" data-d="0.6">Montre-moi tout près de la fumée</button>
        <ul><li>Le <b>ver de Pompéi</b> préfère ${F('pompei_ideal_min')} à ${F('pompei_ideal_max')} °C ; au-dessus de ${F('pompei_mortel')} °C pendant plus de 2 heures, il meurt.</li>
        <li>Le <b>ver géant</b> vit dans une eau de ${F('riftia_temp_min')} à ${F('riftia_temp_max')} °C.</li>
        <li>L'<b>escargot à pied écailleux</b> : de ${F('escargot_temp_min')} à ${F('escargot_temp_max')} °C.</li></ul>
        <div class="encadre defi">Où le ver de Pompéi est-il bien, mais pas le ver géant ? Réfléchis avec les températures, puis vérifie avec le thermomètre.</div>
        <div data-hypothese="pompei"></div>
        <div data-quand="hypothese-pompei" class="cache"><p>Entre ${F('riftia_temp_max')} et ${F('pompei_ideal_max')} °C, seul le ver de Pompéi est à son aise : un peu plus près de la fumée que le ver géant. Promène le thermomètre pour voir qui vit où.</p></div>${vig('ver-de-pompei', 'ver-geant-des-sources', 'escargot-a-pied-ecailleux')}`,
      entree(app, livre) {
        app.onglet('thermo');
        app.voiler();
        const degres = (a, b) => `Entre ${a} et ${b} °C`;
        placerHypothese(livre, {
          id: 'pompei', question: 'À quelle température le ver de Pompéi est-il bien, mais <b>pas</b> le ver géant ?',
          rappel: [`Ver de Pompéi : il préfère ${F('pompei_ideal_min')} à ${F('pompei_ideal_max')} °C.`, `Ver géant : de ${F('riftia_temp_min')} à ${F('riftia_temp_max')} °C.`],
          choix: [
            { v: 'froid', t: degres(F('escargot_temp_min'), F('escargot_temp_max')), icone: '🥶' },
            { v: 'commun', t: degres(F('pompei_ideal_min'), F('riftia_temp_max')), icone: '🌡️' },
            { v: 'pompei', t: degres(F('riftia_temp_max'), F('pompei_ideal_max')), icone: '♨️' },
            { v: 'brulant', t: `Plus de ${F('pompei_mortel')} °C`, icone: '🔥' },
          ],
          pourquoi: [
            { v: 'chevauche', t: 'Il faut être dans les températures du ver de Pompéi, et au-dessus de celles du ver géant', juste: true },
            { v: 'chaud', t: 'Le ver de Pompéi aime le chaud : plus c\'est chaud, mieux c\'est', retour: `Il aime le chaud, mais pas trop : au-dessus de ${F('pompei_mortel')} °C pendant plus de 2 heures, il ne survit pas.` },
          ],
          reponse: 'pompei', motResultat: 'Ce que dit le thermomètre',
          comparer: (pari, vrai, { defaut }) => `${defaut} ${{
            froid: `Entre ${F('escargot_temp_min')} et ${F('escargot_temp_max')} °C, c'est le ver géant et l'escargot qui sont bien ; le ver de Pompéi veut au moins ${F('pompei_ideal_min')} °C.`,
            commun: `Entre ${F('pompei_ideal_min')} et ${F('riftia_temp_max')} °C, les <b>deux</b> vers sont bien : c'est là qu'ils se rencontrent.`,
            pompei: `Au-dessus de ${F('riftia_temp_max')} °C, c'est trop chaud pour le ver géant, et encore parfait pour le ver de Pompéi.`,
            brulant: `Au-dessus de ${F('pompei_mortel')} °C, même le ver de Pompéi ne tient pas longtemps.`,
          }[pari]}`,
          reveler: () => { app.voiler(false); app.onglet('thermo'); app.poser(distancePour((F('riftia_temp_max') + F('pompei_ideal_max')) / 2)); },
        });
      },
    },
    {
      chapitre: 'La chaleur', titre: 'Pourquoi l\'eau à 400 °C ne bout pas',
      texte: () => `<p>Dans une casserole, l'eau bout à ${F('eau_bout_1atm')} °C. Mais si on <b>appuie</b> plus fort sur l'eau, il lui faut plus de chaleur pour faire des bulles : c'est le principe de l'autocuiseur.</p>
        <p>Au fond, l'eau appuie très fort (une atmosphère de plus tous les ${F('pression_10m')} m). Descends la source et regarde :</p>
        <div data-hypothese="ebullition"></div>
        <div data-quand="hypothese-ebullition" class="cache"><button class="montre" data-action="profondeur" data-z="1000">Montre-moi à 1 000 m</button>
        <button class="montre" data-action="profondeur" data-z="2500">Montre-moi à 2 500 m</button><p>À ${nb(1000)} m, l'eau pure bout seulement vers ${nb(ebullition(pressionBar(1000)))} °C. Plus bas que ${nb(Math.round((PRESSION_CRITIQUE_BAR / 1.01325 - 1) * F('pression_10m') / 100) * 100)} m environ, elle ne <b>peut plus bouillir</b> : la pression dépasse le « point critique » (${nb(TEMPERATURE_CRITIQUE)} °C, ${nb(PRESSION_CRITIQUE_BAR)} bars). L'eau à ${F('fumeur_400')} °C des fumeurs noirs ne fait donc pas de bulles !</p></div>
        <p>Pour voir ce que deviennent les corps purs quand on les chauffe, essaie le thermomètre des fiches des éléments, par exemple ${ELEMENT(8, 'l\'oxygène')} ou ${ELEMENT(1, 'l\'hydrogène')}, les deux atomes de l'eau.</p>`,
      entree(app, livre) {
        app.onglet('marmite');
        app.voiler();
        const Z = 1000;
        placerHypothese(livre, {
          id: 'ebullition', question: `À ${nb(Z)} m de profondeur, à quelle température l'eau pure se met-elle à bouillir ?`,
          rappel: [`Sous l'air, au niveau de la mer, l'eau bout à ${F('eau_bout_1atm')} °C.`, `Dans un autocuiseur, qui appuie 2 fois plus fort, elle bout vers ${nb(ebullition(2 * pressionBar(0)))} °C.`, `À ${nb(Z)} m, l'eau appuie environ ${nb(pressionBar(Z) / pressionBar(0))} fois plus fort que l'air.`],
          nombre: { min: 50, max: 500, pas: 10, depart: 100, unite: '°C', reperes: [{ v: 100, t: '100 °C' }, { v: 200, t: '200 °C' }, { v: 400, t: '400 °C' }] },
          tolerance: 50,
          pourquoi: [
            { v: 'appuie', t: 'Plus on appuie, plus il faut chauffer pour faire des bulles', juste: true },
            { v: 'cent', t: 'L\'eau bout toujours à 100 °C', retour: `C'est vrai dans la cuisine, sous l'air. Plus on appuie sur l'eau, plus elle bout chaud : c'est le principe de l'autocuiseur.` },
            { v: 'froid', t: 'L\'eau du fond est froide, elle bout plus facilement', retour: 'La température de départ ne change pas le point d\'ébullition : c\'est la pression qui compte.' },
          ],
          reponse: ebullition(pressionBar(Z)),
          comparer: (pari, vrai, { defaut }) => `${defaut} Ce n'est pas ${Math.round(pressionBar(Z) / pressionBar(0))} fois ${F('eau_bout_1atm')} °C : chaque fois qu'on appuie plus, il faut un peu plus de chaleur, de moins en moins.`,
          reveler: () => { app.voiler(false); app.poserZ(Z); },
        });
      },
    },
    {
      chapitre: 'Manger sans soleil', titre: 'La chimiosynthèse',
      texte: `<p>En haut, les algues font leur nourriture avec la <b>lumière</b> (photosynthèse). Au fond, pas de lumière. Mais l'eau des cheminées contient du <b>sulfure d'hydrogène</b>, un gaz fait de ${ELEMENT(16, 'soufre')} et d'hydrogène.</p>
        <p>Certaines <b>bactéries</b> tirent leur énergie de ce gaz, <b>à la place de la lumière</b>, pour fabriquer du sucre. Et ce faisant, elles produisent des petits grains de soufre.</p>
        <button class="montre" data-action="onglet" data-o="chaine">Montre-moi les deux recettes</button>
        <p>Ces bactéries sont le premier maillon : tous les animaux de la source dépendent d'elles.</p>
        <p class="aby-note">Mot savant : <i>chimiosynthèse</i>, « fabriquer avec la chimie ».</p>`,
      entree(app) { app.onglet('chaine'); },
    },
    {
      chapitre: 'Manger sans soleil', titre: 'Des animaux étonnants',
      texte: () => `<ul><li>Le <b>ver géant</b> (Riftia) n'a <b>ni bouche ni intestin</b> une fois adulte : des bactéries vivent dans son corps et le nourrissent. Il peut mesurer 3 m de long et grandir d'environ un mètre et demi (${String(F('riftia_croissance')).replace('.', ',')} pieds) en moins de deux ans.</li>
        <li>Le <b>ver de Pompéi</b> porte sur le dos une toison de bactéries.</li>
        <li>L'<b>escargot à pied écailleux</b> a une coquille dont la couche extérieure est en sulfure de ${ELEMENT(26, 'fer')} : du fer et du ${ELEMENT(16, 'soufre')} pris dans l'eau des sources.</li>
        <li>Le <b>crabe yéti</b> a des pattes couvertes de longs poils blonds.</li></ul>${vig('ver-de-pompei', 'crabe-yeti')}`,
      entree(app, livre) { app.onglet('chaine'); livre.zoneTexte.append(el('div', { class: 'aby-grille2' }, photoEspece('ver-geant-des-sources', { classe: 'moyenne' }), photoEspece('escargot-a-pied-ecailleux', { classe: 'moyenne' }))); },
    },
    {
      chapitre: 'Manger sans soleil', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ul>
        <li>Au fond, des sources crachent une eau jusqu'à ${F('fumeur_400')} °C, qui ne bout pas à cause de l'énorme pression.</li>
        <li>Des bactéries y fabriquent de la nourriture avec la chimie du soufre, sans soleil : la chimiosynthèse.</li>
        <li>Toute une communauté vit d'elles : vers géants, vers de Pompéi, escargots, crabes…</li></ul></div>`,
      entree(app) { app.onglet('chaine'); }, // le bilan finit sur « qui nourrit qui ? », qu'on arrive de la page d'avant ou pas
    },
  ],
};

// En changeant de page, le voile d'une hypothèse s'enlève ; la page le remet si elle pose sa question.
for (const page of livreSources.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.voiler) app.voiler(false); if (entreePage) entreePage(app, livre); };
}

export default livreSources;
