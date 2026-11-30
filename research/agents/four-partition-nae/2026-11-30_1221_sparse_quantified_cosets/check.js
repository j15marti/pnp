"use strict";
function run(){
 let seed=20261130>>>0; const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}; const ri=n=>rand()%n;
 const out={randomGames:0,truthTrue:0,truthFalse:0,dualChecks:0,explicitLeafChecks:0,cosetEqualityTests:0,treeNodes:0,periodTests:0,pathControls:[],maxLabels:0,maxBlocks:0};
 function red(x,B){for(let i=B.length-1;i>=0;i--)if((x>>>i)&1)x^=B[i]||0;return x}
 function ins(x,B){x=red(x,B);if(x){let i=31-Math.clz32(x);B[i]=x;return 1}return 0}
 function solve(D,H,blocks,labels,c){
   let k=blocks.length, bases=Array(k+1), ds=Array(k), B=Array(D).fill(0);
   for(const h of H)ins(h,B);bases[k]=B.slice();
   for(let i=k-1;i>=0;i--){let d=0;for(const v of blocks[i].vs)d+=ins(v,B);ds[i]=d;bases[i]=B.slice()}
   function eq(a,b,i){out.cosetEqualityTests++;return red(a^b,bases[i])===0}
   let root=labels.findIndex(a=>eq(a,c,0)); if(root<0)return false;
   function visit(i,r){out.treeNodes++;if(i===k)return true; let u=blocks[i].q==="A", count=0;
     if(u&&2**ds[i]>labels.length)return false;
     for(let j=0;j<labels.length;j++){if(!eq(labels[j],labels[r],i))continue;
       let duplicate=false;for(let a=0;a<j;a++)if(eq(labels[a],labels[j],i+1)){duplicate=true;break}
       if(duplicate)continue; count++;let win=visit(i+1,j);if(u&&!win)return false;if(!u&&win)return true;
     }
     return u&&count===2**ds[i]
   }
   return visit(0,root)
 }
 function brute(D,H,blocks,labels,c){let B=Array(D).fill(0);for(let h of H)ins(h,B);
 let accept=new Set(labels.map(a=>red(a,B)));let flat=blocks.flatMap(b=>b.vs.map(v=>[b.q,v]));
 function go(i,z){if(i===flat.length){out.explicitLeafChecks++;return accept.has(red(z,B))}let [q,v]=flat[i];let a=go(i+1,z),b=go(i+1,z^v);return q==="A"?a&&b:a||b}return go(0,c)}
 function assert(x,msg){if(!x)throw Error(msg)}
 for(let t=0;t<1200;t++){
   let D=1+ri(6),H=Array.from({length:ri(4)},()=>ri(2**D)), k=1+ri(5),q=ri(2)?"A":"E", blocks=[];
   for(let i=0;i<k;i++){blocks.push({q,vs:Array.from({length:1+ri(3)},()=>ri(2**D))});q=q==="A"?"E":"A"}
   // high bits avoid the low-bit correlation of the simple LCG
   let labels=[];for(let j=0;j<2**D;j++)if((rand()>>>24)<(t%4===0?32:t%4===1?96:t%4===2?160:224))labels.push(j);
   if(labels.length&&t%5===0)labels.push(labels[0]);
   let c=ri(2**D),a=solve(D,H,blocks,labels,c),b=brute(D,H,blocks,labels,c);assert(a===b,"game "+t);out.randomGames++;out[a?"truthTrue":"truthFalse"]++;out.maxLabels=Math.max(out.maxLabels,labels.length);out.maxBlocks=Math.max(out.maxBlocks,k);
   let B=Array(D).fill(0);for(let h of H)ins(h,B);let accept=new Set(labels.map(z=>red(z,B))),comp=[];for(let j=0;j<2**D;j++)if(!accept.has(red(j,B)))comp.push(j);
   let dual=blocks.map(b=>({q:b.q==="A"?"E":"A",vs:b.vs}));assert(solve(D,H,dual,comp,c)===!a,"dual "+t);out.dualChecks++;
 }
 for(let b=2;b<=9;b++){
   let n=2*b, accept=[];const yes=x=>{for(let j=0;j<n-1;j++)if(((x>>>j)&3)===0)return false;return true};
   for(let x=0;x<2**n;x++)if(yes(x))accept.push(x);
   let f0=1,f1=2;for(let i=2;i<=n;i++)[f0,f1]=[f1,f0+f1];assert(accept.length===f1,"Fibonacci");
   let A=Array.from({length:b},(_,i)=>1<<(2*i)),E=Array.from({length:b},(_,i)=>1<<(2*i+1));
   let pos=[{q:"A",vs:A},{q:"E",vs:E}],neg=[{q:"A",vs:[...A,E[0]]},{q:"E",vs:E.slice(1)}];
   // Explicit games through b=6; larger path controls use direct certificates.
   if(b<=6){assert(brute(n,[],pos,accept,0)===true,"path true");assert(brute(n,[],neg,accept,0)===false,"path false")}
   if(b<=5){for(let v=1;v<2**n;v++){assert(accept.some(x=>!yes(x^v)),"nontrivial period");out.periodTests++}}
   out.pathControls.push({b,n,accepted:accept.length,rejected:2**n-accept.length,bruteChecked:b<=6,periodChecked:b<=5})
 }
 return out
}
console.log(JSON.stringify(run(),null,2));
