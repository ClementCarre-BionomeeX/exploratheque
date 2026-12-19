#!/usr/bin/env python3
# SPDX-License-Identifier: LGPL-3.0-or-later
"""Lit brut/wikipedia-en-list-of-nuclides-extrait.txt (Wikipédia, « List of nuclides », tableaux NUBASE 2020)
et écrit ../noyaux.js : les noyaux stables (protons Z, neutrons N) et les radioactifs très lents (demi-vie > 10^8 ans).
usage : python3 noyaux.py   (tests/atomes-atome-check.mjs relit le fichier brut et compare)"""
import json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
t = open(os.path.join(ICI, 'brut', 'wikipedia-en-list-of-nuclides-extrait.txt')).read()
LIGNE = re.compile(r'\|\|_row_count\|\|\[\[[^\]]*\]\]\|\|\s*(\d+)\s*\|\|\s*(\d+)\s*\|\|\s*(\d+)\s*\|\|')
i = t.index('===Primordial radioactive')
stables = sorted({(int(z), int(n)) for a, z, n in LIGNE.findall(t[:i])})
lents = sorted({(int(z), int(n)) for a, z, n in LIGNE.findall(t[i:])} - set(stables))
for a, z, n in LIGNE.findall(t): assert int(a) == int(z) + int(n)
with open(os.path.join(ICI, '..', 'noyaux.js'), 'w') as f:
    f.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n'
            '// Écrit par donnees/noyaux.py depuis donnees/brut/wikipedia-en-list-of-nuclides-extrait.txt (Wikipédia « List of nuclides », NUBASE 2020).\n'
            '// [protons, neutrons] : STABLES = noyaux stables ; LENTS = radioactifs qui se défont très lentement (plus de 100 millions d\'années).\n')
    f.write('export const STABLES = ' + json.dumps(stables, separators=(',', ':')) + ';\n')
    f.write('export const LENTS = ' + json.dumps(lents, separators=(',', ':')) + ';\n')
print(len(stables), 'stables,', len(lents), 'lents')
