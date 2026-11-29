// node outils-site/test_fragments.js : analyse des fragments de /t/ et /a/ (sans réseau, sans navigateur).
const assert=require('assert'),L=require('../assets/lien.js');
const ok=(f,h,code,texte)=>assert.deepStrictEqual(L[f](h),{code,texte},f+' '+h), no=(f,h)=>assert.strictEqual(L[f](h),null,f+' '+h);
ok('ami','ABCD2345','ABCD2345','ABCD-2345'); ok('ami','ABCD-2345','ABCD2345','ABCD-2345'); ok('ami','abcd-2345','ABCD2345','ABCD-2345');
ok('ami','ABCDE23456','ABCDE23456','ABCDE-23456'); ok('ami','abcde-23456','ABCDE23456','ABCDE-23456');
no('ami','ABCD23456'); no('ami','ABCD-23456'); no('ami','ABCD234'); no('ami','ABCD-OI23'); no('ami','ABC-D2345'); no('ami','');
const tok='048215.m1abc.'+'A'.repeat(22);
ok('table','048215.m1abc.'+'A'.repeat(22),'048215','048 215'); no('table','048215'); no('table','04821.m1abc.'+'A'.repeat(22)); no('table','048215.m1abc.court');
console.log('fragments : OK');
