// SPDX-License-Identifier: LGPL-3.0-or-later
// « Hypothèse d'abord » (règle de Clément, 19/12) pour les défis de construction de la planche « Comment pense un
// ordinateur » : avant que le juge essaie le montage (ou le programme), l'enfant PRÉDIT ce que le juge va trouver —
// combien de lignes de la table, d'instants du chronogramme ou d'essais vont marcher — en suivant lui-même son montage
// (interrupteurs, fils, instructions). Puis le juge vérifie, et la comparaison explique l'écart sans juger.
// Plus de « ✅ Vérifier » jusqu'à ce que ça passe : chaque vérification est une manche, avec sa prédiction.
//
//   const P = predictionJuge({ livre, id, zone, mesure, juger, quoi })   (id : une chaîne, ou une fonction relue à chaque manche)
//     mesure()  → { total, unite, question, rappel }      ce que le juge va essayer (relu à chaque manche)
//                 ou { ouiNon: true, question, rappel }    quand compter les essais coûterait trop (les processeurs)
//     juger()   → { justes } (ou { ok } en oui-non)        lance le VRAI juge (il dessine son résultat lui-même)
//     quoi      'montage' | 'programme' | 'processeur'      (pour les phrases)
//   P.ouvrir()          nouvelle manche (le bouton « ✅ Vérifier » du défi l'appelle)
//   P.parier(v, raison) ouvre si besoin, verrouille v → Promise du bilan (pour les tests)
//   P.h                 le composant de la manche en cours (commun/hypothese.js) ; P.oublier() (changement de défi)
//
//   compte('lignes') : { format, formatEcart } pour le `nombre` d'une hypothèse (« 1 ligne », « 3 lignes »).
//   bloquerAvant(...elements) : une page d'exploration dont l'appli montrerait la réponse reste floue et
//   intouchable tant que l'hypothèse `id` n'est pas verrouillée (classe .robots-avant-hyp, voir robots.css).
import { el } from '../../../commun/outils.js';
import { hypothese } from '../../../commun/hypothese.js';

const MOTS = {
  montage: { le: 'ton montage', Le: 'Ton montage' },
  programme: { le: 'ton programme', Le: 'Ton programme' },
  processeur: { le: 'ton processeur', Le: 'Ton processeur' },
};

/** Les raisons proposées : la bonne démarche est d'essayer (ou de suivre) soi-même avant le juge */
const POURQUOI = {
  montage: [
    { v: 'essaye', t: 'J\'ai essayé moi-même, cas par cas, avec les interrupteurs', juste: true },
    { v: 'tete', t: 'J\'ai suivi les fils dans ma tête, porte après porte', retour: 'Suivre les fils dans sa tête, c\'est ce que font les ingénieurs. Le juge, lui, n\'oublie aucun cas : s\'il n\'est pas d\'accord avec toi, essaie ce cas-là avec les interrupteurs.' },
    { v: 'tente', t: 'Je n\'ai pas vérifié : je tente', retour: 'Le juge fait exactement ce que tu peux faire toi-même : régler les entrées et regarder les lampes. En essayant d\'abord, tu sais déjà ce qu\'il va dire.' },
  ],
  programme: [
    { v: 'essaye', t: 'J\'ai suivi mon programme ligne par ligne, avec les nombres du juge', juste: true },
    { v: 'joue', t: 'Je l\'ai fait tourner (⏯) et regardé', retour: 'Le faire tourner, c\'est un bon essai… mais pour UN seul jeu de nombres (ou un seul labyrinthe). Le juge en essaie plusieurs : pense aux cas extrêmes (0, le plus grand, le plus court).' },
    { v: 'tente', t: 'Je n\'ai pas vérifié : je tente', retour: 'Le juge suit ton programme instruction par instruction. Tu peux le faire avant lui, sur papier : c\'est comme ça qu\'on trouve un bug sans ordinateur.' },
  ],
};
POURQUOI.processeur = POURQUOI.montage;

/** 1 ligne, 3 lignes (unite au pluriel : « lignes », « essais »…) */
export const pluriel = (v, unite = '') => `${String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}${unite ? ` ${Math.abs(v) > 1 ? unite : unite.replace(/s$/, '')}` : ''}`;

