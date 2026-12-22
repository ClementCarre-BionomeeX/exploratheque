# language: fr
# Livre « Aiguilleurs et bus » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/aiguillages.js, logique/niveaux.js (mux, dec, mux4), logique/solutions.js, logique/jeu.js.

Fonctionnalité: Aiguilleurs, décodeur et nombres sur 4 fils
  L'aiguilleur choisit entre deux chemins, le décodeur allume une seule sortie parmi quatre,
  et quatre fils rangés ensemble (un bus) écrivent un nombre de 0 à 15.

  Règle: Les boîtes du livre font ce que dit leur table (moteur, sans navigateur)

    Scénario: L'aiguilleur laisse passer A quand C vaut 0, et B quand C vaut 1
      Étant donné le montage de référence du niveau « L'aiguilleur (multiplexeur) »
      Quand les entrées valent A = 1, B = 0, C = 0
      Alors la lampe S vaut 1
      Quand les entrées valent A = 1, B = 0, C = 1
      Alors la lampe S vaut 0

    Plan du scénario: Le décodeur allume une seule sortie, celle du nombre écrit par X (le fil 2) et Y (le fil 1)
      Étant donné le montage de référence du niveau « Le décodeur »
      Quand les entrées valent X = <X>, Y = <Y>
      Alors les lampes valent S0 = <S0>, S1 = <S1>, S2 = <S2>, S3 = <S3>

      Exemples:
        | X | Y | S0 | S1 | S2 | S3 |
        | 0 | 0 | 1  | 0  | 0  | 0  |
        | 0 | 1 | 0  | 1  | 0  | 0  |
        | 1 | 0 | 0  | 0  | 1  | 0  |
        | 1 | 1 | 0  | 0  | 0  | 1  |

    Scénario: L'aiguilleur de bus choisit entre deux nombres de 4 fils
      Étant donné le montage de référence du niveau « L'aiguilleur de bus (4 fils) »
      Quand les entrées valent A = 9, B = 6, C = 0
      Alors la lampe S vaut 9
      Quand les entrées valent A = 9, B = 6, C = 1
      Alors la lampe S vaut 6

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | L'aiguilleur (multiplexeur) | AIGUILLEUR | Toutes les lignes de la table sont justes ! |
        | Le décodeur | DÉCODEUR | Toutes les lignes de la table sont justes ! |
        | L'aiguilleur de bus (4 fils) | AIGUILLEUR-4 | Toutes les lignes de la table sont justes ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Le plus grand nombre sur 4 fils : « 16, car 4 fils font 16 nombres »
      Étant donné le livre « Aiguilleurs et bus » ouvert à la page « Compter avec des 0 et des 1 »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 16 » comme hypothèse
      Et je choisis la raison « 16, car 4 fils font 16 nombres »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 16. Le résultat : 15. »
      Et la règle rappelée sous la comparaison dit « Bien vu : il y a 16 nombres… mais on commence à 0. De 0 à 15, ça fait 16 nombres. »
      Et la lampe « L » du plan montre 15
      Et je lis « Avec 4 fils, on va de 0 (tout éteint) à 8 + 4 + 2 + 1 = 15 (tout allumé). » dans la page de gauche

    Scénario: Écrire 10 en touchant les fils du bus
      Étant donné le livre « Aiguilleurs et bus » ouvert à la page « Compter avec des 0 et des 1 »
      Quand j'écris « 15 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je règle le bus « N » du plan sur 10, fil par fil
      Alors la lampe « L » du plan montre 10
      Et je lis « ✅ 10 = 8 + 2 : les fils 8 et 2 sont allumés. » dans la page de gauche

    Scénario: L'aiguilleur réussi devient la boîte AIGUILLEUR
      Étant donné une bibliothèque du labo où les niveaux d'avant « L'aiguilleur (multiplexeur) » sont réussis avec les montages de référence
      Et le livre « Aiguilleurs et bus » ouvert à la page « L'aiguilleur »
      Quand le montage de référence du niveau « L'aiguilleur (multiplexeur) » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 8 lignes de la table de vérité, combien ton montage va-t-il en réussir ? »
      Quand j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « AIGUILLEUR » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte AIGUILLEUR est prête. » dans la page de gauche

    Scénario: Sans la boîte d'avant, le défi dit laquelle il me faut et où la fabriquer
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Aiguilleurs et bus » ouvert à la page « L'aiguilleur de bus »
      Alors je lis « 🔒 Il te faut d'abord ta boîte AIGUILLEUR (« L'aiguilleur (multiplexeur) »). Tu peux aussi tout débloquer dans le mode libre de l'atelier « Le labo de logique ». » dans l'appli
