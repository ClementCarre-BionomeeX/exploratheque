# language: fr
# Rayon Les robots — planche « ⚙️ Faire bouger » : le livre « Plus vite, moins vite, à l'envers ».
# Code : rayons/robots/livres/vitesse-sens.js (piles, MLI, défi, pont en H, table de vérité, manette),
#        rayons/robots/moteurs/calculs.js (tensionMoyenne, signalMLI, vitesseMoteur, pontH, tableVerite).

Fonctionnalité: Plus vite, moins vite, à l'envers
  Pour régler la vitesse d'un moteur, on l'allume et on l'éteint très vite : il ne sent que la moyenne.
  Pour changer son sens, quatre interrupteurs en forme de H… dont une position est interdite.

  Règle: La tension moyenne, c'est la tension de la batterie fois la part du temps allumé (moteur, sans navigateur)

    Plan du scénario: 6 V allumés <part> % du temps
      Alors une batterie de 6 V allumée <part> % du temps donne <moyenne> V en moyenne

      Exemples:
        | part | moyenne |
        | 0    | 0       |
        | 25   | 1,5     |
        | 50   | 3       |
        | 75   | 4,5     |
        | 100  | 6       |

    Scénario: Dans le modèle, la vitesse suit la tension
      Alors le moteur du modèle tourne à 3 000 tours par minute sous 1,5 V
      Et le moteur du modèle tourne à 12 000 tours par minute sous 6 V

  Règle: Le pont en H : deux diagonales pour tourner, deux côtés interdits (moteur, sans navigateur)

    Plan du scénario: <fermes> fermés
      Alors avec « <fermes> » fermés, le pont en H <effet>

      Exemples:
        | fermes              | effet                             |
        | aucun interrupteur  | laisse le moteur libre            |
        | S1                  | laisse le moteur libre            |
        | S1 et S4            | fait tourner le moteur en avant   |
        | S2 et S3            | fait tourner le moteur en arrière |
        | S1 et S3            | freine le moteur                  |
        | S2 et S4            | freine le moteur                  |
        | S1 et S2            | fait un court-circuit             |
        | S3 et S4            | fait un court-circuit             |
        | S1, S2 et S4        | fait un court-circuit             |
        | S1, S2, S3 et S4    | fait un court-circuit             |

    Scénario: La table de vérité complète
      Alors sur les 16 positions du pont en H, 7 sont des courts-circuits, 2 font tourner le moteur, 2 le freinent et 5 le laissent libre

  @navigateur
  Règle: Quatre piles, quatre fois plus vite

    Contexte:
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Plus de piles, plus vite »

    Scénario: Le curseur des piles attend mon hypothèse
      Alors le curseur « nombre de piles » de l'appli est bloqué
      Et je lis « vitesse (modèle) 3 000 tours/min » dans l'appli

    Scénario: J'avais parié trois fois
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « 4 fois plus de volts, donc 4 fois plus vite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 fois plus vite. »
      Et la comparaison de mon hypothèse dit « 3 000 tours par minute avec 1 pile, 12 000 avec 4. »
      Et je lis « tension 6,0 V vitesse (modèle) 12 000 tours/min » dans l'appli
      Quand je règle le curseur « nombre de piles » de l'appli sur 2
      Alors je lis « tension 3,0 V vitesse (modèle) 6 000 tours/min » dans l'appli

  @navigateur
  Règle: Allumé un quart du temps, un quart de la tension

    Scénario: Un quart de 6 V
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « La tension moyenne »
      Alors je lis « moyenne : 3,0 V » dans l'appli
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « Moins que la moitié, sans savoir combien »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1,5 V. Il y a 1,5 V d'écart »
      Et la comparaison de mon hypothèse dit « 6 × 25 ÷ 100 = 1,5 V. »
      Et la règle rappelée sous la comparaison dit « La règle qui aide ici : « Un quart de 6 V ». »
      Et je lis « moyenne : 1,5 V » dans l'appli
      Quand je touche le bouton « Allumé 75 % »
      Alors je lis « moyenne : 4,5 V » dans l'appli

  @navigateur
  Règle: Très vite, la vitesse du moteur devient lisse

    Plan du scénario: Je parie « <pari> »
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Très, très vite »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Le moteur n'a plus du tout le temps de ralentir : sa vitesse devient lisse. » dans la page de gauche

      Exemples:
        | pari                             | raison                                   | comparaison                       | rappel                                         |
        | presque plate                    | Il n'a plus le temps de ralentir entre deux coups | C'est bien ce qui se passe !      | Ta raison était la bonne règle                 |
        | des dents de scie encore plus grandes | Trop vite, le moteur ne suit plus du tout | Ce qui se passe : presque plate. | mais il suit leur moyenne : il tourne, régulièrement |

  @navigateur
  Règle: Le défi de la tension se vérifie une seule fois

    Contexte:
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Défi : la bonne tension »

    Scénario: La moitié du temps pour 3 V
      Alors je lis « Le moteur doit recevoir en moyenne 3,0 V. » dans l'appli
      Quand je touche le bouton « 🔒 Je vérifie »
      Alors je lis « Ton choix : 50 %, soit 6 V × 50 % = 3,0 V. Pile la tension voulue ! » dans l'appli
      Et je lis « Le calcul : 3,0 V ÷ 6 V = 0,5, donc allumé 50 % du temps. » dans l'appli
      Et je ne peux pas encore toucher « Je vérifie »

    Scénario: Un peu trop : le calcul complet est montré
      Quand je règle le curseur « part du temps allumé » de l'appli sur 60
      Et je touche le bouton « 🔒 Je vérifie »
      Alors je lis « Ton choix : 60 %, soit 3,60 V en moyenne : un peu plus que les 3,0 V voulus. » dans l'appli
      Et je lis « donc allumé 50 % du temps » dans l'appli

    Scénario: Tout près, le défi le dit
      Quand je règle le curseur « part du temps allumé » de l'appli sur 45
      Et je touche le bouton « 🔒 Je vérifie »
      Alors je lis « soit 2,70 V en moyenne : tu étais proche, un peu moins que les 3,0 V voulus. » dans l'appli

    Scénario: Le défi suivant demande une autre tension, et « Montre-moi la réponse » donne le calcul
      Quand je touche le bouton « 🔒 Je vérifie »
      Et je touche le bouton « Défi suivant ▶ »
      Alors je lis « Le moteur doit recevoir en moyenne 1,5 V. » dans l'appli
      Quand je touche le bouton « Montre-moi la réponse »
      Alors je lis « 👀 Le calcul : 1,5 V ÷ 6 V = 0,25, donc allumé 25 % du temps. » dans l'appli
      Et je lis « Un autre défi t'attend : touche « Défi suivant ». » dans la page de gauche

  @navigateur
  Règle: Sur le pont en H dessiné, je ferme les interrupteurs du doigt

    Contexte:
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Le pont en H »

    Scénario: Les interrupteurs attendent mon hypothèse
      Alors les interrupteurs du pont en H ne répondent pas encore
      Et je ne peux pas encore toucher « Tout ouvrir »

    Scénario: Les deux du haut ne mènent nulle part
      Quand je choisis la carte « S1 et S3 » de mon hypothèse
      Et je choisis la raison « Les deux du haut, près du + »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : S1 et S4. »
      Et la règle rappelée sous la comparaison dit « S1 et S3 sont tous les deux reliés au + : le courant n'a pas de chemin vers le −. »
      Et je lis « ↻ Le moteur tourne en avant » dans l'appli
      Et l'interrupteur « S1 » du pont en H est fermé
      Et l'interrupteur « S4 » du pont en H est fermé

    Scénario: Je trouve l'autre sens, le frein et la position interdite
      Quand je choisis la carte « S1 et S4 » de mon hypothèse
      Et je choisis la raison « Je suis le chemin : descendre à gauche, traverser, descendre à droite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je touche le bouton « Tout ouvrir »
      Alors je lis « … Le moteur est libre (rien ne le pousse) » dans l'appli
      Quand je bascule l'interrupteur « S2 » du pont en H
      Et je bascule l'interrupteur « S3 » du pont en H
      Alors je lis « ↺ Le moteur tourne en arrière » dans l'appli
      Et je lis « Tu as trouvé les deux sens : S1 + S4 fait passer le courant dans un sens, S2 + S3 dans l'autre » dans la page de gauche
      Quand je bascule l'interrupteur « S3 » du pont en H
      Et je bascule l'interrupteur « S4 » du pont en H
      Alors je lis « ⏹ Le moteur freine (ses deux fils sont reliés) » dans l'appli
      Quand je bascule l'interrupteur « S1 » du pont en H
      Alors je lis « 🔥 COURT-CIRCUIT ! La pile est reliée à elle-même » dans l'appli

  @navigateur
  Règle: La position interdite se montre sans danger

    Scénario: « Montre-moi » ferme S1 et S2
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « La position interdite »
      Quand je touche le bouton « Montre-moi (sans danger, c'est un dessin) »
      Alors l'interrupteur « S1 » du pont en H est fermé
      Et l'interrupteur « S2 » du pont en H est fermé
      Et je lis « 🔥 COURT-CIRCUIT ! La pile est reliée à elle-même » dans l'appli

  @navigateur
  Règle: La table de vérité se remplit position par position

    Contexte:
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « La table de vérité »

    Scénario: Sept courts-circuits, pas deux
      Alors la table du pont en H montre 1 ligne découverte sur 16
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Deux : S1 avec S2, et S3 avec S4 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 7 courts-circuits. Il y a 5 courts-circuits d'écart »
      Et la comparaison de mon hypothèse dit « moins la ligne « tout fermé » comptée deux fois : 4 + 4 − 1 »
      Et je lis « Quand la table est pleine : 7 courts-circuits, 2 lignes qui font tourner, 2 qui freinent. » dans la page de gauche

    Scénario: Une fois mon hypothèse verrouillée, toute la table est découverte
      Quand j'écris « 7 » comme hypothèse
      Et je choisis la raison « Avec S1 et S2 fermés, les deux autres peuvent être n'importe comment : je compte »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et la table du pont en H montre 16 lignes découvertes sur 16
      Et je lis « COURT-CIRCUIT ! La pile est reliée à elle-même » dans l'appli

  @navigateur
  Règle: La manette réunit le sens et la vitesse

    Scénario: Doucement en avant, puis à fond en arrière
      Étant donné le livre « Plus vite, moins vite, à l'envers » ouvert à la page « Une manette : le pont en H et la MLI »
      Alors je lis « sens arrêt allumé 0 % tension moyenne 0,0 V » dans l'appli
      Quand je touche le bouton « Doucement en avant »
      Alors je lis « sens en avant allumé 30 % tension moyenne 1,8 V » dans l'appli
      Et l'interrupteur « S1 » du pont en H est fermé
      Et l'interrupteur « S4 » du pont en H est fermé
      Quand je règle le curseur « manette » de l'appli sur -100
      Alors je lis « sens en arrière allumé 100 % tension moyenne 6,0 V » dans l'appli
      Et l'interrupteur « S2 » du pont en H est fermé
      Et l'interrupteur « S3 » du pont en H est fermé
