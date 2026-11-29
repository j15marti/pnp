function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[];let next=n;
 lines.forEach(line=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0)throw Error("clause");if(a.length===0){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}});
 const types=[],used=[],edges=[],groups=new Map();
 const V=t=>{types.push(t);used.push(0);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("graph");seen.add(key);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {format:"STRICT-EB4-v1",types,edges};
}

function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],L=s.length,A=new Uint8Array(Math.ceil((L+9)/64)*64),w=new Int32Array(64),R=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<L;i++){A[i]=s.charCodeAt(i);if(A[i]!==s.charCodeAt(i))throw Error("non ascii")}A[L]=128;for(let j=0;j<8;j++)A[A.length-1-j]=Math.floor(L*8/256**j)%256;
 for(let i=0;i<A.length;i+=64){for(let j=0;j<16;j++)w[j]=(A[i+4*j]<<24)|(A[i+4*j+1]<<16)|(A[i+4*j+2]<<8)|A[i+4*j+3];for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(b,17)^R(b,19)^(b>>>10))}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0} [a,b,c,d,e,f,g,h].forEach((x,j)=>H[j]=(H[j]+x)|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function bit(i){return 1n<<BigInt(i)}

function parity(x){let r=0;while(x){r^=1;x&=x-1n}return r}

function pivot(x){return x.toString(2).length-1}

function basis(v){let m=new Map();for(let x of v){while(x){let p=pivot(x);if(m.has(p))x^=m.get(p);else{m.set(p,x);break}}}return [...m.values()]}

function affineCut(cell,l,rhs){
 let a=cell.a,B=cell.B.slice(),j=B.findIndex(v=>parity(v&l));let t=parity(a&l)^rhs;
 if(j<0)return t?null:{a,B};let v=B[j];if(t)a^=v;B.splice(j,1);B=B.map(w=>parity(w&l)?w^v:w);return {a,B};
}

function contains0(c){return !!c&&basis([...c.B,c.a]).length===c.B.length}

function nonzeroCount(c){return c?(1n<<BigInt(c.B.length))-BigInt(contains0(c)):0n}

function restrictAll(C,l,rhs){return C.map(c=>affineCut(c,l,rhs)).filter(Boolean)}

function total(C){return C.reduce((s,c)=>s+nonzeroCount(c),0n)}

function score(C,prefix,j,r){let s=0n;for(let c of C){let Z=c;for(let k=j;k<r&&Z;k++)Z=affineCut(Z,bit(k),0);let Z0=Z?affineCut(Z,prefix,0):null;s+=nonzeroCount(c)-nonzeroCount(Z)+2n*nonzeroCount(Z0)}return s}

function compress(cells,r){let C=cells.map(c=>({a:c.a,B:basis(c.B)})),rows=[],scores=0,history=[total(C).toString()];while(total(C)>0n){let p=0n;for(let j=0;j<r;j++){let a=score(C,p,j+1,r),b=score(C,p|bit(j),j+1,r);scores+=2;if(b<a)p|=bit(j)}let prev=total(C);C=restrictAll(C,p,0);if(total(C)*2n>prev)throw Error("halving");rows.push(p);history.push(total(C).toString());if(rows.length>r)throw Error("rank")}return {rows,scores,history}}

function enumerate(C){let a=[C.a];for(let b of C.B)a=a.concat(a.map(x=>x^b));return a}

function nativeRegions(G){
 const P=4*G.types.length,par=new Int32Array(P),sig=new Uint8Array(P);for(let i=0;i<P;i++)par[i]=i;
 function find(i){let x=i,s=0;while(par[x]!==x){s^=sig[x];x=par[x]}return [x,s]}
 function join(a,b,s){let [u,x]=find(a),[v,y]=find(b);if(u===v){if((x^y)!==s)throw Error("parity contradiction")}else{par[u]=v;sig[u]=x^y^s}}
 G.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)join(v*4,v*4+j,0)});G.edges.forEach(([a,b,s])=>join(a,b,s));
 let R=new Map(),f=[];G.types.forEach((t,v)=>{if(t==="B"){let F=[];for(let j=0;j<4;j++){let [u,s]=find(v*4+j);if(!R.has(u))R.set(u,R.size);F.push([R.get(u),s]);}f.push(F)}});
 let n=R.size,eq=new Map(),mask=(1n<<BigInt(n))-1n;
 for(let F of f){let a=0n,c=0;for(let [v,s] of F){a^=bit(v);c^=s}while(a){let p=pivot(a);if(eq.has(p)){let [b,d]=eq.get(p);a^=b;c^=d}else{eq.set(p,[a,c]);break}}if(!a&&c)throw Error("inconsistent parity")}
 const free=Array.from({length:n},(_,i)=>i).filter(i=>!eq.has(i)),k=free.length,forms=Array(n);free.forEach((v,i)=>forms[v]=bit(i));
 for(let p of [...eq.keys()].sort((a,b)=>a-b)){let [a,c]=eq.get(p);a^=bit(p);let z=c?bit(k):0n;for(let i=0;i<p;i++)if(a&bit(i))z^=forms[i];forms[p]=z}
 // Quadratic output columns for q=(1+b0+b1)(1+b0+b2) with parity enforced.
 function cols(guard){let map=new Map();for(let o=0;o<f.length;o++){let F=f[o].map(([v,s])=>forms[v]^(s?bit(k):0n));let a=bit(k)^F[0]^F[1],b=bit(k)^F[0]^F[2];if(guard!==null){let [g,val]=guard;for(let i of [0,1]){let x=i?b:a;if(x&bit(g)){x^=bit(g);if(val)x^=bit(k)}if(i)b=x;else a=x}}
 let terms=new Set();for(let i=0;i<=k;i++)if(a&bit(i))for(let j=0;j<=k;j++)if(b&bit(j)){let u=i===k?j:j===k?i:Math.min(i,j),v=i===k||j===k?u:Math.max(i,j),key=u*(k+1)+v;if(terms.has(key))terms.delete(key);else terms.add(key)}for(let key of terms)map.set(key,(map.get(key)??0n)^bit(o))}
 let c=map.get(k*(k+1)+k)??0n;map.delete(k*(k+1)+k);let B=basis([...map.values()]);return {dimension:B.length,zeroInHull:contains0({a:c,B}),columns:map.size}}
 return {carriers:n,owners:f.length,parityRank:eq.size,free:k,root:cols(null),guard0:cols([0,0]),guard1:cols([0,1])};
}

