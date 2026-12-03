// PG-RCP-1 checker. Node.js, no packages. Exhaustive edge-space oracle,
// not a production Pfaffian implementation. All arithmetic exact BigInt.
"use strict";
let seed=20261203;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function assert(c,msg){if(!c)throw Error(msg);}
function rankBasis(n,eq){
 const rows=Array(n).fill(0),basis=[];
 for(const [u,v] of eq){if(u===v)continue;let x=(1<<u)^(1<<v),z=x;
 for(let j=n-1;j>=0;j--)if(z>>j&1){if(rows[j])z^=rows[j];else{rows[j]=z;basis.push(x);break;}}}
 return basis;
}
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function spinSum(n,E,T,B){
 let z=0n;
 for(let x=0;x<(1<<n);x++){
 let c=0;for(const [u,v,w,p] of E)if(((x>>u^x>>v)&1)!==p)c+=w;
 z+=(parity(x&T)?-1n:1n)*B**BigInt(c);
 }return z;
}
function treePath(n,E,T){
 // Solve incidence system using a spanning forest of the nonconstant edges.
 const adj=Array.from({length:n},()=>[]),seen=Array(n).fill(false);
 E.forEach(([u,v],j)=>{adj[u].push([v,j]);adj[v].push([u,j]);});
 let mask=0;
 for(let root=0;root<n;root++)if(!seen[root]){
 const order=[root],pa=Array(n).fill(-1),pe=Array(n).fill(-1);seen[root]=true;
 for(let i=0;i<order.length;i++)for(const [v,j] of adj[order[i]])if(!seen[v]){seen[v]=true;pa[v]=order[i];pe[v]=j;order.push(v);}
 for(let i=order.length-1;i>0;i--){const v=order[i];if(T>>v&1){mask^=1<<pe[v];T^=(1<<v)^(1<<pa[v]);}}
 if(T>>root&1)return null;
 }return mask;
}
function evenMasks(E){
 let out=[];for(let x=0;x<(1<<E.length);x++){
 let t=0;for(let j=0;j<E.length;j++)if(x>>j&1)t^=(1<<E[j][0])^(1<<E[j][1]);
 if(!t)out.push(x);
 }return out;
}
function moment(n,E,T,B,masks){
 const P=treePath(n,E,T);if(P===null)return 0n;
 const ab=E.map(([u,v,w,p])=>{let z=B**BigInt(w);return [z+1n,p?z-1n:1n-z];});
 let z=0n;
 for(const f of masks){let prod=1n;for(let j=0;j<E.length;j++)prod*=ab[j][((f^P)>>j)&1];z+=prod;}
 const num=z*(1n<<BigInt(n)),den=1n<<BigInt(E.length);
 assert(num%den===0n,"moment not integral");return num/den;
}
let cases=0,moments=0,radix=0,odd=0;
function check(n,edges,eq){
 const E=edges.filter(e=>e[2]>0), B=1n<<BigInt(n+1), basis=rankBasis(n,eq),r=basis.length,masks=evenMasks(E);
 let sum=0n;
 for(let a=0;a<(1<<r);a++){
 let T=0;for(let j=0;j<r;j++)if(a>>j&1)T^=basis[j];
 const z=moment(n,E,T,B,masks);
 assert(z===spinSum(n,E,T,B),"path swap moment");
 if(treePath(n,E,T)===null)odd++;
 moments++;sum+=z;
 }
 const d=1n<<BigInt(r);assert(sum%d===0n,"projection integral");
 const Z=sum/d;
 let direct=0n, hist=new Map();
 for(let x=0;x<(1<<n);x++){
 if(eq.some(([u,v])=>((x>>u^x>>v)&1)))continue;
 let cost=0;for(const [u,v,w,p] of edges)if(((x>>u^x>>v)&1)!==p)cost+=w;
 direct+=B**BigInt(cost);hist.set(cost,(hist.get(cost)||0)+1);
 }
 assert(Z===direct,"projected partition");
 let z=Z;for(let c=0;z>0n;c++){assert(z%B===BigInt(hist.get(c)||0),"radix digit");z/=B;radix++;}
 cases++;
}
for(let trial=0;trial<200;trial++){
 const n=5+rand(4),E=[];
 // Planar fan graph, sometimes disconnected by deleting zero-cost edges.
 for(let j=1;j<n;j++)if(rand(5))E.push([0,j,1+rand(3),rand(2)]);
 for(let j=1;j<n-1;j++)E.push([j,j+1,rand(4),rand(2)]);
 const eq=Array.from({length:1+rand(4)},()=>[rand(n),rand(n)]);
 check(n,E,eq);
}
check(5,[[0,1,1,0],[2,3,2,1]],[[0,2],[1,4]]);
check(4,[[0,1,1,1],[1,2,1,1],[2,3,1,1]],[[0,3]]);
// Faithful NAE adapter truth check, using +/-1 spins.
let clauseChecks=0;
function nae(a,b,c){return (1+a*b+b*c+c*a)/4;}
for(let x=0;x<8;x++){
 const a=x&1?1:-1,b=x&2?1:-1,c=x&4?1:-1;
 assert(Math.min(...[-1,1].map(u=>nae(a,b,u)+nae(-u,c,-1)))===+(x===0),"faithful clause");
 clauseChecks++;
}
console.log(JSON.stringify({cases,moments,radix,oddComponentCharacters:odd,clauseChecks,discrepancies:0}));
