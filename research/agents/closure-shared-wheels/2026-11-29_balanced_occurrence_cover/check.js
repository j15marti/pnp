function sha256(s){
 const bytes=Array.from(s,c=>c.charCodeAt(0));if(bytes.some(x=>x>127))throw Error("ASCII only");const len=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let j=7;j>=0;j--)bytes.push(Math.floor(len/2**(j*8))%256);
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let p=0;p<bytes.length;p+=64){let w=[];for(let j=0;j<16;j++)w[j]=(bytes[p+4*j]<<24)|(bytes[p+4*j+1]<<16)|(bytes[p+4*j+2]<<8)|bytes[p+4*j+3];for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(b,17)^R(b,19)^(b>>>10)))|0;}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g];} [a,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)|0);}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
function audit(sha256){
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 check(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
 let next=1,F=[];const fresh=()=>++next;
 const S=(a,b,c)=>{const p=fresh(),q=fresh(),r=fresh();F.push([a,-p,q],[b,-q,r],[c,p,-r],[p,q,r],[-p,-q,-r]);};
 for(const x of [1,-1]){const y=fresh();S(x,y,y);S(x,-y,-y);}
 check(next===15&&F.length===20,"gadget size");
 const val=(l,x)=>Boolean(x[Math.abs(l)-1])===(l>0);
 const energy=(f,x)=>f.reduce((a,c)=>a+Number(!c.some(l=>val(l,x))),0);
 function brute(f,n){let min=Infinity,w=null,counts=Array(f.length+1).fill(0);for(let i=0;i<2**n;i++){let x=Array.from({length:n},(_,j)=>(i>>j)&1);let e=energy(f,x);counts[e]++;if(e<min){min=e;w=x;}}return {min,w,counts};}
 const orig=brute(F,15);check(orig.min===1,"UNSAT E=1");
 let G=F.map(c=>c.slice());const a=G.findIndex(c=>c.includes(1)),b=G.findIndex(c=>c.includes(-1));G[a][G[a].indexOf(1)]=-1;G[b][G[b].indexOf(-1)]=1;
 const pair=brute(G,15);check(pair.min===0,"paired sign switch SAT");
 function build(f,n){let inc=Array.from({length:n},()=>[]);for(let j=0;j<f.length;j++){check(f[j].length===3&&new Set(f[j].map(Math.abs)).size===3,"strict clauses");for(let p=0;p<3;p++){let l=f[j][p];inc[Math.abs(l)-1].push({j,p,l});}}for(const edges of inc)check(edges.length===4&&edges.filter(e=>e.l>0).length===2,"balanced");return inc;}
 function repair(f,x){const n=x.length,m=f.length,inc=build(f,n),sel=f.map(c=>c.map(l=>val(l,x))),occ=sel.map(c=>c.filter(Boolean).length);let e0=occ.filter(v=>v===0).length,swaps=0,scans=0,paths=[];
 while(occ.includes(0)){const u=occ.filter(v=>v===0).length;let prev=Array(m+n).fill(-2),queue=[];for(let j=0;j<m;j++)if(occ[j]===0){prev[j]=-1;queue.push(j);}let end=-1;
 for(let h=0;h<queue.length&&end<0;h++){let id=queue[h];if(id<m){if(occ[id]>=2){end=id;break;}for(let p=0;p<3;p++){scans++;let v=m+Math.abs(f[id][p])-1;if(!sel[id][p]&&prev[v]===-2){prev[v]=id;queue.push(v);}}}else{for(const e of inc[id-m]){scans++;if(sel[e.j][e.p]&&prev[e.j]===-2){prev[e.j]=id;queue.push(e.j);}}}}
 check(end>=0,"augment exists");let count=0;while(prev[end]>=0){let v=prev[end],j=prev[v];check(v>=m&&j<m,"path");let ee=inc[v-m].find(e=>e.j===end),en=inc[v-m].find(e=>e.j===j);check(sel[end][ee.p]&&!sel[j][en.p],"toggle");sel[end][ee.p]=false;sel[j][en.p]=true;occ[end]--;occ[j]++;count++;end=j;}
 check(count<=Math.floor(Math.log2(m/u))+1,"log bound");swaps+=count;paths.push(count);}
 const mixed=inc.filter(edges=>edges.filter(e=>sel[e.j][e.p]&&e.l>0).length===1).length;check(mixed<=swaps,"mixed");const rounded=inc.map(edges=>Number(edges.filter(e=>sel[e.j][e.p]&&e.l>0).length>=1));const er=energy(f,rounded);check(er<=mixed,"rounding bound");
 return {e0,mixed,swaps,scans,paths,er,occ:occ.reduce((a,b)=>(a[b]++,a),[0,0,0,0])};}
 let seed=20261129;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 let tests=0,maxPath=0,totalScans=0,totalSwaps=0;for(const f of [F,G])for(let i=0;i<2048;i++){let x=Array.from({length:15},()=>((rng()>>>16)&1));let r=repair(f,x);tests++;maxPath=Math.max(maxPath,...r.paths);totalScans+=r.scans;totalSwaps+=r.swaps;}
 const grow=[];for(const k of [1,2,4,8,16,32,64])for(const label of ["SAT","UNSAT"]){let f=[],x=[];for(let i=0;i<k;i++){let g=label==="SAT"?G:F;f.push(...g.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+15*i))));x.push(...(label==="SAT"?pair.w:orig.w));}let dimacs="p cnf "+(15*k)+" "+f.length+"\n"+f.map(c=>c.join(" ")+" 0\n").join("");let r=repair(f,x);check(r.e0===(label==="SAT"?0:k),"opt energy product");check(r.mixed===r.e0,"tight defect product");grow.push({k,label,n:15*k,m:f.length,N:dimacs.length*8,sha256:sha256(dimacs),...r});}
 return {base:F,paired:G,signSwitch:[a,b],baseExact:orig,pairedExact:pair,random:{tests,maxPath,totalScans,totalSwaps},grow};
}
console.log(JSON.stringify(audit(sha256),null,2));
