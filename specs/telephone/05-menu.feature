# language: fr
# Le menu ☰ : tout ce qui ne sert pas à chaque page, à deux touchers au plus.
# Code à écrire : commun/telephone.js (menu), commun/livre.js ; rien ne change dans qui-joue.js, projets.js, hypothese.js.
# Cadrage : « Les barres », « Inventaire des actions de navigation », choix T2. Contrat : CONTRAT.md, § 5.

@telephone @navigateur @a-faire
Fonctionnalité: Le menu ☰ du livre
  Qui joue ?, Mes projets, Parcours, Sommaire, Mes hypothèses : on ne s'en sert pas à chaque page. Ils quittent
  les barres et vont dans UN menu. Un toucher sur ☰, un toucher sur l'entrée : jamais plus de deux.

  Règle: ☰ ouvre un seul menu, qui tient à l'écran

    Plan du scénario: Le menu d'un livre sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors le menu est fermé
      Quand je touche ☰ dans les barres
      Alors le menu est ouvert
      Et le menu rappelle le titre du livre : « Comment marche une BD »
      Et le menu propose, de haut en bas : « Qui joue ? », « Parcours », « Sommaire », « Mes hypothèses »
      Et le menu tient à l'écran sans défiler
      Et toutes les cibles du menu font au moins 44 px

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

    Scénario: Dans un atelier, le menu propose aussi « Mes projets », et dit le projet ouvert
      Étant donné un petit téléphone en portrait
      Et le livre « Atelier à blocs » ouvert
      Quand je touche ☰ dans les barres
      Alors le menu propose, de haut en bas : « Qui joue ? », « Mes projets », « Parcours », « Sommaire », « Mes hypothèses »
      Et l'entrée « Mes projets » du menu dit le projet ouvert : « Mon projet »
      Et le menu tient à l'écran sans défiler

    Scénario: Dans un livre qui n'est dans aucun parcours, le menu ne propose pas « Parcours »
      Étant donné un petit téléphone en portrait
      Et le livre « Les fiches des espèces » ouvert
      Quand je touche ☰ dans les barres
      Alors le menu propose, de haut en bas : « Qui joue ? », « Sommaire », « Mes hypothèses »

  Règle: Le menu se ferme en un toucher

    Scénario: « ✖ Fermer » ferme le menu
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « ✖ Fermer » dans le menu
      Alors le menu est fermé
      Et l'onglet « Lire » est ouvert

    Scénario: Toucher à côté ferme le menu
      Étant donné un petit téléphone en paysage
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche à côté du menu
      Alors le menu est fermé

    Scénario: Toucher ☰ une deuxième fois ferme le menu
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche ☰ dans les barres
      Alors le menu est fermé

  Règle: Chaque entrée est à deux touchers au plus

    Scénario: Sommaire : les chapitres du livre, et un toucher de plus pour y aller
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « Sommaire » dans le menu
      Alors le sommaire est à l'écran
      Et il m'a fallu 2 touchers au plus
      Et le sommaire liste les chapitres : « Les bases », « Le temps », « Les textes », « La caméra », « Le rythme »
      Quand je touche le chapitre « Les textes » dans le sommaire
      Alors je suis à la page 5
      Et le menu est fermé
      Et l'onglet « Lire » est ouvert

    Scénario: Qui joue ?
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « Qui joue ? » dans le menu
      Alors l'écran « Qui joue ? » est à l'écran
      Et il m'a fallu 2 touchers au plus

    Scénario: Mes hypothèses : le carnet « 📒 Tes hypothèses »
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « Mes hypothèses » dans le menu
      Alors le carnet « 📒 Tes hypothèses » est à l'écran
      Et il m'a fallu 2 touchers au plus

    Scénario: Parcours : l'arbre du parcours du livre
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « Parcours » dans le menu
      Alors je suis sur la page des parcours
      Et il m'a fallu 2 touchers au plus

    Scénario: Mes projets : la galerie
      Étant donné un petit téléphone en paysage
      Et le livre « Atelier à blocs » ouvert
      Quand je touche ☰ dans les barres
      Et je touche « Mes projets » dans le menu
      Alors la galerie « Mes projets » est à l'écran
      Et il m'a fallu 2 touchers au plus
