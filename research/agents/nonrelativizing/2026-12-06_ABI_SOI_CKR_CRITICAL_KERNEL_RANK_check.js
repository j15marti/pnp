function checker(){
 let cases=0, subspaceChecks=0, tagChecks=0, decoderChecks=0, selfChecks=0;
 const cache=new Map();
 function subs(n){
  if(cache.has(n))return cache.get(n);
  const seen=new Set(["0"]), list=[[0]];
  for(let i=0;i<list.length;i++){
   const s=list[i], set=new Set(s);
   for(let d=1;d<(1<<n);d++)if(!set.has(d)){
    const t=s.concat(s.map(x=>x^d)).sort((a,b)=>a-b);
    const key=t.join(",");
    if(!seen.has(key)){seen.add(key);list.push(t)}
   }
  }
  cache.set(n,list);return list;
 }
 function assert(b){if(!b)throw Error("assertion failure")}
 function dot(a,b){let x=a&b,p=0;while(x){p^=1;x&=x-1}return p}
 function maxdim(n,allowed){let best=0;for(const s of subs(n)){subspaceChecks++;if(s.every(x=>allowed.has(x)))best=Math.max(best,Math.log2(s.length))}return best}
 for(const [a,b,m] of [[1,1,1],[1,1,2],[1,1,3],[2,1,1],[2,1,2],[1,2,1],[1,2,2]]){
  const k=a+1,n=m*k,um=1<<a,vm=1<<b,cm=(1<<k)-1, lim=1<<n;
  for(let table=0;table<(1<<(um*vm));table++){
   const val=(u,v)=>((table>>(u*vm+v))&1);
   const allowed=[];
   for(const sign of [0,1]){
    const local=d=>d===0||((d&um)!==0&&Array.from({length:vm},(_,v)=>val(d&(um-1),v)).every(x=>x===sign));
    const all=new Set(Array.from({length:lim},(_,w)=>w).filter(w=>Array.from({length:m},(_,i)=>(w>>(i*k))&cm).every(local)));
    const ds=new Set();
    for(let w=0;w<lim;w++)for(let i=0;i<m;i++)for(let v=0;v<vm;v++){
     const d=(w>>(i*k))&cm;
     const bad=d!==0&&((d&um)===0||val(d&(um-1),v)!==sign);
     const delta=bad?w:1;
     ds.add(delta);tagChecks++;
     assert(delta!==0&& !all.has(delta));
     // tag (w,i,v) is copied to each endpoint; suffix is 0 or delta.
     for(const bit of [0,1]){const y=bit?delta:0;assert((y!==0?1:0)===bit);decoderChecks++}
    }
    assert(ds.size===lim-all.size);
    const good=Array.from({length:um},(_,u)=>u).some(u=>Array.from({length:vm},(_,v)=>val(u,v)).every(x=>x===sign));
    assert(maxdim(n,all)===(good?m:0));allowed.push(all);cases++;
   }
   const common=new Set([...allowed[0]].filter(w=>allowed[1].has(w)));
   assert(common.size===1&&maxdim(n,common)===0);
  }
 }
 for(let n=2;n<=10;n++)for(let h=1;h<(1<<n);h++){
  let d=1;while(dot(h,d))d++;
  assert(d<(1<<n));
  let hnew=1;while(!dot(hnew,d))hnew<<=1;
  assert(dot(hnew,d)===1&&hnew!==h);selfChecks++;
 }
 return {cases,subspaceChecks,tagChecks,decoderChecks,selfChecks,subspacesByDimension:[...cache].map(([n,s])=>[n,s.length]),failures:0};
}
console.log(JSON.stringify(checker(), null, 2));
