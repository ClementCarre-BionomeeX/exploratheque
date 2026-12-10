# Questions du rayon Vivant (choix appliqués, à revoir)

## Planche Champignons

- **Ordre des livres sur l'étagère** : la mission veut « On ne goûte jamais » en premier ; je n'ai le droit de toucher qu'au
  drapeau `bientot` de mes lignes. *Choix appliqué :* ordre du catalogue inchangé (le livre est en dernier) ; chaque livre
  a le bandeau de sécurité et renvoie aux bons gestes. Recommandation au coordinateur : déplacer la ligne
  `securite-champignons` en tête de la planche 🍄.
- **Champ `danger` des espèces** : le brief parle d'un « drapeau danger », SCHEMA-ESPECE.md d'un texte. *Choix appliqué :*
  `danger` (texte, toujours avec « On ne goûte jamais… ») **et** `toxique` / `mortel` (vrai, ou `null` si la source ne dit rien).
- **Chemin `brut` des sources des espèces** : écrit depuis `rayons/vivant/` (`champignons/donnees/brut/<fichier>`) ;
  à adapter si `construire.py` attend autre chose. Chaque fait garde aussi `chiffre` (sa clé dans `chiffres.js`).
- **Noms français** : `Armillaria ostoyae`, `Ophiocordyceps unilateralis` et `Beauveria bassiana` n'ont pas de nom
  français dans Wikipédia (l'article français de l'armillaire s'appelle « Armillaria solidipes », un synonyme latin).
  *Choix appliqué :* nom latin comme `nomFr`.
- **Sporée à la maison** : la mission dit « cap on paper overnight ». *Choix appliqué :* avec un **champignon de Paris
  acheté au magasin** (pas cueilli), avec un adulte, gants ou mains lavées, chapeau jeté ensuite : aucune manipulation
  de champignon sauvage.
- **Distance parcourue par les spores** : aucune source téléchargeable ne donne un nombre de kilomètres. *Choix appliqué :*
  « à travers un continent, et même d'un continent à l'autre » (Brown & Hovmøller 2002), sans nombre.
- **Temps de décomposition** : pas de chiffre unique dans les sources (ça varie au moins de 1 à 244). *Choix appliqué :*
  ordres de grandeur sourcés + demi-vies du jeu annoncées comme réglages.
- **Belfort** : Wikipédia fr dit « Leucopaxille gigantesque », Wikipédia en « Infundibulicybe geotropa » (clitocybe géotrope).
  *Choix appliqué :* le livre ne nomme pas l'espèce ; diamètre ~600 m (fr) = rayon ~300 m (en), plus de 700 ans (les deux).
- **Photo des criquets à Beauveria** (champignons zombies) : scientifique, pas sanglante ; gardée avec une légende neutre.
  À enlever si on la trouve trop impressionnante.
