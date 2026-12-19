// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le scarabée bombardier » : la réaction (hydroquinone + eau oxygénée, enzymes), ~100 °C, ~500 impulsions par seconde.
import { el, nombre } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer } from '../insectes/hypotheses-ins.js';

// ---------- Les molécules (atomes comptés) ----------
export const MOLECULES = {
  H2O2: { nom: 'eau oxygénée', formule: 'H<sub>2</sub>O<sub>2</sub>', atomes: { H: 2, O: 2 } },
  H2O: { nom: 'eau', formule: 'H<sub>2</sub>O', atomes: { H: 2, O: 1 } },
  O2: { nom: 'dioxygène', formule: 'O<sub>2</sub>', atomes: { O: 2 } },
  HQ: { nom: 'hydroquinone', formule: 'C<sub>6</sub>H<sub>4</sub>(OH)<sub>2</sub>', atomes: { C: 6, H: 6, O: 2 } },
  BQ: { nom: 'benzoquinone', formule: 'C<sub>6</sub>H<sub>4</sub>O<sub>2</sub>', atomes: { C: 6, H: 4, O: 2 } },
  H2: { nom: 'dihydrogène', formule: 'H<sub>2</sub>', atomes: { H: 2 } },
};
/** Atomes d'un côté d'une réaction : [[coef, molécule], …] */
export function compter(cote) {
  const t = {};
  for (const [c, m] of cote) for (const [a, k] of Object.entries(MOLECULES[m].atomes)) t[a] = (t[a] || 0) + c * k;
  return t;
}
export function equilibree(gauche, droite) {
  const a = compter(gauche), b = compter(droite);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((x) => (a[x] || 0) === (b[x] || 0));
}
/** Les réactions du livre (coefficients donnés par la source) */
export const REACTIONS = {
  catalase: { titre: 'Ce que fait la catalase', gauche: [[2, 'H2O2']], droite: [[2, 'H2O'], [1, 'O2']] },
  bilan: { titre: 'La réaction complète', gauche: [[1, 'HQ'], [1, 'H2O2']], droite: [[1, 'BQ'], [2, 'H2O']] },
};

const COUL = { C: '#333', H: '#f4f4f4', O: '#e03a2a' }; // couleurs habituelles des modèles moléculaires

function molecule(m, coef) {
  const a = MOLECULES[m].atomes; const boules = [];
  for (let c = 0; c < coef; c++) for (const [x, k] of Object.entries(a)) for (let i = 0; i < k; i++) boules.push(x);
  return el('span', { class: 'rangee', style: { gap: '2px', display: 'inline-flex', flexWrap: 'wrap', maxWidth: '150px' } },
    ...boules.map((x) => el('span', { title: x, style: { width: '14px', height: '14px', borderRadius: '50%', background: COUL[x], border: '1px solid #666', display: 'inline-block' } })));
}

