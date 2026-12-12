// SPDX-License-Identifier: LGPL-3.0-or-later
// Qui suis-je ? (vivant) : des indices un par un ; moins on en demande, plus on gagne de points.
import { el, echapper, melanger, auHasard } from '../../../commun/outils.js';
import { chargerEspeces, PLANCHES, adresseFiche, adresseImage, longueur, masse, profondeurTexte, placeDansArbre } from '../commun/especes.js';

const ESPECES = await chargerEspeces();

/** Cache le nom dans un texte (mots du nom français de 4 lettres ou plus, genre latin) */
export function masquer(texte, e) {
  const mots = [...e.nomFr.split(/[\s'’-]+/), ...e.nomLatin.split(/\s+/)].filter((m) => m.length >= 4);
  let t = texte;
  for (const m of mots) t = t.replace(new RegExp(m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
  return t;
}

/** Les indices, du plus vague au plus précis */
export function indices(e) {
  const p = PLANCHES[e.planche];
  const branche = placeDansArbre(e);
  const liste = [];
  liste.push(`Je suis dans la planche ${p.icone} <b>${p.nom}</b>. Dans l'arbre du vivant, je suis du côté des <b>${branche[Math.min(3, branche.length - 1)].nom}</b>.`);
  liste.push(`Mon groupe : <b>${masquer(e.groupe, e)}</b>.`);
  if (e.taille_m) liste.push(`Je mesure jusqu'à <b>${longueur(e.taille_m)}</b>${e.tailleMesure ? ` (${masquer(e.tailleMesure, e)})` : ''}${e.poids_kg ? ` et je pèse jusqu'à <b>${masse(e.poids_kg)}</b>` : ''}.`);
  else if (e.surface_km2) liste.push(`Je m'étends sur <b>${String(e.surface_km2).replace('.', ',')} km²</b>.`);
  if (e.profondeur_m) liste.push(`On me trouve <b>${profondeurTexte(e.profondeur_m)}</b>.`);
  else if (e.habitat) liste.push(`Où je vis : ${masquer(e.habitat, e)}`);
  if (e.mange) liste.push(`Ce que je mange : ${masquer(e.mange, e)}`);
  for (const f of e.faits.slice(0, 2)) liste.push(masquer(f.texte, e));
  return liste.map((t) => echapper(t).replace(/&lt;(\/?b)&gt;/g, '<$1>'));
}

export default {
  titre: 'Qui suis-je ? (vivant)',
  sousTitre: 'devine l\'être vivant avec le moins d\'indices possible',

  monter(zone, livre) {
    const carte = el('div', { class: 'carte-appli' });
    const choix = el('div', { class: 'vv-choix' });
    const pied = el('div', { class: 'rangee' });
    const score = el('div', { class: 'vv-score' });
    zone.append(score, carte, el('div', { class: 'etiquette' }, 'Ta réponse :'), choix, pied);
    const app = {
      points: livre.lire('points', 0), parties: livre.lire('parties', 0), planche: 'toutes',
      nouvelle(id, planche = app.planche) {
        app.planche = planche;
        const pool = ESPECES.filter((e) => planche === 'toutes' || e.planche === planche);
        app.e = (id && ESPECES.find((x) => x.id === id)) || auHasard(pool);
        app.ind = indices(app.e); app.vus = 1; app.fini = false; app.essais = 0;
        // 5 autres propositions : de préférence de la même planche (plus difficile)
        const memes = melanger(ESPECES.filter((x) => x.id !== app.e.id && x.planche === app.e.planche));
        const autres = melanger(ESPECES.filter((x) => x.id !== app.e.id && x.planche !== app.e.planche));
        app.propositions = melanger([app.e, ...memes.slice(0, 3), ...autres].slice(0, 6));
        livre.taire();
        app.dessiner();
      },
      dessiner() {
        const e = app.e;
        score.textContent = `Points : ${app.points} · Parties : ${app.parties}`;
        const fig = el('figure', { class: `vv-photo vv-photo-floue${app.fini ? ' nette' : ''}` });
        if (e.photo && (app.fini || app.vus >= app.ind.length)) {
          fig.append(el('img', { src: adresseImage(e.photo.fichier), alt: app.fini ? e.nomFr : 'photo floue', style: { maxHeight: '220px' } }));
          if (app.fini) fig.append(el('figcaption', {}, `Photo : ${e.photo.auteur}, ${e.photo.licence}, Wikimedia Commons`));
        }
        carte.replaceChildren(el('h3', { class: 'titre-appli' }, app.fini ? `C'était : ${e.nomFr} (${e.nomLatin})` : '🕵️ Qui suis-je ?'),
          el('ol', { class: 'vv-indices' }, ...app.ind.slice(0, app.vus).map((h) => el('li', { html: h }))),
          fig,
          app.fini ? el('a', { class: 'bouton', href: adresseFiche(e.id) }, '📇 Ouvrir la fiche') : '');
        choix.replaceChildren(...app.propositions.map((x) => el('button', { disabled: app.fini, onclick: (ev) => app.repondre(x, ev.currentTarget) }, x.nomFr)));
        const encore = app.ind.length + (e.photo ? 1 : 0) - app.vus;
        pied.replaceChildren(
          el('button', { onclick: () => app.indice(), disabled: app.fini || encore <= 0 }, `💡 Un indice de plus (${Math.max(0, encore)})`),
          el('button', { class: 'principal', onclick: () => app.nouvelle() }, app.fini ? 'Suivant ▶' : 'Passer ▶'));
      },
      gain() { return Math.max(1, app.ind.length + 1 - app.vus - app.essais); },
      indice() { app.vus += 1; app.dessiner(); livre.signaler('indice', { vus: app.vus }); },
      repondre(x, bouton) {
        if (app.fini) return;
        if (x.id === app.e.id) {
          const g = app.gain();
          app.points += g; app.parties += 1; app.fini = true;
          livre.garder('points', app.points); livre.garder('parties', app.parties); livre.reussir('trouve');
          livre.dire(`✅ Bravo ! +${g} point${g > 1 ? 's' : ''} (${app.vus} indice${app.vus > 1 ? 's' : ''}).`, 'bon');
          livre.signaler('trouve', { vus: app.vus });
          app.dessiner();
        } else {
          app.essais += 1;
          bouton.disabled = true;
          livre.dire(`Non, ce n'est pas ${echapper(x.nomFr)}. Relis les indices, ou demande-en un autre.`, 'attention');
        }
      },
    };
    app.nouvelle();
    return app;
  },

  actions: {
    nouvelle(app, livre, d) { app.nouvelle(d.id, d.planche || 'toutes'); },
    indice(app) { app.indice(); },
  },

  pages: [
    {
      chapitre: 'Jouer', titre: 'Le jeu',
      texte: `<p>Un être vivant se cache. Il te donne des <b>indices</b>, du plus vague au plus précis : sa planche, son groupe, sa taille, où il vit, ce qu'il mange, un fait étonnant… et à la fin sa photo, floue.</p>
<p>Choisis ta réponse parmi les six propositions.</p>
<p>Moins tu demandes d'indices, plus tu gagnes de points. Une mauvaise réponse coûte un point.</p>
<button class="montre" data-action="nouvelle">Un nouvel être vivant</button>`,
    },
    {
      chapitre: 'Jouer', titre: 'Par planche',
      texte: `<p>Tu préfères une seule planche ?</p>
<p><button class="montre" data-action="nouvelle" data-planche="abysses">🌊 Abysses</button>
<button class="montre" data-action="nouvelle" data-planche="insectes">🪲 Insectes</button>
<button class="montre" data-action="nouvelle" data-planche="champignons">🍄 Champignons</button>
<button class="montre" data-action="nouvelle" data-planche="reperes">📏 Repères</button></p>
<p>Attention : dans une même planche, les propositions se ressemblent beaucoup !</p>`,
    },
    {
      chapitre: 'Jouer', titre: 'Un exemple',
      texte: `<p>Essayons ensemble avec un animal des abysses.</p>
<button class="montre" data-action="nouvelle" data-id="calmar-colossal">Commencer l'exemple</button>
<p>Premier indice : la planche et la branche de l'arbre. Il y a plusieurs mollusques dans les abysses…</p>
<button class="montre" data-action="indice">Un indice de plus</button>
<p data-quand="indice" class="cache">Avec la taille et le poids, on commence à y voir clair : un animal sans os de presque 500 kg, il n'y en a pas beaucoup !</p>
<p data-quand="trouve" class="cache">Bravo ! Ouvre sa fiche pour en savoir plus.</p>`,
    },
  ],
};
