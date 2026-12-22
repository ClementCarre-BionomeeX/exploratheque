# language: fr
# Livre « Les matériaux des Anciens » (rayon Atomes, planche « 🏺 Avant les atomes »).
# Code décrit : rayons/atomes/livres/materiaux-anciens.js (mélangeur de métaux, défi de l'artisan romain,
# métaux et planètes, Lavoisier, Davy, frise à ranger, élément caché, annonce à lire),
# rayons/atomes/anciens/donnees-livre.js et faits.js (les faits sourcés).
@navigateur
Fonctionnalité: Les matériaux des Anciens — ce qu'on fabriquait avant de connaître les éléments
  Bronze, chaux, alun, verre : les Anciens fabriquaient beaucoup de choses sans savoir
  de quoi elles étaient faites. Je joue à l'artisan, à l'alchimiste et au savant.

  Règle: Le mélangeur de métaux : deux ingrédients font un alliage… ou rien de connu

    Plan du Scénario: <a> + <b>
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Mélanger les métaux »
      Alors je lis « Choisis deux ingrédients. » dans l'appli
      Quand je mets « <a> » puis « <b> » dans le mélangeur de métaux
      Alors je lis « <resultat> » dans l'appli

      Exemples:
        | a      | b                     | resultat                                                                     |
        | cuivre | étain                 | 🔔 Le bronze : surtout du cuivre, avec environ 12 % d'étain.                 |
        | cuivre | zinc (dans sa pierre) | 🎺 Le laiton : du cuivre et du zinc. Doré et brillant.                       |
        | fer    | un peu de carbone     | ⚔️ L'acier : du fer avec un tout petit peu de carbone.                       |
        | étain  | fer                   | Ce mélange n'a pas de nom ancien connu. Essaie une autre paire !             |

  Règle: Le défi de l'artisan romain : une hypothèse par objet

    Scénario: La statue en bronze, oui ; la cuillère en aluminium, non
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Le défi de l'artisan romain »
      Alors je lis « 0 hypothèse sur 12 objets · 0 confirmée » dans l'appli
      Quand je réponds « Oui » pour « Une statue en bronze » dans la liste
      Alors la ligne « Une statue en bronze » de la liste dit « 👍 Ton hypothèse tient. Oui : Le bronze (cuivre + étain) existe depuis environ 3 500 ans avant J.-C. »
      Quand je réponds « Oui » pour « Une cuillère en aluminium » dans la liste
      Alors la ligne « Une cuillère en aluminium » de la liste dit « 🤔 Surprise ! Non : Le métal aluminium n'a été obtenu qu'en 1825. Le Romain avait l'alun, pas le métal. »
      Et je lis « 2 hypothèses sur 12 objets · 1 confirmée » dans l'appli

  Règle: Les alchimistes reliaient sept métaux à sept « planètes »

    Scénario: Les sept paires justes
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Les alchimistes et les planètes »
      Alors je lis « ☉ L'or brille jaune, comme le Soleil. » dans l'appli
      Quand je relie les métaux aux planètes :
        | métal   | planète   |
        | or      | le Soleil |
        | argent  | la Lune   |
        | cuivre  | Vénus     |
        | étain   | Jupiter   |
        | plomb   | Saturne   |
        | fer     | Mars      |
        | mercure | Mercure   |
      Et je touche le bouton « 🔒 Je vérifie mes 7 paires »
      Alors la vérification des planètes montre 7 paires justes
      Et le livre a gardé 1 hypothèse en mémoire

    Scénario: Une paire inversée est signalée
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Les alchimistes et les planètes »
      Quand je relie les métaux aux planètes :
        | métal   | planète   |
        | or      | la Lune   |
        | argent  | le Soleil |
        | cuivre  | Vénus     |
        | étain   | Jupiter   |
        | plomb   | Saturne   |
        | fer     | Mars      |
        | mercure | Mercure   |
      Et je touche le bouton « 🔒 Je vérifie mes 7 paires »
      Alors la vérification des planètes montre 5 paires justes

  Règle: Lavoisier : ce qu'on ne peut pas casser est un élément

    Scénario: La lumière n'est pas une matière ; l'or est un vrai élément
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Lavoisier : ce qu'on ne peut pas casser »
      Alors je lis « 0 hypothèse sur 10 · 0 confirmée » dans l'appli
      Quand je réponds « Vrai élément » pour « La lumière » dans la liste
      Alors la ligne « La lumière » de la liste dit « 🤔 Surprise ! La lumière et la chaleur ne sont pas des matières : on ne peut pas les peser. »
      Quand je réponds « Vrai élément » pour « L'or » dans la liste
      Alors la ligne « L'or » de la liste dit « 👍 Ton hypothèse tient. »
      Et je lis « 2 hypothèses sur 10 · 1 confirmée » dans l'appli

    Scénario: Davy casse la chaux avec la pile électrique
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Davy et la pile électrique »
      Alors je lis « La pile de Volta : des disques de cuivre et de zinc empilés » dans l'appli
      Quand je touche le bouton « Montre-moi l'expérience »
      Alors je lis « … et il arrache le calcium à l'oxygène ! Un métal tout neuf, gris argenté : le calcium (1808). » dans l'appli

    Scénario: Démocrite coupe un grain d'or huit fois
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Démocrite : l'atome sans expérience »
      Quand je touche le bouton « Montre-moi : coupe 8 fois »
      Alors je lis « Coupé 8 fois. Trop petit pour le voir ! » dans l'appli
      Et je lis « Mais il n'avait aucun moyen de le vérifier. » dans l'appli

  Règle: Les jeux de la fin : ranger dans le temps, trouver l'élément caché

    Scénario: Sept moments rangés du plus ancien au plus récent
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Quand a-t-on su ? »
      Quand je range les moments dans cet ordre :
        | Premier bronze  |
        | Empédocle       |
        | Le béton romain |
        | Lavoisier       |
        | Volta           |
        | Davy            |
        | Hall et Héroult |
      Et je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors je lis « 3 500 av. J.-C. · 🔔 Premier bronze : cuivre + étain » dans l'appli
      Et je lis « 1886 · 🥫 Hall et Héroult : l'aluminium devient bon marché » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire

    Scénario: Dans l'alun se cache l'aluminium
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « L'élément caché »
      Alors je lis « 0 hypothèse sur 8 · 0 confirmée » dans l'appli
      Quand je réponds « calcium » pour « L'alun » dans la liste
      Alors la ligne « L'alun » de la liste dit « 🤔 »
      Quand je réponds « étain » pour « Le bronze » dans la liste
      Alors je lis « 2 hypothèses sur 8 · 1 confirmée » dans l'appli

    # CONSTATS probabilites n° C6 : la phrase de correction oublie l'article et l'élision (« Ce n'est pas calcium : c'est le aluminium. »).
    @bug
    Scénario: Défaut : la correction écrit « Ce n'est pas calcium : c'est le aluminium. »
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « L'élément caché »
      Quand je réponds « calcium » pour « L'alun » dans la liste
      Alors la ligne « L'alun » de la liste dit « 🤔 Ce n'est pas calcium : c'est le aluminium. »

  Règle: Une annonce se lit avec un esprit scientifique

    Scénario: Chaque question touchée donne sa réponse
      Étant donné le livre « Les matériaux des Anciens » ouvert à la page « Une annonce à lire avec un esprit scientifique »
      Alors je ne lis pas « c'est calculé par ordinateur » dans l'appli
      Quand je touche le bouton « ❓ Est-ce mesuré ? »
      Alors je lis « Non : c'est calculé par ordinateur. Et les centrales à fusion dont il parle sont pour le futur. » dans l'appli
      Et je lis « L'or du CERN a été mesuré, et l'article est paru dans une revue après relecture. » dans l'appli
