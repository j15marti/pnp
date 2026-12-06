'use strict';
const result = (function checker(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const p=x=>{let k=0;for(;x;x&=x-1)k^=1;return k};
 const hi=x=>31-Math.clz32(x);
 function quotient(cols,L){
  let b=new Map();for(let v of cols){while(v){let j=hi(v);if(!b.has(j)){b.set(j,v);break}v^=b.get(j)}}
  let ks=[...b.keys()].sort((a,b)=>b-a), free=Array.from({length:L},(_,j)=>j).filter(j=>!b.has(j));
  function q(v){for(let j of ks)if(v&(1<<j))v^=b.get(j);let a=0;for(let j=0;j<free.length;j++)if(v&(1<<free[j]))a|=1<<j;return a}
  return {r:b.size,s:free.length,q};
 }
 let seed=49606;
 function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function evalF(rows,coef,c,G,K,x){let z=0,t=0;const v=j=>p(rows[j]&x)^p(coef[j]&z)^((c>>j)&1);
  for(let j=0;j<G;j++)if(v(2*j)&v(2*j+1))z|=1<<j;
  for(let j=0;j<K;j++)if(v(2*G+j))t|=1<<j;return t}
 function count(options,s,target){let a=0n;for(let u=0;u<(1<<s);u++){let z=p(u&target)?-1n:1n;
  for(let opt of options){let f=0;for(let v of opt)f+=p(u&v)?-1:1;z*=BigInt(f);if(!z)break}
  a+=z}let den=1n<<BigInt(s);assert(a%den===0n,"orthogonality");return a/den}
 let circuits=0,fibers=0,nonempty=0,rankDeficient=0,unique=0,sparseControls=0,witnessTrials=0;
 function test(n,G,K,rows,coef,c){
  let L=K+2*G,cols=Array.from({length:n},(_,i)=>rows.reduce((v,r,j)=>v|(((r>>i)&1)<<j),0));
  let {r,s,q}=quotient(cols,L),d=n-r;let opts=[];
  for(let i=0;i<G;i++){let ci=coef.reduce((v,r,j)=>v|(((r>>i)&1)<<j),0);
    opts.push([0,1<<(2*i),1<<(2*i+1),(3<<(2*i))^ci].map(q))}
  let br=Array(1<<K).fill(0);for(let x=0;x<(1<<n);x++)br[evalF(rows,coef,c,G,K,x)]++;
  circuits++;if(d)rankDeficient++;
  for(let t=0;t<(1<<K);t++){let target=q(c^(t<<(2*G))),cnt=count(opts,s,target)*(1n<<BigInt(d));
    assert(cnt===BigInt(br[t]),"wrong Fourier fiber count");fibers++;
    if(cnt){
      nonempty++;
      assert(cnt>=(1n<<BigInt(d+Math.max(0,2*G-2*s))),"nonempty fiber floor");
      if(cnt===1n){unique++;assert(s>=n-K,"unique fiber slack")}
      // Greedy actual gate-operand witness using the exact suffix counter.
      if(witnessTrials<1200){
        let rem=target;for(let i=0;i<G;i++){
          let a=opts[i].find(v=>count(opts.slice(i+1),s,rem^v)>0n);
          assert(a!==undefined,"no reachable choice");rem^=a
        }
        assert(rem===0,"bad recovered syndrome");witnessTrials++;
      }
    }
  }
 }
 for(let i=0;i<300;i++){
  let n=1+rnd(7),G=rnd(5),K=1+rnd(4),L=K+2*G;
  test(n,G,K,Array.from({length:L},()=>rnd(1<<n)),Array.from({length:L},(_,j)=>rnd(1<<(j<2*G?Math.floor(j/2):G))),rnd(1<<L))
 }
 // AND-chain predicate has one satisfying assignment and s=n-1.
 for(let n=2;n<=7;n++){
  let G=n-1,K=1,L=2*G+K,rows=Array(L).fill(0),coef=Array(L).fill(0);
  rows[0]=1;rows[1]=2;
  for(let g=1;g<G;g++){coef[2*g]=1<<(g-1);rows[2*g+1]=1<<(g+1)}
  coef[L-1]=1<<(G-1);
  test(n,G,K,rows,coef,0);sparseControls++;
 }
 return {circuits,fibers,nonempty,rankDeficient,unique,sparseControls,witnessTrials};
})();
console.log(JSON.stringify(result));
