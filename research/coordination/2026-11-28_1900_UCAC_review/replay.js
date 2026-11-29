// node replay.js compile.js benchmarks.json instance-registry-v1.json
const fs=require('node:fs');
function sha256(s){
 const K=[],H=[]; for(let p=2;K.length<64;p++){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const bytes=Array.from(s,c=>c.charCodeAt(0));let n=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let i=7;i>=0;i--)bytes.push(Math.floor(n/256**i)%256);
 const ro=(x,k)=>(x>>>k)|(x<<(32-k));const w=new Uint32Array(64);for(let o=0;o<bytes.length;o+=64){for(let i=0;i<16;i++)w[i]=((bytes[o+4*i]<<24)|(bytes[o+4*i+1]<<16)|(bytes[o+4*i+2]<<8)|bytes[o+4*i+3])>>>0;for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))>>>0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t1=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))>>>0;[a,b,c,d,e,f,g,h]=[(t1+t2)>>>0,a,b,c,(d+t1)>>>0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}

function chart(G){
 const n=G.types.length*4,adj=Array.from({length:n},()=>[]),link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 for(const [a,b,s] of G.edges)link(a,b,s);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)link(4*v,4*v+j,0);
 const comp=new Int32Array(n).fill(-1),phase=new Uint8Array(n),reps=[];let visits=0;for(let p=0;p<n;p++)if(comp[p]<0){let id=reps.length;reps.push(p);comp[p]=id;let q=[p];for(let i=0;i<q.length;i++){let a=q[i];for(const [b,s] of adj[a]){visits++;let y=phase[a]^s;if(comp[b]<0){comp[b]=id;phase[b]=y;q.push(b)}else if(comp[b]!==id||phase[b]!==y)throw Error("parity conflict")}}}
 let rows=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let ids=Array.from({length:4},(_,j)=>comp[4*v+j]),vs=[...new Set(ids)].sort((a,b)=>a-b),words=[];for(let w=0;w<2**vs.length;w++){let s=0;for(let j=0;j<4;j++)s+=((w>>vs.indexOf(ids[j]))&1)^phase[4*v+j];if(s===2)words.push(w)}rows.push({v,vs,words});}
 return {comp,phase,reps,rows,visits};
}

function reduce(rows){
 let cur=rows.map(r=>({...r,ids:[r.v]})),log=[],cost=0;
 const key=r=>r.vs.join(",")+"|"+r.words.join(",");
 let change=true;while(change){change=false;const seen=new Map(),out=[];for(const r of cur){cost++;let k=key(r);if(seen.has(k)){const a=seen.get(k);log.push({type:"duplicate",kept:a.v,removed:r.v,scope:r.vs,words:r.words});a.ids.push(...r.ids);change=true}else{seen.set(k,r);out.push(r)}}cur=out;
 let deg=new Map();for(const r of cur)for(const v of r.vs)deg.set(v,(deg.get(v)||0)+1);
 for(const r of cur){const keep=r.vs.filter(v=>deg.get(v)>1);if(keep.length!==r.vs.length){let vals=new Set();for(let w of r.words){let u=0;for(let i=0;i<keep.length;i++)u|=((w>>r.vs.indexOf(keep[i]))&1)<<i;vals.add(u);cost++}const words=[...vals].sort((a,b)=>a-b);log.push({type:"private",owner:r.v,old:r.vs,oldWords:r.words,new:keep,newWords:words});r.vs=keep;r.words=words;change=true}}
 cur=cur.filter(r=>{if(r.words.length===2**r.vs.length){log.push({type:"full",owner:r.v,scope:r.vs,words:r.words});change=true;return false}return true});
 }return {rows:cur,log,cost};
}

