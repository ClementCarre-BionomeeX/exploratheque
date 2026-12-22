# language: fr
# Livre « C'est quoi, l'énergie ? » (planche ⚡ L'énergie) : ce qui permet de changer les choses, puis les sept formes.
# Code : rayons/energie/livres/c-est-quoi.js, rayons/energie/formes.js, rayons/energie/particules.js (les billes agitées),
#        rayons/energie/commun.js (avantDeVoir : les commandes grisées et les dessins floutés avant l'hypothèse),
#        commun/hypothese.js.

@navigateur
Fonctionnalité: C'est quoi, l'énergie ?
  Le premier livre du rayon : l'énergie, c'est ce qui permet de changer quelque chose. Elle se cache sous sept formes.

  Règle: Page « Ce qui fait changer les choses » : quatre scènes, une seule où rien ne change

    Scénario: Avant mon hypothèse, les réponses des scènes restent cachées
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Ce qui fait changer les choses »
      Alors mon hypothèse rappelle « L'énergie, c'est ce qui permet de changer quelque chose. »
      Et mon hypothèse demande « Dans laquelle de ces scènes n'y a-t-il aucun changement, donc pas besoin d'énergie ? »
      Et je lis « Quatre petites scènes. Dans trois d'entre elles, quelque chose change : il faut de l'énergie pour ça. » dans l'appli
      Et je ne lis pas « sa température change » dans l'appli
      Et la page de gauche cache encore « Le caillou posé ne change pas : rien ne bouge, rien ne chauffe, rien ne grandit. »

    Scénario: Je choisis le caillou : le livre entoure la scène et dit ce qui change dans les trois autres
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Ce qui fait changer les choses »
      Quand je choisis la carte « Un caillou posé par terre, qui ne bouge pas » de mon hypothèse
      Et je choisis la raison « Là, rien ne change »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un caillou posé par terre, qui ne bouge pas. C'est bien ce qui se passe ! »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Là, rien ne change ». »
      Et la scène « Un caillou posé par terre, qui ne bouge pas » est entourée, et aucune autre
      Et je lis « sa vitesse change » dans l'appli
      Et je lis « sa température change » dans l'appli
      Et je lis « elle grandit, elle fabrique de la matière » dans l'appli
      Et je lis « Remarque le thé : il perd de l'énergie, qui part dans l'air de la pièce. » dans la page de gauche

    Scénario: Je choisis le thé parce que « c'est la plus petite chose » : une surprise, expliquée sans me gronder
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Ce qui fait changer les choses »
      Quand je choisis la carte « Un thé chaud qui refroidit » de mon hypothèse
      Et je choisis la raison « C'est la plus petite chose »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un thé chaud qui refroidit. Ce qui se passe : Un caillou posé par terre, qui ne bouge pas. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « La taille ne compte pas : une fourmi qui marche change de place, elle a besoin d'énergie. Ce qui compte, c'est si quelque chose change. »
      Et la scène « Un caillou posé par terre, qui ne bouge pas » est entourée, et aucune autre
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: Quand je reviens sur la page, mon hypothèse est toujours là, verrouillée
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Ce qui fait changer les choses »
      Quand je choisis la carte « Un caillou posé par terre, qui ne bouge pas » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je tourne les pages jusqu'à « Les formes de l'énergie »
      Et je tourne les pages jusqu'à « Ce qui fait changer les choses »
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et à la question « Dans laquelle de ces scènes », les autres cartes sont grisées
      Et je lis « rien ne change » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

  Règle: Page « Les formes de l'énergie » : je touche une forme pour la découvrir

    Scénario: Sept formes à toucher, aucune choisie au départ
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Les formes de l'énergie »
      Alors je lis « Touche une forme pour la découvrir. » dans l'appli
      Et je lis « 🏃 le mouvement : tout ce qui bouge ; » dans la page de gauche
      Et la page de gauche cite 1 source, toutes vers une révision datée de Wikipédia

    Plan du Scénario: Je touche « <forme> » : l'appli l'explique et donne des exemples
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Les formes de l'énergie »
      Quand je touche la forme d'énergie « <forme> »
      Alors les formes d'énergie entourées sont : <forme>
      Et je lis « <explication> » dans l'appli
      Et je lis « Exemples : <exemples> » dans l'appli

      Exemples:
        | forme      | explication                                                                 | exemples                                                                       |
        | mouvement  | Tout ce qui bouge en a : une balle lancée, le vent, une rivière, toi qui cours. | une voiture qui roule, le vent qui pousse une éolienne.                     |
        | hauteur    | Ce qui est en haut peut tomber, et en tombant il prend de la vitesse.       | l'eau en haut d'un barrage, un skateur en haut de la rampe, une pomme sur sa branche. |
        | chaleur    | Les atomes et les molécules s'agitent : plus c'est chaud, plus ils bougent vite. | un radiateur, une soupe chaude, ton corps à 37 °C.                         |
        | lumière    | La lumière porte de l'énergie par petits grains, les photons.               | les rayons du Soleil, une lampe, un écran.                                     |
        | électrique | Celle que transporte le courant dans les fils.                              | la prise du mur, le câble d'un chargeur.                                       |
        | nucléaire  | Au cœur (le noyau) des atomes. Elle fait briller le Soleil et tourner les centrales nucléaires. | le Soleil, l'uranium d'une centrale.                       |

    Scénario: « Montre-moi l'énergie chimique » choisit la forme à ma place
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Les formes de l'énergie »
      Quand je touche le bouton « Montre-moi l'énergie chimique » de la page de gauche
      Alors les formes d'énergie entourées sont : chimique
      Et je lis « Cachée dans la façon dont les atomes se tiennent la main. Elle se libère quand ils changent de partenaires. » dans l'appli
      Et je lis « Exemples : la nourriture, l'essence, le bois, une pile. » dans l'appli

    Scénario: Toucher une autre forme remplace la première
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Les formes de l'énergie »
      Quand je touche la forme d'énergie « chaleur »
      Et je touche la forme d'énergie « lumière »
      Alors les formes d'énergie entourées sont : lumière
      Et je ne lis pas « un radiateur, une soupe chaude » dans l'appli

  Règle: Page « Hauteur et mouvement » : la balle ne tombe qu'après mon hypothèse

    Scénario: Avant mon hypothèse, le bouton « Lâcher la balle » est grisé
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Hauteur et mouvement »
      Alors le bouton « ⬇️ Lâcher la balle » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « hauteur » : « 2 m »
      Et l'appli de l'énergie affiche « énergie de hauteur » : « 1,96 J »
      Et l'appli de l'énergie affiche « énergie de mouvement » : « 0 J »
      Et la page de gauche cache encore « En tombant, l'énergie de hauteur devient de l'énergie de mouvement. »

    Scénario: Je verrouille « Elle devient du mouvement » : la balle tombe, et toute sa hauteur devient du mouvement
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Hauteur et mouvement »
      Quand je choisis la carte « Elle devient du mouvement » de mon hypothèse
      Et je choisis la raison « Plus elle descend, plus elle va vite »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle devient du mouvement. C'est bien ce qui se passe ! »
      Et le bouton « ⬇️ Lâcher la balle » de l'appli est libéré
      Et l'appli de l'énergie affiche « hauteur » : « 0 m »
      Et l'appli de l'énergie affiche « énergie de hauteur » : « 0 J »
      Et l'appli de l'énergie affiche « énergie de mouvement » : « 1,96 J »
      Et l'appli de l'énergie affiche « total » : « 1,96 J »
      Et je lis « Juste avant de toucher le sol, presque tout est devenu mouvement, et le total ne change pas. » dans la page de gauche

    Scénario: Je pense qu'elle disparaît : le livre annonce l'idée du livre suivant
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Hauteur et mouvement »
      Quand je choisis la carte « Elle disparaît » de mon hypothèse
      Et je choisis la raison « Ce qui n'est plus là est perdu »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle disparaît. Ce qui se passe : Elle devient du mouvement. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « C'est l'idée du livre suivant : l'énergie ne se perd pas, elle change de forme. »

    Scénario: Après la chute, je remonte la balle et je la lâche moi-même
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Hauteur et mouvement »
      Quand je choisis la carte « Elle devient du mouvement » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'appli de l'énergie affiche « hauteur » : « 0 m »
      Quand je touche le bouton « ↺ Remonter » de l'appli
      Alors l'appli de l'énergie affiche « hauteur » : « 2 m »
      Et l'appli de l'énergie affiche « énergie de mouvement » : « 0 J »
      Quand je touche le bouton « ⬇️ Lâcher la balle » de l'appli
      Alors l'appli de l'énergie affiche « énergie de mouvement » : « 1,96 J »

  Règle: Page « La chaleur et la lumière » : les deux tasses restent floutées jusqu'à mon hypothèse

    Scénario: Avant mon hypothèse, les billes des deux tasses sont floutées
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « La chaleur et la lumière »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse demande « Une tasse d'eau à 5 °C, une autre à 80 °C. Dans laquelle les molécules bougent-elles le plus vite ? »
      Et la page de gauche renvoie vers le livre « La lumière et les couleurs » par le lien « La lumière et les couleurs »

    Scénario: Je verrouille « L'eau chaude » : le flou tombe, les billes chaudes filent plus vite
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « La chaleur et la lumière »
      Quand je choisis la carte « L'eau chaude » de mon hypothèse
      Et je choisis la raison « La chaleur, c'est de l'agitation »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : L'eau chaude. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et les billes de l'eau à 80 °C vont plus vite que celles de l'eau à 5 °C
      Et je lis « À droite, l'eau à 80 °C : ses billes filent bien plus vite. » dans la page de gauche

    # CONSTATS energie n° 1 : le texte promet des billes qui « filent bien plus vite » à 80 °C, mais le dessin ne les fait aller que 13 % plus vite (la racine du rapport des kelvins) : à l'œil, les deux tasses se ressemblent.
    @bug
    Scénario: Défaut : à 80 °C, les billes vont à peine plus vite qu'à 5 °C, alors que le texte dit « bien plus vite »
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « La chaleur et la lumière »
      Quand je choisis la carte « L'eau chaude » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors les billes de l'eau à 80 °C ne vont même pas un quart plus vite que celles de l'eau à 5 °C

    Scénario: Je pense que le froid fait trembler les molécules
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « La chaleur et la lumière »
      Quand je choisis la carte « L'eau froide » de mon hypothèse
      Et je choisis la raison « Le froid fait trembler »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : L'eau froide. Ce qui se passe : L'eau chaude. »
      Et la règle rappelée sous la comparaison dit « Toi, tu trembles quand tu as froid, pour te réchauffer ! Mais les molécules, elles, ralentissent dans le froid. »
      Et plus rien n'est flouté dans l'appli de l'énergie

  Règle: Page « Chimique, électrique » : je range huit exemples, puis je vérifie une seule fois

    Scénario: Tant que tout n'est pas rangé, je ne peux pas vérifier
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Chimique, électrique »
      Alors le bouton « 🔒 Je vérifie » de l'appli est grisé
      Quand je range l'exemple « un biscuit » dans la forme « chimique »
      Alors le bouton « 🔒 Je vérifie » de l'appli est grisé
      Et aucune forme n'est encore entourée en vert
      Et la page de gauche cache encore « Un piège : la pile contient de l'énergie chimique, qui devient électrique seulement quand on la branche. »

    Scénario: Je range tout comme les physiciens : 8 sur 8
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Chimique, électrique »
      Quand je range les huit exemples ainsi :
        | un biscuit                           | chimique   |
        | l'essence d'une voiture              | chimique   |
        | le courant dans le fil d'une lampe   | électrique |
        | l'eau tout en haut d'un barrage      | hauteur    |
        | un coureur lancé                     | mouvement  |
        | un rayon de soleil                   | lumière    |
        | un radiateur chaud                   | chaleur    |
        | le cœur d'un atome d'uranium         | nucléaire  |
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « Tu en as rangé 8 sur 8 comme les physiciens. Tous ! La bonne forme est entourée en vert. » dans l'appli
      Et pour l'exemple « un rayon de soleil », la forme entourée en vert est « lumière »
      Et je ne peux plus changer mon rangement : toutes les cases sont grisées
      Et je lis « Et la nourriture aussi est chimique : c'est l'énergie que tu manges ! » dans la page de gauche
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Je range tout dans « chimique » : 2 sur 8, et le livre montre les six autres
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Chimique, électrique »
      Quand je range les huit exemples ainsi :
        | un biscuit                           | chimique |
        | l'essence d'une voiture              | chimique |
        | le courant dans le fil d'une lampe   | chimique |
        | l'eau tout en haut d'un barrage      | chimique |
        | un coureur lancé                     | chimique |
        | un rayon de soleil                   | chimique |
        | un radiateur chaud                   | chimique |
        | le cœur d'un atome d'uranium         | chimique |
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « Tu en as rangé 2 sur 8 comme les physiciens. Les autres : 🔌 le courant dans le fil d'une lampe → électrique ; 🏞️ l'eau tout en haut d'un barrage → hauteur ; 🏃 un coureur lancé → mouvement ; ☀️ un rayon de soleil → lumière ; ♨️ un radiateur chaud → chaleur ; ⚛️ le cœur d'un atome d'uranium → nucléaire. La bonne forme est entourée en vert. » dans l'appli
      Et pour l'exemple « le courant dans le fil d'une lampe », la forme entourée en vert est « électrique »
      Et pour l'exemple « un biscuit », la forme entourée en vert est « chimique »
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: Six bons rangements sur huit comptent comme « proche »
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Chimique, électrique »
      Quand je range les huit exemples ainsi :
        | un biscuit                           | chimique   |
        | l'essence d'une voiture              | chimique   |
        | le courant dans le fil d'une lampe   | électrique |
        | l'eau tout en haut d'un barrage      | hauteur    |
        | un coureur lancé                     | mouvement  |
        | un rayon de soleil                   | lumière    |
        | un radiateur chaud                   | lumière    |
        | le cœur d'un atome d'uranium         | chaleur    |
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « Tu en as rangé 6 sur 8 comme les physiciens. Les autres : ♨️ un radiateur chaud → chaleur ; ⚛️ le cœur d'un atome d'uranium → nucléaire. » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Je peux changer d'avis avant de vérifier : seul le dernier choix compte
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Chimique, électrique »
      Quand je range les huit exemples ainsi :
        | un biscuit                           | chaleur    |
        | l'essence d'une voiture              | chimique   |
        | le courant dans le fil d'une lampe   | électrique |
        | l'eau tout en haut d'un barrage      | hauteur    |
        | un coureur lancé                     | mouvement  |
        | un rayon de soleil                   | lumière    |
        | un radiateur chaud                   | chaleur    |
        | le cœur d'un atome d'uranium         | nucléaire  |
      Et je range l'exemple « un biscuit » dans la forme « chimique »
      Et je touche le bouton « 🔒 Je vérifie » de l'appli
      Alors je lis « Tu en as rangé 8 sur 8 comme les physiciens. » dans l'appli

  Règle: Page « Le cœur des atomes » : d'où vient l'énergie du Soleil ?

    Scénario: Avant mon hypothèse, le dessin de la fusion et de la fission est flouté
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Le cœur des atomes »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse rappelle « L'énergie nucléaire est cachée dans le noyau des atomes, et le Soleil est fait surtout d'hydrogène. »
      Et la page de gauche cache encore « Au centre du Soleil, des petits noyaux d'hydrogène se collent pour en faire de plus gros : c'est la fusion. »

    Scénario: Je verrouille « Des noyaux d'atomes qui se collent » : le dessin se montre
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Le cœur des atomes »
      Quand je choisis la carte « Des noyaux d'atomes qui se collent » de mon hypothèse
      Et je choisis la raison « Il faut une énergie énorme, plus que celle d'un feu : celle des noyaux »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Des noyaux d'atomes qui se collent. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « ☀️ Dans le Soleil : des petits noyaux se collent (fusion) » dans l'appli
      Et je lis « 🏭 Dans une centrale : un gros noyau se casse (fission) » dans l'appli
      Et je lis « Le Soleil ne brûle pas comme un feu de bois : pour brûler, il faudrait de l'oxygène et du bois ou du gaz. » dans la page de gauche

    Scénario: Je pense que le Soleil brûle comme un feu de bois
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « Le cœur des atomes »
      Quand je choisis la carte « Il brûle comme un énorme feu de bois » de mon hypothèse
      Et je choisis la raison « Tout ce qui est très chaud brûle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Il brûle comme un énorme feu de bois. Ce qui se passe : Des noyaux d'atomes qui se collent. »
      Et la règle rappelée sous la comparaison dit « Pour brûler, il faut de l'oxygène et du bois ou du gaz : le Soleil n'en a pas. Il chauffe autrement. »

  Règle: Page « L'énergie était déjà partout » : les renvois vers les autres rayons

    Scénario: Quatre livres déjà lus parlaient d'énergie
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « L'énergie était déjà partout »
      Alors la page de gauche renvoie vers le livre « La lumière et les couleurs » par le lien « La lumière et les couleurs »
      Et la page de gauche renvoie vers le livre « La boîte des composants » par le lien « La boîte des composants »
      Et la page de gauche renvoie vers le livre « Les fiches des espèces » par le lien « fiches des espèces »
      Et la page de gauche renvoie vers le livre « La vie sans soleil » par le lien « La vie sans soleil »
      Et rien n'est flouté ni grisé dans l'appli de l'énergie

    Scénario: « Montre-moi les sept formes » les entoure toutes
      Étant donné le livre « C'est quoi, l'énergie ? » ouvert à la page « L'énergie était déjà partout »
      Quand je touche le bouton « Montre-moi les sept formes » de la page de gauche
      Alors les formes d'énergie entourées sont : mouvement, hauteur, chaleur, lumière, chimique, électrique, nucléaire
