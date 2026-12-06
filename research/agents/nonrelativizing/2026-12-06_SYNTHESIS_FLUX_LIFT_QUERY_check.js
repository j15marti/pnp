function checker(){
let stats={posterior_masks:0,posterior_cells:0,adaptive_policies:0,gadgets:0,gadget_vertices:0}, seed=271828;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const assert=(v,m)=>{if(!v)throw Error(m)};
const edges=n=>{let e=[];for(let x=0;x<(1<<n);x++)for(let i=0;i<n;i++)if(!(x&(1<<i)))e.push([x,x^(1<<i)]);return e};
for(let n=2;n<=3;n++){
 let M=1<<n,E=edges(n),L=E.length,states=[];
 for(let h=0;h<(1<<L);h++){let d=0;E.forEach(([x,y],j)=>{if(h&(1<<j))d^=(1<<x)|(1<<y)});for(let u=0;u<M;u++)if(d===((1<<0)^(1<<u)))states.push([h,u]);}
 for(let Q=0;Q<(1<<L);Q++){
  let comp=Array.from({length:M},(_,i)=>i);
  E.forEach(([x,y],j)=>{if(!(Q&(1<<j))){let a=comp[x],b=comp[y];comp=comp.map(c=>c===b?a:c)}});
  let cells=new Map();
  for(const [h,u] of states){let key=h&Q;if(!cells.has(key))cells.set(key,Array(M).fill(0));cells.get(key)[u]++}
  for(const counts of cells.values()){let u=counts.findIndex(x=>x>0);for(let v=0;v<M;v++)assert(counts[v]===(comp[v]===comp[u]?counts[u]:0),"posterior");stats.posterior_cells++}
  stats.posterior_masks++;
 }
 for(let trial=0;trial<400;trial++){
  let q=rand()%(M/2),salt=rand(),cells=new Map();
  for(const [h,u] of states){let Q=0,A=0;for(let j=0;j<q;j++){let e=((Math.imul(A+1,123457)^Math.imul(Q+salt,2654435761)^j)>>>0)%L;while(Q&(1<<e))e=(e+1)%L;Q|=1<<e;A=h&Q}let key=Q+":"+A;if(!cells.has(key))cells.set(key,Array(M).fill(0));cells.get(key)[u]++}
  let full=0,bits=Array(n).fill(0);for(let c of cells.values()){full+=Math.max(...c);for(let i=0;i<n;i++){let a=0,b=0;c.forEach((v,u)=>{if(u&(1<<i))b+=v;else a+=v});bits[i]+=Math.max(a,b)}}
  assert(full*M<=states.length*(q+1),"adaptive full");for(let b of bits)assert(b*M<=states.length*(M/2+q),"adaptive bit");stats.adaptive_policies++;
 }
}
function route(n,d){let M=1<<n,E=edges(n),S=M,T=M+1,C=Array.from({length:M+2},()=>Array(M+2).fill(0));for(let [x,y]of E)C[x][y]=C[y][x]=1;let need=0;for(let x=0;x<M;x++){if(d[x]>0){C[S][x]=d[x];need+=d[x]}else C[x][T]=-d[x]}
let R=C.map(a=>a.slice()),total=0;while(true){let p=Array(M+2).fill(-1),Q=[S];p[S]=S;for(let i=0;i<Q.length&&p[T]<0;i++)for(let y=0;y<M+2;y++)if(p[y]<0&&R[Q[i]][y]>0){p[y]=Q[i];Q.push(y)}if(p[T]<0)break;for(let y=T;y!==S;y=p[y]){R[p[y]][y]--;R[y][p[y]]++}total++}assert(total===need,"maxflow");let div=Array(M).fill(0);for(let [x,y]of E){let f=C[x][y]-R[x][y];assert(Math.abs(f)<=1,"capacity");div[x]+=f;div[y]-=f}for(let x=0;x<M;x++)assert(div[x]===d[x],"divergence");return div}
for(let trial=0;trial<300;trial++){let n=2+rand()%4,B=1+rand()%5,l=Math.ceil(Math.log2(n*B+1)),M=1<<l,d=Array(M).fill(0),v=0;for(let i=0;i<n;i++){let f=Number(rand()%(2*B+1))-B;v+=f;for(let j=1;j<=Math.abs(f);j++)d[i*B+j]=-Math.sign(f)}if(Math.abs(v)>1)continue;d[0]=v;route(l,d);stats.gadgets++;stats.gadget_vertices+=M}
return stats
}
console.log(JSON.stringify(checker()));
