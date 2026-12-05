function checker(){
 const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const taut=c=>c.some(l=>c.includes(-l));
 let totals={fixtures:0,axioms:0,derived:0,weakening:0,resolution:0,projectionChecks:0,sourceClauses:0,sourceAssignments:0,unsatProofs:0,localAnchorAssignments:0,localRailAssignments:0,localOccurrenceAssignments:0,maxProofRecords:0};
 function build(n,F){
  let R=[], names=[], sub=new Map();
  const fresh=(name,v2,v3)=>{const v=names.length;names.push(name);sub.set(2*v+1,v2);sub.set(2*v+2,v3);return v};
  const t=(v,k)=> k===1?true:k===4?false:2*v+k-1;
  const neg=x=>typeof x==="boolean"?!x:-x;
  const add=(c,kind="axiom",parents=[],pivot=0)=>{
    if(c.includes(true))return -1;
    c=norm(c.filter(x=>x!==false));if(taut(c))return -1;
    const id=R.length;R.push({c,kind,parents,pivot});return id
  };
  const clause=(s,a,b,c)=>[1,2,3].map(k=>s===1?add([t(a,k+1),neg(t(b,k)),neg(t(c,k))]):add([neg(t(a,k)),t(b,k+1),t(c,k+1)])).filter(i=>i>=0);
  const domain=v=>add([-t(v,3),t(v,2)]);
  const resolve=(i,j,p)=>{const a=R[i].c,b=R[j].c;ok(a.includes(p)&&b.includes(-p),"resolve piv");let id=add([...a.filter(l=>l!==p),...b.filter(l=>l!==-p)],"res",[i,j],p);ok(id>=0,"taut resolvent");return id};
  const weaken=(i,c)=>{c=norm(c);ok(R[i].c.every(l=>c.includes(l)),"weakening");if(same(R[i].c,c))return i;return add(c,"weak",[i])};
  const derive=(target,ids)=>{
   target=norm(target);ok(!taut(target),"target taut");
   const vars=[...new Set([...ids.flatMap(i=>R[i].c.map(Math.abs)),...target.map(Math.abs)])];
   let A=new Map(target.map(l=>[Math.abs(l),l<0]));
   const block=()=>norm([...A].map(([v,b])=>b?-v:v));
   function visit(){
    const hit=ids.find(i=>R[i].c.every(l=>A.has(Math.abs(l))&&A.get(Math.abs(l))!==(l>0)));
    if(hit!==undefined)return weaken(hit,block());
    const v=vars.find(v=>!A.has(v));ok(v!==undefined,"not entailed");
    A.set(v,false);let lo=visit();A.set(v,true);let hi=visit();A.delete(v);
    return resolve(lo,hi,v)
   }
   let id=visit();ok(same(R[id].c,target),"target mismatch");return id
  };
  let L=fresh("L",false,false),J=fresh("J",false,false),U=fresh("U",true,false),D=fresh("D",true,false),H=fresh("H",true,true),K=fresh("K",true,true);
  let ac=[[1,U,L,J],[-1,L,U,J],[-1,J,U,L],[-1,D,H,K],[1,H,D,K],[1,K,D,H],[1,H,U,K],[1,K,U,H],[-1,L,D,J],[-1,J,D,L]];
  let ap=[...Array.from({length:6},(_,v)=>domain(v)),...ac.flatMap(c=>clause(...c))];
  let au=[];
  for(let v=0;v<6;v++)for(let k=2;k<=3;k++){let a=t(v,k);au.push(derive([sub.get(a)?a:-a],ap))}
  let rails=[], rproof=[];
  for(let i=1;i<=n;i++){
   let z=fresh("Z"+i,i,i),w=fresh("W"+i,-i,-i);rails.push([z,w]);
   let p=[domain(z),domain(w),...clause(1,U,z,w),...clause(-1,D,z,w),...au];
   let ref=t(z,3);let rp=[];
   for(let v of [z,w])for(let k=2;k<=3;k++){
    let a=t(v,k),l=v===z?ref:-ref;if(a===l)continue;
    rp.push(derive([-a,l],p),derive([a,-l],p))
   }
   rproof.push(rp);
  }
  const rail=l=>rails[Math.abs(l)-1][l>0?0:1];
  const lit=l=>Math.sign(l)*t(rail(Math.abs(l)),3);
  let sourceIds=[];
  for(let c of F){
   let [a,b,d]=c;let A=fresh("A",true,a),B=fresh("B",-b,false),C=fresh("C",-d,false);
   let idsA=[domain(A),...clause(1,A,L,U),...clause(-1,D,A,rail(-a)),...clause(1,H,A,rail(-a))];
   let idsB=[domain(B),...clause(-1,B,H,D),...clause(1,U,B,rail(b)),...clause(-1,L,B,rail(b))];
   let idsC=[domain(C),...clause(-1,C,H,D),...clause(1,U,C,rail(d)),...clause(-1,L,C,rail(d))];
   let inside=clause(1,A,B,C);
   let pa=derive([-t(A,3),lit(a)],[...idsA,...au,...rproof[Math.abs(a)-1]]);
   let pb=derive([t(B,2),lit(b)],[...idsB,...au,...rproof[Math.abs(b)-1]]);
   let pc=derive([t(C,2),lit(d)],[...idsC,...au,...rproof[Math.abs(d)-1]]);
   let id=inside.find(i=>same(R[i].c,norm([t(A,3),-t(B,2),-t(C,2)])));
   ok(id!==undefined,"inside");id=resolve(id,pa,t(A,3));id=resolve(id,pb,-t(B,2));id=resolve(id,pc,-t(C,2));
   ok(same(R[id].c,norm(c.map(lit))),"source");sourceIds.push(id)
  }
  let proj=[];
  for(let rec of R)if(rec.kind==="axiom"){
   let c=rec.c.map(l=>l>0?sub.get(l):neg(sub.get(-l)));totals.projectionChecks++;
   if(c.includes(true))continue;c=norm(c.filter(x=>x!==false));if(!taut(c))proj.push(c)
  }
  ok(same(proj,F.map(norm)),"projection");
  let sat=false;for(let x=0;x<2**n;x++){totals.sourceAssignments++;if(F.every(c=>c.some(l=>Boolean(x>>(Math.abs(l)-1)&1)===(l>0))))sat=true}
  if(!sat){let root=derive([],sourceIds);ok(R[root].c.length===0,"empty");totals.unsatProofs++}
  for(let i=0;i<R.length;i++){
   let z=R[i];if(z.kind==="axiom"){totals.axioms++;continue}
   totals.derived++;ok(z.parents.every(p=>p<i),"forward parent");
   let a=R[z.parents[0]].c;
   if(z.kind==="weak"){totals.weakening++;ok(a.every(l=>z.c.includes(l)),"ind weak")}
   else{totals.resolution++;let b=R[z.parents[1]].c,p=z.pivot;ok(a.includes(p)&&b.includes(-p)&&same(z.c,norm([...a.filter(l=>l!==p),...b.filter(l=>l!==-p)])),"ind res")}
  }
  totals.fixtures++;totals.sourceClauses+=F.length;totals.maxProofRecords=Math.max(totals.maxProofRecords,R.length);
 }
 const all=Array.from({length:8},(_,x)=>[1,2,3].map((v,i)=>(x>>i&1)?v:-v));
 build(3,all);
 for(let mask=0;mask<256;mask++) build(3,all.filter((_,i)=>mask>>i&1));
 // Independently verify original anchor and local occurrence numerical semantics.
 const pass=(s,a,b,c)=>s===1?(a>b||a>c):(a<b||a<c);
 for(let j=0;j<3**6;j++){
  let z=j, v=[];for(let i=0;i<6;i++){v.push(z%3+1);z=Math.floor(z/3)}
  let [L,J,U,D,H,K]=v, cs=[[1,U,L,J],[-1,L,U,J],[-1,J,U,L],[-1,D,H,K],[1,H,D,K],[1,K,D,H],[1,H,U,K],[1,K,U,H],[-1,L,D,J],[-1,J,D,L]];
  ok(cs.every(c=>pass(...c))===same(v,[1,1,2,2,3,3]),"anchor semantics");totals.localAnchorAssignments++;
 }
 for(let z=1;z<=3;z++)for(let w=1;w<=3;w++){
  ok((pass(1,2,z,w)&&pass(-1,2,z,w))===((z===1&&w===3)||(z===3&&w===1)),"rail");totals.localRailAssignments++;
 }
 for(let bit=0;bit<=1;bit++)for(let v=1;v<=3;v++){
  let r=bit?3:1, rn=4-r;
  ok((pass(1,v,1,2)&&pass(-1,2,v,rn)&&pass(1,3,v,rn))===(v===(bit?3:2)),"A semantics");
  ok((pass(-1,v,3,2)&&pass(1,2,v,r)&&pass(-1,1,v,r))===(v===(bit?1:2)),"B semantics");
  totals.localOccurrenceAssignments+=2;
 }
 return totals
}
console.log(JSON.stringify(checker()));
