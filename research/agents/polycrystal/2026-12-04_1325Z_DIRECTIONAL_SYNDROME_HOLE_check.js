function main(){
const pc=x=>{let n=0;while(x){x&=x-1n;n++}return n};
let events=0,cap=Infinity;function tick(){if(++events>cap)throw Error("cap")}
function elimination(cols){let rows=new Map(),deps=[]; for(let i=0;i<cols.length;i++){let v=cols[i],m=1n<<BigInt(i);while(v){tick();let p=v.toString(2).length-1;let r=rows.get(p);if(!r){rows.set(p,[v,m]);break}v^=r[0];m^=r[1]}if(!v)deps.push(m)}return {rows,deps}}
function solve(E,v){let m=0n;while(v){tick();let r=E.rows.get(v.toString(2).length-1);if(!r)return null;v^=r[0];m^=r[1]}return m}
function value(cols,m){let v=0n;for(let i=0;i<cols.length;i++){tick();if(m&(1n<<BigInt(i)))v^=cols[i]}return v}
function basis(cols){return [...elimination(cols).rows.values()].map(r=>r[0])}
function merge(a,b){let cols=a.b.concat(b.b),E=elimination(cols),out=[...E.rows.values()].map(r=>r[0]),d=E.deps.length;if(!d)throw Error("disjoint");let mask=(1n<<BigInt(a.b.length))-1n;let l=value(a.b,E.deps[0]&mask);return {b:out,h:d===1?a.h^b.h^l:null,left:a,right:b,E,mask}}
function recover(node,t){if(node.h===t)throw Error("hole");if(!node.left){if(solve(elimination(node.b),t)===null)throw Error("bad leaf");return [t]}let {left:a,right:b,E,mask}=node;let m=solve(E,t);if(m===null)throw Error("bad sum");let shifts=[0n,E.deps[0]];if(E.deps.length>1)shifts.push(E.deps[1]);for(let s of shifts){let ma=(m^s)&mask;let x=value(a.b,ma),y=t^x;if(x!==a.h&&y!==b.h)return recover(a,x).concat(recover(b,y))}throw Error("split failure")}
function span(cols){let v=[0n];for(let c of cols)v=v.concat(v.map(x=>x^c));return [...new Set(v)]}
function image(a){return span(a.b).filter(x=>x!==a.h)}
function sums(A,B){return new Set(A.flatMap(a=>B.map(b=>a^b)))}
function eq(A,B){return A.size===B.size&&[...A].every(a=>B.has(a))}
let seed=90210;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let pair=0,split=0,projection=0;
for(let z=0;z<2000;z++){let a={b:basis(Array.from({length:2+rnd(4)},()=>BigInt(1+rnd(31))))},b={b:basis(Array.from({length:2+rnd(4)},()=>BigInt(1+rnd(31))))};if(a.b.length<2||b.b.length<2)continue;let sa=span(a.b),sb=span(b.b);a.h=sa[rnd(sa.length)];b.h=sb[rnd(sb.length)];let d=a.b.length+b.b.length-basis(a.b.concat(b.b)).length;
if(d){let c=merge(a,b),actual=sums(image(a),image(b));if(!eq(actual,new Set(image(c))))throw Error("merge theorem");pair++;for(let t of actual){let [x,y]=recover(c,t);if((x^y)!==t||!image(a).includes(x)||!image(b).includes(y))throw Error("witness");split++}}
let K=basis(Array.from({length:rnd(4)},()=>BigInt(1+rnd(31))));let E=elimination(K);function proj(x){let keys=[...E.rows.keys()].sort((a,b)=>b-a);for(let p of keys)if(x&(1n<<BigInt(p)))x^=E.rows.get(p)[0];return x}
let P=basis(a.b.map(proj)),h=P.length===a.b.length?proj(a.h):null;
if(!eq(new Set(image(a).map(proj)),new Set(image({b:P,h}))))throw Error("projection theorem");projection++}
let graphChecks=0,graphSplits=0;
function graphFactor(edges){let parts=edges.map(([u,v])=>({b:[1n<<BigInt(u),1n<<BigInt(v)],h:0n}));let a=parts.shift();while(parts.length){let j=parts.findIndex(b=>a.b.length+b.b.length>basis(a.b.concat(b.b)).length);if(j<0)throw Error("disconnected");let b=parts.splice(j,1)[0];if(a.h===null){ // Full-plus-hole: if intersection >=1 the sum is full; recover similarly using the generic split
let cols=a.b.concat(b.b),E=elimination(cols);a={b:[...E.rows.values()].map(r=>r[0]),h:null,left:a,right:b,E,mask:(1n<<BigInt(a.b.length))-1n}
}else a=merge(a,b)}return a}
for(let n=2;n<=8;n++)for(let j=0;j<40;j++){let edges=Array.from({length:n-1},(_,i)=>[i+1,rnd(i+1)]);for(let i=0;i<3;i++){let u=rnd(n),v=rnd(n);if(u!==v&&!edges.some(([a,b])=>(a===u&&b===v)||(a===v&&b===u)))edges.push([u,v])}
let a=graphFactor(edges),act=new Set([0n]);for(let [u,v] of edges){let x=1n<<BigInt(u),y=1n<<BigInt(v);act=sums([...act],[x,y,x^y])}if(!eq(act,new Set(image(a))))throw Error("graph");graphChecks++;for(let t of act){let vals=recover(a,t);if(vals.reduce((a,b)=>a^b,0n)!==t)throw Error("graph reconstruct");graphSplits++}}
let bench=[];for(let g of [4,8,12,16,32,64,128]){let edges=Array.from({length:g},(_,i)=>[i,i+1]);let t=0n;for(let i=1;i<g;i++)t^=1n<<BigInt(i);for(let method of ["merge","enumeration"]){events=0;cap=500000;let ans="CAPPED";try{if(method==="merge"){let a=graphFactor(edges);if(a.h!==t)throw Error("wrong chain hole");ans="UNSAT"}else{function rec(i,v){tick();if(i===g)return v===t;let x=1n<<BigInt(i),y=x<<1n;return rec(i+1,v^x)||rec(i+1,v^y)||rec(i+1,v^x^y)}ans=rec(0,0n)?"SAT":"UNSAT"}}catch(e){if(e.message!=="cap")throw e}bench.push({g,method,events:Math.min(events,cap),ans});cap=Infinity}}
return {pair,split,projection,graphChecks,graphSplits,bench}
}
console.log(JSON.stringify(main(),null,2));
