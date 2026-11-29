function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"); lines.shift();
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
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function sha(s){
 const primes=[];for(let n=2;primes.length<64;n++)if(!primes.some(p=>n%p===0))primes.push(n);
 const K=primes.map(p=>(Math.cbrt(p)*4294967296)|0), h=primes.slice(0,8).map(p=>(Math.sqrt(p)*4294967296)|0);
 const len=s.length, bytes=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){const v=s.charCodeAt(i);if(v>127)throw Error("nonASCII");bytes[i]=v}bytes[len]=128;let l=BigInt(len)*8n;for(let i=0;i<8;i++){bytes[bytes.length-1-i]=Number(l&255n);l>>=8n}
 const r=(x,n)=>(x>>>n)|(x<<(32-n)), w=new Int32Array(64);
 for(let j=0;j<bytes.length;j+=64){for(let i=0;i<16;i++){let k=j+i*4;w[i]=(bytes[k]<<24)|(bytes[k+1]<<16)|(bytes[k+2]<<8)|bytes[k+3]}for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(b,17)^r(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,z]=h;for(let i=0;i<64;i++){let t=(z+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0, u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;z=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}for(let i=0;i<8;i++)h[i]=(h[i]+[a,b,c,d,e,f,g,z][i])|0}
 return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}

function abs(x){return x<0n?-x:x}

function bound(A,B,w){
 // certifies -w*u*v+u*A+v*B after gauging v, no protected observations on v.
 const keys=[...new Set([...A.keys(),...B.keys()])], terms=keys.map(k=>[A.get(k)||0n,B.get(k)||0n]);let best=null, bestn=0n,bestd=1n,probes=0;
 let candidates=[[0n,1n],[1n,1n]];for(const [a,b] of terms){let n=b,d=a+b;if(d<0n){n=-n;d=-d}if(d>0n&&n>=0n&&n<=d)candidates.push([n,d])}
 for(const [n,d] of candidates){let x=0n;for(const [a,b] of terms)x+=abs(n*a-(d-n)*b);probes+=terms.length;if(best===null||x*bestd<best*d){best=x;bestn=n;bestd=d}}
 return {ok:best<=w*bestd,n:bestn,d:bestd,cost:best,probes,endpoint:terms.reduce((x,t)=>x+abs(t[0]),0n)<=w||terms.reduce((x,t)=>x+abs(t[1]),0n)<=w}
}

function native(net){
 const {types,edges}=net,n=4*types.length,p=Array.from({length:n},(_,i)=>i),r=new Uint8Array(n),q=new Uint8Array(n);
 function find(i){if(p[i]===i)return [i,0];let [a,b]=find(p[i]);q[i]^=b;p[i]=a;return [a,q[i]]}
 function union(i,j,b){let [x,s]=find(i),[y,t]=find(j);if(x===y){if((s^t)!==b)throw Error("inconsistent");return}if(r[x]<r[y]){[x,y]=[y,x];[s,t]=[t,s]}p[y]=x;q[y]=s^t^b;if(r[x]===r[y])r[x]++}
 for(let v=0;v<types.length;v++)if(types[v]==="E")for(let j=1;j<4;j++)union(4*v,4*v+j,0);
 for(const [a,b,s] of edges)union(a,b,s);
 const root=new Map(),map=[];for(let i=0;i<n;i++){let [j,b]=find(i);if(!root.has(j))root.set(j,root.size);map.push([root.get(j),b])}
 const g=new Map(Array.from({length:root.size},(_,i)=>[i,new Map()]));let c=0n;function add(i,j,w){if(i===j){c+=w;return}let a=g.get(i),b=g.get(j),z=(a.get(j)||0n)+w;if(z){a.set(j,z);b.set(i,z)}else{a.delete(j);b.delete(i)}}
 let basis=new Map(),Bcount=0;
 for(let i=0;i<types.length;i++)if(types[i]==="B"){Bcount++;c+=4n;let row=0n,rhs=0;for(let k=0;k<4;k++){let [u,s]=map[4*i+k];row^=1n<<BigInt(u);rhs^=s;for(let j=0;j<k;j++){let [v,t]=map[4*i+j];add(u,v,s===t?2n:-2n)}}while(row){let k=row.toString(2).length-1;if(!basis.has(k)){basis.set(k,[row,rhs]);break}let [x,y]=basis.get(k);row^=x;rhs^=y}if(!row&&rhs)throw Error("parity inconsistent")}
 return {g,c,map,rank:basis.size,Bcount}
}

