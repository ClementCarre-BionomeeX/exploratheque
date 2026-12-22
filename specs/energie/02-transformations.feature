# language: fr
# Livre « Rien ne se perd, tout se transforme » (planche ⚡ L'énergie) : la conservation de l'énergie, la chaîne du
# Soleil au vélo, les convertisseurs à relier, la rampe du skateur (sans puis avec frottement), le premier principe.
# Code : rayons/energie/livres/transformations.js, rayons/energie/calculs.js (rampe), rayons/energie/commun.js,
#        commun/hypothese.js (noterHypothese pour les deux pages « je vérifie une seule fois »).

@navigateur
Fonctionnalité: Rien ne se perd, tout se transforme
  L'énergie ne peut être ni créée ni détruite : elle change de forme, de maillon en maillon.

  Règle: Page « L'énergie ne disparaît jamais » : où va l'électricité d'une lampe ?

    Scénario: Avant mon hypothèse, les deux flèches qui sortent de la lampe sont floutées
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « L'énergie ne disparaît jamais »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse rappelle « L'énergie ne peut être ni créée ni détruite. »
      Et mon hypothèse demande « Une lampe reste allumée une heure. L'énergie électrique qu'elle a reçue, où est-elle ensuite ? »
      Et la page de gauche renvoie vers le livre « Les matériaux des Anciens » par le lien « Les matériaux des Anciens »
      Et la page de gauche cite 2 sources, toutes vers une révision datée de Wikipédia

    Scénario: Je verrouille « Devenue lumière et chaleur » : les flèches se montrent
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « L'énergie ne disparaît jamais »
      Quand je choisis la carte « Devenue lumière et chaleur » de mon hypothèse
      Et je choisis la raison « Elle ne peut pas disparaître, elle change de forme »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Devenue lumière et chaleur. C'est bien ce qui se passe ! »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Elle ne peut pas disparaître, elle change de forme ». »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « À la fin, toute l'énergie est encore là : elle a réchauffé la pièce, un tout petit peu. » dans la page de gauche

    Scénario: Je pense qu'elle est restée dans la lampe, parce que la lampe est chaude
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « L'énergie ne disparaît jamais »
      Quand je choisis la carte « Restée dans la lampe » de mon hypothèse
      Et je choisis la raison « Une lampe allumée est chaude »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Restée dans la lampe. Ce qui se passe : Devenue lumière et chaleur. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « Bien vu, la chaleur en est une partie. Mais elle ne reste pas dans la lampe : elle part dans la pièce. »

  Règle: Page « Une chaîne de transformations » : six étapes à remettre dans l'ordre, vérifiées une seule fois

    Scénario: Les six étapes sont mélangées, et je ne peux pas vérifier une chaîne incomplète
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Une chaîne de transformations »
      Alors je lis « Touche les étapes dans l'ordre, du début à la fin. » dans l'appli
      Et ma chaîne est encore vide
      Et le bouton « 🔒 Je vérifie » de l'appli est grisé
      Quand je pose dans ma chaîne, dans cet ordre : Soleil → blé qui pousse → pain
      Alors ma chaîne montre : Soleil → blé qui pousse → pain
      Et dans la palette, « pain » est grisé
      Et dans la palette, « muscles » peut être touché
      Et le bouton « 🔒 Je vérifie » de l'appli est grisé

    Scénario: La bonne chaîne, du Soleil à la chaleur des freins
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Une chaîne de transformations »
      Quand je pose dans ma chaîne, dans cet ordre : Soleil → blé qui pousse → pain → muscles → vélo qui roule → freins et air tièdes
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « 6 étapes sur 6 à la bonne place. La chaîne : ☀️ Soleil (nucléaire) → 🌾 blé qui pousse (lumière) → 🍞 pain (chimique) → 💪 muscles (chimique) → 🚲 vélo qui roule (mouvement) → 🌡️ freins et air tièdes (chaleur). » dans l'appli
      Et aucun maillon de ma chaîne n'est marqué en rouge
      Et je lis « tes muscles le transforment en mouvement, et à la fin… les freins et l'air frottent : tout finit en chaleur. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Du chaud vers le froid : l'entropie » par le lien « Du chaud vers le froid »
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: J'inverse le pain et le blé : quatre étapes à leur place, les deux autres en rouge
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Une chaîne de transformations »
      Quand je pose dans ma chaîne, dans cet ordre : Soleil → pain → blé qui pousse → muscles → vélo qui roule → freins et air tièdes
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « 4 étapes sur 6 à la bonne place. » dans l'appli
      Et dans ma chaîne, les maillons marqués en rouge sont : pain ; blé qui pousse
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Toute la chaîne à l'envers : aucune étape à sa place, et plus moyen de recommencer
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Une chaîne de transformations »
      Quand je pose dans ma chaîne, dans cet ordre : freins et air tièdes → vélo qui roule → muscles → pain → blé qui pousse → Soleil
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « 0 étape sur 6 à la bonne place. » dans l'appli
      Et le bouton « 🔒 Je vérifie » de l'appli est grisé
      Et le bouton « ↺ Recommencer » de l'appli est grisé
      Et toute la palette est grisée : je ne peux plus changer ma chaîne
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: Avant de vérifier, « Recommencer » vide ma chaîne
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Une chaîne de transformations »
      Quand je pose dans ma chaîne, dans cet ordre : muscles → pain
      Et je touche le bouton « ↺ Recommencer » de l'appli
      Alors ma chaîne est encore vide
      Et dans la palette, « muscles » peut être touché

  Règle: Page « Les convertisseurs » : chaque maillon doit recevoir la forme que le précédent donne

    Scénario: Défi 1 : de la lumière à la hauteur, avec panneau, moteur et treuil
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Alors je lis « Défi 1 sur 3. Avec la lumière du Soleil, monter un seau (de la hauteur). » dans l'appli
      Et je lis « Départ : 💡 lumière · arrivée : 🏔️ hauteur » dans l'appli
      Et le bouton « 🔒 Je vérifie ma chaîne » de l'appli est grisé
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → moteur → treuil qui monte un seau
      Alors ma chaîne montre : lumière → panneau solaire → moteur → treuil qui monte un seau
      Quand je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « ✅ Ta chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. » dans l'appli
      Et je ne lis pas « Une autre chaîne possible » dans l'appli
      Et la réussite « conv-0 » est notée dans le livre
      Et je lis « La batterie ne garde pas l'électricité : elle la change en énergie chimique, puis la rend en électricité quand on s'en sert. » dans la page de gauche
      Et toute la palette est grisée : je ne peux plus changer ma chaîne

    Scénario: Une chaîne plus longue marche aussi, et le livre montre la sienne
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → batterie (charger) → batterie (utiliser) → moteur → treuil qui monte un seau
      Alors dans la palette, « lampe » est grisé
      Quand je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « ✅ Ta chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. (Une autre chaîne possible : 🔆 → ⚙️ → 🪝.) » dans l'appli
      Et la réussite « conv-0 » est notée dans le livre

    Scénario: Je commence par une lampe : le livre dit où la chaîne casse
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je pose dans ma chaîne, dans cet ordre : lampe → moteur
      Et je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « La chaîne casse au 💡 lampe : il attend de l'énergie électrique, mais il reçoit de l'énergie lumière. Une chaîne qui marche : 🔆 panneau solaire → ⚙️ moteur → 🪝 treuil qui monte un seau. » dans l'appli
      Et la réussite « conv-0 » n'est pas notée dans le livre
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: Ma chaîne s'accroche bien, mais s'arrête au mouvement
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → moteur
      Et je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « Chaque maillon s'accroche bien, mais à la fin on a de l'énergie mouvement, pas hauteur. Une chaîne qui marche : 🔆 panneau solaire → ⚙️ moteur → 🪝 treuil qui monte un seau. » dans l'appli
      Et la réussite « conv-0 » n'est pas notée dans le livre

    Scénario: « enlever » retire le dernier maillon posé
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Alors dans la palette, « enlever » est grisé
      Quand je pose dans ma chaîne, dans cet ordre : panneau solaire → lampe
      Et j'enlève le dernier maillon de ma chaîne
      Alors ma chaîne montre : lumière → panneau solaire

    Scénario: Les trois défis tournent en rond, et le livre se souvient du défi en cours
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je touche le bouton « Défi suivant ▶ » de l'appli
      Alors je lis « Défi 2 sur 3. En pédalant (du mouvement), allumer le phare du vélo (de la lumière). » dans l'appli
      Quand je recharge la page
      Et le livre est mis à la page « Les convertisseurs »
      Alors je lis « Défi 2 sur 3. » dans l'appli
      Quand je touche le bouton « Défi suivant ▶ » de l'appli
      Alors je lis « Défi 3 sur 3. Garder la lumière du jour pour s'éclairer la nuit (encore de la lumière), en passant par une batterie. » dans l'appli
      Quand je touche le bouton « Défi suivant ▶ » de l'appli
      Alors je lis « Défi 1 sur 3. » dans l'appli

    Scénario: Défi 2 : la dynamo et la lampe
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je touche le bouton « Défi suivant ▶ » de l'appli
      Et je pose dans ma chaîne, dans cet ordre : dynamo de vélo → lampe
      Et je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « ✅ Ta chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. » dans l'appli
      Et la réussite « conv-1 » est notée dans le livre

    Scénario: Défi 3 : passer par la batterie, qui change l'électricité en énergie chimique
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je touche 2 fois le bouton « Défi suivant ▶ » de l'appli
      Et je pose dans ma chaîne, dans cet ordre : panneau solaire → batterie (charger) → batterie (utiliser) → lampe
      Et je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors je lis « ✅ Ta chaîne marche : chaque convertisseur reçoit la forme que le précédent donne. » dans l'appli
      Et la réussite « conv-2 » est notée dans le livre

    Scénario: « Montre-moi une chaîne qui marche » pose la chaîne du livre
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je touche le bouton « Montre-moi une chaîne qui marche » de la page de gauche
      Alors ma chaîne montre : lumière → panneau solaire → moteur → treuil qui monte un seau
      Et la réussite « conv-0 » n'est pas notée dans le livre

    # CONSTATS energie n° 2 : après « Montre-moi une chaîne qui marche », « Je vérifie ma chaîne » note le défi comme réussi et l'hypothèse comme proche, alors que c'est le livre qui a donné la réponse.
    @bug
    Scénario: Défaut : la chaîne montrée par le livre, une fois vérifiée, compte comme ma réussite
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Les convertisseurs »
      Quand je touche le bouton « Montre-moi une chaîne qui marche » de la page de gauche
      Et je touche le bouton « 🔒 Je vérifie ma chaîne » de l'appli
      Alors la réussite « conv-0 » est notée dans le livre
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

  Règle: Page « La rampe du skateur » : sans frottement, il remonte à la même hauteur

    Scénario: Avant mon hypothèse, le skateur attend en haut, le bouton est grisé
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « La rampe du skateur »
      Alors le bouton « 🛹 Lâcher le skateur » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « hauteur » : « 2,55 m »
      Et l'appli de l'énergie affiche « 🟦 hauteur » : « 750 J »
      Et l'appli de l'énergie affiche « 🟧 mouvement » : « 0 J »
      Et je lis « Modèle : un skateur de 30 kg sur une rampe en arc de cercle de 4 m de rayon, lâché à 2,55 m de haut. » dans l'appli
      Et mon hypothèse demande « Sans frottement, jusqu'où le skateur remonte-t-il de l'autre côté ? »

    # CONSTATS energie n° 3 : sur cette page (sans curseur de frottement), le mot « null » est écrit dans l'appli, entre les boutons et la note sur le modèle.
    @bug
    Scénario: Défaut : le mot « null » est écrit dans l'appli de la rampe sans frottement
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « La rampe du skateur »
      Alors je lis « ↺ Remettre en haut null Modèle : un skateur de 30 kg » dans l'appli

    Scénario: Je verrouille « À la même hauteur » : il descend, remonte en face, et aucune chaleur n'apparaît
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « La rampe du skateur »
      Quand je choisis la carte « À la même hauteur » de mon hypothèse
      Et je choisis la raison « Toute sa vitesse redevient de la hauteur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : À la même hauteur. C'est bien ce qui se passe ! »
      Et le bouton « 🛹 Lâcher le skateur » de l'appli est libéré
      Et l'appli de l'énergie finit par afficher pour « hauteur » un nombre inférieur à 0,5
      Et l'appli de l'énergie finit par afficher pour « hauteur » un nombre supérieur à 2,5
      Et l'appli de l'énergie affiche « 🟥 chaleur » : « 0 J »
      Et l'appli de l'énergie affiche « total » : « 750 J »
      Et je lis « Sans frottement, il remonte exactement à la hauteur du départ, puis redescend, et recommence pour toujours. » dans la page de gauche

    Scénario: Je pense que l'élan le fait monter plus haut
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « La rampe du skateur »
      Quand je choisis la carte « Plus haut, grâce à l'élan » de mon hypothèse
      Et je choisis la raison « L'élan ajoute de l'énergie »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus haut, grâce à l'élan. Ce qui se passe : À la même hauteur. »
      Et la règle rappelée sous la comparaison dit « L'élan, c'est l'énergie de mouvement… qui venait de la hauteur. Il ne peut pas rendre plus qu'il n'a reçu. »

    Scénario: « Remettre en haut » arrête le skateur et le replace au départ
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « La rampe du skateur »
      Quand je choisis la carte « À la même hauteur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'appli de l'énergie finit par afficher pour « hauteur » un nombre inférieur à 0,5
      Quand je touche le bouton « ↺ Remettre en haut » de l'appli
      Alors l'appli de l'énergie affiche « hauteur » : « 2,55 m »
      Et l'appli de l'énergie affiche « 🟧 mouvement » : « 0 J »

  Règle: Page « Avec du frottement » : l'énergie qui manque est devenue de la chaleur

    Scénario: Avant mon hypothèse, le bouton et le curseur de frottement sont grisés
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Avec du frottement »
      Alors le bouton « 🛹 Lâcher le skateur » de l'appli attend mon hypothèse : il est grisé
      Et le curseur « Frottement » de l'appli attend mon hypothèse : il est grisé
      Et je lis « 🧽 Frottement : 8 » dans l'appli

    Scénario: Je verrouille « est devenue de la chaleur » : la barre rouge grandit, le total ne bouge pas
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Avec du frottement »
      Quand je choisis la carte « est devenue de la chaleur » de mon hypothèse
      Et je choisis la raison « L'énergie ne peut pas disparaître »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : est devenue de la chaleur. C'est bien ce qui se passe ! »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « L'énergie ne peut pas disparaître ». »
      Et le curseur « Frottement » de l'appli est libéré
      Et l'appli de l'énergie finit par afficher pour « 🟥 chaleur » un nombre supérieur à 200
      Et dans l'appli de l'énergie, « 🟦 hauteur + 🟧 mouvement + 🟥 chaleur » font ensemble « total »
      Et l'appli de l'énergie affiche « total » : « 750 J »
      Et je lis « Le skateur remonte de moins en moins haut. L'énergie qui manque est devenue de la chaleur (la barre rouge) » dans la page de gauche

    Scénario: Je pense que l'énergie a disparu pour de bon
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Avec du frottement »
      Quand je choisis la carte « a disparu pour de bon » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : a disparu pour de bon. Ce qui se passe : est devenue de la chaleur. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « La règle qui aide ici : « Frotte tes mains : elles chauffent ». »

    Scénario: Après mon hypothèse, je change le frottement : le skateur repart d'en haut
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Avec du frottement »
      Quand je choisis la carte « est devenue de la chaleur » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Frottement » de l'appli sur 20
      Alors je lis « 🧽 Frottement : 20 » dans l'appli
      Et l'appli de l'énergie affiche « hauteur » : « 2,55 m »
      Et l'appli de l'énergie affiche « 🟥 chaleur » : « 0 J »

  Règle: Page « Le premier principe » : la roue qui tournerait toute seule

    Scénario: Je verrouille « Non, jamais » : le livre nomme le premier principe
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Le premier principe »
      Alors mon hypothèse rappelle « L'énergie ne peut pas être créée. »
      Et la page de gauche cache encore « Le moindre frottement arrête la roue. »
      Quand je choisis la carte « Non, jamais » de mon hypothèse
      Et je choisis la raison « L'électricité devrait venir de nulle part »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, jamais. C'est bien ce qui se passe ! »
      Et je lis « Impossible : une telle machine ne respecterait pas le premier principe » dans la page de gauche
      Et je lis « Les boules du côté long sont plus loin de l'axe… mais il y en a moins de ce côté-là, et tout s'équilibre. » dans la page de gauche

    Scénario: Je pense que personne n'a encore trouvé comment faire
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Le premier principe »
      Quand je choisis la carte « Oui, si elle est bien faite » de mon hypothèse
      Et je choisis la raison « Personne n'a encore trouvé comment »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, si elle est bien faite. Ce qui se passe : Non, jamais. »
      Et la règle rappelée sous la comparaison dit « Ce n'est pas qu'on n'a pas trouvé : la règle de conservation dit que c'est impossible. »

    Scénario: Joule, ses roues dans l'eau, et le nom du principe
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Le premier principe »
      Alors je lis « Il publie ses expériences sur les transformations d'énergie en 1843 » dans la page de gauche
      Et je lis « environ 4,19 joules pour une calorie » dans la page de gauche
      Et je lis « s'appelle le premier principe de la thermodynamique » dans la page de gauche
      Et je lis « Pendant des siècles, des inventeurs ont dessiné des roues comme celle-ci » dans l'appli

  Règle: Page « Alors, pourquoi « économiser » l'énergie ? » : la rampe est libre, sans hypothèse

    Scénario: « Montre-moi la rampe avec beaucoup de frottement » : presque tout finit en chaleur
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Alors, pourquoi « économiser » l'énergie ? »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Et je lis « 🧽 Frottement : 0 » dans l'appli
      Quand je touche le bouton « Montre-moi la rampe avec beaucoup de frottement » de la page de gauche
      Alors je lis « 🧽 Frottement : 30 » dans l'appli
      Et l'appli de l'énergie finit par afficher pour « 🟥 chaleur » un nombre supérieur à 700
      Et l'appli de l'énergie affiche « total » : « 750 J »

    Scénario: La page renvoie vers les deux livres qui expliquent la chaleur « moins utile »
      Étant donné le livre « Rien ne se perd, tout se transforme » ouvert à la page « Alors, pourquoi « économiser » l'énergie ? »
      Alors la page de gauche renvoie vers le livre « Où va l'énergie perdue ? » par le lien « Où va l'énergie perdue ? »
      Et la page de gauche renvoie vers le livre « L'énergie de bonne qualité » par le lien « L'énergie de bonne qualité »
