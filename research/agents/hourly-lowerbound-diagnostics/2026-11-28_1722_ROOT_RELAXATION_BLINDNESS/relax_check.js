// Root-relaxation obstruction checker (STRICT-EB4-v1). Usage: node relax_check.js compile.js benchmarks.json registry.json [ID...]
const fs=require("node:fs"),crypto=require("node:crypto");
const [cpath,bpath,rpath,...ids]=process.argv.slice(2);
const src=fs.readFileSync(cpath,"utf8").split("\n").filter(l=>!/^if\(process|^else \{const b/.test(l)).join("\n");
const compile=new Function("require","process",src+"\nreturn compile;")(require,process);
const B=JSON.parse(fs.readFileSync(bpath,"utf8")),R=JSON.parse(fs.readFileSync(rpath,"utf8"));
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
// Verify every native constraint for port values val[p] under relaxation mode:
//  Z : E ports equal; edge s=0 -> equal, s=1 -> sum 1; B ports sum to 2   (integer linear relaxation)
//  F2: same equations mod 2 (B -> even parity = affine hull of weight-2 words)
function check(net,val,mod){let bad=0;const m=x=>mod?((x%mod)+mod)%mod:x;
 net.types.forEach((t,v)=>{const p=[0,1,2,3].map(i=>val[4*v+i]);
  if(t==="E"){if(!p.every(x=>m(x-p[0])===0))bad++}else if(m(p.reduce((a,b)=>a+b,0)-2)!==0)bad++});
 for(const [a,b,s] of net.edges)if(m(s?val[a]+val[b]-1:val[a]-val[b])!==0)bad++;return bad}
// Integer witness from ANY (not necessarily satisfying) assignment x: literal ports Boolean,
// slack w = 2 - (l1+l2+l3) in {-1,0,1,2}; f, z arbitrary Boolean. Propagated along signed equality tree.
function witness(G,x){const net=G.network,map=G.source_map,F=map.ternary_clauses,n=4*net.types.length;
 const varval={};const lit=l=>{const v=x[Math.abs(l)]??0;return l<0?1-v:v};
 const val=new Array(n).fill(null);
 // clause B vertices are created in order; reconstruct their ports by provenance
 let bi=0;const prov=map.vertex_provenance;
 net.types.forEach((t,v)=>{if(t!=="B")return;const [,, i,j]=prov[v];const [a,b,c]=F[i];const z=0;
  const L=j===0?[lit(a),lit(b),z]:[1-z,lit(c),0];const w=2-(L[0]+L[1]+L[2]);
  [...L,w].forEach((q,k)=>val[4*v+k]=q);bi++});
 // propagate through E vertices and edges (graph of equalities / complements) by BFS
 const adj=Array.from({length:n},()=>[]);for(const [a,b,s] of net.edges){adj[a].push([b,s]);adj[b].push([a,s])}
 net.types.forEach((t,v)=>{if(t==="E")for(let i=1;i<4;i++){adj[4*v].push([4*v+i,0]);adj[4*v+i].push([4*v,0])}});
 const q=[];for(let p=0;p<n;p++)if(val[p]!==null)q.push(p);
 while(q.length){const p=q.pop();for(const [r,s] of adj[p])if(val[r]===null){val[r]=s?1-val[p]:val[p];q.push(r)}}
 return val.map(v=>v??0)}
const out=[];
for(const inst of B.instances.filter(z=>!ids.length||ids.includes(z.id))){
 const G=compile(inst),s=JSON.stringify(G.network)+"\n",h=sha(s),reg=R.instances.find(r=>r.source_cnf&&r.source_cnf.alias===inst.id);
 const auth=reg?(reg.sha256===h&&reg.N_bits===s.length*8):null;
 const half=check(G.network,new Array(4*G.network.types.length).fill(0.5),0);
 const res={id:inst.id,sha256:h,N_bits:s.length*8,registry_match:auth,vertices:G.network.types.length,half_point_violations:half};
 for(const [name,x] of [["all_false",{}],["all_true",Object.fromEntries(Array.from({length:inst.nvars+1},(_,i)=>[i,1]))]]){
  const w=witness(G,x);res[name]={Z:check(G.network,w,0),F2:check(G.network,w,2),F3:check(G.network,w,3),
   range:[w.reduce((a,b)=>Math.min(a,b)),w.reduce((a,b)=>Math.max(a,b))],boolean_violations:check(G.network,w.map(v=>v<0||v>1?NaN:v),0)}}
 out.push(res);console.error(inst.id,"done")}
console.log(JSON.stringify(out,null,1));
