// M49-FST robust and adaptive acquisition checks. Run: node this-file.js
const main = function main(){
 const start=Date.now();let seed=0x49bcd3;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
 const choose=(n,k)=>{let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return Math.round(a)};
 const V=(n,q,w=1)=>Array.from({length:Math.min(n,q)+1},(_,i)=>choose(n,i)*(2**w-1)**i).reduce((a,b)=>a+b,0);
 const assert=(ok,m)=>{if(!ok)throw Error(m)};
 let metrics={robust_cells:0,robust_query_pairs:0,robust_tail_checks:0,robust_expectation_checks:0,nonzero_error_cells:0,offline_trees:0,offline_inputs:0,offline_unread_flip_checks:0,offline_entropy_checks:0,offline_word_fibers:0,elapsed_ms:0};
 for(let n=3;n<=7;n++)for(let t=0;t<45;t++){
  let A=[];for(let x=0;x<1<<n;x++)if(rand()%100<35+(t%4)*15)A.push(x);
  if(!A.length)A=[0];
  let totals=Array(n+1).fill(0),wrong=Array(n+1).fill(0);
  for(let z=0;z<1<<n;z++){
   const rec=(B,remaining,depth)=>{
    let ones=B.reduce((s,x)=>s+parity(x&z),0);
    let majority=Math.max(ones,B.length-ones);
    if(!remaining.length||depth>=t%(n+1)||majority*100>=B.length*(60+t%35)){
     totals[depth]+=B.length;wrong[depth]+=B.length-majority;return;
    }
    let i=remaining[rand()%remaining.length],next=remaining.filter(j=>j!==i);
    for(let b of [0,1]){let C=B.filter(x=>((x>>i)&1)===b);if(C.length)rec(C,next,depth+1)}
   };
   rec(A,Array.from({length:n},(_,i)=>i),0);
  }
  let all=A.length*(1<<n),delta=wrong.reduce((a,b)=>a+b,0)/all;
  if(delta>0)metrics.nonzero_error_cells++;
  let elog=0;for(let q=0;q<=n;q++){
   let F=totals.slice(0,q+1).reduce((a,b)=>a+b,0)/all;
   let E=wrong.slice(0,q+1).reduce((a,b)=>a+b,0)/all;
   let signed=F-2*E,eta=V(n,q)/A.length;
   assert(Math.abs(signed)<=Math.sqrt(F*eta)+1e-10,'short correlation');
   assert(F<=2*delta+Math.sqrt(eta)+1e-10,'robust CDF');
   elog+=totals[q]/all*Math.log2(V(n,q));metrics.robust_tail_checks++;
  }
  assert(elog+1e-10>=(1-2*delta)*Math.log2(A.length)-2*Math.LOG2E,'robust mean');
  metrics.robust_cells++;metrics.robust_query_pairs+=all;metrics.robust_expectation_checks++;
 }
 // Adaptive systematic word acquisition: fixed random preprocessing tree, potentially different read sets and cardinalities.
 for(let w of [1,2])for(let m=2;m<=Math.floor(8/w);m++)for(let t=0;t<20;t++){
  let q=1<<w, N=1<<(m*w), mask=q-1;
  const tree=(remaining,depth)=>{
   if(!remaining.length||rand()%5===0||depth>=1+t%remaining.length)return {label:rand()%4};
   let i=remaining[rand()%remaining.length],next=remaining.filter(j=>j!==i);
   return {i,kids:Array.from({length:q},()=>tree(next,depth+1))};
  };
  const root=tree(Array.from({length:m},(_,i)=>i),0);
  const run=x=>{let p=root,R=0;while(p.kids){R|=1<<p.i;p=p.kids[(x>>(w*p.i))&mask]}return [R,p.label]};
  let rcount=new Map(),joint=new Map(),fibers=new Map(),ER=0;
  for(let x=0;x<N;x++){
   let [R,L]=run(x),key=R+':'+L,obs=0,count=0;
   for(let i=0;i<m;i++){
    if(R&(1<<i)){obs|=((x>>(w*i))&mask)<<(w*count);count++}
    else for(let d=1;d<q;d++){let [Rp,Lp]=run(x^(d<<(w*i)));assert(R===Rp&&L===Lp,'unseen flip');metrics.offline_unread_flip_checks++}
   }
   ER+=count/N;rcount.set(R,(rcount.get(R)||0)+1);joint.set(key,(joint.get(key)||0)+1);
   if(!fibers.has(key))fibers.set(key,new Set());fibers.get(key).add(obs);
   metrics.offline_inputs++;
  }
  const H=map=>[...map.values()].reduce((s,c)=>s-c/N*Math.log2(c/N),0);
  let lhs=0;
  for(let [key,c] of joint){
   let R=Number(key.split(':')[0]),r=R.toString(2).replace(/0/g,'').length,F=fibers.get(key).size;
   assert(c===F*2**(w*(m-r)),'uniform unseen fiber');
   lhs+=c/N*Math.log2(F);metrics.offline_word_fibers++;
  }
  assert(Math.abs(lhs-(w*ER-H(joint)))<1e-9,'adaptive entropy identity');
  assert(H(joint)>=H(rcount)-1e-9,'joint entropy');
  metrics.offline_entropy_checks++;metrics.offline_trees++;
 }
 metrics.elapsed_ms=Date.now()-start;return metrics;
};
console.log(JSON.stringify(main(), null, 2));
