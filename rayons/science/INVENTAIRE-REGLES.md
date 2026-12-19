# Inventaire des règles sur trois nombres (« univers des règles »)

Demande de Clément (19/12, plan d'expérience, site ET boîte magique) : pour juger un plan, l'appli ne doit pas connaître
seulement les 5 ou 6 idées de la liste d'une machine, mais un grand inventaire de règles sur trois nombres (a, b, c).

- **Une seule grammaire : les blocs de l'atelier** (`rayons/science/methode/briques.js`, monde « nombres »). Une machine
  fabriquée par un enfant avec UN bloc, ou avec deux blocs simples, est toujours dans l'inventaire.
- **Construit d'avance** par `node tools/univers-regles.mjs` → `rayons/science/methode/donnees/univers-nombres.js`
  (à relancer et recommiter dès que `briques.js` change ; le test `science-machines-check.mjs` vérifie que les lignes des
  blocs y sont toutes). Lu par `rayons/science/methode/univers.js` (module pur) ; `chargerUnivers()` dans `machines.js`.
- **Deux règles qui répondent pareil sont la même règle** : comparées sur un échantillon fixe (grille [-12, 12]³ +
  20 000 triplets tirés dans [-99, 99]) ; on garde la plus simple. Les règles toujours OUI ou toujours NON sont retirées.
- **Simplicité** = nombre de blocs (comme le rasoir d'Ockham du mode 🔬) : une ligne = 1, « A ET B » = 2, « A OU B » = 3
  (le bloc en C + 2), puis la difficulté des briques (niveau du sujet et de la propriété, ✘, valeur).
- **Nom et blocs** : chaque règle est une règle en briques (`regleUnivers(U, k).regle`, `{ m, a }`), donc sa phrase
  (`texteRegle`) et ses blocs viennent de l'atelier.

## Familles
1. **Lignes simples** : sujet (le 1er / 2e / 3e, chaque, au moins un, exactement un, exactement deux, le plus grand, le plus
   petit, la somme, l'écart, le produit, toute la suite) × propriété × valeur × ✔ / ✘ (le NON).
   - ordre : monte, descend, tous différents, au moins deux égaux, le milieu est le plus grand, un nombre comparé à un autre (« le 1er est plus petit que le 3e ») ;
   - signe et zéro : plus grand / plus petit que 0, égal à 0, pour un nombre, pour chaque, pour au moins un ;
   - parité et multiples de 2 à 10 (multiples de 6 à 9 ajoutés) ;
   - relations : pas constant (+1 … +100, −1 … −10, libre = « juste au milieu »), le 2e = le 1er + k, le 3e = le 2e + k, le 2e = le 1er × k, le double, c = a + b, c = a − b, c = a × b, un nombre somme des deux autres, la somme égale au produit ;
   - somme, produit, plus grand, plus petit, écart comparés à une constante ou à un des nombres ;
   - constantes : plus grand / plus petit / égal à 0 … 100 (et 11, 13, 14, 16, 18, 40, 60, 75, 99), entre −n et n (|a| < n) ;
   - chiffres : nombre de chiffres, somme des chiffres, chiffre des unités, même chiffre des unités ;
   - symétries : le 1er égal au 3e, pareils sans le signe (|a| = |b|), opposés.
2. **Paires** « A ET B » et « A OU B » de deux lignes du *cœur* (les lignes les plus simples : sujets du niveau 1, briques des
   niveaux 1-2, petites valeurs). « A SAUF SI B » = « A ET (✘ B) » y est donc aussi.
3. **Règles de la bibliothèque** qui ne seraient pas encore dedans (ajoutées telles quelles).

Les briques ajoutées pour l'inventaire sont au **niveau 5** et **à la fin** des listes de `briques.js` : le générateur
(niveaux 1 à 4) ne les tire jamais, donc les machines inventées et les machines du jour ne changent pas, et les codes de
partage gardent leurs numéros. Elles apparaissent dans les menus des blocs (l'enfant peut s'en servir).

Limite (dite à l'enfant) : il y a toujours des règles plus compliquées qui collent ; l'inventaire ne contient pas les
règles de trois blocs ou plus, ni les paires de lignes hors du cœur.

<!-- chiffres -->
## Chiffres (calculés par tools/univers-regles.mjs)

- Lignes simples possibles (sujet × propriété × valeur × ✔/✘) : **2872** ; toujours OUI ou toujours NON : 162 ; en double : 749 ; **règles d'une ligne : 1961**.
- Cœur (lignes combinées deux à deux) : 426 lignes → 181050 paires ET / OU essayées → **127084 règles nouvelles**.
- Règles de la bibliothèque ajoutées à la main : 1. Règles de « La machine mystère » absentes : aucune.
- **Total de l'inventaire : 129046 règles.** Échantillon de comparaison : 35625 triplets. Fichier : 140 Ko. Calcul : 16.5 s.

| Propriété (lignes simples gardées) | règles |
|---|---|
| égal à… | 402 |
| a des chiffres qui font … en tout | 262 |
| plus grand que… | 254 |
| plus petit que… | 251 |
| finit par le chiffre… | 198 |
| égal à… (autres nombres) | 172 |
| entre −… et … (près de 0) | 112 |
| un multiple de… (6 à 9) | 86 |
| un multiple de… | 84 |
| premier | 22 |
| a … chiffres | 18 |
| 📜 on ajoute toujours le même nombre… | 14 |
| pair | 10 |
| impair | 10 |
| 📜 le 2e = le 1er + … | 10 |
| 📜 le 3e = le 2e + … | 10 |
| 📜 on enlève toujours le même nombre… | 10 |
| 📜 le 2e = le 1er × … | 6 |
| 📜 les trois nombres montent | 2 |
| 📜 les trois nombres descendent | 2 |
| 📜 le 2e nombre est juste au milieu entre les deux autres | 2 |
| 📜 le 3e nombre est la somme des deux premiers | 2 |
| 📜 les trois nombres finissent par le même chiffre | 2 |
| 📜 chaque nombre est le double de celui d'avant | 2 |
| 📜 le nombre du milieu est le plus grand des trois | 2 |
| 📜 un des nombres est la somme des deux autres | 2 |
| 📜 le 3e nombre est le produit des deux premiers (1er × 2e) | 2 |
| 📜 pair et impair alternent (pair, impair, pair ou impair, pair, impair) | 2 |
| 📜 l'écart grandit : du 2e au 3e, on monte plus que du 1er au 2e | 2 |
| 📜 le 1er et le 2e nombre sont pareils sans le signe (comme 5 et −5) | 2 |
| 📜 le 3e nombre est le 1er moins le 2e | 2 |
| 📜 la somme des trois est égale à leur produit | 2 |
| 📜 les trois nombres sont tous différents | 1 |
| 📜 au moins deux nombres sont égaux | 1 |
