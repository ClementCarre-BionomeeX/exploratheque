# language: fr
# Rayon Probabilités : les cartes — le livre « Compter les chances » (livre.html?l=cartes/compter).
# (Les nombres du paquet sont vérifiés, sans navigateur, dans specs/ateliers/cartes.feature.)
# Code : rayons/cartes/livres/compter.js (les pages, les défis), rayons/cartes/widgets.js (la grille 4 × 13, la fraction
#        qui se simplifie, le pari, le simulateur), rayons/cartes/jeu.js (le paquet), commun/hypothese.js.

@navigateur
Fonctionnalité: Compter les chances avec un paquet de 52 cartes
  Le paquet est étalé en grille : 4 familles (lignes) × 13 valeurs (colonnes). Une chance, c'est
  « les cartes qui gagnent sur toutes les cartes possibles » ; la fraction se simplifie toute seule.

  Règle: Je choisis des cartes, la fraction les compte

    Contexte:
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « Un paquet de 52 cartes »

    Scénario: La grille a 4 lignes de 13 cartes
      Alors la grille montre 52 cartes, 4 en-têtes de ligne et 13 en-têtes de colonne
      Et la consigne de la grille des cartes dit « Touche des cartes pour les choisir. »

    Plan du scénario: Toucher un en-tête choisit toute une ligne ou toute une colonne
      Quand je touche l'en-tête « <entete> » de la grille des cartes
      Alors <nombre> cartes sont choisies dans la grille
      Et la fraction sous la grille dit « <compte> »
      Et la fraction sous la grille dit « <calcul> »
      Et la fraction sous la grille dit « <phrase> »

      Exemples:
        | entete                     | nombre | compte                                          | calcul          | phrase            |
        | Toute la ligne : les cœurs | 13     | 13 cartes qui gagnent sur 52 cartes possibles   | 1/4 = 25 %      | 1 chance sur 4    |
        | Toute la colonne : roi     | 4      | 4 cartes qui gagnent sur 52 cartes possibles    | 1/13 = 7,7 %    | 1 chance sur 13   |
        | Toute la colonne : as      | 4      | 4 cartes qui gagnent sur 52 cartes possibles    | ÷ 4             | 1 chance sur 13   |

    Scénario: Une carte, puis je l'enlève
      Quand je touche la carte « le roi de cœur » de la grille
      Alors 1 carte est choisie dans la grille
      Et la fraction sous la grille dit « 1 carte qui gagne sur 52 cartes possibles »
      Et la fraction sous la grille dit « 1/52 = 1,9 % (déjà simplifiée) »
      Quand je touche la carte « le roi de cœur » de la grille
      Alors 0 carte est choisie dans la grille
      Et la fraction sous la grille dit « impossible (0 chance) »

    Scénario: Toucher deux fois un en-tête vide la ligne
      Quand je touche l'en-tête « Toute la ligne : les piques » de la grille des cartes
      Et je touche l'en-tête « Toute la ligne : les piques » de la grille des cartes
      Alors 0 carte est choisie dans la grille

    Scénario: Les « Montre-moi » du livre
      Quand je touche « Montre-moi les rois »
      Alors 4 cartes sont choisies dans la grille
      Et la consigne de la grille des cartes dit « Une colonne = la même valeur dans les 4 familles. »
      Quand je tourne les pages jusqu'à « Le pourcentage »
      Et je touche « Montre-moi 100 % »
      Alors 52 cartes sont choisies dans la grille
      Et la fraction sous la grille dit « certain (toutes les chances) »

  Règle: Tirer au hasard, c'est ne pas choisir

    Scénario: Le hasard choisit une carte, et la grille ne se laisse plus toucher
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « Tirer une carte au hasard »
      Quand je touche la carte « l'as de pique » de la grille
      Alors 0 carte est choisie dans la grille
      Quand je touche « Tire une carte pour voir »
      Alors une seule carte de la grille est marquée comme tirée, et la consigne la nomme
      Et la page de gauche dit « on ne peut pas deviner laquelle sortira »

  Règle: Une question, une seule réponse, puis l'explication

    Scénario: Simplifier 4 rois sur 52
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « Simplifier la fraction »
      Alors la page de gauche ne montre pas encore « Un roi sort 1 fois sur 13 »
      Quand je choisis la carte « 1 sur 4 » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « La fraction simplifiée : 1 sur 13. »
      Et la comparaison de mon hypothèse dit « 4 ÷ 4 = 1 en haut, 52 ÷ 4 = 13 en bas. »
      Et 4 cartes sont choisies dans la grille
      Et la page de gauche dit « Un roi sort 1 fois sur 13 »

    Scénario: Les cinq défis : je compte dans ma tête avant de voir les cartes
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « À toi de choisir »
      Alors mon hypothèse demande « Défi 1 sur 5 : combien de cartes gagnent si on veut une carte rouge ? »
      Et la fraction sous la grille est cachée
      Quand j'écris « 26 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et l'explication de mon hypothèse dit « 2 familles rouges (cœur et carreau) de 13 cartes : 2 × 13. 26/52 = 1/2 = 50 % »
      Et 26 cartes sont choisies dans la grille
      Quand je touche « Défi suivant ▶ »
      Alors mon hypothèse demande « Défi 2 sur 5 : combien de cartes gagnent si on veut un as ? »
      Et 0 carte est choisie dans la grille
      Quand j'écris « 13 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 13 cartes. Le résultat : 4 cartes. »
      Et l'explication de mon hypothèse dit « Un as dans chacune des 4 familles. 4/52 = 1/13 = 7,7 % »

    Scénario: Fabriquer un jeu qui a 1 chance sur 4
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « Fabrique une chance »
      Alors mon hypothèse demande « Pour 1 chance sur 4 (25 %), combien de cartes doivent gagner ? »
      Quand j'écris « 13 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors l'explication de mon hypothèse dit « 52 ÷ 4 = 13, puis × 1 = 13 cartes. »
      Et la consigne de la grille des cartes dit « choisis 13 cartes, n'importe lesquelles »
      Quand je touche l'en-tête « Toute la ligne : les piques » de la grille des cartes
      Alors la bulle du livre finit par dire « Ton jeu est prêt : 13 cartes sur 52, ça se simplifie en 1/4. »

  Règle: Parier d'abord, compter ensuite, simuler pour vérifier

    Scénario: Un cœur ou une figure ?
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « Parie d'abord ! »
      Quand je choisis la carte « Une figure (V, D, R) » de mon hypothèse
      Et je choisis la raison « Les figures sont dans les 4 familles, donc il y en a plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Un cœur ♥. Une surprise »
      Et l'explication de mon hypothèse dit « Cœur : 13/52 = 1/4 = 25 % ; figure : 12/52 = 3/13 = 23,1 %. Une seule carte d'écart ! »
      Et la règle rappelée sous ma comparaison dit « 3 × 4 = 12, une de moins que les 13 cœurs »
      Et 13 cartes sont choisies dans la grille
      Et 12 cartes de la grille ont un fond orange
      Quand je touche « Compte les figures »
      Alors 12 cartes sont choisies dans la grille

    Scénario: La simulation reste fermée jusqu'à ma prédiction
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « La simulation vérifie »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction (dans le texte) : la simulation s'ouvre ensuite. »
      Quand j'écris « 250 » comme hypothèse
      Et je choisis la raison « 1 chance sur 4, donc environ 1 000 ÷ 4 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 250 cœurs. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et la comparaison de mon hypothèse dit « Le calcul prévoyait environ 250 (1 000 ÷ 4). »
      Et la simulation des cartes est ouverte
      Et la série « Tirer un cœur ♥ » de la simulation compte 1 000 essais
      Et la série « Tirer une figure » de la simulation compte 1 000 essais

    Scénario: Plus on fait d'essais, plus la simulation se rapproche du calcul
      Étant donné le livre de cartes « Compter les chances » ouvert à la page « La simulation vérifie »
      Quand j'écris « 250 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je lance « × 10 000 » dans la simulation des cartes
      Alors la série « Tirer un cœur ♥ » de la simulation compte 11 000 essais
      Et la part réussie de la série « Tirer un cœur ♥ » est entre 23 % et 27 %
      Et la page de gauche dit « Plus on fait d'essais, plus la simulation se rapproche du calcul. »
      Quand je touche la jauge de la série « Tirer un cœur ♥ »
      Alors la phrase sous la simulation des cartes dit « réussites sur 11 000 essais »
      Et la phrase sous la simulation des cartes dit « on en attendait environ 2 750 (le trait vert) »
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Le trait vert ne bouge pas : c'est la chance calculée en comptant les cartes. »
