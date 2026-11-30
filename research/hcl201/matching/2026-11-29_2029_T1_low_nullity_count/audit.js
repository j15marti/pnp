function audit(data, hashFn) {
 const mul=([a,b],[c,d])=>[a*c,a*d+b*c], add=([a,b],[c,d])=>[a+c,b+d];
 const words=Array.from({length:8},(_,i)=>[(i>>2)&1,(i>>1)&1,i&1]), idx=v=>4*v[0]+2*v[1]+v[2];
 let W=words.map(v=>v.some(Boolean)?[1n,0n]:[0n,1n]),results=[];
 for(let depth=0;depth<=4;depth++){
   let next=[];
   for(const [l,m,n] of words){let t=[0n,0n];for(const [a,b,c] of words){let f=[1n,0n];for(const z of [[l,1-a,b],[m,1-b,c],[n,a,1-c],[a,b,c],[1-a,1-b,1-c]])f=mul(f,W[idx(z)]);t=add(t,f)}next.push(t)}W=next;
   for(const sat of [false,true]){let Z=[0n,0n];for(const [x,y,z] of words){let v=sat?[[x,y,y],[1-x,1-y,1-y],[x,z,z],[1-x,1-z,1-z]]:[[x,y,y],[x,1-y,1-y],[1-x,z,z],[1-x,1-z,1-z]];let f=[1n,0n];for(const u of v)f=mul(f,W[idx(u)]);Z=add(Z,f)}
    const r=data.paired.find(x=>x.depth===depth&&x.sat===sat);
    const result=Z.map((x,i)=>{let a={bitLength:x===0n?0:x.toString(2).length,mod1000000007:Number(x%1000000007n),hexSha256:hashFn?hashFn(x.toString(16)):null};if(a.bitLength!==r.counts[i].bitLength||a.mod1000000007!==r.counts[i].mod1000000007||a.hexSha256!==null&&a.hexSha256!==r.counts[i].hexSha256)throw Error("count mismatch");return a});
    results.push({depth,sat,result});}
 }
 return results;
}
if(require.main===module){const fs=require('fs'),crypto=require('crypto');console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),s=>crypto.createHash('sha256').update(s).digest('hex')),null,2));}
