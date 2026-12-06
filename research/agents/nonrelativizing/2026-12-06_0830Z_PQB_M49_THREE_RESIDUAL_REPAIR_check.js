function check(){
 let sources=0,local=0,squares=0,distance=0,counts=0,sensitivity=0,sign=0;
 for(let m=1;m<=4;m++){
  const A=2**m,B=8*A,D=B+3*A+3,N=2*D,limit=m<=3?2**A:128;
  const build=f=>{
   let v=Array.from({length:B},(_,i)=>i);for(let i=0;i<A;i++){v.push(B+3*i);if(f[i])v.push(B+3*i+1,B+3*i+2);}v.push(B+3*A);
   let w=v.map(x=>D+x);w.push(D+B+3*A+1,D+B+3*A+2);
   let P=Array.from({length:N},(_,i)=>i),Q=P.slice(),R=P.slice(),E=P.slice();
   const cyc=(map,c,k)=>c.forEach((x,i)=>map[x]=c[(i+k)%c.length]);
   cyc(P,v,1);cyc(P,v.map(x=>x+D),1);cyc(Q,v,1);cyc(Q,w,1);
   for(let x=0;x<D;x++){R[x]=D+x;R[D+x]=P[x];}
   for(let x=B+3*A+1;x<D;x++){R[x]=x;R[D+x]=D+x;}
   cyc(E,v,(v.length+1)/2);cyc(E,w,(w.length+1)/2);return {P,Q,R,E,v,w};
  };
  for(let z=0;z<limit;z++){
   const f=Array.from({length:A},(_,i)=>m<=3?((z>>i)&1):(((Math.imul(z+1,1103515245)+Math.imul(i+1,12345))>>>((i*7)%24))&1));
   const {P,Q,R,E,v,w}=build(f),s=f.reduce((a,b)=>a+b,0);
   const fail=[];let dist=0;
   for(let x=0;x<N;x++){if(R[R[x]]!==Q[x])fail.push(x);if(E[E[x]]!==Q[x])throw Error("exact root");if((v.includes(x)||w.includes(x))&&E[x]===R[x])throw Error("active distance");if(E[x]!==R[x])dist++;squares++;}
   if(fail.join(",")!==[D+B+3*A,D+B+3*A+1,D+B+3*A+2].join(","))throw Error("defect support");
   if(dist<v.length+w.length)throw Error("distance");distance++;sources++;
   if(E[0]-B/2-A/2-1!==s)throw Error("total");counts++;
   let p=0;for(let i=0;i<A;i++){if((E[B+3*i]-B/2+A/2+s-i)/2!==p)throw Error("prefix");p+=f[i];counts++;}
   for(let i=0;i<A;i++){const g=f.slice();g[i]^=1;const q=build(g);for(const k of ["P","Q","R"]){let changes=0;for(let x=0;x<N;x++)if(({P,Q,R})[k][x]!==q[k][x]){changes++;const y=x%D;if(y<B+3*i||y>B+3*i+2)throw Error("nonlocal source dependence");}if(changes!==(k==="Q"?6:k==="P"?6:3))throw Error("sensitivity");sensitivity++;}}
   for(const a of [P,Q,R,E]){if(new Set(a).size!==N)throw Error("not permutation");local++;}
  }
 }
 function perms(a){if(!a.length)return [[]];return a.flatMap((x,i)=>perms(a.filter((_,j)=>i!==j)).map(y=>[x,...y]));}
 const ps=perms([0,1,2,3,4]).map(p=>p.map(x=>p[x]));for(const a of ps)for(const b of ps){const d=a.reduce((s,x,i)=>s+(x!==b[i]),0);if(d===1||d===2)throw Error("parity gap");sign++;}
 return {sources,local,squares,distance,counts,sensitivity,sign};
}
console.log(check());
