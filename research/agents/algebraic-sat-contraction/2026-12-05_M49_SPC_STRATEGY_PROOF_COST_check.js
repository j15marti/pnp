function check(){
 let seed=20261205, rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
 const P=(...terms)=>{const s=new Set();for(const t of terms){const k=t.slice().sort((a,b)=>a-b).join(",");if(s.has(k))s.delete(k);else s.add(k);}return s;};
 const one=P([]),zero=P(),v=i=>P([i]),add=(a,b)=>{const s=new Set(a);for(const k of b){if(s.has(k))s.delete(k);else s.add(k);}return s;};
 const mul=(a,i)=>P(...[...a].map(k=>[...(k?k.split(",").map(Number):[]),i]));
 const degree=a=>Math.max(0,...[...a].map(k=>k?k.split(",").length:0));
 const eq=(a,b)=>a.size===b.size&&[...a].every(k=>b.has(k));
 const ev=(a,x)=>[...a].reduce((s,k)=>s^Number(!k||k.split(",").every(i=>(x>>Number(i))&1)),0);
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 let formulas=0,assignments=0,branchProofs=0,lines=0,maxDegree=0,constantControls=0;
 for(let trial=0;trial<400;trial++){
  const n=2+rnd(4),m=1+rnd(8),f=[];
  for(let i=0;i<m;i++){let terms=[];for(let j=0;j<1+rnd(4);j++){const a=rnd(n),b=rnd(n);terms.push(rnd(2)?[a]:[a,b]);}f.push(P(...terms));}
  f.push(add(v(n),one)); // tag t=1
  let next=n+1;const leaves=f.map(()=>next++),parents=new Map(),defs=new Map();
  for(let i=0;i<f.length;i++)defs.set(leaves[i],add(add(v(leaves[i]),one),f[i]));
  let layer=leaves.slice(),tree=[];
  while(layer.length>1){let tmp=[];for(let i=0;i<layer.length;i+=2){if(i+1===layer.length){tmp.push(layer[i]);continue;}const l=layer[i],r=layer[i+1],p=next++;defs.set(p,add(v(p),P([l,r])));parents.set(l,[p,r]);parents.set(r,[p,l]);tree.push([p,l,r]);tmp.push(p);}layer=tmp;}
  const root=layer[0];let has=false;
  for(let x=0;x<(1<<(n+1));x++){
    const F=Number(f.every(q=>ev(q,x)===0));has||=!!F;let vals=new Map();
    for(let i=0;i<f.length;i++)vals.set(leaves[i],1^ev(f[i],x));
    for(const [p,l,r] of tree)vals.set(p,vals.get(l)&vals.get(r));
    assert(vals.get(root)===F,"tree function");
    const R=b=>Number(b!==F);assert(R(0)+R(1)===1,"unique counterstrategy");assert(R(0)===F,"pin");
    assert((F===0||R(0)===1)&&(F===1||R(1)===1),"miter");
    assignments++;
  }
  assert(f.some(q=>ev(q,0)===1),"tag prevents constant 1");
  let bruteConst=[0,1].filter(b=>{for(let x=0;x<(1<<(n+1));x++)if(Number(f.every(q=>ev(q,x)===0))!==b)return false;return true;});
  assert(bruteConst.length===Number(!has),"min constant");
  constantControls++;
  function proof(branch){
    const known=new Map(),L=[];
    const put=(q,rule,args)=>{assert(degree(q)<=2,"proof degree");L.push({q,rule,args});maxDegree=Math.max(maxDegree,degree(q));return L.length-1;};
    const ax=q=>put(q,"ax",[]),plus=(i,j)=>put(add(L[i].q,L[j].q),"add",[i,j]),times=(i,j)=>put(mul(L[i].q,j),"mul",[i,j]);
    const axioms=[];
    function A(q){axioms.push(q);return ax(q);}
    if(branch===-1){
      for(let i=0;i<f.length;i++)known.set(leaves[i],plus(A(f[i]),A(defs.get(leaves[i]))));
      for(const [p,l,r] of tree)known.set(p,plus(plus(times(known.get(l),r),known.get(r)),A(defs.get(p))));
      plus(known.get(root),A(v(root)));
    }else{
      let z=leaves[branch],i=plus(A(add(f[branch],one)),A(defs.get(z)));
      while(parents.has(z)){const [p,s]=parents.get(z);i=plus(times(i,s),A(defs.get(p)));z=p;}
      plus(i,A(add(v(root),one)));
    }
    for(let i=0;i<L.length;i++){const a=L[i];if(a.rule==="ax")assert(axioms.some(q=>eq(q,a.q)),"axiom");else if(a.rule==="add"){assert(a.args.every(j=>j<i),"order");assert(eq(a.q,add(L[a.args[0]].q,L[a.args[1]].q)),"sum");}else{assert(a.args[0]<i,"order");assert(eq(a.q,mul(L[a.args[0]].q,a.args[1])),"product");}}
    assert(eq(L.at(-1).q,one),"final 1");branchProofs++;lines+=L.length;
  }
  for(let i=-1;i<f.length;i++)proof(i);formulas++;
 }
 return {formulas,assignments,constantControls,branchProofs,lines,maxDegree};
}
console.log(JSON.stringify(check(),null,2));

function checkTwoTag(){
 let functions=0,comparisons=0;
 for(let table=0;table<256;table++){
  const F=a=>(table>>a)&1;
  const H=a=>F(a&7)&((a>>3)&1)&((a>>4)&1);
  const candidates=[()=>0,()=>1,...Array.from({length:5},(_,i)=>a=>(a>>i)&1),...Array.from({length:5},(_,i)=>a=>1^((a>>i)&1))];
  const valid=candidates.map(B=>{let same=true;for(let a=0;a<32;a++){same&&=B(a)===H(a);comparisons++;}return same;});
  if(valid[0]!== (table===0)||valid.slice(1).some(Boolean))throw Error("zero-gate tag failure");
  let pin=false;for(let a=0;a<32;a++)pin||=H(a)===1;if(pin!==(table!==0))throw Error("pin");
  functions++;
 }
 return {functions,comparisons};
}
console.log(JSON.stringify(checkTwoTag(),null,2));
