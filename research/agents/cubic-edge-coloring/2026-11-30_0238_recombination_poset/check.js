function checker(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const ring=n=>[...Array.from({length:n},(_,i)=>[-(i+1),(i+1)%n+1,(i+2)%n+1]),...Array.from({length:n/3},(_,i)=>[-(3*i+1),-(3*i+2),-(3*i+3)])];
 const bks=sat=>{const F=[];let h=3;for(const l of [[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){let a=++h,b=++h,c=++h;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}if(sat){F[0][0]*=-1;F[10][0]*=-1}return F};
 let seed=99173;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const bits=(w,n)=>Array.from({length:n},(_,i)=>(w>>i)&1),truth=(l,x)=>x[Math.abs(l)-1]===+(l>0);
 const profile=(F,x)=>F.map(c=>+!c.some(l=>truth(l,x))).join("");
 const balanced=(F,n)=>{let d=Array.from({length:n},()=>[0,0]);for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(const l of c)d[Math.abs(l)-1][+(l>0)]++}assert(d.every(x=>x[0]===2&&x[1]===2),"balance")};
 function chart(F,a,b,choice=0){
  let S=a.map((v,i)=>v!==b[i]?i:-1).filter(i=>i>=0),idx=new Map(S.map((v,i)=>[v,i])),d=S.length,edges=[],active=[],H=new Set();
  assert(profile(F,a)===profile(F,b),"profile");
  for(const c of F){if(c.some(l=>truth(l,a)&&truth(l,b)))continue;
   let A=c.filter(l=>truth(l,a)).map(l=>idx.get(Math.abs(l)-1)),B=c.filter(l=>truth(l,b)).map(l=>idx.get(Math.abs(l)-1));
   if(!A.length&&!B.length)continue;assert(A.length&&B.length&&[...A,...B].every(i=>i!==undefined),"active");
   active.push([...A.map(i=>-(i+1)),...B.map(i=>i+1)]);
   edges.push([A[choice%A.length],B[choice%B.length]]);
   if(A.length+B.length===3)H.add(A.length===1?A[0]:B[0]);
  }
  let reach=Array.from({length:d},(_,i)=>new Set([i]));
  for(const [u,v] of edges)reach[u].add(v);
  for(let k=0;k<d;k++)for(let i=0;i<d;i++)if(reach[i].has(k))for(const j of reach[k])reach[i].add(j);
  let reps=[],group=Array(d).fill(-1);
  for(let i=0;i<d;i++)if(group[i]<0){let g=reps.length;reps.push(i);for(let j=0;j<d;j++)if(reach[i].has(j)&&reach[j].has(i))group[j]=g}
  let match=Array(reps.length).fill(-1);
  function aug(i,seen){for(let j=0;j<reps.length;j++)if(i!==j&&reach[reps[i]].has(reps[j])&&!seen.has(j)){seen.add(j);if(match[j]<0||aug(match[j],seen)){match[j]=i;return true}}return false}
  let matched=0;for(let i=0;i<reps.length;i++)matched+=+aug(i,new Set());
  let width=reps.length-matched;
  return {S,edges,active,h:H.size,scc:reps.length,width}
 }
 function countSmall(F,a,b,c){
  let real=0,sector=0;const d=c.S.length,p=profile(F,a);
  for(let w=0;w<2**d;w++){let y=bits(w,d),x=a.slice();c.S.forEach((v,i)=>x[v]^=y[i]);let valid=profile(F,x)===p;
   let exact=c.active.every(row=>row.some(l=>y[Math.abs(l)-1]===+(l>0)));assert(valid===exact,"exact subcube");
   let inside=c.edges.every(([u,v])=>!y[u]||y[v]);assert(!inside||valid,"chart sound");real+=+valid;sector+=+inside;
  }
  assert(sector>=Math.max(c.scc+1,2**c.width),"poset floor");if(!c.h)assert(real===sector,"binary exact");return {real,sector,checked:2**d}
 }
 let rows=[],pairs=0,mixes=0,strictGain=0,loose=0,binary=0,maxWidth=0;
 for(const [name,F,n] of [...[6,9,12,15,18].map(n=>["ring"+n,ring(n),n]),["BKS-NO",bks(false),15],["BKS-YES",bks(true),15]]){
  balanced(F,n);let by=new Map(),best=n;
  for(let w=0;w<2**n;w++){let x=bits(w,n),p=profile(F,x),e=[...p].reduce((s,b)=>s+ +b,0);if(e<best){best=e;by.clear()}if(e===best){if(!by.has(p))by.set(p,[]);by.get(p).push(x)}}
  let all=[...by.values()].filter(g=>g.length>1),row={name,n,N:8*("p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length,best,total:[...by.values()].reduce((s,g)=>s+g.length,0),pairs:0,maxWidth:0,maxSector:0,strictGain:0,loose:0,binary:0};
  for(let t=0;t<32&&all.length;t++){let g=all[rand(all.length)],a=g[rand(g.length)],b=g[rand(g.length)];if(a===b)continue;let c=chart(F,a,b,t),z=countSmall(F,a,b,c);pairs++;row.pairs++;mixes+=z.checked;row.maxWidth=Math.max(row.maxWidth,c.width);maxWidth=Math.max(maxWidth,c.width);row.maxSector=Math.max(row.maxSector,z.sector);
   if(z.sector>2){strictGain++;row.strictGain++}if(z.sector<z.real){loose++;row.loose++}if(!c.h){binary++;row.binary++}
  }rows.push(row)
 }
 let ringControls=[];
 for(let p of [3,5,7,11,31,101]){let n=3*p,F=ring(n),a=Array(n).fill(0),b=a.map((_,i)=>+(i%3!==2));balanced(F,n);let c=chart(F,a,b);assert(c.scc===1&&c.h===0&&c.width===1,"ring forced cycle");ringControls.push({p,n,d:c.S.length,scc:c.scc,width:c.width,sector:2,globalFloor:String((1n<<BigInt(p))+1n)})}
 return {rows,pairs,mixes,strictGain,loose,binary,maxWidth,ringControls}
}
console.log(JSON.stringify(checker(),null,2));
