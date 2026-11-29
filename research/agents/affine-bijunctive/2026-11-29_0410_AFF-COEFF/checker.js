/* Independently implemented physical chart and resultant trace verifier. Run: node checker.js compile.js benchmarks.json certificates.json */
const fs=require('node:fs'),crypto=require('node:crypto');
function checker(g,cert,trace){
 const counts={physicalEdges:0,physicalPorts:0,parityXors:0,productPairs:0,linearXors:0,steps:0,leaves:0};
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const hex=s=>BigInt("0x"+s),bits=x=>{let a=[];for(;x;x&=x-1n)a.push(x&-x);return a};
 const key=p=>[...p].sort((a,b)=>a<b?-1:a>b?1:0).map(t=>t.toString(16)).join(",");
 const parse=s=>new Set(s?s.split(",").map(hex):[]);
 const xor=(p,q)=>{let r=new Set(p);for(let m of q){if(r.has(m))r.delete(m);else r.add(m)}return r};
 const prod=(p,q)=>{let a=new Map;for(let x of p)for(let y of q){counts.productPairs++;let z=x|y;a.set(z,!a.get(z))}return new Set([...a].filter(t=>t[1]).map(t=>t[0]))};
 const norm=ps=>new Map(ps.filter(p=>p.size).map(p=>[key(p),p]));
 let n=g.types.length*4,adj=Array.from({length:n},()=>[]),seen=new Uint8Array(n);
 function edge(a,b,t){assert(a>=0&&a<n&&b>=0&&b<n&&[0,1].includes(t),"edge");adj[a].push([b,t]);adj[b].push([a,t]);counts.physicalEdges++}
 for(let i=0;i<g.types.length;i++){assert(["E","B"].includes(g.types[i]),"vertex");if(g.types[i]==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)}
 let pairs=new Set;for(let [a,b,t] of g.edges){let v=Math.floor(a/4),w=Math.floor(b/4),k=[Math.min(v,w),Math.max(v,w)].join(":");assert(v!==w&&!pairs.has(k)&&!seen[a]&&!seen[b],"native simplicity");pairs.add(k);seen[a]=seen[b]=1;edge(a,b,t)}assert(seen.every(x=>x===1),"missing port");
 let component=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 function visit(start,id){assert(component[start]===-1,"duplicate root");let q=[start];component[start]=id;for(let i=0;i<q.length;i++){let a=q[i];counts.physicalPorts++;for(let [b,t] of adj[a]){let s=sign[a]^t;if(component[b]===-1){component[b]=id;sign[b]=s;q.push(b)}else assert(component[b]===id&&sign[b]===s,"signed component")}}}
 cert.roots.forEach((r,i)=>visit(r,i+1));let extra=0;for(let i=0;i<n;i++)if(component[i]===-1)visit(i,--extra-1);
 let raw=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let row=Array.from({length:4},(_,j)=>{let p=4*i+j;assert(component[p]>0,"missing B carrier");return (1n<<BigInt(component[p]))^BigInt(sign[p])});raw.push(row)}
 let piv=new Map;function red(r){let x=r&~1n;while(x){let k=x&-x;if(piv.has(k)){r^=piv.get(k);counts.parityXors++;x=r&~(k*2n-1n)}else x^=k}return r}
 for(let row of raw){let r=red(row.reduce((a,b)=>a^b,0n));assert(r!==1n,"unexpected native parity contradiction");if(r){let k=(r&~1n)&-(r&~1n);piv.set(k,r)}}
 let f=cert.forms.map(hex),d=cert.free.length;assert(f.length===cert.roots.length&&new Set(cert.free).size===d&&d===f.length-piv.size,"dimension");
 for(let i=0;i<d;i++)assert(f[cert.free[i]-1]===1n<<BigInt(i+1),"free basis");
 for(let i=0;i<f.length;i++){assert(f[i]>>BigInt(d+1)===0n,"form range");let r=(1n<<BigInt(i+1))^(f[i]&1n);for(let j=0;j<d;j++)if(f[i]&(1n<<BigInt(j+1)))r^=1n<<BigInt(cert.free[j]);assert(red(r)===0n,"unproved chart coordinate")}
 const sub=r=>bits(r).reduce((a,x)=>a^(x===1n?1n:f[x.toString(2).length-2]),0n);
 const terms=r=>new Set(bits(r).map(x=>x===1n?0n:x>>1n));
 let ps=norm(raw.map(r=>prod(terms(sub(r[0]^r[1])^1n),terms(sub(r[0]^r[2])^1n))));
 let at=0;
 function replay(ps,depth){
  while(at<trace.length){let [type,h,x,old,out]=trace[at++];counts.steps++;assert(h===depth,"depth");
   if(type==="reject"){assert(ps.has("0"),"no contradiction");counts.leaves++;return}
   if(type==="elim"){let v=hex(x);assert(v>0n&&(v&(v-1n))===0n,"bad variable");let involved=[...ps].filter(([k,p])=>[...p].some(m=>m&v));assert(JSON.stringify(involved.map(t=>t[0]).sort())===JSON.stringify(old.slice().sort()),"omitted parents");
    // Use the producer's explicit parent order solely to select the same defining equation.
    involved=old.map(k=>[k,ps.get(k)]);
    let ab=involved.map(([k,p])=>{let a=new Set,b=new Set;for(let m of p)if(m&v)a.add(m^v);else b.add(m);return [a,b]});
    let pivots=new Map,derived=[];
    for(let [a,b] of ab){while(a.size){let m=[...a].reduce((u,v)=>u>v?u:v);if(!pivots.has(m)){pivots.set(m,[a,b]);break}let [c,d]=pivots.get(m);a=xor(a,c);b=xor(b,d);counts.linearXors++}if(!a.size)derived.push(b)}
    ab=[...pivots.values()];let i=ab.findIndex(([a])=>a.size===1&&a.has(0n));
    if(i>=0){for(let j=0;j<ab.length;j++)if(j!==i)derived.push(xor(ab[j][1],prod(ab[j][0],ab[i][1])))}
    else {for(let [a,b] of ab)derived.push(xor(b,prod(a,b)));for(let j=0;j<ab.length;j++)for(let k=j+1;k<ab.length;k++)derived.push(xor(prod(ab[j][0],ab[k][1]),prod(ab[k][0],ab[j][1])))}
    let q=norm(derived);assert(JSON.stringify([...q.keys()].sort())===JSON.stringify(out.slice().sort()),"resultant mismatch");for(let [k] of involved)ps.delete(k);for(let [k,p] of q)ps.set(k,p);
   }else if(type==="linear"){let base=new Map;function rr(p){p=new Set(p);while(p.size){let k=[...p].reduce((a,b)=>a<b?a:b);if(!base.has(k))break;p=xor(p,base.get(k));counts.linearXors++}return p}
    for(let p of ps.values()){let q=rr(p);if(q.size)base.set([...q].reduce((a,b)=>a<b?a:b),q)}
    for(let k of x){let p=parse(k);assert(rr(p).size===0,"unproved linear consequence");ps.set(k,p)}
   }else if(type==="branch"){let v=hex(x);assert(v>0n&&(v&(v-1n))===0n,"branch variable");
    for(let b of [0,1]){let rows=[];for(let p of ps.values()){let q=new Set;for(let m of p)if(!(m&v)||b){let t=m&~v;if(q.has(t))q.delete(t);else q.add(t)}rows.push(q)}replay(norm(rows),depth+1)}return
   }else throw Error("bad trace op "+type);
  }throw Error("trace truncated");
 }
 replay(ps,0);assert(at===trace.length,"extra trace");return counts
}
const s=fs.readFileSync(process.argv[2],'utf8'),compile=Function(s.slice(s.indexOf('function compile'),s.indexOf('function auditLocal'))+';return compile')(),corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),data=JSON.parse(fs.readFileSync(process.argv[4],'utf8')); const expected={'JOINT-24':'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209','RANDOM-3CNF-40':'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb'}; for(const row of data){const g=compile(corpus.instances.find(x=>x.id===row.id)).network,raw=JSON.stringify(g)+'\n';if(crypto.createHash('sha256').update(raw).digest('hex')!==expected[row.id]||raw.length*8!==row.N)throw Error('input authentication');console.log(JSON.stringify({id:row.id,verified:checker(g,row.chart,row.trace)}));}