function replayReduce(rows,log){
 let m=new Map(rows.map(r=>[r.v,{vs:r.vs,words:r.words}])),checks=0;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const s of log){if(s.type==="duplicate"){let a=m.get(s.kept),b=m.get(s.removed);if(!a||!b||!eq(a,b)||!eq(a.vs,s.scope)||!eq(a.words,s.words))throw Error("duplicate replay");m.delete(s.removed);checks++}
 else if(s.type==="full"){let a=m.get(s.owner);if(!a||!eq(a.vs,s.scope)||!eq(a.words,s.words)||a.words.length!==2**a.vs.length)throw Error("full replay");m.delete(s.owner);checks++}
 else{let a=m.get(s.owner);if(!a||!eq(a.vs,s.old)||!eq(a.words,s.oldWords)||!s.new.every(v=>a.vs.includes(v)))throw Error("private input");let dropped=a.vs.filter(v=>!s.new.includes(v));for(const [id,b] of m)if(id!==s.owner){checks++;if(dropped.some(v=>b.vs.includes(v)))throw Error("not private")}
 let expected=[];for(let u=0;u<2**s.new.length;u++){let found=false;for(let w of a.words){checks++;if(s.new.every((v,i)=>((u>>i)&1)===((w>>a.vs.indexOf(v))&1)))found=true}if(found)expected.push(u)}if(!eq(expected,s.newWords))throw Error("project replay");m.set(s.owner,{vs:s.new,words:expected})}}
 return {rows:[...m].map(([v,r])=>({v,...r})),checks};
}

function solve(rows,n,cap=3000000,tree=null,reverse=false){
 const list=reverse?[...rows].reverse():rows;let visits=0,nodes=0,forced=0,stopped=false;
 function close(a){let change=true;while(change){change=false;for(const r of list){let ors=0,ands=(1<<r.vs.length)-1,count=0;for(const w of r.words){if(++visits>cap){stopped=true;return null}let ok=true;for(let j=0;j<r.vs.length;j++){let x=a[r.vs[j]];if(x>=0&&x!==((w>>j)&1)){ok=false;break}}if(ok){count++;ors|=w;ands&=w}}if(!count)return r.v;for(let j=0;j<r.vs.length;j++)if(a[r.vs[j]]<0&&((ors>>j)&1)===((ands>>j)&1)){a[r.vs[j]]=(ors>>j)&1;forced++;change=true}}}return null}
 function rec(a,t){nodes++;let bad=close(a);if(stopped)return {unknown:true};if(bad!==null)return {bad};if(t&&t.bad!==undefined)throw Error("claimed conflict absent");let scores=new Int32Array(n);for(const r of list)for(let v of r.vs)if(a[v]<0)scores[v]++;let v=-1;if(t){v=t.split;if(!Number.isInteger(v)||a[v]>=0)throw Error("invalid split")}else for(let i=0;i<n;i++)if(scores[i]&&(v<0||scores[i]>scores[v]))v=i;if(v<0)return {sat:Array.from(a)};let kids=[];for(let b=0;b<2;b++){let c=a.slice();c[v]=b;let z=rec(c,t?t.kids[b]:null);if(z.unknown||z.sat)return z;kids.push(z)}return {split:v,kids}}
 // reverse-order closure may derive a planned split earlier: allow replay to skip redundant split by following its forced child
 function verify(a,t){nodes++;let bad=close(a);if(stopped)return false;if(bad!==null)return true;if(t.bad!==undefined)return false;let v=t.split;if(!Number.isInteger(v)||!t.kids)return false;if(a[v]>=0)return verify(a,t.kids[a[v]]);for(let b=0;b<2;b++){let c=a.slice();c[v]=b;if(!verify(c,t.kids[b]))return false}return true}
 let a=new Int8Array(n).fill(-1);let result=tree?{verified:verify(a,tree)}:rec(a,null);return {result,visits,nodes,forced};
}

function moments(rows,distribution){
 const M=new Map();let checks=0,positive=0,characters=0,conflicts=[];
 for(const r of rows){let ws=distribution.get(r.v);if(!ws||ws.length!==8||ws.some(w=>!r.words.includes(w)))throw Error("invalid local mass");positive+=new Set(ws).size;for(let mask=0;mask<2**r.vs.length;mask++){let k=r.vs.filter((v,i)=>(mask>>i)&1).join(","),num=0;for(const w of ws){let x=w&mask,p=0;while(x){p^=1;x&=x-1}num+=p?-1:1;checks++}characters++;if(M.has(k)&&M.get(k).num!==num)conflicts.push([k,M.get(k),{v:r.v,num}]);else M.set(k,{v:r.v,num})}}
 return {checks,positive,characters,distinct:M.size,conflicts:conflicts.slice(0,10),conflictCount:conflicts.length};
}

