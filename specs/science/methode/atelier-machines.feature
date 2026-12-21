# language: fr
# Rayon Faire de la science, planche « 🔍 La méthode » — « L'atelier des machines mystères » (gros livre « science/atelier-machines »).
# Code : rayons/science/livres/atelier-machines.js (18 pages, 9 façons de jouer), rayons/science/methode/atelier-ui.js, labo-ui.js (🔬 Scientifique),
#        plan-ui.js (🧪 Plan d'expérience), paillasse-ui.js (🥼 Labo), briques.js et blocs-machines.js (les règles en blocs),
#        atelier-regles.js (bibliothèque de 100 machines, défi, machine du jour), labo.js, univers.js (l'inventaire des règles),
#        machines.js (le moteur, LU SEULEMENT : il est partagé avec un autre projet).

Fonctionnalité: L'atelier des machines mystères : chercher une règle comme un scientifique
  Cent machines dans cinq mondes, et trois modes « de chercheur », du plus aidé au moins aidé :
  🔬 Scientifique (mon modèle est mis à l'épreuve), 🧪 Plan d'expérience (je prépare tous mes tests avant), 🥼 Labo (aucune aide).

  Règle: La bibliothèque, le défi et la machine du jour (moteur) (moteur, sans navigateur)

    Scénario: Cent machines rangées dans cinq mondes
      Alors la bibliothèque de l'atelier compte 100 machines : 27 nombres, 19 formes et couleurs, 22 mots, 17 cartes à jouer, 15 dés
      Et 12 machines de la bibliothèque sont « 😈 vicieuses mais justes »
      Et l'exemple de départ de chaque machine de la bibliothèque fait bien dire OUI à sa règle

    Scénario: Le score du défi : chaque test coûte, chaque test qui cherche le NON rapporte
      Alors au défi, 5 tests dont 2 qui cherchaient le NON, règle prouvée, valent 100 points
      Et au défi, 5 tests dont 0 qui cherchaient le NON, règle trouvée sans preuve, valent 60 points
      Et au défi, 20 tests dont 0 qui cherchaient le NON, règle trouvée sans preuve, valent 0 points

    Scénario: La machine du jour est la même pour tout le monde
      Alors la machine du jour du 2026-12-21 est la même pour tout le monde, et celle du lendemain 2026-12-22 est différente
      Et la machine du jour du lundi 2026-12-21 est de niveau 1, celle du samedi 2026-12-26 de niveau 4
      Et une machine inventée avec la même graine est deux fois la même, et son exemple lui fait dire OUI

  Règle: Le plan d'expérience (moteur) : tous les tests et tous les paris avant de lancer (moteur, sans navigateur)

    Scénario: Le plan du livre pour l'idée « + 2 » contient deux pièges qui marchent
      Étant donné la machine mystère n° 1 du livre, dans le moteur
      Quand je prépare ce plan d'expérience pour l'idée « chaque nombre = celui d'avant + 2 » :
        | test         | mon idée prédit |
        | 8 – 10 – 12  | OUI             |
        | 20 – 22 – 24 | OUI             |
        | 5 – 5 – 17   | NON             |
        | 1 – 2 – 3    | NON             |
        | 4 – 8 – 12   | NON             |
        | 3 – 5 – 7    | OUI             |
      Alors un plan compte de 5 à 10 tests
      Et mon plan contient 3 tests où mon idée dit NON
      Et avant de lancer, la seule idée de la liste qui prédit exactement mes paris est « chaque nombre = celui d'avant + 2 »
      Et une fois lancé, le plan contredit mon idée aux lignes 4 et 5

  Règle: Le mode scientifique (moteur) : un modèle n'est jamais « vrai », il est plus ou moins utile (moteur, sans navigateur)

    Scénario: Un seul essai du carnet suffit à faire tomber un modèle
      Étant donné la machine 2 – 4 – 6 du mode scientifique, dans le moteur
      Alors le modèle « Chaque nombre est celui d'avant + 2 » est contredit par l'essai « 1 – 2 – 3 » de mon carnet (la machine a dit OUI)
      Et le modèle « Chaque nombre est celui d'avant + 2 » ne prédit pas comme la machine
      Et le modèle « Les trois nombres montent » prédit comme la machine sur tous les cas
      Et la machine pose 5 nouvelles questions à chaque modèle soumis

    Scénario: Deux phrases différentes peuvent être la même règle, et on garde la plus simple (rasoir d'Ockham)
      Alors « Chaque nombre est pair » et « Chaque nombre n'est pas impair » disent OUI et NON exactement aux mêmes essais : c'est la même règle
      Et le modèle « Chaque nombre est pair » compte 1 bloc, et « Chaque nombre est pair ET chaque nombre n'est pas impair » en compte 2

  @navigateur
  Règle: Le mode guidé : parier, voir mourir les idées

    Scénario: Une machine 🌱 facile pour commencer
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Bienvenue dans l'atelier »
      Alors ce livre a 18 pages
      Quand je touche le bouton « Montre-moi une machine 🌱 facile » de la page de gauche
      Alors je lis « Exemple donné au départ : 7 – 14 – 21 → OUI » dans l'appli
      Et je lis « Les idées de la liste encore possibles : 6 sur 6 » dans l'appli
      Et je lis « 🎲 Une machine de la bibliothèque (0/6 trouvées) » dans l'appli
      Et la règle cachée de la machine mystère n'est écrite nulle part à l'écran

    Scénario: Les neuf façons de jouer sont en haut de l'appli
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Bienvenue dans l'atelier »
      Alors je lis « 🎲 Au hasard 🗺 Parcours ⏱ Défi 📅 Du jour 🛠 Fabrique 👥 À deux 🔬 Scientifique 🧪 Plan d'expérience 🥼 Labo » dans l'appli
      Et je lis « Monde : 🔢 Nombres 🔷 Formes et couleurs 🔤 Mots 🃏 Cartes à jouer 🎲 Dés » dans l'appli

    Scénario: « Montre-moi 1 – 3 – 6 » : un test dangereux pour mon idée tue trois idées
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « L'astuce du scientifique : cherche le NON »
      Quand je touche le bouton « Montre-moi 1 – 3 – 6 » de la page de gauche
      Alors la bulle du livre dit « 1 – 3 – 6 → OUI. Idées tuées d'un coup : 3. »
      Et je lis « ✂ Chaque nombre est pair (tuée par 1 – 3 – 6 : cette idée disait NON, la machine a dit OUI) » dans l'appli
      Et je lis « 1 – 3 – 6 → OUI (tu pariais NON 🎯 — 😮 surprise) » dans l'appli
      Et je lis « Un seul essai « dangereux » pour ton idée t'en a appris plus que dix essais sans danger. » dans la page de gauche

    Scénario: Je teste moi-même une machine de l'atelier
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Bienvenue dans l'atelier »
      Quand je touche le bouton « Montre-moi une machine 🌱 facile » de la page de gauche
      Et j'écris l'essai « 1 – 2 – 3 » dans la machine mystère et je teste en pariant NON
      Alors je lis « Tests : 1 · 🎯 tests qui cherchaient le NON : 1 » dans l'appli

  @navigateur
  Règle: 🧪 Plan d'expérience : la machine juge mon plan avant de le lancer, sans rien dévoiler

    Scénario: Le plan du livre ne sépare pas mon idée d'autres règles aussi simples
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Qu'est-ce qu'un plan d'expérience ? »
      Quand je touche le bouton « Montre-moi ce plan dans l'atelier » de la page de gauche
      Alors je lis « Mon idée : la machine dit OUI quand… 🤖 Chaque nombre est celui d'avant + 2 » dans l'appli
      Et je lis « 2. Mon plan : 6 tests (de 5 à 10) » dans l'appli
      Et je lis « 💤 Ce test ne sert pas : toutes les idées disent NON ici. » dans l'appli
      Et je lis « ♻ Les autres tests font déjà ce travail : le n° 2 élimine déjà les mêmes idées. » dans l'appli
      Et je lis « 3. Avant de lancer : la machine regarde ton PLAN » dans l'appli
      Et je lis « 🔍 Non : ton plan ne sépare pas ton idée de ces règles, qui sont aussi simples (au plus 1 bloc) : » dans l'appli
      Et je lis « 🤖 Le 2e nombre est le 1er + 2 » dans l'appli
      Et je ne lis pas « 4. Les réponses de la machine » dans l'appli

    Scénario: Je lance tout le plan : deux pièges ont marché, mon idée doit changer
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Qu'est-ce qu'un plan d'expérience ? »
      Quand je touche le bouton « Montre-moi ce plan dans l'atelier » de la page de gauche
      Et je touche le bouton « 🚀 Lancer tout le plan » de l'appli
      Alors je lis « 4. Les réponses de la machine » dans l'appli
      Et je lis « 4 1 – 2 – 3 NON OUI ✘ 5 4 – 8 – 12 NON OUI ✘ » dans l'appli
      Et je lis « 4 prédictions sur 6 se sont vérifiées. » dans l'appli
      Et je lis « ✘ Ces tests contredisent ton idée : laquelle changer ? Regarde les lignes ✘ (n° 4, 5) : la machine n'a pas répondu ce que ton idée prédisait. Ce n'est pas un échec, c'est une découverte ! » dans l'appli
      Et je lis « ➜ Contredite : il fallait changer d'idée. » dans l'appli
      Et je lis « Les deux pièges 🎯 ont marché : 1 – 2 – 3 et 4 – 8 – 12 font dire OUI à la machine. » dans la page de gauche

    Scénario: Un bon plan départage mon idée de toutes les règles aussi simples… mais il reste toujours des règles plus compliquées
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Il y a toujours une règle plus compliquée »
      Quand je touche le bouton « Montre-moi un plan qui départage « monte » de toutes les règles d'un bloc » de la page de gauche
      Alors je lis « 2. Mon plan : 10 tests (de 5 à 10) » dans l'appli
      Et je lis « ✅ Oui : aucune règle aussi simple que ton idée (1 bloc) ne donnerait les mêmes réponses. » dans l'appli
      Et je lis « 🧩 Des règles plus compliquées collent aussi (121), par exemple : » dans l'appli
      Et je lis « C'est toujours le cas ! Les scientifiques gardent la plus simple qui marche. » dans l'appli
      Et je lis « 🎯 5 tests où ton idée dit NON : tu essaies vraiment de la piéger. Bravo ! » dans l'appli
      Et je lis « ℹ Mon inventaire compte 129 046 règles : toutes celles d'un bloc, et les paires de blocs les plus simples. » dans l'appli

    Scénario: Une idée qui résiste n'est pas « vraie » : elle est utile pour l'instant
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Il y a toujours une règle plus compliquée »
      Quand je touche le bouton « Montre-moi un plan qui départage « monte » de toutes les règles d'un bloc » de la page de gauche
      Et je touche le bouton « 🚀 Lancer tout le plan » de l'appli
      Alors je lis « ✔ 10 prédictions sur 10 se sont vérifiées. » dans l'appli
      Et je lis « ✔ Ton idée a résisté à tous tes tests (ça ne prouve pas qu'elle est vraie, ça la rend utile pour l'instant). » dans l'appli
      Et je lis « 📜 Mes plans d'expérience (1) » dans l'appli
      Et je lis « ➜ A résisté : utile pour l'instant. » dans l'appli

  @navigateur
  Règle: 🔬 Scientifique : pas de liste, pas d'indice ; mon modèle est mis à l'épreuve

    Scénario: La machine 2 – 4 – 6 en mode scientifique
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Le mode scientifique »
      Quand je touche le bouton « Montre-moi la machine 2 – 4 – 6 en mode scientifique » de la page de gauche
      Alors je lis « Mode scientifique : pas de liste d'idées, pas d'indice. À toi de jouer, chercheur ! » dans l'appli
      Et je lis « 📓 Carnet de laboratoire (0 essai) » dans l'appli
      Et je lis « 🧩 Mon modèle — version 1 » dans l'appli
      Et je ne lis pas « Les idées de la liste encore possibles » dans l'appli

    Scénario: Mon propre carnet fait tomber mon modèle : version 1
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Le mode scientifique »
      Quand je touche le bouton « Montre-moi la machine 2 – 4 – 6 en mode scientifique » de la page de gauche
      Et j'écris l'essai « 1 – 2 – 3 » dans le carnet de laboratoire et je touche « 🔬 Faire l'essai »
      Alors je lis « n° 1 1 – 2 – 3 → OUI » dans l'appli
      Quand le modèle « Chaque nombre est celui d'avant + 2 » est posé en blocs dans l'éditeur du mode scientifique
      Et je soumets mon modèle à la machine
      Alors le verdict du mode scientifique dit « ✘ Ton modèle n'a pas su prédire ton essai n° 1 : 1 – 2 – 3 → la machine a dit OUI, ton modèle dit NON. Un seul contre-exemple suffit : ce modèle doit changer pour devenir plus utile. »
      Quand je soumets mon modèle à la machine
      Alors le verdict du mode scientifique dit « C'est le même modèle que ta version 1, et il n'a pas su prédire un cas. Change-le d'abord : il doit aussi prédire ce contre-exemple. »

    Scénario: Version 2 : utile pour l'instant, et le plus simple
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Le mode scientifique »
      Quand je touche le bouton « Montre-moi la machine 2 – 4 – 6 en mode scientifique » de la page de gauche
      Et j'écris l'essai « 1 – 2 – 3 » dans le carnet de laboratoire et je touche « 🔬 Faire l'essai »
      Et le modèle « Chaque nombre est celui d'avant + 2 » est posé en blocs dans l'éditeur du mode scientifique
      Et je soumets mon modèle à la machine
      Et le modèle « Les trois nombres montent » est posé en blocs dans l'éditeur du mode scientifique
      Et je soumets mon modèle à la machine
      Alors je lis « ❓ La machine met ton modèle (version 2) à l'épreuve Question 1 sur 5 » dans l'appli
      Quand je prédis les 5 nouvelles questions comme mon modèle
      Alors le verdict du mode scientifique dit « ✅ Ton modèle est utile : il a prédit toutes les nouvelles questions. Modèle utile pour l'instant : un modèle n'est jamais « vrai » pour toujours »
      Et le verdict du mode scientifique dit « 🏅 Modèle le plus simple : 1 bloc. Bravo ! »
      Et l'histoire de mon modèle raconte 2 versions, dont « Version 1 — « Chaque nombre est celui d'avant + 2 » (1 bloc) ✘ n'a pas su prédire ton essai n° 1 »
      Et le mode scientifique n'écrit jamais « bonne règle », « prouvé », « juste » ni « modèle vrai »
      Et la réussite « defi-science » est notée dans le livre
      Et je lis « Modèle utile et le plus simple : bravo, chercheur ! » dans la page de gauche

  @navigateur
  Règle: 🥼 Labo : aucune aide, mon carnet et mes séries de tests

    Scénario: Le labo ne montre que les réponses de la machine
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Le labo 🥼 : sans aucune aide »
      Alors je lis « 🔬 Scientifique → 🧪 Plan d'expérience → 🥼 Labo du plus aidé au moins aidé » dans l'appli
      Et je lis « Labo : pas d'aide. Ton carnet, tes séries de tests, les réponses de la machine. À toi de conclure. » dans l'appli
      Et je lis « 🚀 Lancer la série (0 test) » dans l'appli

  @navigateur
  Règle: À deux : l'un fabrique une machine avec des blocs, l'autre cherche

    Scénario: La machine de papa : la règle est cachée jusqu'à l'abandon
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « À deux : piège papa ! »
      Quand je touche le bouton « Montre-moi une machine à deviner » de la page de gauche
      Alors je lis « 👥 La machine de papa règle cachée : à toi de la trouver ! Exemple donné au départ : 9 – 7 – 9 → OUI » dans l'appli
      Et je ne lis pas « Le 2e nombre est égal à 7 » dans l'appli
      Quand je touche le bouton « 🏳 J'abandonne » de l'appli
      Alors le verdict de la machine mystère dit « 🏳 La règle était : « Le 1er nombre est plus grand que le 3e nombre OU le 2e nombre est égal à 7 ». »
      Et le verdict de la machine mystère dit « Ce n'est pas perdu : un scientifique apprend aussi de ce qu'il n'a pas trouvé. »

    Scénario: La fabrique relit ma règle en français et dit si c'est une bonne machine
      Étant donné le livre « L'atelier des machines mystères » ouvert à la page « Une bonne machine »
      Quand je touche le bouton « Montre-moi une machine vicieuse mais juste » de la page de gauche
      Alors je lis « Ta règle se lit : « Chaque dé est pair OU chaque dé est impair » » dans l'appli
      Et je lis « 👍 Ta machine dit OUI à environ 25 essais sur 100 tirés au hasard. » dans l'appli
      Et je lis « → OUI : bon exemple de départ. » dans l'appli
      Et je lis « 💾 Garder cette machine 👥 Faire deviner (passer la tablette) 🔗 Code à partager » dans l'appli
