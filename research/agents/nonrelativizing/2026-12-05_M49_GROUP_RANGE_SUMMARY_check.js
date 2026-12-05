// M49-GRS finite controls, node >= 18. Seeded, no dependencies.
function check(){
const mul=(x,y)=>{let a=x%3,b=x>=3?1:0,c=y%3,d=y>=3?1:0;return ((a+(b?-c:c)+3)%3)+3*(b^d)};
const inv=x=>[0,1,2,3,4,5].find(y=>mul(x,y)===0);
const h=[0,1,3,0], D=3;
let seed=19234; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const prod=(x,l,r)=>{let v=0;for(let i=l;i<r;i++)v=mul(v,h[x[i]]);return v};
function graphOK(edges){let adj=new Map(),pot=new Map();const add=(a,b,v)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push([b,v])};for(const [a,b,v] of edges){add(a,b,v);add(b,a,inv(v))}for(const root of adj.keys()){if(pot.has(root))continue;pot.set(root,0);let stack=[root];while(stack.length){let a=stack.pop();for(const [b,v] of adj.get(a)){let u=mul(pot.get(a),v);if(pot.has(b)){if(pot.get(b)!==u)return false}else{pot.set(b,u);stack.push(b)}}}}return true}
function exact(m,edges,raw){let x=Array(m).fill(0);for(let j=0;j<4**m;j++){let z=j;for(let i=0;i<m;i++){x[i]=z%4;z=Math.floor(z/4)}if([...raw].some(([i,v])=>x[i]!==v))continue;if(edges.every(([l,r,v])=>prod(x,l,r)===v))return true}return false}
let checked=0,noncommuting=mul(1,3)!==mul(3,1);if(!noncommuting)throw Error('group');
let reach=new Set([0]);for(let len=1;len<=8;len++){reach=new Set([...reach].flatMap(x=>h.map(y=>mul(x,y))));if(len>=D&&reach.size!==6)throw Error('saturation')}
for(let trial=0;trial<2500;trial++){let m=1+rnd(6),ends=new Set([0,m]),edges=[],raw=new Map(),source=Array.from({length:m},()=>rnd(4));for(let step=0;step<5;step++){if(rnd(3)===0){let i=rnd(m);ends.add(i);ends.add(i+1);if(!raw.has(i))raw.set(i,rnd(2)?source[i]:rnd(4))}else{let l=rnd(m),r=l+1+rnd(m-l);ends.add(l);ends.add(r);edges.push([l,r,rnd(2)?prod(source,l,r):rnd(6)])}let s=[...ends].sort((a,b)=>a-b);for(let j=1;j<s.length;j++)if(s[j]-s[j-1]<D)for(let i=s[j-1];i<s[j];i++){if(!raw.has(i))raw.set(i,rnd(2)?source[i]:rnd(4));ends.add(i);ends.add(i+1)}let all=edges.concat([...raw].map(([i,v])=>[i,i+1,h[v]]));let a=graphOK(all),b=exact(m,edges,raw);checked++;if(a!==b)throw Error(JSON.stringify({m,edges,raw:[...raw],a,b}))}}
if(!graphOK([[0,1,2]])||exact(1,[[0,1,2]],new Map()))throw Error('short gap counterexample');
return {checked,saturationLengths:8,shortGapCounterexample:true,noncommuting,discrepancies:0}}
const result=check();if(typeof console!=='undefined')console.log(JSON.stringify(result));