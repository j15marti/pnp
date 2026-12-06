/* Finite controls, not proof or benchmarks. */
console.log(JSON.stringify((function checker(){
 const counts={matching:0,local_fault:0,prune:0,repair:0,threshold:0,rank:0};
 function ok(v){if(!v)throw Error("assertion failed")}
 function graph(m){
  const N=1<<m,V=[],E=[],incoming=new Map(),outgoing=new Map(),key=(t,x,y)=>`${t},${x},${y}`;
  for(let t=0;t<=2*m;t++)for(let x=0;x<N;x++)for(let y=0;y<N;y++){
   if(t<=m ? (y&((1<<(m-t))-1))!==0 : x>=(1<<(2*m-t)))continue;
   const v=key(t,x,y);V.push({v,t,x,y});incoming.set(v,[]);outgoing.set(v,[]);
  }
  function add(u,v){let i=E.length;E.push([u,v]);outgoing.get(u).push(i);incoming.get(v).push(i)}
  for(let {v,t,x,y} of V){
   if(t<m){add(v,key(t+1,x,y));add(v,key(t+1,x,y|(1<<(m-t-1))))}
   else if(t<2*m)add(v,key(t+1,x&~(1<<(2*m-t-1)),y));
  }
  const lookup=new Map(E.map(([u,v],i)=>[u+">"+v,i]));
  function path(x,y){let a=x,b=0,P=[];for(let t=0;t<2*m;t++){let u=key(t,a,b);if(t<m)b|=y&(1<<(m-t-1));else a&=~(1<<(2*m-t-1));P.push(lookup.get(u+">"+key(t+1,a,b)));}return P}
  function flows(pairs){return new Set(pairs.flatMap(([x,y])=>path(x,y)))}
  function faults(H,F,G){let k=0;for(let {v,t,x,y} of V){let a=incoming.get(v).filter(i=>H.has(i)).length,b=outgoing.get(v).filter(i=>H.has(i)).length;let bad=a>1||b>1||(t===0?b!==F[x]:t===2*m?a!==G[y]:a!==b);k+=+bad}return k}
  function prune(H){return new Set([...H].filter(i=>{let [u,v]=E[i];return outgoing.get(u).find(j=>H.has(j))===i&&incoming.get(v).find(j=>H.has(j))===i}))}
  function complete(H,F,G){let pairs=[];for(let x=0;x<N;x++)if(F[x])for(let y=0;y<N;y++)if(G[y]&&path(x,y).every(i=>H.has(i)))pairs.push([x,y]);return pairs}
  function verify(H,F,G){let K=faults(H,F,G),P=prune(H),kp=faults(P,F,G);ok(kp<=9*K);counts.prune++;let M=complete(P,F,G),xs=new Set(M.map(a=>a[0])),ys=new Set(M.map(a=>a[1]));ok(xs.size===M.length&&ys.size===M.length);let A=F.map((f,i)=>f&&!xs.has(i)?i:-1).filter(i=>i>=0),B=G.map((f,i)=>f&&!ys.has(i)?i:-1).filter(i=>i>=0);ok(A.length<=kp&&B.length<=kp);counts.local_fault++;ok(A.length-B.length===F.reduce((a,b)=>a+b,0)-G.reduce((a,b)=>a+b,0));if(A.length===B.length){let fixed=flows([...M,...A.map((x,i)=>[x,B[i]])]);ok(faults(fixed,F,G)===0);counts.repair++}return {K,kp}}
  return {m,N,V,E,path,flows,faults,verify,complete};
 }
 const mask=(N,z)=>Array.from({length:N},(_,i)=>(z>>i)&1),sum=a=>a.reduce((x,y)=>x+y,0);
 for(let m=1;m<=2;m++){
  const g=graph(m),N=g.N;
  for(let f=0;f<(1<<N);f++)for(let h=0;h<(1<<N);h++){
   let F=mask(N,f),G=mask(N,h),A=F.map((v,i)=>v?i:-1).filter(i=>i>=0),B=G.map((v,i)=>v?i:-1).filter(i=>i>=0),r=Math.min(A.length,B.length);
   let H=g.flows(A.slice(0,r).map((x,i)=>[x,B[i]]));ok(g.faults(H,F,G)===Math.abs(sum(F)-sum(G)));counts.matching++;let M=g.complete(H,F,G);ok(M.length===r&&new Set(M.map(x=>x[0])).size===r&&new Set(M.map(x=>x[1])).size===r);counts.rank++;
   g.verify(H,F,G);for(let i=0;i<g.E.length;i++){let Q=new Set(H);Q.has(i)?Q.delete(i):Q.add(i);g.verify(Q,F,G)}
  }
  for(let f=0;f<(1<<N);f++)for(let k=1;k<=N;k++){let F=mask(N,f),r=sum(F),pos=r>=k,neg=N-r>=N-k+1;ok(pos!==neg);let k0=pos?k:N-k+1,T=F.map(x=>pos?x:1-x),B=T.map((x,i)=>x?i:-1).filter(i=>i>=0).slice(0,k0),G=Array.from({length:N},(_,i)=>+B.includes(i)),A=Array.from({length:N},(_,i)=>+(i<k0));ok(g.faults(g.flows(B.map((y,i)=>[i,y])),A,G)===0);counts.threshold++}
  if(m===1)for(let f=0;f<(1<<N);f++)for(let h=0;h<(1<<N);h++)for(let e=0;e<(1<<g.E.length);e++){let H=new Set(g.E.map((_,i)=>(e>>i)&1?i:-1).filter(i=>i>=0));g.verify(H,mask(N,f),mask(N,h))}
 }
 let seed=20261206;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let m=3;m<=5;m++){let g=graph(m),N=g.N;for(let i=0;i<60;i++){let F=Array.from({length:N},()=>rnd(1000)<500?1:0),G=Array.from({length:N},()=>rnd(1000)<500?1:0),A=F.map((x,i)=>x?i:-1).filter(i=>i>=0),B=G.map((x,i)=>x?i:-1).filter(i=>i>=0),r=Math.min(A.length,B.length),H=g.flows(A.slice(0,r).map((x,i)=>[x,B[i]]));for(let j=0;j<10;j++){let e=rnd(g.E.length);H.has(e)?H.delete(e):H.add(e)}g.verify(H,F,G)}}
 return counts;
})(),null,2));
