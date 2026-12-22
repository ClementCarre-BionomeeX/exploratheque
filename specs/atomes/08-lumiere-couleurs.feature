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
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Une lumière pleine de couleurs »
      Alors je lis « Allume la lampe : elle envoie une lumière blanche, comme celle du Soleil. » dans l'appli
      Quand je touche le bouton « 🔦 Allumer la lampe »
      Alors je lis « et ressort en couleurs, du rouge (le moins dévié) au violet (le plus dévié). » dans l'appli
      Quand je touche le bouton « ➕ Un 2e prisme, à l'envers »
      Alors je lis « Les couleurs se rassemblent… et redonnent du blanc ! La lumière blanche, c'est toutes les couleurs ensemble. » dans l'appli
      Et je lis « ➖ Enlever le 2e prisme » dans l'appli

    Scénario: Je range l'arc-en-ciel dans le bon ordre
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « L'arc-en-ciel »
      Quand je range les couleurs de l'arc dans l'ordre « rouge, orange, jaune, vert, bleu-vert, bleu, violet »
      Et je touche le bouton « 🔒 Je vérifie mon arc »
      Alors je lis « Ton arc : rouge, orange, jaune, vert, bleu-vert, bleu, violet. » dans l'appli
      Et je lis « 🌈 Exactement l'ordre des gouttes de pluie ! » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire

    Scénario: À l'envers, c'est l'ordre du deuxième arc
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « L'arc-en-ciel »
      Quand je range les couleurs de l'arc dans l'ordre « violet, bleu, bleu-vert, vert, jaune, orange, rouge »
      Et je touche le bouton « 🔒 Je vérifie mon arc »
      Alors je lis « 1 couleur sur 7 à la bonne place. » dans l'appli
      Et je lis « Tu l'as fait à l'envers : c'est l'ordre du deuxième arc, le pâle ! Dans l'arc principal, le rouge est dehors. » dans l'appli

  Règle: Chaque couleur a sa longueur d'onde, en nanomètres

    Scénario: Le vert, vers 533 nanomètres
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Quand j'écris « 600 » comme hypothèse
      Et je choisis la raison « Le vert est à côté du jaune et du rouge »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 533 nm. »
      Et la comparaison de mon hypothèse dit « Il y a 67 nm d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « Le vert va de 500 à 565 nm. »

    Scénario: La règle des couleurs reste fermée avant mon hypothèse, puis s'ouvre sur le vert
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Alors je lis « 🔒 Fais d'abord ton hypothèse, à gauche : la règle s'ouvre ensuite. » dans l'appli
      Et je ne lis pas « nanomètres : du vert. » dans l'appli
      Quand j'écris « 600 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « 533 nanomètres : du vert. » dans l'appli
      Et je ne lis pas « 🔒 Fais d'abord ton hypothèse » dans l'appli

    Scénario: Les trois défis de la règle : le vert, le rouge, l'invisible
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Quand j'écris « 600 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je règle la règle des couleurs sur 700 nanomètres
      Alors je lis « 700 nanomètres : du rouge. » dans l'appli
      Quand je règle la règle des couleurs sur 320 nanomètres
      Alors je lis « 320 nanomètres : invisible pour nos yeux (ultraviolet, plus court que le violet). » dans l'appli
      Quand je règle la règle des couleurs sur 530 nanomètres
      Alors je lis « 📏 Les trois défis sont réussis ! » dans la page de gauche

    Scénario: Au coucher du soleil, il reste l'orange et le rouge
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Pourquoi le ciel est bleu »
      Alors je lis « ☀️ Le Soleil est haut : sa lumière traverse peu d'air. » dans l'appli
      Quand je touche le bouton « Un coucher de soleil »
      Alors je lis « Le Soleil est bas : sa lumière traverse beaucoup plus d'air pour arriver jusqu'à toi. » dans l'appli
      Et je lis « il reste surtout l'orange et le rouge. » dans l'appli

  Règle: Un objet garde certaines couleurs et renvoie les autres

    Scénario: Sous la lampe verte, la fraise paraît noire
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Garder et renvoyer »
      Quand je touche le bouton « lampe verte »
      Et je touche l'objet « fraise » sous la lampe
      Alors je lis « 🍓 la fraise renvoie : rouge. La lampe verte contient : vert. Il revient donc vers ton œil : rien → noir. » dans l'appli

    Scénario: Le défi des lampes : une prévision par question
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Défi : sous la lampe »
      Alors je lis « 0 prévision sur 6 · 0 confirmée » dans l'appli
      Quand je réponds « rouge » pour « Sous la lampe verte, la fraise paraît… » dans la liste
      Alors la ligne « Sous la lampe verte, la fraise paraît… » de la liste dit « 🤔 Tu prévoyais rouge. 🍓 la fraise renvoie : rouge. La lampe verte contient : vert. Il revient donc vers ton œil : rien → noir. »
      Quand je réponds « noir » pour « Sous la lampe rouge, la feuille paraît… » dans la liste
      Alors je lis « 2 prévisions sur 6 · 1 confirmée » dans l'appli

  Règle: Les lumières s'ajoutent, les peintures s'enlèvent

    Scénario: Rouge + vert à fond sur l'écran : du jaune
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Les lumières de l'écran »
      Quand je règle les lumières de l'écran sur rouge 100, vert 100 et bleu 0
      Alors je lis « Les trois lampes ensemble, sur un seul point : jaune » dans l'appli
      Quand je règle les lumières de l'écran sur rouge 100, vert 100 et bleu 100
      Alors je lis « Les trois lampes ensemble, sur un seul point : blanc » dans l'appli

    Scénario: Le cyan, c'est vert + bleu, pas « comme en peinture »
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Les lumières de l'écran »
      Alors mon hypothèse rappelle « Rouge + vert = jaune. Les trois ensemble = blanc. »
      Quand je choisis la carte « 🔴 + 🔵 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 🟢 + 🔵. »

    Scénario: Peinture jaune + peinture cyan : il ne reste que le vert
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Les peintures : l'inverse »
      Alors je lis « Dans le pot : jaune » dans l'appli
      Quand je verse le pot de peinture « cyan »
      Alors je lis « Dans le pot : vert » dans l'appli
      Et je lis « le cyan garde pour lui le rouge » dans l'appli
      Et je lis « il ne reste plus que : vert » dans l'appli
      Quand je verse le pot de peinture « magenta »
      Alors je lis « Dans le pot : noir » dans l'appli

  Règle: L'énergie de la lumière : flammes, LED et silicium

    Scénario: Le sodium colore la flamme en jaune
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Chaque atome a sa couleur »
      Quand je mets l'élément « Na » dans la flamme
      Alors je lis « Na : la flamme devient jaune vif. C'est aussi la lumière jaune des lampadaires au sodium. » dans l'appli

    Scénario: Chaque LED a son matériau et sa tension
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Une LED, une couleur »
      Alors je lis « LED rouge : longueur d'onde entre 610 et 760 nm. Pour l'allumer, il faut entre 1,63 et 2,03 volts. » dans l'appli
      Et je lis « gallium, arsenic, phosphore, indium. » dans l'appli
      Quand je choisis la LED « Bleu »
      Alors je lis « longueur d'onde entre 450 et 500 nm. Pour l'allumer, il faut entre 2,48 et 3,7 volts. » dans l'appli
      Et je lis « Matériaux : ZnSe, InGaN. » dans l'appli

    Scénario: L'appli des LED accorde ses phrases : « il y a ces atomes : aluminium… » et « LED bleue »
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Une LED, une couleur »
      Alors je lis « Dedans, il y a ces atomes : aluminium, gallium, arsenic, phosphore, indium. » dans l'appli
      Quand je choisis la LED « Bleu »
      Alors je lis « LED bleue : longueur d'onde » dans l'appli

    Scénario: La lumière libère des électrons dans le silicium, sauf l'infrarouge lointain
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La lumière libère des électrons »
      Alors je lis « 🌑 Dans le noir, presque aucun électron n'est libre » dans l'appli
      Quand je touche le bouton « 💡 forte »
      Alors je lis « qui arrive libère un électron : le courant passe. Plus de lumière = plus de photons = plus d'électrons libres. » dans l'appli
      Quand je touche le bouton « infrarouge lointain »
      Alors je lis « 🤔 Cette lumière infrarouge lointaine traverse le silicium sans rien faire : ses photons n'ont pas assez d'énergie pour libérer un électron. » dans l'appli

    Scénario: L'appli du silicium écrit « Chaque photon de lumière verte »
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La lumière libère des électrons »
      Quand je touche le bouton « 💡 forte »
      Alors je lis « ☀️ Chaque photon de lumière verte qui arrive libère un électron » dans l'appli

  Règle: Pigment, structure ou lumière : trois façons d'être coloré

    Scénario: La feuille verte doit sa couleur à un pigment
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Des couleurs sans peinture »
      Alors je lis « 0 hypothèse sur 6 · 0 confirmée » dans l'appli
      Quand je réponds « une structure » pour « La feuille verte » dans la liste
      Alors la ligne « La feuille verte » de la liste dit « 🤔 Surprise : 🎨 un pigment ! La chlorophylle est un pigment : elle garde le rouge et le bleu, et renvoie le vert »
      Et je lis « 1 hypothèse sur 6 · 0 confirmée » dans l'appli

  Règle: Chaque graphique a son aide « ❓ Comment lire »

    Scénario: L'aide de la règle des couleurs
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « La règle des couleurs »
      Quand j'écris « 600 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors l'aide « Comment lire cette règle » est repliée
      Quand je déplie l'aide « Comment lire cette règle »
      Alors l'aide dépliée explique « nanomètre »

    Scénario: L'aide du graphique de l'énergie des photons
      Étant donné le livre « La lumière et les couleurs » ouvert à la page « Des grains de lumière : les photons »
      Quand je déplie l'aide « Comment lire ce graphique »
      Alors l'aide dépliée explique « Plus une barre est haute, plus un seul grain de cette lumière porte d'énergie. »