/** L'atelier d'équilibrage : l'enfant règle les nombres devant chaque molécule ; l'appli compte les atomes */
function equilibrer(app, livre, cle, depart, { bloque = false } = {}) {
  clearInterval(app.minuteur);
  const R = REACTIONS[cle];
  const coefs = { g: (depart?.g || R.gauche.map(() => 1)).slice(), d: (depart?.d || R.droite.map(() => 1)).slice() };
  app.vider(); app.titre(`${R.titre} : compte les atomes`);
  const zone = el('div'); app.corps.append(zone);
  const dessiner = () => {
    const g = R.gauche.map(([, m], i) => [coefs.g[i], m]), d = R.droite.map(([, m], i) => [coefs.d[i], m]);
    const cote = (liste, k) => el('div', { class: 'carte-appli' }, ...liste.map(([c, m], i) => el('div', { class: 'rangee', style: { margin: '.2em 0' } },
      el('button', { class: 'petit', onclick: () => { coefs[k][i] = Math.max(1, coefs[k][i] - 1); dessiner(); } }, '−'),
      el('b', { style: { fontSize: '1.3em', minWidth: '1.2em', textAlign: 'center' } }, String(c)),
      el('button', { class: 'petit', onclick: () => { coefs[k][i] = Math.min(6, coefs[k][i] + 1); dessiner(); } }, '+'),
      el('span', { html: `${MOLECULES[m].formule} <small>(${MOLECULES[m].nom})</small>` }), molecule(m, c))));
    const a = compter(g), b = compter(d);
    const tab = el('table', { class: 'tableau-ins' }, el('tr', {}, el('th', {}, 'atome'), el('th', {}, 'avant'), el('th', {}, 'après')),
      ...['C', 'H', 'O'].filter((x) => a[x] || b[x]).map((x) => el('tr', {}, el('td', {}, { C: 'carbone C', H: 'hydrogène H', O: 'oxygène O' }[x]),
        el('td', { class: 'nb' }, String(a[x] || 0)), el('td', { class: `nb`, style: { color: (a[x] || 0) === (b[x] || 0) ? 'var(--bon)' : 'var(--erreur)' } }, String(b[x] || 0)))));
    const ok = equilibree(g, d);
    zone.replaceChildren(el('div', { class: 'duo-ins' }, el('div', {}, el('p', { class: 'etiquette' }, 'avant (les réactifs)'), cote(g, 'g')), el('div', {}, el('p', { class: 'etiquette' }, 'après (les produits)'), cote(d, 'd'))),
      tab, el('p', { html: ok ? '<span class="pastille-ins bon">✔ autant d\'atomes de chaque sorte avant et après</span>' : '<span class="pastille-ins attention">les atomes ne sont pas les mêmes avant et après</span>' }));
    // hypothèse d'abord : les nombres ne se règlent qu'après le verrou (on prédit, puis on vérifie en comptant)
    if (bloque) { for (const b of zone.querySelectorAll('button')) b.disabled = true; masquer(tab, true); masquer(zone.lastElementChild, true); }
    if (ok) { livre.signaler('equilibre', { cle, coefs }); livre.reussir(`equilibre-${cle}`); }
  };
  dessiner();
  app.coefs = coefs;
}

