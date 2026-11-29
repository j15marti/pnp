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
 let a=normalized(g.network);if(a.bad)throw Error("DSU");let b=buckets(a.factors,a.n);let vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b);let f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))}));let result=frontierForget(f,vars.length);native.push({id:r.instance_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",normalized:a.n,initialFactors:a.factors.length,occupancyTests:a.checks,eliminated:b.trace.length,projectionTests:b.tests,projectionReplayTests:b.verify,traceHash:sha256(JSON.stringify(b.trace)+"\n"),chartHash:sha256(JSON.stringify(f)+"\n"),active:vars.length,factors:f.length,result})}
 let seed=27391,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};let controls={total:0,SAT:0,UNSAT:0,errors:0,bruteTests:0},growth=[];
 for(let z=0;z<160;z++){let n=4+z%4,f=[];for(let j=0;j<3+z%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);let rows=Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0);f.push({v,rows,owners:[j]})}let sat=false;for(let w=0;w<2**n;w++){controls.bruteTests++;if(f.every(t=>t.rows.includes(project(w,Array.from({length:n},(_,i)=>i),t.v))))sat=true}let r=frontierForget(f,n);controls.total++;controls[sat?"SAT":"UNSAT"]++;if(r.status!==(sat?"SAT":"UNSAT"))controls.errors++}
 // Connected growing paired affine systems. Global rank grows; one non-affine factor has two pieces.
 for(let n of [8,16,32,64,128])for(let unsat of [false,true]){let f=[];for(let i=0;i<n-1;i++)f.push({v:[i,i+1],rows:[0,3],owners:[i]});f.push({v:[0,1,n-1],rows:unsat?[1,2,4]:[0,1,2],owners:[n-1]});let r=frontierForget(f,n);if(r.status!==(unsat?"UNSAT":"SAT"))throw Error("growth");growth.push({n,unsat,status:r.status,peak:r.peak,trans:r.trans,pieces:r.pieceHistogram})}
 return {native,controls,growth}
}

