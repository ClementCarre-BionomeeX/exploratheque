# language: fr
# Livre « Du chaud vers le froid : l'entropie » (planche 🔥 Les lois de la chaleur) : ce qui ne revient pas tout seul,
# deux blocs qui deviennent tièdes, compter les façons de ranger 4, 10 puis 100 billes, l'entropie de Boltzmann.
# Code : rayons/energie/livres/entropie.js, rayons/energie/particules.js (boiteDeux), rayons/energie/calculs.js
#        (combinaisons, retourMoyen, deuxBlocs, boiteEhrenfest), rayons/energie/commun.js (colonnes), commun/hypothese.js.

@navigateur
Fonctionnalité: Du chaud vers le froid : l'entropie
  Les choses s'étalent toutes seules parce que « étalé » a énormément plus de façons que « rangé ».

  Règle: Page « Les choses qui ne reviennent pas » : trente billes et une porte ouverte

    Scénario: Avant mon hypothèse, les 30 billes sont à gauche et le bouton est grisé
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Les choses qui ne reviennent pas »
      Alors le bouton « ▶ Ouvrir et laisser bouger » de l'appli attend mon hypothèse : il est grisé
      Et la boîte de l'appli contient 30 billes
      Et l'appli de l'énergie affiche « à gauche » : « 30 »
      Et l'appli de l'énergie affiche « à droite » : « 0 »
      Et l'appli de l'énergie affiche « échanges » : « 0 »
      Et mon hypothèse rappelle « Chaque bille passe la porte au hasard, dans un sens ou dans l'autre. »

    Scénario: Je verrouille « se répartir des deux côtés » : la porte s'ouvre et les billes passent
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Les choses qui ne reviennent pas »
      Quand je choisis la carte « se répartir des deux côtés » de mon hypothèse
      Et je choisis la raison « Au hasard, il n'y a pas de raison d'être d'un côté plutôt que de l'autre »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : se répartir des deux côtés. C'est bien ce qui se passe ! »
      Et le bouton « ▶ Ouvrir et laisser bouger » de l'appli est libéré
      Et le compteur « échanges » de l'appli avance
      Et l'appli de l'énergie finit par afficher pour « à droite » un nombre supérieur à 5
      Et dans la boîte, « à gauche » et « à droite » font ensemble 30 billes
      Et je lis « Elles se répartissent des deux côtés, à peu près moitié-moitié… et y restent. » dans la page de gauche

    Scénario: Je pense qu'elles restent à gauche parce qu'elles se poussent
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Les choses qui ne reviennent pas »
      Quand je choisis la carte « rester toutes à gauche » de mon hypothèse
      Et je choisis la raison « Elles se poussent pour avoir de la place »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : rester toutes à gauche. Ce qui se passe : se répartir des deux côtés. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « Dans notre modèle, elles ne se poussent pas du tout ! Le hasard suffit. »

    Scénario: « ⏸ Pause » arrête les échanges
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Les choses qui ne reviennent pas »
      Quand je choisis la carte « se répartir des deux côtés » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le compteur « échanges » de l'appli avance
      Quand je touche le bouton « ⏸ Pause » de l'appli
      Alors le compteur « échanges » de l'appli ne bouge plus

  Règle: Page « Du chaud vers le froid » : deux blocs collés deviennent tièdes

    Scénario: Avant mon hypothèse : 8 par atome dans le chaud, 1 dans le froid
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Du chaud vers le froid »
      Alors le bouton « ▶ Coller les deux blocs » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « 🟥 bloc chaud » : « 8 par atome »
      Et l'appli de l'énergie affiche « 🟦 bloc froid » : « 1 par atome »
      Et la page de gauche renvoie vers le livre « C'est quoi, l'énergie ? » par le lien « C'est quoi, l'énergie ? »

    Scénario: Je verrouille « Ils deviennent tièdes tous les deux » : les deux courbes se rejoignent
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Du chaud vers le froid »
      Quand je choisis la carte « Ils deviennent tièdes tous les deux » de mon hypothèse
      Et je choisis la raison « Les grains d'énergie sautent au hasard, ils s'étalent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Ils deviennent tièdes tous les deux. C'est bien ce qui se passe ! »
      Et l'appli de l'énergie finit par afficher pour « 🟥 bloc chaud » et « 🟦 bloc froid » deux nombres à moins de 0,5 l'un de l'autre
      Et l'appli de l'énergie affiche pour « 🟥 bloc chaud » un nombre entre 4,2 et 4,8
      Et je lis « La chaleur va toujours, toute seule, du plus chaud vers le plus froid [source]. » dans la page de gauche
      Et je lis « Le premier principe disait : l'énergie se conserve. Le second dit : elle s'étale. » dans la page de gauche

    Scénario: Je pense que « le froid passe dans le chaud »
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Du chaud vers le froid »
      Quand je choisis la carte « Chacun garde sa température » de mon hypothèse
      Et je choisis la raison « Le froid passe dans le chaud »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Chacun garde sa température. Ce qui se passe : Ils deviennent tièdes tous les deux. »
      Et la règle rappelée sous la comparaison dit « On le dit souvent (« ferme la porte, le froid entre »), mais c'est la chaleur qui sort : le froid, c'est seulement moins d'agitation. »

  Règle: Page « Compter les façons de ranger » : quatre billes, seize rangements

    Scénario: J'écris 6 façons : pile, et le tableau des billes et des pièces se montre
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Compter les façons de ranger »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse rappelle « Pour en avoir 3 à gauche, il y a 4 façons : on choisit laquelle est à droite. »
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Je compte les paires possibles à mettre à gauche : 1-2, 1-3, 1-4, 2-3… »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 façons. Le résultat : 6 façons. Pile la bonne valeur ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « 4 billes 4 G · 0 D 3 G · 1 D 2 G · 2 D 1 G · 3 D 0 G · 4 D façons 1 4 6 4 1 » dans l'appli
      Et je lis « 4 pièces 4 pile · 0 face 3 pile · 1 face 2 pile · 2 face 1 pile · 3 face 0 pile · 4 face façons 1 4 6 4 1 » dans l'appli
      Et je lis « En tout : 16 façons (2 × 2 × 2 × 2). » dans l'appli
      Et je lis « Il y a 6 façons d'avoir 2 billes de chaque côté, mais une seule d'avoir les 4 à gauche. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « La somme de deux dés » par le lien « La somme de deux dés »

    Scénario: Je garde 2 façons : « 2 à gauche, donc 2 façons »
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Compter les façons de ranger »
      Alors le nombre de mon hypothèse est « 2 façons »
      Quand je choisis la raison « 2 à gauche, donc 2 façons »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 façons. Le résultat : 6 façons. Il y a 4 façons d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Deux billes, oui, mais lesquelles ? 1 et 2, ou 1 et 3, ou 3 et 4… Il faut compter les paires. »

  Règle: Page « Reviendront-elles toutes à gauche ? » : oui, mais d'autant plus rarement qu'elles sont nombreuses

    Scénario: Avant mon hypothèse : dix billes à gauche, tous les boutons grisés sauf « Pause »
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Reviendront-elles toutes à gauche ? »
      Alors le bouton « ▶ Laisser bouger » de l'appli attend mon hypothèse : il est grisé
      Et le bouton « ⏩ Très vite » de l'appli attend mon hypothèse : il est grisé
      Et le bouton « 100 billes » de l'appli attend mon hypothèse : il est grisé
      Et le choix « 10 billes » de l'appli est enfoncé, et lui seul
      Et la boîte de l'appli contient 10 billes
      Et l'appli de l'énergie affiche « en moyenne, un retour tous les » : « — »
      Et je lis « = 1 sur 1 024. Comme tirer « pile » 10 fois de suite avec une pièce. » dans l'appli

    Scénario: Je verrouille « Oui, mais d'autant plus rarement qu'elles sont nombreuses » : la boîte se met à bouger
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Reviendront-elles toutes à gauche ? »
      Quand je choisis la carte « Oui, mais d'autant plus rarement qu'elles sont nombreuses » de mon hypothèse
      Et je choisis la raison « « Toutes à gauche » n'a qu'une façon, et le total double à chaque bille »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, mais d'autant plus rarement qu'elles sont nombreuses. C'est bien ce qui se passe ! »
      Et le compteur « échanges en tout » de l'appli avance
      Et je lis « Ce n'est pas interdit : c'est seulement extraordinairement rare, comme faire « pile » 100 fois de suite. » dans la page de gauche

    Scénario: Je pense « Jamais : c'est impossible », parce qu'une loi l'interdit
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Reviendront-elles toutes à gauche ? »
      Quand je choisis la carte « Jamais : c'est impossible » de mon hypothèse
      Et je choisis la raison « Une loi de la physique l'interdit »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Jamais : c'est impossible. Ce qui se passe : Oui, mais d'autant plus rarement qu'elles sont nombreuses. »
      Et la règle rappelée sous la comparaison dit « Rien ne l'interdit ! Chaque bille peut repasser à gauche. C'est le nombre de façons qui le rend rarissime. »

    Scénario: Avec 4 billes en « très vite », elles reviennent toutes à gauche tous les 16 échanges environ
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Reviendront-elles toutes à gauche ? »
      Quand je choisis la carte « Oui, mais d'autant plus rarement qu'elles sont nombreuses » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « 4 billes » de l'appli
      Alors la boîte de l'appli contient 4 billes
      Et le choix « 4 billes » de l'appli est enfoncé, et lui seul
      Et l'appli de l'énergie affiche « « toutes à gauche » revues » : « 0 »
      Et je lis « = 1 sur 16. Comme tirer « pile » 4 fois de suite avec une pièce. » dans l'appli
      Quand je touche le bouton « ⏩ Très vite » de l'appli
      Alors l'appli de l'énergie finit par afficher pour « « toutes à gauche » revues » un nombre supérieur à 500
      Et l'appli de l'énergie affiche pour « en moyenne, un retour tous les » un nombre entre 14 et 18

    Scénario: Avec 100 billes, même en « très vite », on ne les revoit pas toutes à gauche
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Reviendront-elles toutes à gauche ? »
      Quand je choisis la carte « Oui, mais d'autant plus rarement qu'elles sont nombreuses » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « 100 billes » de l'appli
      Alors la boîte de l'appli contient 100 billes
      Et je lis « = 1 sur 1,27 × 10³⁰. Comme tirer « pile » 100 fois de suite avec une pièce. » dans l'appli
      Quand je touche le bouton « ⏩ Très vite » de l'appli
      Alors l'appli de l'énergie finit par afficher pour « échanges » un nombre supérieur à 5 000
      Et l'appli de l'énergie affiche « « toutes à gauche » revues » : « 0 »
      Et l'appli de l'énergie affiche pour « à gauche » un nombre entre 30 et 70

  Règle: Page « Au bout de combien de temps ? » : 1 024 échanges en moyenne pour dix billes

    Scénario: J'écris 1 024 échanges : pile, et la boîte tourne très vite pour le mesurer
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Au bout de combien de temps ? »
      Alors je lis « Combien de temps pour revenir ? » dans l'appli
      Et le nombre de mon hypothèse est « 30 échanges »
      Quand j'écris « 1024 » comme hypothèse
      Et je choisis la raison « 2 multiplié 10 fois par lui-même »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 024 échanges. Le résultat : 1 024 échanges. Pile la bonne valeur ! »
      Et l'appli de l'énergie finit par afficher pour « « toutes à gauche » revues » un nombre supérieur à 0
      Et je lis « En moyenne, il faut environ 1 024 échanges pour la revoir » dans la page de gauche
      Et je lis « À mille échanges par seconde, il faudrait des milliards de milliards de fois l'âge de l'Univers. » dans la page de gauche

    Scénario: Je touche le repère « 10 » : dix billes, dix échanges ?
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « Au bout de combien de temps ? »
      Quand je touche le bouton « 10 »
      Alors le nombre de mon hypothèse est « 10 échanges »
      Quand je choisis la raison « 10 billes, 10 échanges pour les remettre »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 échanges. Le résultat : 1 024 échanges. Le résultat est 100 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Il suffirait de 10 échanges si on choisissait les bonnes billes. Mais le hasard choisit, et il remet souvent à droite celles qui étaient revenues. »

  Règle: Page « 100 billes : un nombre géant »

    Scénario: Je touche le repère « 10³⁰ » : presque le bon nombre de zéros, et les colonnes se montrent
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « 100 billes : un nombre géant »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse rappelle « 10 billes : 252 façons contre 1. »
      Quand je touche le bouton « 10³⁰ »
      Et je choisis la raison « De 4 à 10 billes, ça a déjà bondi de 6 à 252 »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « De 4 à 10 billes, ça a déjà bondi de 6 à 252 ». »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et le graphique a 101 colonnes
      Et l'appli de l'énergie affiche « toutes à gauche » : « 1 façon »
      Et l'appli de l'énergie affiche « moitié-moitié » : « 1,01 × 10²⁹ façons »
      Et l'appli de l'énergie affiche « chance de « toutes à gauche » » : « 1 sur 1,27 × 10³⁰ »
      Et je lis « Voilà pourquoi le lait ne se démélange jamais. » dans la page de gauche

    Scénario: Je touche la colonne du milieu : 50 billes à gauche
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « 100 billes : un nombre géant »
      Quand je touche le bouton « 10³⁰ »
      Et je verrouille mon hypothèse
      Alors la zone de lecture du graphique dit « 👆 Touche une colonne pour lire sa valeur en phrase. »
      Quand je touche la 51e colonne du graphique
      Alors la zone de lecture du graphique dit « 👉 50 billes à gauche : 1,01 × 10²⁹ façons. »
      Quand je touche la 41e colonne du graphique
      Alors la zone de lecture du graphique dit « 👉 40 billes à gauche : 1,37 × 10²⁸ façons. »

    Scénario: Je garde « 1 000 fois » avec « Environ 100 fois »
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « 100 billes : un nombre géant »
      Alors le nombre de mon hypothèse est « 1 000 fois »
      Quand je choisis la raison « Environ 100 fois »
      Et je verrouille mon hypothèse
      Alors la règle rappelée sous la comparaison dit « Ça grandit bien plus vite que le nombre de billes : chaque bille ajoutée multiplie presque par deux. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 26 de plus. »

    # CONSTATS energie n° 7 : le résultat de l'hypothèse des 100 billes est écrit en toutes lettres avec vingt chiffres, « 100 891 344 545 564 210 mille milliards de fois » : illisible pour un enfant, et faux à partir du 17e chiffre (le vrai nombre est 100 891 344 545 564 193 334 812 497 256). Le reste de la page écrit « 1,01 × 10²⁹ ».
    @bug
    Scénario: Défaut : le résultat des 100 billes est un nombre de vingt chiffres suivi de « mille milliards »
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « 100 billes : un nombre géant »
      Quand je touche le bouton « 10³⁰ »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 100 891 344 545 564 210 mille milliards de fois. »

  Règle: Page « L'entropie : compter les façons » : comme les deux dés

    Scénario: Les colonnes des deux dés : le 7 a le plus de façons
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « L'entropie : compter les façons »
      Alors le graphique a 11 colonnes
      Et rien n'est flouté ni grisé dans l'appli de l'énergie
      Quand je touche la 6e colonne du graphique
      Alors la zone de lecture du graphique dit « 👉 Somme 7 : 6 façons sur 36. »
      Quand je touche la 1re colonne du graphique
      Alors la zone de lecture du graphique dit « 👉 Somme 2 : 1 façon sur 36. »

    Scénario: « Montre-moi les 100 billes » ramène les 101 colonnes, sans flou
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « L'entropie : compter les façons »
      Quand je touche le bouton « Montre-moi les 100 billes » de la page de gauche
      Alors le graphique a 101 colonnes
      Et rien n'est flouté ni grisé dans l'appli de l'énergie

    Scénario: Clausius, Boltzmann et la formule gravée sur sa tombe, avec leurs sources
      Étant donné le livre « Du chaud vers le froid : l'entropie » ouvert à la page « L'entropie : compter les façons »
      Alors je lis « En 1865, Rudolf Clausius invente un mot pour ce qui grandit quand la chaleur s'étale : l'entropie » dans la page de gauche
      Et je lis « Sa formule, S = k log W, est gravée sur sa tombe [source]. » dans la page de gauche
      Et la page de gauche cite 6 sources, toutes vers une révision datée de Wikipédia
