// SPDX-License-Identifier: LGPL-3.0-or-later
// Qui suis-je ? Deviner un élément à partir d'indices tirés de sa fiche.
import { el, melanger, auHasard, echapper } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';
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

/** Les indices, du plus difficile au plus facile. Seules les valeurs connues donnent un indice.
 * Chaque indice sait se redire pour un autre élément (f) : on peut donc dire quel indice ne colle pas avec une hypothèse. */
function indices(e) {
  const t = [];
  const ajouter = (f, verifiable = true) => { const texte = f(e); if (texte) t.push({ t: texte, f, verifiable }); };
  const etat = (x) => (x.etat ? `À 20 °C, je suis ${x.etat === 'gaz' ? 'un gaz' : `un ${x.etat}`}${x.etatPrevu ? ' (du moins, c\'est ce qu\'on pense)' : ''}.` : null);
  if (e.etat) ajouter(etat);
  if (e.origines) ajouter((x) => (x.origines ? `Mes atomes sont nés ici : ${x.origines.map((o) => `${ORIGINES[o].icone} ${ORIGINES[o].nom}`).join(' ; ')}.` : null));
  if (e.fusionK !== null && !e.fusionPrevue) ajouter((x) => (x.fusionK !== null && !x.fusionPrevue ? `Je fonds à ${degres(x.fusionK)}.` : null));
  if (e.densite !== null && !e.densitePrevue) ajouter((x) => (x.densite === null || x.densitePrevue ? null : x.densite < 0.01 ? `Un litre de moi pèse ${joli(x.densite * 1000)} g.` : `Un litre de moi pèse ${joli(x.densite)} kg.`));
  if (e.radioactif) ajouter((x) => (x.radioactif ? 'Je suis radioactif.' : 'Je ne suis pas radioactif.'));
  if (e.magnetique) ajouter((x) => (x.magnetique ? (x.aimantFroid ? `Un aimant m'attire, mais ${x.aimantFroid}.` : 'Un aimant m\'attire.') : 'Un aimant ne m\'attire pas.'));
  ajouter((x) => (x.decouverte === 'Antiquité' ? 'On me connaît depuis l\'Antiquité.' : `On m'a découvert ou fabriqué en ${x.decouverte}.`));
  if (e.usages && e.usages.length) { const u = `On m'utilise pour : ${masquer(auHasard(e.usages), e)}.`; ajouter(() => u, false); }
  ajouter((x) => `Je suis dans la famille des ${FAMILLES_PLURIEL[x.famille] || x.famille}.`);
  ajouter((x) => `Je suis sur la ligne ${x.periode}${x.groupe ? `, colonne ${x.groupe}` : ''} du tableau.`);
  if (e.origineNom) { const o = `D'où vient mon nom : ${masquer(e.origineNom, e)}`; ajouter(() => o, false); }
  const bas = Math.max(1, e.z - 3); const haut = Math.min(118, e.z + 3);
  ajouter((x) => (x.z >= bas && x.z <= haut ? `Mon numéro est entre ${bas} et ${haut}.` : `Mon numéro est le ${x.z}.`));
  return t;
}

const sansPoint = (t) => t.replace(/\.$/, '');

