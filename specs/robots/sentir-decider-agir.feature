# language: fr
# Rayon Les robots — planche « 🤖 Le cerveau du robot » : le livre « Sentir, décider, agir ».
# Code : rayons/robots/livres/sentir-decider-agir.js (thermostat : PIECE, minute, CYCLE_THERMO ; robot ou pas robot ;
#        un tour de boucle ; l'ordre des règles ; le mur qui bouge), rayons/robots/cerveau/labo.js, cerveau/dessin.js.

Fonctionnalité: Sentir, décider, agir
  Tous les robots tournent la même boucle : sentir, décider, agir, et recommencer. Le thermostat de la
  maison la fait déjà ; l'ordre des règles et le fait de sentir « tout le temps » changent tout.

  Règle: Le thermostat : sentir la température, décider, allumer ou éteindre (moteur, sans navigateur)

    Scénario: En une heure, la pièce arrive tout près de la consigne
      Alors le thermostat réglé sur 20 °C amène la pièce de 15 °C à 19,3 °C en une heure

    Scénario: Sans chauffage, la pièce rejoint le froid du dehors
      Alors sans chauffage, la pièce refroidit vers les 8 °C du dehors

  @navigateur
  Règle: Je parie sur la température dans une heure

    Contexte:
      Étant donné le livre « Sentir, décider, agir » ouvert à la page « Trois mots pour tous les robots »

    Scénario: Avant mon hypothèse, la pièce est à 15 °C, radiateur éteint
      Alors je lis « dans la pièce 15,0 °C 🔥 radiateur éteint ⏱️ temps 0 min » dans l'appli

    Scénario: Tout près de 20 °C
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « Tout près de la température voulue : il allume et éteint pour y rester »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 19,3 °C. Tu étais proche : seulement 0,7 °C d'écart. »
      Et je lis « dans la pièce 19,3 °C » dans l'appli
      Et je lis « ⏱️ temps 60 min » dans l'appli
      Et je lis « 🧠 moins de 20 : j'allume → 🔥 radiateur allumé » dans l'appli
      Et je lis « 🧠 20 ou plus : j'éteins → 🔥 radiateur éteint » dans l'appli
      Et je lis « Personne n'a touché à rien : la boucle fait tout. » dans la page de gauche

    Scénario: Je pensais qu'il ferait de plus en plus chaud
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « Tout près de la température voulue : il allume et éteint pour y rester »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 19,3 °C. Il y a 10,7 °C d'écart : le résultat est plus petit que ce que tu pensais. »

  @navigateur
  Règle: Robot ou pas robot ? La boucle décide

    Scénario: La boîte à musique agit, mais ne sent rien et ne décide rien
      Étant donné le livre « Sentir, décider, agir » ouvert à la page « D'où vient le mot « robot » ? »
      Quand à la question « une boîte à musique », je choisis la carte « 🤖 C'est un robot »
      Alors à la question « une boîte à musique », la comparaison dit « Selon la boucle : ⚙️ Pas vraiment. »
      Et à la question « une boîte à musique », la comparaison dit « 👁️ sent : non · 🧠 décide : non · 💪 agit : oui »
      Et à la question « une boîte à musique », la comparaison dit « C'est un automate. »
      Et je peux maintenant toucher « Suivant »

  @navigateur
  Règle: Un tour de boucle à la fois

    Scénario: Chaque appui fait un tour : sentir, décider, agir
      Étant donné le livre « Sentir, décider, agir » ouvert à la page « Un tour de boucle à la fois »
      Alors je lis « 👁️ SENTIR pare-chocs : rien 🧠 DÉCIDER rien ne touche → tout droit 💪 AGIR roue gauche 20, roue droite 20 cm/s » dans l'appli
      Quand je touche 3 fois le bouton « ⏭ Un tour de boucle »
      Alors la jauge « temps » de l'appli dépasse 0,5 s
      Et la jauge « temps » de l'appli reste sous 3,0 s

  @navigateur
  Règle: La première règle qui marche gagne

    Plan du scénario: « Tout droit » en premier ? Je parie « <pari> »
      Étant donné le livre « Sentir, décider, agir » ouvert à la page « L'ordre des règles compte »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « La règle « tout droit » marche toujours… donc les autres ne sont jamais lues ! » dans la page de gauche

      Exemples:
        | pari                             | raison                                         | comparaison                                         | rappel                                                |
        | Il pousse la boîte pour toujours | La première règle qui marche gagne, et « tout droit » marche toujours | C'est bien ce qui se passe !                        | Ta raison était la bonne règle                        |
        | Il fait pareil qu'avant          | Il lit toutes les règles, l'ordre ne change rien | Ce qui se passe : Il pousse la boîte pour toujours. | s'arrête à la première qui marche : les suivantes ne sont jamais lues |

  @navigateur
  Règle: Sentir une seule fois ne suffit pas quand le monde bouge

    Contexte:
      Étant donné le livre « Sentir, décider, agir » ouvert à la page « Sentir une fois ne suffit pas »

    Scénario: Les deux cerveaux attendent mon hypothèse
      Alors je ne peux pas encore toucher « Mesurer une fois, puis foncer »

    Scénario: Le calcul était juste… pour un mur qui ne bouge pas
      Quand je choisis la carte « aucun » de mon hypothèse
      Et je choisis la raison « Un calcul fait au départ est plus précis »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : 🙈 celui qui mesure une fois. »
      Et la règle rappelée sous la comparaison dit « Le monde a changé après la mesure. »
      Et je lis « Celui qui ne sent qu'une fois ne sait pas que le mur a bougé » dans la page de gauche
      Et je peux maintenant toucher « Écouter tout le temps »