function oddLift(compiled,C,inst){
 const F=compiled.source_map.ternary_clauses,reps=compiled.source_map.representative_ports,owners=compiled.source_map.vertex_provenance;
 const parityScopes=new Map();for(const lits of F){let vars=lits.map(Math.abs);if(new Set(vars).size!==3)return {NC:false,reason:"non-distinct ternary scope"};let k=[...vars].sort((a,b)=>a-b).join(","),p=lits.reduce((a,l)=>a^Number(l<0),0);if(parityScopes.has(k)&&parityScopes.get(k)!==p)return {NC:false,reason:"opposite parity duplicate"};parityScopes.set(k,p)}
 if(F.length!==inst.nclauses||inst.dimacs.trimEnd().split("\n").slice(1).some(s=>s.split(/\s+/).length!==4))return {NC:false,reason:"non-3CNF source"};
 const distributions=new Map(C.rows.map(r=>[r.v,[]])),byClause=Array.from({length:F.length},()=>[]);for(const r of C.rows){let o=owners[r.v];if(o[0]!=="clause")throw Error("owner");byClause[o[2]].push(r)}
 let lifts=0,portChecks=0;for(let i=0;i<F.length;i++){let lits=F[i];for(let f=0;f<2;f++)for(let word of [1,2,4,7]){
 let a=((word>>0)&1)^f,b=((word>>1)&1)^f,c=((word>>2)&1)^f;let chosen=null;for(let z=0;z<2;z++){let w0=2-a-b-z,w1=2-(1-z)-c-f;if(w0>=0&&w0<=1&&w1>=0&&w1<=1){chosen=[z,w0,w1];break}}if(!chosen)throw Error("no lift");
 let vals=new Map([["f",f],["z"+i,chosen[0]],["w"+i+"_0",chosen[1]],["w"+i+"_1",chosen[2]]]);[a,b,c].forEach((u,j)=>vals.set("x"+Math.abs(lits[j]),u^Number(lits[j]<0)));
 let ca=new Map();for(const [id,val] of vals){let [p,s]=reps[id],v=C.comp[p],u=val^s^C.phase[p];if(ca.has(v)&&ca.get(v)!==u)throw Error("carrier conflict");ca.set(v,u)}
 for(const r of byClause[i]){let w=0;for(let j=0;j<r.vs.length;j++){if(!ca.has(r.vs[j]))throw Error("missing carrier");w|=ca.get(r.vs[j])<<j}if(!r.words.includes(w))throw Error("balance failure");for(let j=0;j<4;j++){let p=4*r.v+j;if(!ca.has(C.comp[p]))throw Error("missing port");portChecks++}distributions.get(r.v).push(w)}lifts++;
 }}
 return {NC:true,lifts,portChecks,...moments(C.rows,distributions),masses:[...distributions].map(([v,w])=>[v,w])};
}

