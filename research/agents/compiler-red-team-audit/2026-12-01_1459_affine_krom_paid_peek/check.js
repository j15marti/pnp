function audit(){
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const par=x=>pop(x)&1;
let seed=0x735a12; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
let results=[], total=0;
for(const n of [4,6,8,10,12,14,16,18]){
 let best=2*n,count=0;
 const masks=Array.from({length:n},(_,i)=>(1<<i)|(1<<((i+1)%n))|(1<<((i+2)%n)));
 for(let x=0;x<(1<<n);x++){let residual=0,ok=true;for(const m of masks){let k=pop(x&m);residual+=1-(k&1);if(k!==1)ok=false}if(ok)count++;best=Math.min(best,pop(x)+residual);total++}
 if((best<=Math.floor(n/3))!==(count>0))throw Error("native");
 let adaptive=null;
 if(n<=6){
 const patterns=[...masks, ...Array.from({length:n},(_,i)=>1<<i)].map(mask=>{let z=0n;for(let i=0;i<(1<<n);i++)if(par(i&mask))z|=1n<<BigInt(i);return z});
 let target=0n;for(let i=0;i<(1<<n);i++)if(par(i))target|=1n<<BigInt(i);
 const memo=new Map();const f=S=>{if((S&target)===0n||(S&target)===S)return 0;if(memo.has(S))return memo.get(S);let b=2*n;for(const p of patterns){const l=S&p,r=S^l;if(l&&r)b=Math.min(b,1+Math.max(f(l),f(r)))}memo.set(S,b);return b};
 adaptive=f((1n<<BigInt(1<<n))-1n);if(adaptive!==best)throw Error("adaptive");
 }
 results.push({n,best,count,adaptive})
}
const d=3, nr=3, deals=1<<d, mask=deals-1;
const af=(p,u)=>par((p&mask)&u)^(p>>d);
let trueCount=0,policyTrials=0;
for(let trial=0;trial<1200;trial++){
 const H=Array.from({length:nr},()=>Array.from({length:rnd(3)},()=>rnd(deals)));
 const edges=[],mixed=[];
 for(let k=0;k<rnd(8)+1;k++)edges.push([rnd(2*nr),rnd(2*nr)]);
 for(let k=0;k<rnd(9)+1;k++)mixed.push([rnd(2*deals),rnd(2*nr)]);
 // literal 2i is positive, 2i+1 negative; edges a->b plus contraposition
 const arcs=edges.flatMap(([a,b])=>[[a,b],[b^1,a^1]]);
 const F=Array.from({length:2*nr},()=>new Set());
 for(const [p,l] of mixed)if(p!==0)F[l].add(p);
 let ch=true;while(ch){ch=false;for(const [a,b] of arcs)for(const p of F[a])if(!F[b].has(p)){F[b].add(p);ch=true}}
 let base=-1;
 for(let x=0;x<(1<<nr);x++){const lit=l=>((x>>(l>>1))&1)^(l&1);if(arcs.every(([a,b])=>!lit(a)||lit(b))){base=x;break}}
 const visible=(i,p)=>{let spans=new Set([0]);for(const v of H[i])for(const a of [...spans])spans.add(a^v);return spans.has(p&mask)};
 let predicted=base>=0,pol=[];
 if(predicted)for(let i=0;i<nr;i++){const P=[...F[2*i]],M=[...F[2*i+1]];if(P.length&&M.length){if(P.length!==1||M.length!==1||(P[0]^M[0])!==deals||!visible(i,P[0])){predicted=false;break}pol.push(P[0])}else if(P.length)pol.push(deals);else if(M.length)pol.push(0);else pol.push(((base>>i)&1)*deals)}
 const keys=H.map(rows=>Array.from({length:deals},(_,u)=>rows.reduce((acc,r,j)=>acc|(par(u&r)<<j),0)));
 const idx=keys.map(ks=>{const vals=[...new Set(ks)];return ks.map(k=>vals.indexOf(k))});
 const offsets=[];let count=0;for(const a of idx){offsets.push(count);count+=Math.max(...a)+1}
 const verify=get=>{for(let u=0;u<deals;u++){const lit=l=>get(l>>1,u)^(l&1);if(arcs.some(([a,b])=>lit(a)&&!lit(b))||mixed.some(([p,l])=>af(p,u)&&!lit(l)))return false}return true};
 let truth=false;for(let bank=0;bank<(1<<count);bank++){policyTrials++;if(verify((i,u)=>(bank>>(offsets[i]+idx[i][u]))&1)){truth=true;break}}
 if(predicted!==truth || (predicted&&!verify((i,u)=>af(pol[i],u))))throw Error("Krom mismatch");
 if(truth)trueCount++;
}
return {native:results,nativeAssignments:total,affineKromTrials:1200,trueCount,policyTrials,discrepancies:0};
}
console.log(JSON.stringify(audit(),null,2));
