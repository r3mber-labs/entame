'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion: reduce)'), g=window.gsap;
const vu=(e,f,seuil=.35)=>{if(!('IntersectionObserver' in window))return f();const o=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){o.disconnect();f()}},{threshold:seuil});o.observe(e)};

/* Les sons du jeu, dans un seul fichier. Rien n'est chargé tant qu'on ne les demande pas. [début, durée, impact] en ms. */
const SONS={atout:[[40,360,6],[440,360,6],[840,360,6],[1240,360,6]],coupe:[[1640,430,112],[2110,430,112]],vingtetun:[[30062,1080,300]],glisse:[[18680,148,0],[18868,162,0],[19248,170,0]],petite:[[21502,300,6],[21842,300,6],[22182,300,6]],roi:[[26422,760,190]],excuse:[[16480,1060,945]],petitaubout:[[20762,700,14]],rassemble:[[24952,450,330]]};
let ctx,tampon,donne;
const sources=new Set();
async function allumer(){
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  await ctx.resume();
  tampon??=await ctx.decodeAudioData(await (await fetch('jeu/sons.m4a')).arrayBuffer());
}
/* `dans` : quand l'impact doit s'entendre, en ms. */
function jouer(nom,dans=0,volume=.8){
  if(!tampon||$('#son').getAttribute('aria-pressed')!=='true')return;
  const [d,duree,impact]=SONS[nom][Math.random()*SONS[nom].length|0], s=ctx.createBufferSource(), v=ctx.createGain();
  s.buffer=tampon; v.gain.value=volume; s.connect(v).connect(ctx.destination);
  sources.add(s);s.onended=()=>sources.delete(s);
  s.start(ctx.currentTime+Math.max(0,dans-impact)/1000,d/1000,duree/1000);
}
const son=$('#son');
son.hidden=false;
son.addEventListener('click',async()=>{
  const oui=son.getAttribute('aria-pressed')!=='true';
  son.setAttribute('aria-pressed',oui);
  if(!oui){sources.forEach(s=>s.stop());return}   // le geste commencé va au bout, sans bruit
  try{await allumer()}catch{son.setAttribute('aria-pressed','false');son.lastElementChild.textContent='Son indisponible';return}
  if(son.getAttribute('aria-pressed')!=='true')return;
  const attente=window.ramasser?.()??0;if(attente)jouer('rassemble',300,.6);
  clearTimeout(donne);donne=setTimeout(()=>{
  const fins=window.distribuer?.(60)??[];
  if(fins.length)fins.forEach((t,i)=>jouer(i===5?'vingtetun':'atout',t,i===5?1:.55)); else jouer('atout');
  },attente);
});

/* L'affiche : une lettre se prend et se repose. */
$$('#scene .l').forEach((l,i)=>l.addEventListener('click',()=>{const t=window.claquer?.(i)??-1;if(t>0){jouer('atout',t);navigator.vibrate?.([0,t,12])}}));

/* Le film, lu une fois quand on le voit. */
{
  const f=$('#film'), b=$('#lire');
  let voulu=false;
  const dire=()=>{b.hidden=!f.paused;b.textContent=f.ended||f.currentTime>1?(f.ended?'Revoir':'Reprendre'):'Voir le film'};
  const lancer=()=>f.play().then(dire,dire);
  b.addEventListener('click',()=>{voulu=true;lancer()});
  f.addEventListener('click',()=>f.paused?lancer():f.pause());
  for(const e of ['play','pause','ended'])f.addEventListener(e,dire);
  dire();
  if('IntersectionObserver' in window){
    let coupe=false;
    new IntersectionObserver(([e])=>{
      if(e.isIntersecting){if(coupe||(!voulu&&!calme.matches)){voulu=true;coupe=false;lancer()}}
      else if(!f.paused){coupe=true;f.pause()}
    },{threshold:.45}).observe(f);
  }
}

/* Le code passe d'un regard à l'autre, chiffre après chiffre. */
if(g&&!calme.matches){
  const chiffres=$$('#code b'), question=$('.regards figcaption');
  g.set(chiffres,{autoAlpha:0});g.set(question,{autoAlpha:0});
  vu($('.regards'),()=>{
    const large=innerWidth*.5;
    g.timeline().to(question,{autoAlpha:1,duration:.5,ease:'power2.out'})
      .fromTo(chiffres,{x:-large,rotation:-24},{x:0,rotation:0,duration:.75,ease:'power2.out',stagger:{each:.13,from:'end'}},'+=.35')
      .to(chiffres,{autoAlpha:1,duration:.04,stagger:{each:.13,from:'end'}},'<');
  },.45);
}

