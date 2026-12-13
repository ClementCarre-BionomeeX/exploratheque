// SPDX-License-Identifier: LGPL-3.0-or-later
// Qui suis-je ? Deviner un élément à partir d'indices tirés de sa fiche.
import { el, melanger, auHasard, echapper } from '../../../commun/outils.js';
import { chargerElements, FAMILLES_PLURIEL, ORIGINES, degres, joli, adresseFiche } from '../atomes.js';

const ELEMENTS = await chargerElements();
const le = (e) => (/^[aeiouyéèêâîôûh]/i.test(e.nom) ? `l'${e.nom}` : `le ${e.nom}`);
const CELEBRES = [47, 50, 53, 78, 79, 80, 82, 86, 92];
const NIVEAUX = {
  facile: { nom: 'Facile', liste: ELEMENTS.filter((e) => e.z <= 36 || CELEBRES.includes(e.z)) },
  moyen: { nom: 'Moyen', liste: ELEMENTS.filter((e) => e.z <= 86) },
  expert: { nom: 'Expert', liste: ELEMENTS },
};

/** Cache le nom de l'élément dans un texte */
function masquer(texte, e) {
  const nom = e.nom.normalize('NFD').replace(/[̀-ͯ]/g, '');
  let t = texte;
  for (const mot of new Set([e.nom, nom, e.nomAnglais])) {
    t = t.replace(new RegExp(`(?<![\\p{L}])${mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'), '…');
  }
  return t.replace(new RegExp(`(?<![\\p{L}])${e.symbole}(?![\\p{L}])`, 'gu'), '…');
}

/** Les indices, du plus difficile au plus facile. Seules les valeurs connues donnent un indice. */
function indices(e) {
  const t = [];
  if (e.etat) t.push(`À 20 °C, je suis ${e.etat === 'gaz' ? 'un gaz' : `un ${e.etat}`}${e.etatPrevu ? ' (du moins, c\'est ce qu\'on pense)' : ''}.`);
  if (e.origines) t.push(`Mes atomes sont nés ici : ${e.origines.map((o) => `${ORIGINES[o].icone} ${ORIGINES[o].nom}`).join(' ; ')}.`);
  if (e.fusionK !== null && !e.fusionPrevue) t.push(`Je fonds à ${degres(e.fusionK)}.`);
  if (e.densite !== null && !e.densitePrevue) t.push(e.densite < 0.01 ? `Un litre de moi pèse ${joli(e.densite * 1000)} g.` : `Un litre de moi pèse ${joli(e.densite)} kg.`);
  if (e.radioactif) t.push('Je suis radioactif.');
  if (e.magnetique) t.push(e.aimantFroid ? `Un aimant m'attire, mais ${e.aimantFroid}.` : 'Un aimant m\'attire.');
  t.push(e.decouverte === 'Antiquité' ? 'On me connaît depuis l\'Antiquité.' : `On m'a découvert ou fabriqué en ${e.decouverte}.`);
  if (e.usages && e.usages.length) t.push(`On m'utilise pour : ${masquer(auHasard(e.usages), e)}.`);
  t.push(`Je suis dans la famille des ${FAMILLES_PLURIEL[e.famille] || e.famille}.`);
  t.push(`Je suis sur la ligne ${e.periode}${e.groupe ? `, colonne ${e.groupe}` : ''} du tableau.`);
  if (e.origineNom) t.push(`D'où vient mon nom : ${masquer(e.origineNom, e)}`);
  t.push(`Mon numéro est entre ${Math.max(1, e.z - 3)} et ${Math.min(118, e.z + 3)}.`);
  return t;
}

export default {
  titre: 'Qui suis-je ?',
  sousTitre: 'devine l\'élément avec le moins d\'indices possible',

  monter(zone, livre) {
    const boite = el('div', { class: 'at-quiz' });
    zone.append(boite);
    const app = {
      niveau: livre.lire('niveau', 'facile'), score: 0, manches: 0,
      record: livre.lire('record', 0),
      nouvelle() {
        const liste = NIVEAUX[app.niveau].liste;
        app.cible = auHasard(liste);
        app.indices = indices(app.cible);
        app.vus = 1;
        app.fini = false;
        const autres = melanger(liste.filter((e) => e.z !== app.cible.z)).slice(0, 5);
        app.choix = melanger([app.cible, ...autres]);
        app.dessiner();
      },
      dessiner() {
        const niveaux = el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, 'Niveau :'),
          ...Object.entries(NIVEAUX).map(([id, n]) => el('button', { class: `petit${id === app.niveau ? ' actif' : ''}`, onclick: () => { app.niveau = id; livre.garder('niveau', id); app.nouvelle(); } }, n.nom)));
        const liste = el('ol', { class: 'at-indices' }, ...app.indices.slice(0, app.vus).map((t) => el('li', {}, t)));
        const reponses = el('div', { class: 'at-reponses' }, ...app.choix.map((e) => el('button', {
          'data-z': e.z,
          class: app.fini && e.z === app.cible.z ? 'juste' : '',
          disabled: app.fini || (app.rates || []).includes(e.z),
          onclick: () => app.repondre(e),
        }, `${e.symbole} · ${e.nom}`)));
        const bas = el('div', { class: 'rangee' },
          app.fini ? el('button', { class: 'principal', onclick: app.nouvelle }, 'Élément suivant ▶') : el('button', { disabled: app.vus >= app.indices.length, onclick: () => { app.vus += 1; app.dessiner(); } }, '💡 Un indice de plus'),
          app.fini ? el('a', { class: 'bouton', href: adresseFiche(app.cible.z) }, `Fiche : ${app.cible.nom}`) : null,
          el('span', { class: 'etiquette' }, `Score : ${app.score} · Record : ${app.record}`));
        boite.replaceChildren(niveaux, el('div', { class: 'titre-appli' }, 'Qui suis-je ?'), liste, reponses, bas);
      },
      repondre(e) {
        if (e.z === app.cible.z) {
          const points = Math.max(1, app.indices.length - app.vus + 1 - (app.rates || []).length);
          app.score += points;
          if (app.score > app.record) { app.record = app.score; livre.garder('record', app.record); }
          app.fini = true; app.rates = [];
          livre.dire(`Bravo, c'est ${echapper(le(e))} ! +${points} point${points > 1 ? 's' : ''}.`, 'bon');
          livre.signaler('trouve', { indices: app.vus });
          if (app.vus === 1) livre.reussir('premier-indice');
        } else {
          app.rates = [...(app.rates || []), e.z];
          app.vus = Math.min(app.indices.length, app.vus + 1);
          livre.dire(`Non, ce n'est pas ${echapper(le(e))}. Voici un indice de plus.`, 'attention');
        }
        app.dessiner();
      },
    };
    app.nouvelle();
    return app;
  },

  pages: [
    {
      chapitre: 'Jouer', titre: 'Devine qui je suis',
      texte: `<p>Un élément se cache. Il te donne un premier <b>indice</b> sur lui.</p>
<p>Tu peux répondre tout de suite, ou demander un indice de plus 💡.</p>
<p>Moins tu utilises d'indices, plus tu gagnes de points. Une mauvaise réponse donne un indice… mais coûte un point.</p>
<div data-quand="trouve" class="cache encadre retiens">Trouvé ! Ouvre sa fiche pour en savoir plus, ou passe à l'élément suivant.</div>`,
    },
    {
      chapitre: 'Jouer', titre: 'Des astuces de détective',
      texte: `<p><b>Liquide à 20 °C ?</b> Il n'y en a que deux : le brome et le mercure.</p>
<p><b>Un gaz</b> ? Regarde à droite du tableau, plus l'hydrogène tout en haut à gauche.</p>
<p><b>Né au Big Bang</b> ? Ce sont les tout premiers éléments, les plus légers.</p>
<p><b>Fabriqué seulement en laboratoire</b> ? C'est sûrement un des derniers du tableau.</p>
<p>Le niveau <b>Expert</b> cache les 118 éléments !</p>`,
    },
  ],
};
