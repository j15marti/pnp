// Refined M49-TCS controls (finite examples, not physical performance measurements).
const checkRefined = function checkRefined(){
 let seed=0x9e3779b9;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n};
 const stats={weightedVariance:0,refinedColouring:0,subspacePolynomial:0,derivative:0,fingerprintIdentity:0,rootBound:0,asymptoticBudget:0};
 const ck=(ok,key)=>{if(!ok)throw Error("failure "+key);stats[key]++};
 for(let trial=0;trial<1000;trial++){
  const u=4+rnd(14),k=1+rnd(6),b=1+rnd(5),seq=Array.from({length:u},(_,i)=>i);
  while(seq.length<k*u)seq.push(rnd(u));
  for(let i=seq.length-1;i>0;i--){const j=rnd(i+1);[seq[i],seq[j]]=[seq[j],seq[i]]}
  const sets=Array.from({length:u},()=>new Set());seq.forEach((v,i)=>sets[v].add(Math.floor(i/b)));
  const p=sets.map(s=>2**(-s.size)),mu=p.reduce((a,b)=>a+b,0);let variance=0;
  for(let i=0;i<u;i++)for(let j=0;j<u;j++)variance+=2**(-new Set([...sets[i],...sets[j]]).size)-p[i]*p[j];
  const weighted=sets.reduce((sum,s,i)=>sum+s.size*p[i],0);
  ck(mu+1e-9>=u*2**(-k)&&weighted<=k*mu+1e-9&&variance>=-1e-9&&variance<=b*weighted+1e-9,"weightedVariance");
 }
 for(let k=1;k<=5;k++)for(let trial=0;trial<8;trial++){
  const u=k*2**(k+8),mu=u*2**(-k),b=Math.floor(mu/(64*k)),r=Math.floor(mu/2);
  const seq=Array.from({length:u},(_,i)=>i);while(seq.length<k*u)seq.push(rnd(u));
  for(let i=seq.length-1;i>0;i--){const j=rnd(i+1);[seq[i],seq[j]]=[seq[j],seq[i]]}
  let ok=false;
  for(let a=0;a<40&&!ok;a++){
   const colors=Array.from({length:Math.ceil(seq.length/b)},()=>1+rnd(2)),flags=new Uint8Array(u);
   seq.forEach((v,i)=>flags[v]|=colors[Math.floor(i/b)]);
   let r0=0,r1=0;for(const f of flags){if(f===1)r0++;if(f===2)r1++}ok=r0>=r&&r1>=r;
  }
  ck(ok,"refinedColouring");
 }
 function family(M,r,w,poly){
  const Q=1<<w,u=M-r,x=Array.from({length:r},(_,i)=>i),y=Array.from({length:u},(_,j)=>r+j);
  const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=poly}return c};
  const inv=a=>{if(!a)throw Error("zero inv");let z=1,k=Q-2;while(k){if(k&1)z=mul(z,a);a=mul(a,a);k>>=1}return z};
  const P=(z)=>x.reduce((v,xi)=>mul(v,z^xi),1);
  const cs=[];const evalP=z=>{for(const c of cs)z=mul(z,z)^mul(c,z);return z};
  for(let l=0;2**l<r;l++)cs.push(evalP(1<<l));
  const D=cs.reduce((v,c)=>mul(v,c),1);
  for(let z=0;z<Q;z++)ck(P(z)===evalP(z),"subspacePolynomial");
  for(const xi of x)ck(x.filter(xk=>xk!==xi).reduce((v,xk)=>mul(v,xi^xk),1)===D&&D!==0,"derivative");
  const A=x.map(xi=>y.map(yj=>inv(xi^yj)));
  const transform=U=>A.map(row=>row.reduce((s,c,j)=>s^mul(c,U[j]),0));
  const invPy=y.map(yj=>mul(D,inv(evalP(yj))));
  // precompute public coefficients for finite testing; the streaming algorithm computes them on demand
  const coeff=Array.from({length:Q-M},(_,k)=>{
   const z=M+k,px=evalP(z),sx=mul(D,inv(px));
   return {z,px,v:x.map(xi=>inv(z^xi)),u:y.map((yj,j)=>mul(sx^invPy[j],inv(z^yj)))};
  });
  for(let t=0;t<300;t++){
   const U=Array.from({length:u},()=>rnd(Q)),W=transform(U);
   let V=t%4===0?[...W]:Array.from({length:r},()=>rnd(Q));
   if(t%4===1){V=[...W];V[rnd(r)]^=1+rnd(Q-1)}
   const E=W.map((v,i)=>v^V[i]),member=E.every(v=>!v);
   let zero=0;
   for(const {px,v,u:cu} of coeff){
    const direct=mul(px,E.reduce((s,e,i)=>s^mul(e,v[i]),0));
    const streamed=mul(px,V.reduce((s,vi,i)=>s^mul(vi,v[i]),0)^U.reduce((s,uj,j)=>s^mul(uj,cu[j]),0));
    ck(direct===streamed,"fingerprintIdentity");if(!streamed)zero++;
   }
   ck(member?zero===coeff.length:zero<=r-1,"rootBound");
  }
 }
 family(4,1,3,0b1011);family(4,2,3,0b1011);family(8,2,4,0b10011);family(8,4,4,0b10011);
 family(16,4,5,0b100101);family(16,8,5,0b100101);family(16,4,8,0x11b);family(32,8,6,0b1000011);
 // Asymptotic parameter sanity using exact powers where representable. These are not empirical resource bounds.
 for(let m=40;m<=100;m+=5){
  const M=2**m,w=m+4,r=2**Math.floor(.9*m),u=M-r,k=Math.floor(m/10)-2,b=Math.floor(u/(64*k*2**k)),L=Math.ceil(k*u/b);
  const maskBound=2*r*Math.log2(Math.E*u/r)+2;
  ck(k>=1&&r<=u/2**(k+1)&&b>=1&&maskBound+(20*m+2)*(L+1)+Math.ceil(Math.log2(b))<r*w,"asymptoticBudget");
 }
 return stats;
};
console.log(JSON.stringify(checkRefined(), null, 2));
