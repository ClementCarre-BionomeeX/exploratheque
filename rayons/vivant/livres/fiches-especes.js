// SPDX-License-Identifier: LGPL-3.0-or-later
// Les fiches des espèces : la galerie de toutes les fiches, avec filtres (planches) et recherche.
// Hypothèse d'abord (19/12) : les records (le plus grand, le plus profond) se devinent avant de trier.
import { el, nombre, echapper } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import { chargerEspeces, PLANCHES, adresseFiche, photo, longueur, simplifier } from '../commun/especes.js';

const ESPECES = await chargerEspeces();
const compter = (p) => ESPECES.filter((e) => e.planche === p).length;
const TRIS = {
  nom: { nom: 'nom', f: (a, b) => a.nomFr.localeCompare(b.nomFr, 'fr') },
  taille: { nom: 'taille', f: (a, b) => (b.taille_m ?? -1) - (a.taille_m ?? -1) },
  profondeur: { nom: 'profondeur', f: (a, b) => (b.profondeur_m?.max ?? -1) - (a.profondeur_m?.max ?? -1) },
};

const record = (cle) => [...ESPECES].filter((e) => cle(e) !== null && cle(e) !== undefined).sort((a, b) => cle(b) - cle(a))[0];
const PLUS_GRAND = record((e) => e.taille_m);
const PLUS_PROFOND = record((e) => e.profondeur_m?.max);
const nomDe = (id) => ESPECES.find((e) => e.id === id)?.nomFr || id;
/** Les cartes d'un pari de record : le champion et deux concurrents sérieux (dans le même ordre pour tout le monde) */
const cartesRecord = (ids) => ids.filter((id) => ESPECES.some((e) => e.id === id)).map((id) => ({ v: id, t: nomDe(id) }));

