# language: fr
# Rayon Les robots — planche « ⚙️ Faire bouger » : le livre « Les muscles des robots ».
# Code : rayons/robots/livres/actionneurs.js (servo en boucle fermée, signal du servo, pas à pas, vérin, haut-parleur, quiz),
#        rayons/robots/moteurs/calculs.js (angleServo, impulsionPour, anglePas, pasPour).

Fonctionnalité: Les muscles des robots
  Servomoteur, moteur pas à pas, vérin, haut-parleur, électroaimant : chaque muscle a son travail.
  Le servo sait où il est ; le pas à pas compte ses pas.

  Règle: La largeur de l'impulsion dit l'angle au servo (moteur, sans navigateur)

    Plan du scénario: Une impulsion de <impulsion> ms
      Alors une impulsion de <impulsion> ms met le bras du servo à <angle>°

      Exemples:
        | impulsion | angle |
        | 1,0       | 0     |
        | 1,5       | 45    |
        | 2,0       | 90    |
        | 0,5       | 0     |
        | 2,5       | 90    |

    Scénario: Dans l'autre sens, de l'angle à l'impulsion
      Alors pour viser 45°, il faut une impulsion de 1,5 ms
      Et pour viser 90°, il faut une impulsion de 2,0 ms

  Règle: Le pas à pas compte : 200 pas par tour, 1,8° par pas (moteur, sans navigateur)

    Scénario: Un quart de tour
      Alors un pas du moteur pas à pas vaut 1,8°
      Et tourner de 90° demande 50 pas
      Et tourner de 360° demande 200 pas

  @navigateur
  Règle: Le servo revient tout seul à son angle

    Contexte:
      Étant donné le livre « Les muscles des robots » ouvert à la page « Le servomoteur sait où il est »

    Scénario: Le doigt attend mon hypothèse
      Alors je ne peux pas encore toucher « Pousser le bras avec le doigt »

    Scénario: Je croyais qu'il resterait là où on l'a poussé
      Quand je choisis la carte « reste là où on l'a poussé » de mon hypothèse
      Et je choisis la raison « Un moteur ne sait pas où il est »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : revient tout seul à son angle. »
      Et la règle rappelée sous la comparaison dit « mais le servo a un capteur d'angle : lui, il sait »
      Et je lis « Il revient tout seul ! Le capteur a vu l'écart, le moteur a corrigé. » dans la page de gauche

    Scénario: Poussé, le bras revient à 60° et le moteur s'arrête
      Quand je choisis la carte « revient tout seul à son angle » de mon hypothèse
      Et je choisis la raison « Le capteur voit l'écart, et le moteur corrige »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je touche le bouton « 👉 Pousser le bras avec le doigt »
      Alors je lis « on veut 60° le capteur mesure 60° donc le moteur ⏹ s'arrête » dans l'appli

  @navigateur
  Règle: Le défi de l'impulsion

    Contexte:
      Étant donné le livre « Les muscles des robots » ouvert à la page « Le langage du servo »

    Scénario: 1,5 ms pour 45°
      Alors le curseur « largeur de l'impulsion » de l'appli est bloqué
      Quand j'écris « 1.5 » comme hypothèse
      Et je choisis la raison « Je place l'angle entre 0° et 90°, comme sur une règle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Avec 1,5 ms, le bras va à 45° »
      Quand je touche le bouton « 2,0 ms »
      Alors je lis « impulsion 2,0 ms toutes les 20 ms angle demandé 90° » dans l'appli

    # CONSTATS robots n° C4 : la comparaison écrit « 1,5 m » au lieu de « 1,5 ms » (l'unité perd son « s »).
    @bug
    Scénario: Avec 2 ms, la comparaison perd le « s » de « ms »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Je place l'angle entre 0° et 90°, comme sur une règle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2,0 ms. Le résultat : 1,5 m. Il y a 0,5 m d'écart »
      Et la comparaison de mon hypothèse dit « Avec 2,0 ms, le bras va à 90° (on voulait 45°). »

  @navigateur
  Règle: Le pas à pas avance cran par cran

    Contexte:
      Étant donné le livre « Les muscles des robots » ouvert à la page « Le moteur pas à pas compte ses pas »

    Scénario: Les boutons de pas attendent mon hypothèse
      Alors je ne peux pas encore toucher « +10 pas »

    Scénario: 50 pas pour un quart de tour, puis je compte moi-même
      Quand j'écris « 50 » comme hypothèse
      Et je choisis la raison « Je divise l'angle par 1,8° »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 50 pas. Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « 50 pas × 1,8° = 90,0° (on voulait 90°). »
      Et je lis « pas faits 50 un pas 1,8° angle 90,0° » dans l'appli
      Quand je touche le bouton « Zéro »
      Et je touche le bouton « +10 pas »
      Et je touche 2 fois le bouton « +1 pas »
      Et je touche le bouton « −1 pas »
      Alors je lis « pas faits 11 un pas 1,8° angle 19,8° » dans l'appli

    Scénario: Trop peu de pas : la comparaison dit où on arrive
      Quand j'écris « 9 » comme hypothèse
      Et je choisis la raison « Je divise l'angle par 1,8° »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 50 pas. Il y a 41 pas d'écart »
      Et la comparaison de mon hypothèse dit « 9 pas × 1,8° = 16,2° (on voulait 90°). »

  @navigateur
  Règle: Air ou huile : deux vérins

    Scénario: L'huile, plus lente mais bien plus forte
      Étant donné le livre « Les muscles des robots » ouvert à la page « Les vérins poussent tout droit »
      Alors je lis « Pneumatique (air comprimé) : rapide et léger » dans l'appli
      Quand je touche le bouton « Huile »
      Alors je lis « Hydraulique (huile) : plus lent, mais énormément de force. Les pelleteuses en sont pleines. » dans l'appli

  @navigateur
  Règle: Le jeu « Quel muscle pour quel travail ? »

    Contexte:
      Étant donné le livre « Les muscles des robots » ouvert à la page « Quel muscle pour quel travail ? »

    Scénario: Six travaux, six muscles
      Quand je réponds à toutes les situations du jeu comme dans ce tableau :
        | travail                                                       | muscle            | explication                                   |
        | Le bras d'un robot doit se mettre à 45° et y rester.          | servo             | Le servo vise un angle et le garde            |
        | L'imprimante 3D doit avancer sa buse d'une distance exacte.   | pas à pas         | Le pas à pas compte ses crans                 |
        | Les roues d'un robot qui roule vite.                          | moteur + réducteur | Le moteur tourne sans fin et vite            |
        | Le bras d'une pelleteuse soulève de la terre très lourde.     | vérin hydraulique | Le vérin à huile pousse tout droit            |
        | Le robot doit dire « bonjour ».                               | haut-parleur      | Un son, c'est de l'air qui vibre              |
        | Une grue doit attraper des boîtes de conserve en fer          | électroaimant     | Allumé, il attrape le fer ; éteint, il lâche. |
      Alors je lis « Fini ! 6 bonnes réponses sur 6. » dans l'appli

    Scénario: Une erreur est corrigée avec la bonne réponse, et on ne peut pas se reprendre
      Quand je me trompe à la première situation du jeu, que ce tableau corrige :
        | travail                                                       | muscle            | explication                                   |
        | Le bras d'un robot doit se mettre à 45° et y rester.          | servo             | Le servo vise un angle et le garde            |
        | L'imprimante 3D doit avancer sa buse d'une distance exacte.   | pas à pas         | Le pas à pas compte ses crans                 |
        | Les roues d'un robot qui roule vite.                          | moteur + réducteur | Le moteur tourne sans fin et vite            |
        | Le bras d'une pelleteuse soulève de la terre très lourde.     | vérin hydraulique | Le vérin à huile pousse tout droit            |
        | Le robot doit dire « bonjour ».                               | haut-parleur      | Un son, c'est de l'air qui vibre              |
        | Une grue doit attraper des boîtes de conserve en fer          | électroaimant     | Allumé, il attrape le fer ; éteint, il lâche. |
      Alors le jeu me corrige en commençant par « Ton choix : »
      Et les réponses du jeu ne répondent plus pour cette situation
