# Constats — rayon « Créer et raconter » et fonctions communes

Ce que les specs ont fait remonter en décrivant le site tel qu'il est. Les dix défauts ci-dessous ont été corrigés le
22 décembre 2026 (chaque entrée dit où) ; leurs scénarios `@bug` décrivent maintenant le bon comportement, sans étiquette.
Dans les features, un scénario qui attend un de ces défauts porte `@bug` et le commentaire
`# CONSTATS commun n° X` (X = le numéro ci-dessous ; la règle est dans `specs/LISEZMOI.md`). Il décrit ce qu'on voit
aujourd'hui : il passe, et il cassera le jour où le défaut sera corrigé. La liste de tous les défauts du site, tous
rayons confondus, est dans `specs/DEFAUTS.md`.

Les défauts du composant commun « 🔬 Mon hypothèse » (`commun/hypothese.js`) sont notés ICI, une seule fois, même quand
ils se voient dans plusieurs rayons : n° 3, 7, 9 et 10. Deux autres sont encore rangés là où ils ont été vus en premier :
labyrinthes n° 2 (un nombre écrit est arrondi) et robots n° C4 (« ms » devient « m »). Ces deux-là sont corrigés aussi
le 22/12 : `commun/hypothese.js:260` (un nombre écrit est gardé tel quel sur l'échelle des ordres de grandeur) et
`commun/hypothese.js:74` (« ms », « N·s » et « intrus » ne perdent plus leur « s »).

## Défauts visibles par l'enfant

1. **Le mot « null » s'affiche sous le badge « tous droits réservés ».**
   ✅ corrigé le 22/12 (`rayons/creer/livres/ma-licence.js:103`). Le scénario dit maintenant que rien ne s'écrit à la place des briques.
   Où : `rayons/creer/livres/ma-licence.js`, vers les lignes 103 à 108 : un `null` est passé tel quel à `append`
   quand la licence n'a ni briques ni adresse. Le DOM l'écrit en toutes lettres.
   Pour le voir : « Choisis la licence de ton œuvre » → page « Les questions » → « Non, on doit me demander à
   chaque fois » → page « Ton badge et ta mention ».
   Scénario `@bug` : `specs/creer/droits/ma-licence.feature`, « Avec « tous droits réservés », le mot « null » s'affiche… ».

2. **« nullnullnull » s'affiche sous la phrase du héros.**
   ✅ corrigé le 22/12 (`rayons/creer/livres/histoire-obstacle.js:174-175`).
   Où : `rayons/creer/livres/histoire-obstacle.js`, lignes 174-175 : `p.append(…, f ? null : …, f ? null : …, f ? null : …)`.
   Pour le voir : créer une fiche dans « Le héros et ce qu'il veut » (page « À toi : ta fiche personnage »), puis
   ouvrir « Le problème et le méchant », page « À toi : le problème de ton héros ».
   Scénario `@bug` : `specs/creer/histoire/histoire-obstacle.feature`, « Quand j'ai déjà une fiche, « nullnullnull » s'affiche… ».

3. **« 📒 Tes hypothèses » ne s'ouvre jamais dans les livres qui n'ont que des petites boîtes.**
   ✅ corrigé le 22/12 (`commun/hypothese.js:358`) : dès qu'une petite boîte a répondu, elle porte le bouton du carnet
   (un seul bouton pour toutes les petites boîtes de la page, sous la dernière qui a répondu). Une ligne du carnet sans
   question n'affiche plus de ligne vide (`commun/hypothese.js:431`). Nouveau scénario dans `specs/commun/mon-hypothese.feature`.
   ⏸ reste à trancher : les pages qui notent une hypothèse « maison » (`noterHypothese`) sans aucune boîte n'ont toujours
   pas de bouton, et les lignes des petites boîtes sont notées sans leur question.
   Où : `commun/hypothese.js` : le bouton du carnet (`boutonHistorique`) n'est posé que par la grande boîte
   (`dessiner`), pas par la version compacte (`dessinerCompact`) ni par `noterHypothese`. Les livres de la planche
   BD (« Comment marche une BD », « Raconter en images ») et les questionnaires « une seule réponse » notent bien
   chaque hypothèse, mais l'enfant n'a aucun bouton pour les relire.
   En plus, ces boîtes compactes sont notées avec une question vide (`question: ''`, la question est écrite dans
   la consigne de l'appli) : le jour où le carnet s'ouvrira, ces lignes n'auront pas de question.
   Pour le voir : « Comment marche une BD », page « Le temps caché dans la gouttière », choisir « Des années » :
   pas de bouton « 📒 Tes hypothèses » ; `livre.lire('hypotheses')` contient pourtant une entrée, sans question.
   Pas de scénario `@bug` : les specs disent « le livre a gardé N hypothèses en mémoire », sans prétendre que l'enfant les voit.

4. **Dans l'Atelier de chimie, le lien « ⚛️ Combien de neutrons mettre ? La règle → » ne marche que sur le site en ligne.**
   ✅ corrigé le 22/12 (`gros-livres/atelier-chimie/index.html:229`, lien relatif `../../livre.html?l=atomes/atome#p10`).
   Nouveau scénario dans `specs/commun/catalogue.feature`.
   Où : `gros-livres/atelier-chimie/index.html`, ligne 229 : `href="/exploratheque/livre.html?l=atomes/atome#p10"`
   (chemin absolu). Servi ailleurs que sous `/exploratheque/` (en local, sur un autre hébergement), il mène à une
   page introuvable. Les autres liens de ce fichier sont relatifs (`../../#atomes`). Pas de scénario.

## Petites fautes de texte

5. ✅ corrigé le 22/12 (`rayons/creer/histoire/commun.js:96`, `deQuoi` ; utilisé dans `histoire-heros.js:32` et
   `histoire-libre.js:99`, qui avait la même faute : « malgré sa peur de le noir »). Nouveau scénario dans `histoire-heros.feature`.
   **« … mais a peur de le noir »** : la phrase de la fiche du héros colle « a peur de » devant ce que l'enfant
   a choisi, sans faire « du / de l' / des ». Où : `rayons/creer/livres/histoire-heros.js`, ligne 32.
   Pour le voir : « Le héros et ce qu'il veut », page « À toi : ta fiche personnage », choisir une peur qui commence par « le » (par exemple « le noir »). Pas de scénario.

6. ✅ corrigé le 22/12 (`rayons/creer/images/histoires.js:24` : « effrayée », qui va aussi dans « Lou est effrayée »).
   Nouveau scénario dans `specs/creer/bd/raconter-images.feature`.
   **« Lou aurait l'air a peur avec d'autres sourcils… »** : le nom de l'émotion « a peur » ne va pas après
   « aurait l'air ». Où : `rayons/creer/livres/raconter-images.js`, ligne 307 (`NOM_EXPRESSION`).
   Pour le voir : « Raconter en images », page « Montrer l'émotion sur le visage », choisir « 😨 Peur » à la
   première émotion. Pas de scénario.

7. ✅ corrigé le 22/12 (`commun/hypothese.js:96`, `parceQue` : « parce qu'il… », « parce qu'on… »).
   **« parce que il y a peu de routes… »** : la raison choisie est recopiée après « parce que » sans élision
   (« parce qu'il »). Où : `commun/hypothese.js`, lignes 363 (hypothèse verrouillée) et 423 (carnet).
   Pour le voir : « Le chemin le plus court », page « Essayer tous les chemins ? », raison « Il y a peu de
   routes, donc peu de chemins ». Défaut du composant commun : il se voit dans tous les rayons, dès qu'une raison
   commence par une voyelle. Deux scénarios `@bug` dans `specs/commun/mon-hypothese.feature` (« Défaut : l'hypothèse
   verrouillée écrit « parce que il… » » et « Défaut : le carnet écrit « parce que il… » »).

8. ✅ corrigé le 22/12 (`rayons/creer/lire.js:55-57`) : confirmé en lisant le texte envoyé à la voix (« …des casesTu as… ») ;
   un point après chaque titre, une espace entre les paragraphes. Toujours pas réécouté à l'oreille.
   **« 🔊 Lis-moi » colle le titre à la première phrase** : le texte envoyé à la voix est « D'une histoire écrite
   à des casesTu as une histoire… », sans espace ni pause après le titre. Où : `rayons/creer/lire.js`
   (`copie.textContent`) et `commun/livre.js` (`<h2>` suivi du texte sans retour à la ligne).
   Décrit dans `specs/creer/lis-moi.feature` (deux vérifications séparées pour ne pas figer le défaut : pas de `@bug`).
   Lu dans le code, pas réécouté : à confirmer à l'oreille.

## Petits défauts d'usage

9. ✅ corrigé le 22/12 (`commun/hypothese.js:259-264`) : le champ redit toujours l'hypothèse retenue. Deux scénarios
   dans `specs/commun/mon-hypothese.feature`.
   **Le champ « ou écris-le » garde ce qu'on a tapé, même quand le pari est autre.** En écrivant « 99999999 »
   (trop grand), le pari devient « 10 000 chemins » mais le champ montre toujours 99999999 ; en écrivant « abc »,
   le pari ne bouge pas et le champ garde « abc ». Où : `commun/hypothese.js`, `saisieNombre` (`poser(…, 'champ')`
   ne réécrit pas le champ). `specs/commun/mon-hypothese.feature` décrit le nombre ramené à « 10 000 chemins », qui
   est juste ; aucun scénario ne fige le champ resté faux (pas de `@bug`).

## Défaut du composant commun « Mon hypothèse », vu dans plusieurs rayons

10. **Une réponse exactement juste est commentée « Presque pile ! »** au lieu de « Pile la bonne valeur ! ».
   ✅ corrigé le 22/12 (`commun/hypothese.js:157`) : quand l'hypothèse et le résultat s'écrivent pareil à l'écran, le livre
   dit « Pile la bonne valeur ! ».
   Où : `commun/hypothese.js`, vers la ligne 155 (comparaison d'un nombre sur une échelle « en ordres de grandeur » :
   un rapport de 1 tombe dans « ≤ 1,1 » ; « Pile la bonne valeur ! » n'existe que pour l'échelle « en différences »,
   ligne 145).
   Pour le voir : Villes, « Le chemin le plus court », page « Essayer tous les chemins ? », écrire 18 : « Ton
   hypothèse : 18 chemins. Le résultat : 18 chemins. Presque pile ! ».
   Scénarios `@bug` (tous titrés « Défaut : … « Presque pile ! » ») :
   `specs/commun/mon-hypothese.feature`, `specs/commun/mon-hypothese-calculs.feature`,
   `specs/villes/3-chemin-court.feature`, `specs/villes/4-grand-tour.feature`,
   `specs/labyrinthes/methode-07-familles-qui-fusionnent.feature`, `specs/labyrinthes/methode-08-promeneur-qui-efface.feature`,
   `specs/vivant/abysses/couleurs-abysses.feature`, `specs/vivant/abysses/neige-marine.feature`,
   `specs/vivant/tout-le-vivant/fiches-especes.feature` (avec vivant n° 3).
   Renvois : `specs/labyrinthes/CONSTATS.md` n° 1 (où il a été vu en premier), `specs/vivant/CONSTATS.md`.

## Observations (pas des défauts : à savoir en lisant les specs)

- La date du jour entre dans le badge de licence et dans la frise du droit d'auteur : les specs évitent d'écrire
  l'année en dur dans les scénarios de navigateur.
- Dans « Les licences », parier « Oui » avec la bonne raison donne une « surprise » et rappelle quand même « La
  règle qui aide ici… » : c'est le fonctionnement voulu du composant (l'hypothèse et la raison sont jugées à part).
- L'atelier de bande dessinée s'ouvre agrandi : la page de texte et ses « Montre-moi » ne se voient qu'après
  « 📖 Remettre le texte » (décrit dans `specs/creer/bd/atelier-bd.feature`).
- Sur l'étagère, la petite fiche d'un livre sans résumé ne fait que répéter son titre.
- `credits.html` et l'Atelier de chimie ne chargent pas l'inscription du service worker (décrit dans
  `specs/commun/service-worker.feature`) : ils ne sont gardés hors ligne que si une autre page l'a déjà inscrit.
