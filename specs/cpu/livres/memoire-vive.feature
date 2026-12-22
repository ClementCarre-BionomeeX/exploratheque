# language: fr
# Livre « La mémoire vive » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/memoire-vive.js (essayer la RAM de 16 cases, la grande mémoire de 256 cases),
#        logique/niveaux.js (case, ram4, ram, ram64, ram256), logique/moteur.js (mémoires rapides).
# (La RAM de 16 cases de référence est aussi décrite dans specs/cpu/03-bus-memoire.feature.)

Fonctionnalité: La mémoire vive, des cases numérotées pour ranger des nombres
  Une case garde un octet. Une adresse choisit la case : on y écrit au tic quand E vaut 1,
  et la sortie montre toujours la case choisie. De 4 cases, on passe à 16, 64 puis 256.

  Règle: De une case à 256 cases (moteur, sans navigateur)

    Scénario: Une case de mémoire écrit quand E vaut 1, et ne parle que si L vaut 1
      Étant donné le montage de référence du niveau « Une case de mémoire »
      Quand au tic les entrées valent D = 42, E = 1, L = 1
      Alors la lampe S vaut 42
      Quand au tic les entrées valent D = 9, E = 0, L = 1
      Alors la lampe S vaut 42
      Quand au tic les entrées valent D = 9, E = 0, L = 0
      Alors la lampe S vaut 0

    Plan du scénario: Chaque RAM range dans la case choisie par l'adresse, et la retrouve
      Étant donné le montage de référence du niveau « <niveau> »
      Quand au tic les entrées valent AD = <loin>, D = 42, E = 1
      Et au tic les entrées valent AD = <autre>, D = 7, E = 1
      Alors la lampe S vaut 7
      Quand au tic les entrées valent AD = <loin>, D = 0, E = 0
      Alors la lampe S vaut 42

      Exemples:
        | niveau                      | loin | autre |
        | Quatre cases et une adresse | 2    | 3     |
        | La RAM de 16 cases          | 15   | 8     |
        | La RAM de 64 cases          | 63   | 0     |
        | La RAM de 256 cases         | 255  | 128   |

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Une case de mémoire | CASE | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Quatre cases et une adresse | RAM-4 | Ton chronogramme suit exactement celui qu'on attendait ! |
        | La RAM de 16 cases | RAM-16 | Ton chronogramme suit exactement celui qu'on attendait ! |
        | La RAM de 64 cases | RAM-64 | Ton chronogramme suit exactement celui qu'on attendait ! |
        | La RAM de 256 cases | RAM-256 | Ton chronogramme suit exactement celui qu'on attendait ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Écrire dans une case de la RAM de 16 cases, aller voir ailleurs, puis relire
      Étant donné le livre « La mémoire vive » ouvert à la page « Essaie la RAM de 16 cases »
      Alors je lis « AD = 0 (0000) : la case 0 contient 0, et S le montre : S = 0. » dans l'appli
      Quand je touche la case 5 du tableau des 16 cases
      Et je règle le bus « D » du plan sur 42, fil par fil
      Et je touche le bouton « ✍️ Écrire D dans la case AD »
      Alors je lis « AD = 5 (0101) : la case 5 contient 42, et S le montre : S = 42. » dans l'appli
      Quand je touche la case 9 du tableau des 16 cases
      Alors je lis « AD = 9 (1001) : la case 9 contient 0, et S le montre : S = 0. » dans l'appli
      Quand je touche la case 5 du tableau des 16 cases
      Alors la lampe « S » du plan montre 42

    Scénario: La grande mémoire : écrire un nombre dans une case parmi 256
      Étant donné le livre « La mémoire vive » ouvert à la page « La grande mémoire »
      Quand je touche la case 37 du tableau des 256 cases
      Alors je lis « Case 37 (ligne 32, colonne 5 : 32 + 5 = 37), adresse 00100101 : elle contient 0 (00000000). » dans l'appli
      Quand j'écris 200 comme nombre à ranger dans la grande mémoire
      Et je touche le bouton « ✍️ Écrire dans la case choisie »
      Alors je lis « adresse 00100101 : elle contient 200 (11001000). » dans l'appli

    Scénario: Remplir les 256 cases d'un coup : chaque case reçoit son numéro
      Étant donné le livre « La mémoire vive » ouvert à la page « La grande mémoire »
      Quand je touche le bouton « 🔢 Son numéro dans chaque case »
      Alors je lis « Chaque case reçoit son numéro : 256 écritures, 512 changements d'horloge en » dans l'appli
      Quand je touche la case 255 du tableau des 256 cases
      Alors je lis « Case 255 (ligne 240, colonne 15 : 240 + 15 = 255), adresse 11111111 : elle contient 255 (11111111). » dans l'appli

    Scénario: Le défi d'une case de mémoire
      Étant donné une bibliothèque du labo où les niveaux d'avant « Une case de mémoire » sont réussis avec les montages de référence
      Et le livre « La mémoire vive » ouvert à la page « Défi : une case de mémoire »
      Quand le montage de référence du niveau « Une case de mémoire » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 15 instants du chronogramme qu'il regarde, combien ton montage va-t-il en suivre exactement ? »
      Quand j'écris « 15 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la boîte « CASE » est rangée dans la bibliothèque du labo, et elle s'ouvre
