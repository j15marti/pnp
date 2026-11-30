function experiment(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const energy=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>l>0?x[l-1]:!x[-l-1]),0);
 const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 const ring=n=>[...Array.from({length:n},(_,i)=>[-(i+1),(i+1)%n+1,(i+2)%n+1]),...Array.from({length:n/3},(_,j)=>[-(3*j+1),-(3*j+2),-(3*j+3)])];
 const bks=sat=>{const F=[];let h=3;for(const l of [[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){let a=++h,b=++h,c=++h;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}if(sat){F[0][0]*=-1;F[10][0]*=-1}return F};
 function graph(F,n){let adj=Array.from({length:n},()=>new Set()),occ=Array.from({length:n},()=>[]),d=Array.from({length:n},()=>[0,0]);F.forEach((c,j)=>{assert(new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c){let u=Math.abs(l)-1;d[u][+(l<0)]++;occ[u].push(j);for(let t of c)if(Math.abs(t)!==Math.abs(l))adj[u].add(Math.abs(t)-1)}});assert(d.every(x=>x[0]===2&&x[1]===2),"balance");return {adj,occ}}
 function sector(F,a,L,K,pins=[],cumulative=false){
  const n=a.length,{adj,occ}=graph(F,n),e=energy(F,a),blocked=new Set(pins),seen=new Set(),queue=[],P=[],Z=[];let scans=0,probes=0,visits=0;
  for(let i=0;i<n;i++)if(!blocked.has(i)){queue.push([i]);seen.add(String(i))}
  for(let qi=0;qi<queue.length;qi++){
   let s=queue[qi],ss=new Set(s),N=new Set(s),rows=new Set();for(let v of s){for(let u of adj[v])N.add(u);for(let j of occ[v])rows.add(j)}
   let d=0;for(let j of rows){scans++;let before=false,after=false;for(let l of F[j]){let v=Math.abs(l)-1,b=a[v]^(l<0);before||=!!b;after||=!!(b^ss.has(v))}d+=+!after- +!before}
   (d?P:Z).push({s,N,d});
   if(s.length<L)for(let u of N)if(!ss.has(u)&&!blocked.has(u)){let t=[...s,u].sort((a,b)=>a-b),key=t.join(",");if(!seen.has(key)){seen.add(key);queue.push(t)}}
  }
  let count=0;const ok=(p,chosen)=>{probes++;return chosen.every(q=>p.s.every(v=>!q.N.has(v)))};
  function zeros(start,chosen){visits++;if(++count>=K)return;for(let i=start;i<Z.length&&count<K;i++)if(ok(Z[i],chosen))zeros(i+1,[...chosen,Z[i]])}
  function nonzero(start,chosen,d){visits++;if(cumulative?d<=0:d===0)zeros(0,chosen);if(chosen.length>=2*e||count>=K)return;for(let i=start;i<P.length&&count<K;i++)if(ok(P[i],chosen))nonzero(i+1,[...chosen,P[i]],d+P[i].d)}
  nonzero(0,[],0);return {count,e,candidates:queue.length,neutral:Z.length,scans,probes,visits}
 }
 function components(adj,a,x){let S=new Set();for(let i=0;i<a.length;i++)if(a[i]!==x[i])S.add(i);let out=[];while(S.size){let v=S.values().next().value,Q=[v];S.delete(v);for(let i=0;i<Q.length;i++)for(let u of adj[Q[i]])if(S.delete(u))Q.push(u);out.push(Q)}return out}
 function local(){
  let rows=[],words=0,checks=0,compChecks=0,scans=0,probes=0,visits=0;
  for(let [name,F,n] of [...[6,9,12,15,18].map(n=>["ring"+n,ring(n),n]),["BKS-NO",bks(false),15],["BKS-YES",bks(true),15]]){
   const {adj}=graph(F,n),all=[];let best=Infinity,a=null,total=0;for(let w=0;w<2**n;w++){let x=Array.from({length:n},(_,i)=>(w>>i)&1),e=energy(F,x);words++;if(e<best){best=e;a=x;total=0}if(e===best)total++;all.push(e)}
   const hist={},cells=[];for(let w=0;w<all.length;w++)hist[all[w]]=(hist[all[w]]||0)+1;
   const anchors=[a];let near=all.findIndex(x=>x===best+1);if(near>=0)anchors.push(Array.from({length:n},(_,i)=>(near>>i)&1));
   for(let anchor of anchors){let ea=energy(F,anchor);
    for(let pins of [[],[0,2]])for(let L of [1,2,3])for(let cumulative of [false,true]){
     let expected=0,global=0,maxComponents=0;for(let w=0;w<all.length;w++){let e=all[w];if(cumulative?e>ea:e!==ea)continue;let x=Array.from({length:n},(_,i)=>(w>>i)&1);if(pins.some(i=>x[i]!==anchor[i]))continue;global++;let C=components(adj,anchor,x);maxComponents=Math.max(maxComponents,C.length);compChecks++;if(C.every(s=>s.length<=L))expected++}
     const b=Math.floor(Math.log2(global));assert(maxComponents<=b+(cumulative?ea:2*ea),"component bound");
     for(let K of [16,1000000]){let got=sector(F,anchor,L,K,pins,cumulative);assert(got.count===Math.min(K,expected),name+" sector mismatch");checks++;scans+=got.scans;probes+=got.probes;visits+=got.visits}
     if(anchor===a&&pins.length===0&&!cumulative)cells.push({L,expected,global});
    }
   }
   rows.push({name,n,N:8*dimacs(F,n).length,minEnergy:best,minCount:total,cells});
  }
  return {rows,words,checks,compChecks,scans,probes,visits}
 }
 return {sector,local};
}
const {sector,local}=experiment();
if(typeof module!=="undefined")module.exports={sector,local};
if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(local(),null,2));
