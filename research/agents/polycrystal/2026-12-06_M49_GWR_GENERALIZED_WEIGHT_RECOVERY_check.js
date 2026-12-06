function check(){
const n=3,N=1<<n,pc=x=>{let c=0;while(x){x&=x-1;c++}return c},par=x=>pc(x)&1;
const span=rows=>{let s=[0];for(const a of rows)s=s.concat(s.map(x=>x^a));return [...new Set(s)]};
const rank=rows=>Math.log2(span(rows).length);
const project=(rows,S)=>rows.map(x=>x&~S);
let count={weight:0,nonlinear:0,scalar:0,game:0,mgf:0};
function minDepth(fiber,output,remaining,memo){
 if(fiber.length<=1||fiber.every(x=>output[x]===output[fiber[0]]))return 0;
 const key=fiber.join(",")+";"+remaining;
 if(memo.has(key))return memo.get(key);
 let best=Infinity;
 for(let i=0;i<n;i++)if(remaining&(1<<i)){
   let lo=fiber.filter(x=>!(x&(1<<i))),hi=fiber.filter(x=>x&(1<<i));
   if(lo.length&&hi.length)best=Math.min(best,1+Math.max(minDepth(lo,output,remaining^(1<<i),memo),minDepth(hi,output,remaining^(1<<i),memo)));
 }
 memo.set(key,best);return best;
}
let assert=(v,msg)=>{if(!v)throw Error(msg)};
const codes=[];
for(let a=1;a<N;a++)for(let b=a+1;b<N;b++){let rows=[a,b];if(rank(rows)===2)codes.push(rows)}
for(const rows of codes){
 let k=2,weights=[0,Infinity,Infinity];
 for(let S=0;S<N;S++){
  let r=k-rank(project(rows,S));
  let r2=Math.log2(span(rows).filter(v=>(v&~S)===0).length);
  assert(r===r2,"rank loss");count.weight++;
  for(let i=1;i<=r;i++)weights[i]=Math.min(weights[i],pc(S));
 }
 const out=Array.from({length:N},(_,x)=>par(rows[0]&x)+2*par(rows[1]&x));
 let optimum=Infinity;
 for(let cache=0;cache<1<<N;cache++){
  let fs=[[],[]];for(let x=0;x<N;x++)fs[(cache>>x)&1].push(x);
  let q=Math.max(...fs.map(f=>minDepth(f,out,N-1,new Map())));
  assert(q>=weights[1],"nonlinear cache below weight");count.nonlinear++;
  optimum=Math.min(optimum,q);
 }
 assert(optimum===weights[1],"frontier not attained");count.weight++;
 for(let v=0;v<N;v++){
  const cache=Array.from({length:N},(_,x)=>par(v&x));
  const fs=[[],[]];for(let x=0;x<N;x++)fs[cache[x]].push(x);
  const code=span(rows);
  let worst=0;
  for(let c of code){
   const y=Array.from({length:N},(_,x)=>par(c&x));
   let q=Math.max(...fs.map(f=>minDepth(f,y,N-1,new Map())));
   let dist=Math.min(pc(c),pc(c^v));
   assert(q===dist,"scalar linear cache");count.scalar++;worst=Math.max(worst,dist);
  }
  for(let q=0;q<=n;q++){
    let yes=code.some(c=>[0,v].every(u=>pc(c^u)>q));
    assert(yes===(worst>q),"quantifier game");count.game++;
  }
 }
}
for(let nn=1;nn<=7;nn++){
 let all=(1<<nn)-1,even=Array.from({length:1<<nn},(_,x)=>x).filter(x=>!(pc(x)&1));
 let rows=Array.from({length:nn-1},(_,i)=>(1<<i)^(1<<(nn-1)));
 for(let r=0;r<=nn-1;r++){
  let d=Infinity;for(let S=0;S<=all;S++)if(nn-1-rank(project(rows,S))>=r)d=Math.min(d,pc(S));
  assert(d===(r===0?0:r+1),"even code weights");count.weight++;
 }
 if(nn%2===1&&nn>=3){
  let q=Math.max(...even.map(c=>Math.min(pc(c),pc(c^all))));
  assert(q===(nn-1)/2,"odd complement escape");count.scalar++;
 }
}
// Moment bound: all one-bit cache maps, one fixed read chosen per state,
// all four possible predictions per reply, k=2 and no catalyst.
const rows=[3,5],out=Array.from({length:N},(_,x)=>par(rows[0]&x)+2*par(rows[1]&x));
for(let cache=0;cache<1<<N;cache++)for(let a=0;a<n;a++)for(let b=0;b<n;b++){
 let weighted=0;
 for(let z=0;z<2;z++){
  let j=z?b:a, r=2-rank(project(rows,1<<j));
  // Choose the most successful prediction independently for each reply.
  let hits=0;for(let reply=0;reply<2;reply++){
    let hist=[0,0,0,0];for(let x=0;x<N;x++)if(((cache>>x)&1)===z&&((x>>j)&1)===reply)hist[out[x]]++;
    hits+=Math.max(...hist);
  }
  weighted+=hits*2**(2-r-1)/N;
 }
 assert(weighted<=1,"moment");count.mgf++;
}
return count;
}
console.log(JSON.stringify(check()));