function solveNative(net,usePair){
 const z=native(net),g=z.g;let c=z.c,scale=1n,low=0,pairs=0,lpOnly=0,scans=0,probes=0,trace=[];
 const start=g.size;let firstResidual=null;
 function add(i,j,w){if(i===j){c+=w;return}let a=g.get(i),b=g.get(j),x=(a.get(j)||0n)+w;if(x){a.set(j,x);b.set(i,x)}else{a.delete(j);b.delete(i)}}
 function remove(i){for(const j of g.get(i).keys())g.get(j).delete(i);g.delete(i)}
 function mult4(){scale*=4n;c*=4n;for(const a of g.values())for(const [j,w] of a)a.set(j,w*4n)}
 function eliminate(i){
  let t=[...g.get(i)],k=t.length,d=1<<k,co=0n,pc=[];for(let a=0;a<k;a++)for(let b=0;b<a;b++)pc.push([a,b,0n]);
  for(let x=0;x<d;x++){let s=0n;for(let j=0;j<k;j++)s+=t[j][1]*(x>>j&1?1n:-1n);s=-abs(s);co+=s;for(let a of pc)a[2]+=s*((x>>a[0]&1)===(x>>a[1]&1)?1n:-1n)}
  let D=BigInt(d);if(co%D||pc.some(a=>a[2]%D)){// clear denominator globally, at most 8
   scale*=D;c*=D;for(const a of g.values())for(const [j,w] of a)a.set(j,w*D);D=1n;
  }
  trace.push({kind:"low",i,neighbors:t.map(([j,w])=>[j,w.toString()]),den:d,scale:scale.toString()});
  remove(i);c+=co/D;for(const [a,b,w] of pc)add(t[a][0],t[b][0],w/D);low++;
 }
 while(g.size){let v=null;for(const [i,a] of g)if(a.size<=3){v=i;break}if(v!==null){eliminate(v);continue}
  if(firstResidual===null)firstResidual={vertices:g.size,edges:[...g.values()].reduce((s,a)=>s+a.size,0)/2};
  if(!usePair)break;
  let hit=null;
  for(const [i,a] of g){for(const [j,J] of a){if(j<=i)continue;scans++;let s=J<0n?1n:-1n,A=new Map(a),B=new Map([...g.get(j)].map(([k,w])=>[k,s*w]));A.delete(j);B.delete(i);let k=bound(A,B,abs(J));probes+=k.probes;if(k.ok){hit={i,j,J,s,A,B,k};break}}if(hit)break}
  if(!hit)break;
  const {i,j,J,s,A,B,k}=hit;
  trace.push({kind:"pair",i,j,s:s.toString(),J:J.toString(),A:[...A].map(([k,v])=>[k,v.toString()]),B:[...B].map(([k,v])=>[k,v.toString()]),lambda:[k.n.toString(),k.d.toString()],certificate:k.cost.toString(),endpoint:k.endpoint});
  if(!k.endpoint)lpOnly++;pairs++;remove(j);c+=J*s;for(const [l,w] of B)add(i,l,w);
 }
 const edges=[];for(const [i,a] of g)for(const [j,w] of a)if(i<j)edges.push([i,j,w.toString()]);
 return {start,Bcount:z.Bcount,rank:z.rank,firstResidual,low,pairs,lpOnly,scans,probes,vertices:g.size,edges:edges.length,scale:scale.toString(),constant:c.toString(),chartSha:sha(JSON.stringify({vertices:[...g.keys()],edges,c:c.toString(),scale:scale.toString()})+"\n"),mapSha:sha(JSON.stringify(z.map)+"\n"),trace}
}

