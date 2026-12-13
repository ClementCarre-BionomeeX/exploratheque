# Rayon Villes — questions et choix appliqués

Chaque question a reçu un choix pour avancer ; on peut le changer plus tard.

1. **Nom des villes.** Lettres A, B, C… ou vrais noms ? *Choix : des lettres (faciles à citer dans le texte : « le fil A–C »). Königsberg garde N, S, I, E (rives et îles).*
2. **Couleur du rayon.** `--rayon-villes` n'existe pas dans `commun/style.css` (interdit d'y toucher). *Choix : jeton défini dans `villes.css` (`:root { --rayon-villes: #b0702a }`, brun-orangé « carte ancienne »).*
3. **Titre du rayon.** *Choix : « Villes et réseaux ». Planches : Relier (3 livres, dont la panne), Les chemins, Défis de géomètre, Atelier.*
4. **Pythagore.** *Choix : page « Mesurer un fil » avec la règle (on touche deux points, elle compte les carreaux en largeur/hauteur et donne la longueur) ; page bonus « Le truc des carrés » (carrés dessinés sur les trois côtés, 9 + 16 = 25), le nom « théorème de Pythagore » dans une bulle.*
5. **Graphe / arbre / pont.** *Choix : jamais dans le texte principal ; donnés en bonus avec une bulle (« les mathématiciens appellent ça… ») : graphe et arbre (livre 1), pont et point d'articulation (panne), point de Steiner (carrefour).*
6. **Dijkstra : distances égales.** Deux villes au crayon à égalité (F et G à 9,6 km). *Choix : dans « Sois l'onde », l'enfant peut choisir l'une ou l'autre ; le texte le dit.*
7. **Routes de Dijkstra.** *Choix : longueur à vol d'oiseau de chaque route, réseau fixe de 9 villes sans croisement (vérifié par le test) ; peu de routes pour que les détours comptent.*
8. **Carte du piège du plus proche voisin.** *Choix : carte trouvée par recherche sur des cartes au hasard (le voisin fait 38 % de trop, sans trajets superposés illisibles) ; le test vérifie ≥ 30 % et que « décroiser » retrouve le meilleur, comme annoncé.*
9. **Grand problème ouvert.** *Choix : dit simplement (« personne ne connaît de méthode rapide qui trouve toujours le meilleur tour, et personne n'a prouvé qu'elle n'existe pas »), avec le prix d'un million de dollars (« P contre NP ») ; temps de calcul à un milliard de tours par seconde calculés en direct.*
   — Tranché par Clément le 13/12 : on garde tel quel.
10. **Astuce bonus du grand tour.** *Choix : « décroiser » (2-opt) ajouté, film sur la carte piège ; honnête : « pas toujours le meilleur ».*
11. **Steiner à 4 villes.** *Choix : carré de 6 km, deux carrefours câblés A-D / B-C (le « H » couché) ; le meilleur calculé pour ce câblage (égal au meilleur général, vérifié par le test). Triangle aplati (angle > 120°) : le carrefour est « aimanté » par les villes, et le meilleur est sur C.*
12. **Pourquoi 120° ?** *Choix : explication par trois élastiques de même force (équilibre) + bulles de savon ; pas de démonstration géométrique.*
13. **Euler : points ou villes ?** *Choix : « points » dans ce livre (des rives et des îles ne sont pas des villes) ; ponts doubles dessinés en courbes.*
14. **Livre panne (ajouté à la demande).** Trouver le réseau solide le moins cher est difficile en général. *Choix : méthode simple (plus court réseau, puis fil le moins cher qui fait une boucle autour de chaque fil indispensable) comparée au vrai minimum par recherche exhaustive (7 villes au plus dans l'appli et l'atelier). Sur la carte du livre, la méthode simple fait 31,5 km contre 27,4 km (une grande boucle) : vérifié par le test.*
15. **Variante « une ville en panne ».** *Choix : carte de 6 villes ; « ✔ Vérifier » éteint chaque ville une par une ; le bouton « 💡 Le meilleur » donne le minimum exhaustif.*
16. **Atelier.** *Choix : 12 villes au plus ; l'onde roule sur les fils de l'enfant (ce sont ses routes), départ et arrivée choisis en touchant deux villes ; meilleur tour jusqu'à 9 villes ; réseau solide exact jusqu'à 7 villes. Toucher une ville avec l'outil 🏠 l'enlève (la faire glisser la déplace).*
17. **Ordre des livres.** *Choix : le livre de la panne est rangé juste après « Le moins de fil possible » (planche Relier), comme demandé.*
