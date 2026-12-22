# language: fr
# Le composant « 🔬 Mon hypothèse », commun à tous les livres, et le carnet « 📒 Tes hypothèses ».
# Code : commun/hypothese.js (la boîte en quatre temps : ce qu'on sait, mon hypothèse, le résultat, la comparaison ;
#        l'historique gardé par livre ; le retour sur une page), commun/livre.js (les morceaux de texte cachés
#        par data-quand, qui n'apparaissent qu'après l'hypothèse).
# Exemples : « Le chemin le plus court » (rayon Villes : un nombre, en ordres de grandeur, avec une raison)
# et « Comment marche une BD » (des cartes, avec une raison).

@navigateur
Fonctionnalité: « 🔬 Mon hypothèse » : je parie d'abord, je regarde ensuite
  Avant de voir un résultat, je dis ce que je crois, et pourquoi. Une fois verrouillée, mon hypothèse ne change plus.
  Le livre compare sans gronder : une surprise, c'est là qu'on apprend. Tout est noté dans « 📒 Tes hypothèses ».

  Règle: La réponse reste cachée tant que je n'ai pas verrouillé mon hypothèse

    Scénario: La boîte rappelle ce qu'on sait, puis demande mon nombre
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Alors ma boîte « 🔬 Mon hypothèse » dit « 📚 Ce qu'on sait »
      Et ma boîte « 🔬 Mon hypothèse » dit « On suit les routes, et on ne repasse jamais par la même ville. »
      Et ma boîte « 🔬 Mon hypothèse » dit « Combien de chemins différents vont de A à I ? »
      Et le nombre de mon hypothèse est « 100 chemins »
      Et ma boîte « 🔬 Mon hypothèse » ne dit pas encore « Le résultat »
      Et la page de gauche cache encore « Sur cette petite carte, il y a déjà »

    Scénario: Avec des cartes, je dois en choisir une avant de pouvoir verrouiller
      Étant donné le livre « Comment marche une BD » ouvert par son adresse, à la page « Le hors-champ : ce qu'on ne voit pas »
      Alors le bouton « 🔒 Je verrouille » de ma boîte d'hypothèse est grisé
      Quand je choisis la carte « 🐶 Un petit animal » de mon hypothèse
      Alors le bouton « 🔒 Je verrouille » de ma boîte d'hypothèse peut être touché

  Règle: Je règle mon nombre comme je veux

    Scénario: « ×10 » et « ÷10 » changent l'ordre de grandeur, les repères donnent un nombre tout fait
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand dans ma boîte d'hypothèse, je touche « ×10 »
      Alors le nombre de mon hypothèse est « 1 000 chemins »
      Quand dans ma boîte d'hypothèse, je touche « ÷10 »
      Et dans ma boîte d'hypothèse, je touche « ÷10 »
      Alors le nombre de mon hypothèse est « 10 chemins »
      Quand dans ma boîte d'hypothèse, je touche « 20 »
      Alors le nombre de mon hypothèse est « 20 chemins »

    Scénario: Un nombre trop grand est ramené au plus grand nombre permis
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 99999999 » comme hypothèse
      Alors le nombre de mon hypothèse est « 10 000 chemins »
      Et le champ de mon hypothèse montre « 10 000 »

    Scénario: Si j'écris des lettres, mon hypothèse ne bouge pas et le champ la redit
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « abc » comme hypothèse
      Alors le nombre de mon hypothèse est « 100 chemins »
      Et le champ de mon hypothèse montre « 100 »

    Scénario: Le nombre que j'écris est gardé tel quel, sans être arrondi
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 273 » comme hypothèse
      Alors le nombre de mon hypothèse est « 273 chemins »
      Et le champ de mon hypothèse montre « 273 »

  Règle: Une fois verrouillée, mon hypothèse est comparée au résultat, sans jugement

    Scénario: 30 chemins contre 18 : une surprise, la règle qui aide, et le texte qui s'ouvre
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Il y a peu de routes, donc peu de chemins »
      Et je verrouille mon hypothèse
      Alors ma boîte « 🔬 Mon hypothèse » dit « 🔒 Hypothèse verrouillée : 30 chemins »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 30 chemins. Le résultat : 18 chemins. Le résultat est 1,7 fois plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « 💡 La règle qui aide ici : « À chaque carrefour, les choix se multiplient ». »
      Et mon hypothèse verrouillée ne peut plus être changée
      Et je lis « Sur cette petite carte, il y a déjà 18 chemins différents de A à I. » dans la page de gauche

    Scénario: L'hypothèse verrouillée rappelle ma raison : « parce qu'il y a peu de routes »
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Il y a peu de routes, donc peu de chemins »
      Et je verrouille mon hypothèse
      Alors ma boîte « 🔬 Mon hypothèse » dit « — parce qu'il y a peu de routes, donc peu de chemins »

    Scénario: 20 chemins contre 18 : « très proche »
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 20 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 20 chemins. Le résultat : 18 chemins. Tu étais très proche. »
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

  Règle: « 📒 Tes hypothèses » garde tout, et la page s'en souvient

    Scénario: Le carnet montre mon hypothèse, ma raison et le résultat
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Il y a peu de routes, donc peu de chemins »
      Et je verrouille mon hypothèse
      Et j'ouvre le carnet « 📒 Tes hypothèses »
      Alors le carnet « 📒 Tes hypothèses » dit « 1 hypothèse, dont 0 proche du résultat. ✔️ = proche, 💡 = une surprise (on y apprend le plus). »
      Et le carnet « 📒 Tes hypothèses » dit « Combien de chemins différents vont de A à I ? »
      Et le carnet « 📒 Tes hypothèses » dit « 🤔 30 chemins »
      Et le carnet « 📒 Tes hypothèses » dit « → 👀 18 chemins 💡 »
      Quand je ferme le carnet « 📒 Tes hypothèses »
      Alors ma boîte « 🔬 Mon hypothèse » dit « 📒 Tes hypothèses »

    Scénario: Le carnet rappelle ma raison : « parce qu'il y a peu de routes »
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Il y a peu de routes, donc peu de chemins »
      Et je verrouille mon hypothèse
      Et j'ouvre le carnet « 📒 Tes hypothèses »
      Alors le carnet « 📒 Tes hypothèses » dit « (parce qu'il y a peu de routes, donc peu de chemins) »

    Scénario: En revenant sur la page, ma manche est remontrée, sans être comptée deux fois
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je reviens d'une page avec « ◀ Précédent »
      Et je tourne la page avec « Suivant ▶ »
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 chemins. Le résultat : 18 chemins. »
      Et mon hypothèse verrouillée ne peut plus être changée
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

    Scénario: « ↺ Refaire » ouvre une nouvelle manche, notée à son tour
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Et dans ma boîte d'hypothèse, je touche « ↺ Refaire »
      Alors le nombre de mon hypothèse est « 100 chemins »
      Et ma boîte « 🔬 Mon hypothèse » ne dit pas encore « Le résultat »
      Quand j'écris « 18 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 18 chemins. Le résultat : 18 chemins. »
      Et le livre a gardé 2 hypothèses en mémoire, dont 1 proche du résultat

    Scénario: Une hypothèse exactement juste (18 chemins) est commentée « Pile la bonne valeur ! »
      Étant donné le livre « Le chemin le plus court » ouvert par son adresse, à la page « Essayer tous les chemins ? »
      Quand j'écris « 18 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 18 chemins. Pile la bonne valeur ! »

  Règle: Les petites boîtes d'hypothèse (questionnaires, planche de BD) ouvrent aussi le carnet

    Scénario: Après une réponse dans une petite boîte, « 📒 Tes hypothèses » permet de la relire
      Étant donné le livre « Comment marche une BD » ouvert à la page « Le temps caché dans la gouttière »
      Quand je choisis la carte « Des années » de mon hypothèse
      Alors ma boîte « 🔬 Mon hypothèse » dit « 📒 Tes hypothèses »
      Quand j'ouvre le carnet « 📒 Tes hypothèses »
      Alors le carnet « 📒 Tes hypothèses » dit « 1 hypothèse, dont 0 proche du résultat. »
      Et le carnet « 📒 Tes hypothèses » dit « 🤔 Des années »
      Et le carnet « 📒 Tes hypothèses » dit « → 👀 Quelques secondes 💡 »
