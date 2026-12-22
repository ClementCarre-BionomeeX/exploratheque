# language: fr
# Rayon Les robots — planche « 👁️ Sentir » : le livre « Les sens des robots ».
# Code : rayons/robots/livres/capteurs.js (pages, CALCULS, questionnaire « Quel capteur ? »),
#        rayons/robots/cerveau/robot.js (simulateur : pare-chocs, yeux de lumière, ligne, ultrason, encodeurs),
#        cerveau/labo.js (terrain, ▶ Lancer, conduite), cerveau/dessin.js (question, questionnaire).

Fonctionnalité: Les sens des robots
  Sans capteur, un robot pousse le mur sans le savoir. Pare-chocs, yeux de lumière, infrarouge,
  ultrason, crans des roues : chaque capteur donne un nombre au cerveau.

  Règle: Le robot du simulateur : deux roues, un pare-chocs, des crans (moteur, sans navigateur)

    Scénario: Deux roues à la même vitesse, il va tout droit
      Étant donné un robot du simulateur dont la roue gauche va à 20 cm/s et la droite à 20 cm/s
      Alors après 2 secondes il a avancé de 40 cm tout droit

    Scénario: Les crans comptent le chemin
      Alors après avoir roulé 40 cm tout droit, chaque roue a compté 42 crans
      Et le livre des sens calcule 106 crans pour un mètre et 37,7 cm pour 40 crans

    Scénario: Contre un mur, le robot s'arrête et le pare-chocs le dit
      Étant donné un robot du simulateur à 92 cm d'un mur, bien en face
      Alors s'il roule à fond, il s'arrête contre le mur et son pare-chocs est touché

    Scénario: La lampe et le ruban vus par les capteurs
      Alors avec une lampe sur sa gauche, l'œil gauche du robot reçoit plus de lumière que le droit

    Plan du scénario: Le ruban noir, robot <position>
      Étant donné un ruban noir tout droit et un robot <position>
      Alors son capteur de ligne gauche voit <gauche> et le droit voit <droite>

      Exemples:
        | position                       | gauche | droite |
        | à cheval dessus                | blanc  | blanc  |
        | décalé de 2 cm vers la droite  | noir   | blanc  |

  @navigateur
  Règle: Un robot sans capteur pousse le mur

    Contexte:
      Étant donné le livre « Les sens des robots » ouvert à la page « Un robot sans aucun sens »

    Scénario: Le robot ne part pas avant mon hypothèse
      Alors je lis « ⏱️ temps 0,0 s » dans l'appli
      Et aucune comparaison n'est encore montrée

    Scénario: Je pensais qu'il s'arrêterait
      Quand je choisis la carte « Il s'arrête juste avant » de mon hypothèse
      Et je choisis la raison « Il voit bien qu'il y a un mur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Il pousse le mur sans s'arrêter. »
      Et la règle rappelée sous la comparaison dit « ce robot n'a aucun capteur : rien ne lui dit qu'il y a un mur »
      Et la jauge « temps » de l'appli dépasse 1,0 s

  @navigateur
  Règle: Touché à gauche, on tourne à droite

    Scénario: Le pari du pare-chocs
      Étant donné le livre « Les sens des robots » ouvert à la page « Le pare-chocs »
      Quand à la question « Le pare-chocs est touché à gauche », je choisis la carte « vers la gauche »
      Et je choisis la raison « On tourne vers ce qu'on a touché, pour aller voir »
      Et à la question « Le pare-chocs est touché à gauche », je verrouille
      Alors à la question « Le pare-chocs est touché à gauche », la comparaison dit « Ce qui se passe : vers la droite. »
      Et à la question « Le pare-chocs est touché à gauche », la comparaison dit « L'obstacle est à gauche : on tourne à droite, du côté libre. »
      Et la règle rappelée sous la comparaison dit « en tournant vers la gauche, il retournerait droit dans l'obstacle »

  @navigateur
  Règle: L'œil du côté de la lampe voit plus

    Scénario: La lampe posée à gauche
      Étant donné le livre « Les sens des robots » ouvert à la page « Sentir la lumière »
      Quand je choisis la carte « les deux pareil » de mon hypothèse
      Et je choisis la raison « La lampe éclaire toute la pièce pareil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : l'œil gauche. »
      Et la règle rappelée sous la comparaison dit « la lumière baisse avec la distance, et quand la lampe n'est pas en face de l'œil »
      Et la bulle du livre dit « Lampe à gauche : œil gauche 38, œil droit 0. L'œil du côté de la lampe voit plus. »

  @navigateur
  Règle: Compter les crans pour savoir le chemin

    Contexte:
      Étant donné le livre « Les sens des robots » ouvert à la page « Sentir ses propres roues »

    Scénario: 106 crans pour un mètre
      Quand j'écris « 100 » comme hypothèse
      Et je choisis la raison « Je compte les tours de roue dans 100 cm, puis × les crans d'un tour »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 106 crans. »
      Et la comparaison de mon hypothèse dit « 100 cm ÷ 18,8 cm ≈ 5,3 tours, × 20 crans ≈ 106 crans. »
      Et je lis « conduis le robot et arrête les moteurs (⏹️) quand les crans y sont » dans la page de gauche

    Scénario: Mes deux hypothèses verrouillées, je conduis le robot et les crans montent
      Quand j'écris « 106 » comme hypothèse
      Et je choisis la raison « Je compte les tours de roue dans 100 cm, puis × les crans d'un tour »
      Et je verrouille mon hypothèse
      Et à la question « Après 40 crans », je choisis la carte « 38 cm »
      Et je choisis la raison « 40 crans, c'est 2 tours de roue »
      Et à la question « Après 40 crans », je verrouille
      Et je touche le bouton « ⬆️ » de l'appli
      Alors la jauge « crans roue gauche » de l'appli dépasse 10
      Et la jauge « chemin parcouru (vrai) » de l'appli dépasse 9,0 cm

    Scénario: 40 crans, c'est deux tours de roue
      Quand à la question « Après 40 crans », je choisis la carte « 20 cm »
      Et je choisis la raison « Un cran, c'est à peu près un centimètre »
      Et à la question « Après 40 crans », je verrouille
      Alors à la question « Après 40 crans », la comparaison dit « Ce qui se passe : 38 cm. »
      Et à la question « Après 40 crans », la comparaison dit « 40 crans = 2 tours ; 2 × 18,8 ≈ 37,7 cm. »

  @navigateur
  Règle: Le jeu « Quel capteur ? » : toucher une carte verrouille la réponse

    Scénario: L'escalier, puis les deux mètres
      Étant donné le livre « Les sens des robots » ouvert à la page « Quel capteur ? »
      Quand à la question « Le robot aspirateur arrive en haut d'un escalier. », je choisis la carte « 🛡️ pare-chocs »
      Alors à la question « Le robot aspirateur arrive en haut d'un escalier. », la comparaison dit « Le capteur qui aide le mieux : ⚫ infrarouge dessous. »
      Et à la question « Le robot aspirateur arrive en haut d'un escalier. », la comparaison dit « ne voient plus le sol revenir : il y a du vide ! »
      Quand je touche le bouton « Suivant ▶ » de l'appli
      Et à la question « Le robot doit savoir s'il a fait 2 mètres. », je choisis la carte « ⚙️ crans des roues »
      Alors à la question « Le robot doit savoir s'il a fait 2 mètres. », la comparaison dit « C'est bien ce qui se passe ! Il compte les crans de ses roues »
