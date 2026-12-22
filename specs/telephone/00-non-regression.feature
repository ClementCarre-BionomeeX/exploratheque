# language: fr
# Ce qui ne doit PAS changer : la mise en page d'aujourd'hui sur tablette et sur ordinateur.
# Code : commun/livre.js (la double page), commun/style.css (les trois tailles actuelles).
# Cadrage : CADRAGE-TELEPHONE.md, « Plan de non-régression » : hors de la règle de détection, rien ne bouge.
# Ces scénarios passent AUJOURD'HUI (pas de @a-faire) : ils doivent encore passer après le chantier téléphone.

@telephone @navigateur
Fonctionnalité: Tablette et ordinateur : la double page ne change pas
  Le chantier « téléphone » ne touche qu'aux petits écrans. Sur une tablette ou un ordinateur, je retrouve la double
  page que je connais : le texte et l'appli ensemble à l'écran, la barre du haut, « ◀ Précédent » et « Suivant ▶ »
  sous le texte. Aucune barre de téléphone n'apparaît.

  Règle: À 1280 × 800 et à 1024 × 768, le texte est à gauche et l'appli à droite

    Plan du scénario: La double page côte à côte sur <écran>, dans « <livre> »
      Étant donné <écran>
      Et le livre « <livre> » ouvert
      Alors le site prend la mise en page habituelle
      Et le texte et l'appli sont côte à côte
      Et la barre du haut habituelle montre « 📚 Bibliothèque » et « ⤢ Agrandir »
      Et sous le texte, je trouve « ◀ Précédent », « Page 1 sur » et « Suivant ▶ »
      Et aucune barre de téléphone n'est à l'écran
      Et rien ne dépasse en largeur

      Exemples:
        | écran                   | livre                              |
        | un ordinateur           | Le secret des labyrinthes parfaits |
        | un ordinateur           | Comment marche une BD              |
        | un ordinateur           | Atelier à blocs                    |
        | un ordinateur           | Le labo des circuits               |
        | une tablette en paysage | Le secret des labyrinthes parfaits |
        | une tablette en paysage | Comment marche une BD              |
        | une tablette en paysage | Atelier à blocs                    |
        | une tablette en paysage | Le labo des circuits               |

  Règle: À 800 × 1200 (tablette debout), le texte est au-dessus de l'appli, avec « ▲ Replier »

    Plan du scénario: La double page l'un au-dessus de l'autre, dans « <livre> »
      Étant donné une tablette en portrait
      Et le livre « <livre> » ouvert
      Alors le site prend la mise en page habituelle
      Et le texte et l'appli sont l'un au-dessus de l'autre
      Et le bouton « ▲ Replier » est à l'écran
      Et le bouton « ⤢ Agrandir » est à l'écran
      Et sous le texte, je trouve « ◀ Précédent », « Page 1 sur » et « Suivant ▶ »
      Et aucune barre de téléphone n'est à l'écran
      Et rien ne dépasse en largeur

      Exemples:
        | livre                              |
        | Le secret des labyrinthes parfaits |
        | Comment marche une BD              |
        | Atelier à blocs                    |
        | Le labo des circuits               |

  Règle: Les gestes d'aujourd'hui marchent toujours

    Scénario: Sur ordinateur, « Montre-moi » agit sur l'appli sans rien cacher
      Étant donné un ordinateur
      Et le livre « Comment marche une BD » ouvert à la page « Dans quel ordre lire ? »
      Quand je touche le bouton « Montre-moi le chemin » de la page de gauche
      Alors le texte et l'appli sont côte à côte
      Et je lis « En France, on lit une BD comme un livre » dans la page de gauche

    Scénario: Sur tablette, je tourne les pages avec « Suivant ▶ » et « ◀ Précédent »
      Étant donné une tablette en paysage
      Et le livre « Comment marche une BD » ouvert
      Quand je tourne les pages jusqu'à « Remets les cases dans l'ordre »
      Alors je suis à la page 3
      Quand je tourne les pages jusqu'à « Dans quel ordre lire ? »
      Alors je suis à la page 2

    Scénario: Une tablette qu'on tourne passe de côte à côte à l'un au-dessus de l'autre, sans devenir un téléphone
      Étant donné une tablette en paysage
      Et le livre « Comment marche une BD » ouvert
      Alors le texte et l'appli sont côte à côte
      Quand je tourne l'appareil
      Alors le texte et l'appli sont l'un au-dessus de l'autre
      Et le site prend la mise en page habituelle

  Règle: La mise en page habituelle est figée au pixel près (boîtes de la barre, du texte, de l'appli)

    # La référence est dans specs/telephone/reference-mise-en-page.json (écrite avec REFERENCE=ecrire sur la branche
    # d'avant le chantier). Tolérance : 2 px. Voir CONTRAT.md, « Non-régression ».
    Plan du scénario: Les boîtes de « <livre> » sont à leur place sur <écran>
      Étant donné <écran>
      Et le livre « <livre> » ouvert
      Alors les boîtes de la double page sont celles de la référence « <clé> »

      Exemples:
        | écran                    | livre                              | clé                              |
        | un ordinateur            | Le secret des labyrinthes parfaits | labyrinthes/secret@1280x800      |
        | une tablette en paysage  | Le secret des labyrinthes parfaits | labyrinthes/secret@1024x768      |
        | une tablette en portrait | Le secret des labyrinthes parfaits | labyrinthes/secret@800x1200      |
        | un ordinateur            | Comment marche une BD              | creer/bd-lire@1280x800           |
        | une tablette en paysage  | Comment marche une BD              | creer/bd-lire@1024x768           |
        | une tablette en portrait | Comment marche une BD              | creer/bd-lire@800x1200           |
        | un ordinateur            | Atelier à blocs                    | labyrinthes/atelier-blocs@1280x800 |
        | une tablette en paysage  | Atelier à blocs                    | labyrinthes/atelier-blocs@1024x768 |
        | une tablette en portrait | Atelier à blocs                    | labyrinthes/atelier-blocs@800x1200 |
        | un ordinateur            | Le labo des circuits               | robots/labo-circuits@1280x800    |
        | une tablette en paysage  | Le labo des circuits               | robots/labo-circuits@1024x768    |
        | une tablette en portrait | Le labo des circuits               | robots/labo-circuits@800x1200    |
        | un ordinateur            | Plus vite, moins vite, à l'envers  | robots/vitesse-sens@1280x800     |
        | une tablette en paysage  | Plus vite, moins vite, à l'envers  | robots/vitesse-sens@1024x768     |
        | une tablette en portrait | Plus vite, moins vite, à l'envers  | robots/vitesse-sens@800x1200     |
