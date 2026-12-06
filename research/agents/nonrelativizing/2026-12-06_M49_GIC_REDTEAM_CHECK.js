function main(){
  let capacity=0,injections=0,outputs=0,sparse=0,fibers=0,peel=0,power=0;
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const ceilDiv=(a,b)=>(a+b-1n)/b;
  const cap=(c,h,d,mode)=>{
    // lower count estimates in [lambda*c,c], denominator 2d
    const D=BigInt(d), C=BigInt(c);
    const e=(mode===0?2n*(D-1n)*C:mode===1?(2n*D-1n)*C:2n*D*C);
    return Number(ceilDiv(e*(D-1n)**BigInt(h),2n*D**BigInt(h+1)));
  };
  const trueCap=(c,h,d)=>Number(ceilDiv(BigInt(c)*BigInt(d-1)**BigInt(h),BigInt(d)**BigInt(h)));
  for(let h=1;h<=6;h++)for(let d=2;d<=10;d++)for(let c0=0;c0<=2**(h-1);c0++)for(let c1=0;c1<=2**(h-1);c1++)for(let m0=0;m0<3;m0++)for(let m1=0;m1<3;m1++){
    const a=cap(c0,h-1,d,m0),b=cap(c1,h-1,d,m1);
    assert(a<=trueCap(c0,h-1,d)&&b<=trueCap(c1,h-1,d)&&a+b>=trueCap(c0+c1,h,d),"capacity");capacity++;
  }
  for(let n=1;n<=3;n++)for(let mask=0;mask<2**(2**n);mask++)for(let d=2;d<=6;d++)for(let mode=0;mode<3;mode++){
    const set=Array.from({length:2**n},(_,i)=>i).filter(i=>(mask>>i)&1);
    const run=(vals,h,K)=>{
      if(!K)return [];
      if(!h){assert(K===1&&vals.length===1,"leaf");return vals}
      const zero=vals.filter(v=>!(v&(1<<(h-1)))),one=vals.filter(v=>v&(1<<(h-1)));
      const K0=Math.min(K,cap(zero.length,h-1,d,mode)),K1=K-K0;
      assert(K1<=cap(one.length,h-1,d,(mode+1)%3),"split");
      return run(zero,h-1,K0).concat(run(one,h-1,K1));
    };
    for(let K=0;K<=trueCap(set.length,n,d);K++){
      const out=run(set,n,K);assert(out.length===K&&out.every((x,i)=>set.includes(x)&&(i===0||x>out[i-1])),"injection");injections++;outputs+=K;
    }
  }
  const choose=(n,k)=>{if(k<0||k>n)return 0n;let c=1n;for(let j=1;j<=k;j++)c=c*BigInt(n-j+1)/BigInt(j);return c};
  for(let B=1;B<=4;B++)for(let d of [2,4])for(let K=1;K<=B;K++){
    const k=Math.log2(d), codes=new Set(),table=new Map();let Q=0;
    for(let j=0;j<d**B;j++){
      let Y=Array.from({length:B},(_,i)=>Math.floor(j/d**i)%d),z=Y.reduce((a,b)=>a^b,0),used=new Set(),pos=[],out=[],step=0,prev=z;
      for(let a=0;a<K;a++){
        let block=prev%B;while(used.has(block))block=(block+1)%B;used.add(block);
        let val=prev%d;
        for(let t=0;t<d;t++){step++;if(val===Y[block]){pos.push(step);break}val=(val+1)%d;}
        out.push([block,val]);prev=val;
      }
      Q=Math.max(Q,step); const chosen=out.map(a=>a[0]),missing=Y.filter((_,i)=>!chosen.includes(i));const code=JSON.stringify([z,pos,missing]);assert(!codes.has(code),"replay injection");codes.add(code);
      // Reconstruct from z and positions, without Y.
      let rr=[],uu=new Set(),pp=z,ss=0;
      for(let a=0;a<K;a++){let block=pp%B;while(uu.has(block))block=(block+1)%B;uu.add(block);let val=pp%d;for(let t=0;t<d;t++){ss++;if(pos.includes(ss))break;val=(val+1)%d;}rr.push([block,val]);pp=val}
      assert(JSON.stringify(rr)===JSON.stringify(out),"replay outputs");sparse++;
      const key=JSON.stringify(out);table.set(key,(table.get(key)||0)+1);
    }
    for(const v of table.values()){assert(v<=d**(B-K),"compatible source fibers");fibers++;}
    let V=0n;for(let i=0;i<=Math.min(B,Q);i++)V+=choose(Q,i);
    assert(BigInt(d)*V>=BigInt(d)**BigInt(K),"sparse bound");
  }
  for(let c=0;c<=1000;c++)for(let d=3;d<=20;d++){
    // delta=1/d; lower estimate (1-delta)c
    const K=Number(ceilDiv(BigInt(c)*BigInt(d-1)**2n,BigInt(d)**2n));
    assert(K<=c&&c-K<=2*c/d,"peeling");peel++;
  }
  for(let K=2;K<=32;K++)for(let d=2;d<=10;d++)for(let t=1;t<=30;t++){
    const a=BigInt(K)**BigInt(t),b=BigInt(K-1)**BigInt(t),D=BigInt(d);
    assert((ceilDiv((D-1n)*a,D)>=b+1n)===((D-1n)*a>D*b),"power threshold");power++;
  }
  assert(Math.floor(.75*.75)+Math.floor(.75*.75)<Math.floor(.75**2*2),"floor failure");
  return {capacity,injections,outputs,sparse,fibers,peel,power,total:capacity+injections+sparse+fibers+peel+power+1};
}
console.log(JSON.stringify(main(),null,2));
