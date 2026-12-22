# language: fr
# Livre « L'énergie de bonne qualité » (planche 🔥 Les lois de la chaleur) : pourquoi on « consomme » une énergie
# qui ne se perd pas ; l'échelle de la qualité, le thé et la baignoire, le moteur qui ne tourne pas à 20 °C partout,
# le bateau qui voudrait pomper la chaleur de la mer.
# Code : rayons/energie/livres/qualite.js, rayons/energie/moteur.js (le moteur à chaleur et ses deux curseurs),
#        rayons/energie/calculs.js (chaufferEau, carnot), commun/hypothese.js.

@navigateur
Fonctionnalité: L'énergie de bonne qualité
  L'énergie se conserve, mais elle descend toute seule vers la chaleur tiède, dont on ne sait plus rien faire.

  Règle: Page « Une énergie qui ne se perd pas… et qu'on consomme » : la batterie vidée

    Scénario: L'échelle de la qualité se lit tout de suite
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Une énergie qui ne se perd pas… et qu'on consomme »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Et je lis « ⚡ électricité, 🏃 mouvement, 🏔️ hauteur » dans l'appli
      Et je lis « 🌡️ chaleur tiède (20 °C, partout) » dans l'appli
      Et je lis « L'énergie descend l'échelle toute seule (la flèche). Pour la remonter, il faut une machine… qui en fait descendre encore plus ailleurs. » dans l'appli
      Et mon hypothèse rappelle « L'énergie ne peut être ni créée ni détruite. »

    Scénario: Je verrouille « est dans la pièce, en chaleur tiède »
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Une énergie qui ne se perd pas… et qu'on consomme »
      Quand je choisis la carte « est dans la pièce, en chaleur tiède » de mon hypothèse
      Et je choisis la raison « Elle ne peut pas disparaître ; les appareils finissent tous par chauffer »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : est dans la pièce, en chaleur tiède. C'est bien ce qui se passe ! »
      Et je lis « Elle n'a pas disparu, elle est descendue l'échelle de droite. » dans la page de gauche

    Scénario: Je pense qu'elle a disparu, puisque la batterie est vide
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Une énergie qui ne se perd pas… et qu'on consomme »
      Quand je choisis la carte « a disparu » de mon hypothèse
      Et je choisis la raison « Vide veut dire qu'il n'y a plus rien »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : a disparu. Ce qui se passe : est dans la pièce, en chaleur tiède. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « Il n'y a plus rien dans la batterie, oui. Mais l'énergie est passée ailleurs. »

  Règle: Page « Concentrée ou éparpillée » : la baignoire tiède contient cent fois plus de chaleur que le thé

    Scénario: Avant mon hypothèse, les deux énergies ne sont pas montrées
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Concentrée ou éparpillée »
      Alors l'appli de l'énergie affiche « 🍵 250 g à 80 °C » : « chaud »
      Et l'appli de l'énergie affiche « 🛁 150 L à 30 °C » : « tiède »
      Et l'appli de l'énergie n'affiche pas encore « 🛁 baignoire »
      Et je lis « Réglages : pièce à 20 °C, tasse de 250 g, baignoire de 150 L. On compte la chaleur au-dessus de celle de la pièce. » dans l'appli

    Scénario: Je verrouille « La baignoire, bien plus grosse » : les joules se montrent
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Concentrée ou éparpillée »
      Quand je choisis la carte « La baignoire, bien plus grosse » de mon hypothèse
      Et je choisis la raison « 600 fois plus d'eau, 6 fois moins de degrés en plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : La baignoire, bien plus grosse. C'est bien ce qui se passe ! »
      Et l'appli de l'énergie affiche « 🍵 thé » : « 62,8 kJ »
      Et l'appli de l'énergie affiche « 🛁 baignoire » : « 6,3 millions de J »
      Et je lis « Par rapport à la pièce, le thé a 62,8 kJ de chaleur en plus ; la baignoire, 6,3 millions de J : environ 100 fois plus ! » dans la page de gauche
      Et je lis « Pourtant, tu ne peux pas faire de thé avec l'eau du bain. » dans la page de gauche

    Scénario: Je pense que le plus chaud a le plus d'énergie
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Concentrée ou éparpillée »
      Quand je choisis la carte « La tasse de thé, bien plus chaude » de mon hypothèse
      Et je choisis la raison « Le plus chaud a le plus d'énergie »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : La tasse de thé, bien plus chaude. Ce qui se passe : La baignoire, bien plus grosse. »
      Et la règle rappelée sous la comparaison dit « Chaud ne veut pas dire beaucoup : une étincelle est très chaude, mais minuscule. »

  Règle: Page « La chaleur à 20 °C ne fait rien tourner » : il faut du chaud et du froid

    Scénario: Avant mon hypothèse, le moteur est flouté et ses deux curseurs sont grisés
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « La chaleur à 20 °C ne fait rien tourner »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et le curseur « Température de la source chaude » de l'appli attend mon hypothèse : il est grisé
      Et le curseur « Température de la source froide » de l'appli attend mon hypothèse : il est grisé

    Scénario: Je verrouille « Non, pas du tout » : la roue ne bouge pas
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « La chaleur à 20 °C ne fait rien tourner »
      Quand je choisis la carte « Non, pas du tout » de mon hypothèse
      Et je choisis la raison « La chaleur ne coule que du chaud vers le froid : ici, rien ne coule »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, pas du tout. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et l'appli de l'énergie affiche « chaud » : « 20 °C = 293,15 K »
      Et l'appli de l'énergie affiche « froid » : « 20 °C = 293,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 0 % »
      Et la roue du moteur à chaleur ne tourne pas
      Et je lis « La roue ne bouge pas. Un moteur à chaleur a besoin d'un côté chaud et d'un côté froid. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Le moteur à chaleur de Carnot » par le lien « Le moteur à chaleur de Carnot »

    Scénario: Je pense « Oui, l'air est plein d'énergie »
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « La chaleur à 20 °C ne fait rien tourner »
      Quand je choisis la carte « Oui, l'air est plein d'énergie » de mon hypothèse
      Et je choisis la raison « Il y a de l'énergie, donc elle peut servir »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, l'air est plein d'énergie. Ce qui se passe : Non, pas du tout. »
      Et la règle rappelée sous la comparaison dit « Il y a beaucoup d'énergie, oui ! Mais elle est partout pareille : rien ne la fait couler à travers le moteur. »

    Scénario: Après mon hypothèse, je monte le curseur du chaud : la roue se met à tourner
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « La chaleur à 20 °C ne fait rien tourner »
      Quand je choisis la carte « Non, pas du tout » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le curseur « Température de la source chaude » de l'appli est libéré
      Quand je règle le curseur « Température de la source chaude » de l'appli sur 300
      Alors l'appli de l'énergie affiche « chaud » : « 300 °C = 573,15 K »
      Et l'appli de l'énergie affiche « rendement maximal » : « 48,9 % »
      Et la roue du moteur à chaleur tourne
      Et la roue du moteur à chaleur tourne plus vite à 300 °C qu'à 60 °C de source chaude

  Règle: Page « Le bateau qui pompe la mer » : interdit par le second principe

    Scénario: Je verrouille « Non, impossible »
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Le bateau qui pompe la mer »
      Alors je lis « mer à 15 °C partout » dans l'appli
      Quand je choisis la carte « Non, impossible » de mon hypothèse
      Et je choisis la raison « Il lui faudrait un endroit plus froid où rejeter de la chaleur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, impossible. C'est bien ce qui se passe ! »
      Et je lis « Ce serait une machine à mouvement perpétuel « de la seconde espèce », interdite par le second principe [source]. » dans la page de gauche

    Scénario: Je pense « Oui, l'énergie vient de la mer » : le premier principe est content, le second bloque
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Le bateau qui pompe la mer »
      Quand je choisis la carte « Oui, l'énergie vient de la mer » de mon hypothèse
      Et je choisis la raison « L'énergie viendrait de nulle part »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, l'énergie vient de la mer. Ce qui se passe : Non, impossible. »
      Et la règle rappelée sous la comparaison dit « Non : elle vient de la mer, le premier principe est content. C'est le second qui bloque. »

  Règle: Page « Ce qu'il faut retenir »

    Scénario: Les deux principes, et « Montre-moi où finit toute l'énergie »
      Étant donné le livre « L'énergie de bonne qualité » ouvert à la page « Ce qu'il faut retenir »
      Alors je lis « 2️⃣ Second principe : toute seule, elle descend l'échelle de qualité, elle s'éparpille, l'entropie grandit ; » dans la page de gauche
      Et la page de gauche renvoie vers le livre « La vie et la flèche du temps » par le lien « La vie et la flèche du temps »
      Quand je touche le bouton « Montre-moi où finit toute l'énergie » de la page de gauche
      Alors je lis « 🌡️ chaleur tiède (20 °C, partout) » dans l'appli
      Et la marche « 🌡️ chaleur tiède (20 °C, partout) » de l'échelle de la qualité est mise en avant, les autres pâlies
