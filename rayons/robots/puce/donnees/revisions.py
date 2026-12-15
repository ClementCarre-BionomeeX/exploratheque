#!/usr/bin/env python3
"""Écrit ../revisions.js : l'adresse de la révision de chaque fichier de brut/ (2e ligne de son en-tête)."""
import os
ICI = os.path.dirname(os.path.abspath(__file__))
lignes = []
for f in sorted(os.listdir(os.path.join(ICI, 'brut'))):
    url = open(os.path.join(ICI, 'brut', f)).read().split('\n')[1].strip()
    lignes.append(f"  '{f}': '{url}',")
with open(os.path.join(ICI, '..', 'revisions.js'), 'w') as s:
    s.write('// SPDX-License-Identifier: LGPL-3.0-or-later\n// Écrit par donnees/revisions.py : la révision Wikipédia de chaque fichier brut (vérifié par le test).\nexport const REVISIONS = {\n' + '\n'.join(lignes) + '\n};\n')
