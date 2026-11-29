// Standalone abstract tests for common basis and factored escape; node factored-controls.js
function experiment(compile,data,reg,hash){
 const par=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 const hi=x=>x.toString(2).length-1;
 function put(B,x,t=0n){while(x){let p=hi(x),b=B.get(p);if(!b){B.set(p,[x,t]);return null}x^=b[0];t^=b[1]}return t}
 function rem(B,x){let t=0n;for(const p of [...B.keys()].sort((a,b)=>b-a))if((x>>BigInt(p))&1n){let b=B.get(p);x^=b[0];t^=b[1]}return [x,t]}
 function rank(X){let B=new Map();for(let x of X)put(B,x);return B.size}
 function rankLow(X){let B=new Map();for(let x of X){while(x){let p=x&-x;if(!B.has(p)){B.set(p,x);break}x^=B.get(p)}}return B.size}
 function factor(a,b,c=0,d=0,id=0){ // OR of affine forms a+c,b+d
   let B=new Map(),vs=[];for(let x of [a,b])if(put(B,x,1n<<BigInt(vs.length))===null)vs.push(x);
   let u=rem(B,a)[1],v=rem(B,b)[1],rows=[];
   for(let x=0;x<2**vs.length;x++)if((par(BigInt(x)&u)^c)||(par(BigInt(x)&v)^d))rows.push(x);
   return {vs,rows,id};
 }
 function candidates(F){let W=new Map(),sets=F.map(f=>{let S=new Set([0n]);for(let a of f.vs)for(let b of [...S])S.add(a^b);S.delete(0n);for(let x of S)W.set(x,(W.get(x)||0)+1);return S});return {W,sets}}
 function acquire(F){let {W,sets}=candidates(F),ordered=[...W].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)),B=new Map(),basis=[],weight=0;
   for(let [x,w] of ordered)if(put(B,x,1n<<BigInt(basis.length))===null){basis.push(x);weight+=w}
   let levels=[...new Set([...W.values()])].sort((a,b)=>a-b),upper=0,prev=0;
   for(let l of levels){upper+=(l-prev)*rankLow(ordered.filter(x=>x[1]>=l).map(x=>x[0]));prev=l}
   if(upper!==weight)throw Error("weight replay");
   let bad=[],good=[],mask=0n,deficit=0;
   F.forEach((f,i)=>{let d=f.vs.length-basis.filter(x=>sets[i].has(x)).length;deficit+=d;if(d){bad.push(i);for(let x of f.vs)mask|=rem(B,x)[1]}else good.push(i)});
   if(deficit!==F.reduce((z,f)=>z+f.vs.length,0)-weight)throw Error("deficit");
   return {basis,B,good,bad,deficit,weight,upper,union:parCount(mask),mask,ground:W.size,levels:levels.length};
 }
 function parCount(x){let c=0;while(x){c++;x&=x-1n}return c}
 function twoSAT(n,clauses){let A=Array.from({length:2*n},()=>[]),R=Array.from({length:2*n},()=>[]);function edge(a,b){A[a].push(b);R[b].push(a)}for(let c of clauses){if(!c.length)return null;let [a,b=a]=c;edge(a^1,b);edge(b^1,a)}let seen=new Set(),ord=[];function dfs(x){seen.add(x);for(let y of A[x])if(!seen.has(y))dfs(y);ord.push(x)}for(let i=0;i<2*n;i++)if(!seen.has(i))dfs(i);let cc=Array(2*n).fill(-1),k=0;function rev(x){cc[x]=k;for(let y of R[x])if(cc[y]<0)rev(y)}for(let x of ord.reverse())if(cc[x]<0){rev(x);k++}let z=0n;for(let i=0;i<n;i++){if(cc[2*i]===cc[2*i+1])return null;if(cc[2*i+1]>cc[2*i])z|=1n<<BigInt(i)}if(!clauses.every(c=>c.some(l=>Number((z>>BigInt(l>>1))&1n)===(l&1))))throw Error("2SAT lift");return z}
 function terminal(F,a,cap=10){if(F.some(f=>!f.rows.length))return {result:"UNSAT",queries:0};if(a.union>cap)return {result:"UNKNOWN",queries:0};let clauses=[];for(let i of a.good){let f=F[i],S=new Set();
   // Each local coordinate basis element is a linear combination of local rows.
   let L=new Map();f.vs.forEach((x,j)=>put(L,x,1n<<BigInt(j)));
   let cols=[];a.basis.forEach((x,j)=>{let [r,t]=rem(L,x);if(!r)cols.push([j,t])});
   for(let v of f.rows)S.add(cols.reduce((z,c,j)=>z|(par(BigInt(v)&c[1])<<j),0));
   for(let w=0;w<2**cols.length;w++)if(!S.has(w))clauses.push(cols.map(([j],k)=>2*j+(1^((w>>k)&1))));
 }
 let guards=[];for(let j=0;j<a.basis.length;j++)if((a.mask>>BigInt(j))&1n)guards.push(j);
 for(let g=0;g<2**guards.length;g++){let z=guards.reduce((s,j,k)=>s|(BigInt((g>>k)&1)<<BigInt(j)),0n);
   if(!a.bad.every(i=>F[i].rows.includes(F[i].vs.reduce((s,x,j)=>s|(par(rem(a.B,x)[1]&z)<<j),0))))continue;
   let x=twoSAT(a.basis.length,clauses.concat(guards.map((j,k)=>[2*j+((g>>k)&1)])));if(x!==null){if(!F.every(f=>f.rows.includes(f.vs.reduce((s,v,j)=>s|(par(rem(a.B,v)[1]&x)<<j),0))))throw Error("factor witness");return {result:"SAT",queries:g+1,witness:x.toString(16)}}
 }return {result:"UNSAT",queries:2**guards.length}}
 function native(G){let p=Array.from({length:4*G.types.length},(_,i)=>i),s=new Uint8Array(p.length);function root(x){if(p[x]===x)return [x,0];let [r,t]=root(p[x]);s[x]^=t;p[x]=r;return [r,s[x]]}function link(x,y,c){let [a,u]=root(x),[b,v]=root(y);if(a===b){if((u^v)!==c)throw Error("edge parity");return}p[a]=b;s[a]=u^v^c}
   G.edges.forEach(([a,b,c])=>link(a,b,c));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});
   let index=new Map(),B=[],owners=[];G.types.forEach((t,i)=>{if(t!=="B")return;let f=Array.from({length:4},(_,j)=>{let [a,b]=root(4*i+j);if(!index.has(a))index.set(a,index.size);return [1n<<BigInt(index.get(a)),b]});B.push(f);owners.push(i)});
   let H=new Map();for(let f of B){let x=f.reduce((z,q)=>z^q[0],0n),t=f.reduce((z,q)=>z^q[1],0);let v=put(H,x,BigInt(t));if(v===1n)throw Error("parity contradiction")}
   let forms=[],offset=[];for(let i=0;i<index.size;i++){let row=H.get(i);if(!row){forms.push(1n<<BigInt(i));offset.push(0);continue}let [x,b]=row,m=0n,c=Number(b);for(let j=0;j<i;j++)if((x>>BigInt(j))&1n){m^=forms[j];c^=offset[j]}forms.push(m);offset.push(c)}
   let unique=new Map();B.forEach((f,i)=>{let v=f.map(([x,c])=>[forms[hi(x)],c^offset[hi(x)]]);let q=factor(v[0][0]^v[1][0],v[0][0]^v[2][0],v[0][1]^v[1][1],v[0][1]^v[2][1],owners[i]);let key=q.vs.map(x=>x.toString(16)).join(",")+":"+q.rows.join(",");if(!unique.has(key))unique.set(key,q)});
   let F=[...unique.values()],a=acquire(F);let t=terminal(F,a);return {carriers:index.size,affineRank:H.size,owners:B.length,factors:F.length,rank: a.basis.length,ground:a.ground,weight:a.weight,upper:a.upper,deficit:a.deficit,good:a.good.length,bad:a.bad.length,guardCoordinateCount:a.union,thresholds:a.levels,terminal:t.result,queries:t.queries};
 }
 let out=[];for(let id of []){let x=data.instances.find(z=>z.id===id),G=compile(x).network,s=JSON.stringify(G)+"\n",r=reg.instances.find(z=>z.alias==="EB-"+id);if(hash(s)!==r.sha256||s.length*8!==r.N_bits||hash(x.dimacs)!==r.source_cnf.sha256)throw Error("authentication "+id);out.push({id,sha:r.sha256,N:r.N_bits,...native(G)})}
 let seed=874831;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};let control={cases:0,decisions:0,sat:0,unsat:0,bruteAssignments:0,optimalityChecks:0,zeroDeficit:0};
 for(let k=0;k<240;k++){let n=2+rnd()%5,F=Array.from({length:2+rnd()%8},(_,i)=>factor(BigInt(rnd()%(1<<n)),BigInt(rnd()%(1<<n)),rnd()%2,rnd()%2,i)),a=acquire(F),t=terminal(F,a),sat=false;for(let x=0;x<2**n;x++){control.bruteAssignments++;if(F.every(f=>f.rows.includes(f.vs.reduce((z,v,j)=>z|(par(v&BigInt(x))<<j),0))))sat=true}if(t.result==="UNKNOWN"||sat!==(t.result==="SAT"))throw Error("differential");control.cases++;control.decisions++;control[sat?"sat":"unsat"]++;control.optimalityChecks++;if(!a.deficit)control.zeroDeficit++}
 let growth=[];for(let n of [8,16,32,64,128,256]){let b=Array.from({length:n},(_,i)=>(1n<<BigInt(i))^(i?1n<<BigInt(i-1):0n));let F=[];for(let i=0;i<n-1;i++)F.push(factor(b[i]^b[i+1],b[i+1],0,0,i)); // coordinate planes, adversarial presentations
   F.push(factor(b[0],0n,0,0,n),factor(b[0],0n,0,0,n+1));let a=acquire(F),yes=terminal(F,a);
   F.push(factor(b[0],0n,1,0,n+2));let d=acquire(F),no=terminal(F,d);if(a.deficit||d.deficit||yes.result!=="SAT"||no.result!=="UNSAT")throw Error("growth");growth.push({n,factors:F.length,ground:d.ground,rank:d.basis.length,deficit:d.deficit,yes:yes.result,no:no.result})}
 
 function factored(F,a){
   const p=Array.from({length:a.basis.length},(_,i)=>i);function root(i){while(p[i]!==i){p[i]=p[p[i]];i=p[i]}return i}
   const coord=F.map(f=>{let m=0n;for(let v of f.vs)m|=rem(a.B,v)[1];return Array.from({length:a.basis.length},(_,i)=>i).filter(i=>(m>>BigInt(i))&1n)});
   for(let C of coord)for(let j=1;j<C.length;j++)p[root(C[j])]=root(C[0]);
   const groups=new Map();for(let i=0;i<F.length;i++){let k=coord[i].length?root(coord[i][0]):-1;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(F[i])}
   let queries=0,maxGuard=0,dec="SAT";for(let G of groups.values()){let local=acquire(G);maxGuard=Math.max(maxGuard,local.union);let t=terminal(G,local);queries+=t.queries;if(t.result==="UNSAT")dec="UNSAT";else if(t.result==="UNKNOWN"&&dec!=="UNSAT")dec="UNKNOWN"}
   return {result:dec,components:groups.size,maxGuard,queries};
 }
 const planes=[];let seen=new Set();for(let i=1;i<8;i++)for(let j=i+1;j<8;j++){let key=[i,j,i^j].sort((a,b)=>a-b).join(",");if(!seen.has(key)){seen.add(key);planes.push([i,j])}}
 let fano=[];for(let m of [1,2,4,8,16,32,64]){let F=[],U=[];for(let k=0;k<m;k++)for(let j=0;j<planes.length;j++){let [a,b]=planes[j].map(x=>BigInt(x)<<BigInt(3*k)),f=factor(a,b);U.push(f);if(j)F.push(f)}let a=acquire(F),b=acquire(U),yes=factored(F,a),no=factored(U,b);
 if(a.deficit!==3*m||b.deficit!==5*m||yes.result!=="SAT"||no.result!=="UNSAT")throw Error("Fano");fano.push({blocks:m,rank:3*m,satDeficit:a.deficit,unsatDeficit:b.deficit,sat:yes,unsat:no})}
 return {controls:control,growth,fano};
}
console.log(JSON.stringify(experiment(),null,2));
