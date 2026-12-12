// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits juridiques des livres « Ce que je crée m'appartient », chacun relié à sa source téléchargée.
// Chaque fait : src (fichier de donnees/brut/), cite (phrase copiée telle quelle dans ce fichier), ref (comment la citer en clair).
// tests/creer-droits-check.mjs vérifie que chaque citation se trouve bien dans le fichier brut.

export const SOURCES = {
  cpi: { fichier: 'cpi-extraits-2025.txt', titre: 'Code de la propriété intellectuelle (version du 13 mars 2025)', url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069414' },
  inpi: { fichier: 'inpi-droit-dauteur.txt', titre: 'INPI : le droit d\'auteur', url: 'https://www.inpi.fr/ressources/propriete-intellectuelle/droit-dauteur' },
  inpiMoyens: { fichier: 'inpi-moyens-de-protection.txt', titre: 'INPI : les moyens de protection', url: 'https://www.inpi.fr/decouvrir-inpi/propriete-intellectuelle/differents-moyens-de-protection-de-propriete-intellectuelle' },
  ccLicences: { fichier: 'cc-les-licences-en.txt', titre: 'Creative Commons : les licences', url: 'https://creativecommons.org/share-your-work/cclicenses/' },
  ccCompat: { fichier: 'cc-licences-compatibles-en.txt', titre: 'Creative Commons : licences compatibles', url: 'https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/' },
  ccFaq: { fichier: 'cc-faq-en.txt', titre: 'Creative Commons : questions fréquentes', url: 'https://creativecommons.org/faq/' },
  ccMarques: { fichier: 'cc-politiques-marques-en.txt', titre: 'Creative Commons : politique des marques', url: 'https://creativecommons.org/policies/' },
  wikipedia: { fichier: 'wikipedia-fr-citation-et-reutilisation.txt', titre: 'Wikipédia : citation et réutilisation', url: 'https://fr.wikipedia.org/wiki/Wikip%C3%A9dia:Citation_et_r%C3%A9utilisation_du_contenu_de_Wikip%C3%A9dia' },
  gpl: { fichier: 'wikipedia-fr-licence-publique-generale-gnu.txt', titre: 'Wikipédia : Licence publique générale GNU', url: 'https://fr.wikipedia.org/wiki/Licence_publique_g%C3%A9n%C3%A9rale_GNU' },
};
for (const code of ['by', 'by-sa', 'by-nc', 'by-nc-sa', 'by-nd', 'by-nc-nd']) {
  SOURCES[`deed-${code}`] = { fichier: `cc-resume-${code}-4.0-fr.txt`, titre: `Résumé de la licence CC ${code.toUpperCase()} 4.0`, url: `https://creativecommons.org/licenses/${code}/4.0/deed.fr` };
}
SOURCES['deed-cc0'] = { fichier: 'cc-resume-cc0-1.0-fr.txt', titre: 'Résumé de CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr' };

const cpi = (article, cite) => ({ src: 'cpi', article, cite, ref: `Code de la propriété intellectuelle, article ${article}` });

export const F = {
  // ---- Le droit d'auteur naît tout seul ----
  automatique: cpi('L111-1', "L'auteur d'une oeuvre de l'esprit jouit sur cette oeuvre, du seul fait de sa création, d'un droit de propriété incorporelle exclusif et opposable à tous."),
  deuxFamilles: cpi('L111-1', "Ce droit comporte des attributs d'ordre intellectuel et moral ainsi que des attributs d'ordre patrimonial"),
  inacheve: cpi('L111-2', "L'oeuvre est réputée créée, indépendamment de toute divulgation publique, du seul fait de la réalisation, même inachevée, de la conception de l'auteur."),
  objet: cpi('L111-3', "La propriété incorporelle définie par l'article L. 111-1 est indépendante de la propriété de l'objet matériel."),
  toutesOeuvres: cpi('L112-1', "Les dispositions du présent code protègent les droits des auteurs sur toutes les oeuvres de l'esprit, quels qu'en soient le genre, la forme d'expression, le mérite ou la destination."),
  nomAuteur: cpi('L113-1', "La qualité d'auteur appartient, sauf preuve contraire, à celui ou à ceux sous le nom de qui l'oeuvre est divulguée."),
  sansFormalite: { src: 'inpiMoyens', cite: "Le droit d’auteur s’acquiert sans formalités, du fait même de la création de l’œuvre", ref: 'INPI' },
  pasLesIdees: { src: 'inpi', cite: "le droit d'auteur ne protège pas les idées ou les concepts, mais leur expression concrète.", ref: 'INPI' },
  originale: { src: 'inpi', cite: "votre création doit être originale, c'est-à-dire refléter votre personnalité", ref: 'INPI' },
  preuve: { src: 'inpi', cite: "en cas de litige, vous devez pouvoir prouver que vous êtes l'auteur et la date de création de l'œuvre.", ref: 'INPI' },
  copyrightSigne: { src: 'inpi', cite: "son utilisation n’a aucune portée juridique en France", ref: 'INPI (à propos du sigle ©)' },
  // ---- Les droits moraux ----
  moral: cpi('L121-1', "L'auteur jouit du droit au respect de son nom, de sa qualité et de son oeuvre."),
  moralPerpetuel: cpi('L121-1', 'Il est perpétuel, inaliénable et imprescriptible.'),
  divulgation: cpi('L121-2', "L'auteur a seul le droit de divulguer son oeuvre."),
  retrait: cpi('L121-4', "jouit d'un droit de repentir ou de retrait vis-à-vis du cessionnaire."),
  retraitIndemnite: cpi('L121-4', "Il ne peut toutefois exercer ce droit qu'à charge d'indemniser préalablement le cessionnaire du préjudice"),
  moraux4: { src: 'inpi', cite: 'Droit de paternité : vous permet d\'exiger que votre nom soit associé à votre œuvre', ref: 'INPI' },
  respect: { src: 'inpi', cite: "Droit au respect de l'œuvre : vous permet de vous opposer à toute modification ou altération de votre création", ref: 'INPI' },
  // ---- Les droits patrimoniaux ----
  exploitation: cpi('L122-1', "Le droit d'exploitation appartenant à l'auteur comprend le droit de représentation et le droit de reproduction."),
  representation: cpi('L122-2', "La représentation consiste dans la communication de l'oeuvre au public par un procédé quelconque"),
  reproduction: cpi('L122-3', "La reproduction consiste dans la fixation matérielle de l'oeuvre par tous procédés qui permettent de la communiquer au public d'une manière indirecte."),
  reproductionExemples: cpi('L122-3', 'Elle peut s\'effectuer notamment par imprimerie, dessin, gravure, photographie, moulage'),
  sansConsentement: cpi('L122-4', "Toute représentation ou reproduction intégrale ou partielle faite sans le consentement de l'auteur ou de ses ayants droit ou ayants cause est illicite."),
  adaptation: cpi('L122-4', "Il en est de même pour la traduction, l'adaptation ou la transformation"),
  // ---- Les exceptions ----
  exceptions: cpi('L122-5', "Lorsque l'oeuvre a été divulguée, l'auteur ne peut interdire :"),
  famille: cpi('L122-5', '1° Les représentations privées et gratuites effectuées exclusivement dans un cercle de famille ;'),
  copiePrivee: cpi('L122-5', "Les copies ou reproductions réalisées à partir d'une source licite et strictement réservées à l'usage privé du copiste et non destinées à une utilisation collective"),
  citationNom: cpi('L122-5', "3° Sous réserve que soient indiqués clairement le nom de l'auteur et la source :"),
  citation: cpi('L122-5', 'a) Les analyses et courtes citations justifiées par le caractère critique, polémique, pédagogique, scientifique ou d\'information de l\'oeuvre à laquelle elles sont incorporées ;'),
  parodie: cpi('L122-5', '4° La parodie, le pastiche et la caricature, compte tenu des lois du genre ;'),
  enseignement: cpi('L122-5-4', "la représentation ou la reproduction d'extraits d'œuvres peut être réalisée sans autorisation des auteurs à des fins exclusives d'illustration dans le cadre de l'enseignement"),
  enseignementPasJeu: cpi('L122-5-4', "à l'exclusion de toute activité à but récréatif"),
  troisEtapes: cpi('L122-5', "Les exceptions énumérées par le présent article ne peuvent porter atteinte à l'exploitation normale de l'oeuvre ni causer un préjudice injustifié aux intérêts légitimes de l'auteur."),
  // ---- La durée ----
  duree: cpi('L123-1', "L'auteur jouit, sa vie durant, du droit exclusif d'exploiter son oeuvre sous quelque forme que ce soit et d'en tirer un profit pécuniaire."),
  duree70: cpi('L123-1', "Au décès de l'auteur, ce droit persiste au bénéfice de ses ayants droit pendant l'année civile en cours et les soixante-dix années qui suivent."),
  collaboration: cpi('L123-2', "Pour les oeuvres de collaboration, l'année civile prise en considération est celle de la mort du dernier vivant des collaborateurs."),
  prorogation: cpi('L123-10', "sont prorogés, en outre, d'une durée de trente ans"),
  // ---- La marque ----
  marque: cpi('L711-1', "La marque de produits ou de services est un signe servant à distinguer les produits ou services d'une personne physique ou morale de ceux d'autres personnes physiques ou morales."),
  marqueEnregistrement: cpi('L712-1', "La propriété de la marque s'acquiert par l'enregistrement."),
  marqueDix: cpi('L712-1', 'pour une période de dix ans indéfiniment renouvelable.'),
  brevet: { src: 'inpiMoyens', cite: 'Le brevet protège une innovation technique', ref: 'INPI' },
  marqueINPI: { src: 'inpiMoyens', cite: 'La marque protège les noms des produits, des services ou tout simplement des entreprises.', ref: 'INPI' },
  // ---- Les licences Creative Commons ----
  ccAvance: { src: 'ccLicences', cite: 'Creative Commons licenses offer a standardized, legally-sound way to grant permission in advance', ref: 'Creative Commons' },
  ccSix: { src: 'ccLicences', cite: 'There are six different license types, listed from most to least permissive here:', ref: 'Creative Commons' },
  ccBY: { src: 'deed-by', cite: "Attribution — Vous devez créditer l'Œuvre, intégrer un lien vers la licence et indiquer si des modifications ont été effectuées à l'Oeuvre.", ref: 'Résumé CC BY 4.0' },
  ccPartager: { src: 'deed-by', cite: 'Partager — copier, distribuer et communiquer le matériel par tous moyens et sous tous formats pour toute utilisation, y compris commerciale.', ref: 'Résumé CC BY 4.0' },
  ccAdapter: { src: 'deed-by', cite: 'Adapter — remixer, transformer et créer à partir du matériel pour toute utilisation, y compris commerciale.', ref: 'Résumé CC BY 4.0' },
  ccSA: { src: 'deed-by-sa', cite: "vous devez diffuser l'Oeuvre modifiée dans les même conditions, c'est à dire avec la même licence avec laquelle l'Oeuvre originale a été diffusée.", ref: 'Résumé CC BY-SA 4.0' },
  ccNC: { src: 'deed-by-nc', cite: "Vous n'êtes pas autorisé à faire un usage commercial de cette Oeuvre, tout ou partie du matériel la composant.", ref: 'Résumé CC BY-NC 4.0' },
  ccND: { src: 'deed-by-nd', cite: "vous n'êtes pas autorisé à distribuer ou mettre à disposition l'Oeuvre modifiée.", ref: 'Résumé CC BY-ND 4.0' },
  ccIrrevocable: { src: 'deed-by', cite: "L'Offrant ne peut retirer les autorisations concédées par la licence tant que vous appliquez les termes de cette licence.", ref: 'Résumé CC BY 4.0' },
  ccPasRevocable: { src: 'ccFaq', cite: 'CC licenses are not revocable.', ref: 'Creative Commons, FAQ' },
  ccReflechir: { src: 'ccFaq', cite: 'You should think carefully before choosing a Creative Commons license.', ref: 'Creative Commons, FAQ' },
  ccExceptions: { src: 'deed-by', cite: "Vous n'êtes pas dans l'obligation de respecter la licence pour les éléments ou matériel appartenant au domaine public ou dans le cas où l'utilisation que vous souhaitez faire est couverte par une exception.", ref: 'Résumé CC BY 4.0' },
  cc0: { src: 'deed-cc0', cite: 'dédié l’œuvre au domaine public en renonçant dans le monde entier à ses droits sur l’œuvre selon les lois sur le droit d’auteur, droit voisin et connexes, dans la mesure permise par la loi.', ref: 'Résumé CC0 1.0' },
  cc0Usage: { src: 'deed-cc0', cite: 'Vous pouvez copier, modifier, distribuer et représenter l’œuvre, même à des fins commerciales, sans avoir besoin de demander l’autorisation.', ref: 'Résumé CC0 1.0' },
  ccGPL: { src: 'ccCompat', cite: 'Note that compatibility with the GPLv3 is one-way only', ref: 'Creative Commons, licences compatibles' },
  ccGPLdeclare: { src: 'ccCompat', cite: 'The GNU General Public License version 3 was declared a “BY-SA–Compatible License” for version 4.0 on 8 October 2015.', ref: 'Creative Commons, licences compatibles' },
  ccMarqueDescriptif: { src: 'ccMarques', cite: 'you do not need our permission to use the license buttons and icons, public domain dedication marks, and other trademarks for descriptive use', ref: 'Creative Commons, politique des marques' },
  ccMarqueModif: { src: 'ccMarques', cite: 'You are not authorized to use any modified versions of our trademarks', ref: 'Creative Commons, politique des marques' },
  wikipediaBYSA: { src: 'wikipedia', cite: 'Le contenu textuel de Wikipédia est sous [[Wikipédia:Licence Creative Commons Attribution - Partage dans les mêmes conditions 4.0 International|{{nobr|CC BY-SA 4.0}}]], licence libre', ref: 'Wikipédia' },
  wikipediaImages: { src: 'wikipedia', cite: 'La plupart des images et autres médias sont également protégés par une ou plusieurs licences mentionnées sur la page de description du medium', ref: 'Wikipédia' },
  gplCopyleft: { src: 'gpl', cite: "Le droit de redistribuer est garanti seulement si l'utilisateur fournit le code source de la version modifiée. En outre, les copies distribuées, incluant les modifications, doivent être aussi sous les termes de la GPL.", ref: 'Wikipédia, Licence publique générale GNU' },
  gplLiberte: { src: 'gpl', cite: "vise à préserver la liberté d'utiliser, d'étudier, de modifier et de diffuser le logiciel et ses versions dérivées.", ref: 'Wikipédia, Licence publique générale GNU' },
  lgpl: { src: 'gpl', cite: 'une version modifiée pour être moins contraignante quant à son utilisation dans un contexte de cohabitation avec des [[Logiciel propriétaire|logiciels propriétaires]]', ref: 'Wikipédia, Licence publique générale GNU' },
};

/** Des auteurs connus et leur année de fin de vie (Wikidata), pour calculer l'entrée dans le domaine public en France */
export const AUTEURS = [
  { id: 'Q128460', nom: 'Charles Perrault', oeuvre: 'les contes du Petit Chaperon rouge et du Chat botté', naissance: 1628, deces: 1703, icone: '📖' },
  { id: 'Q254', nom: 'Wolfgang Amadeus Mozart', oeuvre: 'la Petite Musique de nuit', naissance: 1756, deces: 1791, icone: '🎻' },
  { id: 'Q535', nom: 'Victor Hugo', oeuvre: 'Les Misérables', naissance: 1802, deces: 1885, icone: '✒️' },
  { id: 'Q5582', nom: 'Vincent van Gogh', oeuvre: 'les Tournesols', naissance: 1853, deces: 1890, icone: '🌻' },
  { id: 'Q38082', nom: 'Lewis Carroll', oeuvre: 'Alice au pays des merveilles', naissance: 1832, deces: 1898, icone: '🐇' },
  { id: 'Q33977', nom: 'Jules Verne', oeuvre: 'Vingt mille lieues sous les mers', naissance: 1828, deces: 1905, icone: '🐙' },
  { id: 'Q296', nom: 'Claude Monet', oeuvre: 'les Nymphéas', naissance: 1840, deces: 1926, icone: '🪷' },
  { id: 'Q214565', nom: 'Beatrix Potter', oeuvre: 'Pierre Lapin', naissance: 1866, deces: 1943, icone: '🐰' },
  { id: 'Q52985', nom: 'Hergé', oeuvre: 'Tintin', naissance: 1907, deces: 1983, icone: '🚀' },
];

/** Année où une œuvre entre dans le domaine public en France (cas général, L123-1) :
 *  l'année de la fin de vie de l'auteur + 70 années civiles → le 1er janvier de l'année suivante. */
export function anneeDomainePublic(anneeFin) { return anneeFin + 70 + 1; }

/** Petite mention de source à mettre sous un texte : « (Code de la propriété intellectuelle, article L111-1) » */
export function ref(cle) {
  const f = F[cle];
  if (!f) throw new Error(`Fait inconnu : ${cle}`);
  return `<span class="source-droits" title="${f.cite.replace(/"/g, '&quot;').replace(/\[\[|\]\]|\{\{|\}\}/g, '')}">${f.ref}</span>`;
}
/** La citation exacte (pour un encadré « Ce que dit la loi ») */
export function citer(cle) {
  const f = F[cle];
  return `<blockquote class="loi-droits">« ${f.cite} »<cite>${f.ref}</cite></blockquote>`;
}
