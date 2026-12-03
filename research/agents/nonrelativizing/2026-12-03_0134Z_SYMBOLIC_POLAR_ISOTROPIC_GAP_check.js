function check(){
  const assert=(x)=>{if(!x)throw Error("assertion")};
  const subspaces=(n,d)=>{
    let seen=new Map([[0n,[0]]]); // overwritten by canonical starting span
    seen=new Map([[1n,[0]]]);
    for(let j=0;j<d;j++){
      let next=new Map();
      for(let span of seen.values()){
        let set=new Set(span);
        for(let v=1;v<(1<<n);v++)if(!set.has(v)){
          let s=span.concat(span.map(x=>x^v)).sort((a,b)=>a-b);
          let mask=s.reduce((a,x)=>a|(1n<<BigInt(x)),0n);
          if(!next.has(mask))next.set(mask,s);
        }
      }seen=next;
    }return [...seen.values()];
  };
  const forms=n=>Array.from({length:1<<(n*(n-1)/2)},(_,m)=>{
    let rows=Array(n).fill(0),k=0;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++,k++)if(m>>k&1){rows[i]|=1<<j;rows[j]|=1<<i;}
    return rows;
  });
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
  const bil=(M,x,y)=>{let p=0;for(let i=0;i<M.length;i++)if(x>>i&1)p^=parity(M[i]&y);return p};
  const gb=(n,d)=>{let a=1n,b=1n;for(let i=0;i<d;i++){a*= (1n<<BigInt(n-i))-1n;b*=(1n<<BigInt(d-i))-1n;}assert(a%b===0n);return a/b};
  let subChecks=0, radicalChecks=0,pairChecks=0,boundChecks=0;
  for(let n=2;n<=4;n++){
    let F=forms(n);
    for(let d=1;d<=n;d++){
      let S=subspaces(n,d);assert(BigInt(S.length)===gb(n,d));
      for(let V of S){
        let iso=F.map(M=>V.every(x=>V.every(y=>!bil(M,x,y))));
        let rad=F.map(M=>V.every(x=>Array.from({length:n},(_,j)=>1<<j).every(y=>!bil(M,x,y))));
        assert(iso.filter(Boolean).length===2**(n*(n-1)/2-d*(d-1)/2));
        assert(rad.filter(Boolean).length===2**((n-d)*(n-d-1)/2));
        subChecks+=F.length;radicalChecks+=F.length;
        let num=0;for(let x of iso)for(let y of iso){num+=Number(x&&y);pairChecks++}
        assert(num===2**(n*(n-1)-d*(d-1)));
      }
    }
  }
  // Exact union bounds with denominators powers of two, no floating arithmetic.
  for(let r=16;r<=128;r++){
    let z=1;while(z*z<r)z++;let D=2*z+2;
    for(let [n,d] of [[3*r,7],[r*(r+1)/2-2,r]]){
      assert(n-D+1>=2*r);
      let ei=r*d*(d-1)/2-d*(n-d)-2;
      let er=D*(D-1)/2-r-2;
      assert(ei>1&&er>1);
      let den=Math.max(ei,er);
      assert((1n<<BigInt(den-ei))+(1n<<BigInt(den-er)) < (1n<<BigInt(den)));
      boundChecks++;
    }
  }
  return {subChecks,radicalChecks,pairChecks,boundChecks,discrepancies:0};
}
console.log(JSON.stringify(check()));
