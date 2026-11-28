// Independent checker for T3 H projection RUP evidence. Node.js, no external libraries.
// Usage: node audit.js compile.js benchmarks.json results.json
const fs=require("node:fs"),crypto=require("node:crypto");
const src=fs.readFileSync(process.argv[2],"utf8");
const compile=new Function(src.slice(src.indexOf("function compile("),src.indexOf("function auditLocal("))+";return compile;")();
const corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),E=JSON.parse(fs.readFileSync(process.argv[4],"utf8"));
function audit(G,E){
 const n=4*G.types.length,p=Array.from({length:n},(_,i)=>i),sg=new Uint8Array(n);
 let joins=0,hops=0;function find(x){let t=0;while(p[x]!==x){t^=sg[x];x=p[x];hops++}return [x,t]}
 function join(x,y,s){joins++;let [a,u]=find(x),[b,v]=find(y);if(a===b){if((u^v)!==s)throw Error("signed conflict");return}if(a>b)[a,b]=[b,a];p[b]=a;sg[b]=u^v^s}
 for(let [a,b,s] of G.edges)join(a,b,s);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let k=1;k<4;k++)join(4*v,4*v+k,0);
 let port=Array.from({length:n},(_,i)=>find(i)),f=[],keys=new Set(),degree=new Map(),physical=0;
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){
  const incid=port.slice(v*4,v*4+4),s=[...new Set(incid.map(a=>a[0]))].sort((a,b)=>a-b),a=[];
  for(let z=0;z<2**s.length;z++){physical++;let total=0;for(const [x,t] of incid)total+=((z>>s.indexOf(x))&1)^t;if(total===2)a.push(z)}
  let k=JSON.stringify([s,a]);if(keys.has(k))continue;keys.add(k);f.push({s,a});for(let [x,t] of incid)degree.set(x,(degree.get(x)||0)+1)
 }
 const H=[...degree].filter(x=>x[1]>2).map(x=>x[0]).sort((a,b)=>a-b);if(JSON.stringify(H)!==JSON.stringify(E.H))throw Error("H mismatch");
 let low=[...degree.keys()].filter(x=>!H.includes(x)).sort((a,b)=>a-b),trace=[],checks=0,peak=0;
 while(low.length){
  let best=null;
  for(let x of low){let b=f.filter(t=>t.s.includes(x)),s=[...new Set(b.flatMap(t=>t.s))].sort((a,b)=>a-b);if(!best||s.length<best.s.length||(s.length===best.s.length&&x<best.x))best={x,b,s}}
  let {x,b,s}=best;low=low.filter(y=>y!==x);if(!b.length)continue;if(s.length>10)throw Error("scope cap");peak=Math.max(peak,s.length);let t=s.filter(y=>y!==x),a=[];
  // Independent projection: for each boundary word test both extensions, rather than collect projections of satisfying full words.
  for(let w=0;w<2**t.length;w++){let hit=false;for(let bit=0;bit<2;bit++){checks++;let ok=true;for(let z of b){let u=0;for(let j=0;j<z.s.length;j++){let y=z.s[j];u|=(y===x?bit:((w>>t.indexOf(y))&1))<<j}if(!z.a.includes(u)){ok=false;break}}if(ok)hit=true}if(hit)a.push(w)}
  f=f.filter(z=>!b.includes(z));if(a.length!==2**t.length)f.push({s:t,a});trace.push({x,b,s:t,a})
 }
 let id=new Map(H.map((x,i)=>[x,i+1])),F=[];for(let z of f)for(let w=0;w<2**z.s.length;w++)if(!z.a.includes(w))F.push(z.s.map((x,i)=>(w>>i&1)?-id.get(x):id.get(x)));
 if(E.gauge!==null){if(!H.includes(E.gauge))throw Error("gauge");F.push([-id.get(E.gauge)])}
 F=[...new Map(F.map(c=>[c.join(","),c])).values()];if(JSON.stringify(F)!==JSON.stringify(E.F))throw Error("projection mismatch");
 // Every native constraint is invariant under global complement, so satisfiability is equivalent to fixing this original port to zero.
 function replay(arm){let db=F.map(c=>c.slice()),visits=0;function unit(ass){let A=new Map();for(let l of ass){let x=Math.abs(l),v=l>0;if(A.has(x)&&A.get(x)!==v)return true;A.set(x,v)}for(;;){let Q=[];for(let c of db){let U=[],sat=false;for(let l of c){visits++;let x=Math.abs(l);if(!A.has(x))U.push(l);else if(A.get(x)===(l>0)){sat=true;break}}if(sat)continue;if(!U.length)return true;if(U.length===1)Q.push(U[0])}let ch=false;for(let l of Q){let x=Math.abs(l),v=l>0;if(A.has(x)&&A.get(x)!==v)return true;if(!A.has(x)){A.set(x,v);ch=true}}if(!ch)return false}}
 for(let c of arm.learn){if(!unit(c.map(x=>-x)))throw Error("invalid RUP");db.push(c)}
 let terminal=unit([]),scc=false;if(!terminal){let adj=new Map();function arc(a,b){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)}for(let c of db)if(c.length===1)arc(-c[0],c[0]);else if(c.length===2){arc(-c[0],c[1]);arc(-c[1],c[0])}function path(a,b){let seen=new Set([a]),q=[a];for(let k=0;k<q.length;k++){if(q[k]===b)return true;for(let y of adj.get(q[k])||[])if(!seen.has(y)){seen.add(y);q.push(y)}}return false}for(let i=1;i<=H.length;i++)if(path(i,-i)&&path(-i,i)){scc=true;break}}
 if(arm.verdict==="UNSAT"&&!terminal&&!scc)throw Error("terminal missing");return {visits,unit:terminal,scc}}
 const arms=E.arms.map(replay);
 // Recover explicit original SAT port bits from a high word, reverse exact projections.
 let witness=null;if(E.satWitness){let A=new Map(H.map((x,i)=>[x,(E.satWitness.highWord>>i)&1]));for(let z of trace.slice().reverse()){let hit=false;for(let bit of [0,1]){A.set(z.x,bit);if(z.b.every(q=>q.a.includes(q.s.reduce((u,x,i)=>u+((A.get(x)??0)<<i),0)))){hit=true;break}}if(!hit)throw Error("no lift")}witness=port.map(([x,s])=>(A.get(x)??0)^s);if(!G.edges.every(([a,b,s])=>(witness[a]^witness[b])===s))throw Error("edges");for(let v=0;v<G.types.length;v++){let a=witness.slice(4*v,4*v+4);if(G.types[v]==="E"?!a.every(x=>x===a[0]):a.reduce((u,x)=>u+x,0)!==2)throw Error("vertex")}}
 // Local affine hull of exact H dictionaries, plus gauge, vs binary implication rank. 
 let piv=new Map(),inconsistent=false,affineTests=0;function add(mask,rhs){while(mask){let k=mask.toString(2).length;if(piv.has(k)){let z=piv.get(k);mask^=z[0];rhs^=z[1]}else{piv.set(k,[mask,rhs]);return}}if(rhs)inconsistent=true}
 function parity(x){let s=0;while(x){s^=x&1;x>>>=1}return s}
 for(let z of f){if(!z.a.length){inconsistent=true;continue}for(let m=1;m<2**z.s.length;m++){affineTests++;let r=parity(m&z.a[0]);if(z.a.every(w=>parity(m&w)===r)){let mask=0n;for(let i=0;i<z.s.length;i++)if((m>>i)&1)mask|=1n<<BigInt(id.get(z.s[i])-1);add(mask,r)}}}
 if(E.gauge!==null)add(1n<<BigInt(id.get(E.gauge)-1),0);
 return {joins,hops,physical,projectionChecks:checks,peak,traceCount:trace.length,affineRank:piv.size,affineInconsistent:inconsistent,affineTests,arms,witness}
}
for(let e of E.results){const x=e.name==="SAT-CONTROL"?{nvars:3,dimacs:"p cnf 3 1\\n1 2 3 0\\n".replace(/\\n/g,"\n")}:corpus.instances.find(x=>x.id===e.name);const C=compile(x),b=JSON.stringify(C.network)+"\n";if(crypto.createHash("sha256").update(b).digest("hex")!==e.hash||b.length*8!==e.N||crypto.createHash("sha256").update(x.dimacs).digest("hex")!==e.cnfHash||crypto.createHash("sha256").update(JSON.stringify(C.source_map)+"\n").digest("hex")!==e.mapHash)throw Error("source mismatch");console.log(JSON.stringify({name:e.name,...audit(C.network,e)}))}
