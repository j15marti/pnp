/* PSG checker: node this-file.js; fixed seed, independent direct truth-table and clique references. */
const run=function(){
const started=Date.now();let seed=2026120514;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};const bit=i=>1n<<BigInt(i);const has=(x,i)=>!!(x&bit(i));const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+': '+a+' != '+b)};
const count={closureTests:0,closureOr:0,conflictTests:0,branchTrials:0,accepted:0,weightVisits:0,bruteAssignments:0,affineRankChecks:0,syndromeChecks:0,overlapChecks:0,collisionChecks:0};
function closure(n,arcs){const r=Array.from({length:n},(_,i)=>bit(i));for(const [a,b] of arcs)r[a]|=bit(b);for(let j=0;j<n;j++)for(let i=0;i<n;i++){count.closureTests++;if(has(r[i],j)){r[i]|=r[j];count.closureOr++}}return r}
function basis(vs){const B=[];for(let x of vs){for(const b of B)x=Math.min(x,x^b);if(x){B.push(x);B.sort((a,b)=>b-a)}}return B}
function bignumRank(vs){const B=[];for(let x of vs){for(const b of B)if((x^b)<x)x^=b;if(x){B.push(x);B.sort((a,b)=>a>b?-1:1)}}return B.length}
function sat(n,C,x){return C.every(([a,b])=>has(x,a>>1)===!!(a&1)||has(x,b>>1)===!!(b&1))}
function analyze(n,C,W){
const arcs0=[];for(const [a,b] of C)arcs0.push([a^1,b],[b^1,a]);const R0=closure(2*n,arcs0);for(let i=0;i<n;i++)if(has(R0[2*i],2*i+1)&&has(R0[2*i+1],2*i))return null;
let selected=0n,x=0n;const consistent=s=>{for(let i=0;i<n;i++)if(has(s,2*i)&&has(s,2*i+1))return false;return true};
for(let i=0;i<n;i++){if(!has(selected,2*i)&&!has(selected,2*i+1)){let z=selected|R0[2*i];selected=consistent(z)?z:selected|R0[2*i+1];if(!consistent(selected))throw Error('bad model')};if(has(selected,2*i+1))x|=bit(i)}if(!sat(n,C,x))throw Error('model');
const arcs=[],forbid=Array(n).fill(0n);
for(const [a,b] of C){const i=a>>1,j=b>>1,A=has(x,i)===!!(a&1),B=has(x,j)===!!(b&1);if(A&&B){forbid[i]|=bit(j);forbid[j]|=bit(i)}else if(A)arcs.push([i,j]);else if(B)arcs.push([j,i]);else throw Error('base')}
const R=closure(n,arcs), groups=new Map(),weights=new Map(W.map((v,i)=>[bit(i),v]));
function weight(s){let v=0;while(s){let z=s&-s;s^=z;v^=weights.get(z);count.weightVisits++}return v}
for(let i=0;i<n;i++){let bad=0n;for(let j=0;j<n;j++)if(has(R[i],j))bad|=forbid[j];count.conflictTests++;if(R[i]&bad)continue;if(!groups.has(R[i]))groups.set(R[i],{cl:R[i],bad,mask:0n});groups.get(R[i]).mask|=bit(i)}
const G=[...groups.values()];for(const g of G)g.w=weight(g.mask);
const rho=basis(G.map(g=>g.w)).length, found=new Map([[0,{flip:0n,h:0}]]);let maxDepth=0;
function dfs(start,mask,bad,chosen,B,v){
if(!found.has(v)||found.get(v).h>chosen.length)found.set(v,{flip:mask,h:chosen.length});
maxDepth=Math.max(maxDepth,chosen.length);
if(chosen.length===rho)return;
for(let i=start;i<G.length;i++){count.branchTrials++;const g=G[i];count.conflictTests++;
if((g.cl&bad)||chosen.some(j=>(G[j].cl&g.mask)||(g.cl&G[j].mask)))continue;
const next=basis([...B,g.w]);if(next.length===B.length)continue;
count.accepted++;dfs(i+1,mask|g.cl,bad|g.bad,[...chosen,i],next,v^weight(g.cl&~mask))}
}
dfs(0,0n,0n,[],[],0);
for(const [v,z] of found){if(!sat(n,C,x^z.flip))throw Error('invalid candidate');eq(weight(z.flip),v,'syndrome');count.syndromeChecks++}
return {x,G,rho,found,maxDepth,weight};
}
let small={formulas:0,baseUnsat:0,modelCount:0,images:0,nonAffine:0,maxRank:0,maxGenerators:0,fullRankMissing:0,minimumGeneratorDifferences:0},firstDifference=null;
for(let t=0;t<600;t++){
const n=1+rand(10), k=1+rand(5), m=rand(4*n+1), C=[], plant=t%2?BigInt(rand(1<<n)):null;
for(let j=0;j<m;j++){let a=rand(2*n),b=rand(2*n);if(plant!==null&&!(has(plant,a>>1)===!!(a&1)||has(plant,b>>1)===!!(b&1)))a^=1;C.push([a,b])}
const W=Array.from({length:n},()=>rand(1<<k));const A=analyze(n,C,W);let models=[];
for(let i=0;i<1<<n;i++){count.bruteAssignments++;if(sat(n,C,BigInt(i)))models.push(BigInt(i))}
small.formulas++;small.modelCount+=models.length;if(!models.length){eq(A,null,'base unsat');small.baseUnsat++;continue}
if(!A)throw Error('lost SAT');const diffs=models.map(x=>x^A.x),R=bignumRank(diffs);eq(R,A.G.length,'affine hull');count.affineRankChecks++;
const image=new Map();for(const z of diffs){const v=A.weight(z);let gs=A.G.filter(g=>!!(z&g.mask));let h=gs.filter(g=>!gs.some(f=>f!==g&&!!(f.cl&g.mask))).length;if(!image.has(v)||h<image.get(v))image.set(v,h)}
eq(A.found.size,image.size,'image size');for(const [v,h] of image){if(!A.found.has(v))throw Error('missing syndrome');let h2=A.found.get(v).h;if(h2<h||h2>A.rho)throw Error('generator bound');if(h2!==h){small.minimumGeneratorDifferences++;if(!firstDifference)firstDifference={n,C,W,base:String(A.x),v,h,h2}}count.syndromeChecks++}
small.images+=image.size;small.maxRank=Math.max(small.maxRank,A.rho);small.maxGenerators=Math.max(small.maxGenerators,A.maxDepth);
if(image.size<2**A.rho){small.nonAffine++;if(A.rho===k)small.fullRankMissing++}
}
let growth=[];
for(const n of [10,30,100,300])for(const kind of ['chain','cross-conflict','independent']){
let C=[],W=Array.from({length:n},(_,i)=>1<<(i%2));if(kind==='chain'){for(let i=0;i<n-1;i++)C.push([2*i,2*(i+1)+1])}else if(kind==='cross-conflict'){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if((i%2)!==(j%2))C.push([2*i,2*j])}
const before={...count},time=Date.now(),A=analyze(n,C,W);eq(A.rho,2,'growth rank');eq(A.found.has(3),kind!=='cross-conflict','growth target');
growth.push({n,kind,clauses:C.length,rho:A.rho,syndromes:A.found.size,target3:A.found.has(3),generators:A.G.length,branchTrials:count.branchTrials-before.branchTrials,closureTests:count.closureTests-before.closureTests,ms:Date.now()-time});
}
let clique={cases:0,sat:0,unsat:0,checks:0};for(let t=0;t<160;t++){let k=2+rand(3),q=2+rand(3),n=k*q,C=[],edges=new Set();for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(Math.floor(i/q)===Math.floor(j/q)||rand(100)<45)C.push([2*i,2*j]);else edges.add(i*n+j)}
let yes=false;function ref(pos,V){if(pos===k){yes=true;return}for(let i=pos*q;i<(pos+1)*q;i++){clique.checks++;if(V.every(j=>edges.has(j*n+i)))ref(pos+1,[...V,i])}}ref(0,[]);
const A=analyze(n,C,Array.from({length:n},(_,i)=>1<<Math.floor(i/q)));eq(A.rho,k,'clique rank');eq(A.found.has((1<<k)-1),yes,'clique');clique.cases++;clique[yes?'sat':'unsat']++}
let collisions=[];for(let h=2;h<=9;h++){
let W=Array.from({length:2**h-1},(_,i)=>i+1);const full=(1<<h)-1;let union=0;
for(let T=1;T<=full;T++){let s=0;for(const M of W)if((M&T)===T)s^=1;eq(s,T===full?1:0,'intersection collision');count.collisionChecks++;union^=s}
eq(union,1,'union differs');collisions.push({h,coreVariables:W.length,properIntersections:full-1,fullIntersection:1,union:1});
}
for(let t=0;t<1000;t++){let h=1+rand(6),m=1+rand(20),masks=Array.from({length:m},()=>rand(1<<h)),W=Array.from({length:m},()=>rand(16));let a=0,b=0;for(let j=0;j<m;j++)if(masks[j])a^=W[j];for(let J=1;J<1<<h;J++)for(let j=0;j<m;j++)if((masks[j]&J)===J)b^=W[j];eq(a,b,'mobius');count.overlapChecks++}
return {seed:2026120514,small,firstDifference,growth,clique,collisions,count,elapsedMs:Date.now()-started};
};
console.log(JSON.stringify(run(),null,2));
