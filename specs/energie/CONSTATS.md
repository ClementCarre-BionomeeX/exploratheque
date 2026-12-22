# Constats — rayon « L'énergie »

Ce que les specs ont fait remonter en décrivant les douze livres tels qu'ils étaient (22 décembre 2026).
**Les dix défauts sont corrigés depuis le 22 décembre 2026** (chaque entrée dit où) ; leurs scénarios `@bug` décrivent
maintenant le bon comportement, sans étiquette ni commentaire `# CONSTATS energie n° X`. Ce qui suit garde la trace de
ce qui avait été vu. Les dix lignes sont aussi dans `specs/DEFAUTS.md`, section « L'énergie ».

## Défauts visibles par l'enfant

1. **Les billes de l'eau chaude ne vont presque pas plus vite que celles de l'eau froide.**
   Où : `rayons/energie/particules.js`, `agitation` (vitesse = 9 × √T, T en kelvins), appelée par
   `rayons/energie/livres/c-est-quoi.js`, page « La chaleur et la lumière ». De 5 °C (278 K) à 80 °C (353 K), la racine
   ne donne que 13 % de vitesse en plus. Le texte, lui, dit que les billes « filent bien plus vite ».
   Pour le voir : « C'est quoi, l'énergie ? » → page « La chaleur et la lumière » → verrouiller une hypothèse → comparer
   les deux tasses : à l'œil, elles se ressemblent.
   Scénario `@bug` : `01-c-est-quoi.feature`, « Défaut : à 80 °C, les billes vont à peine plus vite qu'à 5 °C… ».
   Gravité : moyenne (le dessin ne montre pas ce que la page veut faire découvrir).
   ✅ corrigé le 22/12 (`rayons/energie/livres/c-est-quoi.js`:81, `rayons/energie/particules.js`:11) : la physique dit bien 13 % (un huitième) ; le dessin de cette page exagère donc l'écart (l'eau à 80 °C va deux fois plus vite) et la note sous les tasses le dit : « Le dessin exagère aussi l'écart… en vrai… seulement un huitième plus vite ». Le texte dit « filent plus vite » (plus « bien plus vite »). Choix à valider par Clément (l'autre voie : garder le dessin exact et ne changer que le texte). « Le zéro absolu » garde la vraie loi.

2. **La chaîne donnée par le livre compte comme ma réussite.**
   Où : `rayons/energie/livres/transformations.js`, page « Les convertisseurs » : l'action `solution`
   (« Montre-moi une chaîne qui marche ») pose la bonne chaîne, puis « 🔒 Je vérifie ma chaîne » note la réussite
   `conv-0` et une hypothèse « proche » sans distinguer qui a posé les maillons.
   Pour le voir : « Rien ne se perd, tout se transforme » → page « Les convertisseurs » → « Montre-moi une chaîne qui
   marche » → « 🔒 Je vérifie ma chaîne ».
   Scénario `@bug` : `02-transformations.feature`, « Défaut : la chaîne montrée par le livre, une fois vérifiée, compte
   comme ma réussite ».
   Gravité : moyenne.
   ✅ corrigé le 22/12 (`rayons/energie/livres/transformations.js`:116) : une chaîne posée par « Montre-moi une chaîne qui marche » puis vérifiée n'est notée ni comme réussite ni comme hypothèse ; le bilan dit « c'est le livre qui te l'a montrée… Passe au défi suivant pour en construire une toi-même ».

3. **Le mot « null » est écrit dans l'appli de la rampe.**
   Où : `rayons/energie/livres/transformations.js`, `pageRampe` : `app.corps.append(…, reglable ? … : null, …)` ; quand
   la page n'a pas de curseur de frottement, `null` est passé tel quel à `append`, qui l'écrit en toutes lettres.
   Pour le voir : « Rien ne se perd, tout se transforme » → page « La rampe du skateur » : « null » entre les boutons
   et la note sur le modèle.
   Scénario `@bug` : `02-transformations.feature`, « Défaut : le mot « null » est écrit dans l'appli de la rampe sans
   frottement ».
   Gravité : moyenne (visible à chaque visite).
   ✅ corrigé le 22/12 (`rayons/energie/livres/transformations.js`:192) : sans curseur de frottement, rien n'est ajouté.

