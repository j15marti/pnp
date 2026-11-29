// Node.js standalone; also evaluated in an isolated JS runtime.
function run(){
const assert=(b,m)=>{if(!b)throw Error(m)};
let counts={subsetChecks:0,clauseDeletionWitnesses:0,literalVisits:0,edgeVisits:0,assignmentChecks:0};
function graph(r){let n=r+1,E=[];for(let j=0;j<r;j++)for(let h=0;h<2;h++){let x=n++;E.push([j,x],[x,j+1])}let prev=0;for(let j=0;j<2*r;j++){let x=n++;E.push([prev,x]);prev=x}E.push([prev,r]);return {n,E,s:0,t:r}}
function cnf(g,b){let C=[];for(let v=0;v<g.n;v++){let I=[];g.E.forEach((e,i)=>{if(e.includes(v))I.push(i)});for(let a=0;a<2**I.length;a++){let p=0;for(let j=0;j<I.length;j++)p^=(a>>j)&1;if(p!==b[v])C.push({v,I,a,L:I.map((e,j)=>(a>>j)&1?-(e+1):e+1)})}}return C}
function check(C,x,skip=-1){let bad=0;for(let i=0;i<C.length;i++){let ok=false;for(let l of C[i].L){counts.literalVisits++;if(x[Math.abs(l)-1]===(l>0?1:0))ok=true}if(!ok){bad++;if(i!==skip&&skip>=0)throw Error("wrong deletion witness")}}counts.assignmentChecks++;return bad}
function forest(g,b,allow){let x=Array(g.E.length).fill(0),p=b.slice(),seen=Array(g.n).fill(false),adj=Array.from({length:g.n},()=>[]);g.E.forEach(([u,v],i)=>{counts.edgeVisits++;if(allow(i)){adj[u].push([v,i]);adj[v].push([u,i])}});for(let root=0;root<g.n;root++){if(seen[root])continue;let Q=[[root,-1,-1]];seen[root]=true;for(let j=0;j<Q.length;j++){let [u]=Q[j];for(let [v,e] of adj[u]){counts.edgeVisits++;if(!seen[v]){seen[v]=true;Q.push([v,u,e])}}}for(let j=Q.length-1;j>0;j--){let [u,v,e]=Q[j];x[e]=p[u];p[v]^=p[u]}if(p[root])return null}return x}
let rows=[];for(let r of [1,2,4,8,16,32,64]){let g=graph(r),m=g.E.length,b=Array(g.n).fill(0);b[0]=1;b[r]=1;let odd=b.slice();odd[r]=0;let C=cnf(g,b),D=cnf(g,odd);let sat=forest(g,b,()=>true);assert(sat&&check(C,sat)===0,"even");assert(forest(g,odd,()=>true)===null&&check(D,Array(m).fill(0))===1,"odd");
for(let i=0;i<D.length;i++){let c=D[i],rhs=odd.slice(),fixed=Array(m).fill(0),S=new Set(c.I);rhs[c.v]^=1;c.I.forEach((e,j)=>{fixed[e]=(c.a>>j)&1;let [u,v]=g.E[e];rhs[u]^=fixed[e];rhs[v]^=fixed[e]});let w=forest(g,rhs,e=>!S.has(e));assert(w!==null,"delete");for(let e of S)w[e]=fixed[e];assert(check(D,w,i)===1,"single");counts.clauseDeletionWitnesses++}
let path=new Set();for(let j=0;j<r;j++){path.add(4*j);path.add(4*j+1)}let allowed=new Set(),first=null;for(let e of path){allowed.add(e);let w=forest(g,b,i=>allowed.has(i));if(w){assert(check(C,w)===0,"path");if(first===null)first=allowed.size}}assert(first===2*r,"first");
let explicit=null;if(r<=2){let size=2**m,good=new Uint8Array(size);for(let mask=0;mask<size;mask++){let x=Array.from({length:m},(_,j)=>(mask>>j)&1);good[mask]=check(C,x)===0?1:0}for(let i=0;i<m;i++)for(let mask=0;mask<size;mask++)if(mask&(1<<i))good[mask]|=good[mask^(1<<i)];let k=0;for(let mask=0;mask<size;mask++){let f=forest(g,b,e=>Boolean(mask&(1<<e)));assert(Boolean(f)===Boolean(good[mask]),"subset");counts.subsetChecks++;if(good[mask]&&Array.from({length:m},(_,j)=>j).every(j=>!(mask&(1<<j))||!good[mask^(1<<j)]))k++}assert(k===2**r+1,"MCS");explicit=k}
let dimacs="p cnf "+m+" "+(C.length+m)+"\n"+C.map(c=>c.L.join(" ")+" 0\n").join("")+Array.from({length:m},(_,i)=>"-"+(i+1)+" 0\n").join("");
rows.push({r,vertices:g.n,variables:m,clauses:C.length,deficiency:C.length-m,pinned_N_bits:8*dimacs.length,minimumUnfix:first,minimalRepairs:(2n**BigInt(r)+1n).toString(),explicitSmallCount:explicit})}
return {rows,counts}
}
const results=run();
if(typeof console!=="undefined")console.log(JSON.stringify(results,null,2));
