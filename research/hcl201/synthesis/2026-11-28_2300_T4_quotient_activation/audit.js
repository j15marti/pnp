// node audit.js compile.js benchmarks.json instance-registry-v1.json period-evidence.json k5-certificate.json
function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break;}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0);}}let n=s.length,L=((n+9+63)>>6)<<6,b=new Uint8Array(L);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);b[n]=128;let bits=n*8;for(let i=0;i<8;i++){b[L-1-i]=bits%256;bits=Math.floor(bits/256);}let w=new Int32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));for(let i=0;i<L;i+=64){for(let j=0;j<16;j++)w[j]=(b[i+4*j]<<24)|(b[i+4*j+1]<<16)|(b[i+4*j+2]<<8)|b[i+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0;}let[a,c,d,e,f,g,h,z]=H;for(let j=0;j<64;j++){let t=(z+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;z=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0;}[a,c,d,e,f,g,h,z].forEach((v,j)=>H[j]=(H[j]+v)|0);}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");}
function norm(g){
 const n=g.types.length*4, p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),z=new Int32Array(n).fill(1);let finds=0,joins=0;
 function f(i){let t=0;while(p[i]!==i){t^=s[i];i=p[i];finds++}return [i,t]}
 function u(i,j,t){joins++;let[a,b]=f(i),[c,d]=f(j);if(a===c)return (b^d)===t;if(z[a]<z[c]){let tmp=a;a=c;c=tmp}p[c]=a;s[c]=b^d^t;z[a]+=z[c];return true}
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)if(!u(4*i,4*i+j,0))return {bad:true};
 for(const[a,b,t]of g.edges)if(!u(a,b,t))return{bad:true};
 const ids=new Map(),rows=[],owners=[];
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let r=[];for(let j=0;j<4;j++){let[a,t]=f(4*i+j);if(!ids.has(a))ids.set(a,ids.size);r.push([ids.get(a),t])}rows.push(r);owners.push(i)}
 return {n:ids.size,rows,owners,ids:[...ids.keys()],finds,joins};
}

function ternary(n,rows,extra=[]){
 let mat=rows.map(r=>{let a=new Uint8Array(n);for(const[i,s]of r)a[i]=(a[i]+(s?2:1))%3;return a});for(const[i,j,t]of extra){let a=new Uint8Array(n);a[i]=1;a[j]=t?1:2;mat.push(a)}
 let piv=[],k=0,ops=0;for(let j=0;j<n;j++){let i=k;while(i<mat.length&&!mat[i][j])i++;if(i===mat.length)continue;[mat[k],mat[i]]=[mat[i],mat[k]];let a=mat[k];if(a[j]===2)for(let t=j;t<n;t++){a[t]=(2*a[t])%3;ops++}for(let r=0;r<mat.length;r++)if(r!==k&&mat[r][j]){let b=mat[r],c=3-b[j];for(let t=j;t<n;t++){b[t]=(b[t]+c*a[t])%3;ops++}}piv.push(j);k++}
 const ps=new Set(piv),free=Array.from({length:n},(_,i)=>i).filter(i=>!ps.has(i)),d=free.length,F=Array.from({length:n},()=>new Uint8Array(d));for(let i=0;i<d;i++)F[free[i]][i]=1;for(let r=0;r<k;r++)for(let j=0;j<d;j++)F[piv[r]][j]=(3-mat[r][free[j]])%3;return{F,rank:k,d,ops};
}

