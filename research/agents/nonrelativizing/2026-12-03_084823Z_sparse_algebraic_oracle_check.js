// Node.js, no dependencies. Finite semantic controls, not asymptotic proof.
function check(){
  let seed=20261203, counts={support:0,transcript:0,depth:0,denseOR:0};
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const mod=(x,p)=>((x%p)+p)%p;
  const wt=(a,z,p)=>z.reduce((v,t,i)=>mod(v*((a>>i&1)?t:1-t),p),1);
  const support=(z,p)=>Array.from({length:2**z.length},(_,a)=>a).filter(a=>wt(a,z,p)!==0);
  const evalF=(f,z,p)=>mod(f.reduce((v,b,a)=>v+b*wt(a,z,p),0),p);
  const evalS=(f,z,p)=>mod(support(z,p).reduce((v,a)=>v+f[a]*wt(a,z,p),0),p);
  for(let n=1;n<=8;n++)for(let t=0;t<100;t++){
    let f=Array.from({length:2**n},()=>rand(2)), z=Array.from({length:n},()=>rand(5));
    assert(support(z,5).length===2**z.filter(x=>x!==0&&x!==1).length,"support size");
    assert(evalF(f,z,5)===evalS(f,z,5),"support value");counts.support++;
    // prime 257 exceeds 2^n for n<=8; 129 is 1/2 mod 257
    let f2=Array.from({length:2**n},()=>rand(100)<12?1:0);
    let v=evalF(f2,Array(n).fill(129),257);
    assert(mod(v*2**n,257)===f2.reduce((a,b)=>a+b,0),"dense count");
    counts.denseOR++;
  }
  // Adaptive top computation: guess the support bits at the first query,
  // replay to determine the second query, guess its support bits, then output.
  for(let trial=0;trial<80;trial++){
    const z0=Array.from({length:3},()=>rand(5));
    const zs=Array.from({length:5},()=>Array.from({length:3},()=>rand(5)));
    const flip=rand(2), groups=[];
    const A=support(z0,5);
    for(let u=0;u<2**A.length;u++){
      let a=A.map((j,i)=>[j,(u>>i)&1]);
      let y=mod(a.reduce((v,[j,b])=>v+b*wt(j,z0,5),0),5);
      let z1=zs[y],B=support(z1,5);
      for(let v=0;v<2**B.length;v++){
        let b=B.map((j,i)=>[j,(v>>i)&1]);
        let y1=mod(b.reduce((v,[j,b])=>v+b*wt(j,z1,5),0),5);
        groups.push({lits:a.concat(b),out:(y+y1+flip)%2===1});
      }
    }
    for(let mask=0;mask<256;mask++){
      let f=Array.from({length:8},(_,i)=>(mask>>i)&1);
      let y=evalF(f,z0,5), direct=(y+evalF(f,zs[y],5)+flip)%2===1;
      let consistent=g=>g.lits.every(([j,b])=>f[j]===b);
      assert(groups.filter(consistent).length===1,"unique transcript");
      assert(groups.some(g=>g.out&&consistent(g))===direct,"DNF");
      assert(!groups.some(g=>!g.out&&consistent(g))===direct,"CNF");
      counts.transcript++;
    }
  }
  for(let k=2;k<=60;k++)for(let ell=0;ell<=k;ell++)for(let pol=0;pol<=1;pol++){
    let J=ell===0?Math.floor(k/2):Math.max(0,Math.floor((k-ell+pol)/2));
    if(J===0)continue;
    let depth=(ell===0?2:ell+1)+2*(J-1);
    assert(depth<=(ell===0||pol===1?k:k-1),"depth");
    counts.depth++;
  }
  return counts;
}
console.log(JSON.stringify(check()));
