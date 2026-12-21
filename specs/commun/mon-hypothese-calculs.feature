# language: fr
# Les calculs du composant « 🔬 Mon hypothèse » (moteur, sans navigateur).
# Code : commun/hypothese.js (ecartNombre : comparer sans juger ; accorder et avecUnite : l'unité accordée au
#        nombre ; joliNombre : un nombre lisible par un enfant).

Fonctionnalité: Comparer une hypothèse au résultat, sans juger
  Le livre dit l'écart entre mon nombre et le résultat avec des mots d'enfant.
  « Proche » ou « une surprise » : jamais « faux ».

  Règle: En ordres de grandeur, on compte « combien de fois » plus grand ou plus petit (sans navigateur)

    Plan du scénario: <pari> contre <résultat>
      Quand on compare l'hypothèse <pari> au résultat <résultat>, en ordres de grandeur, avec « chemins » pour unité
      Alors la comparaison calculée dit « <phrase> »
      Et cette hypothèse compte comme « <verdict> »

      Exemples:
        | pari | résultat | verdict      | phrase |
        | 20   | 18       | proche       | Ton hypothèse : 20 chemins. Le résultat : 18 chemins. Tu étais très proche. |
        | 30   | 18       | proche       | Ton hypothèse : 30 chemins. Le résultat : 18 chemins. Tu étais proche : moins de 2 fois d'écart. |
        | 90   | 18       | une surprise | Ton hypothèse : 90 chemins. Le résultat : 18 chemins. Le résultat est 5 fois plus petit que ce que tu pensais. |
        | 2    | 18       | une surprise | Ton hypothèse : 2 chemins. Le résultat : 18 chemins. Le résultat est 9 fois plus grand que ce que tu pensais. |

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : 18 contre 18, exactement juste, est commenté « Presque pile ! »
      Quand on compare l'hypothèse 18 au résultat 18, en ordres de grandeur, avec « chemins » pour unité
      Alors la comparaison calculée dit « Ton hypothèse : 18 chemins. Le résultat : 18 chemins. Presque pile ! »
      Et cette hypothèse compte comme « proche »

    Scénario: Un livre peut être plus exigeant : avec un écart toléré de 1,5 fois, 30 contre 18 devient une surprise
      Quand on compare l'hypothèse 30 au résultat 18, en ordres de grandeur, avec « chemins » pour unité, en tolérant un écart de 1,5
      Alors la comparaison calculée dit « Ton hypothèse : 30 chemins. Le résultat : 18 chemins. Le résultat est 1,7 fois plus petit que ce que tu pensais. »
      Et cette hypothèse compte comme « une surprise »

    Scénario: Très loin du résultat, c'est le nombre de zéros qui compte
      Quand on compare l'hypothèse 100 au résultat 1000000, en ordres de grandeur, avec « atomes » pour unité
      Alors la comparaison calculée dit « Ton hypothèse : 100 atomes. Le résultat : 1 million d'atomes. Le résultat est 10 000 fois plus grand que ce que tu pensais. Avec des nombres aussi différents, c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 4 de plus. »
      Et cette hypothèse compte comme « une surprise »

  Règle: En différences, on compte l'écart (sans navigateur)

    Scénario: 40 cm contre 50 cm
      Quand on compare l'hypothèse 40 au résultat 50, en différences, avec « cm » pour unité
      Alors la comparaison calculée dit « Ton hypothèse : 40 cm. Le résultat : 50 cm. Il y a 10 cm d'écart : le résultat est plus grand que ce que tu pensais. »
      Et cette hypothèse compte comme « une surprise »

    Scénario: Pile la bonne valeur
      Quand on compare l'hypothèse 50 au résultat 50, en différences, avec « cm » pour unité
      Alors la comparaison calculée dit « Ton hypothèse : 50 cm. Le résultat : 50 cm. Pile la bonne valeur ! »
      Et cette hypothèse compte comme « proche »

  Règle: L'unité s'accorde avec le nombre (sans navigateur)

    Scénario: Singulier, pluriel, mots qui ne changent pas
      Alors 1 avec l'unité « lignes » s'écrit « 1 ligne »
      Et 2 avec l'unité « lignes » s'écrit « 2 lignes »
      Et 1 avec l'unité « fois » s'écrit « 1 fois »
      Et « 1 million » suivi de l'unité « atomes » s'écrit « 1 million d'atomes »
      Et « 2 000 » suivi de l'unité « atomes » s'écrit « 2 000 atomes »
      Et « mille » suivi de l'unité « atomes » s'écrit « mille atomes »

    Scénario: Les grands nombres s'écrivent avec des mots
      Alors le nombre 1000 s'écrit pour un enfant « 1 000 »
      Et le nombre 2500000 s'écrit pour un enfant « 2,5 millions »
      Et le nombre 1000000000 s'écrit pour un enfant « 1 milliard »
