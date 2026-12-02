// SPF-1 finite regression, Node.js, no dependencies.
function oneGate(n){
 const vals=Array.from({length:n},(_,j)=>Array.from({length:2**n},(_,i)=>(i>>j)&1));
 vals.push(Array(2**n).fill(0),Array(2**n).fill(1));
 const m=new Map();
 for(const a of vals)for(const b of vals)for(let g=0;g<16;g++){
  const t=a.map((v,i)=>(g>>(2*v+b[i]))&1);m.set(t.join(""),t);
 }return [...m.values()];
}
const m=2,K=1<<m,seen=new Set();let pairs=0;const counts=[];
for(let L=1;L<=4;L++){
 const l=Math.ceil(Math.log2(L)),ds=oneGate(m+l),us=oneGate(m+L);
 for(const d of ds)for(const u of us){
  let v=0;for(let x=0;x<K;x++){let w=0;for(let i=0;i<L;i++)w|=d[x+(i<<m)]<<i;
   for(let y=0;y<K;y++)v|=u[y+(w<<m)]<<(x*K+y);
  }
  seen.add(v);let t=0;for(let x=0;x<K;x++)for(let y=0;y<K;y++)t|=((v>>(x*K+y))&1)<<(y*K+x);
  seen.add(t);pairs++;
 }
 counts.push({L,d:ds.length,u:us.length,covered:seen.size});
}
let balanced=0,missing=null;
for(let v=0;v<65536;v++){let n=0;for(let i=0;i<16;i++)n+=(v>>i)&1;if(n===8){balanced++;if(missing===null&&!seen.has(v))missing=v;}}
if(pairs!==22588||seen.size!==270||balanced!==12870||missing!==383)throw Error("regression");
console.log(JSON.stringify({pairs,counts,covered:seen.size,balanced,missing,rows:Array.from({length:4},(_,x)=>Array.from({length:4},(_,y)=>(missing>>(4*x+y))&1).join(""))},null,2));
