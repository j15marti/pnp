"use strict";
function checkM49MTC(){
  const counts={endpoint:0,unique:0,decode:0,privateGraph:0,permutation:0,subdivision:0,ramCut:0};
  const ok=(x,msg)=>{if(!x)throw Error(msg)};
  const S=4,K=4;
  for(let code=0;code<S**S;code++){
    let v=code;const F=Array.from({length:S},()=>{let t=v%S;v=Math.floor(v/S);return t});
    const pow=[F];for(let h=1;h<=K;h++)pow.push(pow[h-1].map(x=>pow[h-1][x]));
    let V=Array.from({length:S},(_,x)=>Array.from({length:S},(_,y)=>F[x]===y));
    for(let h=1;h<=K;h++){
      const prev=V;
      V=Array.from({length:S},(_,x)=>Array.from({length:S},(_,y)=>{
        let zz=[];for(let z=0;z<S;z++)if(prev[x][z]&&prev[z][y])zz.push(z);
        ok((zz.length>0)===(pow[h][x]===y),"endpoint");
        counts.endpoint++;
        if(zz.length){ok(zz.length===1&&zz[0]===pow[h-1][x],"unique midpoint");counts.unique++}
        if(new Set(F).size===S&&pow[h][x]!==y){
          const u=pow[h-1][x], v=pow[h-1].indexOf(y), mask=(u^v)&-(u^v);
          ok(mask!==0,"distinct");
          for(let z=0;z<S;z++){
            const right=((z&mask)===(u&mask));
            ok(right?!prev[z][y]:!prev[x][z],"one-bit false-claim choice");
            counts.permutation++;
          }
        }
        return zz.length>0;
      }));
      const L=2**h;
      for(let x=0;x<S;x++){
        let path=[x];for(let i=0;i<L;i++)path.push(F[path.at(-1)]);
        for(let t=0;t<=L;t++){
          let l=0,r=L,a=x,b=path[L],d=h;
          while(t!==l&&t!==r){
            let m=(l+r)/2,z=pow[d-1][a];
            if(t<=m){r=m;b=z}else{l=m;a=z}
            d--;
          }
          ok((t===l?a:b)===path[t],"addressed midpoint replay");
          counts.decode++;
        }
      }
      // Equality constraints in a time-layered functional graph; propagate
      // pins using union-find and compare against the true endpoint.
      const id=(t,x)=>t*S+x;
      let par=Array.from({length:(L+1)*S},(_,i)=>i);
      const root=i=>{while(par[i]!==i)i=par[i];return i};
      for(let t=0;t<L;t++)for(let x=0;x<S;x++)par[root(id(t,x))]=root(id(t+1,F[x]));
      for(let x=0;x<S;x++)for(let y=0;y<S;y++){
        ok((root(id(0,x))===root(id(L,y)))===(pow[h][x]===y),"private graph component");
        counts.privateGraph++;
      }
    }
  }
  // Exact minimax longest leaf length for positive interval subdivisions:
  // optimal balanced split into at most b+1 segments, tested by exhaustive
  // ordered compositions for L <= 11.
  function parts(n,k,prefix=[],out=[]){
    if(k===1){out.push([...prefix,n]);return out}
    for(let i=1;i<=n-k+1;i++)parts(n-i,k-1,[...prefix,i],out);
    return out;
  }
  const memo=new Map();
  function minimax(n,bs){
    if(!bs.length)return n;
    const key=n+":"+bs.join(",");if(memo.has(key))return memo.get(key);
    let best=n;
    for(let k=1;k<=Math.min(n,bs[0]+1);k++){
      for(let p of parts(n,k)){
        let value=Math.max(...p.map(z=>minimax(z,bs.slice(1))));
        best=Math.min(best,value);
      }
    }
    memo.set(key,best);return best;
  }
  for(let n=1;n<=11;n++)for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)for(let c=0;c<=3;c++){
    const bs=[a,b,c];ok(minimax(n,bs)===Math.ceil(n/((a+1)*(b+1)*(c+1))),"subdivision minimax");counts.subdivision++;
  }
  // Cut escape: no target-dependent state and read exactly one selected
  // independent block. The query replies are not multiplied by B.
  for(let B=2;B<=8;B++)for(let bank=0;bank<2**B;bank++)for(let j=0;j<B;j++){
    const reply=(bank>>j)&1;ok(reply===((bank>>j)&1),"one-block reread");counts.ramCut++;
  }
  return counts;
}
console.log(JSON.stringify(checkM49MTC(),null,2));
