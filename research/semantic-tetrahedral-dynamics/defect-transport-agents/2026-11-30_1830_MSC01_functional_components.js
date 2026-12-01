// MSC01 functional-component exact fixed-rainbow solver. Node.js, no dependencies.
function range(n){return Array.from({length:n},(_,i)=>i)}

function classify(C,P){
 const n=C.length,own=Array(n).fill(-1),ds=new Map(P.map(p=>[p,[]])),R=[];
 const counts=Array(n).fill(0),pair=new Map();
 for(const cs of C){if(cs.length!==3||new Set(cs).size!==3||cs.some(c=>c<0||c>=n))throw Error("not cubic triples");for(const c of cs)counts[c]++;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const k=[cs[i],cs[j]].sort((a,b)=>a-b).join(",");pair.set(k,(pair.get(k)||0)+1)}}
 if(counts.some(x=>x!==3)||[...pair.values()].some(x=>x>2))throw Error("not native functional class");
 for(const p of P)for(const c of C[p]){if(own[c]>=0)throw Error("not packing");own[c]=p}
 const ps=new Set(P);
 for(const v of range(n))if(!ps.has(v)){
   const os=C[v].map(c=>own[c]);const p=os.find(o=>o>=0&&os.filter(x=>x===o).length>=2);
   if(p===undefined){R.push(v);continue}
   const m=C[p].filter(c=>!C[v].includes(c)),d=C[v].filter(c=>own[c]!==p);
   if(m.length!==1||d.length!==1)throw Error("duplicate");
   ds.get(p).push({v,p,m:m[0],d:d[0]})
 }
 for(const a of ds.values())if(a.length>3||new Set(a.map(x=>x.m)).size!==a.length)throw Error("functional failed");
 return {own,ds,R};
}

function witness(C,P,K,Z,Q){
 if(!Q||new Set(Q).size!==Q.length||Q.some(v=>v<0||v>=C.length))return false;
 const counts=Array(C.length).fill(0);for(const v of Q)for(const c of C[v])counts[c]++;
 const z=new Set(Z),r=new Set(K.R);return counts.every(a=>a===1)&&Z.every(v=>Q.includes(v))&&Q.every(v=>!r.has(v)||z.has(v))
}

