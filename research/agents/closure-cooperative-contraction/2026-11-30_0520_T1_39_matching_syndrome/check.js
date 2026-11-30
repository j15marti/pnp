// T1-39 independent small graph matching replay. node check.js
const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify([a,b]));};
function run(){
 let cases=0,words=0,matchings=0,nodes=0;
 for(const g of [3,4])for(const mixed of [false,true])for(const guarded of [false,true]){
  const n=3*g,v=2*g,rows=Array.from({length:v},()=>[]);
  let j=0;for(let i=0;i<g;i++)for(const d of [0,1,-1]){j++;rows[i].push(j);rows[g+(i+d+g)%g].push(j);}
  if(mixed)for(let i=0;i<2;i++)rows[i]=rows[i].map(x=>-x);
  const guard=guarded?{1:0,2:1}:{},A=Array(v+1).fill(0),B=A.slice(),seen=new Set();
  function energy(x){let e=0;for(const row of rows){let q=0;for(const l of row)q+=((x>>(Math.abs(l)-1))&1)^(l<0);if(q%2)return -1;if(q===0)e++;}return e;}
  for(let x=0;x<2**n;x++){words++;if(Object.entries(guard).some(([i,b])=>((x>>(+i-1))&1)!==b))continue;let e=energy(x);if(e>=0)A[e]++;}
  const adj=[],port=Array.from({length:n+1},()=>[]),first=[];
  function fresh(){adj.push(new Map());return adj.length-1}
  function edge(a,b,w){adj[a].set(b,w);adj[b].set(a,w)}
  function del(a,b){adj[a].delete(b);adj[b].delete(a)}
  for(const row of rows){const p=row.map(()=>fresh());for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)edge(p[i],p[j],1);row.forEach((l,i)=>port[Math.abs(l)].push([p[i],+(l<0)]));}
  for(let x=1;x<=n;x++){const [[a,s],[b,t]]=port[x],u=fresh();first[x]=[a,u,s];if(s===t){const z=fresh();edge(a,u,0);edge(u,z,0);edge(z,b,0);if(x in guard){const d=1^guard[x]^s;if(d)del(u,z);else{del(a,u);del(z,b);}}}else{edge(a,u,0);edge(u,b,0);if(x in guard){const d=1^guard[x]^s;del(u,d?b:a);}}}
  function rec(S,M,w){nodes++;if(S.size===0){let x=0;for(let i=1;i<=n;i++){const[a,u,s]=first[i];x|=(1^(M[a]===u?1:0)^s)<<(i-1);}if(seen.has(x))throw Error("duplicate");seen.add(x);eq(energy(x),v-w);B[v-w]++;matchings++;return;}
   const a=[...S].sort((a,b)=>[...adj[a].keys()].filter(i=>S.has(i)).length-[...adj[b].keys()].filter(i=>S.has(i)).length)[0];for(const[b,z]of adj[a])if(S.has(b)){const T=new Set(S);T.delete(a);T.delete(b);M[a]=b;M[b]=a;rec(T,M,w+z);delete M[a];delete M[b];}}
  rec(new Set(adj.map((_,i)=>i)),{},0);eq(A,B);cases++;
 }return {cases,words,matchings,nodes};
}
console.log(JSON.stringify(run()));
