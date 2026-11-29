function nativeRank(compile,corpus,registry,pilot,sourceSolve,sha256,experiment){
 let out=[],bank=experiment().bank;
 if(sha256("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA");
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){
  let x=corpus.instances.find(z=>z.id===id),ref=registry.instances.find(z=>z.alias==="EB-"+id),G=compile(x),native=JSON.stringify(G.network)+"\n",map=JSON.stringify(G.source_map)+"\n";
  let hashes={native:sha256(native),N:native.length*8,source:sha256(x.dimacs),sourceN:x.dimacs.length*8,map:sha256(map)};
  if(hashes.native!==ref.sha256||hashes.N!==ref.N_bits||hashes.source!==ref.source_cnf.sha256||hashes.sourceN!==ref.source_cnf.N_bits||hashes.map!==ref.source_map_sha256)throw Error("hash mismatch");
  let v=pilot(G),desc=JSON.parse(v.descriptor),chart=sha256(v.descriptor);delete v.descriptor;
  let n=desc.n,free=desc.basis.map((x,i)=>BigInt("0x"+x)===0n?i:-1).filter(i=>i>=0),bit=i=>1n<<BigInt(i),mapMask=x=>free.reduce((s,j,i)=>s|((x&bit(j))?bit(i):0n),0n);
  let Q=desc.factors.map(({r})=>{let [a,b]=r.map(x=>BigInt("0x"+x)),ac=Number(Boolean(a&bit(n))),bc=Number(Boolean(b&bit(n)));a=mapMask(a);b=mapMask(b);return {pairs:[[a,b]],l:(ac?b:0n)^(bc?a:0n),c:(1^ac)&(1^bc)}});
  // Only polar parts are used by the bank. Bad event indicator (1+L1)(1+L2).
  Q=desc.factors.map(({r})=>{let [a,b]=r.map(x=>BigInt("0x"+x)),ac=Number(Boolean(a&bit(n))),bc=Number(Boolean(b&bit(n)));a=mapMask(a);b=mapMask(b);return {pairs:[[a,b]],l:((1^ac)?b:0n)^((1^bc)?a:0n),c:(1^ac)&(1^bc)}});
  let g=bank(Q,free.length);
  let cnf=sourceSolve(x.dimacs);
  let clauses=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
  let table=clauses.map(c=>{let pos=c.filter(l=>l>0).length,neg=c.length-pos;return {allTrue:pos,allFalse:neg,mod3True:pos%3,mod3False:neg%3,T:c.map(l=>Math.abs(l)*Math.sign(l)),F:c.map(l=>-l)}});
  out.push({id,hashes,chart,metrics:v,nativeDecision:"UNKNOWN",bank:{D:g.D,rankWitness:g.wrank,remaining:g.base.length,scans:g.visits,rankChecks:g.rankChecks,steps:g.steps,combination:g.combo.toString(16),kernelBasis:g.base.map(x=>x.toString(16)),complement:g.guard.map(x=>x.toString(16)),freeCarriers:free,factorOwners:desc.factors.map(x=>x.owners)},source:cnf,sourceClauseTable:table});
 }
 return out;
}
const fs=require('node:fs'),args=process.argv.slice(2),experiment=require('./rank-radical.js');
const pilotSrc=fs.readFileSync(args[0],'utf8'),{pilot,sourceSolve,sha256}=new Function(pilotSrc.split("const fs=require('node:fs')")[0]+"\nreturn {pilot,sourceSolve,sha256}")();
const compile=new Function(fs.readFileSync(args[1],'utf8').split("function auditLocal")[0].replace('const fs=require("node:fs");','')+"\nreturn compile")();
console.log(JSON.stringify(nativeRank(compile,JSON.parse(fs.readFileSync(args[2],'utf8')),JSON.parse(fs.readFileSync(args[3],'utf8')),pilot,sourceSolve,sha256,experiment),null,2));