function projective(n,rows,maxRounds=12){
 let extras=[],certs=[],counters=[],keys=new Set();const p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);
 function f(i){let t=0;while(p[i]!==i){t^=s[i];i=p[i]}return[i,t]}
 function admit(i,j,t){let[a,b]=f(i),[c,d]=f(j);if(a===c)return (b^d)===t?0:-1;p[c]=a;s[c]=b^d^t;extras.push([i,j,t]);return 1}
 function canon(a){let first=a.find(x=>x);if(!first)return null;let b=first===1?a:a.map(x=>2*x%3);return [String.fromCharCode(...b),first-1,b]}
 for(let round=0;round<maxRounds;round++){let {F,rank,d,ops}=ternary(n,rows,extras),M=new Map(),L=[],start=extras.length,pairs=0,triples=0;let result=null;
  for(let i=0;i<n;i++){let c=canon(F[i]);if(!c){certs.push({round,kind:"zero",i});result="UNSAT";break}let [key,t,v]=c;if(M.has(key)){let b=M.get(key),r=admit(i,b.i,t^b.t);if(r){certs.push({round,kind:"parallel",i,j:b.i,t:t^b.t});if(r<0){result="UNSAT";break}}}else{let e={i,t,v};M.set(key,e);L.push(e)}}
  if(!result)outer:for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){pairs++;let A=L[a],B=L[b],plus=canon(A.v.map((x,k)=>(x+B.v[k])%3)),minus=canon(A.v.map((x,k)=>(x+2*B.v[k])%3));let C=plus&&M.get(plus[0]),D=minus&&M.get(minus[0]);if(C&&D){certs.push({round,kind:"four-line",i:A.i,j:B.i,k:C.i,l:D.i,scales:[A.t,B.t,C.t,D.t],sumScale:plus[1],diffScale:minus[1]});result="UNSAT";break outer}
   if(C||D){triples++;let e=C||D,sg=C?0:1,q=C?plus:minus;
    // canonical A value = (-1)^A.t X_A, similarly B. Nonzero A +/- B enforces A = +/- B. Then canonical sum equals -A, and actual C scales by e.t XOR q[1].
    let rel=A.t^B.t^sg,r=admit(A.i,B.i,rel),rel2=A.t^e.t^q[1]^1,h=admit(A.i,e.i,rel2);if(r||h)certs.push({round,kind:"three-line",i:A.i,j:B.i,k:e.i,sign:sg,relations:[[A.i,B.i,rel],[A.i,e.i,rel2]],added:[r,h],scales:[A.t,B.t,e.t],sumScale:q[1]});if(r<0||h<0){result="UNSAT";break outer}
   }}
  counters.push({round,rank,nullity:d,distinct:L.length,pairs,triples,ops,admitted:extras.length-start});if(result)return {result,extras,certs,counters};if(extras.length===start)return {result:"UNKNOWN",extras,certs,counters}
 }
 return {result:"UNKNOWN",extras,certs,counters};
}

