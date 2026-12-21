# language: fr
# Rayon Le vivant — « 🌳 L'arbre du vivant » (livre « vivant/arbre-du-vivant »).
# Code : rayons/vivant/livres/arbre-du-vivant.js (l'appli : arbre à toucher, questions de cousins, atelier),
#        rayons/vivant/commun/arbre.js (l'arbre de référence, l'ancêtre commun),
#        rayons/vivant/commun/caracteres.js (les 9 espèces de l'atelier, le tableau des caractères, le juge).

Fonctionnalité: L'arbre du vivant : qui est cousin de qui ?
  Toutes les espèces des fiches sont rangées dans un arbre. Deux espèces sont d'autant plus proches cousines
  que leurs branches se rejoignent près des feuilles. Je fais d'abord une hypothèse, puis l'arbre me montre.
  À la fin, je fabrique moi-même l'arbre de 9 espèces, et un juge m'explique chaque groupe.

  Règle: Deux branches se rejoignent à leur ancêtre commun le plus proche

    Plan du scénario: L'ancêtre commun de deux branches
      Quand je cherche où se rejoignent les branches « <branche 1> » et « <branche 2> » de l'arbre du vivant
      Alors elles se rejoignent à l'embranchement « <ancêtre> »

      Exemples:
        | branche 1       | branche 2              | ancêtre        |
        | Champignons     | Plantes                | Eucaryotes     |
        | Champignons     | Mammifères             | Opisthocontes  |
        | Céphalopodes    | Insectes               | Protostomiens  |
        | Poissons osseux | Mammifères             | Vertébrés à os |
        | Poissons osseux | Requins et raies       | Vertébrés      |
        | Insectes        | Crustacés              | Arthropodes    |
        | Bactéries       | Mammifères             | Le vivant      |

  Règle: Le juge de l'atelier compare chaque groupe à l'arbre des scientifiques

    Scénario: Un vrai groupe est reconnu, avec le caractère hérité qui le définit
      Quand le juge de l'arbre regarde le groupe « Goliath + Isopode géant »
      Alors le juge de l'arbre l'accepte
      Et le juge de l'arbre explique « c'est bien un groupe des scientifiques, les arthropodes »
      Et le juge de l'arbre explique « squelette dehors et pattes articulées »

    Scénario: Vivre au même endroit ne fait pas un groupe : le piège de la mer
      Quand le juge de l'arbre regarde le groupe « Requin lutin + Calmar géant »
      Alors le juge de l'arbre le refuse
      Et le juge de l'arbre explique « ce groupe n'existe pas dans l'arbre des scientifiques »
      Et le juge de l'arbre explique « Le plus petit vrai groupe qui les contient tous, ce sont les animaux »
      Et le juge de l'arbre explique « Piège : « vit dans la mer », c'est un mode de vie, pas un héritage d'un ancêtre commun. »

    Scénario: Le champignon n'est pas rangé avec la plante
      Quand le juge de l'arbre regarde le groupe « Amanite tue-mouches + Chêne pédonculé »
      Alors le juge de l'arbre le refuse
      Et le juge de l'arbre explique « Amanite tue-mouches est plus proche de »

    Scénario: L'arbre des scientifiques a 8 groupes pour les 9 espèces de l'atelier
      Alors l'arbre de référence de l'atelier réunit 9 espèces en 8 groupes
      Et le juge de l'arbre accepte tous les groupes de l'arbre de référence, sans rien à préciser

  @navigateur
  Règle: Toucher deux espèces montre leur ancêtre commun

    Scénario: « Montre-moi » le goliath et le scarabée hercule
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Toucher deux espèces »
      Quand je touche le bouton de la page de gauche « le goliath et le scarabée hercule »
      Alors je lis dans l'appli du livre : « Goliath et Scarabée hercule : leur ancêtre commun le plus proche est à l'embranchement « Insectes » »
      Quand je touche le bouton de la page de gauche « le goliath et la baudroie »
      Alors je lis dans l'appli du livre : « leur ancêtre commun le plus proche est à l'embranchement « Animaux » »

    Scénario: Je touche moi-même deux feuilles de l'arbre
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Toucher deux espèces »
      Quand je touche dans l'arbre la feuille « Calmar géant »
      Alors je lis dans l'appli du livre : « Calmar géant choisi. Touche une deuxième espèce. »
      Quand je touche dans l'arbre la feuille « Humain »
      Alors je lis dans l'appli du livre : « Calmar géant et Humain : leur ancêtre commun le plus proche est à l'embranchement « Animaux » »
      Et 2 feuilles de l'arbre sont allumées

    Scénario: L'arbre s'explique : « 📖 Comment lire »
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Tous cousins »
      Alors l'aide « 📖 Comment lire l'arbre » est déjà dépliée et explique en 5 points, dont « On lit l'arbre de gauche à droite »
      Quand je replie l'aide « 📖 Comment lire l'arbre »
      Alors l'aide « 📖 Comment lire l'arbre » reste là, repliée

  @navigateur
  Règle: Les questions de cousins : une hypothèse verrouillée, puis l'arbre répond

    Scénario: Surprise : l'amanite est plus proche du goliath que du chêne
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Surprise n° 1 : le champignon »
      Alors la page de gauche du livre cache encore : « Les champignons sont plus proches des animaux que des plantes »
      Quand je choisis la carte « Chêne pédonculé » de mon hypothèse
      Et je choisis la raison « Ils se ressemblent, ou vivent au même endroit »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Surprise : c'est Goliath le plus proche. »
      Et la comparaison de mon hypothèse dit « Goliath se rejoint dès « Opisthocontes » »
      Et la comparaison de mon hypothèse dit « Beaucoup de gens (et de scientifiques, avant l'ADN) pensaient comme toi. »
      Et la règle rappelée après mon hypothèse est « Se ressembler ou vivre au même endroit, c'est souvent un mode de vie, pas un héritage : c'est le piège des arbres. »
      Et je lis dans la page de gauche du livre : « Les champignons sont plus proches des animaux que des plantes »
      Et je lis dans l'appli du livre : « Suis les traits rouges : l'amanite tue-mouches et le goliath se rejoignent dès « Opisthocontes » »
      Et le trophée « cousin-amanite-tue-mouches » de ce livre n'est pas gagné

    Scénario: La baudroie est plus proche de moi que du requin
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Surprise n° 2 : la baudroie »
      Quand je choisis la carte « Humain » de mon hypothèse
      Et je choisis la raison « Ils ont hérité d'un même caractère (os, chitine, ADN…) »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Humain. C'est bien le plus proche cousin. »
      Et la comparaison de mon hypothèse dit « Humain se rejoint dès « Vertébrés à os » »
      Et la règle rappelée après mon hypothèse est « Ta raison était la bonne règle »
      Et le trophée « cousin-baudroie-abyssale » de ce livre est gagné
      Et le bouton « 🔒 Je verrouille mon hypothèse » a disparu : une seule réponse

    Scénario: Tant que je n'ai pas donné mon hypothèse, l'arbre ne se laisse pas interroger
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « Surprise n° 3 : le calmar »
      Quand je touche dans l'arbre la feuille « Goliath »
      Alors je lis dans l'appli du livre : « Donne d'abord ton hypothèse (page de gauche) : ensuite, tu pourras toucher les espèces pour vérifier. »

  @navigateur
  Règle: L'atelier : je fabrique l'arbre de 9 espèces, il est vérifié une seule fois quand il est fini

    Contexte:
      Étant donné le livre du vivant « L'arbre du vivant » ouvert à la page « À toi de construire ! »

    Scénario: On ne vérifie pas un arbre en morceaux
      Alors dans l'appli, le bouton « 👀 Arbre des scientifiques » est grisé
      Quand je touche dans l'appli le bouton « 🔒 Je vérifie mon arbre »
      Alors je lis dans l'appli du livre : « Pas encore un seul arbre »
      Et je lis dans l'appli du livre : « Il reste 9 morceaux sur l'établi. »
      Et « 📒 Tes hypothèses » de ce livre a gardé 0 hypothèse

    Scénario: L'arbre des scientifiques, du premier coup
      Quand je regroupe sur l'établi le morceau de « Goliath » et celui de « Isopode géant »
      Et je regroupe sur l'établi le morceau de « Calmar géant » et celui de « Goliath »
      Et je regroupe sur l'établi le morceau de « Baudroie abyssale » et celui de « Humain »
      Et je regroupe sur l'établi le morceau de « Requin lutin » et celui de « Humain »
      Et je regroupe sur l'établi le morceau de « Calmar géant » et celui de « Requin lutin »
      Et je regroupe sur l'établi le morceau de « Amanite tue-mouches » et celui de « Goliath »
      Et je regroupe sur l'établi le morceau de « Chêne pédonculé » et celui de « Goliath »
      Et je regroupe sur l'établi le morceau de « Bactérie Escherichia coli » et celui de « Goliath »
      Et je touche dans l'appli le bouton « 🔒 Je vérifie mon arbre »
      Alors je lis dans l'appli du livre : « 🏆 Ton arbre est celui des scientifiques ! »
      Et la bulle du livre dit : « Ton arbre est exactement celui des scientifiques, du premier coup ! »
      Et le trophée « arbre-juste » de ce livre est gagné
      Et « 📒 Tes hypothèses » de ce livre a gardé 1 hypothèse

    Scénario: Un arbre qui tombe dans le piège de la mer est expliqué, puis je peux le corriger
      Quand je regroupe sur l'établi le morceau de « Requin lutin » et celui de « Calmar géant »
      Et je regroupe sur l'établi tous les morceaux qui restent
      Et je touche dans l'appli le bouton « 🔒 Je vérifie mon arbre »
      Alors je lis dans l'appli du livre : « Ton arbre : 1 groupe juste sur 2 »
      Et je lis dans l'appli du livre : « Requin lutin et Calmar géant : ce groupe n'existe pas dans l'arbre des scientifiques. »
      Et je lis dans l'appli du livre : « Piège : « vit dans la mer » »
      Et je lis dans l'appli du livre : « Tu peux encore préciser : à l'intérieur, certains sont plus proches que d'autres. »
      Et la bulle du livre dit : « Lis les explications sous ton arbre : elles disent quel caractère regarder. »
      Et dans l'appli, le bouton « 🔗 Regrouper » est grisé
      Et dans l'appli, le bouton « 👀 Arbre des scientifiques » est utilisable
      Quand je touche dans l'appli le bouton « ✏️ Corriger mon arbre »
      Alors la bulle du livre dit : « Corrige ton arbre en t'aidant des explications, puis vérifie-le de nouveau. »
      Et je lis dans l'appli du livre : « 🔒 Je vérifie mon arbre »

    Scénario: Le tableau des caractères signale le piège et ce qu'on sait par l'ADN
      Alors je lis dans l'appli du livre : « 🧪 Le tableau des caractères »
      Et le tableau des caractères a 9 lignes d'espèces et 13 colonnes, dont 1 piège et 2 connues par l'ADN
