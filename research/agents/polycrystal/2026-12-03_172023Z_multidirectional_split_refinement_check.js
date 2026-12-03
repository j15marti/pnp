// LPS-1 finite verification of two-sided split realization.
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
function test(d){
 const U=(1<<d)-1;
 const all=Array.from({length:U},(_,i)=>i+1).filter(a=>!(a&1)&&pc(a)>=2&&pc(a)<=d-2);
 let admitted=0,rejected=0,checks=0;
 for(let f=0;f<1<<all.length;f++){
  const S=all.filter((a,i)=>(f>>i)&1);
  const adj=S.map(a=>S.map((b,i)=>[a&b,a&~b,b&~a,U&~(a|b)].every(Boolean)?i:-1).filter(i=>i>=0));
  const color=S.map(()=>-1);let ok=true;
  for(let i=0;i<S.length;i++)if(color[i]<0){color[i]=0;const Q=[i];for(const u of Q)for(const v of adj[u]){if(color[v]<0){color[v]=1-color[u];Q.push(v)}else if(color[v]===color[u])ok=false}}
  if(!ok){rejected++;continue}admitted++;
  const edges=[];const attach=[[],[]];const nodeCount=2+S.length;
  for(let side=0;side<2;side++){
   const I=S.map((a,i)=>i).filter(i=>color[i]===side).sort((i,j)=>pc(S[i])-pc(S[j]));
   for(const i of I){const p=I.find(j=>j!==i&&(S[i]&S[j])===S[i]);edges.push([2+i,p===undefined?side:2+p,S[i]])}
   for(let b=0;b<d;b++){const i=I.find(i=>S[i]&(1<<b));attach[side][b]=i===undefined?side:2+i}
  }
  for(let b=0;b<d;b++)edges.push([attach[0][b],attach[1][b],1<<b]);
  // Enumerate all graph cycle vectors for small graphs, including forbidden odd port vectors.
  // More economical: for every port assignment, tree conservation uniquely sets
  // every internal edge by its split, then check all vertex parities.
  for(let x=0;x<=U;x++){
   let synd=0;
   for(const [u,v,a] of edges)if(pc(a&x)%2)synd^=(1<<u)^(1<<v);
   if((synd===0)!==(pc(x)%2===0))throw Error("mismatch");
   checks++;
  }
 }
 return {d,splits:all.length,admitted,rejected,checks}
}
console.log(JSON.stringify([test(4),test(5)]));
