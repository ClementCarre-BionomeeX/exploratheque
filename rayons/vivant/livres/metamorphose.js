// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « La métamorphose » : œuf → larve → nymphe → adulte, durées sourcées sur une frise animée.
import { el, nombre } from '../../../commun/outils.js';
import { F, v, n, src, photo, vignettes, appliSimple, svg } from '../insectes/insectes.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { masquer, masquerContenu } from '../insectes/hypotheses-ins.js';

const J = { jour: 1, semaine: 7, mois: 30, an: 365 }; // un mois compté 30 jours, une année 365 jours
const COUL = { oeuf: '#d9c48a', larve: '#e8d8b8', nymphe: '#b98a4a', adulte: '#5a3a12', inconnu: '#cfc8bb' };
const NOMS = { oeuf: 'œuf', larve: 'larve', nymphe: 'nymphe', adulte: 'adulte' };
const ETAPES = ['oeuf', 'larve', 'nymphe', 'adulte'];
const plage = (cle, u) => { const x = v(cle); return (Array.isArray(x) ? x : [x, x]).map((k) => k * J[u]); };

/** Les espèces : pour chaque stade, une durée [min, max] en jours, ou null si nos sources ne la donnent pas */
export const VIES = {
  hanneton: { nom: 'Hanneton commun', photo: 'hanneton', stades: { oeuf: plage('hannetonOeuf', 'semaine'), larve: plage('hannetonLarve', 'an'), nymphe: plage('hannetonNymphe', 'semaine'), adulte: plage('hannetonAdulte', 'semaine') } },
  lucane: { nom: 'Lucane cerf-volant', photo: 'lucane', stades: { oeuf: null, larve: plage('lucaneLarve', 'an'), nymphe: plage('lucaneNymphe', 'mois'), adulte: null } },
  coccinelle: {
    nom: 'Coccinelle à sept points', photo: 'coccinelle',
    // la larve : le cycle complet moins l'œuf et la nymphe
    stades: { oeuf: plage('coccinelleOeuf', 'jour'), larve: [v('coccinelleCycle') * 7 - v('coccinelleOeuf') - v('coccinelleNymphe'), v('coccinelleCycle') * 7 - v('coccinelleOeuf') - v('coccinelleNymphe')], nymphe: plage('coccinelleNymphe', 'jour'), adulte: null },
  },
};

/** Les vraies photos de chaque stade (Wikimedia Commons, voir insectes/images/CREDITS.md) : [photo, précision].
 *  Quand la photo n'est pas l'espèce exacte, la précision le dit (jamais une autre espèce présentée comme la bonne). */
export const PHOTOS_STADES = {
  hanneton: {
    oeuf: ['hanneton-oeuf', '<b>pas un hanneton</b> : œuf d\'un cousin, l\'oryctès (<i>Oryctes nasicornis</i>) ; pas de photo libre d\'œuf de hanneton'],
    larve: ['hanneton-larve', 'le « ver blanc »'], nymphe: ['hanneton-nymphe'], adulte: ['hanneton', 'une femelle'],
  },
  lucane: {
    oeuf: ['lucane-oeuf', 'photo : œuf d\'une sous-espèce du lucane, <i>Lucanus cervus akbesianus</i>'],
    larve: ['lucane-larve'], nymphe: ['lucane-nymphe', 'nymphe d\'un mâle : on voit déjà les grandes mandibules'], adulte: ['lucane', 'un mâle'],
  },
  coccinelle: {
    oeuf: ['coccinelle-oeuf'], larve: ['coccinelle-larve', 'grise et orange, elle mange des pucerons'], nymphe: ['coccinelle-nymphe', 'accrochée à une feuille'], adulte: ['coccinelle'],
  },
  criquet: {
    oeuf: ['criquet-oeuf', '<b>pas le criquet pèlerin</b> : œufs d\'un autre criquet (<i>Chorthippus brunneus</i>), coque ouverte'],
    larve: ['criquet-larve', 'larve du criquet pèlerin : pas encore d\'ailes'], adulte: ['criquet', 'criquet pèlerin adulte, qui pond dans le sable'],
  },
};
const NOMS_ESPECES = { criquet: 'Criquet pèlerin' };

