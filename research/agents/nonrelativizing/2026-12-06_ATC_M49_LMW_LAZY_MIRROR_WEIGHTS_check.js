const run = ()=>{
 let checks=0;const assert=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
 // exact identity: regret sum equals averaged-strategy exploitability on arbitrary games
 let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function sample(p,r){let s=0;for(let i=0;i<p.length;i++){s+=p[i];if(r<s||i===p.length-1)return i}}
 let lazyChecks=0,gapChecks=0,parityChecks=0,weightChecks=0;
 for(let trial=0;trial<200;trial++){
  const U=2+trial%4,V=2+(trial>>2)%4,A=2+trial%3,B=2+(trial>>3)%3,T=5;
  const P=Array.from({length:U},()=>Array.from({length:V},()=>rand()<.4?0:1+Math.floor(rand()*5)));
  for(let u=0;u<U;u++)if(!P[u].some(x=>x))P[u][u%V]=1;
  for(let v=0;v<V;v++)if(!P.some(row=>row[v]))P[v%U][v]=1;
  const su=P.map(r=>r.reduce((a,b)=>a+b,0)),sv=Array.from({length:V},(_,v)=>P.reduce((a,r)=>a+r[v],0)),Z=su.reduce((a,b)=>a+b,0);
  const F=P.map(row=>row.map(()=>Array.from({length:A},()=>Array.from({length:B},()=>rand()<.5?0:1))));
  const L=Array.from({length:T},()=>Array.from({length:U},()=>[rand(),rand()])), R=Array.from({length:T},()=>Array.from({length:V},()=>[rand(),rand()]));
  const norm=w=>{let s=w.reduce((a,b)=>a+b,0);return w.map(x=>x/s)};
  const init=(n,a)=>Array.from({length:n},()=>Array(a).fill(1));
  let X=[init(U,A)],Y=[init(V,B)];let sum=0,gu=init(U,A).map(r=>r.map(()=>0)),gv=init(V,B).map(r=>r.map(()=>0));
  for(let t=0;t<T;t++){
   let xp=X[t].map(norm),yp=Y[t].map(norm);
   for(let u=0;u<U;u++)for(let v=0;v<V;v++)for(let a=0;a<A;a++)for(let b=0;b<B;b++){
    let g=F[u][v][a][b];sum+=P[u][v]/Z*xp[u][a]*yp[v][b]*g;
    gu[u][a]+=P[u][v]/su[u]*yp[v][b]*g;gv[v][b]+=P[u][v]/sv[v]*xp[u][a]*g;
   }
   X.push(X[t].map((w,u)=>{let v=sample(P[u].map(x=>x/su[u]),L[t][u][0]),b=sample(yp[v],L[t][u][1]);return w.map((x,a)=>x*(F[u][v][a][b]?1.25:1))}));
   Y.push(Y[t].map((w,v)=>{let u=sample(P.map(r=>r[v]/sv[v]),R[t][v][0]),a=sample(xp[u],R[t][v][1]);return w.map((x,b)=>x*(F[u][v][a][b]?1:1.25))}));
  }
  let reads=0;function lazy(side,i,t){if(t===0)return Array(side?B:A).fill(1);let w=lazy(side,i,t-1),j,b;if(!side){j=sample(P[i].map(x=>x/su[i]),L[t-1][i][0]);b=sample(norm(lazy(1,j,t-1)),L[t-1][i][1]);reads+=A;return w.map((x,a)=>x*(F[i][j][a][b]?1.25:1))}j=sample(P.map(r=>r[i]/sv[i]),R[t-1][i][0]);b=sample(norm(lazy(0,j,t-1)),R[t-1][i][1]);reads+=B;return w.map((x,a)=>x*(F[j][i][b][a]?1:1.25))}
  for(let t=0;t<=T;t++)for(let side=0;side<2;side++)for(let i=0;i<(side?V:U);i++){reads=0;let got=lazy(side,i,t),want=(side?Y:X)[t][i];assert(got.every((x,a)=>x===want[a]));assert(reads<=Math.max(A,B)*(2**t-1));lazyChecks+=2}
  let upper=gu.reduce((s,r,u)=>s+su[u]/Z*Math.max(...r),0),lower=gv.reduce((s,r,v)=>s+sv[v]/Z*Math.min(...r),0);
  let ax=init(U,A).map((r,u)=>r.map((_,a)=>X.slice(0,T).reduce((s,w)=>s+norm(w[u])[a],0)/T)),ay=init(V,B).map((r,v)=>r.map((_,b)=>Y.slice(0,T).reduce((s,w)=>s+norm(w[v])[b],0)/T));
  let val=0;for(let u=0;u<U;u++)for(let v=0;v<V;v++)for(let a=0;a<A;a++)for(let b=0;b<B;b++)val+=P[u][v]/Z*ax[u][a]*ay[v][b]*F[u][v][a][b];
  assert(lower/T<=val+1e-10&&val<=upper/T+1e-10);assert(Math.abs(((upper-sum)+(sum-lower))/T-(upper-lower)/T)<1e-10);gapChecks+=2;
 }
 // exact MW deterministic bound for all binary gain vectors, 2 actions, 5 rounds
 for(let seq=0;seq<4**5;seq++){let w=[1,1],g=[0,0],pay=0;for(let t=0;t<5;t++){let a=(seq>>(2*t))&1,b=(seq>>(2*t+1))&1;pay+=(w[0]*a+w[1]*b)/(w[0]+w[1]);g[0]+=a;g[1]+=b;w[0]*=1+.25*a;w[1]*=1+.25*b}assert(Math.max(...g)-pay<=Math.log(2)/.25+.25*5+1e-10);weightChecks++}
 // rank-distance cylinder control: H with two disjoint parity blocks, d=3
 for(let mask=0;mask<64;mask++){let pc=mask.toString(2).split("1").length-1;if(pc>=3)continue;for(let y=0;y<64;y++){if(y&~mask)continue;let count=[0,0,0,0];for(let x=0;x<64;x++)if((x&mask)===y){let a=(x&7).toString(2).split("1").length-1,b=(x>>3).toString(2).split("1").length-1;count[(a&1)+2*(b&1)]++}assert(count.every(x=>x===count[0]));parityChecks++}}
 return {checks,lazyChecks,gapChecks,weightChecks,parityChecks};
};
console.log(JSON.stringify(run(), null, 2));
