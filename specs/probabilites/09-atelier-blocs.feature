# language: fr
# Rayon Probabilités : les dés — l'« Atelier à blocs des dés » (livre.html?l=probabilites/atelier-blocs) :
# les « Montre-moi », la question « et / ou », la comparaison de deux règles, les cinq défis et les classiques.
# (Le moteur exact et le programme de départ sont décrits dans specs/ateliers/des.feature.)
# Code : rayons/probabilites/livres/atelier-blocs.js (les pages, les défis DEFIS et leurs prédictions PREDICTIONS),
#        moteur/programme-des.js (relire une règle : ligne, lire, preparer, duel), moteur/atelier-blockly.js (les blocs),
#        moteur/hypothese-des.js (les voiles), moteur/classiques.js (les recettes).

Fonctionnalité: L'atelier à blocs des dés : exemples, comparaison, défis et classiques
  Les « Montre-moi » chargent une règle toute prête en blocs ; l'atelier la relit en une ligne et en français,
  puis compte tous les cas. Dans un défi, les chances de ma règle restent cachées jusqu'à ma prédiction.

  Règle: Le moteur relit une règle en une ligne et en français (sans navigateur)

    Scénario: Un D12 fabriqué avec deux D6
      Étant donné la règle de dés « un D12 avec deux D6 » donnée au moteur des règles
      Alors le moteur l'écrit « 2D6 : dé1 ; si dé2 ≥ 4 alors [+ 6] »
      Et le moteur la lit « Résultat : je prends le dé n°1, puis si le dé n°2 vaut au moins 4, alors j'ajoute 6. »
      Et le moteur compte 36 cas, de 1 à 12, chaque résultat ayant 3 cas

    Scénario: Une règle sans ligne sous « Résultat » n'est pas finie
      Étant donné la règle de dés « un D6 sans résultat » donnée au moteur des règles
      Alors le moteur refuse de calculer : « Il manque une ligne sous « Résultat » (par exemple « je prends la somme des dés »). »

    Scénario: Le duel de deux règles : 3D6 contre 3D6 en relançant les 1
      Étant donné la règle de dés « 3D6 en relançant les 1 » donnée au moteur des règles
      Alors en duel contre 3D6, elle gagne environ 57,5 % du temps

  @navigateur
  Règle: Chaque « Montre-moi » charge une règle, relue en une ligne et en français

    Plan du scénario: Les exemples des pages « Les blocs »
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « <page> »
      Quand je touche le bouton « <bouton> »
      Alors la ligne de la règle dit « <ligne> »
      Et la lecture dit « <lecture> »
      Et le résumé dit « <resume> »

      Exemples:
        | page                       | bouton                                 | ligne                                             | lecture                                                              | resume                            |
        | Les dés                    | Montre-moi un D4, un D6 et un D8       | D4 + D6 + D8 : somme                              | On lance 1 dé à 4 faces et 1 dé à 6 faces et 1 dé à 8 faces.         | 192 cas en tout.                  |
        | Je prends…                 | Montre-moi l'avantage                  | 2D20 : grand                                      | je prends le plus grand dé                                           | Résultats de 1 à 20.              |
        | J'ajoute, j'enlève         | Montre-moi l'écart entre deux D6       | 2D6 : dé1 écart dé2                               | puis je prends l'écart entre ce que j'ai et le dé n°2                | Résultats de 0 à 5.               |
        | Garder les meilleurs       | Montre-moi 4D6 sans le plus petit      | 4D6 : garde 3 grands ; somme                      | je garde les 3 plus grands dés, puis je prends la somme des dés      | 1 296 cas en tout.                |
        | Compter les 6, les doubles | Montre-moi combien de 6 avec 5 D6      | 5D6 : combien(6)                                  | je prends le nombre de 6                                             | 7 776 cas en tout.                |
        | Si… alors… sinon           | Montre-moi le coup critique            | D20 : dé1 ; si j'ai = 20 alors [30]               | si ce que j'ai vaut 20, alors je prends 30                           | Résultats de 1 à 30.              |
        | Relancer                   | Montre-moi 3D6 en relançant les 1      | 3D6 : somme ; relance chaque 1 (1× max)           | Chaque dé qui fait 1 est relancé, 1 fois au plus                     | 46 656 cas en tout (en comptant les relances). |
        | Relancer                   | Montre-moi le 6 à force de relancer    | D6 : somme ; relance tout si résultat < 6 (3× max) | on relance tout, 3 fois au plus : au bout, on garde le dernier lancer | 1 296 cas en tout (en comptant les relances).  |

    Scénario: La règle chargée reste quand je tourne la page
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Je prends… »
      Quand je touche le bouton « Montre-moi l'avantage »
      Et je tourne les pages jusqu'à « Le tableau des cas »
      Alors la ligne de la règle dit « 2D20 : grand »

  @navigateur
  Règle: « Ou » ne compte pas deux fois la case commune

    Scénario: Le dé n°1 = 6 ou le dé n°2 = 6 : 11 cases, pas 12
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Et, ou : deux questions »
      Alors le bouton « Montre-moi : le dé n°1 = 6 ou le dé n°2 = 6 » reste bloqué tant que je n'ai pas verrouillé mon hypothèse
      Quand je touche le bouton « Montre-moi : le dé n°1 = 6 et le dé n°2 = 6 »
      Alors la chance de 1 est « 1/36 ≈ 2,8 % »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « 6 + 6 = 12 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 cases. Le résultat : 11 cases. »
      Et la règle rappelée sous la comparaison dit « la case « 6 et 6 » est dans la ligne ET dans la colonne »
      Quand je touche le bouton « Montre-moi : le dé n°1 = 6 ou le dé n°2 = 6 »
      Alors la ligne de la règle dit « 2D6 : 0 ; si dé1 = 6 ou dé2 = 6 alors [1] »
      Et la chance de 1 est « 11/36 ≈ 30,6 % »

  @navigateur
  Règle: Le tableau des cas et la simulation

    Scénario: Six petites grilles pour trois dés, puis 1 000 lancers
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Le tableau des cas »
      Quand je touche le bouton « Montre-moi les petites grilles de 3D6 »
      Alors le tableau des cas de l'atelier montre 6 petites grilles de 36 cases
      Quand je touche le bouton « Lance 1 000 fois »
      Alors le compteur des lancers indique « 1 000 lancers »

  @navigateur
  Règle: Deux règles face à face : le comparateur et le duel

    Scénario: 3D6 contre 4D6 sans le plus petit
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Deux règles face à face »
      Quand je touche le bouton « Montre-moi 3D6 contre 4D6 sans le plus petit »
      Alors la comparaison des deux règles dit « A : 3D6 : somme »
      Et la comparaison des deux règles dit « B : 4D6 : garde 3 grands ; somme »
      Et la comparaison des deux règles dit « A gagne : 13 633/46 656 ≈ 29,2 % »
      Et la comparaison des deux règles dit « B gagne : 29 029/46 656 ≈ 62,2 % »
      Et la comparaison des deux règles dit « Égalité : 1 997/23 328 ≈ 8,6 % »
      Quand je tourne les pages jusqu'à « Le tableau des cas »
      Alors la comparaison des deux règles est refermée

  @navigateur
  Règle: Dans un défi, je prédis ce que donnera ma règle avant de voir ses chances

    Scénario: Les chances restent cachées jusqu'à la prédiction
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : le 7 avec trois dés »
      Alors les chances exactes, le tableau des cas et la simulation de l'atelier sont voilés
      Et mon hypothèse demande « Avec ta règle, quel résultat sortira le plus souvent ? »

    Scénario: Deviner juste ne suffit pas : deux dés au lieu de trois
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : le 7 avec trois dés »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Le défi : Il faut exactement 3 dés (ta règle en lance 2). »
      Et les chances exactes, le tableau des cas et la simulation de l'atelier ne sont plus voilés

    Scénario: Le plus petit plus le plus grand de trois D6 met le 7 seul en tête
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : le 7 avec trois dés »
      Quand la règle de dés est chargée :
        """
        on lance 3D6
        je prends le plus petit dé
        j'ajoute le plus grand dé
        """
      Et j'écris « 7 » comme hypothèse
      Et je choisis la raison « J'ai cherché où est le milieu de ma règle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🏆 Défi réussi : Bravo ! Avec ta règle, 7 sort le plus souvent : 1/4 = 25 %. »
      Et la bulle du livre dit « 🏆 Bravo ! Avec ta règle, 7 sort le plus souvent »
      Quand je tourne les pages jusqu'à « Défi : mieux que 3D6 »
      Et je tourne les pages jusqu'à « Défi : le 7 avec trois dés »
      Alors je lis « ✔ Défi déjà réussi ! » dans la page de gauche

    Scénario: Trois D6 additionnés : le 10 et le 11 sont ex æquo, et changer la règle redemande une prédiction
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : le 7 avec trois dés »
      Quand la règle de dés est chargée :
        """
        on lance 3D6
        je prends la somme des dés
        """
      Et j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le défi : Pour l'instant, le plus fréquent est 10, 11 (ex æquo). Il faut que 7 soit seul en tête. »
      Quand la règle de dés est chargée :
        """
        on lance 3D6
        je prends le plus petit dé
        j'ajoute le plus grand dé
        """
      Alors mon hypothèse attend une nouvelle réponse
      Et les chances exactes, le tableau des cas et la simulation de l'atelier sont voilés

    Plan du scénario: Une règle montrée par le livre réussit (ou non) un défi
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « <page> »
      Et je touche le bouton « <exemple> »
      Quand je tourne les pages jusqu'à « <defi> »
      Et j'écris « <prediction> » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « <verdict> »

      Exemples:
        | page                 | exemple                             | defi                            | prediction | verdict                                                                              |
        | Garder les meilleurs | Montre-moi 4D6 sans le plus petit   | Défi : mieux que 3D6            | 23         | 🏆 Défi réussi : Gagné ! Au moins 15 : 25/108 ≈ 23,1 %, contre 5/54 ≈ 9,3 % pour 3D6.  |
        | Relancer             | Montre-moi le 6 à force de relancer | Défi : le 6 une fois sur deux   | 52         | 🏆 Défi réussi : Réussi : le 6 sort 671/1 296 ≈ 51,8 % du temps.                      |
        | Relancer             | Montre-moi 3D6 en relançant les 1   | Défi : battre 3D6 en duel       | 57         | 🏆 Défi réussi : Ta règle bat 3D6                                                     |
        | Garder les meilleurs | Montre-moi 4D6 sans le plus petit   | Défi : battre 3D6 en duel       | 62         | Le défi : Au plus 3 dés, et seulement des D6.                                        |
        | Je prends…           | Montre-moi l'avantage               | Défi : mieux que 3D6            | 51         | Le défi : Seulement des D6 pour ce défi.                                             |

    Scénario: Une hypothèse en pourcentage loin du compte
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Je prends… »
      Quand je touche le bouton « Montre-moi l'avantage »
      Et je tourne les pages jusqu'à « Défi : mieux que 3D6 »
      Et j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 %. Le résultat : 51 %. »
      Et la comparaison de mon hypothèse dit « le résultat est plus grand que ce que tu pensais. »

    # CONSTATS probabilites n° C1 : l'écart d'une hypothèse en pourcentage s'écrit « 21 points % d'écart ».
    @bug
    Scénario: Défaut : l'écart s'écrit « 21 points % d'écart »
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Je prends… »
      Quand je touche le bouton « Montre-moi l'avantage »
      Et je tourne les pages jusqu'à « Défi : mieux que 3D6 »
      Et j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Il y a 21 points % d'écart »

    Scénario: Un D12 avec deux D6
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : un D12 avec deux D6 »
      Quand je choisis la carte « Oui, de 1 à 12, tous pareils » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non, pas encore. »
      Et la comparaison de mon hypothèse dit « Le défi : Ta règle donne : 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12. Il faut tous les nombres de 1 à 12, et rien d'autre. »
      Quand la règle de dés « un D12 avec deux D6 » est chargée en blocs dans l'atelier
      Alors mon hypothèse attend une nouvelle réponse
      Quand je choisis la carte « Oui, de 1 à 12, tous pareils » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🏆 Défi réussi : Parfait : chaque nombre de 1 à 12 a exactement 1 chance sur 12. Tu as fabriqué un D12 avec deux D6 ! »

    Scénario: L'indice se déplie
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Défi : le 6 une fois sur deux »
      Alors je ne lis pas « Seules les relances ont le droit d'aider. » dans la page de gauche
      Quand je déplie « Un indice ? » dans la page de gauche
      Alors je lis « Seules les relances ont le droit d'aider. Combien de relances faut-il au plus ? » dans la page de gauche

  @navigateur
  Règle: Les classiques s'ouvrent en blocs

    Plan du scénario: J'ouvre un classique
      Étant donné le livre « Atelier à blocs des dés » ouvert à la page « Ouvrir un classique »
      Quand je touche le bouton « <classique> »
      Alors le bandeau de l'atelier dit « 🧩 Classique ouvert : <classique> »
      Et la ligne de la règle dit « <ligne> »
      Et le résumé dit « <resume> »

      Exemples:
        | classique              | ligne                                                                                         | resume                    |
        | 4D6 sans le plus petit | 4D6 : garde 3 grands ; somme                                                                  | 1 296 cas en tout.        |
        | 2D10 en D100           | 2D10 : dé1 ; si j'ai = 10 alors [0] × 10 + dé2 ; si dé2 = 10 alors [− 10] ; si j'ai = 0 alors [100] | Résultats de 1 à 100. |
        | 10D10                  | 10D10 : somme                                                                                 | 10 000 000 000 cas en tout. |
