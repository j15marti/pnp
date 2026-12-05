// Reproduce: node 2026-12-05_M49_TBD_TWO_BATCH_DUEL_check.js
function checker(){
 const assert=(b)=>{if(!b)throw Error("failed assertion")}; const pc=x=>{let z=0;for(;x;x&=x-1)z++;return z};
 let counts={partialMatrices:0,graphOptima:0,linearKernels:0,cacheFibers:0,incidenceEntries:0,incidenceRectangles:0};
 function survivor(n,S,z){let I=(1<<n)-1,J=I;for(let i=0;i<n;i++)for(let j=0;j<n;j++){let e=1<<(i*n+j);if(S&e){if(z&e)J&=~(1<<j);else I&=~(1<<i)}}return [I,J]}
 function cross(n,I,J){let r=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((I>>i&1)&&(J>>j&1))r|=1<<(i*n+j);return r}
 function maxEmpty(n,S){let best=0;for(let I=0;I<1<<n;I++){let J=(1<<n)-1;for(let i=0;i<n;i++)if(I>>i&1)J&=~(S>>(i*n)&((1<<n)-1));best=Math.max(best,pc(I)*pc(J))}return best}
 for(const n of [2,3])for(let S=0;S<1<<(n*n);S++){let best=0;for(let z=S;;z=(z-1)&S){let [I,J]=survivor(n,S,z);assert(!(cross(n,I,J)&S));best=Math.max(best,pc(I)*pc(J));counts.partialMatrices++;if(z===0)break}assert(best===maxEmpty(n,S));counts.graphOptima++}
 function spaces(d){let all=new Map([["0",[0]]]);for(let v=1;v<1<<d;v++)for(let s of [...all.values()]){if(s.includes(v))continue;let t=[...s,...s.map(x=>x^v)].sort((a,b)=>a-b);all.set(t.join(","),t)}return [...all.values()]}
 const kernels=spaces(4);for(let S=0;S<16;S++)for(let z=S;;z=(z-1)&S){let [I,J]=survivor(2,S,z);let P=[],N=[];for(let x=0;x<16;x++)if((x&S)===z){let [a,b]=survivor(2,15,x);if(a)P.push(x);if(b)N.push(x)}let dif=new Set();for(let a of P)for(let b of N)dif.add(a^b);let C=cross(2,I,J);for(let K of kernels){let L=K.filter(v=>!(v&S));assert(L.every(v=>!dif.has(v))===L.every(v=>!(v&C)));counts.linearKernels++}if(z===0)break}
 for(let n=2;n<=4;n++){let total=1<<n,full=total-1,c=2-Math.log2(3);for(let F=1;F<1<<total;F++){let U=0;for(let z=0;z<total;z++)if(F>>z&1)U|=cross(n,z,full^z);let d=n*(n-1)-pc(U);assert(n-Math.log2(pc(F))+1e-10>=c*d/(n-1));counts.cacheFibers++}}
 function mul(a,b,q,poly){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&q)a^=poly}return z}
 for(let [q,poly] of [[2,3],[4,7],[8,11]]){let n=q*q,rows=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+( (i%q)===(mul(j/q|0,i/q|0,q,poly)^(j%q)))));for(let i=0;i<n;i++)for(let j=0;j<n;j++){let dot=rows[i].reduce((s,x,k)=>s+x*rows[j][k],0);assert(dot===(i===j?q:((i/q|0)===(j/q|0)?0:1)));counts.incidenceEntries++}if(n<=16){let masks=rows.map(r=>r.reduce((s,x,i)=>s|(x<<i),0)),full=(1<<n)-1;for(let I=0;I<=full;I++){let covered=0;for(let i=0;i<n;i++)if(I>>i&1)covered|=masks[i];assert(pc(I)*pc(full^covered)<=q**3);counts.incidenceRectangles++}}}
 return counts
}
console.log(checker());
