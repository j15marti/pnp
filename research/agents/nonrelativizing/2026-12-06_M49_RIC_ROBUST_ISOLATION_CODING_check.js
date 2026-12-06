function check(){
 const stats={protocols:0,edgeChecks:0,forcedChecks:0,entropyChecks:0,variableChecks:0};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const parity=x=>{let p=0;while(x){p^=x&1;x>>=1}return p};
 const perms=a=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
 let seed=1234567;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let D=2;D<=6;D++)for(let s=1;s<=D;s++)for(let trial=0;trial<4;trial++){
  const N=1<<D, G=Math.ceil(D/s), ps=perms(Array.from({length:D},(_,i)=>i)), masks=Array.from({length:G},(_,i)=>((1<<Math.min(s,D-i*s))-1)<<(i*s));
  const msg=x=>masks.slice(0,-1).reduce((m,mask,i)=>m|(parity(x&mask)<<i),0);
  const vec=(m,b)=>Array.from({length:G},(_,i)=>i===G-1?b^parity(m):(m>>i)&1);
  // Two exact tapes and one arbitrary adaptive noisy tape: <=1/3 error.
  const noise=Array.from({length:N},()=>rnd(D));
  function verify(x,m0,m1,tape){
   const a=vec(m0,0),b=vec(m1,1),dif=a.map((z,i)=>z!==b[i]?i:-1).filter(i=>i>=0);
   if(tape===2){let j=noise[(m0+3*m1+trial)%N],bit=(x>>j)&1;let path=[j];if(s>1){let k=(j+1+bit)%D;if(k!==j)path.push(k)}return {out:bit^(trial&1),path}}
   const k=dif[tape===0?0:dif.length-1],path=Array.from({length:D},(_,i)=>i).filter(i=>masks[k]&(1<<i));return {out:parity(x&masks[k])===a[k]?0:1,path};
  }
  const classes=new Map;for(let x=0;x<N;x++){const key=parity(x)+":"+msg(x);if(!classes.has(key))classes.set(key,[]);classes.get(key).push(x)}
  for(const [key,S] of classes){let forcedAll=0;const b=+key[0],m=+key.split(":")[1];
   for(const x of S)for(let j=0;j<D;j++){
    const y=x^(1<<j),pair=b===0?[m,msg(y)]:[msg(y),m]; const paths=[0,1,2].map(t=>verify(y,...pair,t));
    assert(paths.filter(p=>p.out!==b).length>=2,"neighbor soundness");let force=0;
    for(const p of ps){let pre=0;for(const k of p){if(k===j)break;pre|=1<<k}
     const actual=!S.some(z=>((z^x)&pre)===0&&((z^x)&(1<<j))!==0);
     const known=pre|(1<<j);const certified=paths.filter(v=>v.out!==b&&v.path.every(k=>known&(1<<k))).length>1;
     if(certified){assert(actual,"forced certificate");stats.forcedChecks++}
     if(actual)force++;
    }
    assert(force*6*s>=ps.length,"forcing probability");forcedAll+=force;stats.edgeChecks++;
   }
   assert(Math.log2(S.length)<=D-forcedAll/(S.length*ps.length)+1e-9,"entropy");stats.entropyChecks++;
  }
  // Partial good sets, labels include one bad sentinel. Entropy lower bound via good-good edges.
  for(let q=0;q<10;q++){
   const good=Array.from({length:N},()=>rnd(5)!==0);const cls=new Map;let deg=0;
   for(let x=0;x<N;x++){const label=good[x]?parity(x)+":"+msg(x):"bad";if(!cls.has(label))cls.set(label,[]);cls.get(label).push(x);if(good[x])for(let j=0;j<D;j++)if(good[x^(1<<j)])deg++}
   const H=[...cls.values()].reduce((a,S)=>a-S.length/N*Math.log2(S.length/N),0);
   const frac=good.filter(Boolean).length/N;
   assert(deg/N+1e-9>=D*(2*frac-1),"edge incidence");
   assert(H+1e-9>=deg/(N*6*s),"partial entropy");stats.variableChecks++;
  }
  stats.protocols++;
 }
 return stats;
}
console.log(JSON.stringify(check(),null,2));
