const fs=require('fs');
function check(instance){
let seed=13427;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function clean(c){let s=new Set(c);return [...s].some(l=>s.has(-l))?null:[...s]}
function cut(n,q,E){let m=q.length,term=m;while(term&&q[term-1]==="A")term--;if(term===m)return null;let C=[],P=Array.from({length:m},()=>[[],[]]);function add(c){c=clean(c);if(c!==null)C.push(c)}
function cutlit(v){return m+v+1}function edge(a,b){return [-cutlit(a),cutlit(b)]}
add([cutlit(0)]);add([-cutlit(n-1)]);
for(let [a,b,l] of E){let i=Math.abs(l)-1;if(!l)add(edge(a,b));else if(i<term)add([...edge(a,b),-l]);else P[i][+(l>0)].push(edge(a,b))}
for(let i=term;i<m;i++)for(let a of P[i][0])for(let b of P[i][1])add([...a,...b])
// substitute source/sink; their unit constraints are fixed
let s=cutlit(0),t=cutlit(n-1);C=C.filter(c=>!c.includes(s)&&!c.includes(-t)).map(c=>c.filter(l=>l!==-s&&l!==t));return {C,q:q.slice(0,term).map(x=>x==="A"?"E":"A"),m,n}}
function rename(C,V){let G=Array.from({length:2*V},()=>[]),R=G.map(()=>[]);const idx=l=>2*(Math.abs(l)-1)+ +(l<0);function arc(a,b){G[a].push(b);R[b].push(a)}
for(let c of C)for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){let a=idx(c[i]),b=idx(c[j]);arc(a^1,b);arc(b^1,a)}
let seen=new Uint8Array(2*V),order=[];for(let s=0;s<2*V;s++)if(!seen[s]){let stack=[[s,0]];seen[s]=1;while(stack.length){let e=stack[stack.length-1];if(e[1]<G[e[0]].length){let v=G[e[0]][e[1]++];if(!seen[v]){seen[v]=1;stack.push([v,0])}}else{order.push(e[0]);stack.pop()}}}
let comp=new Int32Array(2*V).fill(-1),k=0;for(let s of order.reverse())if(comp[s]<0){comp[s]=k;let st=[s];while(st.length){let a=st.pop();for(let b of R[a])if(comp[b]<0){comp[b]=k;st.push(b)}}k++}
let flip=[];for(let i=0;i<V;i++){if(comp[2*i]===comp[2*i+1])return null;flip.push(comp[2*i]>comp[2*i+1])}
let H=C.map(c=>c.map(l=>flip[Math.abs(l)-1]?-l:l));if(H.some(c=>c.filter(l=>l>0).length>1))throw Error("rename");return H}
function horn(C,V){let a=new Uint8Array(V+1),need=[],head=[],watch=Array.from({length:V+1},()=>[]),queue=[];for(let c of C){let i=need.length;need.push(c.filter(x=>x<0).length);head.push(c.find(x=>x>0)||0);for(let l of c)if(l<0)watch[-l].push(i);if(!need[i])queue.push(i)}for(let k=0;k<queue.length;k++){let h=head[queue[k]];if(!h)return false;if(a[h])continue;a[h]=1;for(let j of watch[h])if(--need[j]===0)queue.push(j)}return true}
function qhorn(H,q,V){let U=q.map((x,i)=>x==="A"?i+1:0).filter(Boolean),sc=[0,...U],map=new Map(),C=[],count=0;for(let z of sc){let id=l=>{let i=Math.abs(l);let key=i+":"+(z&&z<i?z:0);if(!map.has(key))map.set(key,++count);return Math.sign(l)*map.get(key)};for(let c of H){let d=[],ok=false;for(let l of c){let i=Math.abs(l);if(q[i-1]==="A"){if((l>0)===(z!==i)){ok=true;break}}else d.push(id(l))}if(!ok)C.push(d)}}return horn(C,count)}
function reach(n,E,a){let r=Array(n).fill(false);r[0]=true;for(let i=0;i<n;i++)if(r[i])for(let [u,v,l] of E)if(u===i&&(!l||Boolean(a&(1<<(Math.abs(l)-1)))===(l>0)))r[v]=true;return r[n-1]}
function qval(q,f,i=0,a=0){if(i===q.length)return f(a);let x=qval(q,f,i+1,a),y=qval(q,f,i+1,a|(1<<i));return q[i]==="A"?x&&y:x||y}
function cutEval(B,a){let term=B.q.length;for(let x=0;x<(1<<B.n);x++){if(B.C.every(c=>c.some(l=>{let i=Math.abs(l)-1;let v=i<B.m?!!(a&(1<<i)):!!(x&(1<<(i-B.m)));return v===(l>0)})))return true}return false}
let stats={random:0,recognized:0,recognizedMixed:0,pointwise:0,true:0,false:0,nonhorn:0,rawHorn:0};
for(let j=0;j<2200;j++){let n=3+rnd(5),m=1+rnd(5),q=Array.from({length:m},()=>rnd(101)<50?"E":"A");q[m-1]="A";let E=[];for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)if(rnd(101)<45){let l=rnd(2*m+1)-m;E.push([u,v,l]);if(rnd(101)<15)E.push([u,v,rnd(2*m+1)-m])}let B=cut(n,q,E),H=rename(B.C,n+m),ans=qval(q,a=>reach(n,E,a));stats.random++;
for(let a=0;a<(1<<B.q.length);a++){let bad=false;for(let x=0;x<(1<<(m-B.q.length));x++)if(!reach(n,E,a|(x<<B.q.length)))bad=true;if(cutEval(B,a)!==bad)throw Error("cut");stats.pointwise++}
if(!H){stats.nonhorn++;continue}stats.recognized++;if(q.includes("E"))stats.recognizedMixed++;if(B.C.every(c=>c.filter(l=>l>0).length<=1))stats.rawHorn++;if(!qhorn(H,B.q,n+m)!==ans)throw Error("QHorn");stats[String(ans)]++}
function adapter(n,C){let E=[],t=1;for(let c of C){let u=0;for(let i=0;i<c.length;i++){let v=i===c.length-1?-1:++t;E.push([u,v,-c[i]]);u=v}}t++;return {n:t+1,E:E.map(([u,v,l])=>[u,v===-1?t:v,l]),q:Array(n).fill("A")}}
function dpll(C,n){let visits=0;function go(a){visits++;for(;;){let changed=false;for(let c of C){if(c.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;let free=c.filter(l=>a[Math.abs(l)]<0);if(!free.length)return false;if(free.length===1){let l=free[0];a[Math.abs(l)]=+(l>0);changed=true}}if(!changed)break}let c=C.find(c=>!c.some(l=>a[Math.abs(l)]===(l>0?1:0)));if(!c)return true;let v=Math.abs(c.find(l=>a[Math.abs(l)]<0));for(let b of [0,1]){let z=a.slice();z[v]=b;if(go(z))return true}return false}return {sat:go(Array(n+1).fill(-1)),visits}}
let pcm=[];for(let n of [4,6,8,10,12,24,48,96]){let C=[];for(let i=1;i<=n;i++){let a=i,b=i%n+1,c=(i+1)%n+1;C.push([a,b,c],[-a,-b],[-b,-c],[-a,-c])}let G=adapter(n,C),B=cut(G.n,G.q,G.E),H=rename(B.C,G.n+n);let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];while(x.length<n)x.push(1^x[x.length-1]^x[x.length-2]);if(C.every(c=>c.some(l=>Boolean(x[Math.abs(l)-1])===(l>0))))count++}if(n<=12){let e=0;for(let a=0;a<(1<<n);a++)if(C.every(c=>c.some(l=>!!(a&(1<<(Math.abs(l)-1)))===(l>0))))e++;if(e!==count)throw Error("pcm")}pcm.push({n,count,cutClauses:B.C.length,recognized:!!H,...(H?{universalPath:!qhorn(H,B.q,n+G.n)}:{})})}
let C=instance.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).filter(Boolean));let hash=2166136261;for(let ch of instance.dimacs)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;if(hash.toString(16)!==instance.checksum_fnv1a32||instance.dimacs.length*8!==instance.encoded_bits_ascii)throw Error("auth");let G=adapter(40,C),B=cut(G.n,G.q,G.E),H=rename(B.C,G.n+40);
let controls=[];for(let m of [1,4,16,64,256,1024]){ // serial fork modules, each x/!x incoming to same head, no fixed s-t path
let E=[];for(let i=0;i<m;i++){let u=3*i,v=u+1,w=u+2,t=u+3;E.push([u,v,0],[u,w,0],[v,t,i+1],[w,t,-i-1])}let B=cut(3*m+1,Array(m).fill("A"),E),H=rename(B.C,4*m+1);if(!H||qhorn(H,B.q,4*m+1))throw Error("control");controls.push({m,vertices:3*m+1,arcs:E.length,clauses:B.C.length,truth:true})}
return {stats,pcm,random40:{bits:instance.encoded_bits_ascii,fnv:hash.toString(16),vertices:G.n,arcs:G.E.length,cutClauses:B.C.length,recognized:!!H,source:dpll(C,40)},controls}}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(check(corpus.instances.find(x=>x.id==='RANDOM-3CNF-40')),null,2));
