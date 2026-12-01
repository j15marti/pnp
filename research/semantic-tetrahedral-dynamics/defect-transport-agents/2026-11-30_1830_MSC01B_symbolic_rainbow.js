// MSC01B exact symbolic rainbow-only chart. Node.js, no dependencies.
function range(n){return Array.from({length:n},(_,i)=>i)}

function chart(C,P){
 const n=C.length,own=Array(n).fill(-1),owned=new Map(P.map(p=>[p,[]])),R=[];
 for(const p of P)for(const c of C[p]){if(own[c]!==-1)throw Error("not packing");own[c]=p}
 for(const v of range(n))if(!owned.has(v)){
   const q=C[v].map(c=>own[c]),p=q.find(o=>o>=0&&q.filter(x=>x===o).length>=2);
   if(p===undefined){R.push(v);continue}
   const m=C[p].filter(c=>!C[v].includes(c)),d=C[v].filter(c=>own[c]!==p);
   if(m.length!==1||d.length!==1)throw Error("duplicate");
   owned.get(p).push({v,m:m[0],d:d[0]})
 }
 const V=[],E=[],loc=Array(n).fill(-1),pairs=[],src=range(n).map(()=>[]);
 for(let i=0;i<R.length;i++)for(const c of C[R[i]])src[c].push(1n<<BigInt(i+1));
 function node(type,ports,out=null){const id=V.length;V.push({type,ports,out,in:[],edge:-1});for(const c of ports){if(loc[c]!==-1)throw Error("port overlap");loc[c]=id}}
 for(const p of P){
   const a=owned.get(p),cs=C[p];if(a.length>3||new Set(a.map(x=>x.m)).size!==a.length)throw Error("nonfunctional");
   if(!a.length)node("passive",cs);
   else if(a.length===1)node("single",cs,a[0]);
   else if(a.length===2){for(const x of a)node("copy",[x.m],x);node("zero",cs.filter(c=>!a.some(e=>e.m===c)));pairs.push(a.map(e=>e.v))}
   else node("zero",cs)
 }
 for(const c of range(n))if(own[c]<0)node("defect",[c]);
 for(let i=0;i<V.length;i++)if(V[i].out){const a=V[i].out,e=E.length,to=loc[a.d];V[i].edge=e;E.push({from:i,to,c:a.d,v:a.v});V[to].in.push(e)}
 const F=Array(E.length).fill(null),obs=new Map(),trees=[],cycles=[];
 function add(Q,clause){const s=new Set(clause);if(s.has(1n)||[...s].some(x=>s.has(x^1n)))return;s.delete(0n);Q.push([...s])}
 const neg=x=>x^1n;
 function local(i,Q){
   const v=V[i],inps=new Map(v.ports.map(c=>[c,src[c].slice()]));
   for(const e of v.in){if(F[e]===null)throw Error("unready");inps.get(E[e].c).push(F[e])}
   const A=new Map();
   for(const [c,ls] of inps){for(let a=0;a<ls.length;a++)for(let b=a+1;b<ls.length;b++)add(Q,[neg(ls[a]),neg(ls[b])]);A.set(c,ls.reduce((x,y)=>x^y,0n))}
   const a=[...A.values()];
   if(v.type==="defect"){add(Q,[a[0]]);return 0n}
   if(v.type==="zero"){for(const x of a)add(Q,[neg(x)]);return 0n}
   if(v.type==="passive"){for(let j=1;j<a.length;j++)add(Q,[neg(a[0]^a[j])]);return 0n}
   if(v.type==="copy")return a[0];
   if(v.type==="single"){
     const c=A.get(v.out.m),b=v.ports.filter(x=>x!==v.out.m).map(x=>A.get(x));
     add(Q,[neg(b[0]^b[1])]);add(Q,[neg(b[0]),c]);return c^b[0]
   }
   throw Error("node")
 }
 const indeg=V.map(v=>v.in.length),todo=range(V.length).filter(i=>indeg[i]===0),done=V.map(()=>false);
 for(let k=0;k<todo.length;k++){
   const i=todo[k],a=local(i,trees);done[i]=true;const e=V[i].edge;
   if(e>=0){F[e]=a;obs.set(E[e].v,{tree:a});if(--indeg[E[e].to]===0)todo.push(E[e].to)}
 }
 for(const start of range(V.length))if(!done[start]){
   const seq=[];let i=start;do{if(done[i]||V[i].edge<0)throw Error("not cycle");done[i]=true;seq.push(i);i=E[V[i].edge].to}while(i!==start);
   const es=seq.map(i=>V[i].edge),last=es[es.length-1],id=cycles.length,Q=[],forms=[];
   for(const b of [0n,1n]){
     const clauses=[];F[last]=b;
     for(const u of seq)F[V[u].edge]=local(u,clauses);
     add(clauses,[neg(F[last]^b)]);Q.push(clauses);forms.push(es.map(e=>F[e]))
   }
   cycles.push(Q);
   es.forEach((e,k)=>obs.set(E[e].v,{cycle:id,forms:forms.map(a=>a[k])}))
 }
 function off(v){const x=obs.get(v);if("tree"in x){const q=[];add(q,[neg(x.tree)]);return [q]}return x.forms.map((a,b)=>{const q=cycles[x.cycle][b].slice();add(q,[neg(a)]);return q})}
 // A factor is a disjunction of at most four CNFs, each of affine-clause width <=2.
 const factors=cycles.map(q=>q).concat(pairs.map(([u,v])=>off(u).concat(off(v))));
 function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
 function trueCNF(q,x){return q.every(cl=>cl.some(f=>parity(f&x)))}
 function accepts(Z){let x=1n;for(const v of Z){const i=R.indexOf(v);if(i<0)throw Error("not rainbow");x|=1n<<BigInt(i+1)}return trueCNF(trees,x)&&factors.every(F=>F.some(q=>trueCNF(q,x)))}
 function materialize(limit=200000){
   let result=trees.slice(),maxWidth=0;
   for(const choices of factors){
     let a=[[]];for(const b of choices){
       if(a.length*b.length>limit)return null;
       const c=[];for(const x of a)for(const y of b)add(c,x.concat(y));a=c;
       if(a.length===0)break;
     }
     result=result.concat(a);if(result.length>limit)return null
   }
   for(const c of result)maxWidth=Math.max(maxWidth,c.length);
   function accept(Z){let x=1n;for(const v of Z)x|=1n<<BigInt(R.indexOf(v)+1);return trueCNF(result,x)}
   return {clauses:result.length,maxWidth,accept}
 }
 return {R,accepts,materialize,nodes:V.length,cycles:cycles.length,pairs:pairs.length,treeClauses:trees.length,terms:factors.reduce((s,F)=>s+F.length,0)}
}

