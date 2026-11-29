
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
function brute(f,n){for(let w=0;w<2**n;w++)if(f.every(t=>t.rows.includes(t.v.reduce((a,v,j)=>a+((w>>v&1)<<j),0))))return "SAT";return "UNSAT"}

let tests=[];
for(let n of [2,4,8,16])for(let bad of [false,true]){
let clauses=Array.from({length:n},(_,i)=>[i+1,i+1,i+1]);if(bad)clauses.push([-1,-1,-1]);let dimacs="p cnf "+n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0\n").join(""),g=compile({nvars:n,dimacs}),bytes=JSON.stringify(g.network)+"\n",a=normalize(g.network),b=buckets(a.factors,a.n),vars=[...new Set(b.f.flatMap(t=>t.v))].sort((x,y)=>x-y),f=b.f.map(t=>({...t,v:t.v.map(x=>vars.indexOf(x))})),q=run(f,vars.length,true),z=run(f,vars.length,false),checks=0;
if(q.status!==(bad?"UNSAT":"SAT")||z.status!==q.status)throw Error("native control");
if(!bad){let vals=new Map(vars.map((x,i)=>[x,Number(BigInt(q.witness)>>BigInt(i)&1n)]));for(let j=b.trace.length-1;j>=0;j--){let t=b.trace[j],found=false;for(let v of [0,1]){vals.set(t.x,v);if(t.inputs.every(k=>k.rows.includes(k.v.reduce((s,x,i)=>s+((vals.get(x)||0)<<i),0)))){found=true;break}}if(!found)throw Error("bucket lift")}let bits=a.map.map(([x,v])=>(vals.get(x)||0)^v);for(let [x,y,v] of g.network.edges){checks++;if((bits[x]^bits[y])!==v)throw Error("edge lift")}for(let [i,t] of g.network.types.entries()){checks++;let z=bits.slice(4*i,4*i+4);if(t==="E"?z.some(x=>x!==z[0]):z.reduce((a,b)=>a+b,0)!==2)throw Error("vertex lift")}}
tests.push({n,bad,hash:sha256(bytes),N:bytes.length*8,chartHash:sha256(JSON.stringify(f)+"\n"),status:q.status,basePairs:z.pairs,quotPairs:q.pairs,liftChecks:checks,physicalPorts:a.map.length,occupancy:a.checks,projection:b.tests,replay:b.verify});
}
return tests;
}

if(require.main===module){const fs=require('fs'),p=fs.readFileSync(process.argv[3],'utf8'),c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf('function compile'),c.indexOf('function auditLocal'))+'\nreturn compile')();const P=new Function(p.slice(p.indexOf('function sha256'),p.indexOf('function parity'))+'\nreturn {sha256,normalized,buckets}')();console.log(JSON.stringify(experiment(compile,null,null,P.normalized,P.buckets,P.sha256),null,2))}
