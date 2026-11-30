'use strict';
function replay(){
const Y=[[1,6,8],[0,2,5],[1,7,8],[0,3,6],[3,4,7],[1,5,8],[2,3,7],[0,4,5],[2,4,6]],X=[[3,4,5],[0,1,4],[4,6,8],[2,7,8],[0,1,6],[2,5,7],[2,6,7],[3,5,8],[0,1,3]];
const fail=(b)=>{if(!b)throw Error("assertion failed")};
const tr=(l,x)=>x[Math.abs(l)-1]^(l<0?1:0);
const E=(F,x)=>F.reduce((z,c)=>z+Number(!c.some(l=>tr(l,x))),0);
const syn=(F,x)=>F.map(c=>c.reduce((z,l)=>z^tr(l,x),0));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function build(C,v,cubic=false){
 if(!cubic)C=C.concat(C);
 const M=C.length,F=[],p=[],owners=[],oc=Array.from({length:v},()=>[]),raw=[];
 const add=(c,s)=>{F.push(c);p.push(s^(c.filter(x=>x<0).length%2))};
 for(const c of C){const L=c.map((i,j)=>{owners.push(i);const l=owners.length;oc[i].push(l);raw.push(Number(j===0));return l});add(L,1);add(L.map(x=>-x),1)}
 let n=owners.length;
 if(cubic){fail(v%3===0&&M===v);for(let i=0;i<v;i++){const g=oc[i],z=3*v+i+1;fail(g.length===3);let j0=g.findIndex((u,j)=>raw[u-1]>raw[g[(j+1)%3]-1]);if(j0<0)j0=0;for(let j=0;j<3;j++)add([-g[j],g[(j+1)%3],j===j0?-z:z],0)}for(let i=0;i<v;i+=3)add([-(3*v+i+1),-(3*v+i+2),-(3*v+i+3)],0);raw.push(...Array(v).fill(0));n=4*v;
 }else{for(const g of oc){fail(g.length>=2);for(let j=0;j<g.length;j++){const z=n+1,a=n+2,b=n+3,c=n+4;n+=4;add([-g[j],g[(j+1)%g.length],z],0);add([-a,b,z],0);add([-b,c,-z],0);add([-c,a,-z],0);add([a,b,-c],0);add([-a,-b,c],0);raw.push(1,0,0,0)}}fail(n===15*M&&F.length===20*M)}
 const ct=new Map;for(const row of F){fail(new Set(row.map(Math.abs)).size===3);for(const l of row)ct.set(l,(ct.get(l)||0)+1)}
 fail(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length);for(let i=1;i<=n;i++)fail(ct.get(i)===2&&ct.get(-i)===2);
 const lift=x=>owners.map(i=>x[i]).concat(Array(n-owners.length).fill(0));
 fail(E(F,raw)===0&&eq(syn(F,lift(Array(v).fill(1))),p));
 return {F,p,lift,n,raw};
}
function affine(F,p,n){
 const rows=new Map;for(let i=0;i<F.length;i++){let a=F[i].reduce((m,l)=>m^(1n<<BigInt(Math.abs(l)-1)),0n),b=p[i]^(F[i].filter(l=>l<0).length%2);while(a){const j=a.toString(2).length-1;if(!rows.has(j)){rows.set(j,[a,b]);break}const [c,d]=rows.get(j);a^=c;b^=d}if(a===0n&&b)throw Error("inconsistent")}
 const free=Array.from({length:n},(_,i)=>i).filter(i=>!rows.has(i));return {f:free.length,word(u){const x=Array(n).fill(0);for(let j=0;j<free.length;j++)x[free[j]]=u>>j&1;for(let i=0;i<n;i++)if(rows.has(i)){let [a,b]=rows.get(i);for(let j=0;j<i;j++)if((a>>BigInt(j))&1n)b^=x[j];x[i]=b}return x}}
}
let sourceWords=0,targetWords=0;const results=[];
for(const [C,v] of [[Y,9],[X,9],[[0,1,2]],3].slice(0,2).concat([[[[0,1,2]],3]])){
 for(const cubic of (v===9?[true,false]:[false])){
  const {F,p,lift,n}=build(C,v,cubic),A=affine(F,p,n),ref={},out={};
  for(let u=0;u<2**v;u++){sourceWords++;const x=Array.from({length:v},(_,j)=>u>>j&1),t=C.map(c=>c.reduce((z,i)=>z+x[i],0));if(t.every(x=>x%2)){const e=t.filter(x=>x===3).length*(cubic?1:2);ref[e]=(ref[e]||0)+1;fail(eq(syn(F,lift(x)),p)&&E(F,lift(x))===e)}}
  for(let u=0;u<2**A.f;u++){targetWords++;const x=A.word(u),e=E(F,x);fail(eq(syn(F,x),p));out[e]=(out[e]||0)+1}
  fail(eq(ref,out));results.push({v,cubic,n,f:A.f,histogram:out})
 }
}
return {sourceWords,targetWords,results};
}
console.log(JSON.stringify(replay(),null,2));
