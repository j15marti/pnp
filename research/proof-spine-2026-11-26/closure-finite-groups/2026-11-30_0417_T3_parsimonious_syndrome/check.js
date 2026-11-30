/* Standalone Node.js exact control checker. */
const run=function run(){
 const assert=(a,msg="assertion")=>{if(!a)throw Error(msg)};
 const W=[[3,-5,8],[-1,7,9],[-2,4,6],[-2,-4,-6],[2,3,-5],[1,-4,7],[-3,-6,-7],[1,5,-7],[-3,4,5],[-1,2,6]];
 const lit=(l,x)=>x[Math.abs(l)]^(l<0?1:0);
 const defect=(r,x)=>1^(lit(r[0],x)^lit(r[1],x)^lit(r[2],x));
 const energy=(F,x)=>F.reduce((s,r)=>s+Number(r.every(l=>!lit(l,x))),0);
 const synd=(F,x)=>F.reduce((s,r)=>s+defect(r,x),0);
 const strict=(F,n)=>{let p=new Int32Array(n+1),q=new Int32Array(n+1),keys=new Set;for(const r of F){assert(r.length===3&&new Set(r.map(Math.abs)).size===3);const k=r.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(k));keys.add(k);for(const l of r){assert(Math.abs(l)<=n&&l!==0);(l>0?p:q)[Math.abs(l)]++}}for(let i=1;i<=n;i++)assert(p[i]===2&&q[i]===2,"balance "+i)};
 let wireTable=[],lift=[];
 for(let u=0;u<2;u++)for(let v=0;v<2;v++){let best=99,w=[];for(let a=0;a<128;a++){let x=[0,...Array.from({length:7},(_,i)=>(a>>i)&1),u,v];let t=synd(W,x);if(t<best){best=t;w=[]}if(t===best)w.push(a)}assert(best===(u^v));if(u===v){assert(w.length===1);lift[u]=w[0]}wireTable.push({u,v,min:best,count:w.length,masks:w})}
 for(let i=1;i<=7;i++){assert(W.flat().filter(x=>x===i).length===2&&W.flat().filter(x=>x===-i).length===2)}
 assert(lift[0]===0&&lift[1]===27);
 function benes(M,s,alloc,edge,start){
   if(M===2){let a=alloc();return {M,inp:[a,a],out:[a,a],first:[a],last:[a]}}
   let first=Array.from({length:M/2},alloc),U=benes(M/2,s+1,alloc,edge,start),L=benes(M/2,s+1,alloc,edge,start),last=Array.from({length:M/2},alloc);
   let sg=start*((s%2)?-1:1);
   for(let i=0;i<M/2;i++){edge(first[i],U.inp[i],-sg);edge(first[i],L.inp[i],-sg);edge(U.out[i],last[i],sg);edge(L.out[i],last[i],sg)}
   return {M,inp:first.flatMap(x=>[x,x]),out:last.flatMap(x=>[x,x]),first,last,U,L}
 }
 function paths(T,p){
   let M=T.M;if(M===2)return [[T.first[0]],[T.first[0]]];
   let inv=Array(M),c=Array(M).fill(-1);p.forEach((v,i)=>inv[v]=i);
   for(let i=0;i<M;i++)if(c[i]<0){c[i]=0;let st=[i];while(st.length){let j=st.pop();for(let k of [j^1,inv[p[j]^1]]){if(c[k]<0){c[k]=1-c[j];st.push(k)}else assert(c[k]!==c[j])}}}
   let a=Array(M/2),b=Array(M/2);for(let i=0;i<M;i++)(c[i]?b:a)[i>>1]=p[i]>>1;
   let A=paths(T.U,a),B=paths(T.L,b);return p.map((v,i)=>[T.first[i>>1],...(c[i]?B:A)[i>>1],T.last[v>>1]])
 }
 function graph(q,signs,term,alloc){
   let E=[],T=[],add=(a,b,s)=>{assert(a!==b);E.push([a,b,s])};let M=2**Math.ceil(Math.log2(q));if(M-q===2)M*=2;
   for(let s of [1,-1]){
    let B=benes(M,0,alloc,add,s);T.push(B);
    for(let i=0;i<q;i++)add(term[i],B.inp[i],s);
    let d=(M-q)/2;for(let i=0;i<d;i++)add(B.inp[q+i],B.inp[q+i+d],s);
    for(let i=0;i<M/2;i++)add(B.out[i],B.out[i+M/2],-s)
   }
   for(let s of [1,-1]){let a=term.filter((_,i)=>signs[i]===s);assert(a.length%2===0);for(let i=0;i<a.length;i+=2)add(a[i],a[i+1],-s)}
   return {E,T,M}
 }
 let seed=20261130;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 let routing={permutations:0,pathEdges:0,cutCases:0,cutEdges:0};
 for(let q of [12,24]){
  let v=q,term=Array.from({length:q},(_,i)=>i+1),sign=term.map((_,i)=>i<q/2?1:-1),g=graph(q,sign,term,()=>++v);
  assert(g.E.length===(q===12?242:612));
  let deg=Array.from({length:v+1},()=>[0,0]);for(let [a,b,s] of g.E)for(let i of [a,b])deg[i][s<0?1:0]++;
  for(let i=1;i<=v;i++)assert(deg[i][0]+Number(i<=q&&sign[i-1]===1)===2&&deg[i][1]+Number(i<=q&&sign[i-1]===-1)===2);
  let edgeSet=new Set(g.E.map(([a,b])=>`${Math.min(a,b)},${Math.max(a,b)}`));
  for(let j=0;j<250;j++)for(let T of g.T){
   let p=shuffle(Array.from({length:g.M},(_,i)=>i)),P=paths(T,p),seen=new Set;
   for(let i=0;i<g.M;i++){assert(P[i][0]===T.inp[i]&&P[i].at(-1)===T.out[p[i]]);
    for(let k=1;k<P[i].length;k++){let a=P[i][k-1],b=P[i][k],key=`${Math.min(a,b)},${Math.max(a,b)}`;assert(edgeSet.has(key)&&!seen.has(key));seen.add(key);routing.pathEdges++}}
   routing.permutations++;
  }
  // Random arbitrary internal labels plus adversarial coherent internal layers.
  for(let j=0;j<500;j++){let x=Array.from({length:v+1},()=>rnd(257)%2);if(j%3===0)for(let i=q+1;i<=v;i++)x[i]=j%2;
   let a=term.reduce((s,i)=>s+x[i],0),delta=Math.min(a,q-a),cut=g.E.reduce((s,[u,v])=>s+(x[u]^x[v]),0);
   assert(cut>=2*delta);routing.cutCases++;routing.cutEdges+=g.E.length}
 }
 function soft(F,n){
   let R=[],groups=Array.from({length:n+F.length+1},()=>[]);let v=0;
   function emit(ls){let row=ls.map(l=>{let a=++v;groups[Math.abs(l)].push([a,Math.sign(l)]);return Math.sign(l)*a});R.push(row)}
   F.forEach((r,j)=>{let [a,b,c]=r,d=n+j+1;emit([a,b,d]);emit([a,c,d]);emit([b,c,d]);emit([a,b,c]);for(let i=0;i<5;i++)emit(i<2?[-d,-d,-d]:[-d,d,d]);emit([d,d,d]);emit([-d,-d,-d])});
   return {R,groups,v}
 }
 function compile(F,n){
   strict(F,n);let {R,groups,v}=soft(F,n),softRows=R.length, maps=[], wires=[];
   for(let i=1;i<groups.length;i++){let old=v,terms=groups[i].map(x=>x[0]),signs=groups[i].map(x=>x[1]),q=terms.length;assert(q===(i<=n?12:24));let g=graph(q,signs,terms,()=>++v);maps.push({i,terms,from:old+1,to:v,E:g.E});
    for(let [a,b,s] of g.E){let base=v;v+=7;wires.push([a,b,s,base]);for(let r of W)R.push(r.map(l=>Math.abs(l)<=7?Math.sign(l)*(base+Math.abs(l)):s*(l===8?a:b)))}
   }
   assert(v===7946*n&&R.length===31784*n/3);strict(R,v);return {R,v,maps,wires,softRows}
 }
 function makeLift(G,x,n){
   let y=new Uint8Array(G.v+1);
   for(let {i,terms,from,to} of G.maps){let b=i<=n?x[i]:0;for(let t of terms)y[t]=b;for(let t=from;t<=to;t++)y[t]=b}
   for(let [a,b,s,base] of G.wires){assert(y[a]===y[b]);let z=lift[y[a]^(s<0?1:0)];for(let i=1;i<=7;i++)y[base+i]=(z>>(i-1))&1}
   return y
 }
 function S(l,a,b,c){return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]}
 let H=[];[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach((l,i)=>H.push(...S(l,4+3*i,5+3*i,6+3*i)));let V=H.map(r=>r.slice());V[0][0]*=-1;V[10][0]*=-1;
 let V2=H.map(r=>r.slice());V2[1][0]*=-1;V2[6][0]*=-1;
 let tiny=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
 let paired=[],physicalLifts=0,physicalVisits=0,sourceWords=0,localRefChecks=0,roundingChecks=0;
 for(let [name,F,n] of [["tiny",tiny,3],["H",H,15],["V",V,15],["V2",V2,15]]){
   let hist=Array(F.length+1).fill(0),witness=new Map;
   for(let a=0;a<2**n;a++){let x=[0,...Array.from({length:n},(_,i)=>(a>>i)&1)],e=energy(F,x);hist[e]++;if(!witness.has(e))witness.set(e,x);sourceWords++;
    let sum=0;for(let r of F){let [a,b,c]=r.map(l=>lit(l,x));sum+=Number((a^b)===0)+Number((a^c)===0)+Number((b^c)===0)+Number((a^b^c)===0)+1}
    assert(sum===2*n+F.length+4*e)
   }
   let G=compile(F,n),b=2*n+F.length,e=hist.findIndex(x=>x>0);
   for(let [j,x] of witness){let y=makeLift(G,x,n);assert(synd(G.R,y)===b+4*j);physicalLifts++;physicalVisits+=3*G.R.length}
   // Test actual rounding on soft rows and wire graph with arbitrary vertex labels.
   for(let j=0;j<20;j++){let y=Uint8Array.from({length:G.v+1},()=>rnd(257)%2),z=y.slice(),delta=0,cut=0;
    for(let {terms,E} of G.maps){let ones=terms.reduce((s,i)=>s+y[i],0),bit=Number(ones>terms.length/2);delta+=Math.min(ones,terms.length-ones);for(let i of terms)z[i]=bit;for(let [a,b] of E)cut+=y[a]^y[b]}
    let a=synd(G.R.slice(0,G.softRows),y),c=synd(G.R.slice(0,G.softRows),z);assert(cut>=2*delta&&a+cut>=c+delta);roundingChecks++;
   }
   paired.push({name,n,m:F.length,sourceSAT:hist[0],minE:e,minCount:hist[e],targetVariables:G.v,targetClauses:G.R.length,baseline:b,targetMin:b+4*e,provedTargetMinCount:hist[e]});
 }
 for(let u=0;u<8;u++)for(let r=0;r<2;r++){let a=u&1,b=(u>>1)&1,c=(u>>2)&1;let e=Number((a^b^r)===0)+Number((a^c^r)===0)+Number((b^c^r)===0)+Number((a^b^c)===0)+5*r+1;let e0=Number((a^b)===0)+Number((a^c)===0)+Number((b^c)===0)+Number((a^b^c)===0)+1;assert(r?e>=e0+2:e===e0);localRefChecks++}
 assert(paired[1].sourceSAT===0&&paired[2].sourceSAT===128&&paired[3].sourceSAT===192);
 return {status:"PASS",wireAssignments:512,wireTable,routing,sourceWords,physicalLifts,physicalVisits,roundingChecks,localRefChecks,paired,scope:"finite source enumeration and actual target lifts, not exhaustive target minimization; proof establishes global minima and bijections"}
};
console.log(JSON.stringify(run(),null,2));