function tableSolve(n,rows,extra=[],reverse=false,cap=20000){
 let factors=[],seen=new Set(),rowChecks=0,joins=0,scans=0,nodes=0,elims=0;let trace=[];
 function add(v,R){let k=v.join(",")+":"+R.join(",");if(!seen.has(k)){seen.add(k);factors.push({v,R})}}
 function factor(r,quota){let v=[...new Set(r.map(x=>x[0]))].sort((a,b)=>a-b),R=[];for(let w=0;w<2**v.length;w++){rowChecks++;if(r.reduce((t,[i,s])=>t+(((w>>v.indexOf(i))&1)^s),0)===quota)R.push(w)}add(v,R)}
 for(let r of rows)factor(r,2);for(const[i,j,t]of extra){let v=i===j?[i]:[i,j].sort((a,b)=>a-b),R=[];for(let w=0;w<2**v.length;w++)if((((w>>v.indexOf(i))^(w>>v.indexOf(j)))&1)===t)R.push(w);add(v,R)}
 if(factors.some(f=>!f.R.length))return {result:"UNSAT",nodes,elims,joins,rowChecks,scans};
 // global complement gauge; all input rows and extra equalities invariant under complement.
 if(n)add([0],[0]);
 let active=new Set(factors.flatMap(f=>f.v));
 for(;;){let best=null;for(let x of active){let fs=factors.filter(f=>f.v.includes(x));let v=[...new Set(fs.flatMap(f=>f.v))].sort((a,b)=>a-b);scans+=factors.length;if(v.length<=5&&(!best||v.length<best.v.length||(v.length===best.v.length&&(reverse?x>best.x:x<best.x))))best={x,v,fs}}if(!best)break;let{x,v,fs}=best,R=[],wit=new Map(),nv=v.filter(y=>y!==x);
  for(let w=0;w<2**v.length;w++){let ok=true;for(let f of fs){joins++;let z=0;for(let j=0;j<f.v.length;j++)z|=((w>>v.indexOf(f.v[j]))&1)<<j;if(!f.R.includes(z)){ok=false;break}}if(ok){let q=0;for(let j=0;j<nv.length;j++)q|=((w>>v.indexOf(nv[j]))&1)<<j;if(!wit.has(q)){wit.set(q,(w>>v.indexOf(x))&1);R.push(q)}}}
  if(!R.length)return {result:"UNSAT",nodes,elims,joins,rowChecks,scans};factors=factors.filter(f=>!fs.includes(f));if(nv.length&&R.length<2**nv.length)factors.push({v:nv,R});trace.push({x,nv,wit});active.delete(x);elims++;
 }
 function search(a){if(++nodes>cap)return null;let changes=true;while(changes){changes=false;let scores=new Map();for(let f of factors){let R=f.R.filter(w=>{scans++;return f.v.every((x,j)=>a[x]<0||a[x]===((w>>j)&1))});if(!R.length)return false;for(let j=0;j<f.v.length;j++){let x=f.v[j];if(a[x]>=0)continue;let v=(R[0]>>j)&1;if(R.every(w=>((w>>j)&1)===v)){a[x]=v;changes=true}}}}
  let counts=new Map();for(let f of factors)for(let x of f.v)if(a[x]<0)counts.set(x,(counts.get(x)||0)+1);if(!counts.size)return a;let x=[...counts].sort((a,b)=>b[1]-a[1]||(reverse?b[0]-a[0]:a[0]-b[0]))[0][0];for(let t of [0,1]){let b=a.slice();b[x]=t;let r=search(b);if(r===null||r!==false)return r}return false;
 }
 let r=search(new Int8Array(n).fill(-1));if(r&&r!==false){for(let x of active)if(r[x]<0)r[x]=0;for(let i=trace.length-1;i>=0;i--){let {x,nv,wit}=trace[i],w=0;for(let j=0;j<nv.length;j++)w|=r[nv[j]]<<j;r[x]=wit.get(w)}for(let i=0;i<n;i++)if(r[i]<0)r[i]=0;if(!rows.every(row=>row.reduce((t,[i,s])=>t+(r[i]^s),0)===2)||!extra.every(([i,j,t])=>(r[i]^r[j])===t))throw Error("witness");}
 return {result:r===false?"UNSAT":r===null?"UNKNOWN":"SAT",nodes,elims,joins,rowChecks,scans,witness:r&&r!==false?[...r]:undefined};
}


