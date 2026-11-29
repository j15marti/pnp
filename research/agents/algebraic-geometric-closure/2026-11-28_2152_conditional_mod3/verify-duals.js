const fs=require('node:fs');
function verify(C,active,R){
 const mod=x=>(x%3+3)%3,eq=[],known=new Map(),n=active.length;
 let audit=0,duals=0,clash=0,units=0;
 const key=a=>a.slice().sort((a,b)=>a-b).join(",");
 for(const e of R.equations){const cl=C[e.clause].l;let pairs=[];for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++)pairs.push(key([-cl[i],-cl[j]]));if(pairs.sort().join("|")!==e.pairs.map(i=>key(C[i].l)).sort().join("|"))throw Error("exact-one pair");let row=active.map(v=>mod(cl.filter(l=>Math.abs(l)===v).reduce((a,l)=>a+Math.sign(l),0)));row.push(mod(1-cl.filter(l=>l<0).length));if(row.join()!=e.row.join())throw Error("exact-one coefficient");eq.push(row);audit++}
 function conflict(c,m){return c.l.every(l=>m.has(Math.abs(l))&&m.get(Math.abs(l))!==Number(l>0))}
 function prop(m,v,b,i){let cl=C[i].l;if(m.has(v)||!cl.includes(b?v:-v)||cl.some(l=>Math.abs(l)!==v&&(!m.has(Math.abs(l))||m.get(Math.abs(l))===Number(l>0))))throw Error("bad unit");m.set(v,b);units++}
 let terminal=false;
 for(const c of R.certs){
  if(c.kind==="unit"){let i=C.findIndex(cl=>cl.l.includes(c.b?c.v:-c.v)&&cl.l.every(l=>Math.abs(l)===c.v||(known.has(Math.abs(l))&&known.get(Math.abs(l))!==Number(l>0))));if(i<0)throw Error("root unit");prop(known,c.v,c.b,i);continue}
  const m=c.kind==="root"?new Map(known):new Map(c.prior);
  for(let [v,b] of m)if(known.get(v)!==b)throw Error("unproved prior");
  if(c.kind==="failed-literal"){if(m.has(c.v))throw Error("already pinned");m.set(c.v,c.excluded)}
  const d=c.certificate;for(let [v,b,i] of d.steps)prop(m,v,b,i);
  if(d.type==="clause"){if(!conflict(C[d.conflict],m))throw Error("not falsified");clash++}
  else if(d.type==="mod3"){if(m.size!==d.pins.length||d.pins.some(([v,b])=>m.get(v)!==b))throw Error("bad row pins");let rows=eq.concat(d.pins.map(([v,b])=>active.map(w=>Number(v===w)).concat(b)));if(d.coeff.length!==rows.length)throw Error("coeff length");for(let j=0;j<=n;j++){let z=mod(rows.reduce((a,row,i)=>a+row[j]*d.coeff[i],0));if(z!==(j<n?0:d.rhs)||j===n&&!z)throw Error("dual identity")}duals++}else throw Error("type");
  if(c.kind==="root"){terminal=true;break}if(known.has(c.v)&&known.get(c.v)!==1-c.excluded)throw Error("opposite pins");known.set(c.v,1-c.excluded);
 }
 if(R.terminal==="UNSAT"&&!terminal)throw Error("missing root conflict");
 return {exactOneRows:audit,unitSteps:units,modularDuals:duals,clauseConflicts:clash,derivedPins:known.size,terminal}
}
const D=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(verify(D.JOINT.projectedClauses,D.JOINT.active,D.JOINT.modular),null,2));
