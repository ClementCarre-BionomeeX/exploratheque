// SPDX-License-Identifier: LGPL-3.0-or-later
// Les licences Creative Commons (version 4.0), CC0 et « tous droits réservés » : table, choix guidé, remix.
// Module pur (sans DOM) : utilisé par les livres « licences » et « ma-licence », par badge.js et par les tests.

/** Les quatre « briques » des licences Creative Commons, en mots simples */
export const ELEMENTS = {
  by: { code: 'BY', nom: 'Attribution', simple: 'Dis mon nom', detail: 'Il faut écrire le nom de l\'auteur, mettre un lien vers la licence et dire si on a changé quelque chose.' },
  sa: { code: 'SA', nom: 'Partage dans les mêmes conditions', simple: 'Partage pareil', detail: 'Si on transforme l\'œuvre, on doit donner la nouvelle version avec la même licence.' },
  nc: { code: 'NC', nom: 'Pas d\'utilisation commerciale', simple: 'Pas pour gagner de l\'argent', detail: 'On n\'a pas le droit de la vendre ni de s\'en servir pour gagner de l\'argent.' },
  nd: { code: 'ND', nom: 'Pas de modification', simple: 'Ne change rien', detail: 'On peut la copier et la partager, mais pas diffuser une version transformée.' },
};

const cc = (c, nom) => {
  const elements = c.split('-');
  return {
    id: c, code: `CC ${c.toUpperCase()} 4.0`, court: `CC ${c.toUpperCase()}`, nom, elements,
    url: `https://creativecommons.org/licenses/${c}/4.0/deed.fr`,
    permet: { copier: true, modifier: !elements.includes('nd'), vendre: !elements.includes('nc'), nomObligatoire: true },
  };
};

/** Toutes les licences connues du livre, rangées comme sur creativecommons.org */
export const LICENCES = {
  cc0: {
    id: 'cc0', code: 'CC0 1.0', court: 'CC0', nom: 'Je donne tout (domaine public volontaire)', elements: [],
    url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr',
    permet: { copier: true, modifier: true, vendre: true, nomObligatoire: false },
  },
  by: cc('by', 'Attribution'),
  'by-sa': cc('by-sa', 'Attribution – Partage dans les mêmes conditions'),
  'by-nd': cc('by-nd', 'Attribution – Pas de modification'),
  'by-nc': cc('by-nc', 'Attribution – Pas d\'utilisation commerciale'),
  'by-nc-sa': cc('by-nc-sa', 'Attribution – Pas d\'utilisation commerciale – Partage dans les mêmes conditions'),
  'by-nc-nd': cc('by-nc-nd', 'Attribution – Pas d\'utilisation commerciale – Pas de modification'),
  'tous-droits': {
    id: 'tous-droits', code: 'Tous droits réservés', court: '©', nom: 'Pas de licence : il faut me demander', elements: [],
    url: null,
    permet: { copier: false, modifier: false, vendre: false, nomObligatoire: true },
  },
};
/** Les six licences Creative Commons, du plus permissif au moins permissif (ordre de creativecommons.org) */
export const SIX = ['by', 'by-sa', 'by-nd', 'by-nc', 'by-nc-sa', 'by-nc-nd'];

/** Une phrase en mots simples pour chaque licence (pour le badge et l'autocollant) */
export const PHRASES = {
  cc0: 'Je donne mon œuvre à tout le monde : chacun peut la copier, la changer et même la vendre.',
  by: 'Tu peux tout faire avec mon œuvre, même la vendre, si tu dis mon nom.',
  'by-sa': 'Tu peux la copier, la changer, même la vendre, si tu dis mon nom et si tu partages ta version pareil.',
  'by-nd': 'Tu peux la copier et la partager, même pour gagner de l\'argent, si tu dis mon nom et si tu ne la changes pas.',
  'by-nc': 'Tu peux la copier et la changer si tu dis mon nom, mais pas pour gagner de l\'argent.',
  'by-nc-sa': 'Tu peux la copier et la changer si tu dis mon nom, pas pour gagner de l\'argent, et en partageant ta version pareil.',
  'by-nc-nd': 'Tu peux la copier et la partager si tu dis mon nom, sans la changer et sans gagner d\'argent.',
  'tous-droits': 'Pour copier, montrer ou changer mon œuvre, il faut me demander d\'abord.',
};

