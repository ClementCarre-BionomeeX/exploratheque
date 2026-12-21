# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : l'atelier « Construis tes composants ».
# Code : rayons/robots/puce/composant.js (le banc d'essai, sans écran : analyser, courant, courantCollecteur, DEFIS),
#        rayons/robots/puce/atelier.js (la barre, la prédiction, le banc), rayons/robots/livres/atelier-puce.js.
# Une barre s'écrit case par case, de gauche à droite : N (dopée N), P (dopée P), · (silicium pur).

Fonctionnalité: Construis tes composants
  Une barre de dix cases de cristal à doper N ou P. Selon ses zones, c'est une résistance, une diode, une LED,
  un transistor… L'atelier le dit, puis le banc d'essai le mesure. Dans les pages de défi, on prédit d'abord
  ce qu'on a fabriqué.

  Règle: Les zones de la barre décident de ce qu'on a fabriqué

    Plan du scénario: La barre « <barre> » en <materiau>
      Étant donné une barre « <barre> » en <materiau>
      Alors l'atelier y reconnaît « <sorte> »

      Exemples:
        | barre      | materiau | sorte                                      |
        | ·········· | silicium | presque un isolant (que du silicium pur)   |
        | NNNNNNNNNN | silicium | une résistance                             |
        | ···PPPP··· | silicium | une résistance                             |
        | PPPPPNNNNN | silicium | une diode                                  |
        | NNNNNNNPPP | GaAsP    | une LED                                    |
        | PPPPPNNNNN | InGaN    | une LED                                    |
        | NNNNPNNNNN | silicium | un transistor NPN                          |
        | NNNNPPNNNN | silicium | un transistor NPN                          |
        | PPPPNNPPPP | silicium | un transistor PNP                          |
        | NNNPPPNNNN | silicium | deux diodes dos à dos (base trop épaisse)  |
        | PPP···NNNN | silicium | une diode « PIN » (pas calculée ici)       |
        | NPNPNNNNNN | silicium | quatre couches ou plus (pas calculé ici)   |

  Règle: Une case N freine 20 Ω, une case P le double, une case pure un million d'ohms

    Plan du scénario: Le courant dans la barre « <barre> » sous 2 V
      Étant donné une barre « <barre> » en silicium
      Alors sous 2 V il y passe <courant> mA, et autant dans l'autre sens sous −2 V

      Exemples:
        | barre      | courant |
        | NNNNNNNNNN | 10      |
        | PPPPPPPPPP | 5       |
        | NNNNN·NNNN | 0,002   |

    Scénario: Une diode ne passe que dans un sens
      Étant donné une barre « PPPPPNNNNN » en silicium
      Alors sous 2 V il y passe entre 4 et 5 mA de gauche à droite
      Et sous −2 V il n'y passe presque rien

    Scénario: La LED rouge brille dans le bon sens, au-dessus de son seuil
      Étant donné une barre « PPPPPNNNNN » en GaAsP
      Alors sous 3 V elle brille
      Et sous 1,5 V elle ne brille pas
      Et sous −3 V elle ne brille pas

  Règle: Les défis se valident sur des essais faits pour de vrai

    Scénario: La résistance doit être essayée dans les deux sens
      Étant donné une barre « NNNNNNNNNN » en silicium
      Alors le défi « Une résistance » n'est pas validé après un essai à l'endroit seulement
      Et le défi « Une résistance » est validé après un essai à l'endroit et un à l'envers

    Scénario: La barre la plus conductrice est toute N
      Étant donné une barre « PPPPPPPPPP » en silicium
      Alors le défi « La barre la plus conductrice » n'est pas validé après un essai à l'endroit seulement
      Étant donné une barre « NNNNNNNNNN » en silicium
      Alors le défi « La barre la plus conductrice » est validé après un essai à l'endroit seulement

  @navigateur
  Règle: Je dope la barre case par case, et le banc mesure

    Contexte:
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Ta barre de silicium »

    Scénario: Au départ, du silicium pur
      Alors je lis « Tu as fabriqué : presque un isolant (que du silicium pur). » dans l'appli

    Scénario: Dix cases N : une résistance, 10 mA sous 2 V, et deux défis réussis
      Quand je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 1 à 10 de la barre
      Alors je lis « Tu as fabriqué : une résistance. » dans l'appli
      Et je lis « Bouge la réglette de la pile pour tester. » dans l'appli
      Quand je règle le curseur « Pile (+ à gauche) » de l'appli sur 2
      Alors je lis « 2,0 V (+ à gauche) → courant : 10 mA (de gauche à droite) » dans l'appli
      Et la bulle sous le texte dit « 🏆 Défi réussi : La barre la plus conductrice ! »
      Quand je règle le curseur « Pile (+ à gauche) » de l'appli sur -2
      Alors je lis « 2,0 V (+ à droite) → courant : 10 mA (de droite à gauche) » dans l'appli
      Et la bulle sous le texte dit « 🏆 Défi réussi : Une résistance ! »
      Et je lis « Une résistance : Fabrique une barre qui laisse passer le courant dans les deux sens, puis essaie-la dans les deux sens. ✔️ Réussi ! » dans l'appli

    Scénario: « Tout effacer » remet du silicium pur
      Quand je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 1 à 4 de la barre
      Alors je lis « Tu as fabriqué : une résistance. » dans l'appli
      Quand je touche le bouton « 🧹 Tout effacer »
      Alors je lis « Tu as fabriqué : presque un isolant (que du silicium pur). » dans l'appli

    Scénario: Ma barre est gardée quand je rouvre l'atelier
      Quand je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 1 à 5 de la barre
      Et je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 6 à 10 de la barre
      Alors je lis « Tu as fabriqué : une diode. » dans l'appli
      Quand je rouvre le livre des robots « Construis tes composants » à la page « Ta barre de silicium »
      Alors je lis « Tu as fabriqué : une diode. » dans l'appli

  @navigateur
  Règle: Dans les défis, je prédis ce que j'ai fabriqué avant de voir le verdict et le banc

    Scénario: Tant que je n'ai pas prédit, ni verdict ni banc d'essai
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 3 : une diode »
      Quand je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 1 à 5 de la barre
      Et je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 6 à 10 de la barre
      Alors je lis « 🔬 Avant de tester : qu'as-tu fabriqué ? » dans l'appli
      Et je ne lis pas « Tu as fabriqué » dans l'appli
      Et je ne lis pas « Le banc d'essai » dans l'appli

    Scénario: Ma diode : prédite, puis essayée dans les deux sens
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 3 : une diode »
      Quand je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 1 à 5 de la barre
      Et je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 6 à 10 de la barre
      Et je choisis la carte « Une diode » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et je lis « Tu as fabriqué : une diode. » dans l'appli
      Quand je règle le curseur « Pile (+ à gauche) » de l'appli sur 2
      Alors je lis « 2,0 V (+ à gauche) → courant : 4,4 mA (de gauche à droite) » dans l'appli
      Quand je règle le curseur « Pile (+ à gauche) » de l'appli sur -2
      Alors je lis « 2,0 V (+ à droite) → courant : presque rien » dans l'appli
      Et la bulle sous le texte dit « 🏆 Défi réussi : Une diode ! »

    Scénario: Une base de trois cases : je croyais avoir un transistor
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 5 : un transistor NPN »
      Quand je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 1 à 10 de la barre
      Et je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 4 à 6 de la barre
      Et je choisis la carte « Un transistor NPN » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que voit l'atelier : Deux diodes dos à dos. Une surprise »
      Et je lis « Tu as fabriqué : deux diodes dos à dos (base trop épaisse). » dans l'appli
      Quand je règle le curseur « Robinet de base » de l'appli sur 150
      Alors je lis « base : 150 µA → collecteur : 0 mA ; LED témoin éteinte » dans l'appli

    Scénario: Un vrai transistor NPN : la LED témoin s'allume
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 5 : un transistor NPN »
      Quand je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 1 à 10 de la barre
      Et je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 5 à 5 de la barre
      Et je choisis la carte « Un transistor NPN » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je règle le curseur « Robinet de base » de l'appli sur 50
      Alors je lis « base : 50 µA → collecteur : 5 mA ; LED témoin allumée 💡 » dans l'appli
      Et la bulle sous le texte dit « 🏆 Défi réussi : Un transistor NPN ! »

    Scénario: La LED rouge demande le bon matériau
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 4 : une LED rouge »
      Quand je touche, dans l'appli, le bouton nommé exactement « GaAsP »
      Et je touche le bouton « 🟢 Dope P (bore) »
      Et je dope les cases 1 à 5 de la barre
      Et je touche le bouton « 🟠 Dope N (phosphore) »
      Et je dope les cases 6 à 10 de la barre
      Et je choisis la carte « Une diode » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que voit l'atelier : Une LED. »
      Quand je règle le curseur « Pile (+ à gauche) » de l'appli sur 3
      Alors je lis « 3,0 V (+ à gauche) → courant : 3,9 mA (de gauche à droite) 💡 » dans l'appli
      Et la bulle sous le texte dit « 🏆 Défi réussi : Une LED rouge ! »

  @navigateur
  Règle: Le défi 2 commence par une hypothèse sur les barres N et P

    Scénario: Les trous avancent moins facilement
      Étant donné le livre des robots « Construis tes composants » ouvert à la page « Défi 2 : la barre la plus conductrice »
      Quand à la question « Avant de construire », je choisis la carte « Pareil »
      Et je choisis la raison « Autant de cases dopées, autant de courant »
      Et à la question « Avant de construire », je verrouille
      Alors à la question « Avant de construire », la comparaison dit « Ce qui se passe : 10 cases N. »
      Et à la question « Avant de construire », la comparaison dit « Dans l'atelier, une case N freine 20 Ω, une case P 40 Ω. À toi de le vérifier sur le banc ! »
      Et le rappel de la règle dit « Autant de porteurs, oui… mais pas aussi rapides : les trous avancent moins facilement. »
