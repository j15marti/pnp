// independent low-pivot replay and original CNF checker
function independent(n,rows){
 const bit=i=>1n<<BigInt(i),rhs=bit(n),mask=rhs-1n;
 let B=Array(n).fill(0n),rank=0,ops=0;
 function red(a){for(let i=0;i<n;i++){ops++;if(B[i]&&(a&bit(i)))a^=B[i];}return a;}
 function add(a){a=red(a);if(!(a&mask))return a?-1:0;for(let i=0;i<n;i++)if(a&bit(i)){B[i]=a;rank++;return 1;}}
 let factors=[],seen=new Set();
 function par(w){let p=0;while(w){p^=1;w&=w-1;}return p;}
 for(let i=0;i<rows.length;i++){let v=[...new Set(rows[i].map(a=>a[0]))].sort((a,b)=>a-b),ws=[];for(let w=0;w<2**v.length;w+=2)if(rows[i].reduce((s,[x,t])=>s+(((w>>v.indexOf(x))&1)^t),0)===2)ws.push(w);let key=v.join(",")+":"+ws.join(",");if(!seen.has(key)){seen.add(key);factors.push({v,ws,owner:i});}}
 function eq(f,m){let a=0n;for(let j=0;j<f.v.length;j++)if(m>>j&1)a^=bit(f.v[j]);return a;}
 for(let f of factors)for(let m=1;m<2**f.v.length;m++)if(!par(m)&&f.ws.every(w=>par(m&w)===par(m&f.ws[0])))if(add(eq(f,m)^(par(m&f.ws[0])?rhs:0n))<0)throw Error("root inconsistent");
 let baseRank=rank,base=B.slice(),chars=new Set(),index=new Map(),descs=[];
 for(let i=0;i<factors.length;i++){let f=factors[i],D=new Map();for(let m=1;m<2**f.v.length;m++)if(!par(m)){let e=red(eq(f,m)),k=e&mask,t=e&rhs?1:0; if(!D.has(k))D.set(k,[]);D.get(k).push([m,t]);if(k)chars.add(k);}
 let data=f.ws.map(w=>{let v=new Map();for(let [k,a] of D){let vs=a.map(([m,t])=>par(m&w)^t);if(vs.some(s=>s!==vs[0])||(!k&&vs[0]))throw Error("unexpected invalid phase");v.set(k,vs[0]);}return v;});
 for(let k of D.keys())if(k){if(!index.has(k))index.set(k,[]);index.get(k).push(i);}descs.push(data);}
 let edgeMap=new Map();
 for(let [k,ls] of index)for(let i=0;i<ls.length;i++)for(let j=i+1;j<ls.length;j++){let key=ls[i]+","+ls[j];if(!edgeMap.has(key))edgeMap.set(key,[]);edgeMap.get(key).push(k);}
 let supports=0,tests=0;
 for(let [key,ks] of edgeMap){let [i,j]=key.split(",").map(Number);for(let [a,b] of [[i,j],[j,i]])for(let w of descs[a]){let ok=false;for(let z of descs[b]){tests++;if(ks.every(k=>w.get(k)===z.get(k))){ok=true;break;}}if(!ok)throw Error("unsupported");supports++;}}
 B.fill(0n);rank=0;for(let a of chars)add(a);
 return {baseRank,characters:chars.size,characterRank:rank,codim:chars.size-rank,pairEdges:edgeMap.size,phaseSupportChecks:supports,pairTests:tests,fieldScanOps:ops};
}
function cnfProof(dimacs){
 let [h,...lines]=dimacs.trimEnd().split("\n"),n=Number(h.split(" ")[2]),F=lines.map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0,verifies=0,cap=1000000;
 function solve(a){if(++nodes>cap)return {kind:"cap"};let units=[];for(;;){let changed=false;for(let i=0;i<F.length;i++){let hit=false,un=[];for(let l of F[i]){visits++;let x=a[Math.abs(l)-1];if(x<0)un.push(l);else if(x===Number(l>0)){hit=true;break;}}if(hit)continue;if(!un.length)return {units,kind:"conflict",clause:i};if(un.length===1){let l=un[0];a[Math.abs(l)-1]=Number(l>0);units.push([l,i]);changed=true;}}if(!changed)break;}
 let scores=Array(n).fill(0),uns=0;for(let c of F)if(!c.some(l=>a[Math.abs(l)-1]===Number(l>0))){uns++;for(let l of c)if(a[Math.abs(l)-1]<0)scores[Math.abs(l)-1]++;}
 if(!uns)return {units,kind:"sat",a:[...a]};let x=scores.indexOf(Math.max(...scores));let lo=a.slice(),hi=a.slice();lo[x]=0;hi[x]=1;return {units,kind:"branch",x,lo:solve(lo),hi:solve(hi)};}
 const tree=solve(new Int8Array(n).fill(-1));
 function check(t,a){for(let [l,i] of t.units||[]){verifies++;if(a[Math.abs(l)-1]>=0||!F[i].includes(l)||F[i].some(k=>k!==l&&a[Math.abs(k)-1]!==Number(k<0)))return false;a[Math.abs(l)-1]=Number(l>0);}
 if(t.kind==="conflict"){verifies++;return F[t.clause].every(l=>a[Math.abs(l)-1]===Number(l<0));}
 if(t.kind!=="branch"||a[t.x]>=0)return false;let lo=a.slice(),hi=a.slice();lo[t.x]=0;hi[t.x]=1;return check(t.lo,lo)&&check(t.hi,hi);}
 return {nodes,visits,verifies,verified:check(tree,new Int8Array(n).fill(-1)),tree};
}
function feedback(dimacs){
 let [h,...ls]=dimacs.trimEnd().split("\n"),n=+h.split(" ")[2],F=ls.map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1));
 let visits=0;function score(a){let violations=0,res=0;for(let c of F){let k=0,s=0;for(let l of c){visits++;if(a[Math.abs(l)-1]===Number(l>0)){k++;s+=l>0?1:-1;}}if(!k)violations++;else if((s%3+3)%3===0)res++;}return [violations,res];}
 let allTrue=score(Array(n).fill(1))[0],allFalse=score(Array(n).fill(0))[0];
 function descent(tie){let a=Array(n).fill(0),moves=[],p=score(a);for(;;){let best=p,b=-1;for(let i=0;i<n;i++){a[i]^=1;let q=score(a);a[i]^=1;if(q[0]<p[0]&&(b<0||q[0]<best[0]||(tie&&q[0]===best[0]&&q[1]<best[1]))){b=i;best=q;}}if(b<0)break;a[b]^=1;p=best;moves.push(b+1);}return {moves,violations:p[0],signedResidueZero:p[1]};}
 return {allTrue,allFalse,table:descent(false),residue:descent(true),literalVisits:visits};
}
// Run with the pinned compiler, corpus, registry and projective.js
const fs=require("fs");const [cs,bs,rs,ps]=process.argv.slice(2).map(x=>fs.readFileSync(x,"utf8"));const compile=new Function(cs.slice(cs.indexOf("function compile("),cs.indexOf("function auditLocal("))+";return compile;")();const {sha,norm,tableSolve}=new Function(ps.slice(0,ps.indexOf("if(typeof process"))+";return {sha,norm,tableSolve};")();const corpus=JSON.parse(bs),registry=JSON.parse(rs);for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(q=>q.id===id),r=registry.instances.find(q=>q.alias==="EB-"+id),g=compile(x),s=JSON.stringify(g.network)+"\n";if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256)throw Error("auth");let z=norm(g.network);console.log(JSON.stringify({id,independent:independent(z.n,z.rows),baseline:tableSolve(z.n,z.rows),proof:cnfProof(x.dimacs),feedback:feedback(x.dimacs)}));}