const livreFiches = {
  titre: 'Les fiches des espèces',
  // Sur téléphone (commun/telephone.js) : les fiches en pages (◀ ▶), les filtres dans un autre panneau
  telephonePanneaux: [
    { nom: '📇 Fiches', el: '.vv-compte, .vv-galerie' },
    { nom: '🔎 Filtres', el: '.vv-filtres' },
  ],
  telephoneGalerie: { el: '.vv-galerie' },
  sousTitre: `${ESPECES.length} êtres vivants, chacun avec ses sources`,

  monter(zone, livre) {
    const etat = { planche: livre.lire('planche', 'toutes'), texte: '', tri: 'nom' };
    const recherche = el('input', { type: 'search', placeholder: '🔎 Chercher (nom, nom latin, groupe…)', 'aria-label': 'Chercher une espèce' });
    const boutons = el('div', { class: 'rangee' });
    const tri = el('select', { 'aria-label': 'Trier' }, ...Object.entries(TRIS).map(([k, t]) => el('option', { value: k }, `trier par ${t.nom}`)));
    const compte = el('div', { class: 'vv-compte' });
    const grille = el('div', { class: 'vv-galerie' });
    const choix = [['toutes', '🌍 Toutes', ESPECES.length], ...Object.entries(PLANCHES).map(([k, p]) => [k, `${p.icone} ${p.nom}`, compter(k)])];
    for (const [k, nom, n] of choix) boutons.append(el('button', { class: 'petit', 'data-planche': k, onclick: () => app.filtrer(k) }, `${nom} (${n})`));
    zone.append(el('div', { class: 'vv-filtres' }, boutons), el('div', { class: 'vv-filtres' }, recherche, tri), compte, grille);

    const cartes = new Map(ESPECES.map((e) => [e.id, el('a', { class: 'vv-carte-espece', href: adresseFiche(e.id), 'data-id': e.id },
      photo(e, { petite: true }),
      el('div', { class: 'txt' }, el('b', {}, e.nomFr), el('i', {}, e.nomLatin),
        el('div', { class: 'vv-mini' }, `${PLANCHES[e.planche].icone} ${e.groupe}`),
        el('div', { class: 'vv-mini' }, [e.taille_m ? `📏 ${longueur(e.taille_m)}` : null, e.profondeur_m ? `🌊 ${nombre(e.profondeur_m.max)} m` : null, e.danger ? '⚠️ dangereux' : null].filter(Boolean).join(' · '))))]));

    const app = {
      visibles: [],
      filtrer(p) { etat.planche = p; livre.garder('planche', p); app.dessiner(); },
      chercher(t) { etat.texte = t; recherche.value = t; app.dessiner(); },
      trier(t) { etat.tri = t; tri.value = t; app.dessiner(); },
      /** Pendant un pari de record, le tri de l'appli attend le verrou (il donnerait la réponse) */
      bloquerTri(oui) { tri.disabled = oui; tri.title = oui ? 'Le tri s\'ouvre quand tes hypothèses sont verrouillées' : ''; },
      // Remise à zéro en changeant de page : la recherche et le tri d'un « Montre-moi » ne débordent pas (19/12)
      effacer() { etat.texte = ''; recherche.value = ''; etat.tri = 'nom'; tri.value = 'nom'; app.bloquerTri(false); app.dessiner(); },
      dessiner() {
        for (const b of boutons.children) b.setAttribute('aria-pressed', String(b.dataset.planche === etat.planche));
        const q = simplifier(etat.texte.trim());
        app.visibles = ESPECES.filter((e) => (etat.planche === 'toutes' || e.planche === etat.planche)
          && (!q || simplifier(`${e.nomFr} ${e.nomLatin} ${e.groupe} ${e.habitat || ''}`).includes(q))).sort(TRIS[etat.tri].f);
        grille.replaceChildren(...app.visibles.map((e) => cartes.get(e.id)));
        compte.textContent = app.visibles.length ? `${app.visibles.length} fiche${app.visibles.length > 1 ? 's' : ''}` : 'Aucune fiche ne correspond. Essaie un autre mot !';
        livre.signaler('filtre', { n: app.visibles.length, planche: etat.planche, texte: etat.texte });
      },
    };
    recherche.addEventListener('input', () => { etat.texte = recherche.value; app.dessiner(); });
    tri.addEventListener('change', () => app.trier(tri.value));
    app.dessiner();
    return app;
  },

  actions: {
    filtrer(app, livre, d) { app.chercher(''); app.filtrer(d.planche); },
    chercher(app, livre, d) { app.filtrer('toutes'); app.chercher(d.texte); },
    trier(app, livre, d) { app.trier(d.tri); },
  },

  pages: [
    {
      chapitre: 'Les fiches', titre: 'Une fiche par être vivant',
      texte: `<p>Voici toutes les <b>fiches</b> du rayon : ${ESPECES.length} êtres vivants, des abysses aux scarabées en passant par les champignons.</p>
<p>Chaque fiche donne : une <b>photo</b> (avec le nom de son auteur), les <b>noms</b>, la <b>taille</b> comparée avec des choses connues, l'endroit où il vit, ce qu'il mange, des faits étonnants… et la <b>source</b> de chaque chiffre.</p>
<p>Touche une carte à droite pour ouvrir sa fiche. Dans la fiche, les flèches ◀ ▶ passent à la suivante.</p>
<button class="montre" data-action="filtrer" data-planche="toutes">Montre-moi toutes les fiches</button>`,
    },
    {
      chapitre: 'Les fiches', titre: 'Les quatre familles de fiches',
      texte: `<p>Les fiches sont rangées comme les planches du rayon :</p>
<ul>
<li><button class="montre" data-action="filtrer" data-planche="abysses">🌊 Abysses</button> les animaux des grandes profondeurs (${compter('abysses')}) ;</li>
<li><button class="montre" data-action="filtrer" data-planche="insectes">🪲 Insectes</button> surtout des scarabées (${compter('insectes')}) ;</li>
<li><button class="montre" data-action="filtrer" data-planche="champignons">🍄 Champignons</button> (${compter('champignons')}) ;</li>
<li><button class="montre" data-action="filtrer" data-planche="reperes">📏 Repères</button> des êtres connus pour comparer : l'humain, la baleine bleue, le chêne, une bactérie… (${compter('reperes')}).</li>
</ul>
<div class="encadre attention">🍄 Les champignons sont là pour être <b>regardés</b>. On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche.</div>`,
    },
    {
      chapitre: 'Chercher', titre: 'Chercher une espèce',
      texte: `<p>Tu peux écrire dans la case 🔎 : un nom français, un nom latin, ou un groupe.</p>
<p>Essaie : <button class="montre" data-action="chercher" data-texte="calmar">calmar</button> <button class="montre" data-action="chercher" data-texte="scarabée">scarabée</button> <button class="montre" data-action="chercher" data-texte="Amanita">Amanita</button></p>
<p>Pas besoin des accents : « cetoine » trouve « cétoine ».</p>
<p data-quand="filtre" class="cache">Le nombre de fiches trouvées s'affiche au-dessus des cartes.</p>`,
    },
    {
      chapitre: 'Chercher', titre: 'Les records',
      texte: `<p>On peut aussi <b>trier</b> les fiches. Mais d'abord, tes hypothèses : qui détient les records ?</p>
<div data-hypothese="record-taille"></div>
<div data-quand="hypothese-record-taille" class="cache"><p><button class="montre" data-action="trier" data-tri="taille">Les plus grands d'abord</button></p></div>
<div data-hypothese="record-profondeur"></div>
<div data-quand="hypothese-record-profondeur" class="cache"><p><button class="montre" data-action="trier" data-tri="profondeur">Les plus profonds d'abord</button></p></div>
<p>Quand une source ne donne pas un chiffre, l'espèce passe à la fin : on ne l'invente pas.</p>
<p>Pour comparer vraiment les tailles, ouvre le livre <a href="livre.html?l=vivant/zoom-tailles">De la spore au calmar géant</a>.</p>`,
      entree(app, livre) {
        const fait = { taille: false, profondeur: false };
        const ouvrir = (k) => { fait[k] = true; app.bloquerTri(!(fait.taille && fait.profondeur)); };
        app.bloquerTri(true);
        placerHypothese(livre, {
          id: 'record-taille', compact: true, question: '📏 Le plus grand (en longueur ou en hauteur) de toutes nos fiches ?',
          choix: cartesRecord(['baleine-bleue', 'calmar-geant', 'sequoia']),
          reponse: PLUS_GRAND.id, motResultat: 'Le record',
          expliquer: () => `${echapper(PLUS_GRAND.nomFr)} : ${longueur(PLUS_GRAND.taille_m)}. Un arbre bat le plus grand animal : il n'a pas à se déplacer, et il grandit pendant des siècles.`,
          apres: () => ouvrir('taille'),
        });
        placerHypothese(livre, {
          id: 'record-profondeur', compact: true, question: '🌊 Le plus profond de toutes nos fiches ?',
          rappel: 'Le fond de la fosse des Mariannes, le plus profond de l\'océan, est à près de 11 000 m.',
          choix: cartesRecord(['cachalot', 'pieuvre-dumbo', 'poisson-limace-des-mariannes']),
          reponse: PLUS_PROFOND.id, motResultat: 'Le record',
          expliquer: () => `${echapper(PLUS_PROFOND.nomFr)} : jusqu'à ${nombre(PLUS_PROFOND.profondeur_m.max)} m. Les baleines et les cachalots doivent remonter respirer à la surface : ils ne descendent « que » de quelques milliers de mètres.`,
          apres: () => ouvrir('profondeur'),
        });
      },
    },
  ],
};

// En changeant de page, la recherche et le tri laissés par un « Montre-moi » s'effacent (la famille choisie reste :
// elle est gardée exprès d'une visite à l'autre).
for (const page of livreFiches.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreFiches;
