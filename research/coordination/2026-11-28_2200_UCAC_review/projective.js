// Scoped source-only GF(3) projective-line / exact balance-table pilot.
// node projective.js PINNED_COMPILE PINNED_CORPUS PINNED_REGISTRY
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

function auditSmall(){
 let seed=20261129;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 let total=0,sat=0,unsat=0,admissions=0,refuted=0;for(let t=0;t<240;t++){let n=4+t%7,rows=Array.from({length:2+t%10},()=>Array.from({length:4},()=>[rnd()%n,(rnd()>>>16)&1]));let P=projective(n,rows);let words=[];for(let w=0;w<2**n;w++)if(rows.every(r=>r.reduce((u,[i,s])=>u+(((w>>i)&1)^s),0)===2))words.push(w);if(P.result==="UNSAT"&&words.length)throw Error("false contradiction");for(let [i,j,s]of P.extras)if(words.some(w=>(((w>>i)^(w>>j))&1)!==s))throw Error("unsound equality");let b=tableSolve(n,rows,P.extras);if((b.result==="SAT")!==!!words.length)throw Error("table decision "+b.result);total++;if(words.length)sat++;else unsat++;admissions+=P.extras.length;if(P.result==="UNSAT")refuted++}
 return {total,sat,unsat,admissions,refuted};
}

function run(compile,sha,corpus,registry){
 let results=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(q=>q.id===id),rec=registry.instances.find(q=>q.alias==="EB-"+id),g=compile(x),bytes=JSON.stringify(g.network)+"\n",hash=sha(bytes),cnfHash=sha(x.dimacs),mapHash=sha(JSON.stringify(g.source_map)+"\n");if(hash!==rec.sha256||bytes.length*8!==rec.N_bits||cnfHash!==rec.source_cnf.sha256||mapHash!==rec.source_map_sha256)throw Error("auth "+id);let z=norm(g.network);let P=projective(z.n,z.rows);let a=tableSolve(z.n,z.rows),b=tableSolve(z.n,z.rows,P.extras),c=tableSolve(z.n,z.rows,P.extras,true);
  results.push({id,hash,N:bytes.length*8,cnfHash,mapHash,n:z.n,rows:z.rows.length,finds:z.finds,joins:z.joins,originalRepresentatives:z.ids,projective:P,baseline:a,hybrid:b,reverse:c});}
 return {results,controls:auditSmall()};
}
if(typeof process!=='undefined'){const fs=require('node:fs');const comp=fs.readFileSync(process.argv[2],'utf8');const compile=eval('('+comp.slice(comp.indexOf('function compile('),comp.indexOf('function auditLocal(')).trim()+')'); console.log(JSON.stringify(run(compile,sha,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),null,2));}
