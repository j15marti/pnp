// Standalone finite checker for ABI-RMC-1. Run: node 2026-12-04_1938Z_ABI_RESOLUTION_MITER_check.js
const check = () => {
 const canon=c=>[...new Set(c)].sort((a,b)=>a-b);
 const key=c=>canon(c).join(",");
 const eq=(a,b)=>key(a)===key(b);
 const taut=c=>c.some(x=>c.includes(-x));
 const resolve=(a,b,v)=>{if(!a.includes(v)||!b.includes(-v))throw Error("pivot");return canon([...a.filter(x=>x!==v),...b.filter(x=>x!==-v)])};
 const sat=(c,a)=>c.some(x=>Boolean(a[Math.abs(x)])===(x>0));
 const build=(F,n)=>{
  let g=n+1, next=g+1, defs=[], leaves=[], nodes=[];
  for(const C of F){let y=next++;leaves.push(y);defs.push(canon([-y,...C]));for(const l of C)defs.push(canon([y,-l]));}
  let root=g;for(const y of leaves){let t=next++;nodes.push([t,root,y]);defs.push([-t,root],[-t,y],[t,-root,-y]);root=t;}
  defs.push([root]);return {E:defs.map(canon),g,leaves,nodes,root,total:next-1};
 };
 const derive=(F,n)=>{
  let P=F.map(c=>({c:canon(c)})), active=P.map((_,i)=>i);
  for(let v=1;v<=n;v++){
   let left=active.filter(i=>P[i].c.includes(v)), right=active.filter(i=>P[i].c.includes(-v)), keep=active.filter(i=>!P[i].c.includes(v)&&!P[i].c.includes(-v)), seen=new Set(keep.map(i=>key(P[i].c)));
   for(const a of left)for(const b of right){let c=resolve(P[a].c,P[b].c,v);if(!taut(c)&&!seen.has(key(c))){seen.add(key(c));keep.push(P.length);P.push({c,a,b,v});}}
   active=keep;
  }
  return {P,end:active.find(i=>P[i].c.length===0)};
 };
 const verify=(P,E,end)=>{
  const axioms=new Set(E.map(key));
  for(let i=0;i<P.length;i++){let r=P[i];if(r.a===undefined){if(!axioms.has(key(r.c)))throw Error("axiom")}else if(r.a>=i||r.b>=i||!eq(r.c,resolve(P[r.a].c,P[r.b].c,r.v)))throw Error("resolution")}
  if(P[end].c.length)throw Error("not empty");
 };
 const lift=(F,n,D,src)=>{
  let P=D.E.map(c=>({c})), get=c=>{let i=P.findIndex(r=>eq(r.c,c));if(i<0)throw Error("missing");return i};
  const add=(a,b,v)=>{let c=resolve(P[a].c,P[b].c,v);P.push({c,a,b,v});return P.length-1};
  let units=new Map([[D.root,get([D.root])]]);
  for(const [t,a,b] of [...D.nodes].reverse()){for(const c of [a,b])units.set(c,add(units.get(t),get([-t,c]),t));}
  let map=F.map((c,j)=>add(units.get(D.leaves[j]),get([-D.leaves[j],...c]),D.leaves[j]));
  for(let i=F.length;i<src.P.length;i++){let r=src.P[i];map.push(add(map[r.a],map[r.b],r.v));}
  verify(P,D.E,map[src.end]);return P.length;
 };
 let formulas=0,unsat=0,assignmentChecks=0,liftedLines=0,restrictionChecks=0,parityChecks=0,parityFamilies=0;
 function test(F,n,parity=false){
  let D=build(F,n), restricted=D.E.filter(c=>!c.some(l=>l>n)).map(c=>c.filter(l=>Math.abs(l)<=n));
  if(JSON.stringify(restricted.map(key).sort())!==JSON.stringify(F.map(key).sort()))throw Error("restriction");restrictionChecks++;
  let numSat=0;for(let z=0;z<2**n;z++){let a=Array(n+1).fill(false);for(let i=1;i<=n;i++)a[i]=Boolean(z&2**(i-1));const f=F.every(c=>sat(c,a));numSat+=f;a[D.g]=true;for(let j=0;j<F.length;j++)a[D.leaves[j]]=sat(F[j],a);for(const [t,l,r] of D.nodes)a[t]=a[l]&&a[r];if(D.E.every(c=>sat(c,a))!==f)throw Error("semantics");assignmentChecks++;if(parity)parityChecks++;}
  let src=derive(F,n);if((src.end!==undefined)!==(numSat===0))throw Error("DP");if(src.end!==undefined){verify(src.P,F,src.end);liftedLines+=lift(F,n,D,src);unsat++;}formulas++;
 }
 for(let n=0;n<=2;n++){let clauses=[];for(let c=0;c<3**n;c++){let v=c,ls=[];for(let j=1;j<=n;j++){let d=v%3;v=Math.floor(v/3);if(d)ls.push(d===1?j:-j);}clauses.push(ls);}for(let mask=0;mask<2**clauses.length;mask++)test(clauses.filter((_,i)=>mask&2**i),n);}
 for(const [v,edges] of [[3,[[0,1],[1,2],[2,0]]],[4,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],[6,[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3],[1,4],[2,5]]]]){
  for(let odd=0;odd<2;odd++){let F=[];for(let u=0;u<v;u++){let inc=edges.flatMap((e,j)=>e.includes(u)?[j+1]:[]);let charge=odd&&u===0?1:0;for(let a=0;a<2**inc.length;a++){let p=0;for(let j=0;j<inc.length;j++)p^=(a>>j)&1;if(p!==charge)F.push(inc.map((x,j)=>(a>>j)&1?-x:x));}}test(F,edges.length,true);parityFamilies++;}
 }
 return {formulas,unsat,assignmentChecks,liftedLines,restrictionChecks,parityChecks,parityFamilies,discrepancies:0};
};
console.log(check());
