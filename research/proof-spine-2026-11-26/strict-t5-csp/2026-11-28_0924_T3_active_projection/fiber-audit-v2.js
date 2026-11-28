const fs=require('node:fs');
function fiberAudit(G,E,proof,gauge,peer){
 const n=E.H.length,id=new Map(E.H.map((x,i)=>[x,i+1])),gi=id.get(gauge);if(!gi)throw Error("bad gauge");let ops={table:0,word:0,clause:0,graph:0,port:0,quotient:0,aliasCheck:0};
 // Match peer chart by exact scope/support multiset; clause literals are one-based positions in peer.H.
 let comparison=null;if(peer){if(peer.id!==E.hash||peer.N!==E.N||JSON.stringify(peer.H)!==JSON.stringify(E.H))throw Error("source or namespace mismatch");const key=(B,w)=>JSON.stringify([B,w.slice().sort((a,b)=>a-b)]);let a=E.regions.map(r=>key(r.B,r.words)).sort(),b=peer.regionalTables.map(r=>key(r.B.map(i=>peer.H[i]),r.words)).sort();if(JSON.stringify(a)!==JSON.stringify(b))throw Error("regional support mismatch");comparison={regions:a.length,words:E.regions.reduce((q,r)=>q+r.words.length,0),mapping:"identical ordered representative ports; identical scope/support multiset"}}
 const T=E.regions.map(r=>({B:r.B.map(x=>id.get(x)),words:r.words}));
 function propagate(db,ass,C,cap=3000000){let A=new Int8Array(n+1);function put(l){let i=Math.abs(l),s=l>0?1:-1;if(A[i]&&A[i]!==s)return false;A[i]=s;return true}if(!put(-gi))throw Error("gauge");for(let l of ass)if(!put(l))return {bad:true,A};for(;;){let changed=false;
 for(let r of T){C.table++;let count=0,one=0,all=(1<<r.B.length)-1;for(let w of r.words){if(++C.word>cap)return {cap:true,A};let ok=true;for(let j=0;j<r.B.length;j++){let s=A[r.B[j]];if(s&&s!==((w>>j&1)?1:-1)){ok=false;break}}if(ok){count++;one|=w;all&=w}}if(!count)return {bad:true,A};for(let j=0;j<r.B.length;j++){let i=r.B[j];if(A[i])continue;if(!(one>>j&1)){A[i]=-1;changed=true}else if(all>>j&1){A[i]=1;changed=true}}}
 for(let c of db){let miss=[],hit=false;for(let l of c){C.clause++;let s=A[Math.abs(l)];if(s===(l>0?1:-1)){hit=true;break}if(!s)miss.push(l)}if(hit)continue;if(!miss.length)return {bad:true,A};if(miss.length===1){if(!put(miss[0]))return {bad:true,A};changed=true}}
 if(!changed)return {bad:false,A}}
 }
 function scc(db){let ix=l=>l>0?l-1:n-l-1, a=Array.from({length:2*n},(_,i)=>new Set([i]));for(let c of db.concat([[-gi]])){if(c.length===1)a[ix(-c[0])].add(ix(c[0]));else if(c.length===2){a[ix(-c[0])].add(ix(c[1]));a[ix(-c[1])].add(ix(c[0]))}}
 for(let i=0;i<2*n;i++){let q=[...a[i]];for(let j=0;j<q.length;j++)for(let v of a[q[j]]){ops.graph++;if(!a[i].has(v)){a[i].add(v);q.push(v)}}}
 let path=(u,v)=>a[ix(u)].has(ix(v)),units=[],aliases=[];
 for(let i=1;i<=n;i++){let p=path(i,-i),q=path(-i,i);if(p&&q)return {bad:true,variable:i};if(p)units.push(-i);if(q)units.push(i);for(let j=1;j<i;j++)for(let sign of [1,-1])if(path(i,sign*j)&&path(sign*j,i))aliases.push([i,sign*j])}return {bad:false,units,aliases}}
 // Incorporate binary original table clauses, not arbitrary clauses under the other gauge.
 let base=E.F.filter(c=>c.length===2),db=base.slice(),pre=scc(db),last={prefix:0,relations:pre},accepted=[],replay={table:0,word:0,clause:0},term=null;
 for(let i=0;i<proof.length;i++){let c=proof[i];if(!c.every(x=>x&&Math.abs(x)<=n))throw Error("literal namespace");let r=propagate(db,c.map(l=>-l),replay);if(r.cap)throw Error("replay cap");if(!r.bad)throw Error("invalid peer RUP row "+i);db.push(c);accepted.push(c);let z=scc(db);if(z.bad){let a=propagate(db,[z.variable],replay),b=propagate(db,[-z.variable],replay);if(!a.bad||!b.bad)throw Error("SCC terminal independently failed");term={prefix:i+1,port:E.H[z.variable-1],type:"opposing assumptions"};break}let u=propagate(db,[],replay);if(u.cap)throw Error("terminal cap");if(u.bad){term={prefix:i+1,type:"GAC"};break}last={prefix:i+1,relations:z}}
 // Check exact gauge-relative identities directly, not only their graph rank.
 let P=base.concat(accepted.slice(0,last.prefix)),C={table:0,word:0,clause:0};
 for(let l of last.relations.units){ops.aliasCheck++;if(!propagate(P,[-l],C).bad)throw Error("unit lift failed")}
 for(let [a,b] of last.relations.aliases){ops.aliasCheck+=2;if(!propagate(P,[a,-b],C).bad||!propagate(P,[-a,b],C).bad)throw Error("alias lift failed")}
 // Native equality/edge BFS, independently of source normalizer. Original minimum port reps, with signed parity.
 let M=G.types.length*4,adj=Array.from({length:M},()=>[]);function arc(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(let [a,b,s] of G.edges)arc(a,b,s);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)arc(v*4,v*4+j,0);let rep=new Int32Array(M).fill(-1),sg=new Uint8Array(M);
 for(let i=0;i<M;i++)if(rep[i]<0){rep[i]=i;let q=[i];for(let k=0;k<q.length;k++)for(let [v,s] of adj[q[k]]){ops.port++;let x=sg[q[k]]^s;if(rep[v]<0){rep[v]=i;sg[v]=x;q.push(v)}else if(rep[v]!==i||sg[v]!==x)throw Error("native signed inconsistency")}}
 if(E.H.some(x=>rep[x]!==x))throw Error("representative mismatch");
 // Complement-discharge: absolute unit at gauge 0 becomes signed alias to gauge.
 function quotient(R){let par=Array.from({length:n+1},(_,i)=>i),sgn=Array(n+1).fill(0);function f(x){let z=0;while(par[x]!==x){z^=sgn[x];x=par[x]}return [x,z]}function j(a,b,t){let [x,s]=f(a),[y,r]=f(b);if(x===y){if((s^r)!==t)throw Error("alias inconsistent");return}if(x>y)[x,y]=[y,x];par[y]=x;sgn[y]=s^r^t}
 for(let [a,b] of R.aliases)j(a,Math.abs(b),+(b<0));for(let l of R.units)j(Math.abs(l),gi,+(l>0));let mapping=E.H.map((x,i)=>{let [r,s]=f(i+1);return [x,E.H[r-1],s]});let mp=new Map(mapping.map(([x,y,s])=>[x,[y,s]]));let global=new Set(mapping.map(x=>x[1])).size,sum=0,max=0,activeSum=0,inactiveRegions=0,options=0,compressedOptions=0,empty=0,rows=[];
 for(let r of E.regions){let B=[...new Set(r.B.map(x=>mp.get(x)[0]))].sort((a,b)=>a-b),active=new Set();
 for(let v of r.owners){if(G.types[v]!=="B")throw Error("owner mismatch");let co=new Map();for(let p=4*v;p<4*v+4;p++){let x=rep[p];if(!id.has(x))continue;let [y,z]=mp.get(x);if(!B.includes(y))throw Error("boundary map mismatch");co.set(y,(co.get(y)||0)+((sg[p]^z)?-1:1))}for(let [y,c] of co)if(c)active.add(y)}
 let D=B.filter(x=>active.has(x)),I=B.filter(x=>!active.has(x));sum+=B.length;max=Math.max(max,B.length);activeSum+=D.length;if(I.length)inactiveRegions++;
 let words=[],fib=new Map();for(let w=0;w<2**B.length;w++){ops.quotient++;let z=r.B.reduce((q,x,i)=>{let [y,s]=mp.get(x);return q|((((w>>B.indexOf(y))&1)^s)<<i)},0);if(!r.words.includes(z))continue;words.push(w);let d=D.reduce((q,x,i)=>q|(((w>>B.indexOf(x))&1)<<i),0);fib.set(d,(fib.get(d)||0)+1)}
 if([...fib.values()].some(c=>c!==2**I.length))throw Error("inactive-fiber failure");if(!words.length)empty++;options+=words.length;compressedOptions+=fib.size;rows.push({owners:r.owners,B,D,I,words,activeWords:[...fib.keys()]})
 }
 return {global,sum,max,activeSum,inactiveRegions,options,compressedOptions,empty,mapping,rows}}
 const before=quotient(pre),after=quotient(last.relations);
 // Controlled parent removal: delete a single proof row, replay each surviving consequence in order;
 // an invalid descendant is discarded, not trusted.
 let ablations=[];for(let omit of [...new Set([0,Math.max(0,last.prefix-1)])]){if(!accepted.length)continue;let db=base.slice(),count=0,cc={table:0,word:0,clause:0};for(let i=0;i<accepted.length;i++){if(i===omit)continue;let c=accepted[i],z=propagate(db,c.map(x=>-x),cc);if(z.cap)break;if(z.bad){db.push(c);count++}}let z=scc(db);let terminal=z.bad||propagate(db,[],cc).bad;ablations.push({omit,accepted:count,terminal,cap:cc.word>3000000,cost:cc})}
 return {comparison,gauge,accepted,last,term,before,after,ablations,replay,aliasVerification:C,ops,proof};
}
module.exports={fiberAudit};
