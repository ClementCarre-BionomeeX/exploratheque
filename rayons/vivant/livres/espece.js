// SPDX-License-Identifier: LGPL-3.0-or-later
// Fiche d'une espèce : livre.html?l=vivant/espece&id=<id>&cle=vivant/espece-<id>
// Gauche : l'espèce racontée en petites étapes. Droite : la fiche (photo, taille comparée, profondeur, faits sourcés).
// Hypothèse d'abord (19/12) : « Grand ou petit ? » demande d'abord combien de fois plus grand (ou petit) que toi.
import { el, echapper, nombre } from '../../../commun/outils.js';
import { placerHypothese } from '../../../commun/hypothese.js';
import {
  chargerEspeces, adresseFiche, adresseLivre, longueur, masse, profondeurTexte, lienSource, photo, placeDansArbre, pastille, le, Le, du,
} from '../commun/especes.js';
import { comparaison, REPERES_TAILLE, jaugeProfondeur, tailleEnfant } from '../commun/dessins.js';

const ESPECES = await chargerEspeces();
const idDemande = new URLSearchParams(location.search).get('id');
const INCONNU = !ESPECES.some((x) => x.id === idDemande);
const I = Math.max(0, ESPECES.findIndex((x) => x.id === idDemande));
const E = ESPECES[I];
const PREC = ESPECES[(I - 1 + ESPECES.length) % ESPECES.length];
const SUIV = ESPECES[(I + 1) % ESPECES.length];
const COUSINS = ESPECES.filter((x) => x.branche === E.branche && x.id !== E.id);
const ARBRE = placeDansArbre(E);
const ADRESSE_ARBRE = adresseLivre('vivant/arbre-du-vivant');
const ADRESSE_GALERIE = adresseLivre('vivant/fiches-especes');
const v = (cle) => (E.valeurs && E.valeurs[cle]) || null;
const src = (cle) => (v(cle) ? ` <small class="vv-source">(source : ${lienSource(v(cle), { court: true })})</small>` : '');
const RANGS = [['regne', 'règne'], ['embranchement', 'embranchement'], ['classe', 'classe'], ['ordre', 'ordre'], ['famille', 'famille']];

function section(id, titre, ...contenu) {
  return el('section', { class: 'carte-appli vv-section', 'data-carte': id }, el('h3', { class: 'titre-appli' }, titre), ...contenu);
}

