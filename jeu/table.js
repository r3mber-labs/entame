'use strict';
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hand = $('#hand'), play = $('#play'), story = $('#story'), initial = story.textContent;
const sound = $('#son');
const motion = window.gsap;
let played = false;
let timeline;

function makeDeal(){
  timeline?.kill();
  if (!motion) return;
  motion.set(hand.children, {clearProps:'transform,opacity'});
  timeline = motion.timeline({paused:true,defaults:{duration:.45,ease:'power3.inOut'}});
  for (const card of hand.children){
    const val = key => parseFloat(card.style.getPropertyValue('--'+key));
    const is17 = card.dataset.id === '17-T';
    if(val('x1')===val('x2') && val('y1')===val('y2') && val('r1')===val('r2')) continue;
    timeline.fromTo(card,{xPercent:0,yPercent:0,rotation:val('r1'),opacity:1},{
      xPercent:(val('x2')-val('x1'))*390/90, yPercent:(val('y2')-val('y1'))*310/130,
      rotation:val('r2'),opacity:is17?0:1, immediateRender:false
    },is17 ? 0 : .18);
  }
  timeline.progress(played ? 1 : 0);
}
function rustle(src){
  if(sound.getAttribute('aria-pressed')==='true'){
    const audio = new Audio('jeu/'+src+'-1.wav');
    audio.play().catch(()=>{sound.querySelector('span').textContent='Son indisponible';sound.setAttribute('aria-pressed','false')});
  }
}
function deal(){
  played=!played;
  hand.classList.toggle('played',played);
  $('#hint').hidden=played;
  if (!timeline) hand.classList.toggle('after',played);
  else if (reduced.matches) timeline.progress(played?1:0).pause();
  else if (played) timeline.play();
  else timeline.reverse();
  rustle(played?'place':'slide');
  play.textContent=played?'Reprendre le 17':'Jouer le 17';
  story.textContent=played?'Toujours entre le 10 et l’Excuse. Dans cette donne, les treize cartes des deux rangées du bas n’ont pas bougé.':initial;
  hand.setAttribute('aria-label',played?'17 cartes restantes. Le Petit est toujours en haut, entre le 10 et l’Excuse.':'18 cartes, dont le Petit entre le 10 et l’Excuse.');
}
makeDeal();
reduced.addEventListener('change',makeDeal);
$('.controls').hidden=false;
hand.classList.add('ready');
play.addEventListener('click',deal);
const trump=$('#hand [data-id="17-T"]');
trump.draggable=false;
$('#hint').hidden=false;
let pull, moved=false;
const offset={y:0};
function follow(){trump.style.translate='0 '+offset.y+'px'}
function release(){
  if(!reduced.matches&&motion)motion.to(offset,{y:0,duration:.32,ease:'power2.inOut',onUpdate:follow});
  else {offset.y=0;follow()}
}
trump.addEventListener('pointerdown',e=>{
  if(played||!e.isPrimary||e.button!==0)return;
  moved=false;
  motion?.killTweensOf(offset);
  pull={y:e.clientY,id:e.pointerId,distance:Math.max(46,trump.offsetHeight*.55)};
  trump.setPointerCapture(e.pointerId);
});
trump.addEventListener('pointermove',e=>{
  if(pull?.id!==e.pointerId)return;
  const dy=pull.y-e.clientY;
  if(!moved&&Math.abs(dy)<5)return;
  moved=true;
  offset.y=-Math.max(0,Math.min(pull.distance*1.65,dy));
  follow();
});
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  trump.addEventListener(event,e=>{
    if(pull?.id!==e.pointerId)return;
    const commit=event==='pointerup'&&pull.y-e.clientY>pull.distance*.35;
    pull=null;
    release();
    if(commit&&moved&&!played)deal();
  });
}
trump.addEventListener('click',()=>{if(!moved&&!played)deal()});
sound.addEventListener('click',()=>{
  const active=sound.getAttribute('aria-pressed')!=='true';
  sound.setAttribute('aria-pressed',String(active));
  sound.querySelector('span').textContent='Bruits de cartes';
  if(active)rustle('slide');
});

