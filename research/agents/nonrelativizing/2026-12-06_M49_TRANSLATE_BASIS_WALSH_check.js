'use strict';
function checker(){
  const counts={fiberBounds:0,sharpSubspaces:0,growingPrimeBounds:0,noisyFiberBounds:0,hashIsolation:0};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const parity=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
  const pop=x=>{let v=0;while(x){v++;x&=x-1}return v};
  let seed=928173;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(const N of [2,4,8,16]){
    for(const q of (N===16?[3,5]:[3,5,7])){
      const bank=new Uint8Array((2**N)*N);
      for(let y=1;y<2**N;y++){
        const low=y&-y,x=31-Math.clz32(low),prev=y^low;
        for(let a=0;a<N;a++)bank[y*N+a]=(bank[prev*N+a]+(parity(a&x)?q-1:1))%q;
      }
      const masks=N<=8?Array.from({length:2**N-1},(_,i)=>i+1):[1,3,15,255,65535,43690,21845,...Array.from({length:18},()=>1+(rand()%65535))];
      for(const mask of masks){
        const A=Array.from({length:N},(_,a)=>a).filter(a=>mask&(1<<a)),c=A.length,t=N/c;
        let sum=0;for(let u=0;u<q;u++)sum+=Math.abs(Math.cos(Math.PI*u/q))**t;
        const bound=Math.min(2**(-c),(sum/q)**c);
        const hist=new Map();
        for(let y=0;y<2**N;y++){
          let key=0;for(const a of A)key=key*q+bank[y*N+a];
          hist.set(key,(hist.get(key)||0)+1);
        }
        let mx=0;for(const v of hist.values())mx=Math.max(mx,v);
        assert(mx/(2**N)<=bound+1e-10,`fiber ${N},${q},${mask}`);
        counts.fiberBounds++;
        if(q===3&&t>=2&&Number.isInteger(Math.log2(c))&&mask===2**c-1){
          assert(Math.abs(mx/(2**N)-((1+2**(1-t))/3)**c)<1e-10,`sharp ${N},${c}`);
          counts.sharpSubspaces++;
        }
        if(q<=Math.sqrt(t)){assert(mx/(2**N)<=(2/q)**c+1e-10,"prime");counts.growingPrimeBounds++}
        if(N<=8&&c<=4){
          for(let target=0;target<q**c;target++){
            let volume=0,actual=0;for(const [v,n] of hist){
              let x=v,z=target,err=0;
              for(let j=0;j<c;j++){err+=x%q!==z%q;x=Math.floor(x/q);z=Math.floor(z/q)}
              if(err<=1)actual+=n;
            }
            volume=1+c*(q-1);
            assert(actual<=2**N*Math.min(1,volume*bound)+1e-7,"noise");counts.noisyFiberBounds++;
          }
        }
      }
    }
  }
  // For every nonempty subset of 3-bit strings, every target in it,
  // and every output dimension 1..3, exhaustively test linear collision union.
  for(let mask=1;mask<256;mask++){
    const A=Array.from({length:8},(_,a)=>a).filter(a=>mask&(1<<a));
    for(let d=1;d<=3;d++)for(const y of A){
      let fails=0;
      for(let mat=0;mat<2**(3*d);mat++){
        const h=x=>{let z=0;for(let i=0;i<d;i++)z|=parity(x&((mat>>(3*i))&7))<<i;return z};
        if(A.some(z=>z!==y&&h(z)===h(y)))fails++;
      }
      assert(fails<=2**(3*d)*(A.length-1)/2**d+1e-9,"hash");counts.hashIsolation++;
    }
  }
  return counts;
}
console.log(JSON.stringify(checker(),null,2));
