// Deterministic finite semantic checks; not a physical resource benchmark.
function checker(){
let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const ok=(cl,a)=>cl.some(([v,b])=>((a>>v)&1)===b);
function direct(cs,n,x,b){for(let a=0;a<(1<<n);a++)if(((a>>x)&1)!==b&&cs.every(c=>ok(c,a)))return false;return true}
function occurrence(cs,x,b){const rows=cs.flat().map(([v])=>v).concat(x);let checks=0;for(let a=0;a<(1<<rows.length);a++){
 if(((a>>(rows.length-1))&1)===b)continue;
 let j=0,sat=true;for(const c of cs){let yes=false;for(const [,s] of c){if(((a>>j)&1)===s)yes=true;j++}if(!yes)sat=false}if(!sat)continue;
 const rec=rows.map((v,i)=>[v,(a>>i)&1]).sort((a,b)=>a[0]-b[0]);checks++;
 if(rec.every((p,i)=>i===0||p[0]!==rec[i-1][0]||p[1]===rec[i-1][1]))return [false,checks];
 }return [true,checks]}
let replay=0,occChecks=0,chainTests=0,coverageTests=0;
for(let run=0;run<1200;run++){const n=2+rnd(3),cs=[];for(let j=0,J=rnd(4);j<J;j++){const c=[];for(let i=0,I=1+rnd(3);i<I;i++)c.push([rnd(n),rnd(2)]);cs.push(c)}for(let x=0;x<n;x++)for(let b=0;b<2;b++){let [v,c]=occurrence(cs,x,b);if(v!==direct(cs,n,x,b))throw Error("replay");replay++;occChecks+=c}}
for(let M=2;M<=10;M++){const cs=[[[0,1]]];for(let i=1;i<M;i++)cs.push([[i-1,0],[i,1]]);
const mins=Array(M).fill(Infinity);for(let s=0;s<(1<<M);s++){const chosen=cs.filter((_,i)=>s>>i&1);for(let x=0;x<M;x++){const v=direct(chosen,M,x,1);const expected=(s&((1<<(x+1))-1))===((1<<(x+1))-1);if(v!==expected)throw Error("chain");if(v)mins[x]=Math.min(mins[x],chosen.length);chainTests++}}
for(let t=0;t<=M;t++){if(mins.filter(v=>v<=t).length!==t)throw Error("coverage");coverageTests++}}
return {replay,occChecks,chainTests,coverageTests,discrepancies:0}
}
console.log(JSON.stringify(checker()));
