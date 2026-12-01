// Exact guard/polar rank hybrid. Import QCR implementation with its affine/RREF helpers.
// Standalone execution: node hybrid.js
const fs=require("fs");
const base=fs.readFileSync(require("path").join(__dirname,"qcr.js"),"utf8");
const F=new Function(base.replace('const crypto=require("crypto");','').replace(/module\.exports=[\s\S]*$/,'return {grid,native,rref,affine,model,countFourier,bit}'))();
const guards=require("./guard_results.json");
function hybrid(B,G){
 const {X,M,Q}=B, r=X.r, V=Array.from({length:r},(_,i)=>i).filter(i=>!G.includes(i)), gi=new Map(G.map((i,k)=>[i,k])),vi=new Map(V.map((i,k)=>[i,k]));
 const A=F.model(V.length), bit=F.bit;
 // Each q is represented by a constant-in-guard quadratic, affine corrections for single guards,
 // and a list of guard-guard quadratic terms.
 const pre=Q.map(q=>{
   let z=q&1n;const delta=G.map(()=>0n), gg=[];
   for(let i=0;i<r;i++)if(q&bit(i+1)){if(gi.has(i))delta[gi.get(i)]^=1n;else z^=bit(vi.get(i)+1)}
   for(let k=0;k<M.pairs.length;k++)if(q&bit(r+1+k)){
     let [i,j]=M.pairs[k],a=gi.has(i),b=gi.has(j);
     if(a&&b)gg.push([gi.get(i),gi.get(j)]);
     else if(a||b)delta[gi.get(a?i:j)]^=bit(vi.get(a?j:i)+1);
     else z^=bit(A.idx[vi.get(i)][vi.get(j)]);
   }return {z,delta,gg}
 });
 let count=0n, rejected=0, survivors=0, maxRank=0, terms=0;
 for(let t=0;t<2**G.length;t++){
   const chosen=G.map((_,i)=>!!(t&2**i));
   const rows=pre.map(({z,delta,gg})=>{for(let i=0;i<G.length;i++)if(chosen[i])z^=delta[i];for(const [i,j] of gg)if(chosen[i]&&chosen[j])z^=1n;return z});
   const P=F.rref(rows),L=[...P].filter(([k])=>k<=V.length).map(([,q])=>q),Y=F.affine(V.length,L);
   if(!Y){rejected++;continue}
   survivors++;const D=F.model(Y.r);
   const rem=[...P].filter(([k])=>k>V.length).map(([,q])=>{
     let u=q&1n;for(let i=0;i<V.length;i++)if(q&bit(i+1))u^=Y.forms[i];
     for(let k=0;k<A.pairs.length;k++)if(q&bit(V.length+1+k)){const [i,j]=A.pairs[k];u^=D.prod(Y.forms[i],Y.forms[j])}return u
   });
   const R=[...F.rref(rem).values()];maxRank=Math.max(maxRank,R.length);terms+=2**R.length;
   count+=F.countFourier(D,R);
 }
 return {g:G.length,branches:2**G.length,rejected,survivors,maxRank,terms,count:String(count)}
}
const out=guards.filter(x=>x.id==="grid-2"||x.id==="grid-3"||x.id==="grid-4").map(x=>({id:x.id,...hybrid(F.native(F.grid(Number(x.id.split("-")[1]))),x.order.slice(0,x.best.guards))}));
console.log(JSON.stringify(out,null,2));