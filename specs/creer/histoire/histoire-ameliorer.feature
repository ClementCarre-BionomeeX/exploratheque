# language: fr
# Rayon « Créer et raconter », planche « ✍️ Raconter une histoire » — livre « Rendre une histoire meilleure ».
# Code : rayons/creer/livres/histoire-ameliorer.js (les onglets, les paires de BD), rayons/creer/histoire/exemples-source.js
#        et exemples/*.json (les six paires « une première idée → on peut faire autrement »), rayons/creer/bd/format.js.

Fonctionnalité: Rendre une histoire meilleure — six exemples transformés
  Chaque exemple montre deux petites BD : une première idée, puis la même histoire transformée.
  Chacune s'ouvre dans l'atelier de bande dessinée pour être changée.

  Règle: Les BD d'exemple respectent le format de l'atelier (moteur, sans navigateur)

    Scénario: Six paires, douze BD valides
      Alors les exemples d'histoires sont 6 paires « première idée » et « autre idée »
      Et chacune de ces BD est acceptée telle quelle par l'atelier de bande dessinée

  @navigateur
  Règle: Une page par exemple, avec ses deux versions

    Plan du scénario: La première idée, puis la transformation
      Étant donné le livre du rayon Créer « Rendre une histoire meilleure » ouvert à la page « <page> »
      Alors l'onglet allumé est « <page> »
      Et dans l'appli, je lis « 1. Une première idée »
      Et dans l'appli, je lis « <avant> »
      Et dans l'appli, je lis « ⬇️ on transforme ⬇️ 2. On peut faire autrement : voilà une idée »

      Exemples:
        | page                      | avant                                              |
        | Il ne se passe rien       | Plume voulait voir la mer. Elle prit le train. Elle vit la mer. Fin. |
        | Montrer plutôt que dire   | Lila était très fâchée parce que son frère Tom avait marché sur son château de sable. |
        | Une fin qui vient du héros | Soudain, une fée arriva                           |

    Scénario: Toucher un onglet tourne la page du livre
      Étant donné le livre du rayon Créer « Rendre une histoire meilleure » ouvert à la page « Une fin qui vient du héros »
      Quand je touche « 1. Il ne se passe rien »
      Alors le livre est à la page « Il ne se passe rien »

    Scénario: Chaque version s'ouvre dans l'atelier de bande dessinée
      Étant donné le livre du rayon Créer « Rendre une histoire meilleure » ouvert à la page « Il ne se passe rien »
      Quand je touche le premier lien « ✏️ Ouvrir dans l'atelier BD »
      Alors l'atelier de bande dessinée s'ouvre sur une BD de 3 cases qui raconte « Plume voulait voir la mer. »