function plan(f,n){
 let C=f.map(t=>({...t,...affineCover(t,n)})),remain=new Map(),past=new Set(),order=[],selection=0;
 for(let t of C)for(let v of t.v)remain.set(v,(remain.get(v)||0)+1);
 while(C.length){let best=0,score=Infinity;for(let i=0;i<C.length;i++){selection++;let t=C[i],w=0;for(let x of new Set([...past,...t.v]))if((remain.get(x)||0)-(t.v.includes(x)?1:0)>0)w++;let q=100000*w+100*t.pieces.length-t.v.filter(v=>past.has(v)).length;if(q<score){score=q;best=i}}
 let t=C.splice(best,1)[0],before=[...past];for(let v of t.v){remain.set(v,remain.get(v)-1);past.add(v)}let forget=[...past].filter(v=>!remain.get(v));for(let v of forget)past.delete(v);order.push({...t,before,after:[...past],forget})}
 return {order,selection,coverTests:order.reduce((a,t)=>a+t.tests,0)}
}
function aff(order,n,merge,cap=1500,raw=6000){
 let live=[{B:[]}],peak=1,rawPeak=1,trans=0,adds=0,mergeTests=0,merges=0,dup=0,dom=0,steps=0,forgetTests=0,hashes=[],bit=1n<<BigInt(n),mask=bit-1n;
 const result=(status,reason,witness)=>({status,reason,witness,peak,rawPeak,trans,adds,mergeTests,merges,dup,dom,steps,forgetTests,hashes});
 for(let t of order){let next=new Map();
 for(let state of live)for(let p of t.pieces){if(++trans>150000)return result("UNKNOWN","transitions");let A=state.B;for(let r of p.eq){adds++;A=basisAdd(A,r,n);if(!A)break}if(!A)continue;forgetTests+=t.forget.length;let B=projected(A,t.forget,n),k=B.join(",");if(next.has(k)){dup++;continue}next.set(k,{B,A,prev:state,forget:t.forget});rawPeak=Math.max(rawPeak,next.size);if(next.size>raw)return result("UNKNOWN","raw states")}
 let list=[...next.values()];
 if(merge){let changed=true;while(changed){changed=false;let groups=new Map(),out=new Map();
 for(let s of list){let key=s.B.map(r=>r&mask).join(",");mergeTests++;let a=groups.get(key);if(!a){groups.set(key,s);continue}groups.delete(key);let i=a.B.findIndex((r,j)=>r!==s.B[j]);if(i<0)throw Error("duplicate merge");let B=[];for(let j=0;j<a.B.length;j++)if(j!==i){let r=a.B[j];if(r!==s.B[j])r^=a.B[i];B=basisAdd(B,r,n)}
 if(B.length!==a.B.length-1||!subset(a.B,B,n)||!subset(s.B,B,n))throw Error("symbolic merge replay");
 let z={B,children:[a,s]};out.set(B.join(","),z);merges++;changed=true}
 for(let s of groups.values())if(!out.has(s.B.join(",")))out.set(s.B.join(","),s);list=[...out.values()]}}
 list.sort((a,b)=>a.B.length-b.B.length);let keep=[];for(let a of list){let contained=false;if(list.length<=128)for(let b of keep){dom++;if(subset(a.B,b.B,n)){contained=true;break}}if(!contained)keep.push(a)}
 live=keep;steps++;peak=Math.max(peak,live.length);hashes.push(sha256(live.map(s=>s.B.join(",")).sort().join(";")));if(!live.length)return result("UNSAT");if(live.length>cap)return result("UNKNOWN","live states");
 }
 let vals=new Map(),s=live[0];while(s){if(s.children){let w=0n;for(let [v,b] of vals)w|=BigInt(b)<<BigInt(v);s=s.children.find(z=>z.B.every(r=>parity(r&w)===Number(r>>BigInt(n))));if(!s)throw Error("coset lift");continue}if(!s.A)break;let A=s.A;for(let [v,b] of vals){A=basisAdd(A,(1n<<BigInt(v))|(BigInt(b)<<BigInt(n)),n);if(!A)throw Error("lift")}let w=0n;for(let r of A)if(r&bit)w|=(r&mask)&-(r&mask);for(let v of s.forget)vals.set(v,Number((w>>BigInt(v))&1n));s=s.prev}
 let w=0n;for(let [v,b] of vals)w|=BigInt(b)<<BigInt(v);if(!order.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(Number((w>>BigInt(v))&1n)<<j),0))))throw Error("witness");return result("SAT",undefined,w.toString())
}
function scalar(order,cap=1500){let live=new Set([0n]),peak=1,trans=0,steps=0;for(let t of order){let next=new Set(),before=new Set(t.before),shared=t.v.filter(v=>before.has(v)),keep=t.after.reduce((a,v)=>a|(1n<<BigInt(v)),0n),rows=t.rows.map(r=>t.v.reduce((a,v,j)=>a|(BigInt((r>>j)&1)<<BigInt(v)),0n)),sm=shared.reduce((a,v)=>a|(1n<<BigInt(v)),0n);for(let a of live)for(let b of rows){if(++trans>150000)return {status:"UNKNOWN",reason:"transitions",peak,trans,steps};if(((a^b)&sm)===0n){next.add((a|b)&keep);if(next.size>cap)return {status:"UNKNOWN",reason:"states",peak:Math.max(peak,next.size),trans,steps}}}live=next;steps++;peak=Math.max(peak,live.size);if(!live.size)return {status:"UNSAT",peak,trans,steps}}return {status:"SAT",peak,trans,steps}}
function physical(w,vars,b,a,g){let vals=new Map(vars.map((v,i)=>[v,Number((BigInt(w)>>BigInt(i))&1n)]));for(let t of b.trace.slice().reverse()){let ok=false;for(let z=0;z<2;z++){vals.set(t.x,z);if(t.inputs.every(f=>f.rows.includes(f.v.reduce((s,v,i)=>s+((vals.get(v)||0)<<i),0)))){ok=true;break}}if(!ok)throw Error("bucket lift")}let p=a.map.map(([v,s])=>(vals.get(v)||0)^s);if(!g.network.edges.every(([i,j,s])=>(p[i]^p[j])===s)||!g.network.types.every((t,i)=>t==="E"?p.slice(i*4,i*4+4).every(x=>x===p[i*4]):p.slice(i*4,i*4+4).reduce((s,v)=>s+v,0)===2))throw Error("physical lift");return p.length}
function pilot(compile,corpus,reg){let out=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){let cnf=id==="SAT-CONTROL"?{nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"}:corpus.instances.find(z=>z.id===id),r=reg.instances.find(z=>z.alias==="EB-"+id),g=compile(cnf),bytes=JSON.stringify(g.network)+"\n",hash=sha256(bytes),mapHash=sha256(JSON.stringify(g.source_map)+"\n");if(r&&(hash!==r.sha256||8*bytes.length!==r.N_bits||sha256(cnf.dimacs)!==r.source_cnf.sha256||mapHash!==r.source_map_sha256))throw Error("auth");
 let a=normalized(g.network);if(a.bad)throw Error("DSU");let b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))})),p=plan(f,vars.length),x=scalar(p.order),y=aff(p.order,vars.length,false),z=aff(p.order,vars.length,true);if(z.status==="SAT")z.physicalPorts=physical(z.witness,vars,b,a,g);if(y.status==="SAT")y.physicalPorts=physical(y.witness,vars,b,a,g);
 out.push({id,hash,N:8*bytes.length,mapHash,cnfHash:sha256(cnf.dimacs),chartHash:sha256(JSON.stringify(f)+"\n"),traceHash:sha256(JSON.stringify(b.trace)+"\n"),normalized:a.n,earlyOccupancy:a.checks,eliminations:b.trace.length,projection:b.tests,replay:b.verify,active:vars.length,factors:f.length,selection:p.selection,coverTests:p.coverTests,order:p.order.map(t=>t.owners),scalar:x,affine:y,merged:z})}
 let controls={total:0,SAT:0,UNSAT:0,errors:0,merges:0},seed=52321,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 for(let j=0;j<120;j++){let n=4+j%4,f=[];for(let i=0;i<3+j%5;i++){let v=[];while(v.length<3){let k=rand()%n;if(!v.includes(k))v.push(k)}v.sort((a,b)=>a-b);f.push({v,rows:Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0),owners:[i]})}let p=plan(f,n),a=aff(p.order,n,true),b=scalar(p.order),sat=false;for(let w=0;w<2**n;w++)if(f.every(t=>t.rows.includes(t.v.reduce((a,v,i)=>a+(((w>>v)&1)<<i),0))))sat=true;controls.total++;controls[sat?"SAT":"UNSAT"]++;controls.merges+=a.merges;if(a.status!==(sat?"SAT":"UNSAT")||a.status!==b.status)controls.errors++}
 return {out,controls}
}


