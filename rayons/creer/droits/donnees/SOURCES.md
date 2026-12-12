# Sources de la planche « Ce que je crée m'appartient » (rayon Créer et raconter)

Tous les fichiers ont été téléchargés le **12 décembre 2026** et rangés dans `brut/`. Chaque fait écrit dans les
livres est relié, dans `../faits.js`, à une phrase copiée mot pour mot dans l'un de ces fichiers ;
`tests/creer-droits-check.mjs` vérifie que chaque phrase s'y trouve (et, pour la loi, dans le bon article).

## La loi française

| Fichier | Source | Ce qu'on y prend |
|---|---|---|
| `brut/cpi-extraits-2025.txt` | **Code de la propriété intellectuelle**, version consolidée « Dernière modification le 13 mars 2025 » — PDF Légifrance diffusé par l'OMPI (WIPO Lex) : <https://www.wipo.int/wipolex/fr/legislation/details/23227> (fichier `fr625fr_1.pdf`, « Document généré le 18 août 2025 »). Référence officielle : <https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069414> | articles L111-1 (protection automatique, deux familles de droits), L111-2 (œuvre même inachevée), L111-3 (la feuille n'est pas l'œuvre), L112-1 (toutes les œuvres), L113-1 (l'auteur est celui dont le nom est sur l'œuvre), L121-1 (droit moral perpétuel, inaliénable), L121-2 (divulgation), L121-4 (repentir, retrait), L122-1 à L122-4 (représentation, reproduction, sans consentement = illicite, adaptation), L122-5 (exceptions : cercle de famille, copie privée, courte citation, parodie…), L122-5-4 (enseignement), L123-1 (vie + 70 ans), L123-2, L123-10 (prorogation), L711-1 et L712-1 (la marque, enregistrée, dix ans renouvelables) |

Légifrance (Cloudflare) refuse les téléchargements automatiques : le texte vient donc de la copie PDF officielle publiée
par l'OMPI, extraite avec `pdftotext -layout` (pieds de page retirés, texte des articles inchangé). La version est celle
en vigueur au 13 mars 2025 ; les articles utilisés n'ont pas changé depuis longtemps, mais un relecteur peut les comparer
à Légifrance.

## Explications officielles

| Fichier | Source |
|---|---|
| `brut/inpi-droit-dauteur.txt` | INPI, « Le droit d'auteur » : <https://www.inpi.fr/ressources/propriete-intellectuelle/droit-dauteur> (sans formalité, les idées ne sont pas protégées, originalité, preuve de la date, le sigle © sans portée juridique en France, les quatre droits moraux) |
| `brut/inpi-moyens-de-protection.txt` | INPI, « Les différents moyens de protection » : <https://www.inpi.fr/decouvrir-inpi/propriete-intellectuelle/differents-moyens-de-protection-de-propriete-intellectuelle> (droit d'auteur sans formalité, marque, brevet) |

## Creative Commons

| Fichier | Source |
|---|---|
| `brut/cc-resume-by-4.0-fr.txt` … `cc-resume-by-nc-nd-4.0-fr.txt` | les six résumés (« deeds ») en français des licences 4.0 : `https://creativecommons.org/licenses/<code>/4.0/deed.fr` |
| `brut/cc-resume-cc0-1.0-fr.txt` | résumé de CC0 1.0 : <https://creativecommons.org/publicdomain/zero/1.0/deed.fr> |
| `brut/cc-les-licences-en.txt` | « About CC Licenses » : <https://creativecommons.org/share-your-work/cclicenses/> (permission donnée d'avance, six licences du plus au moins permissif) |
| `brut/cc-licences-compatibles-en.txt` | « Compatible Licenses » : <https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/> (BY-SA 4.0 → GPLv3, sens unique) |
| `brut/cc-faq-en.txt` | FAQ : <https://creativecommons.org/faq/> (licences non révocables) |
| `brut/cc-politiques-marques-en.txt` | Politiques et marques : <https://creativecommons.org/policies/> |

Les résumés et le texte des licences sont dédiés au domaine public (CC0) par Creative Commons ; les autres pages de
creativecommons.org sont sous CC BY 4.0.

**Les badges.** Les logos et icônes Creative Commons (cercle « CC », boutons, icônes BY/SA/NC/ND) sont des marques :
on peut les utiliser pour décrire une licence, mais seulement téléchargés depuis creativecommons.org et **sans les
modifier** (« You are not authorized to use any modified versions of our trademarks », `cc-politiques-marques-en.txt`).
Le badge de l'enfant mélange la licence, son nom et l'année : ce serait une version modifiée. Les livres utilisent donc
des **pictogrammes dessinés pour ce site** (étiquette pour BY, flèches qui tournent pour SA, pièce barrée pour NC,
crayon barré pour ND, paquet cadeau pour CC0, cadenas pour « tous droits réservés »), qui ne reprennent pas les dessins
de Creative Commons, et écrivent les noms des licences (« CC BY-SA ») en clair, avec un lien vers le résumé officiel.
Aucune image n'est chargée depuis creativecommons.org.

## Wikipédia et Wikidata

| Fichier | Source |
|---|---|
| `brut/wikipedia-fr-citation-et-reutilisation.txt` | <https://fr.wikipedia.org/wiki/Wikip%C3%A9dia:Citation_et_r%C3%A9utilisation_du_contenu_de_Wikip%C3%A9dia> (textes sous CC BY-SA 4.0, images sous leur propre licence) — CC BY-SA 4.0 |
| `brut/wikipedia-fr-licence-publique-generale-gnu.txt` | <https://fr.wikipedia.org/wiki/Licence_publique_g%C3%A9n%C3%A9rale_GNU> (copyleft, LGPL) — CC BY-SA 4.0 |
| `brut/wikidata-Q*.json` | Wikidata (CC0) : années de naissance et de fin de vie des auteurs de la frise (Perrault Q128460, Mozart Q254, Hugo Q535, Van Gogh Q5582, Carroll Q38082, Verne Q33977, Monet Q296, Potter Q214565, Hergé Q52985) |

## Ce site

Les licences de L'Exploratheque elle-même : `LICENSE` (LGPL-3.0), `COPYING` (GPL-3.0), `LICENSE-CONTENU` (CC BY-SA 4.0)
et `credits.html`, à la racine du dépôt.

## Calcul du domaine public

L123-1 : les droits durent « pendant l'année civile en cours et les soixante-dix années qui suivent » la fin de vie de
l'auteur. Une œuvre devient donc libre le 1er janvier de l'année (fin de vie + 71) — cas général, sans prorogation
(L123-10) ni œuvre de collaboration (L123-2).
