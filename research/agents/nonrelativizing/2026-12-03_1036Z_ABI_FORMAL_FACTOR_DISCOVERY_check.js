function check(){
let seed=4311, random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
let cuts=0, games=0, partitions=0, falseReduced=0;
const assert=(v,m)=>{if(!v)throw Error(m)};
function anf(t,n){let a=t.slice();for(let i=0;i<n;i++)for(let x=0;x<a.length;x++)if(x&(1<<i))a[x]^=a[x^(1<<i)];return a.flatMap((v,x)=>v?[x]:[])}
function graph(t,n,reduce=false){
 const p=anf(t,n), enc=x=>{let z=0;for(let i=0;i<n;i++)if(x>>i&1)z+=3**i;return z};
 const d=(i)=>p.filter(x=>(x>>i&1)).map(x=>x^(1<<i));
 let e=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  let s=new Set();const add=(a,b)=>{for(let x of a)for(let y of b){let z=reduce?(x|y):enc(x)+enc(y);if(s.has(z))s.delete(z);else s.add(z)}};
  add(p,p.filter(x=>(x>>i&1)&&(x>>j&1)).map(x=>x^(1<<i)^(1<<j)));add(d(i),d(j));if(s.size)e.push([i,j]);
 }return e
}
function valid(t,B,n){let full=(1<<n)-1, S=new Set(),R=new Set();for(let x=0;x<t.length;x++)if(t[x]){S.add(x&B);R.add(x&(full^B))}return S.size*R.size===t.reduce((a,b)=>a+b,0)}
function components(e,n){let p=Array.from({length:n},(_,i)=>1<<i);for(let [i,j] of e){let z=p[i]|p[j];for(let k=0;k<n;k++)if(p[k]&z)p[k]=z}return [...new Set(p)].sort((a,b)=>a-b)}
function discover(ts,n){let full=(1<<n)-1,blocks=components([],n);while(true){let bad=null;
 for(let t of ts){let S=t.flatMap((v,x)=>v?[x]:[]);for(let x=0;x<t.length;x++)if(!t[x]&&blocks.every(B=>S.some(y=>(y&B)===(x&B)))){bad=[x,S];break}if(bad)break}
 if(!bad)return blocks.sort((a,b)=>a-b);
 let [x,S]=bad,C=full;for(let i=0;i<n;i++){let D=C^(1<<i);if(!S.some(y=>(y&D)===(x&D)))C=D}
 let merged=0;const keep=blocks.filter(B=>{if(B&C){merged|=B;return false}return true});assert(keep.length<blocks.length-1,"no merge");blocks=[...keep,merged];
}}
function evalGame(t,vars,pol,x=0,i=0){if(i===vars.length)return t[x];let a=evalGame(t,vars,pol,x,i+1),b=evalGame(t,vars,pol,x|(1<<vars[i]),i+1);return pol[vars[i]]?(a&b):(a|b)}
function test(ts,n){
 let e=ts.flatMap(t=>graph(t,n)),bl=components(e,n), got=discover(ts,n);
 assert(JSON.stringify(got)===JSON.stringify(bl),"partition");partitions++;
 for(let t of ts){let ed=graph(t,n);for(let B=1;B<(1<<n)-1;B++){assert(valid(t,B,n)===!ed.some(([i,j])=>((B>>i)&1)!==((B>>j)&1)),"cut");cuts++}
 const a=t.indexOf(1),pol=Array.from({length:n},(_,i)=>(random()>>>(i+8))&1),vars=Array.from({length:n},(_,i)=>i);
 let pred=a<0?0:1;if(a>=0)for(let B of bl){let r=t.map((_,x)=>t[(x&B)|(a&~B)]);pred&=evalGame(r,vars.filter(i=>B>>i&1),pol)}
 assert(pred===evalGame(t,vars,pol),"game");games++;
 }}
for(let h=0;h<256;h++)test([Array.from({length:8},(_,i)=>h>>i&1)],3);
for(let j=0;j<1200;j++){let t=Array.from({length:16},()=>random()>>>31),u=Array.from({length:16},()=>random()>>>31);test([t,u],4)}
for(let n=3;n<=7;n++){let t=Array.from({length:1<<n},(_,i)=>+(i===0||i===(1<<n)-1));assert(graph(t,n,true).length===0,"reduced equality");assert(graph(t,n).length===n*(n-1)/2,"formal equality");falseReduced++}
for(let n of [4,6,8]){let t=Array.from({length:1<<n},(_,x)=>{let v=0;for(let i=0;i<n-1;i++)v^=(x>>i&1)&(x>>(i+1)&1);return v});assert(components(graph(t,n),n).length===1,"path AND");assert(components(graph(t.map(v=>v^1),n),n).length===1,"path OR");}
return {cuts,games,partitions,falseReduced,pathControls:3,discrepancies:0};
}
console.log(check());
