# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : le livre « La jonction PN : la diode ».
# Code : rayons/robots/livres/jonction-pn.js (le banc : jonction, réglette de pile, courbe),
#        rayons/robots/puce/jonction.js, puce/composant.js (loi de la diode, seuils des matériaux).

Fonctionnalité: La jonction PN : la diode
  Du silicium P contre du silicium N : une zone vide se forme. La pile dans le bon sens l'écrase et le courant
  passe (après un seuil) ; à l'envers, presque rien ne passe. Selon le matériau, la jonction fait de la lumière.

  Règle: Une jonction laisse passer 1 milliampère à son seuil, et presque rien à l'envers

    Plan du scénario: Jonction en <materiau>
      Étant donné une jonction en « <materiau> » sans résistance en série
      Alors à <seuil> V dans le bon sens il passe 1 mA
      Et à 4,5 V à l'envers il passe moins d'un millionième d'ampère

      Exemples:
        | materiau | seuil |
        | silicium | 0,65  |
        | rouge    | 1,8   |
        | bleu     | 3     |

  @navigateur
  Règle: Sans pile, une zone vide se forme entre P et N

    Scénario: Je regarde la zone vide se former
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « P contre N »
      Alors je lis « pile débranchée » dans l'appli
      Quand je touche le bouton « Montre-moi la zone vide se former »
      Alors je lis « Les + et les − de la zone vide forment une petite barrière » dans la page de gauche

  @navigateur
  Règle: Dans le bon sens, il faut dépasser le seuil

    Contexte:
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « La pile dans le bon sens »

    Scénario: La réglette de la pile attend mon hypothèse
      Alors le curseur « Pile » de l'appli est bloqué
      Quand je touche le bouton « Montre-moi »
      Alors la bulle sous le texte dit « 🔬 D'abord ton hypothèse : verrouille-la, puis je te montre. »

    Scénario: 0,3 V ne suffit pas ; je monte la réglette et le courant passe
      Quand je choisis la carte « Oui » de mon hypothèse
      Et je choisis la raison « La pile est dans le bon sens, donc ça passe »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Non, presque pas. »
      Et la comparaison de mon hypothèse dit « Monte maintenant la réglette doucement : à partir de quand le courant passe-t-il ? »
      Et le rappel de la règle dit « Le bon sens est nécessaire… mais pas suffisant »
      Quand je règle le curseur « Pile » de l'appli sur 0,3
      Alors je lis « Courant : presque rien (moins d'un millième de milliampère). » dans l'appli
      Et je ne lis pas encore « la zone vide rétrécit » dans la page de gauche
      Quand je règle le curseur « Pile » de l'appli sur 2
      Alors je lis « pile : 2,0 V (+ du côté P : sens passant) » dans l'appli
      Et je lis « Courant : 13 mA. » dans l'appli
      Et je lis « la zone vide rétrécit » dans la page de gauche

  @navigateur
  Règle: À l'envers, presque rien ne passe

    Scénario: Je pensais que le courant passait dans les deux sens
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « Et à l'envers ? »
      Quand je choisis la carte « Le courant passe pareil » de mon hypothèse
      Et je choisis la raison « Le courant passe dans les deux sens, comme dans un fil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Presque rien ne passe. »
      Et le rappel de la règle dit « une jonction n'est pas un fil : elle a une zone vide au milieu, et le sens de la pile compte »
      Et je lis « pile : 4,5 V (+ du côté N : à l'envers) » dans l'appli
      Et je lis « Courant : presque rien (moins d'un millième de milliampère). » dans l'appli
      Et je lis « la zone vide s'élargit » dans la page de gauche

  @navigateur
  Règle: La courbe montre le seuil, et chaque matériau a le sien

    Scénario: Le genou de la courbe du silicium
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « La courbe et le seuil »
      Alors je lis « Avec 0,5 V, il passe 0 milliampères. » dans l'appli
      Quand je touche le bouton « Montre-moi le genou »
      Alors je lis « Avec 0,7 V, il passe 0,62 milliampères. » dans l'appli

    Scénario: À 3 V, la jonction rouge brille mais pas encore la bleue
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « La LED : des électrons qui tombent »
      Quand je touche le bouton « GaAsP : arséniure-phosphure de gallium »
      Et je règle le curseur « Pile » de l'appli sur 3
      Alors je lis « Courant : 11 mA. 💡 La jonction brille : lumière rouge ! » dans l'appli
      Quand je touche le bouton « InGaN : nitrure de gallium-indium »
      Alors je ne lis pas « La jonction brille » dans l'appli
      Quand je règle le curseur « Pile » de l'appli sur 4
      Alors je lis « 💡 La jonction brille : lumière bleue ! » dans l'appli
      Quand je touche le bouton « Si : silicium »
      Alors je ne lis pas « La jonction brille » dans l'appli

  @navigateur
  Règle: La lumière fait un petit courant dans la jonction

    # Défaut du site (voir CONSTATS.md, n° 2) : le dessin annonce le courant fait par la lumière,
    # mais la phrase sous le dessin continue de dire « presque rien ».
    @bug
    Scénario: Le dessin dit 0,02 mA, la phrase en dessous dit « presque rien »
      Étant donné le livre des robots « La jonction PN : la diode » ouvert à la page « La lumière fait du courant »
      Quand je touche le bouton « ☀️ Allumer la lumière »
      Alors je lis « courant : 0,02 mA (dans l'autre sens) » dans l'appli
      Et je lis « Courant : presque rien (moins d'un millième de milliampère). » dans l'appli
