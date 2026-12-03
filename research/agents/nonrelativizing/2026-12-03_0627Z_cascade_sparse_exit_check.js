'use strict';
// Finite exact support enumeration; no production SAT solver.
function run(){
 const m=4,w=3,M=1<<m,all=(1<<M)-1,W=m+w+2;
 const pop=x=>{let c=0;while(x){x&=x-1;c++;}return c};
 let supports=new Set(), evaluated=0, comparisons=0;
 const signal=(i,x,y)=>i<m?((x>>i)&1):i<m+w?((y>>(i-m))&1):i===m+w?0:1;
 for(let i=0;i<W;i++)for(let j=0;j<W;j++)for(let op=0;op<16;op++){
   let mask=0;
   for(let x=0;x<M;x++){
     let accept=false;
     for(let y=0;y<(1<<w);y++){
       const out=(op>>(2*signal(i,x,y)+signal(j,x,y)))&1;
       if(out){accept=true;break;}
     }
     if(accept) mask|=1<<x;
   }
   supports.add(mask);evaluated++;
 }
 const S=[...supports].map(mask=>[mask,pop(mask)]);
 let maxhist=Array(M+1).fill(0), good=Array(M+1).fill(0), bad=Array(M+1).fill(0);
 let tables=[];
 for(let f=0;f<=all;f++){
   let max=0;
   for(const [s,k] of S){
     const mono=(s&f)===s||(s&f)===0;
     if(mono)max=Math.max(max,k);
     comparisons++;
   }
   maxhist[max]++;tables.push(max);
   for(let k=1;k<=M;k++)if(max<k)good[k]++;else bad[k]++;
 }
 let bounds=[];
 for(let k=1;k<=M;k++){
   let union=0;
   for(const [s,size] of S)if(size>=k)union+=2**(M-size+1);
   if(bad[k]>union)throw Error("union bound failed");
   bounds.push({k,good:good[k],bad:bad[k],union});
 }
 let parity=0;for(let x=0;x<M;x++)if(pop(x)&1)parity|=1<<x;
 if(tables[parity]!==0)throw Error("parity control");
 let prefixQueries=0;
 for(let k=1;k<=M;k++){
   if(!good[k])continue;
   let lo=0,hi=all;
   while(lo<hi){
     let mid=(lo+hi)>>1,exists=false;
     for(let f=lo;f<=mid;f++)if(tables[f]<k){exists=true;break}
     prefixQueries++;
     if(exists)hi=mid;else lo=mid+1;
   }
   if(lo!==tables.findIndex(v=>v<k))throw Error("canonical prefix search");
 }
 return {evaluated,distinctSupports:S.length,truthTables:all+1,comparisons,prefixQueries,parityMax:tables[parity],maxhist,bounds};
}
console.log(JSON.stringify(run(),null,2));
