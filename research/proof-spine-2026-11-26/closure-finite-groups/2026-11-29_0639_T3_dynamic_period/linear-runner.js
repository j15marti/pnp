
function experiment(compile,corpus,registry,normalize,buckets,sha256){
const bit=i=>1n<<BigInt(i), mask=v=>v.reduce((a,x)=>a|bit(x),0n), low=x=>x&-x;
const canon=(x,B,M)=>{for(const b of B){M.xor++;if(x&low(b))x^=b}return x};
function basis(xs,M){let B=[];for(let x of xs){x=canon(x,B,M);if(!x)continue;let p=low(x);B=B.map(b=>{M.xor++;return b&p?b^x:b});B.push(x);B.sort((a,b)=>low(a)<low(b)?-1:1)}return B}
function period(R,H,M,cap){if(!R.length)return {R,H};R=[...new Set(R.map(x=>canon(x,H,M)))];if(R.length%2||R.length===1)return {R,H};let S=new Set(R),ds=[];for(let b of R){let h=R[0]^b;if(!h)continue;let good=true;for(let x of R){if(M.period>=cap){M.periodCapped++;return {R,H}}M.period++;if(!S.has(x^h)){good=false;break}}if(good)ds.push(h)}H=basis(H.concat(ds),M);return {R:[...new Set(R.map(x=>canon(x,H,M)))],H}}
function tagged(gens,M){let B=[],kernel=[];for(let [k,a,b] of gens){for(let q of B){M.xor++;if(k&low(q[0])){k^=q[0];a^=q[1];b^=q[2]}}if(!k){kernel.push([a,b]);continue}B.push([k,a,b]);B.sort((x,y)=>low(x[0])<low(y[0])?-1:1)}return {B,kernel}}
function solve(k,B,M){let a=0n,b=0n;for(let q of B){M.xor++;if(k&low(q[0])){k^=q[0];a^=q[1];b^=q[2]}}return k?null:[a,b]}
function order(f){let rem=new Map(),past=0n;for(let t of f)for(let v of t.v)rem.set(v,(rem.get(v)||0)+1);let left=f.slice(),out=[],tests=0;while(left.length){let best=0,bestScore=Infinity;for(let j=0;j<left.length;j++){tests++;let t=left[j],s=0;for(let [v,k] of rem)if((past&bit(v)||t.v.includes(v))&&k-(t.v.includes(v)?1:0)>0)s++;let score=1000*s+t.rows.length;if(score<bestScore){bestScore=score;best=j}}let t=left.splice(best,1)[0];past|=mask(t.v);for(let v of t.v)rem.set(v,rem.get(v)-1);let next=0n;for(let [v,k] of rem)if(k>0&&past&bit(v))next|=bit(v);out.push({t,next});past=next}return {out,tests}}
function run(f,n,compress,cap=200000,rawCap=3500){let M={pairs:0,xor:0,period:0,periodCapped:0,peak:1,rawPeak:1,maxRank:0,orderTests:0,liftPairs:0,localRank:0,activatedRank:0,steps:0},O=order(f);M.orderTests=O.tests;let A={R:[0n],H:[]},old=0n,history=[],sizes=[];
for(let {t,next} of O.out){let tm=mask(t.v),ov=old&tm,rows=t.rows.map(w=>t.v.reduce((a,v,j)=>a|((w>>j&1)?bit(v):0n),0n)),B=compress?period(rows,[],M,cap):{R:rows,H:[]};M.localRank+=B.H.length;let join=(a,b)=>(a|(b&~ov))&next;let T=tagged(A.H.map(h=>[h&ov,h,0n]).concat(B.H.map(h=>[h&ov,0n,h])),M);let H=basis(T.kernel.map(([a,b])=>join(a,b)),M),S=new Set();
for(let a of A.R)for(let b of B.R){if(++M.pairs>cap)return {status:"UNKNOWN",reason:"pair cap",...M,sizes};let p=solve((a^b)&ov,T.B,M);if(!p)continue;S.add(canon(join(a^p[0],b^p[1]),H,M));M.rawPeak=Math.max(M.rawPeak,S.size);if(S.size>rawCap)return {status:"UNKNOWN",reason:"raw cap",...M,sizes}}
let C=compress?period([...S],H,M,cap):{R:[...S],H};M.activatedRank+=C.H.length-H.length;M.maxRank=Math.max(M.maxRank,C.H.length);M.peak=Math.max(M.peak,C.R.length);M.steps++;sizes.push([C.R.length,C.H.length]);history.push({A,B,old,tm,ov,next});if(!C.R.length)return {status:"UNSAT",...M,sizes};A=C;old=next}
let target=A.R[0],w=0n,shift=BigInt(n);
for(let j=history.length-1;j>=0;j--){let {A,B,old,tm,ov,next}=history[j];let key=(a,b)=>((a^b)&ov)|(((a|(b&~ov))&next)<<shift);let T=tagged(A.H.map(h=>[key(h,0n),h,0n]).concat(B.H.map(h=>[key(0n,h),0n,h])),M),got=false;outer:for(let a of A.R)for(let b of B.R){if(++M.liftPairs>cap)return {status:"UNKNOWN",reason:"lift cap",...M,sizes};let p=solve(key(a,b)^(target<<shift),T.B,M);if(!p)continue;let u=a^p[0],v=b^p[1];if(((u^v)&ov)!==0n||((u|(v&~ov))&next)!==target)throw Error("lift");w=(w&~(old|tm))|u|v;target=u;got=true;break outer}if(!got)throw Error("no lift")}
if(!f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(w&bit(v)?2**j:0),0))))throw Error("final witness");
return {status:"SAT",witness:String(w),...M,sizes}
}

