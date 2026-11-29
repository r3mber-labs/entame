// Pages /t/ (table) et /a/ (ami) : lecture du fragment d'URL, affichage et copie du code. Sans réseau ; testé par outils-site/test_fragments.js.
(function(g){
  var T=/^(\d{6})\.[0-9a-z]{1,8}\.[A-Za-z0-9_-]{22}$/;
  // Code ami : 8 caractères (sans 0 O 1 I L) ou ancien code de 10 (sans I L O U), avec ou sans tiret au milieu, casse indifférente.
  var A8=/^([A-HJKMNP-Z2-9]{4})-?([A-HJKMNP-Z2-9]{4})$/i, A10=/^([0-9A-HJKMNP-TV-Z]{5})-?([0-9A-HJKMNP-TV-Z]{5})$/i;
  function table(h){var m=T.exec(h);return m?{code:m[1],texte:m[1].slice(0,3)+' '+m[1].slice(3)}:null;}
  function ami(h){var m=A8.exec(h)||A10.exec(h);if(!m)return null;var a=m[1].toUpperCase(),b=m[2].toUpperCase();return{code:a+b,texte:a+'-'+b};}
  function init(type){
    var lire=type==='t'?table:ami, $=function(i){return document.getElementById(i);}, r=null;
    function rendu(){
      r=lire((location.hash||'').slice(1));
      $('bloc').hidden=!r; $('vide').hidden=!!r; $('statut').textContent='';
      if(r){$('code').textContent=r.texte; $('copier').textContent='Copier le code';}
    }
    $('copier').addEventListener('click',function(){
      var b=this, dire=function(t){b.textContent=t==='ok'?'Code copié':'Sélectionne le code pour le copier'; $('statut').textContent=t==='ok'?'Code copié':'Copie impossible : sélectionne le code pour le copier';};
      (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(r.code):Promise.reject()).then(function(){dire('ok');},function(){dire('non');});
    });
    addEventListener('hashchange',rendu); rendu();
  }
  var api={table:table,ami:ami,init:init};
  if(typeof document!=='undefined'&&document.currentScript&&document.currentScript.dataset.page)init(document.currentScript.dataset.page);
  if(typeof module!=='undefined')module.exports=api; else g.ENTAMELien=api;
})(this);
