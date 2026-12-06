function main(){
 let checks=0;
 const check=(v)=>{checks++;if(!v)throw Error("failed "+checks)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 let seed=739391; const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function test(n,mod){
  const q=1<<n;
  function mul(a,b){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&q)a^=mod}return v}
  const lam=z=>z&1;
  const dual=Array.from({length:q},(_,y)=>Array.from({length:n},(_,j)=>lam(mul(1<<j,y))).reduce((a,b,j)=>a|(b<<j),0));
  check(new Set(dual).size===q);
  for(let a=1;a<q;a++){
   for(let x=1;x<q;x++)check(Array.from({length:q},(_,y)=>lam(mul(mul(a,x),y))).reduce((s,b)=>s+b,0)===q/2);
   for(let h=0;h<200;h++){
    let A=[],B=[];for(let x=0;x<q;x++){if(rand()>>>31)A.push(x);if(rand()>>>31)B.push(x)}
    let sum=0;for(const x of A)for(const y of B)sum+=1-2*lam(mul(mul(a,x),y));
    check(sum*sum<=q*A.length*B.length);
   }
  }
  for(let x=0;x<q;x++)for(let y=0;y<q;y++){
   let seq=Array.from({length:n},(_,j)=>(dual[y]>>j)&1);
   for(let k=0;k<n-1;k++){let v=0;for(let j=0;j<n;j++)if((mod>>j)&1)v^=seq[k+j];seq.push(v)}
   for(let i=0;i<n;i++){let v=0;for(let j=0;j<n;j++)if((x>>j)&1)v^=seq[i+j];check(v===lam(mul(1<<i,mul(x,y))));if(i===0)check(v===parity(x&dual[y]))}
  }
  // Source-read decision trees, labels and predictions adapt to replies.
  for(let t=0;t<=Math.floor(n/2);t++)for(let iter=0;iter<80;iter++){
   let nodes=Array.from({length:(1<<t)-1},()=>rand()%(2*n));
   let labels=Array.from({length:1<<t},()=>{let i=rand()%n,j=(i+1+rand()%(n-1))%n;return [i,j]});
   let preds=Array.from({length:1<<t},()=>rand()%4);
   let sets=Array.from({length:1<<t},()=>[new Set(),new Set(),0,0]);
   for(let x=0;x<q;x++)for(let y=0;y<q;y++){
    let l=0;for(let step=0;step<t;step++){let b=nodes[l];l=2*l+1+((b<n?x>>b:y>>(b-n))&1)}
    l-=((1<<t)-1);let z=sets[l];z[0].add(x);z[1].add(y);z[2]++;
    let [i,j]=labels[l],v=lam(mul(1<<i,mul(x,y)))|(lam(mul(1<<j,mul(x,y)))<<1);
    if(v===preds[l])z[3]++;
   }
   let correct=0;
   for(let z of sets){check(z[0].size*z[1].size===z[2]);let mass=z[2]/q**2;check(z[3]/q**2<=mass/4+2**(-n/2)*Math.sqrt(mass)+1e-12);correct+=z[3]}
   check(correct/q**2<=.25+2**((t-n)/2)+1e-12);
  }
 }
 for(const [n,mod] of [[2,7],[3,11],[4,19],[5,37]])test(n,mod);
 const h=-.25*Math.log2(.25)-.75*Math.log2(.75);
 for(let m=64;m<5000;m++)check(2**(2-(1-h-1/8)*m)<.25);
 // All integer window starts and probe-gap overlap.
 for(let n=1;n<=100;n++)for(let m=1;m<=n;m++)for(let k=0;k<n;k++){
  const actual=Math.max(0,Math.min(k,n-m)-Math.max(0,k-m+1)+1);
  check(actual<=m);
 }
 return checks;
}
console.log('Finite assertions passed:', main());
