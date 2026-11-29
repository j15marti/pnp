
function project(z){
 let F=[],seen=new Set(),trace=[],cost={tuples:0,scans:0,joins:0,forced:0};
 for(let r of z.rows){let v=[...new Set(r.map(x=>x[0]))].sort((a,b)=>a-b),R=[];for(let w=0;w<2**v.length;w++){cost.tuples++;if(r.reduce((a,[i,s])=>a+(((w>>v.indexOf(i))&1)^s),0)===2)R.push(w)}let key=v+":"+R;if(!seen.has(key)){F.push({v,R});seen.add(key)}}
 let dom=new Uint8Array(z.n).fill(3),ch=true;while(ch){ch=false;for(let f of F){f.R=f.R.filter(w=>{cost.scans++;return f.v.every((x,j)=>dom[x]&(1<<((w>>j)&1)))});if(!f.R.length)return {bad:true,cost};for(let j=0;j<f.v.length;j++){let d=f.R.reduce((a,w)=>a|(1<<((w>>j)&1)),0);if(d!==dom[f.v[j]]){dom[f.v[j]]=d;cost.forced++;ch=true}}}}
 for(;;){let B=new Map();for(let f of F)for(let x of f.v){if(!B.has(x))B.set(x,[]);B.get(x).push(f)}let best;
 for(let [x,fs] of B){cost.scans+=fs.length;if(fs.length>2)continue;let v=[...new Set(fs.flatMap(f=>f.v))].sort((a,b)=>a-b);if(v.length>5)continue;let k=[fs.length,v.length,x];if(!best||k[0]<best.k[0]||k[0]===best.k[0]&&(k[1]<best.k[1]||k[1]===best.k[1]&&k[2]<best.k[2]))best={x,fs,v,k}}
 if(!best)break;let {x,fs,v}=best,nv=v.filter(y=>y!==x),wit=new Map();for(let w=0;w<2**v.length;w++){let ok=fs.every(f=>{cost.joins++;let q=f.v.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);return f.R.includes(q)});if(ok){let q=nv.reduce((a,y,j)=>a|(((w>>v.indexOf(y))&1)<<j),0);wit.set(q,(w>>v.indexOf(x))&1)}}if(!wit.size)return {bad:true,cost};trace.push({x,nv,wit:[...wit]});F=F.filter(f=>!fs.includes(f));if(nv.length)F.push({v:nv,R:[...wit.keys()].sort((a,b)=>a-b)})
 }
 return {F,trace,cost};
}
function chart(F){
 let vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),anchor=vars.find(v=>F.every(f=>f.v.includes(v))),nae=anchor!==undefined&&F.every(f=>{let miss=[];for(let i=0;i<2**f.v.length;i++)if(!f.R.includes(i))miss.push(i);return f.v.length===4&&miss.length===2&&(miss[0]^miss[1])===15});
 let gauge=anchor===undefined?vars[0]:anchor,ix=new Map(vars.map((x,i)=>[x,i+1])),C=[];
 if(!F.every(f=>f.R.every(w=>f.R.includes(w^((1<<f.v.length)-1)))))throw Error("gauge");
 for(let f of F)for(let w=0;w<2**f.v.length;w++)if(!f.R.includes(w)){let c=[];let sat=false;f.v.forEach((x,i)=>{let l=((w>>i)&1)?-ix.get(x):ix.get(x);if(x===gauge){if(l<0)sat=true}else c.push(l)});if(!sat)C.push(c)}
 return {vars,anchor,nae,gauge,C,n:vars.length,gi:ix.get(gauge)};
}
function covers(C,n){
 let triples=[];for(let c of C)for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)for(let k=j+1;k<c.length;k++)triples.push([Math.abs(c[i]),Math.abs(c[j]),Math.abs(c[k])]);
 let cost=0,H=new Set(),P=new Set(),packing=0,matching=0;
 for(let t of triples){cost+=3;if(t.every(v=>!H.has(v))){t.forEach(v=>H.add(v));packing++}}
 let edges=[];for(let t of triples)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)edges.push([t[i],t[j]]);
 for(let t of edges){cost+=2;if(t.every(v=>!P.has(v))){t.forEach(v=>P.add(v));matching++}}
 function prune(S,E){for(let x of [...S].reverse()){S.delete(x);if(E.some(t=>{cost+=t.length;return !t.some(v=>S.has(v))}))S.add(x)}return [...S].sort((a,b)=>a-b)}
 return {H:prune(H,triples),P:prune(P,edges),packing,matching,cost};
}
function engine(C,n,mode,cover=[],depth=99,cap=3000000){
 let cost={visits:0,reach:0,pairs:0,nodes:0,score:0},spent=()=>Object.values(cost).reduce((a,b)=>a+b,0),cut=false,leaves=[],pairUnion=new Uint8Array((n+1)*(n+1)),base=new Int8Array(n+1).fill(-1),peakDepth=0;
 function closure(A){let ch=true;while(ch){ch=false;for(let c of C){let u=[],sat=false;for(let l of c){cost.visits++;let v=A[Math.abs(l)];if(v===Number(l>0)){sat=true;break}if(v<0)u.push(l)}if(sat)continue;if(!u.length)return null;if(u.length===1){A[Math.abs(u[0])]=Number(u[0]>0);ch=true}}if(spent()>cap){cut=true;return null}}let R=[];for(let c of C){cost.visits+=c.length;if(!c.some(l=>A[Math.abs(l)]===Number(l>0)))R.push(c.filter(l=>A[Math.abs(l)]<0))}return R}
 const idx=l=>2*(Math.abs(l)-1)+Number(l<0),lit=(v,b)=>2*(v-1)+(1-b);
 function reach(R,A){let m=2*n,B=Array.from({length:m},(_,i)=>1n<<BigInt(i));for(let c of R)if(c.length===2){let a=idx(c[0]),b=idx(c[1]);B[a^1]|=1n<<BigInt(b);B[b^1]|=1n<<BigInt(a);cost.reach+=2}for(let v=1;v<=n;v++)if(A[v]>=0){let a=lit(v,A[v]);B[a^1]|=1n<<BigInt(a);cost.reach++}
 for(let k=0;k<m;k++){let b=1n<<BigInt(k);for(let i=0;i<m;i++){cost.reach++;if(B[i]&b)B[i]|=B[k]}}
 const has=(a,b)=>Boolean(B[a]&(1n<<BigInt(b)));let bad=0;for(let v=1;v<=n;v++){let a=lit(v,0);if(has(a,a^1)&&has(a^1,a)){bad=v;break}}
 return {has,bad};
 }
 function addLeaf(A,Q){leaves.push([...A]);for(let i=1;i<=n;i++)for(let j=i+1;j<=n;j++){let pos=i*(n+1)+j;for(let a=0;a<2;a++)for(let b=0;b<2;b++){cost.pairs++;if(A[i]>=0&&A[i]!==a||A[j]>=0&&A[j]!==b)continue;let u=lit(i,a),v=lit(j,b);if(Q&&(Q.has(u,u^1)||Q.has(v,v^1)||Q.has(u,v^1)||Q.has(v,u^1)))continue;pairUnion[pos]|=1<<(2*a+b)}}}
 function walk(A,d){cost.nodes++;peakDepth=Math.max(peakDepth,d);if(spent()>cap){cut=true;return ["cap"]}let R=closure(A);if(cut)return ["cap"];if(!R)return ["up"];if(!R.length){let w=[...A].map(x=>x<0?0:x);return ["sat",w]}
 let Q=mode==="plain"||mode==="frontierUP"?null:reach(R,A);if(spent()>cap){cut=true;return ["cap"]}if(Q?.bad)return ["scc",Q.bad];
 if(mode.startsWith("frontier")&&d===depth){addLeaf(A,Q);return ["open"]}
 let scores=new Map();for(let c of R)if(mode==="plain"||c.length>2)for(let l of c){cost.score++;let v=Math.abs(l);scores.set(v,(scores.get(v)||0)+1)}
 if(!scores.size){ // binary-only, construct assignment by greedily adding consistent units, with full final verification.
 let W=A.slice();for(let v=1;v<=n;v++)if(W[v]<0){let RR=closure(W);if(cut)return ["cap"];if(!RR)throw Error("greedy");let B=reach(RR,W);let a=lit(v,0);W[v]=B.has(a,a^1)?1:0;if(spent()>cap){cut=true;return ["cap"]}}if(!C.every(c=>c.some(l=>W[Math.abs(l)]===Number(l>0))))throw Error("2sat witness");return ["sat",[...W]]}
 let candidates=[...scores].sort((a,b)=>b[1]-a[1]||a[0]-b[0]);let v=mode==="fixed"?cover.find(x=>A[x]<0&&scores.has(x)):candidates[0][0];if(v===undefined)throw Error("cover");
 let L=A.slice();L[v]=0;let a=walk(L,d+1);if(a[0]==="sat"||cut)return a;let Rr=A.slice();Rr[v]=1;let b=walk(Rr,d+1);if(b[0]==="sat"||cut)return b;return ["split",v,a,b];
 }
 let tree=walk(base,0);let stat=t=>t[0]==="split"?(stat(t[2])&&stat(t[3])):["up","scc"].includes(t[0]);let status=tree[0]==="sat"?"SAT":cut?"UNKNOWN":stat(tree)?"UNSAT":"UNKNOWN";
 let exclusions=[];if(!cut&&status==="UNKNOWN"&&mode.startsWith("frontier"))for(let i=1;i<=n;i++)for(let j=i+1;j<=n;j++)if(pairUnion[i*(n+1)+j]!==15)exclusions.push([i,j,pairUnion[i*(n+1)+j]]);
 return {status,tree,cost,spent:spent(),peakDepth,open:leaves.length,exclusions};
}
function replay(C,n,T){
 let cost=0;const idx=l=>2*(Math.abs(l)-1)+Number(l<0);
 function visit(t,A){let ch=true,bad=false;while(ch&&!bad){ch=false;for(let c of C){let live=[],sat=false;for(let l of c){cost++;if(A[Math.abs(l)]===Number(l>0)){sat=true;break}if(A[Math.abs(l)]<0)live.push(l)}if(sat)continue;if(!live.length){bad=true;break}if(live.length===1){A[Math.abs(live[0])]=Number(live[0]>0);ch=true}}}
 if(t[0]==="up")return bad;if(bad)return false;if(t[0]==="scc"){let G=Array.from({length:2*n},()=>[]);for(let c of C){if(c.some(l=>A[Math.abs(l)]===Number(l>0)))continue;let r=c.filter(l=>A[Math.abs(l)]<0);if(r.length===2){let a=idx(r[0]),b=idx(r[1]);G[a^1].push(b);G[b^1].push(a)}}function path(a,b){let s=new Set([a]),q=[a];for(let i=0;i<q.length;i++)for(let v of G[q[i]]){cost++;if(!s.has(v)){s.add(v);q.push(v)}}return s.has(b)}let v=2*(t[1]-1);return path(v,v^1)&&path(v^1,v)}
 if(t[0]==="split"){let v=t[1];if(A[v]>=0)return false;let B=A.slice();B[v]=0;A[v]=1;return visit(t[2],B)&&visit(t[3],A)}return false}
 return {ok:visit(T,new Int8Array(n+1).fill(-1)),cost}
}
function run(compile,sha,norm,prior,corp,reg){
 const roots=[];let budget=0;
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corp.instances.find(q=>q.id===id),r=reg.instances.find(q=>q.alias==="EB-"+id),G=compile(x),s=JSON.stringify(G.network)+"\n",hash=sha(s),map=sha(JSON.stringify(G.source_map)+"\n");if(hash!==r.sha256||s.length*8!==r.N_bits||map!==r.source_map_sha256||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("auth");let z=norm(G.network),p=project(z);if(p.bad)throw Error("projection");let c=chart(p.F),cv=covers(c.C,c.n),arms={};for(let [k,m,h,d] of [["plain","plain",[],99],["adaptive","adaptive",[],99],["fixed","fixed",cv.H,99],["frontierUP","frontierUP",[],4],["frontierSCC","frontierSCC",[],4]]){let a=engine(c.C,c.n,m,h,d,3000000);if(a.status==="UNSAT"){a.replay=replay(c.C,c.n,a.tree);if(!a.replay.ok)throw Error("replay "+k)}if(a.status==="SAT")throw Error("unexpected SAT");arms[k]=a;budget+=a.spent+(a.replay?.cost||0)}
 let C=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),cc=engine(C,x.nvars,"plain",[],99,3000000);if(cc.status==="UNSAT"){cc.replay=replay(C,x.nvars,cc.tree);if(!cc.replay.ok)throw Error("companion replay")}
 const T=prior.tags(p.F),trellis=prior.periodSolver(T.S,0n,{cap:1024});roots.push({id,hash,N:r.N_bits,map,normal:z.n,representatives:z.ids,projection:{factors:p.F.length,eliminations:p.trace.length,cost:p.cost,chartHash:sha(JSON.stringify(p.F)+"\n")},chart:c,covers:cv,arms,companion:cc,trellis});
 }
 let controls=[];for(let n of [8,16,32,64])for(let sat of [true,false]){let C=[];for(let i=2;i<n;i++){C.push([1,i,i+1]);C.push([-1,-i,-(i+1)])}if(!sat){C.push([1]);C.push([-1])}let cv=covers(C,n),a=engine(C,n,"adaptive",[],99,3000000);if(a.status!==(sat?"SAT":"UNSAT"))throw Error("control");if(!sat&&!replay(C,n,a.tree).ok)throw Error("control replay");controls.push({n,sat,cover:cv.H.length,partition:cv.P.length,status:a.status,cost:a.spent,nodes:a.cost.nodes})}
 return {roots,controls,budget};
}

if(require.main===module){const fs=require('node:fs');let [c,b,r,p]=process.argv.slice(2).map(f=>fs.readFileSync(f,'utf8'));let compile=Function(c.slice(c.indexOf('function compile('),c.indexOf('function auditLocal('))+'\nreturn compile')();let lib=Function(p.slice(0,p.lastIndexOf('const fs=require'))+'\nreturn {sha,norm,tags,periodSolver}')();console.log(JSON.stringify(run(compile,lib.sha,lib.norm,lib,JSON.parse(b),JSON.parse(r)),null,2));}