/** Les questions du livre « Choisis ta licence », dans l'ordre. Chaque réponse est oui (true) ou non (false). */
export const QUESTIONS = {
  permission: { texte: 'Veux-tu donner des permissions à l\'avance ?', oui: 'Oui, je veux qu\'on puisse s\'en servir sans me demander', non: 'Non, on doit me demander à chaque fois', aide: 'Sans licence, la loi dit déjà : il faut ta permission pour copier ou montrer ton œuvre.' },
  toutDonner: { texte: 'Veux-tu tout donner, sans aucune condition ?', oui: 'Oui, je donne tout', non: 'Non, je pose mes conditions', aide: 'Tout donner, c\'est CC0 : même pas besoin de dire ton nom (mais en France, ton nom reste à toi).' },
  modifier: { texte: 'Les autres peuvent-ils la changer (faire un remix, une suite, une nouvelle version) ?', oui: 'Oui, ils peuvent la changer', non: 'Non, elle doit rester comme je l\'ai faite', aide: 'Changer, c\'est par exemple recolorier ton dessin, ajouter une suite à ton histoire, mettre ta chanson dans un film.' },
  pareil: { texte: 'S\'ils la changent, doivent-ils partager leur version avec la même licence ?', oui: 'Oui, ils partagent pareil', non: 'Non, ils font comme ils veulent', aide: 'C\'est la règle « partage dans les mêmes conditions » : ce qui a été donné reste donné.' },
  vendre: { texte: 'Peut-on s\'en servir pour gagner de l\'argent (la vendre, l\'imprimer sur des tee-shirts…) ?', oui: 'Oui, même pour gagner de l\'argent', non: 'Non, pas pour gagner de l\'argent', aide: 'Si tu dis non, ceux qui veulent la vendre devront te demander la permission.' },
};
/** Les questions à poser, selon les réponses déjà données (on ne pose pas une question inutile) */
export function questionsAPoser(r = {}) {
  const q = ['permission'];
  if (r.permission === false) return q;
  q.push('toutDonner');
  if (r.toutDonner === true) return q;
  q.push('modifier');
  if (r.modifier !== false) q.push('pareil');
  q.push('vendre');
  return q;
}

/** Choisit la licence qui correspond aux réponses. Le nom (BY) est toujours demandé, sauf pour CC0. */
export function choisirLicence({ permission = true, toutDonner = false, modifier = true, pareil = false, vendre = true } = {}) {
  if (!permission) return 'tous-droits';
  if (toutDonner) return 'cc0';
  const nc = vendre ? '' : '-nc';
  if (!modifier) return `by${nc}-nd`;
  return `by${nc}${pareil ? '-sa' : ''}`;
}

/** Les licences possibles pour un remix qui mélange des œuvres sous ces licences (règles des résumés CC) :
 *  ND → on ne peut pas diffuser de version modifiée ; SA → même licence ; NC → le remix reste non commercial ;
 *  BY → il faut garder les noms (donc pas CC0). Renvoie [] si le remix ne peut pas être partagé. */
export function licencesPourRemix(sources) {
  const candidats = ['cc0', ...SIX];
  if (sources.some((s) => !LICENCES[s] || s === 'tous-droits' || LICENCES[s].elements.includes('nd'))) return [];
  return candidats.filter((c) => sources.every((s) => {
    const e = LICENCES[s].elements;
    const r = LICENCES[c].elements;
    if (e.includes('by') && !r.includes('by')) return false;
    if (e.includes('nc') && !r.includes('nc')) return false;
    if (e.includes('sa') && c !== s) return false;
    return true;
  }));
}

/** Le texte à écrire sous une œuvre : « Mon dragon » de Sacha (2026), licence CC BY-SA 4.0 — adresse */
export function mention({ titre, auteur, annee, licence }) {
  const L = LICENCES[licence];
  const t = titre ? `« ${titre} »` : 'Œuvre';
  const a = auteur ? ` de ${auteur}` : '';
  const d = annee ? ` (${annee})` : '';
  if (licence === 'tous-droits') return `${t}${a}${d} — tous droits réservés : demande-moi la permission.`;
  return `${t}${a}${d} — licence ${L.code} : ${L.url}`;
}