function controls(){
 let seed=1733;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let admitted=0,strict=0,checks=0,exact=0,miss=0;
 for(let t=0;t<1200;t++){let k=2+rnd(5),A=new Map(),B=new Map(),w=BigInt(1+rnd(8));for(let i=0;i<k;i++){A.set(i,BigInt(rnd(13)-6));B.set(i,BigInt(rnd(13)-6))}let z=bound(A,B,w),good=true;for(let x=0;x<1<<k;x++){let a=0n,b=0n;for(let i=0;i<k;i++){let s=x>>i&1?1n:-1n;a+=s*A.get(i);b+=s*B.get(i)}let same=-w-abs(a+b),opp=w-abs(a-b);if(same>opp)good=false;if(z.ok&&same>opp)throw Error("false certificate");checks++}if(good)exact++;if(good&&!z.ok)miss++;if(z.ok)admitted++;if(z.ok&&!z.endpoint)strict++}
 let growth=[];for(let k of [2,4,8,16,32,64,128,256]){let A=new Map(),B=new Map();for(let i=0;i<k;i++){A.set(i,4n);B.set(i,4n)}let z=bound(A,B,1n);if(!z.ok||z.endpoint)throw Error("shared control");growth.push({k,admit:z.ok,endpoint:z.endpoint,lambda:[z.n.toString(),z.d.toString()],probes:z.probes})}
 return {admitted,strict,checks,exact,miss,growth}
}


