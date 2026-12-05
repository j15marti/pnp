function checks(){
const assert=(x,m)=>{if(!x)throw Error(m)};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const chi=(h,x)=>parity(h&x)?-1:1;
function rank(x,n){let a=Array.from({length:n},(_,i)=>(x>>(i*n))&((1<<n)-1)),r=0;for(let j=0;j<n;j++){let k=a.findIndex((v,i)=>i>=r&&((v>>j)&1));if(k<0)continue;[a[k],a[r]]=[a[r],a[k]];for(let i=0;i<n;i++)if(i!==r&&((a[i]>>j)&1))a[i]^=a[r];r++}return r}
function ball(n,r){return Array.from({length:1<<(n*n)},(_,x)=>x).filter(x=>rank(x,n)<=r)}
function formula(n,r){let sum=0n;for(let i=0;i<=r;i++){let a=1n,b=1n;for(let j=0;j<i;j++){a*=((1n<<BigInt(n))-(1n<<BigInt(j)))**2n;b*=(1n<<BigInt(i))-(1n<<BigInt(j))}assert(a%b===0n,"rank integer");sum+=a/b}return sum}
let counts={volumes:0,greedySteps:0,decodedChallenges:0,linearCodeTests:0,frameTests:0,syndromeTests:0,cacheTests:0};
const results=[];
function spanAdd(C,a){return [...new Set([...C,...C.map(x=>x^a)])].sort((a,b)=>a-b)}
function cover(C,B){return new Set(C.flatMap(c=>B.map(b=>b^c)))}
for(let n=1;n<=3;n++){const M=1<<(n*n);for(let r=0;r<=n;r++){
 const B=ball(n,r);assert(BigInt(B.length)===formula(n,r),"volume");counts.volumes++;
 let C=[0], covered=cover(C,B), trace=[M-covered.size];
 while(covered.size<M){
 const U=Array.from({length:M},(_,x)=>x).filter(x=>!covered.has(x));const us=new Set(U);let best=Infinity,a0=0;
 for(let a=0;a<M;a++){let z=0;for(const x of U)if(us.has(x^a))z++;if(z<best){best=z;a0=a}}
 assert(best*M<=U.length**2,"greedy average");C=spanAdd(C,a0);covered=cover(C,B);assert(M-covered.size===best,"intersection");
 counts.greedySteps++;trace.push(best);
 }
 let c=Math.log2(C.length);assert(c>=Math.log2(M/B.length)-1e-10,"sphere floor");
 assert(c<=Math.min(n*n,Math.ceil(Math.log2(M/B.length)+Math.log2(n*n+1))),"upper cap");
 for(let h=0;h<M;h++){const a=C.find(a=>rank(h^a,n)<=r);assert(a!==undefined,"cover decoder");
 for(const x of [0,1,M-1,(h*11)%M])assert((chi(a,x)*chi(h^a,x))===chi(h,x),"decoder parity");
 counts.decodedChallenges++}
 results.push({n,r,V:B.length,cache:c,uncovered:trace})
}}
let subspaces=new Map([["0",[0]]]), queue=[[0]];while(queue.length){let C=queue.shift();for(let a=0;a<16;a++){let C2=spanAdd(C,a),key=C2.join(",");if(!subspaces.has(key)){subspaces.set(key,C2);queue.push(C2)}}}
let linearMin=Infinity, hostile=null;
for(const C of subspaces.values())for(let r=0;r<=2;r++){
 const B=ball(2,r);const A=Array.from({length:16},(_,x)=>x).filter(x=>C.every(c=>parity(c&x)===0));
 const reps=new Set(B.map(h=>A.map(x=>chi(h,x)).join(",")));
 const isCover=cover(C,B).size===16;assert(isCover===(reps.size===A.length),"linear equivalence");
 if(r===1&&isCover)linearMin=Math.min(linearMin,Math.log2(C.length));
 if(r===1&&!isCover&&A.length<=B.length&&hostile===null)hostile={C,A,rank:reps.size};
 counts.linearCodeTests++;
}
function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}
function basis(A,B){let q=[];for(const h of B){let v=A.map(x=>chi(h,x));for(let pass=0;pass<2;pass++)for(const u of q){let d=dot(u,v);v=v.map((z,i)=>z-d*u[i])}let norm=Math.sqrt(dot(v,v));if(norm>1e-8)q.push(v.map(z=>z/norm))}return q}
function proj(A,q,h){let v=A.map(x=>chi(h,x));return q.reduce((s,u)=>s+dot(u,v)**2,0)/A.length}
let seed=20261205;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let t=0;t<1200;t++){
 let A=Array.from({length:16},(_,x)=>x).filter(x=>((t<16?t+1:rng()>>>16)>> (x%16))&1);if(!A.length)A=[t%16];
 let r=t%3,B=ball(2,r),q=basis(A,B),all=Array.from({length:16},(_,h)=>h);
 let e=all.reduce((s,h)=>s+proj(A,q,h),0)/16;
 assert(Math.abs(e-q.length/A.length)<1e-8,"tight frame");counts.frameTests++;
 for(let v=0;v<=4;v++){let H=all.slice(0,1<<v),hist=new Map;for(let x of A){let k=x&((1<<v)-1);hist.set(k,(hist.get(k)||0)+1)}
 let top=[...hist.values()].sort((a,b)=>b-a).slice(0,q.length).reduce((a,b)=>a+b,0)/A.length;
 let e=H.reduce((s,h)=>s+proj(A,q,h),0)/H.length;
 assert(e<=top+1e-8,"syndrome top mass");counts.syndromeTests++}
}
for(let t=0;t<300;t++){let c=t%5,r=t%3,B=ball(2,r),fibers=new Map;for(let x=0;x<16;x++){let u=(rng()>>>16)&((1<<c)-1);if(!fibers.has(u))fibers.set(u,[]);fibers.get(u).push(x)}
 let corr=0;for(let A of fibers.values()){let q=basis(A,B);for(let h=0;h<16;h++){
 // Legal signed predictor: choose best low-rank character or its negation on this fiber.
 let best=Math.max(...B.map(b=>Math.abs(A.reduce((s,x)=>s+chi(h^b,x),0))/A.length));
 assert(best<=Math.sqrt(proj(A,q,h))+1e-8,"projection correlation");
 corr+=A.length/16*best/16;
 }}assert(corr<=Math.min(1,Math.sqrt(B.length*(1<<c)/16))+1e-8,"cache bound");counts.cacheTests++;
}
return {counts,results,linearMin,hostile};
}
console.log(JSON.stringify(checks(), null, 2));
