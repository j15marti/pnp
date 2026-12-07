/* PQB-SGT49 finite checks; node this_file.js. No dependencies. */
function check(){
  let checks={signed:0,squared:0,signTransitions:0,zeroRoots:0,differences:0,rounds:0,parityInterpolation:0};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const pop=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};
  for(let n=1;n<=2;n++){
    const M=1<<n;
    for(let table=0;table<(1<<M);table++)for(let k=0;k<=M;k++){
      let Z=0;for(let x=0;x<M;x++)Z+=(table>>x)&1;
      let gap=0,signs=[];
      for(let x=0;x<M;x++)for(let t=0;t<2;t++)for(let w=0;w<8;w++){
        let a=w&1,b=(w>>1)&1,o=(w>>2)&1;
        let q=(a^((table>>x)&1)) | ((b^Number(x<k))<<1) | ((o^1^a^(t&(1^a^b)))<<2);
        for(let y=0;y<8;y++){let v=1-2*(o^pop(y&q));gap+=v;signs.push(v)}
      }
      assert(gap===16*(Z-k),"signed gap");checks.signed++;
      if(n===1){let sq=0;for(let a of signs)for(let b of signs)sq+=a*b;assert(sq===gap*gap,"square gap");checks.squared++}
    }
  }
  const evalP=(a,x)=>{let s=0n;for(let i=a.length-1;i>=0;i--)s=s*x+BigInt(a[i]);return s};
  const fact=n=>{let f=1n;for(let i=1;i<=n;i++)f*=BigInt(i);return f};
  const abs=x=>x<0n?-x:x;
  function enumerate(a,d){
    if(a.length<d+1){for(let c=-2;c<=2;c++)enumerate([...a,c],d);return}
    if(a[d]===0)return;
    let M=16,v=Array.from({length:M+1},(_,i)=>evalP(a,BigInt(i)));
    let z=v.filter(x=>x===0n).length,trans=0;
    for(let i=1;i<v.length;i++)trans+=Number((v[i]>0n)!==(v[i-1]>0n));
    assert(z<=d,"root count");checks.zeroRoots++;
    assert(trans<=d,"sign transitions");checks.signTransitions++;
    if(d>0){
      let h=Math.floor(M/d),delta=Array.from({length:d+1},(_,j)=>v[j*h]);
      while(delta.length>1)delta=delta.slice(1).map((x,i)=>x-delta[i]);
      assert(delta[0]===BigInt(a[d])*fact(d)*BigInt(h)**BigInt(d),"difference identity");
      let max=v.reduce((m,x)=>abs(x)>m?abs(x):m,0n);
      assert(max*(2n**BigInt(d))>=fact(d)*BigInt(h)**BigInt(d),"magnitude bound");checks.differences++;
    }
  }
  for(let d=0;d<=5;d++)enumerate([],d);
  for(let M=1;M<=128;M++)for(let r=1;r<=8;r++)for(let D=0;D<=8;D++){
    let cap=BigInt(D+1)**BigInt(r);
    if(BigInt(M+1)>cap)continue;
    for(let z=0;z<=M;z++){
      let lo=0,hi=M;
      for(let j=0;j<r&&lo<hi;j++){
        let size=hi-lo+1,block=Math.ceil(size/(D+1)),cuts=[];
        for(let c=lo+block;c<=hi;c+=block)cuts.push(c);
        assert(cuts.length<=D,"query cap");
        let a=cuts.filter(c=>z>=c).length;
        let old=lo;lo=old+a*block;hi=Math.min(hi,lo+block-1);
      }
      assert(lo===hi&&lo===z,"round capacity upper");checks.rounds++;
    }
  }
  for(let M=0;M<=32;M++)for(let z=0;z<=M;z++){
    let b=1n,sum=1n;
    for(let j=1;j<=z;j++){b=b*BigInt(z-j+1)/BigInt(j);sum+=(-2n)**BigInt(j)*b}
    assert(sum===(z%2?-1n:1n),"rational parity interpolation");checks.parityInterpolation++;
  }
  return checks;
}
console.log(JSON.stringify(check(),null,2));
