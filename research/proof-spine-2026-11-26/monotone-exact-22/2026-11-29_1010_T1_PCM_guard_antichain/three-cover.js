function third(D){
 let stats={scans:0,xors:0,halfCandidates:0,checks:0,deleted:0},limit=3000000;const hi=r=>1n<<BigInt(r.toString(2).length-1);
 function red(r,F){for(let i=F.length-1;i>=0;i--)if(r&hi(F[i])){r^=F[i];stats.xors++}return r}
 function rel(G,F){let p=0n;for(let r of G){r=red(r,F);if(!r)continue;if(r===1n)return null;if(p&&p!==r)return null;p=r}return p}
 function canon(F){let B=[];for(let r of F){r=red(r,B);if(r===1n)return null;if(!r)continue;let p=hi(r);B=B.map(s=>s&p?s^r:s);B.push(r);B.sort((a,b)=>hi(a)<hi(b)?-1:1)}return B}
 function rank(F){let M=new Map();for(let r of F){while(r){let p=r&-r;if(M.has(p))r^=M.get(p);else{M.set(p,r);break}}}return M.size}
 function audit(F,A,B,C,p){stats.checks++;let n=F.length;
  if(rank([...F,...A])!==n+1||rank([...F,...A,1n])!==n+2||rank([...F,...A,p])!==n+1||rank([...F,...A,p^1n])!==n+2)throw Error("first half");
  let H=[...F,p^1n],k=n+1;
  if(C===null){if(rank([...H,...B])!==k)throw Error("one cover");return}
  if(rank([...H,...B])!==k+1||rank([...H,...C])!==k+1||rank([...H,...B,1n])!==k+2||rank([...H,...C,1n])!==k+2||rank([...H,...B,...C])!==k+2||rank([...H,...B,...C,1n])!==k+2)throw Error("second half");
 }
 function reduce(input){let F=input.map(f=>f.map(BigInt));F.sort((a,b)=>b.length-a.length||a.join(",").localeCompare(b.join(",")));let cert=[],capped=false;outer:for(let i=0;i<F.length;i++){let f=F[i];if(!f)continue;let seen=new Set();for(let j=0;j<F.length;j++){if(j===i||!F[j])continue;if(++stats.scans>limit){capped=true;break outer}let p=rel(F[j],f);if(!p||seen.has(String(p)))continue;seen.add(String(p));stats.halfCandidates++;let H=canon([...f,p^1n]),M=new Map();if(!H)throw Error("complement");for(let k=0;k<F.length;k++){if(k===i||k===j||!F[k])continue;if(++stats.scans>limit){capped=true;break outer}let q=rel(F[k],H);if(q===null)continue;let l=q===0n?null:M.get(String(q^1n));if(q===0n||l!==undefined){audit(f,F[j],F[k],l===null?null:F[l],p);cert.push({f:f.map(String),a:F[j].map(String),b:F[k].map(String),c:l===null?null:F[l].map(String),p:String(p)});F[i]=null;stats.deleted++;break}M.set(String(q),k)}if(!F[i])break}}
 return {F:F.filter(Boolean).map(f=>f.map(String)),cert,capped}}
 let native=[];for(let a of D.native){stats.scans=0;let Q=reduce(a.F);native.push({alias:a.alias,rows:Q.F.reduce((s,f)=>s+f.length,0),factors:Q.F.length,reserve:a.reserve,scans:stats.scans,...Q})}return {native,stats,limit};
}
const fs=require('node:fs');console.log(JSON.stringify(third(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
