"use strict";
function check(){
let seed=20261205;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
function pop(x){let k=0;for(;x;x&=x-1)k++;return k}
function rank(rows){let piv=new Map;for(let x of rows){while(x){let i=31-Math.clz32(x);if(piv.has(i))x^=piv.get(i);else{piv.set(i,x);break}}}return piv.size}
function subsets(m){let out=[];for(let s=m;;s=(s-1)&m){out.push(s);if(!s)break}return out}
function f(edges,x){let y=0;for(let [i,j] of edges)y^=((x>>i)&(x>>j)&1);return y}
function twice(n,edges,x,u,order){let v=u,ans=0,seen=0;let reads=0;for(let pass=0;pass<2;pass++){seen=0;for(let i of order){let xi=(x>>i)&1;reads++;for(let [a,b] of edges){let j=a===i?b:b===i?a:-1;if(j>=0&&(seen>>j&1))ans^=xi&(v>>j&1)}v^=xi<<i;seen|=1<<i}}if(v!==u||ans!==f(edges,x)||reads!==2*n)throw Error("two pass")}
let stats={graphs:0,cut_rank_checks:0,residual_classes:0,prefix_class_memberships:0,state_input_fiber_checks:0,two_pass_checks:0,early_halt_checks:0};
function graph(n,edges,exhaustive){let all=(1<<n)-1,adj=Array(n).fill(0);for(let [a,b] of edges){adj[a]|=1<<b;adj[b]|=1<<a}let delta=Math.max(...adj.map(pop)),groups=new Map,table=Array.from({length:all+1},(_,x)=>f(edges,x));stats.graphs++;
for(let Q=0;Q<=all;Q++){let rows=adj.flatMap((m,i)=>Q>>i&1?[m&~Q]:[]);let e=rows.reduce((s,m)=>s+pop(m),0);if(delta&&rank(rows)*2*delta*delta<e)throw Error("cut rank");stats.cut_rank_checks++}
for(let S=0;S<=all;S++)for(let a of subsets(S)){let rem=all^S,vals=subsets(rem),essential=0;for(let i=0;i<n;i++)if(rem>>i&1){for(let b of vals)if(table[a|b]!==table[a|(b^(1<<i))]){essential|=1<<i;break}}
if(!essential){if(edges.some(([i,j])=>(rem>>i&rem>>j&1)))throw Error("halt cover");stats.early_halt_checks++}
for(let Q of subsets(rem)){if(essential&~Q)continue;let key=Q+":"+subsets(Q).map(b=>table[a|b]).join("");let g=groups.get(key);if(!g){g={Q,inputs:new Set};groups.set(key,g)}
for(let b of vals)g.inputs.add(a|b);stats.prefix_class_memberships++}}
for(let {Q,inputs} of groups.values()){let rows=adj.flatMap((m,i)=>Q>>i&1?[m&~Q]:[]),r=rank(rows);if(inputs.size>2**(n-r))throw Error("fiber size");let coef=null;for(let x of inputs){let y=rows.map(m=>pop(m&x)%2).join("");if(coef!==null&&y!==coef)throw Error("coefficient");coef=y;stats.state_input_fiber_checks++}stats.residual_classes++}
let order=Array.from({length:n},(_,i)=>i);if(exhaustive){for(let x=0;x<=all;x++)for(let u=0;u<=all;u++){twice(n,edges,x,u,order);stats.two_pass_checks++}}else{for(let t=0;t<100;t++){for(let i=n-1;i>0;i--){let j=rand()%(i+1);[order[i],order[j]]=[order[j],order[i]]}twice(n,edges,rand()&all,rand()&all,order);stats.two_pass_checks++}}}
let possible=[];for(let j=0;j<4;j++)for(let i=0;i<j;i++)possible.push([i,j]);for(let mask=0;mask<64;mask++)graph(4,possible.filter((_,i)=>mask>>i&1),true);
for(let t=0;t<64;t++){let n=5+t%2,e=[];for(let j=0;j<n;j++)for(let i=0;i<j;i++)if(rand()%3===0)e.push([i,j]);graph(n,e,false)}
return stats;
}
console.log(JSON.stringify(check(),null,2));
