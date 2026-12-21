# language: fr
# Rayon Les robots — planche « 🛠️ À fabriquer pour de vrai » : le livre « Allumer une LED ».
# Code : rayons/robots/livres/fabriquer-led.js (banc d'essai, défi de la résistance, fiche de montage),
#        rayons/robots/moteurs/calculs.js (courantLED, resistanceLED, resistanceBoite, E12), moteurs/dessins.js (fiche à cocher).

Fonctionnalité: Allumer une LED
  Une LED a un seuil, un sens, et besoin d'une résistance qui limite le courant. Le banc d'essai
  permet de tout essayer sans rien griller, avant le vrai montage avec un adulte.

  Règle: Le modèle « à seuil » : rien sous le seuil, puis (piles − seuil) ÷ résistance

    Plan du scénario: <piles> V de piles, LED de <seuil> V, <ohms> Ω
      Alors avec <piles> V de piles, une LED qui prend <seuil> V et une résistance de <ohms> Ω, il passe <courant> mA

      Exemples:
        | piles | seuil | ohms | courant |
        | 3,0   | 2,0   | 220  | 4,5     |
        | 3,0   | 2,0   | 100  | 10      |
        | 1,5   | 2,0   | 220  | 0       |
        | 3,0   | 3,0   | 220  | 0       |
        | 4,5   | 2,0   | 47   | 53,2    |

    Scénario: La plus petite résistance de la boîte qui protège la LED
      Alors pour au plus 10 mA avec 3,0 V de piles et une LED qui prend 2,0 V, la boîte donne la résistance de 100 Ω
      Et pour au plus 10 mA avec 4,5 V de piles et une LED qui prend 3,0 V, la boîte donne la résistance de 150 Ω

  @navigateur
  Règle: Avec une seule pile, la LED rouge reste éteinte

    Contexte:
      Étant donné le livre des robots « Allumer une LED » ouvert à la page « Une petite lampe très économe »

    Scénario: Le banc d'essai attend mon hypothèse
      Alors je ne peux pas encore toucher « 1 pile »
      Et je lis « 💡 La LED brille avec 4,5 mA. Parfait. » dans l'appli

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la comparaison de mon hypothèse dit « en dessous du seuil, rien ne passe. Avec deux piles (3 V), on dépasse le seuil. »
      Et le rappel de la règle dit « <rappel> »
      Et je lis « La pile ne pousse pas assez : il faut plus que le seuil de la LED (2,0 V ici). » dans l'appli

      Exemples:
        | pari            | raison                                   | comparaison                           | rappel                                                  |
        | ne s'allume pas | 1,5 V, c'est moins que son seuil         | C'est bien ce qui se passe !          | Ta raison était la bonne règle                          |
        | s'allume        | Une petite LED n'a besoin que d'un tout petit peu | Ce qui se passe : ne s'allume pas. | mais d'une tension minimum : son seuil              |
        | grille          | 1,5 V, c'est moins que son seuil         | Ce qui se passe : ne s'allume pas.    | Ta raison était la bonne règle                          |

  @navigateur
  Règle: Sur le banc d'essai, je change les piles, la LED, la résistance et le sens

    Contexte:
      Étant donné le livre des robots « Allumer une LED » ouvert à la page « Une LED a un sens »

    Scénario: À l'envers, rien ne passe et rien ne casse
      Quand je touche le bouton « Retourner la LED »
      Alors je lis « courant 0 mA » dans l'appli
      Et je lis « La LED est à l'envers : elle ne laisse rien passer. Rien ne s'allume, mais rien ne casse » dans l'appli

    Scénario: Trois piles et une trop petite résistance : elle grillerait
      Quand je touche le bouton « 3 piles »
      Et je touche, dans l'appli, le bouton nommé exactement « 47 Ω »
      Alors je lis « courant 53,2 mA » dans l'appli
      Et je lis « 🔥 53 mA, c'est trop pour une petite LED (souvent au plus 20 mA). » dans l'appli

    Scénario: La LED bleue a un seuil plus haut : deux piles ne suffisent pas
      Quand je touche le bouton « bleue »
      Alors je lis « La pile ne pousse pas assez : il faut plus que le seuil de la LED (3,0 V ici). » dans l'appli

    Scénario: Le banc garde mes réglages quand je vais voir la fiche et que je reviens
      Quand je tourne les pages du livre des robots jusqu'à « Et après ? »
      Et je touche le bouton « 3 piles »
      Et je touche, dans l'appli, le bouton nommé exactement « 470 Ω »
      Et je tourne les pages du livre des robots jusqu'à « La fiche de montage »
      Et je tourne les pages du livre des robots jusqu'à « Et après ? »
      Alors je lis « piles 4,5 V LED rouge (2,0 V) résistance 470 Ω courant 5,3 mA » dans l'appli

    # Constat C5 (CONSTATS.md) : traverser la page du défi remet le banc sur les piles du défi (2 piles)
    Scénario: En tournant les pages à travers le défi, mes 3 piles redeviennent 2 piles
      Quand je touche le bouton « 3 piles »
      Et je touche, dans l'appli, le bouton nommé exactement « 470 Ω »
      Et je tourne les pages du livre des robots jusqu'à « Et après ? »
      Alors je lis « piles 3,0 V LED rouge (2,0 V) résistance 470 Ω courant 2,1 mA » dans l'appli

  @navigateur
  Règle: Le défi de la résistance : calculer, choisir, vérifier une fois

    Contexte:
      Étant donné le livre des robots « Allumer une LED » ouvert à la page « Calculer la résistance »

    Scénario: Le courant reste caché avant de vérifier
      Alors je lis « courant ? mA » dans l'appli
      Et je lis « quelle est la plus petite résistance de la boîte qui donne au plus 10 mA ? » dans l'appli

    Scénario: 100 Ω, exactement la bonne
      Quand je touche, dans l'appli, le bouton nommé exactement « 100 Ω »
      Et je touche le bouton « Je vérifie ma résistance »
      Alors je lis « Ton choix : 100 Ω, 10 mA. C'est exactement la bonne ! » dans l'appli
      Et je lis « Le calcul : (3,0 − 2,0) ÷ 0,01 = 100 Ω : la boîte l'a, 100 Ω. » dans l'appli
      Et je peux maintenant toucher « Défi suivant »

    Scénario: 47 Ω laisse passer trop de courant
      Quand je touche, dans l'appli, le bouton nommé exactement « 47 Ω »
      Et je touche le bouton « Je vérifie ma résistance »
      Alors je lis « Ton choix : 47 Ω laisse passer 21,3 mA, plus que les 10 mA voulus (et même trop pour la LED). » dans l'appli
      Et je ne peux pas encore toucher « Je vérifie ma résistance »

  @navigateur
  Règle: La fiche de montage se coche et se garde

    Scénario: Mes coches sont encore là quand je rouvre le livre
      Étant donné le livre des robots « Allumer une LED » ouvert à la page « La fiche de montage »
      Alors la fiche de montage compte 8 étapes
      Et les étapes cochées de la fiche de montage sont « aucune »
      Quand je coche l'étape 1 de la fiche de montage
      Et je coche l'étape 2 de la fiche de montage
      Et je coche l'étape 4 de la fiche de montage
      Et je coche l'étape 4 de la fiche de montage
      Alors les étapes cochées de la fiche de montage sont « 1, 2 »
      Quand je rouvre le livre des robots « Allumer une LED » à la page « La fiche de montage »
      Alors les étapes cochées de la fiche de montage sont « 1, 2 »
