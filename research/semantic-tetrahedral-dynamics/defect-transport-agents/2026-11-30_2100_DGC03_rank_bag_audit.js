/* DGC03 replay: node audit.js DGC02_audit_results.json */
function audit(fixtures) {
 const bit=i=>1n<<BigInt(i), bits=x=>{const a=[];while(x){const t=x&-x;a.push(t.toString(2).length-1);x^=t}return a}, mask=a=>a.reduce((x,i)=>x|bit(i),0n), rng=n=>Array.from({length:n},(_,i)=>i);
 const reduce=(x,B)=>{while(x){const t=x&-x;if(!B.has(t))break;x^=B.get(t)}return x};
 const basis=rows=>{const B=new Map();for(const v of rows){let x=reduce(v,B);if(x)B.set(x&-x,x)}return B};
 const subset=(A,B)=>[...A.values()].every(x=>reduce(x,B)===0n);
 const eq=(a,b)=>{if(!a)throw Error(b)};
 function affine(C){let n=C.length,B=basis(C.map(mask)), piv=new Map([...B].map(([k,v])=>[bits(k)[0],v])),L=Array(n).fill(0n),h=0;
  for(let i=n-1;i>=0;i--){if(!piv.has(i))L[i]=bit(h++);else for(const j of bits(piv.get(i)^bit(i)))L[i]^=L[j]}
  eq(C.every(c=>c.reduce((s,i)=>s^L[i],0n)===0n),"kernel");return {L,h};}
 function faces(r){let {rotation:R,types:T}=r, n=r.n,L=R.length,X=rng(L).filter(i=>T[i]===0),C=rng(L).filter(i=>T[i]===1),ix=new Map(X.map((x,i)=>[x,i])),ci=new Map(C.map((x,i)=>[x,i])),S=r.clauses.map(c=>c.slice()),E=[],seen=new Set();
  for(let a=0;a<L;a++)for(const b of R[a]){if(seen.has(a*L+b))continue;let u=a,v=b,face=[];do{eq(!seen.has(u*L+v),"rotation");seen.add(u*L+v);face.push(u);let w=R[v][(R[v].indexOf(u)+1)%3];u=v;v=w}while(u!==a||v!==b);
   let k=S.length;S.push(face.filter(i=>T[i]===0).map(i=>ix.get(i)));for(const i of face.filter(i=>T[i]===1))E.push([ci.get(i),k]);}
  eq(S.length===2*n+2&&E.length===3*n,"Euler");return {S,E,F:r.clauses.map((c,i)=>[i,c])};}
 function incidence(C){let n=C.length,S=rng(n).map(i=>[i]).concat(C.map(c=>c.slice())),E=C.flatMap((c,i)=>c.map(j=>[j,n+i]));return {S,E,F:C.map((c,i)=>[n+i,c])}}
 function solve(C,chart,merge,cap=22){let {L,h}=affine(C),{S,E,F}=chart, V=S.map((s,i)=>({m:mask(s),B:basis(s.map(j=>L[j])),adj:new Set(),clauses:[],members:[i]})), live=new Set(rng(V.length));for(const [i,j] of E){V[i].adj.add(j);V[j].adj.add(i)}for(const [i,c] of F)V[i].clauses.push(c);let merges=0;
  if(merge){let again=true;while(again){again=false;outer:for(const i of live)for(const j of V[i].adj){if(i===j||!live.has(j))continue;let a=i,b=j;if(V[a].B.size>V[b].B.size)[a,b]=[b,a];if(!subset(V[a].B,V[b].B))continue;let A=V[a],B=V[b];B.m|=A.m;B.clauses.push(...A.clauses);B.members.push(...A.members);for(const k of A.adj){V[k].adj.delete(a);if(k!==b){V[k].adj.add(b);B.adj.add(k)}}B.adj.delete(a);B.adj.delete(b);live.delete(a);merges++;again=true;break outer;}}}
  let count=live.size, maxHubRank=Math.max(...[...live].map(i=>V[i].B.size)), rows=[];let maxWidth=0,maxRank=0, maxBits=0, estimate=0n;
  while(live.size){let v=[...live].reduce((a,b)=>V[a].adj.size<=V[b].adj.size?a:b);let A=V[v],sep=[...A.adj],sm=sep.reduce((s,j)=>s|V[j].m,0n),bm=sm|A.m,r=basis(bits(bm).map(j=>L[j])).size;maxWidth=Math.max(maxWidth,sep.length+1);maxRank=Math.max(maxRank,r);maxBits=Math.max(maxBits,bits(bm).length);estimate+=bit(r);rows.push({v,sep,sm,bm,r,clauses:A.clauses,children:[]});for(const j of sep){V[j].adj.delete(v);for(const k of sep)if(j!==k)V[j].adj.add(k)}live.delete(v);}
  let pos=new Map(rows.map((a,i)=>[a.v,i])),roots=[];for(let i=0;i<rows.length;i++){const a=rows[i];if(!a.sep.length)roots.push(i);else rows[Math.min(...a.sep.map(j=>pos.get(j)))].children.push(i)}
  const metrics={h,initial:S.length,quotient:count,merges,maxHubRank,maxWidth,maxRank,maxBits,estimatedBagTrials:estimate.toString()};
  if(maxRank>cap||estimate>2000000n)return {...metrics,status:"DECLINE"};
  let trials=0,entries=0;
  for(let i=0;i<rows.length;i++){let a=rows[i],ids=bits(a.bm),cols=Array(h).fill(0n);for(const j of ids)for(const t of bits(L[j]))cols[t]|=bit(j);let D=[...basis(cols).values()];eq(D.length===a.r,"projection rank");let T=new Map();for(let k=0;k<2**D.length;k++){let w=a.bm;for(let j=0;j<D.length;j++)if((k>>j)&1)w^=D[j];trials++;if(!a.clauses.every(c=>c.reduce((s,j)=>s+Number(!!(w&bit(j))),0)===1))continue;let val=1n;for(const c of a.children){let child=rows[c];eq((child.sm&a.bm)===child.sm,"running intersection");let rec=child.T.get(w&child.sm);if(!rec){val=0n;break}val*=rec.count}if(!val)continue;let key=w&a.sm,old=T.get(key);if(old)old.count+=val;else T.set(key,{count:val,w})}a.T=T;entries+=T.size;}
  let total=1n,w=0n;for(const i of roots)total*=rows[i].T.get(0n)?.count||0n;
  if(total){let assigned=0n;function lift(i,k){let a=rows[i],t=a.T.get(k);eq(t,"backpointer");eq(((w^t.w)&assigned&a.bm)===0n,"inconsistent lift");w|=t.w;assigned|=a.bm;for(const c of a.children)lift(c,t.w&rows[c].sm)}for(const i of roots)lift(i,0n);eq(assigned===bit(C.length)-1n&&C.every(c=>c.reduce((s,j)=>s+Number(!!(w&bit(j))),0)===1),"witness");}
  return {...metrics,status:total?"SAT":"UNSAT",count:total.toString(),trials,entries,w:total?w.toString(16):null};
 }
 function ref(C){let n=C.length,by=rng(n).map(()=>[]);C.forEach((c,i)=>c.forEach(j=>by[j].push(i)));let m=by.map(mask),all=bit(n)-1n,nodes=0;function go(rem){nodes++;if(!rem)return 1n;let best=null;for(const i of bits(rem)){let a=C[i].filter(j=>(m[j]&rem)===m[j]);if(best===null||a.length<best.length)best=a}let s=0n;for(const j of best)s+=go(rem^m[j]);return s}let count=go(all);return {count:count.toString(),nodes}}
 function grid(r){const V=rng(24*r*r).map(i=>[(i%24+23)%24,i%24,(i%24+1)%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;V[x]=V[x].map(c=>c===u?v:c);V[y]=V[y].map(c=>c===v?u:c)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}let C=rng(V.length).map(()=>[]);V.forEach((cs,i)=>cs.forEach(c=>C[c].push(i)));eq(C.every(c=>c.length===3),"cubic");return C}
 const small=[];let stats={cases:0,sat:0,unsat:0,decline:0,referenceNodes:0,merges:0,bagTrials:0,unmergedBagTrials:0,peakRank:0,peakPhysicalBits:0};
 for(const r of fixtures){let C=r.clauses,A=faces(r),R=ref(C),B=solve(C,A,false),Q=solve(C,A,true);eq(R.count===String(r.covers.length),"pinned reference");eq(B.count===R.count&&Q.count===R.count,"differential");stats.cases++;stats[Q.status.toLowerCase()]++;stats.referenceNodes+=R.nodes;stats.merges+=Q.merges;stats.bagTrials+=Q.trials;stats.unmergedBagTrials+=B.trials;stats.peakRank=Math.max(stats.peakRank,Q.maxRank);stats.peakPhysicalBits=Math.max(stats.peakPhysicalBits,Q.maxBits);small.push({id:r.id,n:r.n,N:r.N,E:r.E,ref:R,unmerged:B,quotient:Q});}
 const large=[];for(const k of [2,3,4,5,6]){let C=grid(k),A=incidence(C),Q=solve(C,A,true);let R=k<=3?ref(C):null;if(R)eq(R.count===Q.count,"grid reference");large.push({id:"MSC03-grid-"+k,n:C.length,N:8*JSON.stringify(C).length,ref:R,quotient:Q})}
 return {stats,small,large};
}
const fs=require('node:fs');console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).records),null,2));
