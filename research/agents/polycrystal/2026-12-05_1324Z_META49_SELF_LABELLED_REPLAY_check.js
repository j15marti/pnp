function runChecks(){
 let seed=20261205; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c;};
 const choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a);};
 const volume=(j,e,Q)=>{let v=0;for(let i=0;i<=e;i++)v+=choose(j,i)*(Q-1)**i;return v;};
 const assert=(x,msg)=>{if(!x)throw Error(msg);};
 let mass=0, injection=0, score=0, incidence=0, external=0;
 for(let trial=0;trial<100;trial++){
  const m=2+rnd(3),L=1+rnd(2),Q=2**L,C=2,R=1,s=2, U=2**C,K=2**R,B=2**(m*L),W=2**(s+1)-1;
  const tab=Array.from({length:K*U*W},()=>{const j=1+rnd(m);let ids=Array.from({length:m},(_,i)=>i);for(let i=m-1;i>0;i--){let z=rnd(i+1);[ids[i],ids[z]]=[ids[z],ids[i]];}return {ids:ids.slice(0,j),out:Array.from({length:j},()=>rnd(Q))};});
  const err=(v,y)=>v.ids.reduce((a,id,i)=>a+(v.out[i]!==((y>>(L*id))&(Q-1))),0);
  const selected=Array.from({length:K},()=>{let a=Array.from({length:U*W},(_,i)=>i);for(let i=a.length-1;i>0;i--){let z=rnd(i+1);[a[i],a[z]]=[a[z],a[i]];}return a.slice(0,U);});
  for(let j=1;j<=m;j++)for(let e=0;e<=j;e++){
   let tot=0, num=tab.filter(v=>v.ids.length===j).length, V=volume(j,e,Q);
   for(let y=0;y<B;y++){
    let good=tab.filter(v=>v.ids.length===j&&err(v,y)<=e).length;tot+=good;
    let obs=0;for(let r=0;r<K;r++)for(let u=0;u<U;u++){let v=tab[r*U*W+selected[r][u]];if(v.ids.length===j&&err(v,y)<=e)obs++;}
    assert(obs<=good,"injective event domination");injection++;
   }
   assert(tot===num*Q**(m-j)*V,"self-labelled Hamming mass");mass++;
   const b=j*L-Math.ceil(Math.log2(V));assert(b>=(j-e)*L-j,"score lower bound");score++;
  }
 }
 for(let trial=0;trial<1000;trial++){
  const m=1+rnd(10),T=5+rnd(40),D=1+rnd(15);let intervals=Array.from({length:m},()=>{let a=rnd(T),e=a+1+rnd(T-a);return {a,e,ok:!!rnd(2)};});
  let k=0,j=0;for(let i=0;i<T;i++){for(const z of intervals)if(i<=z.a&&z.e<=i+D){j++;if(z.ok)k++;}}
  let jl=0,kl=0;for(const z of intervals){let len=Math.max(0,z.a-Math.max(0,z.e-D)+1);jl+=len;if(z.ok)kl+=len;}
  assert(j===jl&&k===kl,"actual window incidence");incidence++;
 }
 for(let m=1;m<=12;m++){let a=0;for(let y=0;y<2**m;y++)if(y!==0)a++;assert(a===2**m-1,"free external label escape");external++;}
 return {mass,injection,score,incidence,external,failures:0};
}
console.log(JSON.stringify(runChecks(),null,2));