function runControls(){let seed=3829;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let count=0,maxRows=0,maxScores=0;for(let t=0;t<100;t++){let r=4+t%8,C=[];for(let j=0;j<1+t%5;j++){let a=BigInt(rand()%(2**r)),B=basis(Array.from({length:t%4},()=>BigInt(rand()%(2**r))));C.push({a,B})}let z=compress(C,r),S=C.flatMap(enumerate);if(S.some(x=>x!==0n&&z.rows.every(l=>!parity(l&x))))throw Error("bad compression");maxRows=Math.max(maxRows,z.rows.length);maxScores=Math.max(maxScores,z.scores);count++}let scaling=[];for(let r of [16,32,64,128]){let C=Array.from({length:4},(_,i)=>({a:bit(4*i+3),B:[bit(4*i),bit(4*i+1),bit(4*i+2)]}));let z=compress(C,r);if(C.flatMap(enumerate).some(x=>x!==0n&&z.rows.every(l=>!parity(l&x))))throw Error("bad scale");scaling.push({r,rows:z.rows.length,scores:z.scores,history:z.history})}let I=[0,1,2,4,8,15],diff=new Set();for(let a of I)for(let b of I)if(a!==b)diff.add(a^b);return {count,maxRows,maxScores,scaling,counterexample:{I,differenceSize:diff.size,minimumInjectionRank:4}}}

const fs=require('node:fs');const instances=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).instances;console.log(JSON.stringify({controls:runControls(),native:['JOINT-24','RANDOM-3CNF-40'].map(id=>{let G=compile(instances.find(x=>x.id===id)),s=JSON.stringify(G)+'\n';return {id,sha:sha(s),N:s.length*8,...nativeRegions(G)}})},null,2));
