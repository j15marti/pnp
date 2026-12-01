function audit(){
 const pop=x=>{x>>>=0;let n=0;while(x){x=(x&(x-1))>>>0;n++}return n};
 const par=x=>pop(x)&1;
 let closureTests=0, definable=0;const maxima=[];
 for(let m=1;m<=5;m++){
  const n=1<<m,full=(n===32?0xffffffff:(1<<n)-1)>>>0;
  const patterns=Array.from({length:m+1},()=>[]);
  for(let cm=1;cm<n;cm++){let t=pop(cm);for(let p=0;p<n;p++)if((p&cm)===p){let c=0;for(let x=0;x<n;x++)if((x&cm)===p)c=(c|(1<<x))>>>0;patterns[t].push(c)}}
  let max=Array(m).fill(0);
  for(let target=0;target<2;target++){
   const deals=Array.from({length:n},(_,i)=>i).filter(i=>par(i)===target);
   for(let s=0;s<(1<<deals.length);s++){
    let S=0;for(let i=0;i<deals.length;i++)if(s>>i&1)S=(S|(1<<deals[i]))>>>0;
    const size=pop(s);
    for(let t=1;t<=m;t++){let bad=0;for(const p of patterns[t])if(((S&p)>>>0)===0)bad=(bad|p)>>>0;
     closureTests++;
     if(((full^bad)>>>0)===S){definable++;if(BigInt(size)**BigInt(t)>2n**BigInt(m*(t-1)))throw Error("coding bound");max[t-1]=Math.max(max[t-1],size)}
    }
   }
  }
  maxima.push({m,max})
 }
 let games=0,subgames=0;const gameByR=[0,0,0,0,0];
 for(let m=1;m<=10;m++)for(let x=0;x<1<<m;x++)for(let fan=2;fan<=4;fan++){
  const cache=new Map();
  function g(lo,len,b,r,owner){
   const key=[lo,len,b,r,owner].join(",");if(cache.has(key))return cache.get(key);subgames++;
   let ans;
   if(r===1||len===1)ans=par((x>>lo)&((1<<len)-1))===b;
   else{
    const q=Math.min(fan,len),parts=Array.from({length:q},(_,i)=>[lo+Math.floor(i*len/q),Math.floor((i+1)*len/q)-Math.floor(i*len/q)]);
    const vals=[];
    for(let v=0;v<1<<q;v++)if(par(v)===(owner==="E"?b:1-b)){
     const children=parts.map(([l,z],i)=>g(l,z,((v>>i)&1)^(owner==="U"?1:0),r-1,owner==="E"?"U":"E"));
     vals.push(owner==="E"?children.every(Boolean):children.some(Boolean))
    }
    ans=owner==="E"?vals.some(Boolean):vals.every(Boolean)
   }
   cache.set(key,ans);return ans
  }
  for(let r=1;r<=4;r++)for(const o of ["E","U"])for(let b=0;b<2;b++){games++;gameByR[r]++;if(g(0,m,b,r,o)!==(par(x)===b))throw Error("game")}
 }
 let cnf=0;
 // x_i are pinned source bits; t_0 is constant zero; t_1..t_m are existential.
 for(let m=1;m<=8;m++)for(let x=0;x<1<<m;x++)for(let b=0;b<2;b++){
  let count=0;
  for(let aux=0;aux<1<<m;aux++){
   let ok=true,prev=0;
   for(let i=0;i<m;i++){
    const xi=x>>i&1, next=aux>>i&1;
    // Each forbidden triple produces a clause false only on that triple.
    for(let z=0;z<8;z++){let a=z&1,c=z>>1&1,d=z>>2&1;if((a^c)!==d&&a===prev&&c===xi&&d===next)ok=false}
    prev=next
   }
   if(ok&&prev===b)count++;
  }
  cnf++;if(count!==Number(par(x)===b))throw Error("CNF")
 }
 let affine=0,affineMax=[];
 for(let k=1;k<=2;k++){let max=0;for(let code=0;code<1<<(k*(2*k+1));code++){
  let agree=0;for(let a=0;a<1<<k;a++)for(let b=0;b<1<<k;b++){
   let input=a|(b<<k)|(1<<(2*k)),out=0;
   for(let j=0;j<k;j++)out|=par(input&(code>>(j*(2*k+1))))<<j;
   if(out===((~a)&b))agree++
  }
  affine++;if(agree>3**k)throw Error("affine");max=Math.max(max,agree)
 }affineMax.push({k,max})}
 let native=0;
 for(let m=1;m<=3;m++){
  const C=Array.from({length:24*m},(_,j)=>{const o=24*Math.floor(j/24),i=j%24;return [o+(i+23)%24,j,o+(i+1)%24]});
  for(let i=0;i<m-1;i++){let l=24*i+9,r=24*(i+1)+3,a=24*i+8,b=24*(i+1)+2;C[l]=C[l].map(v=>v===a?b:v);C[r]=C[r].map(v=>v===b?a:v)}
  for(let table=0;table<1<<(1<<m);table++)for(let u=0;u<1<<m;u++){
   const x=Array.from({length:24*m},(_,i)=>{const j=Math.floor(i/24),bit=(u>>j&1)^Number(j===0&&!(table>>u&1));return Number(i%3===(bit?0:1))});
   for(let j=0;j<m;j++)x[24*j]=u>>j&1;
   const ok=C.every(c=>c.reduce((s,v)=>s+x[v],0)===1);
   native++;if(ok!==Boolean(table>>u&1))throw Error("native")
  }
 }
 const rps=(a,b)=>(a+1)%3===b; if(![0,1,2].every(i=>rps(i,(i+1)%3)))throw Error("RPS");
 const odd=Array.from({length:8},(_,i)=>[i&1,i>>1&1,i>>2&1].map((v,j,a)=>v!==a[(j+1)%3]));
 if(odd.some(a=>a.every(Boolean))||![0,1,2].every(i=>odd.some(a=>a[(i+1)%3]&&a[(i+2)%3])))throw Error("odd");
 let hidden=0;for(let m=1;m<=10;m++)for(let mask=0;mask<(1<<m)-1;mask++){let mark=((1<<m)-1)^mask;mark&=-mark;if((mark&mask)!==0||mark===0)throw Error("hidden");hidden++}
 if(![0,1].every(u=>[0,1].some(x=>x===u))||[0,1].some(x=>[0,1].every(u=>x===u)))throw Error("causal");
 return {closureTests,definable,maxima,games,gameByR,subgames,cnf,affine,affineMax,native,hidden,discrepancies:0}
}
console.log(JSON.stringify(audit(), null, 2));
