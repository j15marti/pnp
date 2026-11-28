// Run: node tagged.js compile.js benchmarks.json instance-registry-v1.json checker.js
function tagged(rows,cap=3000000){
 let work=0;const tick=(n=1)=>{work+=n;if(work>cap)throw Error("cap")};
 const occ=new Map(), masks=rows.map(r=>r.v.map(()=>0n));let dim=0;
 rows.forEach((r,i)=>r.v.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])}));
 for(const list of occ.values()){const [a,b]=list[0];for(const [i,j] of list.slice(1)){let h=1n<<BigInt(dim++);masks[a][b]^=h;masks[i][j]^=h}}
 const D=rows.map((r,i)=>[...new Set(r.ok.map(w=>r.v.reduce((s,v,j)=>{tick();return s^(((w>>j)&1)?masks[i][j]:0n)},0n)))]);
 const basis=[],steps=[];function red(x){for(const [p,h] of basis){tick();if(x&p)x^=h}return x}
 function add(h){h=red(h);if(!h)return false;basis.push([1n<<BigInt(h.toString(2).length-1),h]);return true}
 let passes=0,rank=0,after=null,status="UNKNOWN",allRows=D.reduce((a,s)=>a+s.length,0);
 try{for(;;){const before=basis.length;passes++;for(let i=0;i<D.length;i++){let S=[...new Set(D[i].map(red))],T=new Set(S);if(!S.length){status="NO empty";break}for(const x of S){let h=x^S[0];if(!h)continue;let ok=true;for(const y of S){tick();if(!T.has(y^h)){ok=false;break}}if(ok&&add(h))steps.push(i)}}if(before===basis.length||status!=="UNKNOWN")break;}
 rank=basis.length;const Q=D.map(S=>[...new Set(S.map(red))]);after=Q.reduce((a,s)=>a+s.length,0);if(Q.every(S=>S.length===1)){status=Q.reduce((a,S)=>a^S[0],0n)?"NO singleton":"YES quotient (lift not tested)"}else if(Q.every(S=>S.length)){let anchor=Q.reduce((a,S)=>a^S[0],0n);for(const S of Q)for(const x of S)add(x^S[0]);if(red(anchor))status="NO affine envelope"}
 }catch(e){if(String(e)!=="Error: cap")throw e;status="UNKNOWN cap";rank=steps.length}
 return {dim,privateCarriers:[...occ.values()].filter(x=>x.length===1).length,owners:rows.length,allRows,after,rank,passes,status,work}
}
function feedback(x){
 const clauses=x.dimacs.trimEnd().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1));let visits=0;
 function measure(a){let bad=0,r=0;for(const c of clauses){let k=0,h=0;for(const l of c){visits++;let s=a[Math.abs(l)]===Number(l>0)?Math.sign(l):0;k+=s*s;h+=s}if(!k)bad++;else if(h%3===0)r++}return [bad,r]}
 function run(start,residue){let a=Array(x.nvars+1).fill(start),initial=measure(a)[0],steps=0,ties=0;while(true){let cur=measure(a),best=null,plain=null;for(let j=1;j<=x.nvars;j++){a[j]^=1;let s=measure(a);a[j]^=1;if(s[0]>=cur[0])continue;if(!plain||s[0]<plain.s[0])plain={j,s};if(!best||s[0]<best.s[0]||(residue&&s[0]===best.s[0]&&s[1]<best.s[1]))best={j,s}}if(!best)return {initial,final:cur[0],steps,ties};if(best.j!==plain.j)ties++;a[best.j]^=1;steps++}}
 const arms=[0,1].map(s=>({start:s,table:run(s,false),residue:run(s,true)}));return {arms,literalVisits:visits}
}
const fs=require("node:fs");const [cs,bs,rs,ps]=process.argv.slice(2).map(p=>fs.readFileSync(p,"utf8"));const compile=new Function(cs.slice(cs.indexOf("function compile"),cs.indexOf("function auditLocal"))+";return compile;")();const {sha,analyze}=new Function(ps.slice(0,ps.indexOf("const fs=require"))+";return {sha,analyze};")();const corpus=JSON.parse(bs),reg=JSON.parse(rs);for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==="EB-"+id),g=compile(x),s=JSON.stringify(g.network)+"\n";if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");const a=analyze(g.network,20000000);console.log(JSON.stringify({id,status:a.status,work:a.work,nodes:a.nodes,taggedRoot:tagged(a.start),taggedAfterPair:tagged(a.rows),feedback:feedback(x)}));} const x={nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 -2 3 0\n"},g=compile(x),a=analyze(g.network,20000000);console.log(JSON.stringify({status:a.status,sha:sha(JSON.stringify(g.network)+"\n"),N:(JSON.stringify(g.network)+"\n").length*8,taggedRoot:tagged(a.start),taggedAfterPair:tagged(a.rows)}));