/* La lampe. Sans script ni mouvement, les dix-huit cartes sont simplement visibles. */
{
  const tapis=$('#tapis'), main=$('#main18'), nuit=$('#nuit'), dit=$('#consigne'), compte=$('#compte'), encore=$('#rebattre');
  dit.textContent='Dix-huit cartes, trois bouts. Promène la lumière et touche le Petit, le 21 et l’Excuse.';
  const cartes=[...main.children], consigne=dit.textContent, trouves=new Set();
  const mots={'1-T':'Le Petit, le plus faible des atouts. Toute la table le veut quand même.','21-T':'Le 21, la carte que personne ne peut te prendre.','EX-T':'L’Excuse, celle qu’on pose quand on ne veut rien donner.'};
  const doux=()=>g&&!calme.matches;
  compte.hidden=false;
  nuit.hidden=false; main.classList.add('noir');
  const pos={x:0,y:0};
  const poser=()=>{nuit.style.transform=`translate(${pos.x}px,${pos.y}px)`};
  const vers=(x,y,d=.28)=>{if(doux())g.to(pos,{x,y,duration:d,ease:'power3.out',overwrite:true,onUpdate:poser});else{pos.x=x;pos.y=y;poser()}};
  const centre=c=>{const t=tapis.getBoundingClientRect(),r=c.getBoundingClientRect();return [r.x-t.x+r.width/2,r.y-t.y+r.height/2]};
  const loin=()=>{
    const b=cartes.filter(c=>mots[c.dataset.c]).map(centre), t=tapis.getBoundingClientRect(), rayon=parseFloat(getComputedStyle(nuit).getPropertyValue('--f3'))*innerWidth/100;
    const l=cartes.filter(c=>!mots[c.dataset.c]).map(c=>{const [x,y]=centre(c);return {x,y,d:Math.min(...b.map(([u,v])=>Math.hypot(u-x,v-y)))-c.offsetWidth*.6}}).sort((p,q)=>q.d-p.d);
    const surs=l.filter(p=>p.d>rayon).sort((p,q)=>p.x-q.x); if(!surs.length)return [l[0]];
    return [surs[0],surs.at(-1),surs.reduce((a,p)=>Math.abs(p.x-t.width/2)<Math.abs(a.x-t.width/2)?p:a)];
  };
  const suivre=e=>{const t=tapis.getBoundingClientRect();touche=true;vers(e.clientX-t.x,e.clientY-t.y-(e.pointerType==='touch'?38:0),e.pointerType==='touch'?.14:.28)};
  let touche=false;
  tapis.addEventListener('pointermove',e=>{if(trouves.size<3)suivre(e)});
  tapis.addEventListener('pointerdown',e=>{if(trouves.size<3)suivre(e)});
  tapis.style.touchAction='pan-y pinch-zoom';
  const secouer=c=>{if(doux())g.fromTo(c.firstElementChild,{rotation:0},{keyframes:{rotation:[0,-3.5,3,-1.5,0]},duration:.32,ease:'none'})};
  function trouver(c){
    const id=c.dataset.c;
    if(trouves.has(id)||trouves.size===3)return;
    if(!mots[id]){dit.textContent=c.firstElementChild.alt+'. Pas un bout.';secouer(c);jouer('petite',0,.5);return}
    trouves.add(id);c.classList.add('trouve');
    compte.querySelector(`[data-b="${id}"]`).classList.add('ok');
    dit.textContent=mots[id];
    if(doux())g.timeline().to(c.firstElementChild,{scale:1.26,y:'-14%',rotation:-parseFloat(c.style.getPropertyValue('--r')),duration:.26,ease:'power3.out'}).to(c.firstElementChild,{scale:1.06,y:0,duration:.2,ease:'power2.in'},'+=.12');
    jouer({'1-T':'petitaubout','21-T':'vingtetun','EX-T':'excuse'}[id],id==='EX-T'?700:450);
    if(trouves.size===3)setTimeout(()=>{
      dit.innerHTML='Avec les trois bouts, il ne te faut plus que 36 points. <a href="points-tarot.html">Comment ça se compte</a>';
      main.classList.remove('noir');encore.hidden=false;
      if(doux())g.to(nuit,{autoAlpha:0,duration:1.1,ease:'power1.inOut'});else nuit.hidden=true;
    },1500);
  }
  main.addEventListener('click',e=>{const c=e.target.closest('button');if(c)trouver(c)});
  main.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))vers(...centre(e.target),.4)});
  encore.addEventListener('click',()=>{
    trouves.clear();encore.hidden=true;dit.textContent=consigne;main.classList.add('noir');
    compte.querySelectorAll('.ok').forEach(e=>e.classList.remove('ok'));
    nuit.hidden=false;if(g){g.killTweensOf(nuit);g.set(nuit,{autoAlpha:1})}
    for(const c of cartes){c.classList.remove('trouve');if(g)g.set(c.firstElementChild,{clearProps:'transform'});c.style.setProperty('--r',(Math.random()*30-15).toFixed(1)+'deg')}
    for(let i=cartes.length;i;)main.append(cartes.splice(Math.random()*i--|0,1)[0]);
    cartes.push(...main.children);jouer('rassemble');main.firstElementChild.focus({preventScroll:true});{const p=loin().at(-1);vers(p.x,p.y)}
  });
  const depart=()=>{const p=loin()[0];pos.x=p.x;pos.y=p.y;poser()};
  depart();let large=innerWidth;addEventListener('resize',()=>{if(innerWidth!==large){large=innerWidth;depart()}});
  if(doux()){
    g.set(nuit,{'--f1':'0vw','--f2':'0vw','--f3':'0vw'});
    vu(tapis,()=>{
      const f=getComputedStyle(nuit);nuit.style.removeProperty('--f1');nuit.style.removeProperty('--f2');nuit.style.removeProperty('--f3');
      const v=['--f1','--f2','--f3'].map(k=>[k,f.getPropertyValue(k)]);
      const c=loin();   // avant l'allumage, qui ramène le rayon à zéro
      g.fromTo(nuit,Object.fromEntries(v.map(([k])=>[k,'0vw'])),{...Object.fromEntries(v),duration:.5,ease:'power3.out',onComplete:()=>v.forEach(([k])=>nuit.style.removeProperty(k))});
      const t=g.timeline({onUpdate(){if(touche)t.kill();else poser()}});
      c.slice(1).forEach(({x,y},i)=>t.to(pos,{x,y,duration:i?.8:1.25,ease:'sine.inOut'},i?'+=.1':.45));
    },.3);
  }
}

