// Run from this directory: node run.js /path/to/benchmarks.json
const fs=require('node:fs');
const {compile,sha,experiment}=require('./adaptive');
const {verify}=require('./witness-check');
function make(k,unsat){const clauses=[];for(let word=0;word<8;word++)for(let i=0;i<k;i++){let w=word;if(word===7&&(!unsat||i!==k-1))w=6;clauses.push(Array.from({length:3},(_,j)=>((w>>j)&1)?-(3*i+j+1):(3*i+j+1)))}return {nvars:3*k,dimacs:`p cnf ${3*k} ${clauses.length}\n`+clauses.map(z=>z.join(" ")+" 0\n").join("")}}
function cnfSolve(dimacs,cap=10000){let ls=dimacs.trimEnd().split("\n");let n=Number(ls.shift().split(" ")[2]),F=ls.map(l=>l.split(/\s+/).map(Number).slice(0,-1));let nodes=0,scans=0,litChecks=0;
 function rec(a){if(++nodes>cap)return {status:"UNKNOWN"};let change=true,score;
 while(change){change=false;score=new Int32Array(n+1);let remain=0;for(let i=0;i<F.length;i++){let c=F[i],free=[],sat=false;scans++;for(let l of c){litChecks++;let z=a[Math.abs(l)];if(z<0)free.push(l);else if(z===Number(l>0)){sat=true;break}}if(sat)continue;remain++;if(!free.length)return {status:"NO",conflict:i+1};if(free.length===1){let l=free[0];a[Math.abs(l)]=Number(l>0);change=true}for(let l of free)score[Math.abs(l)]++}if(!remain)return {status:"SAT",assignment:Array.from(a)}}
 let v=1;for(let i=2;i<=n;i++)if(score[i]>score[v])v=i;if(!score[v])throw Error("branch variable");let p=a.slice();p[v]=1;let t=rec(p);if(t.status!=="NO")return t;let q=a.slice();q[v]=0;let u=rec(q);return u.status==="NO"?{status:"NO",split:v,positive:t,negative:u}:u}
 let result=rec(new Int8Array(n+1).fill(-1));return {result,nodes,scans,litChecks}}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const id of ['JOINT-24','RANDOM-3CNF-40']){let x=corpus.instances.find(y=>y.id===id),c=compile(x),s=JSON.stringify(c.network)+'\n',r=experiment(c.network);console.log(JSON.stringify({id,hash:sha(s),N:s.length*8,mapHash:sha(JSON.stringify(c.source_map)+'\n'),r,cnf:cnfSolve(x.dimacs)}));if(id==='JOINT-24')console.log(JSON.stringify(verify(c.network,r.greedyOrder)));}
for(let k of [2,4,8,16])for(let unsat of [false,true]){let net=compile(make(k,unsat)).network,r=experiment(net,1024);console.log(JSON.stringify({k,unsat,r,lift:!unsat?verify(net,r.greedyOrder,1024):null}));}
