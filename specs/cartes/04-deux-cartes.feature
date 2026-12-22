# language: fr
# Livre « Deux cartes de suite » (rayon Cartes) : avec ou sans remise, et l'arbre des chances.
# Code décrit : rayons/cartes/livres/deux-cartes.js (table, arbre, pari, simulation),
# rayons/cartes/widgets.js (arbre, grilleCartes, simulateur, predireSimulation), rayons/cartes/jeu.js.
@navigateur
Fonctionnalité: Deux cartes de suite — avec ou sans remise, et l'arbre des chances
  Je tire deux cartes l'une après l'autre. Selon que je remets la première ou non,
  le paquet change… et les chances aussi. Un arbre m'aide à ne pas me perdre.

  Règle: Avec remise le paquet reste entier ; sans remise la 1re carte manque

    Scénario: Avec remise, l'as de pique retourne dans le paquet
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Avec remise »
      Quand je touche le bouton « Montre-moi »
      Alors la consigne de la grille des cartes dit « l'as de pique est remis dans le paquet : il y a toujours 52 cartes. »
      Et la fraction sous la grille dit « 4 as sur 52 cartes pour la 2e carte »
      Et la fraction sous la grille dit « 1 chance sur 13 »
      Et 0 carte de la grille est grisée

    Scénario: Sans remise, il reste 3 as parmi 51 cartes
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Sans remise »
      Quand je touche le bouton « Montre-moi »
      Alors la consigne de la grille des cartes dit « l'as de pique reste sur la table : il ne reste que 51 cartes. »
      Et la fraction sous la grille dit « 3 as sur 51 cartes pour la 2e carte »
      Et la fraction sous la grille dit « 1 chance sur 17 »
      Et 1 carte de la grille est grisée

    Scénario: Si la 1re carte n'est pas un as, la chance monte un tout petit peu
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Sans remise »
      Quand je réponds « exactement 4 sur 52 » à la question « La 1re carte n'est pas un as. »
      Alors la réponse à la question « La 1re carte n'est pas un as. » dit « Le calcul : un peu plus que 4 sur 52. »
      Et la réponse à la question « La 1re carte n'est pas un as. » dit « Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la consigne de la grille des cartes dit « le 7 de cœur reste sur la table : il ne reste que 51 cartes. »
      Et la fraction sous la grille dit « 4 as sur 51 cartes pour la 2e carte »
      Et la fraction sous la grille dit « 4 chances sur 51 »
      Et je lis « Les 4 as sont encore là, parmi 51 cartes » dans la page de gauche

    Scénario: « Tirer deux cartes » pose deux cartes sur la table
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Deux cartes l'une après l'autre »
      Alors la consigne de la grille des cartes dit « Les as ont un cadre bleu. »
      Et 4 cartes de la grille sont encadrées et 0 ont un fond orange
      Quand je touche le bouton « Tirer deux cartes »
      Alors la consigne de la grille des cartes dit « reste sur la table : il ne reste que 51 cartes. »
      Et 1 carte de la grille est grisée
      Quand je mets la table des deux cartes en mode « avec remise »
      Alors la consigne de la grille des cartes dit « est remis dans le paquet : il y a toujours 52 cartes. »
      Et 0 carte de la grille est grisée

  Règle: L'arbre pousse étape par étape

    Scénario: Trois étapes : la 1re carte, la 2e carte, les résultats
      Étant donné le livre « Deux cartes de suite » ouvert à la page « L'arbre des chances »
      Alors l'arbre des chances montre seulement « Départ »
      Quand je touche le bouton « Étape 1 : la 1re carte »
      Alors l'arbre des chances montre les branches « 4/52, 48/52 »
      Quand je touche le bouton « Étape 2 : la 2e carte »
      Alors l'arbre des chances montre les branches « 4/52, 3/51, 48/51, 48/52, 4/51, 47/51 »
      Et l'arbre des chances ne montre aucun résultat
      Quand je touche le bouton « Étape 3 : les résultats »
      Alors l'arbre des chances montre les résultats « 1/221, 16/221, 16/221, 188/221 »
      Et un seul résultat de l'arbre est vert

    Scénario: Le long d'un chemin, on multiplie
      Étant donné le livre « Deux cartes de suite » ouvert à la page « On multiplie le long des branches »
      Quand je touche le bouton « Montre-moi le chemin »
      Alors le calcul sous l'arbre dit « 4/52 × 3/51 = 12/2 652 = 1/221 = 0,45 % »

    Scénario: Toutes les feuilles ensemble font 1
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Toutes les feuilles ensemble »
      Quand je touche le bouton « Montre-moi »
      Alors le calcul sous l'arbre dit « 1/221 + 16/221 + 16/221 + 188/221 = 1 »

    Scénario: Avec remise, l'arbre change… après ma prédiction
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Avec remise, l'arbre change »
      Alors le mode de l'arbre attend mon hypothèse
      Quand je choisis la carte « aussi souvent » de mon hypothèse
      Et je choisis la raison « Le paquet a toujours 52 cartes, donc rien ne change »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que dit l'arbre : plus souvent que sans remise. »
      Et la comparaison de mon hypothèse dit « Avec remise : 4/52 × 4/52 = 1/169 ≈ 0,59 %. Sans remise : 1/221 ≈ 0,45 %. »
      Et la règle rappelée sous la comparaison dit « Pour la 1re carte, rien ne change. Mais pour la 2e, il y a 4 as sur 52 au lieu de 3 sur 51 : un peu plus. »
      Et le calcul sous l'arbre dit « 4/52 × 4/52 = 16/2 704 = 1/169 = 0,59 % »
      Et le mode de l'arbre est ouvert

  Règle: « Fais pousser ton arbre » : je prédis d'abord, puis je vérifie avec l'arbre

    Scénario: L'arbre s'ouvre après mes deux prédictions
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Fais pousser ton arbre »
      Alors l'arbre des chances attend mes hypothèses
      Quand je réponds « pile 1 sur 4 » à la question « Défi 2 : deux cartes rouges sans remise »
      Alors la réponse à la question « Défi 2 : deux cartes rouges sans remise » dit « Le calcul : moins que 1 sur 4. »
      Et l'arbre des chances attend mes hypothèses
      Quand je réponds « avec remise » à la question « Défi 3 : pour deux rois »
      Alors la réponse à la question « Défi 3 : pour deux rois » dit « C'est bien ce qui se passe ! »
      Et l'arbre des chances est ouvert
      Et je lis « ✔ Deux rouges : 26/52 × 25/51 = 25/102 ≈ 24,5 % » dans la page de gauche

    Scénario: Défi 1 : deux cœurs sans remise, 1 chance sur 17
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Fais pousser ton arbre »
      Et mes deux hypothèses sur l'arbre sont faites
      Quand je choisis « 2 × cœur » pour l'arbre des chances
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le résultat vert de l'arbre
      Alors le calcul sous l'arbre dit « 13/52 × 12/51 = 156/2 652 = 1/17 = 5,88 % »
      Et je lis « ✔ Deux cœurs : 13/52 × 12/51 = 156/2 652 = 1/17. » dans la page de gauche

    Scénario: Défi 3 : deux rois, la bulle m'invite à comparer les deux modes
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Fais pousser ton arbre »
      Et mes deux hypothèses sur l'arbre sont faites
      Quand je choisis « 2 × roi » pour l'arbre des chances
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le bouton « Étape suivante ▶ »
      Et je touche le résultat vert de l'arbre
      Alors la bulle du livre dit « Sans remise : 1 chance sur 221. Compare avec avec remise ! »
      Quand je mets l'arbre des chances en mode « avec remise »
      Et je touche le résultat vert de l'arbre
      Alors le calcul sous l'arbre dit « 4/52 × 4/52 = 16/2 704 = 1/169 = 0,59 % »
      Et la bulle du livre dit « Avec remise : 1 chance sur 169. Compare avec sans remise ! »

    Scénario: Exactement un as : deux chemins gagnent, on additionne
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Exactement un as »
      Quand je choisis la carte « environ 0,5 % » de mon hypothèse
      Et je choisis la raison « Les as sont rares, comme pour deux as »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul : environ 15 %. »
      Et la comparaison de mon hypothèse dit « 192/2 652 + 192/2 652 = 32/221 ≈ 14,5 %. »
      Et la règle rappelée sous la comparaison dit « Un seul as, c'est bien plus facile. »
      Et 2 résultats de l'arbre sont éclairés
      Et le calcul sous l'arbre dit « 192/2 652 + 192/2 652 = 32/221 ≈ 14,5 % »

  Règle: Un événement rare demande beaucoup d'essais

    Scénario: Le pari sur 10 000 essais : on divise par 221
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Parie : combien de fois ? »
      Alors mon hypothèse rappelle « Deux as sans remise : 1/221, c'est-à-dire 1 fois sur 221 en moyenne. »
      Quand je choisis la carte « environ 450 fois » de mon hypothèse
      Et je choisis la raison « Il y a 4 as, donc souvent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul : environ 45 fois. »
      Et la comparaison de mon hypothèse dit « 10 000 ÷ 221 ≈ 45. Et Tom : 10 000 ÷ 169 ≈ 59. »
      Et la règle rappelée sous la comparaison dit « 4 as sur 52 cartes, c'est déjà 1 sur 13 pour UN as ; il en faut deux de suite. »
      Et je lis « Tom : 10 000 ÷ 169 ≈ 59 fois. » dans la page de gauche

    Scénario: La simulation rare a une loupe et attend ma prédiction
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Simuler un événement rare »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction »
      Et la simulation des cartes dit « 🔍 Loupe : ici, la jauge va seulement de 0 à 2 % (et pas jusqu'à 100 %). »
      Quand j'écris « 59 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 59 fois. »
      Et la comparaison de mon hypothèse dit « Le calcul prévoyait environ 59 (10 000 ÷ 169). »
      Et la série « Tom : deux as avec remise » de la simulation compte 10 000 essais
      Et la part réussie de la série « Tom : deux as avec remise » est entre 0,2 % et 1,1 %
      Et la simulation des cartes est ouverte

    Scénario: L'aide « Comment lire ce graphique » explique la jauge
      Étant donné le livre « Deux cartes de suite » ouvert à la page « Simuler un événement rare »
      Et j'écris « 59 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors l'aide « Comment lire ce graphique » est repliée
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Le trait vert ne bouge pas : c'est la chance calculée en comptant les cartes. »
      Et l'aide dépliée explique « Touche une jauge : une phrase te dit ses nombres. »