/* Le roi : une vraie carte à soulever, chargée quand on approche. Sinon, un simple retournement. */
{
  const zone=$('#carte3d'), b=$('#roi-carte'), dit=$('#roi-dit'), jeux=$('.jeux');
  const noms={signature:'Signature, ton premier jeu.',biface:'Biface, après trois donnes.',pochoir:'Pochoir, après quinze donnes.'};
  let jeu='signature', trois=null, invite='Touche la carte pour la regarder.';
  const consigne=()=>{dit.textContent=invite};
  b.disabled=false;jeux.hidden=false;consigne();
  const etat={
    repos:()=>consigne(),
    vu:()=>{dit.textContent='C’est toi. Ne dis rien.'},
    montre:()=>{dit.textContent='Trop tard. Toute la table l’a vu.'}
  };
  b.addEventListener('click',()=>{
    if(trois)return trois.regarder();
    b.classList.toggle('face');jouer('glisse');
    b.classList.contains('face')?etat.vu():etat.repos();
  });
  jeux.addEventListener('click',e=>{
    const c=e.target.closest('button');if(!c||c.dataset.jeu===jeu)return;
    jeu=c.dataset.jeu;jeux.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===c));
    const [dos,face]=b.querySelectorAll('img');dos.src=`jeu/cartes/${jeu}-dos.svg`;face.src=`jeu/cartes/${jeu}-R-S.svg`;b.classList.remove('face');
    trois?.changer(jeu);jouer('glisse');dit.textContent=noms[jeu];
  });
  const gl=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}};
  if(!calme.matches&&'IntersectionObserver' in window&&gl()){
    const o=new IntersectionObserver(async([e])=>{
      if(!e.isIntersecting)return;o.disconnect();
      try{
        const {carte}=await import('./roi.js'), voulu=jeu;
        trois=await carte(zone,voulu,{...etat,son:(n,v)=>jouer(n,0,v)});
        zone.classList.add('vivant');if(jeu!==voulu)trois.changer(jeu);invite='Soulève le coin de la carte.';if(!b.classList.contains('face'))consigne();
      }catch(err){console.warn('Carte 3D indisponible',err)}
    },{rootMargin:'900px'});
    o.observe(zone);
  }
}

