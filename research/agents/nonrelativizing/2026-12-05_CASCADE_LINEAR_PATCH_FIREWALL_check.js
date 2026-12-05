function check(){
 let tests=0, maxSupport=0;
 const assert=(x)=>{tests++;if(!x)throw Error("failed at "+tests)};
 const wt=(v)=>{let w=0;for(;v;v&=v-1)w++;return w};
 function patch(rows,h,M){
   let rhs=0;
   for(let i=0;i<rows.length;i++)rhs|=(wt(rows[i]&h)&1)<<i;
   let basis=[], masks=[], rank=0;
   for(let j=0;j<M;j++){
     let c=0,m=1<<j;
     for(let i=0;i<rows.length;i++)c|=((rows[i]>>j)&1)<<i;
     for(let k=rows.length-1;k>=0;k--)if((c>>k)&1){
       if(basis[k]){c^=basis[k];m^=masks[k]}
       else {basis[k]=c;masks[k]=m;rank++;break}
     }
   }
   let v=rhs,out=0;
   for(let k=rows.length-1;k>=0;k--)if((v>>k)&1){if(!basis[k])throw Error("inconsistent");v^=basis[k];out^=masks[k]}
   assert(v===0);assert(wt(out)<=rank);
   for(const a of rows)assert((wt(a&out)&1)===(wt(a&h)&1));
   maxSupport=Math.max(maxSupport,wt(out));return out;
 }
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++)for(let h=0;h<16;h++)patch([a,b,c],h,4);
 let rng=123456789;const next=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
 function policy(v,seed,M){
   let rows=[],answers=[],x=seed>>>0;
   for(let i=0;i<3;i++){
     x=(Math.imul(x,1664525)+1013904223)>>>0;
     let row=(x>>>8)&((1<<M)-1);let a=wt(v&row)&1;
     rows.push(row);answers.push(a);x^=a*0x9e3779b9;
   }
   let addr=(x>>>12)%M;
   return {rows,answers,addr};
 }
 for(let j=0;j<2000;j++){
   let h=next()&255, seed=next(), seeds=[seed,seed^123,seed^456];
   let paths=seeds.map(s=>policy(h,s,8));
   let rows=paths.flatMap(p=>[...p.rows,1<<p.addr]);
   let out=patch(rows,h,8);
   for(let i=0;i<seeds.length;i++){
     let p=policy(out,seeds[i],8);
     assert(JSON.stringify(p)===JSON.stringify(paths[i]));
     assert(((out>>p.addr)&1)===((h>>p.addr)&1));
   }
 }
 // Identity chain: endpoint and transition violations form disjoint singletons.
 for(let T=1;T<=100;T++){
   for(let k=0;k<T+2;k++){
     let row=Array.from({length:T+1},(_,i)=>k===0?1:k===T+1?0:+(i>=k));
     let violations=[row[0]!==0,...Array.from({length:T},(_,i)=>row[i]!==row[i+1]),row[T]!==1];
     assert(violations.filter(Boolean).length===1);assert(violations[k]);
     if(k>0&&k<T+1){let lo=0,hi=T;while(hi-lo>1){let mid=(lo+hi)>>1;if(row[mid]===0)lo=mid;else hi=mid}assert(hi===k)}
   }
 }
 return {tests,maxSupport};
}
console.log(check());