function defect(inst){
 let rows=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));if(rows.some(r=>r.length!==3||new Set(r.map(Math.abs)).size!==3))return {eligible:false};
 let A=rows.map(r=>r.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n)),b=rows.map(r=>1^r.reduce((a,l)=>a^Number(l<0),0)),basis=new Map(),checks=0,contr=[],kernel=[];
 for(let i=0;i<A.length;i++){let a=A[i],y=b[i],tag=1n<<BigInt(i);while(a){let j=a.toString(2).length-1;if(!basis.has(j)){basis.set(j,[a,y,tag]);break}let [u,v,t]=basis.get(j);a^=u;y^=v;tag^=t;checks++}if(!a){kernel.push([tag,y]);if(y)contr.push(tag)}}
 let syndrome=0n,cols=Array(rows.length).fill(0n);kernel.forEach(([tag,y],i)=>{if(y)syndrome|=1n<<BigInt(i);for(let j=0;j<rows.length;j++)if((tag>>BigInt(j))&1n)cols[j]|=1n<<BigInt(i)});
 let one=cols.map((v,i)=>v===syndrome?i+1:0).filter(Boolean),two=[];for(let i=0;i<cols.length;i++)for(let j=i+1;j<cols.length;j++)if((cols[i]^cols[j])===syndrome)two.push([i+1,j+1]);
 const ids=tag=>Array.from({length:rows.length},(_,i)=>i+1).filter(i=>((tag>>BigInt(i-1))&1n)!==0n);
 return {eligible:true,rank:basis.size,checks,kernelRows:kernel.length,allOddPossible:syndrome===0n,contradictionCount:contr.length,smallestDependency:contr.map(ids).sort((a,b)=>a.length-b.length)[0]??null,oneDefectCandidates:one,twoDefectCandidates:two.length,twoExamples:two.slice(0,8),lowerBoundEven:syndrome===0n?0:one.length?1:two.length?2:3,parityCheck:kernel.map(([tag,y])=>({clauses:ids(tag),rhs:y}))};
}

function run(compile,corpus,registry){
 if(sha256("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA test");
 let results=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let inst=corpus.instances.find(x=>x.id===id),reg=registry.instances.find(x=>x.alias==="EB-"+id),G=compile(inst),native=JSON.stringify(G.network)+"\n",h=sha256(native),ch=sha256(inst.dimacs);if(h!==reg.sha256||native.length*8!==reg.N_bits||ch!==reg.source_cnf.sha256||inst.dimacs.length*8!==reg.source_cnf.N_bits)throw Error("authentication");
 // No source map or reference labels consumed by this native discovery and replay.
 let C=chart(G.network),R=reduce(C.rows),V=replayReduce(C.rows,R.log);
 let S=solve(R.rows,C.reps.length),T=S.result.unknown||S.result.sat?null:solve(V.rows,C.reps.length,5000000,S.result,true);
 let cnf=inst.dimacs.trimEnd().split("\n").slice(1).map((s,v)=>{let ls=s.split(/\s+/).map(Number).slice(0,-1),vs=[...new Set(ls.map(l=>Math.abs(l)-1))].sort((a,b)=>a-b),words=[];for(let w=0;w<2**vs.length;w++)if(ls.some(l=>((w>>vs.indexOf(Math.abs(l)-1))&1)===(l>0?1:0)))words.push(w);return {v:v+1,vs,words}});
 let CS=solve(cnf,inst.nvars),CT=CS.result.unknown||CS.result.sat?null:solve(cnf,inst.nvars,5000000,CS.result,true);
 let L=oddLift(G,C,inst);let projected=null;if(L.NC){let m=new Map(L.masses),orig=new Map(C.rows.map(r=>[r.v,r]));for(const r of R.rows){let old=orig.get(r.v),ws=m.get(r.v);m.set(r.v,ws.map(w=>r.vs.reduce((u,v,i)=>u|(((w>>old.vs.indexOf(v))&1)<<i),0)))}projected=moments(R.rows,m)}
 results.push({id,hash:h,N:reg.N_bits,cnfHash:ch,cnfN:inst.dimacs.length*8,sourceMapHash:sha256(JSON.stringify(G.source_map)+"\n"),carriers:C.reps.length,rawRows:C.rows.length,bfsVisits:C.visits,reducedRows:R.rows.length,reductionCost:R.cost,reductionReplayChecks:V.checks,reductionLog:R.log,native:S,nativeReplay:T,cnf:CS,cnfReplay:CT,lift:L,projected,defect:defect(inst)});
 }return results;
}
const c=fs.readFileSync(process.argv[2],'utf8'); const compile=new Function(c.slice(c.indexOf('function compile('),c.indexOf('function auditLocal('))+';return compile;')();
console.log(JSON.stringify(run(compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),null,2));
