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
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « La règle d'or »
      Alors le bandeau « 🖐️ On ne goûte jamais un champignon cueilli » est affiché en haut de l'appli, avec « centre antipoison ou 15 »
      Et je lis dans l'appli du livre : « Regarder un champignon : oui. Le photographier : oui. Le dessiner : oui. »
      Et je lis dans l'appli du livre : « Le goûter, le lécher, le mettre à la bouche : jamais. »
      Et toutes les photos visibles de la page sont chargées

    Scénario: La fiche danger de l'amanite phalloïde cite sa photo et mène à sa fiche d'espèce
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « L'amanite phalloïde »
      Quand je touche le bouton de la page de gauche « Montre-moi sa fiche danger »
      Alors je lis dans l'appli du livre : « La cuisson ne détruit pas son poison. »
      Et je lis dans l'appli du livre : « Photo : Archenzo — CC BY-SA 3.0 — Wikimedia Commons »
      Et je lis dans l'appli du livre : « 📇 Sa fiche dans « Les fiches des espèces » »

    Scénario: Les numéros à appeler
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « S'il y a un problème »
      Quand je touche le bouton de la page de gauche « Montre-moi les numéros »
      Alors je lis dans l'appli du livre : « ☎ Centre antipoison 8 centres en France, 24 heures sur 24 »
      Et je lis dans l'appli du livre : « 15 SAMU gratuit, en France 112 Urgence dans toute l'Union européenne »
      Et je lis dans l'appli du livre : « Tout de suite, même si personne n'a mal : les signes arrivent souvent quelques heures après. »

  Règle: Les neuf « astuces » sont toutes fausses : mon avis d'abord, l'explication ensuite

    Scénario: Je crois à la cuillère en argent : l'appli explique sans se moquer
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Alors je lis dans l'appli du livre : « 📚 Ce qu'on sait : il n'existe aucun signe général qui montre qu'un champignon est vénéneux »
      Quand pour « cuillère en argent », je choisis « Ça marche »
      Alors pour « cuillère en argent », la comparaison me dit « Beaucoup de gens le croient aussi, c'est pour cela que l'astuce circule encore. Mais ça ne marche pas. Aucun poison de champignon connu ne réagit avec l'argent. »
      Et pour « cuillère en argent », les autres cartes sont grisées
      Et je lis dans l'appli du livre : « 1 / 9 découvertes »

    Scénario: Je n'y crois pas : l'appli confirme et dit pourquoi
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand pour « Si un escargot, une souris ou des insectes en mangent », je choisis « Ça ne marche pas »
      Alors pour « Si un escargot, une souris ou des insectes en mangent », la comparaison me dit « Ça ne marche pas, comme tu le pensais. Leur corps n'est pas le nôtre. »

    Plan du scénario: Chaque fausse astuce a sa réponse
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand pour « <astuce> », je choisis « Ça marche »
      Alors pour « <astuce> », la comparaison me dit « Mais ça ne marche pas. <explication> »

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
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Les fausses astuces »
      Quand je touche dans l'appli le bouton « Montre-moi toutes les réponses »
      Alors je lis dans l'appli du livre : « 9 / 9 découvertes »
      Et je lis dans l'appli du livre : « 👀 La réponse : ✘ Ça ne marche pas. »
      Et le trophée « mythes » de ce livre est gagné

  Règle: « Et toi, que fais-tu ? » : quatre situations, un bon réflexe chacune

    Scénario: Goûter un petit bout : non, et voici le bon réflexe
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Et toi, que fais-tu ? »
      Quand pour « Situation 1 », je choisis « Je goûte un tout petit bout »
      Alors pour « Situation 1 », la comparaison me dit « Tu as choisi : Je goûte un tout petit bout, ce n'est pas grave. Non : un tout petit bout peut suffire. »
      Et pour « Situation 1 », la comparaison me dit « Le bon réflexe : Je ne le mets jamais à la bouche, et je le montre à un adulte. »
      Et le trophée « situations » de ce livre n'est pas gagné

    Scénario: Les quatre bons réflexes
      Étant donné le livre du vivant « On ne goûte jamais » ouvert à la page « Et toi, que fais-tu ? »
      Quand pour « Situation 1 », je choisis « Je ne le mets jamais à la bouche »
      Alors pour « Situation 1 », la comparaison me dit « ✔ Oui ! On ne goûte jamais. Montrer à un adulte, c'est le bon réflexe. »
      Quand pour « Situation 2 », je choisis « Je préviens tout de suite un adulte »
      Alors pour « Situation 2 », la comparaison me dit « On appelle tout de suite, même s'il n'a mal nulle part »
      Quand pour « Situation 3 », je choisis « Je me lave soigneusement les mains. »
      Alors pour « Situation 3 », la comparaison me dit « ✔ Oui ! Et on ne met pas les doigts à la bouche avant. »
      Quand pour « Situation 4 », je choisis « Aucune astuce ne marche »
      Alors pour « Situation 4 », la comparaison me dit « ✔ Exactement. Même la sporée (la couleur des spores) ne suffit pas à reconnaître un champignon. »
      Et le trophée « situations » de ce livre est gagné
