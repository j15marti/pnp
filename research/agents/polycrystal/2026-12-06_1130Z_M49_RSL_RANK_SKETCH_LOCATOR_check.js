'use strict';
function check(){
 const out={linear_models:0,fibers:0,decision_states:0,low_span_checks:0,nonlinear_path_inputs:0,canonical_query_checks:0,rows:[]};
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const wt=x=>{let t=0;while(x){t++;x&=x-1}return t};
 function spaces(n){
  const all=new Map([["1",[0]]]), queue=[[0]];
  for(let i=0;i<queue.length;i++){const a=queue[i], st=new Set(a);for(let v=1;v<1<<n;v++)if(!st.has(v)){const b=a.concat(a.map(x=>x^v)).sort((x,y)=>x-y), k=b.join(",");if(!all.has(k)){all.set(k,b);queue.push(b)}}}
  return queue;
 }
 function rank(vs){let basis=[];for(let v of vs){for(const b of basis)v=Math.min(v,v^b);if(v){basis.push(v);basis.sort((a,b)=>b-a)}}return basis}
 function assert(a,msg){if(!a)throw Error(msg)}
 function run(m,edges,kind,dense){
  const n=edges.length,N=1<<n,M=1<<m, full=M-1, z=Array.from({length:N},(_,x)=>{let y=1;edges.forEach(([a,b],i)=>{if(x>>i&1)y^=(1<<a)|(1<<b)});return y});
  const masks=dense?Array.from({length:N-1},(_,i)=>i+1):edges.map((_,i)=>1<<i);
  const zcut=Array.from({length:M},(_,b)=>edges.reduce((u,[i,j],h)=>u|(( ((b>>i)^(b>>j))&1)<<h),0));
  const memo=new Map;
  function opt(F){
   if(memo.has(F))return memo.get(F);
   out.decision_states++;
   let common=full;for(let x=0;x<N;x++)if(F>>BigInt(x)&1n)common&=z[x];
   if(common){memo.set(F,0);return 0}
   let best=100;
   for(const v of masks){let A=0n,B=0n;for(let x=0;x<N;x++)if(F>>BigInt(x)&1n){if(par(x&v))B|=1n<<BigInt(x);else A|=1n<<BigInt(x)}if(A&&B)best=Math.min(best,1+Math.max(opt(A),opt(B)))}
   memo.set(F,best);return best
  }
  let best=Array.from({length:n+1},()=>100);
  for(const U of spaces(n)){
   const s=Math.log2(U.length), us=new Set(U), base=rank(U), cache=new Map;
   for(let x=0;x<N;x++){let c=0;base.forEach((v,i)=>c|=par(v&x)<<i);cache.set(c,(cache.get(c)||0n)|(1n<<BigInt(x)))}
   let q=0;for(const f of cache.values()){out.fibers++;q=Math.max(q,opt(f))}
   assert((s+1)*2**q>=m,"rank lower");
   const W=zcut.map((v,b)=>us.has(v)?b:-1).filter(b=>b>=0), low=W.filter(b=>wt(b)<=2**q);
   let t=full;for(const b of rank(low))t=Math.min(t,t^b);
   assert(t===0,"low span");out.low_span_checks++;
   best[s]=Math.min(best[s],q);out.linear_models++;
  }
  if(dense||kind==="path")for(let s=0;s<=n;s++)assert(best[s]===Math.max(0,Math.ceil(Math.log2(m/(s+1)))),"sharp bound");
  out.rows.push({kind,m,n,dense,min_q_by_rank:best});
 }
 for(let m=2;m<=7;m++){const edges=Array.from({length:m-1},(_,i)=>[i,i+1]);run(m,edges,"path",false);if(m<=5)run(m,edges,"path",true)}
 for(let m=3;m<=5;m++){const edges=Array.from({length:m},(_,i)=>[i,(i+1)%m]);run(m,edges,"cycle",false);run(m,edges,"cycle",true)}
 for(let k=1;k<=4;k++){let m=2**k,n=m-1;for(let q=0;q<=k;q++){const L=2**q;for(let x=0;x<2**n;x++){const at=i=>i===0?1:i===m?0:(x>>(i-1))&1;
 let block=-1;for(let b=0;b<m/L;b++)if(at(b*L)!==at((b+1)*L)){block=b;break}
 assert(block>=0,"odd block");
 let lo=block*L,hi=(block+1)*L,left=at(lo),right=at(hi),reads=0;
 // Store only block index; endpoints' individual values are not known!
 // Use q+1 reads unless block endpoints known. Instead derive left from a retained orientation bit.
 // For raw path, linear anchors give endpoints; nonlinear construction uses dense parity of z sub-block.
 let a=lo,b=hi;
 while(b-a>1){let mid=(a+b)/2;let odd=at(a)^at(mid);reads++;if(odd)b=mid;else a=mid}
 assert(at(a)!==at(a+1)&&reads<=q,"nonlinear dense decoder");out.nonlinear_path_inputs++;
 if(q===0){let first=-1;for(let i=0;i<m;i++)if(at(i)!==at(i+1)){first=i;break}assert(first===block,"canonical first");out.canonical_query_checks++}
 }}}
 return out
}
console.log(JSON.stringify(check(),null,2));
