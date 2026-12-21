# language: fr
# Livre « Le labo de logique » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/labo-logique.js (l'arbre, le plan libre, la bibliothèque, le mode libre),
#        logique/jeu.js (jouer un niveau, la fenêtre « 🔍 dedans »), logique/plan.js (les gestes du plan),
#        logique/bibliotheque.js (boîtes libres, mode libre), logique/niveaux.js (les 56 niveaux et leurs étages).
# Les règles du moteur (portes, juge, boîtes d'usine) sont dans specs/cpu/01-labo-logique.feature.

@navigateur
Fonctionnalité: Le labo de logique, l'atelier qui grandit
  L'atelier montre tout l'arbre des niveaux, du transistor (en bas) au processeur (en haut).
  Chaque niveau réussi ouvre ceux du dessus. Le plan libre sert à construire ce que je veux et à le
  mettre en boîte ; la bibliothèque range mes boîtes ; le mode libre ouvre tout avec des boîtes d'usine.

  Règle: L'arbre montre ce qui est ouvert, fermé ou réussi

    Scénario: Dans un atelier tout neuf, seul le premier niveau est ouvert
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 0 niveau réussi sur 56. On monte de bas en haut : chaque niveau réussi ouvre ceux qui en ont besoin. »
      Et l'arbre de l'atelier a 9 étages, du bas vers le haut : 🚪 Les portes ; 🔀 Les aiguillages ; 🧠 La mémoire ; ➕ Le calcul ; 🗂️ Le bus et la mémoire vive ; 👉 Suivre un programme ; 💻 L'ordinateur ; 🐭 Le processeur labyrinthe ; 🧭 Le processeur labyrinthe v2
      Et dans l'arbre de l'atelier, le niveau « NON avec un transistor » est marqué « à toi ! »
      Et dans l'arbre de l'atelier, le niveau « NON avec un transistor » est dessiné comme ouvert
      Et dans l'arbre de l'atelier, le niveau « Le OU exclusif » est marqué « 🔒 après : Un ET fait de NON-ET, Un OU fait de NON-ET, NON-OU et OU avec deux transistors »
      Et dans l'arbre de l'atelier, le niveau « Le OU exclusif » est dessiné comme fermé

    Scénario: Un niveau fermé dit ce qu'il faut réussir d'abord
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Quand je touche le niveau « Le OU exclusif » dans l'arbre de l'atelier
      Alors l'atelier du labo me répond « 🔒 Le OU exclusif s'ouvre quand tu auras réussi : ♻️ Un ET fait de NON-ET, ♻️ Un OU fait de NON-ET, 🔱 NON-OU et OU avec deux transistors. »
      Et l'arbre de l'atelier est montré

    Scénario: Les niveaux à transistors renvoient vers leur livre
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Quand je touche le niveau « NON avec un transistor » dans l'arbre de l'atelier
      Alors l'atelier du labo me répond « 🔁 NON avec un transistor se joue avec de vrais transistors dans « Une porte NON avec un transistor ». »

    Scénario: Je joue un niveau dans l'arbre : je pose une porte, je tire trois fils, je vérifie
      Étant donné une bibliothèque du labo où les niveaux d'avant « Un NON fait de NON-ET » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 3 niveaux réussis sur 56. »
      Quand je touche le niveau « Un NON fait de NON-ET » dans l'arbre de l'atelier
      Alors l'arbre de l'atelier est caché
      Et la réserve du plan propose seulement : NON-ET
      Quand je touche « NON-ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « B » de la porte que je viens de poser
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « S »
      Alors le plan a 3 pièces et 3 fils
      Et la lampe « S » du plan est allumée
      Quand je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 2 lignes de la table de vérité, combien ton montage va-t-il en réussir ? »
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et je lis « 🎉 Niveau réussi ! Touche ⬅️ Retour à l'arbre pour voir ce qui s'est ouvert. » dans la page de gauche
      Quand je touche le bouton « ⬅️ Retour à l'arbre »
      Alors l'arbre de l'atelier annonce « 🌳 4 niveaux réussis sur 56. »
      Et dans l'arbre de l'atelier, le niveau « Un NON fait de NON-ET » est marqué « ✔️ réussi »
      Et dans l'arbre de l'atelier, le niveau « Un NON fait de NON-ET » est dessiné comme réussi
      Et dans l'arbre de l'atelier, le niveau « Un ET fait de NON-ET » est marqué « à toi ! »

    Scénario: Un mauvais montage ne compte pas : le niveau reste « à toi ! »
      Étant donné une bibliothèque du labo où les niveaux d'avant « Un NON fait de NON-ET » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Quand je touche le niveau « Un NON fait de NON-ET » dans l'arbre de l'atelier
      Et je tire un fil de l'interrupteur « A » jusqu'à la lampe « S »
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 Avec A = 0, S vaut 0 mais devrait valoir 1. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 2 lignes. Le résultat : 0 ligne. »
      Quand je touche le bouton « ⬅️ Retour à l'arbre »
      Alors l'arbre de l'atelier annonce « 🌳 3 niveaux réussis sur 56. »
      Et dans l'arbre de l'atelier, le niveau « Un NON fait de NON-ET » est marqué « à toi ! »

    Scénario: Quand tout est réussi, chaque niveau montre la boîte qu'il a donnée
      Étant donné une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 56 niveaux réussis sur 56. »
      Et dans l'arbre de l'atelier, le niveau « Le OU exclusif » est marqué « 🎁 OU-X »
      Et dans l'arbre de l'atelier, le niveau « La bascule RS » est marqué « 🎁 RS »
      Et dans l'arbre de l'atelier, le niveau « Le clignotant » est marqué « ✔️ réussi »

  Règle: Sur le plan libre, je construis ce que je veux et j'en fais une boîte

    Scénario: Sans aucune porte débloquée, le plan libre dit où les trouver
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « Le plan libre »
      Alors je lis « Pas encore de porte dans ta réserve : elles se débloquent avec les transistors de « Une porte NON avec un transistor » (ou avec le mode libre, page 4). » dans l'appli

    Scénario: Je fabrique un inverseur et je le mets en boîte
      Étant donné une bibliothèque du labo où les niveaux d'avant « Un NON fait de NON-ET » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « Le plan libre »
      Quand je touche « 🔘 Interrupteur » dans la réserve du plan libre
      Et je touche « 💡 Lampe » dans la réserve du plan libre
      Alors l'interrupteur et la lampe que je viens de poser s'appellent « A » et « S »
      Quand je touche « NON » dans la réserve du plan
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « S »
      Alors le plan a 3 pièces et 2 fils
      Et la lampe « S » du plan est allumée
      Quand je bascule l'interrupteur « A » du plan
      Alors la lampe « S » du plan est éteinte
      Quand j'écris « mon inverseur » comme nom de la nouvelle boîte
      Et je touche le bouton « 🎁 Mettre en boîte »
      Alors l'atelier du labo me répond « 🎁 Ta boîte MON-INVERSEUR est rangée : ses interrupteurs sont devenus ses entrées, ses lampes ses sorties. »
      Et je lis « 🎁 Boîte rangée ! » dans la page de gauche
      Quand je tourne les pages jusqu'à « Ta bibliothèque »
      Alors la bibliothèque affichée compte 1 boîte
      Et la bibliothèque affichée montre la boîte « MON-INVERSEUR » : « 1 entrée, 1 sortie · 1 porte de base · libre »
      Quand je touche « 🔍 Ouvrir » sur la boîte « MON-INVERSEUR » de la bibliothèque affichée
      Alors une fenêtre s'ouvre, titrée « 🔍 Dans la boîte MON-INVERSEUR », et elle dit « Le montage qui est caché dans la boîte. »
      Et la fenêtre ouverte montre un montage de 3 pièces, qu'on ne peut pas changer
      Quand je ferme la fenêtre avec « ✖ Fermer »
      Et je tourne les pages jusqu'à « Le plan libre »
      Alors le plan a 3 pièces et 2 fils
      Et la réserve du plan propose « 🎁 MON-INVERSEUR »

    Plan du scénario: « Mettre en boîte » refuse et dit pourquoi : <cas>
      Étant donné une bibliothèque du labo où les niveaux d'avant « Un NON fait de NON-ET » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « Le plan libre »
      Quand je touche « <piece> » dans la réserve du plan libre
      Et j'écris « <nom> » comme nom de la nouvelle boîte
      Et je touche le bouton « 🎁 Mettre en boîte »
      Alors l'atelier du labo me répond « 🤔 <refus> »
      Et je ne lis pas « 🎁 Boîte rangée ! » dans la page de gauche

      Exemples:
        | cas                   | piece           | nom     | refus                                                                                                                  |
        | pas de nom            | 💡 Lampe        |         | Donne un nom à ta boîte.                                                                                               |
        | un nom de l'arbre     | 💡 Lampe        | ou-x    | Le nom OU-X est déjà pris par une boîte de l'arbre.                                                                    |
        | pas de lampe          | 🔘 Interrupteur | essai   | Il faut au moins une lampe : ce sera la sortie de la boîte.                                                            |

    Scénario: Une boîte libre ne peut pas contenir d'horloge
      Étant donné une bibliothèque du labo où les niveaux d'avant « Un NON fait de NON-ET » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « Le plan libre »
      Quand je touche « 💡 Lampe » dans la réserve du plan libre
      Et je touche « ⏱️ Horloge » dans la réserve du plan libre
      Et j'écris « tic tac » comme nom de la nouvelle boîte
      Et je touche le bouton « 🎁 Mettre en boîte »
      Alors l'atelier du labo me répond « 🤔 Une boîte libre ne peut pas contenir son horloge : mets un interrupteur à la place, l'horloge viendra de dehors. »

  Règle: La bibliothèque range mes boîtes et me laisse les ouvrir

    Scénario: Sans boîte, la bibliothèque dit comment en gagner une
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « Ta bibliothèque »
      Alors je lis « Pas encore de boîte : réussis un niveau de l'arbre (le OU exclusif est la première), ou fabrique une boîte libre. » dans l'appli

    Scénario: Une boîte que j'ai fabriquée s'ouvre sur son montage
      Étant donné une bibliothèque du labo où les niveaux d'avant « L'aiguilleur (multiplexeur) » sont réussis avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « Ta bibliothèque »
      Alors la bibliothèque affichée compte 1 boîte
      Et la bibliothèque affichée montre la boîte « OU-X » : « 2 entrées, 1 sortie »
      Quand je touche « 🔍 Ouvrir » sur la boîte « OU-X » de la bibliothèque affichée
      Alors une fenêtre s'ouvre, titrée « 🔍 Dans la boîte OU-X », et elle dit « on peut descendre comme ça jusqu'aux transistors »

  Règle: Le mode libre ouvre tout, avec des boîtes d'usine scellées

    Scénario: « 🔓 Tout débloquer » ouvre l'arbre sans rien réussir à ma place
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le labo de logique » ouvert à la page « Tout débloquer »
      Alors je lis « Le mode libre n'est pas activé. » dans la page de gauche
      Quand je touche le bouton « 🔓 Tout débloquer »
      Alors l'atelier du labo me répond « 🔓 Tout est ouvert. Les boîtes qui te manquaient sont arrivées de l'usine (scellées). »
      Et je lis « 🔓 Le mode libre est activé. » dans la page de gauche
      Quand je tourne les pages jusqu'à « Ta bibliothèque »
      Alors la bibliothèque affichée montre la boîte « OU-X » : « 🔒 usine »
      Quand je touche « 🔍 Ouvrir » sur la boîte « OU-X » de la bibliothèque affichée
      Alors une fenêtre s'ouvre, titrée « 🔍 Dans la boîte OU-X », et elle dit « 🔒 Boîte d'usine, scellée. Elle vient du mode libre : elle marche, mais on ne peut pas regarder dedans »
      Et la fenêtre ouverte ne montre aucun montage
      Quand je ferme la fenêtre avec « ✖ Fermer »
      Et je tourne les pages jusqu'à « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 0 niveau réussi sur 56 · 🔓 mode libre : tout est ouvert. »
      Et dans l'arbre de l'atelier, le niveau « Le OU exclusif » est marqué « à toi ! »

    Scénario: « 🗑️ Tout oublier » demande deux touches avant de remettre l'atelier à zéro
      Étant donné une bibliothèque du labo où tout l'arbre est réussi avec les montages de référence
      Et le livre « Le labo de logique » ouvert à la page « Tout débloquer »
      Quand je touche le bouton « 🗑️ Tout oublier (recommencer l'atelier) »
      Alors le bouton pour tout oublier dit maintenant « ⚠️ Sûr ? Touche encore pour tout oublier »
      Quand je tourne les pages jusqu'à « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 56 niveaux réussis sur 56. »
      Quand je tourne les pages jusqu'à « Tout débloquer »
      Et je touche le bouton « 🗑️ Tout oublier (recommencer l'atelier) »
      Et je touche le bouton « ⚠️ Sûr ? Touche encore pour tout oublier »
      Alors l'atelier du labo me répond « L'atelier est remis à zéro. »
      Quand je tourne les pages jusqu'à « L'atelier qui grandit »
      Alors l'arbre de l'atelier annonce « 🌳 0 niveau réussi sur 56. »
