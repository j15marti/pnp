"use strict";
// Exact affine-union frontier pilot. Node CLI: node frontier.js benchmarks.json compile.js registry.json
function sha256(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const b=Array.from(s,c=>c.charCodeAt(0));let bits=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(bits/2**(8*j))%256);
 const R=(x,k)=>(x>>>k)|(x<<(32-k));for(let t=0;t<b.length;t+=64){let w=new Uint32Array(64);for(let j=0;j<16;j++)w[j]=(b[t+4*j]<<24)|(b[t+4*j+1]<<16)|(b[t+4*j+2]<<8)|b[t+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(R(x,7)^R(x,18)^(x>>>3))+w[j-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}
 let [a,c,d,e,f,g,h,i]=H;for(let j=0;j<64;j++){let t1=(i+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[j]+w[j])>>>0,t2=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))>>>0;[a,c,d,e,f,g,h,i]=[(t1+t2)>>>0,a,c,d,(e+t1)>>>0,f,g,h]}[a,c,d,e,f,g,h,i].forEach((x,j)=>H[j]=(H[j]+x)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function normalized(net){
 let P=net.types.length*4,p=Int32Array.from({length:P},(_,i)=>i),s=new Uint8Array(P),bad=false;
 function find(a){if(p[a]===a)return [a,0];let [r,t]=find(p[a]);s[a]^=t;p[a]=r;return [r,s[a]]}
 function union(a,b,v){let [i,x]=find(a),[j,y]=find(b);if(i===j){if((x^y)!==v)bad=true;return}if(i>j){[i,j]=[j,i];[x,y]=[y,x]}p[j]=i;s[j]=x^y^v}
 for(const [a,b,v] of net.edges)union(a,b,v);
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0)});
 let roots=new Map(),map=Array.from({length:P},(_,i)=>{let [r,t]=find(i);if(!roots.has(r))roots.set(r,roots.size);return [roots.get(r),t]});
 const factors=new Map();let checks=0;
 net.types.forEach((t,i)=>{if(t!=="B")return;let ports=map.slice(4*i,4*i+4),v=[...new Set(ports.map(x=>x[0]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++){checks++;if(ports.reduce((a,[r,t])=>a+(((w>>v.indexOf(r))&1)^t),0)===2)rows.push(w)}let key=v.join(",")+":"+rows.join(",");if(!factors.has(key))factors.set(key,{v,rows,owners:[]});factors.get(key).owners.push(i)});
 return {factors:[...factors.values()],n:roots.size,bad,checks,map}
}
function project(w,from,to){let r=0;for(let j=0;j<to.length;j++)r|=((w>>from.indexOf(to[j]))&1)<<j;return r}
function buckets(factors,n,width=8){
 let f=factors.map(x=>({...x})),trace=[],tests=0,verify=0;
 for(;;){let best=null;let used=new Set(f.flatMap(x=>x.v));for(let x of used){let ids=[];for(let i=0;i<f.length;i++)if(f[i].v.includes(x))ids.push(i);let u=[...new Set(ids.flatMap(i=>f[i].v))].sort((a,b)=>a-b);if(u.length<=width&&(!best||u.length<best.u.length||(u.length===best.u.length&&x<best.x)))best={x,ids,u}}
 if(!best)break;let {x,ids,u}=best,v=u.filter(y=>y!==x),rows=[],input=ids.map(i=>f[i]),sets=input.map(t=>new Set(t.rows));let lift=[];
 for(let w=0;w<2**u.length;w++){let good=true;for(let i=0;i<input.length;i++){tests++;if(!sets[i].has(project(w,u,input[i].v))){good=false;break}}if(good)lift.push(w)}
 rows=[...new Set(lift.map(w=>project(w,u,v)))].sort((a,b)=>a-b);
 // Separate boundary-first replay, both eliminated-bit values, direct scalar row comparison.
 for(let z=0;z<2**v.length;z++){let ok=false;for(let b=0;b<2;b++){let assignment=new Map(v.map((y,j)=>[y,(z>>j)&1]));assignment.set(x,b);let all=true;for(let t of input){verify++;let val=t.v.reduce((a,y,j)=>a+(assignment.get(y)<<j),0);if(!t.rows.includes(val)){all=false;break}}if(all)ok=true}if(ok!==rows.includes(z))throw Error("bucket replay")}
 let owners=input.flatMap(t=>t.owners).sort((a,b)=>a-b);trace.push({x,inputs:input,v,rows,owners});let remove=new Set(ids);f=f.filter((_,i)=>!remove.has(i));f.push({v,rows,owners});if(!rows.length)break;
 }return {f,trace,tests,verify}
}
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function basisAdd(B,row,n){let mask=(1n<<BigInt(n))-1n;let r=row;for(let b of B){let p=(b&mask)&-(b&mask);if(r&p)r^=b}if(!(r&mask))return r?null:B;let pivot=(r&mask)&-(r&mask);let out=B.map(b=>b&pivot?b^r:b);out.push(r);out.sort((a,b)=>{let x=(a&mask)&-(a&mask),y=(b&mask)&-(b&mask);return x<y?-1:x>y?1:0});return out}
function affineCover(t,n){
 // Deterministic disjoint affine pieces. Every extension doubles the piece.
 let remaining=new Set(t.rows),pieces=[],tests=0;
 while(remaining.size){let anchor=remaining.values().next().value,points=[anchor],directions=[];
 for(let q of remaining){if(points.includes(q))continue;let d=q^anchor,shift=points.map(p=>p^d);tests+=shift.length;if(shift.every(x=>remaining.has(x))){directions.push(d);points=points.concat(shift)}}
 for(let p of points)remaining.delete(p);let eq=[];
 // Local annihilator obtained by enumerating coefficient words (local width <=8 here).
 for(let a=1;a<2**t.v.length;a++){tests++;if(directions.every(d=>parity(BigInt(a&d))===0)){let r=0n;for(let j=0;j<t.v.length;j++)if((a>>j)&1)r|=1n<<BigInt(t.v[j]);if(parity(BigInt(a&anchor)))r|=1n<<BigInt(n);eq=basisAdd(eq,r,n);if(eq===null)throw Error("cover")}}
 // Independently enumerate all local rows and check the piece equations.
 let pset=new Set(points);for(let w=0;w<2**t.v.length;w++){let glob=t.v.reduce((a,v,j)=>a|((BigInt((w>>j)&1))<<BigInt(v)),0n);let ok=eq.every(r=>parity(r&glob)===Number(r>>BigInt(n)));if(ok!==pset.has(w))throw Error("piece replay")}
 pieces.push({eq,points});
 }return {pieces,tests}
}
function subset(A,B,n){ // Sol(A) subset Sol(B)
 let mask=(1n<<BigInt(n))-1n;for(let b of B){let r=b;for(let a of A){let p=(a&mask)&-(a&mask);if(r&p)r^=a}if(r)return false}return true
}
function solveFrontier(f,n,cap=1500,transitionCap=150000){
 let C=f.map(t=>({...t,...affineCover(t,n)}));C.sort((a,b)=>a.pieces.length-b.pieces.length||b.v.length-a.v.length||a.v[0]-b.v[0]);
 let live=[[]],peak=1,trans=0,adds=0,dom=0,dup=0,inc=0,steps=[],coverTests=C.reduce((a,b)=>a+b.tests,0);
 for(let t of C){let next=new Map();for(let B of live)for(let p of t.pieces){if(++trans>transitionCap)return {status:"UNKNOWN",reason:"transition cap",peak,trans,adds,dom,dup,inc,steps,coverTests,pieceHistogram:hist(C)};let A=B;for(let r of p.eq){adds++;A=basisAdd(A,r,n);if(!A)break}if(!A){inc++;continue}let k=A.join(",");if(next.has(k)){dup++;continue}next.set(k,A);if(next.size>cap)return {status:"UNKNOWN",reason:"frontier cap",peak:Math.max(peak,next.size),trans,adds,dom,dup,inc,steps,coverTests,pieceHistogram:hist(C)}}
 // Exact containment prune; bounded small frontiers only, charge every test.
 let a=[...next.values()].sort((x,y)=>x.length-y.length),keep=[];for(let A of a){let contained=false;if(a.length<=128)for(let B of keep){dom++;if(subset(A,B,n)){contained=true;break}}if(!contained)keep.push(A)}
 live=keep;peak=Math.max(peak,live.length);steps.push({owners:t.owners,scope:t.v.length,rows:t.rows.length,pieces:t.pieces.length,live:live.length});if(!live.length)return {status:"UNSAT",peak,trans,adds,dom,dup,inc,steps,coverTests,pieceHistogram:hist(C)}
 }
 let A=live[0],w=0n,mask=(1n<<BigInt(n))-1n;for(let r of A)if(r>>BigInt(n))w|=(r&mask)&-(r&mask);if(!f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(Number((w>>BigInt(v))&1n)<<j),0))))throw Error("witness");return {status:"SAT",witness:w.toString(),peak,trans,adds,dom,dup,inc,steps,coverTests,pieceHistogram:hist(C)}
}

