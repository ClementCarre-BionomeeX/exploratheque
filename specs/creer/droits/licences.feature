# language: fr
# Rayon « Créer et raconter », planche « ©️ Ce que je crée m'appartient » — livre « Les licences : donner la permission ».
# Code : rayons/creer/livres/licences.js (les pages), rayons/creer/droits/licences.js (les licences Creative Commons,
#        les remix possibles), rayons/creer/droits/badge.js (le badge dessiné).

Fonctionnalité: Les licences — donner la permission à l'avance
  Une licence dit d'avance ce que les autres peuvent faire. Les licences Creative Commons se composent
  de quatre briques (BY, SA, NC, ND). Certaines se mélangent, d'autres non.

  Règle: Mélanger deux œuvres : quelles licences pour le résultat ? (moteur, sans navigateur)

    Plan du scénario: Les licences possibles d'un remix
      Quand je mélange une œuvre sous « <a> » et une œuvre sous « <b> »
      Alors le remix peut être partagé sous : <possibles>

      Exemples:
        | a        | b           | possibles                          |
        | CC BY    | CC BY-SA    | CC BY-SA                           |
        | CC BY    | CC BY-NC    | CC BY-NC, CC BY-NC-SA, CC BY-NC-ND |
        | CC BY-NC | CC BY-NC-SA | CC BY-NC-SA                        |
        | CC0      | CC BY-SA    | CC BY-SA                           |
        | CC BY-SA | CC BY-NC    | rien : le mélange est impossible   |
        | CC BY-ND | CC BY       | rien : le mélange est impossible   |
        | CC BY-SA | CC BY-NC-SA | rien : le mélange est impossible   |

    Scénario: Deux œuvres sous CC0 se partagent sous n'importe quelle licence
      Quand je mélange une œuvre sous « CC0 » et une œuvre sous « CC0 »
      Alors le remix peut être partagé sous : CC0, CC BY, CC BY-SA, CC BY-ND, CC BY-NC, CC BY-NC-SA, CC BY-NC-ND

  @navigateur
  Règle: Du « tout est interdit » au « tout est permis »

    Scénario: Chaque cran montre un badge et sa phrase
      Étant donné le livre du rayon Créer « Les licences : donner la permission » ouvert à la page « Une permission donnée d'avance »
      Alors dans l'appli, je lis « Touche un cran. »
      Quand je touche « Presque tout »
      Alors dans l'appli, je lis « CC BY Presque tout — On peut tout faire, à condition de citer le nom. »

    Scénario: Les quatre briques s'expliquent quand on les touche
      Étant donné le livre du rayon Créer « Les licences : donner la permission » ouvert à la page « Les quatre briques »
      Quand je touche « NC : Pas pour gagner de l'argent »
      Alors dans l'appli, je lis « On n'a pas le droit de la vendre ni de s'en servir pour gagner de l'argent. »

    Scénario: Le tableau des six licences
      Étant donné le livre du rayon Créer « Les licences : donner la permission » ouvert à la page « Les six licences »
      Alors le tableau des licences dit pour chacune ce qu'on peut faire :
        | licence     | changer | gagner de l'argent | partager pareil |
        | CC BY       | ✅      | ✅                 | —               |
        | CC BY-SA    | ✅      | ✅                 | ☑️              |
        | CC BY-ND    | —       | ✅                 | —               |
        | CC BY-NC    | ✅      | —                  | —               |
        | CC BY-NC-SA | ✅      | —                  | ☑️              |
        | CC BY-NC-ND | —       | —                  | —               |
      Quand je touche « Montre-moi la plus fermée »
      Alors dans l'appli, je lis « Tu peux la copier et la partager si tu dis mon nom, sans la changer et sans gagner d'argent. »

  @navigateur
  Règle: « Partage pareil » : l'hypothèse d'abord

    Contexte:
      Étant donné le livre du rayon Créer « Les licences : donner la permission » ouvert à la page « Partager dans les mêmes conditions »

    Scénario: Avant mon hypothèse, la chaîne du partage est fermée
      Alors dans la chaîne du partage, les licences du suivant ne se touchent pas encore

    Scénario: Même une licence « plus prudente » est refusée après CC BY-SA
      Quand je choisis la carte « Oui, NC est encore plus prudent » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « La règle SA dit : Non, ce n'est pas la même licence. Une surprise »
      Et la comparaison de mon hypothèse dit « SA oblige le remix à garder exactement CC BY-SA. Ce qui a été donné reste donné. »
      Et le message sous l'appli dit « Nour ne peut pas choisir CC BY-NC »
      Et dans le texte, je lis « La règle qui aide ici : « SA oblige à garder CC BY-SA ». »

  @navigateur
  Règle: Le mélangeur de licences s'ouvre après l'hypothèse

    Contexte:
      Étant donné le livre du rayon Créer « Les licences : donner la permission » ouvert à la page « Mélanger deux œuvres »

    Scénario: D'abord mon hypothèse
      Alors dans l'appli, je lis « 🔒 Fais d'abord ton hypothèse, à gauche : le mélangeur s'ouvre ensuite. »

    Scénario: CC BY-SA et CC BY-NC se contredisent ; CC BY et CC BY-NC vont ensemble
      Quand je choisis la carte « Non, il faut demander » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, il faut demander. C'est bien ce qui se passe ! »
      Et dans l'appli, je lis « ❌ Ce mélange n'est pas possible sans demander aux auteurs. »
      Et dans l'appli, je lis « CC BY-SA oblige à partager pareil (donc à permettre la vente), mais CC BY-NC interdit la vente. »
      Quand je règle le mélangeur sur « CC BY » pour le dessin de Sacha et « CC BY-NC » pour l'histoire de Nour
      Alors dans l'appli, je lis « ✅ C'est possible. Le remix peut être partagé sous : CC BY-NC, CC BY-NC-SA, CC BY-NC-ND. Et il faut citer les deux auteurs. »
