function verify() {
  let checks=0; function ok(v){checks++;if(!v)throw new Error("failed at "+checks);}
  let seed=123456789; function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const pc=x=>{let n=0;while(x){n+=x&1;x>>>=1;}return n;};
  const parity=x=>pc(x)&1;
  const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v);};
  const volume=(n,k)=>Array.from({length:Math.min(n,k)+1},(_,j)=>choose(n,j)).reduce((a,b)=>a+b,0);
  function rank(a){a=a.map(r=>r.slice());let j=0;for(let c=0;c<a[0].length&&j<a.length;c++){let i=j;while(i<a.length&&Math.abs(a[i][c])<1e-8)i++;if(i===a.length)continue;[a[i],a[j]]=[a[j],a[i]];let v=a[j][c];for(let k=c;k<a[0].length;k++)a[j][k]/=v;for(let i=j+1;i<a.length;i++){let b=a[i][c];for(let k=c;k<a[0].length;k++)a[i][k]-=b*a[j][k];}j++;}return j;}
  let spectral=0,block=0,amplification=0,constants=0;
  for(let n=1;n<=6;n++)for(let rep=0;rep<70;rep++){
    const M=1<<n,G=1+Math.floor(rng()*3),s=Math.floor(rng()*Math.min(3,n+1));
    const mask=Array.from({length:M},()=>rng()<.8?Math.floor(rng()*G):-1);
    function tree(d){if(!d||rng()<.15)return Math.floor(rng()*2);return [Math.floor(rng()*n),tree(d-1),tree(d-1)];}
    function val(t,x){return typeof t==="number"?t:val(t[1+((x>>t[0])&1)],x);}
    const trees=Array.from({length:G},()=>Array.from({length:M},()=>rng()<.15?0:tree(s)));
    const A=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>mask[x]<0?0:val(trees[mask[x]][y],x)));
    const r=rank(A);let corr=0,mass=0;
    for(let x=0;x<M;x++)for(let y=0;y<M;y++){corr+=(parity(x&y)?-1:1)*A[x][y];mass+=A[x][y]**2;}
    ok(r<=G*volume(n,s));ok(corr*corr<=r*M*mass+1e-6);spectral+=2;
  }
  for(let n=1;n<=5;n++)for(let q=1;q<=n;q++){
    const m=Math.ceil(n/q),M=1<<n,L=1<<(m-1);
    function label(x,y){let out=0;for(let j=0;j<m-1;j++)out|=parity((x&y)>>>(j*q)&((1<<q)-1))<<j;return out;}
    function verifyPair(x,y,a,b){const aa=a|((1^parity(a))<<(m-1)),bb=b|(parity(b)<<(m-1));const diff=aa^bb;let j=0;while(!((diff>>>j)&1))j++;let real=parity(((x&y)>>>(j*q))&((1<<q)-1));return real===((aa>>>j)&1)?1:0;}
    for(let x=0;x<M;x++)for(let y=0;y<M;y++){
      let a=label(x,y),truth=parity(x&y);
      for(let b=0;b<L;b++){ok(truth?verifyPair(x,y,a,b)===1:verifyPair(x,y,b,a)===0);block++;}
    }
  }
  for(let t=1;t<=61;t+=2){let p=0;for(let i=(t+1)/2;i<=t;i++)p+=choose(t,i)*Math.pow(1/3,i)*Math.pow(2/3,t-i);ok(p<=Math.exp(-t/18)+1e-10);amplification++;}
  for(let K=0;K<=15;K++)for(let a=0;a<=15;a++)for(let h=0;h<=15;h++){
    const s=K+a+h+6,m=16*s, sigma=2**(-h);
    const bad=2**(K+a-2*s), ch=Math.exp(-4*s);
    // H(1/16)<1/2, so V(m,s)<=2^(m/2).
    const spectralBound=2**(a+K/2-m/4);
    ok(bad<sigma/64);ok(ch<sigma/64);ok(spectralBound<sigma/64);constants+=3;
  }
  return {checks,spectral,block,amplification,constants};
}
console.log(JSON.stringify(verify()));
