// M49-QOR exact finite controls; run with node.
function checker(){
  const counts={orbit:0,rank:0,zeroRun:0,refuter:0};
  function ck(b,k){if(!b)throw Error(k);counts[k]++}
  function phase(m,k,i){const j=i%m,a=Math.floor(i/m),mask=(1<<j)-1;
    return [ (a&~mask)|((a+1)&mask),1<<j,((a&mask)===mask)?1<<j:0,i<k?1<<i:0 ];}
  function step(m,k,[x,h,c,y]){const top=1<<(m-1),mask=(1<<m)-1;return [x^c,((h<<1)&mask)|(h>>>(m-1)),(((c&x)<<1)&mask)|(h>>>(m-1)),((y<<1)&((1<<k)-1))|((c&x&top)?1:0)]}
  const deg=x=>x===0n?-1:x.toString(2).length-1;
  function gcd(a,b){while(b){let r=a;while(r&&deg(r)>=deg(b))r^=b<<BigInt(deg(r)-deg(b));a=b;b=r;}return a}
  function add(basis,x){while(x){const j=deg(x);if(basis[j])x^=basis[j];else{basis[j]=x;return 1}}return 0}
  function parity(x){let v=0;while(x){x&=x-1n;v^=1}return v}
  for(let m=1;m<=8;m++){const L=m*(1<<m);for(let k=1;k<=Math.min(6,L-1);k++){let s=phase(m,k,0);for(let i=0;i<L;i++){ck(s.every((x,j)=>x===phase(m,k,i)[j]),"orbit");s=step(m,k,s)}ck(s.every((x,j)=>x===phase(m,k,0)[j]),"orbit")}}
  for(let m=1;m<=5;m++){let L=m*(1<<m),mod=(1n<<BigInt(L))-1n;
    for(let k=1;k<=Math.min(5,L-1);k++)for(let v=1;v<(1<<k);v++){
      const rank=L-deg(gcd((1n<<BigInt(L))|1n,BigInt(v)));let b=[],r=0,row=BigInt(v);
      for(let t=0;t<L;t++){r+=add(b,row);ck(r===Math.min(t+1,rank),"rank");row=(row>>1n)|((row&1n)<<BigInt(L-1))}
      ck(rank>=L-k+1,"rank");
      const j0=31-Math.clz32(v&-v);
      for(let H=1;H+k<L;H++){const start=L-H;for(let t=0;t<H+j0;t++)ck(parity(BigInt(v&phase(m,k,(start+t)%L)[3]))===0,"zeroRun");ck(parity(BigInt(v&phase(m,k,(start+H+j0)%L)[3]))===1,"zeroRun")}
    }
  }
  let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let it=0;it<400;it++){let m=3+rnd(3),L=m*(1<<m),k=1+rnd(5),r=1+rnd(8),v=1+rnd((1<<k)-1),lam=BigInt(rnd(1<<r)),A=Array.from({length:r},()=>BigInt(rnd(1<<r))),phi=Array.from({length:L},()=>BigInt(rnd(1<<r)));
    function mv(x){return A.reduce((s,a,j)=>s|(BigInt(parity(a&x))<<BigInt(j)),0n)}
    function vm(x){return A.reduce((s,a,j)=>((x>>BigInt(j))&1n)?s^a:s,0n)}
    let basis=[],row=lam,C=0n;
    for(let t=0;t<=r;t++){let a=row,c=1n<<BigInt(t);while(a){let j=deg(a);if(basis[j]){a^=basis[j][0];c^=basis[j][1]}else{basis[j]=[a,c];break}}if(a===0n){C=c;break}row=vm(row)}
    ck(C!==0n,"refuter");let prod=0n;for(let t=0;t<=r;t++)if((C>>BigInt(t))&1n)prod^=BigInt(v)<<BigInt(r-t);
    ck(prod!==0n&&deg(prod)<L,"refuter");let i=(deg(prod)-r+L)%L;
    let z=phi[i],bad=-1;for(let t=0;t<=r;t++){let f=parity(BigInt(v&phase(m,k,(i+t)%L)[3]));if(parity(lam&z)!==f){bad=t;break}z=mv(z)}
    ck(bad>=0,"refuter");
    const end=(i+bad)%L;const obs=j=>parity(BigInt(v&phase(m,k,j)[3]));
    if(parity(lam&phi[end])!==obs(end)){ck(true,"refuter");continue}
    function power(x,n){while(n--)x=mv(x);return x}
    ck(phi[end]!==power(phi[i],bad),"refuter");
    let a=0,b=bad;while(b-a>1){let mid=(a+b)>>1;if(phi[(i+mid)%L]!==power(phi[(i+a)%L],mid-a))b=mid;else a=mid}
    ck(phi[(i+b)%L]!==mv(phi[(i+a)%L]),"refuter");
  }
  return counts;
}
console.log(JSON.stringify(checker()));
