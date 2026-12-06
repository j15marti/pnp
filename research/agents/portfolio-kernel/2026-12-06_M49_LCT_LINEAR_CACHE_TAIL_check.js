(function checker(){
 const pc=x=>{let k=0;while(x){x&=x-1;k++}return k},par=x=>pc(x)&1;
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 let spaces=0,characters=0,raw=0,one=0,two=0,subcube=0,game=0;
 const forms=(n,A)=>{let out=[[]];for(let i=0;i<n;i++)out=out.flatMap(v=>A.map(a=>[...v,a]));return out};
 const evalF=(a,x)=>a.reduce((v,c,i)=>v+c*((x>>i)&1),0);
 const groups=(S,a)=>{let m=new Map();for(const x of S){let q=evalF(a,x);if(!m.has(q))m.set(q,[]);m.get(q).push(x)}return [...m.values()]};
 for(let n=1;n<=4;n++){
  let M=1<<n,all=Array.from({length:M},(_,i)=>i),Q=[[0]],seen=new Set(["0"]);
  for(let j=0;j<Q.length;j++)for(let v=1;v<M;v++){
   let S=Q[j];if(S.includes(v))continue;
   let T=[...S,...S.map(x=>x^v)].sort((a,b)=>a-b),key=T.join(",");
   if(!seen.has(key)){seen.add(key);Q.push(T)}
  }
  for(const C of Q){
   spaces++;
   let K=all.filter(x=>C.every(c=>!par(c&x))),fibers=[],used=new Set();
   for(const x of all)if(!used.has(x)){let S=K.map(k=>k^x);S.forEach(v=>used.add(v));fibers.push(S)}
   let ds=all.map(y=>Math.min(...C.map(c=>pc(y^c))));
   for(let D=0;D<=n;D++){let covered=all.filter(y=>ds[y]<=D);let cosets=new Set(covered.map(y=>Math.min(...C.map(c=>c^y))));assert(cosets.size*C.length===covered.length,"covered cosets");assert(cosets.size<=all.filter(z=>pc(z)<=D).length,"sphere bound");game++}
   for(const S of fibers){
    for(const y of all){
     for(const z of all)if(pc(z)<ds[y]){let sum=S.reduce((a,x)=>a+(par(y&x)?-1:1)*Number((x&z)===z),0);assert(sum===0,"orthogonality");characters++}
     let c=C.find(v=>pc(v^y)===ds[y]),u=c^y;
     for(const x of S){assert((par(c&S[0])^par(u&x))===par(y&x),"raw decoder");raw++}
    }
    if(n<=3)for(const a of forms(n,[-2,-1,0,1,2])){
     let gs=groups(S,a),cost=gs.length-1;
     for(const leaf of gs)for(const y of all)if(cost<ds[y]){assert(leaf.reduce((v,x)=>v+(par(y&x)?-1:1),0)===0,"one query");one++}
     if(n<=2)for(const leaf of gs)for(const b of forms(n,[-1,0,1])){
      let hs=groups(leaf,b),cost2=cost+hs.length-1;
      for(const end of hs)for(const y of all)if(cost2<ds[y]){assert(end.reduce((v,x)=>v+(par(y&x)?-1:1),0)===0,"two queries");two++}
     }
    }
   }
  }
  for(let mask=0;mask<M;mask++)for(let val=0;val<M;val++)if((val&mask)===val){
   let S=all.filter(x=>(x&mask)===val);
   for(const a of forms(n,[-1,0,1])){
    let k=a.filter((v,i)=>v!==0&&!(mask&(1<<i))).length;
    assert(groups(S,a).length>=k+1,"subcube affine alphabet");subcube++
   }
  }
 }
 const d=[0,1,1,1];assert(d.reduce((a,b)=>a+b,0)===3,"example distribution");
 const batch=[0b110,0b011];assert(Math.max(...[0,...batch,batch[0]^batch[1]].map(pc))===2&&pc(batch[0]|batch[1])===3,"batch gap");
 let result={spaces,characters,raw,one,two,subcube,game};
 console.log?.(result);return result;
})();