function cluster(g,U,cap){
 const k=U.length,inside=new Set(U),boundary=new Map();let work=0,screen=0;
 for(let i=0;i<k;i++)for(const [v,w] of g.get(U[i]))if(!inside.has(v)){if(!boundary.has(v))boundary.set(v,Array(k).fill(0n));boundary.get(v)[i]=w}
 const patterns=[];for(let j=0;j<1<<(k-1);j++){const p=[1n,...Array.from({length:k-1},(_,i)=>j>>i&1?1n:-1n)];let h=0n;for(let i=0;i<k;i++)for(let z=0;z<i;z++)h+=(g.get(U[i]).get(U[z])||0n)*p[i]*p[z];patterns.push({p,h})}
 let mask=(1<<patterns.length)-1;const A=[...boundary.values()];
 function test(f){const vals=patterns.map(({p,h})=>h-abs(p.reduce((s,x,i)=>s+x*f[i],0n)));work+=patterns.length;let lo=vals.reduce((a,b)=>a<b?a:b),m=0;for(let j=0;j<vals.length;j++)if(vals[j]===lo)m|=1<<j;mask&=m}
 // Counterexamples only: these exact attainable fields may reject patterns but never certify one.
 // For k<=4 enumerate directions with coefficients -1,0,1; antipodal duplicates tolerated.
 for(let q=0;q<3**k;q++){let a=q,d=[];for(let i=0;i<k;i++){d.push(BigInt(a%3-1));a=Math.floor(a/3)}if(d.every(x=>x===0n))continue;let f=Array(k).fill(0n);for(const v of A){const s=v.reduce((t,x,i)=>t+x*d[i],0n)>=0n?1n:-1n;for(let i=0;i<k;i++)f[i]+=s*v[i];work+=k}test(f);screen++;if(work>cap)return {kind:"cap",work:cap+1,peak:1,boundary:A.length,screen};if(!mask)return {kind:"none",work,peak:1,boundary:A.length,screen}}
 let S=new Map([["0,".repeat(k-1)+"0",Array(k).fill(0n)]]),peak=1;
 for(const a of A){const Q=new Map();for(const f of S.values()){for(const sign of [-1n,1n]){if(++work>cap)return {kind:"cap",work,peak,boundary:A.length,screen};const v=f.map((x,i)=>x+sign*a[i]);Q.set(v.join(","),v)}}S=Q;peak=Math.max(peak,S.size)}
 for(const f of S.values()){test(f);if(work>cap)return {kind:"cap",work:cap+1,peak,boundary:A.length,screen};if(!mask)return {kind:"none",work,peak,boundary:A.length,screen}}
 const j=patterns.findIndex((_,i)=>mask>>i&1);return {kind:"hit",p:patterns[j].p,h:patterns[j].h,work,peak,boundary:A.length,states:S.size,screen}
}
function reduce(net,cap,totalCap){
 const z=native(net),g=z.g;let c=z.c,scale=1n,low=0,clusters=0,work=0,peak=0,counts={pair:{hit:0,none:0,cap:0},triple:{hit:0,none:0,cap:0}},trace=[],stopped="fixed point";
 function add(i,j,w){if(i===j){c+=w;return}let a=g.get(i),b=g.get(j),v=(a.get(j)||0n)+w;if(v){a.set(j,v);b.set(i,v)}else{a.delete(j);b.delete(i)}}
 function remove(i){for(const j of g.get(i).keys())g.get(j).delete(i);g.delete(i)}
 function elim(i){let t=[...g.get(i)],k=t.length,d=1<<k,co=0n,pc=[];for(let a=0;a<k;a++)for(let b=0;b<a;b++)pc.push([a,b,0n]);for(let x=0;x<d;x++){let v=0n;for(let j=0;j<k;j++)v+=t[j][1]*(x>>j&1?1n:-1n);v=-abs(v);co+=v;for(const a of pc)a[2]+=v*((x>>a[0]&1)===(x>>a[1]&1)?1n:-1n)}let D=BigInt(d);if(co%D||pc.some(a=>a[2]%D)){scale*=D;c*=D;for(const a of g.values())for(const [j,w] of a)a.set(j,w*D);D=1n}trace.push({kind:"low",i,neighbors:t.map(([j,w])=>[j,w.toString()]),scale:scale.toString(),divisor:D.toString()});remove(i);c+=co/D;for(const [a,b,w] of pc)add(t[a][0],t[b][0],w/D);low++}
 function tryU(U){let t=cluster(g,U,Math.min(cap,totalCap-work));work+=t.work;peak=Math.max(peak,t.peak);counts[U.length===2?"pair":"triple"][t.kind]++;if(t.kind!=="hit")return false;let inside=new Set(U),out=new Map();for(let i=0;i<U.length;i++)for(const [v,w] of g.get(U[i]))if(!inside.has(v))out.set(v,(out.get(v)||0n)+t.p[i]*w);trace.push({kind:"cluster",U,p:t.p.map(String),h:String(t.h),states:t.states,boundary:t.boundary,work:t.work});for(const u of U)remove(u);g.set(U[0],new Map());c+=t.h;for(const [v,w] of out)add(U[0],v,w);clusters++;return true}
 let initial=null;
 outer:while(g.size){let v=[...g].find(([i,a])=>a.size<=3);if(v){elim(v[0]);continue}if(!initial)initial={vertices:g.size,edges:[...g.values()].reduce((a,b)=>a+b.size,0)/2};let seen=new Set();for(const [i,a] of [...g].sort((x,y)=>x[1].size-y[1].size||x[0]-y[0]))for(const j of a.keys())if(j>i){if(work>=totalCap){stopped="budget";break outer}if(tryU([i,j]))continue outer}
 // enumerate connected triples once, low-degree center first, deterministic tie
 for(const [i,a] of [...g].sort((x,y)=>x[1].size-y[1].size||x[0]-y[0])){let nb=[...a.keys()];for(let j=0;j<nb.length;j++)for(let k=j+1;k<nb.length;k++){if(work>=totalCap){stopped="budget";break outer}let U=[i,nb[j],nb[k]].sort((a,b)=>a-b),key=U.join(",");if(seen.has(key))continue;seen.add(key);if(tryU(U))continue outer}}
 break}
 let edges=[];for(const [i,a] of g)for(const [j,w] of a)if(i<j)edges.push([i,j,String(w)]);return {start:z.map.length,components:z.map.reduce((m,a)=>Math.max(m,a[0]+1),0),rank:z.rank,Bcount:z.Bcount,initial,low,clusters,counts,work,peak,vertices:g.size,edges:edges.length,constant:String(c),scale:String(scale),status:g.size?"UNKNOWN":c===0n?"SAT":"UNSAT",stopped,mapSha:sha(JSON.stringify(z.map)+"\n"),chartSha:sha(JSON.stringify({vertices:[...g.keys()],edges,c:String(c),scale:String(scale)})+"\n"),trace}
}
function controls(){let seed=98123;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};let checked=0,admit=0,none=0,err=0,bruteChecks=0;for(let k of [2,3,4])for(let t=0;t<400;t++){let n=k+1+rnd(7),g=new Map(Array.from({length:n},(_,i)=>[i,new Map()]));for(let i=0;i<k;i++)for(let j=i+1;j<n;j++){let w=BigInt(rnd(9)-4);if(w){g.get(i).set(j,w);g.get(j).set(i,w)}}let U=Array.from({length:k},(_,i)=>i),z=cluster(g,U,1e7),good=(1<<(1<<(k-1)))-1;for(let x=0;x<1<<(n-k);x++){let best=null,m=0;for(let p=0;p<1<<(k-1);p++){let b=[1n,...Array.from({length:k-1},(_,i)=>p>>i&1?1n:-1n)],a=0n,h=0n;for(let i=0;i<k;i++)for(const [j,w] of g.get(i)){if(j<k&&j>i)h+=w*b[i]*b[j];if(j>=k)a+=w*b[i]*(x>>(j-k)&1?1n:-1n)}let v=h-abs(a);if(best===null||v<best){best=v;m=1<<p}else if(v===best)m|=1<<p;bruteChecks++}good&=m}
 if((z.kind==="hit")!==!!good)err++;if(z.kind==="hit"){admit++;let p=z.p.slice(1).reduce((s,x,i)=>s+(x===1n?1<<i:0),0);if(!(good>>p&1))err++}else none++;checked++}
 let growth=[];for(let n of [4,8,16,32,64,128,256]){let k=3,g=new Map(Array.from({length:n+k},(_,i)=>[i,new Map()]));const add=(i,j,w)=>{g.get(i).set(j,w);g.get(j).set(i,w)};for(let i=0;i<k;i++)for(let j=i+1;j<k;j++)add(i,j,-1n);for(let i=0;i<k;i++)for(let j=k;j<n+k;j++)add(i,j,2n);let t=cluster(g,[0,1,2],1e7);if(t.kind!=="hit"||t.p.some(x=>x!==1n))err++;growth.push({n,kind:t.kind,work:t.work,peak:t.peak,states:t.states})}
 return {checked,admit,none,err,bruteChecks,growth}
}


