// Independent finite checker; run with node.
function check(){
 const assert=(b)=>{if(!b)throw Error("check failed")};
 const T=[[[1,1],[-2,1],[-6,1]],[[2,1],[-3,1],[-5,0]],[[3,1],[-1,1],[-4,0]],[[4,0],[-6,0],[-1,0]],[[5,0],[-4,0],[-3,1]],[[6,0],[-5,0],[-2,0]],[[1,1],[2,1],[3,1]],[[4,1],[5,1],[6,1]]];
 const valid=(a,b)=>T.every(c=>c.some(([l,o])=>Boolean(((o?b:a)>>(Math.abs(l)-1))&1)===(l>0)));
 const loops=[],adj=Array.from({length:64},()=>[]),ind=Array(64).fill(0);
 for(let a=0;a<64;a++)for(let b=0;b<64;b++)if(valid(a,b)){if(a===b)loops.push(a);else {adj[a].push(b);ind[b]++}}
 const ready=ind.flatMap((v,i)=>v===0?[i]:[]);let count=0;while(ready.length){const i=ready.pop();count++;for(const j of adj[i])if(!--ind[j])ready.push(j)}
 assert(count===64&&JSON.stringify(loops)==="[10,17,36,63]");
 const rows=[];
 for(let g=2;g<=5;g++){
  const n=6*g,F=[];
  for(let i=0;i<g;i++)for(const c of T)F.push(c.map(([l,o])=>Math.sign(l)*(6*((i+o)%g)+Math.abs(l))));
  const d=new Map(),A=Array.from({length:n},()=>[]),P=[];
  for(const c of F){assert(new Set(c.map(Math.abs)).size===3);for(const l of c)d.set(l,(d.get(l)||0)+1);let pos=c.filter(l=>l>0);if(pos.length===1)A[pos[0]-1]=c.filter(l=>l<0).map(l=>-l-1);else{assert(pos.length===3);P.push(pos.map(l=>l-1))}}
  for(let i=1;i<=n;i++)assert(d.get(i)===2&&d.get(-i)===2);
  const sets=new Set();let good=0;
  for(let ex=0;ex<(1<<g);ex++)for(let code=0;code<3**g;code++){
   let p=code,seq=[],paths=[];for(let i=0;i<g;i++){paths.push(p%3);p=Math.floor(p/3)}
   for(let i=g-1;i>=0;i--){let path=[];if(!(ex>>((i+1)%g)&1))path.push(5);path.push(4,...([[1],[6],[1,6]][paths[i]]),2);if(ex>>i&1)path.push(3);seq.push(...path.map(v=>6*i+v-1))}
   const S=new Set(seq);assert(S.size===seq.length);for(let j=0;j<seq.length;j++)assert(A[seq[j]].includes(seq[(j+1)%seq.length]));
   const key=[...S].sort((a,b)=>a-b).join(",");assert(!sets.has(key));sets.add(key);
   if(!P.some(tr=>tr.every(v=>S.has(v))))good++;
  }
  assert(sets.size===6**g&&good===2);rows.push({g,cycles:sets.size,admissible:good});
 }
 return {relation_pairs:4096,loops,topological_vertices:count,backward_cycles:rows};
}
console.log(JSON.stringify(check(),null,2));
