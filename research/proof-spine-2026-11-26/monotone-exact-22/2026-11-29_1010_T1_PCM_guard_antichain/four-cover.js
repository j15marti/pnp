function fourth(D){
 const stats={scans:0,xors:0,checks:0,deleted:0};const limit=3000000;const hi=r=>1n<<BigInt(r.toString(2).length-1);
 function red(r,F){for(let i=F.length-1;i>=0;i--)if(r&hi(F[i])){r^=F[i];stats.xors++}return r}
 function rel(G,F){let p=0n;for(let r of G){r=red(r,F);if(!r)continue;if(r===1n)return null;if(p&&p!==r)return null;p=r}return p}
 function canon(F){let B=[];for(let r of F){r=red(r,B);if(r===1n)return null;if(!r)continue;let p=hi(r);B=B.map(s=>s&p?s^r:s);B.push(r);B.sort((a,b)=>hi(a)<hi(b)?-1:1)}return B}
 function rank(F){let M=new Map();for(let r of F){while(r){let p=r&-r;if(M.has(p))r^=M.get(p);else{M.set(p,r);break}}}return M.size}
 function verify(H,t,F){stats.checks++;let n=H.length;if(t.leaf!==undefined){if(rank([...H,...F[t.leaf]])!==n)throw Error("leaf");return}
 let p=BigInt(t.p),A=F[t.a];if(rank([...H,...A])!==n+1||rank([...H,...A,1n])!==n+2||rank([...H,...A,p])!==n+1||rank([...H,...A,p^1n])!==n+2)throw Error("half");verify([...H,p^1n],t.rest,F)}
 let capped=false;
 function find(H,F,skip,k){
 let halves=new Map();
 for(let j=0;j<F.length;j++){if(!F[j]||skip.has(j))continue;if(++stats.scans>limit){capped=true;return null}let p=rel(F[j],H);if(p===null)continue;if(p===0n)return {leaf:j};let other=halves.get(String(p^1n));if(other!==undefined)return {a:j,p:String(p),rest:{leaf:other}};halves.set(String(p),j)}
 if(k<=2)return null;
 for(let [s,j] of halves){let K=canon([...H,BigInt(s)^1n]);let sub=find(K,F,new Set([...skip,j]),k-1);if(sub)return {a:j,p:s,rest:sub};if(capped)return null}return null}
 let a=D.native[1],F=a.F.map(f=>f.map(BigInt));F.sort((a,b)=>b.length-a.length||a.join(",").localeCompare(b.join(",")));let cert=[],rows=F.reduce((s,f)=>s+f.length,0);
 for(let i=0;i<F.length;i++){if(!F[i])continue;let f=F[i],t=find(f,F,new Set([i]),4);if(capped)break;if(t){verify(f,t,F);function exp(t){return t.leaf!==undefined?{leaf:F[t.leaf].map(String)}:{a:F[t.a].map(String),p:t.p,rest:exp(t.rest)}}cert.push({f:f.map(String),tree:exp(t)});rows-=f.length;F[i]=null;stats.deleted++}if(rows<=a.reserve)break}
 return {alias:a.alias,rows,factors:F.filter(Boolean).length,reserve:a.reserve,capped,stats,limit,cert,F:F.filter(Boolean).map(f=>f.map(String))};
}
const fs=require('node:fs');console.log(JSON.stringify(fourth(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