function projected(B,forget,n){
 let a=B.slice();for(let v of forget){let m=1n<<BigInt(v),i=a.findIndex(r=>r&m);if(i<0)continue;let p=a[i];a=a.filter((_,j)=>j!==i).map(r=>r&m?r^p:r)}let out=[];for(let r of a)out=basisAdd(out,r,n);return out
}
function frontierForget(f,n,cap=1500,transitionCap=150000){
 let C=f.map(t=>({...t,...affineCover(t,n)})),remain=new Map(),past=new Set();
 for(let t of C)for(let v of t.v)remain.set(v,(remain.get(v)||0)+1);
 let live=[{B:[],history:null}],peak=1,trans=0,adds=0,dom=0,dup=0,inc=0,steps=[],forgetCount=0,projectionCalls=0,maxBoundary=0,selectionTests=0;
 while(C.length){
 let best=0,score=Infinity;
 for(let i=0;i<C.length;i++){selectionTests++;let t=C[i],u=new Set([...past,...t.v]),w=0;for(let x of u)if((remain.get(x)||0)-(t.v.includes(x)?1:0)>0)w++;
 let q=100000*w+100*t.pieces.length-t.v.filter(v=>past.has(v)).length;if(q<score){score=q;best=i}}
 let t=C.splice(best,1)[0];for(let v of t.v){remain.set(v,remain.get(v)-1);past.add(v)}
 let forget=[...past].filter(v=>remain.get(v)===0);for(let v of forget)past.delete(v);forgetCount+=forget.length;maxBoundary=Math.max(maxBoundary,past.size);
 let next=new Map();
 for(let state of live)for(let p of t.pieces){
 if(++trans>transitionCap)return {status:"UNKNOWN",reason:"transition cap",peak,trans,adds,dom,dup,inc,forgetCount,projectionCalls,maxBoundary,selectionTests,steps};
 let A=state.B;for(let r of p.eq){adds++;A=basisAdd(A,r,n);if(!A)break}if(!A){inc++;continue}let B=projected(A,forget,n);projectionCalls++;let k=B.join(",");if(next.has(k)){dup++;continue}next.set(k,{B,history:{A,forget,prev:state.history}});if(next.size>cap)return {status:"UNKNOWN",reason:"frontier cap",peak:Math.max(peak,next.size),trans,adds,dom,dup,inc,forgetCount,projectionCalls,maxBoundary,selectionTests,steps}
 }
 let list=[...next.values()].sort((a,b)=>a.B.length-b.B.length),keep=[];
 for(let a of list){let contained=false;if(list.length<=128)for(let b of keep){dom++;if(subset(a.B,b.B,n)){contained=true;break}}if(!contained)keep.push(a)}
 live=keep;peak=Math.max(peak,live.length);steps.push({owners:t.owners,boundary:past.size,live:live.length,forget:forget.length});if(!live.length)return {status:"UNSAT",peak,trans,adds,dom,dup,inc,forgetCount,projectionCalls,maxBoundary,selectionTests,steps};
 }
 let vals=new Map();
 for(let h=live[0].history;h;h=h.prev){let A=h.A;for(let [v,b] of vals){let r=(1n<<BigInt(v))|(BigInt(b)<<BigInt(n));A=basisAdd(A,r,n);if(!A)throw Error("reverse extension")}
 let w=0n,mask=(1n<<BigInt(n))-1n;for(let r of A)if(r>>BigInt(n))w|=(r&mask)&-(r&mask);for(let v of h.forget)vals.set(v,Number((w>>BigInt(v))&1n))}
 let w=0n;for(let [v,b] of vals)w|=BigInt(b)<<BigInt(v);
 if(!f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(Number((w>>BigInt(v))&1n)<<j),0))))throw Error("forgotten witness");
 return {status:"SAT",witness:w.toString(),peak,trans,adds,dom,dup,inc,forgetCount,projectionCalls,maxBoundary,selectionTests,steps}
}

