// Run node pilot.js /path/to/pinned/benchmarks.json
const fs=require("node:fs");
function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function sha256(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];let n=s.length,len=Math.ceil((n+9)/64)*64,w=new Int32Array(64);let rr=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<len;o+=64){for(let j=0;j<16;j++){let v=0;for(let k=0;k<4;k++){let i=o+j*4+k,b=i<n?s.charCodeAt(i):i===n?128:i>=len-4?((n*8)>>>((len-1-i)*8))&255:0;v=(v<<8)|b}w[j]=v}for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0;let u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}

const run=function(net){
 let n=4*net.types.length,P=new Int32Array(n),X=new Uint8Array(n),joins=0;for(let i=0;i<n;i++)P[i]=i;
 function find(i){if(P[i]!==i){let p=P[i];P[i]=find(p);X[i]^=X[p]}return P[i]}
 function join(a,b,s){joins++;let u=find(a),v=find(b),d=X[a]^X[b]^s;if(u===v){if(d)throw Error("hard contradiction");return}if(u>v){P[u]=v;X[u]=d}else{P[v]=u;X[v]=d}}
 for(let [a,b,s] of net.edges)join(a,b,s);for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let k=1;k<4;k++)join(4*i,4*i+k,0);
 let roots=Int32Array.from(P,(_,i)=>find(i)),factors=[],vars=new Set();
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let ports=[4*i,4*i+1,4*i+2,4*i+3],scope=[...new Set(ports.map(p=>roots[p]))].sort((a,b)=>a-b);scope.forEach(v=>vars.add(v));let cost=Array.from({length:2**scope.length},(_,a)=>Number(ports.reduce((s,p)=>s+(((a>>scope.indexOf(roots[p]))&1)^X[p]),0)!==2));factors.push({scope,cost,owner:i})}
 let vs=[...vars].sort((a,b)=>a-b),inc=new Map(vs.map(v=>[v,[]]));factors.forEach((f,i)=>f.scope.forEach(v=>inc.get(v).push(i)));let x=new Uint8Array(n),localReads=0;
 function fval(f,x){localReads++;return f.cost[f.scope.reduce((a,v,i)=>a|(x[v]<<i),0)]}
 let energy=factors.reduce((a,f)=>a+fval(f,x),0),start=energy,moves=[];
 while(true){let best=0,vb=-1;for(let v of vs){let old=inc.get(v).reduce((a,i)=>a+fval(factors[i],x),0);x[v]^=1;let nw=inc.get(v).reduce((a,i)=>a+fval(factors[i],x),0);x[v]^=1;if(old-nw>best){best=old-nw;vb=v}}if(!best)break;x[vb]^=1;energy-=best;moves.push(vb)}
 function check(y){let bits=Uint8Array.from(roots,(r,p)=>y[r]^X[p]),e=0;for(let [a,b,s] of net.edges)if((bits[a]^bits[b])!==s)throw Error("edge");for(let i=0;i<net.types.length;i++){let k=4*i;if(net.types[i]==="E"){if(bits[k]!==bits[k+1]||bits[k]!==bits[k+2]||bits[k]!==bits[k+3])throw Error("E")}else e+=Number(bits[k]+bits[k+1]+bits[k+2]+bits[k+3]!==2)}return e}
 if(check(x)!==energy)throw Error("witness");let bad=factors.filter(f=>fval(f,x)>0),score=new Map(vs.map(v=>[v,bad.reduce((s,f)=>s+Number(f.scope.includes(v)),0)*100000+inc.get(v).length]));let pool=vs.slice().sort((a,b)=>score.get(b)-score.get(a)||a-b),I=pool.slice(0,6),J=pool.slice(6,14),free=new Set([...I,...J]),active=factors.filter(f=>f.scope.some(v=>free.has(v))),fixed=factors.filter(f=>!f.scope.some(v=>free.has(v))).reduce((s,f)=>s+fval(f,x),0);
 const proj=(z,inds)=>inds.reduce((s,k,i)=>s|(((z>>k)&1)<<i),0);let groups=new Map(),buildReads=0;
 for(let f of active){let ii=f.scope.filter(v=>I.includes(v)).map(v=>I.indexOf(v)),key=ii.join(",");if(!groups.has(key))groups.set(key,{ii,fs:[]});groups.get(key).fs.push(f)}
 let gg=[...groups.values()].map(g=>{let bj=[...new Set(g.fs.flatMap(f=>f.scope.filter(v=>J.includes(v)).map(v=>J.indexOf(v))))].sort((a,b)=>a-b);let vals=Array.from({length:2**bj.length},(_,b)=>Array.from({length:2**g.ii.length},(_,a)=>g.fs.reduce((z,f)=>{buildReads++;let w=f.scope.reduce((s,v,k)=>{let i=g.ii.indexOf(I.indexOf(v)),j=bj.indexOf(J.indexOf(v));return s|((i>=0?(a>>i)&1:j>=0?(b>>j)&1:x[v])<<k)},0);return z+f.cost[w]},0)));return {ii:g.ii,bj,vals,owners:g.fs.map(f=>f.owner)}});
 let initB=J.reduce((s,v,i)=>s|(x[v]<<i),0),initA=I.reduce((s,v,i)=>s|(x[v]<<i),0),B=2**J.length,A=2**I.length;
 let exactReads=0;function exact(b){let val=Infinity,arg=0;for(let a=0;a<A;a++){let e=fixed;for(let g of gg){exactReads++;e+=g.vals[proj(b,g.bj)][proj(a,g.ii)]}if(e<val){val=e;arg=a}}return {b,val,arg}}
 let all=Array.from({length:B},(_,b)=>exact(b)),baseReads=exactReads,truth=Math.min(...all.map(q=>q.val));let initial=exact(initB);
 // A cube fixes a prefix of boundary coordinates. Direct lower bound and anchor lower bound from independent group minima.
 function arm(useAnchor){let U=initial.val,best=initial,known=[initial],nodes=0,pruned=0,covered=0,queries=1,boundReads=0,queryReads=A*gg.length,strict=0,certs=[];
 function lower(mask,word,anchor){let L=anchor?anchor.val:fixed;for(let g of gg){let m=proj(mask,g.bj),w=proj(word,g.bj),a0=anchor?proj(anchor.b,g.bj):0,mn=Infinity;for(let b=0;b<g.vals.length;b++)if((b&m)===w)for(let a=0;a<g.vals[b].length;a++){boundReads++;let v=g.vals[b][a];if(anchor){boundReads++;v-=g.vals[a0][a]}if(v<mn)mn=v}L+=mn}return L}
 function visit(d,word){nodes++;let mask=(1<<d)-1,lo=lower(mask,word,null),aBest=null,old=lo;
 if(useAnchor&&lo<U){for(let anchor of known.slice(-4)){let t=lower(mask,word,anchor);if(t>lo){lo=t;aBest=anchor.b}if(lo>=U)break}}
 if(lo>old)strict++;
 if(lo>=U){pruned++;covered+=2**(J.length-d);certs.push({d,word,lo,U,anchor:aBest});return}
 if(d===J.length){let q=exact(word);queryReads+=A*gg.length;queries++;known.push(q);if(q.val<U){U=q.val;best=q}return}
 let first=(initB>>d)&1;visit(d+1,word|(first<<d));visit(d+1,word|((first^1)<<d));
 }
 visit(0,0);
 if(U!==truth)throw Error("optimum mismatch");for(let q of certs){let mask=(1<<q.d)-1;for(let z of all)if((z.b&mask)===q.word&&z.val<q.lo)throw Error("invalid lower")}
 let y=x.slice();I.forEach((v,i)=>y[v]=(best.arg>>i)&1);J.forEach((v,i)=>y[v]=(best.b>>i)&1);if(check(y)!==U)throw Error("original verification");
 return {U,best,nodes,pruned,covered,queries,boundReads,queryReads,strict,certs,witnessOnes:vs.filter(v=>y[v])}
 }
 let direct=arm(false),hybrid=arm(true);
 return {joins,carriers:vs.length,owners:factors.length,localReads,start,plateau:energy,moves,region:{I,J,fixed,activeOwners:active.map(f=>f.owner),guardOnes:vs.filter(v=>!free.has(v)&&x[v]),guardZeros:vs.filter(v=>!free.has(v)&&!x[v]),initB,initA,groups:gg.length,buildReads},baseReads,truth,direct,hybrid,physicalChecks:3*(net.edges.length+net.types.length)}
};
const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const instances=['JOINT-24','RANDOM-3CNF-40'].map(id=>corpus.instances.find(x=>x.id===id)).concat([{id:'SAT-control',nvars:3,dimacs:'p cnf 3 1\n1 2 3 0\n'},{id:'UNSAT-control',nvars:1,dimacs:'p cnf 1 2\n1 0\n-1 0\n'}]);for(let inst of instances){let net=compile(inst).network,raw=JSON.stringify(net)+'\n';console.log(JSON.stringify({id:inst.id,hash:sha256(raw),N:raw.length*8,cnfHash:sha256(inst.dimacs),...run(net)}))}
