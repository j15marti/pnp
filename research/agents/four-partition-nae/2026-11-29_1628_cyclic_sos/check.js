const run = function(){
let seed=91723; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
const assert=(a,m)=>{if(!a)throw Error(m)};
let results=[], failed=0, cutScans=0;
for(const [n,D] of [[8,3],[12,3],[16,4],[20,4]]){
let edges,star,cut,maxSide,attempts=0;
for(;attempts<100;attempts++){
let order=Array.from({length:n},(_,i)=>i);
for(let i=n-1;i;i--){let j=rnd(i+1);[order[i],order[j]]=[order[j],order[i]]}
edges=Array.from({length:n},(_,i)=>[i,(i+1)%n]);
let good=true;for(let i=0;i<n;i+=2){let a=order[i],b=order[i+1];if((a-b+n)%n===1||(b-a+n)%n===1){good=false;break}edges.push([a,b])}
if(!good){failed++;continue}
star=Array(n).fill(0);edges.forEach(([a,b],i)=>{star[a]|=1<<i;star[b]|=1<<i});
cut=new Map();maxSide=0;
let prev=0,bound=0,ok=true;
for(let t=0;t<(1<<(n-1));t++){let u=t^(t>>>1);if(t)bound^=star[31-Math.clz32(u^prev)];prev=u;cutScans++;if(pc(bound)>D)continue;let size=pc(u);if(size*2===n){ok=false;break}let small=size*2<n?u:((1<<n)-1)^u;maxSide=Math.max(maxSide,pc(small));if(4*maxSide>=n){ok=false;break}cut.set(bound,small)}
if(ok)break;failed++;
}
if(attempts===100){results.push({n,D,skipped:true});continue}
const e=edges.length, mons=[0];for(let i=0;i<e;i++)mons.push(1<<i);if(D>=4)for(let i=0;i<e;i++)for(let j=i+1;j<e;j++)mons.push((1<<i)|(1<<j));
const multipliers=D>=4?mons.slice(0,e+1):[0];
for(let odd=0;odd<=1;odd++){
const charge=odd?1:0;const mom=s=>{let u=cut.get(s);return u===undefined?0:(pc(u&charge)%2?-1:1)};
let classes=mons.map(()=>-1),signs=mons.map(()=>0),cls=0;
for(let i=0;i<mons.length;i++)if(classes[i]<0){for(let j=i;j<mons.length;j++){let v=mom(mons[i]^mons[j]);if(v){assert(classes[j]===-1,"overlap");classes[j]=cls;signs[j]=v}}cls++}
let gram=0;for(let i=0;i<mons.length;i++)for(let j=0;j<mons.length;j++){assert(mom(mons[i]^mons[j])===(classes[i]===classes[j]?signs[i]*signs[j]:0),"PSD block");gram++}
let F=[],loc=0;for(let v=0;v<n;v++){let ids=edges.map((ab,i)=>ab.includes(v)?i:-1).filter(i=>i>=0);for(let a=0;a<8;a++)if((pc(a)%2)!==((charge>>v)&1)){let C=ids.map((id,i)=>((a>>i)&1)?-(id+1):id+1);F.push(C);for(let t of multipliers){let s=0;for(let b=0;b<8;b++){let mask=0;for(let i=0;i<3;i++)if((b>>i)&1)mask|=1<<ids[i];s+=((pc(a&b)%2)?-1:1)*mom(t^mask)}assert(s===0,"clause moment");loc++}}}
let m=F.length,next=e+m+1;let T=[],proj=Array.from({length:e+m+1},(_,i)=>i<=e?i:0); // 0 false, sentinel e+1 true in projection
let Z=i=>e+i+1;function split(C,p){if(C.length<=3){T.push(C);return}let z=next++;proj[z]=p;T.push([C[0],C[1],z]);split([-z,...C.slice(2)],0)}
for(let i=0;i<m;i++){let C=F[i];split([Z(i),...C],-C[0]);for(let l of C)T.push([Z(i),-Z((i+1)%m),-l])}
split(Array.from({length:m},(_,i)=>-Z(i)),0);
const trueLit=e+1;let originals=new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))),seen=new Set();
for(let C of T){let p=C.map(l=>{let z=proj[Math.abs(l)];return z===0?(l>0?0:trueLit):(l>0?z:-z)});if(p.includes(trueLit)||p.some(l=>l!==0&&p.includes(-l)))continue;let key=[...new Set(p.filter(Boolean))].sort((a,b)=>a-b).join(",");assert(originals.has(key),"projection");seen.add(key)}assert(seen.size===m,"source coverage");assert(T.length===6*m-2&&next-1===e+3*m-3,"counts");
const dimacs=(a,v)=>8*(`p cnf ${v} ${a.length}\n`+a.map(c=>c.join(" ")+" 0\n").join("")).length;
 // Solve using a spanning tree, adjusting one charge on odd label.
 let treeParent=Array(n).fill(-1),parentEdge=Array(n).fill(-1),order=[0],x=Array(e).fill(0),q=Array.from({length:n},(_,i)=>(charge>>i)&1);if(odd)q[0]^=1;treeParent[0]=0;
 for(let k=0;k<order.length;k++){let v=order[k];edges.forEach(([a,b],i)=>{let u=a===v?b:b===v?a:-1;if(u>=0&&treeParent[u]<0){treeParent[u]=v;parentEdge[u]=i;order.push(u)}})}
 for(let k=n-1;k>0;k--){let v=order[k];x[parentEdge[v]]=q[v];q[treeParent[v]]^=q[v]}
 assert(q[0]===0,"forest");let falseCount=F.filter(C=>!C.some(l=>x[Math.abs(l)-1]===+(l>0))).length;assert(falseCount===odd,"source label");
 // Lift source assignment using zero selectors and canonical section, including odd near-witness.
 let targetX=Array(next).fill(0);x.forEach((v,i)=>targetX[i+1]=v);for(let i=e+m+1;i<next;i++){let l=proj[i];targetX[i]=l===0?0:+(targetX[Math.abs(l)]===(l>0?1:0))}
 let targetFalse=T.filter(C=>!C.some(l=>targetX[Math.abs(l)]===+(l>0))).length;assert(targetFalse===odd,"target label");
 results.push({n,e,D,odd,attempts:attempts+1,maxSide,cutRows:cut.size,monomials:mons.length,gramChecks:gram,clauseMomentChecks:loc,sourceClauses:m,targetClauses:T.length,sourceBits:dimacs(F,e),targetBits:dimacs(T,next-1),targetFalse,projectionChecks:T.length});
}
}
return {results,failedGraphAttempts:failed,cutScans}
};
console.log(JSON.stringify(run(),null,2));
