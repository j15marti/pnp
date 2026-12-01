/* Execute: node 2026-12-01_0446_ERT11_atom_audit.js paired_controls.json */
const audit = function audit(data) {
 const bit=i=>1n<<BigInt(i), pop=x=>{let k=0;while(x){x&=x-1n;k++}return k}, inds=x=>{let a=[],i=0;while(x){if(x&1n)a.push(i);x>>=1n;i++}return a};
 let seed=112611;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const out=[];
 for(const src of data){
  const {n,clauses}=src, full=bit(n)-1n, cols=Array(n).fill(0n),adj=Array(n).fill(0n);
  let rows=clauses.map((c,j)=>{if(c.length!==3||new Set(c).size!==3)throw Error("clause");let m=0n;for(const i of c){cols[i]|=bit(j);m|=bit(i)}for(const i of c)adj[i]|=m^bit(i);return m});
  if(cols.some(c=>pop(c)!==3))throw Error("degree");
  const syndrome=x=>{let v=0n;for(const i of inds(x))v^=cols[i];return v};
  let piv=[],k=0;for(let i=0;i<n;i++){let j=rows.findIndex((r,j)=>j>=k&&(r&bit(i)));if(j<0)continue;[rows[k],rows[j]]=[rows[j],rows[k]];for(let t=0;t<n;t++)if(t!==k&&(rows[t]&bit(i)))rows[t]^=rows[k];piv.push(i);k++}
  let free=Array.from({length:n},(_,i)=>i).filter(i=>!piv.includes(i)),basis=free.map(i=>{let x=bit(i);piv.forEach((p,j)=>{if(rows[j]&bit(i))x|=bit(p)});return x});
  let ker=[0n];for(const b of basis)ker=ker.concat(ker.map(x=>x^b));if(ker.some(x=>syndrome(x)!==0n))throw Error("kernel");
  let aff=ker.map(x=>x^full);if(aff.some(x=>syndrome(x)!==full))throw Error("coset");
  let min=Math.min(...aff.map(pop)),minWord=aff.find(x=>pop(x)===min);
  let covers=0,nodes=0;function exact(covered,chosen){nodes++;if(covered===full){covers++;if(clauses.some(c=>c.filter(i=>chosen&bit(i)).length!==1))throw Error("cover");return}let best=null;for(const j of inds(full^covered)){let a=clauses[j].filter(i=>!(cols[i]&covered));if(!a.length)return;if(best===null||a.length<best.length)best=a}for(const i of best)exact(covered|cols[i],chosen|bit(i))}
  exact(0n,0n);if((covers>0)!==(min===n/3))throw Error("decision");
  let bestPack=0n;for(let z=0;z<3000;z++){let remaining=full,cov=0n,p=0n;while(remaining){let a=inds(remaining),i=a[rand(a.length)];p|=bit(i);cov|=cols[i];for(let j of inds(remaining))if(cols[j]&cov)remaining&=~bit(j)}if(pop(p)>pop(bestPack))bestPack=p}
  let seen=new Set(),bySize={},first=null,strict=0,rank3=0,probes=0,wordProbes=0,atomHist={},minStrictSize=null;
  const all=ker.concat(aff);
  function examine(L){
   if(seen.has(L)||!L||pop(L)>Math.floor(n/2))return;seen.add(L);probes++;
   let map=new Map();
   for(const x of all){let w=x&L,s=syndrome(w),cost=pop(w);wordProbes++;if(!map.has(s)||cost<map.get(s).cost)map.set(s,{cost,w})}
   const r=Math.log2(map.size);if(!Number.isInteger(r))throw Error("rank");if(r!==3)return;rank3++;
   const ss=[...map.keys()].filter(x=>x!==0n);let atoms=0;
   for(const s of ss){let strictAtom=ss.filter(a=>a!==s).every(a=>map.get(s).cost<map.get(a).cost+map.get(a^s).cost);if(strictAtom)atoms++}
   atomHist[atoms]=(atomHist[atoms]||0)+1;
   const size=pop(L),b=bySize[size]??{rank3:0,strict:0};b.rank3++;bySize[size]=b;
   if(atoms===7){strict++;b.strict++;if(minStrictSize===null||size<minStrictSize){minStrictSize=size;first={L:inds(L),profile:[...map].map(([s,v])=>({s:String(s),cost:v.cost,w:String(v.w)}))}}}
   // independent direct min check using stored witness and compatible opposite shore on all rank-3 probes
   let reconstructed=Infinity;
   for(const x of aff){let right=x&(full^L),left=map.get(full^syndrome(right));if(!left)throw Error("missing");let w=right^left.w;if(syndrome(w)!==full||pop(w)!==pop(right)+left.cost)throw Error("lift");reconstructed=Math.min(reconstructed,pop(w))}
   if(reconstructed!==min)throw Error("optimum");
  }
  let level=new Set(Array.from({length:n},(_,i)=>bit(i)));
  for(let s=1;s<=6;s++){let next=new Set();for(const L of level){examine(L);if(s===6)continue;let nb=0n;for(const i of inds(L))nb|=adj[i];for(const j of inds(nb&~L))next.add(L|bit(j))}level=next}
  for(let t=0;t<1800;t++){let L=bit(rand(n)),size=7+rand(Math.floor(n/2)-6);while(pop(L)<size){let nb=0n;for(const i of inds(L))nb|=adj[i];let a=inds(nb&~L);if(!a.length)throw Error("disconnected");L|=bit(a[rand(a.length)])}examine(L)}
  out.push({n,N:JSON.stringify(clauses).length*8,sourceSha:src.sha,nullity:basis.length,min,minWord:String(minWord),covers,nodes,pack:inds(bestPack),D:n-3*pop(bestPack),probes,wordProbes,rank3,strict,minStrictSize,first,atomHist,bySize});
 }
 return out;
};
console.log(JSON.stringify(audit(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
