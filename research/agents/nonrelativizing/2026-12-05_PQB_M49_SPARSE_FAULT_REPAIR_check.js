function check(){
const assert=(v,m)=>{if(!v)throw Error(m)};
function gate(g,y){let [op,a,b]=g;return op==="0"?0:op==="1"?1:op==="N"?1-y[a]:op==="C"?y[a]:op==="A"?y[a]&y[b]:y[a]|y[b]}
function truth(G){let y=[];for(let g of G)y.push(gate(g,y));return y}
function faults(G,z){return G.map((g,i)=>i).filter(i=>gate(G[i],z)!==z[i])}
function repair(G,z){let succ=G.map(()=>new Set());G.forEach(([op,a,b],i)=>{if(a!==undefined)succ[a].add(i);if(b!==undefined)succ[b].add(i)});let F=faults(G,z),pending=new Set(F),v=z.slice(),visited=[],changed=[];while(pending.size){let i=Math.min(...pending);pending.delete(i);visited.push(i);let x=gate(G[i],v);if(x!==v[i]){v[i]=x;changed.push(i);for(let j of succ[i])pending.add(j)}}return {v,F,visited,changed,degree:Math.max(0,...succ.map(s=>s.size))}}
let cases=0, falseAlarms=0, sparseControls=0;
function visit(G,n){if(G.length===n){let y=truth(G);for(let m=0;m<2**n;m++){let z=G.map((_,i)=>(m>>i)&1),E=y.map((_,i)=>i).filter(i=>y[i]!==z[i]),R=repair(G,z);assert(R.v.join("")===y.join(""),"repair");assert(R.changed.join(",")===E.join(","),"changed");assert(R.F.length<=(R.degree+1)*E.length,"fault bound");assert(new Set(R.visited).size===R.visited.length,"repeated visit");assert(R.visited.length<=R.F.length+R.degree*E.length,"work bound");if(R.visited.length>R.changed.length)falseAlarms++;cases++}return}
let k=G.length,opts=[["0"],["1"]];for(let a=0;a<k;a++){opts.push(["N",a],["C",a]);for(let b=0;b<=a;b++)opts.push(["A",a,b],["O",a,b])}for(let g of opts)visit([...G,g],n)}
visit([],4);
function transform(G){let H=[["1"],["C",0],["C",0],["A",1,2],["0"]];let rails=[];for(let [op,a,b] of G){let p=H.length;rails.push([p,p+1]);if(op==="0")H.push(["C",4],["C",3]);else if(op==="1")H.push(["C",3],["C",4]);else if(op==="N")H.push(["C",rails[a][1]],["C",rails[a][0]]);else if(op==="C")H.push(["C",rails[a][0]],["C",rails[a][1]]);else H.push([op,rails[a][0],rails[b][0]],[op==="A"?"O":"A",rails[a][1],rails[b][1]])}
let neg=H.length;H.push(["N",2],["A",1,neg],["O",rails.at(-1)[0],neg+1]);return {H,rails}}
function fake(H,b){let z=[];for(let i=0;i<H.length;i++)z.push(i===(b?2:1)?0:gate(H[i],z));return z}
function trial(G){let {H,rails}=transform(G),y=truth(H);assert(y.at(-1)===truth(G).at(-1),"actual root");for(let b=0;b<2;b++){let z=fake(H,b),F=faults(H,z);assert(z.at(-1)===b,"fake root");assert(F.length===1&&F[0]===(b?2:1),"single fault");for(let [p,q] of rails){assert(z[p]===0&&z[q]===0,"inactive");assert(y[p]+y[q]===1,"dual rails")}let R=repair(H,z);assert(R.v.join("")===y.join(""),"fake repair");sparseControls++}}
let state=19650218;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
for(let j=0;j<1000;j++){let G=[["0"],["1"]];for(let i=2;i<2+rand(60);i++){let op=["A","O","N","C","0","1"][rand(6)],a=rand(i),b=rand(i);G.push(op==="A"||op==="O"?[op,a,b]:op==="N"||op==="C"?[op,a]:[op])}trial(G)}
return {cases,falseAlarms,sparseControls}
}
console.log(check());
