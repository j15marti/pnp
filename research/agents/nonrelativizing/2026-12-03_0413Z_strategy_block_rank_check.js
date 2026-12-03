// Finite truth-table verification; no SAT runtime claims.
function check(){
  let tables=0,cuts=0,pivots=0,recon=0,transitions=0,gameChecks=0,rankChecks=0;
  const fail=(x,m)=>{if(!x)throw Error(m)};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
  function rank(rows,w){let a=rows.slice(),r=0;for(let j=0;j<w;j++){let p=a.findIndex((x,i)=>i>=r&&((x>>>j)&1));if(p<0)continue;[a[p],a[r]]=[a[r],a[p]];for(let i=r+1;i<a.length;i++)if((a[i]>>>j)&1)a[i]^=a[r];r++;}return r}
  function basis(F,n,l){
    const P=1<<l,Y=1<<(n-l),rows=[],cols=[];
    const val=(x,y)=>F[x*Y+y];
    const sig=x=>cols.reduce((z,y,j)=>z|(val(x,y)<<j),0);
    function coeff(s){for(let c=0;c<(1<<rows.length);c++){let x=0;for(let j=0;j<rows.length;j++)if(c>>j&1)x^=sig(rows[j]);if(x===s)return c;}throw Error("singular");}
    while(true){
      let pivot=null;
      outer:for(let x=0;x<P;x++){let c=coeff(sig(x));for(let y=0;y<Y;y++){let b=0;for(let j=0;j<rows.length;j++)if(c>>j&1)b^=val(rows[j],y);if(b!==val(x,y)){pivot=[x,y];break outer}}}
      if(!pivot)break;
      rows.push(pivot[0]);cols.push(pivot[1]);pivots++;
      fail(new Set(Array.from({length:1<<rows.length},(_,i)=>coeff(i))).size===(1<<rows.length),"invertible pivot");
    }
    const masks=Array.from({length:P},(_,x)=>Array.from({length:Y},(_,y)=>val(x,y)).reduce((a,b,i)=>a|(b<<i),0));
    fail(rank(masks,Y)===rows.length,"rank");rankChecks++;
    for(let x=0;x<P;x++){let c=coeff(sig(x));for(let y=0;y<Y;y++){let z=0;for(let j=0;j<rows.length;j++)if(c>>j&1)z^=val(rows[j],y);fail(z===val(x,y),"reconstruction");recon++;}}
    cuts++;return {rows,cols,sig,coeff,l};
  }
  function test(F,n){
    tables++;
    const B=Array.from({length:n+1},(_,l)=>basis(F,n,l));
    function transition(i,j,s,u){let c=B[i].coeff(s),z=0;for(let a=0;a<B[i].rows.length;a++)if(c>>a&1)z^=B[j].sig((B[i].rows[a]<<(j-i))|u);return z;}
    for(let i=0;i<n;i++)for(let j=i+1;j<=n;j++)for(let x=0;x<(1<<i);x++)for(let u=0;u<(1<<(j-i));u++){fail(transition(i,j,B[i].sig(x),u)===B[j].sig((x<<(j-i))|u),"transition");transitions++;}
    for(let mask=0;mask<(1<<(n-1));mask++){
      let L=[0];for(let i=1;i<n;i++)if(mask>>(i-1)&1)L.push(i);L.push(n);
      for(let start=0;start<2;start++){
        const quant=(i)=>((start+i)&1)===0;
        let V=Array.from({length:1<<B[n].rows.length},(_,s)=>Boolean(s&1));
        for(let i=L.length-2;i>=0;i--){
          let a=L[i],b=L[i+1],W=[];
          for(let s=0;s<(1<<B[a].rows.length);s++){
            const out=Array.from({length:1<<(b-a)},(_,u)=>V[transition(a,b,s,u)]);
            W.push(quant(i)?out.some(Boolean):out.every(Boolean));
          }
          V=W;
        }
        function direct(i,x){if(i===L.length-1)return Boolean(F[x]);const width=L[i+1]-L[i],out=Array.from({length:1<<width},(_,u)=>direct(i+1,(x<<width)|u));return quant(i)?out.some(Boolean):out.every(Boolean)}
        fail(V[B[0].sig(0)]===direct(0,0),"QBF");gameChecks++;
      }
    }
  }
  for(let n=1;n<=3;n++)for(let mask=0;mask<(1<<(1<<n));mask++)test(Array.from({length:1<<n},(_,i)=>mask>>i&1),n);
  let seed=147;for(let j=0;j<128;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;test(Array.from({length:16},(_,i)=>seed>>>i&1),4)}
  let identityChecks=0;
  for(let m=1;m<=5;m++){let d=1<<m;const rows=Array.from({length:d},(_,i)=>1<<i);fail(rank(rows,d)===d,"identity");identityChecks++}
  return {tables,cuts,pivots,recon,transitions,gameChecks,rankChecks,identityChecks,discrepancies:0};
}
console.log(check());