function rank(rows){
 const piv=new Map();for(let x of rows){while(x){const p=x.toString(2).length-1;if(piv.has(p))x^=piv.get(p);else{piv.set(p,x);break}}}return piv.size
}

function projected(C,R){
 const n=C.length,A=range(n).map(()=>0n);for(let v=0;v<n;v++)for(const c of C[v])A[c]|=1n<<BigInt(v);
 const k=rank(A),aug=rank(A.map(x=>x|(1n<<BigInt(n))));
 let mask=(1n<<BigInt(n))-1n;for(const v of R)mask^=1n<<BigInt(v);
 return {rank: R.length+rank(A.map(x=>x&mask))-k,consistent:k===aug}
}

function reference(C,R,Z){
 const n=C.length,f=new Set(),z=new Set(Z),r=new Set(R),allowed=range(n).filter(v=>!r.has(v));
 for(const v of Z)for(const c of C[v]){if(f.has(c))return {sat:false,work:0};f.add(c)}
 let work=0;
 function choices(U,c){return allowed.filter(v=>C[v].includes(c)&&C[v].every(d=>U.has(d)))}
 function go(U,Q){if(++work>500000)throw Error("reference cap");if(!U.size){const cs=Array(n).fill(0);for(const v of Q)for(const c of C[v])cs[c]++;if(!cs.every(x=>x===1)||Q.some(v=>r.has(v)&&!z.has(v)))throw Error("bad reference witness");return {sat:true}}
 let best=null,col=-1;for(const c of U){const a=choices(U,c);if(!best||a.length<best.length){best=a;col=c;if(!a.length)break}}
 const children=[];for(const v of best){const t=go(new Set([...U].filter(c=>!C[v].includes(c))),Q.concat(v));if(t.sat)return t;children.push({v,t})}return {sat:false,col,children}}
 function verify(U,t){if(t.sat||!U.has(t.col))return false;const a=choices(U,t.col);return a.length===t.children.length&&new Set(t.children.map(x=>x.v)).size===a.length&&a.every(v=>{const x=t.children.find(x=>x.v===v);return x&&verify(new Set([...U].filter(c=>!C[v].includes(c))),x.t)})}
 const U=new Set(range(n).filter(c=>!f.has(c))),t=go(U,Z);if(!t.sat&&!verify(U,t))throw Error("refutation replay");return {sat:t.sat,work}
}

