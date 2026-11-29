function audit(G,z){
 const p=4*G.types.length,adj=Array.from({length:p},()=>[]),rep=new Int32Array(p).fill(-1),sign=new Uint8Array(p),C={edgeVisits:0,physicalRows:0,projectedWords:0,gac:0};
 function link(i,j,s){adj[i].push([j,s]);adj[j].push([i,s])}
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)link(i*4,i*4+j,0);
 for(let [i,j,s] of G.edges)link(i,j,s);
 for(let i=0;i<p;i++)if(rep[i]<0){let Q=[i];rep[i]=i;for(let a=0;a<Q.length;a++){let j=Q[a];for(let [k,s] of adj[j]){C.edgeVisits++;if(rep[k]<0){rep[k]=i;sign[k]=sign[j]^s;Q.push(k)}else if(rep[k]!==i||sign[k]!== (sign[j]^s))throw Error("BFS inconsistency")}}}
 let F=[],M=new Map();
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){let v=[...new Set([0,1,2,3].map(j=>rep[4*i+j]))].sort((a,b)=>a-b),r=[];for(let w=0;w<2**v.length;w++){C.physicalRows++;let b=0;for(let j=0;j<4;j++)b+=((w>>v.indexOf(rep[4*i+j]))&1)^sign[4*i+j];if(b===2)r.push(w)}let key=JSON.stringify([v,r]);if(M.has(key))M.get(key).o.push(i);else{let f={v,r,o:[i]};M.set(key,f);F.push(f)}}
 F.push({v:[z.gauge],r:[0],o:[]});
 let change=true;
 while(change){change=false;let D=new Map();for(let f of F){if(!f.r.length)return {C,decision:"UNSAT",reason:"native GAC"};for(let j=0;j<f.v.length;j++){let m=0;for(let w of f.r){C.gac++;m|=1<<((w>>j)&1)}D.set(f.v[j],(D.get(f.v[j])??3)&m);if(!D.get(f.v[j]))return {C,decision:"UNSAT",reason:"native GAC"}}}
 for(let f of F){let r=f.r.filter(w=>f.v.every((x,j)=>D.get(x)&(1<<((w>>j)&1))));if(r.length!==f.r.length)change=true;f.r=r}}
 if(!z.projection)throw Error("expected projection");
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(let st of z.projection.trace){
  let fs=F.filter(f=>f.v.includes(st.x));if(!equal(fs,st.inputs))throw Error("input chart mismatch");
  let v=st.output.v,r=[],good=[];
  for(let w=0;w<2**v.length;w++){let sat=[];for(let bit=0;bit<2;bit++){C.projectedWords++;let d=new Map(v.map((x,j)=>[x,(w>>j)&1]));d.set(st.x,bit);if(fs.every(f=>f.r.includes(f.v.reduce((a,x,j)=>a+(d.get(x)<<j),0))))sat.push(bit)}
  if(sat.length){r.push(w);good.push(sat)}}
  if(!equal(r,st.output.r)||!equal(fs.flatMap(f=>f.o),st.output.o)||!st.witness.every((w,j)=>good[j].includes(w)))throw Error("projection mismatch");
  F=F.filter(f=>!f.v.includes(st.x));F.push(st.output)
 }
 if(!equal(F,z.projection.chart))throw Error("final chart mismatch");
 let decision="CHART VERIFIED",witness=null;
 if(F.every(f=>f.v.length===0&&f.r.includes(0))){let values=new Map();for(let st of z.projection.trace.slice().reverse()){let w=st.output.v.reduce((a,x,j)=>a+(values.get(x)<<j),0);values.set(st.x,st.witness[st.output.r.indexOf(w)])}let word=Array.from(rep,(r,i)=>(values.get(r)??0)^sign[i]);for(let i=0;i<G.types.length;i++){let s=word.slice(i*4,i*4+4).reduce((a,b)=>a+b,0);if(G.types[i]==="E"?s!==0&&s!==4:s!==2)throw Error("vertex witness")}for(let [i,j,s] of G.edges)if((word[i]^word[j])!==s)throw Error("edge witness");decision="SAT";witness=word.join("")}
 return {C,decision,witness,owners:F.flatMap(f=>f.o).sort((a,b)=>a-b)}
}
const fs=require("fs"),c=fs.readFileSync(process.argv[2],"utf8"),compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")(),corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),data=JSON.parse(fs.readFileSync(process.argv[4],"utf8")); console.log(JSON.stringify(data.map(z=>({id:z.id,...audit(compile(corpus.instances.find(x=>x.id===z.id)||{nvars:2,dimacs:z.id.endsWith("UNSAT")?"p cnf 2 2\n1 0\n-1 0\n":"p cnf 2 2\n1 0\n-1 2 0\n"}).network,z)}))));