'use strict';
function checkBlocks(){
 const ok=(v,msg)=>{if(!v)throw Error(msg);};
 const tuples=[[1],[2],[3],[4],[1,2],[2,2],[3,2],[1,3,2],[2,2,2],[3,3,2],[4,3,2]];
 let histories=0,omit=0,columns=0,profiles=0;
 for(const ds of tuples){
  const b=ds.length,rad=ds.map(d=>d+1),M=rad.reduce((a,b)=>a*b,1),q=ds.reduce((a,b)=>a+b,0);
  const decode=(v)=>rad.map(r=>{let a=v%r;v=Math.floor(v/r);return a});
  const flow=(u,e)=>{let r=1;for(let i=0;i<b;i++){let s=e[i];if(u[i]<ds[i])r=(s>>u[i])&1;else{for(let j=0;j<ds[i];j++)r^=(s>>j)&1;}}return r;};
  const choices=(i,r)=>Array.from({length:rad[i]},(_,j)=>j===ds[i]?r:0);
  for(let t=0;t<M;t++)for(let u=0;u<M;u++){
   let target=decode(t),path=decode(u),r=1,e=[];
   for(let i=0;i<b;i++){let s=r&&target[i]<ds[i]?1<<target[i]:0;e.push(s);r=path[i]<ds[i]?((s>>path[i])&1):r^Number(s!==0);}
   ok(r===Number(t===u)&&flow(path,e)===r,"omitted branch routing");omit++;
  }
  for(let u=0;u<M;u++){let path=decode(u),zero=ds.map(()=>0),c=flow(path,zero),coef=[];for(let i=0;i<b;i++)for(let j=0;j<ds[i];j++){let e=zero.slice();e[i]=1<<j;coef.push(flow(path,e)^c);}
   ok(coef.some(Boolean),"proper hyperplane");histories++;
  }
  // Global coefficient-column rank by binary elimination on truth table bitsets.
  let bas=new Map();
  for(let i=0;i<b;i++)for(let j=0;j<ds[i];j++){let v=0n;for(let u=0;u<M;u++){let e=ds.map(()=>0);e[i]=1<<j;let path=decode(u);v|=BigInt(flow(path,e)^flow(path,ds.map(()=>0)))<<BigInt(u);}
   while(v){let pivot=v.toString(2).length-1;if(bas.has(pivot))v^=bas.get(pivot);else{bas.set(pivot,v);break;}}columns++;
  }
  ok(bas.size===q,"global profile rank");profiles++;
 }
 return {tuples:tuples.length,histories,omissionPairs:omit,columns,profiles,discrepancies:0};
}
console.log(JSON.stringify(checkBlocks(),null,2));
