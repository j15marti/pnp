function audit(src,P0,P1,P2,P3,P4){
 const sha=new Function(src.slice(0,src.indexOf("function compile"))+"\nreturn sha256;")();
 let stats={rankCalls:0,rankXor:0,ops:0,terminalNodes:0,terminalVisits:0,terminalXor:0};
 function rank(F){stats.rankCalls++;let M=new Map();for(let r of F){while(r){let p=r&-r;if(M.has(p)){r^=M.get(p);stats.rankXor++}else{M.set(p,r);break}}}return M.size}
 const b=f=>f.map(BigInt),key=f=>f.join(","),make=F=>new Map(F.map(f=>[key(f),f])),ent=(a,g)=>rank([...b(a),...b(g)])===a.length;
 function remove(M,f){if(!M.delete(key(f)))throw Error("absent target")}
 function has(M,f){if(!M.has(key(f)))throw Error("absent premise")}
 function same(M,F){if(M.size!==F.length||F.some(f=>!M.has(key(f))))throw Error("state mismatch")}
 function half(H,A,p){let k=H.length;if(rank([...b(H),...b(A)])!==k+1||rank([...b(H),...b(A),1n])!==k+2||rank([...b(H),...b(A),BigInt(p)])!==k+1||rank([...b(H),...b(A),BigInt(p)^1n])!==k+2)throw Error("half")}
 function two(H,A,B){let k=H.length,a=b(A),g=b(B),h=b(H);if(rank([...h,...a])!==k+1||rank([...h,...g])!==k+1||rank([...h,...a,1n])!==k+2||rank([...h,...g,1n])!==k+2||rank([...h,...a,...g])!==k+2||rank([...h,...a,...g,1n])!==k+2)throw Error("two")}
 function verifyTree(M,H,t){if(t.leaf!==undefined){has(M,t.leaf);if(!ent(H,t.leaf))throw Error("leaf");return}has(M,t.a);half(H,t.a,t.p);verifyTree(M,[...H,String(BigInt(t.p)^1n)],t.rest)}
 function terminal(F){
 const Q=F.map(b),hi=r=>1n<<BigInt(r.toString(2).length-1);
 function red(r,H){for(let i=H.length-1;i>=0;i--)if(r&hi(H[i])){r^=H[i];stats.terminalXor++}return r}
 function canon(F){let B=[];for(let r of F){r=red(r,B);if(r===1n)return null;if(!r)continue;let p=hi(r);B=B.map(s=>s&p?s^r:s);B.push(r);B.sort((a,b)=>hi(a)<hi(b)?-1:1)}return B}
 let nodes=0,cap=10000;
 function go(H){if(++nodes>cap)return {unknown:true};let freq=new Map(),min=null;
  for(let i=0;i<Q.length;i++){stats.terminalVisits++;let R=canon(Q[i].map(r=>red(r,H)));if(R===null)continue;if(!R.length)return {leaf:i};if(R.length===1){let p=R[0]^1n;let C=canon([...H,p]);if(!C)throw Error("force");return {force:i,p:String(p),next:go(C)}}if(min===null||R.length<min.length)min=R;for(let r of R){let k=String(r&~1n);freq.set(k,(freq.get(k)||0)+1)}}
  if(min===null){let x=H.reduce((s,r)=>s|((r&1n)?hi(r):0n),0n);return {sat:String(x)}}
  let p=min.reduce((a,r)=>(freq.get(String(r&~1n))||0)>(freq.get(String(a&~1n))||0)?r:a)&~1n;let L=go(canon([...H,p]));if(L.sat!==undefined||L.unknown)return L;let R=go(canon([...H,p^1n]));if(R.sat!==undefined||R.unknown)return R;return {p:String(p),zero:L,one:R};
 }
 const T=go([]);stats.terminalNodes+=nodes;
 // Separate checker: no solver simplification; use independent low-pivot augmented row rank.
 function replay(H,T){if(T.unknown)return "UNKNOWN";if(T.sat!==undefined)return "SAT (unchecked branch lift)";if(T.leaf!==undefined){if(rank([...H,...Q[T.leaf]])!==H.length)throw Error("terminal leaf");return "UNSAT"}let p=BigInt(T.p);if(rank([...H,p])!==H.length+1||rank([...H,p,1n])!==H.length+2)throw Error("nonfree split");if(T.force!==undefined){let G=[...H,p^1n];if(rank([...G,...Q[T.force]])!==G.length)throw Error("force proof");return replay([...H,p],T.next)}let a=replay([...H,p],T.zero),c=replay([...H,p^1n],T.one);return a==="UNSAT"&&c==="UNSAT"?"UNSAT":"UNKNOWN"}
 let decision=replay([],T);return {decision,nodes,T};
 }
 let results=[];
 for(let [i,name] of [[0,"joint"],[1,"random"]]){
  let M=make(P0.native[i].projection.finalChart),initial=M.size;
  for(let o of P1.certs[name].operations){has(M,o.a);has(M,o.b);if(key(o.a)===key(o.b))throw Error("same");if(o.op==="absorb"){if(!ent(o.a,o.b))throw Error("absorb");remove(M,o.a)}else{if(o.c.length!==o.a.length-1||o.a.length!==o.b.length||!ent(o.a,o.c)||!ent(o.b,o.c)||rank([...b(o.a),...b(o.b),1n])!==rank([...b(o.a),...b(o.b)]))throw Error("merge");remove(M,o.a);remove(M,o.b);M.set(key(o.c),o.c)}stats.ops++}
  same(M,P1.certs[name].final);
  for(let o of P2.native[i].cert){has(M,o.f);has(M,o.a);has(M,o.b);two(o.f,o.a,o.b);remove(M,o.f);stats.ops++}same(M,P2.native[i].F);
  for(let o of P3.native[i].cert){has(M,o.f);has(M,o.a);has(M,o.b);half(o.f,o.a,o.p);let H=[...o.f,String(BigInt(o.p)^1n)];if(o.c===null){if(!ent(H,o.b))throw Error("subcover")}else{has(M,o.c);two(H,o.b,o.c)}remove(M,o.f);stats.ops++}same(M,P3.native[i].F);
  if(i===1){for(let o of P4.cert){has(M,o.f);verifyTree(M,o.f,o.tree);remove(M,o.f);stats.ops++}same(M,P4.F)}
  let F=[...M.values()].sort((a,b)=>{for(let j=0;j<Math.min(a.length,b.length);j++){let x=BigInt(a[j]),y=BigInt(b[j]);if(x<y)return -1;if(x>y)return 1}return a.length-b.length});
  let hash=sha("["+F.map(f=>"["+f.join(",")+"]").join(",")+"]"),T=terminal(F);
  results.push({name,initial,finalFactors:F.length,finalRows:F.reduce((s,f)=>s+f.length,0),hash,...T})
 }
 return {results,stats};
}
const fs=require('node:fs');const [src,...files]=process.argv.slice(2);console.log(JSON.stringify(audit(fs.readFileSync(src,'utf8'),...files.map(x=>JSON.parse(fs.readFileSync(x,'utf8')))),null,2));