function quotient(factors,target,cap=16384,repeat=true){
 const B=new Map(),stages=[],active=new Set(factors.map((_,i)=>i)),cost={reductions:0,xors:0,passes:0,tests:0,dpTransitions:0,peakStates:0,reconstructChecks:0},piv=x=>x.toString(2).length-1;
 function reduce(x,b=B){cost.reductions++;while(x){let k=piv(x);if(!b.has(k)){// a missing high pivot cannot prevent eliminating lower existing pivots
 let y=x;for(let j of [...b.keys()].sort((a,b)=>b-a))if((y>>BigInt(j))&1n){y^=b.get(j);cost.xors++}return y
 }x^=b.get(k);cost.xors++}return x}
 function insert(x,b=B){x=reduce(x,b);if(!x)return false;b.set(piv(x),x);return true}
 const refs=factors.map(s=>s[0]);if(factors.some(s=>!s.length))return {status:"UNSAT",reason:"empty factor",cost};
 const D=factors.map((s,i)=>[...new Set(s.map(x=>x^refs[i]))]);let t=refs.reduce((x,y)=>x^y,target),initialRank=0,initialAffine=0;
 function admit(i){let Q=[...new Set(D[i].map(x=>reduce(x)))],R=new Map();for(let x of Q)insert(x,R);cost.tests++;if(BigInt(Q.length)!==(1n<<BigInt(R.size)))return false;
  const before=new Map(B);for(let x of D[i])insert(x);stages.push({i,before,rank:R.size});active.delete(i);return true}
 // First pass tests each factor against the EMPTY space, then admits all initial affine factors.
 const first=[];for(let i of active){let R=new Map();for(let x of D[i])insert(x,R);if(BigInt(D[i].length)===(1n<<BigInt(R.size)))first.push(i)}initialAffine=first.length;for(let i of first)admit(i);initialRank=B.size;
 if(repeat){let changed=true;while(changed){changed=false;cost.passes++;for(let i of [...active])if(admit(i))changed=true}}
 const Q=[...active].map(i=>({i,values:[...new Set(D[i].map(x=>reduce(x)))]})),rank=new Map();for(let q of Q)for(let x of q.values)insert(x,rank);
 let rt=reduce(t),remainder=reduce(rt,rank),metrics={initialAffine,initialRank,absorbed:stages.length,absorbedRank:B.size,residualFactors:Q.length,residualRank:rank.size,stageIds:stages.map(s=>s.i),stageRanks:stages.map(s=>s.rank)};
 if(remainder)return {status:"UNSAT",reason:"target outside residual span",metrics,cost};
 const dp=[new Map([[0n,null]])];for(let q of Q){let m=new Map();for(let x of dp.at(-1).keys())for(let y of q.values){cost.dpTransitions++;let z=x^y;if(!m.has(z))m.set(z,[x,y]);if(m.size>cap)return {status:"UNKNOWN",reason:"state cap",metrics,cost:{...cost,peakStates:Math.max(cost.peakStates,m.size)}}}dp.push(m);cost.peakStates=Math.max(cost.peakStates,m.size)}
 if(!dp.at(-1).has(rt))return {status:"UNSAT",reason:"exact quotient DP",metrics,cost};
 let choice=Array(factors.length),w=t;for(let j=Q.length-1;j>=0;j--){let [prev,y]=dp[j+1].get(rt),i=Q[j].i;let d=D[i].find(x=>reduce(x)===y);choice[i]=d^refs[i];w^=d;rt=prev}
 for(let j=stages.length-1;j>=0;j--){let {i,before}=stages[j],d=D[i].find(x=>{cost.reconstructChecks++;return reduce(w^x,before)===0n});if(d===undefined)throw Error("lift");choice[i]=d^refs[i];w^=d}
 if(w||choice.reduce((x,y)=>x^y,0n)!==target||choice.some((x,i)=>!factors[i].includes(x)))throw Error("bad witness");
 return {status:"SAT",metrics,cost,choice:choice.map(x=>x.toString(16))};
}
function nativeFactors(z,project=true){
 let F=[],seen=new Set(),counts={tuples:0,joinTests:0,elims:0,candidateScans:0,forced:0},trace=[];
 for(let r of z.rows){let v=[...new Set(r.map(x=>x[0]))].sort((a,b)=>a-b),R=[];for(let w=0;w<2**v.length;w++){counts.tuples++;if(r.reduce((a,[i,s])=>a+(((w>>v.indexOf(i))&1)^s),0)===2)R.push(w)}let key=v+":"+R;if(!seen.has(key)){F.push({v,R});seen.add(key)}}
 // Source-only occupancy closure; forced values retained as unary factors.
 let dom=new Uint8Array(z.n).fill(3),changed=true;while(changed){changed=false;for(let f of F){let R=f.R.filter(w=>{counts.joinTests++;return f.v.every((x,j)=>dom[x]&(1<<((w>>j)&1)))});if(!R.length)return {bad:true,counts};f.R=R;for(let j=0;j<f.v.length;j++){let d=R.reduce((a,w)=>a|(1<<((w>>j)&1)),0),x=f.v[j];if(d!==dom[x]){dom[x]=d;changed=true;counts.forced++}}}}
 if(!project)return {F,counts,trace};
 let active=new Set(F.flatMap(f=>f.v));while(true){let buckets=new Map([...active].map(x=>[x,[]]));for(let f of F)for(let x of f.v)buckets.get(x).push(f);let best=null;for(let [x,fs] of buckets){counts.candidateScans+=fs.length;let v=[...new Set(fs.flatMap(f=>f.v))].sort((a,b)=>a-b);if(v.length<=5&&(!best||v.length<best.v.length||(v.length===best.v.length&&x<best.x)))best={x,fs,v}}if(!best)break;
  let {x,fs,v}=best,nv=v.filter(y=>y!==x),R=new Set(),wit=new Map();for(let w=0;w<2**v.length;w++){let ok=fs.every(f=>{counts.joinTests++;let q=f.v.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);return f.R.includes(q)});if(ok){let q=nv.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);R.add(q);wit.set(q,(w>>v.indexOf(x))&1)}}if(!R.size)return{bad:true,counts};trace.push({x,nv,wit:[...wit],parents:fs});F=F.filter(f=>!fs.includes(f));if(nv.length)F.push({v:nv,R:[...R].sort((a,b)=>a-b)});active.delete(x);counts.elims++
 }return {F,counts,trace};
}
function tags(F){
 const O=new Map(),cols=F.map(f=>f.v.map(()=>0n));let n=0;F.forEach((f,i)=>f.v.forEach((v,j)=>{if(!O.has(v))O.set(v,[]);O.get(v).push([i,j])}));for(let list of O.values()){let [i,j]=list[0];for(let [k,l] of list.slice(1)){let b=1n<<BigInt(n++);cols[i][j]^=b;cols[k][l]^=b}}
 return {n,S:F.map((f,i)=>f.R.map(w=>cols[i].reduce((a,c,j)=>a^(((w>>j)&1)?c:0n),0n)))};
}
function brute(S,target){let states=new Set([0n]);for(let a of S){let next=new Set();for(let x of states)for(let y of a)next.add(x^y);states=next}return states.has(target)}
function controls(){
 let seed=0x957b351,rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0},out={tests:0,sat:0,unsat:0,extraAbsorption:0,decisions:0},sample=[];
 for(let k=0;k<512;k++){let d=2+rand()%7,m=2+rand()%7,S=Array.from({length:m},()=>[...new Set(Array.from({length:1+rand()%7},()=>BigInt(rand()%(1<<d))))]),t=BigInt(rand()%(1<<d)),v=brute(S,t),a=quotient(S,t,1024,false),b=quotient(S,t,1024,true);if(a.status==="UNKNOWN"||b.status==="UNKNOWN"||(a.status==="SAT")!==v||(b.status==="SAT")!==v)throw Error("control mismatch");out.tests++;out[v?"sat":"unsat"]++;out.decisions+=2;if(b.metrics.absorbed>a.metrics.absorbed)out.extraAbsorption++}
 for(let n of [4,8,16,32,64,128]){let S=[[0n,1n]];for(let i=1;i<n;i++)S.push([0n,1n<<BigInt(i-1),1n<<BigInt(i)]);let a=quotient(S,(1n<<BigInt(n))-1n,4096,false),b=quotient(S,(1n<<BigInt(n))-1n,4096,true),c=quotient(S,1n<<BigInt(n),4096,true);if(b.status!=="SAT"||c.status!=="UNSAT")throw Error("chain");sample.push({n,baseline:a,hybrid:b,noControl:c})}
 return {out,sample};
}
function companion(x){let C=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0;function go(A){nodes++;if(nodes>200000)return null;let ch=true;while(ch){ch=false;for(let c of C){let u=[];let sat=false;for(let l of c){visits++;let v=A[Math.abs(l)];if(v<0)u.push(l);else if(v===Number(l>0)){sat=true;break}}if(sat)continue;if(!u.length)return false;if(u.length===1){A[Math.abs(u[0])]=Number(u[0]>0);ch=true}}}
 let cnt=new Map();for(let c of C){if(c.some(l=>A[Math.abs(l)]===Number(l>0)))continue;for(let l of c)if(A[Math.abs(l)]<0)cnt.set(Math.abs(l),(cnt.get(Math.abs(l))||0)+1)}if(!cnt.size)return true;let v=[...cnt].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];for(let t of [0,1]){let a=A.slice();a[v]=t;let r=go(a);if(r!==false)return r}return false}
 let decision=go(new Int8Array(x.nvars+1).fill(-1));return {decision:decision===null?"UNKNOWN":decision?"SAT":"UNSAT",nodes,visits,allTrue:C.filter(c=>c.every(l=>l<0)).length,allFalse:C.filter(c=>c.every(l=>l>0)).length,descriptor:C.map(c=>({T:c.filter(l=>l>0),F:c.filter(l=>l<0).map(l=>-l),kTrue:c.filter(l=>l>0).length,kFalse:c.filter(l=>l<0).length,signTrue:c.filter(l=>l>0).length%3,signFalse:(3-c.filter(l=>l<0).length%3)%3}))}}
