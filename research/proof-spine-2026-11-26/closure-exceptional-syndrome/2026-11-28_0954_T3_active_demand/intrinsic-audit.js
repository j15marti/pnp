module.exports = function audit(compiler,corpus,reg,peer){
const sha=s=>{const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let j=2;j*j<=n;j++)if(n%j===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)*4294967296)|0);K.push((Math.cbrt(n)*4294967296)|0)}}const rot=(x,n)=>(x>>>n)|(x<<(32-n));const w=new Int32Array(64);let len=s.length,blocks=Math.ceil((len+9)/64);for(let b=0;b<blocks;b++){for(let i=0;i<16;i++){let v=0;for(let j=0;j<4;j++){let x=b*64+i*4+j;v=(v<<8)|(x<len?s.charCodeAt(x):x===len?128:x>=blocks*64-4?((len*8)>>>((blocks*64-1-x)*8))&255:0)}w[i]=v}for(let i=16;i<64;i++){let a=w[i-15],z=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(z,17)^rot(z,19)^(z>>>10)))|0}let [a,c,d,e,f,g,h,k]=H;for(let i=0;i<64;i++){let t=(k+(rot(f,6)^rot(f,11)^rot(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0;let u=((rot(a,2)^rot(a,13)^rot(a,22))+((a&c)^(a&d)^(c&d)))|0;k=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}for(let i=0;i<8;i++)H[i]=(H[i]+[a,c,d,e,f,g,h,k][i])|0}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")};
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
const compile=new Function(compiler.replace('const fs=require("node:fs");','').split('if(process.argv[2]')[0]+";return compile;")();
const results=[];
const uniq=a=>[...new Set(a)].sort((a,b)=>a-b);
const word=(a,B)=>B.reduce((z,v,j)=>z+((a.get(v)||0)<<j),0);
for(const name of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){
const start=Date.now();const source=name==="SAT-CONTROL"?{id:name,nvars:3,dimacs:"p cnf 3 4\n1 2 3 0\n1 -2 3 0\n1 2 -3 0\n-1 2 3 0\n"}:JSON.parse(corpus).instances.find(x=>x.id===name);
const {network:g}=compile(source),raw=JSON.stringify(g)+"\n",id=sha(raw),N=8*raw.length,registry=JSON.parse(reg).instances.find(x=>x.alias==="EB-"+name);if(registry&&(id!==registry.sha256||N!==registry.N_bits||sha(source.dimacs)!==registry.source_cnf.sha256))throw Error("auth "+name);
const n=g.types.length*4,p=Array.from({length:n},(_,i)=>i),sg=new Uint8Array(n);
function find(x){if(p[x]!==x){const z=p[x];p[x]=find(z);sg[x]^=sg[z]}return p[x]}
function join(x,y,s){let a=find(x),b=find(y),t=sg[x]^sg[y]^s;if(a===b){if(t)throw Error("sign conflict");return}if(a>b){p[a]=b;sg[a]=t}else{p[b]=a;sg[b]=t}}
for(const [a,b,s] of g.edges)join(a,b,s);for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0);for(let i=0;i<n;i++)find(i);
const rm=new Map();let physical=0;
for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){physical++;let a=Array.from({length:4},(_,j)=>2*p[4*v+j]+sg[4*v+j]).sort((a,b)=>a-b);let b=a.map(x=>x^1).sort((a,b)=>a-b);if(b.join(",")<a.join(","))a=b;const k=a.join(",");if(!rm.has(k))rm.set(k,{a,owners:[]});rm.get(k).owners.push(v)}
const rows=[...rm.values()],occ=new Map();for(const r of rows)for(const v of r.a.map(x=>x>>1))occ.set(v,(occ.get(v)||0)+1);
const H=[...occ].filter(([v,k])=>k>2).map(([v])=>v).sort((a,b)=>a-b),hi=new Map(H.map((v,i)=>[v,i])),low=new Map(),rp=rows.map((_,i)=>i);
function rf(i){while(rp[i]!==i)i=rp[i];return i}
for(let i=0;i<rows.length;i++)for(const v of rows[i].a.map(x=>x>>1))if(!hi.has(v)){if(low.has(v))rp[rf(i)]=rf(low.get(v));else low.set(v,i)}
const comps=new Map();for(let i=0;i<rows.length;i++){let k=rf(i);if(!comps.has(k))comps.set(k,[]);comps.get(k).push(rows[i])}
let trials=0,checks=0,bucketMax=0,earlyForced=0;const T=[];
function evalRows(F,B,cap=18){if(B.length>cap)throw Error("bucket cap "+name+" "+B.length);let out=[];for(let w=0;w<2**B.length;w++){trials++;let a=new Map(B.map((v,j)=>[v,(w>>j)&1]));if(F.every(t=>{checks++;return t.set.has(word(a,t.B))}))out.push(w)}return out}
for(const rr of comps.values()){
const vs=uniq(rr.flatMap(r=>r.a.map(x=>x>>1))),B=vs.filter(v=>hi.has(v)),I=vs.filter(v=>!hi.has(v));let F=rr.map(r=>{let C=uniq(r.a.map(x=>x>>1)),set=new Set();for(let w=0;w<2**C.length;w++){trials++;if(r.a.reduce((z,l)=>z+(((w>>C.indexOf(l>>1))&1)^(l&1)),0)===2)set.add(w)}for(let j=0;j<C.length;j++)if(new Set([...set].map(w=>(w>>j)&1)).size===1)earlyForced++;return {B:C,set}});let rec=[];
const remaining=new Set(I);while(remaining.size){let v=[...remaining].sort((a,b)=>uniq(F.filter(t=>t.B.includes(a)).flatMap(t=>t.B)).length-uniq(F.filter(t=>t.B.includes(b)).flatMap(t=>t.B)).length||a-b)[0];remaining.delete(v);let A=F.filter(t=>t.B.includes(v));if(!A.length){rec.push({v,B:[],map:[[0,0]]});continue}let C=uniq(A.flatMap(t=>t.B)).filter(x=>x!==v);bucketMax=Math.max(bucketMax,C.length+1);let words=evalRows(A,C.concat(v)),map=new Map();for(const w of words){let q=w&((1<<C.length)-1);if(!map.has(q))map.set(q,(w>>C.length)&1)}rec.push({v,B:C,map:[...map]});F=F.filter(t=>!t.B.includes(v));F.push({B:C,set:new Set(map.keys())})}
const words=evalRows(F,B);let lifts=[];for(let w of words){let a=new Map(B.map((v,j)=>[v,(w>>j)&1]));for(let k=rec.length-1;k>=0;k--){let r=rec[k],q=word(a,r.B),b=new Map(r.map).get(q);if(b===undefined)throw Error("lift map");a.set(r.v,b)}if(!rr.every(r=>r.a.reduce((z,l)=>z+(a.get(l>>1)^(l&1)),0)===2))throw Error("bad lift");lifts.push(I.map(v=>a.get(v)))}T.push({B:B.map(v=>hi.get(v)),I,words,lifts,owners:rr.flatMap(r=>r.owners)});}
const make=(B,words)=>{const masks=B.map(()=>[0n,0n]);for(let k=0;k<words.length;k++)for(let j=0;j<B.length;j++)masks[j][(words[k]>>j)&1]|=1n<<BigInt(k);return {B,words,masks,all:(1n<<BigInt(words.length))-1n}};
const initial=T.map(t=>make(t.B,t.words)),h=H.length,pairMap=new Map();for(const t of T)for(let i=0;i<t.B.length;i++)for(let j=i+1;j<t.B.length;j++){let a=t.B[i],b=t.B[j],key=a+","+b;pairMap.set(key,(pairMap.get(key)||0)+1)}
const pairs=[...pairMap].map(([k,weight])=>({ab:k.split(",").map(Number),weight}));
function prop(tables,guard,counter,scalar=false){let D=new Uint8Array(h).fill(3);for(const [v,b] of guard)D[v]&=1<<b;let change=true;while(change){change=false;for(const t of tables){if(++counter.v>counter.cap)return {status:"UNKNOWN"};let support=new Uint8Array(t.B.length),ok=false;if(scalar){for(const w of t.words){counter.words=(counter.words||0)+1;if(t.B.every((v,j)=>D[v]&(1<<((w>>j)&1)))){ok=true;for(let j=0;j<t.B.length;j++)support[j]|=1<<((w>>j)&1)}}}else{let S=t.all;for(let j=0;j<t.B.length;j++){let d=D[t.B[j]];if(d!==3)S&=d===1?t.masks[j][0]:d===2?t.masks[j][1]:0n}ok=S!==0n;if(ok)for(let j=0;j<t.B.length;j++)support[j]=(S&t.masks[j][0]?1:0)|(S&t.masks[j][1]?2:0)}if(!ok)return {status:"NO"};for(let j=0;j<t.B.length;j++){let v=t.B[j],d=D[v]&support[j];if(!d)return {status:"NO"};if(d!==D[v]){D[v]=d;change=true}}}}return {status:"LIVE",D:[...D]}}
const root=prop(initial,[],{v:0,cap:1e6});if(root.status!=="LIVE")throw Error("unexpected root "+root.status);
function profile(eq){const par=Array.from({length:h},(_,i)=>i),s=new Uint8Array(h);function f(x){if(par[x]!==x){let y=par[x];par[x]=f(y);s[x]^=s[y]}return par[x]}let contradiction=false;for(const [a,b,c] of eq){let u=f(a),v=f(b),d=s[a]^s[b]^c;if(u===v){if(d)contradiction=true}else{par[u]=v;s[u]=d}}let reps=par.map((_,i)=>f(i));const dims=T.map(t=>new Set(t.B.map(i=>reps[i])).size);let cuts=[];const suffix=new Map();for(const t of T)for(const v of new Set(t.B.map(i=>reps[i])))suffix.set(v,(suffix.get(v)||0)+1);let seen=new Set();for(let k=0;k<T.length-1;k++){for(const v of new Set(T[k].B.map(i=>reps[i]))){seen.add(v);suffix.set(v,suffix.get(v)-1)}cuts.push([...seen].filter(v=>suffix.get(v)>0).length)}return {rank:h-new Set(reps).size,dims,cuts,maxDim:Math.max(0,...dims),sumDim:dims.reduce((a,b)=>a+b,0),maxCut:Math.max(0,...cuts),sumCut:cuts.reduce((a,b)=>a+b,0),contradiction,reps}}

const bit=j=>1n<<BigInt(j);
const parity=z=>{let b=0;while(z){z&=z-1n;b^=1}return b};
const ownerRows=new Map();for(const r of rows)for(const o of r.owners)ownerRows.set(o,r.a);
const R=T.map(t=>[...new Set(t.owners.map(o=>ownerRows.get(o)))]);
let events=0,cap=10000000;
function pay(n=1){events+=n;if(events>cap)throw Error("CAP")}
function basis(E){let M=new Map(),bad=false;for(const [mask,b0] of E){let z=mask,b=b0;for(let j=h-1;j>=0;j--)if(z&bit(j)){pay();if(!M.has(j)){M.set(j,[z,b]);z=0n;b=0;break}const [u,v]=M.get(j);z^=u;b^=v}if(!z&&b)bad=true}return {M,bad}}
function chart(E){let {M,bad}=basis(E);if(bad)return null;let a=Array(h).fill(0),u=Array(h).fill(0n);for(let j=0;j<h;j++){if(!M.has(j)){u[j]=bit(j);continue}let [z,b]=M.get(j);a[j]=b;for(let k=0;k<j;k++)if(z&bit(k)){pay();u[j]^=u[k];a[j]^=a[k]}}return {a,u,rank:M.size}}
function rank(A){let M=new Map();for(let z of A){while(z){pay();let k=z.toString(2).length-1;if(M.has(k))z^=M.get(k);else{M.set(k,z);break}}}return M.size}
function localDomain(t,C,reverse){let start=t.B.reduce((z,v,j)=>z+(C.a[v]<<j),0);let set=new Set([start]);let J=Array.from({length:h},(_,i)=>i);if(reverse)J.reverse();for(let k of J){let z=t.B.reduce((s,v,j)=>s+((C.u[v]&bit(k)?1:0)<<j),0);if(z){pay(set.size);for(let w of [...set])set.add(w^z)}}return set}
function charProfile(C,check=true){
 let local=[],periods=[];let full=0,active=0,characters=0,tagBits=0;
 let scopes=T.map(t=>{let s=0n;for(let v of t.B)s|=C.u[v];return s});
 // Tag each physical high carrier copy with equality to its first regional owner.
 let O=Array.from({length:h},()=>[]);T.forEach((t,i)=>t.B.forEach((v,j)=>O[v].push([i,j])));
 let tags=T.map(t=>t.B.map(()=>0n));for(let list of O)for(let k=1;k<list.length;k++){let [i,j]=list[0],[l,m]=list[k];tags[i][j]^=bit(tagBits);tags[l][m]^=bit(tagBits++)}
 let kVectors=[],dirs=[],intrinsicFull=[],intrinsicActive=[];
 for(let i=0;i<T.length;i++){let t=T[i],B=t.B;let f=rank(B.map(v=>C.u[v]));let columns=new Set(),freq=new Set();let rowCoeff=[];
 for(let rr of R[i]){let D=new Map();for(let l of rr){let v=hi.get(l>>1);if(v===undefined)continue;columns.add(v);let key=C.u[v];if(!key)continue;D.set(key,(D.get(key)||0)+((l&1)^C.a[v]?-1:1))}
 let A=[...D].filter(([k,c])=>c!==0);for(let [k] of A)freq.add(k);rowCoeff.push(A)}
 intrinsicFull.push(B.map(v=>C.u[v]));intrinsicActive.push([...freq]);let ar=rank([...columns].map(v=>C.u[v])),cr=rank([...freq]);full+=f;active+=ar;characters+=cr;
 // Directly check that each demand word is constant on the character fiber.
 let domain=localDomain(t,C,false), allowed=new Set(t.words), groups=new Map(),delta=new Set();
 for(let w of domain){pay(1+R[i].length);let demand=R[i].map(rr=>rr.reduce((s,l)=>{let v=hi.get(l>>1);if(v===undefined)return s;return s+(((w>>B.indexOf(v))&1)^(l&1))},0)).join(",");
 let old=groups.get(demand),ok=allowed.has(w);if(old!==undefined&&old!==ok)throw Error("demand fiber support");groups.set(demand,ok);
 }
 // Exact local translation invariance: inspect all possible shifts of the local affine direction domain.
 let origin=B.reduce((s,v,j)=>s+(C.a[v]<<j),0),per=[];
 for(let w of domain){let z=w^origin,valid=true;for(let rr of R[i]){let d=new Map();for(let l of rr){let v=hi.get(l>>1);if(v===undefined)continue;let j=B.indexOf(v);if(!((z>>j)&1))continue;let key=C.u[v];if(!key)continue;d.set(key,(d.get(key)||0)+(((l&1)^C.a[v])?-1:1))}pay(rr.length);if([...d.values()].some(x=>x!==0)){valid=false;break}}
 if(!valid)continue; // Verify demand and support directly for every local word.
 if(check)for(let w0 of domain){pay(1+R[i].length);if(!domain.has(w0^z)||allowed.has(w0)!==allowed.has(w0^z))throw Error("period support");for(let rr of R[i]){let d=0;for(let l of rr){let v=hi.get(l>>1);if(v===undefined)continue;let j=B.indexOf(v);d+=(((w0>>j)&1)^(l&1))-((((w0^z)>>j)&1)^(l&1))}if(d)throw Error("period demand")}}
 let tag=0n;for(let j=0;j<B.length;j++)if((z>>j)&1)tag^=tags[i][j];per.push(BigInt(z));if(tag)kVectors.push(tag);
 }
 if(rank(per)!==f-cr)throw Error("character kernel rank");
 let tagSpan=[];for(let w of domain){let z=w^origin,tag=0n;for(let j=0;j<B.length;j++)if((z>>j)&1)tag^=tags[i][j];tagSpan.push(tag)}dirs.push(tagSpan);
 if(f>cr)periods.push({region:i,owners:t.owners,ports:B.map(v=>H[v]),localRank:f,activeRank:ar,characterRank:cr,shifts:per.map(String)});
 local.push([f,ar,cr,domain.size,groups.size]);
 }
 // Fixed cut rank on full local tag spans, then quotient by sum of all verified periods.
 let K=new Map();for(let z of kVectors){while(z){pay();let k=z.toString(2).length-1;if(K.has(k))z^=K.get(k);else{K.set(k,z);break}}}
 function reduce(z){for(let k of [...K.keys()].sort((a,b)=>b-a))if(z&bit(k)){pay();z^=K.get(k)}return z}
 // Incremental prefix/suffix bases avoid quadratic enumeration of all tag words.
 function cutProfile(A){let pre=[],suf=[],M=new Map();function add(z){while(z){pay();let k=z.toString(2).length-1;if(M.has(k))z^=M.get(k);else{M.set(k,z);break}}}
 for(let a of A){for(let z of a)add(z);pre.push(M.size)}let total=M.size;M=new Map();for(let i=A.length-1;i>=0;i--){for(let z of A[i])add(z);suf[i]=M.size}return pre.slice(0,-1).map((r,i)=>r+suf[i+1]-total)}
 // Compress each local tag direction span to basis before cut computations.
 let dirs2=dirs.map(A=>{let M=new Map();for(let z of A){while(z){pay();let k=z.toString(2).length-1;if(M.has(k))z^=M.get(k);else{M.set(k,z);break}}}return [...M.values()]});
 let c1=cutProfile(dirs2),c2=cutProfile(dirs2.map(A=>A.map(reduce)));let fcut=cutProfile(intrinsicFull),acut=cutProfile(intrinsicActive);if(acut.some((w,i)=>w>fcut[i]))throw Error('intrinsic cut increase');
 return {globalRank:C.rank,full,active,characters,periodRegions:periods.length,periodRank:K.size,tagBits,maxCut:Math.max(0,...c1),quotientMaxCut:Math.max(0,...c2),cutsImproved:c1.filter((x,i)=>x>c2[i]).length,local,periods,intrinsic:{fullMax:Math.max(0,...fcut),activeMax:Math.max(0,...acut),improved:acut.filter((w,i)=>w<fcut[i]).length,fullCuts:fcut,activeCuts:acut,phi:h-C.rank+characters}};
}
function close(E,reverse=false){let equations=E.slice(),n=0;let trace=[];while(true){let C=chart(equations);if(!C)return {status:"NO",equations,trace};let added=0;let order=T.map((_,i)=>i);if(reverse)order.reverse();for(let i of order){let t=T[i],domain=localDomain(t,C,reverse),A=t.words.filter(w=>{pay();return domain.has(w)});if(!A.length)return {status:"NO",equations,trace,region:i};
 // Exact affine hull of allowed projected words, all masks in the bounded local scope.
 let first=A[0],cand=[];for(let z=1;z<2**t.B.length;z++){let b=parity(BigInt(z&first));let good=true;for(let w of A){pay();if(parity(BigInt(z&w))!==b){good=false;break}}if(!good)continue;let mask=0n;for(let j=0;j<t.B.length;j++)if((z>>j)&1)mask^=bit(t.B[j]);cand.push([mask,b])}
 let current=basis(equations);for(let e of cand){let z=e[0],b=e[1];for(let j=h-1;j>=0;j--)if(z&bit(j)){pay();if(current.M.has(j)){let [a,c]=current.M.get(j);z^=a;b^=c}else{current.M.set(j,[z,b]);equations.push(e);trace.push({region:i,eq:[String(e[0]),e[1]]});added++;break}}}
 // A contradiction from mixed region additions is resolved at the next exact chart recomputation.
 }
 if(!added)return {status:"LIVE",equations,trace,C};if(++n>h+1)throw Error("closure loop")
 }}
const st=events,early=close([]);const initialCost=events-st;
let rootProfile=early.status==="LIVE"?charProfile(early.C):null;
let resultsArms=[],parentAblation=[],sourceOnly=[];
if(early.status==="LIVE"){
 // Guarded complementary parity split. Discovery and independent replay use opposite region order.
 let rootE=early.equations,learn=[],status="UNKNOWN",attempts=0,refused=0,checks=0,spent=0,last=rootProfile;
 let candidates=pairs.map(({ab,weight})=>({ab,weight})).sort((a,b)=>b.weight-a.weight||a.ab[0]-b.ab[0]||a.ab[1]-b.ab[1]);
 // Bound to a small fixed pool, protected from consuming the whole experiment.
 for(let {ab:[a,b]} of candidates.slice(0,18)){if(events>4500000)break;let M=bit(a)^bit(b);let baseC=chart(rootE);if(baseC.u[a]===baseC.u[b])continue;let ct=events;let arms=[close(rootE.concat([[M,0]])),close(rootE.concat([[M,1]]))];attempts+=2;
 let bad=arms.map(x=>x.status==="NO");if(!bad[0]&&!bad[1]){refused++;spent+=events-ct;continue}
 // Both guards retained. A NO branch must replay with independently reversed regional sweep.
 for(let k=0;k<2;k++)if(bad[k]){let q=close(rootE.concat([[M,k]]),true);checks++;if(q.status!=="NO")throw Error("guard replay mismatch")}
 if(bad[0]&&bad[1]){status="UNSAT";sourceOnly.push({ports:[H[a],H[b]],both:true});break}
 let rhs=bad[0]?1:0;let e=[M,rhs];learn.push({ports:[H[a],H[b]],mask:String(M),rhs});rootE=rootE.concat([e]);let q=close(rootE);rootE=q.equations;if(q.status==="NO"){if(close(early.equations.concat(learn.map(e=>[BigInt(e.mask),e.rhs])),true).status!=="NO")throw Error("root replay");status="UNSAT";break}
 // Exact spectral refresh on every admitted contraction (all local projections and cut profile).
 last=charProfile(q.C);
 spent+=events-ct;
 }
 resultsArms.push({mode:"rank-guard-affine",status,attempts,refused,checks,learn,sourceOnly,spent,last});
 // A paid, protected exact baseline using the original explicit regional tables.
 let count={v:0,cap:400000},nodes=0;function rec(guard){nodes++;let t=prop(initial,guard,count);if(t.status==="NO")return {status:"UNSAT",proof:0};if(t.status==="UNKNOWN")return {status:"UNKNOWN"};let j=t.D.indexOf(3);if(j<0)return {status:"SAT",word:t.D.map(d=>d===2?1:0)};let a=rec(guard.concat([[j,0]]));if(a.status!=="UNSAT")return a;let b=rec(guard.concat([[j,1]]));if(b.status!=="UNSAT")return b;return {status:"UNSAT",proof:[j,a.proof,b.proof]}}
 let out=rec([]),verify={v:0,cap:400000,words:0};function replay(t,guard){if(t===0)return prop(initial.slice().reverse(),guard,verify,true).status==="NO";return replay(t[1],guard.concat([[t[0],0]]))&&replay(t[2],guard.concat([[t[0],1]]))}
 let witness=null;if(out.status==="UNSAT"&&!replay(out.proof,[]))throw Error("baseline replay");
 if(out.status==="SAT"){let vals=new Map(H.map((v,i)=>[v,out.word[i]]));for(let t of T){let w=t.B.reduce((s,v,j)=>s+(out.word[v]<<j),0),k=t.words.indexOf(w);if(k<0)throw Error("lift");t.I.forEach((v,j)=>vals.set(v,t.lifts[k][j]))}let x=Array.from({length:n},(_,i)=>(vals.get(p[i])||0)^sg[i]);if(!g.edges.every(([a,b,s])=>(x[a]^x[b])===s)||!g.types.every((t,v)=>t==="E"?x.slice(4*v,4*v+4).every(y=>y===x[4*v]):x.slice(4*v,4*v+4).reduce((a,b)=>a+b,0)===2))throw Error("native witness");witness=x.join("")}
 resultsArms.push({mode:"protected-exact",...out,nodes,visits:count.v,verify,witness});
}

// Independent local relation reconstruction from original normalized physical rows.
// No solver reference or peer proof used for this check.
let independent={words:0,visits:0,nodes:0};
function localCheck(t,rr,w){
 let B=t.B.map(v=>H[v]),vars=B.concat(t.I),pos=new Map(vars.map((v,j)=>[v,j]));
 let F=rr.map(r=>r.map(l=>[pos.get(l>>1),l&1]));
 let D=Array(vars.length).fill(3);B.forEach((_,j)=>D[j]=1<<((w>>j)&1));
 function rec(D){independent.nodes++;let ch=true;while(ch){ch=false;for(let row of F){independent.visits++;if(independent.visits>4000000)throw Error("independent local cap");let V=[...new Set(row.map(x=>x[0]))],sup=V.map(()=>0);let good=false;for(let z=0;z<2**V.length;z++){if(V.some((v,j)=>!(D[v]&(1<<((z>>j)&1)))))continue;if(row.reduce((s,[v,b])=>s+(((z>>V.indexOf(v))&1)^b),0)!==2)continue;good=true;V.forEach((v,j)=>sup[j]|=1<<((z>>j)&1))}
 if(!good)return false;V.forEach((v,j)=>{let q=D[v]&sup[j];if(q!==D[v]){D[v]=q;ch=true}})}}
 let j=D.indexOf(3);if(j<0)return true;for(let b of [1,0]){let q=D.slice();q[j]=1<<b;if(rec(q))return true}return false}
 return rec(D)
}
for(let i=0;i<T.length;i++){let t=T[i],A=new Set(t.words);for(let w=0;w<2**t.B.length;w++){independent.words++;if(localCheck(t,R[i],w)!==A.has(w))throw Error("independent local mismatch")}}
let peerResult=null;
if(name!=="SAT-CONTROL"){
 let raw=peer[name],q=JSON.parse(raw),P=q.evidence;
 if(q.instance_id!=="STRICT-EB4-v1:sha256:"+id||q.original_N_bits!==N||JSON.stringify(q.original_ids.representativePorts)!==JSON.stringify(H))throw Error("peer identity");
 const guard=[[H.indexOf(P.gauge),0]],guardRaw=JSON.stringify([[P.gauge,0]])+"\n",gid="GUARD-v1:sha256:"+sha(JSON.stringify(["PNP-GUARD-v1",q.instance_id,"EB-PORT-PINS-v1",sha(guardRaw)])+"\n");if(gid!==q.inner_guard)throw Error("guard ID");
 const peerHash=sha(raw),cl=P.accepted;
 const clauseTable=C=>{let B=uniq(C.map(l=>Math.abs(l)-1)),words=[];for(let w=0;w<2**B.length;w++)if(C.some(l=>((w>>B.indexOf(Math.abs(l)-1))&1)===(l>0?1:0)))words.push(w);return make(B,words)};
 function replayPeer(omit=-1,limit=cl.length){
 let tables=initial.slice(),accepted=[],c={v:0,cap:600000,words:0},rejected=[],terminal=false;
 for(let i=0;i<limit;i++){if(i===omit)continue;let C=cl[i],d=guard.concat(C.map(l=>[Math.abs(l)-1,l>0?0:1]));let p=prop(tables,d,c,true);if(p.status==="UNKNOWN")break;if(p.status!=="NO"){rejected.push(i);continue}tables.push(clauseTable(C));accepted.push(C);if(prop(tables,guard,c,true).status==="NO"){terminal=true;break}}
 return {accepted,rejected,terminal,c,tables}
 }
 // SCC or forced implication reachability, independent of the peer's reported alias list.
 function equations(A){let adj=Array.from({length:2*h},()=>[]),ix=l=>2*(Math.abs(l)-1)+(l>0?1:0),add=(a,b)=>adj[a].push(b);for(let C of [[-guard[0][0]-1],...A]){if(C.length===1){let a=ix(C[0]);add(a^1,a)}else{let a=ix(C[0]),b=ix(C[1]);add(a^1,b);add(b^1,a)}}
 let reach=adj.map((_,i)=>{let S=new Set([i]),Q=[i];for(let j=0;j<Q.length;j++)for(let b of adj[Q[j]]){pay();if(!S.has(b)){S.add(b);Q.push(b)}}return S});
 let E=[],bad=false,g=guard[0][0];for(let i=0;i<h;i++){if(reach[2*i].has(2*i+1)&&reach[2*i+1].has(2*i))bad=true;else if(i!==g){if(reach[2*i].has(2*i+1))E.push([bit(i)^bit(g),1]);if(reach[2*i+1].has(2*i))E.push([bit(i)^bit(g),0])}
 for(let j=0;j<i;j++)for(let b=0;b<2;b++){let v=2*j+b;if(reach[2*i].has(v)&&reach[v].has(2*i))E.push([bit(i)^bit(j),b])}}
 return {E,bad}
 }
 let a=replayPeer(-1,P.last.prefix),all=replayPeer();let e=equations(a.accepted);let term=all.terminal||equations(all.accepted).bad;
 let C=chart(e.E),prof=C?charProfile(C):null;
 // Parent removal controls, replay every retained clause and reject broken dependencies.
 let abl=[];for(let omit of [0,Math.max(0,P.last.prefix-1)]){let z=replayPeer(omit);let u=equations(z.accepted);abl.push({omit,clause:cl[omit],accepted:z.accepted.length,rejected:z.rejected,terminal:z.terminal||u.bad,c:z.c})}
 peerResult={peerHash,guardId:gid,guardRaw,sourceClauses:cl.length,prefixAccepted:a.accepted.length,prefixRejected:a.rejected,allAccepted:all.accepted.length,rejected:all.rejected,term,cPrefix:a.c,cAll:all.c,relations:e.E.map(([z,b])=>[String(z),b]),profile:prof,abl};
}
let liftControl=null;
if(name==="SAT-CONTROL"){
 // Find a nonzero demand-preserving period under a guarded affine chart.
 // Exact tag system includes one coordinate per cross-region copy agreement and the guard.
 // The guard cannot be dropped merely because each local projection is feasible.
 let tests=0,chosen=null,first=null;
 for(let {ab:[a,b]} of pairs){for(let rhs of [0,1]){tests++;let E=[[bit(a)^bit(b),rhs]],C=chart(E),pr=charProfile(C);if(pr.periodRank&&!first)first={E,C,pr,ports:[H[a],H[b]],rhs};if(pr.periodRank&&T.every(t=>t.words.some(w=>localDomain(t,C,false).has(w)))){chosen={E,C,pr,ports:[H[a],H[b]],rhs};break}}if(chosen)break}
 chosen=chosen||first;
 if(chosen){
 let {E,C,pr,ports,rhs}=chosen,owner=Array.from({length:h},()=>[]),tags=T.map(t=>t.B.map(()=>0n)),b=0;
 T.forEach((t,i)=>t.B.forEach((v,j)=>owner[v].push([i,j])));
 for(let o of owner)for(let k=1;k<o.length;k++){let [i,j]=o[0],[l,m]=o[k];tags[i][j]^=bit(b);tags[l][m]^=bit(b++)}
 let target=0n;for(let [mask,r] of E){for(let v=0;v<h;v++)if(mask&bit(v)){let [i,j]=owner[v][0];tags[i][j]^=bit(b)}if(r)target^=bit(b);b++}
 let tag=(i,w)=>tags[i].reduce((s,z,j)=>s^((w>>j)&1?z:0n),0n);
 let P=pr.periods.flatMap(t=>t.shifts.filter(z=>z!=="0").map(z=>({i:t.region,w:Number(z),z:tag(t.region,Number(z))})));
 let M=new Map();for(let j=0;j<P.length;j++){let z=P[j].z,s=bit(j);while(z){let k=z.toString(2).length-1;if(!M.has(k)){M.set(k,[z,s]);break}let [u,v]=M.get(k);z^=u;s^=v}}
 function reduce(z){let s=0n;for(let k of [...M.keys()].sort((a,b)=>b-a))if(z&bit(k)){let [u,v]=M.get(k);z^=u;s^=v}return [z,s]}
 let D=T.map((t,i)=>t.words.filter(w=>localDomain(t,C,false).has(w)));
 let dp=new Map([[0n,[]]]),transitions=0,peak=1;for(let i=0;i<D.length;i++){let next=new Map();for(let [z,L] of dp)for(let w of D[i]){transitions++;let q=z^reduce(tag(i,w))[0];if(!next.has(q))next.set(q,L.concat(w))}dp=next;peak=Math.max(peak,dp.size);if(dp.size>65536)throw Error("lift control cap")}
 let chosenWords=dp.get(reduce(target)[0]),status="UNSAT",witness=null,correctionCount=0;
 if(chosenWords){let z=target;chosenWords.forEach((w,i)=>z^=tag(i,w));let [res,s]=reduce(z);if(res)throw Error("quotient discrepancy");
 for(let j=0;j<P.length;j++)if(s&bit(j)){chosenWords[P[j].i]^=P[j].w;correctionCount++}
 let vals=new Map();for(let i=0;i<T.length;i++){let t=T[i],w=chosenWords[i],k=t.words.indexOf(w);if(k<0)throw Error("local quotient lift");for(let j=0;j<t.B.length;j++){let v=H[t.B[j]],y=(w>>j)&1;if(vals.has(v)&&vals.get(v)!==y)throw Error("external tag disagreement");vals.set(v,y)}t.I.forEach((v,j)=>vals.set(v,t.lifts[k][j]))}
 if((vals.get(ports[0])^vals.get(ports[1]))!==rhs)throw Error("nonlocal guard lost");
 let x=Array.from({length:n},(_,i)=>(vals.get(p[i])||0)^sg[i]);if(!g.edges.every(([a,b,s])=>(x[a]^x[b])===s)||!g.types.every((t,v)=>t==="E"?x.slice(4*v,4*v+4).every(y=>y===x[4*v]):x.slice(4*v,4*v+4).reduce((a,b)=>a+b,0)===2))throw Error("physical quotient lift");status="SAT";witness=x.join("")}
 liftControl={tests,ports,rhs,profile:pr,status,correctionCount,transitions,peak,witness}
 }else liftControl={tests,status:"NO-PERIOD"}
}
results.push({name,id,N,cnfId:sha(source.dimacs),cnfN:8*source.dimacs.length,original_ids:{vertices:[0,g.types.length-1],ports:[0,n-1],edges:[0,g.edges.length-1]},H,regions:T.length,bucketMax,trials,checks,earlyForced,rootForced:root.D.filter(x=>x!==3).length,independent,peerResult,liftControl,initialCost,earlyRank:early.equations.length,rootProfile,arms:resultsArms,events,elapsed_ms:Date.now()-start});
}
return results
};