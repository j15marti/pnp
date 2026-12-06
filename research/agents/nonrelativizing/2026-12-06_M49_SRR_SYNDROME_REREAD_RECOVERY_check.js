// Finite controls only; not a proof of asymptotic statements.
function checker(){
  let assertions=0, cases=0, encoders=0, minSlack=Infinity;
  const ok=(x)=>{assertions++;if(!x)throw Error("assertion "+assertions)};
  const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
  const syn=(cols,x)=>cols.reduce((s,c,i)=>s^(((x>>i)&1)?c:0),0);
  const rank=vals=>{const b=[];for(let v of vals){while(v){const i=31-Math.clz32(v);if(b[i])v^=b[i];else{b[i]=v;break}}}return b.filter(Boolean).length};
  const ent=counts=>{const N=counts.reduce((a,b)=>a+b,0);return counts.reduce((s,c)=>c?s-c/N*Math.log2(c/N):s,0)};
  for(let h=0;h<256;h++){
    const cols=Array.from({length:4},(_,i)=>(h>>(2*i))&3);
    for(let cut=1;cut<4;cut++){
      const p=cols.slice(0,cut), q=cols.slice(cut), N=1<<cut;
      const y=Array.from({length:N},(_,x)=>syn(p,x));
      const future=new Set(Array.from({length:1<<q.length},(_,x)=>syn(q,x)));
      const E=y.map((u,x)=>future.has(u)?x:-1).filter(x=>x>=0);
      const lam=rank(p)+rank(q)-rank(cols);
      ok(new Set(E.map(x=>y[x])).size===2**lam);
      const rs=Array.from({length:N},(_,S)=>{
        const groups=new Map();
        for(const x of E){let t=x&S;if(!groups.has(t))groups.set(t,new Set());groups.get(t).add(y[x])}
        const sizes=[...groups.values()].map(v=>v.size);
        ok(sizes.every(v=>v===sizes[0]));
        return lam-Math.log2(sizes[0]);
      });
      for(let e=0;e<(1<<N);e++){
        encoders++;
        const choice=[], counts=new Array(2*N).fill(0);let rsum=0, maxQ=0;
        for(const x of E){
          const label=(e>>x)&1;
          let S=0;for(let j=0;j<N;j++)if(E.every(xp=>((e>>xp)&1)!==label || (xp&j)!==(x&j) || y[xp]===y[x]) && (pc(j)<pc(S)||!choice.length&&false)){S=j}
          // Search minimum isolating set, including all coordinates as default.
          S=N-1;for(let j=0;j<N;j++)if(pc(j)<pc(S)&&E.every(xp=>((e>>xp)&1)!==label||(xp&j)!==(x&j)||y[xp]===y[x]))S=j;
          choice.push([label,S,x&S,y[x]]);
          counts[label*N+S]++;rsum+=rs[S];maxQ=Math.max(maxQ,pc(S));
        }
        const record=new Map();for(const [l,S,v,u] of choice){const key=[l,S,v].join(",");ok(!record.has(key)||record.get(key)===u);record.set(key,u)}
        const slack=ent(counts)+rsum/E.length-lam;ok(slack>=-1e-9);minSlack=Math.min(minSlack,slack);
        let bound=0;for(let S=0;S<N;S++)if(pc(S)<=maxQ)bound+=2**rs[S];ok(2*bound>=2**lam);
        cases++;
      }
    }
  }
  for(let n=1;n<=10;n++){
    let max=0;
    for(let x=0;x<1<<n;x++)for(let y=0;y<1<<n;y++){
      const w=pc(x),wy=pc(y);
      const S=wy<=n-wy?y:((1<<n)-1)^y;
      const accept=w===wy&&(x&S)===(y&S);
      ok(accept===(x===y));
      if(x===y)max=Math.max(max,pc(S));
    }
    ok(max===Math.floor(n/2));
  }
  return {assertions,cases,encoders,minSlack};
}
console.log(checker());
