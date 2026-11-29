function auditResults(data){
 function affine(rows){if(!rows.length)return true;let s=new Set([0]),a=rows[0];for(let b of rows){let d=a^b;if(!s.has(d))for(let x of [...s])s.add(x^d)}return s.size===rows.length}
 function majority(rows,w){if(!rows.length)return true;let count=0;for(let x=0;x<2**w;x++){let yes=true;for(let i=0;i<w;i++)for(let j=i;j<w;j++){let m=(1<<i)|(1<<j);if(!rows.some(r=>!((r^x)&m)))yes=false}if(yes)count++}return count===rows.length}
 function test(cert,mode){let R=cert.final, Z=cert[mode==="maj"?"majorityBackdoor":"affineBackdoor"], P=cert[mode==="maj"?"majorityPacking":"affinePacking"];let slices=0,packingWitnesses=[];
 for(let r of R){let mask=r.v.reduce((m,v,j)=>m|(Z.includes(v)?1<<j:0),0);let buckets=new Map();for(let w of r.ok){let k=w&mask;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(w)}
 for(let rows of buckets.values()){slices++;if(!(mode==="maj"?majority(rows,r.v.length):affine(rows)))throw Error("bad strong backdoor")}
 }
 let used=new Set();for(let e of P){if(e.some(v=>used.has(v)))throw Error("packing overlap");for(let v of e)used.add(v);let found=null;
 for(let r of R){if(!e.every(v=>r.v.includes(v)))continue;let mask=r.v.reduce((m,v,j)=>m|(e.includes(v)?1<<j:0),0), S=new Set(r.ok);
 outer:for(let a of r.ok)for(let b of r.ok)for(let c of r.ok){let out=mode==="maj"?(a&b)|(a&c)|(b&c):a^b^c;if(((a^b)|(a^c))===mask&&!S.has(out)){found={row:r.id,a,b,c,out,edge:e};break outer}}
 if(found)break}
 if(!found)throw Error("missing packing witness");packingWitnesses.push(found)
 }return {slices,packingWitnesses}
 }
 return data.results.map(({summary,cert})=>({id:summary.id,certificateHash:summary.certificateHash,maj:test(cert,"maj"),xor:test(cert,"xor")}))
}
const fs=require('fs');console.log(JSON.stringify(auditResults(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
