# Contrôle sans navigateur : liens internes résolus (fichiers et ancres), domaines externes, HTML bien formé.
import sys,pathlib,re
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
S=pathlib.Path(sys.argv[1]); VOID={'meta','link','img','br','hr','input','source','area','base','col','embed','wbr','track','param'}
ALLOWED_EXT={'apps.apple.com','tarot.r3mberlabs.com','www.w3.org'}  # w3.org = espace de noms SVG, jamais chargé
errs=[];ext=set()
class P(HTMLParser):
    def __init__(s): super().__init__(); s.stack=[]; s.links=[]; s.ids=set()
    def handle_starttag(s,t,a):
        a=dict(a)
        if 'id' in a: s.ids.add(a['id'])
        for k in ('href','src'):
            if a.get(k): s.links.append(a[k])
        if a.get('xmlns'): s.links.append(a['xmlns'])
        if t not in VOID: s.stack.append(t)
    def handle_startendtag(s,t,a): s.handle_starttag(t,a); (t not in VOID) and s.stack.pop()
    def handle_endtag(s,t):
        if t in VOID: return
        if not s.stack or s.stack[-1]!=t: errs.append(f'{s.f}: balise </{t}> inattendue (pile {s.stack[-3:]})'); return
        s.stack.pop()
pages={}
for f in sorted(S.rglob('*.html')):
    if '.git' in f.parts: continue
    p=P(); p.f=f.relative_to(S); p.feed(f.read_text()); p.close()
    if p.stack: errs.append(f'{p.f}: non fermé {p.stack}')
    pages[f.resolve()]=p
for f,p in pages.items():
    for l in p.links:
        u=urlsplit(l)
        if u.scheme in ('http','https'): ext.add(u.netloc); continue
        if u.scheme=='mailto': continue
        if u.scheme: errs.append(f'{p.f}: schéma {l}'); continue
        base=S if u.path.startswith('/') else f.parent
        tgt=(base/unquote(u.path.lstrip('/'))) if u.path else f
        tgt=tgt.resolve()
        if tgt.is_dir(): tgt=tgt/'index.html'
        if not tgt.exists(): errs.append(f'{p.f}: lien cassé {l}'); continue
        if u.fragment and tgt in pages and u.fragment not in pages[tgt].ids: errs.append(f'{p.f}: ancre absente {l}')
for c in S.rglob('*.css'):
    for m in re.findall(r'url\(([^)]+)\)',c.read_text()):
        if m.startswith('http'): ext.add(urlsplit(m).netloc)
        elif not m.startswith('data:') and not (c.parent/m).exists(): errs.append(f'{c}: url cassée {m}')
bad=ext-ALLOWED_EXT
print('pages',len(pages),'| domaines externes :',sorted(ext))
for e in errs: print('ERREUR',e)
if bad: print('DOMAINES NON AUTORISÉS',bad)
sys.exit(1 if errs or bad else 0)