function swipe(node,change){
  let x,y;
  node.addEventListener('touchstart',e=>{
    x=e.touches.length===1 ? e.touches[0].clientX : null;
    y=e.touches[0].clientY;
  },{passive:true});
  node.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(x===null||Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.3)return;
    if(e.cancelable)e.preventDefault();
    change(dx<0?1:-1);
  },{passive:false});
}
function controls(node,change){
  for(const [selector,delta] of [['.prev',-1],['.next',1]]){
    const button=node.querySelector(selector);
    button.hidden=false;
    button.addEventListener('click',()=>change(delta));
  }
  node.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      change(e.key==='ArrowRight'?1:-1);
    }
  });
}
const king=$('#king'), flip=$('#flip');
const decks=[['pochoir','Pochoir'],['epure-clair','Épuré clair'],['epure-sombre','Épuré sombre'],['nocturne','Nocturne']];
let current=0;
function describe(){
  const back=king.classList.contains('back');
  $('#deck').textContent=decks[current][1]+' · '+(back?'Dos':'Roi de pique');
  flip.textContent=back?'Voir le roi':'Retourner la carte';
  king.setAttribute('aria-label',flip.textContent);
}
function switchDeck(delta){
  current=(current+delta+decks.length)%decks.length;
  const [file,name]=decks[current];
  const [face,back]=king.querySelectorAll('img');
  face.src='jeu/'+file+'-R-S.svg';
  face.alt='Roi de pique '+name;
  back.src='jeu/'+(file==='epure-sombre'?'epure-clair':file)+'-dos.svg';
  describe();
  rustle('slide');
  if(motion&&!reduced.matches)motion.fromTo(king,{x:delta*28,rotation:7+delta*10},{x:0,rotation:7,duration:.4,ease:'power3.out',overwrite:true});
}
king.disabled=false;
flip.hidden=false;
for(const btn of [flip,king])btn.addEventListener('click',()=>{
  king.classList.toggle('back');
  rustle('slide');
  describe();
});
controls($('.cardstage'),switchDeck);
swipe(king,switchDeck);

