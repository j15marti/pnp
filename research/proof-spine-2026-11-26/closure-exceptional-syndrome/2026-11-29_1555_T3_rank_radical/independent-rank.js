function independent(data,pilot,sha256,compile,corpus){
 let out=[],bit=i=>1n<<BigInt(i),par=x=>{let v=0;while(x){v^=1;x&=x-1n}return v};
 for(let z of data){
  let G=compile(corpus.instances.find(x=>x.id===z.id)),v=pilot(G);if(sha256(v.descriptor)!==z.chart)throw Error("chart");
  let desc=JSON.parse(v.descriptor),free=z.bank.freeCarriers,h=free.length,mask=x=>free.reduce((a,j,i)=>a|((x&bit(j))?bit(i):0n),0n);
  let pairs=desc.factors.map(f=>f.r.map(x=>mask(BigInt("0x"+x))));
  let matrices=pairs.map(([a,b])=>Array.from({length:h},(_,i)=>(a&bit(i)?b:0n)^(b&bit(i)?a:0n)));
  function rankRows(R){let B=new Map;for(let x of R){while(x){let p=x.toString(2).length-1;if(B.has(p))x^=B.get(p);else{B.set(p,x);break}}}return B.size}
  function rankCombo(c){let rows=Array(h).fill(0n);for(let j=0;j<matrices.length;j++)if(c&bit(j))for(let i=0;i<h;i++)rows[i]^=matrices[j][i];return rankRows(rows)}
  let best=BigInt("0x"+z.bank.combination),oldRank=rankCombo(best);if(oldRank!==z.bank.rankWitness)throw Error("rank replay");
  let basis=z.bank.kernelBasis.map(x=>BigInt("0x"+x)),complement=z.bank.complement.map(x=>BigInt("0x"+x));if(rankRows([...basis,...complement])!==h)throw Error("basis replay");
  let polarChecks=0;
  for(let [a,b] of pairs){let p=0n,q=0n;for(let j=0;j<basis.length;j++){if(par(a&basis[j]))p|=bit(j);if(par(b&basis[j]))q|=bit(j);polarChecks+=2}if(p&&q&&p!==q)throw Error("nonisotropic")}
  let max=oldRank,seed=0x9e3779b9,ranks=[];
  for(let j=0;j<33;j++){let c=0n;for(let k=0;k<matrices.length;k++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;if(j===0||(seed&1))c|=bit(k)}let r=rankCombo(c);ranks.push(r);if(r>max){max=r;best=c}}
  out.push({id:z.id,chart:z.chart,oldRank,newRankWitness:max,combination:best.toString(16),probeRanks:ranks,polarChecks,fullDomainAffineCoverFloorExponent:max/2,D:z.bank.D});
 }return out
}
const fs=require('node:fs'),args=process.argv.slice(2);const p=fs.readFileSync(args[1],'utf8'),{pilot,sha256}=new Function(p.split("const fs=require('node:fs')")[0]+"\nreturn {pilot,sha256}")();const compile=new Function(fs.readFileSync(args[2],'utf8').split("function auditLocal")[0].replace('const fs=require("node:fs");','')+"\nreturn compile")();console.log(JSON.stringify(independent(JSON.parse(fs.readFileSync(args[0],'utf8')),pilot,sha256,compile,JSON.parse(fs.readFileSync(args[3],'utf8'))),null,2));
