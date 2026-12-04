// MCB-1/2: deterministic finite verification and tagged-record benchmark.
function run(){
let seed=20261204;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const ok=(q,m)=>{if(!q)throw Error(m)};
const sat=(f,a)=>f.every(([s,u,v,w])=>s*(a[u]-a[v])>0||s*(a[u]-a[w])>0);
function solve(n,f,scan=false,cap=Infinity){
let ev=0;const tick=(k=1)=>{ev+=k;if(ev>cap)throw Error("cap")};
try{
let typ=Array(n).fill(0);
for(const [s,u] of f){tick();if(typ[u]&&typ[u]!==s)return {status:"UNKNOWN",ev};typ[u]=s}
function side(s){
let F=[];for(const c of f){tick();if(c[0]===s)F.push(c)}
let r=Array(n).fill(1);tick(n);
if(scan){
for(let j=0;j<=n;j++){
let change=false;for(const [,u,v,w] of F){tick();let z=1+Math.min(r[v],r[w]);if(z>r[u]){r[u]=z;change=true;if(z>n)return null}}
if(!change)return r
}throw Error("scan invariant")
}
let occ=Array.from({length:n},()=>[]),need=Array(n).fill(0),done=Array(F.length).fill(false),q=[];tick(n);
F.forEach(([,u,v,w],i)=>{tick(3);need[u]++;occ[v].push(i);occ[w].push(i)});
for(let i=0;i<n;i++){tick();if(!need[i])q.push(i)}
for(let j=0;j<q.length;j++){let v=q[j];tick();for(const i of occ[v]){tick();if(done[i])continue;done[i]=true;let u=F[i][1];r[u]=Math.max(r[u],r[v]+1);if(--need[u]===0)q.push(u)}}
if(q.length!==n){let blocked=Array(n).fill(true);q.forEach(v=>blocked[v]=false);let certified=Array(n).fill(false);for(const [,u,v,w] of F){tick();if(blocked[u]&&blocked[v]&&blocked[w])certified[u]=true}for(let v=0;v<n;v++){tick();if(blocked[v])ok(certified[v],"trap")}return null}
return r
}
let a=side(1);if(!a)return {status:"UNSAT",ev};let b=side(-1);if(!b)return {status:"UNSAT",ev};
let ha=1,hb=1;for(let i=0;i<n;i++){tick();ha=Math.max(ha,a[i]);hb=Math.max(hb,b[i])}
let w=typ.map((s,i)=>s===1?a[i]+hb-1:s===-1?hb+1-b[i]:hb);tick(n);
for(const c of f){tick();ok(sat([c],w),"witness")}
return {status:"SAT",ev,ha,hb,h:Math.max(...w),w}
}catch(e){if(e.message==="cap")return {status:"CAPPED",ev};throw e}
}
function brute(n,f,x){let a=Array(n).fill(1);function go(i){if(i===n)return sat(f,a);for(let v=1;v<=x;v++){a[i]=v;if(go(i+1))return true}return false}return go(0)}
let randomChecks=0,minimumChecks=0,trapChecks=0;
for(let j=0;j<500;j++){
let n=3+rand(3),typ=Array.from({length:n},()=>rand(2)?1:-1),f=[];
for(let k=0;k<rand(12)+2;k++){let u=rand(n),v=rand(n),w=rand(n);if(u===v||u===w||v===w)continue;f.push([typ[u],u,v,w])}
let a=solve(n,f),b=solve(n,f,true),truth=brute(n,f,n);ok((a.status==="SAT")===truth,"random exact");ok(a.status===b.status,"scan");
if(truth){let h=1;while(!brute(n,f,h))h++;ok(Math.max(a.ha,a.hb)<=h&&h<=a.h&&a.h<=a.ha+a.hb-1,"height");minimumChecks++}else trapChecks++;
randomChecks++
}
function adapter(n,F){let f=[],p=2*n;for(let i=0;i<n;i++){f.push([1,p,2*i,2*i+1],[-1,p,2*i,2*i+1])}
const rail=l=>2*(Math.abs(l)-1)+(l<0?1:0);
F.forEach((C,j)=>{let [a,b,c]=C.map(rail),u=p+1+j;f.push([1,u,a,b],[1,p,u,c])});
return {n:p+1+F.length,f,p}
}
function pinned(n,f,lo,hi){let r=lo.slice();for(let j=0;j<=n;j++){let change=false;for(const [s,u,v,w] of f){if(s!==1)continue;let z=1+Math.min(r[v],r[w]);if(z>r[u]){r[u]=z;change=true;if(z>hi[u])return null}}if(!change)return sat(f,r)?r:null}return null}
let formulaChecks=0,extensionChecks=0,unboundedChecks=0;const clauses=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>(i>>j&1)?-v:v));
for(let mask=0;mask<256;mask++){
let F=clauses.filter((_,i)=>mask>>i&1),g=adapter(3,F),any=false,actual=false;
for(let t=0;t<8;t++){
let truth=F.every(C=>C.some(l=>Boolean(t>>(Math.abs(l)-1)&1)===(l>0)));any||=truth;let ext=false;
for(let p=2;p<5;p++){
let lo=Array(g.n).fill(1),hi=Array(g.n).fill(5);lo[g.p]=hi[g.p]=p;
for(let i=0;i<3;i++){let low=2*i+((t>>i&1)?0:1),high=low^1;hi[low]=p-1;lo[high]=p+1}
let w=pinned(g.n,g.f,lo,hi);if(w){ok(sat(g.f,w),"adapter witness");ext=true}extensionChecks++;
}
ok(ext===truth,"fixed orientation extension");actual||=ext;
}
ok(any===actual,"adapter decision");formulaChecks++;
if(mask===255||mask===0){let direct=brute(g.n,g.f,2);ok(!direct,"height2 impossible");unboundedChecks++}
}
let localChecks=0;for(let p=1;p<=5;p++)for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++){
let ext=false;for(let u=1;u<=5;u++)if((u>a||u>b)&&(p>u||p>c))ext=true;
if(ext)ok(Math.min(a,b,c)<p,"local necessity");
if(p===3&&[a,b,c].every(v=>v===1||v===4))ok(ext===(Math.min(a,b,c)===1),"canonical exact");localChecks++
}
function honey(k,unsat,reverse){
let n=k*k,adj=Array.from({length:n},()=>[]);const edge=(u,v)=>{adj[u].push(v);adj[v].push(u)};
for(let r=0;r<k;r++)for(let c=0;c<k;c++){let u=r*k+c;if(c+1<k)edge(u,u+1);if(r+1<k&&(r+c)%2===0)edge(u,u+k)}
let cycle=[0,1,2,k+2,k+1,k],typ=Array.from({length:n},(_,i)=>Math.floor(i/k)%2===0?1:-1);if(unsat)cycle.forEach(i=>typ[i]=1);
let f=[];for(let u=0;u<n;u++){let good=adj[u].filter(v=>typ[v]!==typ[u]||(typ[u]===1?v<u:v>u));if(good.length&&adj[u].length>=2){let v=good[0],w=adj[u].find(w=>w!==v);f.push([typ[u],u,v,w])}}
if(unsat)cycle.forEach((u,i)=>f.push([1,u,cycle[(i+5)%6],cycle[(i+1)%6]]));
if(reverse)f.reverse();return {n,f}
}
let bench=[];for(let k of [4,8,16,32,64])for(let bad of [false,true])for(let rev of [false,true]){
let g=honey(k,bad,rev),a=solve(g.n,g.f,false,1000000),b=solve(g.n,g.f,true,1000000);
ok(a.status===(bad?"UNSAT":"SAT"),"honey truth");if(b.status!=="CAPPED")ok(b.status===a.status,"honey scan");
bench.push({n:g.n,m:g.f.length,bad,rev,queue:a.ev,scan:b.ev,scan_status:b.status})
}
return {randomChecks,minimumChecks,trapChecks,formulaChecks,extensionChecks,unboundedChecks,localChecks,bench}
}
console.log(JSON.stringify(run(),null,2));
