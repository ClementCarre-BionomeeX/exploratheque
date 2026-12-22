// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier « La machine à énergie » : on assemble une chaîne de convertisseurs (panneau solaire, batterie, moteur,
// muscles, treuil, bouilloire, LED…) pour atteindre un but, avec le budget en joules et les pertes.
// Démarche : lire le but → monter sa chaîne (chaque maillon doit recevoir la forme que le précédent donne) →
// 🔬 parier combien de joules il faut au départ → on fait couler l'énergie et on compare (diagramme de flèches).
import { el } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
import { appli, grands, nb, joules, mot } from '../commun.js';
import { sankey } from '../sankey.js';
import { forme } from '../formes.js';
import { F, src } from '../faits.js';
import * as C from '../calculs.js';

const milieu = (v) => (v[0] + v[1]) / 2;
// Les sources (le départ de la chaîne) et les convertisseurs. r : rendement choisi (réglage), dit avec sa source.
export const SOURCES = {
  soleil: { icone: '☀️', t: 'lumière du Soleil', f: 'lumiere' },
  biscuit: { icone: '🍪', t: 'biscuits', f: 'chimique' },
  vent: { icone: '🌬️', t: 'vent', f: 'mouvement' },
  barrage: { icone: '🏞️', t: 'eau d\'un lac en hauteur', f: 'hauteur' },
};
export const CONV = [
  { id: 'panneau', icone: '🔆', t: 'panneau solaire', de: 'lumiere', vers: 'electrique', r: 0.20, d: `les meilleurs du commerce dépassent ${F.rPanneau.v} % ; on prend 20 %`, cle: 'rPanneau' },
  { id: 'batterie', icone: '🔋', t: 'batterie (garder pour plus tard)', de: 'electrique', vers: 'electrique', r: milieu(F.rBatterie.v) / 100, d: `${F.rBatterie.v[0]} à ${F.rBatterie.v[1]} % ; on prend 85 %`, cle: 'rBatterie' },
  { id: 'moteur', icone: '⚙️', t: 'moteur électrique', de: 'electrique', vers: 'mouvement', r: 0.80, d: 'un moteur moyen : 80 %', cle: 'rMoteur' },
  { id: 'dynamo', icone: '🚲', t: 'dynamo', de: 'mouvement', vers: 'electrique', r: 0.80, d: 'un moteur qui tourne à l\'envers : 80 % (réglage)', cle: null },
  { id: 'muscles', icone: '💪', t: 'muscles', de: 'chimique', vers: 'mouvement', r: 0.20, d: `${F.rMuscle.v[0]} à ${F.rMuscle.v[1]} % ; on prend 20 %`, cle: 'rMuscle' },
  { id: 'eolienne', icone: '🌀', t: 'éolienne', de: 'mouvement', vers: 'electrique', r: 0.40, d: `jusqu'à ${F.rEolienne.v} % ; on prend 40 %`, cle: 'rEolienne' },
  { id: 'turbine', icone: '🌊', t: 'turbine de barrage', de: 'hauteur', vers: 'electrique', r: 0.90, d: 'les grandes turbines dépassent 90 % (réglage : 90 %)', cle: null },
  { id: 'treuil', icone: '🪝', t: 'treuil (monter une charge)', de: 'mouvement', vers: 'hauteur', r: 0.90, d: 'un peu de frottement : 90 % (réglage)', cle: null },
  { id: 'led', icone: '💡', t: 'lampe LED', de: 'electrique', vers: 'lumiere', r: 0.50, d: 'les meilleures : plus de la moitié ; on prend 50 %', cle: 'rLed' },
  { id: 'ampoule', icone: '🕯️', t: 'ampoule à filament', de: 'electrique', vers: 'lumiere', r: F.rAmpoule.v / 100, d: `moins de ${F.rAmpoule.v} % ; on prend ${F.rAmpoule.v} %`, cle: 'rAmpoule' },
  { id: 'bouilloire', icone: '🫖', t: 'bouilloire', de: 'electrique', vers: 'chaleur', r: 0.90, d: 'un peu de chaleur part dans l\'air : 90 % (réglage)', cle: null },
];
const conv = (id) => CONV.find((c) => c.id === id);
export const DEFIS = [
  { titre: 'Monter un seau', source: 'biscuit', vers: 'hauteur', but: C.hauteur(10, 3), t: 'Monter un seau d\'eau de <b>10 kg</b> d\'un étage (<b>3 m</b>) avec l\'énergie de biscuits.', solution: ['muscles', 'treuil'] },
  { titre: 'Le thé au soleil', source: 'soleil', vers: 'chaleur', but: C.chaufferEau(1, 80), t: 'Faire bouillir <b>1 litre</b> d\'eau (de 20 °C à 100 °C) avec la lumière du Soleil… le soir, en passant par une batterie.', solution: ['panneau', 'batterie', 'bouilloire'], doit: ['batterie'] },
  { titre: 'Une heure de lumière', source: 'vent', vers: 'lumiere', but: C.energie(F.pLed.v, 3600) * 0.5, t: `Une heure de lumière : celle d'une LED de ${F.pLed.v} W, soit <b>${nb(C.energie(F.pLed.v, 3600) * 0.5)} J de lumière</b>, avec le vent, en passant par une batterie.`, solution: ['eolienne', 'batterie', 'led'], doit: ['batterie'] },
  { titre: 'Le phare du vélo', source: 'biscuit', vers: 'lumiere', but: 1000, t: 'Allumer le phare de ton vélo en pédalant : <b>1 000 J de lumière</b>, avec l\'énergie de biscuits.', solution: ['muscles', 'dynamo', 'led'] },
];
/** Une chaîne est juste si chaque convertisseur reçoit la forme que le précédent donne, et finit sur la bonne forme */
export function valide(depart, ids, vers) {
  let f = depart;
  for (const id of ids) { const c = conv(id); if (!c || c.de !== f) return false; f = c.vers; }
  return ids.length > 0 && f === vers;
}
export const besoin = (but, ids) => C.departPour(but, ids.map((id) => conv(id).r));

