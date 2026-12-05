// Node.js reproducible deterministic checker; rooted cactus decomposition supplied.
function check(){
 const rs=[-1,0,1], sign=Math.sign;
 let seed=246813579, rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let cases=0, bruteAssignments=0, localCalls=0, satCases=0, unsatCases=0, cycleTables=0, strictCases=0;
 function twoSAT(k,cs){
  localCalls++;
  const g=Array.from({length:2*k},()=>[]), h=Array.from({length:2*k},()=>[]);
  const id=x=>2*(Math.abs(x)-1)+(x<0?1:0);
  const arc=(a,b)=>{g[a].push(b);h[b].push(a)};
  for(const c of cs){if(!c.length)return false;let a=id(c[0]),b=id(c[1]??c[0]);arc(a^1,b);arc(b^1,a)}
  let seen=Array(2*k).fill(false),order=[],comp=Array(2*k).fill(-1);
  function dfs(v){seen[v]=true;for(const w of g[v])if(!seen[w])dfs(w);order.push(v)}
  function dfs2(v,j){comp[v]=j;for(const w of h[v])if(comp[w]<0)dfs2(w,j)}
  for(let v=0;v<2*k;v++)if(!seen[v])dfs(v);
  let j=0;for(const v of order.reverse())if(comp[v]<0)dfs2(v,j++);
  for(let v=0;v<2*k;v+=2)if(comp[v]===comp[v+1])return false;return true;
 }
 function solve(n,blocks,clauses,X){
  const kids=Array.from({length:n},()=>[]), incoming=Array.from({length:n},()=>[]), at=Array.from({length:n},()=>[]);
  for(const b of blocks){kids[b[0]].push(b);for(let i=1;i<b.length;i++)incoming[b[i]]=b.length===2?[b[0]]:[b[i-1],b[(i+1)%b.length]];}
  for(const c of clauses)at[c[0]].push(c);
  const F=Array.from({length:n},()=>new Map()), key=(a,r)=>[a,...r].join(","), get=(v,a,r)=>F[v].get(key(a,r))??false;
  const vals=Array.from({length:X},(_,i)=>i+1), matches=(req,actual)=>req===0||req===actual;
  function bridge(b,a,r){return vals.some(x=>matches(r,sign(x-a))&&get(b[1],x,[sign(a-x)]))}
  function cycle(b,a,r,s){
   cycleTables++;
   let prev=vals.map(x=>rs.map(t=>matches(r,sign(x-a))&&t===sign(a-x)));
   for(let j=1;j<b.length-1;j++){
    const ok=rs.map(t=>vals.map((x,i)=>rs.some((p,k)=>prev[i][k]&&get(b[j],x,[p,t]))));
    // For next value y: previous relation is sign(x-y), opposite of t.
    let next=vals.map(()=>[false,false,false]);let p=false;
    for(let i=0;i<X;i++){next[i][0]=p;p=p||ok[2][i]}
    p=false;for(let i=X-1;i>=0;i--){next[i][2]=p;p=p||ok[0][i]}
    for(let i=0;i<X;i++)next[i][1]=ok[1][i];prev=next;
   }
   return vals.some((x,i)=>matches(s,sign(x-a))&&rs.some((p,k)=>prev[i][k]&&get(b[b.length-1],x,[p,sign(a-x)])));
  }
  function tuples(k){return k===0?[[]]:k===1?rs.map(r=>[r]):rs.flatMap(r=>rs.map(s=>[r,s]))}
  for(let v=n-1;v>=0;v--){
   let ns=kids[v].flatMap(b=>b.length===2?[b[1]]:[b[1],b[b.length-1]]);
   let pos=new Map(ns.map((u,i)=>[u,2*i+1]));
   const flag=(u,r)=>pos.get(u)+(r===1?1:0);
   for(const a of vals){
    let base=[];for(const u of ns)base.push([-flag(u,-1),-flag(u,1)]);
    for(const b of kids[v]){
     let u=b[1],w=b[b.length-1];
     if(b.length===2){if(!bridge(b,a,0))base.push([]);for(const r of [-1,1])if(!bridge(b,a,r))base.push([-flag(u,r)]);}
     else{
      const tab=new Map();for(const r of rs)for(const s of rs)tab.set([r,s].join(","),cycle(b,a,r,s));
      const yes=(r,s)=>tab.get([r,s].join(","));
      if(!yes(0,0))base.push([]);
      for(const r of [-1,1]){if(!yes(r,0))base.push([-flag(u,r)]);if(!yes(0,r))base.push([-flag(w,r)]);}
      for(const r of [-1,1])for(const s of [-1,1])if(!yes(r,s))base.push([-flag(u,r),-flag(w,s)]);
     }
    }
    for(const rr of tuples(incoming[v].length)){
     let cs=base.slice();for(const [,u,w,r] of at[v]){
      let c=[],satisfied=false;for(const z of [u,w]){
       const i=incoming[v].indexOf(z);if(i>=0){if(rr[i]===r)satisfied=true;}
       else c.push(flag(z,r));
      }if(!satisfied)cs.push(c);
     }
     F[v].set(key(a,rr),twoSAT(2*ns.length,cs));
    }
   }
  }
  return vals.some(a=>get(0,a,[]));
 }
 function brute(n,cs,X){let a=Array(n).fill(1);let count=X**n;
  for(let i=0;i<count;i++){bruteAssignments++;if(cs.every(([v,u,w,r])=>sign(a[u]-a[v])===r||sign(a[w]-a[v])===r))return true;
   for(let j=0;j<n;j++){if(++a[j]<=X)break;a[j]=1;}}
  return false;
 }
 function test(n,blocks,cs,X){let a=solve(n,blocks,cs,X),b=brute(n,cs,X);if(a!==b)throw Error(JSON.stringify({n,blocks,cs,X,a,b}));cases++;a?satCases++:unsatCases++;}
 function universe(n,blocks){let adj=Array.from({length:n},()=>new Set());for(const b of blocks){for(let i=0;i<b.length;i++){let u=b[i],v=b[(i+1)%b.length];adj[u].add(v);adj[v].add(u)}}let cs=[];for(let v=0;v<n;v++){let ns=[...adj[v]];for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++)for(let r of [-1,1])cs.push([v,ns[i],ns[j],r]);}return cs;}
 // Every native clause subset on a triangle.
 let b=[[0,1,2]],u=universe(3,b);
 for(let m=0;m<2**u.length;m++)for(let x=1;x<=4;x++)test(3,b,u.filter((_,i)=>(m>>i)&1),x);
 // Random mixed cacti: high-degree articulations, nested cycles, bridges.
 for(let trial=0;trial<1000;trial++){
  let n=1,blocks=[];while(n<7){let par=Math.floor(rand()*n),len=rand()<.62?3+Math.floor(rand()*2):2;len=Math.min(len,8-n);let b=[par];for(let j=1;j<len;j++)b.push(n++);blocks.push(b);}
  let all=universe(n,blocks),rate=rand(),cs=all.filter(()=>rand()<rate);for(let x=1;x<=3;x++)test(n,blocks,cs,x);
 }
 // Long cycle with monotone forced paths; and many blocks sharing articulation.
 for(let k=2;k<=4;k++){let blocks=Array.from({length:k},(_,i)=>[0,1+2*i,2+2*i]),n=2*k+1,all=universe(n,blocks);for(let i=0;i<30;i++)test(n,blocks,all.filter(()=>rand()<.3),3);}
 return {cases,satCases,unsatCases,bruteAssignments,localCalls,cycleTables};
}
console.log(JSON.stringify(check(),null,2));
