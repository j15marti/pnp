/* ASC-M49-CRR: finite checks, not a formal proof. */
const check = function(){
let valueChecks=0,repairChecks=0,prefixChecks=0,probeChecks=0,exactChecks=0;
const assert=x=>{if(!x)throw Error("assertion failure")};
const perms=xs=>xs.length?xs.flatMap((v,i)=>perms(xs.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]];
for(const [A,B] of [[2,2],[2,3],[3,2]]){
 const n=A*B,rowPerms=perms(Array.from({length:A},(_,i)=>i)),pp=perms(Array.from({length:n},(_,i)=>i));
 for(const p of pp){
  const H=Array.from({length:A},()=>Array(A).fill(0));
  for(let i=0;i<n;i++)H[Math.floor(i/B)][Math.floor(p[i]/B)]++;
  const worst=B-Math.min(...H.map(r=>Math.max(...r)),...Array.from({length:A},(_,j)=>Math.max(...H.map(r=>r[j]))));
  const val=mask=>Math.max(...Array.from({length:A},(_,a)=>Array.from({length:B},(_,b)=>(mask>>(a*B+b))&1).reduce((x,y)=>x+y,0)));
  let actual=0,all=true;
  for(let mask=0;mask<(1<<n);mask++){
   let mapped=0;for(let i=0;i<n;i++)if((mask>>i)&1)mapped|=1<<p[i];
   const v=val(mask),w=val(mapped);assert(Math.abs(v-w)<=worst);valueChecks++;
   actual=Math.max(actual,Math.abs(v-w));all=all&&((v===B)===(w===B));
  }
  assert(actual===worst);assert(all===(worst===0));exactChecks+=2;
  const best=Math.max(...rowPerms.map(pi=>H.reduce((s,r,i)=>s+r[pi[i]],0)));let brute=0;
  for(const z of pp){let causal=true;for(let i=0;i<n;i++)if(Math.floor(z[i]/B)!==Math.floor(z[Math.floor(i/B)*B]/B))causal=false;
   if(causal)brute=Math.max(brute,z.reduce((s,v,i)=>s+(v===p[i]?1:0),0));}
  assert(best===brute);repairChecks++;
 }
}
for(const D of [1,2,4,8]){
 const B=16*D;
 for(let X=0;X<(1<<D);X++){
  const S=[];for(let x=0;x<D;x++){if((X>>x)&1)S.push(2*x);S.push(2*x+1)}
  for(let j=2*D;j<4*D;j++)S.push(j);
  const pi=b=>b^(2*D),ss=new Set(S),T=S.map(pi).sort((a,b)=>a-b);
  const psi=(a,b)=>[(a^(ss.has(b)?1:0)),pi(b)];
  const seen=new Set();for(let a=0;a<2;a++)for(let b=0;b<B;b++){const [c,d]=psi(a,b);seen.add(c*B+d)}
  assert(seen.size===2*B);assert(S.length<B/2);prefixChecks+=2;
  let sum=0;for(let x=0;x<D;x++){sum+=(X>>x)&1;assert(T[S.indexOf(2*x+1)]===x+sum);prefixChecks++}
  const repair=Array.from({length:B},(_,b)=>ss.has(b)?T[S.indexOf(b)]:pi(b));assert(new Set(repair).size===B);prefixChecks++;
 }
}
for(let r=1;r<=4;r++)for(let L=1;L<=4;L++)if(r*L<=12){
 const n=r*L;for(let mask=0;mask<(1<<n);mask++){
  let fully=0,observed=0;for(let i=0;i<n;i++)observed+=(mask>>i)&1;
  for(let j=0;j<r;j++)if(((mask>>(j*L))&((1<<L)-1))===((1<<L)-1))fully++;
  assert(fully<=Math.floor(observed/L));probeChecks++;
 }
}
return {valueChecks,repairChecks,prefixChecks,probeChecks,exactChecks,total:valueChecks+repairChecks+prefixChecks+probeChecks+exactChecks}
};
console.log(JSON.stringify(check()));
