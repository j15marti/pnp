function sha256(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],a=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);a[s.length]=128;let dv=new DataView(a.buffer);dv.setUint32(a.length-4,s.length*8);const rr=(x,n)=>(x>>>n)|(x<<(32-n));let w=new Int32Array(64);
 for(let k=0;k<a.length;k+=64){for(let i=0;i<16;i++)w[i]=dv.getInt32(k+4*i);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}
 let [A,B,C,D,E,F,G,J]=H;for(let i=0;i<64;i++){let t=(J+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0,u=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;J=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0}H=H.map((x,i)=>(x+[A,B,C,D,E,F,G,J][i])|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n");lines.shift();const n=instance.nvars,F=[];let next=n;
 lines.forEach(line=>{const a=line.split(/\s+/).map(Number);a.pop();if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}});
 const types=[],used=[],edges=[],groups=new Map();
 const V=t=>{types.push(t);used.push(0);return types.length-1};const P=v=>4*v+used[v]++;const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}}
 return {format:"STRICT-EB4-v1",types,edges}
}

function normalize(G){
 const n=G.types.length*4,adj=Array.from({length:n},()=>[]);let scans=0;
 function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 G.edges.forEach(([a,b,s])=>add(a,b,s));G.types.forEach((t,v)=>{if(t==="E")for(let i=1;i<4;i++)add(4*v,4*v+i,0)});
 const comp=new Int32Array(n).fill(-1),sg=new Uint8Array(n);let k=0;
 for(let i=0;i<n;i++)if(comp[i]<0){comp[i]=k;let q=[i];for(let j=0;j<q.length;j++){let a=q[j];for(const [b,s] of adj[a]){scans++;if(comp[b]<0){comp[b]=k;sg[b]=sg[a]^s;q.push(b)}else if(sg[b]!== (sg[a]^s))throw Error("parity")}}k++}
 const map=new Map();G.types.forEach((t,v)=>{if(t!=="B")return;let lits=Array.from({length:4},(_,i)=>[comp[4*v+i],sg[4*v+i]]);let key=lits.map(([x,s])=>2*x+s).sort((a,b)=>a-b).join(",");if(!map.has(key))map.set(key,{lits,owners:[]});map.get(key).owners.push(v)});
 return {rows:[...map.values()],n:k,scans,comp,sg}
}

function maxmatch(adj,c){
 const n=adj.length,m=new Int32Array(n).fill(-1),p=new Int32Array(n),base=new Int32Array(n),used=new Uint8Array(n),bl=new Uint8Array(n);
 function lca(a,b){let u=new Uint8Array(n);while(true){a=base[a];u[a]=1;if(m[a]===-1)break;a=p[m[a]]}while(true){b=base[b];if(u[b])return b;b=p[m[b]]}}
 function mark(v,b,ch){while(base[v]!==b){bl[base[v]]=bl[base[m[v]]]=1;p[v]=ch;ch=m[v];v=p[m[v]]}}
 function find(r){used.fill(0);p.fill(-1);for(let i=0;i<n;i++)base[i]=i;let q=[r];used[r]=1;for(let z=0;z<q.length;z++){let v=q[z];for(const u of adj[v]){c.edges++;if(base[v]===base[u]||m[v]===u)continue;if(u===r||(m[u]!==-1&&p[m[u]]!==-1)){let b=lca(v,u);bl.fill(0);mark(v,b,u);mark(u,b,v);for(let i=0;i<n;i++)if(bl[base[i]]){base[i]=b;if(!used[i]){used[i]=1;q.push(i)}}}else if(p[u]===-1){p[u]=v;if(m[u]===-1)return u;let w=m[u];used[w]=1;q.push(w)}}}return -1}
 for(let i=0;i<n;i++)if(m[i]===-1){let v=find(i);while(v!==-1){let pv=p[v],w=m[pv];m[v]=pv;m[pv]=v;v=w}}
 return Array.from(m)
}

