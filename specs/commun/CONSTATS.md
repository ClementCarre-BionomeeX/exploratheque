# Constats — rayon « Créer et raconter » et fonctions communes

Ce que les specs ont fait remonter en décrivant le site tel qu'il est. Rien n'a été corrigé dans le site.
Les deux premiers ont un scénario étiqueté `@bug`, qui décrit ce qu'on voit aujourd'hui (il passe ; il
cassera le jour où le défaut sera corrigé, et il faudra alors réécrire sa dernière ligne).

## Défauts visibles par l'enfant

1. **Le mot « null » s'affiche sous le badge « tous droits réservés ».**
   Où : `rayons/creer/livres/ma-licence.js`, vers les lignes 103 à 108 : un `null` est passé tel quel à `append`
   quand la licence n'a ni briques ni adresse. Le DOM l'écrit en toutes lettres.
   Pour le voir : « Choisis la licence de ton œuvre » → page « Les questions » → « Non, on doit me demander à
   chaque fois » → page « Ton badge et ta mention ».
   Scénario `@bug` : `specs/creer/droits/ma-licence.feature`.

2. **« nullnullnull » s'affiche sous la phrase du héros.**
   Où : `rayons/creer/livres/histoire-obstacle.js`, lignes 174-175 : `p.append(…, f ? null : …, f ? null : …, f ? null : …)`.
   Pour le voir : créer une fiche dans « Le héros et ce qu'il veut » (page « À toi : ta fiche personnage »), puis
   ouvrir « Le problème et le méchant », page « À toi : le problème de ton héros ».
   Scénario `@bug` : `specs/creer/histoire/histoire-obstacle.feature`.

3. **« 📒 Tes hypothèses » ne s'ouvre jamais dans les livres qui n'ont que des petites boîtes.**
   Où : `commun/hypothese.js` : le bouton du carnet (`boutonHistorique`) n'est posé que par la grande boîte
   (`dessiner`), pas par la version compacte (`dessinerCompact`) ni par `noterHypothese`. Les livres de la planche
   BD (« Comment marche une BD », « Raconter en images ») et les questionnaires « une seule réponse » notent bien
   chaque hypothèse, mais l'enfant n'a aucun bouton pour les relire.
   En plus, ces boîtes compactes sont notées avec une question vide (`question: ''`, la question est écrite dans
   la consigne de l'appli) : le jour où le carnet s'ouvrira, ces lignes n'auront pas de question.
   Pour le voir : « Comment marche une BD », page « Le temps caché dans la gouttière », choisir « Des années » :
   pas de bouton « 📒 Tes hypothèses » ; `livre.lire('hypotheses')` contient pourtant une entrée, sans question.

4. **Dans l'Atelier de chimie, le lien « ⚛️ Combien de neutrons mettre ? La règle → » ne marche que sur le site en ligne.**
   Où : `gros-livres/atelier-chimie/index.html`, ligne 229 : `href="/exploratheque/livre.html?l=atomes/atome#p10"`
   (chemin absolu). Servi ailleurs que sous `/exploratheque/` (en local, sur un autre hébergement), il mène à une
   page introuvable. Les autres liens de ce fichier sont relatifs (`../../#atomes`).

## Petites fautes de texte

5. **« … mais a peur de le noir »** : la phrase de la fiche du héros colle « a peur de » devant ce que l'enfant
   a choisi, sans faire « du / de l' / des ». Où : `rayons/creer/livres/histoire-heros.js`, ligne 32.
   Pour le voir : « Le héros et ce qu'il veut », page « À toi : ta fiche personnage », choisir une peur qui commence par « le » (par exemple « le noir »).

6. **« Lou aurait l'air a peur avec d'autres sourcils… »** : le nom de l'émotion « a peur » ne va pas après
   « aurait l'air ». Où : `rayons/creer/livres/raconter-images.js`, ligne 307 (`NOM_EXPRESSION`).
   Pour le voir : « Raconter en images », page « Montrer l'émotion sur le visage », choisir « 😨 Peur » à la
   première émotion.

7. **« parce que il y a peu de routes… »** : la raison choisie est recopiée après « parce que » sans élision
   (« parce qu'il »). Où : `commun/hypothese.js`, lignes 363 (hypothèse verrouillée) et 423 (carnet).
   Pour le voir : « Le chemin le plus court », page « Essayer tous les chemins ? », raison « Il y a peu de
   routes, donc peu de chemins ». Décrit tel quel dans `specs/commun/mon-hypothese.feature`.

8. **« 🔊 Lis-moi » colle le titre à la première phrase** : le texte envoyé à la voix est « D'une histoire écrite
   à des casesTu as une histoire… », sans espace ni pause après le titre. Où : `rayons/creer/lire.js`
   (`copie.textContent`) et `commun/livre.js` (`<h2>` suivi du texte sans retour à la ligne).
   Décrit dans `specs/creer/lis-moi.feature` (deux vérifications séparées pour ne pas figer le défaut).

## Petits défauts d'usage

9. **Le champ « ou écris-le » garde ce qu'on a tapé, même quand le pari est autre.** En écrivant « 99999999 »
   (trop grand), le pari devient « 10 000 chemins » mais le champ montre toujours 99999999 ; en écrivant « abc »,
   le pari ne bouge pas et le champ garde « abc ». Où : `commun/hypothese.js`, `saisieNombre` (`poser(…, 'champ')`
   ne réécrit pas le champ). Le premier cas est décrit dans `specs/commun/mon-hypothese.feature`.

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
