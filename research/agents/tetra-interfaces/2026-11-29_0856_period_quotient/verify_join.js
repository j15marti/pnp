function basis(xs){
 const M=new Map();for(let x of xs){while(x){const k=x.toString(2).length-1;if(!M.has(k)){M.set(k,x);break;}x^=M.get(k)}}return [...M.entries()].sort((a,b)=>b[0]-a[0]).map(x=>x[1])
}

function reduce(x,B){for(const b of B){const k=BigInt(b.toString(2).length-1);if((x>>k)&1n)x^=b}return x}

function lin(cols,x){let y=0n;for(let i=0;i<cols.length;i++)if((x>>BigInt(i))&1n)y^=cols[i];return y}

function imageKernel(cols){
 const D=new Map(),ker=[];for(let j=0;j<cols.length;j++){let x=cols[j],w=1n<<BigInt(j);while(x){const k=x.toString(2).length-1;if(!D.has(k)){D.set(k,[x,w]);break}const [a,b]=D.get(k);x^=a;w^=b}if(!x)ker.push(w)}return {D:[...D.entries()].sort((a,b)=>b[0]-a[0]),ker}
}

function section(x,D){let t=0n;for(const [k,[a,b]] of D)if((x>>BigInt(k))&1n){x^=a;t^=b}return [x,t]}

function expand(R,P){let S=new Set(R);for(const p of P)for(const x of [...S])S.add(x^p);return S}

function join(n,R,P,S,Q,K,L){
 const G=P.concat(Q.map(q=>q<<BigInt(n))), map=imageKernel(G.map(g=>lin(K,g)));
 const H=basis(map.ker.map(t=>lin(L,lin(G,t)))), rows=new Map();
 const left=new Map(),right=new Map();
 for(const a of R){const k=section(lin(K,a),map.D)[0];if(!left.has(k))left.set(k,[]);left.get(k).push(a)}
 for(const b of S){const k=section(lin(K,b<<BigInt(n)),map.D)[0];if(!right.has(k))right.set(k,[]);right.get(k).push(b)}
 let pairs=0;
 for(const [k,A] of left)for(const a of A)for(const b of right.get(k)||[]){pairs++;let z=a|(b<<BigInt(n));const [r,t]=section(lin(K,z),map.D);if(r)throw Error("incompatible");z^=lin(G,t);rows.set(reduce(lin(L,z),H),z)}
 const inv=imageKernel(map.ker.map(t=>lin(L,lin(G,t))));
 function lift(y){let z=rows.get(reduce(y,H));if(z===undefined)throw Error("not attainable");const [r,t]=section(y^lin(L,z),inv.D);if(r)throw Error("bad lift");z^=lin(G,lin(map.ker,t));if(lin(K,z)!==0n||lin(L,z)!==y)throw Error("invalid lift");return z}
 return {H,R:[...rows.keys()],pairs,lift}
}

function run(){
 let seed=329;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let checks=0,lifts=0,empty=0;
 for(let t=0;t<500;t++){const a=1+rnd(4),b=1+rnd(4),k=1+rnd(5),l=1+rnd(5);const K=Array.from({length:a+b},()=>BigInt(rnd(1<<k))),L=Array.from({length:a+b},()=>BigInt(rnd(1<<l)));const P=basis(Array.from({length:rnd(a+1)},()=>BigInt(rnd(1<<a)))),Q=basis(Array.from({length:rnd(b+1)},()=>BigInt(rnd(1<<b))));const R=[...new Set(Array.from({length:1+rnd(1<<a)},()=>reduce(BigInt(rnd(1<<a)),P)))],S=[...new Set(Array.from({length:1+rnd(1<<b)},()=>reduce(BigInt(rnd(1<<b)),Q)))];const x=join(a,R,P,S,Q,K,L),A=expand(R,P),B=expand(S,Q),expected=new Set();for(const u of A)for(const v of B){checks++;const z=u|(v<<BigInt(a));if(lin(K,z)===0n)expected.add(lin(L,z))}const out=expand(x.R,x.H);if(out.size!==expected.size||[...out].some(v=>!expected.has(v)))throw Error("mismatch");if(!out.size)empty++;for(const y of out){const z=x.lift(y);if(!A.has(z&((1n<<BigInt(a))-1n))||!B.has(z>>BigInt(a)))throw Error("bad child");lifts++}}
 const wide=[];
 for(const n of [8,16,32,64,128,256]){const d=n+2,V=Array.from({length:d},(_,j)=>1n<<BigInt(j)),P=V.slice(0,n),K=V.concat(V),L=V.concat(V.map(()=>0n)),a=1n<<BigInt(n),b=a<<1n;for(const bad of [false,true]){const x=join(d,[0n,a,b],P,bad?[a^b]:[a,b,a^b],P,K,L);if(x.R.length!==(bad?0:2)||x.H.length!==n||x.pairs!==(bad?0:2))throw Error("wide mismatch");if(!bad){for(const y of [a,b|((1n<<BigInt(n))-1n)]){const z=x.lift(y);if((z&((1n<<BigInt(d))-1n))!==y||z>>BigInt(d)!==y)throw Error("wide lift")}}wide.push({n,bad,pairs:x.pairs,periodRank:x.H.length,rawCosets:x.R.length})}}
 return {small:500,checks,lifts,empty,wide}
}

console.log(JSON.stringify(run(),null,2));
