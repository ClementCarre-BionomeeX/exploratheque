# La boîte magique

La machine mystère de L'Exploratheque dans une vraie boîte : un Raspberry Pi 4, un écran 7 pouces,
3 molettes (une par nombre, de −99 à +99) et 6 boutons d'arcade. La page `boite/index.html` ne se joue
qu'avec ces commandes. Le moteur est celui du site (`rayons/science/methode/machines.js`).

## Les trois modes

- 🔬 **Test par test** : on compose trois nombres, on parie OUI (vert) ou NON (rouge), la machine répond.
- 🧪 **Plan d'expérience** : on choisit l'idée à mettre à l'épreuve, on prépare 5 à 10 tests avec ce que
  l'idée prédit, la machine juge le plan (`analyserPlan`, rasoir d'Ockham), puis le bleu lance tout.
- 🥼 **Labo** : le même plan, sans aucune aide. La machine ne donne que ses réponses ; relecture
  facultative après une annonce.

## Les commandes (touches de clavier)

Sur le Pi, un petit programme traduit molettes et boutons en ces touches. Sur un ordinateur, on joue au clavier.

| Commande | Touches |
| --- | --- |
| Molette 1 : + / − / appui | `a` / `q` / `w` |
| Molette 2 : + / − / appui | `z` / `s` / `x` |
| Molette 3 : + / − / appui | `e` / `d` / `c` |
| Bouton vert | `1` ou `o` |
| Bouton rouge | `2` ou `n` |
| Bouton jaune (je connais la règle) | `3` ou `j` |
| Bouton bleu (lancer) | `4` ou `b` |
| Bouton blanc (solution) | `5` ou `l` |
| Bouton noir (retour ; appui long 1,5 s : menu) | `6`, `Échap` ou `Retour arrière` |

Au clavier, les flèches marchent aussi : ← → choisissent la molette, ↑ ↓ la tournent, `Entrée` appuie dessus.
Tourner vite (deux crans à moins de 70 ms) fait avancer de 5.

## L'essayer sur un ordinateur

Les modules JavaScript demandent un petit serveur. À la racine du dépôt :

```sh
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000/boite/ (fenêtre en 1280 × 720 pour voir comme sur l'écran de la boîte).

## Batterie

La page lit `boite/etat/batterie.json` toutes les 30 s (`{ "pct": 87, "charge": false }`), écrit par le
programme des molettes sur le Pi (phase 2). Sans ce fichier, rien ne s'affiche.
