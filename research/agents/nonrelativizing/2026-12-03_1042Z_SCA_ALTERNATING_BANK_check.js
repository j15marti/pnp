// SCA-ABC-1 finite semantic regression; node this file.
"use strict";
const counts={prefix:0,bank:0,cutoff:0,lex:0,trace:0,sort:0};
function ck(v,m){if(!v)throw Error(m)}
function game(n,start,f,a=[]){if(a.length===n)return !!f(a);let e=(a.length%2===0)===start,x=game(n,start,f,a.concat(0)),y=game(n,start,f,a.concat(1));return e?x||y:x&&y}
const idx=a=>a.reduce((x,y)=>2*x+y,0);
let seed=1257341;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let r=1;r<=5;r++)for(let t=0;t<(r<=3?2**(2**r):300);t++){
 const tab=Array.from({length:2**r},(_,i)=>r<=3?((t>>>i)&1):rnd(1009)%2),f=a=>tab[idx(a)];
 for(const start of [false,true])for(const b of [0,1]){
  const expect=Number(game(r,start,f))===b,desired=b===1?start:!start;
  const actual=a=>f(a.slice(desired?0:1,desired?r:r+1));
  ck(game(r+1,true,a=>actual(a)===b)===expect,"prefix");counts.prefix++;
  const lastE=r%2===0;
  ck(game(r+1,true,a=>{const test=v=>lastE?(v===actual(a)&&v===b):(v!==actual(a)||v===b);return lastE?test(0)||test(1):test(0)&&test(1)})===expect,"bank");counts.bank++;
 }
}
function bitonic(a,cmp){let n=a.length;for(let k=2;k<=n;k*=2)for(let j=k/2;j>=1;j/=2)for(let i=0;i<n;i++){let l=i^j;if(l>i){let up=(i&k)===0,c=cmp(a[i],a[l]);if(up?c>0:c<0)[a[i],a[l]]=[a[l],a[i]]}}return a}
function verify(gates,input,bank,out,claim){
 const def=[0,1,...input,...bank],rec=def.map((v,id)=>({id,kind:0,v})),clamp=(a,max)=>a<max?a:0;
 for(let j=0;j<gates.length;j++){let [op,a,b]=gates[j],va=claim[2*j],vb=claim[2*j+1];if(((op>>(2*va+vb))&1)!==bank[j])return false;rec.push({id:clamp(a,j+4),kind:1,v:va},{id:clamp(b,j+4),kind:1,v:vb})}
 rec.push({id:clamp(out,def.length),kind:1,v:claim[2*gates.length]});
 let size=1;while(size<rec.length)size*=2;while(rec.length<size)rec.push({id:def.length,kind:2,v:0});
 bitonic(rec,(a,b)=>a.id-b.id||a.kind-b.kind);let id=-1,v=0;
 for(const e of rec)if(e.kind===0){id=e.id;v=e.v}else if(e.kind===1&&(id!==e.id||v!==e.v))return false;
 return true;
}
for(let t=0;t<1000;t++){
 const n=1+rnd(9),input=[rnd(1009)%2,rnd(1009)%2],gates=Array.from({length:n},()=>[rnd(16),rnd(n+7),rnd(n+7)]),out=rnd(n+7),def=[0,1,...input],claim=[];
 for(const [op,a,b] of gates){let va=def[a<def.length?a:0],vb=def[b<def.length?b:0];claim.push(va,vb);def.push((op>>(2*va+vb))&1)}
 claim.push(def[out<def.length?out:0]);const bank=def.slice(4);
 ck(verify(gates,input,bank,out,claim),"trace");counts.trace++;
 for(let j=0;j<bank.length+claim.length;j++){let bb=bank.slice(),cc=claim.slice();if(j<bb.length)bb[j]^=1;else cc[j-bb.length]^=1;ck(!verify(gates,input,bb,out,cc),"corrupt trace");counts.trace++}
}
for(let i=0;i<2000;i++){let a=Array.from({length:2**(1+rnd(6))},()=>rnd(999)),b=a.slice().sort((x,y)=>x-y);ck(bitonic(a,(x,y)=>x-y).every((v,j)=>v===b[j]),"sort");counts.sort++}
for(let m=0;m<2000;m++){const codes=Array.from({length:1+rnd(15)},()=>rnd(15)),first=Array.from({length:16},(_,i)=>i).find(t=>!codes.includes(t));for(let t=0;t<16;t++){let H=codes.every(c=>[0,1,2,3].some(i=>((c>>i)&1)!==((t>>i)&1))),J=Array.from({length:t},(_,i)=>i).every(u=>codes.some(c=>[0,1,2,3].every(i=>((c>>i)&1)===((u>>i)&1))));ck((H&&J)===(t===first),"lex");counts.lex++}}
for(let t=0;t<256;t++)for(let mask=0;mask<256;mask++)for(const start of [false,true])ck(!game(3,start,p=>((t&~mask)>>idx(p))&1)||game(3,start,p=>(t>>idx(p))&1),"cutoff"),counts.cutoff++;
if(typeof console!=="undefined")console.log(JSON.stringify(counts));
