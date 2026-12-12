// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits de la planche « Les méthodes des écrivains » : chaque fait garde sa citation mot pour mot,
// le fichier de donnees/brut/ où elle se trouve et l'adresse de sa source.
// tests/creer-methodes-check.mjs vérifie que chaque citation est dans son fichier, que la révision est la bonne
// et que chaque nombre écrit par les livres (v) est dans la citation.

const WP = (langue, titre, rev, site = 'wikipedia') => `https://${langue}.${site}.org/w/index.php?title=${encodeURIComponent(titre)}&oldid=${rev}`;

export const SOURCES = {
  martin: { fichier: 'wikiquote-en-George_R._R._Martin.json', url: WP('en', 'George_R._R._Martin', 4042026, 'wikiquote'), nom: 'Wikiquote (anglais), « George R. R. Martin » (entretien de 2006)', rev: 4042026 },
  poeWp: { fichier: 'wikipedia-en-The_Philosophy_of_Composition.json', url: WP('en', 'The_Philosophy_of_Composition', 1386532904), nom: 'Wikipédia (anglais), « The Philosophy of Composition »', rev: 1386532904 },
  poe: { fichier: 'poe-philosophy-of-composition.txt', url: 'https://www.eapoe.org/works/essays/philcomp.htm', nom: 'Edgar Allan Poe, « The Philosophy of Composition » (1846), texte intégral' },
  tchekhov: { fichier: 'wikipedia-fr-Fusil_de_Tchekhov.json', url: WP('fr', 'Fusil_de_Tchekhov', 233516540), nom: 'Wikipédia, « Fusil de Tchekhov »', rev: 233516540 },
  tchekhovEn: { fichier: "wikipedia-en-Chekhov's_gun.json", url: WP('en', "Chekhov's_gun", 1388242372), nom: 'Wikipédia (anglais), « Chekhov\'s gun »', rev: 1388242372 },
  twist: { fichier: 'wikipedia-en-Plot_twist.json', url: WP('en', 'Plot_twist', 1383460630), nom: 'Wikipédia (anglais), « Plot twist »', rev: 1383460630 },
  hemingway: { fichier: 'wikipedia-en-A_Farewell_to_Arms.json', url: WP('en', 'A_Farewell_to_Arms', 1390339902), nom: 'Wikipédia (anglais), « A Farewell to Arms »', rev: 1390339902 },
  processus: { fichier: 'wikipedia-en-Writing_process.json', url: WP('en', 'Writing_process', 1388199592), nom: 'Wikipédia (anglais), « Writing process »', rev: 1388199592 },
  brouillon: { fichier: 'wikipedia-fr-Brouillon.json', url: WP('fr', 'Brouillon', 241221896), nom: 'Wikipédia, « Brouillon »', rev: 241221896 },
  flocon: { fichier: 'ingermanson-snowflake-extraits.txt', url: 'https://www.advancedfictionwriting.com/articles/snowflake-method/', nom: 'Randy Ingermanson, « The Snowflake Method For Designing A Novel »' },
  oulipo: { fichier: 'wikipedia-fr-Oulipo.json', url: WP('fr', 'Oulipo', 241577560), nom: 'Wikipédia, « Oulipo »', rev: 241577560 },
  lipogramme: { fichier: 'wikipedia-fr-Lipogramme.json', url: WP('fr', 'Lipogramme', 236528552), nom: 'Wikipédia, « Lipogramme »', rev: 236528552 },
  disparition: { fichier: 'wikipedia-fr-La_Disparition.json', url: WP('fr', 'La_Disparition', 241499883), nom: 'Wikipédia, « La Disparition »', rev: 241499883 },
  queneau: { fichier: 'wikipedia-fr-Exercices_de_style.json', url: WP('fr', 'Exercices_de_style', 240279117), nom: 'Wikipédia, « Exercices de style »', rev: 240279117 },
  cadavre: { fichier: 'wikipedia-fr-Cadavre_exquis.json', url: WP('fr', 'Cadavre_exquis', 239769051), nom: 'Wikipédia, « Cadavre exquis »', rev: 239769051 },
};

