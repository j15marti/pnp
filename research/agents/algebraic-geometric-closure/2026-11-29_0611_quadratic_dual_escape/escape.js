"use strict";
// Quadratic pencil escape and native degree-two necessary relation acquisition.
// node escape.js native-charts.json
function run(charts){
 const out={native:[],controls:[],small:{tests:0,errors:0},cost:{evals:0,xors:0,pairs:0,sums:0}};
 const C=out.cost,bit=i=>1n<<BigInt(i);
 function model(n){let mons=[[]];for(let i=0;i<n;i++)mons.push([i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)mons.push([i,j]);const ix=new Map(mons.map((a,i)=>[a.join(","),i]));return {n,mons,ix}}
 function parity(x){let p=0;while(x){x&=x-1n;p^=1}return p}
 function ev(M,p,x){C.evals++;let a=0;for(let i=0;i<M.mons.length;i++)if(p&bit(i)){if(M.mons[i].every(j=>x&bit(j)))a^=1}return a}
 function add(B,r){while(r){let k=r&-r;if(!B.has(k)){B.set(k,r);return true}r^=B.get(k);C.xors++}return false}
 function localNull(t,M){
   let m=model(t.v.length),B=new Map();
   for(let w of t.rows){let r=0n;for(let i=0;i<m.mons.length;i++)if(m.mons[i].every(j=>(w>>j)&1))r|=bit(i);add(B,r)}
   let eq=[];
   for(let j=0;j<m.mons.length;j++)if(!B.has(bit(j))){
     let v=bit(j);
     for(let [k,r] of [...B].sort((a,b)=>a[0]>b[0]?-1:1))if(parity(r&v))v|=k;
     let p=0n;for(let i=0;i<m.mons.length;i++)if(v&bit(i))p|=bit(M.ix.get(m.mons[i].map(j=>t.v[j]).join(",")));
     // Separate direct truth-table implication check for every emitted polynomial.
     for(let w of t.rows){let x=0n;for(let j=0;j<t.v.length;j++)if((w>>j)&1)x|=bit(t.v[j]);if(ev(M,p,x))throw Error("bad local identity")}
     eq.push(p)
   }return eq
 }
 // Evaluate quadratic character sum by symplectic elimination. Each step
 // extracts two directions u,v with polarization 1, and orthogonalizes
 // remaining directions. q(0) is removed until the final sign.
 function gauss(M,p){
   C.sums++;let c=Number(p&1n),q=p^BigInt(c),V=Array.from({length:M.n},(_,i)=>bit(i));
   // Q(v) and B(u,v) from explicit coefficient polynomial, no truth table.
   const val=v=>ev(M,q,v),B=(u,v)=>val(u^v)^val(u)^val(v);
   let scale=c?-1n:1n;
   while(V.length){
     let i=-1,j=-1;
     outer:for(let a=0;a<V.length;a++)for(let b=a+1;b<V.length;b++){C.pairs++;if(B(V[a],V[b])){i=a;j=b;break outer}}
     if(i<0){if(V.some(v=>val(v)))return 0n;return scale*(1n<<BigInt(V.length))}
     let u=V[i],v=V[j],a=val(u),b=val(v);
     scale*=a&&b?-2n:2n;
     V=V.filter((_,k)=>k!==i&&k!==j).map(w=>w^(B(w,v)?u:0n)^(B(w,u)?v:0n))
   }return scale
 }
 function count(M,eq){
   let B=new Map();for(let p of eq)add(B,p);let R=[...B.values()],r=R.length;
   if(r>12)return {r,status:"UNKNOWN",reason:"dual rank cap"};
   let total=0n;
   for(let w=0;w<2**r;w++){let p=0n;for(let i=0;i<r;i++)if((w>>i)&1)p^=R[i];total+=gauss(M,p)}
   const d=1n<<BigInt(r);if(total<0n||total%d)throw Error("bad count");return {r,status:total?"SAT":"UNSAT",count:(total/d).toString(),terms:2**r}
 }
 // Native source-only charts; quadratic consequences are outer approximations.
 for(let t of charts){
   let M=model(t.n),B=new Map(),num=0,nonzero=0;
   for(let f of t.f){let eq=localNull(f,M);num+=eq.length;if(eq.length)nonzero++;for(let p of eq)add(B,p)}
   let R=[...B.values()],result=count(M,R);
   out.native.push({id:t.id,N:t.N,sha:t.sha,chartHash:t.chartHash,n:t.n,localEquations:num,factorsWithEquations:nonzero,rank:R.length,relaxation:result,nativeStatus:result.status==="UNSAT"?"UNSAT (chart-level, native lift pending)":"UNKNOWN"})
 }
 // Independent exhaustive scalar check on all small randomized quadratic systems.
 let seed=20261129,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 for(let k=0;k<96;k++){
   let M=model(2+k%7),eq=Array.from({length:1+k%4},()=>M.mons.reduce((p,_,i)=>rand()%3===0?p|bit(i):p,0n)),brute=0;
   for(let x=0;x<2**M.n;x++)if(eq.every(p=>!ev(M,p,BigInt(x))))brute++;
   let v=count(M,eq);out.small.tests++;if(v.count!==String(brute))out.small.errors++;
 }
 // Claude hostile family: two different pairings with full joint demand.
 // Compare to a contradictory pair on the same full support. Compact ANF input.
 for(let n of [4,6,8,10,12,14,16,24,32,48,64]){
   let M=model(n),q=1n,r=1n;
   for(let i=0;i<n;i+=2){q^=bit(M.ix.get([i,i+1].join(",")));r^=bit(M.ix.get([(i+1)%n,(i+2)%n].sort((a,b)=>a-b).join(",")))}
   for(let bad of [false,true]){
     let eq=[q,bad?q^1n:r],before={...C},v=count(M,eq),brute=null;
     if(n<=14){let z=0;for(let x=0;x<2**n;x++)if(eq.every(p=>!ev(M,p,BigInt(x))))z++;brute=String(z);if(v.count!==brute)throw Error("control mismatch")}
     if((v.status==="UNSAT")!==bad)throw Error("control label");
     out.controls.push({n,bad,...v,brute,affineCoverFloor:((1n<<BigInt(n/2))-1n).toString(),characterCalls:C.sums-before.sums,polarPairTests:C.pairs-before.pairs})
   }
 }
 if(out.small.errors)throw Error("random check");
 return out
}
if(typeof module!=="undefined"&&require.main===module){console.log(JSON.stringify(run(JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"))),null,2))}