function hist(C){let h={};for(let t of C)h[t.pieces.length]=(h[t.pieces.length]||0)+1;return h}
function run(compile,corpus,registry){
 if(sha256("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha vectors");
 let native=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let cnf=corpus.instances.find(z=>z.id===id),r=registry.instances.find(z=>z.alias==="EB-"+id),g=compile(cnf),bytes=JSON.stringify(g.network)+"\n",hash=sha256(bytes);if(hash!==r.sha256||8*bytes.length!==r.N_bits||sha256(cnf.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");
 let a=normalized(g.network);verifyAdapter(g.network,a);if(a.bad)throw Error("DSU");let b=buckets(a.factors,a.n);let vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b);let f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))}));let result=frontierForget(f,vars.length);native.push({id:r.instance_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",normalized:a.n,initialFactors:a.factors.length,occupancyTests:a.checks,eliminated:b.trace.length,projectionTests:b.tests,projectionReplayTests:b.verify,traceHash:sha256(JSON.stringify(b.trace)+"\n"),chartHash:sha256(JSON.stringify(f)+"\n"),active:vars.length,factors:f.length,result})}
 let seed=27391,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};let controls={total:0,SAT:0,UNSAT:0,errors:0,bruteTests:0},growth=[];
 for(let z=0;z<160;z++){let n=4+z%4,f=[];for(let j=0;j<3+z%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);let rows=Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0);f.push({v,rows,owners:[j]})}let sat=false;for(let w=0;w<2**n;w++){controls.bruteTests++;if(f.every(t=>t.rows.includes(project(w,Array.from({length:n},(_,i)=>i),t.v))))sat=true}let r=frontierForget(f,n);controls.total++;controls[sat?"SAT":"UNSAT"]++;if(r.status!==(sat?"SAT":"UNSAT"))controls.errors++}
 // Connected growing paired affine systems. Global rank grows; one non-affine factor has two pieces.
 for(let n of [8,16,32,64,128])for(let unsat of [false,true]){let f=[];for(let i=0;i<n-1;i++)f.push({v:[i,i+1],rows:[0,3],owners:[i]});f.push({v:[0,1,n-1],rows:unsat?[1,2,4]:[0,1,2],owners:[n-1]});let r=frontierForget(f,n);if(r.status!==(unsat?"UNSAT":"SAT"))throw Error("growth");growth.push({n,unsat,status:r.status,peak:r.peak,trans:r.trans,pieces:r.pieceHistogram})}
 return {native,controls,growth}
}


