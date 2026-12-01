// Node.js, no dependencies. Optional argv[2]: shared benchmark JSON.
const assert=require('node:assert/strict'), fs=require('node:fs'), crypto=require('node:crypto');
let state=0x41c0ffee;
function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n;}
const lit=(v)=>({op:'l',v}), gate=(op,cs)=>cs.length===0?{op:'c',v:op==='a'}:cs.length===1?cs[0]:{op,cs};
function cnf(y,clauses){return clauses.every(c=>c.some(l=>Boolean(y[Math.abs(l)])===(l>0)));}
function build(n,clauses){let pos=Array.from({length:n+1},()=>[]),neg=Array.from({length:n+1},()=>[]),j=n;let picks=clauses.map(c=>c.map(l=>{++j;(l>0?pos:neg)[Math.abs(l)].push(j);return j;}));
let factors=[];for(let i=1;i<=n;i++)factors.push(gate('o',[gate('a',[lit(i),...neg[i].map(z=>lit(-z))]),gate('a',[lit(-i),...pos[i].map(z=>lit(-z))])]));
for(const c of picks)factors.push(gate('o',c.map(lit)));return {f:gate('a',factors),d:j,picks};}
function dual(f){if(f.op==='l')return lit(-f.v);if(f.op==='c')return {op:'c',v:!f.v};return gate(f.op==='a'?'o':'a',f.cs.map(dual));}
function evaluate(f,x){if(f.op==='l')return Boolean(x[Math.abs(f.v)])===(f.v>0);if(f.op==='c')return f.v;return f.op==='a'?f.cs.every(c=>evaluate(c,x)):f.cs.some(c=>evaluate(c,x));}
function net(f){let n=0, arcs=[];const v=()=>n++, e=(a,b,l=0)=>arcs.push([a,b,l]);
function rec(f){if(f.op==='l'){let s=v(),a=v(),b=v(),t=v();e(s,a);e(a,b,f.v);e(b,t);return [s,t];}
if(f.op==='c'){let s=v(),t=v();if(f.v)e(s,t);return [s,t];}
function group(cs){if(cs.length===1)return rec(cs[0]);let h=cs.length>>1,[a,b]=group(cs.slice(0,h)),[c,d]=group(cs.slice(h));if(f.op==='a'){e(b,c);return [a,d];}let s=v(),t=v();e(s,a);e(s,c);e(b,t);e(d,t);return [s,t];}
return group(f.cs);}
let [s,t]=rec(f),ind=Array(n).fill(0),out=Array(n).fill(0),ports=new Set(),counts=new Map();for(const [a,b,l] of arcs){ind[b]++;out[a]++;if(l){assert(!ports.has(a)&&!ports.has(b));ports.add(a);ports.add(b);counts.set(l,(counts.get(l)||0)+1);}}
assert(Math.max(...ind,...out)<=2);for(const l of counts.keys())assert.equal(counts.get(l),1),assert.equal(counts.get(-l),1);
return {n,arcs,s,t,labels:counts.size/2};}
let matchingCalls=0,yes=0,no=0;
function matching(g,x){matchingCalls++;let {n,s,t,arcs}=g,A=Array.from({length:n},()=>[]),L=Array(n).fill(-1),R=Array(n).fill(-1);
for(let i=0;i<n;i++)if(i!==s&&i!==t)A[i].push(i),L[i]=i,R[i]=i;
for(const [a,b,l] of arcs)if(!l||Boolean(x[Math.abs(l)])===(l>0))A[a].push(b);
let seen=new Uint8Array(n),todo=[s],pred=Array(n).fill(-1),end=-1;seen[s]=1;
for(let j=0;j<todo.length&&end<0;j++){let a=todo[j];for(let b of A[a]){if(b===L[a]||pred[b]>=0)continue;pred[b]=a;if(R[b]===-1){end=b;break;}if(!seen[R[b]])seen[R[b]]=1,todo.push(R[b]);}}
if(end<0){let neighbors=new Set();for(const a of todo)for(const b of A[a])neighbors.add(b);assert(neighbors.size<todo.length);no++;return false;}
while(end>=0){let a=pred[end],old=L[a];L[a]=end;R[end]=a;end=old;}
let used=new Set();for(let a=0;a<n;a++)if(a!==t){assert(A[a].includes(L[a])&&!used.has(L[a]));used.add(L[a]);}assert.equal(used.size,n-1);yes++;return true;}
function assignment(n,b){let x=Array(n+1).fill(0);for(let i=1;i<=n;i++)x[i]=(b>>>(i-1))&1;return x;}
function witness(n,clauses,picks,y){let x=y.slice();for(let j=0;j<clauses.length;j++)for(let k=0;k<clauses[j].length;k++){let l=clauses[j][k];x[picks[j][k]]=Number(Boolean(y[Math.abs(l)])===(l>0));}return x;}
function qeval(vals,n,mask){function rec(i,b){if(i===n)return vals[b];let a=rec(i+1,b),c=rec(i+1,b|(1<<i));return mask&(1<<i)?a&&c:a||c;}return rec(0,0);}
let exhaustive=0,games=0,randomSystems=0;
for(let r=0;r<180;r++){let n=1+rnd(4),m=1+rnd(3),clauses=Array.from({length:m},()=>Array.from({length:1+rnd(2)},()=> (1+rnd(n))*(rnd(2)?1:-1)));let {f,d}=build(n,clauses),g=net(f),h=net(dual(f));let a=[],b=[];
for(let i=0;i<1<<n;i++){let expected=cnf(assignment(n,i),clauses),E=false,U=true;for(let j=0;j<1<<(d-n);j++){let x=assignment(d,i|(j<<n)),v=evaluate(f,x),w=matching(g,x),z=matching(h,x);assert.equal(w,v);assert.equal(z,!v);E=E||w;U=U&&z;exhaustive++;}assert.equal(E,expected);assert.equal(U,!expected);a.push(expected);b.push(E);}
for(let mask=0;mask<1<<n;mask++){assert.equal(qeval(a,n,mask),qeval(b,n,mask));assert.equal(qeval(a.map(x=>!x),n,mask),!qeval(b,n,((1<<n)-1)^mask));games+=2;}randomSystems++;}
function prism(n){return Array.from({length:n},(_,i)=>[1+(i+n-1)%n,1+i,1+(i+1)%n]);}
function exactCNF(triples){return triples.flatMap(([a,b,c])=>[[a,b,c],[-a,-b],[-a,-c],[-b,-c]]);}
let controls=[];
for(let n of [4,6,9,12]){let t=prism(n),clauses=exactCNF(t),{f,d,picks}=build(n,clauses),g=net(f),h=net(dual(f)),count=0;for(let b=0;b<1<<n;b++){let y=assignment(n,b),truth=t.every(c=>c.reduce((s,l)=>s+y[l],0)===1),x=witness(n,clauses,picks,y);assert.equal(truth,cnf(y,clauses));assert.equal(matching(g,x),truth);assert.equal(matching(h,x),!truth);count+=Number(truth);}controls.push({n,count,selectors:d,vertices:g.n,arcs:g.arcs.length});}
function fnv(s){let h=2166136261;for(let c of Buffer.from(s))h=Math.imul(h^c,16777619)>>>0;return h.toString(16).padStart(8,'0');}
function replay(clauses,tree){let visits=0;function visit(node,x){visits++;let change=true;while(change){change=false;for(let i=0;i<clauses.length;i++){let c=clauses[i];if(c.some(l=>x[Math.abs(l)]===Number(l>0)))continue;let u=c.filter(l=>x[Math.abs(l)]===undefined);if(u.length===0){assert('conflict' in node);let k=clauses[node.conflict-1];assert(k.every(l=>x[Math.abs(l)]===Number(l<0)));return;}if(u.length===1){x[Math.abs(u[0])]=Number(u[0]>0);change=true;}}}assert('split' in node&&x[node.split]===undefined);let y=x.slice();x[node.split]=1;y[node.split]=0;visit(node.positive,x);visit(node.negative,y);}visit(tree,[]);return visits;}
function benchmark(j){let s=j.dimacs,clauses=s.trim().split('\n').slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),n=j.nvars;assert.equal(Buffer.byteLength(s)*8,j.encoded_bits_ascii);assert.equal(fnv(s),j.checksum_fnv1a32);let {f,d,picks}=build(n,clauses),g=net(f),h=net(dual(f));for(let i=0;i<128;i++){let y=Array.from({length:n+1},()=>rnd(2)),x=witness(n,clauses,picks,y);assert.equal(cnf(y,clauses),false);assert.equal(matching(g,x),false);assert.equal(matching(h,x),true);let z=Array.from({length:d+1},()=>rnd(2));assert.equal(matching(g,z),evaluate(f,z));assert.equal(matching(h,z),!evaluate(f,z));}return {N:j.encoded_bits_ascii,sha256:crypto.createHash('sha256').update(s).digest('hex'),visits:replay(clauses,j.reference_tree),selectors:d,vertices:g.n,arcs:g.arcs.length};}
if(require.main===module){let random40=process.argv[2]?benchmark(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).instances.find(v=>v.id==='RANDOM-3CNF-40')):null;console.log(JSON.stringify({randomSystems,exhaustive,games,controls,random40,matchingCalls,yes,no},null,2));}
module.exports={benchmark,results:()=>({randomSystems,exhaustive,games,controls,matchingCalls,yes,no})};