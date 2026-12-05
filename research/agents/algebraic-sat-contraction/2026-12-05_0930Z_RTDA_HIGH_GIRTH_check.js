"use strict";
function checkGraph(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const range=n=>Array.from({length:n},(_,i)=>i);
 let seed=20261205;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let checked=0,forest=0,cyclic=0,normalPairs=0;
 for(let tr=0;tr<160;tr++){
   let n=3+rnd(4),es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(7)<4)es.push([i,j]);
   let pa=range(n);function find(i){while(pa[i]!==i)i=pa[i];return i}
   for(let [u,v] of es){let a=find(u),b=find(v);if(a!==b)pa[a]=b}
   let c=new Set(range(n).map(find)).size,rank=n-c;
   let count=0;for(let x=0;x<4**n;x++)if(es.every(([u,v])=>((x>>(2*u))&3)===((x>>(2*v))&3)))count++;
   assert(count===4**c,"intersection count");checked++;
   if(rank===es.length){forest++;assert(count*4**es.length===4**n,"forest moments")}else cyclic++;
   let planes=es.map(([u,v])=>{let a=(1<<u)^(1<<v),b=a<<n;return [a,b,a^b]});
   for(let i=0;i<planes.length;i++)for(let j=i+1;j<planes.length;j++){assert(planes[i].every(x=>!planes[j].includes(x)),"shared normal");normalPairs++}
 }
 function myc(n,es){let out=es.map(e=>e.slice());for(let [a,b] of es)out.push([a,b+n],[b,a+n]);for(let i=0;i<n;i++)out.push([i+n,2*n]);return [2*n+1,out]}
 function colorable(n,es,q){
   let adj=range(n).map(()=>[]);for(let [u,v] of es){adj[u].push(v);adj[v].push(u)}
   let col=Array(n).fill(-1),nodes=0;
   function visit(done,used){nodes++;if(done===n)return true;let best=-1,bs=-1,bd=-1,mask=0;
     for(let v=0;v<n;v++)if(col[v]<0){let s=0;for(let u of adj[v])if(col[u]>=0)s|=1<<col[u];
       let k=0;for(let t=s;t;t&=t-1)k++;if(k>bs||k===bs&&adj[v].length>bd){best=v;bs=k;bd=adj[v].length;mask=s}}
     for(let i=0;i<Math.min(q,used+1);i++)if(!(mask&(1<<i))){col[best]=i;if(visit(done+1,Math.max(used,i+1)))return true;col[best]=-1}return false;
   }
   return {yes:visit(0,0),nodes};
 }
 let n=2,es=[[0,1]];for(let i=0;i<3;i++)[n,es]=myc(n,es);
 let adj=range(n).map(()=>new Set());for(let [u,v] of es){adj[u].add(v);adj[v].add(u)}
 assert(es.every(([u,v])=>[...adj[u]].every(w=>!adj[v].has(w))),"triangle free");
 let no=colorable(n,es,4),yes=colorable(n,es,5);assert(!no.yes&&yes.yes,"Mycielski color");
 return {checked,forest,cyclic,normalPairs,mycielskiVertices:n,mycielskiEdges:es.length,searchNodes4:no.nodes,searchNodes5:yes.nodes};
}
console.log(JSON.stringify(checkGraph(),null,2));
