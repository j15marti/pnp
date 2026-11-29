// Run: node phase.js compile.js benchmarks.json registry.json projective.js
function pilot(n,rows,mode="pairs",cap=2000000){
 let ops=0, rounds=0,trace=[],all=[]; const seen=new Set();
 const bit=i=>1n<<BigInt(i), rhs=1n<<BigInt(n), mask=rhs-1n;
 function tick(){if(++ops>cap)throw "CAP";}
 function parity(x){let p=0;while(x){p^=1;x&=x-1n;}return p;}
 // word positions are local; complement orbit representative has low bit 0.
 for(let i=0;i<rows.length;i++){
   let row=rows[i],v=[...new Set(row.map(a=>a[0]))].sort((a,b)=>a-b),words=[];
   for(let w=0;w<2**v.length;w+=2)if(row.reduce((a,[x,s])=>a+(((w>>v.indexOf(x))&1)^s),0)===2)words.push(w);
   let key=v.join(",")+":"+words.join(",");
   if(!seen.has(key)){seen.add(key);all.push({owner:i,v,words});}
 }
 const initial=all.reduce((a,f)=>a+f.words.length,0),startFactors=all.length;
 let basis=new Map();let rank0=0,lastRank=0,stats={pairEdges:0,pairTests:0,localTests:0,affineRows:0,rounds:0};
 // Encoded equation is coefficient mask plus rhs bit. Fully reduce by all current pivots.
 function reduce(x,B=basis){for(const [j,row] of B){tick();if(x&bit(j))x^=row;}return x;}
 function add(x,B=basis){x=reduce(x,B);let a=x&mask;if(!a)return x===0n?0:-1;
   let j=a.toString(2).length-1;
   // Keep pivots sorted descending, allowing triangular reduction.
   B.set(j,x);let order=[...B.entries()].sort((a,b)=>b[0]-a[0]);B.clear();for(let [k,v] of order)B.set(k,v);return 1;}
 function equation(f,m,w){let a=0n;for(let j=0;j<f.v.length;j++)if(m>>j&1)a^=bit(f.v[j]);return a^(parity(BigInt(m&w))?rhs:0n);}
 function run(){
  for(;;){
    rounds++;stats.rounds=rounds;
    for(let f of all){if(!f.words.length)return "UNSAT";
      for(let m=1;m<2**f.v.length;m++)if(!parity(BigInt(m))&&f.words.every(w=>parity(BigInt(m&w))===parity(BigInt(m&f.words[0])))){
        let x=equation(f,m,f.words[0]),res=add(x);stats.affineRows++;
        if(res===-1){trace.push(["affine-conflict",f.owner,m]);return "UNSAT";}
        if(res===1)trace.push(["affine",f.owner,m,f.words[0]]);
      }
    }
    if(rounds===1)rank0=basis.size;lastRank=basis.size;
    let changed=false, descriptors=[],index=new Map();
    for(let i=0;i<all.length;i++){
      let f=all[i],D=new Map(),keys=[];
      // All even masks form the complete relative-coordinate row space on the region.
      for(let m=1;m<2**f.v.length;m++)if(!parity(BigInt(m))){
        let e=reduce(equation(f,m,0)),key=(e&mask).toString(16),off=e&rhs?1:0;
        if(!D.has(key))D.set(key,[]);D.get(key).push([m,off]);
      }
      let good=[],values=new Map();
      for(let w of f.words){stats.localTests++;let vals=new Map(),ok=true;
        for(let [key,ls] of D){let a=ls.map(([m,t])=>parity(BigInt(m&w))^t);if(a.some(x=>x!==a[0])||(key==="0"&&a[0]!==0)){ok=false;break;}vals.set(key,a[0]);}
        if(ok){good.push(w);values.set(w,vals)}else{trace.push(["local-delete",f.owner,w]);changed=true;}
      }
      f.words=good;if(!good.length)return "UNSAT";
      for(let key of D.keys())if(key!=="0"){keys.push(key);if(!index.has(key))index.set(key,[]);index.get(key).push(i);}
      descriptors.push({keys,values});
    }
    if(mode==="pairs"){
      const edges=new Map();
      for(let [k,ls] of index)for(let a=0;a<ls.length;a++)for(let b=a+1;b<ls.length;b++){tick();let id=ls[a]+","+ls[b];if(!edges.has(id))edges.set(id,[]);edges.get(id).push(k);}
      stats.pairEdges+=edges.size;
      for(let [id,ks] of edges){let [i,j]=id.split(",").map(Number),a=all[i],b=all[j],A=descriptors[i].values,B=descriptors[j].values;
        function filter(x,y,X,Y){let good=[];for(let w of x.words){let ok=false;for(let z of y.words){tick();stats.pairTests++;if(ks.every(k=>X.get(w).get(k)===Y.get(z).get(k))){ok=true;break}}if(ok)good.push(w);else{trace.push(["pair-delete",x.owner,w,y.owner]);changed=true;}}x.words=good;}
        filter(a,b,A,B);if(!a.words.length)return "UNSAT";filter(b,a,B,A);if(!b.words.length)return "UNSAT";
      }
    }
    if(!changed)return "UNKNOWN";
  }
 }
 let result;try{result=run()}catch(e){if(e!=="CAP")throw e;result="UNKNOWN_CAP";}
 return {result,n,startFactors,initial,remaining:all.reduce((a,f)=>a+f.words.length,0),rank0,rank:lastRank,ops,stats,trace,final:all.map(f=>[f.owner,f.words])};
}
const fs=require("fs");const [c,b,r,p]=process.argv.slice(2).map(x=>fs.readFileSync(x,"utf8"));const compile=new Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile;")();const {sha,norm}=new Function(p.slice(0,p.indexOf("if(typeof process"))+";return {sha,norm};")();const corpus=JSON.parse(b),reg=JSON.parse(r);for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(y=>y.id===id),e=reg.instances.find(y=>y.alias==="EB-"+id),g=compile(x),s=JSON.stringify(g.network)+"\n";if(sha(s)!==e.sha256||s.length*8!==e.N_bits||sha(x.dimacs)!==e.source_cnf.sha256||sha(JSON.stringify(g.source_map)+"\n")!==e.source_map_sha256)throw Error("auth");const z=norm(g.network);console.log(JSON.stringify({id,local:pilot(z.n,z.rows,"local"),pairs:pilot(z.n,z.rows,"pairs")}));}
