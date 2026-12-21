# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le livre « Lire un schéma ».
# Code : rayons/robots/livres/lire-schema.js (vue double, jeu des symboles, énigmes, construire),
#        rayons/robots/circuits/symboles.js, bac.js, plans.js.
# Sur le plan de travail, un point se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.

@navigateur
Fonctionnalité: Lire un schéma
  Le même circuit se dessine « pour de vrai » ou en schéma. On apprend les symboles, on suit la boucle
  avec le doigt pour dire si la lampe s'allume, et on reconstruit un circuit d'après son schéma.

  Règle: Un bouton passe du dessin au schéma

    Scénario: Je regarde le même circuit en schéma, puis de nouveau en dessin
      Étant donné le livre des robots « Lire un schéma » ouvert à la page « Dessin ou schéma ? »
      Alors le plan de travail est montré en dessin
      Quand je touche le bouton « 📐 Voir le schéma »
      Alors le plan de travail est montré en schéma
      Et je lis « Le schéma est moins joli… mais bien plus rapide à dessiner » dans la page de gauche
      Quand je touche le bouton « 🖍️ Voir le dessin »
      Alors le plan de travail est montré en dessin

  Règle: Le jeu des symboles : une seule réponse, puis ce qui reconnaît le symbole

    Contexte:
      Étant donné le livre des robots « Lire un schéma » ouvert à la page « Les symboles »

    Scénario: Je reconnais le symbole dessiné
      Quand je touche, au jeu des symboles, le nom du symbole dessiné
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et je lis « Bonnes réponses : 1 (8 pour la médaille) » dans l'appli

    Scénario: Je me trompe de nom
      Quand je touche, au jeu des symboles, un autre nom que celui du symbole dessiné
      Alors la comparaison du jeu des symboles donne le vrai nom après « C'est : »
      Et je lis « Bonnes réponses : 0 (8 pour la médaille) » dans l'appli

    Scénario: Huit symboles reconnus donnent la médaille
      Quand je reconnais huit symboles de suite au jeu des symboles
      Alors je lis « Bonnes réponses : 8 🏅 » dans l'appli
      Et je lis « 🏅 Tu lis les symboles ! » dans la page de gauche

  Règle: Les énigmes : le labo calcule chaque schéma après ma réponse

    Plan du scénario: Schéma <schema> : je parie « <pari> »
      Étant donné le livre des robots « Lire un schéma » ouvert à la page « Suivre la boucle avec le doigt »
      Quand je parie « <pari> » pour le schéma « <schema> »
      Alors la comparaison du schéma « <schema> » dit « <verdict> »
      Et la comparaison du schéma « <schema> » dit « <explication> »
      Et le schéma « <schema> » de l'appli est marqué <marque>
      Et je lis « Quand tu touches une réponse, le labo calcule vraiment le circuit et montre le courant. » dans la page de gauche

      Exemples:
        | schema | pari               | verdict                                     | explication                                                    | marque             |
        | A      | Elle s'allume      | C'est bien ce qui se passe !                | La boucle est complète.                                        | comme prévu        |
        | B      | Elle s'allume      | Le labo calcule : Elle reste éteinte.       | L'interrupteur est ouvert : la boucle est coupée.              | comme une surprise |
        | C      | Elle s'allume      | Le labo calcule : Elle reste éteinte.       | Un fil fait un raccourci autour de la lampe : court-circuit !  | comme une surprise |
        | D      | Elle reste éteinte | C'est bien ce qui se passe !                | La LED est à l'envers : le triangle pointe contre le courant.  | comme prévu        |
        | E      | Elle reste éteinte | Le labo calcule : Elle s'allume.            | Chaque lampe a son chemin jusqu'à la pile.                     | comme une surprise |
        | F      | Elle reste éteinte | C'est bien ce qui se passe !                | Il manque un fil à droite : la boucle n'est pas fermée.        | comme prévu        |

  Règle: Une boucle complète ne suffit pas : il faut assez de courant

    Scénario: Le petit robot « qui aime la lumière » ne bouge pas
      Étant donné le livre des robots « Lire un schéma » ouvert à la page « Le schéma d'un robot »
      Alors l'appli reste bloquée tant que mon hypothèse n'est pas verrouillée
      Quand je choisis la carte « Oui, il tourne » de mon hypothèse
      Et je choisis la raison « La boucle est complète, donc ça marche »
      Et je verrouille mon hypothèse
      Alors je lis « 8,9 mA » sur le multimètre
      Et je lis « dans : moteur » sur le multimètre
      Et la comparaison de mon hypothèse dit « L'ampèremètre et le moteur disent : Non, il reste immobile. »
      Et le rappel de la règle dit « La boucle complète est nécessaire… mais pas suffisante : il faut aussi assez de courant. »
      Et je lis « Raté pour ce robot » dans la page de gauche

  Règle: Du schéma au circuit : les mêmes pièces, la LED qui brille, l'interrupteur fermé

    Contexte:
      Étant donné le livre des robots « Lire un schéma » ouvert à la page « Du schéma au circuit »

    Scénario: Je construis la boucle pile, résistance, LED, interrupteur
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « ▭ résistance »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche le bouton « 🔴 LED »
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Et je touche le bouton « 🔘 interrupteur »
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors la LED du plan de travail est éteinte
      Et je ne lis pas encore « Tu sais passer d'un schéma à un circuit » dans la page de gauche
      Quand je touche le bouton « ✋ Toucher »
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors la LED du plan de travail brille
      Et la bulle sous le texte dit « 🎉 C'est le circuit du schéma : la LED brille, protégée par sa résistance, et l'interrupteur la commande ! »
      Et je lis « 🎉 Tu sais passer d'un schéma à un circuit. » dans la page de gauche

    Scénario: Sans la résistance, la LED grille et le livre le dit
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « 🔴 LED »
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Et je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors la LED du plan de travail a grillé
      Et la bulle sous le texte dit « 💥 La LED a grillé : il manque peut-être la résistance ? »
