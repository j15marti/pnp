// node budget-guard.js benchmarks.json defect-packing.json budget-star.js
const fs=require('node:fs');
const guarded=function guarded(deps){
 const code=deps.star.slice(deps.star.indexOf("const experiment="),deps.star.lastIndexOf("console.log"));
 const adapted=code.slice(0,code.indexOf('let roots=["JOINT-24"')).replace('return result("SURVIVES",{minSum,rows:after})','return result("SURVIVES",{minSum,rows:after,retained:R2})')+'\nreturn {corpus,pack,parse,build,prune,exact};};';
 const {corpus,pack,parse,build,prune}=new Function(adapted+"\nreturn experiment;")()(deps);
 const x=corpus.instances.find(z=>z.id==="RANDOM-3CNF-40"),C=parse(x),G=pack.packing.cert,b=build(C,G,x.nvars,true);
 const outputs=[];
 for(let B of [29,31,33]){
  let p=prune(B,b,15000000),base={...p};delete base.retained;let probes=[],forced=[],work=p.work,status=p.status;
  if(p.status!=="SURVIVES"){outputs.push({B,base,work,status});continue}
  let cur={...b,out:b.out.map((t,i)=>({...t,rows:p.retained[i]}))};
  const order=Array.from({length:x.nvars},(_,j)=>j+1).sort((a,b)=>cur.out.filter(t=>t.V.includes(b)).length-cur.out.filter(t=>t.V.includes(a)).length||a-b);
  let maxWork=45000000,progress=true;
  const pin=(built,v,z)=>({...built,out:built.out.map(t=>({...t,rows:t.V.includes(v)?t.rows.filter(r=>((v<=26?r[0]>>(v-1):r[1]>>(v-27))&1)===z):t.rows}))});
  for(let v of order){if(work>=maxWork||status==="REFUTED")break;let results=[];for(let z of [0,1]){let r=prune(B,pin(cur,v,z),Math.min(6000000,Math.max(0,maxWork-work)));work+=r.work;let q={...r};delete q.retained;results.push(q);}
    probes.push({v,results});if(results.every(q=>q.status==="REFUTED")){status="REFUTED";break}
    let bad=results.findIndex(q=>q.status==="REFUTED");if(bad>=0){forced.push([v,1-bad]);cur=pin(cur,v,1-bad);let r=prune(B,cur,Math.min(6000000,Math.max(0,maxWork-work)));work+=r.work;if(r.status==="REFUTED"){status="REFUTED";break}if(r.status==="SURVIVES")cur={...cur,out:cur.out.map((t,i)=>({...t,rows:r.retained[i]}))};}
  }
  outputs.push({B,base,order,probes,forced,work,status:status==="REFUTED"?"REFUTED":"UNKNOWN"});if(status!=="REFUTED")break;
 }
 return outputs;
};
console.log(JSON.stringify(guarded({corpus:fs.readFileSync(process.argv[2],'utf8'),packing:fs.readFileSync(process.argv[3],'utf8'),star:fs.readFileSync(process.argv[4],'utf8')}),null,2));