4. **« 10 joules » pour « 10 joules », et le livre répond « seulement 0 joule d'écart ».**
   Où : `rayons/energie/livres/joule.js`, page « Une pomme, un mètre » : la réponse est le calcul exact (9,9998 J, une
   pomme de 101,97 g), l'hypothèse se compte en joules entiers. `commun/hypothese.js` arrondit les deux à l'affichage
   mais juge sur les valeurs exactes : l'enfant qui écrit pile la valeur affichée par l'appli (« 10 J ») n'obtient
   jamais « Pile la bonne valeur ! », et lit un « 0 joule d'écart » absurde.
   Pour le voir : « Le joule » → page « Une pomme, un mètre » → écrire 10 → verrouiller.
   Scénario `@bug` : `03-joule.feature`, « Défaut : 10 joules pour 10 joules… ».
   Gravité : moyenne. Même famille que le n° 8 ; la cause première est dans le composant commun (voir plus bas).
   ✅ corrigé le 22/12 (`commun/hypothese.js`:166) : en différences aussi, quand l'hypothèse et le résultat s'écrivent pareil à l'écran, la comparaison dit « Pile la bonne valeur ! » (et l'hypothèse compte comme proche).

5. **Sur la règle des énergies, la pomme vaut « 1 × 10⁰ J ».**
   Où : `rayons/energie/echelle.js` (l'écriture des valeurs de la règle) : la valeur calculée du repère
   « 🍎 monter une pomme de 1 m » est 0,99998 J ; comme elle est sous 1, elle prend l'écriture des tout petits nombres
   (`puissanceDix`) au lieu de « 1 J ».
   Pour le voir : « Le joule » → page « Du grain de lumière au Soleil » (ou « Ce qu'il faut retenir ») → lire la
   valeur à droite de la pomme.
   Scénario `@bug` : `03-joule.feature`, « Défaut : sur la règle, la pomme vaut « 1 × 10⁰ J » ».
   Gravité : moyenne (c'est LE repère du livre : « un joule = une pomme, un mètre »).
   ✅ corrigé le 22/12 (`rayons/energie/echelle.js`:56) : la valeur est arrondie à trois chiffres avant de choisir l'écriture : « 1 J ».

6. **Le diagramme des flèches ne retombe pas sur l'énergie du départ.**
   Où : `rayons/energie/sankey.js`, ligne 22 : `fmt` écrit une décimale sous 10 et aucune au-dessus, flèche par flèche.
   Sur « Soleil → panneau → batterie → moteur » on lit donc 🔥 80 J, 🔥 3 J, 🔥 3,4 J et ✅ 14 J : total 100,4 J, alors
   que l'aide juste au-dessus dit « Additionne le vert et tous les rouges : tu retrouves l'énergie du départ ». Le
   texte de gauche et le résultat de l'hypothèse disent 13,6 J, le dessin 14 J.
   De plus l'hypothèse de cette page se compte en joules entiers (`pas: 1`) : 13,6 devient 14, on ne peut pas écrire la
   bonne valeur.
   Pour le voir : « Où va l'énergie perdue ? » → page « Une chaîne de pertes » → verrouiller une hypothèse.
   Scénario `@bug` : `05-rendement.feature`, « Défaut : le vert et les rouges du diagramme ne redonnent pas les 100 joules
   du départ ».
   Gravité : moyenne (l'enfant qui fait l'addition demandée trouve que de l'énergie est apparue).
   ✅ corrigé le 22/12 (`rayons/energie/sankey.js`:22, `rayons/energie/livres/rendement.js`:117) : toutes les flèches d'un diagramme ont la même précision (une décimale sous 1 000 J au départ, aucune au-dessus) : 80 + 3 + 3,4 + 13,6 = 100. L'hypothèse de la page se compte au dixième de joule : on peut écrire 13,6.

7. **Le résultat des 100 billes est un nombre de vingt chiffres suivi de « mille milliards ».**
   Où : `rayons/energie/livres/entropie.js`, page « 100 billes : un nombre géant » (hypothèse `cent`, vers la ligne
   249) : aucun `format` n'est donné, et `commun/hypothese.js` écrit 1,01 × 10²⁹ en toutes lettres :
   « 100 891 344 545 564 210 mille milliards de fois ». Illisible, et faux à partir du 17e chiffre (limite des nombres
   à virgule ; le vrai nombre est 100 891 344 545 564 193 334 812 497 256). Le reste de la page écrit « 1,01 × 10²⁹ ».
   Pour le voir : « Du chaud vers le froid : l'entropie » → page « 100 billes : un nombre géant » → toucher « 10³⁰ » →
   verrouiller.
   Scénario `@bug` : `08-entropie.feature`, « Défaut : le résultat des 100 billes est un nombre de vingt chiffres… ».
   Gravité : moyenne.
   ✅ corrigé le 22/12 (`commun/hypothese.js`:124-135, `joliNombre`) : à partir d'un million de milliards (10¹⁵), le nombre s'écrit « 1,01 × 10²⁹ », comme dans la page ; jusqu'à « 999 mille milliards », rien ne change.

8. **La comparaison arrondit à trois chiffres ce que la page enseigne avec cinq : 273,15 devient « 273 ».**
   Où : `rayons/energie/livres/moteur-thermique.js`, pages « Compter depuis le plus froid possible » (vers la ligne 95)
   et « Ce que Carnot dit du rendement » (vers la ligne 113) ; `rayons/energie/livres/zero-absolu.js`, page « Le zéro
   absolu » (vers la ligne 79). Aucun `format` n'est donné ; `commun/hypothese.js` écrit « 273 kelvins », « -273 °C »,
   « 62,5 % » et juge sur les valeurs exactes. Résultat :
   - j'écris 273,15 (la bonne valeur) : « Ton hypothèse : 273 kelvins. Le résultat : 273 kelvins. Tu étais proche :
     seulement 0 kelvin d'écart. » ;
   - j'écris 273 : « 273 kelvins » deux fois, et « seulement 0,15 kelvin d'écart » ;
   - j'écris 62,5 % (ce que disent le texte et l'appli) : « seulement 0,01 % d'écart » ;
   - j'écris −273 : « -273 °C » deux fois, et « seulement 0,15 °C d'écart ».
   « Pile la bonne valeur ! » n'est atteignable sur aucune de ces trois pages.
   Scénarios `@bug` : `10-moteur-thermique.feature` (trois scénarios « Défaut : … ») et `12-zero-absolu.feature`,
   « Défaut : -273 °C pour -273 °C… ».
   Gravité : moyenne.
   ✅ corrigé le 22/12 (`rayons/energie/livres/moteur-thermique.js`:95, `rayons/energie/livres/zero-absolu.js`:80, `commun/hypothese.js`:166) : les deux pages en kelvins et en °C écrivent deux décimales (« 273,15 kelvins », « -273,15 °C ») ; pour 62,5 %, c'est la règle « même écriture = pile » du n° 4. « Pile la bonne valeur ! » est atteignable sur les trois pages.

9. **293 K vaut « 20 °C » à l'ouverture, puis « 19,85 °C ».**
   Où : `rayons/energie/livres/zero-absolu.js`, page « Plus froid, plus lent » (vers les lignes 55 à 57) : l'étiquette
   de départ est écrite en dur (« 20 °C = 293 K ») ; dès que le curseur bouge, elle est recalculée
   (293 − 273,15 = 19,85).
   Pour le voir : « Le zéro absolu » → page « Plus froid, plus lent » → verrouiller une hypothèse → remettre le curseur
   sur 293.
   Scénario `@bug` : `12-zero-absolu.feature`, « Défaut : 293 K vaut « 20 °C » à l'ouverture, puis « 19,85 °C »… ».
   Gravité : petite.
   ✅ corrigé le 22/12 (`rayons/energie/livres/zero-absolu.js`:55) : l'étiquette de départ est calculée comme les autres : « 19,85 °C = 293 K » dès l'ouverture.

10. **Le record de froid est annoncé à « 0 kelvin ».**
    Où : `rayons/energie/livres/zero-absolu.js`, page « La course au froid » (hypothèse `record`, vers la ligne 98) :
    aucun `format` ; `commun/hypothese.js` écrit 3,8 × 10⁻¹¹ K, et le repère « un milliardième », « 0 kelvin ».
    L'enfant lit « Ton hypothèse : 0 kelvin. Le résultat : 0 kelvin. » sur la page qui prépare « on n'atteint jamais
    0 K ». Le texte de gauche et la règle, eux, écrivent bien « 3,8 × 10⁻¹¹ K ».
    Pour le voir : « Le zéro absolu » → page « La course au froid » → toucher « un milliardième » → verrouiller.
    Scénario `@bug` : `12-zero-absolu.feature`, « Défaut : le record de froid est annoncé à « 0 kelvin » ».
    Gravité : grande (le livre dit le contraire de sa leçon).
    ✅ corrigé le 22/12 (`commun/hypothese.js`:124-136 et 235) : un nombre qui n'est pas zéro ne s'écrit plus jamais « 0 » : « 0,0038 » sous le centième, « 3,8 × 10⁻¹¹ » sous le dix-millième ; le champ « ou écris-le » écrit tous les zéros (« 0,000000001 »).

## Pour `specs/commun/CONSTATS.md` (code commun, hors de cette tranche)

Les n° 4, 7, 8 et 10 ont une cause commune dans `commun/hypothese.js` : l'écriture des nombres de la comparaison
(trois chiffres significatifs ; rien sous le millième ; toutes lettres au-delà du milliard de milliards) et le jugement
fait sur les valeurs exactes alors que l'enfant ne voit que les valeurs arrondies. Deux remèdes possibles, à choisir par
le propriétaire du composant : (a) juger « pile » quand l'hypothèse et le résultat s'écrivent pareil ; (b) accepter des
puissances de dix et plus de chiffres. Le rayon peut aussi passer un `format` page par page. Si `commun/hypothese.js`
change (un autre agent y travaillait pendant l'écriture de ces specs), les scénarios `@bug` des n° 4, 7, 8 et 10
casseront : c'est le signal attendu.

✅ Fait le 22/12 : les deux remèdes ont été appliqués dans `commun/hypothese.js` (a : « pile » quand les deux nombres
s'écrivent pareil, aussi en différences ; b : puissances de dix pour les très grands et les très petits nombres), sans
changer l'interface du composant. Les deux pages à 273,15 passent en plus un `format` à deux décimales.

## Remarques (pas des défauts, ou à confirmer)

- **Flèches très fines.** Dans le diagramme « Soleil → panneau → batterie → moteur », la flèche rouge du moteur
  (3,4 J sur 100) fait un peu plus de 2 pixels de large : presque impossible à toucher du doigt pour la lire
  (`rayons/energie/sankey.js`). Les steps la touchent en cherchant un point qui tombe dessus.
- **Atelier « La machine à énergie » : la réussite d'un défi est notée dès que l'énergie coule**, quelle que soit
  l'hypothèse (même très loin), et aussi après « Montre-moi une chaîne qui marche ». C'est cohérent avec l'atelier
  (le défi, c'est la chaîne ; l'hypothèse reste à faire), donc décrit comme un comportement, pas comme un défaut.
- **Atelier : en rechargeant la page, la chaîne et le bilan sont perdus** (`memoire: false`), mais la réussite et
  l'hypothèse comptée restent. Décrit tel quel.
- **« Rien ne se perd », page « Les convertisseurs »** : après une vérification ratée, on ne peut réessayer le même
  défi qu'en faisant le tour des trois défis.
- **`joules(1e12)`** écrit « 1 mille milliards de J » (jamais affiché dans les livres aujourd'hui).
- **Signe moins** : les températures négatives sont écrites avec un trait d'union (« -273,15 °C ») dans les valeurs
  calculées, et avec un vrai signe moins (« −273,15 ») dans les phrases écrites à la main.
- **« La vie et la flèche du temps », dernière page** : « le temps a une flèche : celui où l'entropie grandit » ;
  « celui » ne renvoie à rien (on attend « le sens où l'entropie grandit »).
- **`specs/LISEZMOI.md`** annonce « 180 livres » et douze dossiers ; le catalogue en compte 193 avec ce rayon, et
  `specs/energie` est un treizième dossier (fichier hors de cette tranche, non modifié).
