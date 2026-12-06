// Finite checks only, not an asymptotic proof.
function check(){
 let assertions=0, cases=0; const ok=(b)=>{assertions++;if(!b)throw Error("failed at "+assertions)}; const pop=x=>{let k=0;for(;x;x&=x-1)k++;return k}; 
 for(let n=1;n<=4;n++){
  const m=1<<n, all=(1<<m)-1; const balls=Array.from({length:n+1},(_,q)=>Array.from({length:m},(_,x)=>x).filter(x=>pop(x)<=q).length);
  let cells=n<=3?Array.from({length:all+1},(_,i)=>i):Array.from({length:512},(_,i)=>((Math.imul(i+1,2654435761)>>>8)^Math.imul(i+23,1597334677))&all);
  const coord=Array.from({length:n},(_,i)=>Array.from({length:m},(_,x)=>x).reduce((v,x)=>v|(((x>>i)&1)<<x),0));
  const par=Array.from({length:m},(_,a)=>Array.from({length:m},(_,x)=>x).reduce((v,x)=>v|((pop(a&x)%2)<<x),0));
  const memo=new Map();
  function opt(cell,a,q){const key=(cell*m+a)*(n+1)+q;if(memo.has(key))return memo.get(key);let v=Math.abs(pop(cell)-2*pop(cell&par[a]));if(q)for(const h of coord){const l=cell&h,r=cell&~h;if(l&&r)v=Math.max(v,opt(l,a,q-1)+opt(r,a,q-1));}memo.set(key,v);return v;}
  for(const cell of cells)for(let q=0;q<=n;q++){let sum=0, exact=true;for(let a=0;a<m;a++){const v=opt(cell,a,q);sum+=v;exact&&=v===pop(cell);}ok(sum*sum<=m*m*balls[q]*pop(cell));if(exact)ok(pop(cell)<=balls[q]);cases++;}
  for(let x=0;x<m;x++)for(let y=x+1;y<m;y++)for(let z=y+1;z<m;z++){let found=false;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let a=0;a<4;a++){const scores=[x,y,z].map(v=>(((v>>i)&1)^(a&1))+(((v>>j)&1)^((a>>1)&1)));if(new Set(scores).size===3)found=true;}ok(found);}
 }
 for(let n=1;n<=9;n++)for(let q=0;q<=n;q++){
  const m=1<<n;const B=Array.from({length:m},(_,i)=>i).filter(x=>pop(x)<=q);let covered=new Set(B),span=new Set([0]),s=0;
  while(covered.size<m){let best=-1,score=-1;for(let v=0;v<m;v++){let z=0;for(const u of covered)if(!covered.has(u^v))z++;if(z>score){score=z;best=v;}}
   let old=m-covered.size; covered=new Set([...covered,...[...covered].map(x=>x^best)]);span=new Set([...span,...[...span].map(x=>x^best)]);s++;ok((m-covered.size)*m<=old*old);ok(span.size===2**s);
  }
  ok(s<=Math.min(n,Math.ceil(n-Math.log2(B.length)+Math.log2(n+1)+1e-9)));for(let a=0;a<m;a++)ok([...span].some(v=>pop(v^a)<=q));
 }
 return {assertions,cases};
}
console.log(JSON.stringify(check()));