/* Les écrans : un éventail que l'on tire, puis un agrandissement. */
{
  const bande=$('.bande'), vues=[...bande.children], zoom=$('#zoom'), grand=$('#grand'), n=vues.length;
  let i0=0;
  const legende=()=>{const a=vues[i0];$('#rang').textContent=`${i0+1} / ${n}`;$('.legende h3').textContent=a.dataset.titre;$('.legende .mot').textContent=a.dataset.mot};
  function eventail(pas,anime=true){
    i0=(i0+pas+n)%n;
    vues.forEach((a,i)=>{
      const d=(i-i0+n+2)%n-2, p={xPercent:d*31,yPercent:Math.abs(d)*3,rotation:d*9,scale:1-Math.abs(d)*.07};
      a.classList.add('pose');a.tabIndex=d?-1:0;
      d?a.removeAttribute('aria-current'):a.setAttribute('aria-current','true');
      if(!g){a.style.zIndex=3-Math.abs(d);a.style.transform=`translate(${p.xPercent}%,${p.yPercent}%) rotate(${p.rotation}deg) scale(${p.scale})`;return}
      g.killTweensOf(a);
      if(!anime||calme.matches)g.set(a,{...p,zIndex:3-Math.abs(d)});else{g.to(a,{...p,duration:.5,ease:'power3.out'});g.set(a,{zIndex:3-Math.abs(d),delay:.12})}
    });
    legende();
  }
  const agrandir=i=>{i0=(i+n)%n;grand.src=vues[i0].href;grand.alt=vues[i0].firstElementChild.alt;$('#zoom p').textContent=vues[i0].dataset.mot;eventail(0,false)};
  bande.classList.add('prete');$('.legende').hidden=false;eventail(0,false);
  const boutons=(racine,f)=>{racine.querySelector('.avant').addEventListener('click',()=>f(-1));racine.querySelector('.apres').addEventListener('click',()=>f(1));
    racine.addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){e.preventDefault();f(s)}})};
  boutons($('#ecrans'),s=>{eventail(s);jouer('glisse',0,.5);if(bande.contains(document.activeElement))vues[i0].focus({preventScroll:true})});
  boutons(zoom,s=>agrandir(i0+s));
  let p0,tire=false;
  bande.addEventListener('dragstart',e=>e.preventDefault());
  bande.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button){tire=false;p0={x:e.clientX,y:e.clientY,l:vues[i0].offsetWidth}}});
  bande.addEventListener('pointermove',e=>{
    if(!p0||!e.buttons)return;const dx=e.clientX-p0.x;
    if(!tire){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-p0.y)*1.2)return;tire=true;bande.setPointerCapture(e.pointerId);bande.classList.add('tire')}
    p0.dx=dx;if(g&&!calme.matches){const t=Math.max(-1,Math.min(1,dx/p0.l));g.set(vues[i0],{xPercent:t*70,rotation:t*8,yPercent:-Math.abs(t)*2})}
  });
  const fin=e=>{if(!p0)return;const dx=p0.dx||0,l=p0.l;p0=null;if(!tire)return;bande.classList.remove('tire');const s=e.type==='pointerup'&&Math.abs(dx)>l*.18?-Math.sign(dx):0;eventail(s);if(s)jouer('glisse',0,.5)};
  for(const e of ['pointerup','pointercancel'])bande.addEventListener(e,fin);
  bande.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(tire&&e.detail)return;
    const i=vues.indexOf(e.target.closest('a'));if(i<0)return;
    if(i!==i0)return eventail((i-i0+n+2)%n-2);
    if(!zoom.showModal)return void(location.href=vues[i].href);
    agrandir(i);zoom.showModal();
  });
  zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});
}
