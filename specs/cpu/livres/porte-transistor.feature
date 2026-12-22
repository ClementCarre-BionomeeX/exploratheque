# language: fr
# Livre « Une porte NON avec un transistor » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/porte-transistor.js (le circuit, la table qui se remplit), logique/transistor.js
#        (le transistor, interrupteur commandé), logique/niveaux.js (t-non, t-et, t-ou), logique/bibliotheque.js.

Fonctionnalité: Le transistor, un interrupteur que l'électricité commande
  Quand un petit courant arrive sur sa patte de commande, le transistor laisse passer. Avec une pile,
  une résistance et une LED, un transistor fait une porte NON ; deux transistors font NON-ET ou NON-OU.

  Règle: Le modèle d'interrupteur parfait (moteur, sans navigateur)

    Plan du scénario: La LED selon le branchement et les interrupteurs
      Étant donné le circuit à transistors « <branchement> »
      Quand A vaut <A> et B vaut <B> dans ce circuit
      Alors la LED du circuit est <LED>
      Et le courant passe par <chemin>

      Exemples:
        | branchement                  | A | B | LED      | chemin          |
        | la LED à la file             | 0 | 0 | éteinte  | aucun chemin    |
        | la LED à la file             | 1 | 0 | allumée  | la LED          |
        | la porte NON                 | 0 | 0 | allumée  | la LED          |
        | la porte NON                 | 1 | 0 | éteinte  | les transistors |
        | deux transistors à la file   | 1 | 0 | allumée  | la LED          |
        | deux transistors à la file   | 1 | 1 | éteinte  | les transistors |
        | deux transistors côte à côte | 0 | 0 | allumée  | la LED          |
        | deux transistors côte à côte | 1 | 0 | éteinte  | les transistors |

  @navigateur
  Règle: Dans le livre

    Scénario: Le transistor tout seul : la LED recopie A
      Étant donné le livre « Une porte NON avec un transistor » ouvert à la page « D'abord, le transistor tout seul »
      Alors la LED du circuit de la page est éteinte
      Quand je touche l'interrupteur « A » du circuit à transistors
      Alors la LED du circuit de la page est allumée
      Et je lis « Quand A vaut 1, deux chemins jaunes font le tour » dans la page de gauche

    Scénario: Le monde à l'envers : croire que la LED s'allume quand A envoie du courant
      Étant donné le livre « Une porte NON avec un transistor » ouvert à la page « Le monde à l'envers »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand je choisis la carte « Elle s'allume » de mon hypothèse
      Et je choisis la raison « A envoie du courant, donc la LED reçoit du courant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle s'allume. Ce qui se passe : Elle s'éteint. »
      Et la règle rappelée sous la comparaison dit « A commande le transistor, pas la LED »
      Et la LED du circuit de la page est éteinte
      Et je lis « La LED fait toujours le contraire de A. On vient de fabriquer une porte logique : la porte NON. » dans la page de gauche

    Scénario: Remplir la table de NON débloque la porte NON dans l'atelier
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Une porte NON avec un transistor » ouvert à la page « La table de vérité »
      Alors la table du circuit a 1 ligne remplie sur 2
      Quand je touche l'interrupteur « A » du circuit à transistors
      Alors la table du circuit a 2 lignes remplies sur 2
      Et la bulle du livre dit « 🎁 Table complète ! La porte NON est débloquée dans l'atelier « Le labo de logique ». »
      Et le niveau « NON avec un transistor » est coché comme réussi dans le livre et dans l'arbre du labo

    Scénario: Deux transistors à la file : la LED reste allumée dans 3 réglages sur 4
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Une porte NON avec un transistor » ouvert à la page « À la file : NON-ET »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Un seul transistor ouvert suffit pour le raccourci »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 réglage. Le résultat : 3 réglages. »
      Et la comparaison de mon hypothèse dit « La LED ne s'éteint que dans un seul réglage : A = 1 et B = 1. »
      Et la règle rappelée sous la comparaison dit « À la file, un transistor fermé bloque le chemin, même si l'autre est ouvert. »
      Et la LED du circuit de la page est éteinte
      Quand je touche l'interrupteur « B » du circuit à transistors
      Alors la LED du circuit de la page est allumée
      Quand je touche l'interrupteur « A » du circuit à transistors
      Et je touche l'interrupteur « B » du circuit à transistors
      Alors la table du circuit a 4 lignes remplies sur 4
      Et je lis « 🎁 Les portes NON-ET et ET sont débloquées dans l'atelier. » dans la page de gauche
      Et le niveau « NON-ET et ET avec deux transistors » est coché comme réussi dans le livre et dans l'arbre du labo

    Scénario: Deux transistors côte à côte : un seul ouvert suffit à éteindre la LED
      Étant donné le livre « Une porte NON avec un transistor » ouvert à la page « Côte à côte : NON-OU »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Un seul transistor ouvert suffit pour faire le raccourci »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! La LED ne reste allumée que quand A = 0 et B = 0 : aucun raccourci. »
      Et je lis « C'est la porte NON-OU (« OU, puis on retourne tout »). » dans la page de gauche

    Scénario: Le bilan de la dernière page dit ce qui est débloqué
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Une porte NON avec un transistor » ouvert à la page « Des milliards de petites portes »
      Alors je lis « Ce que tu as débloqué : ⬜ NON avec un transistor · ⬜ NON-ET et ET avec deux transistors · ⬜ NON-OU et OU avec deux transistors » dans l'appli