// Independent high-pivot elimination over augmented equations; contradiction iff row 0=1.
let mergeAudits=0, auditXors=0, adapterChecks=0;
function independentBasis(rows,n){let M=new Map(),mask=(1n<<BigInt(n))-1n;for(let v of rows){while(v&mask){let p=(v&mask).toString(2).length-1;if(!M.has(p)){M.set(p,v);break}v^=M.get(p);auditXors++}if(!(v&mask)&&v)return null}return M}
function implies(A,r,n){let mask=(1n<<BigInt(n))-1n;while(r&mask){let p=(r&mask).toString(2).length-1;if(!A.has(p))return false;r^=A.get(p);auditXors++}return r===0n}
function verifyMerge(A,B,C,n){let X=independentBasis(A,n),Y=independentBasis(B,n),Z=independentBasis(C,n);if(!X||!Y||!Z||X.size!==Y.size||Z.size!==X.size-1||independentBasis([...A,...B],n)!==null||!C.every(r=>implies(X,r,n)&&implies(Y,r,n)))throw Error("independent coset audit");mergeAudits++}
function verifyAdapter(net,a){let P=net.types.length*4,adj=Array.from({length:P},()=>[]);let link=(u,v,s)=>{adj[u].push([v,s]);adj[v].push([u,s])};for(let [u,v,s] of net.edges)link(u,v,s);net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});let comp=new Int32Array(P).fill(-1),bit=new Uint8Array(P),n=0;for(let u=0;u<P;u++){if(comp[u]>=0)continue;comp[u]=n;let Q=[u];for(let q of Q)for(let [v,s] of adj[q]){adapterChecks++;if(comp[v]<0){comp[v]=n;bit[v]=bit[q]^s;Q.push(v)}else if(comp[v]!==n||bit[v]!=(bit[q]^s))throw Error("DFS parity")};n++}
 let fwd=new Map(),rev=new Map(),phase=new Map();for(let u=0;u<P;u++){let [r,b]=a.map[u],c=comp[u];if(fwd.has(c)&&(fwd.get(c)!==r||phase.get(c)!==(b^bit[u])))throw Error("component map");if(rev.has(r)&&rev.get(r)!==c)throw Error("component injectivity");fwd.set(c,r);rev.set(r,c);phase.set(c,b^bit[u]);adapterChecks++}if(n!==a.n)throw Error("dimension");
 let byOwner=new Map();for(let t of a.factors)for(let id of t.owners){if(byOwner.has(id))throw Error("duplicate owner");byOwner.set(id,t)}net.types.forEach((t,i)=>{if(t!=="B")return;let ports=a.map.slice(4*i,4*i+4),f=byOwner.get(i);if(!f||new Set(ports.map(x=>x[0])).size!==f.v.length||ports.some(([v])=>!f.v.includes(v)))throw Error("scope");for(let w=0;w<2**f.v.length;w++){let c=0;for(let [v,b] of ports)c+=((w>>f.v.indexOf(v))&1)^b;if((c===2)!==f.rows.includes(w))throw Error("B tuple");adapterChecks++}})}

