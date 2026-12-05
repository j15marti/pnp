// M49-TAG checks: exhaustive small finite controls, not asymptotic proof.
let count={tag:0,channel:0,oracle:0,bank:0,flmv:0};
function ok(b,k){if(!b)throw Error(k);count[k]++;}
for(let mask=1;mask<16;mask++){
  // Two witnesses, two challenges; restrict to instances with both rows losing.
  const bad=(y,z)=>(mask>>(2*y+z))&1;
  if(![0,1].every(y=>[0,1].some(z=>bad(y,z))))continue;
  let best=0;
  for(let a=0;a<=8;a++)best=Math.max(best,Math.min(...[0,1].map(y=>a*bad(y,0)+(8-a)*bad(y,1))));
  // tagged distributions on (z,t), total eight equally weighted atoms
  let tagged=0;
  for(let a=0;a<=8;a++)for(let b=0;b<=8-a;b++)for(let c=0;c<=8-a-b;c++){
    const d=8-a-b-c; const v=[a,b,c,d];
    let worst=8;
    for(let y=0;y<2;y++)for(let t=0;t<2;t++)worst=Math.min(worst,v[2*t]*bad(y,0)+v[2*t+1]*bad(y,1));
    tagged=Math.max(tagged,worst);
  }
  ok(2*tagged===best,"tag");
}
for(let K=1;K<=12;K++)for(let M=1;M<=K;M++){
  // Cyclic shift construction: M representatives, one message per rep.
  let successes=Array(K).fill(0);
  for(let r=0;r<K;r++)for(let t=0;t<K;t++){
    let j=(t-r+K)%K; if(j>=M)j=0;
    if((r+j)%K===t)successes[t]++;
  }
  ok(successes.every(x=>x===M),"channel");
}
for(let K=1;K<=8;K++)for(let s=0;s<=3;s++)for(let q=0;q<=K;q++)for(let L=1;L<=K;L++){
  // State partitions universe into balanced consecutive groups;
  // q singleton probes followed by L guesses.
  const groups=2**s, capacity=q+L;
  let good=0;
  for(let h=0;h<K;h++){let st=h%groups, rank=Math.floor(h/groups); if(rank<capacity)good++;}
  ok(good===Math.min(K,groups*capacity),"oracle");
}
for(let mask=0;mask<256;mask++){
  // 2 challenges, 4 sampler seeds. If every row has a hit, search a bank of 2 seeds.
  const hit=(a,r)=>(mask>>(4*a+r))&1;
  const total=[0,1].every(a=>[0,1,2,3].some(r=>hit(a,r)));
  let bank=false;
  for(let r=0;r<4;r++)for(let t=0;t<4;t++)if([0,1].every(a=>hit(a,r)||hit(a,t)))bank=true;
  ok(total===bank,"bank");
}
const c=1.2045,d=((c+2)/(c*c)-c)/2;
ok(d>0.501,"flmv");
console.log({count,total:Object.values(count).reduce((a,b)=>a+b,0),boundary:d});
