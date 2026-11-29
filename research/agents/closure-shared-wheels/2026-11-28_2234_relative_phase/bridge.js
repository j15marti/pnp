// Run with pinned compile.js benchmarks.json registry.json projective.js
function bridge(n,rows,cap=12000000){
 const bit=i=>1n<<BigInt(i), rhs=bit(n),mask=rhs-1n;let B=new Map(),ops=0,trace=[],epochs=[];
 const tick=()=>{if(++ops>cap)throw "CAP"};
 function red(x){for(let [j,r] of B){tick();if(x&bit(j))x^=r;}return x;}
 function add(x){x=red(x);if(!(x&mask))return x? -1:0;B.set((x&mask).toString(2).length-1,x);B=new Map([...B].sort((a,b)=>b[0]-a[0]));return 1;}
 function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
 let factors=[],seen=new Set();
 for(let i=0;i<rows.length;i++){let v=[...new Set(rows[i].map(a=>a[0]))].sort((a,b)=>a-b),ws=[];for(let w=0;w<2**v.length;w+=2)if(rows[i].reduce((s,[x,t])=>s+(((w>>v.indexOf(x))&1)^t),0)===2)ws.push(w);if(!ws.length)return {result:"UNSAT",reason:"empty local",owner:i};let key=v.join(",")+":"+ws.join(",");if(!seen.has(key)){seen.add(key);factors.push({owner:i,v,ws});}}
 function eq(f,m){let a=0n;for(let j=0;j<f.v.length;j++)if(m>>j&1)a^=bit(f.v[j]);return a;}
 function run(){for(let ep=0;ep<=n;ep++){
 let initial=B.size;
 for(let f of factors)for(let m=1;m<2**f.v.length;m++)if(!parity(m)&&f.ws.every(w=>parity(m&w)===parity(m&f.ws[0]))){let a=add(eq(f,m)^(parity(m&f.ws[0])?rhs:0n));if(a<0)return "UNSAT";if(a>0)trace.push({type:"owner",owner:f.owner,m,w:f.ws[0]});}
 let before=B.size, chars=[],ids=new Map(),clauses=[],cset=new Set(),finfo=[];
 function get(a){let k=a.toString(16);if(!ids.has(k)){ids.set(k,chars.length);chars.push(a);}return ids.get(k);}
 function clause(a,b,owner){let k=a<b?a+","+b:b+","+a;if(!cset.has(k)){cset.add(k);clauses.push([a,b,owner]);}}
 for(let f of factors){let dirs=new Map();
 for(let m=1;m<2**f.v.length;m++)if(!parity(m)){let a=red(eq(f,m)),k=a&mask,off=a&rhs?1:0;if(!dirs.has(k))dirs.set(k,[]);dirs.get(k).push([m,off]);}
 let ks=[...dirs.keys()].filter(x=>x!==0n),ix=ks.map(get),words=[];
 for(let w of f.ws){let vals=[],ok=true;for(let [k,ls] of dirs){let a=ls.map(([m,t])=>parity(m&w)^t);if(a.some(v=>v!==a[0])||(!k&&a[0])){ok=false;break;}if(k)vals.push(a[0]);}if(ok)words.push(vals);}
 if(!words.length){trace.push({type:"local-empty",owner:f.owner});return "UNSAT";}
 // For each pair and singleton use exact projected forbidden values. Each local relative scope has dimension <=2 after B parity.
 for(let i=0;i<ix.length;i++){for(let a=0;a<2;a++)if(!words.some(w=>w[i]===a))clause(2*ix[i]+(a^1),2*ix[i]+(a^1),f.owner);
 for(let j=i+1;j<ix.length;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(!words.some(w=>w[i]===a&&w[j]===b))clause(2*ix[i]+(a^1),2*ix[j]+(b^1),f.owner);}
 finfo.push({owner:f.owner,chars:ix,words});}
 let v=2*chars.length,G=Array.from({length:v},()=>[]),T=Array.from({length:v},()=>[]);
 for(let [a,b] of clauses){G[a^1].push(b);T[b].push(a^1);G[b^1].push(a);T[a].push(b^1);}
 let order=[],vis=new Uint8Array(v),comp=new Int32Array(v).fill(-1);
 function dfs(x){vis[x]=1;for(let y of G[x]){tick();if(!vis[y])dfs(y);}order.push(x);}
 for(let i=0;i<v;i++)if(!vis[i])dfs(i);
 function rev(x,k){comp[x]=k;for(let y of T[x]){tick();if(comp[y]<0)rev(y,k);}}
 let cc=0;for(let i=order.length-1;i>=0;i--)if(comp[order[i]]<0)rev(order[i],cc++);
 let stats={ep,rankBefore:before,characters:chars.length,clauses:clauses.length,scc:cc,forced:0,equalities:0,after:before};epochs.push(stats);
 for(let i=0;i<chars.length;i++)if(comp[2*i]===comp[2*i+1]){trace.push({type:"SCC-conflict",i,clauses,chars:chars.map(x=>x.toString(16))});return "UNSAT";}
 let reps=new Map();
 for(let i=0;i<v;i++){let k=comp[i];if(reps.has(k)){let j=reps.get(k),e=chars[i>>1]^chars[j>>1]^(((i^j)&1)?rhs:0n),a=add(e);if(a<0){trace.push({type:"SCC-affine-conflict",i,j});return "UNSAT";}if(a){stats.equalities++;trace.push({type:"SCC",i,j,eq:e.toString(16)});}}else reps.set(k,i);}
 // Unit implication path from one literal to its complement.
 let marks=new Int32Array(v),stamp=0;
 for(let i=0;i<v;i++){stamp++;let q=[i];marks[i]=stamp;let hit=false;while(q.length&&!hit){let x=q.pop();for(let y of G[x]){tick();if(y===(i^1)){hit=true;break;}if(marks[y]!==stamp){marks[y]=stamp;q.push(y);}}}
 if(hit){let e=chars[i>>1]^(((i&1)^1)?rhs:0n),a=add(e);if(a<0){trace.push({type:"unit-conflict",i});return "UNSAT";}if(a){stats.forced++;trace.push({type:"unit",i,eq:e.toString(16)});}}}
 stats.after=B.size;
 if(B.size===before){
 // Test full lift of one deterministic 2SAT witness (assignment by Kosaraju order).
 let values=chars.map((_,i)=>Number(comp[2*i+1]>comp[2*i]));if(!clauses.every(([a,b])=>values[a>>1]===(a&1)||values[b>>1]===(b&1)))throw Error("2SAT witness orientation");
 let old=B;B=new Map(B);let lift=true;for(let i=0;i<chars.length;i++)if(add(chars[i]^(values[i]?rhs:0n))<0){lift=false;break;}
 if(lift){let x=0n;for(let [j,r] of [...B].reverse()){let p=0n,y=(r&mask)&x;while(y){p^=1n;y&=y-1n;}if(p!==((r&rhs)?1n:0n))x^=bit(j);}if(!rows.every(row=>row.reduce((s,[i,t])=>s+(Number((x>>BigInt(i))&1n)^t),0)===2))throw Error("lift");trace.push({type:"SAT",x:x.toString(16)});return "SAT";}
 B=old;stats.oneWitnessLift=false;return "UNKNOWN";
 }
 }return "UNKNOWN";}
 let result;try{result=run()}catch(e){if(e!=="CAP")throw e;result="UNKNOWN_CAP";}return {result,n,ops,epochs,trace};
}
const fs=require("fs");const [cs,bs,rs,ps]=process.argv.slice(2).map(x=>fs.readFileSync(x,"utf8"));const compile=new Function(cs.slice(cs.indexOf("function compile("),cs.indexOf("function auditLocal("))+";return compile;")();const {sha,norm}=new Function(ps.slice(0,ps.indexOf("if(typeof process"))+";return {sha,norm};")();const corpus=JSON.parse(bs),registry=JSON.parse(rs);for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(y=>y.id===id),e=registry.instances.find(y=>y.alias==="EB-"+id),g=compile(x),s=JSON.stringify(g.network)+"\n";if(sha(s)!==e.sha256||s.length*8!==e.N_bits||sha(x.dimacs)!==e.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==e.source_map_sha256)throw Error("auth");let z=norm(g.network);console.log(JSON.stringify({id,result:bridge(z.n,z.rows)}));}
