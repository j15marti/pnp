'use strict';
// node check.js /path/to/pinned/benchmarks.json
function run(corpus){
 let seed=0x219ad442,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 function assert(x,s){if(!x)throw Error(s);}
 function adj(n,E,rev=false){let A=Array.from({length:n},()=>[]);for(let [a,b] of E)A[rev?b:a].push(rev?a:b);return A;}
 function reach(A,s){let v=new Uint8Array(A.length),q=[s];v[s]=1;for(let i=0;i<q.length;i++)for(let j of A[q[i]])if(!v[j]){v[j]=1;q.push(j);}return v;}
 function evalG(G,x){return !!reach(adj(G.n,G.E.filter(e=>!e[2]||((e[2]>0)===!!x[Math.abs(e[2])-1]))),G.s)[G.t];}
 function qbf(G,Q){let x=new Uint8Array(Q.length);function rec(i){if(i===Q.length)return evalG(G,x);x[i]=0;let a=rec(i+1);x[i]=1;let b=rec(i+1);return Q[i]==="E"?a||b:a&&b;}return rec(0);}
 function reduce(G,Q,promote=true,fast=false){
  let E=G.E.map(e=>e.slice()),q=Q.slice(),n=G.n,s=G.s,t=G.t,st={trim:0,bypass:0,pure:0,promote:0,passes:0};let F=adj(n,E.filter(e=>!e[2]));let R=fast?Array.from({length:n},(_,u)=>reach(F,u)):null;
  function insert(a,b){F[a].push(b);if(R)for(let u=0;u<n;u++)if(R[u][a]&&!R[u][b]){let row=R[u],todo=[b];row[b]=1;for(let i=0;i<todo.length;i++)for(let v of F[todo[i]])if(!row[v]){row[v]=1;todo.push(v);}}}
  function close(){let changed=true;while(changed){st.passes++;changed=false;
   let A=adj(n,E),B=adj(n,E,true),from=reach(A,s),to=reach(B,t);
   if(!from[t])return false;if((R?R[s]:reach(F,s))[t])return true;
   let D=new Map();E=E.filter(e=>{if(!e[2])return true;let [a,b]=e;if(!from[a]||!to[b]){st.trim++;changed=true;return false;}let row=R?R[a]:D.get(a);if(!row){row=reach(F,a);D.set(a,row);}if(row[b]){st.bypass++;changed=true;return false;}return true;});
   let signs=new Uint8Array(q.length);for(let e of E)if(e[2])signs[Math.abs(e[2])-1]|=e[2]>0?1:2;
   let pins=new Map();for(let i=0;i<q.length;i++)if(q[i]&&signs[i]!==3){let want=signs[i]===1;let val=q[i]==="E"?want:!want;pins.set(i,val);q[i]=null;st.pure++;changed=true;}
   E=E.filter(e=>{if(!e[2]||!pins.has(Math.abs(e[2])-1))return true;if(pins.get(Math.abs(e[2])-1)===(e[2]>0)){insert(e[0],e[1]);e[2]=0;return true;}return false;});
  }return null;}
  function constant(v){return {G:{n:2,s:0,t:1,E:v?[[0,1,0]]:[]},Q:[],st,h:0,g:0};}
  let c=close();if(c!==null)return constant(c);
  if(promote){let end=q.length-1;while(end>=0&&!q[end])end--;if(q[end]==="E"){
   let start=end;while(start>=0&&q[start]!=="A")start--;let pairs=new Map();for(let e of E)if(e[2]&&Math.abs(e[2])-1>start){let j=Math.abs(e[2])-1;if(!pairs.has(j))pairs.set(j,[]);pairs.get(j).push(e);}
   let A=adj(n,E),take=new Set();for(let [j,L] of pairs)if(L.length===2&&L[0][2]===-L[1][2]){let a=L[0],b=L[1];if(!reach(A,a[1])[b[0]]&&!reach(A,b[1])[a[0]]){take.add(j);q[j]=null;st.promote++;}}
   for(let e of E)if(e[2]&&take.has(Math.abs(e[2])-1)){insert(e[0],e[1]);e[2]=0;}
   c=close();if(c!==null)return constant(c);
  }}
  let live=E.filter(e=>e[2]),ids=[...new Set([s,t,...live.flatMap(e=>e.slice(0,2))])],mp=new Map(ids.map((v,i)=>[v,i])),labs=q.map((v,i)=>v?i:-1).filter(i=>i>=0),lm=new Map(labs.map((v,i)=>[v,i+1])),out=[];
  for(let u of ids){let r=R?R[u]:reach(F,u);for(let v of ids)if(u!==v&&r[v])out.push([mp.get(u),mp.get(v),0]);}
  for(let [u,v,l] of live)out.push([mp.get(u),mp.get(v),Math.sign(l)*lm.get(Math.abs(l)-1)]);
  return {G:{n:ids.length,s:mp.get(s),t:mp.get(t),E:out},Q:labs.map(i=>q[i]),st,h:live.length,g:labs.length};
 }
 // PSM series/parallel adapter; each signed arc is a single literal. zero is fixed.
 function paired(C,n){let V=0,E=[],fresh=()=>V++,lit=l=>{let a=fresh(),b=fresh();E.push([a,b,l]);return [a,b];},all=L=>{if(!L.length)return lit(0);for(let i=1;i<L.length;i++)E.push([L[i-1][1],L[i][0],0]);return [L[0][0],L[L.length-1][1]];},any=L=>{let a=fresh(),b=fresh();for(let [u,v] of L)E.push([a,u,0],[v,b,0]);return [a,b];};
 let neg=Array.from({length:n},()=>[]),pos=Array.from({length:n},()=>[]),j=n,cs=[];
 for(let Cj of C){let L=[];for(let l of Cj){let v=++j;L.push(v);(l>0?pos:neg)[Math.abs(l)-1].push(v);}cs.push(L);}
 let gs=[];for(let i=0;i<n;i++)gs.push(any([all([lit(i+1),...neg[i].map(v=>lit(-v))]),all([lit(-i-1),...pos[i].map(v=>lit(-v))])]));
 let [s,t]=all([...gs,...cs.map(L=>any(L.map(lit)))]);return {G:{n:V,E,s,t},Q:Array(j).fill("E")};
 }
 function dpll(C,n){let calls=0;function rec(A){calls++;while(true){if(A.some(c=>!c.length))return false;if(!A.length)return true;let u=A.find(c=>c.length===1);if(!u)break;A=A.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]));}let v=A.reduce((a,b)=>a.length<=b.length?a:b)[0];return rec([...A,[v]])||rec([...A,[-v]]);}return {sat:rec(C),calls};}
 function parse(d){return d.trim().split(/\n/).filter(x=>!x.startsWith("p")&&!x.startsWith("c")).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));}
 function counts(C,n){let z=0;for(let a=0;a<2**n;a++)if(C.every(c=>c.some(l=>!!(a&(1<<(Math.abs(l)-1)))===(l>0))))z++;return z;}
 let stat={random:0,strict:0,promotions:0,fastComparisons:0,mixed:0,constructed:[],bench:[]};
 for(let iter=0;iter<1600;iter++){let n=3+rand(7),d=1+rand(5),Q=Array.from({length:d},()=>rand(8)<4?"E":"A"),E=[];for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(rand(100)<40){let l=rand(4)?(1+rand(d))*(rand(16)<8?1:-1):0;E.push([a,b,l]);}let G={n,E,s:0,t:n-1},r=reduce(G,Q,true,false),v=qbf(G,Q);assert(v===qbf(r.G,r.Q),"random semantic mismatch");stat.random++;if(Q.includes("A")&&Q.includes("E"))stat.mixed++;if(r.g<d)stat.strict++;stat.promotions+=r.st.promote;let f=reduce(G,Q,true,true);assert(JSON.stringify(f)===JSON.stringify(r),"fast differs");stat.fastComparisons++;}
 // Exhaust all assignments/prefixes of selected small parallel gadget networks.
 for(let i=0;i<200;i++){let d=2+rand(3),C=Array.from({length:1+rand(3)},()=>Array.from({length:1+rand(2)},()=> (1+rand(d))*(rand(16)<8?1:-1)));let p=paired(C,d);if(p.Q.length>10)continue;let Q=p.Q.map((_,j)=>j<d&&rand(16)<8?"A":"E");let rr=reduce(p.G,Q);assert(qbf(p.G,Q)===qbf(rr.G,rr.Q),"paired mismatch");stat.random++;stat.promotions+=rr.st.promote;}
 // Explicit quantifier counterexample: x=y, existential x before universal y.
 let G={n:4,s:0,t:3,E:[[0,1,1],[1,3,2],[0,2,-1],[2,3,-2]]};
 let a=reduce(G,["E","A"]),b=reduce(G,["A","E"]);
 assert(!qbf(G,["E","A"])&&qbf(G,["A","E"])&&!qbf(a.G,a.Q)&&qbf(b.G,b.Q),"causal mismatch");
 stat.constructed.push({name:"equality",EA:false,AE:true,EAremaining:a.g,AEremaining:b.g});
 for(let m of [8,32,128,512]){let E=[],n=m+4;for(let i=0;i<m;i++)E.push([i,i+1,0],[i,i+1,i+1]);E.push([m,m+1,m+1],[m+1,m+3,m+2],[m,m+2,-(m+1)],[m+2,m+3,-(m+2)]);let Q=Array(m).fill("A").concat(["A","E"]);let G={n,E,s:0,t:m+3},r=reduce(G,Q);assert(qbf(r.G,r.Q),"padding result");stat.constructed.push({name:"free bypass padding",m,originalArcs:E.length,remaining:r.g,arcs:r.G.E.length,st:r.st});}
 for(let n of [4,6,8,10,12]){let C=[];for(let i=0;i<n;i++){let L=[(i+n-1)%n+1,i+1,(i+1)%n+1];C.push(L,[-L[0],-L[1]],[-L[0],-L[2]],[-L[1],-L[2]]);}let p=paired(C,n),r=reduce(p.G,p.Q);let count=counts(C,n);assert((count>0)===(n%3===0),"count");stat.bench.push({name:"PCM"+n,count,sourceVars:n,selectors:p.Q.length,arcs:p.G.E.length,residual:r.g,kernelArcs:r.G.E.length,h:r.h,st:r.st});}
 let R=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let fnv=2166136261;for(let c of R.dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;assert(fnv.toString(16).padStart(8,"0")===R.checksum_fnv1a32&&R.dimacs.length*8===R.encoded_bits_ascii,"corpus check");
 let C=parse(R.dimacs),d=dpll(C,R.nvars),p=paired(C,R.nvars),r=reduce(p.G,p.Q);
 assert(!d.sat,"source expected UNSAT");
 stat.bench.push({name:R.id,N:R.encoded_bits_ascii,FNV:R.checksum_fnv1a32,sourceDPLL:d,selectors:p.Q.length,arcs:p.G.E.length,residual:r.g,kernelArcs:r.G.E.length,h:r.h,st:r.st});
 return stat;
}
if(require.main===module) console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