const zoom=$('#zoom'), large=$('#large'), shots=[...document.querySelectorAll('.strip a')];
let index=0, poster=false, focusShot=0, fromFan=false;
const toggle=$('#poster'), gallery=$('#ecrans'), strip=$('.strip');
const posterAlts=['Le Tarot moderne · le 17 d’atout','À 3, 4 ou 5 joueurs · Fou rire','Retrouvez vos amis · table à cinq','Jouez. Progressez. · victoire, niveau 9','Un Tarot à votre image · quatre collections'];
function show(delta){
  index=(index+delta+shots.length)%shots.length;
  const target=shots[index];
  large.src=poster?'jeu/'+(index+1)+'.png':target.href;
  large.alt=poster?'Affiche · '+posterAlts[index]:target.firstElementChild.alt;
  toggle.textContent=poster?'Voir l’écran de jeu':'Voir l’affiche';
  $('#zoom p').textContent=(index+1)+' / '+shots.length+' · '+large.alt;
}
function openShot(n,fromGallery=false){
  fromFan=fromGallery;
  index=n;
  poster=false;
  show(0);
  zoom.showModal();
}
function fan(delta,settle=false){
  focusShot=(focusShot+delta+shots.length)%shots.length;
  const active=shots[focusShot];
  shots.forEach((card,i)=>{
    const d=(i-focusShot+7)%5-2;
    card.style.zIndex=3-Math.abs(d);
    card.tabIndex=d?-1:0;
    if(!d)card.setAttribute('aria-current','true');
    else card.removeAttribute('aria-current');
    const pose={xPercent:d*26,yPercent:Math.abs(d)*2,rotation:d*9,scale:1-Math.abs(d)*.09};
    if(motion){
      motion.killTweensOf(card);
      if((delta||settle)&&!reduced.matches){
        if(!d&&delta)motion.timeline().to(card,{...pose,yPercent:-4,rotation:Math.sign(delta)*-3,duration:.32,ease:'power2.out'})
          .to(card,{rotation:0,yPercent:0,duration:.23,ease:'sine.inOut'});
        else motion.to(card,{...pose,duration:.46,ease:'power3.out'});
      }else motion.set(card,pose);
    }else card.style.transform='translate('+pose.xPercent+'%,'+pose.yPercent+'%) rotate('+pose.rotation+'deg) scale('+pose.scale+')';
  });
  if(strip.contains(document.activeElement))active.focus({preventScroll:true});
  $('#rank').textContent=(focusShot+1)+' / '+shots.length;
  $('.editor h3').textContent=active.dataset.label;
  $('.editor p').textContent=active.dataset.story;
}
function dragScreens(){
  let start, frame, swiped=false;
  strip.addEventListener('dragstart',e=>e.preventDefault());
  strip.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    swiped=false;
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,width:shots[focusShot].offsetWidth};
  });
  function render(){
    frame=null;
    if(!start||!motion||reduced.matches)return;
    const turn=Math.min(1,Math.max(-1,start.dx/(start.width*.5)));
    const other=shots[(focusShot+(turn>0?-1:1)+shots.length)%shots.length];
    motion.set(shots[focusShot],{xPercent:turn*45,rotation:turn*8,yPercent:-Math.abs(turn)*2});
    for(const dir of [-1,1]){
      const near=shots[(focusShot+dir+shots.length)%shots.length];
      const advance=near===other?Math.abs(turn):0;
      motion.set(near,{xPercent:dir*(26-advance*14),rotation:dir*(9-advance*6),scale:.91+advance*.07});
    }
  }
  strip.addEventListener('pointermove',e=>{
    if(e.pointerId!==start?.id)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!swiped){
      if(Math.abs(dx)<8)return;
      if(Math.abs(dx)<Math.abs(dy)*1.25){start=null;return}
      swiped=true;
      strip.setPointerCapture(e.pointerId);
      strip.classList.add('dragging');
      if(motion)motion.killTweensOf(shots);
    }
    start.dx=dx;
    if(!frame)frame=requestAnimationFrame(render);
  });
  function end(e){
    if(e.type==='lostpointercapture'&&e.target!==strip)return;
    if(e.pointerId!==start?.id)return;
    const dx=e.clientX-start.x;
    const threshold=Math.min(68,Math.max(32,start.width*.19));
    start=null;
    if(!swiped)return;
    cancelAnimationFrame(frame);
    frame=null;
    strip.classList.remove('dragging');
    fan(e.type==='pointerup'&&Math.abs(dx)>=threshold?-Math.sign(dx):0,true);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])strip.addEventListener(name,end);
  strip.addEventListener('click',e=>{
    if(swiped&&e.detail){e.preventDefault();e.stopPropagation()}
  },true);
}
if(zoom.showModal){
  gallery.classList.add('curated');
  $('.editor').hidden=false;
  fan(0);
  reduced.addEventListener('change',()=>fan(0));
  controls(gallery,fan);
  dragScreens();
  zoom.addEventListener('close',()=>{
    if(fromFan&&index!==focusShot)fan((index-focusShot+7)%5-2);
  });
  $('#expand').addEventListener('click',()=>openShot(focusShot,true));
  toggle.addEventListener('click',()=>{poster=!poster;show(0)});
  document.querySelectorAll('[data-slide]').forEach(a=>a.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const n=Number(a.dataset.slide);
    if(strip.contains(a)&&n!==focusShot)fan((n-focusShot+7)%5-2);
    else openShot(n,strip.contains(a));
  }));
  controls(zoom,show);
  swipe(large,show);
  zoom.addEventListener('click',event=>{if(event.target===zoom)zoom.close()});
}
if(motion){
  motion.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    motion.timeline({defaults:{duration:.65,ease:'power3.out'}})
      .from('.proof',{yPercent:1,opacity:.6})
      .from('.opening .formats,.opening .action',{y:18,opacity:.7,stagger:.07},.06);
    const looks=$('.looks');
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      observer.disconnect();
      motion.from(looks.querySelectorAll('img'),{xPercent:i=>i?5:-5,opacity:.75,duration:.84,ease:'power3.out',stagger:.12,clearProps:'all'});
    });
    observer.observe(looks);
    return ()=>observer.disconnect();
  });
}
