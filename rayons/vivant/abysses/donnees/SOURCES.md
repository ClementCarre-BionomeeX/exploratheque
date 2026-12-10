# Sources des données de la planche « Les abysses »

Tout ce que disent les sept livres de la planche vient des fichiers de `brut/`, téléchargés le **2026-12-10**
par `telecharger.py`. Rien n'est complété de mémoire : chaque nombre est rangé dans `faits.json` avec la
**citation mot pour mot** de sa source, et `construire.py` refuse de fabriquer `../donnees.js` si une citation
n'est pas retrouvée (le test `tests/vivant-abysses-check.mjs` refait la vérification de son côté).

Pour tout refaire :

```
python3 telecharger.py            # articles Wikipédia, résumé Martini & Haddock, absorption de l'eau (Pope & Fry)
python3 ecrire-especes.py         # especes-abysses.json (faits cités mot pour mot)
python3 telecharger.py photos     # photos libres de Wikimedia Commons + ../images/CREDITS.md
python3 construire.py             # ../donnees.js, lu par les livres et les tests
```

| Fichier de `brut/` | Source | Ce qu'on en tire |
|---|---|---|
| `wikipedia-articles.json` | Wikipédia (anglais), wikitexte de 54 articles (numéro de révision noté pour chacun ; licence CC BY-SA 4.0) : zones pélagiques, Challenger Deep, Trieste, mer profonde, poissons des profondeurs, couleur de l'eau, bioluminescence, contre-illumination, neige marine, pompe biologique, courbe de Martin, sources hydrothermales, chimiosynthèse, chute de baleine, « Water (data page) », modèle « Spectral colors simple table », et les articles des espèces | les étages et leurs limites, la pression (+1 atm tous les 10 m ; 1 atm ≈ 1,033 kg/cm²), la mesure de pression au fond (1 126,79 bars à 10 928 m, 2019), les températures, les records, la part de neige qui quitte la surface (≈ 10 %) et qui arrive au fond (< 0,5 %), l'exposant de Martin (0,86), les fumeurs noirs (400 °C, point critique), les durées des étapes d'une chute de baleine, le tableau comparatif des poissons des étages (yeux, muscles, organes lumineux, taille) qui fonde les règles de la fabrique, la table de vapeur de l'eau (Dean & Lange) pour l'ébullition sous pression, les bandes de couleur du spectre |
| `resumes-articles.json` | Résumé (Europe PMC) de S. Martini et S. H. D. Haddock (2017), « Quantification of bioluminescence from the surface to the deep sea demonstrates its predominance as an ecological trait », *Scientific Reports* 7, 45750, <https://doi.org/10.1038/srep45750> (CC BY) | 76 % des animaux observés sont lumineux ; 17 ans de vidéos, plus de 350 000 observations, jusqu'à 3 900 m ; plus de 97 % des cnidaires ; part constante avec la profondeur |
| `pope97-absorption-eau.txt` | R. M. Pope et E. S. Fry (1997), « Absorption spectrum (380–700 nm) of pure water. II. Integrating cavity measurements », *Applied Optics* 36, 8710–8723 ; données de <https://omlc.org/spectra/water/data/pope97.txt> | coefficient d'absorption de l'eau pure tous les 2,5 nm : la lumière qui reste, couleur par couleur, à chaque profondeur (moyenne de exp(−a·z) sur les longueurs d'onde de chaque bande) |

## Ce qui est calculé (et dit comme tel dans les livres)

- **Lumière** : eau *pure* (Pope & Fry). La vraie mer est plus trouble ; les livres le disent, et le noir complet
  est placé à 1 000 m comme l'écrivent les sources (fin de la zone du crépuscule). Avec l'eau pure, le 1 % de lumière
  totale tombe vers 530 m au lieu des ≈ 200 m de la vraie mer ; le violet y va un peu plus loin que le bleu.
- **Pression** : 1 + profondeur ÷ 10 atmosphères ; comparée à la vraie mesure au fond (écart < 3 %, vérifié par le test).
- **Température** : les sources donnent des fourchettes par étage, pas une courbe : le tableau de bord affiche ces fourchettes.
- **Neige marine** : 100 g en surface → 10 % à 100 m (pompe biologique), puis F(z) = F(100) × (z/100)^−0,86 (Martin 1987).
  Entre 0 et 100 m, la forme exacte n'est pas connue : le dessin trace une ligne droite.
- **Ébullition** : interpolation de la table de vapeur de l'eau pure ; au-delà du point critique (≈ 374 °C, 222 bars), plus d'ébullition.
- **Sources chaudes** : seuls les deux bouts sont sourcés (400 °C à la cheminée, 2–4 °C à quelques mètres) ; la courbe
  entre les deux est un schéma, dit « à peu près » dans l'appli.
- **Chute de baleine** : les durées maximales des étapes sont mises bout à bout (c'est dit sous la frise).
- **Couleurs des animaux** (« Rouge dans le noir ») et **yeux** : un schéma simple (quelles couleurs chaque teinte renvoie,
  quelles couleurs voient les yeux), indiqué comme schéma dans l'appli. Seuil « caché » : moins de 5 % de ce que renvoie un animal blanc en plein soleil.
- **Jeux** (bioluminescence) : les règles des jeux (distance du flash, tolérance de l'ombre) sont des règles de jeu ;
  la lumière d'en haut du jeu de l'ombre vient du calcul de l'eau pure.
- **Fabrique** : `regles-fabrique.json` donne, pour chaque choix et chaque étage, des points et une explication,
  avec les faits qui la justifient. Le test vérifie que, pour chaque vrai animal décrit (avec seulement ce que les sources
  disent de lui), le meilleur étage selon les règles est bien là où il vit.

## Photos

Toutes de Wikimedia Commons, licences libres (CC BY, CC BY-SA, domaine public), réduites à 800 px : voir `../images/CREDITS.md`.
Chaque photo affichée porte une ligne de crédit sous elle. Les dessins des applis sont des schémas, marqués « schéma ».
