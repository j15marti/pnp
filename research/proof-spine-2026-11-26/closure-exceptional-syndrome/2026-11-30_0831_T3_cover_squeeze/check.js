function run(){
const assert=(x,s)=>{if(!x)throw Error(s)};
const fib=[0n,1n];for(let i=2;i<=256;i++)fib.push(fib[i-1]+fib[i-2]);
function checkComponent(v,a,t,I){let u=BigInt(v-a);assert(I**33n*7n**(22n*u)>= (1n<<BigInt(12*(2*v-a+t)))*8n**(22n*u),"component");}
for(let v=1;v<=250;v++){checkComponent(v,v-1,Math.floor(v/2),fib[v+2]);if(v>=3)checkComponent(v,v,Math.ceil(v/2),fib[v-1]+fib[v+1]);}checkComponent(2,2,1,3n);
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const F=[];let k=3;for(let [l,y] of [[1,2],[-1,3]])for(let z of [y,-y]){F.push(...S([l,z,z],k+1,k+2,k+3));k+=3}
const truth=(l,x)=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0);
const energy=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>truth(l,x)),0);
let near=0;while(energy(F,near)!==1)near++;let bad=F.findIndex(c=>!c.some(l=>truth(l,near))),G;for(let l of F[bad]){let j=F.findIndex(c=>c.includes(-l)&&c.filter(t=>truth(t,near)).length>=2);if(j>=0){G=F.map((c,i)=>c.map(t=>i===bad&&t===l||i===j&&t===-l?-t:t));break;}}
let seed=17171;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let generated=0;function randomF(n){for(;;){generated++;let a=[];for(let v=1;v<=n;v++)a.push(v,v,-v,-v);for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}let C=[];for(let i=0;i<a.length;i+=3)C.push(a.slice(i,i+3));if(C.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(C.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===C.length)return C;}}
function rank(F,n){let B=new Map();for(let c of F){let v=c.reduce((a,l)=>a^(1<<(Math.abs(l)-1)),0);while(v){let p=31-Math.clz32(v);if(B.has(p))v^=B.get(p);else{B.set(p,v);break}}}return n-B.size}
function cert(T,n,x,g,exact,d){let U=Array(n).fill(true),c2=0,e=0;let ts=T.map(c=>c.filter(l=>truth(l,x)).map(l=>Math.abs(l)-1));for(let i of g)U[i]=false;
for(let j=0;j<T.length;j++){let a=ts[j];if(a.length===1)U[a[0]]=false;if(a.length===2)c2++;if(a.length===0){e++;if(exact)for(let l of T[j])U[Math.abs(l)-1]=false;}}
let f=U.filter(Boolean).length,adj=Array.from({length:n},()=>[]),a=0,b=0;for(let t of ts){if(t.every(v=>U[v])){if(t.length===2){adj[t[0]].push(t[1]);adj[t[1]].push(t[0]);a++}if(t.length===3)b++;}}
let vis=Array(n).fill(false),tau=0,I=1n;
for(let i=0;i<n;i++)if(U[i]&&!vis[i]){let stack=[i],v=0,twice=0;vis[i]=true;while(stack.length){let j=stack.pop();v++;twice+=adj[j].length;for(let w of adj[j])if(!vis[w]){vis[w]=true;stack.push(w)}}let q=twice/2;assert(q===v-1||q===v,"component shape");let t=q===v?Math.ceil(v/2):Math.floor(v/2),j=q===v&&v>=3?fib[v-1]+fib[v+1]:fib[v+2];tau+=t;I*=j;checkComponent(v,q,t,j);}
assert(2*a+3*b<=2*f,"occurrence");assert(2*f>=c2+(exact?-3:3)*e-2*g.length,"conservation");assert(I**11n*7n**BigInt(11*b)>=(1n<<BigInt(4*(2*f-a+tau)))*8n**BigInt(11*b),"coupled");
const dim=Math.max(0,d-g.length-(exact?2*e:0)-c2+a-tau);
return {f,a,b,tau,I,dim,e,c2};}
let cases=[[F,15,"BKS-NO"],[G,15,"BKS-YES"]];for(let n of [3,6,9,12])for(let i=0;i<4;i++)cases.push([randomF(n),n,"random"]);
let stats={componentChecks:499,generated,formulas:[],assignments:0,certificates:0,strictlyImprovedCertificates:0,newFloorChecks:0,nonemptyBins:0};
for(let [T,n,label] of cases){let pos=Array(n).fill(0),neg=pos.slice();for(let c of T){assert(new Set(c.map(Math.abs)).size===3,"proper");for(let l of c)(l>0?pos:neg)[Math.abs(l)-1]++;}assert(pos.every(z=>z===2)&&neg.every(z=>z===2),"balance");let d=rank(T,n),energies=Array.from({length:2**n},(_,x)=>energy(T,x));stats.assignments+=energies.length;let hist=Array(T.length+1).fill(0);for(let e of energies)hist[e]++;
let guards=[[],[0],[0,1],[1,Math.min(2,n-1)]];for(let g of guards){let counts=Array.from({length:2**g.length},()=>Array(T.length+1).fill(0));let tag=x=>g.reduce((a,v,j)=>a+(((x>>v)&1)<<j),0);for(let x=0;x<energies.length;x++)counts[tag(x)][energies[x]]++;
let cum=counts.map(row=>row.map((_,i)=>row.slice(0,i+1).reduce((a,b)=>a+b,0)));
for(let t=0;t<counts.length;t++)for(let e=0;e<=T.length;e++){for(let exact of [true,false]){let C=(exact?counts:cum)[t][e];if(C){let a=Math.max(0,d-3*g.length+(exact?-5:3)*e);if(!exact&&!counts[t][e])continue;assert(BigInt(C)**15n>=1n<<BigInt(4*a),"new universal floor");stats.newFloorChecks++;}stats.nonemptyBins+=+(C>0);}}
for(let x=0;x<energies.length;x+=(g.length?16:1)){for(let exact of [true,false]){let z=cert(T,n,x,g,exact,d),C=(exact?counts:cum)[tag(x)][z.e];assert(BigInt(C)*8n**BigInt(z.b)>=z.I*7n**BigInt(z.b),"Harris lower");assert(BigInt(C)>=1n<<BigInt(z.dim),"affine lower");let old=Math.max(0,(z.c2+(exact?-3:3)*z.e-2*g.length)/3,d-g.length-z.c2-(exact?2*z.e:0));let now=Math.max(Math.log2(Number(z.I))+z.b*Math.log2(7/8),z.dim);if(now>old+1e-9)stats.strictlyImprovedCertificates++;stats.certificates++;}}
}stats.formulas.push({n,m:T.length,label,d,Z0:hist[0],Z1:hist[1],hist});}
return stats;
}
console.log(JSON.stringify(run(),null,2));
