/* M49-SVC finite controls; not formal verification. */
console.log(JSON.stringify((function check(){
  let seed=123456789; function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  function pc(x){let s=0;while(x){x&=x-1;s++}return s}
  function sign(x){return pc(x)%2?-1:1}
  function tree(n,d){if(!d||rng(4)===0)return rng(2)?1:-1;return [rng(n),tree(n,d-1),tree(n,d-1)]}
  function run(T,x){let q=0;while(Array.isArray(T)){q++;T=T[1+((x>>T[0])&1)]}return [T,q]}
  function vol(n,q){let t=0;for(let x=0;x<2**n;x++)if(pc(x)<=q)t++;return t}
  const counts={fourier:0,tail:0,tailNontrivial:0,linearCover:0,greedyShift:0,dependentMasks:0};
  function assert(x,msg){if(!x)throw Error(msg)}
  for(let n=1;n<=6;n++){const N=2**n;
    for(let j=0;j<120;j++){let q=rng(n+1),w=Array.from({length:N},()=>rng(5)),p=Array.from({length:N},()=>1+rng(4)),T=Array.from({length:N},()=>tree(n,n+1)),S=0;
      for(let a=0;a<N;a++)for(let x=0;x<N;x++){let [g,r]=run(T[a],x);if(r<=q)S+=p[a]*w[x]*g*sign(a&x)}
      const bound=Math.max(...p)*p.reduce((a,b)=>a+b,0)*vol(n,q)*w.reduce((a,b)=>a+b*b,0)*N;
      assert(S*S<=bound,"weighted Fourier bound");counts.fourier++;
    }
  }
  for(let n=2;n<=7;n++){const N=2**n;
    for(let j=0;j<60;j++){
      // Coordinate-cache exact decoder, followed by optional truncation and catalyst loss.
      // Prefix-free code of fixed length s; catalyst is U xor X_0, restored using X_0.
      const s=rng(n+1),mask=(1<<s)-1,loss=rng(4),stop=rng(4),rows=[];
      let bad=0,fail=0;
      for(let x=0;x<N;x++)for(let u=0;u<2;u++)for(let a=0;a<N;a++){
        const v=u^(x&1);let e=a&~mask,q=pc(e),g=sign(a&x);
        if(stop===1 && (a&1)){q=0;g=sign(a&x&mask)}
        if(stop===2 && ((a&3)===3)){q=Math.max(0,q-1);let bit=e&-e;g*=sign(bit&x)}
        // final value determined by complete state and source, never by u directly
        let fin=v^(x&1);if(loss===1&&(a&3)===0)fin^=1;
        if(loss===2&&(x&3)===0)fin^=1;
        bad+=Number(g!==sign(a&x));fail+=Number(fin!==u);
        rows.push(s+Math.log2(vol(n,q)));
      }
      const eps=bad/rows.length,delta=fail/rows.length,t=1-delta;
      for(let h=0;h<=n;h++){
        const fraction=rows.filter(v=>v<=h+1e-12).length/rows.length;
        const rhs=delta+2*eps+Math.sqrt(t)*2**((h-n)/2);
        assert(fraction<=rhs+1e-12,"resource tail");counts.tail++;if(rhs<0.999)counts.tailNontrivial++;
      }
    }
  }
  for(let n=1;n<=8;n++){const N=2**n;
    for(let j=0;j<40;j++){let C=new Set([0]);for(let i=0;i<rng(n+1);i++){let v=rng(N);C=new Set([...C,...[...C].map(x=>x^v)])}
      const q=rng(n+1),ball=Array.from({length:N},(_,i)=>i).filter(x=>pc(x)<=q);let covered=new Set();for(let v of C)for(let b of ball)covered.add(v^b);
      if(covered.size===N)assert(C.size*ball.length>=N,"sphere bound");
      for(let a=0;a<N;a++){let d=Math.min(...[...C].map(v=>pc(a^v)));assert(covered.has(a)===(d<=q),"coset coverage");counts.linearCover++}
      let U=Array.from({length:N},(_,i)=>i).filter(x=>!covered.has(x)),set=new Set(U),best=N;
      for(let v=0;v<N;v++){let r=U.reduce((t,x)=>t+Number(set.has(x^v)),0);if(r<best)best=r}
      assert(best*N<=U.length*U.length,"squaring uncovered density");counts.greedyShift++;
    }
  }
  for(let n=2;n<=9;n++){let N=2**n,countsA=new Array(N).fill(0);
    for(let x=1;x<N;x++){let r=0;for(let a=1;a<N;a++)if(sign(a&x)===1){r++;countsA[a]++}assert(r===N/2-1,"conditional mask entropy");counts.dependentMasks++}
    for(let a=1;a<N;a++){assert(countsA[a]===N/2-1,"uniform marginal");counts.dependentMasks++}
  }
  return counts;
})(),null,2));
