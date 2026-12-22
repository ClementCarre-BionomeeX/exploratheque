# language: fr
# Rayon Les robots — planche « ⚙️ Faire bouger » : le livre « L'aimant qu'on allume ».
# Code : rayons/robots/livres/electroaimant.js (grue, boussole, bobine, courbe, sonnette),
#        rayons/robots/moteurs/calculs.js (trombones : tours × piles, clou, saturation), moteurs/dessins.js (avantDeVoir).

Fonctionnalité: L'aimant qu'on allume
  Un fil parcouru par du courant devient un aimant. Enroulé autour d'un clou, il soulève des trombones :
  plus de tours, plus de piles, plus de trombones… jusqu'à un plafond.

  Règle: Le modèle des trombones : tours × piles, dix fois moins sans clou, jamais plus de 12 (moteur, sans navigateur)

    Plan du scénario: <tours> tours, <piles> pile(s), <clou> le clou
      Alors une bobine de <tours> tours avec <piles> piles <clou> le clou soulève <trombones> trombones

      Exemples:
        | tours | piles | clou | trombones |
        | 20    | 1     | avec | 1         |
        | 100   | 1     | avec | 5         |
        | 100   | 1     | sans | 0         |
        | 60    | 2     | avec | 6         |
        | 200   | 2     | avec | 12        |
        | 200   | 4     | avec | 12        |
        | 200   | 4     | sans | 4         |
        | 100   | 0     | avec | 0         |

  @navigateur
  Règle: La grue de la casse ne soulève que le fer

    Contexte:
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « Un aimant qu'on peut éteindre »

    Scénario: L'aimant attend mon hypothèse
      Alors je ne peux pas encore toucher « Allumer l'aimant »
      Et aucune comparaison n'est encore montrée

    Scénario: Je croyais que tout monterait
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Un aimant si gros soulève tout »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 objets. Il y a 2 objets d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « le cube en bois et le bouchon restent par terre »
      Et la règle rappelée sous la comparaison dit « Un aimant n'attire pas le bois ni le plastique, même un aimant géant. »
      Et je lis « Seuls les objets en fer montent » dans la page de gauche

    Scénario: Éteint, tout retombe
      Quand j'écris « 4 » comme hypothèse
      Et je choisis la raison « Seuls les objets en fer montent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Quand je touche le bouton « ⭘ Éteindre l'aimant »
      Alors je lis « Éteint, tout retombe d'un coup. » dans la page de gauche
      Et je peux maintenant toucher « Allumer l'aimant »

  @navigateur
  Règle: Retourner la pile retourne l'aiguille de la boussole

    Contexte:
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « Une boussole qui devient folle »

    Scénario: Je peux fermer l'interrupteur, mais pas encore retourner la pile
      Alors je ne peux pas encore toucher « Retourner la pile »
      Quand je touche le bouton « ⚡ Fermer l'interrupteur »
      Alors je peux maintenant toucher « Ouvrir l'interrupteur »

    Scénario: La pile pousse aussi fort, mais dans l'autre sens
      Quand je choisis la carte « tourne du même côté » de mon hypothèse
      Et je choisis la raison « Une pile pousse pareil dans les deux sens »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : part de l'autre côté. »
      Et la règle rappelée sous la comparaison dit « mais dans l'autre sens : c'est le sens qui compte pour l'aiguille »
      Et je lis « L'aiguille part de l'autre côté. » dans la page de gauche
      Et je peux maintenant toucher « Retourner la pile »

  @navigateur
  Règle: Plus de tours, plus de trombones

    Contexte:
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « Enrouler le fil »

    Scénario: La bobine attend mon hypothèse avec 20 tours et 1 trombone
      Alors le curseur « Tours de fil » de l'appli est bloqué
      Et je ne peux pas encore toucher « Enlever le clou »
      Et je lis « 1 trombone : plus de tours ou plus de piles, et ça monte. » dans l'appli

    Scénario: Cinq fois plus de tours, cinq fois plus de trombones
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Une seule pile, donc toujours pareil »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 5 trombones. Il y a 4 trombones d'écart »
      Et la règle rappelée sous la comparaison dit « chaque tour ajoute son petit aimant : les tours comptent aussi »
      Quand je règle le curseur « Piles » de l'appli sur 2
      Alors je lis « trombones soulevés 10 » dans l'appli

  @navigateur
  Règle: Le clou de fer rend la bobine bien plus forte

    Scénario: Sans le clou, plus rien ne colle
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « Le clou de fer, un amplificateur »
      Quand je choisis la carte « Pareil » de mon hypothèse
      Et je choisis la raison « C'est le fil qui fait l'aimant, pas le clou »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Moins. »
      Et la comparaison de mon hypothèse dit « Sans le clou : 0 trombone seulement, au lieu de 5. »
      Et la règle rappelée sous la comparaison dit « mais le fer le rend bien plus fort »
      Et je lis « Rien ne colle : l'aimant est trop faible (ou éteint). » dans l'appli
      Quand je touche le bouton « 🔩 Remettre le clou »
      Alors je lis « trombones soulevés 5 » dans l'appli

  @navigateur
  Règle: Le clou sature : pas plus de 12 trombones

    Scénario: La règle « tours × courant » aurait donné 20
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « Un plafond : la saturation »
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « 200 tours, c'est plus de 3 fois 60 : plus de 3 fois plus de trombones »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 12 trombones. Il y a 8 trombones d'écart »
      Et la comparaison de mon hypothèse dit « mais le clou plafonne à 12 : c'est la saturation »
      Et la règle rappelée sous la comparaison dit « tant que le fer suit. Ici il ne suit plus »
      Et je lis « plafond : 12 trombones (saturation) » dans l'appli
      Quand je touche le bouton « Lis-moi le point à 150 tours »
      Alors je lis « 150 tours avec 2 piles : 12 trombones. » dans l'appli

  @navigateur
  Règle: La sonnette coupe son propre courant

    Scénario: Bouton bloqué, le marteau frappe et l'aimant s'éteint tout seul
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « La sonnette qui s'éteint toute seule »
      Alors je lis « Bouton relâché : rien ne passe. » dans l'appli
      Quand je touche le bouton « Bouton bloqué (sans doigt) »
      Alors je lis « Le marteau frappe… mais la lame a quitté le contact : le courant est coupé » dans l'appli
      Et je lis « Ding ! Chaque coup, c'est l'aimant qui s'allume et s'éteint tout seul. » dans la page de gauche

  @navigateur
  Règle: À la dernière page, l'atelier de la bobine est libre

    Scénario: Je règle les tours et les piles sans hypothèse
      Étant donné le livre « L'aimant qu'on allume » ouvert à la page « À toi de jouer »
      Quand je règle le curseur « Piles » de l'appli sur 3
      Alors je lis « trombones soulevés 3 » dans l'appli
      Quand je touche le bouton « 🔩 Enlever le clou »
      Alors je lis « clou de fer non » dans l'appli
      Et je lis « trombones soulevés 0 » dans l'appli