// ---------- La glande, en schéma animé ----------
function glande(app, livre, { ralenti = 200, masque = false } = {}) {
  clearInterval(app.minuteur);
  app.vider(); app.titre('La glande du bombardier <span class="schema-ins">schéma</span>');
  const S = svg('svg', { class: 'graphe-ins', viewBox: '0 0 600 280' });
  const info = el('div', { class: 'grands-chiffres' });
  const etat = { t: 0, n: 0, temp: 25, ralenti };
  const reglage = el('div', { class: 'reglage-ins' }, el('label', {}, 'Ralenti : '),
    ...[[200, '× 200'], [2000, '× 2 000'], [20000, '× 20 000']].map(([r, t]) => el('button', { class: 'petit', 'aria-pressed': String(r === ralenti), onclick: () => glande(app, livre, { ralenti: r }) }, t)));
  app.corps.append(S, reglage, info, el('div', { class: 'galerie-ins' }, photo('brachine', 'Le bombardier <i>Brachinus crepitans</i>', { classe: 'petite' })));
  masquer(reglage, masque); masquer(info, masque); // hypothèse d'abord : la durée du tir reste floue jusqu'au verrou
  app.montrerGlande = () => { masquer(reglage, false); masquer(info, false); };
  const cadence = v('bombardierCadence'), total = v('bombardierImpulsions');
  const dessiner = (phase) => { // phase entre 0 et 1 dans une impulsion
    S.replaceChildren();
    // réservoir (paroi fine, souple)
    const gonfle = 1 - (etat.n / total) * 0.3;
    S.append(svg('ellipse', { cx: 140, cy: 140, rx: 100 * gonfle, ry: 70 * gonfle, fill: '#fff4cc', stroke: '#b89a40', 'stroke-width': 2 }));
    S.append(svg('text', { x: 140, y: 130, 'text-anchor': 'middle', texte: 'réservoir' }), svg('text', { x: 140, y: 150, 'text-anchor': 'middle', style: 'font-size:11px', texte: 'hydroquinone + eau oxygénée' }));
    // valve d'entrée
    const ouverte = phase < 0.3;
    S.append(svg('rect', { x: 240, y: ouverte ? 112 : 126, width: 14, height: ouverte ? 56 : 28, fill: ouverte ? '#9ad0a0' : '#c0392b' }));
    S.append(svg('text', { x: 247, y: 222, 'text-anchor': 'middle', style: 'font-size:11px', texte: ouverte ? 'valve ouverte' : 'valve fermée' }));
    // vestibule (paroi épaisse) avec enzymes
    const chaud = Math.max(0, Math.min(1, (etat.temp - 25) / 75));
    S.append(svg('rect', { x: 256, y: 90, width: 150, height: 100, rx: 20, fill: `rgb(${255},${240 - chaud * 150},${200 - chaud * 180})`, stroke: '#5a3a12', 'stroke-width': 7 }));
    S.append(svg('text', { x: 331, y: 125, 'text-anchor': 'middle', texte: 'chambre de réaction' }), svg('text', { x: 331, y: 145, 'text-anchor': 'middle', style: 'font-size:11px', texte: 'catalases + peroxydases' }));
    if (phase > 0.3 && phase < 0.6) for (let i = 0; i < 8; i++) S.append(svg('circle', { cx: 290 + (i * 37) % 90, cy: 160 + (i * 13) % 20, r: 5 + (i % 3) * 2, fill: '#fff', opacity: 0.8, stroke: '#ccc' }));
    // jet
    if (phase >= 0.5) {
      const l = (phase - 0.5) * 2;
      S.append(svg('path', { d: `M406,140 Q${450 + 60 * l},${130 - 30 * l} ${470 + 120 * l},${120 - 50 * l}`, stroke: '#f2c94c', 'stroke-width': 10 + 10 * l, fill: 'none', opacity: 1 - l * 0.5, 'stroke-linecap': 'round' }));
    }
    // thermomètre
    S.append(svg('rect', { x: 560, y: 30, width: 18, height: 200, rx: 9, fill: '#fff', stroke: '#555' }));
    S.append(svg('rect', { x: 563, y: 30 + 197 * (1 - etat.temp / 110), width: 12, height: 197 * (etat.temp / 110), rx: 6, fill: '#c0392b' }));
    S.append(svg('text', { x: 556, y: 30 + 197 * (1 - 100 / 110) + 4, 'text-anchor': 'end', style: 'font-size:11px', texte: '100 °C' }));
    S.append(svg('text', { x: 10, y: 272, style: 'font-size:11px', texte: `schéma, pas à l'échelle — ralenti × ${nombre(etat.ralenti)}` }));
    info.innerHTML = `<div>impulsions<b>${etat.n} / ${total}</b></div><div>temps réel écoulé<b>${nombre(etat.n / cadence, 3)} s</b></div><div>température<b>≈ ${nombre(etat.temp, 0)} °C</b></div>`;
  };
  const dureeImpulsion = (1000 / cadence) * etat.ralenti; // en millisecondes à l'écran
  let debut = performance.now();
  dessiner(0);
  app.minuteur = setInterval(() => {
    const phase = ((performance.now() - debut) % dureeImpulsion) / dureeImpulsion;
    const n2 = Math.floor((performance.now() - debut) / dureeImpulsion);
    if (n2 > etat.n) { etat.n = Math.min(total, n2); }
    etat.temp = phase < 0.3 ? v('bombardierTemperature') - (phase / 0.3) * 45 : Math.min(v('bombardierTemperature'), 55 + (phase - 0.3) * 150); // le mélange frais refroidit, l'explosion réchauffe
    if (etat.n >= total) { etat.temp = 40; dessiner(0); clearInterval(app.minuteur); livre.signaler('jet-fini'); return; }
    dessiner(phase);
  }, 40);
}

