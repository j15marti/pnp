const auditAffine = function auditAffine(){
 let seed=710112,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let counts={tests:0,infeasible:0,homogeneous:0,affine:0,states:0,atomColumns:0,fullMarkedColumns:0,triples:0,pairs:0,exactStateChecks:0,liftChecks:0,strictSavings:0,affineQueriesSaved:0};
 let examples=[];
 for(let trial=0;trial<700;trial++){
  let m=3+rand(4),a=1+rand(7),b=1+rand(5),col=Array.from({length:a+b},()=>1+rand((1<<m)-1)),w=col.map(()=>1+rand(9)),t=rand(1<<m);
  function words(lo,hi){let ans=[{s:0,c:0,x:0}];for(let i=lo;i<hi;i++)ans=ans.concat(ans.map(z=>({s:z.s^col[i],c:z.c+w[i],x:z.x|(1<<i)})));return ans}
  const l=words(0,a),r=words(a,a+b),all=words(0,a+b),ref=Math.min(Infinity,...all.filter(z=>z.s===t).map(z=>z.c));
  let right=new Set(r.map(z=>z.s)),g=new Map();
  for(let z of l)if(right.has(t^z.s)&&(!g.has(z.s)||z.c<g.get(z.s).c))g.set(z.s,z);
  counts.tests++;
  if(!g.size){counts.infeasible++;if(ref!==Infinity)throw Error("empty");continue}
  const ss=[...g.keys()],hom=g.has(0),lambda=Math.log2(ss.length);if(!Number.isInteger(lambda))throw Error("rank");
  let marked=hom?ss.length-1:2*ss.length-1;counts.fullMarkedColumns+=marked;
  counts.states+=ss.length;if(hom)counts.homogeneous++;else{counts.affine++;counts.affineQueriesSaved+=marked-ss.length}
  let atoms=[];
  for(let s of ss){if(!s)continue;let cs=g.get(s).c,split=false;
   if(hom){for(let u of ss)if(u&&u!==s){counts.pairs++;let v=s^u;if(cs===g.get(u).c+g.get(v).c)split=true}}
   else{for(let i=0;i<ss.length;i++)for(let j=i+1;j<ss.length;j++){let u=ss[i],v=ss[j],h=s^u^v;if(h===u||h===v||!g.has(h))continue;counts.triples++;if(cs===g.get(u).c+g.get(v).c+g.get(h).c)split=true}}
   if(!split)atoms.push(s);
  }
  counts.atomColumns+=atoms.length;if(atoms.length<marked)counts.strictSavings++;
  const dp=new Map([[0,{c:0,x:0}]]);
  for(let s of atoms){let prev=[...dp];for(let [v,z] of prev){let u=v^s,c=z.c+g.get(s).c,x=z.x^g.get(s).x;if(!dp.has(u)||c<dp.get(u).c)dp.set(u,{c,x})}}
  for(let s of ss){let z=dp.get(s);if(!z||z.c!==g.get(s).c)throw Error("atomic response");counts.exactStateChecks++;
   let check=l.find(p=>p.x===z.x);if(!check||check.s!==s||check.c!==z.c)throw Error("lift");counts.liftChecks++;
  }
  let opt=Infinity;
  for(let z of r){let p=dp.get(t^z.s);if(p)opt=Math.min(opt,z.c+p.c)}
  if(opt!==ref)throw Error("global optimum");
  if(!hom&&atoms.length<ss.length&&examples.length<2)examples.push({m,a,b,col,w,t,profile:ss.map(s=>[s,g.get(s).c,g.get(s).x]),atoms,ref});
 }
 return {counts,examples}
};
console.log(JSON.stringify(auditAffine(),null,2));
