// APEX-1/2 finite controls. Node.js; no dependencies.
// Native clause [sign, center, left, right], sign=+1 means >.
function ok(c,a){let [s,z,u,v]=c;return s*(a[z]-a[u])>0||s*(a[z]-a[v])>0;}
function check(b,msg){if(!b)throw Error(msg);}
function build(n,F){
 let p=0, count=1+2*n, C=[];
 function opp(a,b){C.push([1,p,a,b],[-1,p,a,b]);}
 const rail=(v,bit)=>1+2*v+bit; // bit 0 master, bit 1 complement
 for(let v=0;v<n;v++)opp(rail(v,0),rail(v,1));
 for(const cl of F){
  let O=[];
  for(let j=0;j<3;j++){
   let [v,neg]=cl[j],q=count++; O.push(q);
   // First occurrence high iff literal true, others low iff literal true.
   let highEqualMaster=(j===0)!==!!neg;
   opp(q,rail(v,highEqualMaster?1:0));
  }
  C.push([1,...O]);
 }
 return {n:count,C};
}
function truth(F,b){return F.every(cl=>cl.some(([v,neg])=>((b>>v)&1)!==neg));}
function witness(n,F,b){
 let a=[3];for(let v=0;v<n;v++){let t=(b>>v)&1;a.push(t?5:1,t?1:5);}
 for(const cl of F)for(let j=0;j<3;j++){
  let [v,neg]=cl[j],t=((b>>v)&1)!==neg;
  a.push(j===0?(t?5:2):(t?1:4));
 }return a;
}
let calls=0, nodes=0, trials=0;
function solve(I,x,pinned={}){
 let d=Array(I.n).fill((1<<x)-1);
 for(const [k,v] of Object.entries(pinned))d[+k]=1<<(v-1);
 function recur(d){
  nodes++;let changed=true;
  while(changed){
   changed=false;
   for(const c of I.C){
    const [s,z,u,v]=c;let S=0,U=0,V=0;
    for(let a=0;a<x;a++)if(d[z]>>a&1)
    for(let b=0;b<x;b++)if(d[u]>>b&1)
    for(let e=0;e<x;e++)if(d[v]>>e&1){
     trials++;if(s*(a-b)>0||s*(a-e)>0){S|=1<<a;U|=1<<b;V|=1<<e;}
    }
    if(!S||!U||!V)return null;
    for(const [i,k] of [[z,S],[u,U],[v,V]])if(d[i]!==k){d[i]=k;changed=true;}
   }
  }
  let j=-1, best=x+1;for(let i=0;i<d.length;i++){let z=d[i],c=0;while(z){z&=z-1;c++;}if(c>1&&c<best){best=c;j=i;}}
  if(j<0)return d.map(a=>Math.log2(a)+1);
  for(let v=0;v<x;v++)if(d[j]>>v&1){let e=d.slice();e[j]=1<<v;let r=recur(e);if(r)return r;}
  return null;
 }
 calls++;return recur(d);
}
function peel(I){
 let type=Array(I.n).fill(0);
 for(const [s,a] of I.C){check(type[a]===0||type[a]===s,"not pure");type[a]=s;}
 let depths=Array(I.n).fill(0),D={};
 for(const s of [-1,1]){
  let left=new Set(type.map((t,i)=>t===s?i:-1).filter(i=>i>=0)),r=0;
  while(left.size){
   let ready=[...left].filter(a=>I.C.filter(c=>c[1]===a).every(c=>!left.has(c[2])||!left.has(c[3])));
   if(!ready.length){
    check([...left].every(a=>I.C.some(c=>c[1]===a&&left.has(c[2])&&left.has(c[3]))),"bad blocked core");
    return null;
   }
   r++;for(const a of ready){left.delete(a);depths[a]=r;}
  }D[s]=r;
 }
 let h=D[-1]+D[1]+1,a=type.map((s,i)=>D[-1]+1+s*depths[i]);
 check(I.C.every(c=>ok(c,a)),"peel witness");
 return {h,a};
}
let fixtures=0,contexts=0,verifiedWitnesses=0,localChecks=0;
const all=Array.from({length:8},(_,b)=>[0,1,2].map(v=>[v,(b>>v)&1]));
for(let mask=0;mask<256;mask++){
 let F=all.filter((_,j)=>mask>>j&1),I=build(3,F);
 let expected=false;
 for(let b=0;b<8;b++){contexts++;if(truth(F,b)){expected=true;check(I.C.every(c=>ok(c,witness(3,F,b))),"explicit rank witness");verifiedWitnesses++;}}
 let sol=solve(I,5);
 check(!!sol===expected,"native root mismatch "+mask);
 if(sol)check(I.C.every(c=>ok(c,sol)),"solver witness");
 fixtures++;
}
for(let x=1;x<=7;x++)for(let p=1;p<=x;p++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++)for(let c=1;c<=x;c++){
 // Whenever all 3 occurrence ranks are strict sides, native clause implies projected Boolean clause.
 if([a,b,c].some(v=>v===p))continue;
 let valid=a>b||a>c, projected=a>p||b<p||c<p;
 check(!valid||projected,"projection failure");localChecks++;
}
let rng=123456789;function rand(n){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n;}
let pure=0, infeasible=0, maxRatio=0;
for(let t=0;t<500;t++){
 const n=3+rand(3),C=[];
 for(let a=0;a<n;a++){let s=rand(3)-1;if(!s)continue;for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)if(a!==u&&a!==v&&rand(4)===0)C.push([s,a,u,v]);}
 const I={n,C},r=peel(I);let h=0;
 for(let x=1;x<=n;x++)if(solve(I,x)){h=x;break;}
 check(!!r===!!h,"pure feasibility");
 if(r){check(r.h<=2*h-1,"approximation");maxRatio=Math.max(maxRatio,r.h/h);}else infeasible++;
 pure++;
}
const result={fixtures,contexts,verifiedWitnesses,localChecks,pure,infeasible,maxRatio,calls,nodes,trials};
if(typeof console!=="undefined")console.log(JSON.stringify(result));
