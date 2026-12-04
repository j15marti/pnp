function check(){
let state=176033; const rng=(n)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
let instances=0,choices=0,lines=0;
for(let t=0;t<100;t++){
 const k=2+rng(3),g=[];
 for(let i=0;i<k;i++){let op=i===0?rng(2):rng(4);g.push([op,i?rng(i):0,i?rng(i):0])}
 const v=[];for(const [op,a,b] of g)v.push(op===0?false:op===1?true:op===2?v[a]&&v[b]:v[a]||v[b]);
 const n=2*k+2,out=2*k,C=[];
 for(let i=0;i<k;i++){const [op,a,b]=g[i];for(let h=0;h<2;h++){const p=2*i+h;if(op===0)C.push([p,out,out+1]);if(op===2)for(const u of new Set([a,b]))C.push([p,2*u,2*u+1]);if(op===3)C.push([p,2*a,2*b+(a===b?1:0)])}}
 for(let h=0;h<2;h++)C.push([out+h,2*k-2,2*k-1]);
 let min=Infinity;
 for(let mask=0;mask<2**C.length;mask++){
  choices++;const edges=C.map(([a,b,c],j)=>[(mask>>j)&1?c:b,a]),r=Array(n).fill(1);
  let ok=false;for(let j=0;j<n;j++){let changed=false;for(const [a,b] of edges)if(r[b]<=r[a]){r[b]=r[a]+1;changed=true}if(!changed){ok=true;break}}
  if(ok)min=Math.min(min,Math.max(...r))
 }
 if(Number.isFinite(min)!==v.at(-1))throw Error("adapter mismatch");
 let r=Array(n).fill(1);for(let j=0;j<n;j++){let s=r.slice();for(const [a,b,c] of C)s[a]=Math.max(s[a],1+Math.min(r[b],r[c]));r=s}
 if(Number.isFinite(min)&&min!==Math.max(...r))throw Error("minimum mismatch");instances++;
}
for(const B of [4,16,64,128,256,1024,4096]){
 const x=2*B, L=6*x+4, P=[];const atom=(g,h,j)=>(2*g+h)*(x+1)+j;
 const add=(cl,parents)=>{
   cl=[...new Set(cl)].sort((a,b)=>a-b);
   if(parents){const [a,b]=parents.map(i=>P[i]);if(!a||!b||!a.some(l=>b.includes(-l)&&JSON.stringify([...new Set([...a.filter(z=>z!==l),...b.filter(z=>z!==-l)])].sort((x,y)=>x-y))===JSON.stringify(cl)))throw Error("bad resolution")}
   else if(cl.length===1){let a=cl[0];if(a>0?(a-1)%(x+1)!==0:(-a-1)%(x+1)!==x)throw Error("bad endpoint")}
   else {let a=cl.find(v=>v>0),j=(a-1)%(x+1)+1,g=(Math.floor((a-1)/(x+1)/2)+1)%B; if(j<2||!cl.includes(-atom(g,0,j-1))||!cl.includes(-atom(g,1,j-1)))throw Error("bad source clause")}
   P.push(cl)
 };
 add([atom(0,0,1)],null);add([atom(0,1,1)],null);
 for(let j=2;j<=x+1;j++){let g=(x+1-j)%B,prev=(g+1)%B;const prior0=j===2?0:P.length-4,prior1=j===2?1:P.length-1;
 for(let h=0;h<2;h++){let a=atom(g,h,j),b=atom(prev,0,j-1),c=atom(prev,1,j-1);add([a,-b,-c],null);add([a,-c],[P.length-1,prior0]);add([a],[P.length-1,prior1])}}
 add([-atom(0,0,x+1)],null);add([],[P.length-5,P.length-1]);if(P.length!==L||P.at(-1).length!==0)throw Error("wrong end");lines+=P.length
}
return {instances,choices,lines,discrepancies:0}
}
console.log(JSON.stringify(check()));
