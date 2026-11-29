function sha(s){
 const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let j=2;j*j<=n;j++)if(n%j===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*2**32)>>>0);K.push((Math.cbrt(n)%1*2**32)>>>0)}}
 let b=Array.from(s,x=>x.charCodeAt(0));if(b.some(x=>x>127))throw Error("ASCII only");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/2**(8*i))%256);
 const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let o=0;o<b.length;o+=64){let w=new Uint32Array(64);for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],z=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(z,17)^R(z,19)^(z>>>10)))>>>0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0;let u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))>>>0;[a,c,d,e,f,g,h,j]=[(t+u)>>>0,a,c,d,(e+t)>>>0,f,g,h]}[a,c,d,e,f,g,h,j].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n");lines.shift();let next=instance.nvars;const F=[],parents=[];
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);a.pop();const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {network:{format:"STRICT-EB4-v1",types,edges},source_map:{original_n:instance.nvars,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}}
}

function run(instance,expected){
 const c=compile(instance),g=c.network,raw=JSON.stringify(g)+"\n",digest=sha(raw),N=8*raw.length,cnfsha=sha(instance.dimacs),mapsha=sha(JSON.stringify(c.source_map)+"\n");
 if(expected&&(digest!==expected.sha256||N!==expected.N_bits||cnfsha!==expected.source_cnf.sha256||instance.dimacs.length*8!==expected.source_cnf.N_bits||mapsha!==expected.source_map_sha256))throw Error("authentication failed "+instance.id);
 const n=g.types.length*4,par=Int32Array.from({length:n},(_,i)=>i),sg=new Uint8Array(n);let ufops=0;
 function find(x){let z=x,s=0;while(par[z]!==z){s^=sg[z];z=par[z];ufops++}return [z,s]}
 function union(a,b,s){let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==s)throw Error("inconsistent equality");return}if(x>y)[x,y]=[y,x];par[y]=x;sg[y]=u^v^s;ufops++}
 for(const [a,b,s] of g.edges)union(a,b,s);g.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)union(v*4,v*4+j,0)});
 const pm=Array.from({length:n},(_,i)=>find(i));const roots=[...new Set(pm.map(x=>x[0]))].sort((a,b)=>a-b),idx=new Map(roots.map((x,i)=>[x,i]));const bit=i=>1n<<BigInt(i);const bits=m=>{let a=[];while(m){let b=m&-m;a.push(b);m^=b}return a};const pc=m=>bits(m).length;
 const mask=a=>a.reduce((s,x)=>s|x,0n);const parity=m=>pc(m)%2;const [gr,gs]=pm[10],gb=bit(idx.get(gr));const pin=gs?gb:0n;
 let F=[],work=0;function fuse(f){let map=new Map();for(const q of f){let k=q.m.toString();if(map.has(k)){let p=map.get(k);p.rows=p.rows.filter(x=>q.rows.includes(x));p.ids.push(...q.ids)}else map.set(k,{m:q.m,rows:[...q.rows],ids:[...q.ids]})}return [...map.values()]}
 g.types.forEach((t,v)=>{if(t!=="B")return;let p=pm.slice(4*v,4*v+4).map(([r,s])=>[bit(idx.get(r)),s]),m=mask(p.map(x=>x[0])),b=bits(m),rows=[];for(let w=0;w<2**b.length;w++){let x=mask(b.filter((_,i)=>(w>>i)&1));work++;if((m&gb)&&((x&gb)!==pin))continue;if(p.reduce((a,[k,s])=>a+(Number(Boolean(x&k))^s),0)===2)rows.push(x&~gb)}F.push({m:m&~gb,rows,ids:[v]})});
 F=fuse(F);const initial={carriers:roots.length,owners:F.length,rows:F.reduce((a,b)=>a+b.rows.length,0)};
 // early exact unary and parity consequences are calculated in lanes; here remove private / degree-two variables by exact joins, retaining reverse tables.
 const hist=[];let projected=0,peakwidth=0;const cap=3000000;
 for(;;){const occ=new Map();for(let i=0;i<F.length;i++)for(const b of bits(F[i].m)){if(!occ.has(b))occ.set(b,[]);occ.get(b).push(i)}let best=null;for(const [b,is] of occ){if(is.length>2)continue;let m=mask(is.map(i=>F[i].m)),w=pc(m);if(w>10)continue;if(!best||is.length<best.is.length||is.length===best.is.length&&w<best.w)best={b,is,m,w}}if(!best||work>cap)break;const {b,is,m,w}=best,parents=is.map(i=>F[i]),rows=[];for(let i=0;i<2**w;i++){let bs=bits(m),x=mask(bs.filter((_,j)=>(i>>j)&1));work+=parents.length;if(parents.every(q=>q.rows.includes(x&q.m)))rows.push(x)}hist.push({b,m,rows,ids:parents.flatMap(q=>q.ids)});F=F.filter((_,i)=>!is.includes(i));F.push({m:m^b,rows:[...new Set(rows.map(x=>x&~b))],ids:parents.flatMap(q=>q.ids)});F=fuse(F);projected++;peakwidth=Math.max(peakwidth,w)}
 const vars=bits(mask(F.map(q=>q.m))), h=vars.length;const base=F.map(q=>({...q,rows:[...q.rows]}));const chart={h,factors:F.length,rows:F.reduce((s,q)=>s+q.rows.length,0),projected,peakwidth,work};
 // Exact local hull equations, represented as [mask,rhs]. Enumerate characters only within bounded explicit local scopes.
 function lane(mode){
 let A=base.map(q=>({...q,rows:[...q.rows]})),E=new Map(),cost=0,joins=0,del=0,rank0=0,round=0,affine=0,stop="UNKNOWN",witness=null,steps=[];
 const tick=(k=1)=>{cost+=k;if(cost>2000000)throw Error("cap")};
 function insert(m,s){while(m){tick();let b=m&-m,p=E.get(b);if(!p){E.set(b,[m,s]);return true}m^=p[0];s^=p[1]}if(s)throw Error("NO");return false}
 function hull(q){if(!q.rows.length)throw Error("NO");let bs=bits(q.m),x=q.rows[0],count=0,dim=0;for(let j=1;j<2**bs.length;j++){let a=mask(bs.filter((_,k)=>(j>>k)&1)),s=parity(a&x);let ok=true;for(const y of q.rows){tick();if(parity(a&y)!==s){ok=false;break}}if(ok){count++;insert(a,s)}}let z=count+1;while(z>1){dim++;z/=2}if(q.rows.length===2**(bs.length-dim))affine++}
 function semijoin(unary){let ch=false;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){let a=A[i],b=A[j],m=a.m&b.m;tick();if(!m||unary&&pc(m)>1)continue;let sa=new Set(a.rows.map(x=>x&m)),sb=new Set(b.rows.map(x=>x&m));tick(a.rows.length+b.rows.length);let aa=a.rows.filter(x=>sb.has(x&m)),bb=b.rows.filter(x=>sa.has(x&m));if(aa.length+bb.length<a.rows.length+b.rows.length){del+=a.rows.length+b.rows.length-aa.length-bb.length;ch=true;a.rows=aa;b.rows=bb;if(!aa.length||!bb.length)throw Error("NO")}}return ch}
 function filter(){let ch=false;for(const q of A){const B=new Map(),L=[];for(let [m,s] of E.values()){let out=m&~q.m;while(out){tick();let b=out&-out,p=B.get(b);if(!p){B.set(b,[m,s]);break}m^=p[0];s^=p[1];out=m&~q.m}if(!out)L.push([m,s])}let rows=q.rows.filter(x=>{for(const [m,s] of L){tick();if(parity(m&x)!==s)return false}return true});if(!rows.length)throw Error("NO");if(rows.length<q.rows.length){del+=q.rows.length-rows.length;ch=true;q.rows=rows}}return ch}
 try {
 if(A.some(q=>!q.rows.length))throw Error("NO");
 if(mode==="unary"){ // GAC via unary projected supports, including all shared coordinates
 for(;;){let change=false;const D=new Map();for(const q of A)for(const b of bits(q.m)){let p=0;for(const x of q.rows){tick();p|=x&b?2:1}D.set(b,(D.get(b)??3)&p)}for(const q of A){let rr=q.rows.filter(x=>{for(const b of bits(q.m)){tick();if(!(D.get(b)&(x&b?2:1)))return false}return true});if(!rr.length)throw Error("NO");if(rr.length<q.rows.length){del+=q.rows.length-rr.length;change=true;q.rows=rr}}if(!change)break}
 } else if(mode==="semijoin"){while(semijoin(false))round++}
 else {
 for(let q of A)hull(q);rank0=E.size;
 for(round=0;round<20;round++){let before=E.size,d0=del;if(mode==="hybrid"||mode==="pairs"){while(semijoin(false)){}}
 affine=0;for(let q of A)hull(q);
 if(mode==="pairs"){for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){let a=A[i],b=A[j],m=a.m&b.m;tick();if(!m||pc(a.m|b.m)>8)continue;let rows=new Set();for(const x of a.rows)for(const y of b.rows){tick();if((x&m)===(y&m))rows.add(x|y)}joins++;hull({m:a.m|b.m,rows:[...rows]})}}
 filter();steps.push({rank:E.size,deleted:del,affineLocal:affine});if(E.size===before&&d0===del)break}
 }
 // Exact affine terminal only where remaining degrees <=12. Nonaffine masks always checked.
 if(mode!=="unary"&&mode!=="semijoin"&&h-E.size<=12){let free=vars.filter(b=>!E.has(b)),piv=[...E.keys()].sort((a,b)=>a>b?-1:1);for(let i=0;i<2**free.length;i++){let x=mask(free.filter((_,k)=>(i>>k)&1));for(const b of piv){let [m,s]=E.get(b);tick();if(parity(m&x)!==s)x|=b}let ok=true;for(const q of A){tick();if(!q.rows.includes(x&q.m)){ok=false;break}}if(ok){witness=x;break}}stop=witness===null?"UNSAT":"SAT"}
 }catch(e){if(e.message==="NO")stop="UNSAT";else if(e.message!=="cap")throw e}
 // reconstruct native SAT exactly, checking every E/B and edge.
 let nativeChecks=0;if(witness!==null){let x=witness|pin;for(let i=hist.length-1;i>=0;i--){let q=hist[i],y=q.rows.find(z=>(z&(q.m^q.b))===(x&(q.m^q.b)));if(y===undefined)throw Error("reverse");x=(x&~q.b)|(y&q.b)}const p=pm.map(([r,s])=>Number(Boolean(x&bit(idx.get(r))))^s);for(let v=0;v<g.types.length;v++){let z=p.slice(4*v,4*v+4);if(g.types[v]==="E"?z.some(a=>a!==z[0]):z.reduce((a,b)=>a+b,0)!==2)throw Error("native vertex");nativeChecks++}for(const [a,b,s] of g.edges){if((p[a]^p[b])!==s)throw Error("native edge");nativeChecks++}}
 return {mode,stop,cost,joins,del,rank0,rank:E.size,remaining:h-E.size,round,affine,steps,nativeChecks}
 }
 const lanes=["unary","semijoin","affine","hybrid","pairs"].map(lane);
 return {id:instance.id,sha:digest,N,cnfsha,cnfN:instance.dimacs.length*8,mapsha,ufops,initial,chart,lanes};
}
module.exports={sha,compile,run};
