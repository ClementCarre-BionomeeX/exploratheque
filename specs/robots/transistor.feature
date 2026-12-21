# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : le livre « Le transistor, un robinet à électrons ».
# Code : rayons/robots/livres/transistor.js, rayons/robots/puce/transistor.js (NPN animé, MOSFET),
#        puce/composant.js (courantCollecteur : 100 fois le courant de base, plafonné par la pile et la LED).

Fonctionnalité: Le transistor, un robinet à électrons
  Un petit courant dans la base ouvre le passage à un courant cent fois plus gros… jusqu'au plafond que
  permettent la pile et la LED. Si la base est trop épaisse, rien ne passe.

  Règle: Le courant du collecteur vaut 100 fois celui de la base, jusqu'au plafond (moteur, sans navigateur)

    Plan du scénario: <base> µA dans la base du transistor du livre
      Étant donné le transistor NPN du livre (N, une base P d'une case, N)
      Alors avec <base> µA dans la base il passe <collecteur> mA dans le collecteur

      Exemples:
        | base | collecteur |
        | 0    | 0          |
        | 10   | 1          |
        | 50   | 5          |
        | 100  | 10         |
        | 150  | 11,36      |

    Scénario: Avec une base de trois cases, rien ne passe
      Étant donné une barre « nnnpppnnnn » en silicium
      Alors avec 150 µA dans la base il passe 0 mA dans le collecteur

  @navigateur
  Règle: Robinet fermé, la LED reste éteinte

    Scénario: Deux jonctions dos à dos bloquent tout
      Étant donné le livre « Le transistor, un robinet à électrons » ouvert à la page « Robinet fermé »
      Quand je choisis la carte « Oui » de mon hypothèse
      Et je choisis la raison « La pile de 4,5 V pousse assez fort »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non. »
      Et la règle rappelée sous la comparaison dit « l'autre est à l'envers, et elle bloque tout »
      Et je lis « Courant de base : 0 µA → courant du collecteur : 0 mA. La LED est éteinte. » dans l'appli
      Et je lis « La LED reste éteinte. » dans la page de gauche

  @navigateur
  Règle: Le robinet de base amplifie cent fois

    Contexte:
      Étant donné le livre « Le transistor, un robinet à électrons » ouvert à la page « Ouvre le robinet »

    Scénario: Le robinet attend mon hypothèse
      Alors le curseur « Robinet de base » de l'appli est bloqué
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « 🔬 D'abord ton hypothèse : verrouille-la, puis je te montre. »

    Scénario: 50 µA dans la base, 5 mA dans la LED
      Quand j'écris « 5 » comme hypothèse
      Et je choisis la raison « 100 × 50 µA, puis en mA »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 5 mA. Pile la bonne valeur ! »
      Et je lis « Seulement 1 électron sur 100 environ sort par la base » dans la page de gauche
      Quand je règle le curseur « Robinet de base » de l'appli sur 50
      Alors je lis « Courant de base : 50 µA → courant du collecteur : 5 mA (100 fois plus). 💡 La LED est allumée. » dans l'appli
      Quand je règle le curseur « Robinet de base » de l'appli sur 0
      Alors je lis « La LED est éteinte. » dans l'appli

    # CONSTATS robots n° C3 : la raison proposée parle de « 0,05 mA », mais le champ avance par pas de 0,5 mA : « 0,05 » est arrondi à 0.
    @bug
    Scénario: Je ne peux pas écrire 0,05 mA : le champ l'arrondit à 0
      Quand j'écris « 0,05 » comme hypothèse
      Et je choisis la raison « Ce qui entre par la base ressort par la LED : 0,05 mA »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 mA. Le résultat : 5 mA. Il y a 5 mA d'écart »
      Et la règle rappelée sous la comparaison dit « c'est la pile qui fournit le gros courant, 100 fois plus »

  @navigateur
  Règle: Grand ouvert, c'est la pile et la LED qui limitent

    Scénario: 150 µA ne donnent pas 15 mA
      Étant donné le livre « Le transistor, un robinet à électrons » ouvert à la page « Amplifier »
      Quand j'écris « 15 » comme hypothèse
      Et je choisis la raison « Toujours 100 fois plus : 15 mA »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 11,4 mA. Il y a 3,64 mA d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « le circuit ne peut pas en donner autant : la ligne devient plate »
      Et je lis « Puis la ligne devient plate, à 11 mA » dans la page de gauche
      Quand je règle le curseur « Robinet de base » de l'appli sur 150
      Alors je lis « courant du collecteur : 11 mA (le maximum : le robinet est grand ouvert, c'est la pile et la LED qui limitent). » dans l'appli

    Scénario: Une base trop épaisse : la LED reste éteinte, robinet grand ouvert
      Étant donné le livre « Le transistor, un robinet à électrons » ouvert à la page « Si la base est trop épaisse »
      Quand je choisis la carte « Elle s'allume » de mon hypothèse
      Et je choisis la raison « Le robinet est ouvert, donc ça passe »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Elle reste éteinte. »
      Et la règle rappelée sous la comparaison dit « elle est trop épaisse : ils s'y perdent avant d'atteindre le collecteur »
      Quand je règle le curseur « Robinet de base » de l'appli sur 150
      Alors je lis « Courant de base : 150 µA → courant du collecteur : 0 mA. La LED est éteinte. » dans l'appli

  @navigateur
  Règle: Le MOSFET s'ouvre avec une tension sur sa grille

    Scénario: J'appuie sur « Tension sur la grille », puis je relâche
      Étant donné le livre « Le transistor, un robinet à électrons » ouvert à la page « Le MOSFET : une grille »
      Alors je lis « grille : rien » dans l'appli
      Quand je touche le bouton « ⚡ Tension sur la grille »
      Alors je lis « grille : + (tension) » dans l'appli
      Quand je touche le bouton « ⚡ Tension sur la grille »
      Alors je lis « grille : rien » dans l'appli
