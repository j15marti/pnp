const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"runner":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_tagged_regional_controls/run.js","98045ee1815a03a08fb938c9f19ace5c00997192"],"raw":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_tagged_regional_controls/results.json","8b555493b0928d84793fce93e20ef176390f6479"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const runRepair=function runRepair(data,pins){
 const {sha,norm}=new Function(data.native+";return {sha,norm};")();
 const compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 const A=(x,m)=>{if(!x)throw Error(m)},enc=x=>JSON.stringify(x)+"\n",raw=JSON.parse(data.raw);
 let source=data.runner.slice(data.runner.indexOf("const run=")+10,data.runner.lastIndexOf(";\nconsole.log("));
 let needle='let vars=reverse?R.h.slice().reverse():R.h.slice(),T=tagged?R.t:[],D=new Map([["", {d:R.F.map(()=>0),tag:0n,hi:[]}]]),peak=1;';
 let replacement=`let vars=reverse?R.h.slice().reverse():R.h.slice(),T=tagged?R.t:[],d0=R.F.map(()=>0),h0=[],kept=[];
   for(let v of vars){let d=R.F.map(f=>{let p=f.p.filter(([x])=>x===v),s=p.reduce((a,[x,z])=>a+z,0);work.sigCoordinateAdds+=p.length+1;return [s,p.length-s]});if(!T.includes(v)&&d.every(([a,b])=>a===b)){for(let i=0;i<d.length;i++)d0[i]+=d[i][0];h0.push([v,0]);}else kept.push(v)}
   vars=kept;let D=new Map([[d0.join(",")+"|0", {d:d0,tag:0n,hi:h0}]]),peak=1;`;
 A(source.includes(needle),"patch");source=source.replace(needle,replacement);
 let mark='const reg=JSON.parse(data.registry),cor=JSON.parse(data.corpus),out=[];';
 A(source.includes(mark),"marker");
 source=source.replace(mark,"return {make,test}; "+mark);
 let {make,test}=new Function("return ("+source+")")()(data,pins),out=[];
 function rank(rows){let B=new Map(),ops=0;for(let x of rows){while(x){ops++;let p=x&-x;if(!B.has(p)){B.set(p,x);break}x^=B.get(p)}}return {r:B.size,ops}}
 for(let r of raw){let g,entry=r.entry;
  if(entry.generator){let {k,kind,no}=entry.generator;g=make(k,kind,no)}else{let s=JSON.parse(data.corpus).instances.find(x=>"EB-"+x.id===entry.alias),G=compile(s);A(sha(enc(G.source_map))===entry.source_map_sha256&&sha(s.dimacs)===entry.source_cnf.sha256&&s.dimacs.length*8===entry.source_cnf.N_bits,"source map");g=G.network}
  A(sha(enc(g))===entry.sha256&&enc(g).length*8===entry.N_bits,"source");let b=norm(g);A(sha(enc([b.root,b.sign]))===r.normalization.rootMapSha,"map");
  let vs=[...new Set(b.root)],ix=new Map(vs.map((v,i)=>[v,i])),all=(1n<<BigInt(vs.length))-1n,eq=[];
  // Each B parity is a necessary affine equation; calculate only its homogeneous rank. Check RHS consistency separately.
  for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let row=0n,z=0;for(let j=0;j<4;j++){let p=4*i+j;row^=1n<<BigInt(ix.get(b.root[p]));z^=b.sign[p]}eq.push([row,z])}
  let R=rank(eq.map(x=>x[0])),Aug=rank(eq.map(([x,z])=>x|(BigInt(z)<<BigInt(vs.length))));let consistent=R.r===Aug.r,local=[];
  for(let t of r.regions){let H=t.h.reduce((s,v)=>s|(1n<<BigInt(ix.get(v))),0n),rOther=rank(eq.map(([x])=>x&(all^H))),d=t.h.length-R.r+rOther.r;
   let zero=[],nonzero=[];
   for(let v of t.h){if(t.t.includes(v))continue;let changing=false;for(let i of t.owners){let delta=0;for(let j=0;j<4;j++){let p=4*i+j;if(b.root[p]===v)delta+=b.sign[p]?-1:1}if(delta!==0){changing=true;break}}(changing?nonzero:zero).push(v)}
   local.push({id:t.id,high:t.h.length,rank:d,tags:t.t.length,zeroPrivate:zero.length,nonzeroPrivate:nonzero.length,rankOps:rOther.ops});
  }
  let repaired=null;if(entry.generator?.kind==="large"){
   let x=test(g,entry);A(x.base.status===r.base.status&&x.chartSha===r.chartSha,"repair equivalence");A(x.regions.every((t,i)=>t.signatures===r.regions[i].signatures),"signature counts");
   repaired={status:x.base.status,oldTransitions:r.work.sigTransitions,newTransitions:x.work.sigTransitions,oldCoordinateAdds:r.work.sigCoordinateAdds,newCoordinateAdds:x.work.sigCoordinateAdds,oldPrefix:r.work.maxPrefix,newPrefix:x.work.maxPrefix,sourceWitnessHash:x.witness?sha(enc(x.witness)):null,chartSha:x.chartSha,work:x.work};
  }
  out.push({entry,consistent,globalParityRank:R.r,augmentedRank:Aug.r,maxLocalAffineDimension:Math.max(...local.map(x=>x.rank)),maxZeroPrivate:Math.max(...local.map(x=>x.zeroPrivate)),maxNonzeroPrivate:Math.max(...local.map(x=>x.nonzeroPrivate)),local,repair:repaired})
 }
 return out;
};
console.log(JSON.stringify(runRepair(data,pins)));