function audit(peer){
 let seed=0x31a0a8f7;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function shuffle(a){a=a.slice();for(let i=0;i<a.length;i++){const j=i+rand(a.length-i);[a[i],a[j]]=[a[j],a[i]]}return a}
 function pack(C){const P=[],u=new Set();for(const p of shuffle(range(C.length)))if(C[p].every(c=>!u.has(c))){P.push(p);for(const c of C[p])u.add(c)}return P.sort((a,b)=>a-b)}
 function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 const fam=[...[6,12,18,24].map(n=>({id:"prism-"+n,C:prism(n),known:true})),...[2,3,4].map(r=>({id:"grid-"+r,C:grid(r),known:true})),...peer.map(x=>({id:"native-UNSAT-"+x.n,C:x.C,known:false}))],out={};
 for(const {id,C,known} of fam){
   const s={n:C.length,packings:0,branches:0,sat:0,unsat:0,materialized:0,materializedChecks:0,maxClauseWidth:0,maxClauseCount:0,maxR:0,maxProjected:0,maxProjectionDrop:0,parityInconsistent:0,refNodes:0},seen=new Set();
   for(let j=0;j<(C.length>30?4:10);j++){
     const P=pack(C),key=P.join(",");if(seen.has(key))continue;seen.add(key);
     const a=chart(C,P),R=a.R,g=projected(C,R),m=C.length<=30?a.materialize():null;
     s.packings++;s.maxR=Math.max(s.maxR,R.length);if(g.consistent){s.maxProjected=Math.max(s.maxProjected,g.rank);s.maxProjectionDrop=Math.max(s.maxProjectionDrop,R.length-g.rank)}else s.parityInconsistent++;
     if(m){s.materialized++;s.maxClauseWidth=Math.max(s.maxClauseWidth,m.maxWidth);s.maxClauseCount=Math.max(s.maxClauseCount,m.clauses);if(m.maxWidth>8)throw Error("width bound")}
     const sets=[];
     if(R.length<=7&&C.length<=30){for(let k=0;k<(1<<R.length);k++)sets.push(R.filter((v,i)=>(k>>i)&1))}
     else{sets.push([]);for(let t=0;t<8;t++)sets.push(shuffle(R).slice(0,rand(R.length+1)));if(known){const z=R.filter(v=>v%3===0);sets.push(z);if(z.length)sets.push(z.slice(1))}}
     const sk=new Set();for(let Z of sets){Z=Z.slice().sort((a,b)=>a-b);const zkey=Z.join(",");if(sk.has(zkey))continue;sk.add(zkey);
       const v=a.accepts(Z),q=reference(C,R,Z);s.branches++;s.refNodes+=q.work;if(v!==q.sat)throw Error("projected mismatch "+id+" "+key+" "+zkey);
       if(v)s.sat++;else s.unsat++;
       if(m){s.materializedChecks++;if(m.accept(Z)!==v)throw Error("expanded mismatch")}
     }
   }
   out[id]=s
 }
 return {seed:"0x31a0a8f7",out}
}
const peer=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];
console.log(JSON.stringify(audit(peer),null,2));
