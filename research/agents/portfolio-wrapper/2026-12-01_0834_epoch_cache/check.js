// Exact semantic checker; JS Map is not a deterministic worst-case bit-cost implementation.
const benchmark={"id":"RANDOM-3CNF-40","level":"primary","nvars":40,"nclauses":184,"encoded_bits_ascii":17480,"checksum_fnv1a32":"ccc3bf0c","source":{"generator":"32-bit LCG, initial state 0x9e3779b9 XOR n; high-bit sampling; exact stored clauses authoritative","trial":0,"clause_density":"ceil(4.6*n)/n"},"reference_proof":"Complete binary branching tree. At every node run deterministic ordered unit propagation to fixed point; each leaf records first contradictory original clause ID. Replay verified.","dimacs":"p cnf 40 184\n-11 -30 -38 0\n27 29 -36 0\n16 20 31 0\n16 19 -31 0\n6 -9 40 0\n-7 33 -38 0\n-2 21 36 0\n-12 33 37 0\n-20 22 -27 0\n7 -14 33 0\n20 -24 27 0\n-16 -27 -31 0\n-6 -14 -19 0\n10 22 23 0\n8 -13 28 0\n-24 -26 27 0\n-5 14 -27 0\n17 -27 -30 0\n-14 21 25 0\n-2 -21 -27 0\n1 -13 25 0\n-9 -33 39 0\n-10 -24 32 0\n22 37 -39 0\n-25 -26 40 0\n1 -5 -21 0\n5 -28 35 0\n6 23 32 0\n24 26 32 0\n-7 -20 -21 0\n-16 -20 21 0\n18 -23 -35 0\n1 27 33 0\n8 -21 -34 0\n-13 26 33 0\n-8 26 -27 0\n-11 -12 18 0\n-5 -12 -25 0\n12 -19 -20 0\n-3 -9 -37 0\n5 20 -40 0\n-3 25 -30 0\n23 -27 35 0\n-1 -28 37 0\n1 5 34 0\n2 4 -32 0\n-3 -16 -34 0\n-12 -27 -32 0\n6 17 -32 0\n-4 -25 -27 0\n13 21 25 0\n3 -5 -28 0\n-20 -28 37 0\n-31 36 -37 0\n-16 -23 -33 0\n6 10 -32 0\n-19 22 24 0\n-6 -18 23 0\n-3 22 26 0\n8 18 -40 0\n34 36 -38 0\n1 2 -34 0\n4 -20 -23 0\n-14 28 32 0\n4 -15 -23 0\n20 32 -38 0\n-9 -27 -30 0\n-18 20 24 0\n-2 -28 31 0\n8 18 27 0\n-7 -25 27 0\n-25 28 37 0\n2 17 -36 0\n12 15 -16 0\n14 20 26 0\n-9 10 12 0\n14 22 -23 0\n1 8 -23 0\n-19 -22 33 0\n7 -30 38 0\n1 5 -8 0\n22 38 39 0\n21 22 -25 0\n-16 28 30 0\n-8 -28 31 0\n-5 14 -33 0\n-18 -38 -39 0\n3 -13 28 0\n3 5 -20 0\n9 17 -28 0\n7 8 30 0\n-4 14 38 0\n27 30 -38 0\n8 -14 -21 0\n10 21 -32 0\n-5 21 -28 0\n-32 33 37 0\n-5 -7 -16 0\n-4 -12 -35 0\n-7 24 26 0\n-3 7 -16 0\n-1 9 -31 0\n-11 -33 39 0\n15 26 35 0\n-21 25 32 0\n-17 21 29 0\n5 12 36 0\n-7 -13 -14 0\n-20 22 29 0\n-1 7 17 0\n12 37 39 0\n19 31 -32 0\n-4 9 28 0\n2 -9 34 0\n5 -7 9 0\n22 -25 -36 0\n-3 -13 -24 0\n-24 31 -37 0\n12 -19 -39 0\n-8 26 -37 0\n-12 -15 22 0\n-3 18 -40 0\n-2 26 -37 0\n-19 -28 40 0\n-6 14 34 0\n-11 20 34 0\n20 -29 -30 0\n-2 9 -38 0\n-4 -6 -11 0\n-9 -10 -39 0\n-7 16 26 0\n-6 21 35 0\n-4 16 -37 0\n1 24 -27 0\n-15 -16 -20 0\n5 -19 -22 0\n5 24 -26 0\n-26 -31 -39 0\n-6 14 -31 0\n-18 29 33 0\n22 25 33 0\n-31 32 35 0\n-6 -17 31 0\n4 22 -37 0\n8 17 18 0\n-16 -25 -28 0\n-1 -28 -30 0\n12 30 32 0\n-8 -26 -29 0\n-15 27 -39 0\n-5 -30 -32 0\n11 18 -33 0\n-15 17 20 0\n-18 -20 -28 0\n4 6 29 0\n3 23 -32 0\n-14 18 30 0\n3 -10 18 0\n-4 6 -29 0\n5 15 -30 0\n-24 32 38 0\n1 9 39 0\n-4 24 -25 0\n7 25 38 0\n3 -10 39 0\n-16 -17 -32 0\n27 35 -40 0\n-24 29 30 0\n1 -34 -38 0\n-7 16 35 0\n-4 9 -24 0\n13 15 -30 0\n29 -30 -39 0\n-3 14 -19 0\n18 25 32 0\n-6 -16 -40 0\n-8 13 24 0\n-24 -34 39 0\n26 36 39 0\n-7 -31 -38 0\n23 26 27 0\n9 -18 -39 0\n-6 -11 -21 0\n9 -17 -18 0\n","reference_tree":{"split":27,"positive":{"split":32,"positive":{"split":5,"positive":{"split":16,"positive":{"conflict":96},"negative":{"split":9,"positive":{"conflict":97},"negative":{"conflict":112}}},"negative":{"split":20,"positive":{"conflict":12},"negative":{"split":9,"positive":{"conflict":97},"negative":{"split":25,"positive":{"conflict":106},"negative":{"conflict":4}}}}},"negative":{"split":20,"positive":{"split":28,"positive":{"split":5,"positive":{"conflict":94},"negative":{"conflict":118}},"negative":{"split":9,"positive":{"conflict":29},"negative":{"conflict":36}}},"negative":{"conflict":148}}},"negative":{"split":32,"positive":{"split":5,"positive":{"split":16,"positive":{"conflict":164},"negative":{"split":18,"positive":{"split":26,"positive":{"split":6,"positive":{"conflict":30},"negative":{"conflict":97}},"negative":{"conflict":4}},"negative":{"conflict":112}}},"negative":{"split":20,"positive":{"split":7,"positive":{"conflict":16},"negative":{"split":39,"positive":{"split":37,"positive":{"conflict":137},"negative":{"conflict":72}},"negative":{"split":4,"positive":{"conflict":22},"negative":{"conflict":137}}}},"negative":{"conflict":80}}},"negative":{"split":20,"positive":{"split":28,"positive":{"conflict":54},"negative":{"split":39,"positive":{"split":7,"positive":{"conflict":149},"negative":{"split":18,"positive":{"conflict":38},"negative":{"conflict":38}}},"negative":{"split":7,"positive":{"conflict":149},"negative":{"split":22,"positive":{"split":6,"positive":{"conflict":33},"negative":{"conflict":32}},"negative":{"conflict":149}}}}},"negative":{"conflict":148}}}},"reference_execution":{"search_nodes":63,"clause_scans":21194,"verified_nodes":63}};
function checker(benchmark){
 let seed=20261201; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 class Tree{
  constructor(a){this.cap=a.length;this.nodes=[];this.intern=new Map();this.cache=new Map();this.root=this.build(a,0,a.length)}
  node(k,x){if(this.intern.has(k))return this.intern.get(k);let id=this.nodes.length;this.nodes.push(x);this.intern.set(k,id);return id}
  leaf(x){return this.node("L:"+x,[x])}
  join(h,l,r){return this.node(`${h}:${l}:${r}`,[l,r])}
  build(a,l,r){if(r-l===1)return this.leaf(a[l]);let m=(l+r)/2;return this.join(r-l,this.build(a,l,m),this.build(a,m,r))}
  edit(id,l,r,i,x){if(r-l===1)return this.leaf(x);let m=(l+r)/2,[a,b]=this.nodes[id];return i<m?this.join(r-l,this.edit(a,l,m,i,x),b):this.join(r-l,a,this.edit(b,m,r,i,x))}
  zero(h){if(h===1)return this.leaf(0);let z=this.zero(h/2);return this.join(h,z,z)}
  prefix(id,l,r,k){if(k>=r)return id;if(k<=l)return this.zero(r-l);let m=(l+r)/2,[a,b]=this.nodes[id];return this.join(r-l,this.prefix(a,l,m,k),this.prefix(b,m,r,k))}
  materialize(id,h,out){if(h===1){out.push(this.nodes[id][0]);return}let [a,b]=this.nodes[id];this.materialize(a,h/2,out);this.materialize(b,h/2,out)}
 }
 function run(cap,H,initial,ops,oracle){
  let bytes=Array(cap).fill(0);for(let i=0;i<initial.length;i++)bytes[i]=initial.charCodeAt(i);
  let tree=new Tree(bytes),ticks=0,hits=0,misses=0,peak=0,epochs=1,calls=0,sat=0,weighted=0,uniqueWeighted=0;
  for(let op of ops){
   if(ticks&&ticks%H===0){peak=Math.max(peak,tree.nodes.length);tree=new Tree(bytes);epochs++}
   ticks++;
   if(op[0]==="w"){let [,i,x]=op;bytes[i]=x;tree.root=tree.edit(tree.root,0,cap,i,x);continue}
   let k=op[1],id=tree.prefix(tree.root,0,cap,k),key=k+":"+id,actual=bytes.slice(0,k).map(x=>String.fromCharCode(x)).join(""),out=[];
   tree.materialize(id,cap,out);if(out.slice(0,k).some((x,i)=>x!==bytes[i])||out.slice(k).some(x=>x!==0))throw Error("snapshot");
   let expected=oracle(actual);calls++;weighted+=1+k;
   if(tree.cache.has(key)){hits++;if(tree.cache.get(key)!==expected)throw Error("cache collision")}
   else {misses++;uniqueWeighted+=1+k;tree.cache.set(key,expected)}
   if(expected)sat++;
   // independent exact dictionary on materialized string detects false misses too
   if(!tree.exact)tree.exact=new Map();
   if(tree.exact.has(actual)!== (tree.cache.get(key)===expected && tree.exact.has(actual)))throw Error("reference");
   if(tree.exact.has(actual)&&tree.exact.get(actual)!==key)throw Error("noncanonical");
   tree.exact.set(actual,key);
  }
  peak=Math.max(peak,tree.nodes.length);return {calls,hits,misses,epochs,peakNodes:peak,sat,weighted,uniqueWeighted,ticks}
 }
 let randomOps=[],cap=128;for(let i=0;i<20000;i++){if(rnd(4)===0)randomOps.push(["w",rnd(cap),rnd(8)]);else randomOps.push(["q",rnd(cap+1)])}
 let random=run(cap,256,"",randomOps,s=>[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%2===1);
 function prism(t){let cs=[];for(let i=0;i<t;i++)for(let j=0;j<6;j++)cs.push([6*i+1+(j+5)%6,6*i+1+j,6*i+1+(j+1)%6]);for(let i=0;i<t-1;i++){let a=6*i+1,b=6*(i+1)+1,x=cs[6*i+1],y=cs[6*(i+1)+5];x[x.indexOf(a)]=b;y[y.indexOf(b)]=a}return cs.flatMap(([a,b,c])=>[[a,b,c],[-a,-b],[-a,-c],[-b,-c]])}
 function pins(n,cs,steps,repeat){
  let base=JSON.stringify({n,cs})+"|",s=base+"0".repeat(n),cap=1;while(cap<s.length)cap*=2;
  let ops=[],prev=0;for(let i=0;i<steps;i++){let g=i^(i>>1);if(i){let bit=31-Math.clz32(prev^g);ops.push(["w",base.length+bit,(g>>bit&1)?49:48])}prev=g;for(let r=0;r<repeat;r++)ops.push(["q",s.length])}
  let oracle=q=>{let [a,p]=q.split("|"),{n,cs}=JSON.parse(a);if(p.length!==n)throw Error("pin");return cs.every(c=>c.some(l=> (p[Math.abs(l)-1]==="1")===(l>0)))};
  return run(cap,cap*2,s,ops,oracle)
 }
 let p6=pins(6,prism(1),64,1),p12=pins(12,prism(2),4096,1),repeat=pins(6,prism(1),64,8);
 if(p6.sat!==3||p12.sat!==5||repeat.sat!==24||p12.hits!==0)throw Error(JSON.stringify({p6,p12,repeat}));
 let cs=benchmark.dimacs.trim().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));
 let visits=0;function dpll(cs){visits++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let freq=new Map();for(let c of cs)for(let l of c)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll(cs.concat([[v]]))||dpll(cs.concat([[-v]]))}
 if(dpll(cs))throw Error("RANDOM40 SAT");let hash=2166136261;for(let c of benchmark.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;if(hash.toString(16)!==benchmark.checksum_fnv1a32||8*benchmark.dimacs.length!==benchmark.encoded_bits_ascii)throw Error("source");
 let r40=pins(40,cs,512,4);if(r40.sat!==0)throw Error("RANDOM40 pin SAT");
 return {random,p6,p12,repeat,r40,dpllVisits:visits,sourceBits:benchmark.encoded_bits_ascii,fnv:hash.toString(16)}
}
console.log(JSON.stringify(checker(benchmark),null,2));
