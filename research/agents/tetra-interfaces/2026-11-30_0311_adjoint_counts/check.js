function mainTests(manifest, commonSource){
 const assert=(ok,m)=>{if(!ok)throw Error(m)};
 function compile(F,n,widthCap=12,nodeCap=400000){
  const ops=[[-1,0,0],[-1,0,0],[-1,0,0]], incid=Array.from({length:n+1},()=>new Set()), buckets=Array.from({length:n+1},()=>new Set()), deg=new Int32Array(n+1), live=new Uint8Array(n+1).fill(1);let reads=0,score=0,w=0,done=0,root=1,min=0;
  for(let i=0;i<2*n;i++)ops.push([-1,0,0]);
  const weight=(v,b)=>3+2*(v-1)+b;
  function gate(op,a,b){if(op===1){if(!a||!b)return 0;if(a===1)return b;if(b===1)return a;}else{if(!a)return b;if(!b)return a;}if(ops.length>=nodeCap)throw Error("node cap");ops.push([op,a,b]);return ops.length-1}
  function add(s,t){let f={s,t};for(let v of s)incid[v].add(f);if(!s.length)root=gate(1,root,t[0]);}
  function scope(v){score++;let u=new Set([v]);for(let f of incid[v])for(let a of f.s){reads++;u.add(a)}return [...u].filter(a=>a!==v).sort((a,b)=>a-b)}
  try{
  for(let c of F){let s=c.map(Math.abs).sort((a,b)=>a-b);let t=Array.from({length:8},(_,j)=>c.some(l=>((j>>s.indexOf(Math.abs(l)))&1)===(l>0?1:0))?1:2);add(s,t)}
  for(let v=1;v<=n;v++){deg[v]=scope(v).length;buckets[deg[v]].add(v)}
  for(let step=0;step<n;step++){
   while(!buckets[min].size)min++;let v=buckets[min].values().next().value;buckets[min].delete(v);live[v]=0;
   let s=scope(v);w=Math.max(w,s.length);if(s.length>widthCap)throw Error("width cap");let fs=[...incid[v]],maps=fs.map(f=>f.s.map(a=>a===v?-1:s.indexOf(a)));let t=[];
   for(let j=0;j<2**s.length;j++){let p=[weight(v,0),weight(v,1)];for(let b=0;b<2;b++){for(let k=0;k<fs.length;k++){let idx=0;for(let l=0;l<maps[k].length;l++){let a=maps[k][l];idx|=(a===-1?b:(j>>a)&1)<<l;}reads++;p[b]=gate(1,p[b],fs[k].t[idx])}}t.push(gate(0,p[0],p[1]))}
   for(let f of fs)for(let a of f.s)incid[a].delete(f);add(s,t);done++;
   for(let a of s)if(live[a]){buckets[deg[a]].delete(a);deg[a]=scope(a).length;buckets[deg[a]].add(a);min=Math.min(min,deg[a]);}
  }
  return {ops,root,w,done,reads,score,n};
  }catch(e){return {unknown:e.message,w,done,reads,score,n,nodes:ops.length}}
 }
 function evaluate(c,K,pins=[]){
  let {ops,root,n}=c,L=ops.length, a=new Float64Array(L),b=new Float64Array(L),u=new Float64Array(L),v=new Float64Array(L);a[1]=1;b[2]=1;for(let i=3;i<3+2*n;i++)a[i]=1;for(let [i,x] of pins)a[3+2*(i-1)+(1-x)]=0;
  for(let i=3+2*n;i<L;i++){let [op,j,k]=ops[i];if(op===0){a[i]=Math.min(K,a[j]+a[k]);b[i]=Math.min(K,b[j]+b[k]);}else{a[i]=Math.min(K,a[j]*a[k]);b[i]=Math.min(K,a[j]*b[k]+b[j]*a[k]);}}
  u[root]=1;
  for(let i=L-1;i>=3+2*n;i--){let [op,j,k]=ops[i];if(op===0){u[j]=Math.min(K,u[j]+u[i]);v[j]=Math.min(K,v[j]+v[i]);u[k]=Math.min(K,u[k]+u[i]);v[k]=Math.min(K,v[k]+v[i]);}else{u[j]=Math.min(K,u[j]+u[i]*a[k]);v[j]=Math.min(K,v[j]+u[i]*b[k]+v[i]*a[k]);u[k]=Math.min(K,u[k]+u[i]*a[j]);v[k]=Math.min(K,v[k]+u[i]*b[j]+v[i]*a[j]);}}
  return {total:[a[root],b[root]],cells:Array.from({length:2*n},(_,j)=>[u[j+3],v[j+3]]),payload:32*L};
 }
 function brute(F,n,pins=[],K=2**n){let t=[0,0],cells=Array.from({length:2*n},()=>[0,0]);for(let x=0;x<2**n;x++){if(pins.some(([i,v])=>((x>>(i-1))&1)!==v))continue;let e=0;for(let c of F)if(c.every(l=>((x>>(Math.abs(l)-1))&1)!==(l>0?1:0)))e++;if(e>1)continue;t[e]=Math.min(K,t[e]+1);for(let i=0;i<n;i++){let j=2*i+((x>>i)&1);cells[j][e]=Math.min(K,cells[j][e]+1)}}return {total:t,cells}}
 function verify(F,n,c,K,pins){let a=evaluate(c,K,pins),b=brute(F,n,pins,K);assert(JSON.stringify(a.total)===JSON.stringify(b.total),"root");let count=0;for(let j=0;j<2*n;j++)if(!pins.some(([i])=>i===1+(j>>1))){assert(JSON.stringify(a.cells[j])===JSON.stringify(b.cells[j]),"derivative");count+=2}return count}
 function strict(F,n){let p=new Int32Array(n+1),q=new Int32Array(n+1);for(let c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c)(l>0?p:q)[Math.abs(l)]++;}for(let i=1;i<=n;i++)assert(p[i]===2&&q[i]===2,"balance")}
 let seed=31927;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function random(n){for(let tries=0;tries<20000;tries++){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3))return F;}throw Error("random generation cap")}
 function ring(g){let F=[];for(let i=0;i<g;i++){let a=3*i+1,b=a+1,c=a+2,d=3*((i+1)%g)+1;F.push([d,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}return F}
 let queries=0,checks=0,words=0,small=[],grow=[],common=[];
 for(let n of [3,6,9,12])for(let j=0;j<8;j++){let F=random(n);strict(F,n);let c=compile(F,n);assert(!c.unknown,"small cap");for(let K of [3,2**n]){checks+=verify(F,n,c,K,[]);queries++;words+=2**n;for(let i=1;i<=n;i++)for(let b=0;b<2;b++){checks+=verify(F,n,c,K,[[i,b]]);queries++;words+=2**n}}small.push({n,w:c.w,nodes:c.ops.length})}
 for(let g of [4,16,64,256,1024]){let n=3*g,F=ring(g);strict(F,n);let c=compile(F,n);assert(!c.unknown,"ring cap");let e=evaluate(c,n);if(g===4)checks+=verify(F,n,c,n,[]);for(let i=0;i<n;i++)for(let h=0;h<2;h++)assert(Math.min(n,e.cells[2*i][h]+e.cells[2*i+1][h])===e.total[h],"partition");grow.push({n,w:c.w,nodes:c.ops.length,root:e.total,payload:e.payload,reads:c.reads,score:c.score})}
 // Run prior SHA/witness verifier and callback only after authentication. This is reuse, not an independent hash implementation.
 if(manifest&&commonSource){
 const core=commonSource.split("const manifest=JSON.parse(require")[0].replace("receipts.push({active","onRoot(B,counter,row,F,ns);receipts.push({active");
 const onRoot=(B,n,row,F,ns)=>{strict(B,n);let c=compile(B,n,12,400000);let a={id:row.id,N:row.N,sha256:row.sha256,n,w:c.w,done:c.done,reads:c.reads,score:c.score};if(c.unknown){a.unknown=c.unknown;a.nodes=c.nodes;}else{let e=evaluate(c,n);for(let i=0;i<n;i++)for(let h=0;h<2;h++)assert(Math.min(n,e.cells[2*i][h]+e.cells[2*i+1][h])===e.total[h],"common partition");assert((e.total[0]>0)===(row.label==="SAT"),"reference decision");a.nodes=c.ops.length;a.root=e.total;a.payload=e.payload;a.unsaturated=e.cells.filter(x=>x[0]>0&&x[0]<n).length;a.pinCells=e.cells.length*2;}
 // source is separate; use its own n and cap; no multiplicity transfer.
 let s=compile(F,ns,12,400000);if(!s.unknown){let e=evaluate(s,ns);a.sourceRoot=e.total;assert((e.total[0]>0)===(row.label==="SAT"),"source decision")}else a.sourceUnknown=s.unknown;
 common.push(a)};
 const run=Function("onRoot",core+"\nreturn runCommon;")(onRoot);run(manifest);
 }
 return {queries,checks,words,small,grow,common};
}
const fs=require('fs'); console.log(JSON.stringify(mainTests(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null,process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):null),null,2));
