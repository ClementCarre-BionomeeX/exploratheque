# language: fr
# Rayon Probabilités — l'atelier à blocs des dés (livre « probabilites/atelier-blocs ») et le moteur exact des dés.
# Code : rayons/probabilites/moteur/des.js (calcul EXACT : tous les cas), programme-des.js (les règles en blocs),
#        atelier-blockly.js (l'atelier).

Fonctionnalité: Inventer des règles de dés et voir leurs chances exactes
  L'enfant compose une règle avec des blocs-lignes (« je prends le plus petit dé », « j'ajoute le plus grand dé »…).
  L'atelier la relit en français, compte TOUS les cas possibles et donne la chance exacte de chaque résultat,
  en fraction et en pourcentage.

  Règle: Le moteur compte tous les cas, sans hasard (moteur, sans navigateur)

    Plan du scénario: La somme de deux dés
      Étant donné deux dés à 6 faces dont on fait la somme
      Alors il y a 36 cas
      Et <somme> sort dans <cas> cas, soit une chance de <fraction>

      Exemples:
        | somme | cas | fraction |
        | 7     | 6   | 1/6      |
        | 2     | 1   | 1/36     |
        | 12    | 1   | 1/36     |
        | 10    | 3   | 1/12     |

    Scénario: Un D20 contre trois D6 : les extrêmes sont bien plus rares avec trois dés
      Étant donné un dé à 20 faces
      Et trois dés à 6 faces dont on fait la somme
      Alors faire au moins 17 a une chance de 1/5 avec le D20
      Et faire au moins 17 a une chance de 1/54 avec les trois D6

  @navigateur
  Règle: L'atelier à blocs relit la règle et donne les chances

    Contexte:
      Étant donné l'atelier à blocs des dés ouvert

    Scénario: Le programme de départ
      Alors la ligne de la règle dit « 2D6 : somme »

    Scénario: Le plus petit, plus le plus grand, moins le dé du milieu
      Quand la règle de dés est chargée :
        """
        on lance 3D6
        je prends le plus petit dé
        j'ajoute le plus grand dé
        j'enlève le dé du milieu
        """
      Alors la ligne de la règle dit « 3D6 : petit + grand − moyen »
      Et la lecture dit « On lance 3 dés à 6 faces »
      Et la lecture dit « je prends le plus petit dé, puis j'ajoute le plus grand dé, puis j'enlève le dé du milieu »
      Et le résumé dit « 216 cas »
      Et le résumé dit « de 1 à 6 »
      Et la chance de 3 est « 13/54 ≈ 24,1 % »
      Et la chance de 1 est « 2/27 ≈ 7,4 % »
      Quand je touche la chance de 3
      Alors 52 cases sont allumées dans les petites grilles

    Scénario: Un double compte double
      Quand la règle de dés est chargée :
        """
        on lance 2D6
        je prends la somme des dés
        si il y a un double, alors je multiplie par 2
        """
      Alors la ligne de la règle dit « 2D6 : somme ; si double alors [× 2] »
      Et la chance de 24 est « 1/36 »

  @navigateur
  Règle: Les blocs des dés se posent sans rien à remplir

    Scénario: Aucun bloc n'a de petit trou rond
      Étant donné l'atelier à blocs des dés ouvert
      Alors aucun bloc des dés, ni du programme ni de la réserve, n'a de petit trou rond à remplir