function run(compile,sha,norm,tableSolve,corpus,registry){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 let roots=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(q=>q.id===id),rec=registry.instances.find(q=>q.alias==="EB-"+id),G=compile(x),bytes=JSON.stringify(G.network)+"\n",hash=sha(bytes),map=sha(JSON.stringify(G.source_map)+"\n");if(hash!==rec.sha256||bytes.length*8!==rec.N_bits||sha(x.dimacs)!==rec.source_cnf.sha256||map!==rec.source_map_sha256)throw Error("auth");let z=norm(G.network),arms=[];for(let projected of [false,true]){let a=nativeFactors(z,projected);if(a.bad){arms.push({projected,bad:true,counts:a.counts});continue}let {n,S}=tags(a.F);let A=quotient(S,0n,4096,false),B=quotient(S,0n,4096,true);arms.push({projected,counts:a.counts,factors:a.F.length,tagDimension:n,baseline:A,hybrid:B})}let b=tableSolve(z.n,z.rows),c=tableSolve(z.n,z.rows,[],true);let cc=companion(x),descHash=sha(JSON.stringify(cc.descriptor)+"\n");delete cc.descriptor;roots.push({id,hash,N:bytes.length*8,map,cnfHash:sha(x.dimacs),normal:{n:z.n,finds:z.finds,joins:z.joins},arms,exact:b,reverse:c,companion:{...cc,descHash}})}
 return {roots,controls:controls()};
}