function functional(C,P,Z,K=classify(C,P)){
 const n=C.length,rs=new Set(K.R),f=Array(n).fill(0),V=[],E=[],loc=Array(n).fill(-1),pairs=[];
 let evals=0,cycles=0;
 const fail=why=>({sat:false,why,evals,cycles});
 if(new Set(Z).size!==Z.length||Z.some(v=>!rs.has(v)))throw Error("bad branch");
 for(const v of Z)for(const c of C[v])if(++f[c]>1)return fail("fixed-overlap");
 function node(type,ports,out=null,missing=null){
   const id=V.length;V.push({type,ports,out,missing,in:[],edge:-1});
   for(const c of ports){if(loc[c]>=0)throw Error("duplicate port");loc[c]=id}
   return id
 }
 for(const p of P){
   const a=K.ds.get(p),cs=C[p];
   if(a.length===0)node("passive",cs);
   if(a.length===1)node("single",cs,a[0],a[0].m);
   if(a.length===2){
     node("channel",[a[0].m],a[0],a[0].m);node("channel",[a[1].m],a[1],a[1].m);
     node("zero",cs.filter(c=>!a.some(e=>e.m===c)));pairs.push(a.map(e=>e.v))
   }
   if(a.length===3)node("zero",cs)
 }
 for(const c of range(n))if(K.own[c]<0)node("defect",[c]);
 for(let i=0;i<V.length;i++)if(V[i].out){
   const a=V[i].out,to=loc[a.d],id=E.length;
   if(to<0)throw Error("unmapped dest");E.push({from:i,to,c:a.d,v:a.v});V[i].edge=id;V[to].in.push(id)
 }
 const bits=Array(E.length).fill(-1);
 function local(i){
   evals++;const v=V[i],A=new Map(v.ports.map(c=>[c,f[c]]));
   for(const e of v.in){if(bits[e]<0)throw Error("unready");A.set(E[e].c,A.get(E[e].c)+bits[e])}
   const a=[...A.values()];if(a.some(x=>x<0||x>1))return -1;
   if(v.type==="defect")return a[0]===1?0:-1;
   if(v.type==="zero")return a.every(x=>x===0)?0:-1;
   if(v.type==="passive")return a.every(x=>x===a[0])?0:-1;
   if(v.type==="channel")return a[0];
   if(v.type==="single"){
     const c=A.get(v.missing),b=v.ports.filter(x=>x!==v.missing).map(x=>A.get(x));
     return b[0]===b[1]&&c>=b[0]?c-b[0]:-1
   }
   throw Error("unknown")
 }
 const deg=V.map(v=>v.in.length),q=range(V.length).filter(i=>!deg[i]),done=V.map(()=>false);
 for(let k=0;k<q.length;k++){
   const i=q[k],a=local(i);if(a<0)return fail("tree-local");
   done[i]=true;const e=V[i].edge;if(e>=0){bits[e]=a;if(--deg[E[e].to]===0)q.push(E[e].to)}
 }
 const opts=[],varCycle=new Map();
 for(const start of range(V.length))if(!done[start]){
   cycles++;let seq=[],i=start;
   do{if(done[i]||V[i].edge<0)throw Error("not cycle");done[i]=true;seq.push(i);i=E[V[i].edge].to}while(i!==start);
   const es=seq.map(v=>V[v].edge),last=es[es.length-1],valid=[];
   for(const b of [0,1]){
     bits[last]=b;let ok=true;
     for(const u of seq){const x=local(u);if(x<0){ok=false;break}bits[V[u].edge]=x}
     if(ok&&bits[last]===b)valid.push(es.map(e=>bits[e]))
   }
   if(!valid.length)return fail("cycle-local");
   if(valid.length===2){
     if(valid[0].some(x=>x!==0)||valid[1].some(x=>x!==1))throw Error("non-neutral optional cycle");
     let id=opts.length;opts.push(es.slice());for(const e of es)varCycle.set(E[e].v,id)
   }
   es.forEach((e,k)=>bits[e]=valid[0][k]);
 }
 const byV=new Map(E.map((e,i)=>[e.v,bits[i]])),blocked=new Set(),conflict=new Set();
 for(const [u,v] of pairs){
   const a=byV.get(u)||0,b=byV.get(v)||0,i=varCycle.get(u),j=varCycle.get(v);
   if(a&&b)return fail("forced-owner-conflict");
   if(i!==undefined&&b)blocked.add(i);
   if(j!==undefined&&a)blocked.add(j);
   if(i!==undefined&&j!==undefined){if(i===j)blocked.add(i);else conflict.add([i,j].sort((x,y)=>x-y).join(","))}
 }
 function lift(chosen=[]){
   const s=new Set(chosen),Q=Z.concat(E.filter((e,i)=>bits[i]||s.has(varCycle.get(e.v))).map(e=>e.v));
   const A=Array(n).fill(0);for(const v of Q)for(const c of C[v])A[c]++;
   for(const p of P)if(C[p].every(c=>A[c]===0))Q.push(p);
   if(!witness(C,P,K,Z,Q))throw Error("bad lift");return Q.sort((a,b)=>a-b)
 }
 const Q=lift();return {sat:true,Q,evals,cycles,optional:opts.length,blocked:[...blocked],conflict:[...conflict],lift}
}

function reference(C,P,Z,K,all=false){
 const n=C.length,allowed=range(n).filter(v=>!K.R.includes(v)||Z.includes(v)),used=new Set();let work=0;
 for(const v of Z)for(const c of C[v]){if(used.has(c))return {sat:false,work:0,solutions:[],overlap:true};used.add(c)}
 const root=range(n).filter(c=>!used.has(c)),A=allowed.filter(v=>!Z.includes(v)),S=[];
 function candidates(U,c){return A.filter(v=>C[v].includes(c)&&C[v].every(x=>U.has(x)))}
 function go(U,Q){
   if(++work>500000)throw Error("reference budget");
   if(!U.size){if(!witness(C,P,K,Z,Q))throw Error("reference lift");S.push(Q.slice().sort((a,b)=>a-b).join(","));return {sat:true}}
   let col=-1,cs=null;for(const c of U){const vs=candidates(U,c);if(cs===null||vs.length<cs.length){col=c;cs=vs;if(!cs.length)break}}
   const children=[];let sat=false;
   for(const v of cs){const t=go(new Set([...U].filter(c=>!C[v].includes(c))),Q.concat(v));if(t.sat){sat=true;if(!all)return {sat:true}}else children.push({v,t})}
   return sat?{sat:true}:{sat:false,col,children}
 }
 function verify(U,t){
   if(t.sat||!U.has(t.col))return false;
   const cs=candidates(U,t.col);if(cs.length!==t.children.length||new Set(t.children.map(e=>e.v)).size!==cs.length)return false;
   return cs.every(v=>{const a=t.children.find(e=>e.v===v);return a&&verify(new Set([...U].filter(c=>!C[v].includes(c))),a.t)})
 }
 const t=go(new Set(root),Z);
 if(!t.sat&&!verify(new Set(root),t))throw Error("bad UNSAT proof");
 return {sat:t.sat,solutions:S,work,proof:t.sat?null:t}
}

