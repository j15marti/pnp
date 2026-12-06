// CIRC-M49-PCM: finite tests, not a proof.
const assert = (ok,msg) => {if(!ok) throw Error(msg)};
const pc = n=>{let c=0;while(n){c+=n&1;n>>>=1}return c};
const ip=(z,y,d)=>pc(z&y&((1<<d)-1))%2;
const target=(z,y,d,b)=>Array.from({length:b},(_,i)=>ip(z>>(i*d),y>>(i*d),d)).reduce((v,x,i)=>v|(x<<i),0);
let counts={support:0,score:0,rectangle:0,leaf:0};
let seed=142031;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
for(let d=1;d<=2;d++){
 const b=2, n=d*b, M=1<<n;
 for(let support=0;support<(1<<(2*n));support++){
  if(pc(support)>=2*d)continue;
  let seen=new Set();
  for(let z=0;z<M;z++)for(let y=0;y<M;y++){
   let a=z|(y<<n);if((a&support)===support)seen.add(target(z,y,d,b));
  }
  assert(seen.size===1<<b,'all-one restriction');counts.support++;
  for(let f=0;f<16;f++){
   let best=Math.max(.5,pc(f&3)/2,pc((f>>2)&3)/2);
   let groups=new Map();
   for(let z=0;z<M;z++)for(let y=0;y<M;y++){
    let a=(z|(y<<n))&support,t=target(z,y,d,b);
    if(!groups.has(a))groups.set(a,[0,0,0,0]);
    groups.get(a)[t]++;
   }
   let score=0;
   for(let hist of groups.values()){
    let max=0;
    for(let w=0;w<2;w++)for(let flag=0;flag<2;flag++)for(let bit=0;bit<2;bit++){
     let s=hist.reduce((sum,h,t)=>sum+h*(flag?((f>>(2*w+(t&1)))&1):((t>>1)===bit)),0);
     max=Math.max(max,s);
    }
    score+=max;
   }
   let bias=0;
   for(let i=0;i<b;i++){
    let k=0;for(let j=0;j<d;j++){let p=i*d+j;if((support>>p&1)&&(support>>(n+p)&1))k++}
    bias+=.5*2**(-(d-k));
   }
   assert(score/M**2<=best+bias+1e-12,'support accuracy');counts.score++;
  }
 }
 for(let run=0;run<(d===1?225:2000);run++){
  let U=d===1?1+Math.floor(run/15):1+rand()%(2**M-1);
  let V=d===1?1+run%15:1+rand()%(2**M-1);
  let mu=pc(U)*pc(V)/M**2;
  let f=rand()%16, alpha=Math.max(.5,pc(f&3)/2,pc(f>>2)/2);
  let coeff=Array.from({length:M},()=>[1,(rand()&1)?1:-1,(rand()&1)?1:-1,(rand()&1)?1:-1]);
  for(let S=1;S<4;S++){
   let val=0;
   for(let z=0;z<M;z++)if(U>>z&1)for(let y=0;y<M;y++)if(V>>y&1)val+=coeff[y][S]*(-1)**pc(S&target(z,y,d,b));
   assert(Math.abs(val)/M**2<=Math.sqrt(mu)*2**(-d*pc(S)/2)+1e-12,'spectral rectangle');counts.rectangle++;
  }
  let exact=true;
  for(let y=0;y<M;y++)if(V>>y&1){
   let can=false;
   for(let flag=0;flag<2;flag++)for(let w=0;w<2;w++)for(let bit=0;bit<2;bit++){
    let ok=true;for(let z=0;z<M;z++)if(U>>z&1){let t=target(z,y,d,b);if(!(flag?((f>>(2*w+(t&1)))&1):((t>>1)===bit)))ok=false}
    if(ok)can=true;
   }
   if(!can)exact=false;
  }
  let A=(1+2**(-d/2))**b-1;
  if(exact&&alpha<1)assert(mu<= (A/(1-alpha))**2+1e-12,'exact leaf mass');
  counts.leaf++;
 }
}
console.log(counts);