/** Écrit une durée en jours de façon lisible */
export function duree(j) {
  if (j >= 365) return `${nombre(j / 365, 1)} an${j >= 730 ? 's' : ''}`;
  if (j >= 60) return `${nombre(j / 30, 0)} mois`;
  if (j >= 14) return `${nombre(j / 7, 0)} semaines`;
  return `${nombre(j, 0)} jour${j > 1 ? 's' : ''}`;
}
const dureePlage = (p) => (p[0] === p[1] ? `≈ ${duree(p[0])}` : `${duree(p[0])} à ${duree(p[1])}`);

/** Une rangée de cartes : une par stade, avec la vraie photo, le nom du stade et sa durée (données sourcées) */
export function cartesStades(id, actif = null) {
  const stades = PHOTOS_STADES[id];
  const vie = VIES[id];
  return el('div', { class: 'stades-photos', 'data-espece': id }, ...Object.entries(stades).map(([st, [nom, precision]]) => {
    let d = '';
    if (vie) d = vie.stades[st] ? dureePlage(vie.stades[st]) : 'durée : ? (pas de chiffre dans nos sources)';
    return el('div', { class: `carte-stade${st === actif ? ' allumee' : ''}`, 'data-stade': st },
      el('div', { class: 'carte-stade-nom', style: { background: COUL[st], color: st === 'adulte' || st === 'nymphe' ? '#fff' : '#2b2620' } }, NOMS[st]),
      photo(nom, [d && `<b>${d}</b>`, precision].filter(Boolean).join('<br>'), { classe: 'petite' }));
  }));
}

/** Met à jour les cartes sous la frise : l'espèce choisie, le stade allumé, et la case choisie sur la frise */
function majCartes(app) {
  if (!app.zoneCartes) return;
  if (app.cartesDe !== app.choix) {
    app.cartesDe = app.choix;
    app.zoneCartes.replaceChildren(
      el('p', { class: 'etiquette', html: `Les vrais stades : <b>${VIES[app.choix]?.nom || NOMS_ESPECES[app.choix]}</b>${app.ids?.length > 1 ? ' (touche une case de la frise pour choisir l\'espèce)' : ' (touche une case de la frise)'}` }),
      cartesStades(app.choix, app.actif));
  }
  app.zoneCartes.querySelectorAll('.carte-stade').forEach((c) => c.classList.toggle('allumee', c.dataset.stade === app.actif));
  app.zoneFrise?.querySelectorAll('.case-stade').forEach((r) => r.classList.toggle('choisie', r.dataset.espece === app.choix && r.dataset.stade === app.actif));
}

/** Toucher une case de la frise : choisir l'espèce et allumer la carte de ce stade */
function choisirCase(app, id, st) {
  clearInterval(app.minuteur);
  app.choix = id; app.actif = st;
  majCartes(app);
  const p = VIES[id].stades[st];
  app.info(`${VIES[id].nom} : <b>${NOMS[st]}</b> — ${p ? dureePlage(p) : 'durée inconnue (pas de chiffre dans nos sources)'}`);
}

/** Part de la vie passée en larve (au plus court et au plus long), quand tout est connu */
export function partLarve(id) {
  const s = VIES[id].stades;
  if (Object.values(s).some((x) => !x)) return null;
  const total = (k) => Object.values(s).reduce((a, p) => a + p[k], 0);
  return [s.larve[0] / total(0), s.larve[1] / total(1)];
}

