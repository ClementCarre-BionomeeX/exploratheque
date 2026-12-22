# SPDX-License-Identifier: LGPL-3.0-or-later
# Bilan de tests/audit-telephone.cjs : chiffres par écran, par composant commun et par rayon.
# usage : python3 tests/audit-telephone-bilan.py audit-telephone.json
import json, sys, collections

d = json.load(open(sys.argv[1]))
ok = [r for r in d if 'echec' not in r]
livres = [r for r in ok if r['type'] == 'livre']
noms = sorted({r['nom'] for r in livres})
ecrans = sorted({r['ecran'] for r in ok}, key=lambda e: (int(e.split('x')[0]) > int(e.split('x')[1]), e))
print(f"relevés {len(d)}, échecs {len(d) - len(ok)}, livres {len(noms)}, écrans {', '.join(ecrans)}")
print([(r['nom'], r['ecran'], r['echec'][:80]) for r in d if 'echec' in r][:10])


def pct(n, t):
    return f"{n}/{t} ({round(100 * n / max(1, t))} %)"


print('\n| écran | débord. horiz. | appli ne tient pas (Faire) | échelle < 0,75 | texte > 1 écran (Lire) | texte > 2 écrans | Montre-moi hors vue | pages avec cibles < 44 px | pages avec texte < 12 px | erreurs |')
print('|---|---|---|---|---|---|---|---|---|---|')
for e in ecrans:
    L = [r for r in livres if r['ecran'] == e]
    t = len(L)
    print(f"| {e} | {pct(sum(r['debordeH'] for r in L), t)} | {pct(sum(not r.get('appliTientTel', True) for r in L), t)} | "
          f"{pct(sum(r.get('appliEchelleTel', 1) < .75 for r in L), t)} | {pct(sum(r.get('texteEcransTel', 0) > 1 for r in L), t)} | "
          f"{pct(sum(r.get('texteEcransTel', 0) > 2 for r in L), t)} | {pct(sum(r['montresHorsVue'] > 0 for r in L), t)} | "
          f"{pct(sum(r['ciblesPetites'] > 0 for r in L), t)} | {pct(sum(r['petitTexte'] > 0 for r in L), t)} | {sum(bool(r['erreurs']) for r in L)} |")

L = [r for r in livres if r['ecran'] == '360x740']
print('\n360x740 : cibles < 44 px au total', sum(r['ciblesPetites'] for r in L), 'sur', sum(r['cibles'] for r in L))
c = collections.Counter(x for r in L for x in r['exemplesPetites'])
print('classes des petites cibles (pages touchées) :', c.most_common(14))
print('nav hors vue :', collections.Counter(x for r in L for x in r['navHorsVue']))
print('Montre-moi/verrou hors vue :', sum(r['montresHorsVue'] for r in L), 'sur', sum(r['montres'] for r in L))
print('blocs (Blockly) :', [r['nom'] for r in L if r['blockly']])
print('glisser :', len([r for r in L if r['glisser']]), [r['nom'] for r in L if r['glisser']][:20])
print('selects :', len([r for r in L if r['selects']]), 'menus ▾ :', len([r for r in L if r['menusFleche']]), [r['nom'] for r in L if r['menusFleche']][:12])
print('canevas/svg grands :', len([r for r in L if r['canevas']]))
print('texte médian (écrans tel.) :', sorted(r.get('texteEcransTel', 0) for r in L)[len(L) // 2], 'max', max(r.get('texteEcransTel', 0) for r in L))
print('échelle appli < 0,75 :', sorted(((r['appliEchelleTel'], r['nom'], r['appliLargeurNat'], r['appliHauteurNat']) for r in L if r.get('appliEchelleTel', 1) < .75))[:40])
print('débordement horizontal 360 :', [r['nom'] for r in L if r['debordeH']])
print('erreurs :', [(r['nom'], r['erreurs'][:1]) for r in L if r['erreurs']][:10])
P = [r for r in livres if r['ecran'] == '740x360']
print('\n740x360 échelle appli médiane', sorted(r.get('appliEchelleTel', 1) for r in P)[len(P) // 2], '; < 0,6 :', len([r for r in P if r.get('appliEchelleTel', 1) < .6]))
print('texte médian paysage :', sorted(r.get('texteEcransTel', 0) for r in P)[len(P) // 2])
print('\nAccueil :')
for r in ok:
    if r['type'] == 'accueil':
        print(' ', r['nom'], r['ecran'], 'débord', r['debordeH'], 'petites', r['ciblesPetites'], r['exemplesPetites'][:4], 'texte<12', r['petitTexte'], 'défile', r.get('pageDefileV'), r.get('fenetreDefile'), r['erreurs'][:1])
print('\nPar rayon (360x740) : appli ne tient pas / livres')
par = collections.defaultdict(lambda: [0, 0])
for r in L:
    k = r['nom'].split('/')[0]; par[k][1] += 1; par[k][0] += not r.get('appliTientTel', True)
print(dict(par))
