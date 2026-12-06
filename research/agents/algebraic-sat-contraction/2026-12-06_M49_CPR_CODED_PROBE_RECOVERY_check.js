function check() {
  let counts={scalarOptimalTrees:0,parseval:0,rankAfterProbes:0,adaptiveReplyPaths:0,sharpBoundary:0,innerCode:0,outerCode:0};
  function ok(x,msg){if(!x)throw Error(msg);}
  function wt(x){let n=0;while(x){x&=x-1;n++}return n}
  function parity(x){return wt(x)&1}
  let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function rank(xs){let basis=new Map();for(let v of xs){while(v){let j=31-Math.clz32(v);if(basis.has(j))v^=basis.get(j);else{basis.set(j,v);break}}}return basis.size}
  function maxCorr(fiber,mask,q,n) {
    if(!fiber.length)return 0;
    let value=Math.abs(fiber.reduce((a,x)=>a+(parity(x&mask)?-1:1),0));
    if(q)for(let j=0;j<n;j++){let a=fiber.filter(x=>!(x&(1<<j))),b=fiber.filter(x=>x&(1<<j));if(a.length&&b.length)value=Math.max(value,maxCorr(a,mask,q-1,n)+maxCorr(b,mask,q-1,n))}
    return value;
  }
  function scalar(n,C,states,partition){
    let N=1<<n,F=Array.from({length:states},()=>[]);
    for(let x=0;x<N;x++)F[partition[x]].push(x);
    for(let q=0;q<=2;q++){
      let L=0;
      for(let v=0;v<N;v++)L=Math.max(L,C.filter(c=>wt(c^v)<=q).length);
      let corr=0;
      for(let f of F){
        let W=Array.from({length:N},(_,v)=>f.reduce((a,x)=>a+(parity(v&x)?-1:1),0));
        ok(W.reduce((a,b)=>a+b*b,0)===N*f.length,"Parseval");counts.parseval++;
        let energy=0;
        for(let c of C){
          let d=maxCorr(f,c,q,n),e=W.reduce((a,w,v)=>a+(wt(v^c)<=q?w*w:0),0);
          ok(d*d<=e,"projection");energy+=e;corr+=d;counts.scalarOptimalTrees++;
        }
        ok(energy<=L*N*f.length,"list overlap");
      }
      ok(corr*corr<=L*states*C.length*N*N,"global Fourier bound");
    }
  }
  for(let p=0;p<256;p++)scalar(3,[0,3,5,6],2,Array.from({length:8},(_,x)=>(p>>x)&1));
  for(let t=0;t<200;t++){let states=t%2?2:4;scalar(5,[0,7,28,27],states,Array.from({length:32},()=>rnd(65536)>>> (states===2?15:14)))}
  for(let x=0;x<8;x++)for(let c of [0,3,5,6]){
    let s=parity(x);let answer=c===0?0:s^parity(x&(7^c));ok(answer===parity(x&c),"distance boundary");counts.sharpBoundary++;
  }
  const C=[0,7,28,27],m=5,d=3,h=2,full=(1<<m)-1;
  for(let a=1;a<4;a++)for(let b=0;b<4;b++)if(b!==a){
    let Y=b?[a,b]:[a],r=Y.length;
    for(let observed=0;observed<(1<<(h*m));observed++){
      let actual=0;
      for(let row=0;row<h;row++){let mask=(observed>>(row*m))&full;actual+=rank(Y.map(y=>C[y]&(full^mask)))}
      let lower=r*Math.max(0,h-Math.floor(wt(observed)/d));
      ok(actual>=lower,"rank after probes");counts.rankAfterProbes++;
    }
  }
  // Arbitrary deterministic, adaptive raw-coordinate query tree, with guessed nonlinear replies.
  // Independent orthogonal challenges, abort only on syntactic failure; authenticate at end.
  for(let r=1;r<=2;r++)for(let q=0;q<=3;q++)for(let b=0;b<=1;b++)for(let policy=0;policy<20;policy++){
    let succ=0;
    for(let T=0;T<1<<(h*m);T++){
      let possible=false;
      for(let helpers=0;helpers<(1<<(r*b));helpers++){
        let Y=[],good=true,history=policy+1;
        for(let step=0;step<r;step++){
          let w=[1,2,3].find(w=>Y.every(y=>!parity(w&y)));
          let H=b?((helpers>>step)&1):0;
          let v=history+31*w+7*H;
          for(let j=0;j<q;j++){let address=((v>>>0)%(h*m));v=(Math.imul(v,13)+((T>>address)&1)+1)>>>0}
          let legal=[1,2,3].filter(y=>parity(w&y)),y=legal[(v>>>0)%legal.length],z=(v>>>4)&3;
          let truez=0;for(let row=0;row<h;row++)truez|=parity(((T>>(m*row))&full)&C[y])<<row;
          if(z!==truez)good=false;Y.push(y);history=v^z^y;
        }
        if(good){possible=true;break}
      }
      if(possible)succ++;
    }
    let D=r*Math.max(0,h-Math.floor(r*q/d));
    ok(succ<=Math.pow(2,h*m+r*b-D),"adaptive probability");counts.adaptiveReplyPaths++;
  }
  function choose(n,k){if(k<0||k>n)return 0n;let z=1n;for(let j=1;j<=k;j++)z=z*BigInt(n-j+1)/BigInt(j);return z}
  function badNumerator(rem,need){let z=0n;for(let j=0;j<=Math.min(rem,need-1);j++)z+=choose(rem,j);return z}
  for(let ell=1;ell<=3;ell++){
    let Q=1<<ell, length=16*ell, dist=4*ell, weights=new Array(Q).fill(0),rows=[];
    let initial=BigInt(Q-1)*badNumerator(length,dist);
    ok(initial<(1n<<BigInt(length)),"initial expected bad");
    for(let pos=0;pos<length;pos++){
      let best=null,bestRow=0;
      for(let row=0;row<Q;row++){let sum=0n;for(let x=1;x<Q;x++)sum+=badNumerator(length-pos-1,dist-weights[x]-parity(row&x));if(best===null||sum<best){best=sum;bestRow=row}}
      rows.push(bestRow);for(let x=1;x<Q;x++)weights[x]+=parity(bestRow&x);
    }
    for(let x=1;x<Q;x++){ok(weights[x]>=dist,"inner distance");counts.innerCode++}
    let mod=[0,3,7,11][ell];
    function mul(x,y){let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&Q)x^=mod}return z}
    let k=ell*(Q/2);
    for(let u=1;u<(1<<k);u++){
      let total=0;for(let a=0;a<Q;a++){let value=0;for(let j=Q/2-1;j>=0;j--)value=mul(value,a)^((u>>(ell*j))&(Q-1));total+=weights[value]}
      ok(total>=(Q/2+1)*dist,"concatenated distance");counts.outerCode++;
    }
  }
  return counts;
}
console.log(JSON.stringify(check(), null, 2));
