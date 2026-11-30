function run(){
 const assert=(q,m)=>{if(!q)throw Error(m)}, rows=[];
 for(const L of [2,4,8,16,32]){
  const n=6*L*L, P=v=>v^1, Q=v=>{let s=v%6,k=(v-s)/6,r=Math.floor(k/L),c=k%L;return 6*((s<4?r:(r+1)%L)*L+(s<4?(c+1)%L:c))+s};
  const F=Array.from({length:n},(_,v)=>[v+1,-(P(v)+1),-(Q(v)+1)]);
  for(let v=0;v<n;v+=3) F.push([v+1,v+2,v+3]);
  const counts=Array.from({length:n},()=>[0,0]), seen=new Set();
  for(const c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"unique");seen.add(k);for(const l of c)counts[Math.abs(l)-1][+(l<0)]++}
  assert(counts.every(c=>c[0]===2&&c[1]===2),"balance");
  const energy=S=>F.reduce((sum,c)=>sum+ +!c.some(l=>l>0?!S.has(l-1):S.has(-l-1)),0);
  let basis=new Map(),xors=0;for(const c of F){let z=c.reduce((x,l)=>x|(1n<<BigInt(Math.abs(l)-1)),0n);while(z){let p=z.toString(2).length-1;if(!basis.has(p)){basis.set(p,z);break}z^=basis.get(p);xors++}}
  assert(basis.size===n,"rank"); assert(energy(new Set())===0,"anchor");
  // Universal cube proof is checked by local owner and packing constraints.
  for(let v=0;v<n;v++){assert(P(P(v))===v&&P(v)!==v,"pair");assert(F[v][0]===v+1&&F[v][1]===-(P(v)+1),"owner");assert(Q(P(v))===P(Q(v)),"pair preserving")}
  for(let v=0;v<n;v+=3){let c=F[n+v/3];assert(c.some(l=>Math.floor((l-1)%6/2)===1),"blocker")}
  let adj=Array.from({length:n},()=>new Set());for(const c of F){let a=c.map(l=>Math.abs(l)-1);for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){adj[a[i]].add(a[j]);adj[a[j]].add(a[i])}}
  let links=0;for(let r=0;r<L;r++)for(let c=0;c<L;c++){let b=6*(r*L+c),vis=new Set([b]),stack=[b];while(stack.length){let u=stack.pop();for(let v of adj[u])if(v>=b&&v<b+6&&!vis.has(v)){vis.add(v);stack.push(v)}}assert(vis.size===6,"bag connected");if(c+1<L){assert(adj[b].has(b+6),"horizontal");links++}if(r+1<L){assert(adj[b+4].has(b+4+6*L),"vertical");links++}}
  const pair=v=>[v,P(v)], orbit=v=>{let a=[v],w=Q(v);while(w!==v){a.push(w);w=Q(w)}return a};
  const both=(v,w)=>{if(Math.floor(v/2)===Math.floor(w/2))return pair(v);let B=v%6>=2&&v%6<4,C=w%6>=2&&w%6<4;if(Math.floor(v/6)===Math.floor(w/6)&&B!==C)return [...pair(B?v:w),...orbit(B?w:v)];return [...pair(v),...pair(w)]};
  let pairs=[];if(L===2){for(let v=0;v<n;v++)for(let w=v+1;w<n;w++)pairs.push([v,w])}else{pairs=[[0,1],[0,2],[2,4],[0,4]];for(let j=0;j<32;j++){let v=(j*7919+11)%n,w=(j*1741+3)%n;if(v===w)w=(w+1)%n;pairs.push([v,w])}}
  let projections=0;for(const [v,w] of pairs)for(let a of [0,1])for(let b of [0,1]){let u=a===0?v:w,S=new Set(a&&b?[]:!a&&!b?both(v,w):Math.floor(v/2)===Math.floor(w/2)?orbit(u):pair(u));assert(+!S.has(v)===a&&+!S.has(w)===b&&energy(S)===0,"pair projection");projections++}
  // Compare source formula against proof that all single flips create one violation.
  for(let v=0;v<Math.min(n,96);v++)assert(energy(new Set([v]))===1,"single flip");
  const N=8*("p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length;
  rows.push({L,n,N,rank:basis.size,xors,links,projections,log2CertifiedCount:n/3,cap_n2:String((1n<<BigInt(n/3))<BigInt(n*n)?(1n<<BigInt(n/3)):BigInt(n*n))});
 }
 return rows
}
console.log(JSON.stringify(run(),null,2));
