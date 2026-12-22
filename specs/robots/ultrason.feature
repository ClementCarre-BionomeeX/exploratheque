# language: fr
# Rayon Les robots — planche « 👁️ Sentir » : le livre « Voir avec des échos ».
# Code : rayons/robots/livres/ultrason.js (allerRetour, distanceEcho, EXERCICES, cerveauArret, pages),
#        rayons/robots/cerveau/robot.js (ultrason : cône, portée, biais, bruit ; SON = 34 300 cm/s).

Fonctionnalité: Voir avec des échos
  Le capteur à ultrasons crie, écoute l'écho, et calcule : distance = vitesse du son × temps ÷ 2.
  Mais le son s'étale, un mur en biais le renvoie ailleurs, et aucune mesure n'est parfaite.

  Règle: La distance, c'est la moitié de l'aller-retour du son (moteur, sans navigateur)

    Plan du scénario: Un mur à <distance> cm
      Alors pour un mur à <distance> cm, l'aller-retour du son dure <temps> ms
      Et un écho revenu en <temps> ms veut dire un obstacle à <distance> cm

      Exemples:
        | distance | temps  |
        | 34       | 1,983  |
        | 85       | 4,956  |
        | 100      | 5,831  |
        | 150      | 8,746  |
        | 200      | 11,662 |

    Scénario: L'ultrason du simulateur mesure depuis le nez du robot
      Étant donné un robot du simulateur à 92 cm d'un mur, bien en face
      Alors son ultrason, sans bruit, mesure 92 cm et l'écho revient en 5,364 ms

    Scénario: Chaque mesure a un petit bruit, la moyenne est plus sûre
      Étant donné un robot du simulateur à 92 cm d'un mur, bien en face
      Alors 400 mesures de suite ne sont pas toutes pareilles, mais leur moyenne est à moins de 0,1 cm de 92 cm

    Scénario: Le temps de freiner
      Alors le robot qui freine « à 20 cm » en lisant 10 fois par seconde s'arrête entre 17 et 20 cm du mur, sans le toucher

  @navigateur
  Règle: Deux fois plus loin, deux fois plus de temps

    Contexte:
      Étant donné le livre « Voir avec des échos » ouvert à la page « Aller… et retour »

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Deux fois plus loin, deux fois plus long : le son va toujours à la même vitesse. » dans la page de gauche

      Exemples:
        | pari                     | raison                                       | comparaison                                  | rappel                                              |
        | deux fois plus de temps  | Le son va toujours à la même vitesse : deux fois plus de chemin, deux fois plus de temps | C'est bien ce qui se passe !                 | Ta raison était la bonne règle                      |
        | le même temps            | Le son s'affaiblit en route, il ralentit     | Ce qui se passe : deux fois plus de temps.   | mais il ne ralentit pas : il va toujours à la même vitesse |
        | quatre fois plus de temps | Le son va toujours à la même vitesse : deux fois plus de chemin, deux fois plus de temps | Ce qui se passe : deux fois plus de temps.   | Ta raison était la bonne règle                      |

    Scénario: Le cri envoyé sur un mur à 200 cm revient en 11,66 ms
      Quand je choisis la carte « deux fois plus de temps » de mon hypothèse
      Et je choisis la raison « Le son va toujours à la même vitesse : deux fois plus de chemin, deux fois plus de temps »
      Et je verrouille mon hypothèse
      Alors je lis « capteur 200 cm » dans l'appli
      Quand je touche le bouton « 📣 Envoyer un cri »
      Alors je lis « aller-retour (en vrai) 11,66 ms » dans l'appli

  @navigateur
  Règle: Trois calculs d'écho, et le piège du « ÷ 2 »

    Scénario: Un juste, un faux, puis le bilan
      Étant donné le livre « Voir avec des échos » ouvert à la page « Le calcul du capteur »
      Quand j'écris « 34 » comme hypothèse
      Et je choisis la raison « 34 300 × le temps, puis ÷ 2 »
      Et je verrouille mon hypothèse
      Alors à la question « L'écho revient en 1,983 millisecondes », la comparaison dit « Le résultat : 34 cm. Pile la bonne valeur ! »
      Et à la question « L'écho revient en 1,983 millisecondes », la comparaison dit « 34 300 × 0,00198 s ≈ 68 cm d'aller-retour, ÷ 2 = 34 cm. »
      Quand je touche le bouton « Suivant ▶ » de l'appli
      Et j'écris « 170 » comme hypothèse
      Et je choisis la raison « 34 300 × le temps »
      Et je verrouille mon hypothèse
      Alors à la question « L'écho revient en 4,956 millisecondes », la comparaison dit « Le résultat : 85 cm. Il y a 85 cm d'écart »
      Quand je touche le bouton « Suivant ▶ » de l'appli
      Et j'écris « 150 » comme hypothèse
      Et je choisis la raison « 34 300 × le temps, puis ÷ 2 »
      Et je verrouille mon hypothèse
      Et je touche le bouton « Suivant ▶ » de l'appli
      Alors je lis « 2 calculs justes sur 3. Le piège le plus fréquent : oublier de diviser par 2 » dans l'appli

  @navigateur
  Règle: Un mur trop en biais ne renvoie plus d'écho

    Scénario: À 75°, plus rien ne revient
      Étant donné le livre « Voir avec des échos » ouvert à la page « Le mur en biais »
      Alors je lis « Tourner le mur 0° » dans l'appli
      Quand j'écris « 60 » comme hypothèse
      Et je choisis la raison « Dès qu'il est un peu de travers, le son repart ailleurs »
      Et je verrouille mon hypothèse
      Alors à la question « On tourne le mur petit à petit », la comparaison dit « Le résultat : 75 °. Il y a 15 ° d'écart »
      Et la règle rappelée sous la comparaison dit « tant que le son revient en partie vers le capteur, il entend un écho »
      Et je lis « Tourner le mur 75° » dans l'appli
      Et je lis « 🦇 ultrason pas d'écho » dans l'appli
      Et je lis « « Pas d'écho » ne veut pas dire « pas de mur » ! » dans la page de gauche

  @navigateur
  Règle: Dix mesures du même mur ne donnent pas dix fois le même nombre

    Scénario: Une mesure, puis dix d'un coup
      Étant donné le livre « Voir avec des échos » ouvert à la page « Jamais deux fois pareil »
      Quand je touche le bouton « 📏 Mesurer »
      Alors je lis « Moyenne de 1 mesure : » dans l'appli
      Et je lis « (vraie distance : 62 cm) » dans l'appli
      Quand je touche le bouton « Dix d'un coup »
      Alors je lis « Moyenne de 10 mesures : » dans l'appli

  @navigateur
  Règle: « Stop à 20 cm » : le robot s'arrête un peu après

    Scénario: Entre deux lectures, il roule encore
      Étant donné le livre « Voir avec des échos » ouvert à la page « Freiner avant le mur »
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « Pile à 20 cm : c'est ce que dit le cerveau »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 19 cm. Tu étais proche : seulement 1 cm d'écart. »
      Et la comparaison de mon hypothèse dit « Entre deux lectures (un dixième de seconde), il roule encore de 3 cm. »
      Et la règle rappelée sous la comparaison dit « il ne le voit qu'à sa lecture suivante »
      # le robot du labo fait ce que le livre a calculé d'avance : même arrêt, à chaque fois
      Et la bulle du livre dit « Arrêté à 19,0 cm du mur (le nez du robot). »