function reduction(f,n){
 let index=new Map(),coeff=[],mobius=0,xors=0,checks=0;
 for(let t of f){let a=Array(2**t.v.length).fill(1);for(let w of t.rows)a[w]=0;for(let i=0;i<t.v.length;i++)for(let w=0;w<a.length;w++)if(w&(1<<i)){a[w]^=a[w^(1<<i)];mobius++}let v=0n;for(let w=0;w<a.length;w++)if(a[w]){let key=t.v.filter((_,j)=>w&(1<<j)).join(",");if(!index.has(key))index.set(key,index.size);v|=1n<<BigInt(index.get(key))}coeff.push(v)}
 let B=new Map(),kept=[],removed=[];
 for(let i=0;i<f.length;i++){let a=coeff[i],c=1n<<BigInt(i);while(a){let p=a.toString(2).length-1;if(!B.has(p)){B.set(p,{a,c});kept.push(i);break}let b=B.get(p);a^=b.a;c^=b.c;xors++}
 if(!a){let support=[],r=0n;for(let j=0;j<=i;j++)if(c&(1n<<BigInt(j))){support.push(j);r^=coeff[j];checks++}if(r!==0n||!support.includes(i)||support.some(j=>j!==i&&!kept.includes(j)))throw Error("span");removed.push({i,parents:support.filter(j=>j!==i),owners:f[i].owners})}}
 return {kept,removed,mobius,xors,checks,monomials:index.size}
}
function dpll(f,n,cap=5000){
 let visits=0,nodes=0,closureRounds=0,first=null;
 function close(seed){let d=Array(n).fill(3);for(let [v,b] of seed)d[v]=1<<b;let change=true;while(change){change=false;closureRounds++;for(let t of f){let masks=t.v.map(()=>0),hit=false;for(let w of t.rows){visits++;if(!t.v.every((v,j)=>d[v]&(1<<((w>>j)&1))))continue;hit=true;for(let j=0;j<t.v.length;j++)masks[j]|=1<<((w>>j)&1)}if(!hit)return null;for(let j=0;j<t.v.length;j++){let v=t.v[j],p=d[v]&masks[j];if(p!==d[v]){d[v]=p;change=true}}}}return d}
 let occ=Array(n).fill(0);for(let t of f)for(let v of t.v)occ[v]++;
 function solve(seed){if(++nodes>cap)return {unknown:true};let d=close(seed);if(first===null)first=d?d.filter(x=>x!==3).length:-1;if(!d)return {no:true};let v=-1;for(let j=0;j<n;j++)if(d[j]===3&&(v<0||occ[j]>occ[v]))v=j;if(v<0)return {w:d.map(x=>x===2?1:0)};let l=solve([...seed,[v,0]]);if(l.unknown||l.w)return l;let r=solve([...seed,[v,1]]);if(r.unknown||r.w)return r;return {v,l,r}}
 let cert=solve([]),replayVisits=0,replayNodes=0;
 function check(c,seed){replayNodes++;let d=new Map(seed);let change=true;while(change){change=false;for(let t of f){let rows=[];for(let w of t.rows){replayVisits++;if(t.v.every((v,j)=>!d.has(v)||d.get(v)===((w>>j)&1)))rows.push(w)}if(!rows.length)return c.no===true;for(let j=0;j<t.v.length;j++){let v=t.v[j],b=(rows[0]>>j)&1;if(!d.has(v)&&rows.every(w=>((w>>j)&1)===b)){d.set(v,b);change=true}}}}if(c.no)return false;if(c.w)return f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(c.w[v]<<j),0)));if(c.v===undefined||d.has(c.v))return false;return check(c.l,[...d,[c.v,0]])&&check(c.r,[...d,[c.v,1]])}
 let status=cert.unknown?"UNKNOWN":cert.w?"SAT":"UNSAT",verified=status!=="UNKNOWN"&&check(cert,[]);if(status!=="UNKNOWN"&&!verified)throw Error("DPLL verification");
 return {status,first,nodes,visits,closureRounds,replayNodes,replayVisits,verified,cert}
}
function second(compile,corpus,reg){
 let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let cnf=corpus.instances.find(z=>z.id===id),r=reg.instances.find(z=>z.alias==="EB-"+id),g=compile(cnf),bytes=JSON.stringify(g.network)+"\n";if(sha256(bytes)!==r.sha256||8*bytes.length!==r.N_bits||sha256(cnf.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");let a=normalized(g.network),b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))})),d=dpll(f,vars.length),red=reduction(f,vars.length),p=plan(red.kept.map(i=>f[i]),vars.length),z=aff(p.order,vars.length,true);
 out.push({id:r.instance_id,N:r.N_bits,chartHash:sha256(JSON.stringify(f)+"\n"),traceHash:sha256(JSON.stringify(b.trace)+"\n"),guard:"EMPTY",root:"ROOT",reduction:red,order:p.order.map(t=>t.owners),newChartHash:sha256(JSON.stringify(red.kept.map(i=>f[i]))+"\n"),dpll:d,merged:z,selection:p.selection,coverTests:p.coverTests})}
 return out
}


function cnfFactors(c){let ls=c.dimacs.trimEnd().split("\n").slice(1).map(t=>t.trim().split(/\s+/).map(Number).slice(0,-1));return {ls,f:ls.map((l,i)=>{let v=[...new Set(l.map(x=>Math.abs(x)-1))].sort((a,b)=>a-b);return {v,rows:Array.from({length:2**v.length},(_,i)=>i).filter(w=>l.some(x=>((w>>v.indexOf(Math.abs(x)-1))&1)===(x>0?1:0))),owners:[i+1]}})}}
function feedback(ls,n){
 let scans=0,changes=0,collisions=0,rows=(bits)=>ls.map(l=>{let k=0,s=0;for(let x of l){scans++;if(bits[Math.abs(x)-1]===(x>0?1:0)){k++;s+=x>0?1:-1}}return {k,km:k%3,sm:((s%3)+3)%3}});
 let t=rows(Array(n).fill(1)),f=rows(Array(n).fill(0)),rails=Array.from({length:n},()=>[0n,0n]),railChecks=0;
 for(let i=0;i<ls.length;i++)for(let l of ls[i])rails[Math.abs(l)-1][l>0?0:1]|=1n<<BigInt(i);
 for(let j=0;j<n;j++)for(let i=0;i<ls.length;i++)for(let b=0;b<2;b++){railChecks++;if(Boolean((rails[j][b]>>BigInt(i))&1n)!==ls[i].includes((b?-1:1)*(j+1)))throw Error("rail")}
 let clauseTables=ls.map(l=>({satisfied:l.map(x=>[Math.abs(x),x>0?1:0]),falsified:l.map(x=>[Math.abs(x),x>0?0:1])})); // literal-wise descriptors, not asserting compatible variable assignments
 const loss=r=>r.filter(x=>!x.k).length,tie=r=>r.filter(x=>x.k&&x.sm===0).length;
 let arms=[];for(let mod of [false,true]){let bits=Array(n).fill(0),r=rows(bits),start=loss(r),moves=[],startScans=scans;while(true){let old=loss(r),best=null,lex=null;for(let i=0;i<n;i++){bits[i]^=1;let q=rows(bits),v=loss(q),s=tie(q);bits[i]^=1;if(v>=old)continue;if(!lex||v<lex.v)lex={i,v,s,q};if(!best||v<best.v||(mod&&v===best.v&&s<best.s))best={i,v,s,q}}if(!best)break;if(mod&&best.i!==lex.i)changes++;bits[best.i]^=1;r=best.q;moves.push(best.i+1)}
 arms.push({mod,start,end:loss(r),moves,scans:scans-startScans,verifiedSAT:loss(r)===0&&ls.every(l=>l.some(x=>bits[Math.abs(x)-1]===(x>0?1:0)))})}
 collisions=[...t,...f].filter(x=>x.k>0&&x.km===0).length;
 return {trueCount:t.map(x=>x.k),falseCount:f.map(x=>x.k),allTrueViolations:loss(t),allFalseViolations:loss(f),clauseTablesHash:sha256(JSON.stringify(clauseTables)),railChecks,railsHash:sha256(JSON.stringify(rails.map(t=>t.map(x=>x.toString(16))))),residueCollisions:collisions,changes,arms}
}
function controls(compile,corpus,registry){let cnf=[],growth=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id);if(sha256(c.dimacs)!==r.source_cnf.sha256||c.dimacs.length*8!==r.source_cnf.N_bits)throw Error("CNF auth");let {ls,f}=cnfFactors(c),b=dpll(f,c.nvars);cnf.push({id:r.source_cnf.instance_id,N:r.source_cnf.N_bits,baseline:b,feedback:feedback(ls,c.nvars)})}
 for(let n of [4,8,16,32])for(let no of [false,true]){
 let clauses=[];for(let i=1;i<n;i++)clauses.push([-i,i+1],[i,-(i+1)]);clauses.push(no?[n,1]:[-n,1],no?[-n,-1]:[n,-1]);let dimacs="p cnf "+n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0\n").join(""),g=compile({nvars:n,dimacs}),bytes=JSON.stringify(g.network)+"\n",a=normalized(g.network),b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))})),p=plan(f,vars.length),r=aff(p.order,vars.length,true);if(r.status!==(no?"UNSAT":"SAT"))throw Error("growth");let ports=r.status==="SAT"?physical(r.witness,vars,b,a,g):0;growth.push({n,no,sha:sha256(bytes),N:bytes.length*8,cnfHash:sha256(dimacs),dimacs,ports,active:vars.length,eliminated:b.trace.length,factors:f.length,projection:b.tests,replay:b.verify,status:r.status,peak:r.peak,trans:r.trans})}
 return {cnf,growth}
}

if(typeof module!=="undefined"&&require.main===module){let fs=require("fs"),s=fs.readFileSync(process.argv[3],"utf8"),compile=new Function(s.slice(s.indexOf("function compile"),s.indexOf("function auditLocal"))+"\nreturn compile")();console.log(JSON.stringify(controls(compile,JSON.parse(fs.readFileSync(process.argv[2],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2));}
