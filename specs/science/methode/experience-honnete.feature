# language: fr
# Rayon Faire de la science, planche « 🔍 La méthode » — « Une expérience honnête » (livre « science/bonne-experience »).
# Code : rayons/science/livres/bonne-experience.js (les 11 pages), rayons/science/methode/jardin.js (le moteur : pots, tirage,
#        défauts, tremblement du hasard), rayons/science/methode/jardin-ui.js (les réglages, le graphique, le juge).

Fonctionnalité: Une expérience honnête : tester un engrais sans se tromper soi-même
  Une publicité promet que l'engrais SuperPousse fait pousser les plantes deux fois plus vite. Je règle une expérience
  sur des pots simulés. Un juge me dit ce qui cloche : pas de témoin, pas de tirage au sort, trop peu de plantes…

  Règle: Le juge des expériences trouve les défauts, du plus grave au moins grave

    Scénario: L'expérience honnête n'a aucun défaut
      Quand le juge des expériences examine : témoin « oui », « 24 » plantes, engrais donné « au hasard (on tire au sort) », eau en plus « non », mesureur qui sait « non »
      Alors le juge fait 0 reproche

    Scénario: Sans témoin, le juge ne parle même pas du tirage au sort : il n'y a rien à comparer
      Quand le juge des expériences examine : témoin « non », « 6 » plantes, engrais donné « celles près de la fenêtre », eau en plus « oui », mesureur qui sait « oui »
      Alors le juge fait 3 reproches
      Et le premier reproche du juge dit « Pas de témoin : toutes les plantes ont l'engrais. »
      Et un des reproches du juge dit « Celui qui mesure sait quelles plantes ont l'engrais. »
      Et un des reproches du juge dit « Seulement 6 plantes : avec si peu, le hasard (une plante un peu plus forte) peut tout changer. »

    Plan du Scénario: Chaque piège a son reproche : <piège>
      Quand le juge des expériences examine : témoin « oui », « <plantes> » plantes, engrais donné « <engrais donné> », eau en plus « <eau> », mesureur qui sait « <sait> »
      Alors le juge fait 1 reproche
      Et un des reproches du juge dit « <reproche> »

      Exemples:
        | piège                 | plantes | engrais donné               | eau | sait | reproche                                                              |
        | le soleil caché       | 24      | celles près de la fenêtre   | non | non  | Les plantes avec engrais sont toutes près de la fenêtre               |
        | les plus grandes      | 24      | les plus grandes            | non | non  | Le groupe engrais part avec de l'avance.                              |
        | je choisis moi-même   | 24      | je choisis moi-même         | non | non  | Seul le hasard ne triche pas.                                         |
        | deux choses à la fois | 24      | au hasard (on tire au sort) | oui | non  | deux choses changent en même temps                                    |
        | le mesureur qui sait  | 24      | au hasard (on tire au sort) | non | oui  | il peut lire la règle un peu plus haut pour elles                     |
        | trop peu de plantes   | 2       | au hasard (on tire au sort) | non | non  | Seulement 2 plantes                                                   |

  Règle: Le hasard fait trembler les résultats : on ne conclut que si l'écart dépasse ce tremblement

    Scénario: Plus il y a de plantes, moins le hasard fait trembler l'écart
      Alors le tremblement du hasard calculé pour 2 plantes va jusqu'à ±6,00 cm
      Et le tremblement du hasard calculé pour 6 plantes va jusqu'à ±3,67 cm
      Et le tremblement du hasard calculé pour 12 plantes va jusqu'à ±2,50 cm
      Et le tremblement du hasard calculé pour 24 plantes va jusqu'à ±2,00 cm

    Scénario: Un écart dans le tremblement ne prouve rien, dans un sens comme dans l'autre
      Alors avec 24 plantes, un écart de 3 cm entre les deux groupes permet de conclure « l'engrais fait pousser plus »
      Et avec 24 plantes, un écart de 0,5 cm entre les deux groupes permet de conclure « on ne voit pas de différence »
      Et avec 24 plantes, un écart de −3 cm entre les deux groupes permet de conclure « l'engrais fait pousser moins »
      Et avec 2 plantes, un écart de 3 cm entre les deux groupes permet de conclure « on ne voit pas de différence »

    Scénario: Le secret de la simulation : la publicité ment, l'engrais sans publicité marche
      Alors dans la simulation, l'engrais « SuperPousse » ajoute en secret 0 cm aux plantes
      Et dans la simulation, l'engrais « l'engrais mystère » ajoute en secret 4 cm aux plantes
      Et la même expérience honnête, relancée avec le même tirage, redonne exactement le même écart

    Scénario: Tricher sans le vouloir : près de la fenêtre, un engrais qui ne fait rien « marche » presque toujours
      Alors sur 100 expériences où un engrais sans effet va aux plantes près de la fenêtre, il a l'air de marcher plus de 80 fois
      Et sur 100 expériences honnêtes avec le même engrais sans effet, il a l'air de marcher moins de 10 fois

  @navigateur
  Règle: À l'écran, le juge commente mon expérience sous le graphique

    Scénario: La première expérience montrée est pleine de défauts, et le juge le dit
      Étant donné le livre de science « Une expérience honnête » ouvert à la page « Est-ce que ça marche vraiment ? »
      Quand je touche le bouton de la page de gauche « Montre-moi »
      Alors je lis dans l'appli du livre : « ⚖ Le juge des expériences : 3 problèmes »
      Et je lis dans l'appli du livre : « Pas de témoin : toutes les plantes ont l'engrais »

    Scénario: Avec 24 pots et un témoin, la moitié des pots reçoit l'engrais
      Étant donné le livre de science « Une expérience honnête » ouvert à la page « Le témoin »
      Alors je lis dans l'appli du livre : « 12 pots sur 24 recevront l'engrais »

  @navigateur
  Règle: Les missions : je lance d'abord, je conclus ensuite, une seule fois

    Scénario: Je ne peux pas conclure avant d'avoir lancé l'expérience
      Étant donné le livre de science « Une expérience honnête » ouvert à la page « Mission 1 : SuperPousse »
      Quand je choisis la carte « SuperPousse fait pousser plus » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit : « Lance d'abord ton expérience : on conclut sur un résultat, pas avant ! »

    Scénario: Mission 1 réussie : une expérience honnête, et une conclusion qui respecte le tremblement du hasard
      Étant donné le livre de science « Une expérience honnête » ouvert à la page « Mission 1 : SuperPousse »
      Quand je touche dans l'appli le bouton « oui, la moitié sans engrais »
      Et je touche dans l'appli le bouton « 24 »
      Et je touche dans l'appli le bouton « au hasard (on tire au sort) »
      Et je touche dans l'appli le bouton « le même pour toutes »
      Et je touche dans l'appli le bouton « 🙈 ne sait pas »
      Et je touche dans l'appli le bouton « ▶ Lancer l'expérience (4 semaines) »
      Alors je lis dans l'appli du livre : « ⚖ Le juge des expériences : expérience honnête ✔ témoin, tirage au sort, une seule chose qui change, mesure en aveugle, 24 plantes. »
      Et je lis dans l'appli du livre : « Le tremblement du hasard, pour 24 plantes, va jusqu'à environ ±2 cm : ton écart (1,7 cm) est dedans »
      Quand je choisis la carte « On ne voit pas de différence » de mon hypothèse
      Et je choisis la raison « L'écart reste dans le tremblement du hasard »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « ✔ C'est la bonne façon de conclure : l'écart (1,7 cm) est dans le tremblement du hasard. »
      Et la comparaison de mon hypothèse dit « Le secret de la simulation : SuperPousse ne fait rien du tout (c'est de l'eau colorée !). »
      Et le trophée « mission-superpousse » de ce livre est gagné

    Scénario: Le défi du tricheur : avec des réglages honnêtes, SuperPousse n'a presque jamais l'air de marcher
      Étant donné le livre de science « Une expérience honnête » ouvert à la page « Le défi du tricheur »
      Quand j'écris « 50 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1 fois sur 100. »
      Et la comparaison de mon hypothèse dit « Quel réglage pourrait donner un avantage caché aux plantes avec engrais ? Le juge sous le graphique dit ce qui cloche. »