function verify(net,R){
 const n=4*net.types.length,adj=Array.from({length:n},()=>[]);function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++)edge(4*v,4*v+j,0);for(const [a,b,s] of net.edges)edge(a,b,s);
 let ids=new Int32Array(n).fill(-1),signs=new Uint8Array(n),roots=0;for(let i=0;i<n;i++)if(ids[i]<0){let q=[i];ids[i]=roots;for(let h=0;h<q.length;h++){let u=q[h];for(const [v,s] of adj[u]){let x=signs[u]^s;if(ids[v]<0){ids[v]=roots;signs[v]=x;q.push(v)}else if(ids[v]!==roots||signs[v]!==x)throw Error("physical inconsistency")}}roots++}
 const z=native(net),gauge=new Map();for(let i=0;i<n;i++){let [u,b]=z.map[i];let q=b^signs[i];if(u!==ids[i]||(gauge.has(u)&&gauge.get(u)!==q))throw Error("map mismatch");gauge.set(u,q)}
 const g=new Map(Array.from({length:roots},(_,i)=>[i,new Map()]));let c=0n,scale=1n;
 function add(a,b,w){if(a===b){c+=w;return}let t=(g.get(a).get(b)||0n)+w;if(t){g.get(a).set(b,t);g.get(b).set(a,t)}else{g.get(a).delete(b);g.get(b).delete(a)}}
 function remove(i){for(const j of g.get(i).keys())g.get(j).delete(i);g.delete(i)}
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){c+=4n;for(let a=0;a<4;a++)for(let b=0;b<a;b++){let u=4*i+a,v=4*i+b;add(ids[u],ids[v],(signs[u]^gauge.get(ids[u])^signs[v]^gauge.get(ids[v]))? -2n:2n)}}
 let lows=0,lowChecks=0,clusterChecks=0,admissions=[];const abs=x=>x<0n?-x:x;
 for(const row of R.trace){if(row.kind==="low"){
 const i=row.i,nb=row.neighbors.map(([j,w])=>[j,BigInt(w)]);if(nb.length>3||nb.length!==g.get(i).size||nb.some(([j,w])=>g.get(i).get(j)!==w))throw Error("bad trace neighbor");
 const f=[];let k=nb.length,d=1<<k;for(let x=0;x<d;x++){let field=0n;for(let j=0;j<k;j++)field+=nb[j][1]*(x>>j&1?1n:-1n);f.push(-abs(field))}
 const numer=f.reduce((a,b)=>a+b,0n),pairs=[];for(let a=0;a<k;a++)for(let b=0;b<a;b++){let v=0n;for(let x=0;x<d;x++)v+=f[x]*((x>>a&1)===(x>>b&1)?1n:-1n);pairs.push([a,b,v])}
 let D=BigInt(d);if(numer%D||pairs.some(p=>p[2]%D)){scale*=D;c*=D;for(const a of g.values())for(const [j,w] of a)a.set(j,w*D);D=1n}
 if(String(scale)!==row.scale||String(D)!==row.divisor)throw Error("scale");
 for(let x=0;x<d;x++){let v=numer;for(const [a,b,w] of pairs)v+=w*((x>>a&1)===(x>>b&1)?1n:-1n);if(v!==f[x]*BigInt(d))throw Error("walsh");lowChecks++}
 remove(i);c+=numer/D;for(const [a,b,w] of pairs)add(nb[a][0],nb[b][0],w/D);lows++;
 }else{
 let U=row.U,p=row.p.map(BigInt);if(U.length!==2)throw Error("only pair replay");let a=U[0],b=U[1],J=g.get(a).get(b)||0n,sgn=p[1];if(J*sgn!==BigInt(row.h))throw Error("internal");
 let B=[...new Set([...g.get(a).keys(),...g.get(b).keys()])].filter(v=>v!==a&&v!==b);
 if(B.length>24)throw Error("enumeration cap");let A=B.map(v=>Number(g.get(a).get(v)||0n)),C=B.map(v=>Number(g.get(b).get(v)||0n)),j=Number(J),s=Number(sgn);
 if(A.reduce((m,x)=>m+Math.abs(x),0)+C.reduce((m,x)=>m+Math.abs(x),0)+Math.abs(j)>=2**50)throw Error("unsafe replay");
 let x=-A.reduce((a,b)=>a+b,0),y=-C.reduce((a,b)=>a+b,0),minSlack=Infinity,prev=0;for(let i=0;i<2**B.length;i++){let gray=i^(i>>>1);if(i){let d=gray^prev,t=31-Math.clz32(d),delta=(gray&d)?2:-2;x+=delta*A[t];y+=delta*C[t]}prev=gray;let good=j*s-Math.abs(x+s*y),bad=-j*s-Math.abs(x-s*y);if(good>bad)throw Error("unsound pair");minSlack=Math.min(minSlack,bad-good);clusterChecks++}
 const out=B.map((v,i)=>[v,BigInt(A[i])+sgn*BigInt(C[i])]);remove(a);remove(b);g.set(a,new Map());c+=J*sgn;for(const [v,w] of out)add(a,v,w);admissions.push({U,boundary:B.length,checks:2**B.length,minSlack});
 }}
 let edges=[];for(const [i,a] of g)for(const [j,w] of a)if(i<j)edges.push([i,j,String(w)]);let sorted=edges.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(g.size!==R.vertices||edges.length!==R.edges||String(c)!==R.constant||String(scale)!==R.scale||lows!==R.low||admissions.length!==R.clusters)throw Error("end mismatch");
 let chartSha=sha(JSON.stringify({vertices:[...g.keys()],edges,c:String(c),scale:String(scale)})+"\n");if(chartSha!==R.chartSha)throw Error("chart hash mismatch");
 return {gaugeChecks:n,lowChecks,clusterChecks,admissions,sortedSha:sha(JSON.stringify(sorted)+"\n"),chartSha};
}
function pairedGrowth(){let result=[];for(const n of [4,8,16,32,64,128,256]){const g=new Map(Array.from({length:n+3},(_,i)=>[i,new Map()]));const add=(i,j,w)=>{g.get(i).set(j,w);g.get(j).set(i,w)};for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)add(i,j,-1n);for(let i=0;i<3;i++)for(let j=3;j<n+3;j++)add(i,j,2n);const t=cluster(g,[0,1,2],1e7);if(t.kind!=="hit"||t.p.some(x=>x!==1n)||t.h!==-3n)throw Error("growth");for(let delta of [0,1]){let constant=BigInt(3+6*n+delta),minimum=constant+t.h-6n*BigInt(n);if(minimum!==BigInt(delta))throw Error("energy");result.push({n,delta,minimum:String(minimum),label:delta?"UNSAT":"SAT",work:t.work,peak:t.peak})}}return result}

const fs=require("node:fs"),corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),data=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));let out={paired:pairedGrowth(),native:[]};for(const x of data.native){const src=corpus.instances.find(v=>v.id===x.id),z=compile(src),s=JSON.stringify(z.network)+"\n";if(sha(s)!==x.sha||s.length*8!==x.N||sha(JSON.stringify(z.source_map)+"\n")!==x.map||sha(src.dimacs)!==x.cnf)throw Error("auth");out.native.push({id:x.id,...verify(z.network,x.result)})}fs.writeFileSync(process.argv[4],JSON.stringify(out,null,2)+"\n");