/** La frise : une ligne par espèce ; zoom = chaque ligne à sa propre échelle */
function frise(app, ids, { zoom = false, curseur = null } = {}) {
  const W = 640, H = 70 * ids.length + 40, x0 = 150;
  const S = svg('svg', { class: 'frise-ins', viewBox: `0 0 ${W} ${H}` });
  const longueur = (id) => Object.values(VIES[id].stades).reduce((a, p) => a + (p ? p[1] : 0), 0);
  const maxT = Math.max(...ids.map(longueur));
  ids.forEach((id, k) => {
    const y = 20 + k * 70, echelle = (W - x0 - 20) / (zoom ? longueur(id) : maxT);
    const g = svg('g', { class: 'barre' });
    g.append(svg('text', { x: 4, y: y + 22, texte: VIES[id].nom }));
    let x = x0;
    for (const st of ['oeuf', 'larve', 'nymphe', 'adulte']) {
      const p = VIES[id].stades[st];
      if (!p) { // durée inconnue : une petite case grise « ? »
        g.append(svg('rect', { x, y: y + 6, width: 26, height: 26, fill: COUL.inconnu, stroke: '#888', 'stroke-dasharray': '3 2', class: 'case-stade', 'data-espece': id, 'data-stade': st, onclick: () => choisirCase(app, id, st) }));
        g.append(svg('text', { x: x + 13, y: y + 24, 'text-anchor': 'middle', 'pointer-events': 'none', texte: '?' }));
        g.append(svg('text', { x: x + 13, y: y + 48, 'text-anchor': 'middle', style: 'font-size:10px', texte: NOMS[st] }));
        x += 28; continue;
      }
      const w0 = Math.max(p[0] * echelle, 1.5), w1 = Math.max(p[1] * echelle, 1.5);
      // une case transparente par-dessus, assez large pour le doigt, pour choisir ce stade
      const toucher = { class: 'case-stade', 'data-espece': id, 'data-stade': st, onclick: () => choisirCase(app, id, st) };
      g.append(svg('rect', { x, y: y + 6, width: w0, height: 26, fill: COUL[st], stroke: '#3b240c', 'stroke-width': 1, ...toucher }));
      if (w1 > w0 + 0.5) g.append(svg('rect', { x: x + w0, y: y + 6, width: w1 - w0, height: 26, fill: COUL[st], opacity: 0.45, stroke: '#3b240c', 'stroke-dasharray': '4 3', ...toucher }));
      if (w1 > 34) g.append(svg('text', { x: x + w1 / 2, y: y + 24, 'text-anchor': 'middle', 'pointer-events': 'none', fill: st === 'adulte' ? '#fff' : '#2b2620', texte: NOMS[st] }));
      x += w1;
    }
    S.append(g);
    if (curseur !== null && !zoom) {
      const cx = x0 + curseur * echelle;
      if (cx <= W - 10) S.append(svg('line', { x1: cx, x2: cx, y1: y, y2: y + 40, stroke: 'var(--erreur)', 'stroke-width': 3 }));
    }
  });
  if (!zoom) { // graduation
    const unite = maxT > 3 * 365 ? 365 : maxT > 60 ? 30 : 7;
    for (let t = 0; t <= maxT; t += unite) {
      const xx = x0 + t * (W - x0 - 20) / maxT;
      S.append(svg('line', { x1: xx, x2: xx, y1: H - 22, y2: H - 16, stroke: '#888' }));
      if ((t / unite) % (maxT / unite > 12 ? 2 : 1) === 0) S.append(svg('text', { x: xx, y: H - 4, 'text-anchor': 'middle', style: 'font-size:10px', texte: `${t / unite} ${unite === 365 ? 'an' : unite === 30 ? 'mois' : 'sem.'}` }));
    }
  } else S.append(svg('text', { x: x0, y: H - 6, style: 'font-size:11px', texte: 'zoom : chaque ligne a sa propre échelle' }));
  return S;
}