function audit(S){
 let cost={reductions:0,xors:0,translationTests:0,joinPairs:0,joinTranslations:0,spanTests:0},basis=new Map(),admissions=[],low=x=>{let y=x&-x;return y.toString(2).length-1};
 function red(x,b=basis){cost.reductions++;for(let j of [...b.keys()].sort((a,b)=>a-b)){if((x>>BigInt(j))&1n){x^=b.get(j);cost.xors++}}return x}
 function add(x,b=basis){x=red(x,b);if(!x)return false;b.set(low(x),x);return true}
 let D=S.map(a=>[...new Set(a.map(x=>x^a[0]))]),q=()=>D.map(a=>[...new Set(a.map(x=>red(x)))]);
 let change=true;while(change){change=false;for(let i=D.length-1;i>=0;i--){let R=[...new Set(D[i].map(x=>red(x)))];for(let h of R){h=red(h);if(!h)continue;let T=[...new Set(D[i].map(x=>red(x)))],U=new Set(T);let ok=true;for(let x of T){cost.translationTests++;if(!U.has(x^h)){ok=false;break}}if(ok){if(!add(h))throw Error("rank");admissions.push({i,h:h.toString(16)});change=true}}}}
 const Q=q(),n=Q.length,local=Q.map(a=>{let B=new Map();for(let x of a)add(x,B);return B}),global=new Map();for(let a of Q)for(let x of a)add(x,global);
 let scans=0,overlapPairs=0,nontrivialPairs=0,examples=[];
 // Only candidate pairs with overlapping coordinate supports can have a nonzero span intersection.
 const masks=Q.map(a=>a.reduce((x,y)=>x|y,0n));
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){scans++;if(!(masks[i]&masks[j]))continue;let B=new Map(local[i]),k=B.size;for(let x of local[j].values()){cost.spanTests++;add(x,B)}let inter=k+local[j].size-B.size;if(!inter)continue;overlapPairs++;let A=new Set();for(let x of Q[i])for(let y of Q[j]){cost.joinPairs++;A.add(x^y)}let P=[...A],K=new Map();for(let h of P){if(!h||!red(h,K))continue;let ok=true;for(let x of P){cost.joinTranslations++;if(!A.has(x^h)){ok=false;break}}if(ok)add(h,K)}if(K.size){nontrivialPairs++;examples.push({i,j,inter,rows:P.length,periodRank:K.size,periods:[...K.values()].map(x=>x.toString(16))})}}
 return {rank:basis.size,residualRank:global.size,rows:Q.reduce((a,x)=>a+x.length,0),admissions,scans,overlapPairs,nontrivialPairs,examples,cost};
}
function auditK5(C,sha){
 const G=C.source,bytes=JSON.stringify(G)+"\n";if(sha(bytes)!==C.instance_id.split(":").at(-1)||bytes.length*8!==C.N_bits)throw Error("K5 auth");
 let words=[];for(let w=0;w<2**G.edges.length;w++){let p=Array(4*G.types.length);G.edges.forEach(([a,b,s],i)=>{p[a]=(w>>i)&1;p[b]=p[a]^s});if([...G.types].every((t,i)=>{let a=p.slice(4*i,4*i+4);return t==="E"?a.every(x=>x===a[0]):a.reduce((x,y)=>x+y,0)===2}))words.push(p)}
 if(words.length!==2||words.some(p=>p[0]!==p[5]||p[0]===p[6]||p[0]===p[10]))throw Error("K5 replay");
 let row=C.ternary_rows[0].map((_,j)=>C.ternary_rows.reduce((a,r,i)=>a+r[j]*C.coefficients[i],0)%3);
 if(row.join(",")!=="1,2,0,0"&&row.join(",")!=="2,1,0,0")throw Error("K5 row");
 for(let p of words)if(C.port_map.some(([r,s],i)=>p[i]!== (p[r]^s)))throw Error("port map");
 return{hash:sha(bytes),N:bytes.length*8,words,combinedGF3row:row,edgeWords:2**G.edges.length,certHash:sha(k5Text)};
}
function runAudit(compile,sha,norm,nativeFactors,tags,corpus,registry,evidence,C){
 let roots=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(y=>y.id===id),rec=registry.instances.find(y=>y.alias==="EB-"+id),G=compile(x),bytes=JSON.stringify(G.network)+"\n";if(sha(bytes)!==rec.sha256||bytes.length*8!==rec.N_bits)throw Error("auth");let A=nativeFactors(norm(G.network),true),T=tags(A.F),r=audit(T.S),old=evidence.roots.find(y=>y.id===id).arms.find(a=>a.projected).hybrid.metrics;if(r.rank!==old.rank||r.residualRank!==old.residualRank||r.rows!==old.quotientRows)throw Error("period audit mismatch");roots.push({id,hash:rec.sha256,N:rec.N_bits,...r})}
 let a=audit([[0n,1n,2n],[0n,1n,2n]]);if(a.rank||a.nontrivialPairs!==1||a.examples[0].periodRank!==2)throw Error("pair");
 return{roots,k5:auditK5(C,sha),pairControl:a}
}
const fs=require('node:fs');let c=fs.readFileSync(process.argv[2],'utf8'),k5Text=fs.readFileSync(process.argv[6],'utf8');let compile=Function(c.slice(c.indexOf('function compile('),c.indexOf('function auditLocal('))+'\nreturn compile')();console.log(JSON.stringify(runAudit(compile,sha,norm,nativeFactors,tags,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8')),JSON.parse(fs.readFileSync(process.argv[5],'utf8')),JSON.parse(k5Text)),null,2));
