// Scoped affine tree-syndrome hull terminal; dependency tree-deficit.js pinned ad0927cc76f7dca834c63b41019ebb2677e6dcdc.
function affineTree(F,plan,cap=12){
 const P=plan(F), adj=F.map(()=>[]), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}, tag=(a,w)=>a.reduce((v,x,i)=>v|(BigInt(parity(x&w))<<BigInt(i)),0n);
 let reductions=0, rowVisits=0, sumMerges=0, maxDim=0, tags=0;
 for(const e of P.tree){adj[e.i].push({j:e.j,a:e.d.map(x=>x[0]),b:e.d.map(x=>x[1])});adj[e.j].push({j:e.i,a:e.d.map(x=>x[1]),b:e.d.map(x=>x[0])})}
 const insert=(B,x)=>{while(x){reductions++;let p=x.toString(2).length-1;if(!B.has(p)){B.set(p,x);return}x^=B.get(p)}};
 const merge=(h,g)=>{insert(h.B,h.a^g.a);for(const x of g.B.values())insert(h.B,x)};
 function visit(i,p,back){
  const kids=adj[i].filter(e=>e.j!==p).map(e=>[e,visit(e.j,i,e.b)]),table=new Map(),f=F[i];
  const local=P.extra.map(d=>(d>>BigInt(P.off[i]))&((1n<<BigInt(f.a.length))-1n));
  for(const w of f.s){rowVisits++;let a=tag(local,w),B=new Map(),ok=true;
   const options=kids.map(([e,T])=>T.get(tag(e.a,w)));if(options.some(x=>!x))continue;
   for(const h of options){sumMerges++;a^=h.a;for(const x of h.B.values())insert(B,x)}
   const t=tag(back,w),h={a,B};if(table.has(t))merge(table.get(t),h);else table.set(t,h)
  }
  for(const h of table.values())maxDim=Math.max(maxDim,h.B.size);tags+=table.size;return table
 }
 if(!F.length)return {decision:"SAT",k:0,maxDim:0,rootDim:0};
 const root=visit(0,-1,[]).get(0n);
 let possible=!!root;if(root){let x=root.a;while(x){let p=x.toString(2).length-1;if(!root.B.has(p)){possible=false;break}x^=root.B.get(p)}}
 const info={k:P.k,rootDim:root?root.B.size:null,maxDim,tags,rowVisits,reductions,sumMerges};
 if(!possible)return {...info,decision:"UNSAT",method:"affine-exclusion"};
 if(maxDim>cap)return {...info,decision:"UNKNOWN",method:"dimension-cap"};
 // Exact pass: every nonempty tag hull has dimension <= cap. For a viable local row
 // any prefix sum injects into the final sum by choosing fixed words from remaining kids.
 let transitions=0,peak=0;
 function exact(i,p,back){
  const kids=adj[i].filter(e=>e.j!==p).map(e=>[e,exact(e.j,i,e.b)]),f=F[i],table=new Map();
  const local=P.extra.map(d=>(d>>BigInt(P.off[i]))&((1n<<BigInt(f.a.length))-1n));
  for(const w of f.s){
   const opts=kids.map(([e,T])=>T.get(tag(e.a,w)));if(opts.some(x=>!x))continue;
   let S=new Map([[tag(local,w),w<<BigInt(P.off[i])]]);
   for(const R of opts){let next=new Map();for(const [u,x] of S)for(const [v,y] of R){transitions++;if(!next.has(u^v))next.set(u^v,x^y)}S=next}
   const t=tag(back,w);if(!table.has(t))table.set(t,new Map());const T=table.get(t);
   for(const [u,x] of S)if(!T.has(u))T.set(u,x);
   peak=Math.max(peak,T.size,S.size);if(peak>2**cap)throw Error("hull bound failed");
  }return table
 }
 const w=exact(0,-1,[]).get(0n)?.get(0n);
 if(w===undefined)return {...info,decision:"UNSAT",method:"exact",transitions,peak};
 // Verify all dependencies and local words, enough for ambient solvability.
 const rows=F.flatMap(f=>f.a),eq=new Map();for(let i=0;i<rows.length;i++){let a=rows[i],b=Number((w>>BigInt(i))&1n);while(a){let p=a.toString(2).length-1;if(!eq.has(p)){eq.set(p,[a,b]);break}const [u,v]=eq.get(p);a^=u;b^=v}if(!a&&b)throw Error("inconsistent witness")}
 let x=0n;for(const p of [...eq.keys()].sort((a,b)=>a-b)){const [a,b]=eq.get(p);if(parity(a&x)!==b)x^=1n<<BigInt(p)}if(!F.every(f=>f.s.includes(tag(f.a,x))))throw Error("witness failed");
 return {...info,decision:"SAT",method:"exact",transitions,peak,witness:x.toString(16)}
}
function tests(plan){
 let seed=491071,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},tag=(a,x)=>a.reduce((v,u,i)=>v|(BigInt(parity(u&x))<<BigInt(i)),0n);
 let counts={SAT:0,UNSAT:0,errors:0,affineRejected:0,exactRejected:0,maxDim:0};
 for(let t=0;t<300;t++){let n=3+rand(5),F=[];for(let j=0;j<2+rand(6);j++){let scope=new Set();let m=1+rand(Math.min(3,n));while(scope.size<m)scope.add(rand(n));let a=[...scope].map(i=>1n<<BigInt(i)),s=[];for(let w=0;w<2**a.length;w++)if(rand(11)<5)s.push(BigInt(w));F.push({a,s})}let want="UNSAT";for(let x=0;x<2**n;x++)if(F.every(f=>f.s.includes(tag(f.a,BigInt(x))))){want="SAT";break}
 let z=affineTree(F,plan,30);counts[want]++;if(z.decision!==want)counts.errors++;if(z.method==="affine-exclusion")counts.affineRejected++;if(z.method==="exact"&&z.decision==="UNSAT")counts.exactRejected++;counts.maxDim=Math.max(counts.maxDim,z.maxDim)}
 let growth=[];for(const n of [4,8,16,32,64,128]){let pair=[];for(const bad of [false,true]){let F=[];for(let j=0;j<n;j++)for(let i=0;i<3;i++){let a=[1n,1n<<BigInt(1+3*j+i),1n<<BigInt(1+3*j+(i+1)%3)],s=[];for(let w=0;w<8;w++)if(parity(BigInt(w)&6n)===Number(bad&&j===n-1&&i===2))s.push(BigInt(w));F.push({a,s})}let z=affineTree(F,plan);if(z.decision!==(bad?"UNSAT":"SAT"))throw Error("growth");pair.push(z)}growth.push({n,pair})}return {counts,growth};
}
module.exports={affineTree,tests};
if(require.main===module) console.log(JSON.stringify(tests(require('./tree-deficit.js').plan),null,2));
