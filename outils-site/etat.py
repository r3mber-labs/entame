#!/usr/bin/env python3
# python3 outils-site/etat.py avant|lance|verifier : fixe l'état du site (sans réseau).
# Source unique : les deux variantes ci-dessous ; les pages portent des blocs balisés <!-- etat:NOM -->…<!-- /etat:NOM -->.
import pathlib,re,sys
S=pathlib.Path(__file__).resolve().parents[1]
JUR=['conditions.html','confidentialite.html','mentions-legales.html','support.html']+['versions/'+n for n in ('conditions-1.0.html','confidentialite-1.0.html','mentions-legales-1.0.html','support-1.0.html','index.html')]  # habillage seul (entre marqueurs), jamais le texte
URL='https://apps.apple.com/fr/app/id6837186193'
BADGE=f'<a class="badge" href="{URL}" rel="noopener noreferrer"><img src="assets/img/badge-app-store-fr.svg" width="152" height="48" alt="Télécharger dans l’App Store"></a>'
LIEN=f'<p class="soon"><a href="{URL}" rel="noopener noreferrer">Télécharger ENTAME sur l’App Store</a></p>'
SOON='<p class="soon">Bientôt sur iPhone.</p>'
# bloc -> (fichiers, {état: contenu})
BLOCS={
 'meta-app':(['index.html'],{'avant':'','lance':'<meta name="apple-itunes-app" content="app-id=6837186193">'}),
 'nav-cta':(['index.html']+JUR,{'avant':'','lance':'<a class="pill" href="index.html#telecharger">Télécharger</a>'}),
 'hero-cta':(['index.html'],{'avant':SOON,'lance':BADGE}),
 'pied':(['index.html']+JUR,{'avant':'Bientôt sur iPhone.','lance':'Pour iPhone, sur l’App Store.'}),
 'lien-cta':(['t/index.html','a/index.html'],{'avant':SOON,'lance':LIEN}),
}
def motif(n): return re.compile(r'(<!-- etat:%s -->|/\* etat:%s \*/)(.*?)(<!-- /etat:%s -->|/\* /etat:%s \*/)'%((n,)*4),re.S)
def rel(f,t): return t.replace('href="index.html','href="../index.html') if f.startswith('versions/') else t  # pages de versions/ : liens relatifs
def ecrire(etat):
    for n,(fs,v) in BLOCS.items():
        for f in fs:
            p=S/f; p.write_text(motif(n).sub(lambda m:m.group(1)+rel(f,v[etat])+m.group(3),p.read_text()))
def lire():
    ets=set()
    for n,(fs,v) in BLOCS.items():
        for f in fs:
            m=motif(n).search((S/f).read_text()); ets.add(next((e for e in v if m and m.group(2)==rel(f,v[e])),'?'+n+'@'+f))
    return ets
def verifier():
    ets=lire()
    if len(ets)!=1 or next(iter(ets)) not in ('avant','lance'): return f'état incohérent : {sorted(ets)}'
    e=next(iter(ets)); idx=(S/'index.html').read_text(); err=[]
    pages=['index.html','t/index.html','a/index.html','404.html']+JUR
    def vue(f):  # pages juridiques : seul l'habillage est examiné (le texte est hors périmètre)
        t=(S/f).read_text()
        return t if f not in JUR else ''.join(re.findall(r'<!-- habillage:(?:entete|pied) -->.*?<!-- /habillage:(?:entete|pied) -->',t,re.S))
    n_app=sum(vue(f).count('apps.apple.com') for f in pages)
    if e=='avant':
        for f in pages:
            t=vue(f)
            for mot in ('apps.apple.com','badge-app-store','apple-itunes-app','Télécharger','App Store'):
                if mot in t: err.append(f'avant : « {mot} » présent dans {f}')
        if 'Bientôt sur iPhone' not in idx: err.append('avant : « Bientôt sur iPhone » absent de l’accueil')
    else:
        if idx.count('badge-app-store')!=1 or idx.count('apps.apple.com')!=1: err.append('lance : il faut exactement un badge et un lien App Store sur l’accueil')
        if n_app!=3: err.append(f'lance : {n_app} liens App Store (attendu 3 : accueil, /t/, /a/)')
        if 'id6837186193' not in idx or 'Bientôt' in idx: err.append('lance : identifiant absent ou « Bientôt » restant')
    return '; '.join(err) or None
if __name__=='__main__':
    a=sys.argv[1:] or ['?']
    if a[0] in ('avant','lance'): ecrire(a[0])
    elif a[0]!='verifier': sys.exit(__doc__)
    r=verifier(); print('état :',*lire()) if not r else print('REFUS :',r); sys.exit(1 if r else 0)
