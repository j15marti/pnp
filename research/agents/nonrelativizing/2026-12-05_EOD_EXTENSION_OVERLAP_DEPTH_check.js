// EOD-2 exact finite certificate checker. Node.js, no dependencies.
function main(){
 const C=0; // sign constant +1
 let seed=20261205; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 function run(n,edges,charges){
  const m=edges.length, adj=Array.from({length:n},()=>[]);
  edges.forEach(([a,b],i)=>{adj[a].push(i);adj[b].push(i)});
  const delta=Math.max(...adj.map(a=>a.length)), bound=delta+5, scale=2**bound;
  const gates=new Map(), depth=new Map(), masks=new Map(), poly=new Map();
  for(let i=1;i<=m;i++){depth.set(i,0);masks.set(i,1n<<BigInt(i-1));}
  depth.set(0,0);masks.set(0,0n);
  let next=m+1, guardCount=0, maxSupport=0, originalGuards=0, localTerms=0;
  function node(a,b){if(!a)return b;if(!b)return a;const z=next++;gates.set(z,[a,b]);depth.set(z,1+Math.max(depth.get(a),depth.get(b)));masks.set(z,masks.get(a)^masks.get(b));return z;}
  function blank(l,r){if(r-l===1)return {z:0};const mid=(l+r)>>1;return {z:0,a:blank(l,mid),b:blank(mid,r)};}
  function update(t,l,r,e,diffs){if(r-l===1)return {z:t.z?0:e+1};let a=t.a,b=t.b;const mid=(l+r)>>1;let oldChild,newChild,shared;if(e<mid){oldChild=a.z;a=update(a,l,mid,e,diffs);newChild=a.z;shared=b.z;}else{oldChild=b.z;b=update(b,mid,r,e,diffs);newChild=b.z;shared=a.z;}const z=node(a.z,b.z);diffs.push([t.z,z,oldChild,newChild,shared]);return {z,a,b};}
  function add(k,v){const q=(poly.get(k)||0)+v;if(q)poly.set(k,q);else poly.delete(k);}
  function emit(ids, calc, provenance, weight){
   const vars=[...new Set(ids.filter(Boolean))];if(vars.length>bound)throw Error("support");
   localTerms++;
   for(let b=0;b<2**vars.length;b++){
    const signs=new Map(vars.map((v,i)=>[v,(b>>i)&1?-1:1]));const val=v=>v?signs.get(v):1;
    const c=calc(val)*weight/2;if(!c)continue;
    if(Math.abs(c)!==1)throw Error("coefficient");
    const src=provenance(val);if(!src)throw Error("provenance");
    if(src==="original")originalGuards++;
    guardCount++;maxSupport=Math.max(maxSupport,vars.length);
    // Independent Walsh expansion of each literal-conjunction guard.
    for(let s=0;s<2**vars.length;s++){let mask=0n,coeff=c*scale/(2**vars.length);for(let j=0;j<vars.length;j++)if((s>>j)&1){mask|=1n<<BigInt(vars[j]-1);coeff*=val(vars[j]);}add(mask,coeff);}
   }
  }
  function badGate(z,a,b,v){if(!gates.has(z))return false;const g=gates.get(z);if(!((g[0]===a&&g[1]===b)||(g[1]===a&&g[0]===b)))return false;return v(z)!==v(a)*v(b);}
  const future=Array(n);let s=1;for(let i=n-1;i>=0;i--){future[i]=s;s*=charges[i];}
  let size=1;while(size<m)size*=2;let tree=blank(0,size);
  for(let i=0;i<n;i++){
   const root0=tree.z, es=adj[i];
   for(let j=0;j<es.length;j++){
    const old=tree.z,diffs=[];tree=update(tree,0,size,es[j],diffs);
    const tail=es.slice(j+1).map(e=>e+1);
    for(const [u,v,a,b,c] of diffs){
     emit([u,v,a,b,c,old,...tail],get=>{let p=get(old);for(const t of tail)p*=get(t);return p*(get(u)*get(v)-get(a)*get(b));},
      get=>badGate(u,a,c,get)||badGate(v,b,c,get)?"extension":null,future[i]);
    }
   }
   emit([root0,...es.map(e=>e+1)],get=>get(root0)*(es.reduce((p,e)=>p*get(e+1),1)-charges[i]),get=>es.reduce((p,e)=>p*get(e+1),1)!==charges[i]?"original":null,future[i]);
  }
  if(tree.z!==0)throw Error("end root");
  const target=(1-s)/2;
  if((poly.get(0n)||0)!==target*scale||[...poly.keys()].some(k=>k!==0n))throw Error("identity");
  return {guards:guardCount,gates:gates.size,depth:Math.max(...depth.values()),maxSupport,originalGuards,localTerms};
 }
 let totals={cases:0,odd:0,even:0,guards:0,gates:0,depth:0,maxSupport:0,originalGuards:0,localTerms:0};
 for(let n=2;n<=15;n++)for(let rep=0;rep<8;rep++){
  const edges=[],deg=Array(n).fill(0),keys=new Set();
  function add(a,b){if(a>b)[a,b]=[b,a];if(a===b||deg[a]>=3||deg[b]>=3||keys.has(a+","+b))return;keys.add(a+","+b);edges.push([a,b]);deg[a]++;deg[b]++;}
  for(let i=1;i<n;i++)add(i-1,i);
  for(let j=0;j<3*n;j++)add(rnd(n),rnd(n));
  // shuffle edge indices to stress arbitrary tree positions
  for(let j=edges.length-1;j>0;j--){const k=rnd(j+1);[edges[j],edges[k]]=[edges[k],edges[j]];}
  const charge=Array.from({length:n},()=>rnd(2)?-1:1);const target=rep%4===0?1:-1;
  if(charge.reduce((a,b)=>a*b,1)!==target)charge[0]*=-1;
  const r=run(n,edges,charge);totals.cases++;totals[target===1?"even":"odd"]++;
  for(const k of ["guards","gates","originalGuards","localTerms"])totals[k]+=r[k];
  for(const k of ["depth","maxSupport"])totals[k]=Math.max(totals[k],r[k]);
 }
 return totals;
}
console.log(JSON.stringify(main(),null,2));
