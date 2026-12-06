// Finite controls only; not an asymptotic proof.
const check = function check(){
  const counts={powers:0,reset:0,pipeline:0,hamming:0,prefix:0,overflow:0};
  function a(c,k){if(!c)throw Error("failed "+k);counts[k]++}
  const iterate=(f,x,t)=>{while(t--)x=f[x];return x};
  for(let code=0;code<256;code++){
    const f=Array.from({length:4},(_,x)=>(code>>(2*x))&3);
    let cur=f;
    for(let j=0;j<5;j++){
      for(let x=0;x<4;x++)a(cur[x]===iterate(f,x,2**j),"powers");
      cur=cur.map(y=>cur[y]);
    }
    for(let d=0;d<4;d++){
      const cmax=2**(d+2)-1;
      const step=([x,c])=>c?[f[x],c-1]:[0,0];
      for(let x=0;x<4;x++){
        let s=[x,2**d+1];for(let i=0;i<2**d;i++)s=step(s);
        a(s[0]===iterate(f,x,2**d)&&s[1]===1,"reset");
        for(let c=0;c<=cmax;c++){
          let v=[x,c];for(let i=0;i<=cmax;i++)v=step(v);
          a(v[0]===0&&v[1]===0,"reset");
        }
      }
    }
  }
  let seed=1234567;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  for(let test=0;test<240;test++){
    const s=2+rnd(3),g=1+rnd(9),P=2**Math.ceil(Math.log2(g+1));
    const gates=Array.from({length:g},(_,i)=>[rnd(3),rnd(s+i),rnd(s+i)]);
    const outs=Array.from({length:s},()=>rnd(s+g));
    const op=(t,a,b)=>t===0?(a&b):t===1?(a^b):(1^a);
    const F=x=>{let v=x.slice();for(const [t,i,j] of gates)v.push(op(t,v[i],v[j]));return outs.map(i=>v[i])};
    for(let bits=0;bits<2**s;bits++){
      let x=Array.from({length:s},(_,i)=>(bits>>i)&1),v=Array.from({length:g},()=>rnd(2)),phase=0;
      for(let block=0;block<4;block++){
        const want=F(x);
        for(let t=0;t<P;t++){
          const old=x.concat(v);
          const vnew=gates.map(([opid,i,j])=>op(opid,old[i],old[j]));
          const h=+(phase===P-1);
          x=x.map((b,i)=>b^(h&(b^old[outs[i]])));
          v=vnew;phase=(phase+1)%P;
        }
        a(phase===0&&x.every((b,i)=>b===want[i]),"pipeline");
      }
    }
  }
  for(let n=5;n<=11;n++){
    const M=2**n,g=M/16;
    let b=1n,v=1n;
    for(let j=1;j<=M/4;j++){b=b*BigInt(M-j+1)/BigInt(j);v+=b;}
    a(v*(2n**BigInt(g+1))<2n**BigInt(M),"hamming");
  }
  const wt=x=>{let z=0;while(x){x&=x-1;z++;}return z;};
  for(let n=1;n<=3;n++){
    const M=2**n,N=2**M;
    const basic=[0,N-1,...Array.from({length:n},(_,j)=>Array.from({length:M},(_,i)=>((i>>j)&1)<<i).reduce((x,y)=>x|y,0))];
    const good=Array.from({length:N},(_,x)=>x).filter(x=>basic.every(y=>wt(x^y)>M/4));
    for(let k=0;k<=M;k++)for(let p=0;p<2**k;p++){
      const admit=good.some(x=>(x>>(M-k))===p);
      if(k<M)a(admit===([2*p,2*p+1].some(q=>good.some(x=>(x>>(M-k-1))===q))),"prefix");
      else a(admit===basic.every(y=>wt(p^y)>M/4),"prefix");
    }
  }
  for(let small=0;small<=20;small++)for(let slow=0;slow<=small;slow++)for(let err=0;err<=20;err++){
    if(small<=4*(err+slow))a(20-small+slow>=5-err,"overflow");
  }
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
};
console.log(JSON.stringify(check(),null,2));