function atelier(app, livre, k) {
  app.vider();
  const libre = k === null;
  let d = libre ? { ...DEFIS[0], titre: 'Atelier libre', source: livre.lire('libre-source', 'soleil'), vers: null, but: 1000, t: 'Choisis une source, monte n\'importe quelle chaîne : on calcule où vont 1 000 J.' } : DEFIS[k];
  app.titre(libre ? '🔧 Atelier libre' : `🔧 Défi ${k + 1} : ${d.titre}`);
  const ids = [];
  let fige = false;
  const enonce = el('div', { class: 'defi-en' });
  const zone = el('div', { class: 'chaine-en' });
  const palette = el('div', { class: 'palette-en' });
  const etat = el('div', { class: 'note-en' });
  const resultat = el('div');
  const zoneHyp = el('div');
  const choixSource = libre ? el('div', { class: 'rangee-en' }, ...Object.entries(SOURCES).map(([id, x]) => el('button', { 'data-source': id, onclick: () => { if (fige) return; d.source = id; livre.garder('libre-source', id); ids.length = 0; dessiner(); } }, `${x.icone} ${x.t}`))) : null;
  function finForme() { let f = SOURCES[d.source].f; for (const id of ids) { const c = conv(id); if (c.de !== f) return null; f = c.vers; } return f; }
  function dessiner() {
    const s0 = SOURCES[d.source];
    enonce.innerHTML = `${d.t}<br><span class="note-en">Départ : ${s0.icone} ${s0.t} (${forme(s0.f).nom})${d.vers ? ` · but : ${forme(d.vers).icone} ${forme(d.vers).nom}, ${joules(d.but)}` : ''}</span>`;
    let f = s0.f, casse = false;
    zone.replaceChildren(el('span', { class: 'maillon-en' }, el('span', { class: 'icone-en' }, s0.icone), s0.t),
      ...ids.flatMap((id) => { const c = conv(id); const faux = casse || c.de !== f; if (faux) casse = true; else f = c.vers; return [el('span', { class: 'fleche-en' }, '→'), el('span', { class: `maillon-en${faux ? ' faux' : ''}` }, el('span', { class: 'icone-en' }, c.icone), c.t, el('small', {}, `${forme(c.de).icone} → ${forme(c.vers).icone} · ${nb(c.r * 100)} %`))]; }),
      el('span', { class: 'fleche-en' }, d.vers ? `→ ${forme(d.vers).icone} ?` : '→ ?'));
    palette.replaceChildren(...CONV.map((c) => el('button', { disabled: fige || ids.length >= 6, 'data-conv': c.id, title: c.d, onclick: () => { ids.push(c.id); dessiner(); } }, el('span', { class: 'icone-en' }, c.icone), c.t, el('small', {}, `${forme(c.de).icone} → ${forme(c.vers).icone}`))),
      el('button', { disabled: fige || !ids.length, onclick: () => { ids.pop(); dessiner(); } }, el('span', { class: 'icone-en' }, '⌫'), 'enlever'));
    if (choixSource) for (const b of choixSource.querySelectorAll('button')) { b.disabled = fige; b.setAttribute('aria-pressed', String(b.dataset.source === d.source)); }
    const fin = finForme();
    const manque = (d.doit || []).filter((id) => !ids.includes(id));
    etat.textContent = casse ? '⚠️ Un maillon (en rouge) ne reçoit pas la bonne forme d\'énergie : enlève-le.' : !ids.length ? 'Touche des convertisseurs pour monter ta chaîne.' : d.vers && fin !== d.vers ? `Ta chaîne donne pour l'instant de l'énergie ${forme(fin).nom} ; il faut arriver à ${forme(d.vers).nom}.` : manque.length ? `Il manque encore : ${manque.map((id) => `${conv(id).icone} ${conv(id).t}`).join(', ')} (le défi le demande).` : '✅ Ta chaîne est complète. Fais ton hypothèse ci-dessous.';
  }
  const h = hypothese({
    livre, id: libre ? 'machine-libre' : `machine-${k}`, memoire: false, rejouer: '↺ Essayer une autre chaîne',
    question: libre ? 'Sur 1 000 J au départ, combien de joules arriveront au bout de ta chaîne ?' : 'Pour TA chaîne, combien de joules faut-il au départ ?',
    rappel: ['Chaque convertisseur garde sa part de ce qu\'il reçoit (le % sous son nom).', 'On multiplie les parts : 20 % puis 50 %, c\'est 10 %.'],
    nombre: libre ? { min: 1, max: 1000, echelle: 'log', unite: 'joules', depart: 100 } : { min: 10, max: 1e9, echelle: 'log', unite: 'joules', depart: d.but * 3 },
    pourquoi: [{ v: 'multiplier', t: 'Je multiplie les rendements, puis je divise le but par ce total', juste: true }, { v: 'ajouter', t: 'J\'ajoute les pertes de chaque appareil', retour: 'Chaque appareil perd une part de ce qu\'IL reçoit : les pertes se multiplient, elles ne s\'ajoutent pas.' }],
    pret: () => {
      if (!valide(SOURCES[d.source].f, ids, d.vers ?? finForme())) return 'Monte d\'abord une chaîne complète et juste (le message sous la chaîne t\'aide).';
      const manque = (d.doit || []).filter((id) => !ids.includes(id));
      return manque.length ? `Le défi demande de passer par : ${manque.map((id) => `${conv(id).icone} ${conv(id).t}`).join(', ')}.` : true;
    },
    reponse: () => (libre ? C.chaine(1000, ids.map((id) => conv(id).r)).fin : besoin(d.but, ids)),
    reveler: () => {
      fige = true; dessiner();
      const depart = libre ? 1000 : besoin(d.but, ids);
      const S = sankey({ t: SOURCES[d.source].t, v: depart }, ids.map((id, i) => ({ t: conv(id).t, icone: conv(id).icone, r: conv(id).r, utile: i === ids.length - 1 ? (libre ? forme(conv(id).vers).nom : forme(d.vers).nom) : '' })), { id: 'sankey-atelier' });
      const tot = ids.reduce((a, id) => a * conv(id).r, 1);
      const ideale = libre ? null : besoin(d.but, d.solution);
      resultat.replaceChildren(S.el, grands([['au départ', joules(depart)], ['au bout', joules(depart * tot)], ['perdu en chaleur', joules(depart * (1 - tot))], ['rendement total', `${nb(tot * 100, 1)} %`]]),
        libre ? '' : el('p', { class: 'note-en', html: ids.join() === d.solution.join() ? 'C\'est aussi la chaîne la plus simple que nous avions trouvée.' : `Notre chaîne à nous : ${d.solution.map((id) => conv(id).icone).join(' → ')}, qui demande ${joules(ideale)}. ${besoin(d.but, ids) > ideale * 1.001 ? 'La tienne a plus de maillons ou de moins bons rendements : chaque maillon de plus coûte des pertes.' : 'La tienne fait aussi bien ou mieux !'}` }),
        !libre && d.source === 'biscuit' ? el('p', { class: 'note-en', html: `En biscuits : ${nb(depart / C.KCAL, 1)} kilocalories (1 kcal = ${nb(C.KCAL)} J ${src('kcal')}).` }) : '');
      if (!libre) livre.reussir(`defi-${k}`);
      livre.signaler('fini');
    },
    recommencer: () => { fige = false; resultat.replaceChildren(); dessiner(); },
  });
  zoneHyp.append(h.el);
  app.corps.append(...[enonce, choixSource, zone, etat, palette, zoneHyp, resultat].filter(Boolean));
  dessiner();
  app.machine = {
    h, ids,
    poser(t) { if (fige) return; ids.length = 0; ids.push(...t); dessiner(); },
    poserSolution() { if (!fige) { ids.length = 0; ids.push(...(libre ? ['panneau', 'led'] : d.solution)); if (libre) d.source = 'soleil'; dessiner(); } },
    testerSolution() {
      for (const x of DEFIS) { if (!valide(SOURCES[x.source].f, x.solution, x.vers)) return `solution de « ${x.titre} » invalide`; }
      if (valide(SOURCES.biscuit.f, ['panneau'], 'hauteur')) return 'une chaîne fausse est acceptée';
      return true;
    },
  };
}

