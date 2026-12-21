# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : le livre « Le dopage : N et P ».
# Code : rayons/robots/livres/dopage.js, rayons/robots/puce/cristal.js (doper un atome en le touchant),
#        puce/dessins.js (hypothesePage, pari, apresHypothese).
# Dans le cristal, un atome se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.

@navigateur
Fonctionnalité: Le dopage : N et P
  On remplace quelques atomes de silicium par du phosphore (un électron en trop : silicium N) ou du bore
  (un électron en moins : un trou, silicium P). Les compteurs du cristal comptent électrons libres et trous.

  Règle: Chaque phosphore donne un électron libre, chaque bore un trou

    Scénario: Quatre phosphores, quatre électrons libres (et pas vingt)
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Le phosphore : un électron en trop »
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « Chaque phosphore apporte ses 5 électrons »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 électrons libres. Il y a 16 électrons libres d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le rappel de la règle dit « 4 des 5 restent pris dans les liaisons avec les voisins : seul le 5ᵉ est libre. »
      Et les compteurs du cristal affichent 4 électrons libres, 0 trou et un courant de 0
      Et je lis « Chaque phosphore ajouté = un électron libre de plus. Compte-les ! » dans la page de gauche

    Scénario: Je dope moi-même : un cinquième phosphore, puis je remets du silicium
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Le phosphore : un électron en trop »
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors les compteurs du cristal affichent 4 électrons libres, 0 trou et un courant de 0
      Quand je touche l'atome (4, 3) du cristal
      Alors les compteurs du cristal affichent 5 électrons libres, 0 trou et un courant de 0
      Quand je touche le bouton « ⚪ Remettre du silicium »
      Et je touche l'atome (4, 3) du cristal
      Alors les compteurs du cristal affichent 4 électrons libres, 0 trou et un courant de 0

    Scénario: Quatre bores, quatre trous
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Le bore : un trou »
      Quand je choisis la carte « 4 électrons libres » de mon hypothèse
      Et je choisis la raison « Comme le phosphore : un électron libre chacun »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 4 trous. »
      Et le rappel de la règle dit « Le phosphore a un électron de trop ; le bore, un de moins. »
      Et les compteurs du cristal affichent 0 électron libre, 4 trous et un courant de 0

  Règle: Avec la pile, les trous vont vers le −

    Contexte:
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Branchons la pile »

    Scénario: La pile reste éteinte tant que je n'ai pas parié
      Alors je ne peux pas encore toucher « 🔋 La pile »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle sous le texte dit « 🔬 D'abord ton hypothèse : verrouille-la, puis je te montre. »

    Scénario: Je pensais que les trous suivaient les électrons
      Quand je choisis la carte « le + » de mon hypothèse
      Et je choisis la raison « Les trous suivent les électrons »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : le −. »
      Et le rappel de la règle dit « à chaque saut, la place vide recule d'une place : vers le − »
      Et je peux maintenant toucher « 🔋 La pile »
      Et je lis « Les trous vont vers le −, dans l'autre sens que les électrons. » dans la page de gauche

    Scénario: Du bore, la pile : un courant passe dans le silicium P
      Quand je choisis la carte « le − » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « 🟢 Bore (B) »
      Et je touche l'atome (2, 2) du cristal
      Et je touche l'atome (6, 2) du cristal
      Et je touche l'atome (3, 4) du cristal
      Et je touche l'atome (7, 4) du cristal
      Alors les compteurs du cristal affichent 0 électron libre, 4 trous et un courant de 0
      Quand je touche le bouton « 🔋 La pile »
      Alors les compteurs du cristal finissent par compter du courant

  Règle: Même un dopage léger fait énormément d'intrus

    Scénario: 1 intrus pour 100 millions d'atomes, dans un centimètre cube
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Combien d'intrus ? »
      Quand j'écris « 1000 » comme hypothèse
      Et je choisis la raison « 1 sur 100 millions, c'est presque rien »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 000 intrus. Le résultat : 500 mille milliards d'intrus. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 12 de plus »
      Et la comparaison de mon hypothèse dit « 5 suivi de 22 zéros, divisé par 100 millions (8 zéros) : 5 suivi de 14 zéros »
      Et le rappel de la règle dit « Presque rien… d'un nombre gigantesque : il en reste énormément. »
      Et je lis « ça fait 500 000 milliards d'intrus par centimètre cube ! » dans la page de gauche

    Scénario: Les électrons libres avancent plus facilement que les trous
      Étant donné le livre des robots « Le dopage : N et P » ouvert à la page « Électrons rapides, trous lents »
      Quand je choisis la carte « Pareil » de mon hypothèse
      Et je choisis la raison « Ce sont toujours des électrons qui bougent : pareil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Les électrons libres. »
      Et la comparaison de mon hypothèse dit « Les électrons avancent environ 2,2 fois plus facilement : regarde les barres. »
      Quand je touche la barre « trous » du graphique des mobilités
      Alors je lis « La barre des trous s'arrête à 450 : les trous avancent moins facilement. » dans l'appli
