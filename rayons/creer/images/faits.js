// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits du livre « Raconter en images » : chaque fait garde sa citation mot pour mot, le fichier de donnees/brut/
// où elle se trouve (wikitexte de la révision citée) et l'adresse de la révision.
// tests/creer-raconter-images-check.mjs vérifie que chaque citation est bien dans son fichier et que la révision est la bonne.

const WP = (titre, rev) => `https://fr.wikipedia.org/w/index.php?title=${encodeURIComponent(titre)}&oldid=${rev}`;

export const SOURCES = {
  storyboard: { fichier: 'wikipedia-fr-Storyboard.json', url: WP('Storyboard', 239331734), nom: 'Wikipédia, « Storyboard »' },
  case: { fichier: 'wikipedia-fr-Case_bande_dessinée.json', url: WP('Case_(bande_dessinée)', 240870387), nom: 'Wikipédia, « Case (bande dessinée) »' },
  plan: { fichier: 'wikipedia-fr-Plan_audiovisuel.json', url: WP('Plan_(audiovisuel)', 241583077), nom: 'Wikipédia, « Plan (audiovisuel) »' },
  bulle: { fichier: 'wikipedia-fr-Phylactère_bande_dessinée.json', url: WP('Phylactère_(bande_dessinée)', 241017040), nom: 'Wikipédia, « Phylactère (bande dessinée) »' },
  recitatif: { fichier: 'wikipedia-fr-Récitatif_bande_dessinée.json', url: WP('Récitatif_(bande_dessinée)', 215569256), nom: 'Wikipédia, « Récitatif (bande dessinée) »' },
  onomatopee: { fichier: 'wikipedia-fr-Onomatopée.json', url: WP('Onomatopée', 239940143), nom: 'Wikipédia, « Onomatopée »' },
  bd: { fichier: 'wikipedia-fr-Bande_dessinée.json', url: WP('Bande_dessinée', 241575426), nom: 'Wikipédia, « Bande dessinée »' },
  mccloud: { fichier: 'wikipedia-fr-LArt_invisible.json', url: WP("L'Art_invisible", 242305570), nom: 'Wikipédia, « L\'Art invisible »' },
};

// Chaque fait : src = clé de SOURCES, cite = phrase recopiée mot pour mot (wikitexte), dit = ce que le livre en tire.
export const FAITS = {
  storyboardBD: { src: 'storyboard', cite: "Le terme « storyboard » se réfère également à [[Scénario de bande dessinée#Le storyboard|l'ébauche dessinée d'une BD]], habituellement basée sur un scénario écrit", dit: 'Le storyboard, c\'est aussi le brouillon dessiné d\'une BD, fait à partir de l\'histoire écrite.' },
  storyboardPlanifier: { src: 'storyboard', cite: 'Il permet de planifier l’histoire avant de la dessiner « au propre ».', dit: 'Il sert à préparer l\'histoire avant de la dessiner au propre.' },
  storyboardMot: { src: 'storyboard', cite: "Un '''''{{lang|en|storyboard}}''''' ou '''scénarimage'''", dit: 'En français, on peut dire « scénarimage ».' },
  caseDef: { src: 'case', cite: "Une '''case''' est, dans le domaine de la [[bande dessinée]], une zone de [[dessin]] délimitée par un cadre. On dit aussi '''vignette'''.", dit: 'Une case : un dessin entouré d\'un cadre (on dit aussi vignette).' },
  caseMoment: { src: 'case', cite: "Le moment représenté, inscrit au sein d'une séquence de cases ;", dit: 'Scott McCloud : une case montre d\'abord UN moment, pris dans une suite de cases.' },
  caseLecture: { src: 'case', cite: "La lecture se fait par contre toujours en partant du coin supérieur gauche de la planche, de la case gauche vers la droite, puis en répétant cela sur chaque ligne jusqu'au coin inférieur droit.", dit: 'On lit du coin en haut à gauche, de gauche à droite, rangée après rangée, jusqu\'en bas à droite.' },
  gouttiereTemps: { src: 'case', cite: "Cet espace laissé blanc est en quelque sorte une [[Ellipse (cinéma)|ellipse]] car il symbolise le passage du temps entre les deux cases qu'il sépare", dit: 'L\'espace blanc entre deux cases montre que le temps passe.' },
  transitionMoment: { src: 'case', cite: 'De moment à moment ;', dit: 'Passage « de moment à moment » : un tout petit instant.' },
  transitionAction: { src: 'case', cite: "D'action à action ;", dit: 'Passage « d\'action à action » : on saute à l\'action suivante.' },
  transitionSujet: { src: 'case', cite: 'De sujet à sujet ;', dit: 'Passage « de sujet à sujet » : on regarde quelqu\'un d\'autre, dans la même scène.' },
  transitionScene: { src: 'case', cite: 'De scène à scène ;', dit: 'Passage « de scène à scène » : on change de lieu ou de moment.' },
  rythme: { src: 'case', cite: "La succession des cases (généralement dans le même sens de lecture que pour le texte) permet de [[Rythme|rythmer]] le récit : l'espace devient le temps.", dit: 'La suite des cases donne le rythme : l\'espace devient du temps.' },
  planGeneral: { src: 'plan', cite: 'Il situe l’action dans son contexte géographique et topologique.', dit: 'Le plan large (plan général) montre où se passe l\'action.' },
  planMoyen: { src: 'plan', cite: 'Il cadre un ou plusieurs personnages en entier.', dit: 'Le plan moyen montre les personnages en entier.' },
  grosPlan: { src: 'plan', cite: "Il permet de lire directement les émotions d'un personnage, ses réactions les plus intimes.", dit: 'Le gros plan fait lire les émotions du personnage.' },
  bulleParole: { src: 'bulle', cite: "Lorsqu'il s'agit de paroles, l'appendice est figuré par un trait continu et pointu dirigé de la bulle vers le personnage.", dit: 'La pointe de la bulle de parole va vers celui qui parle.' },
  bullePensee: { src: 'bulle', cite: "Lorsque le personnage présente des pensées internes, l'appendice prend la forme de plusieurs cercles de grandeur décroissante", dit: 'Pour une pensée, la pointe est faite de petits ronds de plus en plus petits.' },
  recitatifDef: { src: 'recitatif', cite: "pour fournir au [[Lecture|lecteur]] des informations qu'il n'obtient par ailleurs ni par le [[dessin]] ni par les [[dialogue]]s", dit: 'Le récitatif dit ce que ni le dessin ni les bulles ne disent.' },
  recitatifTempsLieu: { src: 'bd', cite: 'notamment pour donner des indications de temps et de lieu', dit: 'Le récitatif sert souvent à dire quand et où.' },
  onomatopeeDef: { src: 'onomatopee', cite: 'est un [[mot]] écrit utilisé pour transcrire un son non articulé.', dit: 'Une onomatopée : un mot écrit qui imite un bruit.' },
  mccloudBD: { src: 'mccloud', cite: 'est un essai sur la [[bande dessinée]] réalisé lui-même sous forme de bande dessinée, par l\'auteur américain de [[comics]] [[Scott McCloud]]', dit: 'Scott McCloud a expliqué la BD… dans une BD !' },
};

/** Petite référence à mettre sous un texte : « Source : Wikipédia, « … » » */
export function sourceHTML(...cles) {
  const vues = [...new Set(cles.map((c) => FAITS[c].src))];
  return `<p class="hs-source">Source : ${vues.map((s) => `<a href="${SOURCES[s].url}" target="_blank" rel="noopener">${SOURCES[s].nom}</a>`).join(' ; ')}.</p>`;
}
