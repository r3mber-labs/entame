# PÉRIMÉ, mémoire seulement : génération initiale de index.html. L'accueil a été retouché à la main depuis (tutoiement a076686,
# vignette de partage) ; rejouer ce script écraserait ces retouches. index.html fait foi. Usage d'origine : ENTAME_APP=<app> python3 outils-site/accueil.py
import pathlib,sys
sys.path.insert(0,__import__("os").path.dirname(__file__))
from chrome import header,FOOT,HEAD,S
STORE='https://apps.apple.com/fr/app/id6837186193'
DIA='<svg class="he-sign he-dia" viewBox="-27 -27 54 54" aria-hidden="true" focusable="false"><g transform="rotate(-18)"><path d="M0-26.1 18.85 0 0 26.1-18.85 0Z"/><path class="he-cut" d="M-24 1H24"/></g></svg>'
SLASH='<svg class="he-sign he-slash" viewBox="0 0 52 103" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 0H28L52 103H24Z"/></svg>'
SHOTS=[('01','Le Tarot moderne. Une table Entre amis à 4 joueurs : le 17 d’atout remporte le pli.'),
 ('02','À 3, 4 ou 5 joueurs. Une table Entre amis à 5 joueurs, avec une émote reçue.'),
 ('03','Retrouvez vos amis. Le salon Entre amis : nombre de joueurs, code de la table à copier ou partager, joueurs présents.'),
 ('04','Un Tarot à votre image. La Collection : cartes Épuré clair, Épuré sombre, Nocturne et Pochoir.'),
 ('05','Jouez. Progressez. Une victoire de plus 34 points, puis plus 40 XP au Bilan.')]
DESC='Le Tarot français, clair et moderne. Jouez en ligne à 3, 4 ou 5 joueurs, créez une table pour vos amis avec un code, ou entraînez-vous seul face à l’IA.'
fig=''.join(f'<figure><img src="assets/img/capture-{n}.jpg" width="540" height="1173" loading="lazy" decoding="async" alt="{a}"><figcaption>{a.split(". ")[0]}.</figcaption></figure>' for n,a in SHOTS)
html=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ENTAME : Jeu de Tarot</title>
<meta name="description" content="{DESC}">
<meta name="apple-itunes-app" content="app-id=6837186193">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="ENTAME">
<meta property="og:title" content="ENTAME : Jeu de Tarot">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="https://tarot.r3mberlabs.com/">
<meta property="og:image" content="https://tarot.r3mberlabs.com/assets/img/icon-512.png">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta property="og:image:alt" content="Icône d’ENTAME : une carte ivoire frappée d’une étoile, sur fond prune.">
{HEAD}
<link rel="preload" href="assets/fonts/Outfit-Variable-latin.woff2" as="font" type="font/woff2" crossorigin>
</head>
<body>
{header('index.html')}
<main class="home">
<section class="hero">
<div>
<p class="sec-name">Le Tarot français sur iPhone</p>
<h1>Le Tarot moderne.</h1>
<p class="sub">{DESC}</p>
<a class="prim" href="{STORE}" rel="noopener noreferrer">Télécharger ENTAME sur l’App Store</a>
<p class="note">Pour iPhone.</p>
</div>
<figure class="shot"><img src="assets/img/capture-01.jpg" width="540" height="1173" fetchpriority="high" decoding="async" alt="{SHOTS[0][1]}"></figure>
</section>

<section class="modes" aria-label="Modes de jeu">
<div class="mode"><div class="he-m he-solo">{DIA}<h2 class="he-t">Solo</h2></div><p class="sub">Entraînez-vous seul face à l’IA, à 3, 4 ou 5 joueurs, à votre rythme.</p></div>
<div class="mode"><div class="he-m he-online"><h2 class="he-t">En ligne</h2></div><p class="sub">Lancez une partie à 3, 4 ou 5 joueurs et jouez une donne complète : enchères, chien, écart, annonces et décompte automatique.</p></div>
<div class="mode"><div class="he-m he-amis">{SLASH}<h2 class="he-t"><span>Entre</span><span>amis</span></h2></div><p class="sub">Créez une table, partagez son code à 6 chiffres et retrouvez vos amis à 3, 4 ou 5. Ou rejoignez la table d’un ami avec son code.</p></div>
</section>

<section class="gallery">
<p class="sec-name">Captures</p>
<h2 class="sec-title">ENTAME en images</h2>
<div class="strip" tabindex="0" role="region" aria-label="Captures de l’application, défilement horizontal">{fig}</div>
</section>

<section class="rows">
<div><p class="sec-name">Le jeu</p><h2 class="sec-title">Une table lisible, des cartes nettes.</h2></div>
<div class="row"><h3>Les règles du Tarot français</h3><ul><li>Prise, Garde, Garde sans, Garde contre</li><li>Appel au roi à 5 joueurs</li><li>Poignées, chelem, petit au bout, Excuse</li><li>Points, bouts et plis suivis pendant la donne</li></ul></div>
<div class="row"><h3>Apprendre à jouer</h3><p>Un tutoriel vous guide pas à pas dans votre première donne. Il reste accessible à tout moment.</p></div>
<div class="row"><h3>Un Tarot à votre image</h3><p>Choisissez vos cartes, de l’Épuré clair à l’Épuré sombre, et débloquez Nocturne et Pochoir en jouant.</p></div>
<div class="row"><h3>Progresser</h3><p>Relevez des Défis quotidiens et hebdomadaires, gagnez de l’expérience et suivez vos statistiques.</p></div>
<div class="row"><h3>Un jeu respectueux</h3><ul><li>Aucune mise, aucun gain d’argent</li><li>Signalement des comportements abusifs</li></ul></div>
</section>

<section class="cta" id="telecharger">
<p class="sec-name">Télécharger</p>
<h2 class="sec-title">ENTAME : Jeu de Tarot</h2>
<p class="sub">Sur l’App Store, pour iPhone.</p>
<a class="prim" href="{STORE}" rel="noopener noreferrer">Télécharger ENTAME sur l’App Store</a>
</section>

<section class="support" id="support">
<p class="sec-name">Support</p>
<h2 class="sec-title">Une question, une idée ?</h2>
<p class="sub">Écrivez-nous depuis l’app (Nous contacter) ou par e-mail : <a href="mailto:support@r3mberlabs.com">support@r3mberlabs.com</a>.</p>
<ul class="links"><li><a href="support.html">Page Support : aide, contact et suppression des données</a></li></ul>
</section>
</main>
{FOOT}
</body>
</html>
'''
(S/'index.html').write_text(html)
