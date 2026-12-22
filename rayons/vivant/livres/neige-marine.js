// SPDX-License-Identifier: LGPL-3.0-or-later
// La neige marine : la nourriture qui tombe de la surface. De 100 g fabriqués en haut, combien arrivent en bas ?
// Calcul : 10 % quittent la couche de surface (vers 100 m), puis la courbe de Martin (b = 0,86).
import { el, hasardGraine } from '../../../commun/outils.js';
import { F, neige, profondeurFlocon, nb, zoneA } from '../abysses/abysses-calculs.js';
import { carteEspece, photoLivre, sources, vig, voiler } from '../abysses/abysses-ui.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';

export const NIVEAUX = [0, 100, 200, 500, 1000, 2000, 4000, 6000];
const W = 260, H = 520;
// échelle du dessin : 0-1 000 m sur 60 % de la hauteur, puis plus serré
const yDe = (z, fond) => z <= 1000 ? 20 + z / 1000 * 0.6 * (H - 40) : 20 + 0.6 * (H - 40) + (z - 1000) / (fond - 1000) * 0.4 * (H - 40);

/** Qui mange la neige, étage par étage (chaque maillon vient d'une source citée) */
export const CHAINES = [
  { max: 200, titre: 'Surface (zone du soleil)', maillons: ['algues microscopiques (font la nourriture avec le Soleil)', 'petit plancton animal', 'poissons-lanternes (la nuit)'], especes: ['poissons-lanternes'], faits: ['epi_vie', 'lanternes_mangent'] },
  { max: 1000, titre: 'Zone du crépuscule', maillons: ['neige marine', 'calmar vampire', '…'], especes: ['calmar-vampire', 'poissons-lanternes'], faits: ['neige_mangee_1000'] },
  { max: 4000, titre: 'Zone de minuit', maillons: ['neige marine', 'la plupart des animaux d\'ici', 'leurs chasseurs (baudroie…)'], especes: ['baudroie-abyssale'], faits: ['neige_bathy'] },
  { max: 99999, titre: 'Le fond', maillons: ['ce qui tombe : neige, cadavres', 'charognards (isopode géant)', 'chasseurs à l\'affût (poisson tripode)'], especes: ['isopode-geant', 'poisson-tripode'], faits: ['isopode_charognard'] },
];

