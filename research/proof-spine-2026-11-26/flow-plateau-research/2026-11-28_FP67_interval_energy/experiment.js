function sha256(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const len=s.length,buf=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");buf[i]=s.charCodeAt(i)}buf[len]=128;let dv=new DataView(buf.buffer);dv.setUint32(buf.length-8,Math.floor(len*8/4294967296));dv.setUint32(buf.length-4,len*8>>>0);const R=(x,n)=>(x>>>n)|(x<<(32-n));let w=new Uint32Array(64);for(let p=0;p<buf.length;p+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(p+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t)>>>0;d=c;c=b;b=a;a=(t+u)>>>0}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}
function solveNetwork(net,cap=2000000){
 let p=Int32Array.from({length:net.types.length*4},(_,i)=>i),d=new Uint8Array(p.length),unions=0;
 function f(a){if(p[a]===a)return [a,0];let [r,s]=f(p[a]);d[a]^=s;p[a]=r;return [r,d[a]]}
 function u(a,b,s){let [r,t]=f(a),[q,v]=f(b);unions++;if(r===q){if((t^v)!==s)throw Error("hard inconsistency");return}if(r>q){[r,q]=[q,r]}p[q]=r;d[q]=t^v^s}
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)u(i*4,i*4+j,0);
 for(const [a,b,s] of net.edges)u(a,b,s);
 let F=[],roots=new Set(),buildRows=0;
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){
  let P=[0,1,2,3].map(j=>f(4*i+j)),v=[...new Set(P.map(a=>a[0]))].sort((a,b)=>a-b);v.forEach(x=>roots.add(x));
  let c=Array.from({length:1<<v.length},(_,a)=>{buildRows++;return Number(P.reduce((n,[r,s])=>n+(((a>>v.indexOf(r))&1)^s),0)!==2)});
  F.push({v,c,owners:[i]});
 }
 const before={factors:F.length,variables:roots.size};
 function merge(F){let M=new Map();for(let q of F){let k=q.v.join(",");if(!M.has(k))M.set(k,{v:q.v,c:q.c.slice(),owners:q.owners.slice()});else{let a=M.get(k);a.c=a.c.map((x,i)=>x+q.c[i]);a.owners.push(...q.owners)}}return [...M.values()]}
 F=merge(F);let merged=F.length,elims=[],eliminationReads=0;
 // exact leaf and two-factor elimination: never exceed four remaining variables.
 while(true){let occ=new Map();for(let i=0;i<F.length;i++)for(let v of F[i].v){if(!occ.has(v))occ.set(v,[]);occ.get(v).push(i)}
 let opt=[...occ].filter(([v,L])=>L.length<=2&&new Set(L.flatMap(i=>F[i].v)).size<=5).sort((a,b)=>a[1].length-b[1].length||a[0]-b[0])[0];if(!opt)break;
 let [x,L]=opt,A=L.map(i=>F[i]),V=[...new Set(A.flatMap(q=>q.v))].filter(v=>v!==x).sort((a,b)=>a-b),c=[],arg=[];
 for(let a=0;a<1<<V.length;a++){let z=[0,1].map(b=>A.reduce((n,q)=>{let j=q.v.reduce((t,v,i)=>t|((v===x?b:(a>>V.indexOf(v))&1)<<i),0);eliminationReads++;return n+q.c[j]},0));c.push(Math.min(...z));arg.push(z[0]<=z[1]?0:1)}
 elims.push({x,V,arg});F=merge(F.filter((q,i)=>!L.includes(i)).concat({v:V,c,owners:A.flatMap(q=>q.owners)}));
 }
 let vars=[...new Set(F.flatMap(q=>q.v))].sort((a,b)=>a-b);let after={factors:F.length,variables:vars.length};let occ=new Map(vars.map(v=>[v,0]));for(let q of F)for(let v of q.v)occ.set(v,occ.get(v)+1);
 // early GAC over exact zero rows (only zero-energy semantics)
 let dom=new Map(vars.map(v=>[v,3])),gacReads=0,gacConflict=false,changed=true;
 while(changed&&!gacConflict){changed=false;for(let q of F){let sup=q.v.map(()=>0),ok=0;for(let a=0;a<q.c.length;a++){gacReads++;if(q.c[a]!==0||q.v.some((v,i)=>!(dom.get(v)&(1<<((a>>i)&1)))))continue;ok++;q.v.forEach((v,i)=>sup[i]|=1<<((a>>i)&1))}
 if(!ok){gacConflict=true;break}q.v.forEach((v,i)=>{let m=dom.get(v)&sup[i];if(m!==dom.get(v)){changed=true;dom.set(v,m)}})}}
 // exact Gram ordering proposal: nonnegative co-occurrence score (not a spectral proof)
 let gram=new Map(vars.map(v=>[v,0]));for(let q of F)for(let v of q.v)gram.set(v,gram.get(v)+q.v.length-1);
 function order(mode){let rem=new Set(F.map((q,i)=>i)),seen=new Set(),left=new Map(occ),out=[],scans=0;while(rem.size){let best=-1,bestKey=Infinity;for(let i of rem){scans++;let q=F[i],delta=q.v.reduce((z,v)=>z+(seen.has(v)?(left.get(v)===1?-1:0):(left.get(v)>1?1:0)),0);let key=delta*1000000+(mode==="gram"?-q.v.reduce((z,v)=>z+gram.get(v),0)*1000:0)+i;if(key<bestKey){best=i;bestKey=key}}out.push(best);rem.delete(best);for(let v of F[best].v){seen.add(v);left.set(v,left.get(v)-1)}}return {out,scans}}
 function intervals(ord){let first=new Map(),last=new Map();ord.forEach((j,i)=>F[j].v.forEach(v=>{if(!first.has(v))first.set(v,i);last.set(v,i)}));let col=new Map(),ends=[];for(let v of vars.slice().sort((a,b)=>first.get(a)-first.get(b)||a-b)){if(first.get(v)===last.get(v)){col.set(v,-1);continue}let k=ends.findIndex(e=>e<=first.get(v));if(k<0)k=ends.length;ends[k]=last.get(v);col.set(v,k)}return {col,first,last,width:ends.length}}
 // Relaxation: keep only first w interval colors, splitting omitted variables across factors.
 function frontier(ord,w,lim,guard=[]){let I=intervals(ord),D=new Map([[0n,0]]),live=[],reads=0,peak=1,steps=0,guardMap=new Map(guard),mask=v=>1n<<BigInt(vars.indexOf(v)),capHit=false;
 for(let t=0;t<ord.length;t++){let q=F[ord[t]],next=vars.filter(v=>I.col.get(v)>=0&&I.col.get(v)<w&&I.first.get(v)<=t&&I.last.get(v)>t&&!guardMap.has(v));let liveSet=new Set(live),nextSet=new Set(next),keep=next.reduce((s,v)=>s|mask(v),0n),check=q.v.filter(v=>liveSet.has(v));let newD=new Map();let rows=[];
 for(let a=0;a<q.c.length;a++){if(q.v.some((v,i)=>guardMap.has(v)&&guardMap.get(v)!==((a>>i)&1)))continue;let b=0n;for(let i=0;i<q.v.length;i++)if((a>>i)&1)b|=mask(q.v[i]);rows.push({b,c:q.c[a]})}
 let ck=check.reduce((s,v)=>s|mask(v),0n);
 for(let [s,c] of D){for(let r of rows){if(++reads>lim){capHit=true;break}if(((s^r.b)&ck)!==0n)continue;let val=c+r.c;if(val>=4)continue;let key=(s|r.b)&keep;if(!newD.has(key)||newD.get(key)>val)newD.set(key,val)}if(capHit)break}
 if(capHit)return {status:"UNKNOWN",reads,peak,steps,width:I.width,w};
 D=newD;live=next;steps++;peak=Math.max(peak,D.size);if(!D.size)return {status:"BOUND",lower:4,reads,peak,steps,width:I.width,w};
 }
 return {status:"BOUND",lower:D.get(0n)??4,reads,peak,steps,width:I.width,w}}
 let orders=[order("source"),order("gram")],runs=[];
 for(let [j,o] of orders.entries())for(let w of [4,8,12,100000]){let r=frontier(o.out,w,cap);runs.push({mode:j?"gram":"greedy",...r,orderScans:o.scans});}
 // exact native upper witness via deterministic local descent on reduced energy and lift
 let state=new Map(vars.map(v=>[v,0])),upperReads=0;
 function energy(){let e=0;for(let q of F){upperReads++;e+=q.c[q.v.reduce((z,v,i)=>z|((state.get(v)||0)<<i),0)]}return e}
 let best=Infinity,bestState=null;
 for(let seed=0;seed<8;seed++){let rng=(seed+1)*2654435761>>>0;for(let v of vars){rng=(Math.imul(rng,1664525)+1013904223)>>>0;state.set(v,rng>>>31)}let E=energy();for(let step=0;step<vars.length;step++){let bv=-1,be=E;for(let v of vars){state.set(v,1-state.get(v));let e=energy();state.set(v,1-state.get(v));if(e<be){be=e;bv=v}}if(bv<0)break;state.set(bv,1-state.get(bv));E=be}if(E<best){best=E;bestState=new Map(state)}}
 state=bestState;for(let q of elims.slice().reverse()){let a=q.V.reduce((z,v,i)=>z|((state.get(v)||0)<<i),0);state.set(q.x,q.arg[a])}
 let port=Array.from({length:p.length},(_,i)=>{let [r,s]=f(i);return (state.get(r)||0)^s}),badB=[],checks=0;
 for(let [a,b,s] of net.edges){checks++;if((port[a]^port[b])!==s)throw Error("edge lift")}
 for(let i=0;i<net.types.length;i++){checks++;let k=port.slice(4*i,4*i+4).reduce((a,b)=>a+b,0);if(net.types[i]==="E"&&k!==0&&k!==4)throw Error("E lift");if(net.types[i]==="B"&&k!==2)badB.push(i)}
 if(badB.length!==best)throw Error("energy lift");
 // Independent exact guard decomposition of two high-degree variables, using same capped frontier.
 let hi=vars.slice().sort((a,b)=>occ.get(b)-occ.get(a)||a-b).slice(0,2),guardRuns=[];
 if(hi.length===2)for(let a=0;a<4;a++)guardRuns.push({guard:hi.map((v,i)=>[v,(a>>i)&1]),...frontier(orders[0].out,12,cap,hi.map((v,i)=>[v,(a>>i)&1]))});
 return {before,after,unions,buildRows,merged,elims:elims.length,eliminationReads,gacReads,gacConflict,forced:[...dom].filter(([v,s])=>s!==3),runs,guardRuns,upper:{energy:best,badB,upperReads,checks,rootAssignments:[...state].sort((a,b)=>a[0]-b[0])},order:orders.map(o=>o.out),factors:F.map(q=>({v:q.v,c:q.c,owners:q.owners})),vars};
}
const fs=require("node:fs");const comp=fs.readFileSync(process.argv[2],"utf8");const compile=Function(comp.slice(comp.indexOf("function compile("),comp.indexOf("function auditLocal("))+";return compile")();const corpus=JSON.parse(fs.readFileSync(process.argv[3],"utf8")).instances;const registry=JSON.parse(fs.readFileSync(process.argv[4],"utf8")).instances;for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let inst=corpus.find(x=>x.id===id),r=registry.find(x=>x.alias==="EB-"+id),{network}=compile(inst),raw=JSON.stringify(network)+"\n";if(sha256(raw)!==r.sha256||raw.length*8!==r.N_bits||sha256(inst.dimacs)!==r.source_cnf.sha256)throw Error("auth");console.log(JSON.stringify({id,hash:r.sha256,N:r.N_bits,result:solveNetwork(network,300000)}));}for(let [id,dimacs,nvars] of [["SAT-control","p cnf 3 2\n1 2 3 0\n-1 -2 3 0\n",3],["UNSAT-control","p cnf 1 2\n1 0\n-1 0\n",1]]){let {network}=compile({dimacs,nvars}),raw=JSON.stringify(network)+"\n";console.log(JSON.stringify({id,hash:sha256(raw),N:raw.length*8,result:solveNetwork(network,300000)}));}
