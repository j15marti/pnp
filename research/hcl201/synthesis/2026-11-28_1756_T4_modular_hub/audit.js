// Usage: node audit.js modular-projection.js benchmarks.json registry.json
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=fs.readFileSync(process.argv[2],'utf8');
const body=src.slice(src.indexOf("function oracle("),src.indexOf("\nconst bb=JSON.parse"));
const {oracle,compile,run}=new Function(body+"\nreturn {oracle,compile,run};")();
const sha=x=>crypto.createHash('sha256').update(x,'ascii').digest('hex');
const bb=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),rr=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
for(const id of ['JOINT-24','RANDOM-3CNF-40']){
 const x=bb.instances.find(x=>x.id===id),r=rr.instances.find(z=>z.alias==='EB-'+id),g=compile(x),native=JSON.stringify(g.network)+'\n',map=JSON.stringify(g.source_map)+'\n';
 assert.equal(sha(native),r.sha256);assert.equal(native.length*8,r.N_bits);assert.equal(sha(x.dimacs),r.source_cnf.sha256);assert.equal(x.dimacs.length*8,r.source_cnf.N_bits);assert.equal(sha(map),r.source_map_sha256);
 console.log(JSON.stringify({id,hash:sha(native),...run(g.network)}));
}
const sat=compile({nvars:3,dimacs:'p cnf 3 3\n1 2 3 0\n-1 2 3 0\n1 -2 3 0\n'});
console.log(JSON.stringify({id:'SAT-control',...run(sat.network)}));
let seed=20261128,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},total=0,reject=0;
for(let t=0;t<160;t++){let n=2+rand(3),m=1+rand(4),q=[2,4,8][rand(3)],J=[0],rows=Array.from({length:m},()=>({a:Array.from({length:n},()=>rand(q)),b:rand(q)}));let Q=oracle(rows,n,J,q);for(let x=0;x<q;x++){let yes=false;for(let a=0;a<q**(n-1);a++){let v=[x],w=a;for(let i=1;i<n;i++){v.push(w%q);w=Math.floor(w/q)}if(rows.every(r=>(r.a.reduce((s,a,j)=>s+a*v[j],0)-r.b)%q===0)){yes=true;break}}assert.equal(Q.accepts([x]),yes);if(!yes){assert.ok(Q.refuse([x]));reject++}total++}}
assert.equal(total,724);assert.equal(reject,406);console.log({total,reject});