function monter(zone, livre) {
  const etat = { z: 1000, export: F('neige_sortie_surface'), fond: 4000, flocons: [], arrives: 0, lances: 0 };
  const canvas = el('canvas', { width: W, height: H, 'aria-label': 'La neige qui tombe' });
  const ctx = canvas.getContext('2d');
  const niveaux = el('div', {});
  const curZ = el('input', { type: 'range', min: 0, max: 6000, step: 50, value: etat.z, oninput: () => { etat.z = Number(curZ.value); maj(); } });
  const curE = el('input', { type: 'range', min: F('neige_export_min'), max: F('neige_export_max'), step: 1, value: etat.export, oninput: () => { etat.export = Number(curE.value); maj(); } });
  const lireZ = el('b', {}), lireE = el('b', {}), resultat = el('p', {}), chaine = el('div', { class: 'aby-neige-chaine' });
  const lecture = zoneLecture('Touche une barre pour lire combien de grammes arrivent à cette profondeur.');
  const lireBarres = commentLire('neige-barres', 'les barres des grammes', [
    'On part de <b>100 g</b> de nourriture fabriqués par les algues en surface.',
    'Chaque ligne est une <b>profondeur</b>, écrite à gauche en mètres (m). Les profondeurs ne sont pas espacées pareil : 0, 100, 200, 500, 1 000, 2 000, 4 000 et 6 000 m.',
    'La barre bleue montre combien de ces 100 g <b>arrivent</b> à cette profondeur : barre pleine = 100 g, barre à moitié = 50 g. Le nombre exact est écrit à droite, en grammes (g).',
    'En dessous de 1 g, la barre serait presque invisible : on dessine quand même un <b>petit trait</b> pour qu\'on la voie. Lis alors le nombre à droite (par exemple 0,45 g).',
    'La ligne surlignée en jaune est la profondeur choisie avec le curseur.']);
  const lireNeige = commentLire('neige-flocons', 'le dessin de la neige', [
    'C\'est la mer <b>vue de côté</b> : la surface en haut, le fond (vers 4 000 m) en bas, en marron.',
    'Les lignes fines donnent la profondeur en mètres. Attention : de 0 à 1 000 m, le dessin est étiré ; plus bas, il est <b>plus serré</b>.',
    'Chaque point blanc est un <b>flocon</b>. Un point jaune qui clignote : un flocon mangé en route.',
    'En bas, le compteur dit combien de flocons sur 100 sont <b>arrivés au fond</b>.']);
  const bLacher = el('button', { class: 'principal', onclick: () => app.lacher() }, '❄ Lâcher 100 flocons');
  // ce qui donne la réponse (les flocons, les grammes) : voilé tant que l'hypothèse de la page n'est pas verrouillée
  const voileNeige = el('div', { class: 'aby-neige-vue' }, lireNeige, canvas, el('div', { class: 'rangee', style: { marginTop: '.4em' } }, bLacher));
  const voileGrammes = el('div', { class: 'aby-neige-grammes' }, resultat, lireBarres, el('div', { class: 'aby-niveau aby-entete' }, el('span', {}, 'profondeur'), el('span', {}, 'grammes qui arrivent (sur 100 g)'), el('span', {}, '')), niveaux, lecture);
  zone.append(el('div', { class: 'titre-appli' }, 'Il neige dans la mer'),
    el('div', { class: 'aby-neige' },
      voileNeige,
      el('div', {},
        el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Profondeur regardée : ', lireZ), curZ),
        el('div', { class: 'aby-trait' }, el('span', { class: 'etiquette' }, 'Part qui quitte la surface : ', lireE, ' (selon les endroits, entre ', `${F('neige_export_min')} et ${F('neige_export_max')} %`, ')'), curE),
        voileGrammes, chaine)),
    sources('neige_sortie_surface', 'neige_export_min', 'martin_b', 'neige_fond', 'neige_semaines'));

  function maj() {
    curZ.value = etat.z; curE.value = etat.export;
    lireZ.textContent = `${nb(etat.z)} m`; lireE.textContent = `${etat.export} %`;
    const g = neige(etat.z, 100, etat.export);
    resultat.innerHTML = `Sur <b>100 g</b> de nourriture fabriqués en surface, il en arrive environ <b>${nb(g, g < 1 ? 2 : 1)} g</b> à ${nb(etat.z)} m (${zoneA(etat.z).surnom}).`;
    niveaux.replaceChildren(...NIVEAUX.map((z) => {
      const v = neige(z, 100, etat.export);
      const phrase = `Sur 100 g fabriqués en surface, environ <b>${nb(v, v < 1 ? 2 : 1)} g</b> arrivent à ${nb(z)} m${z === 0 ? ' (en surface, rien n\'est encore parti : tout est là)' : ''}. ${v < 1 ? 'C\'est moins d\'un gramme : la barre est juste un petit trait.' : `La barre remplit ${nb(v, 0)} % de sa place.`}`;
      return lisible(el('div', { class: `aby-niveau ${Math.abs(z - etat.z) < 1 ? 'ici' : ''}` },
        el('span', {}, `${nb(z)} m`),
        el('div', { class: 'aby-barre' }, el('i', { style: { width: `${Math.max(v, 0.6)}%`, background: 'var(--accent)' } })),
        el('span', {}, `${nb(v, v < 1 ? 2 : 1)} g`)), phrase, lecture);
    }));
    const c = CHAINES.find((x) => etat.z < x.max);
    chaine.replaceChildren(el('h4', {}, `Qui mange ici ? ${c.titre}`),
      el('div', { class: 'aby-chaine' }, ...c.maillons.flatMap((m, i) => [i ? el('span', {}, '→') : null, el('b', {}, m)])),
      ...c.especes.map((id) => carteEspece(id, { faits: 1 })));
    livre.signaler('z', { z: etat.z, g, export: etat.export });
  }

  // ---- l'animation des flocons ----
  const h = hasardGraine(3);
  let anim = 0;
  function image(signaler = true) {
    ctx.fillStyle = '#041020'; ctx.fillRect(0, 0, W, H);
    // dégradé de lumière en haut
    const gr = ctx.createLinearGradient(0, 0, 0, yDe(1000, etat.fond));
    gr.addColorStop(0, '#2b6fa8'); gr.addColorStop(1, 'rgba(4,16,32,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, yDe(1000, etat.fond));
    ctx.fillStyle = '#5a4630'; ctx.fillRect(0, yDe(etat.fond, etat.fond), W, H);
    ctx.font = '11px sans-serif';
    for (const z of [0, 100, 200, 500, 1000, 2000, 3000, 4000]) {
      const y = yDe(z, etat.fond);
      ctx.strokeStyle = '#ffffff33'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      ctx.fillStyle = '#ffffffaa'; ctx.fillText(`${nb(z)} m`, 4, y - 2);
    }
    let vivants = 0;
    for (const f of etat.flocons) {
      if (f.mort) continue;
      f.z += f.v;
      if (f.z >= f.fin) { f.mort = true; if (f.fin >= etat.fond) etat.arrives++; else f.mange = 8; }
      vivants++;
      ctx.fillStyle = '#ffffffdd'; ctx.beginPath(); ctx.arc(f.x, yDe(Math.min(f.z, etat.fond), etat.fond), 2.2, 0, 7); ctx.fill();
    }
    for (const f of etat.flocons) if (f.mange > 0) { f.mange--; ctx.fillStyle = '#ffcc66'; ctx.beginPath(); ctx.arc(f.x, yDe(f.fin, etat.fond), 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`Arrivés au fond : ${etat.arrives} sur ${etat.lances}`, 8, H - 8);
    if (vivants) anim = requestAnimationFrame(() => image());
    else { anim = 0; if (signaler) livre.signaler('fin', { arrives: etat.arrives, lances: etat.lances }); }
  }
  const app = {
    etat,
    regler(o) { Object.assign(etat, o); maj(); },
    lacher(n = 100) {
      etat.flocons = []; etat.arrives = 0; etat.lances = n;
      for (let i = 0; i < n; i++) {
        const fin = Math.min(etat.fond, profondeurFlocon(h(), etat.export));
        etat.flocons.push({ x: 20 + h() * (W - 40), z: -h() * 400, v: 6 + h() * 4, fin });
      }
      if (!anim) anim = requestAnimationFrame(() => image());
    },
    arreter() { cancelAnimationFrame(anim); anim = 0; },
    voiler(oui = true) { voiler(voileNeige, oui); voiler(voileGrammes, oui); },
    // état d'un chargement neuf : plus de flocons en route, curseurs du départ (sans prévenir le texte que la neige est finie)
    effacer() {
      app.arreter();
      app.voiler(false);
      Object.assign(etat, { flocons: [], arrives: 0, lances: 0 });
      app.regler({ z: 1000, export: F('neige_sortie_surface') });
      image(false);
    },
  };
  maj(); image();
  return app;
}

const g = (z) => neige(z);
const livreNeige = {
  titre: 'La neige marine',
  sousTitre: 'la nourriture qui tombe du ciel… de la mer',
  monter,
  // sur téléphone : un panneau à la fois (commun/telephone.js)
  telephonePanneaux: [
    { nom: '❄️ La neige', el: '.aby-neige-vue', remplir: 'canvas' },
    { nom: '🎚️ Réglages', el: '.aby-neige .aby-trait, .appli > details.aby-sources' },
    { nom: '📊 Grammes', el: '.aby-neige-grammes' },
    { nom: '🐟 Qui mange ?', el: '.aby-neige-chaine' },
  ],
  // les huit profondeurs, et les animaux de la chaîne : feuilletés ◀ ▶ si l'écran est trop petit
  telephoneGalerie: { el: '.aby-neige-grammes > div:has(> .aby-niveau:nth-child(4)), .aby-neige-chaine' },
  actions: {
    regler(app, livre, d) { app.regler(JSON.parse(d.etat)); },
    lacher(app) { app.lacher(); },
  },
  pages: [
    {
      chapitre: 'La neige', titre: 'Il neige dans la mer',
      texte: `<p>Dans les profondeurs, pas de lumière, donc pas d'algues : personne ne peut fabriquer de nourriture avec le Soleil. Alors d'où vient la nourriture ?</p>
        <p>Elle <b>tombe d'en haut</b> ! Des morceaux d'algues, des restes d'animaux morts, des crottes… tout ça descend lentement, comme de la neige. Les flocons se collent entre eux et peuvent atteindre plusieurs centimètres. Ils voyagent pendant des <b>semaines</b> avant d'arriver au fond.</p>
        <p class="aby-note">Mot savant : la <i>neige marine</i> ; les débris s'appellent des <i>détritus</i>.</p>`,
      entree(app, livre) { livre.zoneTexte.append(photoLivre('neige', { classe: 'moyenne' })); },
    },
    {
      chapitre: 'La neige', titre: '100 g en surface…',
      texte: () => `${vig('diatomees')}<p>Imagine que les algues de la surface fabriquent <b>100 g</b> de nourriture.</p>
        <div data-hypothese="sortie"></div>
        <div data-quand="hypothese-sortie" class="cache"><p>Presque tout est mangé tout de suite, en haut. Seulement environ <b>${F('neige_sortie_surface')} %</b> quittent la couche de surface : il reste ${nb(g(F('martin_reference')))} g vers ${F('martin_reference')} m.</p>
        <button class="montre" data-action="lacher">Montre-moi : lâche 100 flocons</button></div>
        <div data-quand="fin" class="cache"><p>Tu as vu ? La plupart des flocons s'arrêtent (point orange) : quelqu'un les a mangés, ou des bactéries les ont dévorés en route.</p></div>`,
      entree(app, livre) {
        app.regler({ z: 100, export: F('neige_sortie_surface') });
        app.voiler();
        placerHypothese(livre, {
          id: 'sortie', question: `Sur ces 100 g, combien de grammes quittent la couche de surface et descendent sous ${F('martin_reference')} m ?`,
          rappel: ['En haut, la vie grouille : plancton, petits poissons, bactéries… et tout le monde mange.', 'Ce qui n\'est pas mangé finit par couler.'],
          nombre: { min: 0, max: 100, pas: 1, depart: 50, unite: 'g', reperes: [{ v: 1, t: '1 g' }, { v: 10, t: '10 g' }, { v: 50, t: '50 g' }, { v: 90, t: '90 g' }] },
          tolerance: 8,
          pourquoi: [
            { v: 'mange', t: 'Presque tout est mangé tout de suite, en haut', juste: true },
            { v: 'coule', t: 'La nourriture est lourde : elle coule presque toute', retour: 'Elle coule lentement, pendant des semaines : en route, presque tout est mangé.' },
          ],
          reponse: g(F('martin_reference')),
          reveler: () => { app.voiler(false); },
        });
      },
    },
    {
      chapitre: 'La neige', titre: 'La courbe de Martin',
      texte: () => `<p>En 1987, l'océanographe John Martin a mesuré la neige qui tombe avec des <span class="mot" data-def="De grands entonnoirs accrochés à différentes profondeurs, qui récoltent ce qui tombe.">pièges à sédiments</span>. Sa règle, en mots simples :</p>
        <div class="encadre"><b>Chaque fois que la profondeur est multipliée par 10, il ne reste qu'environ ${nb(Math.pow(10, -F('martin_b')) * 100)} % de la neige.</b></div>
        <div data-hypothese="martin"></div>
        <div data-quand="hypothese-martin" class="cache"><p>Entre ${F('martin_reference')} m et ${nb(F('zone_meso_max'))} m, environ ${F('martin_baisse_1000')} % de la neige disparaît. La plus grosse part est mangée dans le premier kilomètre.</p>
        <button class="montre" data-action="regler" data-etat='{"z":1000}'>Montre-moi à 1 000 m</button></div>
        <p class="aby-note">Pour les curieux : la formule est F(z) = F(100) × (z ÷ 100)<sup>−${String(F('martin_b')).replace('.', ',')}</sup>. Le nombre ${String(F('martin_b')).replace('.', ',')} est une moyenne : il change un peu d'un océan à l'autre.</p>`,
      entree(app, livre) {
        app.voiler();
        placerHypothese(livre, {
          id: 'martin', question: `Avec la règle de Martin, combien de grammes arrivent à ${nb(1000)} m ?`,
          rappel: [`Vers ${F('martin_reference')} m, il reste ${nb(g(F('martin_reference')))} g.`, `Profondeur × 10 → il ne reste qu'environ ${nb(Math.pow(10, -F('martin_b')) * 100)} % de la neige.`],
          nombre: { min: 0.01, max: 100, echelle: 'log', depart: 5, unite: 'g', format: (v) => nb(v, v < 1 ? 2 : 1), reperes: [{ v: 0.1, t: '0,1 g' }, { v: 1, t: '1 g' }, { v: 10, t: '10 g' }] },
          tolerance: 1.6,
          pourquoi: [
            { v: 'regle', t: `${nb(1000)} m, c'est 10 fois ${F('martin_reference')} m : il reste environ ${nb(Math.pow(10, -F('martin_b')) * 100)} % de ${nb(g(F('martin_reference')))} g`, juste: true },
            { v: 'moitie', t: 'Il en reste à peu près la moitié', retour: `La moitié, c'est 50 % : la règle dit qu'il n'en reste que ${nb(Math.pow(10, -F('martin_b')) * 100)} %.` },
          ],
          reponse: g(1000),
          expliquer: () => `${nb(g(F('martin_reference')))} g × ${nb(Math.pow(10, -F('martin_b')) * 100)} % ≈ <b>${nb(g(1000), 1)} g</b>.`,
          reveler: () => { app.voiler(false); app.regler({ z: 1000 }); },
        });
      },
    },
    {
      chapitre: 'La neige', titre: 'Ce qui arrive au fond',
      texte: () => `<div data-hypothese="fond"></div>
        <div data-quand="hypothese-fond" class="cache"><p>Au fond d'une plaine abyssale, vers ${nb(4000)} m, notre calcul donne environ <b>${nb(g(4000), 2)} g</b> sur les 100 g du départ : moins d'un demi-gramme !</p>
        <p>Les océanographes disent la même chose : en moyenne, moins de ${String(F('neige_fond')).replace('.', ',')} % de ce qui est fabriqué en surface arrive au fond.</p>
        <button class="montre" data-action="regler" data-etat='{"z":4000}'>Montre-moi à 4 000 m</button>
        <div class="encadre defi">Lâche 100 flocons plusieurs fois et compte combien arrivent au fond. Pourquoi ce n'est pas toujours le même nombre ?</div>
        <div data-quand="fin" class="cache"><p>C'est le <b>hasard</b> : chaque flocon a une petite chance d'arriver en bas. En moyenne, ça fait ${nb(g(4000), 1)} sur 100, mais un jour 0, un autre 2… Comme des dés !</p></div></div>`,
      entree(app, livre) {
        app.voiler();
        placerHypothese(livre, {
          id: 'fond', question: `Et au fond d'une plaine abyssale, vers ${nb(4000)} m : combien de grammes sur les 100 g du départ ?`,
          rappel: [`À ${nb(1000)} m, il reste ${nb(g(1000), 1)} g.`, `Profondeur × 10 → il reste environ ${nb(Math.pow(10, -F('martin_b')) * 100)} %. Mais ${nb(4000)} m, ce n'est que 4 fois ${nb(1000)} m.`],
          nombre: { min: 0.001, max: 100, echelle: 'log', depart: 1, unite: 'g', format: (v) => nb(v, v < 0.1 ? 3 : v < 1 ? 2 : 1), reperes: [{ v: 0.01, t: '0,01 g' }, { v: 0.1, t: '0,1 g' }, { v: 1, t: '1 g' }] },
          tolerance: 1.8,
          pourquoi: [
            { v: 'moins', t: 'Moins qu\'à 1 000 m, mais pas 10 fois moins (ce n\'est que 4 fois plus profond)', juste: true },
            { v: 'rien', t: 'Plus rien du tout', retour: 'Presque rien… mais pas zéro : c\'est ce peu de neige qui nourrit les animaux du fond.' },
          ],
          reponse: g(4000),
          reveler: () => { app.voiler(false); app.regler({ z: 4000 }); },
        });
      },
    },
    {
      chapitre: 'Manger', titre: 'Qui mange la neige ?',
      texte: `<p>Bouge la profondeur et regarde la <b>chaîne alimentaire</b> de chaque étage (en bas de l'appli) :</p>
        <ul><li><b>En haut</b>, les algues fabriquent la nourriture ; le petit plancton les mange ; les poissons-lanternes remontent la nuit pour manger le plancton.</li>
        <li><b>Dans le crépuscule</b>, beaucoup de neige est mangée. Le calmar vampire, malgré son nom, se nourrit de neige marine.</li>
        <li><b>Dans la zone de minuit</b>, la plupart des animaux vivent de la neige qui tombe… ou mangent ceux qui en mangent.</li>
        <li><b>Au fond</b>, les charognards comme l'isopode géant mangent les restes d'animaux morts qui tombent.</li></ul>
        <button class="montre" data-action="regler" data-etat='{"z":600}'>Montre-moi le crépuscule</button>
        <button class="montre" data-action="regler" data-etat='{"z":5000}'>Montre-moi le fond</button>${vig('diatomees', 'copepode', 'poissons-lanternes', 'calmar-vampire', 'isopode-geant')}`,
    },
    {
      chapitre: 'Manger', titre: 'Ça dépend des endroits',
      texte: () => `<p>Les ${F('neige_sortie_surface')} % qui quittent la surface sont une moyenne. Selon les endroits, c'est entre <b>${F('neige_export_min')} %</b> et <b>${F('neige_export_max')} %</b>.</p>
        <div data-hypothese="riche"></div>
        <div data-quand="hypothese-riche" class="cache"><p>Bouge le deuxième curseur : avec ${F('neige_export_max')} %, il arrive ${nb(neige(4000, 100, F('neige_export_max')), 1)} g à ${nb(4000)} m ; avec ${F('neige_export_min')} %, seulement ${nb(neige(4000, 100, F('neige_export_min')), 2)} g.</p>
        <button class="montre" data-action="regler" data-etat='{"export":40,"z":4000}'>Montre-moi un endroit très riche</button></div>
        <p>Voilà pourquoi la vie du fond est si différente d'un endroit à l'autre. Et pourquoi un gros repas qui tombe d'un coup, comme <a href="livre.html?l=vivant/chute-de-baleine">une baleine morte</a>, est une fête pour des dizaines d'années !</p>`,
      entree(app, livre) {
        app.voiler();
        placerHypothese(livre, {
          id: 'riche', question: `Dans un endroit très riche, ${F('neige_export_max')} % quittent la surface (au lieu de ${F('neige_sortie_surface')} %). Combien de grammes arrivent alors à ${nb(4000)} m ?`,
          rappel: [`Avec ${F('neige_sortie_surface')} % qui quittent la surface : ${nb(g(4000), 2)} g à ${nb(4000)} m.`, 'En dessous, la règle de Martin est la même partout.'],
          nombre: { min: 0.01, max: 100, echelle: 'log', depart: 1, unite: 'g', format: (v) => nb(v, v < 1 ? 2 : 1), reperes: [{ v: 0.1, t: '0,1 g' }, { v: 1, t: '1 g' }, { v: 10, t: '10 g' }] },
          tolerance: 1.5,
          pourquoi: [
            { v: 'fois', t: `${F('neige_export_max') / F('neige_sortie_surface')} fois plus au départ, donc ${F('neige_export_max') / F('neige_sortie_surface')} fois plus à l'arrivée`, juste: true },
            { v: 'pareil', t: 'Pareil : au fond, presque tout est mangé de toute façon', retour: `La même part est mangée en route ; s'il part ${F('neige_export_max') / F('neige_sortie_surface')} fois plus de neige, il en arrive ${F('neige_export_max') / F('neige_sortie_surface')} fois plus.` },
          ],
          reponse: neige(4000, 100, F('neige_export_max')),
          expliquer: () => `${nb(g(4000), 2)} g × ${F('neige_export_max') / F('neige_sortie_surface')} ≈ <b>${nb(neige(4000, 100, F('neige_export_max')), 1)} g</b>.`,
          reveler: () => { app.voiler(false); app.regler({ export: F('neige_export_max'), z: 4000 }); },
        });
      },
    },
    {
      chapitre: 'Manger', titre: 'Ce qu\'il faut retenir',
      texte: () => `<div class="encadre retiens"><ul>
        <li>Dans le noir, pas d'algues : la nourriture tombe d'en haut, c'est la neige marine.</li>
        <li>Sur 100 g fabriqués en surface, environ ${nb(g(F('martin_reference')))} g quittent la surface, ${nb(g(1000), 1)} g arrivent à ${nb(1000)} m, et ${nb(g(4000), 2)} g au fond d'une plaine abyssale.</li>
        <li>Plus on descend, plus la nourriture est rare : les animaux doivent économiser leur énergie.</li></ul></div>`,
      sortie(app) { app.arreter(); },
    },
  ],
};

// En changeant de page, la neige en train de tomber s'arrête et les curseurs reviennent au départ
// (puis la page règle ce qu'elle veut montrer).
for (const page of livreNeige.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreNeige;
