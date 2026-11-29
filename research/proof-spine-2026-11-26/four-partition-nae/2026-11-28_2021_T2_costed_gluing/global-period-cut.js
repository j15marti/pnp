function chart(F){
 const vars=[...new Set(F.flatMap(f=>f.vars))].sort((a,b)=>a-b),d=vars.length,ix=new Map(vars.map((v,i)=>[v,i])),bit=i=>1n<<BigInt(i);let visits=0;const par=x=>{let p=0;while(x){p^=1;x&=x-1n;visits++}return p};
 const lift=(m,f)=>f.vars.reduce((a,v,i)=>a|((m>>i)&1?bit(ix.get(v)):0n),0n);
 function gauss(rows){let basis=new Map(),bad=false;for(let [m,r] of rows){while(m){visits++;let piv=m.toString(2).length-1;if(!basis.has(piv)){basis.set(piv,[m,r]);break}let [b,s]=basis.get(piv);m^=b;r^=s}if(!m&&r)bad=true}return {basis,bad}}
 let affine=[],periodEq=[],units=0,binary=0,localEmpty=0;for(let f of F){let M=2**f.vars.length,rs=new Set(f.rows);if(!rs.size){localEmpty++;continue}let per=[];for(let h=0;h<M;h++){visits++;if(f.rows.every(w=>rs.has(w^h)))per.push(h)}
 for(let m=1;m<M;m++){let values=new Set(f.rows.map(w=>par(BigInt(m&w))));if(values.size===1){let rhs=[...values][0];affine.push([lift(m,f),rhs]);let k=m.toString(2).replace(/0/g,"").length;units+=k===1;binary+=k===2}
 if(per.every(h=>par(BigInt(h&m))===0))periodEq.push([lift(m,f),0])}}
 let A=gauss(affine),P=gauss(periodEq),H=[];for(let i=0;i<d;i++)if(!P.basis.has(i)){let h=bit(i);for(let j of [...P.basis.keys()].sort((a,b)=>a-b)){let [r]=P.basis.get(j);if(par(h&r))h|=bit(j)}if(periodEq.some(([r])=>par(h&r)))throw Error("nullspace");H.push(h)}
 let total=new Map();F.forEach(f=>f.vars.forEach(v=>total.set(v,(total.get(v)||0)+1)));let maxBoundary=0,maxEff=0,maxProj=0,cuts=0;
 function walk(lo,hi){let cnt=new Map();for(let i=lo;i<hi;i++)for(let v of F[i].vars){cnt.set(v,(cnt.get(v)||0)+1);visits++}let bound=[...cnt].filter(([v,c])=>c<total.get(v)).map(([v])=>v),mask=bound.reduce((m,v)=>m|bit(ix.get(v)),0n),r=gauss(H.map(h=>[h&mask,0])).basis.size;maxBoundary=Math.max(maxBoundary,bound.length);maxEff=Math.max(maxEff,bound.length-r);maxProj=Math.max(maxProj,r);cuts++;if(hi-lo>1){let mid=(lo+hi)>>1;walk(lo,mid);walk(mid,hi)}}
 if(F.length)walk(0,F.length);
 return {d,factors:F.length,rows:F.reduce((a,f)=>a+f.rows.length,0),units,binary,localEmpty,affineRank:A.basis.size,affineContradiction:A.bad,globalPeriodRank:H.length,maxBoundary,maxEff,maxProj,cuts,visits}
}
module.exports={chart};
