# language: fr
# Rayon Les robots — planche « 🤖 Le cerveau du robot » : le livre-atelier « L'atelier du robot ».
# Code : rayons/robots/livres/atelier-robot.js (missions, prédiction 🔮, verdict), rayons/robots/cerveau/missions.js
#        (MISSIONS : monde, exemple, juger), cerveau/interprete.js (exécution des blocs), cerveau/robot.js (simulateur).
# L'assemblage des blocs au doigt (Blockly) est spécifié avec le livre « Programmer avec des blocs » (autre lot) :
# ici le programme est chargé par le bouton « Montre-moi » de la page.

Fonctionnalité: L'atelier du robot
  Six missions à programmer avec des blocs, puis un monde libre. Avant chaque lancement, l'enfant
  prédit ce que fera son programme ; le robot roule, et l'atelier rend son verdict.

  Règle: Un bloc moteur ne fait rouler que pendant un bloc « attendre » (moteur, sans navigateur)

    Scénario: Avancer vite pendant 5 secondes, c'est 150 cm
      Étant donné le programme « avancer vite, attendre 5 secondes »
      Quand l'interprète de l'atelier l'exécute jusqu'au bout
      Alors le robot a avancé de 150 cm

    Scénario: Sans « attendre », le programme finit tout de suite
      Étant donné le programme « avancer vite » sans bloc « attendre »
      Quand l'interprète de l'atelier l'exécute jusqu'au bout
      Alors le robot a avancé de 0 cm

    Scénario: Tourner sur place une seconde fait un quart de tour
      Étant donné le programme « tourner à gauche sur place, attendre 1 seconde »
      Quand l'interprète de l'atelier l'exécute jusqu'au bout
      Alors le robot a fait un quart de tour vers la gauche

    Scénario: Sans le bloc de départ, rien ne s'exécute
      Étant donné un bloc « avancer » posé sans le bloc « Quand je lance le programme »
      Quand l'interprète de l'atelier l'exécute jusqu'au bout
      Alors rien ne s'exécute : il manque le départ

  Règle: Chaque mission a un programme d'exemple qui réussit, et un programme vide échoue (moteur, sans navigateur)

    Scénario: Six missions
      Alors l'atelier propose 6 missions

    Plan du scénario: La mission « <mission> »
      Alors le programme d'exemple de la mission « <mission> » réussit : « <reussite> »
      Et un programme vide ne réussit pas la mission « <mission> » : « <echec> »

      Exemples:
        | mission               | reussite                                   | echec                                               |
        | Jusqu'au drapeau      | Arrêté pile dans le cercle !               | Arrêté à 150 cm du drapeau.                         |
        | Faire un carré        | Revenu à la maison après un grand tour !   | Le robot n'est pas parti assez loin pour un carré.  |
        | Freiner avant le mur  | Arrêté à 10 cm du mur.                     | Arrêté à 172 cm du mur : il faut entre 5 et 15 cm.  |
        | Contourner la boîte   | Drapeau atteint malgré la boîte !          | Le drapeau n'est pas atteint.                       |
        | Suivre la ligne       | Un tour complet en 26 s !                  | Seulement 0 % du tour.                              |
        | Aller vers la lumière | Arrivé à la lumière !                      | Pas encore près de la lampe.                        |

  @navigateur
  Règle: Combien de secondes jusqu'au drapeau ?

    Contexte:
      Étant donné le livre « L'atelier du robot » ouvert à la page « Ton robot, tes blocs »

    Scénario: 150 cm à 30 cm par seconde
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « 150 cm, à 30 cm par seconde : je divise »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 5 s. Il y a 2 s d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « 150 ÷ 30 = 5 secondes. Mets cette durée dans le bloc « ⏳ attendre ». »

    Scénario: « Montre-moi » pose le programme d'exemple, je prédis, le robot roule, l'atelier juge
      Quand je touche le bouton « Montre-moi »
      Alors je lis « attendre 5 secondes » dans l'appli
      Quand je touche le bouton « ▶ Lancer »
      Alors l'atelier me demande « 🔮 Avant de lancer : où ton robot va-t-il s'arrêter ? »
      Quand je prédis « dans le cercle » avant le lancement
      Alors le verdict de l'atelier dit « 🎉 Mission réussie ! Arrêté pile dans le cercle ! »
      Et je lis « 🎉 Bravo ! » dans la page de gauche

  @navigateur
  Règle: Les missions suivantes s'ouvrent avec leur consigne

    Plan du scénario: La page « <page> »
      Étant donné le livre « L'atelier du robot » ouvert à la page « <page> »
      Alors je lis « <consigne> » dans l'appli

      Exemples:
        | page                    | consigne                                                                   |
        | ⬛ Faire un carré        | Fais un tour en carré et reviens à la maison 🏠.                           |
        | 🧱 Freiner avant le mur  | Arrête le robot entre 5 et 15 cm du mur, sans le toucher.                  |
        | 📦 Contourner la boîte   | Le robot ne la voit pas : il ne peut que la toucher.                       |
        | 〰️ Suivre la ligne      | Fais un tour complet de la piste sans quitter le ruban noir.               |
        | 💡 Aller vers la lumière | Amène le robot près de la lampe (dans le cercle)                           |
        | Mon monde à moi         | Ton monde à toi : construis, programme, essaie !                           |
