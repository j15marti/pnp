function run(){
const assert=(x,m)=>{if(!x)throw Error(m)};
let seed=93011;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const choose=(a,k,fn,start=0,out=[])=>{if(!k){fn(out);return}for(let j=start;j<=a.length-k;j++){out.push(a[j]);choose(a,k-1,fn,j+1,out);out.pop()}};
const wt=x=>{let c=0;while(x){x&=x-1;c++}return c};
const counters={roots:0,guardCells:0,assignments:0,candidateSupports:0,canonicalSupports:0,rankCalls:0,rowXors:0,energyChecks:0,cutoffChecks:0};
function generate(n,kind){let F=[];
if(kind==="paired"){for(let i=1;i<=n;i+=3)for(let s of [[1,1,1],[-1,-1,-1],[1,1,-1],[-1,-1,1]])F.push(s.map((z,j)=>z*(i+j)));return F}
if(kind==="ring"){for(let i=0;i<n;i++)F.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);for(let i=1;i<=n;i+=3)F.push([i,i+1,i+2]);return F}
for(let attempt=0;attempt<1000;attempt++){F=[];const signs=Array.from({length:n},()=>{let a=[1,1,-1,-1];for(let i=3;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a});for(let layer=0;layer<4;layer++){let p=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rand(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<n;i+=3)F.push(p.slice(i,i+3).map(v=>v*signs[v-1][layer]))}if(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generator");
}
function test(F,n,kind,guard){const m=F.length,M=(1<<n)-1,gm=guard.reduce((z,[i,v])=>z|(1<<i),0),gv=guard.reduce((z,[i,v])=>z|(v<<i),0);const masks=F.map(c=>c.reduce((z,l)=>z|(1<<(Math.abs(l)-1)),0));const b=F.map(c=>1^(c.filter(l=>l<0).length%2));const groups=new Map(),checks=[];
for(let j=0;j<m;j++){const a=masks[j]&~gm,d=b[j]^(wt(masks[j]&gv)%2);if(!a){if(d)checks.push([j]);continue}if(!groups.has(a))groups.set(a,[[],[]]);groups.get(a)[d].push(j)}
for(const [a,z] of groups.values())for(let i=0;i<Math.min(a.length,z.length);i++)checks.push([a[i],z[i]]);
const W=checks.length;
const truth=new Map();let hist=Array(m+1).fill(0),total=0;
for(let x=0;x<=M;x++){if((x&gm)!==gv)continue;counters.assignments++;let t=0,e=0;for(let j=0;j<m;j++){let k=F[j].reduce((s,l)=>s+(((x>>(Math.abs(l)-1))&1)^+(l<0)),0);if(k%2===0)t|=1<<j;if(k===0)e++}for(let c of checks)assert(c.reduce((z,j)=>z^((t>>j)&1),0)===1,"check");if(!truth.has(t))truth.set(t,Array(m+1).fill(0));truth.get(t)[e]++;hist[e]++;total++}
const solve=rows=>{counters.rankCalls++;const piv=Array(n).fill(0);let rank=0;for(let row of rows){while(row&M){let j=31-Math.clz32(row&M);if(piv[j]){row^=piv[j];counters.rowXors++}else{piv[j]=row;rank++;break}}if(!(row&M)&&(row>>n))return 0}return 2**(n-rank)};
const binom=(a,b)=>{let z=1;for(let i=1;i<=b;i++)z=z*(a-i+1)/i;return z};
function count(t){let active=[];let rows=masks.map((a,j)=>a|((b[j]^((t>>j)&1))<<n));for(let [i,v] of guard)rows.push((1<<i)|(v<<n));const h=Array(m+1).fill(0);if(!solve(rows))return h;for(let j=0;j<m;j++)if((t>>j)&1)active.push(j);let u=active.length,mom=Array(u+1).fill(0);
for(let z=0;z<(1<<u);z++){let extra=[];for(let k=0;k<u;k++)if((z>>k)&1){for(let l of F[active[k]])extra.push((1<<(Math.abs(l)-1))|((l<0?1:0)<<n))}mom[wt(z)]+=solve(rows.concat(extra))}
for(let e=0;e<=u;e++)for(let j=e;j<=u;j++)h[e]+=((j-e)%2?-1:1)*binom(j,e)*mom[j];return h}
let cutoffStats=[];
for(let B of [...new Set([Math.max(0,W-1),W,Math.min(m,W+1),Math.min(m,W+2)])]){
let observed=Array(m+1).fill(0),seen=new Set(),candidates=0;
function enumerate(idx,base){if(idx<checks.length){for(let j of checks[idx])enumerate(idx+1,base|(1<<j));return}let remaining=Array.from({length:m},(_,i)=>i).filter(i=>!((base>>i)&1));for(let a=0;a<=B-W;a++)choose(remaining,a,extra=>{candidates++;counters.candidateSupports++;let t=extra.reduce((z,j)=>z|(1<<j),base);for(let c of checks){const hits=c.filter(j=>(t>>j)&1);if(hits.length%2!==1||!((base>>hits[0])&1))return}assert(!seen.has(t),"duplicate");seen.add(t);counters.canonicalSupports++;let h=count(t);let ref=truth.get(t)||Array(m+1).fill(0);assert(h.every((v,i)=>v===ref[i]),"energy fiber");counters.energyChecks+=m+1;for(let i=0;i<=m;i++)observed[i]+=h[i]})}
if(W<=B)enumerate(0,0);
let expected=Array(m+1).fill(0);for(let [t,h] of truth)if(wt(t)<=B)for(let i=0;i<=m;i++)expected[i]+=h[i];
assert(observed.every((v,i)=>v===expected[i]),"aggregate");counters.cutoffChecks++;cutoffStats.push({B,candidates,canonical:seen.size,qualifying:observed.reduce((a,b)=>a+b,0),sat:observed[0]})}
counters.guardCells++;return {kind,n,W,guard,total,sat:hist[0],cutoffStats}
}
let rows=[];for(let n of [3,6,9,12])for(let kind of ["paired","ring","random","random"]){if(n===3&&kind==="ring")continue;let F=generate(n,kind);let d=Array.from({length:n},()=>[0,0]);for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"width");for(let l of c)d[Math.abs(l)-1][+(l<0)]++}assert(d.every(x=>x[0]===2&&x[1]===2),"balance");counters.roots++;for(let guard of [[],[[0,1],[1,1]],[[0,1],[1,1],[2,0]]])rows.push(test(F,n,kind,guard))}
return {counters,rows}
}
console.log(JSON.stringify(run(),null,2));