/** Les quatre stades en schéma (cycle animé) */
function cycle(etape) {
  const S = svg('svg', { viewBox: '0 0 440 130', class: 'frise-ins', role: 'img', 'aria-label': 'schéma des quatre stades' });
  const dessins = [
    ['œuf', svg('ellipse', { cx: 0, cy: 0, rx: 14, ry: 19, fill: COUL.oeuf, stroke: '#7a6a3a', 'stroke-width': 2 })],
    ['larve', svg('g', {}, svg('path', { d: 'M-22,-10 C-26,22 20,30 26,4 C28,-8 18,-16 10,-8 C8,6 -8,8 -10,-12 Z', fill: COUL.larve, stroke: '#8a6a3a', 'stroke-width': 2 }), svg('circle', { cx: 16, cy: -8, r: 6, fill: '#c07a2a' }))],
    ['nymphe', svg('g', {}, svg('ellipse', { cx: 0, cy: 0, rx: 18, ry: 28, fill: COUL.nymphe, stroke: '#5a3a12', 'stroke-width': 2 }), svg('path', { d: 'M-10,-8 L-14,14 M10,-8 L14,14 M-12,18 L12,18', stroke: '#5a3a12', 'stroke-width': 1.5, fill: 'none' }))],
    ['adulte', svg('g', {}, svg('ellipse', { cx: 0, cy: 6, rx: 17, ry: 23, fill: COUL.adulte }), svg('circle', { cx: 0, cy: -20, r: 8, fill: '#3b240c' }), svg('line', { x1: 0, y1: -14, x2: 0, y2: 28, stroke: '#2a1806', 'stroke-width': 1.5 }))],
  ];
  dessins.forEach(([nom, d], i) => {
    const g = svg('g', { transform: `translate(${60 + i * 105},58)`, opacity: etape === null || etape === i ? 1 : 0.3 });
    g.append(d, svg('text', { x: 0, y: 52, 'text-anchor': 'middle', style: 'font: 800 14px var(--police-texte)', texte: nom }));
    S.append(g);
    if (i < 3) S.append(svg('path', { d: `M${88 + i * 105},58 l26,0 m-7,-6 l7,6 l-7,6`, stroke: '#888', 'stroke-width': 2.5, fill: 'none' }));
  });
  S.append(svg('text', { x: 4, y: 126, style: 'font: 700 11px var(--police-texte)', fill: '#6b6052', texte: 'schéma (pas à l\'échelle)' }));
  return S;
}

function montrerFrise(app, ids, o = {}) {
  app.vider(); app.titre(o.titre || 'La frise de la vie');
  app.zoneFrise = el('div'); app.corps.append(app.zoneFrise);
  app.ids = ids; app.zoom = !!o.zoom;
  app.zoneFrise.append(frise(app, ids, { zoom: app.zoom }));
  const legende = el('div', { class: 'rangee' }, ...['oeuf', 'larve', 'nymphe', 'adulte'].map((s) => el('span', { class: 'stade-ins', style: { background: COUL[s], color: s === 'adulte' || s === 'nymphe' ? '#fff' : '#2b2620' } }, NOMS[s])),
    el('span', { class: 'etiquette' }, 'partie hachurée : la durée varie ; « ? » : nos sources ne donnent pas de chiffre'));
  app.corps.append(el('div', { class: 'etiquette', html: '<b>Comment lire :</b> chaque ligne est la vie d\'une espèce, de l\'œuf (à gauche) à la fin de l\'adulte (à droite). Plus une case est longue, plus ce stade dure : lis la durée sur l\'échelle du bas.' }));
  app.corps.append(legende);
  if (ids.length > 1) app.corps.append(el('div', { class: 'rangee' },
    el('button', { onclick: () => { app.zoom = !app.zoom; app.zoneFrise.replaceChildren(frise(app, ids, { zoom: app.zoom })); majCartes(app); } }, '🔍 Même échelle / zoom'),
    el('button', { class: 'principal', onclick: () => temps(app) }, '▶ Faire passer le temps')));
  app.choix = ids[0]; app.actif = null; app.cartesDe = null;
  app.zoneCartes = el('div', { class: 'zone-cartes' });
  app.corps.append(app.zoneCartes);
  majCartes(app);
}