function construire(zone, livre) {
  const nav = el('nav', { class: 'vv-nav-fiches' },
    el('a', { class: 'bouton', href: adresseFiche(PREC.id), title: 'Fiche précédente' }, `◀ ${PREC.nomFr}`),
    el('a', { class: 'bouton', href: ADRESSE_GALERIE, title: 'Toutes les fiches' }, '📇 Toutes'),
    el('a', { class: 'bouton', href: adresseFiche(SUIV.id), title: 'Fiche suivante' }, `${SUIV.nomFr} ▶`));

  const entete = el('header', { class: 'vv-entete-fiche', 'data-carte': 'qui' },
    photo(E),
    el('div', { class: 'vv-noms' },
      el('h2', {}, E.nomFr),
      el('div', { class: 'vv-latin' }, E.nomLatin),
      el('div', { class: 'rangee' }, pastille(E), el('span', { class: 'vv-groupe' }, E.groupe)),
      E.danger ? el('div', { class: 'vv-danger', html: `⚠️ ${echapper(E.danger)}` }) : null,
      el('dl', { class: 'vv-chiffres' },
        el('dt', {}, '📏 Taille'), el('dd', {}, E.taille_m ? `${longueur(E.taille_m)}${E.tailleMesure ? ` — ${E.tailleMesure}` : ''}` : E.surface_km2 ? `${String(E.surface_km2).replace('.', ',')} km² — ${E.tailleMesure || 'surface'}` : 'la source ne la donne pas'),
        el('dt', {}, '⚖️ Poids'), el('dd', {}, E.poids_kg ? masse(E.poids_kg) : 'pas dans nos sources'),
        E.profondeur_m ? [el('dt', {}, '🌊 Profondeur'), el('dd', {}, profondeurTexte(E.profondeur_m))] : null)));

  // Taille comparée
  const boiteComparaison = el('div', { class: 'vv-comparaison' });
  const boutonsRepere = el('div', { class: 'rangee vv-reperes' });
  let repere = null;
  const comparer = (r) => {
    repere = r;
    boiteComparaison.replaceChildren(comparaison(E, r));
    for (const b of boutonsRepere.children) b.setAttribute('aria-pressed', String(b.dataset.repere === r.id));
  };
  const reperes = REPERES_TAILLE();
  for (const r of reperes) boutonsRepere.append(el('button', { class: 'petit', 'data-repere': r.id, onclick: () => comparer(r) }, `${r.icone} ${r.nom}`));
  const ta = el('input', { type: 'number', min: 80, max: 220, value: Math.round(tailleEnfant() * 100), style: { width: '5em' }, 'aria-label': 'Ta taille en centimètres' });
  ta.addEventListener('change', () => {
    const cm = Math.max(80, Math.min(220, Number(ta.value) || 140));
    try { localStorage.setItem('vivant-taille-enfant', String(cm / 100)); } catch (e) { /* mémoire indisponible */ }
    const toi = REPERES_TAILLE().find((r) => r.id === 'toi');
    if (repere && repere.id === 'toi') comparer(toi);
  });
  const sTaille = section('taille', '📏 Sa taille comparée',
    E.taille_m ? [boutonsRepere, boiteComparaison,
      el('p', { class: 'etiquette' }, 'Ta taille : ', ta, ' cm (mesure-toi contre un mur avec un adulte !)'),
      el('p', { class: 'vv-petit', html: `Taille ${echapper(du(E))} : ${longueur(E.taille_m)}${E.tailleMesure ? `, ${echapper(E.tailleMesure)}` : ''}.${src('taille_m')}` })]
      : E.surface_km2 ? el('p', { html: `On ne la mesure pas en longueur : sous la terre, sa colonie couvre <b>${String(E.surface_km2).replace('.', ',')} km²</b>, autant qu'un carré d'environ ${longueur(Math.sqrt(E.surface_km2) * 1000)} de côté.${src('surface_km2')}` })
        : el('p', {}, 'Notre source ne donne pas sa taille : on ne la dessine pas plutôt que d\'inventer.'));

  // Où il vit
  const sHabitat = section('habitat', '🧭 Où vit-il ?',
    el('p', { html: `${echapper(E.habitat || 'La source ne le dit pas.')}${src('habitat')}` }),
    E.profondeur_m ? el('div', {}, jaugeProfondeur([E]), el('p', { class: 'vv-petit', html: `Profondeur : ${profondeurTexte(E.profondeur_m)}.${src('profondeur_m')}` })) : null);

  const sMange = section('mange', '🍽️ Ce qu\'il mange', el('p', { html: `${echapper(E.mange || 'La source ne le dit pas.')}${src('mange')}` }));

  const sFaits = section('faits', '✨ Étonnant !',
    el('ol', { class: 'vv-faits' }, ...E.faits.map((f) => el('li', { html: `${echapper(f.texte)} <small class="vv-source">(source : ${lienSource(f.source, { court: true })})</small>` }))));

  const cl = E.classification || {};
  const sArbre = section('arbre', '🌳 Sa place dans l\'arbre du vivant',
    el('ol', { class: 'vv-chemin' }, ...ARBRE.map((n, i) => el('li', { class: i === ARBRE.length - 1 ? 'ici' : '' }, el('b', {}, n.nom), el('span', {}, ` — ${n.explication}`)))),
    el('p', { class: 'vv-petit' }, 'Les rangs des scientifiques : ',
      ...RANGS.filter(([k]) => cl[k]).map(([k, nom], i) => [i ? ' › ' : '', el('span', {}, `${nom} `), el('i', {}, cl[k])]),
      cl.gbif ? [' (', el('a', { href: cl.gbif, target: '_blank', rel: 'noopener' }, 'GBIF'), ')'] : null),
    COUSINS.length ? el('p', {}, 'Ses proches dans nos fiches : ', ...COUSINS.map((c, i) => [i ? ', ' : '', el('a', { href: adresseFiche(c.id) }, c.nomFr)])) : null,
    el('a', { class: 'bouton', href: ADRESSE_ARBRE }, '🌳 Ouvrir l\'arbre du vivant'));

  const sLiens = section('liens', '📚 Pour aller plus loin',
    E.liens.length ? el('ul', {}, ...E.liens.map((l) => el('li', {}, el('a', { href: l.l.startsWith('gros-livres/') ? `${l.l}/` : adresseLivre(l.l) }, l.titre)))) : el('p', {}, 'Pas encore d\'autre livre sur cette espèce.'),
    el('p', { class: 'vv-petit' }, 'Toutes les sources de cette fiche : ', ...sourcesDistinctes().map((s, i) => [i ? ' · ' : '', el('span', { html: lienSource(s) })])),
    nav.cloneNode(true));

  zone.append(nav, entete, sTaille, sHabitat, sMange, sFaits, sArbre, sLiens);
  const app = {
    montrer(id) {
      const c = zone.querySelector(`[data-carte="${id}"]`);
      if (!c) return;
      c.scrollIntoView({ behavior: 'smooth', block: 'start' });
      c.classList.remove('clignote'); void c.offsetWidth; c.classList.add('clignote');
    },
    comparer(id) { const r = reperes.find((x) => x.id === id); if (r && E.taille_m) comparer(r); },
    repereProche(sansToi = false) {
      if (!E.taille_m) return null;
      return reperes.filter((r) => !sansToi || r.id !== 'toi').reduce((m, r) => (Math.abs(Math.log(r.taille / E.taille_m)) < Math.abs(Math.log(m.taille / E.taille_m)) ? r : m));
    },
    /** Pendant l'hypothèse « combien de fois toi ? », la comparaison avec toi attend le verrou (elle donnerait la réponse) */
    cacherToi(oui) {
      const b = boutonsRepere.querySelector('[data-repere="toi"]');
      if (b) b.classList.toggle('cache', oui);
      if (oui && repere && repere.id === 'toi') comparer(app.repereProche(true));
    },
  };
  if (E.taille_m) comparer(app.repereProche(true));
  return app;
}

