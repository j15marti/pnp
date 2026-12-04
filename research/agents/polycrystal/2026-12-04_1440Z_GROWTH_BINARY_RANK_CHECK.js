function checker(){
 const assert=(b)=>{if(!b)throw Error("failed")};
 let local=0,assign=0,pair=0,guard=0;
 for(let x=1;x<=8;x++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++)for(let z=1;z<=x;z++){assert(((a>b||a>z)&&(b<a||b<z))===(a>b));local++}
 const E=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)E.push([i,j]);
 const masks=Array.from({length:64},(_,i)=>i);
 const edges=m=>E.flatMap(([u,v],i)=>m>>i&1?[[u,4+i],[4+i,v]]:[[v,4+i],[4+i,u]]);
 const rank=es=>{let a=Array(10).fill(1);for(let t=0;t<10;t++){let b=a.slice();for(const [u,v] of es)b[v]=Math.max(b[v],a[u]+1);if(b.every((v,i)=>v===a[i]))return Math.max(...b);a=b}return Infinity};
 for(const m of masks){assert(rank(edges(m))>=7);assign++}
 // Every signed assignment to one or two comparison flags fixes at most two graph-edge choices.
 const A=E.flatMap(([u,v],i)=>[[u,4+i],[v,4+i],[4+i,u],[4+i,v]]);
 const val=(m,a)=>edges(m).some(([u,v])=>u===a[0]&&v===a[1]);
 const L=A.flatMap(a=>[[a,true],[a,false]]);
 for(let i=0;i<L.length;i++)for(let j=i;j<L.length;j++){
  let ms=masks.filter(m=>[L[i],L[j]].every(([a,b])=>val(m,a)===b));
  if(ms.length){let forced=A.filter(a=>ms.every(m=>val(m,a)));assert(rank(forced)<=5)}pair++;
 }
 for(let mask=0;mask<256;mask++){
  const F=Array.from({length:8},(_,i)=>i).filter(i=>mask>>i&1);
  const literal=(c,a,i)=>Boolean((c>>i&1)===(a>>i&1));
  const src=a=>F.every(c=>[0,1,2].some(i=>literal(c,a,i)));
  const H=(t,a,u,b,c)=>(!t||b||c)&&F.every((cl,j)=>(!t||literal(cl,a,0)||Boolean(u>>j&1))&&(!(u>>j&1)||literal(cl,a,1)||literal(cl,a,2))&&(!(u>>j&1)||t));
  for(let a=0;a<8;a++){let exists=false;
   for(let u=0;u<2**F.length;u++){assert(H(0,a,u,0,0)===(u===0));exists ||= H(1,a,u,1,0);guard++}
   assert(exists===src(a));guard++;
   if(exists){let u=0;while(!H(1,a,u,1,0))u++;assert(H(1,a,u,0,1)&&H(0,a,0,0,0)&&!H(1,a,u,0,0));guard++}
  }
 }
 return {local,completeOrientations:assign,signedAssumptionPairs:pair,guardChecks:guard};
}
console.log(JSON.stringify(checker()));
