// SPDX-License-Identifier: LGPL-3.0-or-later
// De la spore au calmar géant : un zoom logarithmique (chaque pas = ×10), de 10 µm à 10 km.
// Hypothèse d'abord (19/12) : le plus grand être vivant et les spores en file se devinent (verrouillé) avant la réponse.
import { el, nombre, echapper } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { chargerEspeces, PLANCHES, adresseFiche, adresseImage, longueur, lienSource, joli } from '../commun/especes.js';
import { REPERES, tailleEnfant } from '../commun/dessins.js';
import { VIGNETTES } from '../commun/vignettes.js';
import { vig, vigRangee } from '../commun/vignettes-especes.js';
import { commentLire, zoneLecture, lisible } from '../../../commun/lire-graphique.js';

// Repères vivants qui ont une vraie photo (vignette) : la spore d'amanite
const PHOTO_REPERE = { spore: 'spores-amanite' };

const ESPECES = await chargerEspeces();
const Z_MIN = -5; const Z_MAX = 4; // largeur de la scène : de 10 µm (10⁻⁵ m) à 10 km (10⁴ m)
const debout = (texte) => /hauteur|debout/.test(texte || '');

/** Tous les objets du zoom : les espèces mesurées + les repères (pièce, bus, spore…) */
export function objetsZoom() {
  const liste = [];
  for (const e of ESPECES) {
    if (e.taille_m) liste.push({ id: e.id, nom: e.nomFr, taille: e.taille_m, debout: debout(e.tailleMesure), mesure: e.tailleMesure, image: e.photo ? adresseImage(e.photo.fichier) : null, icone: PLANCHES[e.planche].icone, espece: e, source: e.valeurs?.taille_m });
    else if (e.surface_km2) liste.push({ id: e.id, nom: `${e.nomFr} (colonie)`, taille: Math.sqrt(e.surface_km2) * 1000, colonie: true, surface: e.surface_km2, image: e.photo ? adresseImage(e.photo.fichier) : null, icone: '🍄', espece: e, source: e.valeurs?.surface_km2 });
  }
  for (const r of REPERES) if (r.zoom) liste.push({ id: r.id, nom: r.nom, taille: r.taille_m, debout: !!r.debout, mesure: r.mesure, icone: r.icone, repere: r, source: r.source, image: VIGNETTES[PHOTO_REPERE[r.id]]?.fichier || null });
  liste.push({ id: 'toi', nom: 'toi', taille: tailleEnfant(), debout: true, icone: '🧒', mesure: 'ta taille (à régler dans une fiche)' });
  return liste.sort((a, b) => a.taille - b.taille);
}
const OBJETS = objetsZoom();
const objet = (id) => OBJETS.find((o) => o.id === id);
const dans = (k) => OBJETS.filter((o) => o.taille >= 10 ** k && o.taille < 10 ** (k + 1));
const puissance = (k) => (k >= 0 ? `${nombre(10 ** k)} m` : longueur(10 ** k));
const ligneObjet = (o) => `<li>${o.icone} ${o.espece ? `<a href="${adresseFiche(o.espece.id)}">${echapper(o.nom)}</a>` : echapper(o.nom)} : <b>${o.colonie ? `${String(o.surface).replace('.', ',')} km², comme un carré de ${longueur(o.taille)} de côté` : longueur(o.taille)}</b>${o.mesure ? ` <small>(${echapper(o.mesure)})</small>` : ''}${o.source ? ` <small class="vv-source">${lienSource(o.source, { court: true })}</small>` : ''}</li>`;

