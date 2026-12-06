function check(){
let counts={affine:0,mixed:0,graphs:0,extraction:0}, assert=(x,k)=>{if(!x)throw Error(k);counts[k]++};
let wt=x=>{let r=0;while(x){x&=x-1;r++}return r}, parity=x=>wt(x)&1;
let span=vs=>{let s=new Set([0]);for(let v of vs)for(let u of [...s])s.add(u^v);return [...s].sort((a,b)=>a-b)};
for(let K=1;K<=5;K++){
 let full=(1<<K)-1, spaces=new Map(), init=span([full]);spaces.set(init.join(","),init);
 for(let D of spaces.values())for(let v=1;v<=full;v++)if(!D.includes(v)){let z=span([...D,v]);spaces.set(z.join(","),z)}
 for(let D of spaces.values()){
  let A=Array.from({length:full+1},(_,y)=>y).filter(y=>D.every(w=>parity(w&(y^1))===0));
  for(let l=1;l<=K;l++){
   let W=span(D.filter(v=>wt(v)<=l)), predicted=W.includes(full);
   let actual=true;
   for(let c=0;c<=full;c++)if(!parity(c)){
    let found=false;for(let J=1;J<=full;J++)if(wt(J)<=l&&A.every(y=>((y^c)&J)!==0)){found=true;break}
    if(!found){actual=false;break}
   }
   assert(actual===predicted,"affine");
   if(predicted){let q=D.filter(v=>wt(v)===1).length,r=Math.log2(D.length)-q-1;
    // If full is redundant with raw or other measured rows use nonnegative rank budget.
    assert(q+(Math.max(0,r)+1)*l>=K,"mixed");
   }
  }
 }
}
for(let n=2;n<=5;n++){
 let all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);
 for(let mask=1;mask<(1<<all.length);mask++){
  let edges=all.filter((e,i)=>(mask>>i)&1), E=edges.length, rows=Array.from({length:n},(_,v)=>edges.reduce((x,[a,b],i)=>x|((a===v||b===v)?1<<i:0),0));
  let M=Math.max(1,...rows.map(wt)),K=E+M,full=(1<<K)-1, D0=span(rows),D=span([...rows,full]);
  let opt=Math.max(...D0.map(wt)),found=0;
  for(let l=1;l<=K;l++)if(span(D.filter(w=>wt(w)<=l)).includes(full)){found=l;break}
  assert(found===M+E-opt,"graphs");
  let c=1^(1<<E); // fixed odd y0=1, even c flips first marker
  let w=D.find(w=>wt(w)<=found&&parity(w&(c^1))===1);
  assert(w!==undefined&&D0.includes(w^full)&&wt(w^full)===opt,"extraction");
 }
}
return counts
}
console.log(JSON.stringify(check()));
