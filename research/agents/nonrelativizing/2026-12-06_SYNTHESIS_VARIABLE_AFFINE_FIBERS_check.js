function check(){
 let graphCases=0,subspaceChecks=0,rangeChecks=0,basisChecks=0,powerChecks=0,rectangleChecks=0;
 const bit=(x,i)=>(x>>i)&1, pc=x=>{let n=0;while(x){x&=x-1;n++}return n}, assert=(b,m)=>{if(!b)throw Error(m)};
 function spaces(n){let m=1<<n,seen=new Map([["0",[0]]]),todo=[[0]];for(let pos=0;pos<todo.length;pos++){let a=todo[pos];for(let v=1;v<m;v++)if(!a.includes(v)){let b=a.concat(a.map(x=>x^v)).sort((a,b)=>a-b),k=b.join(",");if(!seen.has(k)){seen.set(k,b);todo.push(b)}}}return todo}
 function edgeList(n){let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);return E}
 for(let n=1;n<=4;n++){let S=spaces(n),edges=edgeList(n);for(let g=0;g<(1<<edges.length);g++){
  let E=edges.filter((_,i)=>bit(g,i)),alpha=0,range=new Set(),noIso=0;
  let Q=x=>E.reduce((v,[i,j],k)=>v|((bit(x,i)&bit(x,j))<<k),0);
  for(let x=0;x<(1<<n);x++){if(E.every(([i,j])=>!(bit(x,i)&bit(x,j))))alpha=Math.max(alpha,pc(x));range.add(Q(x));let active=0;for(let [i,j] of E)if(bit(x,i)&&bit(x,j))active|=(1<<i)|(1<<j);if(active===x)noIso++}
  let best=0;for(let K of S){let iso=K.every(a=>K.every(b=>E.every(([i,j])=>!(bit(a,i)*bit(b,j)^bit(a,j)*bit(b,i)))));if(iso)best=Math.max(best,Math.log2(K.length));subspaceChecks++}
  assert(best===alpha,"isotropy");assert(range.size===noIso,"range");graphCases++;rangeChecks++;
 }}
 let rng=123456789;const rnd=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return (rng>>>8)%n};
 function basis(K){let span=[0],B=[];for(let k of K)if(!span.includes(k)){B.push(k);span=span.concat(span.map(x=>x^k))}return B}
 for(let n=1;n<=3;n++){let E=edgeList(n),S=spaces(n),m=1<<n;for(let trial=0;trial<80;trial++){
   let c=rnd(m),L=Array.from({length:n},()=>rnd(m)),Q=E.map(()=>rnd(m));
   let F=x=>{let y=c;for(let i=0;i<n;i++)if(bit(x,i))y^=L[i];for(let j=0;j<E.length;j++)if(bit(x,E[j][0])&&bit(x,E[j][1]))y^=Q[j];return y};
   let P=(x,y)=>F(x)^F(y)^F(x^y)^F(0);
   for(let K of S){let B=basis(K);let simple=B.every(k=>K.includes(F(k)^F(0))&&Array.from({length:n},(_,i)=>1<<i).every(e=>K.includes(P(e,k))))&&B.every(k=>B.every(l=>P(k,l)===0));
   let direct=K.every(k=>Array.from({length:m},(_,i)=>i).every(x=>K.includes(F(x)^F(x^k))))&&K.every(k=>K.every(l=>Array.from({length:m},(_,i)=>i).every(x=>(F(x)^F(x^k)^F(x^l)^F(x^k^l))===0)));
   assert(simple===direct,"quadratic basis certificate");basisChecks++}
 }}
 const I=[0,1,2,4];function ev(A,w){let z=A[0];for(let i=0;i<3;i++)if(bit(w,i))z^=A[i+1];return z}
 function compose(A,B){let c=ev(A,B[0]);return [c,...[1,2,3].map(i=>ev(A,B[0]^B[i])^c)]}
 function pow(A,h){let R=I;while(h){if(h&1)R=compose(A,R);A=compose(A,A);h>>=1}return R}
 for(let trial=0;trial<200;trial++){let next=Array.from({length:4},()=>rnd(4)),mat=Array.from({length:4},()=>Array.from({length:4},()=>rnd(8))),z=rnd(4),w=rnd(8);let seen=new Map(),orbit=[],v=z;while(!seen.has(v)){seen.set(v,orbit.length);orbit.push(v);v=next[v]}let mu=seen.get(v),lam=orbit.length-mu;
 let prod=(start,end)=>{let A=I;for(let j=start;j<end;j++)A=compose(mat[orbit[j]],A);return A};
 for(let T=0;T<80;T++){let zs=z,ws=w;for(let j=0;j<T;j++){ws=ev(mat[zs],ws);zs=next[zs]}let zf,wf;if(T<mu){zf=orbit[T];wf=ev(prod(0,T),w)}else{let rem=T-mu;zf=orbit[mu+rem%lam];wf=ev(compose(prod(mu,mu+rem%lam),compose(pow(prod(mu,mu+lam),Math.floor(rem/lam)),prod(0,mu))),w)}assert(zs===zf&&ws===wf,"powering");powerChecks++}
 }
 for(let d=1;d<=3;d++){let M=1<<d;for(let a=0;a<(1<<M);a++)for(let b=0;b<(1<<M);b++){let z=0;for(let x=0;x<M;x++)if(bit(a,x))for(let y=0;y<M;y++)if(bit(b,y))z+=pc(x&y)%2?-1:1;assert(z*z<=M*pc(a)*pc(b),"Walsh spectral bound");rectangleChecks++}}
 return {graphCases,subspaceChecks,rangeChecks,basisChecks,powerChecks,rectangleChecks}
}
console.log(JSON.stringify(check()));