function sourcesDistinctes() {
  const vu = new Map();
  for (const s of [...Object.values(E.valeurs || {}), ...E.faits.map((f) => f.source)]) if (s && !vu.has(s.url || s.nom)) vu.set(s.url || s.nom, s);
  return [...vu.values()];
}

const nbFaits = E.faits.length;
/** Combien de fois plus grand (> 1) ou plus petit que toi */
const rapportToi = () => E.taille_m / tailleEnfant();
const PLUS_GRAND_QUE_TOI = E.taille_m ? rapportToi() >= 1 : true;
const foisToi = () => { const r = rapportToi(); return r >= 1 ? r : 1 / r; };
const arrondiFois = (x) => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
const LIVRE = {
  titre: E.nomFr,
  sousTitre: E.nomLatin,
  monter: construire,
  actions: {
    voir(app, livre, d) { app.montrer(d.carte); },
    comparer(app, livre, d) { app.comparer(d.repere); app.montrer('taille'); },
  },
  pages: [
    {
      chapitre: 'Qui ?', titre: `${E.nomFr}`,
      texte: () => `<p>Le nom scientifique ${echapper(du(E))} est <i>${echapper(E.nomLatin)}</i>. C'est son <span class="mot" data-def="Un nom en latin, le même dans toutes les langues du monde. Le premier mot est le genre (la petite famille), le second l'espèce.">nom en latin</span>, le même partout dans le monde.</p>
<p>C'est un être vivant du groupe : <b>${echapper(E.groupe)}</b>.</p>
${E.danger ? `<div class="encadre attention">⚠️ ${echapper(E.danger)}</div>` : ''}
<p>Cette fiche le raconte en petites étapes. À droite, tout est rassemblé, avec la <b>source</b> de chaque chiffre.</p>
<button class="montre" data-action="voir" data-carte="qui">Montre-moi sa photo</button>`,
      entree(app) { app.montrer('qui'); },
    },
    {
      chapitre: 'Taille', titre: 'Grand ou petit ?',
      texte: () => (E.taille_m ? `<p>Taille ${echapper(du(E))} : jusqu'à <b>${longueur(E.taille_m)}</b>${E.tailleMesure ? ` (${echapper(E.tailleMesure)})` : ''}.</p>
<p>Un chiffre seul, c'est difficile à imaginer. Alors on le compare avec des choses connues. D'abord avec toi :</p>
<div data-hypothese="fois-toi"></div>
<p data-quand="hypothese-fois-toi" class="cache">D'autres repères, dessinés <b>à la même échelle</b> :</p>
<p data-quand="hypothese-fois-toi" class="cache">${REPERES_TAILLE().map((r) => `<button class="montre" data-action="comparer" data-repere="${r.id}">${r.icone} ${r.nom}</button>`).join(' ')}</p>
${E.poids_kg ? `<p>Son poids : <b>${masse(E.poids_kg)}</b>.</p>` : ''}`
        : E.surface_km2 ? `<p>${echapper(Le(E))} ne se mesure pas avec une règle : sa colonie s'étend sous la terre sur <b>${String(E.surface_km2).replace('.', ',')} km²</b>.</p><p>Pour comparer, ouvre le livre <a href="livre.html?l=vivant/zoom-tailles">De la spore au calmar géant</a>.</p>`
        : `<p>Notre source ne donne pas la taille ${echapper(du(E))}. Plutôt que d'inventer, on préfère dire : <b>on ne sait pas</b> (dans nos sources).</p>`),
      entree(app, livre) {
        app.montrer('taille');
        if (!E.taille_m) return;
        app.cacherToi(true);
        const toi = Math.round(tailleEnfant() * 100);
        placerHypothese(livre, {
          id: 'fois-toi',
          question: PLUS_GRAND_QUE_TOI ? `${echapper(Le(E))} : combien de fois plus grand que toi ?` : `${echapper(Le(E))} : combien de fois plus petit que toi ? (combien en file pour faire ta taille)`,
          rappel: [`Sa taille : ${longueur(E.taille_m)}. Ta taille : ${nombre(toi)} cm (tu peux la régler dans la fiche).`, '1 m = 100 cm = 1 000 mm. On divise la plus grande taille par la plus petite.'],
          nombre: { min: 1, max: 1e8, echelle: 'log', depart: 10, unite: 'fois', format: (x) => nombre(arrondiFois(x), 1), reperes: [{ v: 2, t: '2' }, { v: 10, t: '10' }, { v: 100, t: '100' }, { v: 1000, t: 'mille' }, { v: 1e6, t: 'un million' }] },
          pourquoi: [
            { v: 'division', t: 'J\'ai divisé la plus grande taille par la plus petite', juste: true },
            { v: 'image', t: 'Je l\'imagine à côté de moi' },
          ],
          reponse: () => arrondiFois(foisToi()),
          reveler: () => { app.cacherToi(false); app.comparer('toi'); },
          recommencer: () => app.cacherToi(true),
        });
      },
      sortie(app) { if (app.cacherToi) app.cacherToi(false); },
    },
    {
      chapitre: 'Où ?', titre: 'Où vit-il ?',
      texte: () => `<p>${echapper(E.habitat || 'Notre source ne dit pas où il vit.')}</p>
${E.profondeur_m ? `<p>Où on le rencontre : <b>${profondeurTexte(E.profondeur_m)}</b>. La jauge à droite montre cette profondeur, de la surface jusqu'au fond des fosses les plus profondes.</p>` : ''}
<button class="montre" data-action="voir" data-carte="habitat">Montre-moi</button>`,
      entree(app) { app.montrer('habitat'); },
    },
    {
      chapitre: 'Où ?', titre: 'Ce qu\'il mange',
      texte: () => `<p>${echapper(E.mange || 'Notre source ne dit pas ce qu\'il mange.')}</p>
<p>Chaque être vivant doit trouver de l'<span class="mot" data-def="Ce qui permet de bouger, de grandir, de rester en vie. Elle vient de la nourriture, ou de la lumière pour les plantes.">énergie</span> : en mangeant d'autres êtres vivants, en digérant ce qui est mort, ou (pour les plantes) avec la lumière.</p>
<button class="montre" data-action="voir" data-carte="mange">Montre-moi</button>`,
      entree(app) { app.montrer('mange'); },
    },
    {
      chapitre: 'Étonnant', titre: 'Étonnant !',
      texte: () => `<p>Voici ${nbFaits} fait${nbFaits > 1 ? 's' : ''} surprenant${nbFaits > 1 ? 's' : ''} sur ${echapper(le(E))}.</p>
<p>Chacun a sa <b>source</b> : le texte d'où il vient (souvent Wikipédia, qui cite elle-même des articles de scientifiques). Tu peux toucher le lien pour aller vérifier !</p>
<button class="montre" data-action="voir" data-carte="faits">Montre-moi les faits</button>`,
      entree(app) { app.montrer('faits'); },
    },
    {
      chapitre: 'Arbre', titre: 'Sa place dans l\'arbre',
      texte: () => `<p>Tous les êtres vivants sont cousins : ils descendent d'ancêtres communs. Les scientifiques rangent ces cousinages dans un <b>arbre</b>.</p>
<p>Le chemin ${echapper(du(E))} dans l'arbre : ${ARBRE.map((n) => `<b>${echapper(n.nom)}</b>`).join(' › ')}.</p>
${COUSINS.length ? `<p>Dans nos fiches, ${COUSINS.length > 1 ? `${COUSINS.length} espèces sont` : 'une espèce est'} sur la même branche.</p>` : ''}
<button class="montre" data-action="voir" data-carte="arbre">Montre-moi</button>
<p><a href="${ADRESSE_ARBRE}">Ouvrir le livre de l'arbre du vivant</a></p>`,
      entree(app) { app.montrer('arbre'); },
    },
    {
      chapitre: 'Arbre', titre: 'Et après ?',
      texte: () => `<p>Fiche suivante : <a href="${adresseFiche(SUIV.id)}">${echapper(SUIV.nomFr)}</a>. Fiche précédente : <a href="${adresseFiche(PREC.id)}">${echapper(PREC.nomFr)}</a>.</p>
<p><a href="${ADRESSE_GALERIE}">📇 Toutes les fiches</a> (avec des filtres et une recherche).</p>
${E.liens.length ? `<p>D'autres livres en parlent :</p><ul>${E.liens.map((l) => `<li><a href="${l.l.startsWith('gros-livres/') ? `${l.l}/` : adresseLivre(l.l)}">${echapper(l.titre)}</a></li>`).join('')}</ul>` : ''}
<button class="montre" data-action="voir" data-carte="liens">Montre-moi</button>`,
      entree(app) { app.montrer('liens'); },
    },
  ],
};

// Adresse avec un id inconnu : on le dit gentiment au lieu d'afficher une autre espèce
const LIVRE_INCONNU = {
  titre: 'Fiche introuvable',
  monter(zone) {
    zone.append(el('div', { class: 'carte-appli' },
      el('h3', { class: 'titre-appli' }, '🔎 Cette fiche n\'existe pas (encore)'),
      el('p', {}, idDemande ? `Aucune espèce ne s'appelle « ${idDemande} » dans nos fiches.` : 'L\'adresse ne dit pas quelle espèce ouvrir.'),
      el('a', { class: 'bouton', href: ADRESSE_GALERIE }, '📇 Voir toutes les fiches')));
    return {};
  },
  pages: [{ titre: 'Fiche introuvable', texte: `<p>Cette fiche n'existe pas (encore). Peut-être qu'elle sera écrite plus tard !</p><p><a href="${ADRESSE_GALERIE}">📇 Toutes les fiches</a></p>` }],
};

export default INCONNU ? LIVRE_INCONNU : LIVRE;
