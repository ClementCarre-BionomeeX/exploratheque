# language: fr
# Livre « C'est quoi, un atome ? » (rayon Atomes) : le grand zoom, le constructeur d'atomes,
# les neutrons, les couches et le jeu « qui se tient la main ? ».
# Code décrit : rayons/atomes/livres/atome.js (pages, hypothèses, défis), rayons/atomes/atome/applis.js
# (zoom, balance, constructeur, hypothèse sur les neutrons, jeu des mains), rayons/atomes/atome/calculs.js.
@navigateur
Fonctionnalité: C'est quoi, un atome ? — zoomer, construire, relier
  Je zoome du grain de sable jusqu'au noyau, je construis des atomes avec des protons,
  des neutrons et des électrons, et je relie des atomes qui se tiennent la main.

  Règle: Le grand zoom : dix fois plus près à chaque étape

    Scénario: Sept zooms séparent le grain de sable de l'atome
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le grand zoom »
      Alors l'appli de droite dit « Largeur de la fenêtre : 1 centimètre »
      Et mon hypothèse rappelle « Chaque zoom ×10 enlève un zéro à la taille de la fenêtre. »
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 7 zooms. »
      Et la comparaison de mon hypothèse dit « 1 mm ÷ 100 picomètres = 10 000 000 : sept zéros, donc 7 zooms ×10. »
      Et l'appli de droite dit « Largeur de la fenêtre : 1 dix-millionième de millimètre (100 picomètres) »
      Et l'appli de droite dit « Un seul atome remplit la fenêtre. »

    Scénario: Je zoome jusqu'au noyau, et le zoom s'arrête là
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le grand zoom »
      Quand je touche « 🔍 Zoomer ×10 » jusqu'à ce que le bouton se grise
      Alors l'appli de droite dit « Largeur de la fenêtre : 1 cent-milliardième de millimètre (10 femtomètres) »
      Et l'appli de droite dit « Zoom ×1 000 000 000 000 depuis le début »
      Et l'appli de droite dit « Le noyau de l'atome. Tout l'atome est des dizaines de milliers de fois plus grand que lui. »
      Quand je touche « ↩ Reculer ×10 »
      Alors l'appli de droite dit « Zoom ×100 000 000 000 depuis le début »

  Règle: Des ordres de grandeur étonnants

    Scénario: Un cheveu fait un million d'atomes de large
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Combien d'atomes côte à côte ? »
      Quand j'écris « 1000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1 million d'atomes. »
      Et la comparaison de mon hypothèse dit « Le résultat est 1 000 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « c'est le nombre de zéros (l'« ordre de grandeur ») qui compte : il y en a 3 de plus. »

    Scénario: Il faut 1 836 électrons pour peser autant qu'un proton
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Un noyau minuscule… et lourd »
      Alors mon hypothèse rappelle « Plus de 99,94 % de la masse de l'atome est dans le noyau »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1 836 électrons. »
      Et la comparaison de mon hypothèse dit « Le résultat est 18 fois plus grand que ce que tu pensais. »
      Quand je touche « Montre-moi : presque »
      Alors la bulle du livre finit par dire « 1 800 électrons : presque ! Il en manque encore quelques-uns. »

  Règle: Le constructeur : les protons décident de l'élément, les électrons de la charge, les neutrons du poids

    Scénario: Un sodium neutre, puis un électron de moins : un ion positif
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Neutre ou ion ? »
      Quand je touche « Montre-moi un sodium neutre »
      Alors le constructeur d'atomes montre 11 protons, 12 neutrons et 11 électrons
      Et l'appli de droite dit « 11 protons : c'est du sodium (n° 11) »
      Et l'appli de droite dit « ⚖️ neutre : autant d'électrons que de protons. »
      Quand je touche le bouton « enlever un électron » du constructeur
      Alors l'appli de droite dit « un ion positif (+1) : il manque 1 électron. »
      Et la page de gauche dit « 11 protons, 10 électrons : il manque un électron, l'atome a une charge +1. C'est toujours du sodium ! »

    Scénario: Un proton de plus, et c'est un autre élément
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Neutre ou ion ? »
      Quand je construis un atome de 1 proton, 0 neutron et 1 électron avec les boutons du constructeur
      Alors l'appli de droite dit « 1 proton : c'est de l'hydrogène (n° 1) »
      Quand je touche le bouton « ajouter un proton » du constructeur
      Alors l'appli de droite dit « 2 protons : c'est de l'hélium (n° 2) »
      Et l'appli de droite dit « un ion positif (+1) : il manque 1 électron. »

    Scénario: Le carbone 14 : même élément, mais un noyau qui ne tient pas
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Les neutrons : même élément, autre poids »
      Quand je touche « Carbone 14 »
      Alors la bulle du livre finit par dire « Carbone 14 : 6 protons + 8 neutrons = 14 billes dans le noyau. »
      Et l'appli de droite dit « 6 protons : c'est du carbone (n° 6) »
      Et l'appli de droite dit « un peu trop de neutrons : ce noyau n'est pas stable : il finit par se transformer tout seul (on dit qu'il est radioactif). Le noyau stable le plus proche a 7 neutrons. »
      Quand je touche « Carbone 12 »
      Alors l'appli de droite dit « ✔️ comme dans la nature : avec 6 neutrons, ce noyau est stable. »

    Plan du Scénario: Défi réussi : <defi>
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Trois défis »
      Quand je construis un atome de <p> protons, <n> neutrons et <e> électrons avec les boutons du constructeur
      Alors la bulle du livre finit par dire « Bravo, défi réussi : <defi> »

      Exemples:
        | p  | n  | e  | defi                                               |
        | 2  | 2  | 2  | Un atome d'hélium neutre avec 2 neutrons.          |
        | 8  | 8  | 8  | Un atome d'oxygène neutre avec 8 neutrons.         |
        | 17 | 18 | 18 | Un ion négatif de chlore (−1) avec 18 neutrons.    |

    Scénario: Sans proton, ce n'est aucun élément
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Trois défis »
      Quand je construis un atome de 0 proton, 0 neutron et 0 électron avec les boutons du constructeur
      Alors l'appli de droite dit « Pas de proton : ce n'est aucun élément. Ajoute au moins un proton. »

  Règle: Combien de neutrons ? Je propose une règle, la nature répond

    Scénario: « Autant de neutrons que de protons » sur l'élément tiré au sort
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Ton hypothèse : combien de neutrons ? »
      Alors l'appli de droite dit « Le graphique de la nature s'affichera quand tu auras donné ton hypothèse. »
      Quand je choisis la règle « Petit atome : autant de neutrons que de protons » et j'écris autant de neutrons que l'élément a de protons
      Et je touche « 🔎 Je vérifie »
      Alors le verdict sur mes neutrons compare mon nombre à ceux de la nature
      Et l'appli de droite dit « Sur le graphique : ⭐ ton hypothèse »
      Et l'appli de droite dit « 🎲 Un autre élément »

  Règle: Qui se tient la main ? Chaque atome doit tenir toutes ses mains

    Scénario: Deux hydrogènes se donnent la main
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le jeu : qui se tient la main ? »
      Alors l'appli de droite dit « Deux hydrogènes : relie les atomes pour que toutes les mains soient tenues. Mains libres : 2. »
      Quand je touche l'atome n° 1 puis l'atome n° 2 du jeu des mains
      Alors l'appli de droite dit « 🎉 Bravo : H₂, le dihydrogène ! Chaque atome a sa couche du dehors pleine. »
      Et l'appli de droite dit « Chaque hydrogène a 1 main : ils se la donnent. »

    Scénario: L'eau : l'oxygène donne une main à chaque hydrogène
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le jeu : qui se tient la main ? »
      Quand je touche « H₂O »
      Alors l'appli de droite dit « L'eau : relie les atomes pour que toutes les mains soient tenues. Mains libres : 4. »
      Quand je touche l'atome n° 1 puis l'atome n° 2 du jeu des mains
      Alors l'appli de droite dit « Mains libres : 2. »
      Quand je touche l'atome n° 1 puis l'atome n° 3 du jeu des mains
      Alors l'appli de droite dit « 🎉 Bravo : H₂O, l'eau ! »

    Scénario: Le dioxygène demande deux traits entre les mêmes atomes
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le jeu : qui se tient la main ? »
      Quand je touche « O₂ »
      Et je touche l'atome n° 1 puis l'atome n° 2 du jeu des mains
      Alors l'appli de droite dit « Mains libres : 2. »
      Quand je touche l'atome n° 1 puis l'atome n° 2 du jeu des mains
      Alors l'appli de droite dit « 🎉 Bravo : O₂, le dioxygène ! »

    Scénario: « 💡 Solution » montre une solution sans dire bravo
      Étant donné le livre des atomes « C'est quoi, un atome ? » ouvert à la page « Le jeu : qui se tient la main ? »
      Quand je touche « CO₂ »
      Et je touche « 💡 Solution »
      Alors l'appli de droite dit « 💡 Voilà une solution : CO₂, le dioxyde de carbone. »
      Et l'appli de droite dit « Touche ↺ pour essayer toi-même. »
      Quand je touche « ↺ Recommencer »
      Alors l'appli de droite dit « Mains libres : 8. »