/** Le stade atteint au jour t (durées courtes) ; null si on ne peut pas savoir (durée inconnue) ou si la vie est finie */
export function stadeAu(id, t, pourquoi = false) {
  let a = 0;
  for (const st of ETAPES) {
    const p = VIES[id].stades[st];
    if (!p) return pourquoi ? '?' : null;
    a += p[0];
    if (t < a) return pourquoi ? NOMS[st] : st;
  }
  return pourquoi ? 'fini' : null;
}

function temps(app) {
  clearInterval(app.minuteur);
  app.zoom = false;
  const maxT = Math.max(...app.ids.map((id) => Object.values(VIES[id].stades).reduce((a, p) => a + (p ? p[1] : 0), 0)));
  let t = 0;
  app.minuteur = setInterval(() => {
    t = Math.min(maxT, t + maxT / 120);
    app.zoneFrise.replaceChildren(frise(app, app.ids, { curseur: t }));
    app.actif = stadeAu(app.choix, t);
    majCartes(app);
    const etat = app.ids.map((id) => {
      const st = stadeAu(id, t);
      return `${VIES[id].nom} : ${st ? `<b>${NOMS[st]}</b>` : stadeAu(id, t, true)}`;
    });
    app.info(`Jour ${nombre(t, 0)} (${duree(Math.max(t, 1))}) — ${etat.join(' · ')}`);
    if (t >= maxT) clearInterval(app.minuteur);
  }, 60);
}

