function verify(){
 const choose=(n,k)=>{if(k<0||k>n)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const lcm=(a,b)=>a/gcd(a,b)*b;
 const wt=x=>{let a=0;while(x){a+=x&1;x>>=1}return a};
 const run=(n,L,all,labels=null)=>{
  const size=L**n, xs=Array.from({length:size},(_,i)=>Array.from({length:n},(_,j)=>Math.floor(i/L**j)%L));
  const diff=xs.map(x=>xs.map(y=>x.reduce((r,v,i)=>r|(v!==y[i]?1<<i:0),0)));
  const C=Array.from({length:n+1},(_,q)=>choose(n,q));
  const den=C.reduce(lcm,1);
  const mass=C.map((c,q)=>Array.from({length:n-q+1},(_,i)=>choose(n,q+i)*(L-1)**i).reduce((a,b)=>a+b,0)*den/c);
  const hist=Array(n+1).fill(0);let tests=0,weighted=0,example=null,maxWeight=0;
  let seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
  let lim=all?2**size:3000;
  for(let f=1;f<lim;f++){
   const F=Array.from({length:size},(_,i)=>i).filter(i=>all?Math.floor(f/2**i)%2:rnd()<.35);
   if(!F.length)continue;
   const lab=labels||Array.from({length:size},(_,i)=>i), mins=new Map();
   let maxq=0;
   for(const x of F){
    let q=n;
    for(let a=0;a<1<<n;a++){
     if(wt(a)>=q)continue;
     if(F.every(y=>lab[x]===lab[y]||(diff[x][y]&a)!==0))q=wt(a);
    }
    maxq=Math.max(maxq,q);
    mins.set(lab[x],Math.min(mins.get(lab[x])??n,q));
   }
   const sum=[...mins.values()].reduce((a,q)=>a+mass[q],0);
   if(sum>size*den)throw Error(JSON.stringify({n,L,F,sum,cap:size*den}));
   tests++; if(sum>maxWeight)maxWeight=sum;
   if(!labels) for(let q=maxq;q<=n;q++)hist[q]=Math.max(hist[q],F.length);
   if(n===4&&L===2&&!labels&&maxq===2&&F.length===8&&!example)example=F;
   weighted+=mins.size;
  }
  return {n,L,tests,pointChecks:weighted,maxWeight,cap:size*den,hist,example};
 };
 let results=[];
 for(let n=1;n<=4;n++)results.push(run(n,2,true));
 results.push(run(2,3,true));results.push(run(3,3,false));
 for(let a=1;a<8;a++)results.push(run(3,2,true,Array.from({length:8},(_,x)=>wt(a&x)%2)));
 return results;
}
console.log(JSON.stringify(verify(),null,2));
