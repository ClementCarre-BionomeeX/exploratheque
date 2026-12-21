# language: fr
# Livre « La lumière et les couleurs » (rayon Atomes, planche « 🌈 La lumière »).
# Code décrit : rayons/atomes/livres/lumiere-couleurs.js (prisme, arc-en-ciel à ranger, règle en nanomètres,
# lampes et objets, écran, peintures, flammes, LED, silicium, trois façons d'être coloré),
# rayons/atomes/lumiere/calculs.js et faits.js.
@navigateur
Fonctionnalité: La lumière et les couleurs — du prisme de Newton aux LED
  La lumière blanche cache toutes les couleurs. Je la sépare, je range l'arc-en-ciel,
  j'éclaire des objets, je mélange des lumières puis des peintures.

  Règle: La lumière blanche, c'est toutes les couleurs ensemble

    Scénario: Un prisme sépare les couleurs, un deuxième les rassemble
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Une lumière pleine de couleurs »
      Alors l'appli de droite dit « Allume la lampe : elle envoie une lumière blanche, comme celle du Soleil. »
      Quand je touche « 🔦 Allumer la lampe »
      Alors l'appli de droite dit « et ressort en couleurs, du rouge (le moins dévié) au violet (le plus dévié). »
      Quand je touche « ➕ Un 2e prisme, à l'envers »
      Alors l'appli de droite dit « Les couleurs se rassemblent… et redonnent du blanc ! La lumière blanche, c'est toutes les couleurs ensemble. »
      Et l'appli de droite dit « ➖ Enlever le 2e prisme »

    Scénario: Je range l'arc-en-ciel dans le bon ordre
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « L'arc-en-ciel »
      Quand je range les couleurs de l'arc dans l'ordre « rouge, orange, jaune, vert, bleu-vert, bleu, violet »
      Et je touche « 🔒 Je vérifie mon arc »
      Alors l'appli de droite dit « Ton arc : rouge, orange, jaune, vert, bleu-vert, bleu, violet. »
      Et l'appli de droite dit « 🌈 Exactement l'ordre des gouttes de pluie ! »
      Et « 📒 Tes hypothèses » a noté 1 hypothèse

    Scénario: À l'envers, c'est l'ordre du deuxième arc
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « L'arc-en-ciel »
      Quand je range les couleurs de l'arc dans l'ordre « violet, bleu, bleu-vert, vert, jaune, orange, rouge »
      Et je touche « 🔒 Je vérifie mon arc »
      Alors l'appli de droite dit « 1 couleur sur 7 à la bonne place. »
      Et l'appli de droite dit « Tu l'as fait à l'envers : c'est l'ordre du deuxième arc, le pâle ! Dans l'arc principal, le rouge est dehors. »

  Règle: Chaque couleur a sa longueur d'onde, en nanomètres

    # @bug (voir CONSTATS.md, C10) : la règle affiche déjà « 530 nanomètres : du vert. » et son curseur
    # reste libre AVANT que j'aie verrouillé mon hypothèse sur le vert : la réponse est sous mes yeux.
    @bug
    Scénario: Le vert, vers 533 nanomètres
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Alors l'appli de droite dit « 530 nanomètres : du vert. »
      Quand j'écris « 600 » comme hypothèse
      Et je choisis la raison « Le vert est à côté du jaune et du rouge »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 533 nm. »
      Et la comparaison de mon hypothèse dit « Il y a 67 nm d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Le vert va de 500 à 565 nm. »

    Scénario: Les trois défis de la règle : le vert, le rouge, l'invisible
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Quand je règle la règle des couleurs sur 700 nanomètres
      Alors l'appli de droite dit « 700 nanomètres : du rouge. »
      Quand je règle la règle des couleurs sur 320 nanomètres
      Alors l'appli de droite dit « 320 nanomètres : invisible pour nos yeux (ultraviolet, plus court que le violet). »
      Quand je règle la règle des couleurs sur 530 nanomètres
      Alors la page de gauche dit « 📏 Les trois défis sont réussis ! »

    Scénario: Au coucher du soleil, il reste l'orange et le rouge
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Pourquoi le ciel est bleu »
      Alors l'appli de droite dit « ☀️ Le Soleil est haut : sa lumière traverse peu d'air. »
      Quand je touche « Un coucher de soleil »
      Alors l'appli de droite dit « Le Soleil est bas : sa lumière traverse beaucoup plus d'air pour arriver jusqu'à toi. »
      Et l'appli de droite dit « il reste surtout l'orange et le rouge. »

  Règle: Un objet garde certaines couleurs et renvoie les autres

    Scénario: Sous la lampe verte, la fraise paraît noire
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Garder et renvoyer »
      Quand je touche « lampe verte »
      Et je touche l'objet « fraise » sous la lampe
      Alors l'appli de droite dit « 🍓 la fraise renvoie : rouge. La lampe verte contient : vert. Il revient donc vers ton œil : rien → noir. »

    Scénario: Le défi des lampes : une prévision par question
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Défi : sous la lampe »
      Alors l'appli de droite dit « 0 prévision sur 6 · 0 confirmée »
      Quand je réponds « rouge » pour « Sous la lampe verte, la fraise paraît… » dans la liste
      Alors la ligne « Sous la lampe verte, la fraise paraît… » de la liste dit « 🤔 Tu prévoyais rouge. 🍓 la fraise renvoie : rouge. La lampe verte contient : vert. Il revient donc vers ton œil : rien → noir. »
      Quand je réponds « noir » pour « Sous la lampe rouge, la feuille paraît… » dans la liste
      Alors l'appli de droite dit « 2 prévisions sur 6 · 1 confirmée »

  Règle: Les lumières s'ajoutent, les peintures s'enlèvent

    Scénario: Rouge + vert à fond sur l'écran : du jaune
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Les lumières de l'écran »
      Quand je règle les lumières de l'écran sur rouge 100, vert 100 et bleu 0
      Alors l'appli de droite dit « Les trois lampes ensemble, sur un seul point : jaune »
      Quand je règle les lumières de l'écran sur rouge 100, vert 100 et bleu 100
      Alors l'appli de droite dit « Les trois lampes ensemble, sur un seul point : blanc »

    Scénario: Le cyan, c'est vert + bleu, pas « comme en peinture »
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Les lumières de l'écran »
      Alors mon hypothèse rappelle « Rouge + vert = jaune. Les trois ensemble = blanc. »
      Quand je choisis la carte « 🔴 + 🔵 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 🟢 + 🔵. »

    Scénario: Peinture jaune + peinture cyan : il ne reste que le vert
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Les peintures : l'inverse »
      Alors l'appli de droite dit « Dans le pot : jaune »
      Quand je verse le pot de peinture « cyan »
      Alors l'appli de droite dit « Dans le pot : vert »
      Et l'appli de droite dit « le cyan garde pour lui le rouge »
      Et l'appli de droite dit « il ne reste plus que : vert »
      Quand je verse le pot de peinture « magenta »
      Alors l'appli de droite dit « Dans le pot : noir »

  Règle: L'énergie de la lumière : flammes, LED et silicium

    Scénario: Le sodium colore la flamme en jaune
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Chaque atome a sa couleur »
      Quand je mets l'élément « Na » dans la flamme
      Alors l'appli de droite dit « Na : la flamme devient jaune vif. C'est aussi la lumière jaune des lampadaires au sodium. »

    # @bug (voir CONSTATS.md, C7) : accords et élision oubliés dans les phrases fabriquées :
    # « LED bleu », « des atomes de aluminium », « Chaque photon verte ».
    @bug
    Scénario: Chaque LED a son matériau et sa tension
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Une LED, une couleur »
      Alors l'appli de droite dit « LED rouge : longueur d'onde entre 610 et 760 nm. Pour l'allumer, il faut entre 1,63 et 2,03 volts. »
      Et l'appli de droite dit « Dedans, des atomes de aluminium, gallium, arsenic, phosphore, indium. »
      Quand je choisis la LED « Bleu »
      Alors l'appli de droite dit « LED bleu : longueur d'onde entre 450 et 500 nm. Pour l'allumer, il faut entre 2,48 et 3,7 volts. »
      Et l'appli de droite dit « Matériaux : ZnSe, InGaN. »

    Scénario: La lumière libère des électrons dans le silicium, sauf l'infrarouge lointain
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « La lumière libère des électrons »
      Alors l'appli de droite dit « 🌑 Dans le noir, presque aucun électron n'est libre »
      Quand je touche « 💡 forte »
      Alors l'appli de droite dit « Chaque photon verte qui arrive libère un électron : le courant passe. Plus de lumière = plus de photons = plus d'électrons libres. »
      Quand je touche « infrarouge lointain »
      Alors l'appli de droite dit « 🤔 Cette lumière infrarouge lointaine traverse le silicium sans rien faire : ses photons n'ont pas assez d'énergie pour libérer un électron. »

  Règle: Pigment, structure ou lumière : trois façons d'être coloré

    Scénario: La feuille verte doit sa couleur à un pigment
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Des couleurs sans peinture »
      Alors l'appli de droite dit « 0 hypothèse sur 6 · 0 confirmée »
      Quand je réponds « une structure » pour « La feuille verte » dans la liste
      Alors la ligne « La feuille verte » de la liste dit « 🤔 Surprise : 🎨 un pigment ! La chlorophylle est un pigment : elle garde le rouge et le bleu, et renvoie le vert »
      Et l'appli de droite dit « 1 hypothèse sur 6 · 0 confirmée »

  Règle: Chaque graphique a son aide « ❓ Comment lire »

    Scénario: L'aide de la règle des couleurs
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Alors l'aide « Comment lire cette règle » est repliée
      Quand je déplie l'aide « Comment lire cette règle »
      Alors l'aide dépliée explique « nanomètre »

    Scénario: L'aide du graphique de l'énergie des photons
      Étant donné le livre des atomes « La lumière et les couleurs » ouvert à la page « Des grains de lumière : les photons »
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Plus une barre est haute, plus un seul grain de cette lumière porte d'énergie. »
