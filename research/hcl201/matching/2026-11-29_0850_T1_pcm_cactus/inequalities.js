
// Exact projected inequality a^T d(h) <= rhs, in switched row demands.
// Affine interval lower/upper comparisons are eliminated without boundary enumeration.
function inequalities(T,cap=1000000){
 let n=T.rs.length, zero=()=>Array(n).fill(0), pairs=new Map(),out=[],attempts=0;
 const emit=(a,rhs)=>{if(++attempts>cap)throw Error("CAP");out.push({a,rhs})};
 if(!T.hasGround){emit(Array(n).fill(1),0);emit(Array(n).fill(-1),0)}
 for(let c of T.chords)pairs.set(c,{lo:[{a:zero(),k:0}],hi:[{a:zero(),k:T.edges[c].vars.length}]});
 for(let cut of T.cuts){let a=zero();for(let i of cut.S)a[i]=cut.sign;let neg=a.map(z=>-z),cap=T.edges[cut.e].vars.length;
 if(!cut.cr.length){emit(a,cap);emit(neg,0)}else{let [c,k]=cut.cr[0],s=-cut.sign*k,P=pairs.get(c);
 if(s===1){P.lo.push({a:neg,k:0});P.hi.push({a:neg,k:cap})}else{P.lo.push({a,k:-cap});P.hi.push({a,k:0})}}}
 for(let {lo,hi} of pairs.values())for(let l of lo)for(let h of hi)emit(l.a.map((x,i)=>x-h.a[i]),h.k-l.k);
 return out;
}
function evaluateIneq(T,ineq,h){
 let d=T.b.map((b,i)=>T.sw[i]*(b-T.A[i].reduce((s,[x,k])=>s+(h.has(x)?k*h.get(x):0),0))),max=0,bad=0,checks=0;
 for(let {a,rhs} of ineq){let v=-rhs,k=0;for(let i=0;i<a.length;i++){checks++;v+=a[i]*d[i];k=Math.max(k,Math.abs(a[i]))}
 if(v>0){bad++;if(!k)throw Error("constant contradiction in acquired adapter");max=Math.max(max,Math.ceil(v/(2*k)))}}
 return {ok:bad===0,lower:max,bad,checks}
}
module.exports={inequalities,evaluateIneq};