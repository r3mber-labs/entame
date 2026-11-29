# Vérifie que le texte de chaque page juridique / support est identique à sa copie immuable versions/<id>-1.0.html (référence : les copies
# sont produites par generer.py à partir de docs/LEGAL/V1 ; l'ancienne référence e214e52 ne vaut plus depuis les textes V1), hors habillage
# (style, liens de tête, en-tête, pied), titre et liens relatifs (versions/ ↔ ./, ../).
import re,pathlib,sys
S=pathlib.Path(__file__).resolve().parents[1]
def norm(s):
    s=re.sub(r'<!-- habillage:(entete|pied) -->.*?<!-- /habillage:\1 -->','',s,flags=re.S)
    s=re.sub(r'<link [^>]*>|<title>.*?</title>|<meta name="(theme-color|twitter:card)"[^>]*>|<meta property="og:[^"]*"[^>]*>','',s)
    return re.sub(r'href="(\.\./|\./|versions/)','href="',s)
ok=True
for page in ['support','conditions','confidentialite','mentions-legales']:
    a=norm((S/f'{page}.html').read_text()); b=norm((S/f'versions/{page}-1.0.html').read_text())
    print(f'{page}.html <= versions/{page}-1.0.html','IDENTIQUE' if a==b else 'ÉCART'); ok&=a==b
sys.exit(0 if ok else 1)
