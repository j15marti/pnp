function check(){
 const counters={distance:0,erasure:0,advice:0,leaf:0,game:0,partial:0};
 function ok(test,key){if(!test)throw Error(key); counters[key]++}
 function tuples(B,r){let a=[[]];for(let i=0;i<r;i++)a=a.flatMap(x=>Array.from({length:B},(_,j)=>[...x,j]));return a}
 function choose(n,k){if(k>n||k<0)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)}
 function cap(q,r){let s=0;for(let i=0;i<=r;i++)s+=choose(q,i);return s}
 function poly(J,z,p){let a=0;for(let i=J.length-1;i>=0;i--)a=(a*z+J[i])%p;return a}
 for(const [B,r,p] of [[2,2,5],[3,2,5],[3,3,7],[4,2,7]]){
  const src=tuples(B,r), vals=src.map(x=>Array.from({length:p},(_,z)=>poly(x,z,p)));
  for(let i=0;i<src.length;i++)for(let j=0;j<i;j++){
   const agr=vals[i].filter((v,z)=>v===vals[j][z]).length;
   ok(agr<=r-1,"distance");
   for(let mask=1;mask<(1<<p);mask++){
    let count=0,coll=true;for(let z=0;z<p;z++)if(mask>>z&1){count++;if(vals[i][z]!==vals[j][z])coll=false}
    if(count>=r)ok(!coll,"erasure");
   }
  }
 }
 // Every two-class advice partition on a 3-by-3 bank, random independent field coordinates.
 {
  const B=3,r=2,p=5,src=tuples(B,r),M=src.length, vals=src.map(x=>Array.from({length:p},(_,z)=>poly(x,z,p)));
  for(let a=0;a<(1<<M);a++) for(let h=1;h<=3;h++){
   let successes=0, total=M*p**h, ub=0;
   for(let i=0;i<M;i++){
    const peers=src.map((_,j)=>j).filter(j=>j!==i&&((a>>i&1)===(a>>j&1)));
    ub+=Math.max(0,1-peers.length*((r-1)/p)**h)*p**h;
    for(const z of tuples(p,h)) if(peers.every(j=>z.some(v=>vals[i][v]!==vals[j][v])))successes++;
   }
   ok(successes+1e-7>=ub&&successes<=total,"advice");
  }
 }
 // Exhaustive optimal binary membership trees over every subfamily of the 3-by-3 bank.
 {
  const B=3,r=2,src=tuples(B,r),M=src.length, masks=[];
  for(let i=0;i<r;i++)for(let j=0;j<B;j++)masks.push(src.reduce((v,x,k)=>v|(x[i]===j?1<<k:0),0));
  const memo=new Map();
  function leaves(mask,q){if(!mask)return 0;if(q===0)return 1;let key=mask+":"+q;if(memo.has(key))return memo.get(key);let max=1;
   for(const m of masks){let a=mask&m,b=mask&~m;if(a&&b)max=Math.max(max,leaves(a,q-1)+leaves(b,q-1))}
   memo.set(key,max);return max}
  for(let mask=1;mask<1<<M;mask++)for(let q=0;q<=6;q++)ok(leaves(mask,q)<=cap(q,r),"leaf");
  ok(leaves((1<<M)-1,4)===M,"leaf");
 }
 // Exact complementary game, with Boolean target bit a bit of a field code coordinate.
 {
  const B=3,r=2,p=5,src=tuples(B,r);
  for(const J of src)for(let z=0;z<p;z++)for(let k=0;k<3;k++){
   const eq=x=>x.every((v,i)=>v===J[i]), bit=x=>(poly(x,z,p)>>k)&1;
   const R=(a,b)=>(eq(a)&&bit(a)===1)||!eq(b);
   const wins=src.filter(a=>src.every(b=>R(a,b)));
   ok((wins.length===1&&eq(wins[0]))===(bit(J)===1),"game");
   if(bit(J)===0)for(const a of src){const replies=src.filter(b=>!R(a,b));ok(replies.length===1&&eq(replies[0]),"game")}
  }
 }
 // Matching partial-index storage strategy; last candidate need not be queried.
 {
  const B=8,r=3,p=11,n=3;
  for(const J of tuples(B,r))for(let l=0;l<=n;l++){
   const block=2**(n-l), advice=J.map(x=>Math.floor(x/block));let q=0;
   const recovered=advice.map((a,i)=>{for(let j=a*block;j<(a+1)*block-1;j++){q++;if(j===J[i])return j}return (a+1)*block-1});
   ok(q<=r*(block-1)&&recovered.every((v,i)=>v===J[i]),"partial");
   for(let z=0;z<p;z++)ok(poly(recovered,z,p)===poly(J,z,p),"partial");
  }
 }
 return {counters,total:Object.values(counters).reduce((a,b)=>a+b,0)}
}
console.log(JSON.stringify(check(),null,2));
