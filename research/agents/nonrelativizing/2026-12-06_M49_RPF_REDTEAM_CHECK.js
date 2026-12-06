function check(){
 let seed=19073; const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}; const bit=(x,i)=>(x>>>i)&1; const par=x=>{let z=0;while(x){z^=1;x&=x-1}return z}; const assert=x=>{if(!x)throw Error("assertion failed")}; const ent=p=>p>0?-p*Math.log2(p):0; const H=a=>a.reduce((v,p)=>v+ent(p),0);
 let unfolding=0, fourier=0, kl=0, coverage=0, gap=0;
 // Two quantified blocks, adaptive raw lookup matrix; compile each fixed
 // assignment's accepting raw paths to a DNF, then replay outer queries.
 for(let rep=0;rep<100;rep++){
  const M=6, N=1<<M;
  const addr=Array.from({length:8},()=>rng()%M);
  const pred=(u,v,y)=>{const i=addr[2*u+v], b=bit(y,i),j=addr[(2*u+v+3+b)%8];return b^bit(y,j)};
  const dnf=(u,v,y)=>{const i=addr[2*u+v];return [0,1].some(b=>bit(y,i)===b && (b^bit(y,addr[(2*u+v+3+b)%8]))===1)?1:0};
  const q=(y,rev,compile)=>Number([0,1,2,3].some(u=>[0,1].every(v=>(compile?dnf:pred)(u,v,y)===rev)));
  for(let y=0;y<N;y++){
   const run=comp=>{let a=q(y,1,comp), b=q(y,a,comp);return a^b^bit(y,(a+2*b)%M)};
   assert(run(false)===run(true));unfolding++;
  }
 }
 // Arbitrary finite predictors indexed by nonlinear snapshots. Check exact
 // Fourier inversion, domination by the l1 bias mass, and entropy inequality.
 for(let B=1;B<=5;B++)for(let rep=0;rep<80;rep++){
  const M=2, YN=1<<(B*M), EN=1<<B, ZN=4;
  const state=Array.from({length:YN},()=> (rng()>>>16)%ZN);
  const preds=Array.from({length:ZN},()=>Array.from({length:YN},()=> (rng()>>>16)%EN));
  const pz=Array(ZN).fill(0), errors=Array(B).fill(0); let avgH=0, actualD=0,C=1;
  for(let z=0;z<ZN;z++){
   const q=Array(EN).fill(0), p=Array(EN).fill(0);
   for(let y=0;y<YN;y++){
    let h=0;for(let i=0;i<B;i++)h|=par((y>>>(i*M))&3)<<i;
    const e=h^preds[z][y];q[e]++;if(state[y]===z){p[e]++;pz[z]++;for(let i=0;i<B;i++)errors[i]+=bit(e,i)}
   }
   const coeff=Array.from({length:EN},(_,a)=>q.reduce((s,c,e)=>s+c*(par(a&e)?-1:1),0)/YN);
   const bound=coeff.reduce((s,c)=>s+Math.abs(c),0);C=Math.max(C,bound);
   for(let e=0;e<EN;e++){
    const recon=coeff.reduce((s,c,a)=>s+c*(par(a&e)?-1:1),0)/EN;
    assert(Math.abs(recon-q[e]/YN)<1e-10);assert(q[e]/YN<=bound/EN+1e-10);fourier+=2;
   }
   if(pz[z]){const pp=p.map(c=>c/pz[z]);let D=0;for(let e=0;e<EN;e++)if(pp[e])D+=pp[e]*Math.log2(pp[e]/(q[e]/YN));assert(D<=Math.log2(YN/pz[z])+1e-10);assert(D>=B-Math.log2(bound)-H(pp)-1e-10);kl+=2;avgH+=pz[z]/YN*H(pp);actualD+=pz[z]/YN*D}
  }
  const hz=H(pz.map(c=>c/YN)),err=errors.reduce((s,e)=>s+e,0)/(YN*B);
  assert(hz>=B-Math.log2(C)-avgH-1e-9);assert(hz>=B-Math.log2(C)-B*H([err,1-err])-1e-9);kl+=2;
 }
 // A sound parity certificate recognizer accepts arbitrary subsets of the
 // correct parity class. Its correlation equals conditional coverage.
 for(let m=1;m<=8;m++)for(let rep=0;rep<60;rep++)for(let target=0;target<2;target++){
  let corr=0,hit=0;for(let y=0;y<(1<<m);y++){let h=par(y);let f=Number(h===target&&((rng()>>>16)%3===0));hit+=f;corr+=(h^f)?-1:1}
  assert(Math.abs(corr)===2*hit/(1) );coverage++;
 }
 // Powering a constant-factor lower estimate of c^t: using exact
 // rational integer comparisons, the lower root satisfies (1-delta)c.
 for(let c=1n;c<=30n;c++)for(let k=2n;k<=15n;k++){
   const t=2n*k; assert(2n*(k-1n)**t<=k**t);
   const count=c**t;const lo=(count+1n)/2n;assert(lo<=count);assert(lo*k**t>=count*(k-1n)**t);gap+=3;
 }
 return {unfolding,fourier,kl,coverage,gap,total:unfolding+fourier+kl+coverage+gap}
}
console.log(JSON.stringify(check()));
