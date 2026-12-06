function checker(){
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const dot=(a,b)=>pop(a&b)&1;
const range=n=>Array.from({length:n},(_,i)=>i);
const subspaces=n=>{let M=1<<n,S=new Map([["0",[0]]]);for(let i=1;i<M;i++)for(let v of [...S.values()]){let w=[...new Set([...v,...v.map(x=>x^i)])].sort((a,b)=>a-b);S.set(w.join(","),w)}return [...S.values()]};
const hull=(F)=>{let W=[0];for(let x of F){let d=x^F[0];if(!W.includes(d))W=[...W,...W.map(w=>w^d)]}return W.map(w=>w^F[0])};
const E=n=>[0,...range(n).map(i=>1<<i)];
const one=(F,V,n)=>V.every(c=>E(n).some(e=>F.every(x=>dot(c^e,x^F[0])===0)));
const covers=(V,L,n,q)=>V.every(c=>L.some(l=>pop(c^l)<=q));
const poly=(V,L,n,q)=>{let M=1<<n;let canon=c=>Math.min(...L.map(l=>l^c));let B=new Set(range(M).filter(e=>pop(e)<=q).map(canon));let W=new Set([0]);for(let c of V){let d=canon(c);W=new Set([...W,...[...W].map(w=>canon(w^d))]);if(W.size>B.size)return false}return [...W].every(w=>B.has(w))};
let fiber=0,frontier=0,quot=0,cat=0,graph=0;
function ck(x){if(!x)throw Error("failed")}
for(let n=1;n<=3;n++){let M=1<<n,S=subspaces(n);for(let V of S){let max=0;for(let mask=1;mask<(1<<M);mask++){let F=range(M).filter(x=>(mask>>x)&1),ok=one(F,V,n);ck(ok===one(hull(F),V,n));if(ok)max=Math.max(max,F.length);fiber++}let s=Math.min(...S.filter(L=>covers(V,L,n,1)).map(L=>Math.log2(L.length)));ck(max===2**(n-s));frontier++}}
for(let n=1;n<=4;n++){let S=subspaces(n);for(let V of S)for(let L of S)for(let q=0;q<=n;q++){ck(poly(V,L,n,q)===covers(V,L,n,q));quot++}}
for(let n=2;n<=2;n++){let M=1<<n,V=range(M);for(let s=0;s<=1;s++){let Z=2**(1+s);for(let m=0;m<Z**(2*M);m++){let a=m,F=range(Z).map(()=>new Set),pairs=range(Z).map(()=>new Map);for(let x=0;x<M;x++)for(let u=0;u<2;u++){let z=a%Z;a=Math.floor(a/Z);F[z].add(x);pairs[z].set(x,(pairs[z].get(x)||0)+1)}if(!F.every(f=>!f.size||one([...f],V,n)))continue;let success=pairs.reduce((k,p)=>k+p.size,0);ck(success<=Z*2);if(pairs.every(p=>[...p.values()].every(v=>v<=1)))ck(s>=1);cat++}}}
let F=[0,1,2,7],V=range(8);for(let c of V){let table=new Map;for(let x of F){let j=x&3;ck(!table.has(j)||table.get(j)===dot(c,x));table.set(j,dot(c,x));graph++}}ck(hull(F).length===8);ck(V.some(c=>pop(c)>2));graph+=2;
return {fiber,frontier,quot,cat,graph,total:fiber+frontier+quot+cat+graph};
}
console.log(JSON.stringify(checker()));
