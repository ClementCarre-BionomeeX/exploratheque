# SPDX-License-Identifier: LGPL-3.0-or-later
# Met la couche des joueurs (commun/profils.js) dans l'Atelier de chimie :
#   python3 tests/profils-chimie.py ~/atelier-chimie/index.html   → copie EN LIGNE (dépôt séparé, appli en un seul fichier)
#   python3 tests/profils-chimie.py gros-livres/atelier-chimie/index.html --copie  → lien vers ../../commun/profils.js
# Relancer après chaque changement de commun/profils.js (tests/profils.cjs vérifie que la copie en ligne est identique).
import pathlib, re, sys

ici = pathlib.Path(__file__).resolve().parent.parent
cible = pathlib.Path(sys.argv[1])
copie = '--copie' in sys.argv
s = cible.read_text()
s = re.sub(r'<!-- profils:debut -->.*?<!-- profils:fin -->\n?', '', s, flags=re.S)
s = re.sub(r'<!-- profils-bouton:debut -->.*?<!-- profils-bouton:fin -->\n?', '', s, flags=re.S)
if copie:
    couche = '<script src="../../commun/profils.js"></script>'
else:
    couche = '<script>\n' + (ici / 'commun/profils.js').read_text() + '</script>'
s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><!-- profils:debut -->' + couche + '<!-- profils:fin -->\n', 1)
etagere, bas = ('../../', 60) if copie else ('../exploratheque/', 12)
bouton = ('<!-- profils-bouton:debut --><script>{const b=Profils.bouton("%s");b.style.cssText="position:fixed;left:12px;bottom:%dpx;z-index:9999;'
          'display:inline-flex;align-items:center;gap:.4em;background:#fff8ea;border:2px solid #5e3a1f;border-radius:999px;padding:2px 12px 2px 2px;'
          'font:800 16px Nunito,sans-serif;color:#2b2620;text-decoration:none;box-shadow:0 2px 0 #5e3a1f;max-width:12em;white-space:nowrap;overflow:hidden";'
          'document.body.append(b)}</script><!-- profils-bouton:fin -->\n') % (etagere, bas)
i = s.rindex('</body>')
s = s[:i] + bouton + s[i:]
cible.write_text(s)
print('ok', cible)
