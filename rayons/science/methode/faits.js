// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits historiques de la planche « La méthode » : chaque fait garde sa citation mot pour mot,
// le fichier de donnees/brut/ où elle se trouve et l'adresse de sa source (révision Wikipédia).
// tests/science-methode-check.mjs vérifie que chaque citation est bien dans son fichier, et chaque valeur dans sa citation.

const WP = (langue, titre, rev) => `https://${langue}.wikipedia.org/w/index.php?title=${encodeURIComponent(titre)}&oldid=${rev}`;

export const SOURCES = {
  biaisEn: { fichier: 'wikipedia-en-Confirmation_bias.json', url: WP('en', 'Confirmation_bias', 1385834609), nom: 'Wikipédia (anglais), « Confirmation bias »' },
  biaisFr: { fichier: 'wikipedia-fr-Biais_de_confirmation.json', url: WP('fr', 'Biais_de_confirmation', 238248356), nom: 'Wikipédia, « Biais de confirmation »' },
  wason: { fichier: 'wikipedia-en-Peter_Cathcart_Wason.json', url: WP('en', 'Peter_Cathcart_Wason', 1386363248), nom: 'Wikipédia (anglais), « Peter Cathcart Wason »' },
  hans: { fichier: 'wikipedia-fr-Hans_le_Malin.json', url: WP('fr', 'Hans_le_Malin', 238909136), nom: 'Wikipédia, « Hans le Malin »' },
  bouton: { fichier: 'wikipedia-fr-Bouton_placebo.json', url: WP('fr', 'Bouton_placebo', 241983384), nom: 'Wikipédia, « Bouton placebo »' },
  placeboFr: { fichier: 'wikipedia-fr-Placebo.json', url: WP('fr', 'Placebo', 220722708), nom: 'Wikipédia, « Placebo »' },
  placeboEn: { fichier: 'wikipedia-en-Placebo.json', url: WP('en', 'Placebo', 1388196024), nom: 'Wikipédia (anglais), « Placebo »' },
  temoin: { fichier: 'wikipedia-fr-Groupe_témoin.json', url: WP('fr', 'Groupe_de_contrôle', 236502295), nom: 'Wikipédia, « Groupe de contrôle »' },
  aveugle: { fichier: 'wikipedia-fr-Double_aveugle.json', url: WP('fr', 'Étude_randomisée_en_double_aveugle', 241707069), nom: 'Wikipédia, « Étude randomisée en double aveugle »' },
  fisher: { fichier: 'wikipedia-fr-Ronald_Aylmer_Fisher.json', url: WP('fr', 'Ronald_Aylmer_Fisher', 241391041), nom: 'Wikipédia, « Ronald Aylmer Fisher »' },
  essai: { fichier: 'wikipedia-en-Randomized_controlled_trial.json', url: WP('en', 'Randomized_controlled_trial', 1388562406), nom: 'Wikipédia (anglais), « Randomized controlled trial »' },
  correlation: { fichier: 'wikipedia-en-Correlation_does_not_imply_causation.json', url: WP('en', 'Correlation_does_not_imply_causation', 1389702175), nom: 'Wikipédia (anglais), « Correlation does not imply causation »' },
};

// v : les nombres que le livre écrit à partir de ce fait (vérifiés dans la citation)
export const FAITS = {
  wasonAnnee: { v: 1960, src: 'biaisEn', cite: "In Peter Wason's initial experiment published in 1960 (which does not mention the term \"confirmation bias\"), he repeatedly challenged participants to identify a rule applying to triples of numbers. They were told that (2,4,6) fits the rule." },
  wasonRegle: { v: null, src: 'biaisEn', cite: 'The actual rule was simply "any ascending sequence", but participants had great difficulty in finding it, often announcing rules that were far more specific, such as "the middle number is the average of the first and last".' },
  wasonPositifs: { v: [11, 13, 15, 12, 19], src: 'biaisEn', cite: 'For example, if they thought the rule was, "Each number is two greater than its predecessor," they would offer a triple that fitted (confirmed) this rule, such as (11,13,15) rather than a triple that violated (falsified) it, such as (11,12,19).' },
  wasonFr: { v: [1960, 2, 4, 6], src: 'biaisFr', cite: "Pour une expérience publiée en 1960, il a défié des sujets d'identifier une règle s'appliquant à des triplets de nombres. Au début, il leur avait été expliqué que les nombres 2-4-6 correspondaient à la règle." },
  wasonVie: { v: [1924, 2003], src: 'wason', cite: "'''Peter Cathcart Wason''' ({{IPAc-en|ˈ|w|eɪ|s|ən}}; 22 April 1924 – 17 April 2003) was an English [[cognitive psychologist]]" },
  hansSecret: { v: null, src: 'hans', cite: "Hans ne possède pas de capacité particulière en calcul ou en lecture. Il interprète des signaux corporels émis inconsciemment par son maître ou par les personnes qui l'interrogent." },
  hansEchec: { v: null, src: 'hans', cite: 'et enfin, quand le questionneur ne connaît pas lui-même la réponse à la question.' },
  hansLivre: { v: 1907, src: 'hans', cite: 'Il publie les conclusions de ses recherches dans un ouvrage paru en 1907' },
  hansPhoto: { v: 1904, src: 'hans', cite: "La polémique autour de Hans aurait véritablement commencé avec la parution d'un article dans le journal ''[[Weltspiegel]]'', le {{date|7|juillet|1904}}." },
  boutonPlacebo: { v: null, src: 'bouton', cite: "Un '''bouton placebo''' est un bouton permettant en apparence de faire quelque chose mais n'ayant en fait aucun effet" },
  boutonAscenseur: { v: null, src: 'bouton', cite: "De la même manière, beaucoup de boutons de fermeture d'[[ascenseur]]s sont des boutons placebos" },
  placeboSucre: { v: null, src: 'placeboEn', cite: 'Common placebos include inert tablets (like sugar pills)' },
  placeboMot: { v: null, src: 'placeboFr', cite: "(« je plairai »)" },
  temoin: { v: null, src: 'temoin', cite: "Dans une expérience scientifique, un '''groupe contrôle,''' ou '''groupe témoin,''' est un groupe d'individus qui ne reçoivent pas le traitement testé." },
  aveugle: { v: null, src: 'hans', cite: "Le principe étant que ni celui qui répond, ni celui qui questionne ne connaissent la réponse." },
  fisherLivre: { v: 1935, src: 'fisher', cite: "qui sort de presse en 1935 et dans lequel il rassemble les principes fondamentaux de la planification d'expériences" },
  fisherAgriculture: { v: null, src: 'essai', cite: 'In the early 20th century, randomized experiments appeared in agriculture, due to [[Jerzy Neyman]]' },
  causeCachee: { v: null, src: 'correlation', cite: 'which is simply a hidden third variable that affects both of the variables observed to be correlated' },
};

/** Petit lien « source » à poser après une phrase */
export function source(cle) {
  const s = SOURCES[FAITS[cle] ? FAITS[cle].src : cle];
  return `<a class="sci-source" href="${s.url}" target="_blank" rel="noopener" title="${s.nom}">[source]</a>`;
}
