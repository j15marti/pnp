"use strict";
function run(){
 let seed=934721; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const words=n=>Array.from({length:1<<n},(_,x)=>x);
 const truth=(l,x)=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0);
 const sat=(c,x)=>c.some(l=>truth(l,x));
 let stats={random:0,paired:0,dnf:0,backendAssignments:0,virtualRows:0,maskTests:0,tableNodes:0,referenceLeaves:0,truth:0,false:0,antichainChecks:0};
 function solveRef(blocks,qs,clauses,dnf=false){const rec=(i,x)=>{if(i===blocks.length){stats.referenceLeaves++;return dnf?clauses.some(c=>c.every(l=>truth(l,x))):clauses.every(c=>sat(c,x))}let out=qs[i]==="A";for(let a of words(blocks[i].length)){let y=x;blocks[i].forEach((v,j)=>{if((a>>j)&1)y|=1<<(v-1)});const b=rec(i+1,y);out=qs[i]==="A"?out&&b:out||b;}return out};return rec(0,0)}
 function solveMask(blocks,qs,source,dnf=false){
  const clauses=dnf?source.map(c=>c.map(l=>-l)):source;
  const pol=dnf?qs.map(q=>q==="A"?"E":"A"):qs;
  const k=blocks.length, owner=new Map();blocks.forEach((b,i)=>b.forEach(v=>owner.set(v,i)));
  const proj=(c,i)=>[...new Set(c.filter(l=>owner.get(Math.abs(l))===i))].sort((a,b)=>a-b);
  const type=p=>p.join(",");
  const support=c=>new Set(c.map(l=>owner.get(Math.abs(l))));
  const isTaut=c=>c.some(l=>c.includes(-l));
  const types=blocks.map(()=>[]);
  let bad=clauses.some(c=>!c.length);
  for(const c of clauses){const z=support(c);if(z.size===1){const i=[...z][0];if(pol[i]==="A"&&!isTaut(c))bad=true;}if(z.size>1)for(let i of z){let t=type(proj(c,i));if(!types[i].includes(t))types[i].push(t)}}
  if(bad)return dnf;
  const cross=[];for(const c of clauses){const z=support(c);if(z.size>1){let row=[...z].sort((a,b)=>a-b).map(i=>[i,types[i].indexOf(type(proj(c,i)))]);if(!cross.some(r=>JSON.stringify(r)===JSON.stringify(row)))cross.push(row)}}
  // Padded virtual 4-row per source record. Empty disjunction false; null means true.
  function read(i,a,slot){stats.virtualRows++;const c=clauses[Math.floor(slot/4)],j=slot%4,z=support(c),p=proj(c,i);
   if(z.size===1&&z.has(i)&&pol[i]==="E")return j===0?p:null;
   if(z.size<2||!p.length)return null;
   const t=types[i].indexOf(type(p)),b=(a>>t)&1;
   return b?(j===0?p:null):(j>0&&j<=p.length?[-p[j-1]]:null);
  }
  const tables=blocks.map((b,i)=>words(types[i].length).filter(a=>{stats.maskTests++;let ok=false;for(let x of words(b.length)){stats.backendAssignments++;let asn=0;b.forEach((v,j)=>{if((x>>j)&1)asn|=1<<(v-1)});let yes=true;for(let slot=0;slot<4*clauses.length;slot++){let c=read(i,a,slot);if(c!==null&&!sat(c,asn)){yes=false;break}}if(yes){ok=true;break}}return ok;}));
  function evalGame(i,aa){stats.tableNodes++;if(i===k)return cross.every(c=>c.some(([j,t])=>(aa[j]>>t)&1));return pol[i]==="A"?tables[i].every(a=>evalGame(i+1,[...aa,a])):tables[i].some(a=>evalGame(i+1,[...aa,a]));}
  const v=evalGame(0,[]);return dnf?!v:v;
 }
 function check(blocks,qs,c,dnf=false,kind="random"){let a=solveRef(blocks,qs,c,dnf),b=solveMask(blocks,qs,c,dnf);if(a!==b)throw Error(JSON.stringify({blocks,qs,c,dnf,a,b}));stats[kind]++;stats[a?"truth":"false"]++;}
 for(let test=0;test<240;test++){let k=2+rnd(4),blocks=[],n=0;for(let i=0;i<k;i++){let b=[];for(let j=0;j<1+rnd(2);j++)b.push(++n);blocks.push(b)}let qs=blocks.map((_,i)=>(i+(test%2))%2?"A":"E");let cs=[];for(let j=0;j<3+rnd(8);j++){let c=[];for(let q=0;q<1+rnd(3);q++){let l=1+rnd(n);if(rnd(7)<3)l=-l;c.push(l)}cs.push(c)}check(blocks,qs,cs);check(blocks,qs,cs,true,"dnf")}
 for(let b=1;b<=5;b++){let a=Array.from({length:b},(_,i)=>i+1),y=a.map(i=>i+b),c=a.flatMap((v,i)=>[[-v,y[i]],[v,-y[i]]]);check([a,y],["A","E"],c,false,"paired");check([y,a],["E","A"],c,false,"paired");
 let masks=words(b).map(x=>a.map(v=>truth(v,x)?1:2));for(let i=0;i<masks.length;i++)for(let j=i+1;j<masks.length;j++){stats.antichainChecks++;if(masks[i].every((v,t)=>(v&masks[j][t])===v)||masks[j].every((v,t)=>(v&masks[i][t])===v))throw Error("comparable")}}
 // Local-only existential constraint must be enforced jointly with its mask.
 check([[1],[2]],["E","A"],[[-1],[1,2]],false,"paired");
 // Correlation across types: both x and not x cannot be satisfied by one assignment.
 check([[1],[2]],["E","A"],[[1,2],[-1,2]],false,"paired");
 return stats;
}
console.log(JSON.stringify(run(),null,2));
