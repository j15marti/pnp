// node frontier-check.js runner.js basis-runner.js cut-results.json benchmarks.json instance-registry-v1.json
const fs=require("node:fs");
function extract(code){let st=code.indexOf(" const baseCost={");return code.slice(0,st)+`
 let results={};for(let mode of ["G","JA"]){let s={...cost(),cap:5000000};let z=closure(F,[],mode,s,true);results[mode]={status:z?"SURVIVING":"UNSAT",rows:z?.rs,cost:s}}
 return {I:I.id,hash,N,vs,anchor:vs[anchor],gbit,F,results}
 }
 return {sha,compile,normalize,project,experiment};`}
function frontier(F,rows,order,h,cap=2500000){
 if(order.length!==F.length||new Set(order).size!==F.length||order.some(i=>i<0||i>=F.length))throw Error("order");
 let remaining=Array(h).fill(0),bits=Array.from({length:h},(_,i)=>1n<<BigInt(i));F.forEach(f=>f.v.forEach(v=>remaining[v]++));let live=0n,layer=new Map([[0n,null]]),peak=1,transitions=0,stored=1;
 for(let i of order){let f=F[i],fm=f.v.reduce((x,v)=>x|bits[v],0n),next=live|fm;for(let v of f.v)if(--remaining[v]===0)next&=~bits[v];let overlap=live&fm,opts=rows[i].map(w=>[f.v.reduce((x,v,j)=>((w>>j)&1)?x|bits[v]:x,0n),w]),L=new Map();
 for(let [x,p] of layer)for(let [w,r] of opts){if(++transitions>cap)return {status:"UNKNOWN",peak,stored,transitions,reason:"transition cap"};if((x^w)&overlap)continue;let y=(x|w)&next;if(!L.has(y))L.set(y,{parent:p,row:r,i});if(L.size>16384)return {status:"UNKNOWN",peak,stored,transitions,reason:"state cap"}}
 layer=L;live=next;peak=Math.max(peak,L.size);stored+=L.size;if(!layer.size)return {status:"UNSAT",peak,stored,transitions}}
 if(live!==0n)throw Error("live");let p=layer.get(0n),z=Array(h).fill(-1);for(;p;p=p.parent){let f=F[p.i];for(let j=0;j<f.v.length;j++){let x=f.v[j],b=(p.row>>j)&1;if(z[x]>=0&&z[x]!==b)throw Error("frontier lift");z[x]=b}}return {status:"SAT",peak,stored,transitions,z}}
const a=new Function(extract(fs.readFileSync(process.argv[2],"utf8")))(),b=new Function(extract(fs.readFileSync(process.argv[3],"utf8")))();const cuts=JSON.parse(fs.readFileSync(process.argv[4])),corp=JSON.parse(fs.readFileSync(process.argv[5])),reg=JSON.parse(fs.readFileSync(process.argv[6]));const cases=corp.instances.filter(x=>["JOINT-24","RANDOM-3CNF-40"].includes(x.id));cases.push({id:"SAT-CONTROL",nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"});for(let i=0;i<cases.length;i++){let I=cases[i],ex=reg.instances.find(x=>x.alias==="EB-"+I.id)||{sha256:"b11ee1c2d8733e1ec694ad0c34f8485e1bfb2a09ebea18ca77f6def37d130508",N_bits:78792},u=a.experiment(I,ex,a),v=b.experiment(I,ex,b);for(let mode of ["G","JA"]){let r=u.results[mode],t=v.results[mode];if(JSON.stringify(r.rows)!==JSON.stringify(t.rows))throw Error("different hull implementation");if(r.rows)console.log(JSON.stringify({I:I.id,mode,rowHash:a.sha(JSON.stringify(r.rows)+"\n"),greedy:frontier(u.F,r.rows,cuts[i].greedy,u.vs.length),original:frontier(u.F,r.rows,u.F.map((_,i)=>i),u.vs.length)}))}}
