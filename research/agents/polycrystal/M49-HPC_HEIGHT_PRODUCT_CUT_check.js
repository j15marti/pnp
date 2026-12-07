"use strict";
function run(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const vals=(h)=>Array.from({length:h},(_,i)=>i+1);
 const sat=(cl,a)=>cl[0]===1?(a[cl[1]]>a[cl[2]]||a[cl[1]]>a[cl[3]]):(a[cl[1]]<a[cl[2]]||a[cl[1]]<a[cl[3]]);
 function count(n,cs,h,limit=Infinity){
  let nodes=0;
  function visit(D){
   nodes++;
   let change=true;
   while(change){change=false;for(const cl of cs){
    const ids=cl.slice(1), supports=[new Set(),new Set(),new Set()];
    for(const x of D[ids[0]])for(const y of D[ids[1]])for(const z of D[ids[2]])if(cl[0]===1?x>y||x>z:x<y||x<z){supports[0].add(x);supports[1].add(y);supports[2].add(z)}
    for(let j=0;j<3;j++){let i=ids[j],v=D[i].filter(x=>supports[j].has(x));if(!v.length)return 0;if(v.length<D[i].length){D[i]=v;change=true}}
   }}
   let i=-1;for(let j=0;j<n;j++)if(D[j].length>1&&(i<0||D[j].length<D[i].length))i=j;
   if(i<0)return 1;
   let sum=0;for(const x of D[i]){let E=D.map(v=>v.slice());E[i]=[x];sum+=visit(E);if(sum>=limit)return limit}return sum;
  }
  return {count:visit(Array.from({length:n},()=>vals(h))),nodes};
 }
 function build(n,F){
  // L,L',M,M',H,H'; each Boolean variable: low+,low-,upper+,upper-
  const cs=[],add=(s,a,b,c)=>{assert(new Set([a,b,c]).size===3,"distinct");cs.push([s,a,b,c])};
  for(let i=0;i<2;i++){add(1,2+i,0,1);add(1,4+i,2,3);add(-1,i,2,3);add(-1,2+i,4,5)}
  const id=(i,j)=>6+4*i+j;
  for(let i=0;i<n;i++){let [a,b,A,B]=[0,1,2,3].map(j=>id(i,j));
   for(let x of [a,b])add(-1,x,4,5);
   for(let x of [A,B])add(1,x,0,1);
   add(1,2,a,b);add(-1,0,a,b);add(1,4,A,B);add(-1,2,A,B);
   add(1,A,a,4);add(1,B,b,4);
  }
  for(const C0 of F){const C=[...new Set(C0)];if(C.some(l=>C.includes(-l)))continue;
   if(!C.length){add(1,0,4,5);continue}
   const hi=l=>id(Math.abs(l)-1,l>0?2:3);
   const lowNeg=l=>id(Math.abs(l)-1,l>0?1:0);
   add(1,hi(C[0]),C.length>1?lowNeg(C[1]):2,C.length>2?lowNeg(C[2]):3)
  }
  return {n:6+4*n,cs};
 }
 function boolCount(n,F){let c=0;for(let x=0;x<2**n;x++)if(F.every(C=>C.some(l=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0))))c++;return c}
 function witness4(n,F){let a=[1,1,2,2,4,4];for(let i=0;i<n;i++)a.push(1,2,3,3);return a}
 let formulaChecks=0,nodes=0,fallback=0,oneSign=0,blockChecks=0;
 let triples=Array.from({length:8},(_,j)=>[1,2,3].map((i,k)=>((j>>k)&1)?i:-i));
 for(let mask=0;mask<256;mask++){let F=triples.filter((_,i)=>(mask>>i)&1),G=build(3,F),want=boolCount(3,F),got=count(G.n,G.cs,3);nodes+=got.nodes;assert(got.count===want,"parsimonious triple");assert(G.cs.every(cl=>sat(cl,witness4(3,F))),"height4");formulaChecks++;fallback++;}
 let seed=20261207;const rnd=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m};
 for(let rep=0;rep<100;rep++){let n=1+rnd(4),F=[];for(let j=0;j<1+rnd(8);j++){let C=[];for(let k=0;k<1+rnd(3);k++)C.push((rnd(2)?1:-1)*(1+rnd(n)));F.push(C)}
 let G=build(n,F),got=count(G.n,G.cs,3);nodes+=got.nodes;assert(got.count===boolCount(n,F),"mixed length");assert(G.cs.every(cl=>sat(cl,witness4(n,F))),"fallback");formulaChecks++;fallback++}
 // all h=2 formulas trivially fail anchors; verify anchor system independently
 let G=build(0,[]);assert(count(G.n,G.cs,2).count===0,"height2");assert(count(G.n,G.cs,3).count===1,"anchors");
 for(let rep=0;rep<200;rep++){let n=3+rnd(3),h=1+rnd(4),cs=[];for(let k=0;k<1+rnd(12);k++){let ids=[];while(ids.length<3){let z=rnd(n);if(!ids.includes(z))ids.push(z)}cs.push([1,...ids])}
 let a=Array(n).fill(1),feasible=true,changed=true;while(changed&&feasible){changed=false;for(const [,i,j,k] of cs){let v=Math.min(a[j],a[k])+1;if(v>a[i]){a[i]=v;changed=true;if(v>h){feasible=false;break}}}}
 assert(feasible===(count(n,cs,h,1).count===1),"monotone iteration");if(feasible)assert(cs.every(cl=>sat(cl,a)),"least witness");oneSign++}
 // product of arbitrary native instances
 function product(G,H){let cs=[];const idx=(i,j)=>i*H.n+j;
 for(let i=0;i<G.n;i++)for(let [s,a,b,c] of H.cs)cs.push([s,idx(i,a),idx(i,b),idx(i,c)]);
 for(let [s,a,b,c] of G.cs)for(let i=0;i<H.n;i++)for(let j=0;j<H.n;j++)for(let k=0;k<H.n;k++)cs.push([s,idx(a,i),idx(b,j),idx(c,k)]);
 return {n:G.n*H.n,cs}}
 for(let rep=0;rep<5000;rep++){let A=Array.from({length:1+rnd(4)},()=>1+rnd(5)),B=Array.from({length:1+rnd(4)},()=>1+rnd(5)),C=Array.from({length:1+rnd(4)},()=>1+rnd(5));
 for(let s of [1,-1]){let actual=A.every(a=>B.every(b=>C.every(c=>s===1?a>b||a>c:a<b||a<c)));
 let expected=s===1?Math.min(...A)>Math.min(Math.max(...B),Math.max(...C)):Math.max(...A)<Math.max(Math.min(...B),Math.min(...C));assert(actual===expected,"cross block semantics");blockChecks++}}
 let two={n:3,cs:[[1,0,1,2]]},three=build(0,[]), products=[];
 for(const [A,B,h] of [[two,two,4],[two,three,6],[three,two,6]]){let P=product(A,B),lo=count(P.n,P.cs,h-1,1),hi=count(P.n,P.cs,h,1);assert(lo.count===0&&hi.count===1,"exact product");products.push({variables:P.n,clauses:P.cs.length,height:h,nodes:lo.nodes+hi.nodes})}
 // Exact success and exact mean-cost for all 1-bit partitions of a 4-bit source, two parity blocks of width two.
 let N=16,full=(1<<N)-1,bitmask=[0,0,0,0],label=[];
 for(let x=0;x<N;x++){for(let i=0;i<4;i++)if((x>>i)&1)bitmask[i]|=1<<x;label[x]=(((x&1)^((x>>1)&1)))+2*(((x>>2)&1)^((x>>3)&1))}
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n}
 let best=Array.from({length:5},()=>new Uint8Array(1<<N)),cost=new Uint16Array(1<<N);
 for(let S=1;S<=full;S++){let hist=[0,0,0,0];for(let x=0;x<N;x++)if(S&(1<<x))hist[label[x]]++;best[0][S]=Math.max(...hist)}
 for(let q=1;q<=4;q++)for(let S=1;S<=full;S++){let v=best[0][S];for(let mask of bitmask){let a=S&mask,b=S^a;v=Math.max(v,best[q-1][a]+best[q-1][b])}best[q][S]=v}
 // proper submasks smaller numerically: minimum total leaf-depth over exact trees.
 for(let S=1;S<=full;S++){if(best[0][S]===pop(S)){cost[S]=0;continue}let v=65535;for(let mask of bitmask){let a=S&mask,b=S^a;if(a&&b)v=Math.min(v,pop(S)+cost[a]+cost[b])}cost[S]=v}
 let caps=[],partitionChecks=0,minCost=Infinity;
 for(let q=0;q<=4;q++){let mx=0;for(let S=0;S<=full;S++){let b=full^S;let ok=best[q][S]+best[q][b];assert(ok<=N*Math.min(1,2**(1-2+Math.floor(q/2))),"batch success");mx=Math.max(mx,ok);partitionChecks++;if(q===0){assert(cost[S]+cost[b]>=2*N,"mean exact probe");minCost=Math.min(minCost,(cost[S]+cost[b])/N)}}caps.push(mx/N)}
 return {formulaChecks,fallback,solverNodes:nodes,oneSign,blockChecks,products,partitionChecks,caps,minCost};
}
console.log(JSON.stringify(run(),null,2));