export default {
  titre: 'La machine à énergie',
  // Sur téléphone (commun/telephone.js) : la machine d'un côté, le défi et l'hypothèse de l'autre ; le tableau en pages
  telephonePanneaux: [
    { nom: '⚙️ Machine', el: '.corps-en > .chaine-en, .corps-en > .note-en, .corps-en > .palette-en, .corps-en > .tableau-en' },
    { nom: '🎯 Défi', el: '.corps-en > .defi-en, .corps-en > div:has(> .hypothese)' },
  ],
  telephoneGalerie: { el: '.tableau-en', entete: true },
  sousTitre: 'l\'atelier des chaînes de convertisseurs',
  appliLarge: true,
  monter(zone) { return appli(zone); },
  pages: [
    {
      chapitre: 'Les règles',
      titre: 'Comment marche l\'atelier',
      texte: `<p>Dans chaque défi, tu as un <b>but</b> (monter un seau, chauffer de l'eau, éclairer…) et une <b>source</b> d'énergie imposée.</p>
        <ol><li>Monte une chaîne de convertisseurs : chacun doit recevoir la forme d'énergie que le précédent donne (comme dans <a href="livre.html?l=energie/transformations">Rien ne se perd</a>) ;</li>
        <li>🔬 fais ton hypothèse : combien de joules faut-il au départ ? Chaque convertisseur garde seulement une part (son rendement, livre <a href="livre.html?l=energie/rendement">Où va l'énergie perdue ?</a>) ;</li>
        <li>on fait couler l'énergie, et on compare.</li></ol>
        <p>À droite, les convertisseurs et leurs rendements, avec d'où viennent les nombres.</p>`,
      entree(app) {
        app.vider(); app.titre('Les convertisseurs de l\'atelier');
        app.corps.append(el('table', { class: 'tableau-en' }, el('tr', {}, el('th', {}, 'convertisseur'), el('th', {}, 'reçoit → donne'), el('th', {}, 'garde'), el('th', {}, 'd\'où vient ce nombre')),
          ...CONV.map((c) => el('tr', {}, el('td', {}, `${c.icone} ${c.t}`), el('td', {}, `${forme(c.de).icone} → ${forme(c.vers).icone}`), el('td', {}, `${nb(c.r * 100)} %`), el('td', { html: `${c.d} ${c.cle ? src(c.cle) : ''}` })))));
      },
    },
    ...DEFIS.map((d, k) => ({
      chapitre: 'Les défis',
      titre: `Défi ${k + 1} : ${d.titre}`,
      texte: `<p>${d.t}</p><p>Monte ta chaîne à droite, puis fais ton hypothèse sous la chaîne.</p>
        <button class="montre" data-action="solution">Montre-moi une chaîne qui marche</button>
        <div data-quand="fini" class="cache"><p>Regarde le diagramme : la flèche verte est ton but ; toutes les flèches rouges sont de la chaleur. Essaie une autre chaîne (ou un autre convertisseur, comme l'ampoule à filament) et compare !</p></div>`,
      entree(app, livre) { atelier(app, livre, k); },
      actions: { solution: (app) => app.machine.poser(d.solution) },
    })),
    {
      chapitre: 'Libre',
      titre: 'L\'atelier libre',
      texte: `<p>Plus de but imposé : choisis une source, monte la chaîne que tu veux (même farfelue : un panneau solaire qui charge une batterie qui fait tourner un moteur qui fait tourner une dynamo…) et devine combien des 1 000 J du départ arrivent au bout.</p>
        <p>Tu verras que chaque maillon en plus « coûte » de la chaleur : c'est pour ça que les ingénieurs cherchent les chaînes les plus <b>courtes</b>.</p>`,
      entree(app, livre) { atelier(app, livre, null); },
    },
  ],
};