function construire(zone, livre) {
  const scene = el('div', { class: 'vv-zoom-scene' });
  const regle = el('div', { class: 'vv-zoom-regle' }, el('span'));
  const echelle = el('div', { class: 'vv-zoom-echelle' });
  const curseur = el('input', { type: 'range', min: Z_MIN, max: Z_MAX, step: 0.02, 'aria-label': 'Zoom' });
  const moins = el('button', { title: 'Voir 10 fois plus grand (dézoomer)', onclick: () => app.regler(app.z + 1, true) }, '➖ ×10');
  const plus = el('button', { title: 'Voir 10 fois plus petit (zoomer)', onclick: () => app.regler(app.z - 1, true) }, '➕ ÷10');
  const liste = el('ul', { class: 'vv-zoom-liste' });
  const lecture = zoneLecture('Touche une barre pour lire la taille de l\'objet en phrase.');
  const caches = el('p', { class: 'etiquette' });
  zone.append(commentLire('zoom-tailles', 'le zoom des tailles', [
    'Chaque objet est une <b>barre couchée</b> : sa longueur à l\'écran est sa vraie taille, réduite (ou agrandie) pour tenir dans le cadre. Le nom et la taille sont écrits à côté.',
    'En haut, « <b>Toute la largeur</b> » dit combien mesure la largeur du cadre à cette échelle.',
    'La <b>règle noire</b> en bas a une longueur ronde (10 µm, 1 mm, 1 m…) : pose-la dans ta tête sur une barre pour comparer.',
    'Les boutons ➕ et ➖ (ou le curseur) changent l\'échelle d\'un coup : à chaque appui, tout devient <b>10 fois plus grand ou 10 fois plus petit</b>. Le curseur n\'avance donc pas « de 1 en 1 » mais « de ×10 en ×10 » : on appelle ça une échelle <b>logarithmique</b>.',
    'Ce qui est trop petit (moins de 2 % de la largeur) ou trop grand pour le cadre n\'est pas dessiné : la ligne sous le cadre dit combien d\'objets sont cachés ainsi. Zoome ou dézoome pour les voir.']),
    el('div', { class: 'carte-appli' }, echelle, scene, caches, lecture,
    el('div', { class: 'vv-zoom-commandes' }, plus, curseur, moins),
    el('div', { class: 'etiquette' }, 'Ce qu\'on voit à cette échelle :'), liste));

  const formes = new Map();
  for (const o of OBJETS) {
    const f = el('div', { class: 'forme', style: o.image ? { backgroundImage: `url("${o.image}")` } : { background: o.repere?.couleur || '#b07a48' } });
    const n = el('div', { class: 'vv-zoom-objet', title: `${o.nom} : ${longueur(o.taille)}` }, f, el('div', { class: 'etiq' }, `${o.icone} ${o.nom}`));
    if (!o.image) f.append(el('span', { style: { fontSize: '1.4em' } }, ''));
    lisible(n, () => {
      const L = 10 ** app.z;
      const pc = o.taille / L * 100;
      return `${o.icone} ${o.espece ? `<b>${o.nom}</b>` : o.nom} : <b>${o.colonie ? `${String(o.surface).replace('.', ',')} km², comme un carré de ${longueur(o.taille)} de côté` : longueur(o.taille)}</b>${o.mesure ? ` (${o.mesure})` : ''}. Toute la largeur du cadre vaut ${longueur(L)} : sa barre en remplit environ ${pc >= 10 ? nombre(Math.round(pc)) : String(Math.round(pc * 10) / 10).replace('.', ',')} %.`;
    }, lecture);
    formes.set(o.id, { n, f, o });
  }
  scene.append(regle);

  const app = {
    z: livre.lire('z', -4),
    regler(z, anime = false) {
      app.z = Math.max(Z_MIN, Math.min(Z_MAX, z));
      curseur.value = app.z;
      app.dessiner(anime);
      livre.garder('z', app.z);
      livre.signaler('zoom', { z: app.z });
    },
    dessiner() {
      const W = scene.clientWidth || 600; const Hs = (scene.clientHeight || 330) - 60;
      const largeurScene = 10 ** app.z; // mètres
      const ppm = W / largeurScene;
      // la règle : la plus grande puissance de 10 qui tient dans 40 % de la scène
      const k = Math.floor(Math.log10(largeurScene * 0.4));
      regle.style.width = `${(10 ** k) * ppm}px`;
      regle.firstChild.textContent = puissance(k);
      echelle.textContent = `Toute la largeur = ${longueur(largeurScene)}`;
      // objets visibles : leur plus grande dimension entre 2 % et 90 % de la scène, au plus 6
      const visibles = OBJETS.filter((o) => o.taille * ppm >= W * 0.02 && o.taille * ppm <= W * 0.9);
      let choisis = visibles;
      if (visibles.length > 6) choisis = Array.from({ length: 6 }, (_, i) => visibles[Math.round(i * (visibles.length - 1) / 5)]);
      const ids = new Set(choisis.map((o) => o.id));
      const petits = OBJETS.filter((o) => o.taille * ppm < W * 0.02).length, grands = OBJETS.filter((o) => o.taille * ppm > W * 0.9).length;
      const enTrop = visibles.length - choisis.length;
      caches.textContent = `Pas dessinés à cette échelle : ${petits} trop petits, ${grands} trop grands${enTrop > 0 ? `, et ${enTrop} de plus qui auraient tenu (on en montre 6 au plus, pour que ce soit lisible)` : ''}.`;
      // une ligne par objet, du plus petit (en haut) au plus grand ; longueur de la barre = taille à l'échelle
      const ligneH = Math.min(46, (Hs + 10) / Math.max(1, choisis.length));
      for (const { n, f, o } of formes.values()) {
        const rang = choisis.indexOf(o);
        if (rang < 0) { n.remove(); continue; }
        const w = Math.max(3, o.taille * ppm);
        f.style.width = `${w}px`; f.style.height = `${Math.max(14, ligneH - 14)}px`;
        n.style.top = `${8 + rang * ligneH}px`;
        n.lastChild.textContent = `${o.icone} ${o.nom} · ${o.colonie ? `${String(o.surface).replace('.', ',')} km²` : longueur(o.taille)}${o.debout ? ' (hauteur)' : ''}`;
        n.classList.toggle('etiq-dedans', w > W * 0.55);
      }
      // les barres dans l'ordre du dessin (du plus petit au plus grand), quel que soit le zoom d'avant
      for (const o of choisis) scene.append(formes.get(o.id).n);
      liste.innerHTML = choisis.length ? choisis.map(ligneObjet).join('') : '<li>Rien de nos fiches à cette taille exacte : zoome ou dézoome !</li>';
    },
  };
  curseur.addEventListener('input', () => app.regler(Number(curseur.value)));
  scene.addEventListener('wheel', (e) => { e.preventDefault(); app.regler(app.z + (e.deltaY > 0 ? 0.1 : -0.1)); }, { passive: false });
  window.addEventListener('resize', () => app.dessiner());
  requestAnimationFrame(() => app.regler(app.z));
  return app;
}

