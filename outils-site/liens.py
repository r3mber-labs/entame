# MIGRATION UNIQUE, déjà appliquée à t/ et a/ (échoue si rejouée : CSP_OLD absente). Conservée pour mémoire.
import re,sys
sys.path.insert(0,__import__("os").path.dirname(__file__))
from chrome import svg,S
CSP_OLD="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"
CSP_NEW="default-src 'none'; script-src 'unsafe-inline'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"
for d in ['t','a']:
    p=S/d/'index.html'; s=p.read_text()
    assert CSP_OLD in s; s=s.replace(CSP_OLD,CSP_NEW)
    head=('<link rel="stylesheet" href="../assets/site.css">\n<link rel="icon" href="../assets/img/icon-32.png" sizes="32x32">\n'
          '<link rel="apple-touch-icon" href="../assets/img/icon-180.png">\n'
          '<meta name="theme-color" content="#090A0D" media="(prefers-color-scheme: dark)">\n'
          '<meta name="theme-color" content="#F2E5D1" media="(prefers-color-scheme: light)">')
    s,n=re.subn(r'<style>.*?</style>',head,s,flags=re.S); assert n==1
    hdr=('<header class="site-head"><a class="wm" href="../" aria-label="ENTAME : Jeu de Tarot, accueil">'+svg+'</a></header>')
    s=s.replace('<body>\n<main>','<body>\n'+hdr+'\n<main class="link">')
    s=re.sub(r'<h1>(.*?)</h1>',r'<p class="sec-name">Entre amis</p>\n  <h1>\1</h1>',s,count=1)
    s=s.replace('<button type="button" id="copier">','<button type="button" class="pill" id="copier">')
    s=s.replace('<a class="btn" href=','<a class="prim" href=')
    s=s.replace('<a href="/confidentialite.html">Confidentialité</a> · <a href="/">Assistance</a>','<a href="../confidentialite.html">Confidentialité</a> · <a href="../support.html">Assistance</a>')
    assert 'class="prim"' in s and 'class="pill"' in s and '../support.html' in s and 'main class="link"' in s
    p.write_text(s)
