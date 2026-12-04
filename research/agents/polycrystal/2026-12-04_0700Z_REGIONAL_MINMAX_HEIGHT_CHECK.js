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

function optimum(events,d,tree){
 const U=events.map(e=>basis(e.rows)),all=events.map((_,i)=>i);let width=0,joins=0;
 function visit(t){let ids=indices(t),S=new Set(ids),W=basis(ids.flatMap(i=>U[i])),O=basis(all.filter(i=>!S.has(i)).flatMap(i=>U[i])),B=intersect(W,O),w=B.length;
 width=Math.max(width,w);assert(w<=20,"state cap");let costs=Array(2**w).fill(Infinity),ptr=[];
 if(typeof t==="number"){let e=events[t];if(e.cost){for(let j=0;j<costs.length;j++){let z=solve([...B,e.rows[0]],[...bits(BigInt(j),w),0]);costs[j]=z===null?e.cost:1}}else{let bad=solve(e.rows,e.rhs),target=bad===null?null:evals(B,bad),q=1n<<BigInt(W.length-w);for(let j=0;j<costs.length;j++)if(q-(target===BigInt(j)?1n:0n)>0n)costs[j]=1}return {B,W,costs,t}}
 let l=visit(t[0]),r=visit(t[1]),J=basis([...l.B,...r.B]);assert(J.length<=22,"join cap");
 let lc=l.B.map(b=>coord(J,b)),rc=r.B.map(b=>coord(J,b)),pc=B.map(b=>coord(J,b));
 for(let j=0;j<2**J.length;j++){joins++;let z=BigInt(j),a=Number(evals(lc,z)),b=Number(evals(rc,z)),c=Number(evals(pc,z)),v=Math.max(l.costs[a],r.costs[b]);if(v<costs[c]){costs[c]=v;ptr[c]=[a,b]}}
 return {B,W,costs,ptr,l,r}
 }
 let root=visit(tree),h=root.costs[0],witness=null;
 if(Number.isFinite(h)){let rows=[],rhs=[];function recover(v,j){if(v.l){let [a,b]=v.ptr[j];recover(v.l,a);recover(v.r,b);return}let e=events[v.t],p=bits(BigInt(j),v.B.length),z=solve(v.B,p);
 if(e.cost){let t=solve([...v.B,e.rows[0]],[...p,0]);if(t!==null)z=t;assert((parity(z&e.rows[0])?e.cost:1)===v.costs[j],"cost leaf")}
 else if(!avoid(e,z)){for(let i=0;i<e.rows.length;i++){let t=solve([...v.B,e.rows[i]],[...p,1-e.rhs[i]]);if(t!==null){z=t;break}}assert(avoid(e,z),"event leaf")}
 for(let r of v.W){rows.push(r);rhs.push(parity(r&z))}}recover(root,0);witness=solve(rows,rhs);
 assert(witness!==null&&events.every(e=>e.cost?(parity(witness&e.rows[0])?e.cost:1)<=h:avoid(e,witness)),"root witness")}
 return {h,witness,width,joins}
}
const unit=i=>1n<<BigInt(i);
function native(n,x,F){
 const d=n*(x-1),es=[];
 function atom(v,k,positive){if(k===1||k===x+1)return {constant:positive===(k===1)};return {r:unit(v*(x-1)+k-2),p:positive?1:0}}
 function add(L){if(L.some(l=>l.constant===true))return;let M=new Map();for(let a of L){if(a.constant===false)continue;if(M.has(a.r)&&M.get(a.r)!==a.p)return;M.set(a.r,a.p)}es.push({rows:[...M.keys()],rhs:[...M.values()].map(v=>1-v)})}
 for(let v=0;v<n;v++)for(let k=2;k<x;k++)add([atom(v,k+1,false),atom(v,k,true)]);
 for(let [a,b,c,up] of F)for(let k=1;k<=x;k++)add(up?[atom(a,k+1,true),atom(b,k,false),atom(c,k,false)]:[atom(a,k,false),atom(b,k+1,true),atom(c,k+1,true)]);
 let original=es.length,groups=Array.from({length:original},(_,i)=>[i]);if(!original){es.push({rows:[0n],rhs:[1]});groups.push([0]);original=1}
 for(let v=0;v<n;v++)for(let k=2;k<=x;k++){let r=unit(v*(x-1)+k-2),i=es.slice(0,original).findIndex(e=>e.rows.includes(r));let id=es.length;es.push({rows:[r],cost:k});if(i<0)groups.push([id]);else groups[i].push(id)}
 let oldTree=balanced(Array.from({length:original},(_,i)=>i)),oldDP=dp(es.slice(0,original),d,oldTree),result=optimum(es,d,balanced(groups.map(balanced)));assert(result.width<=Math.max(oldDP.width,3),"augmentation width");
 let vals=result.witness===null?null:Array.from({length:n},(_,v)=>1+Array.from({length:x-1},(_,j)=>parity(result.witness&unit(v*(x-1)+j))).reduce((a,b)=>a+b,0));
 const good=a=>F.every(([i,j,k,up])=>up?(a[i]>a[j]||a[i]>a[k]):(a[i]<a[j]||a[i]<a[k]));
 if(vals)assert(good(vals)&&Math.max(...vals)===result.h,"native witness");
 let best=Infinity,assignments=0;for(let z=0;z<x**n;z++){let k=z,a=[];for(let v=0;v<n;v++){a.push(k%x+1);k=Math.floor(k/x)}assignments++;if(good(a))best=Math.min(best,Math.max(...a))}
 assert(best===result.h,"native optimum mismatch");return {h:best,width:result.width,oldWidth:oldDP.width,joins:result.joins,assignments}
}
let seed=0x8f31a723;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
let total={fixtures:0,sat:0,unsat:0,assignments:0,joins:0,maxWidth:0,augmentationChecks:0};
for(let t=0;t<240;t++){let n=t<200?3+rnd(2):5,x=t<200?n:3,m=1+rnd(7),F=[];for(let j=0;j<m;j++){let a=rnd(n),b=rnd(n),c=rnd(n);while(b===a)b=rnd(n);while(c===a||c===b)c=rnd(n);F.push([a,b,c,rnd(2)])}let a=native(n,x,F);total.fixtures++;if(Number.isFinite(a.h))total.sat++;else total.unsat++;total.assignments+=a.assignments;total.joins+=a.joins;total.maxWidth=Math.max(total.maxWidth,a.width);total.augmentationChecks++}
return total;
}
console.log(JSON.stringify(main(),null,2));
