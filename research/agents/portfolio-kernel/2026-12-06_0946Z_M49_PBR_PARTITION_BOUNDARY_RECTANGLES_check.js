function check(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const edges=n=>{let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const proj=(x,vs)=>x&vs;
 let splits=0,rects=0,native=0,rec=0;
 let seed=20261206;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function testRect(A,B,va,vb,n,k){
  let m=0,f=0,by={};
  for(let a of A)for(let b of B){if(((a^b)&(va&vb))===0){m++;let z=a&(va&vb);by[z]=(by[z]||0)+1}else f++}
  let U=2**(n-k);assert(m*m<=U*(f+m),"robust inequality");assert(Object.values(by).every(x=>x<=U),"fiber cap");if(!f)assert(m<=U,"exact bound");rects++;
 }
 for(let n=3;n<=6;n++){
  let E=edges(n),d=E.length;let h=0;while(h*(h-1)/2<Math.ceil(d/3))h++;
  for(let z=1;z<(1<<d)-1;z++){
   let t=pop(z);if(3*t<d||3*t>2*d)continue;
   let a=0,b=0;for(let i=0;i<d;i++){let v=(1<<E[i][0])|(1<<E[i][1]);if(z>>i&1)a|=v;else b|=v}
   let k=pop(a&b);assert(k>=h,"boundary");splits++;
   let A=[...new Set(Array.from({length:1<<n},(_,i)=>proj(i,a)))],B=[...new Set(Array.from({length:1<<n},(_,i)=>proj(i,b)))];
   if(n===3){for(let aa=0;aa<(1<<A.length);aa++)for(let bb=0;bb<(1<<B.length);bb++)testRect(A.filter((_,i)=>aa>>i&1),B.filter((_,i)=>bb>>i&1),a,b,n,k)}
   else if(n<=5 || z%113===0){for(let j=0;j<3;j++)testRect(A.filter(()=>rand()%5<2),B.filter(()=>rand()%5<2),a,b,n,k)}
  }
 }
 for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){
  let vx=x===a?2:1,vy=y===b?2:1;assert((2>vx||2>vy)===!(x===a&&y===b),"native");native++;
 }
 for(let n=2;n<=6;n++){
  let E=edges(n),w=E.map(()=>Array.from({length:4},()=>BigInt(rand()%7)-3n)),v=Array.from({length:n},()=>[BigInt(rand()%7)-3n,BigInt(rand()%7)-3n]);
  function evalZ(p){let s=0n;for(let x=0;x<(1<<n);x++){let a=1n;for(let i=0;i<n;i++)a*=p[i][x>>i&1];for(let j=0;j<E.length;j++){let [i,k]=E[j];a*=w[j][2*(x>>i&1)+(x>>k&1)]}s+=a}return s}
  for(let i=0;i<n;i++){let p=v.map(t=>t.slice()),q=v.map(t=>t.slice());p[i]=[1n,0n];q[i]=[0n,1n];assert(evalZ(v)===v[i][0]*evalZ(p)+v[i][1]*evalZ(q),"pin identity");rec++}
  for(let x=0;x<(1<<n);x++){let p=Array.from({length:n},(_,i)=>(x>>i&1)?[0n,1n]:[1n,0n]);let a=1n;for(let j=0;j<E.length;j++){let [i,k]=E[j];a*=w[j][2*(x>>i&1)+(x>>k&1)]}assert(evalZ(p)===a,"base");rec++}
 }
 return {splits,rects,native,rec}
}
console.log(JSON.stringify(check()));
