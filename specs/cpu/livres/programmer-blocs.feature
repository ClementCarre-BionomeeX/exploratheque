# language: fr
# Livre « Programmer avec des blocs » (rayon Les robots, planche « 🤖 Le cerveau du robot », le premier livre).
# Code : rayons/robots/livres/programmer-blocs.js (le bac à sable, les hypothèses, les « Montre-moi »),
#        rayons/robots/blocs/bac.js (le robot sur sa grille, les erreurs), blocs/defis.js (les défis, leurs juges,
#        les grilles d'essai), blocs/blocs.js (les blocs), blocs/comparer.js (« le même si dans chaque atelier »),
#        commun/hypothese.js.
# Les programmes sont écrits comme sur les blocs : une ligne par bloc, l'intérieur d'un bloc en C décalé.

Fonctionnalité: Programmer avec des blocs
  Un petit robot sur une grille apprend les mots de tous les ateliers à blocs : une liste d'ordres, répéter,
  si, tant que, si… sinon, et la boîte qui garde un nombre. Six défis jugés, puis un bac à sable.

  Règle: Le robot fait exactement ce qui est écrit, un bloc après l'autre (moteur, sans navigateur)

    Scénario: Dix ordres dans l'ordre amènent le robot sur l'étoile
      Étant donné le défi de blocs « Va chercher l'étoile »
      Quand le robot joue le programme « Montre-moi » de ce défi
      Alors ce programme compte 10 blocs, sans 🏁
      Et le robot a fini sans erreur : 10 pas, 1 étoile ramassée, la boîte vaut 0
      Et le juge des blocs accepte et dit « Toutes les étoiles sont ramassées, en 10 pas. »

    Scénario: Un ordre de trop et le robot se cogne
      Étant donné le défi de blocs « Va chercher l'étoile »
      Quand le robot joue ce programme :
        """
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        """
      Alors le robot s'est arrêté sur l'erreur « Bonk ! Le robot s'est cogné dans un mur : il y avait un mur devant lui. », au bout de 4 pas
      Et le juge des blocs refuse et dit « Bonk ! Le robot s'est cogné dans un mur : il y avait un mur devant lui. »

    Scénario: S'arrêter avant l'étoile ne suffit pas
      Étant donné le défi de blocs « Va chercher l'étoile »
      Quand le robot joue ce programme :
        """
        🤖 avancer d'une case
        tourner à droite ↻
        """
      Alors le juge des blocs refuse et dit « Il reste 1 étoile à ramasser. »

    Scénario: « Tourner à droite », c'est la droite du robot
      Étant donné le défi de blocs « Va chercher l'étoile »
      Quand le robot joue ce programme :
        """
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        tourner à gauche ↺
        🤖 avancer d'une case
        """
      # après le virage vers le sud, la gauche du robot est l'est : il y a un mur
      Alors le robot s'est arrêté sur l'erreur « Bonk ! Le robot s'est cogné dans un mur : il y avait un mur devant lui. », au bout de 8 pas

  Règle: Répéter raccourcit le programme, et le défi compte les blocs (moteur, sans navigateur)

    Scénario: Le tour du carré en 5 blocs
      Étant donné le défi de blocs « Le tour du carré »
      Quand le robot joue ce programme :
        """
        répéter 4 fois
          répéter 3 fois
            🤖 avancer d'une case
          ⭐ ramasser l'étoile
          tourner à droite ↻
        """
      Alors ce programme compte 5 blocs, sans 🏁
      Et le juge des blocs accepte et dit « Toutes les étoiles sont ramassées, en 36 pas. »

    Scénario: Le même tour sans « répéter » marche, mais avec 20 blocs : refusé
      Étant donné le défi de blocs « Le tour du carré »
      Quand le robot joue ce programme :
        """
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        """
      Alors ce programme compte 20 blocs, sans 🏁
      Et le juge des blocs refuse et dit « Ça marche… mais avec 20 blocs. Le défi : 7 blocs au plus. Le bloc « répéter » peut t'aider. »

  Règle: Quand la grille change à chaque fois, le juge essaie le programme sur d'autres grilles (moteur, sans navigateur)

    Scénario: Ramasser sans regarder : du vide
      Étant donné le défi de blocs « Les étoiles semées »
      Quand le robot joue ce programme :
        """
        répéter 7 fois
          🤖 avancer d'une case
          ⭐ ramasser l'étoile
        """
      Alors le juge des blocs refuse et dit « Il n'y a pas d'étoile sur cette case : le robot a ramassé du vide ! »

    Scénario: Regarder avant de ramasser : réussi sur la grille montrée et sur 40 autres
      Étant donné le défi de blocs « Les étoiles semées »
      Alors le juge des blocs essaie aussi 40 autres grilles pour ce défi
      Quand le robot joue ce programme :
        """
        répéter 7 fois
          🤖 avancer d'une case
          si ici il y a une étoile ⭐
            ⭐ ramasser l'étoile
        """
      Alors le juge des blocs accepte et dit « Toutes les étoiles sont ramassées, en 26 pas. Et ton programme marche aussi sur les 40 autres grilles que j'ai essayées ! »

    Scénario: « Répéter 5 fois » marche dans un couloir de 5 cases, pas dans les autres
      Étant donné le défi de blocs « Le couloir sans fin connue », sur un couloir de 5 cases
      Quand le robot joue ce programme :
        """
        répéter 5 fois
          🤖 avancer d'une case
        ⭐ ramasser l'étoile
        """
      Alors le robot a fini sans erreur : 11 pas, 1 étoile ramassée, la boîte vaut 0
      Et le juge des blocs refuse et dit « Sur cette grille-ci, ça marche. Mais j'ai essayé ton programme sur 8 autres grilles, et sur celle que je te montre maintenant, ça ne marche pas : Bonk ! Le robot s'est cogné dans un mur : il y avait un mur devant lui. »
      Et le juge montre une autre grille, celle où le programme rate

    Scénario: « Tant que devant il y a un passage » marche pour toutes les longueurs
      Étant donné le défi de blocs « Le couloir sans fin connue », sur un couloir de 9 cases
      Quand le robot joue ce programme :
        """
        tant que devant il y a un passage
          🤖 avancer d'une case
        ⭐ ramasser l'étoile
        """
      Alors le juge des blocs accepte et dit « Toutes les étoiles sont ramassées, en 20 pas. Et ton programme marche aussi sur les 8 autres grilles que j'ai essayées ! »

    Scénario: Une boucle sans fin est arrêtée au bout de 400 pas
      Étant donné le défi de blocs « Le couloir sans fin connue », sur un couloir de 5 cases
      Quand le robot joue ce programme :
        """
        tant que ici il n'y a pas d'étoile
          tourner à droite ↻
        ⭐ ramasser l'étoile
        """
      Alors le juge des blocs refuse et dit « Ton programme a déjà fait 400 pas : il tourne en rond ! Une boucle « tant que » dont la condition ne devient jamais fausse ? »

    Scénario: Si… sinon dans un tant que suit le couloir qui tourne, sur 30 autres couloirs aussi
      Étant donné le défi de blocs « Le couloir qui tourne »
      Quand le robot joue ce programme :
        """
        tant que ici il n'y a pas d'étoile
          si devant il y a un passage
            🤖 avancer d'une case
          sinon
            tourner à droite ↻
        ⭐ ramasser l'étoile
        """
      Alors ce programme compte 5 blocs, sans 🏁
      Et le juge des blocs accepte et dit « Toutes les étoiles sont ramassées, en 35 pas. Et ton programme marche aussi sur les 30 autres grilles que j'ai essayées ! »

  Règle: La boîte garde un nombre, et le juge la compare aux cases avancées (moteur, sans navigateur)

    Scénario: Compter ses pas jusqu'au mur
      Étant donné le défi de blocs « Compte tes pas », sur un couloir de 6 cases sans étoile
      Quand le robot joue ce programme :
        """
        tant que devant il y a un passage
          🤖 avancer d'une case
          ajouter +1 à la boîte 📦
        """
      Alors le juge des blocs accepte et dit « Le robot a avancé de 6 cases, et la boîte dit bien 6. Et ton programme marche aussi sur les 8 autres grilles que j'ai essayées ! »

    Scénario: Un « +1 » de trop après la boucle
      Étant donné le défi de blocs « Compte tes pas », sur un couloir de 6 cases sans étoile
      Quand le robot joue ce programme :
        """
        tant que devant il y a un passage
          🤖 avancer d'une case
          ajouter +1 à la boîte 📦
        ajouter +1 à la boîte 📦
        """
      Alors le juge des blocs refuse et dit « Le robot a avancé de 6 cases, mais la boîte dit 7. »

    Scénario: S'arrêter avant le mur ne compte pas
      Étant donné le défi de blocs « Compte tes pas », sur un couloir de 6 cases sans étoile
      Quand le robot joue ce programme :
        """
        🤖 avancer d'une case
        ajouter +1 à la boîte 📦
        """
      Alors le juge des blocs refuse et dit « Le robot ne s'est pas arrêté contre le mur. »

  @navigateur
  Règle: Dans le livre, je pose mes blocs en les touchant, et je lance

    Scénario: Je touche trois blocs de la réserve, puis « ⏭ Un pas » : un seul bloc est fait
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Un programme, c'est une liste d'ordres »
      Alors le titre du bac à sable dit « 📜 Va chercher l'étoile Écris les ordres, dans l'ordre, pour amener le robot sur l'étoile et la ramasser. »
      Et la réserve du robot ne propose pas encore « répéter fois »
      Et le bouton « 🎲 Une autre grille » est caché
      Et la case « 📦 la boîte » est cachée
      Quand je touche 3 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Alors mes blocs comptent 3 blocs, sans 🏁
      Et la case « 🧱 blocs » montre « 3 »
      Quand je touche le bouton « ⏭ Un pas »
      Alors la case « 👣 pas faits » montre « 1 »
      Et le verdict du robot est vide

    Scénario: Mon programme s'arrête trop tôt : pas encore
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Un programme, c'est une liste d'ordres »
      Quand je touche 3 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Et je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🔧 Pas encore. Il reste 1 étoile à ramasser. »
      Et le verdict du robot est rouge : raté
      Et la case « ⭐ ramassées » montre « 0 / 1 »
      Et le défi de blocs « Va chercher l'étoile » n'est pas coché

    Scénario: Je pose les dix blocs en les touchant, et le défi est réussi
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Un programme, c'est une liste d'ordres »
      Quand je touche 3 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Et je touche le bloc « tourner » dans la réserve du robot
      Et je touche 2 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Et je touche le bloc « tourner » dans la réserve du robot
      Et je touche 2 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Et je touche le bloc « ⭐ ramasser l'étoile » dans la réserve du robot
      Alors la case « 🧱 blocs » montre « 10 »
      Quand je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🎉 Défi réussi ! Toutes les étoiles sont ramassées, en 10 pas. »
      Et le verdict du robot est vert : réussi
      Et la case « ⭐ ramassées » montre « 1 / 1 »
      Et le défi de blocs « Va chercher l'étoile » est coché comme réussi
      Et je lis « 🎉 Bravo ! Ton programme a 10 blocs, faits un par un, de haut en bas. » dans la page de gauche

    Scénario: « ⏹ Recommencer » remet le robot au départ sans toucher à mes blocs
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Un programme, c'est une liste d'ordres »
      Quand je touche 2 fois le bloc « 🤖 avancer d'une case » dans la réserve du robot
      Et je touche 2 fois le bouton « ⏭ Un pas »
      Alors la case « 👣 pas faits » montre « 2 »
      Quand je touche le bouton « ⏹ Recommencer »
      Alors la case « 👣 pas faits » montre « 0 »
      Et mes blocs comptent 2 blocs, sans 🏁

  @navigateur
  Règle: Dans le livre, je dis d'abord mon hypothèse, puis le livre montre

    Scénario: « Montre-moi » attend que j'aie verrouillé mon hypothèse
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Un programme, c'est une liste d'ordres »
      Alors mon hypothèse demande « Regarde la grille : combien de blocs (sans compter 🏁) faudra-t-il pour aller ramasser l'étoile ? »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « 🔬 D'abord ton hypothèse (dans la page) : verrouille-la, puis je te montre. »
      Et mes blocs comptent 0 bloc, sans 🏁
      Quand j'écris « 7 » comme hypothèse
      Et je choisis la raison « Une case = un bloc »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 7 blocs. Le résultat : 10 blocs. »
      Et la comparaison de mon hypothèse dit « Avancer 3 fois, tourner, avancer 2 fois, tourner, avancer 2 fois, ramasser. À toi de l'écrire ! »
      Et la règle rappelée sous la comparaison dit « Les cases comptent… mais il faut aussi un bloc pour chaque virage, et un pour ramasser. »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « Le programme est posé. Touche ⏭ Un pas pour le suivre bloc par bloc, ou ▶ Lancer. »
      Et mes blocs comptent 10 blocs, sans 🏁

    Scénario: Répéter : sans « répéter », il faudrait 20 blocs
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Répéter »
      # la réserve : 🏁, avancer, tourner à droite, tourner à gauche, ramasser, répéter
      Alors la réserve du robot propose 6 blocs, dont « répéter fois »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « 4 côtés de 3 cases : 12 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 blocs. Le résultat : 20 blocs. »
      Et la comparaison de mon hypothèse dit « 4 côtés × (3 avancer + 1 ramasser + 1 tourner) = 20 blocs. Avec « répéter », on écrit le côté UNE fois. »
      Et la règle rappelée sous la comparaison dit « 12 pour avancer… plus 4 « ramasser » et 4 « tourner ». »

    Scénario: Répéter : le programme sans « répéter » marche, mais il a trop de blocs
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Répéter »
      Quand ce programme est chargé dans les blocs du robot :
        """
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        🤖 avancer d'une case
        🤖 avancer d'une case
        🤖 avancer d'une case
        ⭐ ramasser l'étoile
        tourner à droite ↻
        """
      Alors la case « 🧱 blocs » montre « 20 / 7 »
      Et la case « 🧱 blocs » est en rouge : trop de blocs
      Quand je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🔧 Pas encore. Ça marche… mais avec 20 blocs. Le défi : 7 blocs au plus. Le bloc « répéter » peut t'aider. »
      Et le défi de blocs « Le tour du carré » n'est pas coché

    Scénario: Si : je crois qu'un programme sans « si » ramasse tout, le robot ramasse du vide
      Étant donné un hasard du navigateur fixé d'avance, pour retrouver la même grille à chaque fois
      Et le livre « Programmer avec des blocs » ouvert à la page « Si : faire seulement quand c'est vrai »
      Alors le bouton « 🎲 Une autre grille » est montré
      Quand je choisis la carte « ⭐ Il ramasse tout, sans erreur » de mon hypothèse
      Et je choisis la raison « 7 cases, 7 ramassages : c'est juste »
      Et je verrouille mon hypothèse
      Alors le verdict du robot finit par dire « 👀 Le programme du livre : Il n'y a pas d'étoile sur cette case : le robot a ramassé du vide ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : ⭐ Il ramasse tout, sans erreur. Ce que fait le robot : 🫙 Il ramasse du vide et s'arrête. »
      Et la règle rappelée sous la comparaison dit « 7 ramassages pour 7 cases, oui… mais il ne regarde pas : sur une case vide, il ramasse du vide. »
      Et mes blocs comptent 0 bloc, sans 🏁

    Scénario: Si : « Montre-moi le piège » pose le programme sans « si », et le livre dit où regarder
      Étant donné un hasard du navigateur fixé d'avance, pour retrouver la même grille à chaque fois
      Et le livre « Programmer avec des blocs » ouvert à la page « Si : faire seulement quand c'est vrai »
      Quand je choisis la carte « 🫙 Il ramasse du vide et s'arrête » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le verdict du robot finit par dire « 👀 Le programme du livre : »
      Quand je touche le bouton « Montre-moi le piège »
      Alors mes blocs comptent 3 blocs, sans 🏁
      Quand je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🔧 Pas encore. Il n'y a pas d'étoile sur cette case : le robot a ramassé du vide ! »
      Et je lis « 🔧 Regarde le bloc allumé quand le robot s'arrête : c'est là que ça coince. » dans la page de gauche

    Scénario: Si : la solution du livre réussit, et le juge l'essaie sur 40 autres couloirs
      Étant donné un hasard du navigateur fixé d'avance, pour retrouver la même grille à chaque fois
      Et le livre « Programmer avec des blocs » ouvert à la page « Si : faire seulement quand c'est vrai »
      Quand ce programme est chargé dans les blocs du robot :
        """
        répéter 7 fois
          🤖 avancer d'une case
          si ici il y a une étoile ⭐
            ⭐ ramasser l'étoile
        """
      Et je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🎉 Défi réussi ! Toutes les étoiles sont ramassées, en »
      Et le verdict du robot finit par dire « Et ton programme marche aussi sur les 40 autres grilles que j'ai essayées ! »
      Et le défi de blocs « Les étoiles semées » est coché comme réussi
      Et je lis « 🎉 Bravo ! Ton programme ne connaît pas la grille à l'avance : il la regarde. » dans la page de gauche

    Scénario: Tant que : je crois qu'un « tant que » finit toujours, le robot tourne en rond
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Tant que : quand on ne sait pas combien de fois »
      Quand je choisis la carte « 🫙 Il ramasse du vide et s'arrête » de mon hypothèse
      Et je choisis la raison « Un « tant que » finit toujours par s'arrêter »
      Et je verrouille mon hypothèse
      Alors le verdict du robot finit par dire « 👀 Le programme du livre : Ton programme a déjà fait 400 pas : il tourne en rond ! Une boucle « tant que » dont la condition ne devient jamais fausse ? »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 🫙 Il ramasse du vide et s'arrête. Ce que fait le robot : 🔄 Il tourne en rond pour toujours. »
      Et la règle rappelée sous la comparaison dit « Seulement si quelque chose dans le C peut rendre la condition fausse. Ici, tourner ne change pas la case : la condition reste vraie pour toujours. »

    Scénario: Si… sinon : sans le « sinon », devant le mur, il ne se passe plus rien
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Si… sinon : choisir entre deux chemins »
      Quand je choisis la carte « 💥 Il se cogne dans un mur » de mon hypothèse
      Et je choisis la raison « Il voit bien qu'il doit tourner »
      Et je verrouille mon hypothèse
      Alors le verdict du robot finit par dire « 👀 Le programme du livre : Ton programme a déjà fait 400 pas : il tourne en rond ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 💥 Il se cogne dans un mur. Ce que fait le robot : 🔄 Il tourne en rond pour toujours. »
      Et la règle rappelée sous la comparaison dit « Un programme ne devine jamais : sans « sinon », devant un mur, il ne fait rien… encore et encore. »

    Scénario: La boîte : le « +1 » hors du « répéter » compte une fois de plus
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « La boîte qui garde un nombre »
      Alors la case « 📦 la boîte » est montrée
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « Il avance 3 fois, donc 3 »
      Et je verrouille mon hypothèse
      Alors le verdict du robot finit par dire « 👀 Le programme du livre : »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 3. Le résultat : 4. »
      Et la règle rappelée sous la comparaison dit « Il avance 3 fois… mais le dernier « +1 » est hors du répéter : il compte une fois de plus. »
      Et la case « 📦 la boîte » montre « 4 »

  @navigateur
  Règle: Les mêmes idées se retrouvent dans chaque atelier à blocs

    Scénario: Le même « si » dans sept ateliers
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Le même si dans chaque atelier »
      Alors les onglets des notions sont : 🏁 Le début ; 🔁 Répéter ; ❓ Si ; ⏳ Tant que ; 📦 La boîte
      Et l'onglet choisi est « ❓ Si », et sa phrase dit « Le bloc « si » : l'intérieur n'est fait que si c'est vrai. Les deux menus : de quoi on parle, puis ce qu'on en dit. »
      Et 7 ateliers sont montrés côte à côte, et « 📜 Ce livre » est marqué comme ce livre
      Et l'atelier « 🐭 La souris qui cherche le fromage » montre le bloc « si devant il y a un passage »
      Et l'atelier « 🧩 Programmer mon processeur » montre le bloc « ❓ si zéro, aller à fin »

    Scénario: « Montre-moi les tant que » : les dés et les machines n'en ont pas
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Le même si dans chaque atelier »
      Quand je touche le bouton « Montre-moi les tant que »
      Alors l'onglet choisi est « ⏳ Tant que », et sa phrase dit « « tant que » regarde la condition, fait l'intérieur, puis regarde encore… et s'arrête dès que c'est faux. »
      Et l'atelier « 🎲 L'atelier à blocs des dés » n'a pas ce bloc, et sa note dit « Pas de « tant que » : un lancer de dés finit toujours. »
      Et l'atelier « 🧪 L'atelier des machines mystères » n'a pas ce bloc, et sa note dit « Pas de « tant que » non plus. »
      Quand je touche l'onglet « 📦 La boîte » des notions
      Alors l'onglet choisi est « 📦 La boîte », et sa phrase dit « Une boîte (les informaticiens disent une variable) garde un nombre. On peut le changer, et le regarder dans un si. »
      Et l'atelier « 🤖 L'atelier du robot » n'a pas ce bloc, et sa note dit « Pas de boîte : ce sont ses capteurs qui disent au robot ce qu'il doit savoir. »

  @navigateur
  Règle: Le bac à sable n'a pas de juge

    Scénario: Dans le bac à sable, « Montre-moi » pose un programme et le robot dit ce qu'il a fait
      Étant donné le livre « Programmer avec des blocs » ouvert à la page « Tu sais maintenant lire leurs blocs »
      Alors le titre du bac à sable dit « 🌟 Le bac à sable Pas de défi : tous les blocs, une grande grille, et tes idées. »
      Quand je touche le bouton « Montre-moi »
      Alors mes blocs comptent 8 blocs, sans 🏁
      Quand je touche le bouton « × 1 »
      Et je touche le bouton « × 2 »
      Et je touche le bouton « ▶ Lancer »
      Alors le verdict du robot finit par dire « 🏁 Programme fini : 1 étoile ramassée, la boîte dit 0. »
