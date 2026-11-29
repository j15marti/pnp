
function explicitCheck(f,order){
 let counts=new Map(),past=new Set(),live=new Set([0n]),peak=1,lookups=0,emits=0,steps=[];
 for(let t of f)for(let v of t.v)counts.set(v,(counts.get(v)||0)+1);
 for(let rec of order){let t=f.find(x=>x.owners.join(",")===rec.owners.join(","));if(!t)throw Error("owner");
 let overlap=t.v.filter(v=>past.has(v)),mask=overlap.reduce((a,v)=>a|(1n<<BigInt(v)),0n),groups=new Map();
 for(let row of t.rows){let w=t.v.reduce((a,v,j)=>a|(BigInt((row>>j)&1)<<BigInt(v)),0n);let k=w&mask;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w)}
 for(let v of t.v){counts.set(v,counts.get(v)-1);past.add(v)}
 let keep=0n;for(let v of [...past])if(counts.get(v)===0)past.delete(v);else keep|=1n<<BigInt(v);
 let next=new Set();for(let w of live){lookups++;for(let z of groups.get(w&mask)||[]){emits++;next.add((w|z)&keep)}}
 live=next;peak=Math.max(peak,live.size);steps.push({owners:rec.owners,boundary:past.size,live:live.size});if(!live.size)break;
 }return {status:live.size?"PREFIX_NONEMPTY":"UNSAT",peak,lookups,emits,steps}
}
function cnfSolve(instance){
 let C=instance.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let scans=0,nodes=0;
 function visit(a){nodes++;let change=true,open=[];while(change){change=false;open=[];for(let c of C){scans++;if(c.some(l=>a.get(Math.abs(l))===Number(l>0)))continue;let u=c.filter(l=>!a.has(Math.abs(l)));if(!u.length)return false;if(u.length===1){a.set(Math.abs(u[0]),Number(u[0]>0));change=true}open.push(u)}}
 if(!open.length)return true;let freq=new Map();for(let u of open)for(let l of u)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let b=new Map(a),d=new Map(a);b.set(v,1);d.set(v,0);return visit(b)||visit(d)}
 return {status:visit(new Map())?"SAT":"UNSAT",nodes,scans}
}

if(require.main===module){let fs=require("fs"),src=fs.readFileSync(process.argv[2],"utf8"),c=fs.readFileSync(process.argv[3],"utf8"),compile=new Function(c.slice(c.indexOf("function compile"),c.indexOf("function auditLocal"))+"\nreturn compile")();let {normalized,buckets,sha256}=new Function(src+"\nreturn {normalized,buckets,sha256}")();let corpus=JSON.parse(fs.readFileSync(process.argv[4],"utf8")),data=JSON.parse(fs.readFileSync(process.argv[5],"utf8"));for(let i=0;i<2;i++){let id=["JOINT-24","RANDOM-3CNF-40"][i],cnf=corpus.instances.find(z=>z.id===id),a=normalized(compile(cnf).network),b=buckets(a.factors,a.n),vs=[...new Set(b.f.flatMap(t=>t.v))].sort((a,b)=>a-b),f=b.f.map(t=>({...t,v:t.v.map(x=>vs.indexOf(x))}));if(sha256(JSON.stringify(f)+"\n")!==data.native[i].chartHash)throw Error("chart");console.log(JSON.stringify({id,explicit:explicitCheck(f,data.native[i].result.steps),cnf:cnfSolve(cnf)}))}}
