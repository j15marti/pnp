// Finite semantic controls, not asymptotic proofs.
const results = (function check(){
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 const stats={profiles:0,rectangle:0,rigidPairs:0,decodes:0,queries:0,treeBags:0,treeEdges:0,treeVertices:0};
 let seed=731;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 // Arbitrary profiles for 3 local inputs and 2 local existential moves per side.
 for(let t=0;t<300;t++){
  let d=1+(rnd()%4),F=(1<<d)-1;
  let A=Array.from({length:3},()=>[rnd()&F,rnd()&F]),B=Array.from({length:3},()=>[rnd()&F,rnd()&F]);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   let direct=A[i].some(a=>B[j].some(b=>(a&b)===0));
   let cover=false;
   for(let P=0;P<=F;P++){
    let left=A[i].some(a=>(a&~P)===0),right=B[j].some(b=>(b&P)===0);
    if(left&&right){cover=true;ok(direct,"unsound rectangle");stats.rectangle++}
   }
   ok(cover===direct,"profile cover");stats.profiles++;
  }
 }
 // Source restriction of induced matching: fixed one endpoint at 1, remaining m bits.
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 for(let m=2;m<=10;m++){
  let M=1<<m;
  for(let r of [1,2]){
   let neg=[];for(let x=0;x<M;x++)if(pop(x)%3===r)neg.push(x);
   for(let i=0;i<neg.length;i++)for(let j=0;j<i;j++){
    let x=neg[i],y=neg[j],diff=x^y;
    let z=x,found=false;
    for(let u=diff; ;u=(u-1)&diff){
     z=x^u;if(pop(z)%3===0){found=true;break}if(!u)break;
    }
    ok(found,"no yes subcube");ok(((x^z)&(y^z))===0,"common mismatch");stats.rigidPairs++;
   }
   for(let x of neg){
    // Adversarial valid strategy returns highest or pseudo-random mismatch.
    for(let mode=0;mode<2;mode++){
     let known=0,v=0,count=0;
     while(m-pop(known)>=2){
      let bits=[];for(let i=0;i<m;i++)if(!(known&(1<<i)))bits.push(i);
      let need=(3-pop(v)%3)%3,z=v;
      for(let j=0;j<need;j++)z|=1<<bits[j];
      ok(pop(z)%3===0&&((z^v)&known)===0,"bad accepting transcript");
      let diff=z^x,ds=[];for(let i=0;i<m;i++)if(diff&(1<<i))ds.push(i);
      ok(ds.length>0,"no mismatch");let i=mode?ds[rnd()%ds.length]:ds[ds.length-1];
      ok(!(known&(1<<i)),"old mismatch");known|=1<<i;v|=x&(1<<i);count++;stats.queries++;
     }
     for(let i=0;i<m;i++)if(!(known&(1<<i))){
      let b0=pop(v)%3===r,b1=(pop(v)+1)%3===r;ok(b0!==b1,"last bit ambiguous");if(b1)v|=1<<i;
     }
     ok(v===x&&count<=m-1,"decode");stats.decodes++;
    }
   }
  }
 }
 // Validate explicit bags for three aligned mux trees and constant lookup trees.
 for(let l=1;l<=8;l++){
  let M=1<<l, globals=["out","type","check",...Array.from({length:l},(_,i)=>"b"+i)];
  for(let j=0;j<3;j++){for(let i=0;i<l;i++)globals.push("s"+j+"_"+i);globals.push("v"+j+"_1")}
  let bags=[new Set(globals)],parent=[-1],edges=[],vertices=new Set(globals);
  const add=(items,p)=>{let b=new Set([...globals,...items]);bags.push(b);parent.push(p);for(let v of b)vertices.add(v);return bags.length-1};
  const edge=(a,b)=>{edges.push([a,b]);vertices.add(a);vertices.add(b)};
  function aligned(i,depth,p){
   if(i>=M){add(["d"+(i-M)],p);return}
   let items=[];
   for(let j=0;j<3;j++){
    let v="v"+j+"_"+i;
    const child=k=>k>=M?"d"+(k-M):"v"+j+"_"+k;
    let L=child(2*i),R=child(2*i+1),s="s"+j+"_"+depth;
    items.push(v,L,R);edge(v,L);edge(v,R);edge(v,s);
   }
   let q=add(items,p);aligned(2*i,depth+1,q);aligned(2*i+1,depth+1,q);
  }
  aligned(1,0,0);
  // lookup outputs are roots of separate mux trees, with shared global b selectors.
  for(let g of globals.filter(x=>x.startsWith("s")||x==="type")){
   function lookup(i,depth,p){
    let v=i===1?g:g+"_"+i;
    if(i>=M){add([v],p);return}
    let L=g+"_"+(2*i),R=g+"_"+(2*i+1);
    edge(v,L);edge(v,R);edge(v,"b"+depth);
    let q=add([v,L,R],p);lookup(2*i,depth+1,q);lookup(2*i+1,depth+1,q);
   }
   lookup(1,0,0);
  }
  for(let j=0;j<3;j++)edge("out","v"+j+"_1");edge("out","type");
  for(let [a,b] of edges){ok(bags.some(S=>S.has(a)&&S.has(b)),"uncovered edge");stats.treeEdges++}
  let locations=new Map();
  for(let i=0;i<bags.length;i++)for(let v of bags[i]){
   if(!locations.has(v))locations.set(v,[]);locations.get(v).push(i)
  }
  for(let v of vertices){
   let xs=locations.get(v);ok(xs&&xs.length,"missing vertex");
   // Connected subset of tree iff it contains exactly |xs|-1 tree edges.
   let set=new Set(xs),e=xs.filter(i=>set.has(parent[i])).length;ok(e===xs.length-1,"disconnected occurrence");stats.treeVertices++;
  }
  for(let b of bags){ok(b.size<=globals.length+9,"width");stats.treeBags++}
 }
 return stats;
})();
console.log(JSON.stringify(results));
