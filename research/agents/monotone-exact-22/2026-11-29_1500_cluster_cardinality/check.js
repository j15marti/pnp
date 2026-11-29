function run(){
let seed=381923;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function triples(a){let out=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)out.push([a[i],a[j],a[k]].sort((a,b)=>a-b));return out}
function key(c){return c.slice().sort((a,b)=>a-b).join(",")}
function gen(n,odd){
let p=Array.from({length:n},(_,i)=>i),perms=[p.slice()];for(let d=1;d<4;d++){let q;for(let t=0;t<2000;t++){q=shuffle(p.slice());if(q.every((x,i)=>perms.every(r=>r[i]!==x)))break;q=null}if(!q)q=p.map((_,i)=>(i+d)%n);if(!q.every((x,i)=>perms.every(r=>r[i]!==x))){perms.length=0;for(let d=0;d<4;d++)perms.push(p.map((_,i)=>(i+d)%n));break}perms.push(q)}
let edges=[];for(let d=0;d<4;d++)for(let i=0;i<n;i++)edges.push([i,n+perms[d][i],d<2?1:0]);if(odd){let j=0;while(perms.some(q=>q[0]===j))j++;edges.push([0,n+j,0])}
let ids=shuffle(Array.from({length:edges.length},(_,i)=>i+1)),gauge=ids.map(()=>rnd(2)?1:-1),groups=Array.from({length:2*n},()=>[]),w=Array(edges.length+1).fill(0);edges.forEach(([u,v,b],i)=>{let l=ids[i]*gauge[i];groups[u].push(l);groups[v].push(-l);w[ids[i]]=gauge[i]>0?b:1-b});
let clauses=shuffle(groups.flatMap(triples).map(c=>shuffle(c)));return {clauses,w,m:edges.length,groups,perms}
}
function acquire(clauses,m){let p=Array.from({length:2*m},(_,i)=>i),reads=0;const lit=l=>2*(Math.abs(l)-1)+(l<0?1:0);function root(i){while(p[i]!==i){i=p[i];reads++}return i}function union(a,b){a=root(a);b=root(b);if(a!==b)p[a]=b}
let actual=new Set;for(let c of clauses){if(c.length!==3||new Set(c.map(Math.abs)).size!==3||c.some(l=>!l||Math.abs(l)>m))return {status:"UNKNOWN"};let k=key(c);if(actual.has(k))return {status:"UNKNOWN"};actual.add(k);union(lit(c[0]),lit(c[1]));union(lit(c[0]),lit(c[2]))}
let g=new Map;for(let i=0;i<2*m;i++){let r=root(i);if(!g.has(r))g.set(r,[]);g.get(r).push((Math.floor(i/2)+1)*(i%2?-1:1))}
let groups=[...g.values()],expected=0;for(let a of groups){if(a.length<3||a.length>5||new Set(a.map(Math.abs)).size!==a.length)return {status:"UNKNOWN"};for(let c of triples(a)){expected++;if(!actual.has(key(c)))return {status:"UNKNOWN"}}}if(expected!==actual.size)return {status:"UNKNOWN"};let demand=groups.reduce((s,a)=>s+a.length-2,0);if(demand>m)return {status:"UNSAT",groups,demand,reads,expected}
if(groups.some(a=>a.length!==4))return {status:"UNKNOWN"};
// Euler orientation by consuming closed trails in even-degree multigraph.
let owner=new Map;groups.forEach((a,i)=>a.forEach(l=>owner.set(l,i)));let used=new Set,w=Array(m+1).fill(0);for(let start=0;start<groups.length;start++){let v=start;while(true){let l=groups[v].find(l=>!used.has(Math.abs(l)));if(l===undefined){if(v!==start)throw Error("open trail");break}used.add(Math.abs(l));w[Math.abs(l)]=l>0?0:1;v=owner.get(-l)}}
return {status:"SAT",groups,demand,reads,expected,w}
}
function violated(c,w){return c.reduce((s,a)=>s+Number(a.every(l=>w[Math.abs(l)]!==(l>0?1:0))),0)}
function verify(c,m,r){if(r.status==="SAT")return violated(c,r.w)===0;if(r.status!=="UNSAT")return false;let seen=new Map,packet=new Set;for(let g of r.groups){if(g.length<3||new Set(g.map(Math.abs)).size!==g.length)return false;for(let l of g)seen.set(l,(seen.get(l)||0)+1);for(let t of triples(g))packet.add(key(t))}for(let j=1;j<=m;j++)if(seen.get(j)!==1||seen.get(-j)!==1)return false;return seen.size===2*m&&packet.size===c.length&&c.every(t=>packet.has(key(t)))&&r.groups.reduce((s,g)=>s+g.length-2,0)>m}
let rows=[],checks=0,mutations=0;for(let n of [5,8,16,32,64,128,256,512]){for(let odd of [false,true]){let x=gen(n,odd),r=acquire(x.clauses,x.m);if(r.status!==(odd?"UNSAT":"SAT")||!verify(x.clauses,x.m,r)||violated(x.clauses,x.w)!==Number(odd))throw Error("case");checks++;let bad=x.clauses.slice(1);if(acquire(bad,x.m).status!=="UNKNOWN")throw Error("missing triple");mutations++;let N=8*(`p cnf ${x.m} ${x.clauses.length}\n`+x.clauses.map(c=>c.join(" ")+" 0\n").join("")).length;rows.push({n,odd,N,m:x.m,clauses:x.clauses.length,demand:r.demand,dsuParentTraversals:r.reads,checkedTriples:r.expected,minViolation:Number(odd)})}}
return {rows,checks,mutations};
}
console.log(JSON.stringify(run(),null,2));