function gadget(rows,fix,c){
 let adj=[],optional=[],occ=new Map(),forced=0;const V=()=>{adj.push([]);return adj.length-1};const E=(a,b)=>{adj[a].push(b);adj[b].push(a);c.construct++};
 for(const row of rows){let d=2,low=[];for(const [x,s] of row.lits){if(fix.has(x))d-=fix.get(x)^s;else low.push([x,s])}if(d<0||d>low.length){forced+=row.owners.length;continue}
 let slots=Array.from({length:d},V);for(const [x,s] of low){let p=V();for(const a of slots)E(p,a);if(!occ.has(x))occ.set(x,[]);occ.get(x).push([p,s])}}
 for(const a of occ.values()){if(a.length>2)throw Error("high");let [p,s]=a[0];if(a.length===1){let z=V();optional.push(z);E(p,z)}else{let [q,t]=a[1];if(s===t)E(p,q);else{let z=V();E(p,z);E(q,z)}}}
 if(adj.length%2)optional.push(V());for(let i=0;i<optional.length;i++)for(let j=i+1;j<optional.length;j++)E(optional[i],optional[j]);
 let m=maxmatch(adj,c),def=m.filter(x=>x<0).length;return {lb:forced+def/2,feasible:forced===0&&def===0,vertices:adj.length}
}

function run(G){
 const a=normalize(G),rows=a.rows,counts=new Map(),c={edges:0,construct:0,truth:0};
 rows.forEach(r=>r.lits.forEach(([x])=>counts.set(x,(counts.get(x)||0)+1)));
 const high=new Set([...counts].filter(([x,n])=>n>2).map(([x])=>x)),rpar=rows.map((_,i)=>i),first=new Map();
 function root(i){while(rpar[i]!==i){rpar[i]=rpar[rpar[i]];i=rpar[i]}return i}
 rows.forEach((r,i)=>r.lits.forEach(([x])=>{if(!high.has(x)){if(first.has(x))rpar[root(i)]=root(first.get(x));else first.set(x,i)}}));
 let comps=new Map();rows.forEach((r,i)=>{let t=root(i);if(!comps.has(t))comps.set(t,[]);comps.get(t).push(r)});
 let hist={},total=0,yes=0,no=0,exactLB=0,under=0,skipped=0,cert=[],rootForced=0,rootContr=0,peak=0;
 for(const rs of comps.values()){let all=[...new Set(rs.flatMap(r=>r.lits.map(l=>l[0])))].sort((a,b)=>a-b),H=all.filter(x=>high.has(x)),L=all.filter(x=>!high.has(x));let key=`${rs.length}/${H.length}/${L.length}`;hist[key]=(hist[key]||0)+1;if(all.length>16){skipped++;continue}let allowed=[],lbs=[];
 for(let w=0;w<2**H.length;w++){let fix=new Map(H.map((x,i)=>[x,(w>>i)&1])),z=gadget(rs,fix,c),best=Infinity;peak=Math.max(peak,z.vertices);
 for(let j=0;j<2**L.length;j++){let f=new Map(fix);L.forEach((x,i)=>f.set(x,(j>>i)&1));let e=0;for(const r of rs){c.truth++;if(r.lits.reduce((v,[x,s])=>v+(f.get(x)^s),0)!==2)e+=r.owners.length}best=Math.min(best,e)}
 if(z.feasible!==(best===0)||z.lb>best)throw Error("mismatch");total++;if(z.feasible){yes++;allowed.push(w)}else no++;if(z.lb===best)exactLB++;else under++;lbs.push(z.lb)}
 if(!allowed.length)rootContr++;for(let i=0;i<H.length;i++)if(allowed.length&&allowed.every(w=>((w>>i)&1)===((allowed[0]>>i)&1)))rootForced++;
 cert.push({owners:rs.flatMap(r=>r.owners),high:H,low:L,allowed,lbs});
 }
 return {carriers:a.n,normalizationScans:a.scans,dedupRows:rows.length,high:high.size,components:comps.size,hist,conditionalTests:total,feasible:yes,infeasible:no,exactLB,under,skipped,rootForced,rootContr,peak,c,cert}
}
module.exports={sha256,compile,normalize,maxmatch,gadget,run};
