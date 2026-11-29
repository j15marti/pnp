function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],r=(x,n)=>(x>>>n)|(x<<(32-n));
 const len=s.length,L=Math.ceil((len+9)/64)*64,w=new Uint32Array(64);
 const byte=i=>i<len?s.charCodeAt(i):i===len?128:i>=L-8?Number((BigInt(len)*8n>>BigInt((L-1-i)*8))&255n):0;
 for(let j=0;j<L;j+=64){for(let i=0;i<16;i++){let k=j+4*i;w[i]=(byte(k)<<24)|(byte(k+1)<<16)|(byte(k+2)<<8)|byte(k+3)}for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(r(x,7)^r(x,18)^(x>>>3))+w[i-7]+(r(y,17)^r(y,19)^(y>>>10)))>>>0}let [a,b,c,d,e,f,g,z]=h;for(let i=0;i<64;i++){let t=(z+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,z]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}[a,b,c,d,e,f,g,z].forEach((x,i)=>h[i]=(h[i]+x)>>>0)}
 return h.map(x=>x.toString(16).padStart(8,"0")).join("");
}

function make(x){
 let F=[],parent=[],n=x.nvars;for(let [i,l] of x.dimacs.trimEnd().split("\n").slice(1).entries()){let a=l.split(/\s+/).map(Number).slice(0,-1);let add=b=>{F.push(b);parent.push(i+1)};if(a.length<=3){while(a.length<3)a.push(a.at(-1));add(a)}else{let z=++n;add([a[0],a[1],z]);for(let j=2;j<a.length-2;j++){let w=++n;add([-z,a[j],w]);z=w}add([-z,a.at(-2),a.at(-1)])}}
 let types=[],edges=[],used=[],G=new Map;const vertex=t=>{used.push(0);return types.push(t)-1},port=v=>4*v+used[v]++,edge=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{let v=Array.from({length:5},()=>vertex("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)edge(port(v[i]),port(v[j]));edge(a,port(v[0]),s);edge(b,port(v[1]))};
 const add=(k,s,p)=>{if(!G.has(k))G.set(k,[]);G.get(k).push([p,s])};
 for(let i=0;i<F.length;i++){let [a,b,c]=F[i].map(l=>["x"+Math.abs(l),Number(l<0)]),z="z"+i,rows=[[a,b,[z,0]],[[z,1],c,["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=vertex("B");for(let [id,s] of rows[j])add(id,s,port(v));add("w"+i+"_"+j,0,port(v))}}
 for(let O of G.values()){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let vs=Array.from({length:(O.length-2)/2},()=>vertex("E"));for(let j=1;j<vs.length;j++)wire(port(vs[j-1]),port(vs[j]),0);let k=0;for(let v of vs)while(used[v]<4){let [p,s]=O[k++];wire(port(v),p,s)}}
 return {format:"STRICT-EB4-v1",types,edges};
}

function high(x){return BigInt(x.toString(2).length-1)}

function parity(x){let b=0;while(x){x&=x-1n;b^=1}return b}

function terms(x){let a=[];if(x&1n)a.push(0n);x>>=1n;while(x){let b=x&-x;a.push(b);x^=b}return a}

function toggle(S,x){if(S.has(x))S.delete(x);else S.add(x)}

function product(A,B){let S=new Set;for(let a of A)for(let b of B)toggle(S,a|b);return S}

function polyRank(Q){let basis=new Map;for(let p of Q){let a=new Set(p);while(a.size){let k=0n;for(let x of a)if(x>k)k=x;if(!basis.has(k)){basis.set(k,a);break}for(let x of basis.get(k))toggle(a,x)}}return basis.size}

function sourceChart(G){
 let P=G.types.length*4,adj=Array.from({length:P},()=>[]);function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let [a,b,s] of G.edges)edge(a,b,s);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)edge(4*v,4*v+j,0);
 let component=new Int32Array(P).fill(-1),sign=new Uint8Array(P),roots=[];for(let i=0;i<P;i++)if(component[i]<0){let c=roots.length,queue=[i];roots.push(i);component[i]=c;for(let k=0;k<queue.length;k++){let a=queue[k];for(let [b,s] of adj[a]){if(component[b]<0){component[b]=c;sign[b]=sign[a]^s;queue.push(b)}else if(component[b]!==c||sign[b]!== (sign[a]^s))throw Error("signed component")}}}
 let B=[];for(let v=0;v<G.types.length;v++)if(G.types[v]==="B")B.push(v);
 let base=new Map;for(let v of B){let r=0n;for(let j=0;j<4;j++){let p=4*v+j;r^=(1n<<BigInt(component[p]+1))^BigInt(sign[p])}while(r>1n&&base.has(high(r)))r^=base.get(high(r));if(r===1n)throw Error("parity");if(r)base.set(high(r),r)}
 let forms=[],free=[];for(let i=0;i<roots.length;i++){let b=1n<<BigInt(i+1);if(!base.has(BigInt(i+1))){free.push(i);forms.push(1n<<BigInt(free.length));continue}let r=base.get(BigInt(i+1))^b,f=r&1n;for(let j=0;j<i;j++)if(r&(1n<<BigInt(j+1)))f^=forms[j];forms.push(f)}
 let F=B.map(v=>{let a=Array.from({length:4},(_,j)=>forms[component[4*v+j]]^BigInt(sign[4*v+j]));if((a[0]^a[1]^a[2]^a[3])!==0n)throw Error("parity map");return [1n^a[0]^a[1],1n^a[0]^a[2]]});
 return {F,B,free,roots,parityRank:base.size,n:free.length};
}

function solveLinear(eqs){let M=new Map;for(let r of eqs){while(r>1n&&M.has(high(r)))r^=M.get(high(r));if(r===1n)return null;if(r)M.set(high(r),r)}let x=0n;for(let [k,r] of [...M.entries()].sort((a,b)=>Number(a[0]-b[0])))if(parity(r&(x|1n)))x|=1n<<k;return x>>1n}

function sharedScan(C){
 let unique=new Map;for(let i=0;i<C.F.length;i++){let [a,b]=C.F[i],q=product(terms(a),terms(b)),key=[...q].sort((a,b)=>a<b?-1:a>b?1:0).map(x=>x.toString(16)).join(",");if(!unique.has(key))unique.set(key,{a,b,i,q})}
 let U=[...unique.values()],index=new Map;for(let u of U)for(let [a,b] of [[u.a,u.b],[u.b,u.a]]){let k=a.toString();if(!index.has(k))index.set(k,[]);index.get(k).push({a,b,i:u.i})}
 let pairCount=0,eligible=0,rankPreserving=0,checked=0,best=null,attempts=0,monomialProducts=0;let candidates=[];
 for(let [k,A] of index){let a=BigInt(k);if(a&1n)continue;let B=index.get((a^1n).toString())||[];for(let b of A)for(let c of B){if(b.i===c.i)continue;pairCount++;let v=solveLinear([b.a&~1n,(b.b&~1n)^1n,(c.b&~1n)^1n]);if(v===null||v===0n)continue;eligible++;let support=0,weight=0;for(let t=v;t;t&=t-1n)weight++;for(let [f,g] of C.F)if(parity((f>>1n)&v)||parity((g>>1n)&v))support++;candidates.push({b,c,v,support,weight})}}
 candidates.sort((a,b)=>a.support-b.support||a.weight-b.weight||a.b.i-b.b.i||a.c.i-b.c.i);
 for(let t of candidates.slice(0,32)){attempts++;let {b,c,v}=t,j=v&-v,z=j<<1n;const restrict=f=>terms(f&~z),der=f=>parity((f>>1n)&v);
 if(der(b.a)!==0||der(b.b)!==1||der(c.b)!==1)throw Error("bad direction");
 let h=product(restrict(b.a),restrict(b.b));for(let x of product(restrict(c.a),restrict(c.b)))toggle(h,x);
 // z in the new basis is the old pivot coordinate; y_j=0. Evaluate all transformed factors after z=h.
 const subst=f=>{let s=new Set(restrict(f));if(der(f))for(let m of h)toggle(s,m);return s};
 let Q=[],deg=0,ownersChanged=0;for(let [f,g] of C.F){let A=subst(f),B=subst(g);monomialProducts+=A.size*B.size;let q=product(A,B);for(let m of q){let k=0;for(let w=m;w;w&=w-1n)k++;deg=Math.max(deg,k)}if(der(f)||der(g))ownersChanged++;Q.push(q)}
 if(Q[b.i].size||Q[c.i].size)throw Error("parent equations not eliminated");checked++;
 if(deg<=2){rankPreserving++;let r=polyRank(Q);let candidate={parentOwners:[C.B[b.i],C.B[c.i]],pivotRepresentative:C.roots[C.free[Number(high(j))]],directionOriginalFreePorts:C.free.map((f,i)=>v&(1n<<BigInt(i))?C.roots[f]:null).filter(x=>x!==null),weight:t.weight,affectedOwners:ownersChanged,degree:deg,newRank:r,newDimension:C.n-1,definition:[...h].map(x=>x.toString(16))};if(!best||candidate.newRank<best.newRank)best=candidate}
 }
 return {distinctRows:U.length,complementaryPairs:pairCount,eligibleDirections:eligible,attempts,checked,quadraticPreserving:rankPreserving,monomialProducts,best};
}
const fs=require("node:fs");const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));const registry=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(x=>x.id===id),G=make(x),s=JSON.stringify(G)+"\n",r=registry.instances.find(x=>x.alias==="EB-"+id);if(sha(s)!==r.sha256||s.length*8!==r.N_bits)throw Error("SHA mismatch");console.log(JSON.stringify({id,sha:sha(s),N:s.length*8,...sharedScan(sourceChart(G))},null,2))}
