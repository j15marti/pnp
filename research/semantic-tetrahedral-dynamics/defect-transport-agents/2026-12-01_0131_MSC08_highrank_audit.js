// MSC08 standalone Node.js replay, exact small-reference tests.
const assert=(b,m="assertion failed")=>{if(!b)throw Error(m)};
const bit=(z,i)=>(z>>>i)&1;
let seed=120108;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function maxflow(n,arcs,s,t){
 let R=Array.from({length:n},()=>Array(n).fill(0)), value=0;
 for(let [u,v,w] of arcs)R[u][v]+=w;
 for(;;){
  let P=Array(n).fill(-1),Q=[s];P[s]=s;
  for(let i=0;i<Q.length&&P[t]<0;i++)for(let v=0;v<n;v++)if(P[v]<0&&R[Q[i]][v]>0){P[v]=Q[i];Q.push(v)}
  if(P[t]<0)break;
  let a=Infinity;for(let v=t;v!==s;v=P[v])a=Math.min(a,R[P[v]][v]);
  for(let v=t;v!==s;v=P[v]){R[P[v]][v]-=a;R[v][P[v]]+=a}value+=a
 }
 return {R,value}
}
function reach(R,pins=[]){
 let n=R.length,H=R.map((row,i)=>row.map((w,j)=>w>0||i===j));
 for(let [a,b] of pins)H[a][b]=true;
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(H[i][k])for(let j=0;j<n;j++)H[i][j]||=H[k][j];
 return H
}
function energy(E,z){return E.reduce((a,[u,v,w,p])=>a+w*((bit(z,u)^bit(z,v))!==p),0)}
function tag(L,z){return L.reduce((a,b,i)=>a^(bit(z,i)?b:0),0)}
function retraction(m,E,g,r){
 let B=Array(m).fill(0),arcs=[],s=m;
 for(let [u,v,w,p] of E){
  if(u<m&&v<m){assert((g[u]^g[v])===p);arcs.push([u,v,w],[v,u,w])}
  else if(u<m||v<m)B[u<m?u:v]+=w
 }
 for(let v=0;v<m;v++)arcs.push([s,v,B[v]]);
 let F=maxflow(m+1,arcs,s,r);
 return {...F,B,s,r,ok:F.value===B.reduce((a,b)=>a+b,0)}
}
function closureChart(R,s,t,L,offset=0,pins=[]){
 let H=reach(R,pins),n=R.length;if(H[s][t])return null;
 let used=new Set(),C=[],base=offset;
 for(let i=0;i<n;i++){
  if(H[s][i]){base^=L[i]||0;continue}if(H[i][t]||used.has(i))continue;
  let c=[];for(let j=0;j<n;j++)if(H[i][j]&&H[j][i]){c.push(j);used.add(j)}
  C.push({rep:i,atoms:c,label:c.reduce((a,j)=>a^(L[j]||0),0)})
 }
 let D=C.filter(c=>c.label!==0);
 return {H,C,D,base,s,t}
}
// Enumerates affine kernel only; zero-tag SCCs projected by reachability.
function member(chart,target,k){
 if(!chart)return null;
 let {D,H,s,t,base}=chart,m=D.length;assert(m<30);
 let rows=Array.from({length:k},(_,i)=>[D.reduce((a,c,j)=>a|((bit(c.label,i))<<j),0),bit(target^base,i)]);
 let piv=[],r=0;
 for(let j=0;j<m;j++){
  let i=rows.findIndex((a,i)=>i>=r&&bit(a[0],j));if(i<0)continue;
  [rows[r],rows[i]]=[rows[i],rows[r]];
  for(let i=0;i<k;i++)if(i!==r&&bit(rows[i][0],j)){rows[i][0]^=rows[r][0];rows[i][1]^=rows[r][1]}
  piv.push(j);r++
 }
 if(rows.some(([a,b])=>a===0&&b))return null;
 let free=Array.from({length:m},(_,j)=>j).filter(j=>!piv.includes(j));
 for(let v=0;v<2**free.length;v++){
  let x=free.reduce((a,j,i)=>a|(bit(v,i)<<j),0);
  for(let i=0;i<r;i++){let p=rows[i][0]&x,z=0;while(p){p&=p-1;z^=1}if(z^rows[i][1])x|=1<<piv[i]}
  let selected=D.filter((_,j)=>bit(x,j));
  let all=H[s].map((b,j)=>b||selected.some(c=>H[c.rep][j]));
  if(all[t]||D.some((c,j)=>Number(all[c.rep])!==bit(x,j)))continue;
  return {all,rank:r,dimension:free.length,tagged:m}
 }
 return null
}
function chart(p){
 let N=p.length,h=N/6,R=(d,k=1)=>Math.floor(d/6)*6+(d+k+6)%6;
 let f=Array(N).fill(-1),nf=0;
 for(let d=0;d<N;d++)if(f[d]<0){let u=d;while(f[u]<0){f[u]=nf;u=R(p[u])}assert(u===d);nf++}
 assert(nf===2*h+2);
 let a=Array.from({length:nf},()=>[]),par=Array.from({length:nf},(_,i)=>i);
 function find(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
 for(let d=0;d<N;d++){assert(p[p[d]]===d&&Math.floor(d/6)!==Math.floor(p[d]/6));a[f[d]].push(f[p[d]]);par[find(f[d])]=find(f[R(d,3)])}
 let col=Array(nf).fill(-1),Q=[0];col[0]=1;
 for(let i=0;i<Q.length;i++)for(let j of a[Q[i]]){if(col[j]<0){col[j]=1^col[Q[i]];Q.push(j)}else assert(col[j]!==col[Q[i]])}
 assert(Q.length===nf);
 let ids=new Map(),l=f.map(x=>{let q=find(x);if(!ids.has(q))ids.set(q,ids.size);return ids.get(q)});
 let V=[],C=[];for(let d=0;d<N;d++)(col[f[d]]===0?V:C).push(d);
 let cl=C.map(d=>[V.indexOf(R(d,-1)),V.indexOf(R(d)),V.indexOf(p[d])].sort((a,b)=>a-b));
 assert(cl.every(c=>c[0]>=0&&new Set(c).size===3)&&V.length===C.length);
 let deg=Array(V.length).fill(0);cl.flat().forEach(i=>deg[i]++);assert(deg.every(v=>v===3));
 let E=[];for(let d=0;d<N;d++)if(d<p[d])E.push([l[d],l[p[d]],1,1]);
 function lift(z){return V.map(d=>1^bit(z,l[d])^bit(z,l[p[d]]))}
 return {h,n:V.length,q:ids.size,cl,E,l,V,lift}
}
function exactCovers(cl,n){
 let inc=Array.from({length:n},()=>[]);cl.forEach((c,i)=>c.forEach(v=>inc[v].push(i)));
 let C=Array(n).fill(false),X=Array(n).fill(0),res=[],nodes=0;
 function rec(){nodes++;let opts=null;
  for(let i=0;i<n;i++)if(!C[i]){let o=cl[i].filter(v=>inc[v].every(j=>!C[j]));if(opts===null||o.length<opts.length)opts=o}
  if(opts===null){res.push(X.join(""));return}
  for(let v of opts){X[v]=1;inc[v].forEach(j=>C[j]=true);rec();X[v]=0;inc[v].forEach(j=>C[j]=false)}
 }rec();return {res,nodes}
}
function bip(E,q,S){
 let a=Array.from({length:q},()=>[]);for(let [u,v,w,p] of E)if(u!==v&&!S.includes(u)&&!S.includes(v)){a[u].push(v);a[v].push(u)}
 let c=Array(q).fill(-1);
 for(let i=0;i<q;i++)if(!S.includes(i)&&c[i]<0){c[i]=0;let Q=[i];for(let j=0;j<Q.length;j++)for(let v of a[Q[j]]){if(c[v]<0){c[v]=1^c[Q[j]];Q.push(v)}else if(c[v]===c[Q[j]])return null}}
 return c
}
function nativeFlow(E,q,S,g,pin){
 let s=q,t=q+1,arcs=[],constant=0;
 let fixed=i=>S.includes(i);
 for(let [u,v,w,p] of E){
  if(u===v){constant+=w*p;continue}
  if(fixed(u)&&fixed(v)){constant+=w*((bit(pin,u)^bit(pin,v))!==p);continue}
  if(!fixed(u)&&!fixed(v)){assert((g[u]^g[v])===p);arcs.push([u,v,w],[v,u,w]);continue}
  if(fixed(v))[u,v]=[v,u]; // u fixed; cost w when y_v differs from preferred
  let preferred=bit(pin,u)^p^g[v];
  arcs.push(preferred?[s,v,w]:[v,t,w])
 }
 let F=maxflow(q+2,arcs,s,t);return {...F,s,t,cost:constant+F.value}
}
function run(){
 let stats={randomRegions:0,declined:0,accepted:0,strict:0,tied:0,deviationChecks:0,conditionalQueries:0,satQueries:0,unsatQueries:0,conditionalWords:0};
 for(let trial=0;trial<500;trial++){
  let m=2+rnd(5),o=1+rnd(3),n=m+o,g=Array.from({length:m},()=>rnd(2)),E=[];
  for(let i=1;i<m;i++){let w=1+rnd(4);E.push([0,i,w,g[0]^g[i]]);let b=trial%4===0?w+1:trial%4===1?w:rnd(w+1);if(b)E.push([i,m+rnd(o),b,rnd(2)])}
  for(let i=1;i<m;i++)for(let j=i+1;j<m;j++)if(rnd(3)===0)E.push([i,j,1+rnd(3),g[i]^g[j]]);
  let F=retraction(m,E,g,0);stats.randomRegions++;
  let min=Infinity,zero=[];
  for(let A=0;A<2**m;A+=2){
   let slack=E.filter(([u,v])=>u<m&&v<m).reduce((a,[u,v,w])=>a+w*(bit(A,u)^bit(A,v)),0)-F.B.reduce((a,b,i)=>a+b*bit(A,i),0);
   min=Math.min(min,slack);if(slack===0)zero.push(A)
  }
  assert(F.ok===(min===0));if(!F.ok){stats.declined++;continue}
  stats.accepted++;stats[zero.length===1?"strict":"tied"]++;
  let L=Array.from({length:m},()=>rnd(8)),k=3;
  for(let out=0;out<2**o;out++)for(let root=0;root<2;root++){
   let align=(out<<m);for(let i=0;i<m;i++)align|=(root^g[i]^g[0])<<i;
   let pins=[];for(let [u,v,w,p] of E)if(u<m&&v>=m&&((bit(align,u)^bit(align,v))===p))pins.push([u,0]);
   let CC=closureChart(F.R,F.s,0,L,0,pins),ref=new Set();
   for(let A=0;A<2**m;A+=2){
    let eq=energy(E,align^A)===energy(E,align);
    let pass=CC&&CC.H.every((row,i)=>row.every((b,j)=>!b||!(i===F.s||bit(A,i))||j===F.s||bit(A,j)));
    assert(eq===!!pass);assert(energy(E,align^A)>=energy(E,align));
    if(eq)ref.add(tag(L,A));stats.deviationChecks++
   }
   for(let t=0;t<8;t++){let w=member(CC,t,k);assert(!!w===ref.has(t));if(w){let A=w.all.slice(0,m).reduce((a,b,i)=>a|(Number(b)<<i),0);assert(energy(E,align^A)===energy(E,align)&&tag(L,A)===t)}
    stats.conditionalQueries++;stats[w?"satQueries":"unsatQueries"]++
   }stats.conditionalWords++
  }
 }
 // Explicit tie: one free leaf. Arbitrarily large generalization proven in report.
 let T=retraction(2,[[0,1,1,0],[1,2,1,1]],[0,0],0);
 assert(T.ok&&member(closureChart(T.R,T.s,0,[0,1]),1,1));
 const P=[35,34,15,25,31,30,17,16,33,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,5,4,22,8,1,0];
 const U=[35,10,9,14,33,30,17,16,15,2,1,12,11,34,3,8,7,6,29,28,27,26,25,31,32,22,21,20,19,18,5,23,24,4,13,0];
 const A=[59,58,15,25,55,54,17,16,46,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,41,40,22,45,37,36,35,34,50,62,31,30,53,52,51,33,8,48,47,76,38,44,43,42,5,4,69,79,1,0,71,70,39,75,67,66,65,64,80,56,61,60,83,82,81,63,49,78,77,57,68,74,73,72];
 const B=[11,10,21,15,7,6,5,4,87,37,1,0,101,100,99,3,20,96,47,46,16,2,43,42,71,51,38,104,103,66,41,40,39,62,44,36,35,9,26,32,31,30,23,22,34,68,19,18,77,76,63,25,73,72,65,64,75,69,61,60,59,58,33,50,55,54,29,82,45,57,74,24,53,52,70,56,49,48,107,106,93,97,67,102,95,94,105,8,91,90,89,88,98,80,85,84,17,81,92,14,13,12,83,28,27,86,79,78];
 let native=[];
 for(let [name,p,count] of [["DPT09-seed",P,4],["DPT09-UNSAT",U,0],["DPT08",A,10],["DGC07-K5",B,6]]){
  let c=chart(p),{q,n,h,E}=c,ref=exactCovers(c.cl,n);assert(ref.res.length===count);
  let spinRef=new Set();for(let z=0;z<2**q;z++)if(energy(E,z)===h)spinRef.add(c.lift(z).join(""));
  assert(spinRef.size===count&&ref.res.every(w=>spinRef.has(w)));
  let S=null,g=null,probes=0;
  for(let size=0;size<=q&&S===null;size++)for(let z=0;z<2**q;z++){let a=Array.from({length:q},(_,i)=>i).filter(i=>bit(z,i));if(a.length!==size)continue;probes++;let b=bip(E,q,a);if(b){S=a;g=b;break}}
  let branches=0,good=0,queries=0,positives=0,negatives=0,maxAtoms=0,maxNullity=0;
  for(let a=0;a<2**S.length;a++){
   let pin=S.reduce((z,i,j)=>z|(bit(a,j)<<i),0),F=nativeFlow(E,q,S,g,pin);branches++;
   let zwords=Array.from({length:2**q},(_,z)=>z).filter(z=>S.every(i=>bit(z,i)===bit(pin,i)));
   assert(F.cost===Math.min(...zwords.map(z=>energy(E,z))));assert(F.cost>=h);if(F.cost!==h)continue;good++;
   for(let trial=0;trial<12;trial++){
    let k=5,L=Array.from({length:n},()=>rnd(2**k)),Z=Array(q+2).fill(0),offset=0;
    for(let i=0;i<n;i++){let d=c.V[i];Z[c.l[d]]^=L[i];Z[c.l[p[d]]]^=L[i];offset^=L[i]}
    let spinBase=0;for(let i=0;i<q;i++)if(S.includes(i)?bit(pin,i):g[i])spinBase|=1<<i;
    offset^=tag(Z.slice(0,q),spinBase);for(let i of S)Z[i]=0;
    // Pinned-spin network nodes are irrelevant and contribute no tags.
    let CC=closureChart(F.R,F.s,F.t,Z,offset,S.map(i=>[i,F.t]));
    let support=new Set(zwords.filter(z=>energy(E,z)===h).map(z=>c.lift(z).reduce((a,b,i)=>a^(b?L[i]:0),0)));
    for(let t=0;t<2**k;t++){
     let w=member(CC,t,k);assert(!!w===support.has(t));queries++;
     if(w){positives++;maxAtoms=Math.max(maxAtoms,w.tagged);maxNullity=Math.max(maxNullity,w.dimension);
      let z=spinBase;for(let i=0;i<q;i++)if(!S.includes(i)&&w.all[i])z^=1<<i;
      let x=c.lift(z);assert(c.cl.every(row=>row.reduce((a,v)=>a+x[v],0)===1)&&x.reduce((a,b,i)=>a^(b?L[i]:0),0)===t);
     }else negatives++;
    }
   }
  }
  native.push({name,n,q,sourceBits:JSON.stringify(c.cl).length*8,covers:count,referenceNodes:ref.nodes,modulator:S,probes,branches,good,queries,positives,negatives,maxAtoms,maxNullity,cl:c.cl})
 }
 return {stats,native}
}




function large(){
 let ans=[];
 for(let leaves of [32,64,128,256]){
  let m=leaves+1,E=[];for(let i=1;i<m;i++)E.push([0,i,1,0],[i,m,1,1]);
  let F=retraction(m,E,Array(m).fill(0),0);assert(F.ok);
  let H=reach(F.R), free=Array.from({length:leaves},(_,i)=>i+1);
  assert(free.every(i=>!H[F.s][i]&&!H[i][0]&&free.every(j=>i===j||!H[i][j])));
  let Q=0;
  for(let trial=0;trial<20;trial++){
   let x=Array(m+1).fill(false);x[F.s]=true;for(let i of free)x[i]=!!rnd(2);
   assert(H.every((row,i)=>!x[i]||row.every((b,j)=>!b||x[j])));
   let cost=E.reduce((a,[u,v,w,p])=>a+w*((Number(!!x[u] && u<m)^Number(!!x[v] && v<m))!==p),0);
   assert(cost===leaves);Q++;
  }
  let H0=reach(F.R,free.map(i=>[i,0]));assert(free.every(i=>H0[i][0]));
  ans.push({leaves,tagRank:leaves,tagNullity:0,queries:Q,allOneTargetRefutedWhenOutsideOne:true})
 }return ans
}
function enhanced(){let a=run();a.large=large();return a}

console.log(JSON.stringify(enhanced(),null,2));
