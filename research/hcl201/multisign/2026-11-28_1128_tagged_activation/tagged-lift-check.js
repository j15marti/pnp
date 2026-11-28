
function auditTagged(q,assignment=null){
 const G=q.chartFactors,inc=new Map(),cols=G.map(f=>f.v.map(()=>0n));let k=0,checks=0;
 G.forEach((f,i)=>f.v.forEach((v,j)=>{if(!inc.has(v))inc.set(v,[]);inc.get(v).push([i,j])}));
 for(let L of inc.values())for(let j=1;j<L.length;j++){let z=1n<<BigInt(k++);for(let [i,l] of [L[0],L[j]])cols[i][l]^=z}
 const D=G.map((f,i)=>f.a.map(w=>f.v.reduce((v,_,j)=>v^((w&(1<<j))?cols[i][j]:0n),0n)));
 const uniq=x=>[...new Set(x)],red=(x,B)=>{for(let [p,v] of B){checks++;if(x&p)x^=v}return x},put=(x,B)=>{x=red(x,B);if(!x)return false;B.push([x&-x,x]);return true};
 function summary(B){let T=0n,R=[],nonlinear=0,words=0;for(let d of D){let U=uniq(d.map(x=>red(x,B))),L=[];words+=U.length;T^=U[0];for(let x of U){put(x^U[0],L);put(x^U[0],R)}if(BigInt(U.length)!==1n<<BigInt(L.length))nonlinear++}return {rank:R.length,nonlinear,deficit:R.length-nonlinear,words,targetOutside:Boolean(red(T,R))}}
 const B=[],oldBases=[],before=summary(B);
 function group(ids,fn){let states=[{s:0n,t:[]}];for(let i of ids){let next=[];for(let x of states)for(let j=0;j<D[i].length;j++){checks++;next.push({s:x.s^D[i][j],t:x.t.concat(j)})}states=next}return fn(states)}
 for(let h of q.history){oldBases.push(B.slice());let U=group(h.ids,S=>uniq(S.map(x=>red(x.s,B))));let v=red(BigInt("0x"+h.h),B);if(!v||!U.every(x=>U.includes(x^v)))throw Error("period invalid");put(v,B)}
 const after=summary(B);let lift=null;
 if(assignment&&q.history.length){let z=G.map(f=>f.a.indexOf(f.v.reduce((s,v,j)=>s|((assignment.get(v)||0)<<j),0)));if(z.some(i=>i<0))throw Error("initial witness mismatch");
 const sum=()=>z.reduce((s,t,i)=>s^D[i][t],0n);if(sum())throw Error("source witness tags");
 let last=q.history.length-1,H=q.history[last],L=oldBases[last],v=red(BigInt("0x"+H.h),L),t=H.ids.reduce((s,i)=>s^D[i][z[i]],0n);
 let w=group(H.ids,S=>S.find(x=>red(x.s^t,L)===v));if(!w)throw Error("perturb");H.ids.forEach((i,j)=>z[i]=w.t[j]);let perturbed=sum();if(!perturbed||red(perturbed,B))throw Error("not nontrivial quotient");
 for(let l=last;l>=0;l--){let U=q.history[l],L=oldBases[l],res=red(sum(),L);if(!res)continue;let old=U.ids.reduce((s,i)=>s^D[i][z[i]],0n);let w=group(U.ids,S=>S.find(x=>red(x.s^old,L)===res));if(!w)throw Error("reverse repair");U.ids.forEach((i,j)=>z[i]=w.t[j]);if(red(sum(),L))throw Error("repair invariant")}
 if(sum())throw Error("nonzero final tags");let values=new Map();for(let i=0;i<G.length;i++)G[i].v.forEach((v,j)=>{let x=(G[i].a[z[i]]>>j)&1;if(values.has(v)&&values.get(v)!==x)throw Error("agreement");values.set(v,x)});
 lift={perturbed:perturbed.toString(16),finalSyndrome:"0",values:[...values],options:z};
 }
 return {before,after,checks,tags:k,periodRank:B.length,lift};
}
module.exports={auditTagged};
