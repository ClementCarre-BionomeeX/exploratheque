# language: fr
# Livre « NON-ET, la porte qui sait tout faire » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/non-et.js, logique/niveaux.js (nand-non, nand-et, nand-ou, oux), logique/jeu.js
#        (le défi dans le livre), logique/plan.js (les gestes), logique/verifier.js (le juge), logique/prediction.js.

Fonctionnalité: NON-ET, la porte qui sait tout faire
  Avec la seule porte NON-ET, on refait un NON, un ET, un OU, puis le OU exclusif, qui devient ma première boîte.
  Dans les trois premiers défis, la réserve ne propose que la porte NON-ET.

  Règle: Chaque défi du livre a un montage que le juge accepte (moteur, sans navigateur)

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « Toutes les lignes de la table sont justes ! »

      Exemples:
        | niveau                |
        | Un NON fait de NON-ET |
        | Un ET fait de NON-ET  |
        | Un OU fait de NON-ET  |
        | Le OU exclusif        |

    Scénario: Le OU exclusif ne s'ouvre qu'après les défis ET et OU en NON-ET, et la porte NON-OU à transistors
      Étant donné le niveau « Le OU exclusif »
      Alors ce niveau s'ouvre après : Un ET fait de NON-ET ; Un OU fait de NON-ET ; NON-OU et OU avec deux transistors
      Et ce niveau donne la boîte « OU-X »

  @navigateur
  Règle: Dans le livre, je monte le défi de mes mains, je prédis, puis le juge essaie toutes les lignes

    Scénario: Défi 1 : une NON-ET dont les deux entrées sont reliées fait un NON
      Étant donné le livre « NON-ET, la porte qui sait tout faire » ouvert à la page « Défi 1 : un NON en NON-ET »
      Alors la réserve du plan propose seulement : NON-ET
      Quand je touche « NON-ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « B » de la porte que je viens de poser
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « S »
      Alors la lampe « S » du plan est allumée
      Quand je bascule l'interrupteur « A » du plan
      Alors la lampe « S » du plan est éteinte
      Quand je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 2 lignes de la table de vérité, combien ton montage va-t-il en réussir ? »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « J'ai essayé moi-même, cas par cas, avec les interrupteurs »
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et le juge du défi dit « 🏅 Niveau réussi ! »
      Et la comparaison de mon hypothèse dit « Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ton montage avant le juge. »
      Et le niveau « Un NON fait de NON-ET » est coché comme réussi dans le livre et dans l'arbre du labo
      Et je lis « 🎉 Une NON-ET dont les deux entrées sont reliées fait un NON ! » dans la page de gauche

    Scénario: Défi 2 : une seule NON-ET ne fait pas un ET, et le juge dit quelle ligne cloche
      Étant donné le livre « NON-ET, la porte qui sait tout faire » ouvert à la page « Défi 2 : un ET en NON-ET »
      Quand je touche « NON-ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de l'interrupteur « B » jusqu'à l'entrée « B » de la porte que je viens de poser
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « S »
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 Avec A = 0, B = 0, S vaut 1 mais devrait valoir 0. »
      Et la table du juge montre 0 ligne juste ✔️ et 4 lignes fausses ✘
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 4 lignes. Le résultat : 0 ligne. »
      Et le niveau « Un ET fait de NON-ET » n'est pas coché comme réussi

    Scénario: Défi 2 : deux NON-ET à la file font un ET
      Étant donné le livre « NON-ET, la porte qui sait tout faire » ouvert à la page « Défi 2 : un ET en NON-ET »
      Quand je touche « NON-ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « A » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de l'interrupteur « B » jusqu'à l'entrée « B » de la porte que je viens de poser
      Et je touche « NON-ET » dans la réserve du plan
      Et je tire un fil de la sortie de la 1re porte posée jusqu'à l'entrée « A » de la 2e porte posée
      Et je tire un fil de la sortie de la 1re porte posée jusqu'à l'entrée « B » de la 2e porte posée
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « S »
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et je lis « 🎉 Deux NON-ET font un ET : le second retourne ce que le premier avait retourné. » dans la page de gauche

    Scénario: Les indices arrivent un par un et ne donnent jamais le montage
      Étant donné le livre « NON-ET, la porte qui sait tout faire » ouvert à la page « Défi 3 : un OU en NON-ET »
      Quand je touche le bouton « 💡 Un indice »
      Alors le défi montre 1 indice
      Quand je touche le bouton « 💡 Un indice »
      Alors le défi montre 2 indices

    Scénario: Le OU exclusif réussi devient ma première boîte
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le OU exclusif » sont réussis avec les montages de référence
      Et le livre « NON-ET, la porte qui sait tout faire » ouvert à la page « Le OU exclusif »
      Alors la bibliothèque du labo n'a pas de boîte « OU-X »
      Quand le montage de référence du niveau « Le OU exclusif » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎁 Ta boîte OU-X est prête : elle t'attend dans la réserve de l'atelier (et des niveaux suivants). »
      Et la boîte « OU-X » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte OU-X est prête. Dans l'atelier, touche-la puis 🔍 Ouvrir : tu retrouveras ton montage dedans. » dans la page de gauche
      Quand je tourne les pages jusqu'à « Pourquoi des boîtes ? »
      Alors je lis « 🎁 Ta boîte OU-X est dans ta bibliothèque » dans l'appli
