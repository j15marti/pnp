function check(){
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 let graphs=0,forcing=0,rectangles=0,edgesChecked=0,lock=0,matching=0;
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 for(let n=1;n<=5;n++){
  const possible=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)possible.push([i,j]);
  for(let g=0;g<2**possible.length;g++){
   const es=possible.filter((_,i)=>(g>>i)&1);
   const deg=Array(n).fill(0);for(const [i,j] of es){deg[i]++;deg[j]++}
   const D=Math.max(...deg), base=2**D, full=(1<<(n+1))-1;
   const cov=x=>es.every(([i,j])=>((x>>i)&1)||((x>>j)&1));
   const C=Array.from({length:1<<n},(_,i)=>i).filter(cov);
   const A=C.map(x=>x|((pop(x)%2)<<n));const aset=new Set(A);graphs++;
   for(const a of A)for(let i=0;i<=n;i++){assert(!aset.has(a^(1<<i)),"parity lock");lock++}
   for(let F=0;F<(1<<n);F++){
    const k=pop(F), hits=C.filter(x=>(x&F)===F).length;
    assert(hits*(base+1)**k<=C.length*base**k,"cover mass");forcing++;
   }
   for(let P=1;P<full;P++){
    const byPrefix=new Map();
    for(const a of A){const p=a&P,q=a&(full^P);if(!byPrefix.has(p))byPrefix.set(p,[]);byPrefix.get(p).push(q)}
    const groups=new Map();
    for(const [p,Q] of byPrefix){Q.sort((a,b)=>a-b);const key=Q.join(",");if(!groups.has(key))groups.set(key,{ps:[],qs:Q});groups.get(key).ps.push(p)}
    const cross=es.filter(([i,j])=>((P>>i)&1)!==((P>>j)&1));
    let used=0,k=0;for(const [i,j] of cross){const b=(1<<i)|(1<<j);if(!(used&b)){used|=b;k++}}
    assert(k*Math.max(1,2*D-1)>=cross.length,"greedy matching");matching++;
    for(const {ps,qs} of groups.values()){
     let ones=full;for(const p of ps)for(const q of qs){const a=p|q;assert(aset.has(a),"rectangle");ones&=a}
     for(const [i,j] of cross){assert((ones&(1<<i))||(ones&(1<<j)),"forced endpoint");edgesChecked++}
     assert(pop(ones&((1<<n)-1))>=k,"distinct matching endpoints");
     assert(ps.length*qs.length*(base+1)**k<=C.length*base**k,"rectangle mass");rectangles++;
    }
   }
  }
 }
 return {graphs,forcing,rectangles,edgesChecked,lock,matching};
}
console.log(check());