function experiment(compile,corpus,registry){
 const mask=n=>(1n<<BigInt(n))-1n;
 const key=B=>B.join(",");
 function add(A,B,n){for(const r of B){A=basisAdd(A,r,n);if(!A)return null}return A}
 function hull(t,n){let B=[];if(!t.rows.length)return null;for(let a=1;a<2**t.v.length;a++){let q=parity(BigInt(a&t.rows[0]));if(t.rows.every(w=>parity(BigInt(a&w))===q)){let r=BigInt(q)<<BigInt(n);t.v.forEach((v,j)=>{if(a>>j&1)r|=1n<<BigInt(v)});B=basisAdd(B,r,n)}}return B}
 function order(f,n){let C=f.map(t=>({...t,...affineCover(t,n)})),remain=new Map(),past=new Set(),out=[],tests=0;for(let t of C)for(let v of t.v)remain.set(v,(remain.get(v)||0)+1);
 while(C.length){let best=0,score=Infinity;for(let i=0;i<C.length;i++){tests++;let t=C[i],u=new Set([...past,...t.v]),w=0;for(let x of u)if((remain.get(x)||0)-(t.v.includes(x)?1:0)>0)w++;let q=100000*w+100*t.pieces.length-t.v.filter(v=>past.has(v)).length;if(q<score){score=q;best=i}}
 let t=C.splice(best,1)[0];for(let v of t.v){remain.set(v,remain.get(v)-1);past.add(v)}let forget=[...past].filter(v=>remain.get(v)===0);for(let v of forget)past.delete(v);out.push({...t,forget,boundary:[...past]})}
 return {out,tests}}
 function merge(A,B,n){ // parallel distinct cosets with same canonical coefficient matrix
 let j=A.findIndex((r,i)=>r!==B[i]);if(j<0)return A;let P=A[j],C=[];for(let i=0;i<A.length;i++)if(i!==j){C=basisAdd(C,A[i]===B[i]?A[i]:A[i]^P,n);if(!C)throw Error("merge inconsistency")}verifyMerge(A,B,C,n);return C}
 function affine(O,n,mode,cap=1500){let live=[[]],peak=1,rawPeak=1,trans=0,merges=0,adds=0,lookAdds=0,domTests=0,steps=[],G=[];if(mode&1)for(let t of O){let H=hull(t,n);if(H===null||!(G=add(G,H,n)))return {status:"UNSAT",reason:"affine hull",trans,merges,steps}}
 for(let t of O){let next=new Map(),parallel=new Map();let L=(mode&1)?projected(G,Array.from({length:n},(_,i)=>i).filter(v=>!t.boundary.includes(v)),n):[];
 function insert(A){while(true){let k=key(A);if(next.has(k))return;let h=key(A.map(r=>r&mask(n)));if((mode&2)&&parallel.has(h)){let old=parallel.get(h);parallel.delete(h);next.delete(key(old));A=merge(A,old,n);merges++;continue}next.set(k,A);if(mode&2)parallel.set(h,A);rawPeak=Math.max(rawPeak,next.size);return}}
 for(let B of live)for(let p of t.pieces){if(++trans>150000)return {status:"UNKNOWN",reason:"trans cap",peak,rawPeak,trans,merges,adds,lookAdds,domTests,steps};adds+=p.eq.length;let A=add(B,p.eq,n);if(!A)continue;A=projected(A,t.forget,n);lookAdds+=L.length;A=add(A,L,n);if(A)insert(A);if(next.size>4*cap)return {status:"UNKNOWN",reason:"raw cap",peak,rawPeak,trans,merges,adds,lookAdds,domTests,steps}}
 let a=[...next.values()].sort((x,y)=>x.length-y.length),keep=[];for(let A of a){let sub=false;if(a.length<=128)for(let B of keep){domTests++;if(subset(A,B,n)){sub=true;break}}if(!sub)keep.push(A)}live=keep;peak=Math.max(peak,live.length);steps.push({owners:t.owners,live:live.length,boundary:t.boundary.length});if(!live.length)return {status:"UNSAT",peak,rawPeak,trans,merges,adds,lookAdds,domTests,steps};if(live.length>cap)return {status:"UNKNOWN",reason:"layer cap",peak,rawPeak,trans,merges,adds,lookAdds,domTests,steps}}
 return {status:"NONEMPTY",peak,rawPeak,trans,merges,adds,lookAdds,domTests,steps}}
 function scalar(O,n,cap=6000){let live=new Set([0n]),past=[],peak=1,trans=0,steps=[];for(let t of O){let scope=t.v.reduce((a,v)=>a|(1n<<BigInt(v)),0n),common=past.reduce((a,v)=>a|(1n<<BigInt(v)),0n)&scope,keep=t.boundary.reduce((a,v)=>a|(1n<<BigInt(v)),0n),rows=t.rows.map(w=>t.v.reduce((a,v,j)=>a|(BigInt(w>>j&1)<<BigInt(v)),0n)),next=new Set();for(let B of live)for(let r of rows){if(++trans>150000)return {status:"UNKNOWN",reason:"trans cap",peak,trans,steps};if((B&common)===(r&common)){next.add((B|r)&keep);if(next.size>cap)return {status:"UNKNOWN",reason:"state cap",peak:Math.max(peak,next.size),trans,steps}}}live=next;past=t.boundary;peak=Math.max(peak,live.size);steps.push({owners:t.owners,live:live.size});if(!live.size)return {status:"UNSAT",peak,trans,steps}}return {status:"NONEMPTY",peak,trans,steps}}
 // Independent truth-table check of the exact parallel-coset union, including 0-dimensional cases.
 let mergeChecks=0;for(let n=1;n<=4;n++){for(let a=1;a<2**n;a++)for(let b=1;b<2**n;b++){let A=add([], [BigInt(a),BigInt(b)],n),B=add([], [BigInt(a)|(1n<<BigInt(n)),BigInt(b)],n);if(!A||!B||key(A.map(r=>r&mask(n)))!==key(B.map(r=>r&mask(n))))continue;let C=merge(A,B,n);for(let w=0;w<2**n;w++){let sat=D=>D.every(r=>parity(r&BigInt(w))===Number(r>>BigInt(n)));if(sat(C)!==(sat(A)||sat(B)))throw Error("merge truth");mergeChecks++}}}
 let native=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(c),bytes=JSON.stringify(g.network)+"\n";if(sha256(bytes)!==r.sha256||bytes.length*8!==r.N_bits||sha256(c.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth "+id);
 let a=normalized(g.network);verifyAdapter(g.network,a);if(a.bad)throw Error("DSU");let physicalChecks=0;for(let [p,q,s] of g.network.edges){if(a.map[p][0]!==a.map[q][0]||(a.map[p][1]^a.map[q][1])!==s)throw Error("edge map");physicalChecks++}g.network.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++){if(key(a.map[4*i])!==key(a.map[4*i+j]))throw Error("E map");physicalChecks++}});
 let b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))})),O=order(f,vars.length);
 let arms=[scalar(O.out,vars.length),...Array.from({length:4},(_,i)=>affine(O.out,vars.length,i))];native.push({id:r.instance_id,short:r.short_id,N:r.N_bits,cnf:r.source_cnf,sourceMap:r.source_map_sha256,chartHash:sha256(JSON.stringify(f)+"\n"),traceHash:sha256(JSON.stringify(b.trace)+"\n"),physicalChecks,initialFactors:a.factors.length,occupancyTests:a.checks,eliminated:b.trace.length,projectionTests:b.tests,projectionReplay:b.verify,active:vars.length,orderTests:O.tests,orderHash:sha256(JSON.stringify(O.out.map(t=>t.owners))+"\n"),arms})}
 let seed=20261129,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16},controls={SAT:0,UNSAT:0,errors:0,tests:0},growth=[];
 for(let k=0;k<100;k++){let n=4+k%4,f=[];for(let j=0;j<3+k%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);f.push({v,rows:Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0),owners:[j]})}let hit=false;for(let w=0;w<2**n;w++){controls.tests++;if(f.every(t=>t.rows.includes(project(w,Array.from({length:n},(_,i)=>i),t.v))))hit=true}controls[hit?"SAT":"UNSAT"]++;let O=order(f,n).out;for(let mode=0;mode<4;mode++)if(affine(O,n,mode).status!==(hit?"NONEMPTY":"UNSAT"))controls.errors++;if(scalar(O,n).status!==(hit?"NONEMPTY":"UNSAT"))controls.errors++}
 // Growing hostile single frontier with independent parity choices; paired by contradictory last equation.
 for(let n of [8,16,32,64])for(let bad of [false,true]){let f=[];for(let i=0;i<n-1;i++)f.push({v:[i,i+1],rows:[0,3],owners:[i]});f.push({v:[0,n-1],rows:bad?[1,2]:[0,3],owners:[n-1]});let O=order(f,n).out;let z=affine(O,n,3);if(z.status!==(bad?"UNSAT":"NONEMPTY"))throw Error("growth");growth.push({n,bad,status:z.status,trans:z.trans,peak:z.peak})}
 return {native,controls,growth,mergeChecks,mergeAudits,auditXors,adapterChecks};
}
if(typeof module!=="undefined"&&require.main===module){let fs=require("fs"),s=fs.readFileSync(process.argv[3],"utf8"),compile=new Function(s.slice(s.indexOf("function compile"),s.indexOf("function auditLocal"))+"\nreturn compile")();console.log(JSON.stringify(experiment(compile,JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2));}