function audit(peer){
 let seed=0x826cfe19;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function shuffled(a){a=a.slice();for(let i=0;i<a.length;i++){const j=i+rand(a.length-i);[a[i],a[j]]=[a[j],a[i]]}return a}
 function packing(C){const P=[],used=new Set();for(const p of shuffled(range(C.length)))if(C[p].every(c=>!used.has(c))){P.push(p);C[p].forEach(c=>used.add(c))}return P.sort((a,b)=>a-b)}
 function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
 function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
 const families=[... [6,12,18,24].map(n=>({id:"prism-"+n,C:prism(n),known:range(n).filter(i=>i%3===0)})),...[2,3,4].map(r=>({id:"grid-"+r,C:grid(r),known:range(24*r*r).filter(i=>i%3===0)})),...peer.map(x=>({id:"native-UNSAT-"+x.n,C:x.C,known:null}))];
 // On grid, choose the phase that leaves the four exchanged variables false (2,8,14,20 are all 2 mod 3).
 const results={};let examples=[];
 for(const {id,C,known} of families){
   const n=C.length,out={n,branches:0,sat:0,unsat:0,fullSupport:0,fullSolutions:0,maxOptional:0,maxConflict:0,maxBlocked:0,maxEvals:0,referenceNodes:0,reasons:{},maxOrphans:0};
   const seen=new Set();const kP=n>30?6:12;
   for(let j=0;j<kP;j++){
     const P=packing(C),K=classify(C,P),R=K.R,sets=[];
     if(R.length<=7&&n<=30){for(let k=0;k<(1<<R.length);k++)sets.push(R.filter((v,i)=>(k>>i)&1))}
     else{
       sets.push([]);for(let k=0;k<10;k++){const t=shuffled(R).slice(0,rand(R.length+1));sets.push(t)}
       if(known){if(!witness(C,P,K,known.filter(v=>R.includes(v)),known))throw Error("invalid supplied test cover");const z=known.filter(v=>R.includes(v));sets.push(z);if(z.length){sets.push(z.slice(1));const rem=R.filter(v=>!z.includes(v));if(rem.length)sets.push(z.slice(1).concat(rem[0]))}}
     }
     for(const ZZ of sets){
       const Z=ZZ.slice().sort((a,b)=>a-b),key=P.join(",")+"|"+Z.join(",");if(seen.has(key))continue;seen.add(key);
       const a=functional(C,P,Z,K),all=n<=24,ref=reference(C,P,Z,K,all);
       out.branches++;out.referenceNodes+=ref.work;out.maxEvals=Math.max(out.maxEvals,a.evals);
       if(a.sat!==ref.sat)throw Error("decision mismatch "+id+" "+key+" "+JSON.stringify(a)+" "+JSON.stringify(ref));
       if(!a.sat){out.unsat++;out.reasons[a.why]=(out.reasons[a.why]||0)+1;continue}
       out.sat++;out.maxOptional=Math.max(out.maxOptional,a.optional);out.maxConflict=Math.max(out.maxConflict,a.conflict.length);out.maxBlocked=Math.max(out.maxBlocked,a.blocked.length);
       const orphans=P.filter(p=>!a.Q.includes(p)&&!K.ds.get(p).some(e=>a.Q.includes(e.v)));out.maxOrphans=Math.max(out.maxOrphans,orphans.length);
       if(orphans.length&&examples.filter(x=>x.id===id).length<1)examples.push({id,P,Z,Q:a.Q,orphans,optional:a.optional,conflict:a.conflict});
       if(all){
         if(a.optional>20)throw Error("support audit cap");
         const ss=[];
         for(let m=0;m<(1<<a.optional);m++){
           const chosen=range(a.optional).filter(i=>(m>>i)&1),cs=new Set(chosen);
           if(a.blocked.some(i=>cs.has(i))||a.conflict.some(k=>k.split(",").map(Number).every(i=>cs.has(i))))continue;
           ss.push(a.lift(chosen).join(","))
         }
         ss.sort();ref.solutions.sort();if(JSON.stringify(ss)!==JSON.stringify(ref.solutions))throw Error("full support mismatch "+id+" "+key);
         out.fullSupport++;out.fullSolutions+=ss.length
       }
     }
   }
   results[id]=out
 }
 return {seed:"0x826cfe19",results,examples}
}
const peer=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];
console.log(JSON.stringify(audit(peer),null,2));
