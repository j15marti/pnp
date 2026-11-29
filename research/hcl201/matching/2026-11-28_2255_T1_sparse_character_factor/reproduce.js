// node reproduce.js <pinned benchmarks.json> <pinned instance-registry-v1.json>
const fs=require("node:fs"),crypto=require("node:crypto");
const R=require("./runner.js"),S=require("./tagged-scc.js");
const hash=x=>crypto.createHash("sha256").update(x).digest("hex");
const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),reg=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
 const r=R.run(corpus.instances.find(x=>x.id===id),reg.instances.find(x=>x.alias==="EB-"+id));
 console.log(JSON.stringify({id:r.id,auth:r.auth,chart:r.chart,native:{status:r.native.status,nodes:r.native.nodes,replay:r.native.replay},sparse:r.sparse.stats,cnf:r.cnf,feedback:r.feedback}));
 if(!r.native.replay?.ok||!r.cnf.replay?.ok)throw Error("replay");
}
let summary={graphs:0,targets:0,SAT:0,UNSAT:0,unknown:0,noMatching:0,checked:0,rank2Graphs:0},state=1777;
const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state};
for(let t=0;t<160;t++){let n=2+(rnd()%5),edges=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((rnd()>>>24)<160)edges.push([i,j,(rnd()>>>29).toString(16)]);let G={model:"BIPARTITE-TAGGED-PM-v1",n,edges},ex=S.exhaustive(G);summary.graphs++;let high=false;
 for(let z=0;z<8;z++){let target=z.toString(16),r=S.tagged(G,target);summary.targets++;if(r.status==="SAT"||r.status==="UNSAT"){if((r.status==="SAT")!==ex.tags.includes(target)||!S.check(G,target,r))throw Error("disagree");summary[r.status]++;summary.checked++}else if(r.status==="NO-PERFECT-MATCHING"){if(ex.count)throw Error("matching");summary.noMatching++}else{summary.unknown++;high=true}}if(high)summary.rank2Graphs++;
}
console.log(JSON.stringify(summary));
for(let m of [4,16,64,128,256]){
 let edges=[];for(let k=0;k<m;k++){let a=2*k,b=a+1,delta=(1n<<BigInt(k))^(k?1n<<BigInt(k-1):0n);edges.push([a,a,"0"],[b,b,"0"],[a,b,delta.toString(16)],[b,a,"0"]);if(k+1<m)edges.push([b,b+1,"0"])}
 let G={model:"BIPARTITE-TAGGED-PM-v1",n:2*m,edges};
 for(let target of [((1n<<BigInt(m))-1n).toString(16),(1n<<BigInt(m)).toString(16)]){
  let r=S.tagged(G,target),s=JSON.stringify({...G,target})+"\n";
  if(!S.check(G,target,r))throw Error("check");
  console.log(JSON.stringify({m,model:G.model,target,N_bits:s.length*8,sha256:hash(s),status:r.status,rank:r.rank,cost:r.cost}));
 }
}
