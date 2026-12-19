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

## Livre « Les matériaux des Anciens » (13/12)

16. **Où ranger le livre** : nouvelle planche « 🏺 Avant les atomes » dans le rayon Atomes (un seul livre pour l'instant), plutôt que dans « Les atomes ».
17. **Longueur** : 20 pages en 5 chapitres (Les matériaux, Les idées, L'aluminium, Jeux, Aujourd'hui). La page demandée sur l'or des accélérateurs est coupée en deux : « Le rêve des alchimistes… mais pas rentable » (CERN/ALICE) puis « Une annonce à lire avec un esprit scientifique » (Marathon Fusion), pour que le texte tienne sur la page.
18. **Frise des découvertes, façon de trouver chaque élément** : 7 couleurs (trouvé pur, au feu, chimie, électricité, lumière, radioactivité, machines). Chaque couleur autre que « chimie » est justifiée par une phrase de PubChem ou de Wikipédia (voir `anciens/donnees/SOURCES.md`). Le bore et le strontium restent en « chimie » (dates du tableau : bore 1808 au potassium, strontium 1790 avant la pile) ; les terres rares repérées au spectroscope restent en « chimie » (pas de phrase claire dans nos extraits). Les gaz de l'air (Ar, Kr, Xe) restent en « chimie » (distillation de l'air liquide) ; le néon est en « lumière » (« bright orange spectral lines »).
19. **Napoléon III** : gardé, avec « on raconte que » (la source dit « was said to »). **Pyramide du monument à Washington** (1884, 2,83 kg, prix comparable à l'argent) : gardée, sourcée.
20. **Marathon Fusion** : l'annonce d'un « premier essai » n'est pas reprise (aucune source téléchargée avec quantité ou vérification indépendante). L'attente de l'or radioactif est écrite « de 7 à 17 ans » comme dans la prépublication (pas « plus de dix ans »). Le chiffre gardé est celui de la prépublication : environ 2 tonnes par an et par gigawatt de chaleur.
21. **Échelle des masses** (29 picogrammes) : pas de bague « de quelques grammes » (pas de source téléchargée) ; le repère est 1 gramme, et la phrase du CERN « des milliers de milliards de fois moins que pour un bijou ».
22. **Lien vers « Vrai ou utile ? »** (`science/vrai-ou-utile`) : mis par son identifiant, le livre est écrit en parallèle sur une autre branche ; tant qu'il n'est pas fusionné, le lien ouvre « Impossible d'ouvrir ce livre ».
23. **Teinture avec ou sans alun** : dessin pour comprendre (la couleur qui part au lavage), signalé comme tel sous l'image ; pas une mesure.
24. **Liens ajoutés ailleurs** : la fiche de chaque élément connu depuis l'Antiquité, et celles de l'aluminium et du calcium (champ `noteDecouverte`), ont un lien vers le livre ; la page « Dalton » du livre des modèles aussi.
25. **Le mélangeur de métaux : la photo suit l'alliage** (revue « image qui suit le choix », 15/12). Avant, le char solaire en bronze restait affiché même pour le laiton ou l'acier. Maintenant : bronze = le char solaire de Trundholm ; laiton = un sesterce romain d'Auguste en « orichalque » (Commons, sailko, CC BY-SA 3.0) ; acier = un sabre d'Inde du Sud en acier « wootz » (Commons, Mr McIntyre, CC BY-SA 4.0). **Tant qu'aucun alliage n'est fait (ou pour un mélange sans nom), pas de photo** : on ne montre pas un bronze avant que l'enfant l'ait trouvé. Un sabre pour l'acier : objet de musée, sans scène de combat ; à remplacer par un outil ancien en acier si Clément préfère.

## Livre « C'est quoi, un atome ? » (19/12)

26. **Place** : premier livre de la planche « Les atomes » (avant l'Atelier de chimie), id `atome`, 20 pages en 6 chapitres (Tout petit, Dedans, Construire, Les couches, La main, Un modèle). Pas de prérequis.
27. **Couches 2, 8, 8 seulement jusqu'au calcium (n° 20)** : les applis (constructeur, couches, jeu) s'arrêtent à 20 protons. La page « Les électrons se rangent en couches » dit que la 3e couche a en vrai 18 places et que « après, c'est plus compliqué » (source : la 3e couche commence au sodium, la 4e au potassium). Pour aller au-delà : le Lego d'atomes de l'Atelier.
28. **Le mot « mains »** = électrons qui manquent pour avoir 8 dehors (2 pour l'hydrogène). Le sodium, le magnésium… (1 à 3 dehors) n'ont pas de « mains » : ils « préfèrent donner » (page « Donner au lieu de partager », le sel). Le bore (3 dehors) est rangé avec eux par simplicité, alors qu'il partage souvent : à changer si besoin.
29. **Neutrons « de la nature »** : le constructeur dit « en moyenne, à peu près N neutrons », avec N = masse atomique arrondie − protons (PubChem). Il ne dit pas si un noyau tient : il renvoie au Lego d'atomes, qui le fait déjà.
30. **Le zoom** : vraies tailles, mais tout est posé l'un sur l'autre (un cheveu sur un grain de sable, des bactéries sur le cheveu, l'ADN dans une bactérie) ; c'est écrit sous l'appli. Noyau dessiné 40 000 fois plus petit que l'atome (la source dit 27 000 à 60 000). Pas de virus dans le zoom (règle « pas d'exemple anxiogène »).
31. **Le terrain de foot de 100 m** : repère courant, pas une donnée sourcée ; le noyau (1,7 à 3,7 mm) est comparé à « un gros grain de sable » (le sable va jusqu'à 2 mm, source).
32. **Le bouton 💡 Solution** du jeu montre une solution mais ne compte pas comme réussite.
33. **Lien ajouté ailleurs** : une phrase dans la page « Le numéro de chaque case » du tableau renvoie vers ce livre.
## Livre « La lumière et les couleurs » (19/12)

34. **Où ranger le livre** : rayon Atomes, nouvelle petite planche « 🌈 La lumière » (un seul livre pour l'instant), plutôt que « Faire de la science » (rayon de la méthode, pas des sujets). Raison : le livre parle de photons, d'électrons qui changent de marche, des couleurs de chaque élément (flammes, spectroscope, hélium) et des matériaux des LED, avec des liens vers les fiches des éléments.
35. **Longueur** : 15 pages en 5 chapitres (La lumière blanche, La couleur des choses, L'énergie, Le vivant, À retenir). Les LED et la photodiode/photorésistance sont dans « L'énergie » (photons) plutôt qu'un chapitre « Électricité » à part, pour garder 5 onglets.
36. **Lampes, objets et peintures en trois couleurs** (rouge, vert, bleu, chacune « renvoyée » ou « gardée ») : modèle simplifié, écrit sous chaque appli. Fraise, citron, ballon bleu, neige, charbon : objets de tous les jours choisis pour être sans ambiguïté ; seule la feuille a une source (chlorophylle). Le défi « sous la lampe » en découle.
37. **Le ciel** : le graphique (7 barres, (700/λ)⁴ au milieu de chaque bande) est calculé ; le dessin du ciel (bleu → orange quand le Soleil descend) est un dessin, signalé comme tel. Pourquoi pas violet : on cite la phrase « trois raisons » (spectre du Soleil, diffusion, nos yeux) sans chiffre.
38. **Photons** : énergie calculée par E = hc/λ avec les constantes exactes ; le test vérifie qu'elle redonne les électronvolts du tableau Wikipédia. L'ultraviolet (300 nm) et l'infrarouge (1 000 nm) du graphique sont des exemples choisis, en barres rayées « invisible ». Pas de « coup de soleil » (pas de source téléchargée qui le relie aux photons UV) : on dit seulement que l'ultraviolet très puissant arrache des électrons aux atomes.
39. **Flammes** : 7 éléments du tableau « Flame test » (Na, Sr, Li, K, Ba, Cu, B) ; les couleurs de dessin sont choisies à la main d'après les mots du tableau. Pas de feux d'artifice (pas dans nos sources).
40. **LED** : le tableau Wikipédia donne des plages qui se chevauchent (le vert de 1,9 à 4 V) ; on les affiche telles quelles. Les matériaux sont traduits en atomes (Ga, As, Al, P, In, N, Zn, Se) avec un lien vers leur fiche.
41. **Capteur** : animation (photons → électrons libérés → compteur) ; l'infrarouge « lointain » est pris à 1 500 nm, hors de la plage du silicium (190-1 100 nm, source Photodiode).
42. **Lien vers « C'est quoi, un atome ? »** (`atomes/atome`) : livre écrit en parallèle sur une autre branche ; tant qu'il n'est pas fusionné, le lien ouvre « Impossible d'ouvrir ce livre ».
43. **Pigment, structure ou lumière** : la plume de paon est comptée « structure » (son bleu et son vert), la phrase rappelle son pigment brun. La bulle de savon n'y est pas (le livre des insectes la traite déjà, lien donné).
44. **Lis-moi** : pas de bouton 🔊 (pas demandé, et les pages sont courtes).

## « Qui a trouvé quoi ? » : des cartes plus riches (19/12, demande de Clément)

45. **Une carte par découverte** (toucher un point de la frise) : la photo du savant (Commons, ≤ 640 px, crédit dessous, s'ouvre en grand), « 🔬 Comment il l'a trouvé » (3-4 phrases), « 🎨 Ce que ça change » avec le petit dessin du modèle et un lien vers la bonne page de « Tous les modèles sont faux… ». La carte de 1897 est ouverte d'office ; il faut toujours toucher les 4 points.
46. **Les dessins** viennent du livre des modèles (`dessinAtome` déplacé de `science/livres/modeles.js` vers `science/modeles/dessins.js`, exporté). 1897 → Thomson, 1911 → Rutherford, 1920 → Bohr (le modèle de l'époque, 1913), 1932 → le dessin de ce livre (hélium : 2 protons, 2 neutrons), car c'est la première fois que le noyau a ses deux sortes de billes.
47. **Thomson « 1 400 fois plus léger »** : chiffre de la page « Electron » (comme demandé) ; la page « Atom » dit 1 700. On garde 1 400, une seule valeur.
48. **Pas de « particules alpha »** : « de toutes petites billes lancées très vite ». Pas de polonium, de radium, de fission ni d'arme (le test le vérifie) ; la phrase « obus de 15 pouces » de Rutherford n'est pas reprise.
49. **Photo de Chadwick** : « James Chadwick.jpg » (Los Alamos National Laboratory, licence « Attribution ») : la seule photo libre trouvée sur Commons. Rutherford a la même photo en 1911 et en 1920.
