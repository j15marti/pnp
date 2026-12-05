// PQB-PCS49 finite checks. node this_file.js
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const par=x=>pop(x)&1;const ok=x=>{if(!x)throw Error("failed")};
let pair_checks=0,query_sets=0,optimal_adaptive=0,hamming_code_edges=0,batch_checks=0;
for(let k=2;k<=6;k++){
 const E=[],O=[];for(let x=0;x<2**k;x++)(par(x)?O:E).push(x);
 const edges=[];for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)if(pop(O[i]^O[j])===2)edges.push([i,j]);
 const Ws=[];
 for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){
  const W=O.map(a=>!((a^E[i])&(a^E[j])));
  ok(W.filter(Boolean).length===2**(pop(E[i]^E[j])-1));
  ok(edges.some(([a,b])=>W[a]&&W[b]));pair_checks++;
  if(k<=5)Ws.push(W.reduce((s,x,i)=>s|(x?1<<i:0),0));
 }
 if(k<=5){
  let opt=O.length;
  for(let mask=0;mask<2**O.length;mask++){
   const cover=edges.every(([i,j])=>mask&((1<<i)|(1<<j)));
   const distinguish=Ws.every(w=>w&mask);
   ok(cover===distinguish);if(cover)opt=Math.min(opt,pop(mask));query_sets++;
  }
  if(k===2||k===4)ok(opt===O.length-O.length/k);
  const memo=new Map();
  function depth(Y){
   if(pop(Y)<=1)return 0;if(memo.has(Y))return memo.get(Y);
   let best=k;
   for(const a of O){
    const gs=Array.from({length:k},(_,i)=>E.reduce((s,y,j)=>s|((Y&(1<<j))&&((a^y)&(1<<i))?1<<j:0),0));
    if(gs.includes(Y))continue;
    best=Math.min(best,1+Math.max(...gs.filter(Boolean).map(depth)));
   }
   memo.set(Y,best);return best;
  }
  ok(depth(2**E.length-1)===k-1);optimal_adaptive++;
 }
}
for(const k of [2,4,8,16]){
 const C=new Set();let odd=0;
 for(let x=0;x<2**k;x++)if(par(x)){
  odd++;let s=0;for(let i=0;i<k;i++)if(x&(1<<i))s^=i;if(s===0)C.add(x);
 }
 ok(C.size===odd/k);
 for(const x of C)for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){
  ok(!C.has(x^(1<<i)^(1<<j)));hamming_code_edges++;
 }
}
for(let m=2;m<=5;m++){
 const E=[],O=[];for(let x=0;x<2**m;x++)(par(x)?O:E).push(x);
 for(let t=1;t<m;t++){
  const all=2**O.length-1;
  for(let mask=m<=4?0:all;mask<=all;mask++){
   const Q=O.filter((x,i)=>mask&(1<<i));
   let strong=true;for(let I=0;I<2**m;I++)if(pop(I)===t-1&&new Set(Q.map(a=>a&I)).size!==2**(t-1)){strong=false;break}
   if(!strong)continue;
   for(const y of E){
    for(let I=0;I<2**m;I++)if(pop(I)<t)ok(!Q.every(a=>(a^y)&I));
    batch_checks++;
   }
  }
 }
}
const D=[1,2,4,8,11,13,14],A=[1,2,4,7,9],h=7;
ok(!D.includes(h));let sigs=[];
for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){
 ok((D[i]^D[j])!==h);
 const f=x=>par(x&D[i])+2*par(x&D[j]);
 sigs.push([f,new Set(A.map(f))]);
}
const closure=Array.from({length:16},(_,i)=>i).filter(x=>sigs.every(([f,s])=>s.has(f(x))));
ok(closure.length===5&&closure.every(x=>A.includes(x)&&par(x&h)));
console.log({pair_checks,query_sets,optimal_adaptive,hamming_code_edges,batch_checks,nonlinear_gadget:closure.length});
