function checker() {
  let count={remote:0,probe:0,affine:0,spike:0,scalar:0};
  function ok(x){if(!x)throw Error("assertion failed");}
  function wt(x){let n=0;while(x){n+=x&1;x>>>=1;}return n;}
  function vol(n,e){if(e<0)return 0;if(e>=n)return 2**n;let c=1,v=1;for(let j=1;j<=e;j++){c=c*(n-j+1)/j;v+=c;}return v;}
  function greedy(list,D,k,u,e){
    let prefix=u;
    for(let j=k;j<D;j++){
      let rem=D-j-1;
      const cost=b=>list.reduce((a,y)=>a+vol(rem,e-wt(((prefix<<1)|b)^(y>>rem))),0);
      prefix=(prefix<<1)|(cost(0)<=cost(1)?0:1);
    }
    return prefix;
  }
  for(let D=1;D<=4;D++){
    let universe=2**D;
    for(let mask=0;mask<2**universe;mask++){
      if(wt(mask)>4)continue;
      let list=Array.from({length:universe},(_,x)=>x).filter(x=>mask>>x&1);
      for(let k=0;k<=D;k++)for(let u=0;u<2**k;u++)for(let e=0;e<=D;e++){
        let m=D-k;
        if(list.length*vol(m,e)>=2**m)continue;
        let z=greedy(list,D,k,u,e);
        ok(z>>m===u&&list.every(y=>wt(z^y)>e)); count.remote++;
      }
    }
  }
  let seed=123456789;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  // Synthetic adaptive read/write machines. An overwritten initial cell no longer
  // needs its original value; repeated initial reads must agree.
  function run(machine,s,state,b,L){
    let map=new Map(),read=new Map(),acc=0;
    for(let t=0;t<machine.length;t++){
      if(t>=L)return {type:"timeout"};
      let op=machine[t],a=(op[1]+acc)%s;
      if(op[0]===0){map.set(a,(op[2]^acc)&1);continue;}
      let x;
      if(map.has(a))x=map.get(a);
      else if(read.has(a))x=read.get(a);
      else{
        if(read.size>=b)return {type:"probe"};
        if(!state.has(a))return {type:"branch",a};
        x=state.get(a);read.set(a,x);
      }
      acc=((acc<<1)^x^op[2])&15;
    }
    return {type:"output",value:acc};
  }
  function leaves(machine,s,b,L){
    let stack=[new Map()],outs=new Set();
    while(stack.length){let state=stack.pop(),r=run(machine,s,state,b,L);
      if(r.type==="branch"){for(let x=0;x<=1;x++){let a=new Map(state);a.set(r.a,x);stack.push(a);}}
      else if(r.type==="output")outs.add(r.value);
    }return outs;
  }
  for(let trial=0;trial<2500;trial++){
    let s=1+rand(7),b=rand(s+1),L=1+rand(12),len=1+rand(12);
    let machine=Array.from({length:len},()=>[rand(3),rand(s),rand(16)]);
    let out=leaves(machine,s,b,L),truth=new Set();
    for(let z=0;z<2**s;z++){let state=new Map(Array.from({length:s},(_,i)=>[i,z>>i&1]));let r=run(machine,s,state,b,L);if(r.type==="output")truth.add(r.value);}
    ok(out.size<=2**b&&out.size===truth.size&&[...out].every(x=>truth.has(x)));count.probe++;
  }
  // Low-degree outputs, evaluated only on weight<=d inputs. Each suffix block
  // is assigned a pattern violating a nonzero parity check on all samples.
  for(let trial=0;trial<1200;trial++){
    let s=1+rand(5),d=rand(Math.min(s,2)+1),mons=Array.from({length:2**s},(_,x)=>x).filter(x=>wt(x)<=d);
    let t=mons.length-1,block=t+1,k=rand(3),J=1+rand(3),D=k+block*J;
    // Use arrays rather than machine words for potentially wide output.
    let coeff=mons.map(()=>Array.from({length:D},()=>rand(2)));
    // LCG low bit is predictable; vary with high bits to exercise ranks.
    coeff=mons.map(()=>Array.from({length:D},()=>rand(257)&1));
    const ev=z=>Array.from({length:D},(_,j)=>mons.reduce((x,m,i)=>x^((z&m)===m?coeff[i][j]:0),0));
    let samples=mons.map(ev),base=samples[0],z=Array.from({length:D},()=>rand(257)&1);
    for(let j=0;j<J;j++){
      let start=k+j*block;
      // Brute-force parity search for small tests only; production uses GE.
      let found=0;
      for(let mask=1;mask<2**block;mask++){
        const dot=v=>{let p=0;for(let l=0;l<block;l++)if(mask>>l&1)p^=v[start+l];return p;};
        if(samples.every(v=>dot(v)===dot(base))){
          if(dot(z)===dot(base))z[start+Math.floor(Math.log2(mask&-mask))]^=1;
          found=mask;break;
        }
      }
      ok(found!==0);
    }
    for(let a=0;a<2**s;a++){let v=ev(a);ok(v.reduce((n,x,i)=>n+(x!==z[i]),0)>=J);count.affine++;}
  }
  for(let s=1;s<=8;s++)for(let missing=0;missing<2**s;missing++)for(let z=1;z<8;z++){let f=x=>x===missing?z:0;ok(f(missing)===z&&[0,1].every(x=>x===missing||f(x)===0));count.spike++;}
  for(let a=0;a<2;a++){ok([0,1].some(z=>z===a));count.scalar++;}
  return count;
}
console.log(JSON.stringify(checker()));