const page = (k, titre, texteAvant) => ({
  chapitre: k <= -3 ? 'Minuscule' : k <= 0 ? 'Petit' : 'Géant',
  titre,
  texte: () => `${texteAvant}<p>Les êtres et repères entre ${puissance(k)} et ${puissance(k + 1)} :</p><ul>${dans(k).map(ligneObjet).join('') || '<li>aucun dans nos fiches</li>'}</ul>
<button class="montre" data-action="aller" data-z="${k + 1}">Montre-moi cette échelle</button>`,
  entree(app) { app.regler(k + 1, true); },
});

const CALMAR = objet('calmar-geant'); const SPORE = objet('spore');
export default {
  titre: 'De la spore au calmar géant',
  sousTitre: 'un zoom où chaque pas multiplie par 10',
  monter: construire,
  actions: { aller(app, livre, d) { app.regler(Number(d.z), true); } },
  pages: [
    {
      chapitre: 'Minuscule', titre: 'Un zoom pas comme les autres',
      texte: `<p>Une spore de champignon est minuscule ; un calmar géant est immense. Pour les voir <b>dans la même appli</b>, il faut un zoom spécial.</p>
<p>Ici, chaque pas <b>multiplie par 10</b> : 10 µm, 100 µm, 1 mm, 1 cm, 10 cm, 1 m, 10 m… C'est une échelle <span class="mot" data-def="Une échelle où chaque pas multiplie (par 10 ici) au lieu d'ajouter. Elle permet de montrer ensemble des choses minuscules et gigantesques.">logarithmique</span>.</p>
<p>Utilise ➕ et ➖, le curseur, ou la molette de la souris. La règle noire en bas donne l'échelle.</p>
<div class="encadre retiens">1 mm = 1 000 µm (<span class="mot" data-def="Micromètre : un millième de millimètre.">micromètres</span>). 1 m = 1 000 mm. 1 km = 1 000 m.</div>`,
      entree(app) { app.regler(-4, true); },
    },
    page(-6, 'Les plus petits : bactéries', '<p>Ici, une <b>bactérie</b>, un seul être vivant fait d\'une cellule. Il faut un microscope pour la voir.</p>'),
    page(-5, 'Spores et levures', vig('spores-amanite') + '<p>À cette échelle : les <b>spores</b> de champignons (leurs « graines » minuscules) et la <b>levure</b>, un champignon d\'une seule cellule.</p>'),
    page(-4, 'L\'épaisseur d\'un cheveu', '<p>Dix fois plus grand : l\'épaisseur d\'un cheveu et les plus petits grains de sable.</p>'),
    page(-3, 'Les petites bêtes', '<p>Des millimètres : la coccinelle, le bombardier, les fourmis…</p>'),
    page(-2, 'Les scarabées', '<p>Des centimètres : les scarabées, les petits poissons des abysses, une pièce de monnaie.</p>'),
    page(-1, 'Les géants des insectes', '<p>Des dizaines de centimètres : les plus grands insectes, la plupart des poissons des abysses.</p>'),
    page(0, 'À ta taille', '<p>Des mètres : toi, un humain adulte, les calmars, le requin lutin.</p>'),
    page(1, 'Les géants de la mer', '<p>Des dizaines de mètres : le calmar géant (avec ses tentacules), le bus, la baleine bleue.</p>'),
    page(2, 'Les plus hauts', '<p>Des centaines de mètres : les plus grands arbres… et la tour Eiffel pour comparer.</p>'),
    {
      chapitre: 'Géant', titre: 'Bonus : le plus grand être vivant ?',
      texte: () => {
        const a = objet('armillaria-ostoyae');
        return `<p>Quel est le plus grand être vivant de nos fiches ? Pense à tout ce que tu as vu dans ce zoom.</p>
<div data-hypothese="plus-grand"></div>
<div data-quand="hypothese-plus-grand" class="cache"><p>Ce n'est ni une baleine ni un arbre : c'est peut-être un <b>champignon</b>, l'armillaire, qui s'étend sous la terre d'une forêt de l'Oregon.</p>
${a ? `<ul>${ligneObjet(a)}</ul>` : ''}
<p>On ne voit presque rien de lui : seulement quelques champignons en surface. Le reste est un réseau de filaments sous le sol.</p>
<button class="montre" data-action="aller" data-z="4">Montre-moi</button></div>`;
      },
      entree(app, livre) {
        const baleine = objet('baleine-bleue'); const sequoia = objet('sequoia'); const a = objet('armillaria-ostoyae');
        app.regler(2, true); // l'échelle des plus hauts : l'armillaire, trop grand, n'y est pas encore dessiné
        placerHypothese(livre, {
          id: 'plus-grand', question: 'Le plus grand être vivant de nos fiches, c\'est…',
          rappel: [`La baleine bleue : ${longueur(baleine.taille)} de long. Le séquoia : ${longueur(sequoia.taille)} de haut (page précédente).`,
            'Un champignon, c\'est surtout un réseau de filaments sous la terre ; ce qu\'on cueille n\'en est que le fruit.'],
          choix: [{ v: 'baleine', t: 'La baleine bleue', icone: '🐋' }, { v: 'sequoia', t: 'Le séquoia géant', icone: '🌲' }, { v: 'armillaire', t: 'Un champignon : l\'armillaire', icone: '🍄' }],
          pourquoi: [
            { v: 'mer', t: 'Dans l\'eau, on peut devenir énorme', retour: 'C\'est vrai pour les animaux : la baleine bleue est le plus grand <b>animal</b>. Mais un arbre, et surtout un champignon, n\'ont pas à se déplacer.' },
            { v: 'arbre', t: 'Un arbre grandit pendant des siècles', retour: 'Le séquoia bat la baleine en hauteur. Mais un champignon peut s\'étendre encore bien plus loin, sous la terre.' },
            { v: 'reseau', t: 'Un réseau sous la terre peut s\'étendre très loin', juste: true },
          ],
          reponse: 'armillaire', motResultat: 'Le record',
          expliquer: () => `Sa colonie couvre <b>${String(a.surface).replace('.', ',')} km²</b>, autant qu'un carré d'environ ${longueur(a.taille)} de côté : bien plus que le séquoia (${longueur(sequoia.taille)}).`,
          reveler: () => app.regler(4, true),
          recommencer: () => app.regler(2, true),
        });
      },
    },
    {
      chapitre: 'Géant', titre: 'Défi : des spores en file',
      texte: () => (CALMAR && SPORE ? `<p>Une spore d'amanite mesure ${longueur(SPORE.taille)}. Le calmar géant mesure ${longueur(CALMAR.taille)}.</p>
<div data-hypothese="spores-en-file"></div>
<div data-quand="hypothese-spores-en-file" class="cache"><p>On divise : ${longueur(CALMAR.taille)} ÷ ${longueur(SPORE.taille)} = <b>${nombre(Math.round(CALMAR.taille / SPORE.taille))}</b> spores !</p>
<p>Sur l'échelle, ça fait ${joli(Math.log10(CALMAR.taille / SPORE.taille))} pas de ×10 environ. C'est pour ça qu'on a besoin d'un zoom spécial.</p></div>
<button class="montre" data-action="aller" data-z="-4">La spore</button> <button class="montre" data-action="aller" data-z="1.3">Le calmar</button>${vigRangee('spores-amanite', 'calmar-geant')}` : '<p>Données manquantes.</p>'),
      entree(app, livre) {
        app.regler(1.3, true);
        if (!CALMAR || !SPORE) return;
        placerHypothese(livre, {
          id: 'spores-en-file', question: 'Combien de spores d\'amanite faudrait-il mettre en file pour faire la longueur du calmar géant ?',
          rappel: [`Une spore : ${longueur(SPORE.taille)}. Le calmar : ${longueur(CALMAR.taille)}.`, '1 mm = 1 000 µm ; 1 m = 1 000 mm, donc 1 m = 1 million de µm.'],
          nombre: { min: 10, max: 1e10, echelle: 'log', depart: 1e4, unite: 'spores', reperes: [{ v: 1e3, t: 'mille' }, { v: 1e6, t: 'un million' }, { v: 1e9, t: 'un milliard' }] },
          pourquoi: [
            { v: 'calcul', t: 'Je divise la taille du calmar par celle d\'une spore', juste: true },
            { v: 'pas', t: 'Je compte les pas de ×10 entre les deux', juste: true },
            { v: 'image', t: 'J\'imagine une file très longue', retour: 'L\'imagination se perd vite dans les très grands nombres : le calcul (ou les pas de ×10 du zoom) aide à ne pas se tromper de beaucoup.' },
          ],
          reponse: Math.round(CALMAR.taille / SPORE.taille), tolerance: 3,
        });
      },
    },
  ],
};
