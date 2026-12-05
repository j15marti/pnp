// SOI-DMF finite controls; not a RAM benchmark.
function check(){
  let feasibility=0,witness=0,pairs=0,merge=0,roots=0,parity=0,order=0;
  const assert=(x)=>{if(!x)throw Error("assertion failed")};
  for(let h=1;h<=3;h++){
    let N=2**h, root=3*N;
    for(let u=0;u<2**N;u++){
      let neg=Array.from({length:N},(_,i)=>2*i+(((u>>i)&1)?0:1));
      for(let j=0;j<N;j++){
        let obs=[...neg,2*N+j];
        assert(obs.every((x,i)=>i===0||obs[i-1]<x));order++;
        let closure=new Set([root,2*N+j,2*j]);
        let possible=!neg.some(x=>closure.has(x));
        assert(possible===!((u>>j)&1));feasibility++;
        if(possible){for(let i=0;i<N;i++)assert(!closure.has(2*N+i)||closure.has(2*i));assert(closure.has(root));witness++;}
      }
    }
    for(let k=1;k<=N;k++)for(let u=0;u<2**k;u++)for(let v=u+1;v<2**k;v++){
      let j=0;while(((u>>j)&1)===((v>>j)&1))j++;
      assert(j<k && (((u>>j)&1)!==((v>>j)&1)));pairs++;
    }
  }
  // Every nonempty hypothesis class on a three-coordinate domain.
  for(let cls=1;cls<256;cls++){
    const pool=Array.from({length:8},(_,i)=>i).filter(i=>(cls>>i)&1);
    for(let mask=0;mask<8;mask++)for(let x=0;x<8;x++){
      let prev=pool.filter(c=>((c^x)&mask)===0);
      if(!prev.length)continue;
      let old=prev[0];
      for(let i=0;i<3;i++)if(!((mask>>i)&1))for(let b=0;b<2;b++){
        let direct=prev.filter(c=>((c>>i)&1)===b);
        let mergeSet=pool.filter(c=>((c^old)&mask)===0&&((c>>i)&1)===b);
        assert(String(direct)===String(mergeSet));merge++;
      }
    }
  }
  // GF(16) modulo x^4+x+1. Every difference of two 4-bit tables.
  function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&16)a^=19;}return z;}
  function pow(a,n){let z=1;while(n){if(n&1)z=mul(z,a);a=mul(a,a);n>>=1;}return z;}
  function fp(f,z){let v=0;for(let i=0;i<4;i++)if((f>>i)&1)v^=pow(z,i);return v;}
  for(let f=0;f<16;f++)for(let g=f+1;g<16;g++){
    let count=0;for(let z=0;z<16;z++)if(fp(f,z)===fp(g,z))count++;
    assert(count<=Math.floor(Math.log2(f^g)));roots++;
  }
  for(let f=0;f<16;f++)for(let z=1;z<16;z++){
    let v=0;
    for(let b=0;b<4;b++){
      let d=0;for(let i=0;i<4;i++)if(((f>>i)&1)&&((pow(z,(15-i)%15)>>b)&1))d|=1<<i;
      v^=mul(1<<b,fp(d,z));
    }
    let p=0;for(let i=0;i<4;i++)p^=(f>>i)&1;
    assert(v===p);parity++;
  }
  return {feasibility,witness,pairs,merge,roots,parity,order};
}
console.log(check());