function linear(f,n,dynamic,cap=200000,rawCap=3500){
let M={pairs:0,xor:0,period:0,periodCapped:0,peak:1,rawPeak:1,maxRank:0,orderTests:0,liftPairs:0,localRank:0,activatedRank:0,steps:0,dot:0,cutWidth:0,quotWidth:0},O=order(f);M.orderTests=O.tests;
function dot(x,y){M.dot++;let p=0n,z=x&y;while(z){p^=1n;z&=z-1n}return p}
let evals=(x,R)=>R.reduce((a,r,i)=>a|(dot(x,r)<<BigInt(i)),0n);
let F=O.out.map(({t})=>{let R=t.rows.map(w=>t.v.reduce((a,v,j)=>a|((w>>j&1)?bit(v):0n),0n));let P=period(R,[],M,cap);M.localRank+=P.H.length;let piv=mask([]);for(let h of P.H)piv|=low(h);let U=[];for(let v of t.v)if(!(bit(v)&piv)){let u=bit(v);for(let h of P.H)if(h&bit(v))u|=low(h);U.push(u)}return {U,R:[...new Set(R.map(x=>evals(x,U)))],t}});
function inter(A,B){let K=tagged(A.map(x=>[x,x,0n]).concat(B.map(x=>[x,0n,x])),M);return basis(K.kernel.map(x=>x[0]),M)}
let suf=Array(F.length+1);suf[F.length]=[];for(let i=F.length-1;i>=0;i--)suf[i]=basis(suf[i+1].concat(F[i].U),M);
let A={R:[0n],H:[]},pref=[],W=[],hist=[],sizes=[];
for(let i=0;i<F.length;i++){let {U,R}=F[i];pref=basis(pref.concat(U),M);let V=inter(pref,suf[i+1]);M.cutWidth=Math.max(M.cutWidth,V.length);let obs=W.concat(U),shift=BigInt(W.length);
let T=tagged(obs.map((x,j)=>[x,bit(j),0n]),M),constraints=T.kernel.map(x=>x[0]),proj=V.map(x=>{let z=solve(x,T.B,M);if(!z)throw Error("interface not contained");return z[0]});
let key=(a,b)=>evals(a|(b<<shift),constraints),out=(a,b)=>evals(a|(b<<shift),proj);
let L=tagged(A.H.map(h=>[key(h,0n),h,0n]),M),H=basis(L.kernel.map(([a,b])=>out(a,b)),M),S=new Set();
for(let a of A.R)for(let b of R){if(++M.pairs>cap)return {status:"UNKNOWN",reason:"pair cap",...M,sizes};let k=solve(key(a,b),L.B,M);if(!k)continue;S.add(canon(out(a^k[0],b),H,M));M.rawPeak=Math.max(M.rawPeak,S.size);if(S.size>rawCap)return {status:"UNKNOWN",reason:"raw cap",...M,sizes}}
let C=dynamic?period([...S],H,M,cap):{R:[...S],H};M.activatedRank+=C.H.length-H.length;M.peak=Math.max(M.peak,C.R.length);M.maxRank=Math.max(M.maxRank,C.H.length);M.quotWidth=Math.max(M.quotWidth,V.length-C.H.length);M.steps++;sizes.push([C.R.length,C.H.length,V.length]);hist.push({A,R,U,W,V,constraints,proj});if(!C.R.length)return {status:"UNSAT",...M,sizes};A=C;W=V}
let target=A.R[0],eq=[];
for(let j=hist.length-1;j>=0;j--){let {A,R,U,W,V,constraints,proj}=hist[j],sh=BigInt(W.length),klen=BigInt(constraints.length);
let key=(a,b)=>evals(a|(b<<sh),constraints)|(evals(a|(b<<sh),proj)<<klen);
let L=tagged(A.H.map(h=>[key(h,0n),h,0n]),M);let got=false;outer:for(let a of A.R)for(let b of R){if(++M.liftPairs>cap)return {status:"UNKNOWN",reason:"lift cap",...M,sizes};let d=solve(key(a,b)^(target<<klen),L.B,M);if(!d)continue;target=a^d[0];for(let [i,u] of U.entries())eq.push([u,Number(b>>BigInt(i)&1n)]);got=true;break outer}if(!got)throw Error("no linear lift")}
let z=tagged(eq.map(([a,b])=>[a,BigInt(b),0n]),M);if(z.kernel.some(x=>x[0]))throw Error("inconsistent lift");let w=0n;for(let row of z.B.slice().reverse())if((dot(w,row[0])^row[1])!==0n)w|=low(row[0]);
if(!f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+(w&bit(v)?2**j:0),0))))throw Error("linear witness");
return {status:"SAT",witness:String(w),...M,sizes};
}
function brute(f,n){for(let w=0;w<2**n;w++)if(f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+((w>>v&1)<<j),0))))return "SAT";return "UNSAT"}
let native=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let cnf=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(cnf),bytes=JSON.stringify(g.network)+"\n";if(sha256(bytes)!==r.sha256||8*bytes.length!==r.N_bits||sha256(cnf.dimacs)!==r.source_cnf.sha256||sha256(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("authentication");let a=normalize(g.network),b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((x,y)=>x-y),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))}));native.push({id:r.instance_id,N:r.N_bits,chartHash:sha256(JSON.stringify(f)+"\n"),traceHash:sha256(JSON.stringify(b.trace)+"\n"),runs:[linear(f,vars.length,false),linear(f,vars.length,true)],occupancy:a.checks,projection:b.tests,replay:b.verify})}
let seed=88121,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16},controls={SAT:0,UNSAT:0,errors:0,activated:0};
for(let z=0;z<150;z++){let n=4+z%4,f=[];for(let j=0;j<3+z%6;j++){let v=[];while(v.length<3){let x=rand()%n;if(!v.includes(x))v.push(x)}v.sort((a,b)=>a-b);f.push({v,rows:Array.from({length:8},(_,i)=>i).filter(()=>rand()%3!==0)})}let e=brute(f,n);controls[e]++;for(let mode of [false,true]){let r=linear(f,n,mode);if(r.status!==e)controls.errors++;if(mode)controls.activated+=r.activatedRank}}
return {native,controls};
}
if(require.main===module){const fs=require('fs'),p=fs.readFileSync(process.argv[4],'utf8'),c=fs.readFileSync(process.argv[3],'utf8');const compile=new Function(c.slice(c.indexOf('function compile'),c.indexOf('function auditLocal'))+'\nreturn compile')();const P=new Function(p.slice(p.indexOf('function sha256'),p.indexOf('function parity'))+'\nreturn {sha256,normalized,buckets}')();console.log(JSON.stringify(experiment(compile,JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[5],'utf8')),P.normalized,P.buckets,P.sha256),null,2))}
