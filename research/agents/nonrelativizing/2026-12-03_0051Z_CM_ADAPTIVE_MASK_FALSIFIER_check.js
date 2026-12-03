function check(){
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 const edges=n=>{let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e};
 function run(n,x){
  let e=edges(n),m=e.length,pre=new Set(),post=new Set(),mask=0n;
  const read=(a,p)=>{p.add(a);return x[a]};
  for(let i=0;i<m;i++){let b=read(4*i,pre),a=4*i+1+b;if(read(a,pre)!==b)return {ok:false};mask|=1n<<BigInt(i*b+0); /* mask tracked below separately */}
  for(let i=0;i<m;i++){let c=read(4*i+3,post);if(read(4*i+2-c,post)!==c)return {ok:false};let [v,w]=e[i];if(v!==0 && (read(4*(v-1)+3,post)^read(4*(w-1)+3,post))!==c)return {ok:false}}
  return {ok:true,pre,post};
 }
 function direct(n,x){let e=edges(n),z=[0];for(let j=1;j<n;j++)z.push(x[4*(j-1)]);return e.every(([i,j],p)=>[0,1,2,3].every(b=>x[4*p+b]===(z[i]^z[j])))}
 function projRank(n,e,sel){let p=Array.from({length:n},(_,i)=>i),r=0;const root=i=>{while(p[i]!==i)i=p[i];return i};for(let i=0;i<e.length;i++)if(sel(i)){let a=root(e[i][0]),b=root(e[i][1]);if(a!==b){p[a]=b;r++}}return r}
 let full=0,accept=0,large=0,rank=0;const minima={};let seed=483;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function compare(n,x){let a=run(n,x),b=direct(n,x);assert(a.ok===b,"decision mismatch");if(a.ok){assert(a.pre.size===2*edges(n).length,"prefix length");assert([...a.pre].every(j=>!a.post.has(j)),"overlap");assert(new Set([...a.pre,...a.post]).size===x.length,"coverage");accept++;}}
 for(let n=2;n<=3;n++){let N=4*edges(n).length;for(let i=0;i<2**N;i++){compare(n,Array.from({length:N},(_,j)=>(i>>>j)&1));full++;}}
 for(let n=4;n<=12;n++){let e=edges(n),m=e.length;for(let trial=0;trial<100;trial++){let z=Array.from({length:n},()=>rng()>>>31),x=e.flatMap(([a,b])=>Array(4).fill(z[a]^z[b]));compare(n,x);large++;let y=x.slice();y[rng()%y.length]^=1;compare(n,y);large++;}}
 function checkCounts(n,a){let e=edges(n),m=e.length,p=projRank(n,e,i=>a[i]>0),q=projRank(n,e,i=>a[i]<4),r=p+q-(n-1),k=0;while(k*(k+1)<m)k++;assert(r>=2*k-(n-1),"rank bound");rank++;minima[n]=Math.min(minima[n]??Infinity,r)}
 for(let n=2;n<=4;n++){let m=edges(n).length,a=Array(m).fill(0);function rec(i,sum){if(i===m){if(sum===2*m)checkCounts(n,a);return}for(let k=0;k<=4;k++)if(sum+k<=2*m&&sum+k+4*(m-i-1)>=2*m){a[i]=k;rec(i+1,sum+k)}}rec(0,0)}
 for(let n=5;n<=30;n++){let m=edges(n).length;for(let j=0;j<100;j++){let ids=Array.from({length:4*m},(_,i)=>i),a=Array(m).fill(0);for(let i=0;i<2*m;i++){let z=i+rng()%(4*m-i);[ids[i],ids[z]]=[ids[z],ids[i]];a[Math.floor(ids[i]/4)]++}checkCounts(n,a)}}
 return {exhaustiveInputs:full,largerInputChecks:large,acceptingChecks:accept,balancedRankChecks:rank,minima};
}
console.log(JSON.stringify(check()));
