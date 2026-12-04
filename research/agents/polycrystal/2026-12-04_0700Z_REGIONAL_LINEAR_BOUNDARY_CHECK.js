// NBR-1 exact affine-event boundary DP. Run: node this_file.js
function main(){
const assert=(c,m)=>{if(!c)throw Error(m)};
const hi=x=>x.toString(2).length-1;
const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
function basis(rows){let p=new Map();for(let x of rows){while(x&&p.has(hi(x)))x^=p.get(hi(x));if(x)p.set(hi(x),x)}return [...p.values()]}
function coord(B,x){let p=new Map();for(let i=0;i<B.length;i++){let v=B[i],c=1n<<BigInt(i);while(v&&p.has(hi(v))){let [a,b]=p.get(hi(v));v^=a;c^=b}assert(v!==0n,"dependent basis");p.set(hi(v),[v,c])}let c=0n;while(x&&p.has(hi(x))){let [a,b]=p.get(hi(x));x^=a;c^=b}assert(x===0n,"outside span");return c}
function intersect(U,V){let p=new Map(),out=[];for(let x of U){while(x&&p.has(hi(x)))x^=p.get(hi(x))[0];if(x)p.set(hi(x),[x,0n])}for(let v of V){let x=v,t=v;while(x&&p.has(hi(x))){let [a,b]=p.get(hi(x));x^=a;t^=b}if(x)p.set(hi(x),[x,t]);else if(t)out.push(t)}return basis(out)}
function solve(rows,rhs){let p=new Map();for(let i=0;i<rows.length;i++){let x=rows[i],b=rhs[i];while(x&&p.has(hi(x))){let [v,c]=p.get(hi(x));x^=v;b^=c}if(!x){if(b)return null}else p.set(hi(x),[x,b])}let z=0n;for(let k of [...p.keys()].sort((a,b)=>a-b)){let [v,b]=p.get(k);if(parity(v&z)!==b)z|=1n<<BigInt(k)}return z}
const evals=(B,z)=>B.reduce((m,b,i)=>m|(BigInt(parity(b&z))<<BigInt(i)),0n);
const bits=(m,k)=>Array.from({length:k},(_,i)=>Number((m>>BigInt(i))&1n));
const avoid=(e,z)=>e.rows.some((r,i)=>parity(r&z)!==e.rhs[i]);
const balanced=a=>a.length===1?a[0]:[balanced(a.slice(0,a.length>>1)),balanced(a.slice(a.length>>1))];
const indices=t=>typeof t==="number"?[t]:[...indices(t[0]),...indices(t[1])];
function dp(events,d,tree){let metrics={nodes:0,width:0,maxJoin:0,states:0,joins:0};const U=events.map(e=>basis(e.rows));const all=events.map((_,i)=>i);assert(indices(tree).slice().sort((a,b)=>a-b).join()===all.join(),"partition");
function visit(t){let ids=indices(t),set=new Set(ids),W=basis(ids.flatMap(i=>U[i])),O=basis(all.filter(i=>!set.has(i)).flatMap(i=>U[i])),B=intersect(W,O);let w=B.length;assert(w<=20,"checker state cap");metrics.nodes++;metrics.width=Math.max(metrics.width,w);metrics.states+=2**w;let counts=Array(2**w).fill(0n),ptr=[];
if(typeof t==="number"){let e=events[t],bad=solve(e.rows,e.rhs),target=bad===null?null:evals(B,bad),q=1n<<BigInt(W.length-w);for(let j=0;j<counts.length;j++)counts[j]=q-(target===BigInt(j)?1n:0n);return {B,W,counts,t}}
let l=visit(t[0]),r=visit(t[1]),J=basis([...l.B,...r.B]);let jc=J.length;assert(jc<=22,"checker join cap");metrics.maxJoin=Math.max(metrics.maxJoin,jc);const lc=l.B.map(b=>coord(J,b)),rc=r.B.map(b=>coord(J,b)),pc=B.map(b=>coord(J,b));for(let j=0;j<2**jc;j++){metrics.joins++;let z=BigInt(j),a=Number(evals(lc,z)),b=Number(evals(rc,z)),c=Number(evals(pc,z));let prod=l.counts[a]*r.counts[b];if(prod){counts[c]+=prod;ptr[c]=[a,b]}}return {B,W,counts,ptr,l,r}}
let root=visit(tree),total=root.counts[0]*(1n<<BigInt(d-root.W.length)),witness=null;
if(total){let rows=[],rhs=[];function recover(v,j){if(v.l){let [a,b]=v.ptr[j];recover(v.l,a);recover(v.r,b);return}let e=events[v.t],p=bits(BigInt(j),v.B.length),z=solve(v.B,p);assert(z!==null,"boundary inconsistent");if(!avoid(e,z)){for(let i=0;i<e.rows.length;i++){let h=solve([...v.B,e.rows[i]],[...p,1-e.rhs[i]]);if(h!==null){z=h;break}}}assert(avoid(e,z),"leaf witness");for(let r of v.W){rows.push(r);rhs.push(parity(r&z))}}recover(root,0);witness=solve(rows,rhs);assert(witness!==null&&events.every(e=>avoid(e,witness)),"global witness")}
return {total,witness,...metrics}}
let seed=624915;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let small=0,brute=0,joins=0,states=0,checked=0;
for(let t=0;t<240;t++){let d=2+rnd(7),m=1+rnd(8),es=Array.from({length:m},()=>{let k=1+rnd(4);return {rows:Array.from({length:k},()=>BigInt(rnd(2**d))),rhs:Array.from({length:k},()=>rnd(2))}});let ids=es.map((_,i)=>i);for(let i=ids.length-1;i;i--){let j=rnd(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}let result=dp(es,d,balanced(ids)),count=0n;for(let z=0;z<2**d;z++){brute++;if(es.every(e=>avoid(e,BigInt(z))))count++}assert(count===result.total,"small count mismatch");small++;joins+=result.joins;states+=result.states;if(result.witness!==null)checked++}
const unit=i=>1n<<BigInt(i);
let high=[{rows:Array.from({length:128},(_,i)=>unit(i)),rhs:Array(128).fill(0)},{rows:[unit(0),unit(128)],rhs:[0,0]}];let h=dp(high,129,[0,1]);assert(h.total===3n*(1n<<127n)-1n,"high-rank count");
function coloring(n,edges,groups){let es=[];for(let i=0;i<n;i++)es.push({rows:[unit(2*i),unit(2*i+1)],rhs:[0,0]});for(let [i,j] of edges)es.push({rows:[unit(2*i)^unit(2*j),unit(2*i+1)^unit(2*j+1)],rhs:[0,0]});return dp(es,2*n,balanced(groups.map(balanced)))}
let prism=[];for(let n of [4,8,16,32,64]){let edges=[],groups=Array.from({length:n},(_,i)=>[2*i,2*i+1]);for(let i=0;i<n;i++){let k=(i+1)%n;for(let e of [[2*i,2*i+1],[2*i,2*k],[2*i+1,2*k+1]]){groups[i].push(2*n+edges.length);edges.push(e)}}let a=coloring(2*n,edges,groups);assert(a.total>0n,"prism SAT");if(n===4){let cnt=0n;for(let z=0;z<3**(2*n);z++){let c=z,cols=[];for(let i=0;i<2*n;i++){cols.push(c%3);c=Math.floor(c/3)}if(edges.every(([u,v])=>cols[u]!==cols[v]))cnt++}assert(a.total===cnt,"prism brute")}
prism.push({columns:n,variables:4*n,events:5*n,width:a.width,maxJoin:a.maxJoin,states:a.states,joins:a.joins,count:a.total.toString()})}
let k4=coloring(4,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],[[0,1,2,3,4,5,6,7,8,9]]);assert(k4.total===0n,"K4 UNSAT");
return {small,brute,joins,states,witnesses:checked,high:{width:h.width,states:h.states,joins:h.joins,count:h.total.toString()},prism,k4:k4.total.toString()}
}
console.log(JSON.stringify(main(),null,2));
