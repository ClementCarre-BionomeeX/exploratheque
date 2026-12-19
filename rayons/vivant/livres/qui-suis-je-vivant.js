// SPDX-License-Identifier: LGPL-3.0-or-later
// Qui suis-je ? (vivant) : des indices un par un ; moins on en demande, plus on gagne de points.
// Hypothèse d'abord (19/12) : une seule réponse par être vivant, avec l'indice qui a décidé ; si elle ne colle pas,
// on cite l'indice déjà lu qui la contredisait (jamais « faux, réessaie »).
import { el, echapper, melanger, auHasard } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
import { chargerEspeces, PLANCHES, adresseFiche, adresseImage, longueur, masse, profondeurTexte, placeDansArbre, le } from '../commun/especes.js';

const ESPECES = await chargerEspeces();

/** Cache le nom dans un texte (mots du nom français de 4 lettres ou plus, genre latin) */
export function masquer(texte, e) {
  const mots = [...e.nomFr.split(/[\s'’-]+/), ...e.nomLatin.split(/\s+/)].filter((m) => m.length >= 4);
  let t = texte;
  for (const m of mots) t = t.replace(new RegExp(m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
  return t;
}

const propre = (t) => echapper(t).replace(/&lt;(\/?b)&gt;/g, '<$1>');

/** Les indices détaillés, du plus vague au plus précis : chacun sait se redire pour une autre espèce (f),
 * pour dire quel indice ne colle pas avec une hypothèse. `verifiable: false` : un fait propre à l'espèce. */
export function indicesDetailles(e) {
  const liste = [];
  const ajouter = (f, verifiable = true) => { const t = f(e); if (t) liste.push({ t: propre(t), f: (x) => { const y = f(x); return y ? propre(y) : null; }, verifiable }); };
  ajouter((x) => { const p = PLANCHES[x.planche]; const b = placeDansArbre(x); return `Je suis dans la planche ${p.icone} <b>${p.nom}</b>. Dans l'arbre du vivant, je suis du côté des <b>${b[Math.min(3, b.length - 1)].nom}</b>.`; });
  ajouter((x) => `Mon groupe : <b>${masquer(x.groupe, x)}</b>.`);
  if (e.taille_m) ajouter((x) => (x.taille_m ? `Je mesure jusqu'à <b>${longueur(x.taille_m)}</b>${x.tailleMesure ? ` (${masquer(x.tailleMesure, x)})` : ''}${x.poids_kg ? ` et je pèse jusqu'à <b>${masse(x.poids_kg)}</b>` : ''}.` : null));
  else if (e.surface_km2) ajouter((x) => (x.surface_km2 ? `Je m'étends sur <b>${String(x.surface_km2).replace('.', ',')} km²</b>.` : null));
  if (e.profondeur_m) ajouter((x) => (x.profondeur_m ? `On me trouve <b>${profondeurTexte(x.profondeur_m)}</b>.` : null));
  else if (e.habitat) { const h = `Où je vis : ${masquer(e.habitat, e)}`; ajouter(() => h, false); }
  if (e.mange) { const m = `Ce que je mange : ${masquer(e.mange, e)}`; ajouter(() => m, false); }
  for (const fait of e.faits.slice(0, 2)) { const t = masquer(fait.texte, e); ajouter(() => t, false); }
  return liste;
}

/** Les indices (textes), du plus vague au plus précis */
export function indices(e) { return indicesDetailles(e).map((c) => c.t); }

/** Les indices déjà lus qui ne collent pas avec l'espèce y */
export function contradictions(lus, y) { return lus.filter((c) => c.verifiable && c.f(y) !== c.t); }
const sansBalises = (t) => String(t || '').replace(/<[^>]+>/g, '').replace(/\.$/, '');

export default {
  titre: 'Qui suis-je ? (vivant)',
  sousTitre: 'devine l\'être vivant avec le moins d\'indices possible',

  monter(zone, livre) {
    const carte = el('div', { class: 'carte-appli' });
    const pied = el('div', { class: 'rangee' });
    const zoneHyp = el('div');
    const score = el('div', { class: 'vv-score' });
    zone.append(score, carte, pied, zoneHyp);
    const app = {
      points: livre.lire('points', 0), parties: livre.lire('parties', 0), planche: 'toutes', manches: 0,
      nouvelle(id, planche = app.planche) {
        app.planche = planche;
        const pool = ESPECES.filter((e) => planche === 'toutes' || e.planche === planche);
        app.e = (id && ESPECES.find((x) => x.id === id)) || auHasard(pool);
        app.detail = indicesDetailles(app.e); app.ind = app.detail.map((c) => c.t); app.vus = 1; app.fini = false;
        app.manches += 1;
        // 5 autres propositions : de préférence de la même planche (plus difficile)
        const memes = melanger(ESPECES.filter((x) => x.id !== app.e.id && x.planche === app.e.planche));
        const autres = melanger(ESPECES.filter((x) => x.id !== app.e.id && x.planche !== app.e.planche));
        app.propositions = melanger([app.e, ...memes.slice(0, 3), ...autres].slice(0, 6));
        livre.taire();
        app.dessiner();
      },
      /** Une seule réponse par être vivant : l'hypothèse (et l'indice qui a décidé) se verrouille, puis on compare */
      fabriquerHypothese() {
        const e = app.e;
        const lus = app.detail.slice(0, Math.min(app.vus, app.detail.length));
        app.hyp = hypothese({
          livre, id: `qui-${app.manches}`, memoire: false, rejouer: 'Être vivant suivant ▶',
          question: 'Qui suis-je ? Choisis l\'être vivant qui colle avec <b>tous</b> les indices lus.',
          choix: app.propositions.map((x) => ({ v: x.id, t: x.nomFr })),
          pourquoi: lus.map((c, i) => ({ v: i, t: sansBalises(c.t) })),
          reponse: e.id,
          reveler: () => { app.fini = true; app.dessinerCarte(); },
          comparer: (pari, vrai) => {
            const y = ESPECES.find((x) => x.id === pari);
            if (pari === vrai) {
              const g = app.gain();
              app.points += g; app.parties += 1;
              livre.garder('points', app.points); livre.garder('parties', app.parties); livre.reussir('trouve');
              return `C'est bien ${echapper(le(e))}, trouvé avec ${app.vus} indice${app.vus > 1 ? 's' : ''} : +${g} point${g > 1 ? 's' : ''}.`;
            }
            app.parties += 1; livre.garder('parties', app.parties);
            const debut = `Ton hypothèse : ${echapper(le(y))}. C'était ${echapper(le(e))}.`;
            const contre = contradictions(lus, y);
            if (contre.length) {
              return `${debut} Un indice déjà lu ne collait pas avec ${echapper(le(y))} : <ul class="vv-contre">${contre.slice(0, 2).map((c) => `<li>« ${sansBalises(c.t)} » — mais pour ${echapper(le(y))} : « ${sansBalises(c.f(y) || 'notre source ne le dit pas')} »</li>`).join('')}</ul>Un bon détective vérifie que son suspect colle avec <b>tous</b> les indices.`;
            }
            const suivant = app.detail[app.vus];
            return `${debut} Avec les indices lus, les deux étaient possibles : il fallait un indice de plus pour les départager${suivant ? `. Le suivant disait : « ${sansBalises(suivant.t)} »` : ''}. Quand deux suspects collent, demander un indice vaut mieux que deviner.`;
          },
          apres: (bilan, { restaure }) => {
            score.textContent = `Points : ${app.points} · Parties : ${app.parties}`;
            if (!restaure) livre.signaler('trouve', { vus: app.vus, juste: bilan.pari === bilan.reponse });
            app.dessinerPied();
          },
          recommencer: () => app.nouvelle(),
        });
        zoneHyp.replaceChildren(app.hyp.el);
        return app.hyp;
      },
      dessinerCarte() {
        const e = app.e;
        score.textContent = `Points : ${app.points} · Parties : ${app.parties}`;
        const fig = el('figure', { class: `vv-photo vv-photo-floue${app.fini ? ' nette' : ''}` });
        if (e.photo && (app.fini || app.vus > app.ind.length)) {
          fig.append(el('img', { src: adresseImage(e.photo.fichier), alt: app.fini ? e.nomFr : 'photo floue', style: { maxHeight: '220px' } }));
          if (app.fini) fig.append(el('figcaption', {}, `Photo : ${e.photo.auteur}, ${e.photo.licence}, Wikimedia Commons`));
        }
        carte.replaceChildren(el('h3', { class: 'titre-appli' }, app.fini ? `C'était : ${e.nomFr} (${e.nomLatin})` : '🕵️ Qui suis-je ?'),
          el('div', { class: 'etiquette' }, '📚 Les indices lus'),
          el('ol', { class: 'vv-indices' }, ...app.ind.slice(0, app.vus).map((h) => el('li', { html: h }))),
          fig,
          app.fini ? el('a', { class: 'bouton', href: adresseFiche(e.id) }, '📇 Ouvrir la fiche') : '');
      },
      dessinerPied() {
        const encore = app.ind.length + (app.e.photo ? 1 : 0) - app.vus;
        pied.replaceChildren(
          el('button', { class: 'vv-indice', onclick: () => app.indice(), disabled: app.fini || encore <= 0 }, `💡 Un indice de plus (${Math.max(0, encore)})`),
          app.fini ? '' : el('button', { class: 'petit', onclick: () => app.nouvelle() }, 'Passer ▶'));
      },
      dessiner() { app.dessinerCarte(); app.dessinerPied(); app.fabriquerHypothese(); },
      gain() { return Math.max(1, app.ind.length + 1 - app.vus); },
      indice() { if (app.fini) return; app.vus += 1; app.dessiner(); livre.signaler('indice', { vus: app.vus }); },
      /** Pour les tests : répondre (et verrouiller) avec une espèce et, si on veut, l'indice qui a décidé */
      repondre(x, raison = null) { return app.hyp.parier(x.id, raison); },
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
<p>Comme un détective : lis les indices, demande-en un de plus 💡 si plusieurs suspects collent encore, puis donne <b>une seule</b> hypothèse parmi les six propositions, et dis si tu veux quel indice t'a décidé.</p>
<p>Moins tu demandes d'indices, plus tu gagnes de points. Pas de deuxième essai : si ton hypothèse ne colle pas, on regarde ensemble quel indice la contredisait.</p>
<button class="montre" data-action="nouvelle">Un nouvel être vivant</button>
<div data-quand="trouve" class="cache encadre retiens">Ouvre sa fiche pour en savoir plus, ou passe à l'être vivant suivant.</div>`,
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
<p data-quand="indice" class="cache">Avec la taille et le poids, on commence à y voir clair : un animal sans os de presque 500 kg, il n'y en a pas beaucoup ! Quand un seul suspect colle avec tous les indices, verrouille ton hypothèse.</p>
<p data-quand="trouve" class="cache">Ouvre sa fiche pour en savoir plus.</p>`,
    },
  ],
};
