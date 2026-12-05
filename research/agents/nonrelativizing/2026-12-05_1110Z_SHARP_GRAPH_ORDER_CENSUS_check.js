// SGO-1/2/3 finite checker. Node.js, no dependencies.
function ok(c){if(!c)throw Error("assertion")}
function bit(x,i){return (x>>i)&1}
function weights(g,n,pin=0){
  const h=Array.from({length:n},()=>new Set()),w=Array(n).fill(0n);
  for(let j=0;j<n;j++)if(!bit(pin,j)){
    for(let i=j+1;i<n;i++)if(!bit(pin,i)){
      if(g[j][i]&2)h[j].add(i);
      else for(const k of h[j])if(k<i&&(g[k][i]&1)){h[j].add(i);break}
    }
  }
  for(let j=n-1;j>=0;j--)if(!bit(pin,j))w[j]=1n+[...h[j]].reduce((s,i)=>s+w[i],0n);
  return {h,w,P:w.reduce((a,b)=>a+b,0n)}
}
function score(x,w){return w.reduce((s,v,i)=>s+(bit(x,i)?v:0n),0n)}
function compatible(g,n,a,z){
  for(let i=0;i<n;i++)if(!bit(a,i)&&bit(z,i)){
    let found=false;
    for(let j=0;j<i;j++)if(bit(a,j)!==bit(z,j)&&((bit(a,j)?2:1)&g[j][i]))found=true;
    if(!found)return false;
  }
  return true;
}
function run(){
let graphs=0,edges=0,pinchecks=0,steps=0,controllers=0,actualchecks=0;
for(let n=1;n<=4;n++){
 const pairs=[];for(let j=0;j<n;j++)for(let i=j+1;i<n;i++)pairs.push([j,i]);
 for(let code=0;code<4**pairs.length;code++){
  const g=Array.from({length:n},()=>Array(n).fill(0));
  pairs.forEach(([j,i],k)=>g[j][i]=(code>>(2*k))&3);
  const {h,w,P}=weights(g,n);graphs++;
  let x=(1<<n)-1, count=0n;
  while(x){let j=n-1;while(!bit(x,j))j--;let z=x^(1<<j);for(const i of h[j])z|=1<<i;
    ok(compatible(g,n,x,z));ok(score(x,w)-score(z,w)===1n);x=z;count++;steps++}
  ok(count===P);
  const ws=Array.from({length:1<<n},(_,p)=>weights(g,n,p).w);
  for(let a=0;a<1<<n;a++)for(let z=0;z<1<<n;z++)if(a!==z&&compatible(g,n,a,z)){
    edges++;ok(score(a,w)>score(z,w));
    // Construct unary/constant local functions witnessing exact compatibility.
    const fs=Array.from({length:n},(_,i)=>{
       if(bit(a,i)||!bit(z,i))return ()=>bit(a,i);
       let j=0;while(!(bit(a,j)!==bit(z,j)&&((bit(a,j)?2:1)&g[j][i])))j++;
       return t=>bit(a,j)?1-bit(t,j):bit(t,j);
    });
    let actual=0;for(let i=0;i<n;i++)actual|=fs[i](actual)<<i;
    ok(actual===a);ok(fs.every((f,i)=>bit(z,i)<=f(z)));
    for(let p=0;p<1<<n;p++)if(((a^z)&p)===0){pinchecks++;ok(score(a,ws[p])>score(z,ws[p]))}
  }
 }
}
// All 32768 arbitrary four-slot truth-table controllers, plus smaller sizes.
for(let n=1;n<=4;n++){
 const limits=Array.from({length:n},(_,i)=>2**(2**i));
 const total=limits.reduce((a,b)=>a*b,1);
 for(let c=0;c<total;c++){
  let m=c, tables=limits.map(l=>{const a=m%l;m=Math.floor(m/l);return a});
  const g=Array.from({length:n},()=>Array(n).fill(0));
  let a=0;
  for(let i=0;i<n;i++){
   a|=bit(tables[i],a)<<i;
   for(let j=0;j<i;j++)for(let x=0;x<1<<i;x++)if(!bit(x,j)){
     const lo=bit(tables[i],x),hi=bit(tables[i],x|(1<<j));
     if(hi>lo)g[j][i]|=1;if(hi<lo)g[j][i]|=2;
   }
  }
  controllers++;
  for(let z=0;z<1<<n;z++)if(tables.every((t,i)=>bit(z,i)<=bit(t,z&((1<<i)-1)))){
    ok(compatible(g,n,a,z));actualchecks++;
  }
 }
}
const fib=[0n,1n];for(let i=2;i<205;i++)fib.push(fib[i-1]+fib[i-2]);
let bandchecks=0;
for(let n=1;n<=200;n++){
 const g=Array.from({length:n},()=>Array(n).fill(0));
 for(let j=0;j<n;j++)for(let i=j+1;i<Math.min(n,j+3);i++)g[j][i]=2;
 const {P}=weights(g,n);ok(P===fib[n+4]-BigInt(n)-3n);
 // Numeric check of separator bound, using free block lengths.
 const l=Math.ceil(Math.sqrt(2*n)), period=l+2;
 let k=0, R=0n;
 for(let s=0;s<n;s+=period){let f=Math.min(l,n-s);R+=fib[f+4]-BigInt(f)-3n;k+=Math.min(2,Math.max(0,n-s-l))}
 ok(R<=BigInt(n)*(2n**BigInt(l)-1n));
 bandchecks++;
}
return {graphs,edges,pinchecks,steps,controllers,actualchecks,bandchecks}
}
console.log(JSON.stringify(run()));