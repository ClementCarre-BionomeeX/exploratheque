// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés du livre « Programmer avec des blocs » (rayon Les robots).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/robots-programmer-blocs-check.mjs vérifie que chaque citation est dans son fichier, chaque valeur dans sa citation
// et que l'adresse est la bonne révision.
export const REVISIONS = {
  'wikipedia-fr-algorithme.txt': 'https://fr.wikipedia.org/w/index.php?oldid=242389305',
  'wikipedia-fr-al-khwarizmi.txt': 'https://fr.wikipedia.org/w/index.php?oldid=242161066',
  'wikipedia-en-ada-lovelace.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391368534',
  'wikipedia-en-blockly.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388576256',
  'wikipedia-en-scratch-programming-language.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390313295',
};

export const FAITS = {
  algorithme: { v: null, src: 'wikipedia-fr-algorithme.txt',
    cite: 'Un algorithme est une suite finie et non ambiguë d\'instructions et d’opérations permettant de résoudre une classe de problèmes.' },
  recette: { v: null, src: 'wikipedia-fr-algorithme.txt',
    cite: 'Une recette de cuisine peut être réduite à un algorithme si on peut réduire sa spécification aux éléments constitutifs' },
  motAlgorithme: { v: null, src: 'wikipedia-fr-algorithme.txt',
    cite: 'Algoritmie est la latinisation de son nom par les traducteurs : Alchoarismi puis Algorismi, Algorismo, Algoritmi.' },
  khwarizmi: { v: [780, 850], src: 'wikipedia-fr-al-khwarizmi.txt',
    cite: 'né dans les années 780, probablement à Khiva dans la région du Khwarezm (d\'où il prend son nom), dans l\'actuel Ouzbékistan, mort vers 850 à Bagdad' },
  lovelace: { v: 1843, src: 'wikipedia-en-ada-lovelace.txt',
    cite: 'The translation and notes were then published in the September 1843 edition of Taylor\'s Scientific Memoirs under her initials AAL.' },
  noteG: { v: null, src: 'wikipedia-en-ada-lovelace.txt',
    cite: 'the algorithm in Note G is often called the first published computer program' },
  noteGMethode: { v: null, src: 'wikipedia-en-ada-lovelace.txt',
    cite: 'a method for calculating a sequence of Bernoulli numbers using the Analytical Engine' },
  babbage: { v: null, src: 'wikipedia-en-ada-lovelace.txt',
    cite: 'Charles Babbage\'s proposed mechanical general-purpose computer, the analytical engine' },
  jamaisFinie: { v: null, src: 'wikipedia-en-ada-lovelace.txt',
    cite: 'The engine was never completed and so the program was never tested.' },
  blockly: { v: null, src: 'wikipedia-en-blockly.txt',
    cite: 'Blockly is a client-side library for the programming language JavaScript for creating block-based visual programming languages (VPLs) and editors. A project of Google' },
  scratchBlockly: { v: null, src: 'wikipedia-en-scratch-programming-language.txt',
    cite: 'In 3.0, Scratch blocks are implemented using a fork of Blockly' },
  scratch: { v: [5, 16], src: 'wikipedia-en-scratch-programming-language.txt',
    cite: 'aimed primarily at children as an educational tool, with a target audience of ages 5 to 16' },
};

/** Le petit lien « source » à côté d'un fait (ouvre la bonne révision de la page Wikipédia) */
export const source = (cle) => `<a class="source-rob" href="${REVISIONS[FAITS[cle].src]}" target="_blank" rel="noopener" title="Source : Wikipédia">[source]</a>`;
