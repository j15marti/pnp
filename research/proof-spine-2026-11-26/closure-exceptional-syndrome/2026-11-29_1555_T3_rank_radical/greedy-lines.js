function greedy(data,pilot,sha256,compile,corpus){
 let out=[],bit=i=>1n<<BigInt(i),par=x=>{let v=0;while(x){v^=1;x&=x-1n}return v},map=(x,b)=>b.reduce((v,y,i)=>v^(x&bit(i)?y:0n),0n),pull=(a,b)=>b.reduce((v,y,i)=>v|(par(a&y)?bit(i):0n),0n);
 for(let z of data){
  let v=pilot(compile(corpus.instances.find(x=>x.id===z.id)));if(sha256(v.descriptor)!==z.chart)throw Error("chart");
  let desc=JSON.parse(v.descriptor),free=z.bank.freeCarriers,h=free.length,mask=x=>free.reduce((a,j,i)=>a|((x&bit(j))?bit(i):0n),0n);
  let original=desc.factors.map(f=>f.r.map(x=>mask(BigInt("0x"+x)))),P=original.slice(),basis=Array.from({length:h},(_,i)=>bit(i)),guard=[],scans=0,steps=[];
  while(P.length){let cnt=new Map;for(let [a,b] of P){for(let x of [a,b,a^b]){cnt.set(x,(cnt.get(x)??0)+1);scans++}}
   let best=0n,score=-1;for(let [x,k] of cnt){if(k>score||(k===score&&x<best)){best=x;score=k}}
   let i=0;while(!(best&bit(i)))i++;let cols=[];for(let j=0;j<basis.length;j++)if(j!==i)cols.push(bit(j)^(best&bit(j)?bit(i):0n));
   guard.push(basis[i]);basis=cols.map(x=>map(x,basis));P=P.map(([a,b])=>[pull(a,cols),pull(b,cols)]).filter(([a,b])=>a&&b&&a!==b);steps.push({score,left:P.length});
  }
  for(let [a,b] of original){let p=pull(a,basis),q=pull(b,basis);if(p&&q&&p!==q)throw Error("polar replay")}
  let piv=new Map;for(let x of [...basis,...guard]){while(x){let p=x.toString(2).length-1;if(piv.has(p))x^=piv.get(p);else{piv.set(p,x);break}}}if(piv.size!==h)throw Error("basis");
  out.push({id:z.id,chart:z.chart,D:guard.length,remaining:basis.length,scans,steps,kernelBasis:basis.map(x=>x.toString(16)),complement:guard.map(x=>x.toString(16))})
 }return out
}
const fs=require('node:fs'),args=process.argv.slice(2);const p=fs.readFileSync(args[1],'utf8'),{pilot,sha256}=new Function(p.split("const fs=require('node:fs')")[0]+"\nreturn {pilot,sha256}")();const compile=new Function(fs.readFileSync(args[2],'utf8').split("function auditLocal")[0].replace('const fs=require("node:fs");','')+"\nreturn compile")();console.log(JSON.stringify(greedy(JSON.parse(fs.readFileSync(args[0],'utf8')),pilot,sha256,compile,JSON.parse(fs.readFileSync(args[3],'utf8'))),null,2));
