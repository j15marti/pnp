// M49-LAC checker; Node.js, no dependencies.
function checker(){
  const out={rank:0,correctionRank:0,coverPairs:0,nativePairs:0,lowerUpper:0,extraCases:0,extraNodes:0};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  function rank(rows){let b=new Map();for(let x of rows){while(x){let p=x.toString(2).length-1;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b.size}
  const choose=(n,k)=>{if(k<0||k>n)return 0n;let t=1n;for(let i=1;i<=k;i++)t=t*BigInt(n-i+1)/BigInt(i);return t};
  for(let n=1;n<=8;n++){
    let M=1<<n;
    let rows=Array.from({length:M},(_,x)=>{let a=0n;for(let y=0;y<M;y++)if(x&y)a|=1n<<BigInt(y);return a});
    assert(rank(rows)===M-1,"ND rank");out.rank++;
    for(let d=0;d<=n;d++){
      const residual=Array.from({length:M},(_,x)=>{let a=0n;for(let y=0;y<M;y++){let t=pop(x&y),v=+(t>0);for(let j=1;j<=d;j++)v^=Number(choose(t,j)&1n);if(v)a|=1n<<BigInt(y)}return a});
      let expected=0n;for(let i=d+1;i<=n;i++)expected+=choose(n,i);
      assert(BigInt(rank(residual))===expected,"correction rank");out.correctionRank++;
    }
  }
  for(let n=1;n<=7;n++)for(let k=1;k<=n;k++){
    const blocks=[];let off=0;
    for(let j=0;j<k;j++){let len=Math.floor(n/k)+(j<n%k?1:0);blocks.push({off,len,mask:(1<<len)-1});off+=len}
    let r=blocks.reduce((s,b)=>s+b.mask,0), bound=Math.max(n,2*n-k);
    const rankLB=()=>{for(let t=n;;t++){let z=0n;for(let i=1;i<=k;i++)z+=choose(t,i);if(z>=BigInt((1<<n)-1))return t}};
    bound=Math.max(bound,rankLB());assert(r>=bound,"bound");if(k*2>=n)assert(r===2*n-k,"high overlap exact");if(k===1)assert(r===(1<<n)-1,"unambiguous exact");out.lowerUpper++;
    for(let x=0;x<(1<<n);x++)for(let y=0;y<(1<<n);y++){
      let hits=0;for(let b of blocks){let X=(x>>b.off)&b.mask,Y=(y>>b.off)&b.mask; // actual rectangle R_{block,z}: X=z and z&Y != 0, z nonzero
        for(let z=1;z<=b.mask;z++)hits+=+(X===z && (z&Y)!==0);
      }
      assert((hits>0)===((x&y)!==0)&&hits<=k,"cover");
      out.coverPairs++;
      if(k===1){let good=true;for(let i=0;i<n;i++){let A=1+((x>>i)&1),B=1+((y>>i)&1);good&&=(2>A||2>B)}
        assert(good===((x&y)===0),"native clause");out.nativePairs++}
    }
  }
  // Exhaustive normalized n+1-label cover feasibility for n=3,4, k=n-2.
  // Select distinct labels shared by each singleton diagonal; extra label either
  // occurs only on one side in a set of size t (symmetry), or on both at one i.
  for(let n=3;n<=4;n++){
    let r=n+1,k=n-2,M=1<<n,L=1<<r,extra=1<<n;
    let cases=Array.from({length:n+1},(_,t)=>[(1<<t)-1,0]);cases.push([1,1]);
    let vars=[];for(let side=0;side<2;side++)for(let x=1;x<M;x++)vars.push([side,x]);
    const full=Array.from({length:L-1},(_,i)=>i+1);
    function dfs(dom){out.extraNodes++;let change=true;while(change){change=false;
      for(let i=0;i<vars.length;i++){const [s,x]=vars[i];if(!dom[i].length)return false;
        for(let j=0;j<vars.length;j++){const [t,y]=vars[j];if(s===t)continue;
          let want=!!(x&y);const nd=dom[j].filter(b=>dom[i].some(a=>{let z=pop(a&b);return want?z>0&&z<=k:z===0}));
          if(!nd.length)return false;if(nd.length!==dom[j].length){dom[j]=nd;change=true}
        }
      }
    }
    let i=dom.findIndex(a=>a.length>1);if(i<0)return true;
    for(let a of dom[i]){let d=dom.map(a=>a.slice());d[i]=[a];if(dfs(d))return true}return false;
    }
    for(let [a,b] of cases){let dom=vars.map(([s,x])=>{if(pop(x)!==1)return full.slice();let z=s?b:a;return [x|((z&x)?extra:0)]});assert(!dfs(dom),"n+1 cover impossible");out.extraCases++}
  }
  return out;
}
console.log(JSON.stringify(checker(),null,2));