/** Pour `nombre` d'une hypothèse : « 1 ligne », « 3 lignes » (le composant n'accorde pas l'unité) */
export const compte = (unite) => ({ format: (v) => pluriel(v, unite), formatEcart: (v) => pluriel(v, unite) });

/** La comparaison, sans juger : ce que l'écart apprend */
function phraseEcart(pari, vrai, total, q) {
  if (pari === vrai) return vrai === total ? `Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ${q.le} avant le juge.`
    : `Tu savais déjà combien de cas clochaient : regarde lesquels (en rouge), ce sont eux qui disent quoi changer.`;
  if (pari > vrai) return `${q.Le} rate plus de cas que tu ne pensais : le juge montre le premier qui cloche. Rejoue ce cas toi-même pour voir ce qui s'y passe.`;
  return `${q.Le} marche mieux que prévu : un cas que tu croyais raté passe. Suis-le dans ta tête pour comprendre pourquoi.`;
}

export function predictionJuge({ livre, id, zone, mesure, juger, quoi = 'montage' }) {
  const q = MOTS[quoi] || MOTS.montage;
  const P = { h: null, el: el('div', { class: 'pred-juge cache' }) };
  if (zone) zone.append(P.el);
  P.ouvrir = () => {
    if (P.h && P.h.etat === 'question') { P.el.classList.remove('cache'); viser(); return P.h; }
    const m = mesure();
    const ici = typeof id === 'function' ? id() : id;
    const commun = {
      livre, id: ici, memoire: false, rejouer: false, question: m.question, rappel: m.rappel,
      pourquoi: POURQUOI[quoi] || POURQUOI.montage,
      pret: m.pret,
      apres: (b) => { livre.signaler('prediction', { id: ici, ...b }); },
    };
    if (m.ouiNon) {
      P.h = hypothese({ ...commun,
        choix: [{ v: 'tous', t: 'Tout va passer', icone: '✔️' }, { v: 'pas-tous', t: 'Au moins un essai va rater', icone: '✘' }],
        motResultat: 'Le juge a trouvé',
        reveler: () => (juger().ok ? 'tous' : 'pas-tous'),
        expliquer: (v) => (v === 'tous' ? 'Tous les essais passent.' : 'Le juge montre le premier essai qui rate : c\'est par lui qu\'il faut commencer.'),
      });
    } else {
      const total = m.total;
      P.h = hypothese({ ...commun,
        nombre: { min: 0, max: total, pas: 1, depart: total, format: (v) => pluriel(v, m.unite), formatEcart: (v) => pluriel(v, m.unite), reperes: [{ v: 0, t: 'aucun' }, { v: Math.round(total / 2), t: 'la moitié' }, { v: total, t: `tous (${total})` }] },
        tolerance: total <= 20 ? 0 : Math.round(total / 50),
        reveler: () => juger().justes,
        comparer: (pari, vrai, { defaut }) => `${defaut} ${phraseEcart(pari, vrai, total, q)}`,
      });
    }
    P.h.el.classList.add('pred-juge-hyp');
    P.el.replaceChildren(P.h.el);
    P.el.classList.remove('cache');
    viser();
    return P.h;
  };
  function viser() { if (P.el.scrollIntoView) P.el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  P.parier = async (v, raison = null) => {
    const h = P.ouvrir();
    await h.parier(v, raison);
    return h.bilan;
  };
  /** Une autre page ou un autre défi : la manche en cours est oubliée (rien n'est noté) */
  P.oublier = () => { P.h = null; P.el.replaceChildren(); P.el.classList.add('cache'); };
  return P;
}

/** Floute et bloque des éléments de l'appli jusqu'au verrou de l'hypothèse (signal « hypothese-<id> ») */
export function bloquerAvant(...elements) {
  for (const e of elements) if (e) { e.classList.add('robots-avant-hyp'); e.setAttribute('aria-hidden', 'true'); e.inert = true; }
  return () => { for (const e of elements) if (e) { e.classList.remove('robots-avant-hyp'); e.removeAttribute('aria-hidden'); e.inert = false; } };
}
