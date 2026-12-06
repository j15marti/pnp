function checker(){
 let count={chain:0,linear:0,degree:0,upper:0};
 function ok(x,k){if(!x)throw Error(k);count[k]++;}
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c;};
 // Exhaustive intersection-query strategies with fixed per-round caps, all nonempty subsets of universe.
 for(let K=1;K<=4;K++){
 const U=(1<<K)-1, all=Array.from({length:U},(_,i)=>i+1);
 function possible(fam,caps,ell){
  if(!fam.length)return true;
  for(let a=1;a<=U;a++)if(pop(a)<=ell&&fam.every(w=>w&a))return true;
  if(!caps.length)return false;
  const q=caps[0];
  function choose(start,sets){
   if(sets.length===q){
    const groups=new Map();
    for(const w of fam){let r=0;sets.forEach((s,i)=>{if(w&s)r|=1<<i;});if(!groups.has(r))groups.set(r,[]);groups.get(r).push(w);}
    return [...groups.values()].every(g=>possible(g,caps.slice(1),ell));
   }
   for(let s=start;s<=U;s++)if(choose(s,[...sets,s]))return true;
   return false;
  }
  return choose(0,[]);
 }
 for(let ell=1;ell<=K;ell++)for(let q=0;q<=3;q++)for(let r=0;r<=2;r++){
   const caps=[q,r];ok(possible(all,caps,ell)===(ell*(q+1)*(r+1)>=K),"chain");
 }
 // Exhaustive matrices (one or two output rows) in F2/F3.
 for(const p of [2,3])for(let rows=0;rows<=2;rows++){
  const lim=p**(rows*K);
  for(let code=0;code<lim;code++){
   let v=code;const a=Array.from({length:rows},()=>Array.from({length:K},()=>{let t=v%p;v=Math.floor(v/p);return t;}));
   const groups=new Map(), layers=new Map();
   for(const w of all){
    const key=a.map(row=>row.reduce((s,x,i)=>s+((w>>i)&1)*x,0)%p).join(",");
    groups.set(key,(groups.get(key)??U)&w);
    const layer=pop(w)+":"+key;layers.set(layer,(layers.get(layer)??0)+1);
   }
   const works=[...groups.values()].every(Boolean);
   if(works){ok([...layers.values()].every(x=>x===1),"linear");if(p===2)ok(p**rows>=2**(K-1),"linear");}
   else if([...layers.values()].some(x=>x>1))ok(!works,"linear");
  }
 }
 }
 // Exact degrees of coordinate of lexicographic first element on nonempty membership vectors.
 for(let n=1;n<=3;n++){
 const K=1<<n;
 for(let i=0;i<n;i++)for(const p of [2,3,5]){
 let min=Infinity;
 for(let empty=0;empty<p;empty++){
  const a=Array.from({length:1<<K},(_,w)=>w?((Math.log2(w&-w)|0)>>i)&1:empty);
  for(let j=0;j<K;j++)for(let w=0;w<a.length;w++)if(w&(1<<j))a[w]=(a[w]-a[w^(1<<j)]+p)%p;
  let d=0;for(let w=0;w<a.length;w++)if(a[w])d=Math.max(d,pop(w));
  min=Math.min(min,d);
 }
 ok(min===K-(1<<i),"degree");
 }
 }
 // Construct exact grouping with advice and list capacity.
 for(let K=1;K<=9;K++)for(let L=0;L<=2;L++)for(let q=0;q<=3;q++)for(let r=0;r<=3;r++)for(let ell=1;ell<=3;ell++){
 if((2**L)*(q+1)*(r+1)*ell<K)continue;
 for(let w=1;w<(1<<K);w++){
  let xs=Array.from({length:K},(_,i)=>i), cap=(q+1)*(r+1)*ell;
  const intersects=g=>g.some(i=>(w>>i)&1);
  let groups=[];for(let i=0;i<xs.length;i+=cap)groups.push(xs.slice(i,i+cap));
  xs=groups.find(intersects);
  for(const size of [(r+1)*ell,ell]){
   groups=[];for(let i=0;i<xs.length;i+=size)groups.push(xs.slice(i,i+size));
   xs=groups.slice(0,-1).find(intersects)??groups.at(-1);
  }
  ok(xs.length<=ell&&intersects(xs),"upper");
 }
 }
 return count;
}
console.log(checker());
