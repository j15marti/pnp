// node check.js compile.js benchmarks.json checker.js evidence.json
const fs=require('node:fs');const src=fs.readFileSync(process.argv[2],'utf8');const compile=new Function('return '+src.slice(src.indexOf('function compile'),src.indexOf('function auditLocal')))();const ck=fs.readFileSync(process.argv[4],'utf8');const {sha,native,solve,verify}=new Function(ck.slice(ck.indexOf('function sha'),ck.indexOf('const data=JSON.parse'))+'\nreturn {sha,native,solve,verify}')();
function audit(corpus,evidence,compile,sha,native,solve,verify){
const insts=[corpus.instances.find(x=>x.id==="JOINT-24"),corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),{id:"SAT-1",nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"},{id:"SAT-2",nvars:2,dimacs:"p cnf 2 2\n1 0\n-1 2 0\n"},{id:"NO-1",nvars:1,dimacs:"p cnf 1 2\n1 0\n-1 0\n"}];
const bit=i=>1n<<BigInt(i), hi=x=>1n<<BigInt(x.toString(2).length-1);
let output=[];
for(let j=0;j<insts.length;j++){let G=compile(insts[j]).network,e=evidence[j],s=JSON.stringify(G)+"\n";if(sha(s)!==e.instance_id.split(":").pop()||s.length*8!==e.original_N_bits||sha(insts[j].dimacs)!==e.cnfSha)throw Error("auth");
let C=native(G),parents=[],parentChecks=0;
for(let p of e.parents){let[a,b,h]=p.ports,[i,s]=C.map[a],[k,t]=C.map[b];if(JSON.stringify(p.pins)!==JSON.stringify([[i,s],[k,t^h^1]]))throw Error("guard");let v=verify(C,p.pins,p.R);if(p.R.kind!=="NO"||!v.ok)throw Error("parent");parentChecks+=v.checks;parents.push(p.ports)}
let ops=0;
function verifyChart(seeds,A){if(!A)return null;let M=new Map();
function red(x,b){let u=0n;while(x){let k=hi(x),q=M.get(k);ops++;if(q){x^=q[0];b^=q[1]}else{x^=k;u^=k}}return[u,b]}
function add(x,b){[x,b]=red(x,b);if(!x){if(b)throw Error("inconsistent before certified terminal");return false}M.set(hi(x),[x,b]);return true}
function row(r){let [p,q,t]=r.lits;return[bit(p[0])^bit(q[0]),bit(p[0])^bit(t[0]),p[1]^q[1],p[1]^t[1]]}
for(let r of C.rows){let x=0n,b=0;for(let[i,s]of r.lits){x^=bit(i);b^=s}add(x,b)}
for(let[a,b,h]of seeds){let[i,s]=C.map[a],[k,t]=C.map[b];add(bit(i)^bit(k),h^s^t)}
for(let d of A.deductions||[]){let r=C.rows.find(x=>x.v===d.vertex),[a,b,s,t]=row(r),u=BigInt("0x"+d.a),v=BigInt("0x"+d.b),mask=BigInt("0x"+d.mask);if(red(a^u,s^d.s).some(Boolean)||red(b^v,t^d.t).some(Boolean))throw Error("row mapping");let [k,h]=red(mask,0),[a0,a1]=red(u,d.s),[b0,b1]=red(v,d.t);if(!k||a0&&a0!==k||b0&&b0!==k)throw Error("not local unary");let allowed=[];for(let z=0;z<2;z++)if((a0?z^a1:a1)||(b0?z^b1:b1))allowed.push(z);if(allowed.length!==1||(allowed[0]^h)!==d.rhs)throw Error("false deduction");if(!add(mask,d.rhs))throw Error("no rank gain")}
if(A.rank!==M.size)throw Error("rank");
if(A.phase==="local observation"){let r=C.rows.find(x=>x.v===A.vertex),[a,b,s,t]=row(r);if(red(a,s).some(Boolean)||red(b,t).some(Boolean))throw Error("not local conflict");return{rank:M.size,localConflict:true}}
let dict=new Map();for(let r of C.rows){let[a,b,s,t]=row(r);[a,s]=red(a,s);[b,t]=red(b,t);if(!a&&s||!b&&t||a===b&&s!==t)continue;let k=[a.toString(16),b.toString(16),s,t].join(":");if(!dict.has(k))dict.set(k,[a,b])}
let rows=[...dict.values()];if(rows.length!==A.rows)throw Error("dedup");
function addSpan(B,x){while(x){let k=hi(x);ops++;if(B.has(k))x^=B.get(k);else{B.set(k,x);break}}}
let L=new Map(),R=new Map(),ls=[0],rs=[0];for(let i=0;i<rows.length;i++){for(let x of rows[i])addSpan(L,x);ls[i+1]=L.size}
rs[rows.length]=0;for(let i=rows.length-1;i>=0;i--){for(let x of rows[i])addSpan(R,x);rs[i]=R.size}
let widths=ls.map((x,i)=>x+rs[i]-L.size),max=Math.max(...widths),sum=widths.reduce((a,b)=>a+b,0);if(max!==A.width||sum!==A.sumWidth||L.size!==A.obsRank)throw Error("width mismatch");
return{rank:M.size,width:max,sum,rows:rows.length}
}
let base=verifyChart([],e.baseline),hybrid=verifyChart(parents,e.hybrid),noClosure=verifyChart(parents,e.noClosure),abl=e.ablation.map((a,i)=>verifyChart(parents.filter((_,k)=>k!==i),a));
let R=solve(C,[[C.map[0][0],C.map[0][1]]],1500000),V=verify(C,[[C.map[0][0],C.map[0][1]]],R);if(!V.ok)throw Error("independent terminal");
for(let A of [e.baseline,e.hybrid,e.noClosure,...e.ablation].filter(Boolean)){if(A.status==="NO"&&R.kind!=="NO")throw Error("terminal disagree");if(A.status==="YES"){let y=C.map.map(([i,s])=>A.assignment[i]^s);if(!G.edges.every(([a,b,s])=>(y[a]^y[b])===s)||!G.types.every((t,v)=>{let q=y.slice(4*v,4*v+4);return t==="E"?q.every(x=>x===q[0]):q.reduce((a,b)=>a+b,0)===2}))throw Error("bad lift")}}
output.push({instance:e.instance,parentChecks,chartOps:ops,base,hybrid,noClosure,abl,independentNative:{kind:R.kind,nodes:R.nodes,work:R.work,checks:V.checks,trace:R.trace,x:R.x}});
}return output}
const bytes=fs.readFileSync(process.argv[5],'utf8');if(sha(bytes)!=='56e90c95011c4f3c7e211f69401d2079692c7a1feb0c5242ea681fb1404ea2c1')throw Error('evidence digest');console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(bytes),compile,sha,native,solve,verify),null,2));
