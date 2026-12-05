const assert=(b)=>{if(!b)throw Error("check")};
let seed=49;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let cases=0,groups=0,paths=0,bias=0,subsets=0;
function pc(x){let n=0;while(x){n^=1;x&=x-1}return n}
for(const [D,Q,mod] of [[3,8,11],[4,16,19],[5,16,19]]){
 const H=Q*Q,N=1<<D, M=5,w=2;
 const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&Q)a^=mod}return c};
 const C=Array.from({length:N},(_,y)=>Array.from({length:H},(_,q)=>{let v=q%Q,u=Math.floor(q/Q),p=0;for(let i=D-1;i>=0;i--)p=mul(p,v)^((y>>i)&1);return 1-2*pc(u&p)}));
 for(let y=1;y<N;y++){assert(Math.abs(C[y].reduce((a,b)=>a+b,0))<=Q*(D-1));bias++}
 for(let z=0;z<20;z++){
  const s=z%3,t=1+z%2,r=t+z%(M-t+1),J=Array.from({length:1<<M},(_,i)=>i).filter(i=>{let n=0;for(let j=0;j<M;j++)n+=(i>>j)&1;return n===r});
  const state=Array.from({length:N},()=>rand(1<<s)), cells=Array.from({length:N},()=>Array.from({length:M},()=>rand(1<<w)));
  const salt=rand(1009),run=(y,q,J)=>{let used=0,x=(q+state[y]*13+salt)>>>0;for(let i=0;i<t;i++){let opts=[];for(let j=0;j<M;j++)if(!(used&(1<<j)))opts.push(j);const a=opts[x%opts.length];if(!(J&(1<<a)))return 0;used|=1<<a;x=(Math.imul(x,33)+cells[y][a]+a)>>>0}return 1-2*pc(x)};
  const full=C.map((row,y)=>row.reduce((a,b,q)=>a+b*run(y,q,(1<<M)-1),0));
  const sums=Array(N).fill(0);let all=0;
  for(const j of J){let g=new Map();
   for(let y=0;y<N;y++){const key=[state[y],...cells[y].filter((_,a)=>j&(1<<a))].join(",");const pred=C[y].map((_,q)=>run(y,q,j));const h=pred.filter(Boolean).length,m=pred.reduce((a,b,q)=>a+b*C[y][q],0);sums[y]+=m;all+=h;paths+=H;if(!g.has(key))g.set(key,{pred,h,ms:[]});let o=g.get(key);assert(o.h===h&&o.pred.every((v,i)=>v===pred[i]));o.ms.push(m)}
   for(const {h,ms} of g.values()){assert(ms.reduce((a,b)=>a+b*b,0)<=h*(H+(ms.length-1)*Q*(D-1)));groups++}
   subsets++;
  }
  const num=J.filter(j=>(j&((1<<t)-1))===((1<<t)-1)).length, den=J.length;
  for(let y=0;y<N;y++)assert(sums[y]*den===full[y]*num*den);
  assert(all===N*H*num);
  const sum=full.reduce((a,b)=>a+b,0);assert(num*sum*sum<=den*(Math.pow(2,s+r*w)*N*H*H+Q*(D-1)*N*N*H));cases++;
 }
}
console.log({cases,groups,paths,bias,subsets});