export default {
  titre: 'Le scarabée bombardier',
  sousTitre: 'un canon chimique à 100 °C',
  monter(zone) { return appliSimple(zone); },
  pages: [
    {
      chapitre: 'Le canon', titre: 'Pan ! un jet brûlant',
      texte: () => `<p>Quand on l'attaque, le <b>scarabée bombardier</b> (un carabe du genre <i>Brachinus</i> et ses cousins) tire par l'arrière un jet <b>bouillant</b>, avec un « pan ! » bien audible ${src('bombardierBruit')}.</p>
        <p>Le jet est presque à <b>${n('bombardierTemperature', 0)} °C</b> ${src('bombardierTemperature')}, la température de l'eau qui bout. Certains peuvent même viser dans beaucoup de directions ${src('bombardierDirige')}.</p>
        <p>Le liquide contient surtout de la <b>benzoquinone</b>, qui pique les yeux et irrite la respiration des animaux ${src('benzoquinoneIrritant')}. Ses réserves lui permettent de tirer environ <b>${n('bombardierJets', 0)} fois</b> ${src('bombardierJets')}.</p>
        <p>Comment un petit insecte fabrique-t-il un liquide bouillant sans se brûler ? C'est de la <b>chimie</b>.</p>`,
      entree(app) { clearInterval(app.minuteur); app.vider(); app.titre('Les bombardiers'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('brachine', '<i>Brachinus crepitans</i>'), photo('bombardier', 'Un bombardier <i>Brachinus</i>'))); },
    },
    {
      chapitre: 'Le canon', titre: 'Deux chambres',
      texte: () => `<p>Au bout de son abdomen, le bombardier a deux glandes. Chacune a deux parties ${src('bombardierReservoir')} :</p>
        <ul><li>un <b>réservoir</b> à paroi fine et souple, plein d'un mélange d'<b>hydroquinone</b> et d'<b>eau oxygénée</b> (dans de l'eau) ;</li>
        <li>une <b>chambre de réaction</b> à paroi épaisse, qui contient des <span class="mot" data-def="Des molécules fabriquées par les êtres vivants qui accélèrent énormément une réaction chimique, sans être consommées. Comme des outils.">enzymes</span> : des <b>catalases</b> et des <b>peroxydases</b> ${src('bombardierEnzymes')}.</li></ul>
        <p>Tant que les deux produits restent dans le réservoir, rien ne se passe. Quand la bête est menacée, une <b>valve</b> s'ouvre et le mélange arrive sur les enzymes : la réaction démarre d'un coup.</p>
        <button class="montre" data-action="jet">Montre-moi un jet au ralenti</button>`,
      entree(app, livre) { glande(app, livre); },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { jet(app, livre) { glande(app, livre); } },
    },
    {
      chapitre: 'La chimie', titre: 'La catalase casse l\'eau oxygénée',
      texte: () => `<p>L'<b>eau oxygénée</b> (H<sub>2</sub>O<sub>2</sub>) est faite d'atomes d'<a href="livre.html?l=atomes/element&z=1&cle=atomes/element-1">hydrogène</a> et d'<a href="livre.html?l=atomes/element&z=8&cle=atomes/element-8">oxygène</a>.</p>
        <p>La catalase la casse en <b>eau</b> et en <b>dioxygène</b>, un gaz ${src('reactionCatalase')}.</p>
        ${vignettes([['brachine', 'Le bombardier <i>Brachinus crepitans</i>']])}
        <p>Dans une réaction chimique, les atomes ne disparaissent jamais et n'apparaissent jamais : ils changent seulement de partenaires. Il doit donc y avoir <b>autant d'atomes de chaque sorte</b> avant et après.</p>
        <p><b>À toi :</b> prévois d'abord le bon nombre, puis vérifie en comptant les atomes dans l'appli.</p>
        <div data-hypothese="catalase"></div>
        <div data-quand="hypothese-catalase" class="cache encadre retiens">2 H<sub>2</sub>O<sub>2</sub> → 2 H<sub>2</sub>O + O<sub>2</sub> : 4 hydrogènes et 4 oxygènes de chaque côté.</div>
        <p>Tu peux construire ces molécules toi-même dans l'<a href="gros-livres/atelier-chimie/">atelier de chimie</a>.</p>`,
      entree(app, livre) {
        equilibrer(app, livre, 'catalase', { g: [1], d: [2, 1] }, { bloque: true });
        placerHypothese(livre, {
          id: 'catalase', question: 'Pour obtenir 2 molécules d\'eau (H<sub>2</sub>O) et 1 de dioxygène (O<sub>2</sub>), combien de molécules d\'eau oxygénée (H<sub>2</sub>O<sub>2</sub>) faut-il au départ ?',
          rappel: ['H<sub>2</sub>O<sub>2</sub> : 2 hydrogènes et 2 oxygènes. H<sub>2</sub>O : 2 hydrogènes et 1 oxygène. O<sub>2</sub> : 2 oxygènes.', 'Les atomes ne disparaissent pas : autant de chaque sorte avant et après.'],
          nombre: { min: 1, max: 6, pas: 1, depart: 1, unite: 'molécules' }, tolerance: 0,
          pourquoi: [
            { v: 'compter', t: 'Après, je compte 4 hydrogènes : il en faut 4 avant', juste: true },
            { v: 'une', t: 'Une seule molécule se casse en morceaux', retour: 'Une H<sub>2</sub>O<sub>2</sub> n\'a que 2 hydrogènes ; les 2 molécules d\'eau en demandent 4.' },
          ],
          reponse: 2,
          reveler: (pari) => equilibrer(app, livre, 'catalase', { g: [pari], d: [2, 1] }),
          comparer: (pari, vrai, { defaut }) => `${defaut} L'appli a mis ton nombre : regarde le tableau des atomes, puis règle-le toi-même.`,
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
    },
    {
      chapitre: 'La chimie', titre: 'La réaction complète',
      texte: () => `<p>Pendant ce temps, la peroxydase transforme l'<b>hydroquinone</b> en <b>benzoquinone</b>, le produit irritant ${src('reactionPeroxydase')}.</p>
        ${vignettes([['brachine', 'Le bombardier <i>Brachinus crepitans</i>']])}
        <p>En tout, la réaction complète est ${src('reactionBilan')} :</p>
        <p style="text-align:center">C<sub>6</sub>H<sub>4</sub>(OH)<sub>2</sub> + H<sub>2</sub>O<sub>2</sub> → C<sub>6</sub>H<sub>4</sub>O<sub>2</sub> + ? H<sub>2</sub>O</p>
        <p>Combien de molécules d'eau ? Prévois-le d'abord, puis vérifie en comptant les atomes.</p>
        <div data-hypothese="eau"></div>
        <div data-quand="hypothese-eau" class="cache encadre retiens">Il faut <b>2</b> molécules d'eau : ${F.hydroquinoneFormule.v[0]} carbones, 8 hydrogènes et 4 oxygènes de chaque côté.</div>`,
      entree(app, livre) {
        equilibrer(app, livre, 'bilan', null, { bloque: true });
        placerHypothese(livre, {
          id: 'eau', question: 'Dans la réaction complète, combien de molécules d\'eau (H<sub>2</sub>O) faut-il à droite ?',
          rappel: ['Hydroquinone : 6 C, 6 H, 2 O. Eau oxygénée : 2 H, 2 O.', 'Benzoquinone : 6 C, 4 H, 2 O. Eau : 2 H, 1 O.'],
          nombre: { min: 1, max: 6, pas: 1, depart: 1, unite: 'molécules' }, tolerance: 0,
          pourquoi: [
            { v: 'h', t: 'Il reste 4 hydrogènes à placer : 2 molécules d\'eau', juste: true },
            { v: 'o', t: 'Je compte les oxygènes qui restent', retour: 'Bonne idée aussi : il reste 2 oxygènes, donc 2 molécules d\'eau. Les deux comptes doivent tomber d\'accord.' },
          ],
          reponse: 2,
          reveler: (pari) => equilibrer(app, livre, 'bilan', { g: [1, 1], d: [1, pari] }),
          comparer: (pari, vrai, { defaut }) => `${defaut} L'appli a mis ton nombre : regarde le tableau des atomes.`,
        });
      },
    },
    {
      chapitre: 'La chimie', titre: 'Pourquoi c\'est si chaud ?',
      texte: () => `<p>Cette réaction est très <span class="mot" data-def="Une réaction qui libère de la chaleur. Du grec « exô », dehors, et « thermos », chaud.">exothermique</span> : elle dégage beaucoup de chaleur. Le mélange monte presque à ${n('bombardierTemperature', 0)} °C, et environ un <b>cinquième</b> du liquide se transforme en vapeur ${src('bombardierCinquieme')}.</p>
        <p>La vapeur et le dioxygène font monter la <b>pression</b>. Cette pression referme la valve du réservoir, ce qui protège l'intérieur du scarabée ${src('bombardierValves')}, et chasse le liquide bouillant dehors.</p>
        <div class="encadre attention"><b>Ne jamais essayer à la maison !</b> L'eau oxygénée concentrée peut exploser si on la chauffe ${src('peroxydeDanger')}. Le scarabée, lui, n'en fabrique que de toutes petites gouttes.</div>`,
      entree(app, livre) { glande(app, livre); },
      sortie(app) { clearInterval(app.minuteur); },
    },
    {
      chapitre: 'Le jet pulsé', titre: '500 explosions par seconde',
      texte: () => `<p>En 1990, des chercheurs ont découvert une surprise : ce n'est pas un jet continu, mais une suite de petites explosions, environ <b>${n('deanPulsations', 0)} par seconde</b> ${src('deanPulsations')} !</p>
        <p>Un tir compte environ ${n('bombardierImpulsions', 0)} impulsions ${src('bombardierImpulsions')}. Combien de temps dure-t-il ?</p>
        <div data-hypothese="duree"></div>
        <div data-quand="hypothese-duree" class="cache"><p>Le calcul : ${n('bombardierImpulsions', 0)} ÷ ${n('bombardierCadence', 0)} = <b>${nombre(v('bombardierImpulsions') / v('bombardierCadence'), 2)} seconde</b>. Plus court qu'un clin d'œil !</p></div>
        <p>À chaque impulsion : la valve s'ouvre, un peu de mélange entre, ça explose, la pression referme la valve, le jet sort… et on recommence.</p>
        <p>Ce rythme a deux avantages : c'est la pression, pas les muscles, qui pousse le jet, ce qui économise de l'énergie ${src('bombardierPression')} ; et le mélange frais qui entre refroidit la chambre, ce qui protège les enzymes de la chaleur ${src('bombardierRefroidit')}.</p>
        <button class="montre" data-action="lent">Montre-moi encore plus lentement (× 2 000)</button>
        <p>En 2015, une autre équipe a même vu les explosions <b>à l'intérieur</b> de scarabées vivants, grâce à des rayons X très puissants ${src('arndtRayonsX')}.</p>`,
      entree(app, livre) {
        glande(app, livre, { ralenti: 200, masque: true });
        placerHypothese(livre, {
          id: 'duree', question: 'Combien de temps dure un tir du bombardier ?',
          rappel: [`Environ ${n('bombardierImpulsions', 0)} impulsions par tir.`, `Environ ${n('bombardierCadence', 0)} impulsions chaque seconde.`, 'Un clin d\'œil dure environ un tiers de seconde.'],
          nombre: { min: 0.001, max: 100, echelle: 'log', depart: 1, unite: 'secondes', reperes: [{ v: 0.01, t: '1 centième' }, { v: 0.1, t: '1 dixième' }, { v: 1, t: '1 seconde' }, { v: 10, t: '10 secondes' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'divise', t: `${n('bombardierImpulsions', 0)} ÷ ${n('bombardierCadence', 0)} : moins que 1 seconde`, juste: true },
            { v: 'fois', t: `${n('bombardierImpulsions', 0)} × ${n('bombardierCadence', 0)}`, retour: 'Multiplier donnerait un nombre d\'impulsions, pas un temps : on cherche combien de « paquets de 500 » il y a dans 70.' },
          ],
          reponse: v('bombardierImpulsions') / v('bombardierCadence'),
          reveler: () => app.montrerGlande(),
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { lent(app, livre) { glande(app, livre, { ralenti: 2000 }); } },
    },
    {
      chapitre: 'Le jet pulsé', titre: 'Comment est-ce apparu ?',
      texte: () => `<p>Un système aussi compliqué a-t-il pu apparaître petit à petit ? Les biologistes ont montré que oui, par petites étapes, à partir de défenses qu'on trouve chez d'autres coléoptères ${src('bombardierEvolution')} :</p>
        <ul><li>les coléoptères fabriquent des quinones pour durcir leur carapace ${src('quinonesCarapace')} ;</li>
        <li>tous les carabes gardent des quinones qui sentent mauvais dans de petits sacs sous la peau, pour décourager les prédateurs ${src('carabesQuinones')} ;</li>
        <li>certains y ajoutent de l'eau oxygénée et des enzymes : la réaction chauffe et pousse le liquide dehors ${src('etapeChaleur')} ;</li>
        <li>chez le bombardier, une valve et un abdomen allongé permettent de mieux viser ${src('valveAbdomen')}.</li></ul>
        <p>Voir aussi : la fiche de l'<a href="livre.html?l=atomes/element&z=8&cle=atomes/element-8">oxygène</a>, celle de l'<a href="livre.html?l=atomes/element&z=1&cle=atomes/element-1">hydrogène</a>, et l'<a href="gros-livres/atelier-chimie/">atelier de chimie</a>.</p>`,
      entree(app) { clearInterval(app.minuteur); app.vider(); app.titre('Les carabes'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('carabe', 'Un carabe'), photo('brachine', 'Un bombardier'))); },
    },
  ],
};
