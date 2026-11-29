function indexedEnergy(R,K,cap=2500000,guard=[]){
 let F=R.factors,ord=R.order[0],V=R.vars,first=new Map(),last=new Map(),g=new Map(guard),bits=new Map(V.map((v,i)=>[v,1n<<BigInt(i)]));
 ord.forEach((j,t)=>F[j].v.forEach(v=>{if(!first.has(v))first.set(v,t);last.set(v,t)}));
 let D=new Map([[0n,0]]),live=new Set(),lookups=0,trans=0,rowReads=0,peak=1;
 for(let t=0;t<ord.length;t++){let f=F[ord[t]],next=new Set(V.filter(v=>first.get(v)<=t&&last.get(v)>t&&!g.has(v))),keep=[...next].reduce((a,v)=>a|bits.get(v),0n),check=f.v.filter(v=>live.has(v)).reduce((a,v)=>a|bits.get(v),0n),bucket=new Map();
 for(let a=0;a<f.c.length;a++){rowReads++;if(f.c[a]>=K||f.v.some((v,i)=>g.has(v)&&g.get(v)!==((a>>i)&1)))continue;let y=f.v.reduce((s,v,i)=>s|(((a>>i)&1)?bits.get(v):0n),0n);let k=y&check;if(!bucket.has(k))bucket.set(k,[]);bucket.get(k).push([y,f.c[a]])}
 let M=new Map();for(let [x,c] of D){lookups++;for(let [y,e] of bucket.get(x&check)||[]){trans++;if(lookups+trans+rowReads>cap)return {status:"UNKNOWN",lookups,trans,rowReads,peak,steps:t};if(c+e>=K)continue;let z=(x|y)&keep;if(!M.has(z)||M.get(z)>c+e)M.set(z,c+e)}if(lookups+trans+rowReads>cap)return {status:"UNKNOWN",lookups,trans,rowReads,peak,steps:t}}
 D=M;live=next;peak=Math.max(peak,D.size);if(!D.size)return {status:"BOUND",lower:K,lookups,trans,rowReads,peak,steps:t+1};
 }return {status:"BOUND",lower:D.get(0n)??K,lookups,trans,rowReads,peak,steps:ord.length};
}
function tree(R,cap=2000000){
 let F=R.factors.map(q=>({v:q.v,rows:q.c.map((c,i)=>c===0?i:-1).filter(i=>i>=0)})),V=R.vars,idx=new Map(V.map((v,i)=>[v,i]));let reads=0,nodes=0,peakDepth=0;
 let order=V.map((v,i)=>({i,n:F.filter(f=>f.v.includes(v)).length})).sort((a,b)=>b.n-a.n||a.i-b.i).map(x=>x.i);
 function rec(D,depth){nodes++;peakDepth=Math.max(peakDepth,depth);let changed=true;while(changed){changed=false;for(let j=0;j<F.length;j++){let q=F[j],sup=q.v.map(()=>0),ok=0;for(let a of q.rows){if(++reads>cap)return {cap:1};if(q.v.some((v,i)=>!(D[idx.get(v)]&(1<<((a>>i)&1)))))continue;ok++;q.v.forEach((v,i)=>sup[i]|=1<<((a>>i)&1))}if(!ok)return {conflict:j};q.v.forEach((v,i)=>{let k=idx.get(v),m=D[k]&sup[i];if(m!==D[k]){changed=true;D[k]=m}})}}let i=order.find(i=>D[i]===3);if(i===undefined)return {sat:Array.from(D)};let A=D.slice(),B=D.slice();A[i]=1;B[i]=2;let left=rec(A,depth+1);if(left.cap||left.sat)return left;let right=rec(B,depth+1);if(right.cap||right.sat)return right;return {split:V[i],left,right}}
 let T=rec(new Uint8Array(V.length).fill(3),0);
 return {status:T.cap?"UNKNOWN":T.sat?"YES":"NO",reads,nodes,peakDepth,T};
}
function cnfPilot(dimacs,cap=2000000){
 const lines=dimacs.trimEnd().split("\n"),n=+lines.shift().split(" ")[2],C=lines.map(s=>s.split(/\s+/).map(Number).slice(0,-1));let reads=0,nodes=0;
 function rec(D){nodes++;let change=true;while(change){change=false;for(let j=0;j<C.length;j++){let a=C[j],ok=false,u=0,last=0;for(let l of a){if(++reads>cap)return {cap:1};let v=D[Math.abs(l)];if(!v){u++;last=l}else if(v===Math.sign(l)){ok=true;break}}if(ok)continue;if(!u)return {conflict:j+1};if(u===1){D[Math.abs(last)]=Math.sign(last);change=true}}}let i=0,best=-1;for(let k=1;k<=n;k++)if(!D[k]){let d=C.reduce((z,c)=>z+c.filter(l=>Math.abs(l)===k).length,0);if(d>best){i=k;best=d}}if(!i)return {sat:Array.from(D)};let A=D.slice(),B=D.slice();A[i]=1;B[i]=-1;let left=rec(A);if(left.cap||left.sat)return left;let right=rec(B);if(right.cap||right.sat)return right;return {split:i,left,right}}
 let T=rec(new Int8Array(n+1));
 let descriptor={allTrue:[],allFalse:[],clauseSatisfiedRails:[],clauseFalsifiedRails:[]};
 for(let c of C){descriptor.allTrue.push(c.filter(l=>l>0).length);descriptor.allFalse.push(c.filter(l=>l<0).length);descriptor.clauseSatisfiedRails.push(c.slice());descriptor.clauseFalsifiedRails.push(c.map(l=>-l))}
 function feedback(seed,residue){let A=new Int8Array(n+1),rng=seed;for(let i=1;i<=n;i++){rng=(Math.imul(rng,1664525)+1013904223)>>>0;A[i]=rng>>>31?1:-1}let visits=0,flips=0,ties=0;
 function e(){let bad=0,r0=0;for(let c of C){let k=0,s=0;for(let l of c){visits++;if(A[Math.abs(l)]===Math.sign(l)){k++;s+=Math.sign(l)}}if(k===0)bad++;else if(s%3===0)r0++}return [bad,r0]}
 let z=e();while(z[0]){let opts=[];for(let i=1;i<=n;i++){A[i]*=-1;let p=e();A[i]*=-1;if(p[0]<z[0])opts.push([i,...p])}if(!opts.length)break;opts.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);let base=opts[0][0];if(residue)opts.sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[0]-b[0]);let p=opts[0];if(p[0]!==base)ties++;A[p[0]]*=-1;z=p.slice(1);flips++}return {bad:z[0],flips,ties,visits}}
 return {status:T.cap?"UNKNOWN":T.sat?"YES":"NO",reads,nodes,T,descriptorHash:JSON.stringify(descriptor),feedback:[false,true].map(r=>({residue:r,...feedback(12345,r)}))};
}
const fs=require("node:fs");const list=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),C=JSON.parse(fs.readFileSync(process.argv[3],"utf8")).instances;const script=fs.readFileSync(process.argv[4],"utf8"),sha=Function(script.slice(0,script.indexOf("function solveNetwork("))+";return sha256")();for(let x of list){let R=x.result,arms=[2,4].flatMap(K=>[[],R.vars.includes(10)?[[10,0]]:[]].map(guard=>({K,guard,...indexedEnergy(R,K,2500000,guard)})));let native=tree(R),cnf=cnfPilot(x.dimacs??C.find(z=>z.id===x.id).dimacs);cnf.descriptorHash=sha(cnf.descriptorHash);console.log(JSON.stringify({id:x.id,hash:x.hash,N:x.N,arms,native,cnf}));}
