const assert = x => {if(!x)throw Error('mismatch')};
function* tuples(n,d){for(let i=0;i<d**n;i++){let j=i,a=[];for(let k=0;k<n;k++){a.push(j%d);j=Math.floor(j/d)}yield a}}
function native(c,a){let [p,u,v,s]=c;return s===1?a[p]>a[u]||a[p]>a[v]:a[p]<a[u]||a[p]<a[v]}
function enc(n,x,cs){let out=[];function lit(v,k,s){if(k===1)return s===1?true:false;if(k===x+1)return s===1?false:true;return s*(v*(x-1)+k-1)}
function add(a){if(a.includes(true))return;out.push(a.filter(t=>t!==false))}
for(let v=0;v<n;v++)for(let k=2;k<x;k++)add([lit(v,k+1,-1),lit(v,k,1)]);
for(let [a,b,c,s] of cs)for(let k=1;k<=x;k++)add(s===1?[lit(a,k+1,1),lit(b,k,-1),lit(c,k,-1)]:[lit(a,k,-1),lit(b,k+1,1),lit(c,k+1,1)]);
return out}
function horn(F,f){return F.every(c=>c.filter(l=>(l>0)!==!!f[Math.abs(l)-1]).length<=1)}
function ren(n,cs){return [...tuples(n,2)].find(f=>cs.every(([a,b,c,s])=>s===1?f[a]>=f[b]&&f[a]>=f[c]&&f[b]+f[c]<=1:f[a]<=f[b]&&f[a]<=f[c]&&f[b]+f[c]>=1))}
function arbitraryRen(n,x,F){return [...tuples(n,x)].some(c=>horn(F,Array.from({length:n*(x-1)},(_,i)=>+(i%(x-1)<c[Math.floor(i/(x-1))]))))}
function feasible(c,l,u,f,x){let [a,b,d,s]=c;let lo=i=>f[i]?x+1-u[i]:l[i],hi=i=>f[i]?x+1-l[i]:u[i];return s===1?hi(a)>Math.min(lo(b),lo(d)):lo(a)<Math.max(hi(b),hi(d))}
function closure(n,x,cs,f,l,u){l=l.slice();u=u.slice();let changes=0,checks=0;while(true){let prev=changes;for(let c of cs){checks++;if(!feasible(c,l,u,f,x))return {ok:false,changes,checks};let z=l.slice();for(let v of c.slice(0,3)){let lo=l[v],hi=u[v];while(lo<hi){let mid=Math.floor((lo+hi)/2),t=u.slice();t[v]=mid;if(feasible(c,l,t,f,x))hi=mid;else lo=mid+1}z[v]=lo}for(let v of c.slice(0,3))if(z[v]>l[v]){l[v]=z[v];changes++}}if(prev===changes)return {ok:true,l,changes,checks}}}
let seed=32983;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let formulaChecks=0,renChecks=0,boxChecks=0,admitted=0,satBoxes=0,unsatBoxes=0;
let base=[];for(let a=0;a<3;a++)for(let s of [-1,1]){let [b,c]=[0,1,2].filter(v=>v!==a);base.push([a,b,c,s])}
let fixtures=[];for(let mask=0;mask<64;mask++)fixtures.push([3,base.filter((_,i)=>(mask>>i)&1)]);
for(let t=0;t<400;t++){let n=4,cs=[];for(let j=rnd(9);j>0;j--){let a=rnd(n),b=rnd(n),c=rnd(n);if(a!==b&&a!==c&&b!==c)cs.push([a,b,c,rnd(2)?1:-1]);}fixtures.push([n,cs])}
for(let [n,cs] of fixtures){let f=ren(n,cs);if(f)admitted++;for(let x of [2,3,4]){let F=enc(n,x,cs);if(x>=3){assert(!!f===arbitraryRen(n,x,F));if(f)assert(horn(F,Array.from({length:n*(x-1)},(_,i)=>f[Math.floor(i/(x-1))])));renChecks++}
for(let a0 of tuples(n,x)){let a=a0.map(t=>t+1),bits=Array.from({length:n*(x-1)},(_,i)=>a[Math.floor(i/(x-1))]>=i%(x-1)+2);assert(cs.every(c=>native(c,a))===F.every(c=>c.some(l=>bits[Math.abs(l)-1]===(l>0))));formulaChecks++}
if(f)for(let t=0;t<5;t++){let l=[],u=[];for(let v=0;v<n;v++){let a=1+rnd(x),b=1+rnd(x);l.push(Math.min(a,b));u.push(Math.max(a,b))}let good=[];for(let y0 of tuples(n,x)){let y=y0.map(t=>t+1);if(y.every((a,i)=>l[i]<=a&&a<=u[i])&&cs.every(c=>native(c,y.map((a,i)=>f[i]?x+1-a:a))))good.push(y)}let r=closure(n,x,cs,f,l,u);assert(r.ok===!!good.length);if(r.ok){satBoxes++;assert(r.l.every((a,i)=>a===Math.min(...good.map(y=>y[i]))));assert(cs.every(c=>native(c,r.l.map((a,i)=>f[i]?x+1-a:a))))}else unsatBoxes++;boxChecks++}}}
let treeChecks=0,badPairChecks=0;
for(let r=0;r<=3;r++){let m=2**r,x=r+3,h=2*m,cs=[],next=h+1,layer=[];for(let i=0;i<m;i++){let z=next++;layer.push(z);cs.push([z,2*i,h,1],[z,2*i+1,h,1])}while(layer.length>1){let out=[];for(let i=0;i<layer.length;i+=2){let z=next++;cs.push([z,layer[i],layer[i+1],1]);out.push(z)}layer=out}let root=layer[0],bad=[];for(let a of tuples(2*m,2)){let l=Array(next).fill(1),u=Array(next).fill(x);a.forEach((v,i)=>l[i]=u[i]=v+1);l[h]=u[h]=x;l[root]=u[root]=x-1;let yes=Array.from({length:m},(_,i)=>!a[2*i]&&!a[2*i+1]).some(Boolean);assert(closure(next,x,cs,Array(next).fill(0),l,u).ok===yes);treeChecks++;if(a.every((v,i)=>i%2||v+a[i+1]===1))bad.push(a)}
for(let i=0;i<bad.length;i++)for(let j=0;j<i;j++){let z=bad[i].map((v,k)=>v&bad[j][k]);assert(Array.from({length:m},(_,k)=>!z[2*k]&&!z[2*k+1]).some(Boolean));badPairChecks++}}
console.log({fixtures:fixtures.length,admitted,formulaChecks,renChecks,boxChecks,satBoxes,unsatBoxes,treeChecks,badPairChecks});
function compress(n,x,L,U){let p=[...new Set([1,x,...L,...U])].sort((a,b)=>a-b),q=[1];for(let i=1;i<p.length;i++)q.push(q[i-1]+Math.min(n+1,p[i]-p[i-1]));let map=new Map(p.map((a,i)=>[a,q[i]]));return {X:q[q.length-1],L:L.map(a=>map.get(a)),U:U.map(a=>map.get(a)),lift(a){let i=q.findIndex(b=>b>=a);return q[i]===a?p[i]:p[i-1]+a-q[i-1]}}}
let compressionChecks=0,compressionSat=0;
for(let t=0;t<180;t++){let n=3+rnd(2),x=5+rnd(8),cs=[];for(let j=rnd(7);j>0;j--){let a=rnd(n),b=rnd(n),c=rnd(n);if(a!==b&&a!==c&&b!==c)cs.push([a,b,c,rnd(2)?1:-1])}let f=ren(n,cs);if(!f)continue;let L=[],U=[];for(let i=0;i<n;i++){let a=1+rnd(x),b=1+rnd(x);L.push(Math.min(a,b));U.push(Math.max(a,b))}let {X,L:LL,U:UU,lift}=compress(n,x,L,U);let signed=(l,u,X)=>[l.map((v,i)=>f[i]?X+1-u[i]:v),u.map((v,i)=>f[i]?X+1-l[i]:v)];let r=closure(n,X,cs,f,...signed(LL,UU,X));let brute=false;for(let a0 of tuples(n,x)){let a=a0.map(v=>v+1);if(a.every((v,i)=>L[i]<=v&&v<=U[i])&&cs.every(c=>native(c,a))){brute=true;break}}assert(r.ok===brute);if(r.ok){let a=r.l.map((v,i)=>lift(f[i]?X+1-v:v));assert(a.every((v,i)=>L[i]<=v&&v<=U[i])&&cs.every(c=>native(c,a)));compressionSat++}compressionChecks++}
console.log({compressionChecks,compressionSat});
