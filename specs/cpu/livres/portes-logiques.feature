# language: fr
# Livre « Les portes logiques » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/portes-logiques.js (les pages, « Devine la table », le robot prudent),
#        logique/plan.js (le plan de travail et ses gestes), logique/jeu.js (le défi et son juge), logique/prediction.js.

@navigateur
Fonctionnalité: Les portes logiques NON, ET, OU sur le plan de travail
  Sur le plan de travail, un fil vaut 0 (gris) ou 1 (jaune). Je tire des fils entre les broches, je bascule
  les interrupteurs et je regarde la lampe. Avant de voir la table d'une porte, je dis mon hypothèse.

  Règle: Je tire un fil d'une sortie vers une entrée

    Scénario: Relier l'interrupteur à la lampe en glissant d'une broche à l'autre
      Étant donné le livre « Les portes logiques » ouvert à la page « Un interrupteur, une lampe, un fil »
      Alors le plan a 2 pièces et 0 fil
      Quand je tire un fil de l'interrupteur « A » jusqu'à la lampe « S »
      Alors le plan a 2 pièces et 1 fil
      Et je lis « ✅ Le fil est posé. Allume A : le fil devient jaune et la lampe s'allume. » dans la page de gauche
      Et la lampe « S » du plan est éteinte
      Quand je bascule l'interrupteur « A » du plan
      Alors la lampe « S » du plan est allumée

    Scénario: On peut aussi toucher une broche, puis l'autre
      Étant donné le livre « Les portes logiques » ouvert à la page « Un interrupteur, une lampe, un fil »
      Quand je touche la broche de sortie de l'interrupteur « A », puis la broche d'entrée de la lampe « S »
      Alors le plan a 2 pièces et 1 fil

    Scénario: La porte NON fait le monde à l'envers
      Étant donné le livre « Les portes logiques » ouvert à la page « La porte NON »
      Quand je touche le bouton « Montre-moi »
      Alors le plan a 3 pièces et 2 fils
      Et la lampe « S » du plan est allumée
      Et je lis « ✅ A = 0 → S = 1 ; A = 1 → S = 0. Le monde à l'envers. » dans la page de gauche
      Quand je bascule l'interrupteur « A » du plan
      Alors la lampe « S » du plan est éteinte

  Règle: Avant d'essayer une porte, je dis dans combien de lignes la lampe s'allume

    Scénario: La porte ET n'allume la lampe que dans une ligne sur quatre
      Étant donné le livre « Les portes logiques » ouvert à la page « La porte ET »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Il faut les deux à 1, et ça n'arrive qu'une fois »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 ligne. Le résultat : 1 ligne. Pile la bonne valeur ! Essaie les 4 lignes sur les interrupteurs : la table de la porte ET apparaît dans le texte. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle »
      Et l'appli n'attend plus mon hypothèse : elle se laisse toucher
      Quand je bascule l'interrupteur « A » du plan
      Alors la lampe « S » du plan reste éteinte
      Quand je bascule l'interrupteur « B » du plan
      Alors la lampe « S » du plan est allumée
      Quand je bascule l'interrupteur « A » du plan
      Et je bascule l'interrupteur « B » du plan
      Alors je lis « ✅ Tu as essayé les 4 lignes : une seule allume la lampe. » dans la page de gauche

    # CONSTATS cpu n° 4 : le réglage de départ (A = 0, B = 0) ne compte que lorsqu'on y revient ; après avoir vu les 4 lignes, il faut un 5e réglage.
    @bug
    Scénario: Défaut : j'ai vu les 4 lignes de la porte ET, mais le livre attend que je revienne au réglage de départ
      Étant donné le livre « Les portes logiques » ouvert à la page « La porte ET »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Il faut les deux à 1, et ça n'arrive qu'une fois »
      Et je verrouille mon hypothèse
      Et je bascule l'interrupteur « A » du plan
      Et je bascule l'interrupteur « B » du plan
      Et je bascule l'interrupteur « A » du plan
      Alors je ne lis pas « ✅ Tu as essayé les 4 lignes » dans la page de gauche

    Scénario: Confondre le OU des ordinateurs avec « l'un ou l'autre, mais pas les deux »
      Étant donné le livre « Les portes logiques » ouvert à la page « La porte OU »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « L'un ou l'autre, mais pas les deux »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 lignes. Le résultat : 3 lignes. Il y a 1 ligne d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Ça, c'est le OU de « gâteau ou glace ? » : le OU exclusif. Le OU des ordinateurs accepte aussi les deux. »
      Et je lis « Elle ne donne 0 que si les deux valent 0. » dans la page de gauche

  Règle: Devine la table de vérité : une seule vérification, puis une seule hypothèse sur le nom

    Scénario: Une table pas finie n'est pas vérifiée
      Étant donné le livre « Les portes logiques » ouvert à la page « Devine la table de vérité »
      Quand je touche le bouton « 🔒 Je vérifie ma table »
      Alors je lis « Il reste des « ? » : essaie toutes les façons de régler A et B, puis écris ce que fait la lampe. » dans l'appli

    Scénario: Je remplis la table en essayant la boîte mystère, puis je donne son nom
      Étant donné le livre « Les portes logiques » ouvert à la page « Devine la table de vérité »
      Quand j'essaie les 4 réglages de la boîte mystère et j'écris chaque fois ce que fait la lampe
      Et je touche le bouton « 🔒 Je vérifie ma table »
      Alors je lis « 🎉 Ta table est juste : tes essais étaient bons. » dans l'appli
      Et la table de la boîte mystère ne se laisse plus changer
      Quand je choisis le nom de porte qui va avec la table que j'ai remplie
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et je lis « ➡️ Boîte suivante » dans l'appli
      Et je lis « Les portes ont toutes une table différente : la table, c'est leur carte d'identité. » dans la page de gauche

    Scénario: Une table remplie de travers est corrigée ligne par ligne, sans « réessaie »
      Étant donné le livre « Les portes logiques » ouvert à la page « Devine la table de vérité »
      Quand j'écris le contraire de ce que fait la lampe dans les 4 lignes de la boîte mystère
      Et je touche le bouton « 🔒 Je vérifie ma table »
      Alors je lis « 🤔 4 lignes ne collent pas (en rouge) : la boîte donne » dans l'appli
      Et je lis « Rejoue ces lignes sur les interrupteurs pour le voir de tes yeux. » dans l'appli

  Règle: Le robot prudent : un défi monté de mes mains, prédit puis jugé

    Scénario: Les roues tournent si Marche ET PAS d'obstacle
      Étant donné le livre « Les portes logiques » ouvert à la page « Le robot prudent »
      Alors la réserve du plan propose seulement : NON, ET, OU
      Quand je touche « NON » dans la réserve du plan
      Et je tire un fil de l'interrupteur « O » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je touche « ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « M » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de la sortie de la 1re porte posée jusqu'à l'entrée « B » de la 2e porte posée
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « R »
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 4 lignes de la table de vérité, combien ton montage va-t-il en réussir ? »
      Et le juge du défi n'a encore rien dit
      Quand j'écris « 4 » comme hypothèse
      Et je choisis la raison « J'ai essayé moi-même, cas par cas, avec les interrupteurs »
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la table du juge montre 4 lignes justes ✔️ et 0 ligne fausse ✘
      Et la comparaison de mon hypothèse dit « Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ton montage avant le juge. »
      Et je lis « 🎉 Ton robot est prudent ! » dans la page de gauche

    Scénario: Oublier le « PAS » : le juge montre la ligne qui cloche
      Étant donné le livre « Les portes logiques » ouvert à la page « Le robot prudent »
      Quand je touche « ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « M » jusqu'à l'entrée « A » de la porte que je viens de poser
      Et je tire un fil de l'interrupteur « O » jusqu'à l'entrée « B » de la porte que je viens de poser
      Et je tire un fil de la sortie de la porte que je viens de poser jusqu'à la lampe « R »
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 4 » comme hypothèse
      Et je choisis la raison « Je n'ai pas vérifié : je tente »
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 Avec M = 1, O = 0, R vaut 0 mais devrait valoir 1. »
      Et la table du juge montre 2 lignes justes ✔️ et 2 lignes fausses ✘
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 4 lignes. Le résultat : 2 lignes. »
      Et la comparaison de mon hypothèse dit « Ton montage rate plus de cas que tu ne pensais : le juge montre le premier qui cloche. »
      Et la règle rappelée sous la comparaison dit « Le juge fait exactement ce que tu peux faire toi-même : régler les entrées et regarder les lampes. »

    Scénario: Deux sorties ne se branchent pas ensemble
      Étant donné le livre « Les portes logiques » ouvert à la page « Le robot prudent »
      Quand je touche « ET » dans la réserve du plan
      Et je tire un fil de l'interrupteur « M » jusqu'à la sortie de la porte que je viens de poser
      Alors le plan me dit « Deux sorties ne se branchent pas ensemble : qui croire si l'une dit 1 et l'autre 0 ? Relie une sortie à une entrée. »
      Et le plan a 4 pièces et 0 fil
