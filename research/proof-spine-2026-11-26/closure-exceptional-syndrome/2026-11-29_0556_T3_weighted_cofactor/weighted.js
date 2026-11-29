function sha256(s){
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],L=s.length,n=Math.ceil((L+9)/64)*64,w=new Uint32Array(64),ro=(v,k)=>(v>>>k)|(v<<(32-k));
for(let i=0;i<n;i+=64){for(let j=0;j<16;j++){let v=0;for(let k=0;k<4;k++){let t=i+4*j+k,b=t<L?s.charCodeAt(t):t===L?128:t>=n-4?((L*8)>>>((n-1-t)*8))&255:0;v=(v<<8)|b}w[j]=v}
for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[j-7]+(ro(b,17)^ro(b,19)^(b>>>10)))>>>0}
let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[j]+w[j])>>>0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t)>>>0;d=c;c=b;b=a;a=(t+u)>>>0}H=H.map((v,j)=>(v+[a,b,c,d,e,f,g,h][j])>>>0)}
return H.map(v=>v.toString(16).padStart(8,"0")).join("")}

function closeOrder(F){let left=new Set(F.flatMap(f=>f.v)),v=[];while(left.size){let x=[...left].sort((a,b)=>a-b)[0],best=-1;for(const y of left){let score=0;for(const f of F)if(f.v.includes(y)){let k=f.v.filter(z=>left.has(z)).length;score+=1/(k*k)}if(score>best||score===best&&y<x){best=score;x=y}}v.push(x);left.delete(x)}return v}

function energy(F,a){let e=0;for(const f of F){let j=f.v.reduce((w,x,k)=>w+((a.get(x)||0)<<k),0);e+=f.rows.includes(j)?0:1}return e}

function weighted(F,order,mode,cap=512,cmpCap=100000,prune=true){
const n=order.length,pos=new Map(order.map((x,i)=>[x,i])),stats={transitions:0,cellVisits:0,comparisons:0,diffCells:0,merged:0,dominated:0,boundPrunes:0,peak:1,peakCells:0,stages:0,heuristicEvaluations:0};
let incumbent=Infinity,incWord=0n;
for(let seed=0;seed<3;seed++){let a=new Map(order.map((x,i)=>[x,seed===0?0:seed===1?1:(i%2)]));let e=energy(F,a);stats.heuristicEvaluations++;for(let t=0;t<n;t++){let bv=null,be=e;for(const x of order){a.set(x,1-a.get(x));let q=energy(F,a);stats.heuristicEvaluations++;a.set(x,1-a.get(x));if(q<be){be=q;bv=x}}if(bv===null)break;a.set(bv,1-a.get(bv));e=be}if(e<incumbent){incumbent=e;incWord=order.reduce((w,x,i)=>w|(BigInt(a.get(x))<<BigInt(i)),0n)}}
let initialUpper=incumbent;
function canonical(tables,c){let m=new Map();for(const t of tables){let k=t.v.join(",");if(!m.has(k))m.set(k,{v:t.v,a:t.a.slice()});else{let a=m.get(k).a;for(let i=0;i<a.length;i++){a[i]+=t.a[i];stats.cellVisits++}}}let a=[];for(const [k,t] of m){let l=Math.min(...t.a);c+=l;for(let i=0;i<t.a.length;i++){t.a[i]-=l;stats.cellVisits++}if(t.a.some(z=>z!==0))a.push({k,v:t.v,a:t.a})}a.sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0);return {c,a,key:a.map(t=>t.k+":"+t.a.join(",")).join(";")}}
let f=F.map(f=>{let v=f.v.map(x=>pos.get(x)).sort((a,b)=>a-b);let a=Array.from({length:2**v.length},(_,j)=>f.rows.includes(f.v.reduce((w,x,k)=>w+(((j>>v.indexOf(pos.get(x)))&1)<<k),0))?0:1);return {v,a}});
let states=[{...canonical(f,0),w:0n}];
if(prune&&states[0].c>=incumbent)return {status:"OPT",minimum:incumbent,witness:incWord.toString(16),initialUpper,stats};
function step(p,j,b){let a=[];for(const t of p.a){let k=t.v.indexOf(j);if(k<0){a.push(t);continue}let v=t.v.filter(x=>x!==j),low=(1<<k)-1,ar=Array.from({length:2**v.length},(_,i)=>{stats.cellVisits++;return t.a[(i&low)|((i&~low)<<1)|(b<<k)]});a.push({v,a:ar})}return {...canonical(a,p.c),w:p.w|(BigInt(b)<<BigInt(j))}}
function dominates(p,q){stats.comparisons++;let m=new Map(q.a.map(t=>[t.k,t.a])),b=q.c-p.c;for(const t of p.a){let v=m.get(t.k),lo=Infinity;for(let i=0;i<t.a.length;i++){lo=Math.min(lo,(v?v[i]:0)-t.a[i]);stats.diffCells++}b+=lo;m.delete(t.k)}// q-only normalized costs have minimum zero.
return b>=0}
for(let j=0;j<n;j++){let map=new Map();for(const p of states)for(let b=0;b<2;b++){stats.transitions++;let q=step(p,j,b);if(j===n-1){if(q.c<incumbent){incumbent=q.c;incWord=q.w}continue}if(prune&&q.c>=incumbent){stats.boundPrunes++;continue}let prior=map.get(q.key);if(prior){stats.merged++;if(prior.c<=q.c)continue}map.set(q.key,q)}
let vals=[...map.values()];if(mode==="dominance"){let keep=[];for(const q of vals){let skip=false;for(let i=0;i<keep.length&&stats.comparisons<cmpCap;i++){if(dominates(keep[i],q)){stats.dominated++;skip=true;break}if(dominates(q,keep[i])){keep.splice(i--,1);stats.dominated++}}if(!skip)keep.push(q)}vals=keep}
stats.stages=j+1;stats.peak=Math.max(stats.peak,vals.length);stats.peakCells=Math.max(stats.peakCells,vals.reduce((s,p)=>s+p.a.reduce((z,t)=>z+t.a.length,0),0));if(vals.length>cap)return {status:"UNKNOWN",upper:incumbent,witness:incWord.toString(16),initialUpper,stats};states=vals;if(!states.length)break}
return {status:"OPT",minimum:incumbent,witness:incWord.toString(16),initialUpper,stats}}

function checkWord(F,order,w){let a=new Map(order.map((x,i)=>[x,Number((BigInt("0x"+w)>>BigInt(i))&1n)]));return energy(F,a)}
module.exports={sha256,closeOrder,energy,weighted,checkWord};
