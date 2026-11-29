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

const experiment=function experiment(compile,corpus,registry){
 function terminal(f,n,mode,cap=1500,guard=null){
 const mask=(1n<<BigInt(n))-1n,rhs=1n<<BigInt(n), low=r=>r&-r;
 const M={periodTests:0,periodReplay:0,annihilatorTests:0,coverTests:0,orderTests:0,suffixAdds:0,trans:0,adds:0,quotientXors:0,quotientCalls:0,mergeTests:0,merges:0,duplicates:0,peak:1,rawPeak:1,maxInterface:0,sumInterface:0,steps:0,historyNodes:0};
 const add=(B,r)=>{M.adds++;return basisAdd(B,r,n)};
 const reduce=(r,B)=>{for(const b of B)if(r&low(b&mask)){r^=b;M.quotientXors++}return r};
 function inter(A,V){M.quotientCalls++;let E=[],out=[];for(let a of A){let r=reduce(a&mask,V);for(let [b,c] of E)if(r&low(b)){r^=b;a^=c;M.quotientXors+=2}if(r){E.push([r,a]);E.sort((p,q)=>low(p[0])<low(q[0])?-1:1)}else{out=add(out,a);if(!out)throw Error("inconsistent projection")}}return out}
 function period(t){let m=t.v.length,rows=new Set(t.rows),P=[];for(let d=0;d<2**m;d++){let ok=true;for(let x of rows){M.periodTests++;if(!rows.has(x^d)){ok=false;break}}if(ok)P.push(d)}
 let W=[];for(let a=1;a<2**m;a++){let ok=true;for(let d of P){M.annihilatorTests++;if(parity(BigInt(a&d))){ok=false;break}}if(ok){let r=0n;for(let j=0;j<m;j++)if(a>>j&1)r|=1n<<BigInt(t.v[j]);W=add(W,r)}}
 let tags=new Map();for(let x=0;x<2**m;x++){let g=t.v.reduce((a,v,j)=>a|(BigInt(x>>j&1)<<BigInt(v)),0n),k=W.map(r=>parity(r&g)).join("");M.periodReplay++;if(tags.has(k)&&tags.get(k)!==rows.has(x))throw Error("period replay");tags.set(k,rows.has(x))}return W}
 if(f.some(t=>!t.rows.length))return {status:"UNSAT",...M};
 let C=f.map(t=>{let c=affineCover(t,n);M.coverTests+=c.tests;return {...t,...c,W:period(t)}}),order=[],remain=new Map(),past=new Set();
 if(guard!==null){let [v,b]=guard,t={v:[v],rows:[b],owners:[]},c=affineCover(t,n);M.coverTests+=c.tests;C.unshift({...t,...c,W:period(t)})}
 for(let t of C)for(let v of t.v)remain.set(v,(remain.get(v)||0)+1);
 while(C.length){let best=0,score=Infinity;for(let i=0;i<C.length;i++){M.orderTests++;let t=C[i],w=0;for(let x of new Set([...past,...t.v]))if((remain.get(x)||0)-(t.v.includes(x)?1:0)>0)w++;let q=100000*w+100*t.pieces.length-t.v.filter(v=>past.has(v)).length;if(q<score){score=q;best=i}}let t=C.splice(best,1)[0];for(let v of t.v){remain.set(v,remain.get(v)-1);past.add(v)}for(let v of past)if(!remain.get(v))past.delete(v);order.push(t)}
 let ws=t=>mode==="period"?t.W:t.v.map(v=>1n<<BigInt(v)),suffix=Array(order.length+1);suffix[order.length]=[];
 for(let i=order.length-1;i>=0;i--){let V=suffix[i+1];for(let r of ws(order[i])){M.suffixAdds++;V=add(V,r)}suffix[i]=V}
 let live=[{B:[],h:null}],prefix=[],widths=[];
 function merge(list){for(;;){let seen=new Set(),groups=new Map(),done=false;for(let i=0;i<list.length;i++){let A=list[i],exact=A.B.join(",");M.mergeTests++;if(seen.has(exact)){list.splice(i,1);M.duplicates++;done=true;break}seen.add(exact);let k=A.B.map(r=>String(r&mask)).join(",");if(groups.has(k)){let j=groups.get(k),B=list[j],d=A.B.findIndex((r,l)=>r!==B.B[l]),eq=[];for(let l=0;l<A.B.length;l++)if(l!==d){let r=A.B[l];if(r!==B.B[l])r^=A.B[d];eq=add(eq,r)}if(eq.length!==A.B.length-1||!subset(A.B,eq,n)||!subset(B.B,eq,n))throw Error("merge");list.splice(i,1);list.splice(j,1,{B:eq,h:{merge:[A,B]}});M.merges++;M.historyNodes++;done=true;break}groups.set(k,i)}if(!done)return list}}
 for(let i=0;i<order.length;i++){let t=order[i],V=suffix[i+1];for(let r of ws(t))prefix=add(prefix,r);let iw=inter(prefix,V).length;M.maxInterface=Math.max(M.maxInterface,iw);M.sumInterface+=iw;widths.push(iw);let next=new Map();
 for(let s of live)for(let p of t.pieces){if(++M.trans>150000)return {status:"UNKNOWN",reason:"transition cap",...M,widths};let A=s.B;for(let r of p.eq){A=add(A,r);if(!A)break}if(!A)continue;let B=inter(A,V),k=B.join(",");if(!next.has(k)){next.set(k,{B,h:{A,prev:s}});M.historyNodes++;}if(next.size>6000)return {status:"UNKNOWN",reason:"raw cap",...M,rawPeak:next.size,widths}}
 M.rawPeak=Math.max(M.rawPeak,next.size);live=merge([...next.values()]);M.peak=Math.max(M.peak,live.length);M.steps++;if(!live.length)return {status:"UNSAT",...M,widths};if(live.length>cap)return {status:"UNKNOWN",reason:"retained cap",...M,widths}}
 const join=(A,B)=>{for(let r of B){A=add(A,r);if(!A)return null}return A};let s=live[0],T=[];
 while(s.h){if(s.h.merge){let picked=false;for(let child of s.h.merge){let U=join(T,child.B);if(U){T=U;s=child;picked=true;break}}if(!picked)throw Error("merge lift")}else{T=join(T,s.h.A);if(!T)throw Error("join lift");s=s.h.prev}}
 let w=0n;for(let r of T)if(r&rhs)w|=low(r&mask);if(!f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(Number(w>>BigInt(v)&1n)<<j),0)))||guard!==null&&Number(w>>BigInt(guard[0])&1n)!==guard[1])throw Error("witness");return {status:"SAT",witness:String(w),...M,widths}
 }
 function brute(f,n){for(let w=0;w<2**n;w++)if(f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+((w>>v&1)<<j),0))))return "SAT";return "UNSAT"}
 function base(f,n){let nodes=0,visits=0;function dfs(v){nodes++;for(;;){let change=false;for(let t of f){let good=[];for(let w of t.rows){visits++;if(t.v.every((x,j)=>v[x]===-1||v[x]===(w>>j&1)))good.push(w)}if(!good.length)return false;for(let [j,x] of t.v.entries())if(v[x]===-1&&good.every(w=>(w>>j&1)===(good[0]>>j&1))){v[x]=good[0]>>j&1;change=true}}if(!change)break}let x=v.indexOf(-1);if(x<0)return true;for(let b of [0,1]){let u=v.slice();u[x]=b;if(dfs(u))return true}return false}return {status:dfs(Array(n).fill(-1))?"SAT":"UNSAT",nodes,visits}}
 let native=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let cnf=corpus.instances.find(z=>z.id===id),r=registry.instances.find(z=>z.alias==="EB-"+id),g=compile(cnf),bytes=JSON.stringify(g.network)+"\n",hash=sha256(bytes);if(hash!==r.sha256||8*bytes.length!==r.N_bits||sha256(cnf.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");let a=normalized(g.network),b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))}));let coord=terminal(f,vars.length,"coordinate"),per=terminal(f,vars.length,"period");let freq=vars.map((_,i)=>f.filter(t=>t.v.includes(i)).length),x=freq.indexOf(Math.max(...freq));let guards=per.status==="UNKNOWN"?[0,1].map(y=>terminal(f,vars.length,"period",1500,[x,y])):[];native.push({id:r.instance_id,N:r.N_bits,hash,chartHash:sha256(JSON.stringify(f)+"\n"),normalized:a.n,eliminated:b.trace.length,occupancy:a.checks,projection:b.tests,replay:b.verify,active:vars.length,coord,per,guardCarrier:vars[x],guards,baseline:base(f,vars.length)})}
 let seed=7719,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16},controls={SAT:0,UNSAT:0,errors:0,assignmentSpace:0},growth=[];
 for(let z=0;z<100;z++){let n=4+z%4,f=[];for(let j=0;j<3+z%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);let rows=Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0);f.push({v,rows,owners:[j]})}let expected=brute(f,n);controls[expected]++;controls.assignmentSpace+=2**n;for(let m of ["coordinate","period"])if(terminal(f,n,m).status!==expected)controls.errors++}
 for(let n of [4,8,16,32,64])for(let bad of [false,true]){let f=[];for(let i=0;i<n-1;i++)f.push({v:[2*i,2*i+1,2*i+2,2*i+3],rows:Array.from({length:16},(_,w)=>w).filter(w=>parity(BigInt(w))===0),owners:[i]});f.push({v:[0,1],rows:[0,3],owners:[n]},{v:[2*n-2,2*n-1],rows:bad?[1,2]:[0,3],owners:[n+1]});let c=terminal(f,2*n,"coordinate"),p=terminal(f,2*n,"period");if(p.status!==(bad?"UNSAT":"SAT")||c.status!==p.status)throw Error("growth");growth.push({n,bad,c:c.maxInterface,p:p.maxInterface,ct:c.trans,pt:p.trans,status:p.status})}
 return {native,controls,growth};
};
if(require.main===module){let fs=require('fs'),s=fs.readFileSync(process.argv[3],'utf8'),compile=new Function(s.slice(s.indexOf('function compile'),s.indexOf('function auditLocal'))+'\nreturn compile')();console.log(JSON.stringify(experiment(compile,JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),null,2))}
