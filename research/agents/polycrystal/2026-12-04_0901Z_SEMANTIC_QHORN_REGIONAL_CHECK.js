/* Exact finite validation; exhaustive half-weight search is an independent small-instance checker, not the theoretical LP discovery. */
function run(){
const A=(x,m)=>{if(!x)throw Error(m)};
let seed=94531;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function subsets(d){let a=[];for(let code=0;code<3**d;code++){let n=code,L=[];for(let i=0;i<d;i++){let r=n%3;n=Math.floor(n/3);if(r)L.push([i,r-1]);}a.push(L)}return a}
const sat=(row,[i,b])=>((row>>i)&1)===b;
const key=L=>L.map(([i,b])=>2*i+b).join(",");
const violates=(row,L)=>L.every(l=>!sat(row,l));
function primes(d,R){return subsets(d).filter(L=>!R.some(row=>violates(row,L))&&L.every((_,i)=>R.some(row=>violates(row,L.filter((_,j)=>i!==j)))))}
let testedSubsets=0, tupleChecks=0, relationTests=0, weightTests=0;
function witness(R,L,d){let banks=L.map((l,i)=>R.filter(row=>sat(row,l)&&L.every((k,j)=>i===j||!sat(row,k))));let used=L.reduce((m,[i])=>m|(1<<i),0),all=(1<<d)-1;
function rec(j,base,common){if(j===L.length){tupleChecks++;return !R.some(r=>violates(r,L)&&((r^base)&common)===0);}
for(let r of banks[j])if(rec(j+1,j===0?r:base,j===0?all&~used:common&~(r^base)))return true;return false}
return rec(0,0,0)}
function isWeightOK(C,w){return C.every(L=>L.reduce((t,[i,b])=>t+(b?w[i]:2-w[i]),0)<=2)}
function weightSearch(d,C){for(let j=0;j<3**d;j++){let w=[],k=j;for(let i=0;i<d;i++){w.push(k%3);k=Math.floor(k/3)}if(isWeightOK(C,w))return w}return null}
function testRelation(d,R){relationTests++;let P=primes(d,R),C=[];for(let L of subsets(d).filter(x=>x.length>=2&&x.length<=3)){testedSubsets++;let found=witness(R,L,d),expected=P.some(K=>L.every(l=>K.some(k=>key([k])===key([l]))));A(found===expected,"prime subset");if(found)C.push(L)}for(let j=0;j<3**d;j++){let w=[],k=j;for(let i=0;i<d;i++){w.push(k%3);k=Math.floor(k/3)}weightTests++;A(isWeightOK(P,w)===isWeightOK(C,w),"qhorn weight equivalence")}return weightSearch(d,C)}
for(let mask=0;mask<256;mask++)testRelation(3,Array.from({length:8},(_,r)=>r).filter(r=>mask>>r&1));
for(let t=0;t<120;t++){const R=[];for(let r=0;r<16;r++)if(rnd(101)<53)R.push(r);testRelation(4,R)}
let joinTests=0,pinQueries=0,binaryClauses=0,satJoins=0;
function twoSAT(k,C){let g=Array.from({length:2*k},()=>[]),rg=Array.from({length:2*k},()=>[]);
function e(a,b){g[a].push(b);rg[b].push(a)}
for(let L of C){if(!L.length)return null;let [a,b]=L.map(([i,v])=>2*i+v);if(b===undefined)b=a;e(a^1,b);e(b^1,a)}
let seen=new Set(),order=[];function dfs(v){if(seen.has(v))return;seen.add(v);for(let u of g[v])dfs(u);order.push(v)}
for(let i=0;i<2*k;i++)dfs(i);let c=Array(2*k).fill(-1),j=0;function rev(v){if(c[v]>=0)return;c[v]=j;for(let u of rg[v])rev(u)}
for(let v of order.reverse())if(c[v]<0){rev(v);j++}
let r=0;for(let i=0;i<k;i++){if(c[2*i]===c[2*i+1])return null;if(c[2*i+1]>c[2*i])r|=1<<i}
A(C.every(L=>!violates(r,L)),"SCC witness");return r}
function join(d,h,R){let U=0,hm=(1<<h)-1;
while(true){let next=U;for(let rows of R){pinQueries++;let a=rows.filter(r=>(r&U)===U);if(!a.length)return null;let and=hm;for(let r of a)and&=r;next|=and}if(next===U)break;U=next}
let C=[],k=d-h;for(let rows of R){let a=rows.filter(r=>(r&hm)===U).map(r=>r>>h);pinQueries++;if(!a.length)return null;for(let L of subsets(k).filter(L=>L.length>=1&&L.length<=2)){pinQueries++;if(!a.some(r=>violates(r,L))){C.push(L);binaryClauses++}}}
let y=twoSAT(k,C);return y===null?null:U|(y<<h)}
for(let t=0;t<400;t++){let d=6,h=3,regions=Array.from({length:3},()=>[]);for(let k=0;k<5+rnd(18);k++){let L;let opts=subsets(d).filter(L=>L.length>0&&L.length<=4&&L.reduce((s,[i,b])=>s+(i<h?2*b:1),0)<=2);L=opts[rnd(opts.length)];regions[rnd(3)].push(L)}
let R=regions.map(C=>Array.from({length:1<<d},(_,r)=>r).filter(r=>C.every(L=>!violates(r,L))));let z=join(d,h,R),brute=Array.from({length:1<<d},(_,r)=>r).find(r=>R.every(a=>a.includes(r)));A((z===null)===(brute===undefined),"join decision");if(z!==null){satJoins++;A(R.every(a=>a.includes(z)),"join witness")}joinTests++}
let guardedRows=0;for(let q=1;q<=3;q++){let d=2*q+4,C=[];let neg=[[0,0],[1,0]];C.push([...neg,[2,0],[3,0]]);for(let i=0;i<q;i++)for(let j=q;j<2*q;j++){let u=4+i,v=4+j;C.push([...neg,[2,0],[u,1],[v,0]],[...neg,[2,0],[u,0],[v,1]],[...neg,[3,0],[u,1],[v,1]],[...neg,[3,0],[u,0],[v,0]])}
let rows=Array.from({length:1<<d},(_,r)=>r).filter(r=>C.every(L=>!violates(r,L)));guardedRows+=rows.length;A(rows.length===3*(1<<(d-2))+(1<<(2*q))+4,"guarded count");A(rows.length*4>3*(1<<d)&&rows.length<(1<<d),"density");
let P=primes(d,rows);A(!Array.from({length:1<<d},(_,m)=>Array.from({length:d},(_,i)=>2*(m>>i&1))).some(w=>isWeightOK(P,w)),"not renamable Horn");A(isWeightOK(P,[2,2,2,2,...Array(2*q).fill(1)]),"qhorn")}
return {relationTests,testedSubsets,tupleChecks,weightTests,joinTests,pinQueries,binaryClauses,satJoins,guardedRows,failed:0}}
console.log(JSON.stringify(run()));