export default {
  titre: 'La métamorphose',
  sousTitre: 'œuf, larve, nymphe, adulte',
  monter(zone) { const app = appliSimple(zone); return app; },
  pages: [
    {
      chapitre: 'Quatre vies', titre: 'Quatre vies en une',
      texte: `<p>Un scarabée ne naît pas scarabée ! Il passe par <b>${n('holometabole', 0)} stades</b> ${src('holometabole')} :</p>
        <ol><li>l'<b>œuf</b> ;</li><li>la <b>larve</b> : un « ver » mou qui mange et grandit ;</li>
        <li>la <b><span class="mot" data-def="Le stade entre la larve et l'adulte. La nymphe ne mange pas et bouge très peu : à l'intérieur, son corps se transforme complètement.">nymphe</span></b> : elle ne mange pas et ne bouge presque pas ${src('nympheImmobile')}, mais à l'intérieur, tout se transforme ;</li>
        <li>l'<b>adulte</b> (les savants disent l'<span class="mot" data-def="L'insecte adulte, dans sa forme finale. Du latin « imago », image.">imago</span>).</li></ol>
        <p>Ce grand changement s'appelle une <b><span class="mot" data-def="Du grec « meta », changement, et « morphê », forme : changer de forme.">métamorphose complète</span></b>. Tous les coléoptères la font ${src('coleoHolometabole')}, comme les papillons, les mouches et les abeilles.</p>
        ${vignettes([['papillon', 'Un papillon'], ['mouche', 'Une mouche (un syrphe)'], ['abeille', 'Une abeille']])}
        <button class="montre" data-action="cycle">Montre-moi les quatre stades</button>`,
      entree(app) {
        app.vider(); app.titre('Les quatre stades <span class="schema-ins">schéma</span> et en photos');
        app.zoneCycle = el('div'); app.zoneCycle.append(cycle(null));
        app.ids = ['hanneton']; app.zoneFrise = null; app.choix = 'hanneton'; app.actif = null; app.cartesDe = null;
        app.zoneCartes = el('div', { class: 'zone-cartes' });
        app.corps.append(app.zoneCycle, app.zoneCartes); majCartes(app); app.info('');
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: {
        cycle(app) {
          clearInterval(app.minuteur); let i = 0;
          app.minuteur = setInterval(() => {
            app.zoneCycle.replaceChildren(cycle(i % 4)); app.actif = ETAPES[i % 4]; majCartes(app);
            app.info(`Stade ${i % 4 + 1} sur 4 : ${NOMS[ETAPES[i % 4]]}`); if (++i >= 8) clearInterval(app.minuteur);
          }, 700);
        },
      },
    },
    {
      chapitre: 'Quatre vies', titre: 'Le hanneton : 3 ans sous terre',
      texte: `<p>La larve du hanneton, le « ver blanc », vit sous terre et mange des racines pendant <b>${n('hannetonLarve', 0)} ans</b> ${src('hannetonLarve')}. À la fin, elle mesure ${n('hannetonLarveTaille', 0)} mm ${src('hannetonLarveTaille')}.</p>
        <p>Puis elle devient nymphe, et l'adulte se forme en ${n('hannetonNymphe', 0)} semaines ${src('hannetonNymphe')}.</p>
        <p>L'adulte, lui, ne vit que <b>${n('hannetonAdulte', 0)} semaines</b> ${src('hannetonAdulte')} : juste le temps de s'envoler, de s'accoupler et de pondre.</p>
        <button class="montre" data-action="temps">Montre-moi le temps qui passe</button>
        <div class="encadre">Le hanneton que tu vois voler au printemps est donc né il y a plus de 3 ans !</div>`,
      entree(app) { clearInterval(app.minuteur); montrerFrise(app, ['hanneton'], { titre: 'La vie du hanneton' }); app.corps.append(el('button', { class: 'principal', onclick: () => temps(app) }, '▶ Faire passer le temps')); },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { temps(app) { temps(app); } },
    },
    {
      chapitre: 'Quatre vies', titre: 'Le lucane : jusqu\'à 7 ans de larve',
      texte: `<p>La larve du lucane cerf-volant mange du bois mort. Elle met de <b>${n('lucaneLarve', 0)} ans</b> à se transformer ${src('lucaneLarve')} !</p>
        <p>La nymphe reste environ ${n('lucaneNymphe', 0)} mois dans le sol ${src('lucaneNymphe')}, et l'adulte ne vit que <b>quelques semaines</b> ${src('lucaneAdulte')}.</p>
        <p>Nos sources ne donnent pas de chiffre précis pour l'œuf ni pour l'adulte : la frise met un « ? ». Les scientifiques n'aiment pas inventer !</p>
        <button class="montre" data-action="temps">Montre-moi le temps qui passe</button>`,
      entree(app) { clearInterval(app.minuteur); montrerFrise(app, ['lucane'], { titre: 'La vie du lucane' }); app.corps.append(el('button', { class: 'principal', onclick: () => temps(app) }, '▶ Faire passer le temps')); },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { temps(app) { temps(app); } },
    },
    {
      chapitre: 'Quatre vies', titre: 'La coccinelle : tout en 6 semaines',
      texte: () => {
        const l = VIES.coccinelle.stades.larve[0];
        return `<p>La coccinelle à sept points va beaucoup plus vite. De l'œuf à l'adulte, il faut environ <b>${n('coccinelleCycle', 0)} semaines</b> ${src('coccinelleCycle')} :</p>
        <ul><li>l'œuf éclôt après environ ${n('coccinelleOeuf', 0)} jours ${src('coccinelleOeuf')} ;</li>
        <li>la nymphe dure environ ${n('coccinelleNymphe', 0)} jours ${src('coccinelleNymphe')} ;</li>
        <li>et la larve ? À toi de l'estimer !</li></ul>
        <div data-hypothese="larve"></div>
        <div data-quand="hypothese-larve" class="cache"><p>Il reste pour la larve : ${n('coccinelleCycle', 0)} × 7 − ${n('coccinelleOeuf', 0)} − ${n('coccinelleNymphe', 0)} = <b>${l} jours</b> environ. Vérifie sur la frise.</p>
        <button class="montre" data-action="temps">Montre-moi le temps qui passe</button></div>
        <p>Sa larve ne ressemble pas du tout à une coccinelle : elle est allongée, grise et orange, et mange des pucerons.</p>
        ${vignettes([['coccinelle-larve', 'La larve de coccinelle'], ['puceron', 'Des pucerons (<i>Aphis fabae</i>)']])}`;
      },
      entree(app, livre) {
        clearInterval(app.minuteur); montrerFrise(app, ['coccinelle'], { titre: 'La vie de la coccinelle' }); app.corps.append(el('button', { class: 'principal', onclick: () => temps(app) }, '▶ Faire passer le temps'));
        masquerContenu(app.corps, true); // la frise et les cartes donnent la durée de la larve : floues jusqu'au verrou
        placerHypothese(livre, {
          id: 'larve', question: 'Combien de jours dure la larve de la coccinelle ?',
          rappel: [`De l'œuf à l'adulte : environ ${n('coccinelleCycle', 0)} semaines (une semaine = 7 jours).`, `L'œuf : environ ${n('coccinelleOeuf', 0)} jours. La nymphe : environ ${n('coccinelleNymphe', 0)} jours.`],
          nombre: { min: 0, max: 50, pas: 1, depart: 10, unite: 'jours' }, tolerance: 3,
          pourquoi: [
            { v: 'calcul', t: 'Le total en jours, moins l\'œuf, moins la nymphe', juste: true },
            { v: 'semaines', t: `${n('coccinelleCycle', 0)} semaines, moins les deux autres`, retour: `Attention aux unités : ${n('coccinelleCycle', 0)} semaines, c'est ${v('coccinelleCycle') * 7} jours. On ne peut retirer des jours qu'à des jours.` },
          ],
          reponse: VIES.coccinelle.stades.larve[0],
          expliquer: (r) => `${n('coccinelleCycle', 0)} × 7 = ${v('coccinelleCycle') * 7} jours en tout, moins ${n('coccinelleOeuf', 0)} et ${n('coccinelleNymphe', 0)} : ${r} jours.`,
          reveler: () => masquerContenu(app.corps, false),
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: { temps(app) { temps(app); } },
    },
    {
      chapitre: 'Comparer', titre: 'Les trois sur la même frise',
      texte: () => {
        const p = partLarve('hanneton');
        return `<p>Mettons les trois vies sur la <b>même échelle</b>. La coccinelle devient un tout petit trait !</p>
        ${vignettes([['hanneton', 'Hanneton commun'], ['lucane', 'Lucane cerf-volant'], ['coccinelle', 'Coccinelle à sept points']])}
        <p>Le hanneton : regarde sa ligne sur la frise. Quelle part de sa vie passe-t-il en larve ?</p>
        <div data-hypothese="part"></div>
        <div data-quand="hypothese-part" class="cache"><p>Le calcul : entre <b>${nombre(p[0] * 100, 0)} %</b> et <b>${nombre(p[1] * 100, 0)} %</b> (selon qu'on prend les durées courtes ou longues). Presque toute sa vie, le hanneton est un ver blanc sous terre !</p>
        <div class="encadre retiens">Chez beaucoup de coléoptères, la vraie vie, c'est la larve. L'adulte est une courte fin, faite pour se reproduire.</div></div>
        <button class="montre" data-action="temps">Montre-moi le temps qui passe</button>
        <button class="montre" data-action="zoom">Montre-moi chaque vie zoomée</button>`;
      },
      entree(app, livre) {
        clearInterval(app.minuteur); montrerFrise(app, ['hanneton', 'lucane', 'coccinelle'], { titre: 'Trois vies, même échelle' });
        const p = partLarve('hanneton'), milieu = Math.round(((p[0] + p[1]) / 2) * 100);
        placerHypothese(livre, {
          id: 'part', question: 'Sur 100 jours de la vie d\'un hanneton, combien en passe-t-il en larve ?',
          rappel: [`Œuf : ${n('hannetonOeuf', 0)} semaines. Larve : ${n('hannetonLarve', 0)} ans. Nymphe : ${n('hannetonNymphe', 0)} semaines. Adulte : ${n('hannetonAdulte', 0)} semaines.`, 'Une année, c\'est 52 semaines.'],
          nombre: { min: 0, max: 100, pas: 1, depart: 50, unite: ['jour sur 100', 'jours sur 100'] }, tolerance: 5,
          pourquoi: [
            { v: 'frise', t: 'Sur la frise, la case « larve » prend presque toute la ligne', juste: true },
            { v: 'quart', t: 'Quatre stades, donc environ un quart chacun', retour: 'Les quatre stades n\'ont pas du tout la même durée : 3 à 4 ans de larve contre quelques semaines pour les autres.' },
          ],
          reponse: milieu,
          expliquer: () => `Entre ${nombre(p[0] * 100, 0)} et ${nombre(p[1] * 100, 0)} jours sur 100, selon les durées courtes ou longues.`,
        });
      },
      sortie(app) { clearInterval(app.minuteur); },
      actions: {
        temps(app) { temps(app); },
        zoom(app) { clearInterval(app.minuteur); app.zoom = true; app.zoneFrise.replaceChildren(frise(app, app.ids, { zoom: true })); majCartes(app); app.info(''); },
      },
    },
    {
      chapitre: 'Comparer', titre: 'Pourquoi tant de changements ?',
      texte: `<p>Pourquoi ne pas naître directement en scarabée ?</p>
        <p>Une idée des scientifiques : la larve et l'adulte ne mangent pas la même chose et ne vivent pas au même endroit, donc ils ne se disputent pas la nourriture ${src('competition')}.</p>
        <p>Le ver blanc du hanneton mange des racines sous terre ; le hanneton adulte mange des feuilles d'arbres. La larve de lucane mange du bois mort ; l'adulte boit de la sève et du jus de fruits.</p>`,
      entree(app) { clearInterval(app.minuteur); app.vider(); app.titre('Larve et adulte'); app.corps.append(el('div', { class: 'galerie-ins' }, photo('hanneton-larve', 'Larve de hanneton : mange des racines'), photo('hanneton', 'Hanneton adulte : mange des feuilles'), photo('lucane-larve', 'Larve de lucane : mange du bois mort'), photo('lucane', 'Lucane adulte : boit de la sève'))); },
    },
    {
      chapitre: 'Comparer', titre: 'La métamorphose incomplète',
      texte: `<p>Tous les insectes ne font pas une métamorphose complète. Le <b>criquet</b> n'a que <b>${n('hemimetabole', 0)} stades</b> : œuf, larve, adulte ${src('hemimetabole')}. <b>Pas de nymphe</b> ${src('pasDeNymphe')} !</p>
        <p>Sa larve ressemble déjà à un petit adulte, mais sans ailes ${src('larveRessemble')}. Elle grandit en changeant de peau plusieurs fois (le criquet pèlerin a jusqu'à ${n('criquetMues', 0)} stades de larve ${src('criquetMues')}), et les ailes poussent petit à petit.</p>
        <p>Les savants disent : métamorphose <span class="mot" data-def="« Holo » = entier : métamorphose complète, avec une nymphe (coléoptères, papillons, mouches, abeilles).">holométabole</span> (complète) ou <span class="mot" data-def="« Hémi » = à moitié : métamorphose incomplète, sans nymphe (criquets, punaises, libellules).">hémimétabole</span> (incomplète).</p>
        <button class="montre" data-action="comparer">Montre-moi les deux</button>`,
      entree(app) {
        clearInterval(app.minuteur); app.vider(); app.titre('Complète ou incomplète');
        app.corps.append(el('p', { class: 'etiquette', html: '<b>Incomplète</b> : le criquet pèlerin (3 stades, pas de nymphe)' }), cartesStades('criquet'),
          el('p', { class: 'etiquette', html: '<b>Complète</b> : la coccinelle à sept points (4 stades)' }), cartesStades('coccinelle'));
      },
      actions: {
        comparer(app) {
          clearInterval(app.minuteur); app.vider(); app.titre('Complète ou incomplète <span class="schema-ins">schéma</span>');
          app.corps.append(el('p', { html: '<b>Complète (coléoptère)</b> : œuf → larve → nymphe → adulte' }), cycle(null),
            el('p', { html: '<b>Incomplète (criquet)</b> : œuf → larve (un petit adulte sans ailes, qui mue plusieurs fois) → adulte. Pas de nymphe.' }),
            cartesStades('criquet'));
        },
      },
    },
  ],
};
