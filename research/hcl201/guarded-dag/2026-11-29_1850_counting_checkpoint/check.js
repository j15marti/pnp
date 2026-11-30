// Run node check.js <pinned check.js> <pinned registry.json>
const fs=require('fs'),vm=require('vm');
function audit(run,manifest){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const choose=(n,r)=>{let c=1n;for(let i=1;i<=r;i++)c=c*BigInt(n-i+1)/BigInt(i);return c};
 const val=(l,x)=>l>0?x[l]:1-x[-l];
 let comparisons=0;
 for(let n=1;n<=8;n++)for(let a=0;a<2**n;a++)for(let b=0;b<2**n;b++){
  let lt=0;for(let i=0;i<n;i++){let u=(a>>i)&1,v=(b>>i)&1;lt=+(u<v||(u===v&&lt))}
  assert(lt===+(a<b),"lex");comparisons++;
 }
 let rows=[],localTrials=0,litChecks=0;
 const calculated=run(o=>{
  let row=manifest.rows.find(x=>x.id===o.id);assert(row&&o.target.length*8===row.N,"N");
  let F=o.target.trim().split("\n").slice(1).map(s=>s.trim().split(/ +/).slice(0,-1).map(Number));
  let counts=new Map(),groups=new Map();
  F.forEach((c,i)=>{for(let l of c)counts.set(Math.abs(l),(counts.get(Math.abs(l))||0)+1);
    let z=o.owners[i];if(z[0]==="padding"){if(!groups.has(z[1]))groups.set(z[1],[]);groups.get(z[1]).push(i)}});
  let packets=[...groups.values()].map(ids=>{
   assert(ids.length===5,"five");let vars=[...new Set(F[ids[3]].map(Math.abs))];assert(vars.length===3&&vars.every(v=>counts.get(v)===4),"private degrees");
   for(let v of vars)assert(ids.reduce((s,i)=>s+F[i].filter(l=>Math.abs(l)===v).length,0)===4,"private locality");
   return {ids,vars};
  });
  assert(new Set(packets.flatMap(p=>p.vars)).size===3*packets.length,"disjoint");
  function verify(bits,energy){
   let x=[0,...bits].map(Number);
   let e=F.reduce((s,c)=>{litChecks+=3;return s+ +!c.some(l=>val(l,x))},0);
   assert(e===energy,"energy");
   let min=8;
   for(let {ids,vars} of packets){
    let count=0;
    for(let mask=0;mask<8;mask++){
     let local=l=>{let j=vars.indexOf(Math.abs(l));let bit=j<0?x[Math.abs(l)]:(mask>>j)&1;return l>0?bit:1-bit};
     count+=+ids.every(i=>F[i].some(local));localTrials++;
    }
    assert(ids.every(i=>F[i].some(l=>val(l,x)))&&count>=2,"padding saturation");min=Math.min(min,count);
   }
   let r=3,k=2,h=Math.ceil(Math.log2(row.n**k));
   assert(packets.length-r>=h,"enough free packets");
   return {energy,minExtensions:min,paddingPackets:packets.length,freePacketsAfterAny3Pins:packets.length-r,neededBinaryPackets:h,certifiedSaturatedEntries:choose(row.n,r).toString(),cap:row.n**k};
  }
  rows.push({id:o.id,N:row.N,near:verify(o.near,1),sat:o.witness?verify(o.witness,0):null});
 });
 for(const a of calculated.rows){let b=manifest.rows.find(x=>x.id===a.id);for(const key of ["sha256","sourceSha256","nearWitnessSha256","satWitnessSha256","N","n","m"])assert(a[key]===b[key],key)}
 return {comparisons,localTrials,litChecks,rows,scope:"Certificate-assisted lower bound on selected conditional counts; not full tensor evaluation or physical CM. Exact hash comparison uses pinned generator SHA implementation."}
}
const code=fs.readFileSync(process.argv[2],'utf8').split('const fs = require("fs")')[0];
const run=vm.runInNewContext(code+'\nrun');
console.log(JSON.stringify(audit(run,JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
