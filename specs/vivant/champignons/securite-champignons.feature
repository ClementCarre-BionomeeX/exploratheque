# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « On ne goûte jamais » (livre « vivant/securite-champignons »).
# Code : rayons/vivant/livres/securite-champignons.js (MYTHES : 9 fausses astuces ; SITUATIONS : 4 situations ; fiche danger ; numéros d'urgence),
#        rayons/vivant/champignons/champignons.js (bandeau), commun/hypothese.js (cartes « compactes » : toucher une carte verrouille).

@navigateur
Fonctionnalité: On ne goûte jamais : la règle d'or des champignons
  Le premier livre de la planche. Il explique pourquoi aucune astuce ne permet de savoir si un champignon est dangereux,
  et quoi faire s'il y a un problème.

  Règle: La règle d'or et la fiche danger

    Scénario: La première page pose la règle
      Étant donné le livre « On ne goûte jamais » ouvert à la page « La règle d'or »
      Alors le bandeau « 🖐️ On ne goûte jamais un champignon cueilli » est affiché en haut de l'appli, avec « centre antipoison ou 15 »
      Et je lis « Regarder un champignon : oui. Le photographier : oui. Le dessiner : oui. » dans l'appli
      Et je lis « Le goûter, le lécher, le mettre à la bouche : jamais. » dans l'appli
      Et toutes les photos visibles de la page sont chargées

    Scénario: La fiche danger de l'amanite phalloïde cite sa photo et mène à sa fiche d'espèce
      Étant donné le livre « On ne goûte jamais » ouvert à la page « L'amanite phalloïde »
      Quand je touche le bouton « Montre-moi sa fiche danger » de la page de gauche
      Alors je lis « La cuisson ne détruit pas son poison. » dans l'appli
      Et je lis « Photo : Archenzo — CC BY-SA 3.0 — Wikimedia Commons » dans l'appli
      Et je lis « 📇 Sa fiche dans « Les fiches des espèces » » dans l'appli

    Scénario: Les numéros à appeler
      Étant donné le livre « On ne goûte jamais » ouvert à la page « S'il y a un problème »
      Quand je touche le bouton « Montre-moi les numéros » de la page de gauche
      Alors je lis « ☎ Centre antipoison 8 centres en France, 24 heures sur 24 » dans l'appli
      Et je lis « 15 SAMU gratuit, en France 112 Urgence dans toute l'Union européenne » dans l'appli
      Et je lis « Tout de suite, même si personne n'a mal : les signes arrivent souvent quelques heures après. » dans l'appli

  Règle: Les neuf « astuces » sont toutes fausses : mon avis d'abord, l'explication ensuite

    Scénario: Je crois à la cuillère en argent : l'appli explique sans se moquer
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Alors je lis « 📚 Ce qu'on sait : il n'existe aucun signe général qui montre qu'un champignon est vénéneux » dans l'appli
      Quand à la question « cuillère en argent », je choisis la carte « Ça marche »
      Alors à la question « cuillère en argent », la comparaison dit « Beaucoup de gens le croient aussi, c'est pour cela que l'astuce circule encore. Mais ça ne marche pas. Aucun poison de champignon connu ne réagit avec l'argent. »
      Et à la question « cuillère en argent », les autres cartes sont grisées
      Et je lis « 1 / 9 découvertes » dans l'appli

    Scénario: Je n'y crois pas : l'appli confirme et dit pourquoi
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand à la question « Si un escargot, une souris ou des insectes en mangent », je choisis la carte « Ça ne marche pas »
      Alors à la question « Si un escargot, une souris ou des insectes en mangent », la comparaison dit « Ça ne marche pas, comme tu le pensais. Leur corps n'est pas le nôtre. »

    Plan du scénario: Chaque fausse astuce a sa réponse
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand à la question « <astuce> », je choisis la carte « Ça marche »
      Alors à la question « <astuce> », la comparaison dit « Mais ça ne marche pas. <explication> »

      Exemples:
        | astuce                                               | explication                                                                                   |
        | Les champignons dangereux ont des couleurs vives     | La couleur ne dit rien.                                                                       |
        | Un champignon qui bleuit quand on le coupe           | Faux dans les deux sens : la plupart des champignons mortels ne changent pas de couleur.      |
        | Bien cuit, un champignon n'est plus dangereux        | Le poison de l'amanite phalloïde résiste à la cuisson, à la congélation et au séchage.        |
        | Un champignon vénéneux a mauvais goût                | Des personnes qui ont mangé une amanite mortelle et survécu ont dit qu'elle avait bon goût.   |
        | S'il fait rougir le riz à la cuisson                 | Le riz ne réagit pas aux poisons des champignons.                                             |
        | Un chapeau pointu = poison, un chapeau rond = bon    | La forme du chapeau ne dit rien du poison.                                                    |
        | Une application sur téléphone peut me dire           | Les autorités de santé disent de ne pas manger un champignon reconnu par une application      |

    Scénario: « Montre-moi toutes les réponses » découvre les neuf d'un coup
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand je touche le bouton « Montre-moi toutes les réponses » de l'appli
      Alors je lis « 9 / 9 découvertes » dans l'appli
      Et je lis « 👀 La réponse : ✘ Ça ne marche pas. » dans l'appli
      Et la réussite « mythes » est notée dans le livre

  Règle: « Et toi, que fais-tu ? » : quatre situations, un bon réflexe chacune

    Scénario: Goûter un petit bout : non, et voici le bon réflexe
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Et toi, que fais-tu ? »
      Quand à la question « Situation 1 », je choisis la carte « Je goûte un tout petit bout, ce n'est pas grave. »
      Alors à la question « Situation 1 », la comparaison dit « Tu as choisi : Je goûte un tout petit bout, ce n'est pas grave. Non : un tout petit bout peut suffire. »
      Et à la question « Situation 1 », la comparaison dit « Le bon réflexe : Je ne le mets jamais à la bouche, et je le montre à un adulte. »
      Et la réussite « situations » n'est pas notée dans le livre

    Scénario: Les quatre bons réflexes
      Étant donné le livre « On ne goûte jamais » ouvert à la page « Et toi, que fais-tu ? »
      Quand à la question « Situation 1 », je choisis la carte « Je ne le mets jamais à la bouche, et je le montre à un adulte. »
      Alors à la question « Situation 1 », la comparaison dit « ✔ Oui ! On ne goûte jamais. Montrer à un adulte, c'est le bon réflexe. »
      Quand à la question « Situation 2 », je choisis la carte « Je préviens tout de suite un adulte, qui appelle le centre antipoison ou le 15. »
      Alors à la question « Situation 2 », la comparaison dit « On appelle tout de suite, même s'il n'a mal nulle part »
      Quand à la question « Situation 3 », je choisis la carte « Je me lave soigneusement les mains. »
      Alors à la question « Situation 3 », la comparaison dit « ✔ Oui ! Et on ne met pas les doigts à la bouche avant. »
      Quand à la question « Situation 4 », je choisis la carte « Aucune astuce ne marche : on ne mange rien sans un vrai spécialiste, et moi, je ne goûte jamais. »
      Alors à la question « Situation 4 », la comparaison dit « ✔ Exactement. Même la sporée (la couleur des spores) ne suffit pas à reconnaître un champignon. »
      Et la réussite « situations » est notée dans le livre
