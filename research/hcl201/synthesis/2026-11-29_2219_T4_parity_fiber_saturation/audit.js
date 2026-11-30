// Independent small finite checker, not an asymptotic proof.
function audit(){
  let seed=2219;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  let out={cases:0,words:0,paths:0,moves:0,localTests:0,derivatives:0};
  const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
  for(const n of [3,6,9,12])for(let trial=0;trial<5;trial++){
    let F;for(let attempt=0;attempt<100000;attempt++){
      let L=[];for(let i=1;i<=n;i++)L.push(i,i,-i,-i);
      for(let i=L.length-1;i>0;i--){const j=rnd(i+1);[L[i],L[j]]=[L[j],L[i]]}
      let G=[];for(let i=0;i<L.length;i+=3)G.push(L.slice(i,i+3));
      if(G.every(c=>new Set(c.map(Math.abs)).size===3)){F=G;break}
    }
    if(!F)throw Error("generation failed");
    const truth=(x,l)=>((x>> (Math.abs(l)-1))&1)===Number(l>0);
    const E=x=>F.filter(c=>!c.some(l=>truth(x,l))).length;
    const A=Array.from({length:1<<n},(_,x)=>E(x));out.cases++;out.words+=A.length;
    for(let x=0;x<A.length;x++){
      const e=A[x],c1=F.filter(c=>c.filter(l=>truth(x,l)).length===1).length;
      let s=0;for(let i=0;i<n;i++){let d=A[x^(1<<i)]-e;if(Math.abs(d)>2)throw Error("derivative");s+=d;out.derivatives++}
      if(s!==c1-3*e||c1<2*n/3-2*e||c1>n-1.5*e)throw Error("identity");
    }
    for(let i=0;i<100;i++){
      let x=rnd(A.length),y=rnd(A.length);
      if((A[x]^A[y])&1)continue;out.paths++;
      while(x!==y){
        let D=x^y,B=0;for(let j=0;j<4&&D;j++){let l=D&-D;B|=l;D^=l}
        let flip=0;for(let U=B;U;U=(U-1)&B){out.localTests++;if(((A[x^U]^A[x])&1)===0){flip=U;break}}
        if(!flip||pop(flip)>4||Math.abs(A[x^flip]-A[x])>8)throw Error("path");
        x^=flip;out.moves++;
      }
    }
  }
  return out;
}
console.log(JSON.stringify(audit(),null,2));
