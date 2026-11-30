function verify(){
const assert=(b,msg="assert")=>{if(!b)throw Error(msg)};
let seed=20261130;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const rand=n=>Math.floor(rng()*n);
const bits=(n,w)=>Array.from({length:n},(_,i)=>(w>>i)&1);
const lit=(l,x)=>l>0?x[l-1]:1-x[-l-1];
const occ=(row,x)=>row.reduce((a,l)=>a+lit(l,x),0);
const energy=(F,x)=>F.reduce((a,c)=>a+Number(occ(c,x)===0),0);
const parity=(F,x)=>F.reduce((a,c)=>a+Number(occ(c,x)%2===0),0);
const valid=(F,n)=>{let p=Array(n).fill(0),q=p.slice(),seen=new Set();for(let c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3);let key=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key));seen.add(key);for(let l of c)(l>0?p:q)[Math.abs(l)-1]++}assert(p.every(a=>a===2)&&q.every(a=>a===2));};
let ops={branches:0,dpTransitions:0,convolutionPairs:0,referenceWords:0,rootWords:0,localRows:0,rareChecks:0,randomAttempts:0};
function chart(F,x,y){
const D=x.map((a,i)=>i).filter(i=>x[i]!==y[i]), ds=new Set(D),badRows=[],bad=new Set(),edges=[],out=new Map(),inc=new Map();
for(let c of F){
ops.localRows++;let a=occ(c,x),b=occ(c,y),v=c.filter(l=>ds.has(Math.abs(l)-1));
if(a%2===0||b%2===0){badRows.push(c);for(let l of v)bad.add(Math.abs(l)-1);continue}
assert(v.length===0||v.length===2);
if(v.length===0)continue;
let fixed=c.find(l=>!ds.has(Math.abs(l)-1));
if(lit(fixed,x))continue;
assert(lit(v[0],x)!==lit(v[1],x));if(!lit(v[0],x))v.reverse();
let u=Math.abs(v[0])-1,w=Math.abs(v[1])-1;
edges.push([u,w]);out.set(u,(out.get(u)||0)+1);inc.set(w,(inc.get(w)||0)+1)
}
for(let v of D)if((out.get(v)||0)>1||(inc.get(v)||0)>1)bad.add(v);
return {D,badRows,bad:[...bad],edges};
}
const zeros=h=>Array(h+1).fill(0n);
function conv(a,b,h){let c=zeros(h);for(let i=0;i<=h;i++)if(a[i])for(let j=0;i+j<=h;j++)if(b[j]){ops.convolutionPairs++;c[i+j]+=a[i]*b[j]}return c}
function hist(F,x,y,h,pins=new Map()){
let {D,badRows,bad,edges}=chart(F,x,y);assert(bad.length<=18,"branch cap");let result=zeros(h);
for(let mask=0;mask<2**bad.length;mask++){
ops.branches++;let fixed=new Map(bad.map((v,i)=>[v,(mask>>i)&1]));let ok=true;
for(let [v,a] of pins){if(x[v]===y[v]){if(x[v]!==a)ok=false;continue}let phase=x[v]^a;if(fixed.has(v)&&fixed.get(v)!==phase)ok=false;fixed.set(v,phase)}
if(!ok)continue;
let free=D.filter(v=>!fixed.has(v)),un=new Map(free.map(v=>[v,[0,0]])),next=new Map(),prev=new Map(),base=0;
for(let c of badRows){let n=0;for(let l of c){let v=Math.abs(l)-1;assert(x[v]===y[v]||fixed.has(v));let a=x[v]^(fixed.get(v)||0);n+=l>0?a:1-a}base+=Number(n===0)}
for(let [u,v] of edges){let a=fixed.get(u),b=fixed.get(v);
if(a!==undefined&&b!==undefined)base+=Number(a===1&&b===0);
else if(a!==undefined){un.get(v)[0]+=a}
else if(b!==undefined){un.get(u)[1]+=1-b}
else{assert(!next.has(u)&&!prev.has(v));next.set(u,v);prev.set(v,u)}
}
if(base>h)continue;
let total=zeros(h);total[base]=1n;let seen=new Set();
const run=(start)=>{let order=[],v=start;while(v!==undefined&&!seen.has(v)){seen.add(v);order.push(v);v=next.get(v)}let cycle=v===start;if(v!==undefined)assert(cycle);
let part=zeros(h);
for(let first=0;first<=1;first++){let dp=[zeros(h),zeros(h)],cost=un.get(start)[first];if(cost<=h)dp[first][cost]=1n;
for(let k=1;k<order.length;k++){let nd=[zeros(h),zeros(h)];for(let a=0;a<2;a++)for(let b=0;b<2;b++){let delta=un.get(order[k])[b]+Number(a===1&&b===0);for(let e=0;e+delta<=h;e++)if(dp[a][e]){ops.dpTransitions++;nd[b][e+delta]+=dp[a][e]}}dp=nd}
for(let a=0;a<2;a++){let delta=Number(cycle&&a===1&&first===0);for(let e=0;e+delta<=h;e++)part[e+delta]+=dp[a][e]}
}total=conv(total,part,h)};
for(let v of free)if(!prev.has(v)&&!seen.has(v))run(v);
for(let v of free)if(!seen.has(v))run(v);
for(let e=0;e<=h;e++)result[e]+=total[e]
}return {result,b:bad.length,d:D.length,t:parity(F,x)+parity(F,y)};
}
function brute(F,x,y,h,pins){let D=x.map((a,i)=>i).filter(i=>x[i]!==y[i]),result=zeros(h);for(let mask=0;mask<2**D.length;mask++){ops.referenceWords++;let z=x.slice();for(let i=0;i<D.length;i++)z[D[i]]^=(mask>>i)&1;if([...pins].some(([i,a])=>z[i]!==a))continue;let e=energy(F,z);if(e<=h)result[e]++}return result}
function ring(L){let F=[];for(let i=0;i<L;i++){let a=i+1,b=(i+1)%L+1,z=L+1+Math.floor(i/2),s=i%2===0?1:-1;F.push([-a,b,z],[s*a,s*b,-z])}return F}
function choose(n,k){if(k>n)return 0n;let a=1n;for(let j=1;j<=k;j++)a=a*BigInt(n-j+1)/BigInt(j);return a}
function randomRoot(n){for(let tries=0;tries<100000;tries++){ops.randomAttempts++;let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.some(c=>new Set(c.map(Math.abs)).size!==3)||new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;return F}throw Error("random root cap")}
const BKS=[[1,-3,4],[2,-4,5],[2,3,-5],[3,4,5],[-3,-4,-5],[1,-6,7],[-2,-7,8],[-2,6,-8],[6,7,8],[-6,-7,-8],[-1,-10,11],[9,-11,12],[9,10,-12],[10,11,12],[-10,-11,-12],[-1,-13,14],[-9,-14,15],[-9,13,-15],[13,14,15],[-13,-14,-15]];
const G=BKS.map((c,j)=>c.map(l=>(j===0&&[3,4].includes(Math.abs(l))||j===4&&[4,5].includes(Math.abs(l))||j===3&&[3,5].includes(Math.abs(l)))?-l:l));
let roots=[BKS,G];for(let n of [6,9,12])for(let i=0;i<8;i++)roots.push(randomRoot(n));
let comparisons=0,coefficients=0,maxB=0,rootSummary=[];
for(let F of roots){let n=F.length*3/4;valid(F,n);let bins=Array.from({length:F.length+1},()=>[]);for(let w=0;w<2**n;w++){ops.rootWords++;let x=bits(n,w);bins[energy(F,x)].push(x)}
let min=bins.findIndex(a=>a.length),z=bins[min].length;rootSummary.push({n,min,z});
for(let j=0;j<12;j++){let e=j<8?min:Math.min(min+1,F.length),a=bins[e];if(!a.length)continue;let x=a[rand(a.length)],y=a[rand(a.length)],pins=new Map();if(j%3===0){let v=rand(n);pins.set(v,rand(2))}
let q=hist(F,x,y,F.length,pins),b=brute(F,x,y,F.length,pins);assert(q.result.every((v,i)=>v===b[i]),"differential");maxB=Math.max(maxB,q.b);comparisons++;coefficients+=b.length;
let lg=Math.floor(Math.log2(a.length));assert(q.b<=12*(3*e+9*lg));ops.rareChecks++;
}}
let growing=[];
for(let L of [4,16,64,256,1024,4096]){let F=ring(L),n=3*L/2;valid(F,n);let x=Array(n).fill(0),y=x.map((a,i)=>Number(i<L));let q=hist(F,x,y,4);assert(q.b===0&&q.d===L&&q.t===0);for(let e=0;e<=4;e++)assert(q.result[e]===2n*choose(L,2*e));growing.push({n,m:F.length,d:q.d,b:q.b,hist:q.result.map(String)})}
return {roots:roots.length,comparisons,coefficients,maxB,ops,growing,rootSummary}
}
console.log(JSON.stringify(verify(),null,2));
