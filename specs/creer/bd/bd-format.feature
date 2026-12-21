# language: fr
# Rayon « Créer et raconter » — le format d'une bande dessinée (moteur de l'atelier, sans navigateur).
# Code : rayons/creer/bd/format.js (MODELES, casesModele, nouveauDocument, validerDocument, normaliserDocument,
#        encoderDoc / decoderDoc / adresseDocument).

Fonctionnalité: Le format d'une bande dessinée
  Une BD, c'est des pages A4 avec des cases, et des éléments posés dessus.
  Les modèles de planche découpent la feuille ; une BD entière peut voyager dans une adresse.

  Règle: Chaque modèle de planche découpe la feuille en cases (moteur, sans navigateur)

    Plan du scénario: Le modèle « <modèle> » fait <cases> cases, sans toucher le bord
      Étant donné le modèle de planche « <modèle> » sur une feuille A4 en portrait
      Alors ce modèle a <cases> cases
      Et toutes ses cases restent à 10 mm au moins du bord de la feuille

      Exemples:
        | modèle          | cases |
        | 1 grande case   | 1     |
        | 2 cases         | 2     |
        | 3 cases         | 3     |
        | 4 cases         | 4     |
        | 6 cases         | 6     |
        | Bande de 3      | 3     |
        | Bande de 4      | 4     |
        | Grande case + 3 | 4     |
        | 9 cases         | 9     |

    Scénario: Entre deux cases, il y a une gouttière de 5 mm
      Étant donné le modèle de planche « 4 cases » sur une feuille A4 en portrait
      Alors deux cases voisines d'une même rangée sont séparées par une gouttière de 5 mm

    Scénario: Une bande reste en haut de la feuille, comme dans un journal
      Étant donné le modèle de planche « Bande de 3 » sur une feuille A4 en portrait
      Alors ses cases tiennent dans le tiers haut de la feuille

    Scénario: Les modèles marchent aussi sur une feuille couchée
      Étant donné le modèle de planche « 6 cases » sur une feuille A4 en paysage
      Alors ce modèle a 6 cases
      Et toutes ses cases restent à 10 mm au moins du bord de la feuille

  Règle: Le vérificateur dit en français ce qui ne va pas dans une BD (moteur, sans navigateur)

    Scénario: Une BD neuve est en règle
      Étant donné une BD neuve intitulée « Ma première BD », avec le modèle « 4 cases »
      Alors le vérificateur de BD ne lui trouve aucun problème

    Scénario: Une BD sans page est refusée
      Étant donné une BD neuve intitulée « Ma première BD », avec le modèle « 4 cases »
      Quand on lui enlève toutes ses pages
      Alors le vérificateur de BD dit « il faut au moins une page »

    Scénario: Un fichier abîmé est réparé plutôt que refusé
      Quand on répare un fichier de BD presque vide, sans titre ni pages
      Alors la BD réparée s'appelle « Ma BD » et le vérificateur ne lui trouve aucun problème

  Règle: Une BD entière tient dans une adresse (moteur, sans navigateur)

    Scénario: Rangée dans une adresse puis relue, la BD est la même
      Étant donné une BD neuve intitulée « Le chat et la lune », avec le modèle « 3 cases »
      Quand un récitatif « Il était une fois… » est posé dans cette BD
      Et la BD est rangée dans une adresse, puis relue depuis cette adresse
      Alors l'adresse commence par « livre.html?l=creer/atelier-bd#bd= »
      Et la BD relue a le titre « Le chat et la lune », 3 cases et le récitatif « Il était une fois… »
