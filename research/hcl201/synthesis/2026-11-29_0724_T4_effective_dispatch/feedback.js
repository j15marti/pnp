const fs=require('node:fs');
function feedback(corpus){
let results=[];
for(let id of ["JOINT-24","RANDOM-3CNF-40"]){
const x=corpus.instances.find(x=>x.id===id),F=x.dimacs.trimEnd().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1)),n=x.nvars;
let rails=F.map(c=>{let p=0n,m=0n;for(let l of c){if(l>0)p|=1n<<BigInt(l-1);else m|=1n<<BigInt(-l-1)}return [p,m]});let full=(1n<<BigInt(n))-1n;
function stats(a,cost){let bad=0,zero=0,counts=[],signed=[];let T=a.reduce((s,b,i)=>s|(BigInt(b)<<BigInt(i)),0n),U=full^T;
for(let i=0;i<F.length;i++){let k=0,s=0;for(let l of F[i]){cost.visits++;let q=a[Math.abs(l)-1]===Number(l>0)?(l>0?1:-1):0;k+=q*q;s+=q}let sat=(T&rails[i][0])!==0n||(U&rails[i][1])!==0n;cost.railChecks++;if(sat!==(k>0))throw Error("rail");counts.push(k);signed.push(((s%3)+3)%3);bad+=Number(!k);zero+=Number(k>0&&s%3===0)}
return {bad,zero,counts,signed}}
function run(start,mod){let a=Array(n).fill(start),cost={visits:0,railChecks:0},z=stats(a,cost),initial=z.bad,flips=[],changes=0;while(z.bad){let candidates=[];for(let i=0;i<n;i++){a[i]^=1;let v=stats(a,cost);a[i]^=1;if(v.bad<z.bad)candidates.push({i,bad:v.bad,zero:v.zero})}if(!candidates.length)break;candidates.sort((a,b)=>a.bad-b.bad||a.i-b.i);let base=candidates[0];if(mod)candidates.sort((a,b)=>a.bad-b.bad||a.zero-b.zero||a.i-b.i);let p=candidates[0];changes+=Number(p.i!==base.i);a[p.i]^=1;flips.push(p.i+1);z=stats(a,cost)}return {initial,final:z.bad,flips,changes,cost,phase:a}}
function solve(phase){let cost={nodes:0,visits:0,replayVisits:0};function dfs(a){if(++cost.nodes>20000)return {t:"?"};a=a.slice();let change=true;while(change){change=false;for(let c of F){let live=[],sat=false;for(let l of c){cost.visits++;let v=a[Math.abs(l)-1];if(v===-1)live.push(l);else if(v===Number(l>0))sat=true}if(sat)continue;if(!live.length)return {t:"X"};if(live.length===1){a[Math.abs(live[0])-1]=Number(live[0]>0);change=true}}}
if(F.every(c=>c.some(l=>a[Math.abs(l)-1]===Number(l>0))))return {t:"S",a};let i=-1,best=-1;for(let j=0;j<n;j++)if(a[j]===-1){let k=0;for(let c of F)if(!c.some(l=>a[Math.abs(l)-1]===Number(l>0))&&c.some(l=>Math.abs(l)===j+1))k++;if(k>best){i=j;best=k}}if(i<0)throw Error("no variable");let children=[];for(let b of [phase[i],1-phase[i]]){let B=a.slice();B[i]=b;let t=dfs(B);if(t.t!=="X"&&t.t!=="B")return t;children[b]=t}return {t:"B",i,children}}
function replay(t,a){a=a.slice();while(true){let p=a.slice();for(let c of F){let sat=false,free=[];for(let l of c){cost.replayVisits++;let v=a[Math.abs(l)-1];if(v===Number(l>0))sat=true;else if(v===-1)free.push(l)}if(sat)continue;if(!free.length)return t.t==="X";if(free.length===1){let i=Math.abs(free[0])-1,b=Number(free[0]>0);if(p[i]!==-1&&p[i]!==b)return t.t==="X";p[i]=b}}if(p.every((v,i)=>v===a[i]))break;a=p}return t.t==="B"&&a[t.i]===-1&&t.children.every((u,b)=>{let A=a.slice();A[t.i]=b;return replay(u,A)})}
let t=dfs(Array(n).fill(-1));let checked=t.t==="S"?F.every(c=>c.some(l=>t.a[Math.abs(l)-1]===Number(l>0))):t.t==="?"?false:replay(t,Array(n).fill(-1));if(t.t!=="?"&&!checked)throw Error("replay");return {status:t.t==="S"?"SAT":t.t==="?"?"UNKNOWN":"UNSAT",checked,cost,tree:t}}
let arms=[];for(let start of [0,1]){let base=solve(Array(n).fill(start)),table=run(start,false),mod=run(start,true);arms.push({start,base,table:{...table,terminal:solve(table.phase)},mod:{...mod,terminal:solve(mod.phase)}})}
results.push({id,n,clauses:F.length,arms})}
return results}
console.log(JSON.stringify(feedback(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
