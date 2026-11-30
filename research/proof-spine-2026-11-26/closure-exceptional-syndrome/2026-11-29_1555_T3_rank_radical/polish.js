function polish(data,native,pilot,sha256,compile,corpus){
 let out=[],bit=i=>1n<<BigInt(i),par=x=>{let v=0;while(x){v^=1;x&=x-1n}return v},pull=(a,b)=>b.reduce((v,y,i)=>v|(par(a&y)?bit(i):0n),0n);
 function ech(rows,h){let B=Array(h).fill(0n);for(let x of rows)for(let i=0;i<h;i++)if(x&bit(i)){if(B[i])x^=B[i];else{B[i]=x;break}}return B}
 function ker(rows,h){let B=ech(rows,h),C=[];for(let i=0;i<h;i++)if(!B[i]){let x=bit(i);for(let j=h-1;j>=0;j--)if(B[j]&&par(B[j]&x))x^=bit(j);C.push(x)}return C}
 for(let z of data){
  let d=native.find(x=>x.id===z.id),v=pilot(compile(corpus.instances.find(x=>x.id===z.id)));if(sha256(v.descriptor)!==z.chart)throw Error("chart");let desc=JSON.parse(v.descriptor),free=d.bank.freeCarriers,h=free.length,mask=x=>free.reduce((a,j,i)=>a|((x&bit(j))?bit(i):0n),0n);
  let P=desc.factors.map(f=>f.r.map(x=>mask(BigInt("0x"+x)))),K=z.kernelBasis.map(x=>BigInt("0x"+x)),W=ker(K,h),steps=[],checks=0;
  while(W.length){let L=[];for(let [a,b] of P){let p=pull(a,K),q=pull(b,K);checks+=2;if(p&&q&&p!==q)throw Error("invalid original guard");if(!p&&!q)continue;L.push(!p?a:!q?b:a^b)}
   let B=ech(L,h).filter(Boolean);steps.push({guard:W.length,mandatoryRank:B.length});if(B.length===W.length)break;
   for(let x of W){if(B.length===W.length-1)break;let C=ech([...B,x],h).filter(Boolean);if(C.length>B.length)B=C}
   if(B.length!==W.length-1)throw Error("hyperplane");W=B;K=ker(W,h)
  }
  for(let [a,b] of P){let p=pull(a,K),q=pull(b,K);if(p&&q&&p!==q)throw Error("final")}
  out.push({id:z.id,chart:z.chart,D:W.length,remaining:K.length,checks,steps,guards:W.map(x=>x.toString(16)),kernel:K.map(x=>x.toString(16))})
 }return out
}
const fs=require('node:fs'),args=process.argv.slice(2);const p=fs.readFileSync(args[2],'utf8'),{pilot,sha256}=new Function(p.split("const fs=require('node:fs')")[0]+"\nreturn {pilot,sha256}")();const compile=new Function(fs.readFileSync(args[3],'utf8').split("function auditLocal")[0].replace('const fs=require("node:fs");','')+"\nreturn compile")();console.log(JSON.stringify(polish(JSON.parse(fs.readFileSync(args[0],'utf8')),JSON.parse(fs.readFileSync(args[1],'utf8')),pilot,sha256,compile,JSON.parse(fs.readFileSync(args[4],'utf8'))),null,2));