/** Les indices déjà lus qui ne collent pas avec l'élément y */
function contradictions(lus, y) {
  return lus.filter((c) => c.verifiable && c.f(y) !== c.t);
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
        app.manches += 1;
        app.hyp = null;
        app.dessiner();
      },
      /** Une seule réponse par élément : l'hypothèse (et l'indice qui a décidé) se verrouille, puis on compare */
      fabriquerHypothese() {
        const lus = () => app.indices.slice(0, app.vus);
        app.hyp = hypothese({
          livre, id: `qui-${app.manches}`, memoire: false, rejouer: 'Élément suivant ▶',
          question: 'Qui suis-je ? Choisis l\'élément qui colle avec <b>tous</b> les indices lus.',
          choix: app.choix.map((e) => ({ v: e.z, t: `${e.symbole} · ${e.nom}` })),
          pourquoi: lus().map((c, i) => ({ v: i, t: c.t })),
          reponse: app.cible.z,
          reveler: () => { app.fini = true; app.figer(); },
          comparer: (pari, vrai, { raison }) => {
            const y = ELEMENTS[pari - 1];
            if (pari === vrai) {
              const points = Math.max(1, app.indices.length - app.vus + 1);
              app.score += points;
              if (app.score > app.record) { app.record = app.score; livre.garder('record', app.record); }
              livre.signaler('trouve', { indices: app.vus });
              if (app.vus === 1) livre.reussir('premier-indice');
              return `C'est bien ${echapper(le(y))}, trouvé avec ${app.vus} indice${app.vus > 1 ? 's' : ''} : +${points} point${points > 1 ? 's' : ''}.`;
            }
            const contre = contradictions(lus(), y);
            const debut = `Ton hypothèse : ${echapper(le(y))}. C'était ${echapper(le(app.cible))}.`;
            if (contre.length) {
              return `${debut} Un indice déjà lu ne collait pas avec ${echapper(le(y))} : <ul class="at-contre">${contre.slice(0, 2).map((c) => `<li>« ${echapper(sansPoint(c.t))} » — mais ${echapper(le(y))} : « ${echapper(sansPoint(c.f(y) || 'on ne sait pas'))} »</li>`).join('')}</ul>Un bon détective vérifie que son suspect colle avec <b>tous</b> les indices.`;
            }
            const suivant = app.indices[app.vus];
            return `${debut} Avec les indices lus, les deux étaient possibles : il fallait un indice de plus pour les départager${suivant ? `. Le suivant disait : « ${echapper(sansPoint(suivant.t))} »` : ''}. Quand deux suspects collent, demander un indice vaut mieux que deviner.`;
          },
          apres: () => boite.querySelector('.at-fiche-cible').classList.remove('cache'),
          recommencer: () => app.nouvelle(),
        });
        return app.hyp;
      },
      figer() { if (app.btnIndice) app.btnIndice.disabled = true; },
      dessiner() {
        const niveaux = el('div', { class: 'rangee' }, el('span', { class: 'etiquette' }, 'Niveau :'),
          ...Object.entries(NIVEAUX).map(([id, n]) => el('button', { class: `petit${id === app.niveau ? ' actif' : ''}`, onclick: () => { app.niveau = id; livre.garder('niveau', id); app.nouvelle(); } }, n.nom)));
        const liste = el('ol', { class: 'at-indices' }, ...app.indices.slice(0, app.vus).map((c) => el('li', {}, c.t)));
        app.btnIndice = el('button', { disabled: app.fini || app.vus >= app.indices.length, onclick: () => { app.vus += 1; app.dessiner(); } }, '💡 Un indice de plus');
        const bas = el('div', { class: 'rangee' }, app.btnIndice,
          el('span', { class: 'etiquette' }, `Score : ${app.score} · Record : ${app.record}`));
        const h = app.fabriquerHypothese();
        boite.replaceChildren(niveaux, el('div', { class: 'titre-appli' }, 'Qui suis-je ?'), el('div', { class: 'etiquette' }, '📚 Les indices lus'), liste, bas, h.el,
          el('a', { class: 'bouton at-fiche-cible cache', href: adresseFiche(app.cible.z) }, `Fiche : ${app.cible.nom}`));
      },
      /** Pour les tests : répondre (et verrouiller) */
      repondre(e, raison = null) { return app.hyp.parier(e.z, raison); },
    };
    app.nouvelle();
    return app;
  },

  pages: [
    {
      chapitre: 'Jouer', titre: 'Devine qui je suis',
      texte: `<p>Un élément se cache. Il te donne un premier <b>indice</b> sur lui.</p>
<p>Comme un détective : lis les indices, demande-en un de plus 💡 si plusieurs suspects collent encore, puis donne <b>une seule</b> hypothèse, et dis quel indice t'a décidé.</p>
<p>Moins tu utilises d'indices, plus tu gagnes de points. Pas de deuxième essai : si tu te trompes, on regarde ensemble quel indice ne collait pas.</p>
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
