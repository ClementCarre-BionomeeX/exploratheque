# language: fr
# Rayon Les robots — planche « 👁️ Sentir » : le livre « Les capteurs cachés de ta tablette ».
# Code : rayons/robots/livres/capteurs-tablette.js (accéléromètre simulé par deux curseurs, niveau, bille, lancer, balancier).
# Sur un ordinateur sans capteurs, le livre passe en « 🧪 Simulation » : c'est ce mode que décrivent les scénarios.

Fonctionnalité: Les capteurs cachés de ta tablette
  L'accéléromètre donne trois nombres qui disent où est le bas. Sans vrais capteurs, deux curseurs
  penchent une tablette dessinée.

  Règle: Une balle lancée : le calcul du livre (moteur, sans navigateur)

    Scénario: La vitesse au lâcher et la durée du vol
      Alors la balle lancée quitte la main à 3 m/s et vole 0,61 s

  @navigateur
  Règle: À plat, la pesanteur traverse l'écran

    Contexte:
      Étant donné le livre « Les capteurs cachés de ta tablette » ouvert à la page « Ta tablette sait où est le bas »

    Scénario: Sans capteurs, le livre l'annonce et propose une simulation
      Alors je lis « 🧪 Simulation : cet appareil ne donne pas (encore) ses capteurs. Penche la tablette dessinée avec les curseurs. » dans l'appli
      Et je lis « z (à travers l'écran) 9,81 » dans l'appli
      Et je lis « longueur des trois ensemble 9,81 m/s² » dans l'appli

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Le nombre z (à travers l'écran) vaut environ 9,81, les deux autres presque 0. » dans la page de gauche

      Exemples:
        | pari                     | raison                             | comparaison                                 | rappel                                               |
        | z (à travers l'écran)    | À plat, le bas est sous l'écran : à travers lui | C'est bien ce qui se passe !                | Ta raison était la bonne règle                       |
        | y (bas-haut de l'écran)  | Le bas, c'est le bas de l'écran    | Ce qui se passe : z (à travers l'écran).    | Mais posée à plat, le bas (la table) est sous l'écran |

    Scénario: Penchée, la pesanteur se partage mais sa longueur reste 9,81
      Quand je règle le curseur « pencher (gauche / droite) » de l'appli sur 30
      Alors je lis « x (gauche-droite) 4,90 » dans l'appli
      Et je lis « longueur des trois ensemble 9,81 m/s² » dans l'appli

  @navigateur
  Règle: En vol, l'accéléromètre mesure zéro

    Scénario: La pesanteur est toujours là, mais plus rien ne retient le capteur
      Étant donné le livre « Les capteurs cachés de ta tablette » ouvert à la page « Quand ça vole, il mesure 0 »
      Quand je choisis la carte « 9,81, comme au repos » de mon hypothèse
      Et je choisis la raison « La pesanteur est toujours là »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : zéro. »
      Et la règle rappelée sous la comparaison dit « le capteur ne la sent que quand quelque chose le retient (la main, la table) »
      Et je lis « Pendant qu'elle vole, en montant comme en descendant, il mesure… zéro » dans la page de gauche

  @navigateur
  Règle: Le robot sur deux roues tient debout si la correction est assez forte

    Contexte:
      Étant donné le livre « Les capteurs cachés de ta tablette » ouvert à la page « Un robot qui tient debout »

    Scénario: Avec une correction faible, il se couche
      Quand je choisis la carte « Oui, il tient » de mon hypothèse
      Et je choisis la raison « Un peu de correction suffit, puisqu'il penche à peine »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non, il se couche. »
      Et la règle rappelée sous la comparaison dit « la pesanteur le fait pencher de plus en plus vite »
      Et je lis « 🛋️ Le robot s'est couché par terre : la correction est trop faible (ou éteinte). » dans l'appli

    Scénario: Avec une correction forte, il se redresse
      Quand je choisis la carte « Non, il se couche » de mon hypothèse
      Et je choisis la raison « Il faut corriger plus fort que la pesanteur ne le fait tomber »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je touche le bouton « forte » de l'appli
      Et je touche le bouton « ▶ Pousser un peu »
      Alors je lis « ✔️ Il tient debout ! L'accéléromètre et le gyroscope sentent qu'il penche, et les roues roulent sous lui pour le redresser. » dans l'appli
