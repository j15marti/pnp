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
const fs=require('node:fs'); const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),registry=JSON.parse(fs.readFileSync(process.argv[3],'utf8')); const results={controls:controls(),native:[]};
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(v=>v.id===id),reg=registry.instances.find(v=>v.alias==="EB-"+id),z=compile(x),s=JSON.stringify(z.network)+"\n",h=sha(s),map=sha(JSON.stringify(z.source_map)+"\n"),ch=sha(x.dimacs);if(h!==reg.sha256||s.length*8!==reg.N_bits||map!==reg.source_map_sha256||ch!==reg.source_cnf.sha256)throw Error("auth mismatch "+id);results.native.push({id,sha:h,N:s.length*8,sourceMap:map,cnf:ch,baseline:solveNative(z.network,false),trial:solveNative(z.network,true)})}fs.writeFileSync(process.argv[4],JSON.stringify(results,null,2)+"\n");