// v : les nombres que les livres écrivent à partir de ce fait (vérifiés dans la citation)
export const FAITS = {
  // --- Jardinier ou architecte (George R. R. Martin, 2006) ---
  martinAnalogie: { v: null, src: 'martin', cite: 'There are many different kinds of writers, I like to use the analogy of architects and gardeners.' },
  martinArchitecte: { v: null, src: 'martin', cite: 'There are some writers who are architects, and they plan everything, they blueprint everything' },
  martinJardinier: { v: null, src: 'martin', cite: "They sort of know what seed they've planted — whether it's an oak or an elm, or a horror story or a science fiction story, but they don't how big it's going to be, or what shape it's going to take." },
  martinLui: { v: null, src: 'martin', cite: 'I am much more a gardener than an architect.' },
  martinDate: { v: 2006, src: 'martin', cite: 'in Episode 54,  (4 August 2006)' },
  // --- Partir de la fin (Poe, 1846) ---
  poeAnnee: { v: 1846, src: 'poeWp', cite: 'is an 1846 [[essay]] by the American writer [[Edgar Allan Poe]]' },
  poeFin: { v: null, src: 'poeWp', cite: 'a work of fiction should be written only after the author has decided how it is to end' },
  poeDoute: { v: null, src: 'poeWp', cite: 'It is uncertain if it is an authentic portrayal of Poe\'s own method.' },
  poeCorbeau: { v: null, src: 'poe', cite: 'Here then the poem may be said to have its beginning — at the end, where all works of art should begin' },
  poeDenouement: { v: null, src: 'poe', cite: 'Nothing is more clear than that every plot, worth the name, must be elaborated to its dénouement before any thing be attempted with the pen.' },
  poeConsequence: { v: null, src: 'poe', cite: 'It is only with the dénouement constantly in view that we can give a plot its indispensable air of consequence, or causation' },
  godwin: { v: null, src: 'poe', cite: 'By the way, are you aware that Godwin wrote his ‘Caleb Williams’ backwards?' },
  tchekhov: { v: null, src: 'tchekhov', cite: 'selon lequel chaque détail mémorable dans un récit de fiction doit être nécessaire et irremplaçable' },
  tchekhovNom: { v: null, src: 'tchekhov', cite: 'également appelé \'\'\'loi de conservation des détails\'\'\'' },
  tchekhovPromesse: { v: null, src: 'tchekhov', cite: "C'est mal de faire des promesses qu'on n'a pas l'intention de tenir." },
  tchekhovConseil: { v: null, src: 'tchekhovEn', cite: 'as advice for young playwrights' },
  harengRouge: { v: null, src: 'tchekhov', cite: 'qui ajoute délibérément des détails non nécessaires afin d’induire le lecteur en erreur' },
  twist: { v: null, src: 'twist', cite: 'A \'\'\'plot twist\'\'\' is a [[literary technique]] that introduces a radical change in the direction of the [[Plot (narrative)|plot]] in a work of fiction.' },
  twistFin: { v: null, src: 'twist', cite: "When it happens near the end of a story, it is known as a '''twist ending''' or '''surprise ending'''." },
  // --- Partir du début, brouillon, réécriture ---
  decouverte: { v: null, src: 'processus', cite: 'He viewed writing as a journey of revision and development by which one discovers insights and develops thinking.' },
  brouillon: { v: null, src: 'brouillon', cite: "Un '''brouillon''' est l’ébauche (le premier jet) d’un travail ou d’un dessin." },
  flaubert: { v: null, src: 'brouillon', cite: 'c’est-à-dire qu’après avoir prononcé à voix haute ses formules mises au brouillon' },
  hemingway: { v: 39, src: 'hemingway', cite: 'Hemingway struggled with the ending. By his count, he wrote 39 versions of it "before [he] was satisfied".' },
  hemingway47: { v: [2012, 47], src: 'hemingway', cite: 'However, a 2012 edition of the book included no fewer than 47 alternate endings.' },
  // --- La méthode du flocon ---
  floconArchitecte: { v: null, src: 'flocon', cite: 'For a number of years, I was a software architect designing large software projects.' },
  floconFractale: { v: null, src: 'flocon', cite: 'an animation of a pattern known as a snowflake fractal' },
  floconPhrase: { v: 15, src: 'flocon', cite: 'Shorter is better. Try for fewer than 15 words. No character names, please!' },
  floconParagraphe: { v: null, src: 'flocon', cite: 'expand that sentence to a full paragraph describing the story setup, major disasters, and ending of the novel' },
  floconTrois: { v: null, src: 'flocon', cite: 'I like to structure a story as “three disasters plus an ending”.' },
  floconGout: { v: null, src: 'flocon', cite: 'I don’t know if this is the ideal structure, it’s just my personal taste.' },
  floconPersonnages: { v: null, src: 'flocon', cite: 'Now you need something similar for the storylines of each of your characters.' },
  floconScenes: { v: null, src: 'flocon', cite: 'make a list of all the scenes that you’ll need to turn the story into a novel' },
  floconEcrire: { v: null, src: 'flocon', cite: 'Step 10) At this point, just sit down and start pounding out the real first draft of the novel.' },
  // --- Contraintes et jeux à plusieurs ---
  oulipo: { v: 1960, src: 'oulipo', cite: "est un groupe de recherche littéraire fondé en [[1960]] par le mathématicien [[François Le Lionnais]] et l'écrivain et poète [[Raymond Queneau]]" },
  oulipoPrincipe: { v: null, src: 'oulipo', cite: "L'Oulipo est fondé sur le principe que la [[Contrainte artistique volontaire|contrainte]] provoque et incite à la recherche de solutions originales." },
  lipogramme: { v: null, src: 'lipogramme', cite: 'est une [[figure de style]] qui consiste à produire un texte d’où sont délibérément exclues certaines lettres de l’[[alphabet]]' },
  lipogrammeGrec: { v: null, src: 'lipogramme', cite: "du grec ''leipogrammatikos'', de ''leipein'' (« enlever, laisser ») et ''gramma'' (« lettre »)" },
  revenentes: { v: null, src: 'lipogramme', cite: "(dans lequel ''e'' est la seule voyelle utilisée" },
  disparition: { v: [1969], src: 'disparition', cite: "de [[Georges Perec]] publié en [[1969 en littérature|1969]], qui sur près de trois cents pages, ne comporte pas une seule fois la [[Lettre (alphabet)|lettre]] ''[[E (lettre)|e]]'', pourtant la plus utilisée dans la langue française." },
  queneau: { v: [1947, 99], src: 'queneau', cite: 'Paru en [[1947]], ce livre singulier raconte {{nobr|99 fois}} la même histoire, de {{nobr|99 façons}} différentes.' },
  queneauBus: { v: null, src: 'queneau', cite: 'le narrateur rencontre dans un bus un jeune homme au long cou' },
  cadavre: { v: [1925], src: 'cadavre', cite: "est un jeu graphique ou d'écriture collectif inventé vers {{date|1925}} par les [[Surréalisme |surréalistes]], en particulier [[Jacques Prévert]] et [[Yves Tanguy (peintre)|Yves Tanguy]]." },
  cadavreRegle: { v: null, src: 'cadavre', cite: 'chaque participant écrit à tour de rôle une partie d\'une [[phrase]], dans l\'ordre [[Sujet (grammaire)|sujet]]–[[verbe]]–[[Complément (grammaire)|complément]], sans savoir ce que le précédent a écrit.' },
  cadavreNom: { v: null, src: 'cadavre', cite: 'Le cadavre – exquis – boira – le vin – nouveau.' },
  cadavreBreton: { v: [1937], src: 'cadavre', cite: 'Princesse / déglutira / une petite mirabelle / gaiement / |André Breton, \'\'Recueil pour un prélude\'\', 1937' },
  cadavreJeu: { v: null, src: 'cadavre', cite: 'nous y cherchions avant tout le divertissement' },
};

/** Petit lien « source » à poser après une phrase */
export function source(cle) {
  const s = SOURCES[FAITS[cle] ? FAITS[cle].src : cle];
  return `<a class="em-source" href="${s.url}" target="_blank" rel="noopener" title="${s.nom}">[source]</a>`;
}
