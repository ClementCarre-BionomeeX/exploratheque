# language: fr
# Rayon Faire de la science, planche « 🔍 La méthode » — « La machine mystère » (livre « science/boite-noire »).
# Code : rayons/science/livres/boite-noire.js (les 10 pages), rayons/science/methode/machine-ui.js (le panneau : essai, pari, idées, verdict),
#        rayons/science/methode/machines.js (le moteur, LU SEULEMENT : il est partagé avec un autre projet).

Fonctionnalité: La machine mystère : trouver une règle cachée en cherchant le NON
  Une machine cache une règle. Je lui donne trois nombres, elle répond OUI ou NON. Avant chaque test, je parie.
  Le secret des scientifiques (l'expérience de Wason, 1960) : faire exprès des tests qui pourraient me donner tort.

  Règle: Le moteur : une règle cachée, des idées qui survivent ou qui meurent (moteur, sans navigateur)

    Scénario: La machine n° 1 est celle de Wason : « trois nombres qui montent »
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Alors son exemple de départ est « 2 – 4 – 6 », et elle lui répond OUI
      Et elle propose 7 idées possibles, toutes d'accord avec son exemple
      Et à « 1 – 2 – 3 » elle répond OUI
      Et à « 6 – 4 – 2 » elle répond NON

    Scénario: Un test qui va dans le sens de mon idée n'apprend presque rien
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Quand je lui fais tester « 8 – 10 – 12 » en pariant OUI
      Alors ce test élimine 2 idées :
        | le 3e = le 1er + le 2e           |
        | trois nombres plus petits que 10 |
      Et le bilan compte 1 test, dont 0 qui cherchait le NON, et 0 surprise

    Scénario: Un seul test qui cherche le NON élimine quatre idées
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Quand je lui fais tester « 6 – 4 – 2 » en pariant NON
      Alors ce test élimine 4 idées :
        | trois nombres pairs                                  |
        | le nombre du milieu est juste entre les deux autres |
        | trois nombres tous différents                        |
        | trois nombres plus petits que 10                     |
      Et il reste 3 idées possibles :
        | chaque nombre = celui d'avant + 2 |
        | le 3e = le 1er + le 2e            |
        | trois nombres qui montent         |
      Et le bilan compte 1 test, dont 1 qui cherchait le NON, et 0 surprise

    Scénario: Annoncer une règle fausse donne un contre-exemple
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Alors annoncer « chaque nombre = celui d'avant + 2 » sans avoir rien testé donne le contre-exemple « 1 – 2 – 3 » : l'idée dit NON, la machine dit OUI
      Et annoncer « trois nombres qui montent » ne donne aucun contre-exemple : c'est la règle cachée

    Scénario: Mes propres tests suffisent parfois à éliminer mon idée
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Quand je lui fais tester « 1 – 2 – 3 » en pariant NON
      Alors le bilan compte 1 test, dont 1 qui cherchait le NON, et 1 surprise
      Et annoncer « trois nombres pairs » me renvoie à mon propre test « 1 – 2 – 3 », qui l'éliminait déjà

    Scénario: Un essai, c'est trois nombres entiers entre −999 et 999
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Alors un essai de deux nombres est refusé
      Et un essai de trois nombres dont 1 000 est refusé
      Et un essai de trois nombres entiers entre −999 et 999 est accepté

    Scénario: La machine n° 3 tend un piège : son exemple monte, mais sa règle est « trois nombres pairs »
      Étant donné la machine mystère n° 3 du livre, dans le moteur
      Alors son exemple de départ est « 2 – 4 – 6 », et elle lui répond OUI
      Et à « 6 – 4 – 2 » elle répond OUI
      Et à « 1 – 2 – 3 » elle répond NON

  @navigateur
  Règle: Parier, tester, regarder les idées mourir

    Scénario: Mon pari OUI est confirmé, mon pari OUI suivant est une surprise
      Étant donné le livre « La machine mystère » ouvert à la page « Une machine qui cache une règle »
      Alors je lis « Exemple donné au départ : 2 – 4 – 6 → OUI » dans l'appli
      Quand j'écris l'essai « 8 – 10 – 12 » dans la machine mystère et je teste en pariant OUI
      Alors je lis « 8 – 10 – 12 → OUI (tu pariais OUI) » dans l'appli
      Quand j'écris l'essai « 6 – 4 – 2 » dans la machine mystère et je teste en pariant OUI
      Alors je lis « 6 – 4 – 2 → NON (tu pariais OUI — 😮 surprise) » dans l'appli
      Et je lis « Tests : 2 · 🎯 tests qui cherchaient le NON : 0 · 😮 surprises : 1 » dans l'appli
      Et la règle cachée de la machine mystère n'est écrite nulle part à l'écran

    Scénario: « 📋 Voir les idées possibles » dit quel test a tué chaque idée
      Étant donné le livre « La machine mystère » ouvert à la page « Une machine qui cache une règle »
      Quand j'écris l'essai « 8 – 10 – 12 » dans la machine mystère et je teste en pariant OUI
      Et j'écris l'essai « 6 – 4 – 2 » dans la machine mystère et je teste en pariant NON
      Et je touche le bouton « 📋 Voir les idées possibles » de l'appli
      Alors la liste des idées de la machine mystère marque 2 idées encore possibles sur 7
      Et je lis « ✂ trois nombres pairs (tuée par 6 – 4 – 2 : cette idée disait OUI, la machine a dit NON) » dans l'appli
      Et je lis « ✂ le 3e = le 1er + le 2e (tuée par 8 – 10 – 12 : cette idée disait NON, la machine a dit OUI) » dans l'appli
      Et je lis « ✂ Une idée « meurt » dès qu'elle se trompe sur un seul essai » dans l'appli

    Scénario: « Montre-moi 6 – 4 – 2 » : quatre idées éliminées d'un coup
      Étant donné le livre « La machine mystère » ouvert à la page « Chercher le NON »
      Quand je touche le bouton « Montre-moi 6 – 4 – 2 » de la page de gauche
      Alors la bulle du livre dit « 6 – 4 – 2 → NON. Idées éliminées d'un coup : 4 (« trois nombres pairs », « le nombre du milieu est juste entre les deux autres », « trois nombres tous différents », « trois nombres plus petits que 10 »). »
      Et la liste des idées de la machine mystère marque 3 idées encore possibles sur 7

  @navigateur
  Règle: Annoncer la règle : la machine répond par un contre-exemple, ou dit si mes tests la prouvaient

    Scénario: Une règle fausse : la machine montre l'essai qui la contredit
      Étant donné le livre « La machine mystère » ouvert à la page « Annoncer la règle »
      Quand j'annonce à la machine mystère la règle « chaque nombre = celui d'avant + 2 »
      Alors le verdict de la machine mystère dit « ✘ Ce n'est pas ça. Essaie par exemple 1 – 2 – 3 : l'idée « chaque nombre = celui d'avant + 2 » dit NON… et la machine dit OUI. »
      Et le verdict de la machine mystère dit « Un seul test bien choisi a suffi pour éliminer cette idée. Continue à tester ! »
      Et la bulle du livre dit « Pas encore ! Teste encore, en cherchant des nombres pour lesquels ton idée dit NON. »

    # CONSTATS vivant n° 2 : le contre-exemple montré par la machine est ajouté à mes tests comme un pari « NON » que je n'ai pas fait.
    @bug
    Scénario: Défaut : le contre-exemple de la machine est compté comme un de mes paris NON
      Étant donné le livre « La machine mystère » ouvert à la page « Annoncer la règle »
      Quand j'annonce à la machine mystère la règle « chaque nombre = celui d'avant + 2 »
      Alors je lis « 1 – 2 – 3 → OUI (tu pariais NON 🎯 — 😮 surprise) » dans l'appli
      Et je lis « Tests : 1 · 🎯 tests qui cherchaient le NON : 1 · 😮 surprises : 1 » dans l'appli

    Scénario: La bonne règle, mais par chance : mes tests ne la prouvaient pas
      Étant donné le livre « La machine mystère » ouvert à la page « Annoncer la règle »
      Quand j'annonce à la machine mystère la règle « trois nombres qui montent »
      Alors le verdict de la machine mystère dit « 🎉 C'est la bonne règle : « trois nombres qui montent ». Mais attention : tes tests ne le prouvaient pas encore. »
      Et le verdict de la machine mystère dit « Tu as eu raison… un peu par chance ! »
      Et la bulle du livre dit « Bravo ! Page suivante : tu vas voir ce qu'ont fait les gens à qui on a posé cette énigme, il y a longtemps. »
      Et l'étoile de la machine n° 1 est gagnée

    Scénario: La bonne règle, prouvée : toutes les autres idées étaient mortes
      Étant donné le livre « La machine mystère » ouvert à la page « Annoncer la règle »
      Quand j'écris l'essai « 6 – 4 – 2 » dans la machine mystère et je teste en pariant NON
      Et j'écris l'essai « 1 – 2 – 3 » dans la machine mystère et je teste en pariant OUI
      Et j'écris l'essai « 1 – 2 – 4 » dans la machine mystère et je teste en pariant OUI
      Et j'annonce à la machine mystère la règle « trois nombres qui montent »
      Alors le verdict de la machine mystère dit « Et tes tests le prouvaient : toutes les autres idées de la liste avaient été éliminées. Tu as fait 3 tests, dont 1 qui cherchait le NON. »

  @navigateur
  Règle: Les autres machines et la machine à formes

    Scénario: La machine à formes se règle en touchant « forme » et « couleur »
      Étant donné le livre « La machine mystère » ouvert à la page « La machine à formes »
      Alors je lis « Ton essai : trois pièces (touche « forme » et « couleur » pour les changer) » dans l'appli
      Quand je touche le bouton « forme ⟳ » de l'appli
      Et je touche le bouton « Tester — je parie NON ✘ » de l'appli
      Alors je lis « Tests : 1 · 🎯 tests qui cherchaient le NON : 1 » dans l'appli

    Scénario: Le livre mène à l'atelier des machines mystères
      Étant donné le livre « La machine mystère » ouvert à la page « Une machine qui cache une règle »
      Alors je lis « 🧪 Ouvrir l'atelier des machines mystères » dans l'appli
      Et je lis « 🔬 La machine 2 – 4 – 6 en mode scientifique (sans liste ni indice) » dans l'appli
