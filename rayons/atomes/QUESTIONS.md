# Questions à revoir — rayon Atomes

Chaque question a reçu un choix par défaut, déjà appliqué. À valider ou à changer.

1. **Toucher une case du tableau** : ouvrir la fiche tout de suite, ou d'abord montrer la valeur ?
   Choix appliqué : le 1er toucher montre la valeur coloriée (pas de survol sur tablette) et un bouton « Ouvrir la fiche » ; un 2e toucher sur la même case ouvre la fiche.
2. **Valeur absente** : « personne ne sait encore » pour tout ?
   Choix appliqué : « personne ne sait encore » pour les éléments 100 à 118 (jamais vus en quantité) et pour ceux dont l'aspect est inconnu ; « pas de mesure dans nos sources » pour les autres (ex. conductivité électrique des gaz).
3. **Valeurs « prévues » par le calcul** (PubChem dit « predicted » : fonte du fermium, densité des superlourds…) : les montrer ?
   Choix appliqué : montrées avec « ? » / « prévu, jamais mesuré » ; dans le duel et le quiz, une valeur prévue compte comme inconnue.
4. **Aluminium et calcium** : PubChem dit « Ancient » comme année de découverte, alors que les textes (Jefferson Lab, Los Alamos) racontent Ørsted/Wöhler (1825-1827) et Davy (1808).
   Choix appliqué : on garde la donnée PubChem pour le tableau colorié et le duel ; la fiche n'affiche pas « Antiquité » à côté d'un découvreur nommé (le récit donne la date).
   — Tranché par Clément le 13/12 : changer. Aluminium 1825 (Ørsted) et calcium 1808 (Davy) dans le tableau, le duel et les fiches, avec la note « dans l'Antiquité, on connaissait déjà l'alun / la chaux, mais pas le métal » (source : Wikipédia FR, `brut/wikipedia-fr-precisions.json`, voir SOURCES.md).
5. **Aimant** : qui est « attiré par les aimants » ?
   Choix appliqué : seulement quand l'extrait PubChem le dit de l'élément seul : Fe, Co, Ni, Gd, Dy, Ho. Le néodyme est à « non » (ses aimants sont des alliages), le californium aussi (« can act like a magnet » jugé trop vague).
   — Tranché par Clément le 13/12 : on garde la liste, et la fiche précise que le dysprosium et l'holmium ne sont attirés que « seulement au grand froid », le gadolinium seulement en dessous d'environ 20 °C (champ `aimantFroid`, source Wikipédia FR).
6. **Danger** : rempli seulement quand l'extrait PubChem parle de toxicité, d'inflammabilité, de réaction violente ou de radioactivité dangereuse. Cuivre et chrome ont un danger « doux » (trop en manger peut nuire). Certains radioactifs (Pm, At, Fr, Ac…) n'ont pas de texte de danger car leur extrait n'en parle pas ; le badge ☢️ radioactif reste affiché (déduit de la table des isotopes).
7. **Bismuth radioactif** : la table des isotopes (AMDC) donne une demi-vie de 2×10¹⁹ ans à son seul isotope naturel, donc la fiche dit « radioactif » avec cette durée. Choix appliqué : on garde (c'est vrai, et la durée montre que c'est très lent).
8. **Repères du thermomètre** (congélateur −18 °C, four 250 °C, lave ≈ 1 200 °C, surface du Soleil ≈ 5 500 °C) et **air** (≈ 1,2 g/L) : ce ne sont pas des données d'élément ; valeurs courantes fixées dans le code et notées dans SOURCES.md.
9. **Échelle du thermomètre** : morceaux de même largeur entre −273, −100, 0, 100, 300, 1 000, 3 000 et 6 000 °C, pour voir à la fois l'hélium et le tungstène. Les graduations sont affichées.
10. **Origine des atomes** : tableau de J. Johnson (version Wikimedia Commons). Les éléments 104-118, absents de ce tableau, sont notés « laboratoire ». Le technétium et le prométhium y sont « laboratoire » (pas d'isotope stable). Quand il y a plusieurs origines, on ne dit pas laquelle domine (la case est coloriée en bandes).
11. **Corps humain** : masses pour un adulte de 70 kg d'après Wikipédia (« Composition of the human body ») ; les éléments absents de cette table affichent « pas dans notre liste ».
12. **Carbone** : conductivités du graphite (forme courante des mines de crayon), pas du diamant.
13. **Résistivité** : phosphore et sélénium laissés sans valeur, car la page source marque leur valeur « [sic] » (douteuse). Le chlore a « > 10 Ω·m » (une borne) : utilisé comme valeur.
14. **Duel** : un « ? » perd toujours ; pour la date de découverte, le plus ancien gagne. Les cartes imprimables vont de n° a à n° b (choix de l'enfant), 63 mm de large.
15. **Écarts entre sources dans les textes** : lithium 1817 (Jefferson Lab, Los Alamos) plutôt que 1818 (CIAAW) ; plutonium 1940 (Los Alamos) plutôt que 1941 ; nobélium attribué à Doubna (décision IUPAC 1994) ; copernicium à Sigurd Hofmann (IUPAC).
